// Píldoras profundas · Filosofía, Mitología y Mente
// Estructura: secciones (h + párrafos), 3 ideas clave, pregunta para tu vida, dato para conversar,
// 3 preguntas de repaso y una recomendación para saber más.

export const PILLS_A = [
  { id: 'c1', cat: 'filosofia', title: 'Sócrates y el arte de preguntar',
    hook: 'El hombre que no escribió nada y cambió para siempre la forma de pensar de Occidente.',
    sections: [
      { h: 'Un filósofo de calle', p: [
        'Sócrates vivió en Atenas entre el 470 y el 399 a. C., en pleno siglo de Pericles, cuando la ciudad era el centro cultural del Mediterráneo. Era hijo de un escultor y de una partera, sirvió como soldado de infantería y tenía fama de feo, descalzo y resistente al frío y al vino. No cobraba por enseñar, a diferencia de los sofistas, maestros de retórica que vendían a los jóvenes ricos el arte de ganar discusiones.',
        'Nunca escribió una línea. Todo lo que sabemos de él nos llega a través de otros, sobre todo de su discípulo Platón, que lo convirtió en protagonista de sus diálogos, y de Jenofonte. Por eso los historiadores hablan del «problema socrático»: es difícil separar lo que pensaba Sócrates de lo que Platón puso en su boca.',
      ] },
      { h: 'El método: preguntar hasta el fondo', p: [
        'Su manera de filosofar era conversar. Se acercaba a alguien que presumía de saber algo, un general sobre el valor o un sacerdote sobre la piedad, y le pedía una definición. Después, con preguntas sencillas, le hacía ver que su definición tenía contradicciones. A esa fase la llamaban elenchos, refutación: el interlocutor acababa reconociendo que no sabía lo que creía saber.',
        'Pero no se quedaba en destruir. Sócrates comparaba su labor con la de su madre: él era una partera de ideas. No daba respuestas; ayudaba a que el otro las «diera a luz» por sí mismo. De ahí el nombre de mayéutica. Muchos diálogos terminan sin una conclusión cerrada, en aporía, un callejón sin salida que obliga a seguir pensando.',
      ] },
      { h: 'Juicio y muerte', p: [
        'En el 399 a. C., tras años de guerra y crisis, tres ciudadanos lo acusaron de no reconocer a los dioses de la ciudad y de corromper a la juventud. En su defensa, que Platón recrea en la Apología, Sócrates no suplicó ni llevó a sus hijos llorando, como era costumbre. Dijo que había dedicado su vida a examinar a los atenienses porque «una vida sin examen no merece ser vivida». Fue condenado a beber cicuta.',
        'Sus amigos prepararon su huida y él se negó: había vivido toda su vida bajo las leyes de Atenas y no iba a traicionarlas ahora. Platón describe sus últimas horas en el Fedón, conversando con calma sobre la inmortalidad del alma.',
      ] },
      { h: 'Qué tiene que ver contigo', p: [
        'Sócrates nos dejó una idea incómoda y liberadora: el primer paso para saber es reconocer lo que no sabes. Y otra más: las preguntas bien hechas valen más que las respuestas rápidas. Cada vez que te preguntas «¿estoy seguro de esto?» o «¿qué quiero decir exactamente?», estás haciendo filosofía socrática. Esta app, con su pregunta diaria, es en el fondo un pequeño ejercicio de mayéutica contigo mismo.',
      ] },
    ],
    keys: ['La mayéutica consiste en ayudar al otro a encontrar sus propias respuestas mediante preguntas.', 'Sócrates no escribió nada; lo conocemos sobre todo por Platón.', 'Murió en el 399 a. C. por fidelidad a sus ideas: «una vida sin examen no merece ser vivida».'],
    life: '¿Qué idea tuya das por segura y nunca has examinado de verdad?',
    talk: 'La famosa frase «solo sé que no sé nada» no aparece así en Platón: es un resumen posterior de lo que Sócrates dice en la Apología.',
    quiz: [
      { q: '¿Cómo llamaba Sócrates a su método de preguntar?', opts: ['Dialéctica', 'Mayéutica', 'Retórica', 'Hermenéutica'], a: 1, why: 'Mayéutica viene del arte de las parteras: ayudar a que el otro dé a luz sus propias ideas.' },
      { q: '¿Por qué conocemos a Sócrates sobre todo a través de Platón?', opts: ['Porque sus libros se perdieron', 'Porque nunca escribió nada', 'Porque estaba prohibido leerlo', 'Porque escribía en clave'], a: 1, why: 'Sócrates solo conversaba. Lo que sabemos viene de Platón y Jenofonte.' },
      { q: '¿Qué hizo Sócrates cuando sus amigos le ofrecieron huir?', opts: ['Huyó a Esparta', 'Se negó, por respeto a las leyes', 'Pidió un nuevo juicio', 'Se escondió en el templo'], a: 1, why: 'Se negó a traicionar las leyes de la ciudad bajo las que había vivido.' },
    ],
    more: 'Platón, Apología de Sócrates y Fedón. Son breves y se leen en un par de tardes.' },

  { id: 'c2', cat: 'filosofia', title: 'La alegoría de la caverna',
    hook: 'Una de las imágenes más poderosas de la filosofía sigue explicando nuestro tiempo.',
    sections: [
      { h: 'La escena', p: [
        'Al comienzo del libro VII de La República, escrita hacia el 375 a. C., Platón pone en boca de Sócrates una escena. Unos prisioneros viven desde niños en el fondo de una cueva, encadenados de manera que solo pueden mirar la pared del fondo. Detrás de ellos arde un fuego y, entre el fuego y ellos, hay un camino por el que pasan personas llevando objetos: figuras de animales, utensilios. Los prisioneros solo ven las sombras de esos objetos proyectadas en la pared y oyen ecos. Como nunca han visto otra cosa, creen que las sombras son la realidad.',
      ] },
      { h: 'La salida', p: [
        'Uno de ellos es liberado y obligado a girarse. El fuego le deslumbra y le duele; al principio cree que las sombras eran más reales que los objetos que ahora ve. Después lo arrastran por una cuesta hacia el exterior. Allí, la luz del sol le ciega durante un tiempo. Poco a poco aprende a mirar: primero los reflejos en el agua, luego las cosas, después el cielo nocturno y, por fin, el sol mismo, que entiende como la causa de todo lo visible.',
        'Si vuelve a la cueva para liberar a los demás, sus ojos, acostumbrados a la luz, ya no distinguen bien las sombras. Los prisioneros se ríen de él y dicen que subir le ha estropeado la vista. Platón añade algo inquietante: si pudieran, matarían a quien intentara liberarlos. Es un eco evidente de la muerte de Sócrates.',
      ] },
      { h: 'Lo que quería decir Platón', p: [
        'La alegoría resume su teoría del conocimiento. La cueva es el mundo de los sentidos, cambiante y engañoso; el exterior es el mundo de las Ideas, las formas eternas y perfectas de las cosas; el sol es la Idea del Bien. La educación, dice Platón, no consiste en meter conocimientos en una mente vacía, sino en girar el alma entera hacia la luz. Y es un proceso doloroso: la verdad deslumbra antes de iluminar.',
        'También es una alegoría política. Platón creía que solo quien ha salido de la caverna, el filósofo, debería gobernar, precisamente porque no desea el poder.',
      ] },
      { h: 'Nuestras cavernas', p: [
        'No hace falta aceptar la metafísica de Platón para que la imagen funcione. Todos tenemos sombras que confundimos con la realidad: las opiniones que heredamos sin pensar, la versión de nosotros mismos que construimos en redes, los algoritmos que nos enseñan solo lo que ya pensamos. Salir duele, porque obliga a reconocer que estábamos equivocados. Y volver a contarlo cuesta, porque a nadie le gusta que le digan que mira sombras.',
      ] },
    ],
    keys: ['Los prisioneros confunden las sombras con la realidad porque nunca han visto otra cosa.', 'Para Platón, educar es «girar el alma» hacia la luz, y ese proceso es doloroso.', 'Aparece en el libro VII de La República y alude a la muerte de Sócrates.'],
    life: '¿Qué «sombra» has confundido alguna vez con la realidad, sobre ti o sobre los demás?',
    talk: 'Películas como Matrix o El show de Truman son, en el fondo, versiones modernas de la caverna de Platón.',
    quiz: [
      { q: '¿En qué obra aparece la alegoría de la caverna?', opts: ['La República', 'El banquete', 'Fedón', 'Ética a Nicómaco'], a: 0, why: 'Al comienzo del libro VII de La República.' },
      { q: 'Para Platón, ¿qué representa el sol fuera de la cueva?', opts: ['El poder político', 'La Idea del Bien', 'Los dioses del Olimpo', 'La belleza física'], a: 1, why: 'El sol es la Idea del Bien, causa de todo lo que se puede conocer.' },
      { q: '¿Cómo reciben los prisioneros al que vuelve a la cueva?', opts: ['Le siguen fuera', 'Se ríen de él', 'Le nombran su líder', 'Le ignoran'], a: 1, why: 'Se burlan de él e incluso, dice Platón, lo matarían si pudieran.' },
    ],
    more: 'Platón, La República, libro VII. El pasaje ocupa unas pocas páginas.' },

  { id: 'c3', cat: 'filosofia', title: 'Aristóteles y el término medio',
    hook: 'La virtud no es un extremo: es el arte de acertar.',
    sections: [
      { h: 'El discípulo que contradijo al maestro', p: [
        'Aristóteles nació en Estagira, en el norte de Grecia, en el 384 a. C. Con 17 años llegó a Atenas y estudió casi veinte en la Academia de Platón. Fue después tutor de Alejandro Magno durante unos años y, a su vuelta a Atenas, fundó su propia escuela, el Liceo, donde enseñaba paseando, de ahí el nombre de «peripatéticos». Escribió sobre lógica, física, biología, política, poesía y ética. Durante siglos, en la Edad Media, bastaba decir «el Filósofo» para referirse a él.',
        'Frente a Platón, que buscaba la verdad en un mundo de Ideas separado, Aristóteles miraba este mundo: clasificaba animales, comparaba constituciones, observaba cómo vive la gente que parece vivir bien.',
      ] },
      { h: 'La felicidad como actividad', p: [
        'En la Ética a Nicómaco se pregunta cuál es el fin último de la vida humana. Todos coinciden en el nombre: eudaimonía, que traducimos como felicidad o vida plena. Pero para Aristóteles no es un estado de ánimo ni un premio que llega, sino una actividad: vivir de acuerdo con la virtud a lo largo de toda una vida. «Una golondrina no hace verano», escribe: un día bueno no hace a nadie feliz.',
      ] },
      { h: 'El término medio', p: [
        'La virtud moral es, según él, una disposición a elegir el término medio entre dos vicios: uno por exceso y otro por defecto. La valentía está entre la temeridad y la cobardía; la generosidad, entre el derroche y la tacañería; la amabilidad, entre la adulación y la hostilidad. No se trata de una media matemática ni de tibieza: el término medio es «relativo a nosotros», lo adecuado para cada persona, momento y situación. A veces lo justo es enfadarse mucho. Lo difícil, dice, es enfadarse con quien se debe, cuando se debe, en la medida debida y por el motivo correcto.',
        'Y aquí está la clave: la virtud se adquiere por hábito. «Nos hacemos justos practicando la justicia, templados practicando la templanza y valientes practicando la valentía», igual que uno se hace citarista tocando la cítara. Nadie nace bueno o malo del todo; nos vamos haciendo con lo que repetimos.',
      ] },
      { h: 'Qué tiene que ver contigo', p: [
        'Si alguna vez has pensado «yo soy así», Aristóteles te contradiría: eres, en buena parte, lo que practicas. Cada pequeño reto de esta app es una repetición, como en un gimnasio. Y su idea del término medio es un buen detector diario: ante una situación, pregúntate cuál sería el exceso, cuál el defecto y dónde estaría el acierto.',
      ] },
    ],
    keys: ['La virtud es el término medio entre un exceso y un defecto, adaptado a cada situación.', 'La eudaimonía es una actividad de toda una vida, no un estado pasajero: una golondrina no hace verano.', 'La virtud se adquiere por hábito: nos hacemos justos haciendo actos justos.'],
    life: 'Piensa en una virtud que quieras tener. ¿Cuál sería para ti su exceso y cuál su defecto?',
    talk: 'Aristóteles enseñaba paseando por el Liceo; por eso a sus seguidores se les llamó «peripatéticos», los que pasean.',
    quiz: [
      { q: 'Según Aristóteles, la valentía es el término medio entre…', opts: ['La ira y la calma', 'La cobardía y la temeridad', 'El miedo y la alegría', 'La fuerza y la debilidad'], a: 1, why: 'Evita tanto el defecto (cobardía) como el exceso (temeridad).' },
      { q: '¿Cómo se adquiere la virtud según Aristóteles?', opts: ['Se nace con ella', 'Leyendo a los sabios', 'Por hábito, practicándola', 'Por gracia divina'], a: 2, why: 'Nos hacemos justos haciendo actos justos, como un músico tocando.' },
      { q: '¿Qué significa «una golondrina no hace verano» en su ética?', opts: ['Que la felicidad es cuestión de suerte', 'Que un buen día no hace una vida feliz', 'Que hay que viajar para ser feliz', 'Que la naturaleza es sabia'], a: 1, why: 'La eudaimonía se juzga en el conjunto de una vida, no en un momento.' },
    ],
    more: 'Aristóteles, Ética a Nicómaco, libros I y II. Mejor en una edición con introducción.' },

  { id: 'c4', cat: 'filosofia', title: 'Epicuro no era lo que crees',
    hook: 'Hoy su nombre significa buena mesa. Él vivía de pan y agua.',
    sections: [
      { h: 'Un jardín a las afueras de Atenas', p: [
        'Epicuro nació en Samos en el 341 a. C. y hacia el 306 a. C. compró una casa con huerto a las afueras de Atenas. Allí fundó su escuela, el Jardín, que tenía algo insólito para la época: admitía a mujeres e incluso a esclavos. Más que una academia era una comunidad de amigos que vivían con sencillez y conversaban. Escribió muchísimo, pero casi todo se ha perdido; conservamos tres cartas, algunas máximas y la gran exposición en verso de su discípulo romano Lucrecio, De la naturaleza de las cosas.',
      ] },
      { h: 'El placer bien entendido', p: [
        'Epicuro afirmaba que el placer es el principio y el fin de la vida feliz. De ahí viene la mala fama. Pero su placer no era el banquete, sino la ausencia de dolor en el cuerpo, que llamaba aponía, y de turbación en el alma, que llamaba ataraxia. Distinguía tres tipos de deseos: los naturales y necesarios, como comer, beber o tener abrigo; los naturales pero no necesarios, como la comida exquisita; y los vanos, como la fama, el poder o la riqueza sin límite. Solo los primeros merecen nuestra atención, porque son fáciles de satisfacer. Los vanos nunca se sacian.',
        '«Mándame un tarro de queso para poder darme un festín cuando quiera», escribió a un amigo. Ese era su lujo.',
      ] },
      { h: 'El tetrafármaco', p: [
        'Sus seguidores resumieron la enseñanza en cuatro remedios: no hay que temer a los dioses, porque no se ocupan de nosotros; no hay que temer a la muerte, porque «mientras somos, la muerte no es, y cuando la muerte es, nosotros ya no somos»; el bien es fácil de conseguir; y el mal es fácil de soportar, porque el dolor intenso dura poco y el largo es leve. Epicuro murió con fuertes dolores, y en su última carta habla de la alegría que le daba recordar las conversaciones con sus amigos.',
      ] },
      { h: 'Epicuro y los estoicos', p: [
        'Estoicos y epicúreos fueron rivales durante siglos, pero se parecen más de lo que creían: ambos buscaban la serenidad, desconfiaban de los deseos sin freno y daban enorme valor a la vida interior. Séneca, estoico, cita a Epicuro una y otra vez en sus cartas a Lucilio y dice que lo verdadero es de todos. Para tu día a día, la pregunta epicúrea es práctica: este deseo, ¿es natural y necesario, o es vano?',
      ] },
    ],
    keys: ['Para Epicuro, el placer es la ausencia de dolor y de turbación (ataraxia), no el exceso.', 'Distinguía deseos naturales y necesarios, naturales no necesarios y vanos.', 'El tetrafármaco: no temer a los dioses ni a la muerte; el bien es fácil de lograr y el mal, de soportar.'],
    life: 'Piensa en algo que deseas mucho ahora. ¿Es natural y necesario, o es un deseo vano?',
    talk: 'Séneca, que era estoico, cita a Epicuro constantemente en sus Cartas a Lucilio. Decía que lo bien dicho es de todos.',
    quiz: [
      { q: '¿Cómo se llamaba el estado de serenidad que buscaba Epicuro?', opts: ['Eudaimonía', 'Ataraxia', 'Catarsis', 'Logos'], a: 1, why: 'Ataraxia significa ausencia de turbación del alma.' },
      { q: 'Según Epicuro, ¿qué tipo de deseo es la fama?', opts: ['Natural y necesario', 'Natural no necesario', 'Vano', 'Divino'], a: 2, why: 'La fama, el poder o la riqueza sin límite son deseos vanos: nunca se sacian.' },
      { q: '¿Qué tenía de insólito su escuela, el Jardín?', opts: ['Era secreta', 'Admitía a mujeres y esclavos', 'Estaba en Roma', 'Cobraba mucho dinero'], a: 1, why: 'El Jardín acogía a mujeres e incluso a esclavos, algo raro en su tiempo.' },
    ],
    more: 'Epicuro, Carta a Meneceo, y Lucrecio, De la naturaleza de las cosas.' },

  { id: 'c5', cat: 'filosofia', title: 'El diario de un emperador',
    hook: 'El hombre más poderoso del mundo escribía cada noche para no olvidar cómo ser bueno.',
    sections: [
      { h: 'Un emperador que no quería serlo', p: [
        'Marco Aurelio nació en Roma en el 121 d. C. Desde joven le atrajo la filosofía; con unos doce años adoptó el manto de los filósofos y quiso dormir en el suelo, hasta que su madre le convenció de usar al menos un lecho cubierto de pieles. El emperador Adriano se fijó en él y dispuso que Antonino Pío lo adoptara como heredero. Llegó al trono en el 161 y gobernó hasta su muerte en el 180, los últimos años de la llamada época de los cinco buenos emperadores.',
        'Su reinado fue cualquier cosa menos tranquilo: guerras contra los partos en Oriente, invasiones de marcomanos y cuados en la frontera del Danubio, y una epidemia terrible, la llamada peste antonina, que mató a millones de personas en el Imperio.',
      ] },
      { h: 'Notas para sí mismo', p: [
        'Durante sus campañas en el norte, en tiendas de campaña junto al Danubio, Marco escribía notas en griego, la lengua de la filosofía, no en latín. No eran para publicar. El título con el que han llegado hasta nosotros se suele traducir como «A sí mismo»; nosotros las llamamos Meditaciones. Son doce libros de pensamientos sueltos, a menudo repetidos, porque no son un tratado sino un entrenamiento: el emperador se recordaba una y otra vez lo que sabía pero le costaba practicar.',
        'El libro I es una lista de agradecimientos: lo que aprendió de su abuelo, de su madre, de sus maestros. Los siguientes vuelven a los mismos temas: la brevedad de la vida, la paciencia con los demás, la dicotomía entre lo que depende de nosotros y lo que no, el deber, la naturaleza como un todo del que somos parte.',
      ] },
      { h: 'Frases que siguen vivas', p: [
        '«Al amanecer, dite a ti mismo: hoy me encontraré con un entrometido, un ingrato, un insolente…». Así empieza el libro II: preparándose para la gente difícil sin odiarla. En otro pasaje escribe que el obstáculo para la acción se convierte en acción, que lo que estorba el camino se convierte en el camino. Y una y otra vez se recuerda la muerte, no como amenaza, sino para no desperdiciar el día.',
      ] },
      { h: 'Por qué importa hoy', p: [
        'Las Meditaciones son la prueba de que el poder absoluto no da la paz; la paz hay que trabajarla cada día. Marco no se presenta como un sabio, sino como alguien que se equivoca y vuelve a empezar. Escribir para uno mismo, revisar el día, prepararse para lo difícil: es exactamente lo que haces en esta app. Su cuaderno, en el fondo, es tu examen de la noche escrito hace casi dos mil años.',
      ] },
    ],
    keys: ['Marco Aurelio gobernó Roma entre el 161 y el 180 entre guerras y una gran epidemia.', 'Escribió las Meditaciones en griego, para sí mismo, sin intención de publicarlas.', 'No es un tratado: es un entrenamiento diario en paciencia, deber y aceptación.'],
    life: 'Si escribieras tu propio libro I, ¿qué aprendiste de las personas que te criaron?',
    talk: 'El hombre más poderoso del mundo se escribía a sí mismo para no olvidar cómo ser buena persona. Las Meditaciones son, literalmente, un diario de entrenamiento.',
    quiz: [
      { q: '¿En qué idioma escribió Marco Aurelio sus Meditaciones?', opts: ['Latín', 'Griego', 'Arameo', 'Egipcio'], a: 1, why: 'Aunque era romano, escribió en griego, la lengua de la filosofía.' },
      { q: '¿Qué contiene el libro I de las Meditaciones?', opts: ['Leyes del Imperio', 'Lo que aprendió de cada persona importante de su vida', 'Crónicas de sus batallas', 'Cartas a su hijo'], a: 1, why: 'Es una lista de agradecimientos a familiares y maestros.' },
      { q: '¿Qué gran desgracia sufrió el Imperio durante su reinado?', opts: ['La caída de Roma', 'La peste antonina', 'La erupción del Vesubio', 'El incendio de Roma'], a: 1, why: 'La peste antonina causó millones de muertes en el Imperio.' },
    ],
    more: 'Marco Aurelio, Meditaciones, y Pierre Hadot, La ciudadela interior.' },

  { id: 'c6', cat: 'filosofia', title: 'Diógenes, el filósofo del barril',
    hook: 'Vivía en una tinaja, se burlaba de todos y Alejandro Magno lo admiraba.',
    sections: [
      { h: 'Un perro filósofo', p: [
        'Diógenes nació en Sinope, a orillas del mar Negro, hacia el 412 a. C. Según la tradición, tuvo que exiliarse porque él o su padre falsificaron moneda. En Atenas se hizo discípulo de Antístenes y llevó sus ideas al extremo: vivía en la calle, dormía en una gran tinaja de barro, poseía un manto, un zurrón y un cuenco. Le llamaban «el perro», en griego kyon, y de ahí viene el nombre de su escuela: los cínicos. Él aceptó el apodo con orgullo: decía que movía la cola a los que le daban algo, ladraba a los que no y mordía a los malvados.',
      ] },
      { h: 'Vivir según la naturaleza', p: [
        'Para los cínicos, la mayor parte de lo que la sociedad valora, el dinero, la fama, el refinamiento, las convenciones, es un estorbo para la felicidad. La virtud consiste en vivir según la naturaleza, con lo mínimo, siendo autosuficiente. Diógenes lo practicaba con un humor feroz. Cuando vio a un niño beber agua con las manos, tiró su cuenco: un niño le había ganado en sencillez. Paseaba a pleno día con una lámpara encendida y, si le preguntaban, decía que buscaba un hombre, uno de verdad.',
        'Su provocación era pedagógica: avergonzar a los demás de su vanidad para despertarles.',
      ] },
      { h: 'El encuentro con Alejandro', p: [
        'La anécdota más famosa cuenta que Alejandro Magno, recién convertido en el hombre más poderoso de Grecia, quiso conocerlo en Corinto. Lo encontró tumbado al sol y le dijo que le pidiera lo que quisiera. Diógenes contestó: «Apártate un poco, que me tapas el sol». Los acompañantes de Alejandro se rieron, pero él comentó que, si no fuera Alejandro, querría ser Diógenes. Es probable que la historia esté adornada, pero resume dos formas de grandeza: la del que lo conquista todo y la del que no necesita nada.',
      ] },
      { h: 'De los cínicos a los estoicos', p: [
        'Zenón de Citio, el fundador del estoicismo, empezó como discípulo de un cínico, Crates. Los estoicos suavizaron la provocación, pero conservaron lo esencial: la virtud basta para ser feliz, y lo externo no depende de nosotros. Epicteto describía al cínico ideal como un mensajero de los dioses. Hoy, cuando practicas el malestar voluntario o un día de sencillez, estás haciendo un pequeño ejercicio cínico: comprobar lo poco que necesitas.',
      ] },
    ],
    keys: ['«Cínico» viene de kyon, perro: así llamaban a Diógenes, y él lo aceptó.', 'Los cínicos defendían vivir según la naturaleza, con lo mínimo y sin convenciones.', 'Zenón, fundador del estoicismo, se formó con el cínico Crates.'],
    life: '¿De qué podrías prescindir esta semana sin que tu vida empeorase de verdad?',
    talk: 'Se cuenta que Diógenes paseaba de día con una lámpara encendida y, cuando le preguntaban, decía: «Busco un hombre».',
    quiz: [
      { q: '¿Qué le pidió Diógenes a Alejandro Magno?', opts: ['Oro para los pobres', 'Que se apartara porque le tapaba el sol', 'Un puesto en su corte', 'Una casa'], a: 1, why: 'No quería nada del hombre más poderoso: solo que no le quitara el sol.' },
      { q: '¿De dónde viene la palabra «cínico»?', opts: ['De una ciudad griega', 'Del griego kyon, perro', 'De un dios menor', 'De «cinismo», burla'], a: 1, why: 'A Diógenes le llamaban «el perro» y aceptó el apodo.' },
      { q: '¿Qué relación tienen los cínicos con el estoicismo?', opts: ['Ninguna', 'Zenón, fundador del estoicismo, se formó con un cínico', 'Los estoicos los persiguieron', 'Son la misma escuela'], a: 1, why: 'Zenón de Citio fue discípulo del cínico Crates.' },
    ],
    more: 'Diógenes Laercio, Vidas de los filósofos ilustres, libro VI.' },

  { id: 'c7', cat: 'filosofia', title: 'Montaigne inventa el ensayo',
    hook: 'Un noble se encerró en una torre para conocerse a sí mismo y creó un género nuevo.',
    sections: [
      { h: 'La torre de los libros', p: [
        'Michel de Montaigne nació en 1533 cerca de Burdeos, en una familia de comerciantes enriquecidos. Su padre lo educó de manera insólita: un preceptor alemán solo le hablaba en latín, de modo que fue su lengua materna antes que el francés. Estudió leyes, fue magistrado y vivió una Francia desgarrada por las guerras de religión entre católicos y protestantes.',
        'En 1571, a los 38 años, se retiró a la torre de su castillo, en una biblioteca circular con más de mil libros. En las vigas del techo mandó grabar frases de autores griegos y latinos que todavía pueden verse. Allí empezó a escribir.',
      ] },
      { h: 'Ensayar', p: [
        'Publicó la primera edición de los Ensayos en 1580 y siguió ampliándolos hasta su muerte en 1592. «Ensayo» significaba entonces intento, prueba: Montaigne ponía a prueba su juicio sobre cualquier tema. Escribió sobre la amistad, el miedo, la educación de los niños, los caníbales del Nuevo Mundo, el arte de conversar, el dormir, la experiencia o sus propios cálculos renales. Su gran tema era él mismo: «Yo mismo soy la materia de mi libro». No por vanidad, sino porque pensaba que cada ser humano lleva en sí la forma entera de la condición humana.',
        'Escribía con un estilo cercano, lleno de digresiones y contradicciones, sin miedo a cambiar de opinión. Su lema era una pregunta: «¿Qué sé yo?».',
      ] },
      { h: 'La amistad con La Boétie', p: [
        'El texto más conmovedor de los Ensayos habla de su amigo Étienne de La Boétie, que murió joven. Montaigne intenta explicar por qué se quisieron tanto y no encuentra otra razón que esta: «Porque era él, porque era yo». Muchos creen que empezó a escribir, en parte, para seguir conversando con el amigo perdido.',
      ] },
      { h: 'Un estoico tranquilo', p: [
        'Montaigne leyó muchísimo a Séneca y a Plutarco, y uno de sus ensayos se titula «Que filosofar es aprender a morir». Pero con los años se fue alejando de la rigidez estoica hacia algo más humano: aceptar nuestras debilidades, disfrutar del cuerpo, vivir bien el presente. Si escribes en tu diario para entenderte, estás siguiendo sus pasos: pensar escribiendo, sin pretender tenerlo todo claro.',
      ] },
    ],
    keys: ['Montaigne publicó los Ensayos en 1580 y los amplió hasta su muerte en 1592.', '«Ensayo» significaba intento: poner a prueba su juicio sobre cualquier tema.', 'Su lema fue «¿Qué sé yo?» y su gran tema, él mismo como espejo de lo humano.'],
    life: 'Si escribieras un ensayo sobre ti, ¿sobre qué tema empezarías?',
    talk: 'El latín fue la primera lengua de Montaigne: su padre ordenó que de niño solo le hablaran en latín.',
    quiz: [
      { q: '¿Cuál era el lema de Montaigne?', opts: ['Conócete a ti mismo', '¿Qué sé yo?', 'Pienso, luego existo', 'Carpe diem'], a: 1, why: '«Que sais-je?» resume su escepticismo humilde y curioso.' },
      { q: '¿Qué significaba «ensayo» para Montaigne?', opts: ['Un tratado científico', 'Un intento, una prueba', 'Una obra de teatro', 'Una carta'], a: 1, why: 'Ensayar era poner a prueba su propio juicio.' },
      { q: '¿Cómo explicó Montaigne su amistad con La Boétie?', opts: ['Por intereses comunes', '«Porque era él, porque era yo»', 'Por su familia', 'Por la religión'], a: 1, why: 'No encontró otra razón que la propia identidad de los dos amigos.' },
    ],
    more: 'Sarah Bakewell, Cómo vivir. Una vida de Montaigne en una pregunta y veinte intentos de respuesta.' },

  { id: 'c8', cat: 'filosofia', title: 'Nietzsche y el amor fati',
    hook: 'No solo aceptar tu destino: amarlo, incluido lo que duele.',
    sections: [
      { h: 'Un filósofo a martillazos', p: [
        'Friedrich Nietzsche nació en 1844 en Röcken, Alemania, hijo de un pastor protestante. Fue un estudiante brillante: con 24 años ya era catedrático de filología clásica en Basilea. Pero su salud era frágil: migrañas terribles, problemas de vista y estómago. En 1879 dejó la universidad y pasó una década viajando entre Suiza, Italia y el sur de Francia, escribiendo sin descanso. En enero de 1889 sufrió un colapso mental en Turín y no volvió a recuperarse; murió en 1900.',
        'Su obra es un ataque a las certezas de su tiempo: la moral heredada, la religión, la idea de progreso. Anunció que «Dios ha muerto», no como celebración, sino como diagnóstico: Europa había perdido el fundamento de sus valores y debía crear otros.',
      ] },
      { h: 'Amor fati', p: [
        'En La gaya ciencia, de 1882, escribe: «Quiero aprender cada vez más a ver lo necesario en las cosas como lo bello; así seré de los que hacen bellas las cosas. Amor fati: que ese sea a partir de ahora mi amor». Amor fati significa amor al destino. Años después, en Ecce homo, lo llama su fórmula para la grandeza: no querer que nada sea distinto, ni hacia delante ni hacia atrás, por toda la eternidad. No basta con soportar lo necesario; hay que amarlo.',
      ] },
      { h: 'El eterno retorno', p: [
        'Nietzsche propone un experimento mental: imagina que un demonio te dice que tendrás que vivir tu vida exactamente igual, una y otra vez, infinitas veces, con cada dolor y cada alegría. ¿Te desesperarías o dirías «nunca oí nada más divino»? La pregunta no es sobre física, sino sobre cómo vives: ¿vives de forma que querrías repetirlo todo?',
      ] },
      { h: 'Estoicos, Nietzsche y tú', p: [
        'Nietzsche criticó a los estoicos, pero su amor fati se parece mucho a lo que Epicteto aconsejaba: no pretender que las cosas ocurran como quieres, sino querer que ocurran como ocurren. La diferencia es de tono: el estoico acepta con serenidad, Nietzsche abraza con pasión. Para tu vida, la pregunta es concreta: ¿qué dificultad de tu pasado, que entonces odiaste, te ha hecho quien eres hoy?',
      ] },
    ],
    keys: ['Amor fati significa amor al destino: no solo aceptar lo que pasa, sino abrazarlo.', 'Nietzsche lo formuló en La gaya ciencia (1882) y lo llamó su fórmula para la grandeza.', 'El eterno retorno pregunta si vives de forma que querrías repetir tu vida infinitas veces.'],
    life: '¿Qué dificultad de tu pasado agradeces hoy por lo que te enseñó?',
    talk: 'Amor fati es una expresión latina, pero quien la hizo famosa fue un alemán del siglo XIX, inspirado en ideas estoicas.',
    quiz: [
      { q: '¿Qué significa «amor fati»?', opts: ['Amor a la patria', 'Amor al destino', 'Amor a la verdad', 'Amor a la familia'], a: 1, why: 'Fatum es destino: amar lo que te toca vivir.' },
      { q: '¿En qué obra formula Nietzsche el amor fati?', opts: ['Así habló Zaratustra', 'La gaya ciencia', 'El Anticristo', 'Más allá del bien y del mal'], a: 1, why: 'Aparece en La gaya ciencia, de 1882.' },
      { q: '¿Qué plantea el experimento del eterno retorno?', opts: ['Que el universo se repite físicamente', 'Si vivirías tu vida igual infinitas veces', 'Que debemos reencarnarnos', 'Que la historia es cíclica'], a: 1, why: 'Es una prueba sobre cómo vives, no una teoría física.' },
    ],
    more: 'Friedrich Nietzsche, La gaya ciencia (aforismos 276 y 341), y Sue Prideaux, ¡Soy dinamita! Una vida de Nietzsche.' },

  { id: 'c30', cat: 'mitos', title: 'Sísifo, feliz',
    hook: 'Empujar la roca una y otra vez. ¿Y si ahí estuviera el sentido?',
    sections: [
      { h: 'El más astuto de los mortales', p: [
        'En la mitología griega, Sísifo fue rey de Éfira, la futura Corinto, y el más astuto de los hombres. Delató a Zeus cuando este raptó a una joven y, cuando el dios le envió a Tánatos, la Muerte, Sísifo lo encadenó: durante un tiempo nadie pudo morir. Liberada la Muerte, Sísifo pidió a su esposa que no celebrara sus funerales, y desde el inframundo convenció a Hades de que le dejara volver para castigarla por no honrarle. Una vez arriba, no regresó, y vivió hasta la vejez.',
        'Por desafiar a los dioses recibió uno de los castigos más famosos: empujar una enorme roca hasta lo alto de una colina. Cada vez que estaba a punto de llegar, la roca rodaba hasta abajo y debía empezar de nuevo, por toda la eternidad.',
      ] },
      { h: 'Camus y el absurdo', p: [
        'En 1942, en plena Segunda Guerra Mundial, Albert Camus publicó El mito de Sísifo. Su punto de partida es lo que llama el absurdo: el choque entre nuestro deseo de sentido y un mundo que no nos lo da. La rutina lo hace visible: levantarse, tranvía, cuatro horas de oficina, comida, cuatro horas más, dormir… hasta que un día surge la pregunta «¿para qué?».',
        'Camus rechaza dos salidas: el suicidio, que sería rendirse, y lo que llama el suicidio filosófico, refugiarse en una esperanza que niega el problema. Propone una tercera: la rebeldía, vivir con lucidez, sin consuelos falsos y con toda la intensidad posible.',
      ] },
      { h: 'Imaginar a Sísifo feliz', p: [
        'Lo que más le interesa a Camus es el momento en que Sísifo baja la colina para recoger la roca. Ahí, consciente de su destino, es superior a él. «No hay destino que no se venza con el desprecio». La roca es suya, su destino le pertenece. El libro termina con una frase célebre: «La lucha por llegar a las cimas basta para llenar un corazón de hombre. Hay que imaginarse a Sísifo feliz».',
      ] },
      { h: 'Qué tiene que ver contigo', p: [
        'Muchas cosas importantes de la vida son, en parte, rocas que vuelven a caer: cuidar de la salud, de una relación, de tu carácter. Nunca se terminan. Camus y los estoicos coinciden en algo: el sentido no está esperándote en la cima, lo pones tú en cada empujón. Cuando un reto diario se te haga repetitivo, recuerda a Sísifo bajando la colina, dueño de su roca.',
      ] },
    ],
    keys: ['Sísifo fue castigado a empujar eternamente una roca que siempre volvía a caer.', 'Camus usa el mito en 1942 para hablar del absurdo: deseamos sentido y el mundo no nos lo da.', 'Su respuesta es la rebeldía lúcida: «Hay que imaginarse a Sísifo feliz».'],
    life: '¿Cuál es tu roca, eso que se repite cada día? ¿Cómo podrías empujarla con más sentido?',
    talk: 'Camus recibió el Premio Nobel de Literatura en 1957, con solo 44 años.',
    quiz: [
      { q: '¿Qué conclusión famosa saca Camus sobre Sísifo?', opts: ['Que debía rendirse', 'Que hay que imaginarlo feliz', 'Que los dioses eran justos', 'Que la roca era el amor'], a: 1, why: 'El sentido está en la lucha misma.' },
      { q: '¿A quién encadenó Sísifo según el mito?', opts: ['A Zeus', 'A Tánatos, la Muerte', 'A Prometeo', 'A Hades'], a: 1, why: 'Encadenó a la Muerte y durante un tiempo nadie pudo morir.' },
      { q: '¿Qué llama Camus «el absurdo»?', opts: ['La guerra', 'El choque entre nuestro deseo de sentido y un mundo que no lo da', 'La religión', 'La locura'], a: 1, why: 'Es la tensión entre lo que pedimos y lo que el mundo ofrece.' },
    ],
    more: 'Albert Camus, El mito de Sísifo.' },

  { id: 'c31', cat: 'mitos', title: 'Prometeo y el fuego',
    hook: 'El titán que se rebeló por amor a los humanos.',
    sections: [
      { h: 'El previsor', p: [
        'Prometeo significa «el que piensa antes», el previsor. Era un titán, de la generación de dioses anterior a los olímpicos, pero se puso del lado de Zeus en la guerra contra los titanes. Según algunas versiones, fue él quien modeló a los primeros humanos con barro. Su hermano, Epimeteo, «el que piensa después», era su contrario: actuaba y luego se arrepentía.',
      ] },
      { h: 'Dos engaños', p: [
        'Hesíodo cuenta que en Mecona, cuando dioses y humanos acordaban qué parte de los sacrificios correspondería a cada uno, Prometeo preparó dos montones: en uno escondió la carne bajo el estómago del buey, poco apetecible; en el otro, los huesos cubiertos de grasa brillante. Zeus eligió la grasa. Desde entonces los humanos se comen la carne y queman los huesos para los dioses. Furioso, Zeus les retiró el fuego.',
        'Prometeo lo robó y lo devolvió a los humanos escondido en una caña hueca. Con el fuego llegaron la cocina, el calor, el metal: la civilización. En la tragedia Prometeo encadenado, atribuida a Esquilo, el titán presume de haber enseñado a los humanos casi todas las artes: los números, la escritura, la medicina, la navegación.',
      ] },
      { h: 'El castigo', p: [
        'Zeus lo encadenó a una roca en el Cáucaso, y cada día un águila le devoraba el hígado, que volvía a crecer por la noche. Además, castigó a los humanos enviándoles a Pandora, la primera mujer en esta versión, con una jarra (no una caja, eso es un error de traducción posterior) llena de males. Al abrirla, los males se esparcieron por el mundo y dentro solo quedó la esperanza. Siglos después, Hércules mató al águila y liberó a Prometeo.',
      ] },
      { h: 'El moderno Prometeo', p: [
        'Prometeo se convirtió en símbolo de la rebeldía, del conocimiento y del precio que tiene. Goethe y Shelley le dedicaron poemas, y Mary Shelley subtituló Frankenstein «o el moderno Prometeo»: un científico que roba el secreto de la vida y paga las consecuencias. Hoy el mito vuelve con cada tecnología poderosa, de la energía nuclear a la inteligencia artificial: ¿qué fuego estamos robando y quién pagará el precio?',
      ] },
    ],
    keys: ['Prometeo significa «el que piensa antes»; su hermano Epimeteo, «el que piensa después».', 'Robó el fuego para los humanos y fue castigado: un águila le devoraba el hígado cada día.', 'La «caja» de Pandora era en realidad una jarra; dentro quedó la esperanza.'],
    life: '¿Eres más Prometeo, que piensa antes, o más Epimeteo, que actúa y se arrepiente después?',
    talk: 'La «caja de Pandora» era originalmente una jarra (pithos); lo de la caja viene de un error de traducción del Renacimiento.',
    quiz: [
      { q: '¿Qué robó Prometeo a los dioses?', opts: ['La inmortalidad', 'El fuego', 'Un rayo de Zeus', 'La sabiduría de Atenea'], a: 1, why: 'Entregó el fuego a los humanos escondido en una caña.' },
      { q: '¿Qué significa el nombre de Prometeo?', opts: ['El fuerte', 'El que piensa antes', 'El rebelde', 'El portador de luz'], a: 1, why: 'Prometeo es «el previsor»; Epimeteo, «el que piensa después».' },
      { q: '¿Qué quedó dentro de la jarra de Pandora?', opts: ['La muerte', 'La esperanza', 'El amor', 'Nada'], a: 1, why: 'Todos los males salieron; dentro quedó la esperanza.' },
    ],
    more: 'Hesíodo, Teogonía y Trabajos y días; Esquilo, Prometeo encadenado; Mary Shelley, Frankenstein.' },

  { id: 'c32', cat: 'mente', title: 'El test del malvavisco, con matices',
    hook: 'El experimento más famoso sobre autocontrol y lo que nos enseñó cuando se revisó.',
    sections: [
      { h: 'El experimento', p: [
        'A finales de los años 60 y principios de los 70, el psicólogo Walter Mischel hizo una serie de experimentos en la guardería de la Universidad de Stanford. A niños de unos cuatro o cinco años se les ofrecía una golosina, a menudo un malvavisco: podían comérsela ya o esperar a que volviera el investigador, unos quince minutos después, y recibir dos. Algunos se la comían en segundos; otros aguantaban todo el tiempo.',
      ] },
      { h: 'La conclusión que se hizo famosa', p: [
        'Años después, Mischel y sus colegas siguieron a parte de aquellos niños. Los que habían esperado más tendían, de media, a tener mejores resultados en los exámenes de acceso a la universidad y a ser valorados por sus padres como más capaces de concentrarse y manejar la frustración. El hallazgo se convirtió en un símbolo: el autocontrol temprano parecía predecir el éxito en la vida, y llenó libros de autoayuda y charlas.',
      ] },
      { h: 'La revisión', p: [
        'Pero la muestra original era pequeña y muy homogénea: hijos de profesores y estudiantes de Stanford. En 2018, Tyler Watts, Greg Duncan y Haonan Quan repitieron el estudio con cientos de niños de orígenes más diversos. Encontraron una relación mucho más débil, y la mayor parte desaparecía al tener en cuenta el entorno familiar, económico y las capacidades cognitivas. Esperar también es una decisión racional según tu experiencia: si en tu vida las promesas de los adultos se cumplen, esperar tiene sentido; si no, coger la golosina ya es lo inteligente.',
      ] },
      { h: 'Lo que sigue siendo valioso', p: [
        'Lo más útil del trabajo de Mischel no fue la predicción, sino cómo esperaban los que lo conseguían. No tenían más fuerza de voluntad: tenían mejores estrategias. Se tapaban los ojos, cantaban, jugaban con los pies, o imaginaban que el malvavisco era una nube o una foto. Cuando se les enseñaba a pensar en la golosina de forma «fría», como algo abstracto, aguantaban mucho más. La lección para ti: no luches a pecho descubierto contra las tentaciones. Cambia el entorno, distráete, reencuadra. Es lo mismo que proponen los estoicos y los libros de hábitos.',
      ] },
    ],
    keys: ['Mischel ofrecía a niños una golosina ahora o dos si esperaban unos 15 minutos.', 'Un estudio de 2018 con más niños encontró una relación mucho más débil al considerar el entorno.', 'Los que mejor esperaban usaban estrategias (distraerse, reencuadrar), no más fuerza de voluntad.'],
    life: '¿Qué tentación podrías vencer cambiando tu entorno en lugar de resistirla con fuerza de voluntad?',
    talk: 'Los niños que más aguantaban no tenían más fuerza de voluntad: usaban trucos, como taparse los ojos, cantar o imaginar que la golosina era una foto.',
    quiz: [
      { q: '¿Qué estrategia usaban los niños que mejor esperaban?', opts: ['Mirar fijamente la golosina', 'Distraerse o reencuadrar', 'Tocarla sin comérsela', 'Pedir ayuda'], a: 1, why: 'Distraerse y pensar en la golosina de forma «fría» funcionaba mejor.' },
      { q: '¿Qué encontró la repetición del estudio en 2018?', opts: ['El mismo efecto, aún más fuerte', 'Un efecto mucho más débil al tener en cuenta el entorno', 'Que los niños ya no esperaban', 'Que el efecto era genético'], a: 1, why: 'Al considerar el entorno familiar y económico, la relación casi desaparecía.' },
      { q: '¿Por qué esperar puede no ser «lo inteligente» para algunos niños?', opts: ['Porque tienen hambre', 'Porque si las promesas no se cumplen en su vida, esperar no compensa', 'Porque no entienden las reglas', 'Porque no les gustan las golosinas'], a: 1, why: 'Esperar es racional solo si confías en que la recompensa llegará.' },
    ],
    more: 'Walter Mischel, El test de la golosina.' },

  { id: 'c33', cat: 'mente', title: 'El efecto Dunning-Kruger',
    hook: 'Por qué los que menos saben suelen estar más seguros, y qué hacer con ello.',
    sections: [
      { h: 'El ladrón del zumo de limón', p: [
        'En 1995, un hombre llamado McArthur Wheeler atracó dos bancos en Pittsburgh a cara descubierta. Cuando la policía lo detuvo esa misma noche gracias a las cámaras, se quedó desconcertado: se había untado la cara con zumo de limón, convencido de que, igual que la tinta invisible, le haría invisible para las cámaras. La historia llegó a oídos del psicólogo David Dunning, de la Universidad de Cornell, que se hizo una pregunta: ¿puede alguien ser tan incompetente que ni siquiera sepa que lo es?',
      ] },
      { h: 'El estudio', p: [
        'En 1999, Dunning y su alumno Justin Kruger publicaron un artículo con un título elocuente: «Incompetentes y sin saberlo». Pusieron a estudiantes a hacer pruebas de lógica, gramática y humor, y después les pidieron que estimaran cómo lo habían hecho. Los del cuartil más bajo, que habían quedado de media alrededor del percentil 12, creían haber quedado en torno al 62. Los mejores, en cambio, tendían a infravalorarse un poco, porque suponían que lo que a ellos les resultaba fácil también lo era para los demás.',
        'La explicación es la parte más interesante: las habilidades que necesitas para hacer algo bien son en buena medida las mismas que necesitas para darte cuenta de que lo haces mal. Es una doble carga.',
      ] },
      { h: 'Matices', p: [
        'El efecto se ha popularizado con un gráfico de una «montaña de la estupidez» que no aparece en el estudio original. Algunos investigadores han señalado que parte del fenómeno se explica estadísticamente, por la tendencia de todos a situarnos cerca de la media. Aun así, la idea central se ha observado en muchos ámbitos, de la conducción a la medicina: todos tenemos zonas en las que nuestra confianza va por delante de nuestra competencia.',
      ] },
      { h: 'Qué hacer con esto', p: [
        'La buena noticia es que en los experimentos, cuando a los peores se les daba un poco de formación, mejoraban y a la vez se evaluaban con más realismo. Aprender te hace más humilde. Es la humildad socrática en versión científica: cuanto más sabes, más consciente eres de lo que no sabes. Tres hábitos ayudan: pedir opiniones sinceras, comparar tu trabajo con el de quien sabe más, y desconfiar un poco de tus certezas más rotundas, sobre todo en temas en los que no eres experto.',
      ] },
    ],
    keys: ['Dunning y Kruger (1999): los menos hábiles en una tarea tienden a sobrestimarse mucho.', 'Para detectar tus errores necesitas en parte las mismas habilidades que te faltan.', 'Aprender un poco más mejora a la vez la habilidad y la autoevaluación.'],
    life: '¿En qué tema estás muy seguro de ti pero quizá deberías escuchar más a quien sabe?',
    talk: 'El estudio se inspiró en un ladrón que atracó bancos con la cara untada de zumo de limón, convencido de que así sería invisible para las cámaras.',
    quiz: [
      { q: 'Según Dunning y Kruger, ¿quién tiende a sobrestimar su habilidad?', opts: ['Los expertos', 'Los menos competentes en la tarea', 'Los más jóvenes', 'Nadie'], a: 1, why: 'Les faltan las habilidades para detectar sus propios errores.' },
      { q: '¿Qué pasaba con los mejores en las pruebas?', opts: ['Se sobrestimaban aún más', 'Tendían a infravalorarse un poco', 'Acertaban exactamente', 'No participaron'], a: 1, why: 'Suponían que lo fácil para ellos también lo era para los demás.' },
      { q: '¿Qué ayudaba a los peores a evaluarse mejor?', opts: ['Castigarles', 'Darles un poco de formación', 'Ignorarles', 'Repetir la prueba igual'], a: 1, why: 'Al aprender más, mejoraban y se evaluaban con más realismo.' },
    ],
    more: 'Justin Kruger y David Dunning, «Unskilled and Unaware of It» (1999).' },
];
