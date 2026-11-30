// Herramientas para los malos momentos: ejercicios guiados paso a paso.
// Tipos de paso:
//   scale → intensidad del malestar de 0 a 10 (al principio y al final, para ver el cambio)
//   text  → una pregunta y un espacio para escribir
//   info  → una instrucción para hacer (sin escribir), opcionalmente con segundos de pausa

export const FEELINGS = [
  { id: 'ansiedad', label: 'Ansiedad', emoji: '😰' },
  { id: 'enfado',   label: 'Enfado',   emoji: '😠' },
  { id: 'tristeza', label: 'Tristeza', emoji: '😢' },
  { id: 'agobio',   label: 'Agobio',   emoji: '🤯' },
  { id: 'miedo',    label: 'Miedo',    emoji: '😨' },
  { id: 'critica',  label: 'Me critico', emoji: '😞' },
  { id: 'vueltas',  label: 'Le doy vueltas', emoji: '🌀' },
  { id: 'soledad',  label: 'Soledad',  emoji: '🫥' },
];

export const TOOLS = [
  { id: 't-abc', title: 'Registro ABC', color: 'blue', icon: 'brain', minutes: 8, for: ['ansiedad', 'enfado', 'tristeza', 'vueltas'],
    intro: 'Separa lo que pasó, lo que pensaste y lo que sentiste. Después pon a prueba ese pensamiento.',
    src: 'Albert Ellis; David Burns, Sentirse bien',
    steps: [
      { type: 'scale', q: '¿Cuánto malestar sientes ahora mismo?' },
      { type: 'text', q: 'A · ¿Qué ha pasado?', hint: 'Solo los hechos, como lo grabaría una cámara.' },
      { type: 'text', q: 'B · ¿Qué te has dicho a ti mismo?', hint: 'El pensamiento automático: «Siempre me pasa a mí», «No le importo»…' },
      { type: 'text', q: 'C · ¿Qué has sentido y qué has hecho?', hint: 'Emociones, sensaciones en el cuerpo, reacciones.' },
      { type: 'text', q: 'D · ¿Qué pruebas tienes a favor y en contra de ese pensamiento?', hint: 'Como un juez imparcial.' },
      { type: 'text', q: '¿Qué le dirías a un buen amigo que pensara eso?', hint: 'Sé tan justo contigo como con él.' },
      { type: 'text', q: 'E · ¿Qué forma más realista y útil hay de verlo?', hint: 'No tiene que ser positiva, solo más justa.' },
      { type: 'scale', q: '¿Y ahora, cuánto malestar sientes?' },
    ] },

  { id: 't-control', title: 'Dicotomía del control', color: 'violet', icon: 'column', minutes: 5, for: ['ansiedad', 'agobio', 'vueltas', 'miedo'],
    intro: 'Separa lo que depende de ti de lo que no. Actúa sobre lo primero y suelta lo segundo.',
    src: 'Epicteto, Enquiridión 1',
    steps: [
      { type: 'scale', q: '¿Cuánto te pesa esto ahora mismo?' },
      { type: 'text', q: '¿Qué te preocupa?', hint: 'Escríbelo en una o dos frases.' },
      { type: 'text', q: '¿Qué parte NO depende de ti?', hint: 'Lo que piensen otros, el resultado, el pasado, el azar…' },
      { type: 'info', q: 'Lee lo que acabas de escribir y di en voz baja: «Esto no está en mi mano. Lo suelto».', seconds: 10 },
      { type: 'text', q: '¿Qué parte SÍ depende de ti?', hint: 'Tus actos, tus palabras, tu actitud, tu esfuerzo.' },
      { type: 'text', q: '¿Cuál es la acción más pequeña que puedes hacer hoy?', hint: 'Algo concreto y alcanzable.' },
      { type: 'scale', q: '¿Y ahora, cuánto te pesa?' },
    ] },

  { id: 't-notario', title: 'Describe sin juzgar', color: 'orange', icon: 'pen', minutes: 4, for: ['enfado', 'vueltas'],
    intro: 'Separa los hechos de la historia que te cuentas sobre ellos. La emoción suele venir de la historia.',
    src: 'Marco Aurelio, Meditaciones VI.13',
    steps: [
      { type: 'scale', q: '¿Cuánto te molesta ahora mismo?' },
      { type: 'text', q: 'Cuéntalo como lo sientes, sin filtro.', hint: 'Desahógate. Nadie más lo va a leer.' },
      { type: 'text', q: 'Ahora cuéntalo como un notario.', hint: 'Solo hechos observables. Sin adjetivos ni suposiciones sobre lo que el otro pensaba.' },
      { type: 'text', q: '¿Qué diferencia ves entre las dos versiones?', hint: '¿Qué parte de tu malestar venía de la interpretación?' },
      { type: 'scale', q: '¿Y ahora, cuánto te molesta?' },
    ] },

  { id: 't-rain', title: 'RAIN', color: 'green', icon: 'wave', minutes: 6, for: ['tristeza', 'ansiedad', 'miedo', 'soledad'],
    intro: 'Cuatro pasos para atravesar una emoción difícil en lugar de huir de ella.',
    src: 'Tara Brach, Compasión radical',
    steps: [
      { type: 'scale', q: '¿Con qué intensidad sientes la emoción?' },
      { type: 'text', q: 'R · Reconoce: ¿qué emoción es?', hint: 'Ponle nombre: «Esto es tristeza», «Esto es miedo».' },
      { type: 'info', q: 'A · Acepta: deja que esté. No la apartes ni la alimentes. Respira con ella.', seconds: 30 },
      { type: 'text', q: 'I · Investiga: ¿dónde la sientes en el cuerpo? ¿Qué necesita esta parte de ti?', hint: 'Con curiosidad, como si miraras a un niño asustado.' },
      { type: 'text', q: 'N · Nutre: ¿qué palabras amables te dirías ahora?', hint: 'Si quieres, pon una mano en el pecho mientras las escribes.' },
      { type: 'scale', q: '¿Y ahora, con qué intensidad la sientes?' },
    ] },

  { id: 't-compasion', title: 'Pausa de autocompasión', color: 'rose', icon: 'heart', minutes: 4, for: ['critica', 'tristeza', 'soledad'],
    intro: 'Para cuando eres demasiado duro contigo. Trátate como tratarías a alguien que quieres.',
    src: 'Kristin Neff, Sé amable contigo mismo',
    steps: [
      { type: 'scale', q: '¿Cuánto te duele ahora mismo?' },
      { type: 'text', q: '¿Qué te estás diciendo a ti mismo?', hint: 'Escribe la crítica tal cual suena en tu cabeza.' },
      { type: 'info', q: 'Pon una mano en el pecho y di: «Este es un momento difícil».', seconds: 10 },
      { type: 'info', q: 'Di: «A todo el mundo le pasa. No estoy solo en esto».', seconds: 10 },
      { type: 'text', q: '¿Qué le dirías a un amigo que estuviera en tu lugar?', hint: 'Escríbelo como si le escribieras a él.' },
      { type: 'text', q: 'Ahora dítelo a ti, con tu nombre.', hint: '«[Tu nombre], es normal que…»' },
      { type: 'scale', q: '¿Y ahora, cuánto te duele?' },
    ] },

  { id: 't-defusion', title: 'Despegarte de un pensamiento', color: 'indigo', icon: 'bulb', minutes: 4, for: ['vueltas', 'critica', 'ansiedad'],
    intro: 'Los pensamientos no son hechos. Aprende a verlos pasar en lugar de quedarte atrapado en ellos.',
    src: 'Russ Harris, La trampa de la felicidad',
    steps: [
      { type: 'scale', q: '¿Cuánta fuerza tiene ese pensamiento ahora?' },
      { type: 'text', q: '¿Qué pensamiento se te repite?', hint: 'Escríbelo en una frase: «No soy suficiente», «Va a salir mal»…' },
      { type: 'info', q: 'Repítelo en tu cabeza empezando por: «Estoy teniendo el pensamiento de que…».', seconds: 15 },
      { type: 'info', q: 'Ahora: «Me doy cuenta de que estoy teniendo el pensamiento de que…». Nota la distancia.', seconds: 15 },
      { type: 'text', q: 'Ponle nombre a esa historia, como si fuera una película.', hint: 'Por ejemplo: «Ya está aquí la historia de “no valgo”».' },
      { type: 'text', q: 'Si ese pensamiento no te frenara, ¿qué harías ahora?', hint: 'Una acción guiada por lo que te importa.' },
      { type: 'scale', q: '¿Y ahora, cuánta fuerza tiene?' },
    ] },

  { id: 't-perspectiva', title: 'Gana perspectiva', color: 'blue', icon: 'compass', minutes: 4, for: ['agobio', 'ansiedad', 'enfado'],
    intro: 'Mira el problema con distancia en el tiempo y en el espacio. Muchas cosas encogen al alejarte.',
    src: 'Marco Aurelio, Meditaciones IX.30; Carl Sagan, Un punto azul pálido',
    steps: [
      { type: 'scale', q: '¿Cómo de grave te parece ahora mismo?' },
      { type: 'text', q: '¿Qué está pasando?', hint: 'En pocas frases.' },
      { type: 'text', q: '¿Cómo lo verás dentro de una semana? ¿Y dentro de un año? ¿Y dentro de cinco?', hint: 'Sé honesto.' },
      { type: 'info', q: 'Cierra los ojos. Imagina que te elevas: tu casa, tu ciudad, el país, la Tierra entera como un punto azul. Mira desde ahí tu problema.', seconds: 30 },
      { type: 'text', q: '¿Qué es lo que de verdad importa aquí?', hint: '¿Qué querrás haber hecho cuando mires atrás?' },
      { type: 'scale', q: '¿Y ahora, cómo de grave te parece?' },
    ] },

  { id: 't-peor', title: 'El peor escenario', color: 'violet', icon: 'shield', minutes: 6, for: ['miedo', 'ansiedad'],
    intro: 'Mira el miedo de frente. Casi siempre es más soportable de lo que la mente te dice.',
    src: 'Séneca, Cartas a Lucilio 13 y 24',
    steps: [
      { type: 'scale', q: '¿Cuánto miedo sientes ahora?' },
      { type: 'text', q: '¿Qué es lo peor que podría pasar?', hint: 'Escríbelo con claridad. Ponerle palabras ya le quita fuerza.' },
      { type: 'text', q: 'Si pasara, ¿cómo lo afrontarías? ¿Quién te ayudaría?', hint: 'Has superado cosas difíciles antes.' },
      { type: 'text', q: '¿Qué es lo más probable que pase en realidad?', hint: 'No lo peor ni lo mejor: lo más probable.' },
      { type: 'text', q: '¿Qué puedes hacer hoy para prepararte o reducir el riesgo?', hint: 'Una acción concreta.' },
      { type: 'scale', q: '¿Y ahora, cuánto miedo sientes?' },
    ] },

  { id: 't-sentidos', title: 'Vuelve al presente (5-4-3-2-1)', color: 'green', icon: 'lotus', minutes: 3, for: ['ansiedad', 'agobio', 'miedo'],
    intro: 'Cuando la mente se acelera, los sentidos te traen de vuelta al aquí y ahora.',
    src: 'Técnica de anclaje sensorial',
    steps: [
      { type: 'scale', q: '¿Cuánta ansiedad sientes?' },
      { type: 'text', q: 'Nombra 5 cosas que puedas ver.', hint: 'Fíjate en detalles: colores, formas, luz.' },
      { type: 'text', q: 'Nombra 4 cosas que puedas tocar.', hint: 'Tócalas de verdad: la ropa, la mesa, tu piel.' },
      { type: 'text', q: 'Nombra 3 cosas que puedas oír.', hint: 'Incluso los sonidos más lejanos.' },
      { type: 'text', q: 'Nombra 2 cosas que puedas oler y 1 que puedas saborear.', hint: 'Si no hay nada, recuerda un olor que te guste.' },
      { type: 'scale', q: '¿Y ahora, cuánta ansiedad sientes?' },
    ] },

  { id: 't-ira', title: 'Antes de reaccionar', color: 'orange', icon: 'timer', minutes: 3, for: ['enfado'],
    intro: 'Para cuando estás a punto de decir o hacer algo de lo que te puedes arrepentir.',
    src: 'Séneca, Sobre la ira',
    steps: [
      { type: 'scale', q: '¿Cuánto enfado sientes ahora?' },
      { type: 'info', q: 'Para. No respondas todavía. Haz cinco respiraciones lentas, soltando el aire despacio.', seconds: 30 },
      { type: 'text', q: '¿Qué te ha hecho enfadar exactamente?', hint: 'Los hechos, sin interpretaciones.' },
      { type: 'text', q: '¿Cómo quieres recordar mañana lo que hiciste hoy?', hint: 'Imagina a tu mejor versión respondiendo.' },
      { type: 'text', q: '¿Qué vas a hacer o decir?', hint: 'Si no lo tienes claro, la mejor respuesta puede ser esperar.' },
      { type: 'scale', q: '¿Y ahora, cuánto enfado sientes?' },
    ] },

  { id: 't-valores', title: 'Cuando te sientes perdido', color: 'indigo', icon: 'compass', minutes: 5, for: ['tristeza', 'soledad', 'agobio'],
    intro: 'Cuando nada tiene sentido, vuelve a lo que te importa. Los valores son una brújula.',
    src: 'Russ Harris, La trampa de la felicidad; Viktor Frankl',
    steps: [
      { type: 'scale', q: '¿Cómo de perdido te sientes?' },
      { type: 'text', q: '¿Qué es lo que más te importa en la vida?', hint: 'Personas, valores, cosas que te hacen sentir vivo.' },
      { type: 'text', q: '¿Qué tipo de persona quieres ser incluso en un día como hoy?', hint: 'Tres palabras bastan.' },
      { type: 'text', q: '¿Qué pequeño acto podrías hacer ahora que vaya en esa dirección?', hint: 'Llamar a alguien, salir a caminar, ordenar algo, escribir.' },
      { type: 'scale', q: '¿Y ahora, cómo de perdido te sientes?' },
    ] },
];
