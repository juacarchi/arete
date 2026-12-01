// Meditaciones guiadas: instrucciones por fases (segundo de inicio y texto).
// La app las muestra en pantalla y, si está activada, una voz las lee en voz alta.
export const GUIDED = {
  pr11: [ // Bondad amorosa · 10 min
    [0, 'Siéntate cómodo, cierra los ojos y respira tres veces despacio.'],
    [30, 'Piensa en ti. Repite en silencio, despacio: que esté bien, que esté en paz, que esté libre de sufrimiento.'],
    [150, 'Ahora piensa en alguien a quien quieres. Visualiza su cara y dile en silencio: que estés bien, que estés en paz, que estés libre de sufrimiento.'],
    [270, 'Piensa en alguien neutro, alguien a quien ves pero apenas conoces. Deséale lo mismo: que estés bien, que estés en paz.'],
    [390, 'Ahora alguien con quien tengas alguna dificultad. Empieza por alguien leve. No se trata de justificarle, sino de soltar. Que estés bien, que estés en paz.'],
    [510, 'Amplía el círculo: tu barrio, tu ciudad, el mundo entero. Que todos los seres estén bien. Que todos estén en paz.'],
    [575, 'Vuelve poco a poco a tu respiración. Cuando quieras, abre los ojos.'],
  ],
  pr10: [ // Escaneo corporal · 15 min
    [0, 'Túmbate boca arriba, con los brazos a los lados. Cierra los ojos y nota el peso de tu cuerpo sobre el suelo.'],
    [60, 'Lleva la atención a los pies: los dedos, las plantas, los talones. Solo observa lo que hay, sin cambiar nada.'],
    [150, 'Sube a los tobillos y las pantorrillas. Si notas tensión, respira hacia esa zona.'],
    [240, 'Las rodillas y los muslos. Nota su peso, su temperatura.'],
    [330, 'La cadera y la pelvis. Deja que se relajen con cada exhalación.'],
    [420, 'El abdomen. Siente cómo sube y baja con la respiración.'],
    [510, 'El pecho y la espalda. Nota el latido, el contacto con el suelo.'],
    [600, 'Las manos y los brazos, desde la punta de los dedos hasta los hombros.'],
    [690, 'Los hombros y el cuello, donde solemos guardar la tensión. Suéltala al exhalar.'],
    [780, 'La cara: la mandíbula, los labios, los ojos, la frente. Relaja cada músculo.'],
    [850, 'Ahora siente el cuerpo entero respirando, como un todo.'],
    [890, 'Mueve suavemente los dedos y, cuando quieras, abre los ojos.'],
  ],
  pr9: [ // Atención a la respiración · 10 min
    [0, 'Siéntate con la espalda recta y los hombros relajados. Cierra los ojos.'],
    [40, 'Nota dónde sientes más la respiración: la nariz, el pecho o el abdomen. Quédate ahí.'],
    [180, 'Si te has distraído, es normal. Nota adónde fuiste y vuelve a la respiración, sin juzgarte.'],
    [300, 'Cuenta las respiraciones del uno al diez. Si te pierdes, vuelve a empezar desde uno.'],
    [420, 'Suelta el conteo. Solo respira y observa.'],
    [530, 'Amplía la atención a todo el cuerpo, a los sonidos de alrededor.'],
    [585, 'Respira hondo una última vez. Cuando quieras, abre los ojos.'],
  ],
  pr3: [ // La vista desde arriba · 5 min
    [0, 'Cierra los ojos y respira hondo tres veces.'],
    [30, 'Visualízate en el lugar donde estás ahora: la habitación, tu postura, lo que te rodea.'],
    [75, 'Empieza a elevarte. Ves el edificio desde arriba, luego tu calle, tu barrio.'],
    [120, 'Sigue subiendo: la ciudad entera, el país, las montañas, el mar.'],
    [165, 'Más arriba: el continente, la Tierra girando en el espacio, un punto azul.'],
    [210, 'Desde aquí, mira tu preocupación. ¿Qué tamaño tiene ahora?'],
    [265, 'Vuelve despacio, bajando hasta tu sitio. Abre los ojos.'],
  ],
  pr14: [ // Pausa de autocompasión · 3 min
    [0, 'Piensa en algo que te esté haciendo sufrir ahora. Deja que aparezca la emoción.'],
    [40, 'Pon una mano en el pecho y di en silencio: este es un momento difícil.'],
    [80, 'Recuerda: el sufrimiento es parte de la vida. No estás solo en esto.'],
    [120, 'Dite con cariño: que pueda ser amable conmigo. Que pueda darme lo que necesito.'],
    [160, 'Respira hondo. Quédate un momento con esa amabilidad.'],
  ],
  pr1: [ // Premeditatio malorum · 5 min
    [0, 'Cierra los ojos y piensa en tu día, o en el reto que tienes por delante.'],
    [60, 'Imagina con calma qué podría torcerse. Sin dramatizar, como quien revisa un plan.'],
    [150, 'Para cada cosa, pregúntate: ¿qué depende de mí? ¿Cómo respondería con virtud?'],
    [240, 'Dite: lo he ensayado. Si ocurre, no me pillará por sorpresa.'],
    [285, 'Respira hondo y abre los ojos.'],
  ],
  pr5: [ // Memento mori · 3 min
    [0, 'Respira despacio. Recuerda que tu vida es finita. No como amenaza, sino como claridad.'],
    [50, 'Piensa en las personas que quieres y en lo que de verdad importa.'],
    [100, 'Pregúntate: ¿qué estoy posponiendo que no debería?'],
    [145, 'Elige una acción pequeña para hoy. Abre los ojos.'],
  ],
  pr6: [ // Visualización negativa · 3 min
    [0, 'Elige algo o a alguien que das por sentado.'],
    [50, 'Imagina por un momento que ya no está. Nota lo que sientes.'],
    [100, 'Vuelve al presente: todavía lo tienes.'],
    [140, 'Siente gratitud. Si puedes, exprésala hoy.'],
  ],
  pr12: [ // RAIN · 5 min
    [0, 'Piensa en una emoción difícil que estés sintiendo. Cierra los ojos.'],
    [40, 'Reconócela: ponle nombre. Esto es tristeza, miedo, rabia…'],
    [100, 'Acéptala: deja que esté, sin pelear con ella. Respira con ella.'],
    [160, 'Investiga con curiosidad: ¿dónde la sientes en el cuerpo? ¿Qué necesita?'],
    [230, 'Nútrete: pon una mano en el pecho y dite algo amable.'],
    [285, 'Respira hondo y vuelve poco a poco.'],
  ],
};

// Voz guía en español (síntesis de voz del propio iPhone)
let voice = null;
function pickVoice() {
  const vs = window.speechSynthesis?.getVoices?.() || [];
  voice = vs.find(v => v.lang === 'es-ES') || vs.find(v => v.lang?.startsWith('es')) || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
export function speak(text) {
  if (!window.speechSynthesis) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES'; if (voice) u.voice = voice;
    u.rate = 0.88; u.pitch = 1;
    speechSynthesis.speak(u);
  } catch (e) { /* sin voz */ }
}
export const stopSpeaking = () => { try { window.speechSynthesis?.cancel(); } catch (e) { /* nada */ } };
