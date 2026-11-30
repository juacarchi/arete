// Píldoras de cultura: lecturas breves (2-3 min) con un dato para conversar y una pregunta de repaso.
// Textos escritos para Areté; las obras citadas son de dominio público o se mencionan como referencia.

export const CULT_CATS = {
  filosofia:  { name: 'Filosofía',   color: 'violet', icon: 'column' },
  historia:   { name: 'Historia',    color: 'orange', icon: 'shield' },
  arte:       { name: 'Arte',        color: 'rose',   icon: 'spark' },
  literatura: { name: 'Literatura',  color: 'indigo', icon: 'book' },
  ciencia:    { name: 'Ciencia',     color: 'blue',   icon: 'bulb' },
  musica:     { name: 'Música',      color: 'green',  icon: 'wave' },
  mitos:      { name: 'Mitología',   color: 'gold',   icon: 'sun' },
  mente:      { name: 'Mente',       color: 'teal',   icon: 'brain' },
};

export const CULTURE = [
  { id: 'c1', cat: 'filosofia', title: 'Sócrates y el arte de preguntar',
    body: [
      'Sócrates no escribió ni una línea. Lo conocemos sobre todo por su discípulo Platón, que lo convirtió en el protagonista de sus diálogos. Paseaba por el ágora de Atenas haciendo preguntas aparentemente sencillas: ¿qué es la justicia?, ¿qué es el valor? Y con cada respuesta de su interlocutor, preguntaba otra vez, hasta dejar al descubierto que nadie sabía tan bien como creía lo que estaba diciendo.',
      'Llamaba a su método mayéutica, el arte de las parteras, como su madre: él no daba respuestas, ayudaba a que el otro «diera a luz» las suyas. En el año 399 a. C. fue condenado a muerte acusado de corromper a la juventud. Pudo huir y no quiso. Prefirió ser coherente con sus ideas hasta el final.',
    ],
    talk: 'La famosa frase «solo sé que no sé nada» no aparece así en Platón: es un resumen posterior de lo que Sócrates dice en la Apología.',
    quiz: { q: '¿Cómo llamaba Sócrates a su método de preguntar?', opts: ['Dialéctica del amo', 'Mayéutica', 'Retórica', 'Hermenéutica'], a: 1,
      why: 'Mayéutica viene del arte de las parteras: ayudar a que el otro dé a luz sus propias ideas.' },
    more: 'Platón, Apología de Sócrates (un texto breve que se lee en una tarde).' },

  { id: 'c2', cat: 'filosofia', title: 'La alegoría de la caverna',
    body: [
      'En el libro VII de La República, Platón imagina a unos prisioneros encadenados desde niños en el fondo de una cueva. Detrás de ellos arde un fuego, y entre el fuego y ellos pasan objetos cuyas sombras se proyectan en la pared. Como nunca han visto otra cosa, creen que esas sombras son la realidad.',
      'Uno de ellos se libera, sale al exterior y, tras el deslumbramiento inicial, descubre el mundo real y el sol. Cuando vuelve para contarlo, los demás se burlan de él y no le creen. Platón habla de la educación y del conocimiento, pero la imagen sigue viva porque todos tenemos nuestras sombras: opiniones heredadas, costumbres o pantallas que confundimos con el mundo.',
    ],
    talk: 'Películas como Matrix o El show de Truman son, en el fondo, versiones modernas de la caverna de Platón.',
    quiz: { q: '¿En qué obra aparece la alegoría de la caverna?', opts: ['La República', 'El banquete', 'La Ilíada', 'Ética a Nicómaco'], a: 0,
      why: 'Aparece al comienzo del libro VII de La República de Platón.' },
    more: 'Platón, La República, libro VII.' },

  { id: 'c3', cat: 'filosofia', title: 'Aristóteles y el término medio',
    body: [
      'Para Aristóteles, la virtud no es un extremo sino un punto de equilibrio entre dos vicios: uno por exceso y otro por defecto. La valentía está entre la cobardía y la temeridad; la generosidad, entre la tacañería y el derroche.',
      'Ese punto medio no es una media matemática, sino lo adecuado para cada persona y situación, y se aprende con la práctica, como se aprende a tocar la cítara tocándola. Por eso decía que nos hacemos justos haciendo actos justos. La virtud es un hábito, no un don: una idea que conecta directamente con el entrenamiento diario de esta app.',
    ],
    talk: 'Aristóteles fue tutor de Alejandro Magno durante unos años, cuando el futuro conquistador era adolescente.',
    quiz: { q: 'Según Aristóteles, la valentía es el término medio entre…', opts: ['La ira y la calma', 'La cobardía y la temeridad', 'El miedo y la alegría', 'La fuerza y la debilidad'], a: 1,
      why: 'La valentía evita tanto el defecto (cobardía) como el exceso (temeridad).' },
    more: 'Aristóteles, Ética a Nicómaco, libro II.' },

  { id: 'c4', cat: 'filosofia', title: 'Epicuro no era lo que crees',
    body: [
      'Hoy llamamos «epicúreo» a quien disfruta de la buena mesa y los placeres. Pero Epicuro, que fundó su escuela en Atenas hacia el 306 a. C. en un jardín, defendía algo mucho más sobrio: la felicidad es la ausencia de dolor en el cuerpo y de turbación en el alma, lo que llamaba ataraxia.',
      'Para él, la mayoría de deseos son innecesarios y nos esclavizan. Bastaba con pan, agua, amigos y conversación. Sus seguidores resumían su enseñanza en el «tetrafármaco», cuatro remedios: no temas a los dioses, no temas a la muerte, el bien es fácil de conseguir y el mal es fácil de soportar.',
    ],
    talk: 'En la entrada del Jardín de Epicuro había, según la tradición, una inscripción que invitaba a quedarse porque allí el bien supremo era el placer… entendido como serenidad.',
    quiz: { q: '¿Cómo se llamaba el estado de serenidad que buscaba Epicuro?', opts: ['Eudaimonía', 'Ataraxia', 'Catarsis', 'Logos'], a: 1,
      why: 'Ataraxia significa ausencia de turbación: tranquilidad del alma.' },
    more: 'Epicuro, Carta a Meneceo (unas pocas páginas).' },

  { id: 'c5', cat: 'filosofia', title: 'El diario de un emperador',
    body: [
      'Marco Aurelio gobernó el Imperio romano entre los años 161 y 180, en una época de guerras en la frontera del Danubio y de una terrible epidemia. Por las noches, en su tienda de campaña, escribía notas para sí mismo en griego. Nunca pensó publicarlas.',
      'Ese cuaderno es lo que hoy llamamos Meditaciones. Su título original suele traducirse como «A sí mismo». No es un tratado, es un hombre poderoso recordándose cada día que debía ser paciente, justo y humilde, y que todo es pasajero. Que lo más íntimo de un emperador haya llegado hasta nosotros es casi un milagro de la historia.',
    ],
    talk: 'El hombre más poderoso del mundo se escribía a sí mismo para no olvidar cómo ser buena persona. Las Meditaciones son, literalmente, un diario de entrenamiento.',
    quiz: { q: '¿En qué idioma escribió Marco Aurelio sus Meditaciones?', opts: ['Latín', 'Griego', 'Arameo', 'Egipcio'], a: 1,
      why: 'Aunque era romano, escribió en griego, la lengua de la filosofía en su época.' },
    more: 'Pierre Hadot, La ciudadela interior.' },

  { id: 'c6', cat: 'filosofia', title: 'Diógenes, el filósofo del barril',
    body: [
      'Diógenes de Sinope vivió en el siglo IV a. C. y llevó la sencillez al extremo: dormía en una gran tinaja, vestía un manto viejo y, cuando vio a un niño beber agua con las manos, tiró su único cuenco diciendo que un niño le había ganado en sencillez.',
      'La anécdota más famosa cuenta que Alejandro Magno fue a verlo y le ofreció lo que quisiera. Diógenes, tumbado al sol, le respondió: «Apártate, que me tapas el sol». Dicen que Alejandro comentó que, si no fuera Alejandro, querría ser Diógenes. Los cínicos, su escuela, influyeron mucho en los estoicos.',
    ],
    talk: 'Se cuenta que Diógenes paseaba de día con una lámpara encendida y, cuando le preguntaban, decía: «Busco un hombre».',
    quiz: { q: '¿Qué le pidió Diógenes a Alejandro Magno?', opts: ['Oro para los pobres', 'Que se apartara porque le tapaba el sol', 'Un puesto en su corte', 'Un barril nuevo'], a: 1,
      why: 'Diógenes no quería nada del hombre más poderoso del mundo: solo que no le quitara el sol.' },
    more: 'Diógenes Laercio, Vidas de los filósofos ilustres, libro VI.' },

  { id: 'c7', cat: 'filosofia', title: 'Montaigne inventa el ensayo',
    body: [
      'En 1571, a los 38 años, el francés Michel de Montaigne se retiró a la torre de su castillo, rodeado de libros, para pensar y escribir. El resultado fueron los Ensayos, publicados por primera vez en 1580.',
      'Montaigne escribió sobre todo: la amistad, el miedo, la educación de los niños, los caníbales, la muerte, sus piedras en el riñón. Su gran tema era él mismo, no por vanidad, sino porque pensaba que cada persona contiene la condición humana entera. Llamó a sus textos «ensayos», intentos, y así nació un género. Su lema era una pregunta: «¿Qué sé yo?».',
    ],
    talk: 'Cada vez que lees un artículo de opinión personal estás leyendo un descendiente de Montaigne.',
    quiz: { q: '¿Cuál era el lema de Montaigne?', opts: ['Conócete a ti mismo', '¿Qué sé yo?', 'Pienso, luego existo', 'Carpe diem'], a: 1,
      why: '«Que sais-je?», ¿qué sé yo?, resume su escepticismo humilde y curioso.' },
    more: 'Sarah Bakewell, Cómo vivir: una vida de Montaigne.' },

  { id: 'c8', cat: 'filosofia', title: 'Nietzsche y el amor fati',
    body: [
      'Friedrich Nietzsche, filósofo alemán del siglo XIX, escribió en La gaya ciencia que quería aprender a ver lo necesario en las cosas como algo bello: «Amor fati: que ese sea a partir de ahora mi amor».',
      'Amor fati significa amar el destino: no solo aceptar lo que pasa, sino abrazarlo, incluidas las dificultades, como parte de lo que nos hace quienes somos. Es una idea que conecta con los estoicos, que siglos antes recomendaban querer que las cosas sucedan como suceden. Nietzsche vivió buena parte de su vida enfermo y con dolores, lo que da aún más peso a sus palabras.',
    ],
    talk: 'Amor fati es una expresión latina, pero quien la hizo famosa fue un alemán del siglo XIX, inspirado en ideas estoicas.',
    quiz: { q: '¿Qué significa «amor fati»?', opts: ['Amor a la patria', 'Amor al destino', 'Amor a la verdad', 'Amor a la familia'], a: 1,
      why: 'Fatum es destino en latín: amar lo que te toca vivir.' },
    more: 'Friedrich Nietzsche, La gaya ciencia, aforismo 276.' },

  { id: 'c9', cat: 'historia', title: 'La biblioteca de Alejandría',
    body: [
      'Fundada a comienzos del siglo III a. C. bajo la dinastía de los Ptolomeos, la biblioteca de Alejandría quiso reunir todo el saber del mundo. Se dice que los barcos que llegaban al puerto debían dejar copiar sus libros.',
      'Allí trabajaron sabios como Eratóstenes, que calculó con sorprendente precisión la circunferencia de la Tierra midiendo sombras en dos ciudades. Su desaparición no fue un único incendio dramático, como suele contarse, sino un declive de siglos: recortes, guerras y abandono. Una lección sobre lo frágil que es el conocimiento si nadie lo cuida.',
    ],
    talk: 'Eratóstenes calculó el tamaño de la Tierra hace unos 2.200 años con un palo, sombras y geometría.',
    quiz: { q: '¿Qué calculó Eratóstenes en Alejandría?', opts: ['La distancia a la Luna', 'La circunferencia de la Tierra', 'La edad del universo', 'La velocidad de la luz'], a: 1,
      why: 'Comparando las sombras en Siene y Alejandría estimó la circunferencia terrestre.' },
    more: 'Irene Vallejo, El infinito en un junco.' },

  { id: 'c10', cat: 'historia', title: 'Gutenberg y la revolución de la imprenta',
    body: [
      'Hacia 1450, en Maguncia (Alemania), Johannes Gutenberg combinó tipos móviles de metal, una prensa adaptada de las de vino y una tinta especial. Su obra más famosa es la Biblia de 42 líneas, terminada hacia 1455.',
      'Antes, un libro se copiaba a mano durante meses. En pocas décadas hubo millones de ejemplares impresos en Europa. La imprenta aceleró la Reforma protestante, la ciencia y la alfabetización. Muchos historiadores la comparan con internet: una tecnología que cambió quién podía saber y quién podía opinar.',
    ],
    talk: 'Gutenberg murió casi arruinado: un socio, Johann Fust, se quedó con buena parte de su taller tras un pleito.',
    quiz: { q: '¿Cuál es la obra más famosa impresa por Gutenberg?', opts: ['El Quijote', 'La Biblia de 42 líneas', 'La Divina comedia', 'Un mapa de Europa'], a: 1,
      why: 'La Biblia de 42 líneas (por las líneas de cada columna) se terminó hacia 1455.' },
    more: 'Elizabeth Eisenstein, La revolución de la imprenta en la Edad Moderna europea.' },

  { id: 'c11', cat: 'historia', title: 'Las Termópilas',
    body: [
      'En el año 480 a. C., el enorme ejército persa de Jerjes avanzaba sobre Grecia. En el desfiladero de las Termópilas, un paso estrecho entre la montaña y el mar, una pequeña fuerza griega liderada por el rey espartano Leónidas lo contuvo durante varios días.',
      'Al final, un traidor mostró a los persas un sendero para rodearlos. Leónidas despidió a la mayoría de aliados y se quedó con sus 300 espartanos y algunos cientos de griegos más. Murieron casi todos, pero su sacrificio dio tiempo a Grecia, que poco después venció a los persas en la batalla naval de Salamina.',
    ],
    talk: 'No eran solo 300: junto a los espartanos lucharon miles de griegos de otras ciudades, al menos al principio.',
    quiz: { q: '¿Qué rey espartano dirigió la defensa de las Termópilas?', opts: ['Pericles', 'Leónidas', 'Alejandro', 'Temístocles'], a: 1,
      why: 'Leónidas I de Esparta murió allí con sus 300 hoplitas.' },
    more: 'Heródoto, Historia, libro VII.' },

  { id: 'c12', cat: 'historia', title: 'Córdoba, la ciudad de la luz',
    body: [
      'En el siglo X, Córdoba era una de las ciudades más grandes y cultas de Europa, capital del califato de al-Ándalus. Tenía calles iluminadas, baños públicos y una biblioteca que, según las crónicas, reunía cientos de miles de volúmenes.',
      'Allí nacieron dos gigantes del pensamiento del siglo XII: Averroes, musulmán, cuyos comentarios a Aristóteles fueron fundamentales para la filosofía europea, y Maimónides, judío, autor de la Guía de perplejos. Su Mezquita, ampliada durante dos siglos, sigue siendo uno de los edificios más bellos del mundo.',
    ],
    talk: 'En la Edad Media, a Averroes se le conocía en Europa simplemente como «el Comentador», por sus comentarios a Aristóteles.',
    quiz: { q: '¿Qué filósofo cordobés comentó la obra de Aristóteles?', opts: ['Séneca', 'Averroes', 'Ibn Battuta', 'Ramon Llull'], a: 1,
      why: 'Averroes (Ibn Rushd) fue «el Comentador» de Aristóteles para los europeos.' },
    more: 'Visitar la Mezquita-Catedral de Córdoba, con calma y temprano.' },

  { id: 'c13', cat: 'historia', title: 'El Renacimiento y los Médici',
    body: [
      'En la Florencia del siglo XV, una familia de banqueros, los Médici, decidió invertir su fortuna en arte y conocimiento. Lorenzo el Magnífico protegió a artistas como Botticelli y acogió en su casa a un joven Miguel Ángel.',
      'El Renacimiento fue un «volver a nacer» de la cultura clásica griega y romana, con el ser humano en el centro. Leonardo da Vinci encarna su ideal: pintor, ingeniero, anatomista, inventor. La idea del «hombre del Renacimiento», curioso por todo, viene de aquí: la cultura no como adorno, sino como forma de vivir más plenamente.',
    ],
    talk: 'El Nacimiento de Venus de Botticelli se pintó para el círculo de los Médici y hoy está en la Galería Uffizi de Florencia.',
    quiz: { q: '¿Qué familia impulsó el Renacimiento en Florencia?', opts: ['Los Borgia', 'Los Médici', 'Los Habsburgo', 'Los Sforza'], a: 1,
      why: 'Los Médici, banqueros, fueron los grandes mecenas florentinos.' },
    more: 'Walter Isaacson, Leonardo da Vinci.' },

  { id: 'c14', cat: 'arte', title: 'Las Meninas',
    body: [
      'Velázquez pintó Las Meninas en 1656. En el centro está la infanta Margarita rodeada de sus damas de compañía, «las meninas». A la izquierda, el propio Velázquez se retrata pintando un enorme lienzo del que solo vemos el reverso.',
      'Al fondo, en un espejo, aparecen reflejados el rey Felipe IV y la reina Mariana: están donde estamos nosotros, mirando la escena. El cuadro juega con quién mira a quién, y ha fascinado a pintores como Picasso, que hizo 58 versiones. Está en el Museo del Prado de Madrid.',
    ],
    talk: 'Picasso pintó 58 obras inspiradas en Las Meninas en 1957; están en el Museu Picasso de Barcelona.',
    quiz: { q: '¿Quién aparece reflejado en el espejo del fondo de Las Meninas?', opts: ['El propio Velázquez', 'Los reyes Felipe IV y Mariana', 'La infanta Margarita', 'Nadie'], a: 1,
      why: 'Los reyes se reflejan en el espejo: ocupan el lugar del espectador.' },
    more: 'Ver el cuadro en el Prado y sentarse delante al menos diez minutos.' },

  { id: 'c15', cat: 'arte', title: 'El robo de la Gioconda',
    body: [
      'Leonardo da Vinci empezó la Gioconda hacia 1503 y la siguió retocando durante años. Su técnica del sfumato, transiciones tan suaves que no se ven los contornos, da a la sonrisa ese aire cambiante.',
      'Sin embargo, no siempre fue el cuadro más famoso del mundo. En 1911, un empleado italiano llamado Vincenzo Peruggia la robó del Louvre escondiéndola bajo su ropa. Estuvo desaparecida dos años, los periódicos de todo el mundo hablaron de ella y, cuando apareció en Florencia, ya era un mito.',
    ],
    talk: 'Mientras la Gioconda estaba desaparecida, miles de personas fueron al Louvre a ver el hueco vacío en la pared.',
    quiz: { q: '¿Qué hizo famosísima a la Gioconda en el siglo XX?', opts: ['Su restauración', 'Su robo en 1911', 'Una película', 'Su venta en subasta'], a: 1,
      why: 'El robo de 1911 y los dos años de búsqueda la convirtieron en un icono mundial.' },
    more: 'Walter Isaacson, Leonardo da Vinci.' },

  { id: 'c16', cat: 'arte', title: 'Goya y las Pinturas negras',
    body: [
      'Ya mayor y completamente sordo, Francisco de Goya pintó directamente sobre las paredes de su casa a las afueras de Madrid, la Quinta del Sordo, una serie de imágenes oscuras y perturbadoras entre 1819 y 1823.',
      'Nunca las pensó para el público. Entre ellas está Saturno devorando a su hijo, una de las imágenes más terribles de la historia del arte. Décadas después se arrancaron de las paredes, se pasaron a lienzo y hoy pueden verse en el Museo del Prado. Son, para muchos, el arranque del arte moderno: el pintor mirando sus propios demonios.',
    ],
    talk: 'Las Pinturas negras no tienen títulos de Goya: los nombres que conocemos se los pusieron después.',
    quiz: { q: '¿Dónde pintó Goya las Pinturas negras?', opts: ['En el Palacio Real', 'En las paredes de su casa', 'En una iglesia', 'En el Prado'], a: 1,
      why: 'Las pintó en los muros de la Quinta del Sordo, su casa.' },
    more: 'Ver la sala de las Pinturas negras en el Prado.' },

  { id: 'c17', cat: 'arte', title: 'La noche estrellada',
    body: [
      'Vincent van Gogh pintó La noche estrellada en junio de 1889, mientras estaba ingresado voluntariamente en un asilo de Saint-Rémy-de-Provence, en el sur de Francia. La pintó de memoria, a partir de lo que veía desde la ventana de su habitación.',
      'Van Gogh pintó unos 900 cuadros en apenas diez años y vivió con estrecheces, apoyado por su hermano Theo. En vida apenas tuvo reconocimiento; hoy es uno de los pintores más queridos del mundo. Sus cartas a Theo, llenas de ternura y lucidez, son tan valiosas como sus cuadros.',
    ],
    talk: 'Se suele decir que Van Gogh solo vendió un cuadro en vida; probablemente vendió alguno más, pero muy pocos.',
    quiz: { q: '¿Dónde estaba Van Gogh cuando pintó La noche estrellada?', opts: ['En París', 'En un asilo de Saint-Rémy', 'En Ámsterdam', 'En Arlés, en la Casa Amarilla'], a: 1,
      why: 'Estaba ingresado en el asilo de Saint-Paul de Mausole, en Saint-Rémy.' },
    more: 'Vincent van Gogh, Cartas a Theo.' },

  { id: 'c18', cat: 'arte', title: 'Guernica',
    body: [
      'El 26 de abril de 1937, durante la Guerra Civil española, la aviación alemana al servicio de Franco bombardeó la villa vasca de Gernika. Picasso, que vivía en París, había recibido el encargo de un gran mural para el pabellón de la República en la Exposición Internacional de 1937. Lo pintó en poco más de un mes.',
      'Guernica no muestra aviones ni bombas, sino gritos: una madre con su hijo muerto, un caballo herido, un toro. Picasso pidió que no volviera a España hasta que hubiera libertades democráticas. Llegó en 1981 y hoy está en el Museo Reina Sofía de Madrid.',
    ],
    talk: 'Guernica está pintado casi solo en blanco, negro y grises, como una fotografía de prensa.',
    quiz: { q: '¿Para qué se pintó Guernica?', opts: ['Para el Museo del Prado', 'Para la Exposición Internacional de París de 1937', 'Para un coleccionista americano', 'Para el Ayuntamiento de Gernika'], a: 1,
      why: 'Fue un encargo para el pabellón de la República española en París, 1937.' },
    more: 'Ver Guernica en el Reina Sofía junto a sus bocetos.' },

  { id: 'c19', cat: 'literatura', title: 'El Quijote, la primera novela moderna',
    body: [
      'Miguel de Cervantes publicó la primera parte de El ingenioso hidalgo don Quijote de la Mancha en 1605 y la segunda en 1615. Un hidalgo que ha leído tantos libros de caballerías que decide hacerse caballero andante, acompañado de su escudero Sancho Panza.',
      'Parece una parodia, pero es mucho más: personajes que cambian, que dudan, que discuten sobre la realidad y la ficción. En la segunda parte, los personajes incluso han leído la primera. Muchos lo consideran la primera novela moderna. Cervantes había sido soldado en Lepanto, donde perdió la movilidad de la mano izquierda, y estuvo cinco años cautivo en Argel.',
    ],
    talk: 'Por la herida de Lepanto, a Cervantes le llamaban «el manco de Lepanto», aunque no perdió la mano: perdió su movilidad.',
    quiz: { q: '¿En qué año se publicó la primera parte del Quijote?', opts: ['1492', '1605', '1616', '1700'], a: 1,
      why: 'La primera parte es de 1605; la segunda, de 1615.' },
    more: 'Leer el Quijote en una edición anotada, a poco cada día.' },

  { id: 'c20', cat: 'literatura', title: 'Ítaca: lo que importa es el viaje',
    body: [
      'En la Odisea, atribuida a Homero, Ulises tarda diez años en volver a casa, a la isla de Ítaca, tras la guerra de Troya. Por el camino se enfrenta a cíclopes, sirenas y tormentas, mientras su esposa Penélope lo espera tejiendo y destejiendo un sudario para engañar a sus pretendientes.',
      'En 1911, el poeta griego Constantino Cavafis escribió «Ítaca», un poema que pide desear que el camino sea largo, lleno de aventuras y conocimiento. Ítaca te dio el viaje; sin ella no habrías salido. Es uno de los poemas más leídos sobre el sentido de la vida: la meta importa, pero sobre todo por lo que te hace vivir.',
    ],
    talk: 'Lluís Llach puso música al poema de Cavafis en catalán: «Viatge a Ítaca».',
    quiz: { q: '¿Qué hacía Penélope para engañar a sus pretendientes?', opts: ['Esconderse en el palacio', 'Tejer de día y destejer de noche', 'Pedir pruebas imposibles', 'Fingir estar enferma'], a: 1,
      why: 'Prometió casarse al terminar un sudario que deshacía cada noche.' },
    more: 'Constantino Cavafis, «Ítaca» (búscalo y léelo despacio en voz alta).' },

  { id: 'c21', cat: 'literatura', title: 'Cervantes y Shakespeare: ¿el mismo día?',
    body: [
      'Cada 23 de abril se celebra el Día del Libro porque en esa fecha de 1616 murieron Cervantes y Shakespeare. Pero hay un truco: no murieron el mismo día.',
      'España ya usaba el calendario gregoriano, pero Inglaterra seguía con el juliano, que iba diez días por detrás. El 23 de abril de Shakespeare corresponde a nuestro 3 de mayo. Además, Cervantes murió en realidad el 22 de abril y fue enterrado el 23. Aun así, la coincidencia simbólica unió para siempre a los dos grandes escritores de su tiempo.',
    ],
    talk: 'Inglaterra no adoptó el calendario gregoriano hasta 1752, casi dos siglos después que España.',
    quiz: { q: '¿Por qué Cervantes y Shakespeare no murieron realmente el mismo día?', opts: ['Por un error de imprenta', 'Porque usaban calendarios distintos', 'Porque Shakespeare murió en 1620', 'Porque Cervantes murió en Argel'], a: 1,
      why: 'Inglaterra usaba el calendario juliano, diez días por detrás del gregoriano.' },
    more: 'Leer una obra corta de cada uno: las Novelas ejemplares y Macbeth.' },

  { id: 'c22', cat: 'literatura', title: 'La biblioteca de Babel',
    body: [
      'Jorge Luis Borges imaginó en 1941 una biblioteca formada por infinitas galerías hexagonales que contienen todos los libros posibles: todas las combinaciones de letras de 410 páginas. En algún lugar está la historia exacta de tu vida, y también millones de versiones falsas de ella.',
      'Los bibliotecarios pasan la vida buscando el libro que explique todo, sin encontrarlo, porque entre tantas combinaciones casi todo es ruido. El cuento, de pocas páginas, anticipa preguntas muy actuales: cuando hay infinita información, ¿cómo distinguimos lo verdadero de lo falso?',
    ],
    talk: 'Borges fue director de la Biblioteca Nacional de Argentina cuando ya estaba casi ciego. Lo llamó «la magnífica ironía de Dios».',
    quiz: { q: '¿Qué contiene la biblioteca de Babel de Borges?', opts: ['Solo libros sagrados', 'Todos los libros posibles', 'Los libros perdidos de Alejandría', 'Libros en blanco'], a: 1,
      why: 'Contiene todas las combinaciones posibles de caracteres: todos los libros imaginables.' },
    more: 'Jorge Luis Borges, Ficciones.' },

  { id: 'c23', cat: 'ciencia', title: 'Galileo mira al cielo',
    body: [
      'En 1609, Galileo Galilei construyó un telescopio que mejoraba los que se habían inventado en Holanda y lo apuntó al cielo. Vio montañas en la Luna, manchas en el Sol e innumerables estrellas en la Vía Láctea. En enero de 1610 descubrió cuatro lunas girando alrededor de Júpiter.',
      'Era una prueba de que no todo giraba alrededor de la Tierra, y apoyaba la idea de Copérnico de que la Tierra gira alrededor del Sol. En 1633 la Inquisición le obligó a retractarse y pasó sus últimos años bajo arresto domiciliario. Pero su forma de trabajar, observar, medir y comprobar, es la base de la ciencia moderna.',
    ],
    talk: 'Las cuatro lunas grandes de Júpiter se llaman todavía «galileanas»: Ío, Europa, Ganímedes y Calisto.',
    quiz: { q: '¿Qué descubrió Galileo alrededor de Júpiter?', opts: ['Anillos', 'Cuatro lunas', 'Un cometa', 'Una tormenta gigante'], a: 1,
      why: 'En 1610 observó las cuatro lunas mayores de Júpiter.' },
    more: 'Bertolt Brecht, Vida de Galileo (obra de teatro).' },

  { id: 'c24', cat: 'ciencia', title: 'Darwin y el viaje del Beagle',
    body: [
      'Con solo 22 años, Charles Darwin se embarcó en el HMS Beagle en un viaje alrededor del mundo que duró cinco años (1831-1836). En las islas Galápagos observó que animales parecidos tenían diferencias según la isla en la que vivían.',
      'Tardó más de veinte años en publicar sus conclusiones. Lo hizo en 1859, en El origen de las especies, cuando supo que otro naturalista, Alfred Russel Wallace, había llegado a ideas muy parecidas. La selección natural explica cómo los seres vivos cambian y se adaptan a lo largo de generaciones, y transformó nuestra manera de entendernos.',
    ],
    talk: 'Darwin y Wallace presentaron juntos sus ideas en 1858; Darwin publicó su libro al año siguiente.',
    quiz: { q: '¿Cómo se llamaba el barco en el que viajó Darwin?', opts: ['Victoria', 'Beagle', 'Endeavour', 'Bounty'], a: 1,
      why: 'El HMS Beagle, en un viaje de cinco años alrededor del mundo.' },
    more: 'Charles Darwin, El viaje del Beagle.' },

  { id: 'c25', cat: 'ciencia', title: 'Un punto azul pálido',
    body: [
      'El 14 de febrero de 1990, la sonda Voyager 1, a unos 6.000 millones de kilómetros, giró su cámara y fotografió la Tierra por última vez. En la imagen, nuestro planeta es un punto diminuto, menos de un píxel, suspendido en un rayo de luz.',
      'Fue idea del astrónomo Carl Sagan, que escribió que en ese punto está todo aquel a quien amas, todo aquel de quien has oído hablar, cada ser humano que ha existido. Es la versión científica de la «vista desde arriba» de Marco Aurelio: mirar nuestros problemas desde lejos para verlos en su justa medida.',
    ],
    talk: 'La Voyager 1, lanzada en 1977, es el objeto humano más lejano que existe y sigue enviando datos.',
    quiz: { q: '¿Qué sonda tomó la foto del «punto azul pálido»?', opts: ['Apolo 11', 'Voyager 1', 'Hubble', 'Curiosity'], a: 1,
      why: 'La Voyager 1, en 1990, a unos 6.000 millones de kilómetros.' },
    more: 'Carl Sagan, Un punto azul pálido.' },

  { id: 'c26', cat: 'ciencia', title: 'Tu cerebro cambia con lo que haces',
    body: [
      'Durante mucho tiempo se pensó que el cerebro adulto apenas cambiaba. Hoy sabemos que no: se reorganiza con la práctica. A esto se le llama neuroplasticidad.',
      'Un estudio famoso del año 2000, dirigido por Eleanor Maguire, comparó los cerebros de taxistas de Londres, que deben memorizar miles de calles, con los de otras personas. Una parte del hipocampo, relacionada con la orientación espacial, era mayor en los taxistas, y más cuanto más tiempo llevaban en el oficio. Lo que repites te moldea, también los pensamientos y hábitos que entrenas cada día.',
    ],
    talk: 'Los taxistas de Londres estudian durante años el llamado «The Knowledge», un examen sobre más de 25.000 calles.',
    quiz: { q: '¿Qué estudió Eleanor Maguire en los taxistas de Londres?', opts: ['Su vista', 'Cambios en su hipocampo', 'Su nivel de estrés', 'Su memoria musical'], a: 1,
      why: 'Encontró diferencias en el hipocampo asociadas a la navegación espacial.' },
    more: 'Norman Doidge, El cerebro se cambia a sí mismo.' },

  { id: 'c27', cat: 'musica', title: 'Beethoven compuso sin oír',
    body: [
      'Ludwig van Beethoven empezó a perder el oído hacia los 27 años. En 1802 escribió a sus hermanos una carta, el Testamento de Heiligenstadt, en la que confesaba que había pensado en quitarse la vida y que solo el arte lo había retenido.',
      'Siguió componiendo. En 1824 estrenó en Viena su Novena sinfonía, con la «Oda a la alegría» sobre un poema de Schiller. Al terminar, casi sordo, no oía los aplausos, y una de las cantantes le hizo girarse para que viera al público en pie. Hoy esa melodía es el himno de la Unión Europea.',
    ],
    talk: 'La Novena de Beethoven fue una de las primeras sinfonías en incluir coro y voces solistas.',
    quiz: { q: '¿Qué famosa melodía aparece en la Novena sinfonía?', opts: ['El himno de la alegría', 'La marcha nupcial', 'Para Elisa', 'El Danubio azul'], a: 0,
      why: 'La «Oda a la alegría», sobre un poema de Schiller, hoy himno de la UE.' },
    more: 'Escuchar el cuarto movimiento de la Novena con los ojos cerrados.' },

  { id: 'c28', cat: 'musica', title: 'Las Variaciones Goldberg',
    body: [
      'Johann Sebastian Bach publicó en 1741 una obra para teclado formada por un aria y treinta variaciones. Según una anécdota, que muchos historiadores ponen en duda, se compuso para un conde que sufría insomnio y cuyo clavecinista, Goldberg, se la tocaba por las noches.',
      'La obra estuvo casi olvidada hasta que, en 1955, un joven pianista canadiense, Glenn Gould, la grabó con una energía nueva. Su disco fue un éxito enorme y la convirtió en una de las piezas más queridas de la música clásica. En 1981 Gould la volvió a grabar, mucho más lenta: dos lecturas de la misma obra separadas por una vida.',
    ],
    talk: 'En sus grabaciones, Glenn Gould tarareaba mientras tocaba, y se le oye de fondo.',
    quiz: { q: '¿Qué pianista hizo famosas las Variaciones Goldberg en 1955?', opts: ['Glenn Gould', 'Lang Lang', 'Arthur Rubinstein', 'Martha Argerich'], a: 0,
      why: 'Glenn Gould las grabó en 1955 y de nuevo en 1981.' },
    more: 'Escuchar el aria inicial en las dos versiones de Gould (1955 y 1981).' },

  { id: 'c29', cat: 'musica', title: 'El flamenco, patrimonio de la humanidad',
    body: [
      'El flamenco nació en Andalucía de la mezcla de muchas tradiciones: gitanas, andaluzas, árabes, judías y castellanas. Se expresa en tres artes: el cante, el toque de la guitarra y el baile, y se organiza en «palos» como la soleá, la seguiriya, las bulerías o los fandangos.',
      'En 2010, la UNESCO lo declaró Patrimonio Cultural Inmaterial de la Humanidad. Figuras como Camarón de la Isla y Paco de Lucía lo llevaron por todo el mundo. Una palabra clave del flamenco es «duende»: ese momento en que el artista transmite algo que no se puede explicar. Lorca le dedicó una conferencia entera.',
    ],
    talk: 'Federico García Lorca dio en 1933 la conferencia «Juego y teoría del duende», sobre ese misterio del arte.',
    quiz: { q: '¿En qué año declaró la UNESCO el flamenco Patrimonio Inmaterial?', opts: ['1992', '2010', '2001', '2018'], a: 1,
      why: 'El flamenco fue inscrito por la UNESCO en 2010.' },
    more: 'Escuchar «Entre dos aguas» de Paco de Lucía y una soleá de Camarón.' },

  { id: 'c30', cat: 'mitos', title: 'Sísifo, feliz',
    body: [
      'En la mitología griega, Sísifo engañó a los dioses y a la muerte. Su castigo fue empujar eternamente una enorme roca hasta lo alto de una montaña; cada vez que llegaba arriba, la roca volvía a caer.',
      'En 1942, Albert Camus publicó El mito de Sísifo, donde ve en él una imagen de la vida humana: esfuerzos que se repiten sin un sentido garantizado. Pero su conclusión es sorprendente: «Hay que imaginarse a Sísifo feliz». La lucha por llegar a la cima basta para llenar un corazón. El sentido no está esperándote arriba: lo pones tú en cada empujón.',
    ],
    talk: 'Camus recibió el Premio Nobel de Literatura en 1957, con solo 44 años.',
    quiz: { q: '¿Qué conclusión famosa saca Camus sobre Sísifo?', opts: ['Que debía rendirse', 'Que hay que imaginarlo feliz', 'Que los dioses eran justos', 'Que la roca era un símbolo del amor'], a: 1,
      why: '«Hay que imaginarse a Sísifo feliz»: el sentido está en la lucha misma.' },
    more: 'Albert Camus, El mito de Sísifo.' },

  { id: 'c31', cat: 'mitos', title: 'Prometeo y el fuego',
    body: [
      'Según el mito griego, el titán Prometeo robó el fuego a los dioses del Olimpo y se lo entregó a los humanos. Con el fuego llegaron la técnica, el calor, la cocina: la civilización.',
      'Zeus lo castigó encadenándolo a una roca en el Cáucaso, donde un águila le devoraba el hígado cada día, y cada noche el hígado volvía a crecer. Hércules lo liberó finalmente. Prometeo se convirtió en símbolo de la rebeldía y del conocimiento, y en 1818 Mary Shelley subtituló su novela Frankenstein «o el moderno Prometeo».',
    ],
    talk: 'Frankenstein, de Mary Shelley, se subtitula «o el moderno Prometeo». La escribió con apenas 18 o 19 años.',
    quiz: { q: '¿Qué robó Prometeo a los dioses?', opts: ['La inmortalidad', 'El fuego', 'Un rayo de Zeus', 'La caja de Pandora'], a: 1,
      why: 'Prometeo entregó el fuego a los humanos y fue castigado por Zeus.' },
    more: 'Mary Shelley, Frankenstein o el moderno Prometeo.' },

  { id: 'c32', cat: 'mente', title: 'El test del malvavisco, con matices',
    body: [
      'En los años 60 y 70, el psicólogo Walter Mischel, en la Universidad de Stanford, ofrecía a niños pequeños una golosina: podían comérsela ya o esperar unos minutos y recibir dos. Años después, los que habían esperado más mostraban, de media, mejores resultados académicos.',
      'El experimento se hizo famoso como prueba del poder del autocontrol. Pero estudios posteriores con muestras más grandes, como uno de 2018, encontraron que el efecto es mucho menor cuando se tienen en cuenta el entorno familiar y económico. La lección actualizada: la fuerza de voluntad importa, y también importan las circunstancias y las estrategias. Mischel observó que los niños que mejor esperaban se distraían en lugar de mirar la golosina.',
    ],
    talk: 'Los niños que más aguantaban no tenían más fuerza de voluntad: usaban trucos, como taparse los ojos o cantar.',
    quiz: { q: '¿Qué estrategia usaban los niños que mejor esperaban?', opts: ['Mirar fijamente la golosina', 'Distraerse con otra cosa', 'Tocarla sin comérsela', 'Pedir ayuda a un adulto'], a: 1,
      why: 'Distraerse era más eficaz que resistir mirando la tentación.' },
    more: 'Walter Mischel, El test de la golosina.' },

  { id: 'c33', cat: 'mente', title: 'El efecto Dunning-Kruger',
    body: [
      'En 1999, los psicólogos David Dunning y Justin Kruger publicaron un estudio con un hallazgo incómodo: las personas con menos habilidad en una tarea tendían a sobrestimar mucho su rendimiento, mientras que las más competentes tendían a infravalorarse un poco.',
      'La explicación es que, para saber que lo haces mal, necesitas en parte las mismas habilidades que te faltan. Es una versión moderna de la humildad socrática: cuanto más aprendes, más consciente eres de lo que no sabes. Por eso la duda, bien llevada, es señal de crecimiento y no de debilidad.',
    ],
    talk: 'El estudio se inspiró en un ladrón que robó bancos con la cara untada de zumo de limón, convencido de que así sería invisible para las cámaras.',
    quiz: { q: 'Según Dunning y Kruger, ¿quién tiende a sobrestimar su habilidad?', opts: ['Los expertos', 'Los menos competentes en la tarea', 'Los más jóvenes', 'Nadie'], a: 1,
      why: 'Les faltan las habilidades necesarias para detectar sus propios errores.' },
    more: 'David Dunning, Self-Insight (en inglés).' },
];
