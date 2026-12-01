// Modelo de la persona: 8 áreas que, juntas, llevan a la eudaimonía (vida plena).
// Inspirado en las virtudes estoicas, el modelo PERMA de Seligman y el bienestar psicológico de Ryff.

export const AREAS = {
  serenidad:     { name: 'Serenidad',          virtue: 'templanza', icon: 'wave',    color: 'blue',
    desc: 'Gestionar la ansiedad, la ira y el estrés sin que te dominen.',
    low: 'Las emociones intensas a menudo te arrastran.', high: 'Mantienes la calma cuando las cosas se tuercen.' },
  disciplina:    { name: 'Autodisciplina',     virtue: 'templanza', icon: 'target',  color: 'orange',
    desc: 'Hacer lo que te propones aunque no apetezca.',
    low: 'Te cuesta mantener hábitos y tiendes a aplazar.', high: 'Cumples lo que te prometes.' },
  coraje:        { name: 'Coraje',             virtue: 'coraje',    icon: 'shield',  color: 'rose',
    desc: 'Actuar a pesar del miedo, decir la verdad, salir de la zona cómoda.',
    low: 'El miedo decide por ti más de lo que te gustaría.', high: 'Te atreves con lo que importa.' },
  juicio:        { name: 'Perspectiva',        virtue: 'sabiduria', icon: 'owl',     color: 'violet',
    desc: 'Distinguir lo que depende de ti y ver las cosas en su justa medida.',
    low: 'Das muchas vueltas a lo que no puedes controlar.', high: 'Ves los problemas con claridad y distancia.' },
  conexion:      { name: 'Conexión',           virtue: 'justicia',  icon: 'heart',   color: 'green',
    desc: 'Relaciones cercanas, empatía, generosidad y gratitud.',
    low: 'Echas en falta cercanía o la descuidas.', high: 'Cuidas y te sientes cuidado por los tuyos.' },
  proposito:     { name: 'Propósito',          virtue: 'sabiduria', icon: 'compass', color: 'indigo',
    desc: 'Saber qué valoras y vivir de acuerdo con ello.',
    low: 'Tus días van algo a la deriva.', high: 'Sabes para qué haces lo que haces.' },
  presencia:     { name: 'Presencia',          virtue: 'templanza', icon: 'lotus',   color: 'green',
    desc: 'Atención plena: vivir el momento, menos piloto automático.',
    low: 'Pasas mucho tiempo distraído o en piloto automático.', high: 'Vives con atención lo que haces.' },
  autocompasion: { name: 'Amabilidad contigo', virtue: 'justicia',  icon: 'spark',   color: 'orange',
    desc: 'Tratarte con comprensión en lugar de con dureza.',
    low: 'Eres tu crítico más duro.', high: 'Te tratas como a un buen amigo.' },
};
export const AREA_IDS = Object.keys(AREAS);

// ── Test inicial: dos afirmaciones por área (rev = puntuación invertida) ──
export const LIKERT = ['Nada que ver conmigo', 'Poco', 'A veces', 'Bastante', 'Totalmente yo'];
export const ASSESSMENT = [
  { area: 'serenidad',     text: 'Cuando algo sale mal, me altero y me cuesta recuperar la calma.', rev: true },
  { area: 'disciplina',    text: 'Suelo posponer las tareas importantes aunque sé que debería hacerlas.', rev: true },
  { area: 'coraje',        text: 'Evito conversaciones o situaciones incómodas aunque sean necesarias.', rev: true },
  { area: 'juicio',        text: 'Le doy muchas vueltas a cosas que no puedo controlar.', rev: true },
  { area: 'conexion',      text: 'Me siento cercano y conectado con las personas importantes de mi vida.' },
  { area: 'proposito',     text: 'Tengo claro qué es lo que de verdad importa en mi vida.' },
  { area: 'presencia',     text: 'Paso gran parte del día en piloto automático o distraído con el móvil.', rev: true },
  { area: 'autocompasion', text: 'Cuando fallo, me hablo con mucha dureza.', rev: true },
  { area: 'serenidad',     text: 'Puedo sentir enfado o ansiedad sin que eso dirija lo que hago.' },
  { area: 'disciplina',    text: 'Mantengo durante semanas los hábitos que me propongo.' },
  { area: 'coraje',        text: 'Hago lo que creo correcto aunque me dé miedo o vergüenza.' },
  { area: 'juicio',        text: 'Cuando tengo un problema, consigo verlo con perspectiva.' },
  { area: 'conexion',      text: 'Expreso gratitud y ayudo a otros con frecuencia.' },
  { area: 'proposito',     text: 'Siento que mis días van a la deriva, sin una dirección clara.', rev: true },
  { area: 'presencia',     text: 'Disfruto con atención de los momentos que vivo.' },
  { area: 'autocompasion', text: 'Me trato con la misma comprensión que le daría a un buen amigo.' },
];

export const VALUES = ['Familia', 'Salud', 'Libertad', 'Honestidad', 'Aprendizaje', 'Amistad', 'Creatividad', 'Seguridad', 'Contribuir', 'Aventura', 'Paz interior', 'Logro', 'Amor', 'Fe', 'Naturaleza', 'Humor'];

// ── Preguntas diarias para conocerte mejor (una cada mañana) ──
// Cada respuesta ajusta ligeramente tus áreas.
export const KNOW = [
  { id: 'k1', text: 'Alguien te critica delante de otros. Tu primera reacción suele ser…', opts: [
    ['Defenderme o contraatacar', { serenidad: -6 }],
    ['Hundirme y darle vueltas durante horas', { autocompasion: -6, juicio: -3 }],
    ['Escuchar y valorar si tiene algo de razón', { juicio: 5, serenidad: 3 }],
    ['Callarme aunque no esté de acuerdo', { coraje: -5 }]] },
  { id: 'k2', text: 'Tienes una tarea importante pero aburrida. ¿Qué sueles hacer?', opts: [
    ['Hacerla cuanto antes', { disciplina: 6 }],
    ['Aplazarla hasta el último momento', { disciplina: -6 }],
    ['Empezar, pero distraerme a menudo', { presencia: -4, disciplina: -2 }],
    ['Buscarle sentido para motivarme', { proposito: 4 }]] },
  { id: 'k3', text: 'Al final de un día normal, lo que más sientes es…', opts: [
    ['Satisfacción por lo que he hecho', { proposito: 4, disciplina: 2 }],
    ['Cansancio, sin saber en qué se fue el día', { proposito: -5, presencia: -3 }],
    ['Preocupación por lo que queda pendiente', { serenidad: -5 }],
    ['Gratitud por algún momento', { conexion: 3, presencia: 3 }]] },
  { id: 'k4', text: 'Cuando cometes un error importante…', opts: [
    ['Me castigo mentalmente', { autocompasion: -6 }],
    ['Busco excusas o culpables', { juicio: -4 }],
    ['Lo reconozco y busco qué aprender', { autocompasion: 4, juicio: 3 }],
    ['Intento olvidarlo rápido', { coraje: -2, juicio: -2 }]] },
  { id: 'k5', text: '¿Cuánto tiempo pasas con el móvil sin un propósito claro?', opts: [
    ['Muy poco', { presencia: 5 }],
    ['Una o dos horas al día', { presencia: -2 }],
    ['Más de lo que me gustaría admitir', { presencia: -6, disciplina: -2 }],
    ['No lo sé', { presencia: -3 }]] },
  { id: 'k6', text: 'Hay una conversación difícil que deberías tener. Tú…', opts: [
    ['La tengo pronto, aunque me cueste', { coraje: 6 }],
    ['La aplazo esperando el momento perfecto', { coraje: -4 }],
    ['La evito y espero que se solucione sola', { coraje: -6 }],
    ['La preparo y la tengo con calma', { coraje: 4, juicio: 2 }]] },
  { id: 'k7', text: 'Si piensas en tus relaciones más cercanas…', opts: [
    ['Me siento querido y apoyado', { conexion: 6 }],
    ['Quiero más cercanía, pero no sé cómo', { conexion: -4 }],
    ['Me siento solo a menudo', { conexion: -6 }],
    ['Doy mucho más de lo que recibo', { conexion: -2, autocompasion: -3 }]] },
  { id: 'k8', text: 'Algo que no depende de ti sale mal: tráfico, lluvia, un retraso…', opts: [
    ['Me pone de muy mal humor', { serenidad: -5, juicio: -3 }],
    ['Me molesta un rato y lo suelto', { serenidad: 2 }],
    ['Lo acepto y me adapto', { juicio: 5, serenidad: 4 }],
    ['Me quejo, aunque sé que no sirve de nada', { juicio: -3 }]] },
  { id: 'k9', text: 'Si alguien te preguntara cuál es el propósito de tu vida…', opts: [
    ['Lo tengo bastante claro', { proposito: 6 }],
    ['Tengo una idea, pero difusa', { proposito: -2 }],
    ['No tengo ni idea', { proposito: -6 }],
    ['Nunca me lo he planteado', { proposito: -4 }]] },
  { id: 'k10', text: 'Cuando te propones un hábito nuevo…', opts: [
    ['Lo mantengo durante meses', { disciplina: 6 }],
    ['Dura unas semanas', { disciplina: -2 }],
    ['Lo dejo en pocos días', { disciplina: -6 }],
    ['Ni siquiera llego a empezar', { disciplina: -4, coraje: -2 }]] },
  { id: 'k11', text: 'Mientras comes o hablas con alguien, tu mente…', opts: [
    ['Suele estar ahí', { presencia: 5 }],
    ['Se va a mis pendientes', { presencia: -4 }],
    ['Me lleva a mirar el móvil', { presencia: -5, conexion: -2 }],
    ['Depende mucho del día', { presencia: -1 }]] },
  { id: 'k12', text: 'Cuando sientes ansiedad o estrés intenso…', opts: [
    ['Tengo herramientas que me calman', { serenidad: 6 }],
    ['Me bloqueo', { serenidad: -5 }],
    ['Lo tapo con comida, pantallas u otras cosas', { serenidad: -4, disciplina: -3 }],
    ['Hablo con alguien de confianza', { conexion: 3, serenidad: 2 }]] },
  { id: 'k13', text: '¿Con qué frecuencia ayudas a alguien sin esperar nada a cambio?', opts: [
    ['A diario', { conexion: 6 }],
    ['A menudo', { conexion: 3 }],
    ['De vez en cuando', { conexion: -2 }],
    ['Casi nunca', { conexion: -5 }]] },
  { id: 'k14', text: 'Si pudieras cambiar una sola cosa de ti mañana, sería…', opts: [
    ['Preocuparme menos', { serenidad: -5 }],
    ['Ser más constante', { disciplina: -5 }],
    ['Atreverme más', { coraje: -5 }],
    ['Ser menos duro conmigo', { autocompasion: -5 }]] },
  { id: 'k15', text: 'Ante una oportunidad que te da miedo (un cambio, un reto nuevo)…', opts: [
    ['Voy a por ella', { coraje: 6 }],
    ['Me lo pienso tanto que se pasa', { coraje: -5, juicio: -2 }],
    ['La rechazo por si sale mal', { coraje: -6 }],
    ['Pido consejo y decido', { juicio: 3, coraje: 2 }]] },
  { id: 'k16', text: 'Mirando tu última semana, ¿cuánto se parece a la vida que quieres?', opts: [
    ['Mucho', { proposito: 6 }],
    ['Bastante', { proposito: 3 }],
    ['Poco', { proposito: -4 }],
    ['Nada', { proposito: -6 }]] },
  { id: 'k17', text: 'Cuando te comparas con otros…', opts: [
    ['Casi nunca lo hago', { autocompasion: 4, juicio: 3 }],
    ['Me inspira a mejorar', { autocompasion: 2 }],
    ['Me hace sentir inferior', { autocompasion: -6 }],
    ['Me genera envidia o rabia', { serenidad: -3, juicio: -3 }]] },
  { id: 'k18', text: '¿Cómo duermes normalmente?', opts: [
    ['Bien y a horas regulares', { disciplina: 3, serenidad: 3 }],
    ['Me acuesto tarde por las pantallas', { disciplina: -4, presencia: -2 }],
    ['Me cuesta dormir por preocupaciones', { serenidad: -6 }],
    ['De forma irregular', { disciplina: -3 }]] },
  { id: 'k19', text: 'Ves una injusticia hacia otra persona…', opts: [
    ['Intervengo', { coraje: 5, conexion: 3 }],
    ['Me indigno, pero no hago nada', { coraje: -4 }],
    ['Prefiero no meterme', { coraje: -3, conexion: -2 }],
    ['La ayudo después, en privado', { conexion: 4 }]] },
  { id: 'k20', text: '¿A qué dedicas la mayor parte de tu tiempo libre?', opts: [
    ['A algo que me hace crecer o disfrutar de verdad', { proposito: 4, presencia: 3 }],
    ['A redes, series y scroll', { presencia: -4, proposito: -2 }],
    ['A estar con la gente que quiero', { conexion: 5 }],
    ['A trabajo o pendientes', { serenidad: -2, autocompasion: -2 }]] },
];

// Comprobación de la noche sobre el enfoque del día
export const CHECKIN = {
  serenidad: '¿Cómo has gestionado hoy tus emociones?',
  disciplina: '¿Has cumplido hoy lo que te propusiste?',
  coraje: '¿Te has atrevido hoy con algo que te costaba?',
  juicio: '¿Has sabido soltar hoy lo que no dependía de ti?',
  conexion: '¿Has cuidado hoy tus relaciones?',
  proposito: '¿Has dedicado hoy tiempo a lo que de verdad importa?',
  presencia: '¿Has vivido hoy con atención, sin piloto automático?',
  autocompasion: '¿Te has tratado hoy con amabilidad?',
};
export const CHECKIN_SCALE = ['Nada', 'Poco', 'Regular', 'Bastante', 'Mucho'];

// Intención propuesta según el enfoque del día
export const AREA_INTENTIONS = {
  serenidad: ['Respirar antes de reaccionar', 'Aceptar con calma lo que no puedo cambiar', 'Responder, no reaccionar'],
  disciplina: ['Hacer primero lo importante', 'Cumplir lo que me prometo, aunque sea poco', 'Elegir el esfuerzo antes que la comodidad'],
  coraje: ['Actuar aunque tenga miedo', 'Decir lo que pienso con respeto', 'Dar un paso hacia lo que evito'],
  juicio: ['Separar lo que depende de mí de lo que no', 'Ver los hechos sin añadir dramatismo', 'Preguntarme: ¿importará esto dentro de un año?'],
  conexion: ['Escuchar de verdad a quien tenga delante', 'Ser amable con quien no lo espera', 'Expresar gratitud a alguien'],
  proposito: ['Recordar para qué hago lo que hago', 'Dedicar tiempo a lo que de verdad importa', 'Actuar de acuerdo con mis valores'],
  presencia: ['Estar donde estoy', 'Hacer una sola cosa cada vez', 'Usar el móvil con intención'],
  autocompasion: ['Hablarme como a un buen amigo', 'Aceptar mis errores como parte de aprender', 'Reconocer mi esfuerzo, no solo el resultado'],
};

// ── Etiquetas: qué áreas entrena cada contenido ──
export const TAGS = {
  // Retos
  e1: ['juicio', 'serenidad'], e2: ['disciplina', 'coraje'], e3: ['juicio', 'serenidad'], e4: ['proposito', 'coraje'],
  e5: ['serenidad', 'juicio'], e6: ['juicio', 'serenidad'], e7: ['disciplina', 'coraje'], e8: ['conexion'],
  e9: ['juicio', 'coraje'], e10: ['serenidad', 'conexion'], e11: ['conexion', 'presencia'], e12: ['disciplina', 'presencia'],
  e13: ['juicio', 'serenidad'], e14: ['coraje', 'conexion'], e15: ['autocompasion', 'juicio'], e16: ['proposito', 'disciplina'],
  m1: ['presencia', 'serenidad'], m2: ['presencia', 'disciplina'], m3: ['presencia', 'serenidad'], m4: ['presencia'],
  m5: ['presencia', 'serenidad'], m6: ['presencia'], m7: ['serenidad', 'autocompasion'], m8: ['conexion', 'presencia'],
  m9: ['presencia', 'disciplina'], m10: ['serenidad', 'presencia'], m11: ['conexion', 'autocompasion'], m12: ['presencia', 'proposito'],
  m13: ['juicio', 'presencia'], m14: ['autocompasion', 'serenidad'], m15: ['coraje', 'presencia'],
  p1: ['conexion', 'autocompasion'], p2: ['disciplina'], p3: ['juicio', 'serenidad'], p4: ['conexion'],
  p5: ['proposito', 'coraje'], p6: ['juicio', 'autocompasion'], p7: ['coraje'], p8: ['autocompasion'],
  p9: ['disciplina'], p10: ['disciplina', 'proposito'], p11: ['proposito'], p12: ['proposito', 'autocompasion'],
  p13: ['conexion'], p14: ['autocompasion', 'juicio'], p15: ['disciplina', 'serenidad'],
  e17: ['serenidad', 'juicio'], e18: ['presencia', 'conexion'], e19: ['juicio', 'serenidad'], e20: ['disciplina', 'coraje'],
  e21: ['conexion', 'juicio'], e22: ['conexion', 'proposito'],
  m16: ['presencia', 'serenidad'], m17: ['serenidad', 'presencia'], m18: ['presencia'], m19: ['presencia', 'serenidad'],
  m20: ['conexion', 'presencia'], m21: ['presencia', 'disciplina'],
  p16: ['conexion'], p17: ['conexion', 'coraje'], p18: ['disciplina', 'serenidad'], p19: ['disciplina', 'proposito'],
  p20: ['disciplina', 'serenidad'], p21: ['presencia', 'autocompasion'], p22: ['proposito', 'juicio'],
  p23: ['autocompasion', 'proposito'], p24: ['disciplina', 'serenidad'],
  p25: ['coraje', 'conexion'], p26: ['conexion', 'juicio'], m22: ['presencia', 'disciplina'], e23: ['serenidad', 'presencia'],
  // Preguntas del día
  r1: ['coraje', 'disciplina'], r2: ['proposito'], r3: ['juicio', 'autocompasion'], r4: ['juicio'], r5: ['coraje'],
  r6: ['coraje'], r7: ['proposito'], r8: ['autocompasion', 'juicio'], r9: ['conexion'], r10: ['disciplina'],
  r11: ['serenidad'], r12: ['proposito', 'disciplina'], r13: ['disciplina', 'proposito'], r14: ['serenidad', 'juicio'],
  r15: ['proposito'], r16: ['presencia'], r17: ['proposito', 'coraje'], r18: ['proposito'], r19: ['juicio'],
  r20: ['disciplina'], r21: ['conexion'], r22: ['proposito', 'presencia'], r23: ['coraje'], r24: ['juicio'],
  r25: ['juicio', 'serenidad'], r26: ['autocompasion'], r27: ['conexion'], r28: ['juicio'], r29: ['conexion', 'presencia'],
  r30: ['presencia'], r31: ['coraje', 'conexion'], r32: ['proposito'], r33: ['presencia', 'proposito'],
  r34: ['coraje', 'conexion'], r35: ['coraje'], r36: ['proposito', 'presencia'], r37: ['serenidad'], r38: ['serenidad'],
  r39: ['autocompasion'], r40: ['coraje', 'proposito'], r41: ['juicio', 'serenidad'], r42: ['proposito'],
  // Citas
  q1: ['coraje', 'juicio'], q2: ['juicio', 'serenidad'], q3: ['disciplina'], q4: ['serenidad', 'conexion'],
  q5: ['juicio', 'serenidad'], q6: ['disciplina'], q7: ['juicio'], q8: ['proposito'], q9: ['serenidad', 'presencia'],
  q10: ['conexion'], q11: ['serenidad'], q12: ['presencia', 'proposito'], q13: ['disciplina', 'proposito'],
  q14: ['proposito'], q15: ['presencia'], q16: ['conexion'], q17: ['disciplina'], q18: ['juicio', 'serenidad'],
  q19: ['juicio'], q20: ['serenidad'], q21: ['juicio'], q22: ['proposito', 'disciplina'], q23: ['disciplina', 'autocompasion'],
  q24: ['disciplina'], q25: ['proposito'], q26: ['disciplina'], q27: ['juicio'], q28: ['disciplina', 'serenidad'],
  q29: ['presencia'], q30: ['proposito'], q31: ['autocompasion'], q32: ['conexion'], q33: ['autocompasion', 'conexion'],
};

// ── Matices ──
// Ámbitos de la vida donde algo te afecta más
export const DOMAINS = ['Pareja', 'Familia', 'Amistades', 'Trabajo', 'Salud', 'Dinero', 'Conmigo'];
export const TRENDS = [['mejor', 'Voy a mejor'], ['igual', 'Igual'], ['peor', 'Voy a peor']];
