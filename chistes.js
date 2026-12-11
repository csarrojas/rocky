// ===== CHISTES: el personaje cuenta chistes, uno por uno y en orden (del 1 al 50) =====
// Cada vez que se pide un chiste cuenta el siguiente. Al llegar al 50 vuelve al 1.
// Se cuenta con la carita alegre: primero la pregunta, una pausa de suspenso, y luego el remate con una risita.
//
// CÓMO PEDIRLO
//   - Botón "😂 chiste" en el panel (engranaje) > sección "Chistes".
//   - Por voz: "cuéntame un chiste", "dime un chiste", "otro chiste", "repite el chiste",
//              "empieza los chistes desde el principio".
//
// PARA AGREGAR MÁS CHISTES: añade una línea al final de la lista CHISTES con el formato
//     'pregunta o inicio|remate',
//   (la barra | separa lo que dice antes de la pausa de lo que dice después). Si no hay "|", lo dice todo seguido.
//
// En index.html, agrega esta línea DESPUÉS de panel.js (por ejemplo, al final, junto a camisetas.js):
//     <script src="chistes.js?v=1"></script>
{
  const CLAVE = 'rostroChiste';        // dónde se guarda por cuál chiste va
  const GUARDAR_POSICION = true;       // true = al cerrar y abrir la app sigue con el siguiente; false = siempre empieza en el 1
  const DECIR_NUMERO = false;          // true = antes de cada chiste dice "Chiste número 7."
  const PAUSA_REMATE = 1100;           // milisegundos de suspenso antes del remate
  const RISITA = true;                 // true = una risita sintetizada después del remate

  // ===== BASE DE CHISTES (50) =====
  const CHISTES = [
    /*  1 */ '¿Qué le dice un techo a otro techo?|Techo de menos.',
    /*  2 */ '¿Qué hace una abeja en el gimnasio?|¡Zumba!',
    /*  3 */ '¿Cómo se despiden los químicos?|Ácido un placer.',
    /*  4 */ '¿Qué le dice un cero a un ocho?|Bonito cinturón.',
    /*  5 */ '¿Por qué estaba triste el libro de matemáticas?|Porque tenía muchos problemas.',
    /*  6 */ '¿Qué le dice una iguana a su hermana gemela?|Somos iguanitas.',
    /*  7 */ '¿Qué le dice un semáforo a otro?|No me mires, que me estoy cambiando.',
    /*  8 */ '¿Cuál es el colmo de un electricista?|Que su esposa se llame Luz y sus hijos le sigan la corriente.',
    /*  9 */ '¿Qué le dice un pez a otro pez?|Nada.',
    /* 10 */ '¿Por qué los pájaros vuelan hacia el sur?|Porque caminando se demorarían muchísimo.',
    /* 11 */ '¿Qué es un punto verde en una esquina?|Un guisante castigado.',
    /* 12 */ '¿Cuál es el café más peligroso del mundo?|El ex-preso.',
    /* 13 */ '¿Qué le dice un gusano a otro gusano?|Voy a dar una vuelta a la manzana.',
    /* 14 */ '¿Cómo se llama el campeón japonés de buceo?|Tokofondo.',
    /* 15 */ '¿Y cómo se llama el subcampeón?|Kasitoko.',
    /* 16 */ '¿Qué le dice el número tres al número treinta?|Para ser como yo, tienes que ser sincero.',
    /* 17 */ '¿Qué le dice una pared a otra pared?|Nos vemos en la esquina.',
    /* 18 */ '¿Cómo se llama el hermano vegetariano de Bruce Lee?|Broco Lee.',
    /* 19 */ '¿Por qué los peces nunca andan sin plata?|Porque siempre van en banco.',
    /* 20 */ '¿Cuál es el animal más antiguo?|La cebra, porque está en blanco y negro.',
    /* 21 */ '¿Qué hace una vaca durante un terremoto?|Un batido de leche.',
    /* 22 */ '¿Por qué los esqueletos no pelean entre ellos?|Porque no tienen agallas.',
    /* 23 */ '¿Qué le dice un jaguar a otro jaguar?|Jaguar you.',
    /* 24 */ 'Doctor, doctor, me siento invisible.|Lo siento, ¿quién dijo eso?',
    /* 25 */ 'Doctor, me duele cuando hago esto.|Pues no lo haga.',
    /* 26 */ '¿Qué le dice un huevo a una sartén?|Me tienes frito.',
    /* 27 */ '¿Por qué las focas del circo miran siempre hacia arriba?|Porque ahí están los focos.',
    /* 28 */ '¿Qué le dice una calculadora a otra?|Tú sí que cuentas conmigo.',
    /* 29 */ '¿Por qué la computadora fue al doctor?|Porque tenía un virus.',
    /* 30 */ '¿Qué hace un mudo bailando?|Mudanza.',
    /* 31 */ '¿Cuál es el colmo de un sastre?|Perder el hilo de la conversación.',
    /* 32 */ '¿Cuál es el colmo de un jardinero?|Que su novia le dé calabazas.',
    /* 33 */ '¿Cuál es el colmo de un pez?|Morir ahogado.',
    /* 34 */ '¿Cuál es el colmo de un astronauta?|Quedarse sin espacio en el celular.',
    /* 35 */ '¿Qué le dice un foco a otro foco?|Hoy me siento muy iluminado.',
    /* 36 */ '¿Por qué la gallina cruzó la calle?|Para llegar al otro lado.',
    /* 37 */ '¿Qué le dice el cero al uno?|Contigo valgo mucho más.',
    /* 38 */ '¿Cómo se llama un oso sin dientes?|Osito de goma.',
    /* 39 */ '¿Cómo saluda el mar a la playa?|Con una ola.',
    /* 40 */ '¿Qué le dice una impresora a otra?|¿Esa hoja es tuya o es una impresión mía?',
    /* 41 */ '¿Por qué se puso roja la ensalada de tomate?|Porque vio a la lechuga sin aliño.',
    /* 42 */ '¿Qué le dice una papa a otra papa?|Tranquila, todo se arregla con un puré.',
    /* 43 */ '¿Qué sube y baja, pero no se mueve del sitio?|La escalera.',
    /* 44 */ '¿Qué cosa es que mientras más grande, menos se ve?|La oscuridad.',
    /* 45 */ '¿Qué tiene dientes pero no come?|El peine.',
    /* 46 */ '¿Por qué el ceviche nunca pierde la calma?|Porque siempre está bien fresco.',
    /* 47 */ '¿Qué le dijo un zapato al otro?|Qué bien, siempre andamos a la par.',
    /* 48 */ '¿Qué animal duerme con los zapatos puestos?|El caballo.',
    /* 49 */ '¿Qué le dice un fideo a otro fideo?|Mi vida es un enredo.',
    /* 50 */ '¿Cuál es el colmo de un fotógrafo?|Que su hijo salga movido.',
  ];

  // ===== Estado =====
  let pos = 0;                 // índice del PRÓXIMO chiste (0 = el chiste 1)
  let ultimo = -1;             // índice del último chiste contado (para repetirlo)
  let contando = false, inicioCuento = 0;
  try {
    if (GUARDAR_POSICION) {
      const g = parseInt(localStorage.getItem(CLAVE), 10);
      if (g >= 0 && g < CHISTES.length) pos = g;
    }
  } catch (_) {}
  const guardar = () => { try { if (GUARDAR_POSICION) localStorage.setItem(CLAVE, String(pos)); } catch (_) {} };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // Risita sintetizada (usa pitido() de sonidos.js; si no existe o los sonidos están apagados, no hace nada)
  const risita = () => {
    try {
      if (!RISITA || typeof pitido !== 'function' || !sonidosActivos) return;
      [0, 0.16, 0.32, 0.48].forEach((r, k) => pitido(520 + (k % 2) * 90, 380 + (k % 2) * 60, 0.11, 'triangle', 0.1, r));
    } catch (_) {}
  };

  // Si está dormido, primero despierta y luego hace lo que se le pidió
  const conDespierto = accion => {
    if (busy) return;                                   // está en pleno despertar: se ignora
    if (emo === 'dormir') despertar().then(accion);
    else accion();
  };

  function decirChiste(i){
    // Si por algún motivo la voz nunca avisó que terminó, se libera a los 45 s
    if (contando && Date.now() - inicioCuento < 45000) return;
    contando = true;
    inicioCuento = Date.now();
    ultimo = i;
    const partes = CHISTES[i].split('|');
    const intro = (DECIR_NUMERO ? 'Chiste número ' + (i + 1) + '. ' : '') + partes[0];
    const remate = partes[1];
    const fin = () => {
      contando = false;
      setTimeout(() => { if (emo === 'alegria') set('neutral'); }, 900);
    };
    set('alegria');
    hablar(intro, () => {
      if (!remate) { risita(); fin(); return; }
      setTimeout(() => hablar(remate, () => { risita(); fin(); }), PAUSA_REMATE);   // pausa de suspenso
    });
  }

  function contar(){
    conDespierto(() => {
      const i = pos;
      pos = (pos + 1) % CHISTES.length;       // después del 50 vuelve al 1
      guardar();
      decirChiste(i);
    });
  }

  function repetir(){
    if (ultimo < 0) { contar(); return; }
    conDespierto(() => decirChiste(ultimo));
  }

  function reiniciar(){
    pos = 0; ultimo = -1;
    guardar();
    conDespierto(() => hablar('Listo. Empezaremos los chistes desde el primero.'));
  }

  // ===== Botones en el panel (sección "Chistes") =====
  const agregarBoton = (texto, accion) => {
    if (window.panel && window.panel.agregar) { window.panel.agregar('Chistes', texto, accion); return; }
    const b = document.createElement('button');    // por si panel.js no se cargó antes
    b.type = 'button'; b.textContent = texto; b.dataset.cat = 'Chistes'; b.onclick = accion;
    bar.appendChild(b);
  };
  agregarBoton('😂 chiste', contar);
  agregarBoton('🔁 repetir', repetir);
  agregarBoton('↺ desde el 1', reiniciar);

  // ===== Por voz =====
  const interpretar = t => {
    if (!/\bchistes?\b/.test(t) || t.split(' ').length > 9) return null;
    if (/\b(reinicia|reiniciar|resetea)\b/.test(t) || /\b(desde el principio|desde el inicio|desde el uno|de nuevo)\b/.test(t)) return 'reiniciar';
    if (/\b(repite|repetir|repitelo|otra vez)\b/.test(t)) return 'repetir';
    if (/\b(cuenta|cuentame|cuentanos|cuentas|dime|dame|otro|quiero|echa|sabes|di|ponme|escuchar)\b/.test(t) || /\bun chiste\b/.test(t)) return 'contar';
    return null;
  };

  const oyoSinChistes = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const r = ocupado ? null : interpretar(norm(texto));
    if (!r) { oyoSinChistes(texto); return; }
    if (r === 'contar') contar();
    else if (r === 'repetir') repetir();
    else reiniciar();
  };

  window.chistes = { contar, repetir, reiniciar, lista: CHISTES, siguiente: () => pos + 1 };
}
