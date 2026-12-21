// ===== EXAMEN DE MI CLASE: Rocky evalúa sobre un tema o sobre el texto de una foto/PDF =====
// Va DESPUÉS de examen.js (y de panel.js) en index.html.
//   Por tema:  "Rocky, evalúame de fracciones" · "hazme un examen sobre los volcanes"
//   Por clase: panel ⚙ → Estudio → "📖 leer texto" → cargar foto o PDF → "📝 Crear examen"
//              o "📝 examen de mi clase" (tema escrito, o botón para cargar la foto/PDF)
// La IA (tu Worker) escribe las preguntas; el examen se muestra con la pantalla de examen.js.
// Si el alumno falla una pregunta dos veces, Rocky muestra la correcta y explica cómo se resuelve.
(function () {
  'use strict';

  var MAX_TEXTO = 6000;       // letras de la clase que se envían a la IA (lo demás se recorta)
  var POR_PEDIDO = 2;         // preguntas que se piden en cada consulta a la IA
  var TOPE = 98;              // px desde arriba (igual que leer-texto.js)
  var ESPERA_MS = 25000;      // tiempo máximo de espera de la IA por consulta

  var banco = [], raiz, elEstado, inTema, inGrado, btnCrear, ocupado = false, cuantas = 5;

  var norm = function (s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  };
  var barajar = function (a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  };
  var leer = function (k) { try { return localStorage.getItem('rocky_' + k) || ''; } catch (e) { return ''; } };
  var guardar = function (k, v) { try { localStorage.setItem('rocky_' + k, v); } catch (e) {} };

  /* ---------- Convertir la respuesta de la IA en preguntas ---------- */
   function extraerLista(texto) {
    if (Array.isArray(texto)) return texto;
    var t = typeof texto === 'string' ? texto : JSON.stringify(texto || '');
    var lista = [];
    (t.match(/\{[^{}]*\}/g) || []).forEach(function (trozo) {
      try { lista.push(JSON.parse(trozo)); } catch (e) {}
    });
    return lista;
  }

  function validar(lista, tema) {
    var out = [];
    lista.forEach(function (x) {
      if (!x || typeof x.p !== 'string' || !Array.isArray(x.o) || x.o.length < 3) return;
      var ops = x.o.map(function (o) { return String(o).trim(); }).filter(Boolean);
      var c = Number(x.c);
      if (!(c >= 0 && c < ops.length) || ops.length < 3) return;
      var ok = ops[c];
      var otras = ops.filter(function (o, k) { return k !== c && o !== ok; });
      var distintas = otras.filter(function (o, k) { return otras.indexOf(o) === k; });
      if (distintas.length < 2) return;
      out.push({
        cultura: true, clase: true, nivel: 1, cat: 'clase', tema: tema || '',
        texto: x.p.trim(), habla: x.p.trim(), c: ok,
        opciones: [ok, distintas[0], distintas[1]],
        explicacion: String(x.e || '').trim() || ('La respuesta correcta es ' + ok + '.'),
        fallos: 0
      });
    });
    return out;
  }

  /* ---------- Pedirle las preguntas a la IA ---------- */
  async function pedir(o, cuantasPide, previas) {
    var base = o.texto
      ? 'Basa TODAS las preguntas únicamente en este texto de la clase:\n"""\n' + o.texto.slice(0, MAX_TEXTO) + '\n"""'
      : 'El tema es: ' + o.tema + '.';
    var prompt = 'Eres un profesor. Crea ' + cuantasPide + ' preguntas de opción múltiple, con 3 opciones cada una, para evaluar a un alumno. ' + base +
      (o.grado ? ' Nivel del alumno: ' + o.grado + '.' : '') +
      (previas.length ? ' No repitas estas preguntas: ' + previas.join(' | ') + '.' : '') +
      ' Responde SOLO con un arreglo JSON, sin texto antes ni después y sin ```, con este formato: ' +
      '[{"p":"pregunta","o":["opción 1","opción 2","opción 3"],"c":0,"e":"explicación de cómo se resuelve o por qué es correcta, en máximo 2 frases"}]. ' +
      '"c" es la posición (0, 1 o 2) de la opción correcta. Preguntas cortas y claras para leerse en voz alta, en español, con una sola opción correcta.';
    var corte = new AbortController();
    var limite = setTimeout(function () { corte.abort(); }, ESPERA_MS);
    try {
      var r = await fetch(URL_IA, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: corte.signal,
        body: JSON.stringify({ mensajes: [{ role: 'user', content: prompt }] })
      });
      var d = await r.json();
      return validar(extraerLista(d.respuesta), o.tema);
    } finally { clearTimeout(limite); }
  }

  /* ---------- Crear el examen ---------- */
  function decir(t, fin) { try { hablar(t, fin); } catch (e) { if (fin) fin(); } }
  function estado(t) { if (elEstado) elEstado.textContent = t; }

  async function crear(o) {
    if (ocupado) return;
    if (window.examen && window.examen.activo && window.examen.activo()) return;
    o = o || {};
    if (!o.texto && !o.tema) { abrir(); estado('Escribe el tema del examen.'); return; }
    ocupado = true;
    if (btnCrear) btnCrear.disabled = true;
    abrir();
    estado('📝 Preparando tu examen... puede tardar unos segundos.');
    try { set('intriga'); } catch (e) {}
    decir('Dame un momento, estoy preparando tu examen.');
    banco = [];
    var tema = o.tema || 'la clase';
    try {
        for (var intento = 0; intento < 8 && banco.length < cuantas; intento++) {
        var pide = Math.min(POR_PEDIDO, cuantas - banco.length);
        var previas = banco.map(function (q) { return q.texto; });
        var nuevas = [];
        try { nuevas = await pedir(o, pide, previas); } catch (e) { nuevas = []; }
        nuevas.forEach(function (q) { q.tema = tema; if (banco.length < cuantas) banco.push(q); });
      }
    } finally {
      ocupado = false;
      if (btnCrear) btnCrear.disabled = false;
    }
    if (!banco.length) {
      estado('No pude preparar el examen. Revisa la conexión o prueba con otro tema.');
      try { set('tristeza'); } catch (e) {}
      decir('Perdón, no pude preparar el examen. Revisa la conexión e inténtalo de nuevo.', function () { try { set('neutral'); } catch (e) {} });
      return;
    }
    cerrarTarjeta();
    if (window.examen) window.examen.empezar('clase', 0);
  }

  // Lo usa examen.js: una copia nueva de las preguntas (sin fallos y con las opciones mezcladas)
  function preguntas() {
    return banco.map(function (q) {
      var c = {}; for (var k in q) c[k] = q[k];
      c.fallos = 0; c.opciones = barajar(q.opciones.slice());
      return c;
    });
  }

  /* ---------- Tarjeta para escribir el tema ---------- */
  function estilos() {
    var s = document.createElement('style');
    s.textContent =
      '#ec-root{position:fixed;z-index:55;left:50%;transform:translateX(-50%);box-sizing:border-box;display:none;flex-direction:column;gap:8px;' +
        'top:calc(' + TOPE + 'px + env(safe-area-inset-top,0px));width:min(94vw,460px);padding:12px;border-radius:16px;overflow-y:auto;' +
        'max-height:calc(100dvh - ' + (TOPE + 90) + 'px);color:#e8f6ff;font:600 14px system-ui,sans-serif;background:rgba(7,14,24,.96);border:1px solid rgba(29,58,82,.9)}' +
      '#ec-root.on{display:flex}' +
      '#ec-root .ec-cab{display:flex;align-items:center;gap:8px}#ec-root .ec-cab span{flex:1;font-size:15px}' +
      '#ec-root .ec-fila{display:flex;gap:8px;align-items:center}' +
      '#ec-root input{width:100%;box-sizing:border-box;padding:10px;border-radius:10px;border:1px solid rgba(29,58,82,.9);background:#0b1624;color:#f1f8fc;font:15px system-ui,sans-serif}' +
      '#ec-root button{font:600 14px system-ui,sans-serif;color:#cfeefb;background:rgba(11,22,36,.75);border:1px solid rgba(29,58,82,.9);border-radius:12px;padding:10px}' +
      '#ec-root button.sel{background:#12405c;border-color:#6af4ff}#ec-root button:disabled{opacity:.5}' +
      '#ec-estado{font:500 12px/1.35 system-ui,sans-serif;color:#9bd7ee;min-height:16px}';
    document.head.appendChild(s);
  }

  function construir() {
    if (raiz) return;
    estilos();
    raiz = document.createElement('div');
    raiz.id = 'ec-root';
    raiz.innerHTML =
      '<div class="ec-cab"><span>📝 Examen de mi clase</span><button type="button" id="ec-x" aria-label="Cerrar">✕</button></div>' +
      '<input id="ec-tema" placeholder="¿De qué tema? (ej. fracciones)">' +
      '<input id="ec-grado" placeholder="Grado (opcional, ej. 3.º de primaria)">' +
      '<div class="ec-fila"><span>Preguntas:</span><button type="button" data-n="5">5</button><button type="button" data-n="10">10</button></div>' +
      '<button type="button" id="ec-crear">✨ Crear examen</button>' +
      '<button type="button" id="ec-clase">📷 Usar foto o PDF de la clase</button>' +
      '<div id="ec-estado"></div>';
    document.body.appendChild(raiz);
    elEstado = raiz.querySelector('#ec-estado');
    inTema = raiz.querySelector('#ec-tema');
    inGrado = raiz.querySelector('#ec-grado');
    btnCrear = raiz.querySelector('#ec-crear');
    inGrado.value = leer('grado');
    var botonesN = raiz.querySelectorAll('[data-n]');
    var marcarN = function () { botonesN.forEach(function (b) { b.classList.toggle('sel', +b.dataset.n === cuantas); }); };
    botonesN.forEach(function (b) { b.addEventListener('click', function () { cuantas = +b.dataset.n; marcarN(); }); });
    marcarN();
    btnCrear.addEventListener('click', function () {
      var tema = inTema.value.trim();
      if (!tema) { estado('Escribe el tema del examen.'); return; }
      guardar('grado', inGrado.value.trim());
      crear({ tema: tema, grado: inGrado.value.trim() });
    });
    raiz.querySelector('#ec-clase').addEventListener('click', function () {
      if (!window.LectorTexto) { estado('Falta subir el archivo leer-texto.js.'); return; }
      cerrarTarjeta();
      window.LectorTexto.abrir();
    });
    raiz.querySelector('#ec-x').addEventListener('click', cerrarTarjeta);
    // que los toques aquí no los tome el personaje como caricias o golpes
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'click'].forEach(function (ev) {
      raiz.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
  }
  function abrir() { construir(); raiz.classList.add('on'); }
  function cerrarTarjeta() { if (raiz) raiz.classList.remove('on'); }

  /* ---------- Voz ---------- */
  var HECHOS_POR_EXAMEN_JS = /^(sumas?|restas?|multiplic|divisi|dividir|tablas?|cultura|trivia|mezcla)/;
  function interpretar(texto) {
    var t = norm(texto);
    if (!t || t.split(' ').length > 14) return false;
    if (/\b(examen|prueba|evaluame|evaluacion)\b/.test(t) && /\b(mi clase|la clase|esta clase|mis apuntes|los apuntes)\b/.test(t)) { abrir(); return true; }
    var m = t.match(/\b(?:evaluame|evalua|examen|prueba)\b(?: \w+){0,3}? (?:de|sobre|acerca de) (.+)$/);
    if (!m) { if (/^(evaluame|evalua)$/.test(t)) { abrir(); return true; } return false; }
    var tema = m[1].replace(/^(el tema |la tematica )(de |sobre |del )?/, '').replace(/^(el|la|los|las) /, '').trim();
    if (tema.length < 3 || HECHOS_POR_EXAMEN_JS.test(tema)) return false;
    crear({ tema: tema.slice(0, 60), grado: leer('grado') });
    return true;
  }

  var previo = oyo;
  oyo = function (texto) {
    var ocup = false, enExamen = false;
    try { ocup = hablando || Date.now() < sonandoHasta; } catch (e) {}
    try { enExamen = !!(window.examen && window.examen.activo && window.examen.activo()); } catch (e) {}
    if (!ocup && !enExamen && !ocupado) { try { if (interpretar(texto)) return; } catch (e) {} }
    previo(texto);
  };

  /* ---------- Botón en el panel (sección Estudio) ---------- */
  var puesto = false;
  function ponerEnPanel() {
    if (puesto) return true;
    if (window.panel && typeof window.panel.agregar === 'function') {
      window.panel.agregar('Estudio', '📝 examen de mi clase', function () { try { window.panel.cerrar(); } catch (e) {} abrir(); });
      puesto = true; return true;
    }
    return false;
  }
  if (!ponerEnPanel()) {
    var intentos = 0, tmr = setInterval(function () { intentos++; if (ponerEnPanel() || intentos > 40) clearInterval(tmr); }, 500);
  }

  window.examenClase = { crear: crear, abrir: abrir, preguntas: preguntas,
    _prueba: { extraerLista: extraerLista, validar: validar, interpretar: interpretar } };
})();
