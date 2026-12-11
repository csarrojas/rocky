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
// PARA AGREGAR MÁS DATOS: añade una línea al final de la lista DATOS (texto entre comillas simples, con coma al final).
//
// En index.html, agrega esta línea AL FINAL (después de susurro.js):
//     <script src="datos-curiosos.js?v=1"></script>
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
  const CLASES_QUE_PAUSAN = ['examen-on'];   // si <body> tiene alguna de estas clases, no interrumpe (agrega las de tus juegos)
  const CLAVE_VISTOS = 'rostroDatosVistos';
  const CLAVE_SOLOS = 'rostroDatosSolos';

  const PREFIJOS = ['Dato curioso. ', '¿Sabías esto? ', 'Te cuento algo. ', 'Escucha esto. ', '¿Sabías que...? '];

  // ===== BASE DE DATOS (20) =====
  const DATOS = [
    /*  1 */ 'Albert Einstein recibió el Premio Nobel de Física de 1921, pero no por la Teoría de la Relatividad, sino por explicar el efecto fotoeléctrico.',
    /*  2 */ 'En 1895, el físico alemán Wilhelm Röntgen descubrió los rayos X por casualidad, mientras trabajaba con un tubo de rayos catódicos. Como no sabía qué eran, les puso la X de incógnita. En 1901 recibió el primer Nobel de Física de la historia.',
    /*  3 */ 'Marie Curie es la única persona que ha ganado el Premio Nobel en dos ciencias distintas: Física en 1903 y Química en 1911. Junto a su esposo Pierre descubrió el polonio y el radio.',
    /*  4 */ 'El planeta Neptuno se descubrió primero con matemáticas. En 1846, Urbain Le Verrier calculó dónde debía estar un planeta desconocido que alteraba la órbita de Urano, y el astrónomo Johann Galle lo encontró en el cielo esa misma noche, casi en el lugar indicado.',
    /*  5 */ 'Edmond Halley notó que los cometas vistos en 1531, 1607 y 1682 eran el mismo, y predijo que volvería en 1758. Él murió antes, pero el cometa regresó tal como dijo, y hoy lleva su nombre.',
    /*  6 */ 'En 1928, Alexander Fleming volvió de vacaciones y vio que un moho había matado las bacterias de una de sus placas de laboratorio. Así descubrió la penicilina, el primer gran antibiótico.',
    /*  7 */ 'Cuenta la leyenda que Arquímedes descubrió el principio de la flotación al meterse en una bañera, y salió corriendo por la calle gritando: ¡Eureka!',
    /*  8 */ 'En 1610, Galileo Galilei apuntó su telescopio a Júpiter y descubrió cuatro de sus lunas: Ío, Europa, Ganímedes y Calisto. Hoy se les llama las lunas galileanas.',
    /*  9 */ 'Tim Berners-Lee propuso la World Wide Web en 1989, mientras trabajaba en el CERN. Años después, el CERN la puso a disposición de todo el mundo de forma gratuita.',
    /* 10 */ 'Cuando Dmitri Mendeléyev creó la tabla periódica en 1869, dejó espacios vacíos y predijo que existían elementos aún no descubiertos, como el galio y el germanio. Años después los encontraron.',
    /* 11 */ 'En 1967, la astrónoma Jocelyn Bell descubrió los púlsares. Sus señales eran tan regulares que al principio las llamaron en broma LGM, por las siglas en inglés de hombrecitos verdes.',
    /* 12 */ 'En 1885, Louis Pasteur aplicó por primera vez su vacuna contra la rabia a un niño de nueve años llamado Joseph Meister, que se salvó.',
    /* 13 */ 'Edward Jenner creó la primera vacuna en 1796. Notó que las lecheras que se contagiaban de viruela de las vacas no se enfermaban de viruela humana. Por eso se llama vacuna: viene de vaca.',
    /* 14 */ 'En 1924, el astrónomo Edwin Hubble demostró que Andrómeda es otra galaxia, y en 1929 descubrió que el universo se expande, porque las galaxias lejanas se alejan de nosotros.',
    /* 15 */ 'En 1876, Alexander Graham Bell hizo la primera llamada telefónica de la historia, y la hizo a su ayudante, Thomas Watson, que estaba en la habitación de al lado.',
    /* 16 */ 'El 17 de diciembre de 1903, los hermanos Wilbur y Orville Wright hicieron el primer vuelo de un avión con motor. Duró solo doce segundos.',
    /* 17 */ 'Ada Lovelace escribió en 1843 lo que hoy se considera el primer programa de computadora, un siglo antes de que existieran las computadoras modernas.',
    /* 18 */ 'En el año 1800, Alessandro Volta inventó la primera pila eléctrica, apilando discos de cobre y zinc separados por paños mojados. La palabra voltio viene de su apellido.',
    /* 19 */ 'En 1925, el médico peruano Carlos Monge Medrano describió la enfermedad crónica de las grandes alturas, que hoy se conoce como la enfermedad de Monge.',
    /* 20 */ 'En 1911, el explorador Hiram Bingham llegó a Machu Picchu guiado por un campesino de la zona, Melchor Arteaga, y lo dio a conocer al mundo.',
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

  // ===== Contar un dato =====
  function decirDato(conAburrido) {
    if (enDato) return;
    enDato = true;
    const t0 = Date.now();
    const texto = PREFIJOS[Math.floor(Math.random() * PREFIJOS.length)] + DATOS[elegirDato()];
    const fin = () => { enDato = false; ultima = Date.now(); nuevaEspera(); };
    const hablarlo = () => {
      set('intriga');
      hablar(texto, () => {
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
    if (CLASES_QUE_PAUSAN.some(c => document.body.classList.contains(c))) return false;
    return true;
  }

  setInterval(() => {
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

  window.datosCuriosos = { decir: pedirUno, lista: DATOS, activar: poner };
}
