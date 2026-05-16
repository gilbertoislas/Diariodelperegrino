// Static prayer content extracted from "La Guía del Peregrino 2014"
// All content stored locally - works offline.

export type Prayer = {
  id: string;
  title: string;
  category: string;
  text: string;
};

export const PRAYERS: Prayer[] = [
  {
    id: "padre_nuestro",
    title: "Padre Nuestro",
    category: "basicas",
    text: "Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga tu reino; hágase tu voluntad en la tierra como en el cielo; danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en tentación, y líbranos del mal. Amén.",
  },
  {
    id: "ave_maria",
    title: "Ave María",
    category: "basicas",
    text: "Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita Tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros pecadores, ahora y en la hora de nuestra muerte. Amén.",
  },
  {
    id: "gloria",
    title: "Gloria",
    category: "basicas",
    text: "Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.",
  },
  {
    id: "credo",
    title: "Credo",
    category: "basicas",
    text: "Creo en un solo Dios, Padre todopoderoso, Creador del cielo y de la tierra, de todo lo visible y lo invisible. Creo en un solo Señor, Jesucristo, Hijo único de Dios, nacido del Padre antes de todos los siglos. Dios de Dios, Luz de Luz, Dios verdadero de Dios verdadero; engendrado, no creado, de la misma naturaleza que el Padre, por quien todo fue hecho; que por nosotros los hombres y por nuestra salvación bajó del cielo, y por obra del Espíritu Santo se encarnó de María, la Virgen, y se hizo hombre; y por nuestra causa fue crucificado en los tiempos de Poncio Pilato, padeció y fue sepultado, y resucitó al tercer día, según las Escrituras. Y subió al cielo, y está sentado a la derecha del Padre; y de nuevo vendrá con gloria para juzgar a vivos y muertos, y su reino no tendrá fin. Creo en el Espíritu Santo, Señor y dador de vida, que procede del Padre y del Hijo; que con el Padre y el Hijo recibe una misma adoración y gloria, y que habló por los profetas. Creo en la Iglesia, que es una, santa, católica y apostólica. Confieso que hay un solo Bautismo para el perdón de los pecados. Espero la resurrección de los muertos y la vida del mundo futuro. Amén.",
  },
  {
    id: "angelus",
    title: "Ángelus",
    category: "basicas",
    text: "V. El Ángel del Señor anunció a María.\nR. Y concibió por obra del Espíritu Santo.\nDios te salve, María...\n\nV. He aquí la esclava del Señor.\nR. Hágase en mí según tu palabra.\nDios te salve, María...\n\nV. El Verbo se hizo carne.\nR. Y habitó entre nosotros.\nDios te salve, María...\n\nV. Ruega por nosotros, Santa Madre de Dios.\nR. Para que seamos dignos de alcanzar las promesas de Cristo.\n\nInfunde, Señor, tu gracia en nuestras almas, para que, los que hemos conocido por el anuncio del Ángel la encarnación de tu Hijo Jesucristo, lleguemos por los méritos de su pasión y su cruz a la gloria de la resurrección. Por el mismo Cristo, nuestro Señor. Amén.",
  },
  {
    id: "regina_coeli",
    title: "Regina Coeli",
    category: "basicas",
    text: "V. Reina del cielo, alégrate. R. Aleluya.\nV. Porque el que mereciste llevar en tu seno. R. Aleluya.\nV. Resucitó, según lo había predicho. R. Aleluya.\nV. Ruega por nosotros a Dios. R. Aleluya.\n\nOh Dios, que has alegrado al mundo por la resurrección de tu Hijo nuestro Señor Jesucristo; te rogamos nos concedas que, por la intercesión de la Virgen María su Madre, alcancemos los goces de la vida eterna. Amén.",
  },
  {
    id: "angel_guarda",
    title: "Ángel de la Guarda",
    category: "basicas",
    text: "Ángel de Dios, bajo cuya custodia me puso el Señor con amorosa piedad; a mí, que soy tu encomendado, alúmbrame hoy, guárdame, rígeme y gobiérname. Amén.",
  },
  {
    id: "acto_contricion",
    title: "Acto de Contrición",
    category: "basicas",
    text: "Pésame, Dios mío, y me arrepiento de todo corazón, de haberte ofendido. Pésame por el infierno que merecí, y por el cielo que perdí. Pero mucho más me pesa, porque pecando, ofendí a un Dios tan bueno y tan grande como Tú. Antes querría haber muerto que haberte ofendido, y propongo firmemente no pecar más y ahuyentar las ocasiones de pecado. ¡Jesús mío, misericordia!",
  },
  {
    id: "ofrecimiento_obras",
    title: "Ofrecimiento de Obras (Mañana)",
    category: "manana",
    text: "En el nombre del Padre y del Hijo y del Espíritu Santo. Amén.\n\nAl Rey de los siglos, inmortal e invisible. Al solo Dios, honor y gloria por los siglos de los siglos. Amén.\n\nSeñor, Dios omnipotente, que nos has hecho llegar al principio de este día, fortalécenos hoy con tu virtud para que no caigamos durante el día en pecado alguno, sino que todas nuestras palabras, pensamientos y obras se dirijan a practicar tu santa ley. Por Nuestro Señor Jesucristo. Amén.\n\nUnidos por la gracia, a todos los miembros de tu Universal Iglesia, te ofrecemos, Señor, nuestro ser y nuestro obrar, nuestro pensar, sentir y querer, a fin de que sirvan a tu gloria en la obra de la dilatación de tu Reino.\n\nQue toda nuestra vida sea una continua y progresiva conversión, y que todos nuestros actos sean un encuentro contigo, Señor, y con los hombres, nuestros hermanos.\n\nDígnate, Señor, Dios del cielo y de la tierra, dirigir y santificar, regir y gobernar en este día nuestras almas y nuestros cuerpos, nuestros sentidos, palabras y obras, según tu ley y por el camino de tus preceptos, para que, aquí y en la eternidad, por tu ayuda, merezcamos ser salvos y libres. Amén.\n\nConsagración: ¡Señora y Madre mía! Yo me ofrezco del todo a Ti. Y, en prueba de mi filial afecto, te consagro en este día mis ojos, mis oídos, mi lengua, mi corazón, en una palabra todo mi ser. Ya que soy todo tuyo, Madre de bondad, guárdame y defiéndeme como cosa y posesión tuya. Amén.",
  },
  {
    id: "oracion_noche",
    title: "Oración de la Noche",
    category: "noche",
    text: "Antes que termine el día pedimos, Creador excelso, que por tu clemencia seas custodio y defensor nuestro. Vayan lejos los fantasmas de la noche y malos sueños; y a nuestro enemigo enfrena, porque no manche los cuerpos. Hazlo, Padre piadosísimo, y tú, su igual Unigénito, que reinas con el Espíritu Santo por siglos eternos. Amén.\n\nEn tus manos, Señor, encomiendo mi espíritu. Nos redimiste, Señor, Dios de verdad.\n\nSálvanos, Señor, mientras velamos, guárdanos mientras dormimos, porque velemos con Cristo y descansemos en paz. Amén.\n\nTe suplicamos, Señor, que visites esta casa y apartes lejos de ella todas las asechanzas del enemigo; habiten en ella tus Santos Ángeles, que nos guarden en tu paz y tu bendición permanezca siempre con nosotros. Por Jesucristo Nuestro Señor. Amén.\n\nBajo tu amparo nos acogemos, Santa Madre de Dios. No desprecies nuestras plegarias en la necesidad y de todo peligro, ¡líbranos siempre!",
  },
  {
    id: "accion_gracias",
    title: "Acción de Gracias",
    category: "gracias",
    text: "Te damos gracias Señor por esta jornada que termina. Y también por los obsequios que recibimos de los hermanos, invisibles unos, los de la comunión de los santos, y visibles otros, envueltos en tanta bondad. ¡Sí! es justo y necesario. Es nuestro deber el serte agradecidos. Por la vida que siguió acompañándonos hoy, por el aire que respiramos, por el alimento, hasta por lo que no nos hizo bien, por las espinas, por las debilidades y miserias. Por todo Padre, te damos gracias. Y también te ofrecemos retomar nuestras decisiones con pulso firme, con esperanza cierta.",
  },
  {
    id: "alma_cristo",
    title: "Alma de Cristo",
    category: "eucaristia",
    text: "Alma de Cristo, santifícame. Cuerpo de Cristo, sálvame. Sangre de Cristo, embriágame. Agua del costado de Cristo, lávame. Pasión de Cristo, confórtame. ¡Oh, buen Jesús!, óyeme. Dentro de tus llagas, escóndeme. No permitas que me aparte de Ti. Del enemigo malo, defiéndeme. En la hora de mi muerte, llámame. Y mándame ir a Ti, para que con tus Santos te alabe, por los siglos de los siglos. Amén.",
  },
  {
    id: "meditacion_preparatoria",
    title: "Oración Preparatoria (Meditación)",
    category: "meditacion",
    text: "Ven, Espíritu Santo, llena los corazones de tus fieles y enciende en ellos el fuego de tu amor. Envía, Señor, tu Espíritu y todo será creado. Y renovarás todas las cosas.\n\nPadre Dios, que iluminaste los corazones de tus hijos con la luz del Espíritu Santo, haznos dóciles a tu Espíritu, para gustar siempre del bien y gozar de su consuelo. Por Cristo nuestro Señor. Amén.\n\nCreo, Señor, que estás aquí presente. Aunque mis ojos no te vean, te siente mi fe. Aparta de mí los pensamientos extraños. Haz que comprenda las verdades que en esta meditación quieres enseñarme. Que me decida a practicarlas. Tu siervo te escucha. ¡Habla, Señor, a mi alma!\n\nSanta María, medianera de todas las gracias, ayúdame para que escuche y siga la voz del Señor.",
  },
  {
    id: "meditacion_gracias",
    title: "Acción de Gracias a la Meditación",
    category: "meditacion",
    text: "Te doy gracias, Padre, por los buenos pensamientos y propósitos que me has inspirado en esta meditación. Te ofrezco como respuesta el compromiso de ser fiel a lo que me has pedido; concédeme las gracias necesarias para llevarlo a la práctica.\n\nSanta María, Madre de Dios, ruega por nosotros ahora y en todo momento. Amén.",
  },
  {
    id: "salve_regina",
    title: "Salve Regina",
    category: "basicas",
    text: "Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra, Dios te salve, a Ti clamamos los desterrados hijos de Eva; a Ti suspiramos, gimiendo y llorando en este valle de lágrimas. Ea, pues, Señora abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos. Y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clemente! ¡Oh piadosa! ¡Oh dulce Virgen María!",
  },
];

export const ROSARIO_MISTERIOS = {
  gozosos: {
    name: "Misterios de Gozo",
    days: "Lunes y Sábado",
    misterios: [
      { num: 1, title: "La encarnación del Hijo de Dios", cite: "Lc. 1, 28-38" },
      { num: 2, title: "La visitación de María a Santa Isabel", cite: "Lc. 1, 39-45" },
      { num: 3, title: "El nacimiento de Jesús en Belén", cite: "Lc. 2, 7" },
      { num: 4, title: "La purificación de la Virgen María", cite: "Lc. 2, 22" },
      { num: 5, title: "El niño Jesús perdido y hallado en el templo", cite: "Lc. 2, 42-49" },
    ],
  },
  dolorosos: {
    name: "Misterios de Dolor",
    days: "Martes y Viernes",
    misterios: [
      { num: 1, title: "La oración de Cristo en Getsemaní", cite: "Lc. 22, 41-44" },
      { num: 2, title: "La flagelación de nuestro Señor", cite: "Jn. 19, 1" },
      { num: 3, title: "La coronación de espinas", cite: "Mt. 27, 29" },
      { num: 4, title: "Jesús con la cruz a cuestas", cite: "Jn. 19, 17" },
      { num: 5, title: "La crucifixión y muerte del Redentor", cite: "Lc. 23, 33" },
    ],
  },
  gloriosos: {
    name: "Misterios de Gloria",
    days: "Miércoles y Domingo",
    misterios: [
      { num: 1, title: "La triunfante resurrección de Jesucristo", cite: "Rom. 6, 9" },
      { num: 2, title: "La ascensión de Jesucristo a los cielos", cite: "Lc. 23, 51" },
      { num: 3, title: "La venida del Espíritu Santo", cite: "Hech. 2, 1-4" },
      { num: 4, title: "La asunción de la Virgen a los cielos", cite: "" },
      { num: 5, title: "La coronación de María como Reina", cite: "" },
    ],
  },
  luminosos: {
    name: "Misterios de Luz",
    days: "Jueves",
    misterios: [
      { num: 1, title: "El bautismo de Jesús en el Jordán", cite: "Mt 3, 13-17" },
      { num: 2, title: "Las bodas de Caná", cite: "Jn. 2, 1-12" },
      { num: 3, title: "El anuncio del Reino de Dios", cite: "Mc. 1, 15" },
      { num: 4, title: "La transfiguración del Señor", cite: "Lc. 9, 28-35" },
      { num: 5, title: "La institución de la Eucaristía", cite: "Mt. 26, 26-29" },
    ],
  },
};

export function getMisterioOfDay() {
  const d = new Date().getDay(); // 0 Sun, 1 Mon...
  if (d === 1 || d === 6) return { key: "gozosos", ...ROSARIO_MISTERIOS.gozosos };
  if (d === 2 || d === 5) return { key: "dolorosos", ...ROSARIO_MISTERIOS.dolorosos };
  if (d === 4) return { key: "luminosos", ...ROSARIO_MISTERIOS.luminosos };
  return { key: "gloriosos", ...ROSARIO_MISTERIOS.gloriosos };
}

export const VIA_CRUCIS_ESTACIONES = [
  { num: 1, title: "Jesús es condenado a muerte", text: "Jesús frente a Pilatos. Hay una guerra a muerte entre el mundo y Cristo. Hay que escoger bandera y partido. ¡Señor! Dime que no soy del mundo; dime que no es posible servir a dos señores." },
  { num: 2, title: "Jesús con la cruz a cuestas", text: "Recibe Él, con amor, el madero donde van mis pecados. Ahora quiero aprender de Él, y marchar tras Él con la cruz mía. ¡Señor! Porque quiero ser tu discípulo, quiero negarme y llevar mi cruz." },
  { num: 3, title: "Jesús cae por primera vez", text: "Y cayó porque le pesaba mi carga. Si me pesa la vida, si caigo, acuérdeme, le pesaba a Él mi cruz. ¡Señor! Hazme tu yugo suave y tu carga ligera." },
  { num: 4, title: "Jesús encuentra a su Madre", text: "Siete espadas atraviesan el corazón de Ella. Se las clavo yo, que llevo así a Jesús por las calles de Jerusalén. ¡Señor! Haz que mi corazón de piedra se haga corazón de carne." },
  { num: 5, title: "El Cirineo ayuda a llevar la cruz", text: "Egoísta como el de Cirene, contemplo a Jesús con su carga. ¿No será el amor los que me obligue a salir de mi abulia y pedirle al Señor que me deje tomar parte de su Cruz? ¡Señor! Dame tu Cruz." },
  { num: 6, title: "La Verónica enjuga el rostro de Jesús", text: "Cobarde, no me atrevo a confesar a Jesús ante los hombres; no me atrevo a ser piadoso ante los demás. ¡Señor! Desata mi cobardía para que ante el mundo te proclame a Ti." },
  { num: 7, title: "Jesús cae por segunda vez", text: "Humillado, cae a los pies de los soldados. No había venido a ser servido, sino a servir. ¡Señor! Tu discípulo no quiere ser más que su Maestro." },
  { num: 8, title: "Jesús y las mujeres de Jerusalén", text: "Reprende el Señor aquellas lágrimas. Prefiere una compasión más viril, la que florece en contrición y penitencia. ¡Señor! Mírame; corrígeme; dime como a Lázaro: «Levántate y anda»." },
  { num: 9, title: "Jesús cae por tercera vez", text: "Una vez más cae por tierra; y una vez más surge y asciende para darme el Señor la lección de heroica perseverancia. ¡Jesús! Cuando veas que me sumerjo perdiendo la confianza, que tus manos me tomen." },
  { num: 10, title: "Jesús es despojado de sus vestiduras", text: "Despojado de todo, libre, sin las mil ataduras con que los hombres nos atamos a la tierra. ¡Señor! ¿Aprenderé a vaciar mi corazón de tierra, a entender lo que es pobreza, lo que eres Tú?" },
  { num: 11, title: "Jesús es crucificado", text: "Cae el martillo; traspasan los clavos la carne de Dios; mis pecados golpean. No te bajes, Señor, y escóndeme en tus llagas para que se duela allí mi espíritu." },
  { num: 12, title: "Jesús muere en la cruz", text: "Y habiendo dado una gran voz, inclinó la cabeza y expiró. En las manos de su Padre había puesto su espíritu; y en las de los hombres, su perdón, su sangre y su Madre. ¡Señor, Señor!, ¿Hasta cuándo?" },
  { num: 13, title: "Jesús es bajado de la cruz", text: "Sobre el seno de María queda el cadáver de Jesús. Ella, en silencio, contempla y llora. Jesús ha muerto. ¿Y yo, tras contemplar y pedir perdón, volveré otra vez a empezar?" },
  { num: 14, title: "Jesús es sepultado", text: "El sepulcro del Señor es urna de esperanza. Es silencio prometedor de victorias. ¡Ven Señor Jesús, ven! ¡Apunte la aurora de tu vida: ven!" },
];

export const FELICITACION_SABATINA = `A tu protección nos acogemos, Santa Madre de Dios. Acepta estas súplicas que te dirigimos en nuestra necesidad. Guárdanos, Señora, Virgen gloriosa y bendita.

ORACIÓN DE SAN BERNARDO

Acuérdate, ¡oh piadosísima Virgen María! Que jamás se ha oído decir que ninguno de los que han acudido a tu protección, implorando tu asistencia y reclamado tu auxilio, haya sido abandonado de Ti. Animado con esta confianza, a Ti también acudo, ¡Oh Virgen, Madre de las Vírgenes! Y aunque gimiendo bajo el peso de mis pecados, me atrevo a presentarme ante tu presencia soberana. No desprecies mis súplicas, oh Santa Madre de Dios; antes bien, escúchalas propicia y dígnate acogerlas favorablemente. Amén.

¡Virgen y Madre Inmaculada! Míranos con ojos propicios. Danos piedad verdadera, amor intenso a Jesucristo y a la Santa Iglesia, al Papa, al Obispo, a la Parroquia; haz que nuestras comuniones sean fervorosas; nuestras visitas a la Eucaristía, frecuentes; la práctica del bien constante; haznos amantísimos de Jesucristo y de Ti, nuestra excelsa Madre Inmaculada.

Dios te salve, María...

CONSAGRACIÓN

¡Señora y Madre mía! Yo me ofrezco del todo a Ti. Y en prueba de mi filial afecto, te consagro en este día: mis ojos, mis oídos, mi lengua, mi corazón; en una palabra todo mi ser. Ya que soy todo tuyo, Madre de bondad, guárdame y defiéndeme como cosa y posesión tuya. Amén.

PLEGARIA FINAL

¡Virgen Inmaculada! Recordando con el mayor agradecimiento tus bondades, nos postramos ante tu altar. Te aclamamos Reina y Señora. ¡Señora! Danos fuerza y valor. Queremos cumplir nuestras promesas con fidelidad. Viviremos en gracia para merecer las bendiciones de Dios. Queremos que Cristo reine en los hogares, en el trabajo, en las diversiones. Amén.`;

export const EXAMEN_CONCIENCIA_PASOS = [
  "Creo, Señor, que estás aquí presente. Te adoro. Te amo. Dame luz para conocer mis desviaciones y gracia para dolerme de ellas.",
  "¿Cómo fueron mis pensamientos, palabras y obras hoy? ¿Han sido dignas de un apóstol de Cristo?",
  "¿Mi pasión dominante me venció hoy? ¿Cuántas veces? ¿Cuál fue la causa?",
  "¿Cumplí con los medios de santificación: oración, meditación, rosario, misa, examen?",
  "¿Qué hice hoy para que se conozca y se ame más a Cristo?",
  "¿Fui generoso, valiente y alegre en mi apostolado?",
  "Pésame, Dios mío. Propongo firmemente no pecar más y ahuyentar las ocasiones de pecado.",
];
