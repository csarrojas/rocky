// ===== ADIVINANZAS: el personaje dice una adivinanza cada vez que se le pide (del 1 al 30, en orden) =====
// Cada vez que se pide, dice la siguiente. Al llegar a la 30 vuelve a la 1.
// Dice la adivinanza con cara pensativa, espera unos segundos para que la persona piense y luego da la respuesta
// con cara alegre.
//
// CÓMO PEDIRLA
//   - Botón "🧩 adivinanza" en el panel (engranaje) > sección "Adivinanzas".
//   - Por voz: "dime una adivinanza", "otra adivinanza", "repite la adivinanza",
//              "empieza las adivinanzas desde el principio".
//
// PARA AGREGAR MÁS: añade una línea al final de la lista ADIVINANZAS con el formato
//     'la adivinanza|la respuesta',
//
// En index.html, agrega esta línea DESPUÉS de panel.js (por ejemplo, junto a chistes.js):
//     <script src="adivinanzas.js?v=1"></script>
{
  const CLAVE = 'rostroAdivinanza';    // dónde se guarda por cuál adivinanza va
  const GUARDAR_POSICION = true;       // true = al cerrar y abrir la app sigue con la siguiente; false = siempre empieza en la 1
  const DECIR_NUMERO = false;          // true = antes de cada una dice "Adivinanza número 7."
  const PAUSA_RESPUESTA = 7000;        // milisegundos que espera para que la persona piense antes de dar la respuesta
  const PREFIJO_RESPUESTA = 'La respuesta es: ';

  // ===== BASE DE ADIVINANZAS (30) =====
  const ADIVINANZAS = [
    /*  1 */ 'Oro parece, plata no es. Abre la cortina y verás lo que es.|El plátano.',
    /*  2 */ 'Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera.|La pera.',
    /*  3 */ 'Agua pasa por mi casa, cate de mi corazón.|El aguacate.',
    /*  4 */ 'Tengo agujas pero no sé coser, tengo números pero no sé leer.|El reloj.',
    /*  5 */ 'Vuelo sin alas, silbo sin boca, azoto sin manos y nadie me ve.|El viento.',
    /*  6 */ 'Cuanto más seca, más moja.|La toalla.',
    /*  7 */ 'Tiene ojos y no ve, tiene agua y no la bebe, tiene carne y no la come.|El coco.',
    /*  8 */ 'Tiene cuatro patas pero no camina, y en ella te sientas todos los días.|La silla.',
    /*  9 */ 'Doy luz a la noche y no soy el sol; los lobos me aúllan. ¿Quién soy yo?|La luna.',
    /* 10 */ 'Chiquito como un ratón, guarda la casa como un león.|El candado.',
    /* 11 */ 'Dos ventanitas que se abren y se cierran, y ven todo lo que pasa en la tierra.|Los ojos.',
    /* 12 */ 'Redondo, redondo, barril sin fondo.|El anillo.',
    /* 13 */ 'Si me nombras, desaparezco.|El silencio.',
    /* 14 */ 'Tengo ciudades pero no casas, ríos pero no agua, montañas pero no árboles.|El mapa.',
    /* 15 */ 'Cuanto más le quitas, más grande se vuelve.|El agujero.',
    /* 16 */ 'Tiene hojas pero no es árbol, tiene lomo pero no es animal.|El libro.',
    /* 17 */ 'Tengo coronita y no soy rey, tengo escamas y no soy pez.|La piña.',
    /* 18 */ 'Lleva su casa a cuestas y camina muy despacio.|El caracol.',
    /* 19 */ 'Tiene trompa pero no es músico, tiene colmillos pero no es vampiro.|El elefante.',
    /* 20 */ 'Soy el rey de la selva y mi melena es mi corona.|El león.',
    /* 21 */ 'Alumbro de día, me escondo de noche, y si estoy muy cerca, quemo.|El sol.',
    /* 22 */ 'Blanco es, la gallina lo pone, y frito se come.|El huevo.',
    /* 23 */ 'Si me llenas de aire, floto; si me pinchas, hago pum.|El globo.',
    /* 24 */ 'Tengo dos ruedas y pedales, y para avanzar tienes que pedalear.|La bicicleta.',
    /* 25 */ 'Tengo cuatro ruedas y un volante, y te llevo a donde quieras.|El carro.',
    /* 26 */ 'Tengo pantalla, teclado y ratón, pero no como queso.|La computadora.',
    /* 27 */ 'Se escribe con él y se borra con goma.|El lápiz.',
    /* 28 */ 'Corto el papel y no soy cuchillo; tengo dos hojas y un tornillo.|Las tijeras.',
    /* 29 */ 'Muevo la cola, ladro con fuerza, y soy el mejor amigo del hombre.|El perro.',
    /* 30 */ 'Maúlla, ronronea y atrapa ratones.|El gato.',
  ];

  // ===== Estado =====
  let ultima = -1;             // índice de la última dicha (para repetirla)
  let contando = false, inicioCuento = 0, tRespuesta = null;
  let bolsa = [];              // las que faltan por salir, ya mezcladas
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE + 'Bolsa'));
    if (GUARDAR_POSICION && Array.isArray(g)) bolsa = g.filter(i => ADIVINANZAS[i]);
  } catch (_) {}
  const guardar = () => { try { if (GUARDAR_POSICION) localStorage.setItem(CLAVE + 'Bolsa', JSON.stringify(bolsa)); } catch (_) {} };

  function sacar(){
    if (!bolsa.length) {                              // se acabaron: se vuelve a mezclar todo
      bolsa = [...ADIVINANZAS.keys()];
      for (let i = bolsa.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bolsa[i], bolsa[j]] = [bolsa[j], bolsa[i]];
      }
      if (bolsa[bolsa.length - 1] === ultima) bolsa.reverse();   // que no repita la que acaba de decir
    }
    const i = bolsa.pop();
    guardar();
    return i;
  }

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // Si está dormido, primero despierta y luego hace lo que se le pidió
  const conDespierto = accion => {
    if (busy) return;                                   // está en pleno despertar: se ignora
    if (emo === 'dormir') despertar().then(accion);
    else accion();
  };

  function decirAdivinanza(i){
    // Si por algún motivo la voz nunca avisó que terminó, se libera a los 60 s
    if (contando && Date.now() - inicioCuento < 60000) return;
    contando = true;
    inicioCuento = Date.now();
    ultima = i;
    clearTimeout(tRespuesta);
    const partes = ADIVINANZAS[i].split('|');
    const pregunta = (DECIR_NUMERO ? 'Adivinanza número ' + (i + 1) + '. ' : '') + partes[0];
    const respuesta = partes[1];
    const fin = () => {
      contando = false;
      setTimeout(() => { if (emo === 'alegria' || emo === 'pensativo') set('neutral'); }, 1200);
    };
    set('pensativo');
    hablar(pregunta, () => {
      if (!respuesta) { fin(); return; }
      tRespuesta = setTimeout(() => {                    // tiempo para pensar
        set('alegria');
        hablar(PREFIJO_RESPUESTA + respuesta, fin);
      }, PAUSA_RESPUESTA);
    });
  }

  function contar(){
    conDespierto(() => {
      if (contando && Date.now() - inicioCuento < 60000) return;   // ya está diciendo una
      decirAdivinanza(sacar());
    });
  }

  function repetir(){
    if (ultima < 0) { contar(); return; }
    conDespierto(() => decirAdivinanza(ultima));
  }

  function reiniciar(){
    bolsa = []; ultima = -1;
    guardar();
    conDespierto(() => hablar('Listo. Mezclé las adivinanzas otra vez.'));
  }

  // ===== Botones en el panel (sección "Adivinanzas") =====
  const agregarBoton = (texto, accion) => {
    if (window.panel && window.panel.agregar) { window.panel.agregar('Adivinanzas', texto, accion); return; }
    const b = document.createElement('button');    // por si panel.js no se cargó antes
    b.type = 'button'; b.textContent = texto; b.dataset.cat = 'Adivinanzas'; b.onclick = accion;
    bar.appendChild(b);
  };
  agregarBoton('🧩 adivinanza', contar);
  agregarBoton('🔁 repetir', repetir);
  agregarBoton('🔀 mezclar', reiniciar);

  // ===== Por voz =====
  const interpretar = t => {
    if (!/\badivinanzas?\b/.test(t) || t.split(' ').length > 9) return null;
    if (/\b(reinicia|reiniciar|resetea)\b/.test(t) || /\b(desde el principio|desde el inicio|desde la primera|desde la uno)\b/.test(t)) return 'reiniciar';
    if (/\b(repite|repetir|repitela|otra vez)\b/.test(t)) return 'repetir';
    if (/\b(cuenta|cuentame|dime|dame|otra|quiero|echa|sabes|di|ponme|una)\b/.test(t)) return 'contar';
    return null;
  };

  const oyoSinAdivinanzas = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const r = ocupado ? null : interpretar(norm(texto));
    if (!r) { oyoSinAdivinanzas(texto); return; }
    if (r === 'contar') contar();
    else if (r === 'repetir') repetir();
    else reiniciar();
  };

  window.adivinanzas = { contar, repetir, reiniciar, lista: ADIVINANZAS, faltan: () => bolsa.length };
}
