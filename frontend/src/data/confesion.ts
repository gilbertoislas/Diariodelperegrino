// Examen de conciencia para la Confesión sacramental.
// Estructurado según los Diez Mandamientos: Contra Dios, Contra el prójimo y Contra uno mismo.

export interface ConfesionItem {
  id: string;
  text: string;
  hint?: string;
}

export interface ConfesionSeccion {
  id: "dios" | "projimo" | "unomismo";
  title: string;
  emoji: string;
  intro: string;
  items: ConfesionItem[];
}

export const CONFESION: ConfesionSeccion[] = [
  {
    id: "dios",
    title: "Pecados contra Dios",
    emoji: "✝",
    intro: "Mandamientos 1º al 3º — Amar a Dios sobre todas las cosas, no usar su Nombre en vano y santificar el día del Señor.",
    items: [
      { id: "d1", text: "¿He dudado o negado mi fe? ¿Me he avergonzado de ser cristiano?", hint: "Falta contra la fe." },
      { id: "d2", text: "¿He puesto la oración en último lugar? ¿He dejado de rezar por pereza?", hint: "Olvido de Dios en mi día." },
      { id: "d3", text: "¿He recurrido a horóscopos, brujería, magia, espiritismo o supersticiones?", hint: "Idolatría / superstición." },
      { id: "d4", text: "¿He usado el Nombre de Dios o de la Virgen en vano, en bromas, juramentos o blasfemias?" },
      { id: "d5", text: "¿He faltado a Misa los domingos y fiestas de precepto por causas no graves?" },
      { id: "d6", text: "¿He recibido la Sagrada Comunión en pecado mortal (sin haberme confesado primero)?", hint: "Sacrilegio." },
      { id: "d7", text: "¿He hablado mal de la Iglesia, del Papa, los sacerdotes o la religión?" },
      { id: "d8", text: "¿He trabajado innecesariamente en domingo, sin dedicar tiempo a Dios y a mi familia?" },
    ],
  },
  {
    id: "projimo",
    title: "Pecados contra el prójimo",
    emoji: "🤝",
    intro: "Mandamientos 4º, 5º, 7º, 8º, 10º — Honrar a los padres, no matar, no robar, no levantar falsos testimonios, no codiciar los bienes ajenos.",
    items: [
      { id: "p1", text: "¿He sido desobediente, irrespetuoso o desatento con mis padres o personas mayores?" },
      { id: "p2", text: "¿He descuidado a mi cónyuge o a mis hijos en lo material, emocional o espiritual?" },
      { id: "p3", text: "¿He sido violento, agresivo o cruel con alguien, de palabra o de obra?" },
      { id: "p4", text: "¿He guardado rencor, odio o me he negado a perdonar?" },
      { id: "p5", text: "¿He participado, aconsejado o consentido un aborto, eutanasia o suicidio?", hint: "Pecado grave que merece confesión cuidadosa." },
      { id: "p6", text: "¿He robado, defraudado, hecho trampas en el trabajo o no he pagado lo que debo?" },
      { id: "p7", text: "¿He calumniado, difamado o murmurado sobre otra persona?", hint: "Falta contra el 8º Mandamiento." },
      { id: "p8", text: "¿He mentido o engañado para obtener algún beneficio?" },
      { id: "p9", text: "¿He envidiado los bienes, talentos o éxitos de los demás?" },
      { id: "p10", text: "¿He dado mal ejemplo (escándalo) a otros, sobre todo a los más pequeños?" },
      { id: "p11", text: "¿He ayudado al pobre, al enfermo o al necesitado dentro de mis posibilidades?" },
    ],
  },
  {
    id: "unomismo",
    title: "Pecados contra uno mismo",
    emoji: "🫂",
    intro: "Mandamientos 6º y 9º y virtudes personales — Pureza, templanza, dominio propio y cuidado del cuerpo y del alma como templos de Dios.",
    items: [
      { id: "u1", text: "¿He cuidado mi pureza en pensamientos, palabras, miradas y obras?" },
      { id: "u2", text: "¿He visto, leído o escuchado material que ofende la pureza (pornografía, etc.)?" },
      { id: "u3", text: "¿He tenido conversaciones, bromas o gestos impuros?" },
      { id: "u4", text: "¿He sido infiel a mi cónyuge en pensamiento, palabra u obra?" },
      { id: "u5", text: "¿He abusado de la comida, la bebida o el alcohol?", hint: "Falta contra la templanza." },
      { id: "u6", text: "¿He consumido drogas o sustancias que dañan mi cuerpo y mi voluntad?" },
      { id: "u7", text: "¿He sido perezoso en mis deberes de estudio, trabajo o estado?" },
      { id: "u8", text: "¿Me he dejado dominar por el orgullo, la vanidad o la ira?" },
      { id: "u9", text: "¿He desperdiciado mucho tiempo en redes sociales, juegos o televisión?" },
      { id: "u10", text: "¿He sido agradecido con Dios por los dones de mi vida (familia, salud, talentos)?" },
    ],
  },
];

export const ACTO_CONTRICION = `Señor mío Jesucristo, Dios y Hombre verdadero, Creador, Padre y Redentor mío: por ser Tú quien eres, Bondad infinita, y porque te amo sobre todas las cosas, me pesa de todo corazón haberte ofendido. También me pesa porque puedes castigarme con las penas del infierno. Ayudado de tu divina gracia, propongo firmemente nunca más pecar, confesarme y cumplir la penitencia que me fuere impuesta. Amén.`;

export const PASOS_CONFESION = [
  { num: 1, title: "Examen de conciencia", desc: "Pedir luz al Espíritu Santo y revisar mi vida ante Dios desde la última confesión." },
  { num: 2, title: "Dolor de los pecados", desc: "Arrepentirme sinceramente por amor a Dios (contrición perfecta) o por temor del castigo (atrición)." },
  { num: 3, title: "Propósito de enmienda", desc: "Decidir con firmeza no volver a pecar y evitar las ocasiones próximas de pecado." },
  { num: 4, title: "Decir los pecados al confesor", desc: "Confesar los pecados mortales en número y especie. Los veniales también es muy recomendable." },
  { num: 5, title: "Cumplir la penitencia", desc: "Realizar la oración u obra que el sacerdote indique como reparación." },
];
