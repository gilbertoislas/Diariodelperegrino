// Vida Apostólica — Hora Apostólica, retos espirituales y compromisos del cuarto día.

export interface RetoApostolico {
  id: string;
  emoji: string;
  title: string;
  desc: string;
  scripture?: string;
}

export const RETOS: RetoApostolico[] = [
  {
    id: "saludo",
    emoji: "🤝",
    title: "Saluda con alegría a 3 personas hoy",
    desc: "Llévales un fragmento de Cristo en tu sonrisa. Recuerda: a veces tu rostro es el único Evangelio que leerán hoy.",
    scripture: "“El amor es paciente, es servicial.” — 1 Cor 13,4",
  },
  {
    id: "perdon",
    emoji: "🕊️",
    title: "Pide perdón o perdona a alguien",
    desc: "No esperes a que el otro dé el primer paso. Sé tú quien rompa el ciclo del rencor.",
    scripture: "“Perdona setenta veces siete.” — Mt 18,22",
  },
  {
    id: "silencio",
    emoji: "🤫",
    title: "15 minutos de silencio con Dios",
    desc: "Apaga el celular, busca un rincón tranquilo y escucha al Señor que te habla al corazón.",
    scripture: "“Estad quietos y sabed que yo soy Dios.” — Sal 46,10",
  },
  {
    id: "pobre",
    emoji: "🍞",
    title: "Da algo a quien lo necesita",
    desc: "Una moneda, un café, una palabra de aliento. Cristo se hace presente en el necesitado.",
    scripture: "“Cuanto hicieron al más pequeño, a Mí me lo hicieron.” — Mt 25,40",
  },
  {
    id: "rosario",
    emoji: "📿",
    title: "Reza un misterio del Rosario en familia",
    desc: "Junta a tu esposo/a o hijos siquiera por 10 minutos. La familia que reza unida permanece unida.",
    scripture: "“Donde dos o tres se reúnen en mi nombre, allí estoy yo.” — Mt 18,20",
  },
  {
    id: "testimonio",
    emoji: "✨",
    title: "Comparte cómo Cristo cambió tu vida",
    desc: "No tengas miedo de hablar de tu fe. Un testimonio sincero vale más que mil sermones.",
    scripture: "“Ustedes son la luz del mundo.” — Mt 5,14",
  },
  {
    id: "ayuno",
    emoji: "💧",
    title: "Pequeño sacrificio por las almas",
    desc: "Ofrece un alimento, una distracción, un capricho. La penitencia ofrecida une al sufrimiento redentor de Cristo.",
    scripture: "“Tomen su cruz cada día y síganme.” — Lc 9,23",
  },
  {
    id: "lectura",
    emoji: "📖",
    title: "Lee un capítulo del Evangelio",
    desc: "Sin Biblia no hay Cursillo. Hoy detente, abre tu Biblia y deja que la Palabra te interpele.",
    scripture: "“Tu palabra es lámpara para mis pasos.” — Sal 119,105",
  },
  {
    id: "amigo",
    emoji: "💌",
    title: "Llama a un Cursillista alejado",
    desc: "Hay hermanos del Movimiento que se sienten solos. Un mensaje tuyo puede ser el milagro del día.",
    scripture: "“Sopórtense unos a otros con amor.” — Ef 4,2",
  },
  {
    id: "examen",
    emoji: "🌙",
    title: "Haz tu examen del día antes de dormir",
    desc: "Repasa: ¿qué hice por Cristo hoy? ¿Qué hice contra Él? ¿Qué haré mañana?",
    scripture: "“Examínense a sí mismos en la fe.” — 2 Cor 13,5",
  },
  {
    id: "misa-diaria",
    emoji: "⛪",
    title: "Asiste a Misa entre semana",
    desc: "Si tu horario lo permite, regálale a Cristo un día más además del domingo. Es el alimento del peregrino.",
    scripture: "“Hagan esto en memoria mía.” — Lc 22,19",
  },
  {
    id: "santo",
    emoji: "🌟",
    title: "Conoce la vida de un santo hoy",
    desc: "Lee 5 minutos sobre la vida de un santo. Los santos son la prueba viva de que el Evangelio se puede vivir.",
    scripture: "“Sean santos, porque yo soy santo.” — Lev 11,44",
  },
  {
    id: "evangelizar",
    emoji: "🌾",
    title: "Invita a alguien a un Ultreya",
    desc: "El Cursillo no termina el domingo. Lleva a un amigo, un compañero de trabajo, un familiar.",
    scripture: "“La mies es mucha y los obreros pocos.” — Lc 10,2",
  },
  {
    id: "gracias",
    emoji: "🙏",
    title: "Escribe 3 gracias del día",
    desc: "Antes de dormir, anota tres cosas por las que dar gracias a Dios. El alma agradecida es siempre del Espíritu Santo.",
    scripture: "“Den gracias en toda circunstancia.” — 1 Tes 5,18",
  },
];

export const HORA_APOSTOLICA = [
  { num: 1, title: "Invocación al Espíritu Santo", body: "Ven, Espíritu Santo, llena los corazones de tus fieles y enciende en ellos el fuego de tu amor. Envía, Señor, tu Espíritu y todo será creado. Y renovarás la faz de la tierra." },
  { num: 2, title: "Lectura del Evangelio", body: "Abre tu Biblia en el evangelio del día. Lee despacio, sin prisa. Pregúntate: ¿qué me dice el Señor a mí, hoy?" },
  { num: 3, title: "Meditación", body: "Permanece 10 minutos en silencio. Dialoga con Dios sobre la lectura. ¿Qué Le quiero decir? ¿Qué cambio me pide?" },
  { num: 4, title: "Examen apostólico", body: "Revisa: ¿He llevado a Cristo a mi ambiente hoy? ¿He sido fermento o pasta? ¿En quién voy a influir mañana para acercarlo al Señor?" },
  { num: 5, title: "Compromiso concreto", body: "Elige UN reto concreto para el día siguiente. Escríbelo. Cúmplelo. Cristo cuenta contigo." },
  { num: 6, title: "Acción de gracias", body: "Termina dándole gracias al Padre por este tiempo de oración y pídele la fortaleza del Espíritu Santo para vivir el cuarto día." },
];

/** Get reto of the day based on day-of-year */
export function getRetoOfDay(): RetoApostolico {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = (now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24);
  const day = Math.floor(diff);
  return RETOS[day % RETOS.length];
}
