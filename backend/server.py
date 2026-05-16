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

app = FastAPI(title="Guía del Peregrino API")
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
    return {"message": "Guía del Peregrino API", "status": "ok"}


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
        prayer_id = "examen_conciencia"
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
