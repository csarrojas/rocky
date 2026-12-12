// ===== HISTORIAS CURIOSAS: Rocky te cuenta una historia (de máximo 2 minutos) cada vez que se la pides =====
// Hay dos tipos: "curiosa" (temas variados: ciencia, aventuras, Perú, personajes...) y "terror" (leyendas de Lima).
// Cuenta UNA historia por petición y no repite ninguna hasta haber contado todas las de su tipo (se recuerda aunque cierres la app).
//
// CÓMO PEDIRLA
//   - Por voz: "cuéntame una historia", "cuéntame una historia curiosa", "cuéntame una historia de terror",
//              "dime una historia de miedo", "otra historia".
//   - Botones en el panel (engranaje) > sección "Historias": "📖 historia curiosa", "👻 historia de terror", "⏹ parar historia".
//   - OJO: mientras Rocky habla, el micrófono está apagado, así que para detenerla se usa el botón "⏹ parar historia".
//     (Si los botones están ocultos, toca la pantalla y vuelve a abrir el engranaje.)
//
// PARA AGREGAR MÁS HISTORIAS: copia un bloque de la lista HISTORIAS al FINAL (antes del cierre ];) y cambia:
//     id      = un nombre corto y único, sin espacios (sirve para recordar cuáles ya contó)
//     tipo    = 'curiosa' o 'terror'
//     titulo  = lo que dice al empezar
//     partes  = la historia dividida en párrafos de unas 2 a 4 oraciones (así no se corta la voz del celular)
//   Para que dure 2 minutos como máximo, mantén cada historia por debajo de unas 250 palabras.
//
// En index.html, agrega esta línea AL FINAL (después de foto.js):
//     <script src="historias-curiosas.js?v=1"></script>
{
  // ===== AJUSTES =====
  const PAUSA_ENTRE_PARTES = 450;          // milisegundos de pausa entre un párrafo y el siguiente
  const CLAVE_VISTAS = 'rostroHistoriasVistas';
  const CLASES_QUE_PAUSAN = ['examen-on'];  // si <body> tiene alguna de estas clases, no atiende pedidos de historias por voz

  // ===== BASE DE HISTORIAS (12 curiosas + 3 de terror) =====
  const HISTORIAS = [
    /*  1 */ { id: 'hachiko', tipo: 'curiosa', titulo: 'Hachikō, el perro más fiel',
      partes: [
      'En 1924, un profesor de la Universidad de Tokio, llamado Hidesaburō Ueno, adoptó un cachorro de raza akita y lo llamó Hachikō. Cada mañana, el perro lo acompañaba hasta la estación de Shibuya, y cada tarde volvía a esperarlo a la salida del tren.',
      'Pero en mayo de 1925, el profesor sufrió una hemorragia cerebral en la universidad y murió sin poder regresar a casa. Esa tarde, Hachikō fue a la estación, como siempre, y esperó. El profesor nunca bajó del tren.',
      'Lo increíble es que el perro no se rindió. Durante casi diez años, volvió a la misma estación, a la misma hora, todos los días, buscando entre la gente a su dueño. Los comerciantes y los pasajeros empezaron a cuidarlo y a llevarle comida.',
      'Su historia apareció en los periódicos y todo Japón la conoció. En 1934, todavía en vida, le hicieron una estatua de bronce frente a la estación, y él mismo asistió a la ceremonia. Hachikō murió en marzo de 1935, en la misma calle donde esperaba.',
      'Hoy su estatua sigue en Shibuya, y es uno de los puntos de encuentro más famosos de Tokio. Para el mundo entero, Hachikō es el símbolo de la lealtad.',
      ] },
    /*  2 */ { id: 'qeswachaka', tipo: 'curiosa', titulo: 'El puente que se teje con pasto',
      partes: [
      'En las alturas del Cusco, sobre el río Apurímac, hay un puente colgante que no está hecho de acero ni de madera, sino de pasto. Se llama Q’eswachaka, y su técnica viene de la época de los incas.',
      'Los incas lo usaban para unir sus caminos y mover mensajeros, ejércitos y mercancías por un territorio lleno de cañones profundos. Y lo más sorprendente es que el puente de hoy se sigue construyendo con el mismo método de hace siglos.',
      'Cada año, en junio, cuatro comunidades quechuas se reúnen para renovarlo. Las familias trenzan el pasto llamado q’oya hasta formar cuerdas delgadas, y luego unen esas cuerdas para hacer cables gruesos como un brazo.',
      'Primero cortan el puente viejo y dejan que el río se lo lleve. Después, en unos tres días, tejen el nuevo, con los constructores avanzando desde ambas orillas hasta encontrarse en el centro, a unos treinta metros sobre el vacío.',
      'Mientras trabajan, hay música, ofrendas a la Pachamama y fiesta. Más que un puente, es una tradición viva que enseña que, cuando una comunidad se une, puede mantener algo en pie durante siglos.',
      ] },
    /*  3 */ { id: 'shackleton', tipo: 'curiosa', titulo: 'La travesía imposible de Shackleton',
      partes: [
      'En 1914, el explorador Ernest Shackleton salió con veintiocho hombres a bordo del barco Endurance, para cruzar la Antártida a pie. Pero antes de pisar el continente, el barco quedó atrapado en el hielo.',
      'Durante meses flotaron a la deriva sobre el mar congelado, hasta que el hielo aplastó el barco y se hundió. Los hombres sobrevivieron sobre el hielo y, en botes salvavidas, lograron llegar a la isla Elefante, un lugar deshabitado y azotado por el viento.',
      'Shackleton entendió que nadie los buscaría allí. Así que, con cinco compañeros, navegó unos mil trescientos kilómetros en un pequeño bote, por uno de los mares más peligrosos del mundo, hasta la isla Georgia del Sur. Y desde allí cruzó montañas heladas, sin mapas, para pedir ayuda.',
      'Intentó rescatar a sus hombres varias veces, pero el hielo lo detuvo. Hasta que, el 30 de agosto de 1916, llegó el pequeño barco Yelcho, al mando del piloto chileno Luis Pardo, y rescató a los que esperaban en la isla.',
      'Increíblemente, no murió ninguno de los veintiocho hombres. Después de dos años de aventura en el hielo, todos volvieron a casa con vida.',
      ] },
    /*  4 */ { id: 'emus', tipo: 'curiosa', titulo: 'La guerra contra los emús',
      partes: [
      'En 1932, en Australia Occidental, ocurrió una de las guerras más raras de la historia: el ejército contra unos veinte mil emús.',
      'Después de la Primera Guerra Mundial, el gobierno había entregado tierras a antiguos soldados para que cultivaran trigo. Pero ese año, miles de emús, esas enormes aves que no vuelan, llegaron en manada buscando agua y comida, y arrasaron los cultivos.',
      'Los agricultores pidieron ayuda, y el gobierno envió al mayor Meredith con soldados y ametralladoras. Pero los emús tenían una estrategia imposible de prever: apenas empezaban los disparos, se dividían en pequeños grupos y corrían en todas direcciones. Eran rápidos y resistentes.',
      'Los soldados no lograban alcanzarlos. Un ornitólogo comentó, medio en broma, que los emús parecían tanques capaces de resistir las balas.',
      'A los pocos días, la operación se retiró, y cuando se intentó otra vez, los resultados fueron parecidos. Los emús no fueron vencidos, y hoy se recuerda el episodio como la Gran Guerra de los Emús. Una lección curiosa: no siempre gana el que tiene las armas.',
      ] },
    /*  5 */ { id: 'voyager', tipo: 'curiosa', titulo: 'El punto azul pálido',
      partes: [
      'En 1977, la NASA lanzó la sonda Voyager 1, con la misión de explorar Júpiter y Saturno. Llevaba además un disco de oro con saludos en cincuenta y cinco idiomas, música y sonidos de la Tierra, por si algún día lo encontraba alguien más.',
      'Trece años después, la sonda ya estaba a unos seis mil millones de kilómetros, más lejos que Neptuno. Entonces, el astrónomo Carl Sagan propuso algo inusual: que antes de apagar sus cámaras, la nave se diera la vuelta y fotografiara la Tierra.',
      'El 14 de febrero de 1990, la sonda tomó la foto. Y en ella, nuestro planeta es menos que un solo píxel: un punto diminuto, casi perdido, atravesado por un rayo de luz del Sol.',
      'Sagan la llamó un punto azul pálido. Dijo que en ese puntito han vivido todas las personas que han existido, con sus alegrías, sus guerras y sus sueños, y que la imagen muestra lo pequeños que somos, y lo importante que es cuidarnos unos a otros.',
      'Hoy, Voyager 1 sigue su viaje fuera del Sistema Solar, a miles de millones de kilómetros de casa, llevando consigo el mensaje de la humanidad.',
      ] },
    /*  6 */ { id: 'reiche', tipo: 'curiosa', titulo: 'La mujer que barría el desierto',
      partes: [
      'En 1932, una joven alemana llamada María Reiche llegó al Perú para trabajar como institutriz. Había estudiado matemáticas, física y geografía, y no imaginaba que su vida cambiaría por culpa de un desierto.',
      'Años después, conoció en Nazca las enormes figuras dibujadas en la tierra: un colibrí, un mono, una araña, y líneas rectas que recorren kilómetros. Casi nadie les prestaba atención, y estaban en peligro por el paso de vehículos.',
      'María decidió dedicarse a ellas. Durante décadas vivió casi sin comodidades en una casita cerca de la pampa, con una cinta métrica y una escoba. Con esa escoba retiraba las piedras y limpiaba las líneas para que se vieran mejor, y las medía una por una.',
      'Ella creía que las líneas eran una especie de calendario astronómico de los antiguos pobladores, aunque hoy sigue habiendo distintas teorías. Lo cierto es que, gracias a su trabajo, el mundo conoció las Líneas de Nazca, y se logró protegerlas.',
      'María Reiche murió en 1998, a los noventa y cinco años, y su casa en Nazca es hoy un museo. Por su dedicación, muchos la recuerdan como la dama de la pampa.',
      ] },
    /*  7 */ { id: 'apolo13', tipo: 'curiosa', titulo: 'Apolo 13: tenemos un problema',
      partes: [
      'En abril de 1970, tres astronautas iban rumbo a la Luna en la misión Apolo 13. Llevaban más de dos días de viaje cuando se escuchó una explosión: un tanque de oxígeno había estallado.',
      'Los astronautas Jim Lovell, Jack Swigert y Fred Haise tuvieron que cancelar el alunizaje. Ahora la meta era sobrevivir y volver. La nave principal se quedaba sin energía y sin oxígeno, así que usaron el módulo lunar, hecho para dos personas durante dos días, como bote salvavidas para tres personas durante cuatro días.',
      'Surgió otro peligro: el aire se llenaba de dióxido de carbono, y los filtros del módulo lunar no alcanzaban. Los filtros de la nave principal eran cuadrados, y los del módulo, redondos. No encajaban.',
      'En Houston, los ingenieros juntaron sobre una mesa lo mismo que tenían los astronautas en la nave: cartón, bolsas de plástico, cinta y mangueras. Con eso diseñaron un adaptador, que los astronautas armaron siguiendo las instrucciones por radio. Funcionó.',
      'Pasaron frío, sed y cansancio, pero el 17 de abril de 1970 la cápsula cayó al océano Pacífico, con los tres a salvo. Aunque no llegaron a pisar la Luna, la rodearon y volvieron. Un fracaso que se convirtió en una de las mayores proezas de la historia.',
      ] },
    /*  8 */ { id: 'sipan', tipo: 'curiosa', titulo: 'El Señor de Sipán',
      partes: [
      'En 1987, en el norte del Perú, un grupo de saqueadores entró en secreto a un montículo de adobe llamado Huaca Rajada, cerca de Chiclayo, y se llevó objetos de oro de una tumba. Cuando la policía recuperó las piezas, el arqueólogo Walter Alva se dio cuenta de que allí había algo extraordinario, y empezó las excavaciones.',
      'Lo que encontró fue la tumba de un gobernante de la cultura Moche, que vivió hace unos mil setecientos años. Era una de las tumbas reales más ricas de toda América, y todavía guardaba casi todos sus tesoros.',
      'El señor estaba enterrado dentro de un ataúd de madera, cubierto de joyas: collares de oro y turquesa, orejeras enormes, y un collar con cuentas de oro y plata en forma de maní. A su lado había guerreros, ayudantes, una llama y un perro, para acompañarlo en el otro mundo.',
      'Los Moche no tenían escritura, pero hablaron a través de su arte. Gracias a este hallazgo sabemos que sus gobernantes eran guerreros, sacerdotes y jefes a la vez, y que sus artesanos trabajaban el metal con una precisión asombrosa.',
      'Hoy, las joyas del Señor de Sipán se muestran en un museo de Lambayeque, y su descubrimiento es considerado uno de los más importantes de la arqueología del siglo veinte.',
      ] },
    /*  9 */ { id: 'tregua', tipo: 'curiosa', titulo: 'La tregua de Navidad',
      partes: [
      'En diciembre de 1914, hacía cinco meses que había empezado la Primera Guerra Mundial. En el frente occidental, los soldados alemanes y británicos estaban metidos en trincheras, separados por una franja de tierra llamada tierra de nadie.',
      'En la víspera de Navidad, algo cambió. Los soldados alemanes empezaron a poner pequeños árboles con velas sobre las trincheras, y a cantar villancicos, entre ellos Noche de paz. Los británicos, al otro lado, respondieron con sus propias canciones.',
      'Al día siguiente, algunos soldados salieron con las manos en alto y se encontraron en el medio. Se estrecharon las manos, intercambiaron pequeños regalos, como cigarrillos, comida y botones de los uniformes, y se mostraron fotos de sus familias.',
      'En algunos lugares enterraron juntos a sus muertos, y hasta se cuenta que jugaron un partido improvisado de fútbol, aunque no todos los historiadores están de acuerdo en que haya sido un partido real.',
      'La tregua no ocurrió en todo el frente, y duró pocos días. Los altos mandos prohibieron que se repitiera, y la guerra siguió cuatro años más. Pero aquel momento demostró que, incluso en la peor guerra, las personas comunes podían recordar que eran humanas.',
      ] },
    /* 10 */ { id: 'beethoven', tipo: 'curiosa', titulo: 'Beethoven y su Novena Sinfonía',
      partes: [
      'Ludwig van Beethoven fue uno de los más grandes compositores de la historia, pero tuvo un enorme problema: se estaba quedando sordo. Empezó a perder el oído a los veintitantos años y, al final de su vida, ya casi no oía nada.',
      'Aun así, siguió componiendo. Según los relatos, apoyaba un palo en el piano y lo mordía, para sentir las vibraciones de las notas. Y en esas condiciones escribió su Novena Sinfonía, la que incluye la famosa Oda a la alegría.',
      'El 7 de mayo de 1824, en Viena, se estrenó la obra. Beethoven estaba en el escenario, junto al director, siguiendo la música, pero no podía oírla.',
      'Cuando terminó, el público estalló en aplausos, pero él, de espaldas, seguía mirando la partitura sin darse cuenta. Cuentan que una de las cantantes lo tomó con suavidad del brazo y lo giró, para que viera a la gente de pie, aplaudiendo y agitando pañuelos.',
      'Hoy, aquella melodía es el himno de la Unión Europea y se toca en todo el mundo. Es un recordatorio de que se puede crear algo hermoso, incluso cuando la vida parece quitártelo todo.',
      ] },
    /* 11 */ { id: 'bounty', tipo: 'curiosa', titulo: 'La odisea del capitán Bligh',
      partes: [
      'El 28 de abril de 1789, en pleno océano Pacífico, la tripulación del barco británico Bounty se rebeló. Su líder, Fletcher Christian, tomó el control del barco y obligó al capitán, William Bligh, a bajar a un pequeño bote junto a dieciocho hombres leales.',
      'Era un bote de unos siete metros, sobrecargado, con poca comida y agua, sin mapas, en medio del mar y a miles de kilómetros de cualquier lugar civilizado. Todos pensaron que no sobrevivirían.',
      'Pero Bligh, que era un navegante excelente, hizo un plan. Racionó la comida con una disciplina férrea: cada hombre recibía una porción diminuta de pan y un poco de agua al día. Y con un reloj de bolsillo y un instrumento para medir los astros, calculó el rumbo.',
      'Durante cuarenta y siete días navegó casi siete mil kilómetros, entre tormentas, hambre y sed, hasta llegar a la isla de Timor. En todo el viaje murió un solo hombre.',
      'Mientras tanto, los amotinados se refugiaron en la lejana isla Pitcairn, y sus descendientes todavía viven allí. El viaje de Bligh es considerado una de las mayores hazañas de navegación de la historia.',
      ] },
    /* 12 */ { id: 'machupicchu', tipo: 'curiosa', titulo: 'Machu Picchu: el hallazgo de 1911',
      partes: [
      'Machu Picchu, la ciudadela inca más famosa del mundo, fue mostrada al mundo en 1911 por un profesor de la Universidad de Yale llamado Hiram Bingham. Pero la historia es más interesante de lo que parece.',
      'Bingham buscaba una ciudad perdida de los incas. El 24 de julio de 1911, guiado por un campesino llamado Melchor Arteaga, subió por una montaña cerca del Cusco, bajo la lluvia, cruzando un río por un puente de troncos.',
      'Allí, entre la vegetación, encontró terrazas, templos y muros de piedra perfectamente encajados. Pero la ciudad no estaba del todo abandonada: unas familias campesinas vivían y cultivaban en las terrazas, y sabían que esas ruinas existían. Un niño incluso guió a Bingham en el último tramo.',
      'Bingham regresó con más expediciones, y las fotografías que publicó hicieron famoso a Machu Picchu en todo el mundo. También se llevó miles de piezas a Estados Unidos, que el Perú reclamó durante décadas, hasta que fueron devueltas a partir de 2011.',
      'Hoy, Machu Picchu es Patrimonio de la Humanidad y una de las nuevas siete maravillas del mundo. Y aunque se dice que Bingham lo descubrió, los campesinos que lo conocían de antes también forman parte de su historia.',
      ] },
    /* 13 */ { id: 'casa-matusita', tipo: 'terror', titulo: 'La Casa Matusita',
      partes: [
      'Es una leyenda de Lima. Nadie ha podido comprobar que sea cierta, pero muchos limeños crecieron escuchándola.',
      'Cerca del cruce de las avenidas Garcilaso de la Vega y España, en el centro de Lima, se levanta una casona antigua que ha asustado a generaciones: la Casa Matusita.',
      'Cuenta la leyenda que, en la época colonial, vivió allí una mujer extranjera, a quien acusaron de brujería. Dicen que la quemaron, y que, antes de morir, lanzó una maldición sobre la casa y sobre todos los que vivieran en ella.',
      'Desde entonces, dicen los vecinos, se oyen pasos en el segundo piso, voces, y el llanto de una mujer cuando cae la noche. Otras versiones hablan de tragedias de familias que vivieron allí, y de gente que se volvió loca por pasar la noche en su interior.',
      'La historia más famosa es la de un periodista de televisión que, según se contó, se atrevió a pasar la noche completa en la casa. Dicen que los bomberos lo sacaron antes del amanecer, temblando y fuera de sí. Años después, él mismo desmintió el relato.',
      'Hoy, los dueños aseguran que es solo una vivienda normal y que todo es una leyenda urbana. Pero cada noche hay quien pasa por la esquina y acelera el paso, por si acaso.',
      ] },
    /* 14 */ { id: 'catacumbas', tipo: 'terror', titulo: 'Las catacumbas de San Francisco',
      partes: [
      'Esto mezcla datos reales y leyendas que se cuentan en el centro de Lima.',
      'Bajo la iglesia y el convento de San Francisco, en pleno centro de Lima, existe un laberinto de galerías subterráneas que se usó como cementerio durante siglos, hasta comienzos del siglo diecinueve.',
      'Allí fueron enterradas decenas de miles de personas, y hoy se pueden ver sus huesos ordenados en grandes pozos circulares: cráneos por un lado y fémures por otro, formando dibujos que parecen de otro mundo.',
      'Los guías cuentan que, a veces, los visitantes escuchan susurros que nadie pronuncia, y que se sienten rozados por una presencia invisible. Se dice también que algunos frailes de otros tiempos siguen caminando por los pasillos, rezando en voz muy baja.',
      'Existe otra leyenda: que de estas galerías salen túneles secretos que conectan con la Catedral, con otras iglesias y hasta con el antiguo edificio de la Inquisición. No hay pruebas de que sea cierto, pero las historias sobre ellos no han dejado de contarse.',
      'Si algún día las visitas, en medio del silencio escucharás el eco de tus propios pasos. O eso crees. Porque, según cuentan, a veces los pasos que se oyen son más de los que deberían.',
      ] },
    /* 15 */ { id: 'cura-barranco', tipo: 'terror', titulo: 'El cura sin cabeza de Barranco',
      partes: [
      'Es una leyenda de Barranco, uno de los distritos más bohemios de Lima.',
      'Muy cerca del famoso Puente de los Suspiros hay una pequeña iglesia blanca llamada la Ermita. De día es un lugar tranquilo, lleno de visitantes, pero de noche, dicen, es otra cosa.',
      'Cuenta la leyenda que, hace muchos años, vivió en el barrio un sacerdote que, en lugar de ayudar a la gente, la trataba con crueldad. Se aprovechaba de los más humildes, y nunca se arrepintió.',
      'Cuando murió, dicen que su alma no encontró descanso. Fue condenado a vagar por la eternidad y, como castigo, sin cabeza. Desde entonces, en las noches de neblina, cuando la garúa cubre las calles, hay quienes juran haber visto una figura de sotana avanzando lentamente hacia la Ermita.',
      'Los vecinos cuentan que se oye el sonido de unos pasos que se arrastran, y el murmullo de una oración que nunca termina. Algunos aseguran que, si te quedas mirando la puerta demasiado tiempo, la figura se detiene, como si te buscara con una cabeza que ya no tiene.',
      'Por si acaso, la próxima vez que pases de noche por Barranco, mejor no mires hacia la Ermita. O quizás sí. Tú decides.',
      ] },
  ];

  // ===== Estado =====
  let contando = false, turno = 0, ultimoTipo = 'cualquiera';
  let vistas = [];
  try { vistas = JSON.parse(localStorage.getItem(CLAVE_VISTAS) || '[]'); } catch (_) { vistas = []; }
  const guardarVistas = () => { try { localStorage.setItem(CLAVE_VISTAS, JSON.stringify(vistas)); } catch (_) {} };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // Elige una historia que no haya contado todavía (de ese tipo); cuando se acaban, vuelve a empezar con ese tipo
  function elegir(tipo) {
    const grupo = HISTORIAS.filter(h => tipo === 'cualquiera' || h.tipo === tipo);
    let libres = grupo.filter(h => !vistas.includes(h.id));
    if (!libres.length) { vistas = vistas.filter(id => !grupo.some(h => h.id === id)); libres = grupo; }
    const h = libres[Math.floor(Math.random() * libres.length)];
    vistas.push(h.id);
    guardarVistas();
    return h;
  }

  // Si está dormido, primero despierta y luego hace lo que se le pidió
  const conDespierto = accion => {
    if (busy) return;                                   // está en pleno despertar: se ignora
    if (emo === 'dormir') despertar().then(accion);
    else accion();
  };

  // ===== Contar =====
  function empezar(h) {
    contando = true;
    const mi = ++turno;
    clearTimeout(atentoTimer);                          // que el "atento" no venza a media historia
    const emocion = h.tipo === 'terror' ? 'asustado' : 'intriga';
    set(emocion);
    const intro = (h.tipo === 'terror' ? 'Historia de terror. ' : 'Historia curiosa. ') + h.titulo + '.';
    const textos = [intro].concat(h.partes);
    let i = 0;

    const terminar = () => {
      if (mi !== turno) return;
      contando = false;
      set(h.tipo === 'terror' ? 'asustado' : 'alegria');
      setTimeout(() => { if (mi === turno && (emo === 'alegria' || emo === 'asustado')) set('neutral'); }, 1500);
      try { atender(); } catch (_) {}
    };

    const siguiente = () => {
      if (mi !== turno) return;                         // se pidió parar o empezar otra: se abandona esta
      if (i >= textos.length) { terminar(); return; }
      const texto = textos[i++];
      let hecho = false, tf;
      const avanzar = () => {
        if (hecho) return;
        hecho = true; clearTimeout(tf);
        setTimeout(siguiente, PAUSA_ENTRE_PARTES);
      };
      tf = setTimeout(avanzar, Math.max(20000, texto.length * 120));   // seguro: por si la voz nunca avisa que terminó
      try { hablar(texto, avanzar); } catch (_) { clearTimeout(tf); tf = setTimeout(avanzar, 1500); }
    };
    siguiente();
  }

  function parar() {
    if (!contando) return;
    turno++;                                            // esto hace que la historia en curso se abandone
    contando = false;
    try { speechSynthesis.cancel(); } catch (_) {}
    if (emo === 'asustado' || emo === 'intriga' || emo === 'alegria') set('neutral');
  }

  function contar(tipo) {
    if (contando) return;                               // ya está contando una: se espera a que termine (o se usa "parar")
    ultimoTipo = tipo;
    conDespierto(() => empezar(elegir(tipo)));
  }

  // ===== Botones en el panel (sección "Historias") =====
  const agregarBoton = (texto, accion) => {
    if (window.panel && window.panel.agregar) { window.panel.agregar('Historias', texto, accion); return; }
    const b = document.createElement('button');    // por si panel.js no se cargó antes
    b.type = 'button'; b.textContent = texto; b.dataset.cat = 'Historias'; b.onclick = accion;
    bar.appendChild(b);
  };
  agregarBoton('📖 historia curiosa', () => contar('curiosa'));
  agregarBoton('👻 historia de terror', () => contar('terror'));
  agregarBoton('⏹ parar historia', parar);

  // ===== Por voz =====
  const interpretar = t => {
    if (!/\bhistorias?\b/.test(t) || t.split(' ').length > 10) return null;
    if (/\b(de ti|tuya|tu historia|su historia)\b/.test(t)) return null;      // "háblame de ti" lo atiende historia.js
    if (!/\b(cuenta|cuentame|cuentanos|cuentas|dime|dame|otra|quiero|echa|ponme|sabes|relata|relatame|una)\b/.test(t)) return null;
    if (/\b(terror|miedo|susto|espeluznante|escalofriante|fantasma|fantasmas|terrorifica|de lima)\b/.test(t)) return 'terror';
    if (/\b(curiosa|curiosas|interesante|interesantes|sorprendente)\b/.test(t)) return 'curiosa';
    return /\botra\b/.test(t) ? ultimoTipo : 'cualquiera';
  };

  const oyoSinHistorias = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const pausado = CLASES_QUE_PAUSAN.some(c => document.body.classList.contains(c));
    const r = (ocupado || pausado) ? null : interpretar(norm(texto));
    if (!r) { oyoSinHistorias(texto); return; }
    contar(r);
  };

  window.historiasCuriosas = { contar, parar, lista: HISTORIAS, vistas: () => vistas.slice() };
}
