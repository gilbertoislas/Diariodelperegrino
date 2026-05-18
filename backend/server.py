from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import base64
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime, timezone
import httpx
from openai import AsyncOpenAI

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# OpenAI client routed through Emergent gateway
openai_client = AsyncOpenAI(
    api_key=EMERGENT_LLM_KEY,
    base_url="https://integrations.emergentagent.com/llm",
)

app = FastAPI(title="Diario del Peregrino API")
api_router = APIRouter(prefix="/api")


class TTSRequest(BaseModel):
    text: str
    voice: str = "nova"  # nova/shimmer (female), onyx/echo (male)


class GospelResponse(BaseModel):
    date: str
    title: str
    reference: str
    text: str
    reflection: Optional[str] = None


@api_router.get("/")
async def root():
    return {"message": "Diario del Peregrino API", "status": "ok"}


@api_router.post("/tts")
async def text_to_speech(req: TTSRequest):
    """Generate speech audio from text using OpenAI TTS. Returns base64 audio."""
    try:
        voice_map = {
            "male": "onyx",
            "female": "nova",
            "onyx": "onyx",
            "nova": "nova",
            "echo": "echo",
            "shimmer": "shimmer",
        }
        voice = voice_map.get(req.voice.lower(), "nova")
        text = req.text[:4000]  # OpenAI TTS limit

        response = await openai_client.audio.speech.create(
            model="tts-1",
            voice=voice,
            input=text,
            response_format="mp3",
        )
        audio_bytes = response.content if hasattr(response, "content") else await response.aread()
        b64 = base64.b64encode(audio_bytes).decode("utf-8")
        return {"audio_base64": b64, "mime": "audio/mpeg", "voice": voice}
    except Exception as e:
        logging.exception("TTS error")
        raise HTTPException(status_code=500, detail=f"TTS failed: {str(e)}")


@api_router.get("/gospel/today", response_model=GospelResponse)
async def gospel_today():
    """Fetch today's Gospel reading. Tries public Spanish liturgy source with fallback."""
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    # Try evangeli.net or similar; otherwise return a curated fallback
    try:
        async with httpx.AsyncClient(timeout=8.0) as http:
            # Public API: https://publication.evangelizo.ws (lectures)
            r = await http.get(
                f"https://publication.evangelizo.ws/v2/publications/days/{today}/languages/ES"
            )
            if r.status_code == 200:
                data = r.json()
                # Find the gospel reading
                gospel = None
                for rd in data.get("publications", []):
                    if rd.get("type") == "GOSPEL" or "evangelio" in (rd.get("title") or "").lower():
                        gospel = rd
                        break
                if gospel:
                    return GospelResponse(
                        date=today,
                        title=gospel.get("title", "Evangelio del día"),
                        reference=gospel.get("reference", ""),
                        text=gospel.get("text", ""),
                    )
    except Exception as e:
        logging.warning(f"Gospel API failed: {e}")

    # Fallback
    return GospelResponse(
        date=today,
        title="Evangelio del día",
        reference="Mt 5, 14-16",
        text=(
            "En aquel tiempo, Jesús dijo a sus discípulos: «Ustedes son la luz del mundo. "
            "No se puede esconder una ciudad situada en la cima de un monte. Tampoco se "
            "enciende una vela para meterla debajo del celemín, sino para ponerla en el "
            "candelero, para que alumbre a todos los de la casa. Brille así su luz ante los "
            "hombres, para que vean sus buenas obras y den gloria al Padre que está en los "
            "cielos». Palabra del Señor."
        ),
        reflection="Hoy somos llamados a ser luz, testigos de Cristo en nuestro ambiente.",
    )


@api_router.get("/meditacion-diaria")
async def meditacion_diaria():
    """Daily meditation curated from Vatican sources (rotating by day-of-year)."""
    from datetime import datetime as _dt
    today = _dt.now(timezone.utc)
    doy = today.timetuple().tm_yday
    idx = doy % len(VATICAN_MEDITATIONS)
    m = VATICAN_MEDITATIONS[idx]
    return {
        "date": today.strftime("%Y-%m-%d"),
        "title": m["title"],
        "reference": m["reference"],
        "text": m["text"],
        "source": "Vatican.va — Reflexiones del Santo Padre",
        "source_url": "https://www.vatican.va/content/francesco/es.html",
    }


VATICAN_MEDITATIONS = [
    {
        "title": "La oración del corazón",
        "reference": "Papa Francisco — Audiencia general",
        "text": "Hermanos y hermanas, la oración no es un ejercicio mental; es un encuentro vivo con el Padre. Cuando rezas, no busques palabras bonitas: abre tu corazón. Dios escucha el silencio, escucha el gemido, escucha la alegría. La oración nace del amor y conduce al amor. Pidamos hoy la gracia de orar como hijos amados, con humildad y confianza.",
    },
    {
        "title": "Ser misericordiosos como el Padre",
        "reference": "Papa Francisco — Misericordiae Vultus",
        "text": "La misericordia es la viga maestra que sostiene la vida de la Iglesia. Misericordia: palabra que revela el Misterio de la Santísima Trinidad. Misericordia: acto último y supremo con el cual Dios viene a nuestro encuentro. Misericordia: la ley fundamental que habita en el corazón de cada persona cuando mira con ojos sinceros al hermano que encuentra en el camino de la vida.",
    },
    {
        "title": "La alegría del Evangelio",
        "reference": "Papa Francisco — Evangelii Gaudium",
        "text": "La alegría del Evangelio llena el corazón y la vida entera de los que se encuentran con Jesús. Quienes se dejan salvar por Él son liberados del pecado, de la tristeza, del vacío interior, del aislamiento. Con Jesucristo siempre nace y renace la alegría. No huyamos de la resurrección de Jesús, nunca nos demos por vencidos. ¡Que nada pueda más que su vida que nos lanza hacia adelante!",
    },
    {
        "title": "El cuidado de la casa común",
        "reference": "Papa Francisco — Laudato Si'",
        "text": "Esta hermana clama por el daño que le provocamos a causa del uso irresponsable y del abuso de los bienes que Dios ha puesto en ella. Hemos crecido pensando que éramos sus propietarios y dominadores, autorizados a expoliarla. Recordemos: el cristiano contempla el mundo desde fuera, sino desde dentro, reconociendo los lazos con los que el Padre nos ha unido a todos los seres.",
    },
    {
        "title": "Llamados a ser santos",
        "reference": "Papa Francisco — Gaudete et Exsultate",
        "text": "El Señor nos quiere santos y no espera que nos conformemos con una existencia mediocre, aguada, licuada. La santidad es el rostro más bello de la Iglesia. No tengas miedo de apuntar más alto, de dejarte amar y liberar por Dios. No tengas miedo de dejarte guiar por el Espíritu Santo. La santidad no te hace menos humano, porque es el encuentro de tu debilidad con la fuerza de la gracia.",
    },
    {
        "title": "La fraternidad universal",
        "reference": "Papa Francisco — Fratelli Tutti",
        "text": "Soñemos como una única humanidad, como caminantes de la misma carne humana, como hijos de esta misma tierra que nos cobija a todos, cada uno con la riqueza de su fe o de sus convicciones, cada uno con su propia voz, todos hermanos. La verdadera calidad de los distintos países del mundo se mide por esta capacidad de pensarse como familia humana.",
    },
    {
        "title": "María, Madre de la Iglesia",
        "reference": "Papa Francisco — Homilía",
        "text": "María nos enseña a guardar todas las cosas en el corazón y a meditarlas. María nos enseña a decir 'sí'. Cuando todo parece oscuro, ella es la estrella que nos guía. Pidámosle a la Madre que nos ayude a tener un corazón disponible, dócil al Espíritu, dispuesto a servir. Bajo el manto de María encontramos refugio, ternura y esperanza.",
    },
    {
        "title": "El servicio como camino",
        "reference": "Papa Francisco — Catequesis",
        "text": "Jesús, que es el Señor, se hace siervo. Y nos enseña que el camino del Reino es el camino del servicio. Quien quiera ser grande, sea servidor. No el que más manda, sino el que más sirve. Este es el estilo de Jesús. Hoy te pregunto: ¿a quién has servido hoy? ¿A quién has ofrecido tu tiempo, tu sonrisa, tu paciencia? El servicio es amor en acción.",
    },
    {
        "title": "La paz interior",
        "reference": "Papa Francisco — Audiencia general",
        "text": "La paz es un don que Jesús deja a sus discípulos: 'mi paz les doy, no como la da el mundo'. La paz del mundo es ausencia de conflicto; la paz de Cristo es plenitud, presencia del Espíritu. Si tu corazón está agitado, vuelve a Jesús. Él calma la tempestad. Cultiva el silencio, la oración, el perdón. Allí encontrarás la paz que el mundo no puede dar ni quitar.",
    },
    {
        "title": "La esperanza no defrauda",
        "reference": "Papa Francisco — Spes Non Confundit",
        "text": "La esperanza es virtud humilde, escondida, pero da fuerza para vivir. La esperanza nace del amor y se funda en el amor que brota del Corazón de Jesús traspasado en la cruz. La esperanza nos hace caminar, levantarnos cuando caemos, soñar cuando todo parece perdido. ¡Peregrinos de esperanza! Esta es nuestra identidad.",
    },
    {
        "title": "Acompañar al hermano",
        "reference": "Papa Francisco — Evangelii Gaudium",
        "text": "La Iglesia tiene que iniciar a sus miembros —sacerdotes, religiosos y laicos— en este 'arte del acompañamiento', para que todos aprendan siempre a quitarse las sandalias ante la tierra sagrada del otro. Hemos de dar a nuestro caminar el ritmo sanador de cercanía, con una mirada respetuosa y llena de compasión que sane, libere y aliente a madurar en la vida cristiana.",
    },
    {
        "title": "La eucaristía, fuente de vida",
        "reference": "Papa Francisco — Catequesis",
        "text": "Cada Eucaristía es renovación de la alianza de Dios con la humanidad. En la Misa, Cristo se da a nosotros como alimento. ¿Te das cuenta de lo que recibes? El Cuerpo y Sangre del Señor. No vayamos a Misa por costumbre: vayamos a encontrarnos con Él. Y de la Eucaristía sale el envío: 'Vayan en paz'. Vivamos lo que celebramos.",
    },
    {
        "title": "El perdón que libera",
        "reference": "Papa Francisco — Homilía",
        "text": "Perdonar no es decir 'no importa'; perdonar es reconocer que duele y elegir liberarte del rencor. Jesús perdonó a quienes lo crucificaban. Si tienes algo contra alguien, perdona; y si alguien tiene algo contra ti, ve y reconcíliate. El perdón es la medicina del alma. Sin perdón no hay paz, ni en el corazón, ni en la familia, ni en el mundo.",
    },
    {
        "title": "Vocación a la santidad cotidiana",
        "reference": "Papa Francisco — Gaudete et Exsultate",
        "text": "Esa santidad a la que el Señor te llama irá creciendo mediante pequeños gestos. Por ejemplo: una señora va al mercado, se encuentra con una vecina y empieza a hablar, y vienen las críticas. Pero esta mujer dice en su interior: 'No, no voy a hablar mal de nadie'. Este es un paso hacia la santidad. Sé fiel en lo pequeño y serás santo.",
    },
]


@api_router.get("/prayer-of-the-day")
async def prayer_of_the_day():
    """Returns morning/afternoon/night recommendation based on hour."""
    hour = datetime.now().hour
    if 5 <= hour < 12:
        moment = "mañana"
        prayer_id = "ofrecimiento_obras"
    elif 12 <= hour < 19:
        moment = "tarde"
        prayer_id = "angelus"
    else:
        moment = "noche"
        prayer_id = "oracion_noche"
    return {"moment": moment, "prayer_id": prayer_id}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
