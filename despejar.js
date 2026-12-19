/* =====================================================
   despejar.js — Que los post-it, la agenda y la calculadora no
   estorben cuando hay otra pantalla encima (juegos, datos curiosos,
   festividades, etc.). Igual que pasa con el reloj nocturno.

   Archivo independiente: no modifica ningún otro archivo.

   Cómo decide
   1) Si <body> tiene una de las clases de juego (examen-on, bj-on,
      millonario-on), oculta todo.
   2) Si hay algo grande y encima de la cara de Rocky (una pantalla de
      juego, una tarjeta, un panel...) en el centro de la pantalla,
      oculta todo. Cuando se cierra, todo vuelve solo.
   La cara de Rocky y lo que ya estaba en pantalla al abrir la app se
   reconocen solos y no cuentan como "pantalla encima".

   Si en algún caso sigue apareciendo algo que no debe, abre la app con
   ?diag=1 al final de la dirección: abajo a la izquierda verás qué es lo
   que Rocky detecta, y puedes agregarlo a la lista NO_CUENTA de abajo.
   ===================================================== */
(function () {
  'use strict';

  /* ---------- Ajustes fáciles ---------- */
  // Lo que se oculta (por id). Si agregas otro botón flotante tuyo, ponlo aquí.
  var OCULTAR = ['#pi-cont', '#pi-btn', '#pi-edit', '#ag-ico', '#ag-root', '#calc-root', '#calc-btn-respaldo'];
  // Clases de <body> que significan "hay un juego en curso"
  var CLASES = ['examen-on', 'bj-on', 'millonario-on'];
  // Cosas que NUNCA deben contar como "pantalla encima" (selectores CSS). Ejemplo: ['#miCapaInvisible']
  var NO_CUENTA = [];
  var Z_MIN = 2;          // una pantalla encima tiene z-index de 2 o más
  var ANCHO_MIN = 0.6;    // ocupa al menos el 60% del ancho...
  var AREA_MIN = 0.4;     // ...y el 40% del área de la pantalla
  var CADA_MS = 400;      // cada cuánto revisa
  var ESPERA_APRENDER_MS = 3000;   // al abrir la app, espera esto (tras la pantalla de carga) para reconocer "lo de siempre"

  var NUESTROS = OCULTAR.concat(['#lt-root', '#lt-mini', '#micFlota', '#dz-diag']).join(',');
  var oculto = false, motivo = '', forzado = null;
  var fondo = (typeof WeakSet !== 'undefined') ? new WeakSet() : null;
  var aprendido = false, inicioAprender = 0;

  /* ---------- Estilo que oculta ---------- */
  function estilo() {
    var s = document.createElement('style');
    s.textContent = OCULTAR.map(function (q) { return 'html.dz-oculto ' + q; }).join(',') +
      '{display:none !important}';
    document.head.appendChild(s);
  }

  function describir(el) {
    var d = el.tagName.toLowerCase();
    if (el.id) d += '#' + el.id;
    var c = (typeof el.className === 'string' ? el.className : '').trim().split(/\s+/).filter(Boolean).slice(0, 2);
    if (c.length) d += '.' + c.join('.');
    return d;
  }

  // ¿Este elemento es una "pantalla encima" (grande, posicionada, con z-index)?
  function esPantalla(el) {
    var cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05 || cs.pointerEvents === 'none') return false;
    if (cs.position !== 'fixed' && cs.position !== 'absolute') return false;
    var z = parseInt(cs.zIndex, 10);
    if (!(z >= Z_MIN)) return false;
    if (!el.children.length && !(el.textContent || '').trim()) return false;     // capa vacía (p. ej. para detectar toques)
    var r = el.getBoundingClientRect();
    var vw = window.innerWidth, vh = window.innerHeight;
    var w = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0));
    var h = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    return w >= vw * ANCHO_MIN && (w * h) / (vw * vh) >= AREA_MIN;
  }

  function noCuenta(el) {
    for (var i = 0; i < NO_CUENTA.length; i++) {
      try { if (el.matches(NO_CUENTA[i])) return true; } catch (e) {}
    }
    return false;
  }

  // Busca, en los puntos centrales de la pantalla, la pantalla que está encima
  function pantallaEncima() {
    if (!document.elementsFromPoint) return null;
    var vw = window.innerWidth, vh = window.innerHeight;
    var puntos = [[0.5, 0.5], [0.5, 0.32], [0.5, 0.7]];
    for (var p = 0; p < puntos.length; p++) {
      var pila = document.elementsFromPoint(vw * puntos[p][0], vh * puntos[p][1]);
      for (var i = 0; i < pila.length; i++) {
        var el = pila[i];
        if (el === document.body || el === document.documentElement) continue;
        if (el.closest && el.closest(NUESTROS)) continue;
        for (var n = el; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
          if (noCuenta(n) || (fondo && fondo.has(n))) continue;
          if (esPantalla(n)) return n;
        }
      }
    }
    return null;
  }

  function claseDeJuego() {
    for (var i = 0; i < CLASES.length; i++) if (document.body.classList.contains(CLASES[i])) return CLASES[i];
    return '';
  }

  function aplicar(ocultar, why) {
    motivo = why || '';
    if (ocultar === oculto) return;
    oculto = ocultar;
    document.documentElement.classList.toggle('dz-oculto', ocultar);
    if (ocultar) {
      // se cierran para que no reaparezcan abiertos cuando termine el juego
      try { if (window.AgendaDiaria && window.AgendaDiaria.cerrar) window.AgendaDiaria.cerrar(); } catch (e) {}
      try { if (window.Calculadora && window.Calculadora.cerrar) window.Calculadora.cerrar(); } catch (e) {}
    }
  }

  function revisar() {
    if (forzado !== null) { aplicar(forzado, 'manual'); return; }
    if (!document.body) return;
    if (window.splashActivo) { inicioAprender = 0; return; }       // pantalla de carga: se espera

    // Primero aprende "lo de siempre" (la cara de Rocky y lo que ya estaba al abrir)
    if (!aprendido) {
      if (!inicioAprender) inicioAprender = Date.now();
      if (Date.now() - inicioAprender < ESPERA_APRENDER_MS) return;
      if (!claseDeJuego()) {
        var base = pantallaEncima();
        var guard = 0;
        while (base && guard++ < 6) { if (fondo) fondo.add(base); base = pantallaEncima(); }
      }
      aprendido = true;
    }

    var c = claseDeJuego();
    if (c) { aplicar(true, 'clase ' + c); return; }
    var el = pantallaEncima();
    if (el) aplicar(true, describir(el));
    else aplicar(false, '');
  }

  /* ---------- Modo diagnóstico (?diag=1) ---------- */
  function diagnostico() {
    try {
      if (!/[?&]diag=1/.test(location.search)) return;
      var d = document.createElement('div');
      d.id = 'dz-diag';
      d.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99999;background:#000c;color:#ff0;font:11px/1.35 monospace;' +
        'padding:3px 8px;border-radius:6px;pointer-events:none;max-width:92vw;white-space:pre-wrap';
      document.body.appendChild(d);
      setInterval(function () {
        d.textContent = 'despejar: ' + (oculto ? 'OCULTO por ' + motivo : 'visible') + (aprendido ? '' : ' (aprendiendo...)');
      }, 500);
    } catch (e) {}
  }

  function iniciar() {
    estilo();
    diagnostico();
    setInterval(function () { try { revisar(); } catch (e) {} }, CADA_MS);
  }

  window.Despejar = {
    ocultar: function () { forzado = true; revisar(); },
    mostrar: function () { forzado = false; revisar(); },
    auto: function () { forzado = null; revisar(); },
    _revisar: revisar
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
