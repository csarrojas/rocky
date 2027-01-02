// ===== DATOS CURIOSOS: cuando Rocky se aburre, te cuenta algo =====
// Si pasa un rato sin que nadie le hable ni le toque la pantalla, Rocky se aburre (carita de aburrido)
// y suelta un dato curioso sobre un descubrimiento o invento, siempre mencionando a la persona involucrada.
// No repite datos hasta haber contado todos (se recuerda cuáles ya contó, aunque cierres la app).
//
// CUÁNDO HABLA SOLO
//   - Solo si está despierto y tranquilo (carita neutral o aburrida), y nadie le ha hablado ni tocado en un rato.
//   - Tiene que ser ANTES de que gestos.js lo duerma solo (a los 5 min sin atención), por eso la espera es de 2,3 a 4 min.
//   - NO habla solo: dormido, de noche (en su horario de dormir), durante una conversación, en un examen,
//     con la app en segundo plano ni mientras susurra (ver HABLAR_SI_SUSURRA).
//
// CÓMO PEDIRLE UNO TÚ
//   - Por voz: "dime un dato curioso", "cuéntame un dato curioso", "otro dato", "un dato".
//   - Botón "💡 dato curioso" en el panel (engranaje) > Datos.
//   - Para que deje de contar datos por su cuenta: "no me cuentes datos curiosos" o el botón "🔔 datos solos".
//     Para reactivarlos: "activa los datos curiosos" o el mismo botón.
//
// FOTO, NOMBRE Y FECHA: mientras cuenta el dato, los ojos se desvanecen y aparece la foto del personaje con su nombre y,
//   debajo, la fecha. Las fotos van en la carpeta 'personajes/' (junto a index.html) con el nombre de la lista DATOS (campo foto).
//   Si falta una foto, se ven los ojitos con el nombre y la fecha.
//
// PARA AGREGAR MÁS DATOS: copia un bloque de la lista DATOS y cambia nombre, fecha, foto y texto (con coma al final).
//
// En index.html, agrega esta línea AL FINAL (después de susurro.js):
//     <script src="datos-curiosos.js?v=2"></script>
{
  // ===== AJUSTES (edita aquí) =====
  // OJO: gestos.js lo pone aburrido a los 2 min sin atención (ABURRIDO_TRAS = 120 s) y lo DUERME a los 5 min (DORMIR_SOLO_TRAS = 300 s).
  // Por eso el dato tiene que llegar entre el minuto 2 y el 5; si no, se queda dormido antes de contarlo.
  const ESPERA_MIN = 2.3;             // minutos MÍNIMOS sin atención antes de contar un dato (poner más de 2: ya está aburrido)
  const ESPERA_MAX = 4;               // minutos MÁXIMOS (elige un tiempo al azar entre ambos). Mantenerlo por debajo de 5
  const SEG_ABURRIDO = 3.5;           // segundos que se queda con cara de aburrido antes de hablar
  const ALEATORIO = true;             // true = datos en orden al azar (sin repetir); false = en orden 1, 2, 3...
  const HABLAR_SI_SUSURRA = false;    // false = en modo susurro no cuenta datos por su cuenta (por si alguien duerme)
  const NO_HABLAR_DE_NOCHE = true;    // true = en el horario en que duerme (según estadoInicial) no habla solo
  const CLASES_QUE_PAUSAN = ['examen-on', 'reto-on'];   // si <body> tiene alguna de estas clases, no interrumpe (agrega las de tus juegos)
  const CARPETA_FOTOS = 'personajes/';   // carpeta con las fotos (junto a index.html). Acepta .jpg, .jpeg, .png o .webp
  const CLAVE_VISTOS = 'rostroDatosVistos';
  const CLAVE_SOLOS = 'rostroDatosSolos';

  const PREFIJOS = ['Dato curioso. ', '¿Sabías esto? ', 'Te cuento algo. ', 'Escucha esto. ', '¿Sabías que...? '];

  // ===== BASE DE DATOS (42) =====
  // Cada dato: nombre y fecha (se ven en pantalla), foto (nombre del archivo SIN extensión, dentro de la carpeta CARPETA_FOTOS) y texto (lo que dice Rocky).
  const DATOS = [
    /*  1 */ { nombre: 'Albert Einstein', fecha: '1921', foto: 'einstein',
             texto: 'Albert Einstein recibió el Premio Nobel de Física de 1921, pero no por la Teoría de la Relatividad, sino por explicar el efecto fotoeléctrico.' },
    /*  2 */ { nombre: 'Wilhelm Röntgen', fecha: '8 de noviembre de 1895', foto: 'roentgen',
             texto: 'En 1895, el físico alemán Wilhelm Röntgen descubrió los rayos X por casualidad, mientras trabajaba con un tubo de rayos catódicos. Como no sabía qué eran, les puso la X de incógnita. En 1901 recibió el primer Nobel de Física de la historia.' },
    /*  3 */ { nombre: 'Marie Curie', fecha: '1903 y 1911', foto: 'marie-curie',
             texto: 'Marie Curie es la única persona que ha ganado el Premio Nobel en dos ciencias distintas: Física en 1903 y Química en 1911. Junto a su esposo Pierre descubrió el polonio y el radio.' },
    /*  4 */ { nombre: 'Urbain Le Verrier', fecha: '23 de septiembre de 1846', foto: 'le-verrier',
             texto: 'El planeta Neptuno se descubrió primero con matemáticas. En 1846, Urbain Le Verrier calculó dónde debía estar un planeta desconocido que alteraba la órbita de Urano, y el astrónomo Johann Galle lo encontró en el cielo esa misma noche, casi en el lugar indicado.' },
    /*  5 */ { nombre: 'Edmond Halley', fecha: '1758', foto: 'halley',
             texto: 'Edmond Halley notó que los cometas vistos en 1531, 1607 y 1682 eran el mismo, y predijo que volvería en 1758. Él murió antes, pero el cometa regresó tal como dijo, y hoy lleva su nombre.' },
    /*  6 */ { nombre: 'Alexander Fleming', fecha: '1928', foto: 'fleming',
             texto: 'En 1928, Alexander Fleming volvió de vacaciones y vio que un moho había matado las bacterias de una de sus placas de laboratorio. Así descubrió la penicilina, el primer gran antibiótico.' },
    /*  7 */ { nombre: 'Arquímedes', fecha: 'Siglo III a. C.', foto: 'arquimedes',
             texto: 'Cuenta la leyenda que Arquímedes descubrió el principio de la flotación al meterse en una bañera, y salió corriendo por la calle gritando: ¡Eureka!' },
    /*  8 */ { nombre: 'Galileo Galilei', fecha: '7 de enero de 1610', foto: 'galileo',
             texto: 'En 1610, Galileo Galilei apuntó su telescopio a Júpiter y descubrió cuatro de sus lunas: Ío, Europa, Ganímedes y Calisto. Hoy se les llama las lunas galileanas.' },
    /*  9 */ { nombre: 'Tim Berners-Lee', fecha: 'Marzo de 1989', foto: 'berners-lee',
             texto: 'Tim Berners-Lee propuso la World Wide Web en 1989, mientras trabajaba en el CERN. Años después, el CERN la puso a disposición de todo el mundo de forma gratuita.' },
    /* 10 */ { nombre: 'Dmitri Mendeléyev', fecha: '1869', foto: 'mendeleyev',
             texto: 'Cuando Dmitri Mendeléyev creó la tabla periódica en 1869, dejó espacios vacíos y predijo que existían elementos aún no descubiertos, como el galio y el germanio. Años después los encontraron.' },
    /* 11 */ { nombre: 'Jocelyn Bell', fecha: '1967', foto: 'jocelyn-bell',
             texto: 'En 1967, la astrónoma Jocelyn Bell descubrió los púlsares. Sus señales eran tan regulares que al principio las llamaron en broma LGM, por las siglas en inglés de hombrecitos verdes.' },
    /* 12 */ { nombre: 'Louis Pasteur', fecha: '6 de julio de 1885', foto: 'pasteur',
             texto: 'En 1885, Louis Pasteur aplicó por primera vez su vacuna contra la rabia a un niño de nueve años llamado Joseph Meister, que se salvó.' },
    /* 13 */ { nombre: 'Edward Jenner', fecha: '14 de mayo de 1796', foto: 'jenner',
             texto: 'Edward Jenner creó la primera vacuna en 1796. Notó que las lecheras que se contagiaban de viruela de las vacas no se enfermaban de viruela humana. Por eso se llama vacuna: viene de vaca.' },
    /* 14 */ { nombre: 'Edwin Hubble', fecha: '1924 y 1929', foto: 'hubble',
             texto: 'En 1924, el astrónomo Edwin Hubble demostró que Andrómeda es otra galaxia, y en 1929 descubrió que el universo se expande, porque las galaxias lejanas se alejan de nosotros.' },
    /* 15 */ { nombre: 'Alexander Graham Bell', fecha: '10 de marzo de 1876', foto: 'graham-bell',
             texto: 'En 1876, Alexander Graham Bell hizo la primera llamada telefónica de la historia, y la hizo a su ayudante, Thomas Watson, que estaba en la habitación de al lado.' },
    /* 16 */ { nombre: 'Hermanos Wright', fecha: '17 de diciembre de 1903', foto: 'hermanos-wright',
             texto: 'El 17 de diciembre de 1903, los hermanos Wilbur y Orville Wright hicieron el primer vuelo de un avión con motor. Duró solo doce segundos.' },
    /* 17 */ { nombre: 'Ada Lovelace', fecha: '1843', foto: 'ada-lovelace',
             texto: 'Ada Lovelace escribió en 1843 lo que hoy se considera el primer programa de computadora, un siglo antes de que existieran las computadoras modernas.' },
    /* 18 */ { nombre: 'Alessandro Volta', fecha: '1800', foto: 'volta',
             texto: 'En el año 1800, Alessandro Volta inventó la primera pila eléctrica, apilando discos de cobre y zinc separados por paños mojados. La palabra voltio viene de su apellido.' },
    /* 19 */ { nombre: 'Carlos Monge Medrano', fecha: '1925', foto: 'monge',
             texto: 'En 1925, el médico peruano Carlos Monge Medrano describió la enfermedad crónica de las grandes alturas, que hoy se conoce como la enfermedad de Monge.' },
    /* 20 */ { nombre: 'Hiram Bingham', fecha: '24 de julio de 1911', foto: 'bingham',
             texto: 'En 1911, el explorador Hiram Bingham llegó a Machu Picchu guiado por un campesino de la zona, Melchor Arteaga, y lo dio a conocer al mundo.' },
    /* 21 */ { nombre: "Telescopio Hubble", fecha: "24 de abril de 1990", foto: "telescopio-hubble",
             texto: "El telescopio espacial Hubble se lanzó en 1990. Al principio veía borroso por un defecto en su espejo, y en 1993 unos astronautas lo corrigieron en pleno espacio." },
    /* 22 */ { nombre: "Telescopio James Webb", fecha: "25 de diciembre de 2021", foto: "james-webb",
             texto: "El telescopio James Webb se lanzó en la Navidad de 2021. Su espejo dorado mide seis metros y medio, y observa en luz infrarroja algunas de las galaxias más antiguas." },
    /* 23 */ { nombre: "Nancy Grace Roman", fecha: "30 de agosto de 2026", foto: "telescopio-roman",
             texto: "El 30 de agosto de 2026 despegó el telescopio Roman, que lleva el nombre de Nancy Grace Roman, la primera jefa de astronomía de la NASA. Estudiará la energía oscura y buscará planetas lejanos." },
    /* 24 */ { nombre: "Bosón de Higgs", fecha: "4 de julio de 2012", foto: "boson-higgs",
             texto: "En 2012, el CERN anunció el hallazgo del bosón de Higgs, una partícula que Peter Higgs y otros físicos habían predicho en 1964. Ayuda a explicar por qué las partículas tienen masa." },
    /* 25 */ { nombre: "Apolo 11", fecha: "20 de julio de 1969", foto: "apolo-11",
             texto: "En 1969, la misión Apolo 11 llegó a la Luna. Neil Armstrong y Buzz Aldrin caminaron sobre ella, mientras Michael Collins los esperaba en órbita." },
    /* 26 */ { nombre: "Apolo 13", fecha: "Abril de 1970", foto: "apolo-13",
             texto: "En 1970 explotó un tanque de oxígeno del Apolo 13. La tripulación usó el módulo lunar como bote salvavidas y logró volver sana a la Tierra." },
    /* 27 */ { nombre: "Francis Halzen", fecha: "Nobel de Física 2026", foto: "halzen",
             texto: "El Nobel de Física 2026 fue para Francis Halzen, impulsor de IceCube, un observatorio bajo el hielo del Polo Sur que detecta neutrinos llegados de lo más lejano del universo." },
    /* 28 */ { nombre: "Anne Carson", fecha: "Nobel de Literatura 2026", foto: "anne-carson",
             texto: "El Premio Nobel de Literatura 2026 fue para la escritora canadiense Anne Carson, poeta y estudiosa de la antigua Grecia." },
    /* 29 */ { nombre: "Optogenética", fecha: "Nobel de Medicina 2026", foto: "optogenetica",
             texto: "El Nobel de Medicina 2026 premió a Karl Deisseroth, Peter Hegemann y Georg Nagel por la optogenética, que permite encender y apagar neuronas con luz." },
    /* 30 */ { nombre: "Edición genética", fecha: "2025", foto: "edicion-genetica",
             texto: "En 2025, un bebé llamado KJ recibió un tratamiento de edición genética diseñado especialmente para él, contra una enfermedad muy rara. Fue un gran avance de la medicina personalizada." },
    /* 31 */ { nombre: "Elon Musk", fecha: "30 de marzo de 2017", foto: "elon-musk",
             texto: "SpaceX, la empresa que dirige Elon Musk, volvió a lanzar en 2017 un cohete Falcon 9 que ya había volado. Reutilizar cohetes ayuda a abaratar los viajes al espacio." },
    /* 32 */ { nombre: "La NASA", fecha: "1 de octubre de 1958", foto: "nasa",
             texto: "La NASA, la agencia espacial de Estados Unidos, empezó a trabajar en 1958, un año después de que la Unión Soviética lanzara el satélite Sputnik." },
    /* 33 */ { nombre: "Katherine Johnson", fecha: "1962", foto: "katherine-johnson",
             texto: "La matemática Katherine Johnson calculaba trayectorias en la NASA. Antes de orbitar la Tierra, el astronauta John Glenn pidió que ella revisara los cálculos de la computadora." },
    /* 34 */ { nombre: "Margaret Hamilton", fecha: "1969", foto: "margaret-hamilton",
             texto: "Margaret Hamilton dirigió el equipo que creó el programa de vuelo de las naves Apolo, clave para llegar a la Luna." },
    /* 35 */ { nombre: "Christina Koch", fecha: "Abril de 2026", foto: "christina-koch",
             texto: "En 2026, Christina Koch voló en la misión Artemis dos y se convirtió en la primera mujer en viajar alrededor de la Luna." },
    /* 36 */ { nombre: "Mary Anning", fecha: "1811", foto: "mary-anning",
             texto: "Siendo muy joven, Mary Anning ayudó a descubrir en Inglaterra uno de los primeros esqueletos de ictiosaurio. Fue una pionera de la paleontología." },
    /* 37 */ { nombre: "El T. rex Sue", fecha: "12 de agosto de 1990", foto: "trex-sue",
             texto: "En 1990, la paleontóloga Sue Hendrickson encontró uno de los esqueletos de Tyrannosaurus rex más completos. En su honor, el dinosaurio se llama Sue." },
    /* 38 */ { nombre: "Tumba de Tutankamón", fecha: "4 de noviembre de 1922", foto: "tutankamon",
             texto: "En 1922, el equipo de Howard Carter encontró la tumba del faraón Tutankamón, casi intacta, con su famosa máscara de oro." },
    /* 39 */ { nombre: "Momias de Egipto", fecha: "Antiguo Egipto", foto: "momias",
             texto: "Para momificar, los egipcios secaban el cuerpo con natrón, una sal natural, durante unos cuarenta días, y luego lo envolvían en vendas de lino." },
    /* 40 */ { nombre: "Gran Pirámide de Guiza", fecha: "Hacia 2560 a. C.", foto: "piramide-guiza",
             texto: "La Gran Pirámide de Guiza es la única de las siete maravillas del mundo antiguo que todavía está en pie." },
    /* 41 */ { nombre: "Faro de Alejandría", fecha: "Siglo III a. C.", foto: "faro-alejandria",
             texto: "El Faro de Alejandría, en Egipto, fue una de las siete maravillas antiguas. Guiaba a los barcos, hasta que varios terremotos lo destruyeron." },
    /* 42 */ { nombre: "Siete maravillas antiguas", fecha: "Mundo antiguo", foto: "siete-maravillas",
             texto: "Las siete maravillas antiguas fueron la Gran Pirámide, los Jardines Colgantes, el Templo de Artemisa, la estatua de Zeus, el Mausoleo de Halicarnaso, el Coloso de Rodas y el Faro de Alejandría." },
  ];

  // ===== Estado =====
  let ultima = Date.now();            // última vez que hubo actividad (toque, voz oída, voz dicha)
  let espera = 0;                     // cuánto esperará esta vez (ms)
  let enDato = false;                 // está contando un dato ahora mismo
  let solos = true;
  let botonSolos = null;
  try { if (localStorage.getItem(CLAVE_SOLOS) === 'no') solos = false; } catch (_) {}
  const nuevaEspera = () => { espera = (ESPERA_MIN + Math.random() * Math.max(0, ESPERA_MAX - ESPERA_MIN)) * 60000; };
  nuevaEspera();

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ===== Qué dato toca (sin repetir hasta contarlos todos) =====
  function elegirDato() {
    let vistos = [];
    try { vistos = JSON.parse(localStorage.getItem(CLAVE_VISTOS) || '[]').filter(i => Number.isInteger(i) && i >= 0 && i < DATOS.length); } catch (_) {}
    let libres = DATOS.map((_, i) => i).filter(i => !vistos.includes(i));
    if (!libres.length) {                                    // ya contó todos: empieza otra vuelta (sin repetir el último de seguido)
      const ultimoVisto = vistos[vistos.length - 1];
      vistos = [];
      libres = DATOS.map((_, i) => i).filter(i => i !== ultimoVisto);
    }
    const i = ALEATORIO ? libres[Math.floor(Math.random() * libres.length)] : libres[0];
    vistos.push(i);
    try { localStorage.setItem(CLAVE_VISTOS, JSON.stringify(vistos)); } catch (_) {}
    return i;
  }


  // ===== Ficha en pantalla: foto + nombre + fecha (los ojos se desvanecen mientras Rocky cuenta el dato) =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #datoCard{position:fixed;inset:0;z-index:6;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1.2vmin;
      padding:0 6vw calc(7vh + env(safe-area-inset-bottom,0px));pointer-events:none;opacity:0;transition:opacity .6s ease}
    #datoCard.on{opacity:1}
    #datoCard.conFoto{justify-content:center;padding:3vh 6vw}
    #datoCard img{display:none;max-width:78vw;max-height:56vh;object-fit:contain;border-radius:14px;border:2px solid var(--eye);
      box-shadow:0 0 28px rgba(106,244,255,.35);margin-bottom:1.5vmin}
    #datoCard.conFoto img{display:block}
    #datoCard .dc-nombre{font:700 clamp(20px,5.5vmin,44px)/1.15 system-ui,sans-serif;color:#fff;text-align:center}
    #datoCard .dc-fecha{font:600 clamp(15px,3.8vmin,30px)/1.2 system-ui,sans-serif;color:#39ff14;letter-spacing:.06em;text-align:center}
    body.dato-on #camiseta.on{opacity:0}
  `;
  document.head.appendChild(estilo);
  const ficha = document.createElement('div');
  ficha.id = 'datoCard';
  ficha.innerHTML = '<img alt=""><div class="dc-nombre"></div><div class="dc-fecha"></div>';
  document.body.appendChild(ficha);
  const fichaImg = ficha.querySelector('img');
  face.style.transition = 'opacity .6s ease';
  const EXTS = ['jpg', 'jpeg', 'png', 'webp'];
  let tFicha = null, nFicha = 0;

  function mostrarFicha(d) {
    if (!d || !d.nombre) return;
    const mi = ++nFicha;
    ficha.querySelector('.dc-nombre').textContent = d.nombre;
    ficha.querySelector('.dc-fecha').textContent = d.fecha || '';
    ficha.classList.remove('conFoto');
    document.body.classList.add('dato-on');
    requestAnimationFrame(() => ficha.classList.add('on'));
    if (d.foto) {
      let k = 0;
      const ruta = () => CARPETA_FOTOS + (d.foto.includes('.') ? d.foto : d.foto + '.' + EXTS[k]);
      fichaImg.onload = () => { if (mi !== nFicha) return; ficha.classList.add('conFoto'); face.style.opacity = '0'; };   // con foto: los ojos se desvanecen
      fichaImg.onerror = () => { k++; if (mi === nFicha && !d.foto.includes('.') && k < EXTS.length) fichaImg.src = ruta(); };   // prueba otra extensión; si no hay foto, quedan los ojos con nombre y fecha
      fichaImg.src = ruta();
    }
    clearTimeout(tFicha); tFicha = setTimeout(quitarFicha, 150000);   // seguridad: nunca se queda pegada
  }
  function quitarFicha() {
    nFicha++; clearTimeout(tFicha);
    ficha.classList.remove('on');
    face.style.opacity = '';
    document.body.classList.remove('dato-on');
    setTimeout(() => { if (!ficha.classList.contains('on')) { ficha.classList.remove('conFoto'); fichaImg.removeAttribute('src'); } }, 700);
  }

  // ===== Contar un dato =====
  function decirDato(conAburrido) {
    if (enDato) return;
    enDato = true;
    const t0 = Date.now();
    const dato = DATOS[elegirDato()];
    const texto = PREFIJOS[Math.floor(Math.random() * PREFIJOS.length)] + dato.texto;
    const fin = () => { enDato = false; ultima = Date.now(); nuevaEspera(); };
    const hablarlo = () => {
      set('intriga');
      mostrarFicha(dato);
      hablar(texto, () => {
        quitarFicha();
        fin();
        setTimeout(() => { if (emo === 'intriga') set('neutral'); }, 800);
      });
    };
    if (!conAburrido || emo === 'aburrido') { hablarlo(); return; }   // si gestos.js ya lo aburrió, habla directo
    set('aburrido');
    setTimeout(() => {
      // si mientras tanto alguien lo tocó o le habló, se cancela
      if (emo !== 'aburrido' || ultima > t0) { if (emo === 'aburrido') set('neutral'); enDato = false; nuevaEspera(); return; }
      hablarlo();
    }, SEG_ABURRIDO * 1000);
  }

  // Si está dormido, primero despierta; si está en pleno despertar, espera a que termine
  const conDespierto = (accion, intentos = 0) => {
    if (busy) { if (intentos < 10) setTimeout(() => conDespierto(accion, intentos + 1), 1500); return; }
    if (emo === 'dormir') despertar().then(accion); else accion();
  };

  // ===== ¿Puede hablar por su cuenta ahora? =====
  function puedeHablarSolo() {
    if (!solos || enDato || window.splashActivo || document.hidden) return false;
    if ((emo !== 'neutral' && emo !== 'aburrido') || busy) return false;   // gestos.js lo pone en "aburrido" a los 2 min
    try { if (hablando || atento || pensando) return false; } catch (_) {}
    try { if (NO_HABLAR_DE_NOCHE && typeof estadoInicial === 'function' && estadoInicial() === 'dormir') return false; } catch (_) {}
    try { if (!HABLAR_SI_SUSURRA && window.susurro && window.susurro.activo()) return false; } catch (_) {}
    try { if (window.relojNoche && window.relojNoche.activo()) return false; } catch (_) {}   // reloj de noche a la vista: silencio total
    if (CLASES_QUE_PAUSAN.some(c => document.body.classList.contains(c))) return false;
    return true;
  }

  setInterval(() => {
    if (window.modoJuego?.activo()) { ultima = Date.now(); return; }   // jugando: nada de datos
    if (Date.now() - ultima > espera && puedeHablarSolo()) decirDato(true);
  }, 5000);

  // ===== Qué cuenta como "le hablaron" =====
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { ultima = Date.now(); }, true));
  const hablarSinDatos = hablar;
  hablar = function (texto, despues) { ultima = Date.now(); hablarSinDatos(texto, despues); };

  // ===== Botones en el panel (sección Datos) =====
  const agregarBoton = (texto, accion) => {
    if (window.panel && window.panel.agregar) return window.panel.agregar('Datos', texto, accion);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto; b.dataset.cat = 'Datos'; b.onclick = accion;
    bar.appendChild(b);
    return b;
  };
  const textoSolos = () => { if (botonSolos) botonSolos.textContent = solos ? '🔔 datos solos: sí' : '🔕 datos solos: no'; };
  const poner = valor => {
    solos = valor;
    ultima = Date.now();
    try { solos ? localStorage.removeItem(CLAVE_SOLOS) : localStorage.setItem(CLAVE_SOLOS, 'no'); } catch (_) {}
    textoSolos();
  };
  const pedirUno = () => conDespierto(() => decirDato(false));
  agregarBoton('💡 dato curioso', pedirUno);
  botonSolos = agregarBoton('🔔 datos solos: sí', () => poner(!solos));
  textoSolos();

  // ===== Por voz =====
  const interpretar = t => {
    if (!/\bdatos?\b/.test(t) || t.split(' ').length > 8) return null;
    if (/\b(no|deja|dejes|basta|ya no)\b/.test(t)) return 'apagar';
    if (/\b(activa|activar|enciende|prende|vuelve)\b/.test(t)) return 'encender';
    if (/\bdatos? curiosos?\b/.test(t) || /\b(cuentame|dime|dame|otro|un)( un| otro)? dato$/.test(t)) return 'pedir';
    return null;
  };

  const oyoSinDatos = oyo;
  oyo = function (texto) {
    ultima = Date.now();
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const r = ocupado ? null : interpretar(norm(texto));
    if (!r) { oyoSinDatos(texto); return; }
    if (r === 'pedir') pedirUno();
    else if (r === 'apagar') { poner(false); conDespierto(() => hablar('Está bien. No te contaré datos curiosos por mi cuenta. Si quieres uno, solo pídemelo.')); }
    else { poner(true); conDespierto(() => hablar('¡Genial! Cuando me aburra, te contaré datos curiosos.')); }
  };

  // ===== CRÉDITOS DE LAS FOTOS =====
  // [nombre, autor, licencia, página en Wikimedia Commons]
  const CREDITOS = [
    ['Mary Anning', 'Carbonmoon (escultura de Denise Dutton)', 'CC BY-SA 4.0', 'Mary_Anning_statue_(cropped).jpg'],
    ['Anne Carson', 'Jay Dixit', 'CC BY-SA 4.0', 'Anne_Carson,_poet,_at_the_2024_National_Book_Awards.jpg'],
    ['Francis Halzen', 'Marlene Landu', 'CC BY-SA 4.0', 'Francis_Halzen_in_2026_2_(cropped).jpg'],
    ['Elon Musk', 'Steve Jurvetson', 'CC BY 2.0', 'Elon_Musk_2015.jpg'],
    ['Katherine Johnson', 'NASA', 'Dominio público', 'Katherine_Johnson_1983_(cropped).jpg'],
    ['Margaret Hamilton', 'Daphne Weld Nichols', 'CC BY-SA 3.0', 'Margaret_Hamilton_1995.jpg'],
    ['Christina Koch', 'Josh Valcarcel / NASA', 'Dominio público', 'Jsc2023e0016435_alt.jpg']
  ];
  const LICENCIAS = { 'CC BY-SA 4.0': 'by-sa/4.0', 'CC BY-SA 3.0': 'by-sa/3.0', 'CC BY 2.0': 'by/2.0' };
  const verCreditos = () => {
    const caja = document.createElement('div');
    caja.style.cssText = 'position:fixed;inset:0;z-index:9999;overflow:auto;padding:24px 16px;background:#04070d;color:#e8fbff;text-align:center;font:15px/1.5 system-ui';
    caja.innerHTML = '<h3>📷 Créditos de las fotos</h3><p>Todas reducidas de tamaño.</p>' +
      CREDITOS.map(([n, autor, lic, f]) => `<p><b>${n}</b><br>Foto: ${autor}<br>` +
        (LICENCIAS[lic] ? `<a style="color:#6af4ff" target="_blank" href="https://creativecommons.org/licenses/${LICENCIAS[lic]}/">${lic}</a>` : lic) +
        ` · <a style="color:#6af4ff" target="_blank" href="https://commons.wikimedia.org/wiki/File:${f}">fuente</a></p>`).join('') +
      '<button style="padding:12px 24px;border-radius:14px">Cerrar</button>';
    ['click', 'pointerdown', 'touchstart'].forEach(ev => caja.addEventListener(ev, e => e.stopPropagation()));
    caja.querySelector('button').onclick = () => caja.remove();
    document.body.appendChild(caja);
  };
  agregarBoton('📷 créditos de fotos', verCreditos);

  window.datosCuriosos = { decir: pedirUno, lista: DATOS.map(d => d.texto), activar: poner };
}
