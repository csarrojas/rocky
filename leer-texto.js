/* =====================================================
   leer-texto.js — Rocky lee en voz alta un texto de una foto o un PDF
   Archivo independiente: no modifica ningún otro archivo.

   Cómo se usa
   - Panel ⚙ → 📚 Estudio → "📖 leer texto"  (o por voz: "Rocky, lee este texto")
   - Tomar una foto, elegir una imagen o elegir un PDF
   - El texto aparece en un recuadro: puedes corregirlo, borrar partes,
     escribir o pegar otro. Si seleccionas un fragmento, lee solo ese fragmento.
   - Mientras lee, queda una barrita pequeña con ⏸ pausa, ⏹ detener y 📖 (ver el texto):
     así los ojos de Rocky siguen a la vista.

   Cómo funciona (sin IA ni costo)
   - Fotos: reconocimiento de texto (OCR) en el propio celular con Tesseract.js.
     La primera vez descarga el idioma español (unos MB); después queda guardado.
   - PDF con texto: se extrae directo con pdf.js. Si una página es una foto
     (PDF escaneado), esa página se pasa por el OCR.
   - Funciona mejor con texto impreso y buena luz. La letra a mano sale mal.
   ===================================================== */
(function () {
  'use strict';

  /* ---------- Ajustes fáciles ---------- */
  var TOPE = 98;            // px desde arriba (igual que el menú del panel: deja libre la hora y la fecha)
  var MAX_PAGINAS = 20;     // páginas de un PDF que se extraen de una vez
  var LARGO_TROZO = 170;    // letras por trozo que Rocky dice de corrido
  var URL_TESS = 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js';
  var URL_PDF = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
  var URL_PDF_WORKER = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  /* ---------- Estado ---------- */
  var raiz, mini, ta, elEstado, elBarra, elRelleno, elRango, inDesde, inHasta, elTotal;
  var btnLeer, btnMiniPausa, elProg, inCam, inGal, inPdf;
  var pdfDoc = null, ocrWorker = null, ocrLogger = null, ocupado = false;
  var trozos = [], idx = 0, leyendo = false, pausado = false, token = 0;

  /* =====================================================
     LIMPIEZA Y TROCEADO DEL TEXTO
     ===================================================== */
  function limpiarTexto(t) {
    t = String(t || '').replace(/\r/g, '').replace(/\u00ad/g, '');
    // palabras cortadas con guion al final de la línea: "pala-\nbra" -> "palabra"
    t = t.replace(/([A-Za-zÁÉÍÓÚÜÑáéíóúüñ])-\n[ \t]*([a-záéíóúüñ])/g, '$1$2');
    var lineas = t.split('\n').map(function (l) { return l.replace(/[ \t\u00a0]+/g, ' ').trim(); });
    lineas = lineas.filter(function (l) {
      if (!l) return true;
      var al = l.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]/g, '').length;
      if (al < 2) return false;                                  // rayitas, símbolos sueltos
      if (l.length >= 6 && al / l.length < 0.4) return false;   // basura del OCR
      return true;
    });
    var parrafos = [], actual = '', largoPrev = 0;
    lineas.forEach(function (l) {
      if (!l) { if (actual) { parrafos.push(actual); actual = ''; } return; }
      if (!actual) { actual = l; largoPrev = l.length; return; }
      // línea corta que termina en punto y la siguiente empieza con mayúscula: párrafo nuevo
      if (/[.!?:…]$/.test(actual) && largoPrev < 60 && /^[A-ZÁÉÍÓÚÑ¿¡0-9•\-–—]/.test(l)) {
        parrafos.push(actual); actual = l;
      } else {
        actual += ' ' + l;
      }
      largoPrev = l.length;
    });
    if (actual) parrafos.push(actual);
    return parrafos.join('\n\n').trim();
  }

  function partirPorPalabras(s) {
    var out = [], cur = '';
    s.split(/\s+/).forEach(function (w) {
      if (cur && (cur + ' ' + w).length > LARGO_TROZO) { out.push(cur); cur = w; }
      else cur = cur ? cur + ' ' + w : w;
    });
    if (cur) out.push(cur);
    return out;
  }

  function partirFrase(f) {
    if (f.length <= LARGO_TROZO) return [f];
    var out = [];
    var trozosComa = f.match(/[^,;:]+[,;:]?\s*/g) || [f];
    var cur = '';
    trozosComa.forEach(function (p) {
      p = p.trim();
      if (!p) return;
      if (p.length > LARGO_TROZO) {
        if (cur) { out.push(cur); cur = ''; }
        partirPorPalabras(p).forEach(function (x) { out.push(x); });
      } else if (cur && (cur + ' ' + p).length > LARGO_TROZO) {
        out.push(cur); cur = p;
      } else {
        cur = cur ? cur + ' ' + p : p;
      }
    });
    if (cur) out.push(cur);
    return out;
  }

  // Divide el texto en trozos que Rocky dice de corrido (frases completas, sin pasarse de largo)
  function trocear(texto) {
    var salida = [];
    String(texto || '').split(/\n+/).forEach(function (p) {
      p = p.replace(/\s+/g, ' ').trim();
      if (!p) return;
      var frases;
      try {
        frases = p.split(new RegExp('(?<=[.!?…])\\s+(?=[A-ZÁÉÍÓÚÑ¿¡"“(0-9])'));
      } catch (e) {
        frases = p.match(/[^.!?]+[.!?]*\s*/g) || [p];
      }
      var piezas = [];
      frases.forEach(function (f) {
        f = f.trim();
        if (f) partirFrase(f).forEach(function (x) { piezas.push(x); });
      });
      var cur = '';
      piezas.forEach(function (x) {
        if (cur && (cur + ' ' + x).length > LARGO_TROZO) { salida.push(cur); cur = x; }
        else cur = cur ? cur + ' ' + x : x;
      });
      if (cur) salida.push(cur);
    });
    return salida;
  }

  /* =====================================================
     CARGA DE LIBRERÍAS (solo cuando se necesitan)
     ===================================================== */
  var cargas = {};
  function cargarScript(url) {
    if (cargas[url]) return cargas[url];
    cargas[url] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = url;
      s.onload = function () { res(); };
      s.onerror = function () { delete cargas[url]; rej(new Error('no se pudo cargar ' + url)); };
      document.head.appendChild(s);
    });
    return cargas[url];
  }

  /* =====================================================
     IMAGEN -> CANVAS MEJORADO -> OCR
     ===================================================== */
  // Gris + estiramiento de contraste (ayuda con fotos oscuras o con sombras suaves)
  function mejorar(c) {
    var g = c.getContext('2d');
    var im = g.getImageData(0, 0, c.width, c.height);
    var d = im.data, n = d.length / 4;
    var hist = new Uint32Array(256), i, k;
    for (i = 0; i < d.length; i += 4) {
      var y = ((d[i] * 299 + d[i + 1] * 587 + d[i + 2] * 114) / 1000) | 0;
      d[i] = y; hist[y]++;
    }
    var acum = 0, lo = 0, hi = 255, a = n * 0.02, b = n * 0.98;
    for (k = 0; k < 256; k++) { acum += hist[k]; if (acum >= a) { lo = k; break; } }
    acum = 0;
    for (k = 0; k < 256; k++) { acum += hist[k]; if (acum >= b) { hi = k; break; } }
    if (hi - lo < 30) { lo = 0; hi = 255; }
    var esc = 255 / (hi - lo);
    for (i = 0; i < d.length; i += 4) {
      var v = (d[i] - lo) * esc;
      v = v < 0 ? 0 : (v > 255 ? 255 : v);
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    g.putImageData(im, 0, 0);
  }

  function imagenACanvas(file) {
    return new Promise(function (res, rej) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        var w = im.naturalWidth, h = im.naturalHeight;
        var k = Math.min(1, 2000 / Math.max(w, h));      // las fotos del celular son enormes: se reducen
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * k));
        c.height = Math.max(1, Math.round(h * k));
        var g = c.getContext('2d');
        g.fillStyle = '#fff';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(im, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        try { mejorar(c); } catch (e) {}
        res(c);
      };
      im.onerror = function () { URL.revokeObjectURL(url); rej(new Error('imagen')); };
      im.src = url;
    });
  }

  async function obtenerOCR() {
    if (ocrWorker) return ocrWorker;
    await cargarScript(URL_TESS);
    ocrWorker = await window.Tesseract.createWorker('spa', 1, {
      logger: function (m) { if (ocrLogger) ocrLogger(m); }
    });
    return ocrWorker;
  }
  async function liberarOCR() {
    var w = ocrWorker;
    ocrWorker = null;
    if (w) { try { await w.terminate(); } catch (e) {} }
  }

  async function reconocer(canvas, base, peso) {
    estado('Preparando el lector de texto… (la primera vez descarga el idioma español y puede tardar)');
    ocrLogger = function (m) {
      if (m.status === 'recognizing text') {
        estado('Leyendo el texto de la imagen… ' + Math.round(m.progress * 100) + '%');
        progreso(base + m.progress * peso);
      } else if (/loading language|loading lang/.test(m.status || '')) {
        estado('Descargando el idioma español… ' + Math.round((m.progress || 0) * 100) + '%');
      }
    };
    var w = await obtenerOCR();
    var r = await w.recognize(canvas);
    return (r && r.data && r.data.text) || '';
  }

  /* =====================================================
     PROCESAR FOTO Y PDF
     ===================================================== */
  function empezarTarea(msg) {
    ocupado = true;
    raiz.classList.add('ocupado');
    estado(msg);
    elBarra.style.display = 'block';
    progreso(0.02);
  }
  function terminarTarea() {
    ocupado = false;
    raiz.classList.remove('ocupado');
    setTimeout(function () { if (!ocupado) elBarra.style.display = 'none'; }, 900);
  }

  function ponerTexto(t, msg) {
    var limpio = limpiarTexto(t);
    if (!limpio) {
      estado('No encontré texto. Prueba con una foto más nítida, con buena luz y sin sombras.');
      return false;
    }
    ta.value = limpio;
    ta.scrollTop = 0;
    estado(msg || 'Texto listo. Revísalo, corrige lo que haga falta y pulsa Leer.');
    progreso(1);
    return true;
  }

  async function procesarImagen(file) {
    empezarTarea('Preparando la imagen…');
    try {
      var c = await imagenACanvas(file);
      var t = await reconocer(c, 0.05, 0.95);
      ponerTexto(t, 'Texto reconocido. Revísalo: puedes corregirlo o borrar lo que no quieras que lea.');
    } catch (e) {
      estado('No pude leer esa imagen. Revisa tu conexión (la primera vez baja el idioma) o prueba otra foto.');
    } finally {
      await liberarOCR();
      terminarTarea();
    }
  }

  async function prepararPDF() {
    await cargarScript(URL_PDF);
    var lib = window.pdfjsLib;
    if (!lib.GlobalWorkerOptions.workerSrc) {
      try {
        // el worker se baja como texto y se usa como archivo local (así el navegador no lo bloquea)
        var txt = await (await fetch(URL_PDF_WORKER)).text();
        lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' }));
      } catch (e) {
        lib.GlobalWorkerOptions.workerSrc = URL_PDF_WORKER;
      }
    }
    return lib;
  }

  async function procesarPDF(file) {
    empezarTarea('Abriendo el PDF…');
    var autoExtraer = false;
    try {
      var lib = await prepararPDF();
      var buf = await file.arrayBuffer();
      if (pdfDoc) { try { pdfDoc.destroy(); } catch (e) {} }
      pdfDoc = await lib.getDocument({ data: buf }).promise;
      var n = pdfDoc.numPages;
      if (n === 1) {
        autoExtraer = true;
      } else {
        inDesde.max = inHasta.max = n;
        inDesde.value = 1;
        inHasta.value = Math.min(n, 3);
        elTotal.textContent = n;
        elRango.style.display = 'block';
        estado('El PDF tiene ' + n + ' páginas. Elige cuáles quieres que lea (hasta ' + MAX_PAGINAS + ' a la vez) y pulsa "Extraer texto".');
      }
    } catch (e) {
      estado('No pude abrir ese PDF. Puede estar dañado o protegido con contraseña.');
    } finally {
      terminarTarea();
    }
    if (autoExtraer) extraerPaginas(1, 1);
  }

  // Une los trozos de texto de una página respetando saltos de línea y espacios
  function textoDePagina(items) {
    var s = '', prev = null, prevEOL = false;
    items.forEach(function (it) {
      if (!it.str && !it.hasEOL) return;
      if (prev && !prevEOL) {
        var gap = it.transform[4] - (prev.transform[4] + prev.width);
        if (gap > (prev.height || 10) * 0.15) s += ' ';
      }
      s += it.str;
      if (it.hasEOL) s += '\n';
      prev = it; prevEOL = !!it.hasEOL;
    });
    return s;
  }

  async function extraerPaginas(desde, hasta) {
    if (!pdfDoc) return;
    var n = pdfDoc.numPages;
    desde = Math.max(1, Math.min(n, parseInt(desde, 10) || 1));
    hasta = Math.max(desde, Math.min(n, parseInt(hasta, 10) || desde));
    if (hasta - desde + 1 > MAX_PAGINAS) hasta = desde + MAX_PAGINAS - 1;
    var total = hasta - desde + 1;
    empezarTarea('Extrayendo el texto del PDF…');
    var partes = [], usoOCR = false;
    try {
      for (var p = desde; p <= hasta; p++) {
        var base = (p - desde) / total, peso = 1 / total;
        estado('Leyendo la página ' + p + ' (' + (p - desde + 1) + ' de ' + total + ')…');
        progreso(base + 0.02);
        var page = await pdfDoc.getPage(p);
        var tc = await page.getTextContent();
        var s = textoDePagina(tc.items);
        if (s.replace(/\s/g, '').length < 25) {            // página sin texto: es una imagen, se lee con OCR
          var vp1 = page.getViewport({ scale: 1 });
          var esc = Math.min(2.5, 2000 / Math.max(vp1.width, vp1.height));
          var vp = page.getViewport({ scale: esc });
          var cv = document.createElement('canvas');
          cv.width = Math.floor(vp.width);
          cv.height = Math.floor(vp.height);
          var g = cv.getContext('2d');
          g.fillStyle = '#fff';
          g.fillRect(0, 0, cv.width, cv.height);
          await page.render({ canvasContext: g, viewport: vp }).promise;
          try { mejorar(cv); } catch (e) {}
          s = await reconocer(cv, base, peso);
          usoOCR = true;
        }
        partes.push(s);
      }
      var rango = (desde === hasta) ? 'la página ' + desde : 'las páginas ' + desde + ' a ' + hasta;
      ponerTexto(partes.join('\n\n'), 'Texto de ' + rango + ' listo. Revísalo y pulsa Leer.' + (usoOCR ? ' (Alguna página era imagen y se leyó con el reconocedor.)' : ''));
    } catch (e) {
      estado('No pude sacar el texto de esas páginas.');
    } finally {
      if (usoOCR) await liberarOCR();
      terminarTarea();
    }
  }

  /* =====================================================
     LECTURA EN VOZ ALTA
     ===================================================== */
  function actualizarBotones() {
    var txtLeer = leyendo ? '⏸ Pausar' : (pausado ? '▶ Continuar' : '▶ Leer');
    if (btnLeer) btnLeer.textContent = txtLeer;
    if (btnMiniPausa) btnMiniPausa.textContent = leyendo ? '⏸' : '▶';
    if (elProg) elProg.textContent = (pausado ? 'En pausa ' : 'Leyendo ') + Math.min(idx + 1, trozos.length) + '/' + trozos.length;
  }

  function sigTrozo(tok) {
    if (tok !== token) return;
    if (idx >= trozos.length) { terminarLectura(true); return; }
    actualizarBotones();
    if (typeof hablar !== 'function') { terminarLectura(false); return; }
    hablar(trozos[idx], function () {
      if (tok !== token) return;                 // se pausó o se detuvo mientras hablaba
      idx++;
      setTimeout(function () { sigTrozo(tok); }, 120);
    });
  }

  function iniciarLectura() {
    leyendo = true; pausado = false;
    token++;
    raiz.classList.remove('on');
    mini.classList.add('on');
    try { if (typeof set === 'function') set('nerd'); } catch (e) {}
    sigTrozo(token);
  }

  function leer() {
    if (leyendo) { pausar(); return; }
    if (pausado) { continuar(); return; }
    var t = ta.value, ini = ta.selectionStart, fin = ta.selectionEnd;
    var parte = (fin > ini) ? t.slice(ini, fin) : t;     // si hay un fragmento seleccionado, lee solo ese
    trozos = trocear(parte);
    if (!trozos.length) { estado('No hay texto para leer. Toma una foto, elige un PDF o escribe algo.'); return; }
    idx = 0;
    iniciarLectura();
  }

  function pausar() {
    if (!leyendo) return;
    token++;                                     // invalida la frase que se está diciendo
    leyendo = false; pausado = true;
    try { speechSynthesis.cancel(); } catch (e) {}
    actualizarBotones();
  }

  function continuar() {
    if (!pausado || !trozos.length) return;
    iniciarLectura();                            // retoma desde la frase donde quedó
  }

  function detener() {
    token++;
    var estaba = leyendo || pausado;
    leyendo = false; pausado = false; idx = 0;
    try { speechSynthesis.cancel(); } catch (e) {}
    if (mini) mini.classList.remove('on');
    if (estaba) {
      try { if (typeof set === 'function') set('neutral'); } catch (e) {}
    }
    actualizarBotones();
  }

  function terminarLectura(completa) {
    leyendo = false; pausado = false; idx = 0;
    mini.classList.remove('on');
    raiz.classList.add('on');
    actualizarBotones();
    if (completa) {
      estado('Terminé de leer. Puedes leerlo otra vez o cargar otro texto.');
      try { if (typeof set === 'function') set('alegria'); } catch (e) {}
      if (typeof hablar === 'function') {
        hablar('Listo, terminé de leer.', function () {
          try { setTimeout(function () { if (!leyendo && typeof set === 'function') set('neutral'); }, 800); } catch (e) {}
        });
      }
    }
  }

  /* =====================================================
     INTERFAZ
     ===================================================== */
  function estado(t) { if (elEstado) elEstado.textContent = t; }
  function progreso(f) { if (elRelleno) elRelleno.style.width = Math.max(0, Math.min(1, f)) * 100 + '%'; }

  function estilos() {
    var s = document.createElement('style');
    s.textContent = '' +
    '#lt-root,#lt-mini{position:fixed;z-index:55;left:50%;transform:translateX(-50%);box-sizing:border-box;' +
      'top:calc(' + TOPE + 'px + env(safe-area-inset-top,0px));color:#e8f6ff;font:600 13px system-ui,sans-serif;' +
      'background:rgba(7,14,24,.95);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);' +
      'display:none;touch-action:manipulation}' +
    '#lt-root.on{display:flex;flex-direction:column;gap:8px}' +
    '#lt-root{width:min(94vw,460px);max-height:calc(100dvh - ' + (TOPE + 90) + 'px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));' +
      'padding:10px;border-radius:16px;overflow-y:auto}' +
    '#lt-root .lt-cab{display:flex;align-items:center;gap:8px}' +
    '#lt-root .lt-cab span{flex:1;font-size:15px}' +
    '#lt-root .lt-fila{display:flex;flex-wrap:wrap;gap:8px}' +
    '#lt-root .lt-fila button{flex:1 1 30%}' +
    '#lt-root button,#lt-mini button{font:600 13px/1.25 system-ui,sans-serif;color:#cfeefb;background:rgba(11,22,36,.75);' +
      'border:1px solid rgba(29,58,82,.9);border-radius:12px;padding:10px 8px;text-align:center}' +
    '#lt-root button:active,#lt-mini button:active{background:rgba(18,64,92,.9)}' +
    '#lt-root .lt-x{flex:none;border-radius:999px;padding:6px 12px;color:#9bd7ee}' +
    '#lt-root.ocupado .lt-fila button,#lt-root.ocupado #lt-extraer{opacity:.4;pointer-events:none}' +
    '#lt-estado{font:500 12px/1.35 system-ui,sans-serif;color:#9bd7ee;min-height:16px}' +
    '#lt-barra{display:none;height:6px;border-radius:999px;background:rgba(106,244,255,.15);overflow:hidden}' +
    '#lt-relleno{height:100%;width:0%;border-radius:999px;background:#6af4ff;transition:width .3s}' +
    '#lt-rango{display:none;font:500 12px system-ui,sans-serif;color:#cfe9f5}' +
    '#lt-rango input{width:54px;padding:6px;border-radius:8px;border:1px solid rgba(29,58,82,.9);background:#0b1624;color:#e8f6ff;font:600 13px system-ui,sans-serif;text-align:center}' +
    '#lt-texto{width:100%;min-height:120px;height:26vh;resize:vertical;box-sizing:border-box;padding:9px;border-radius:10px;' +
      'border:1px solid rgba(29,58,82,.9);background:#0b1624;color:#f1f8fc;font:15px/1.45 system-ui,sans-serif;' +
      'user-select:text;-webkit-user-select:text}' +
    '#lt-nota{font:500 11px/1.3 system-ui,sans-serif;opacity:.6}' +
    '#lt-mini.on{display:flex;align-items:center;gap:6px;padding:6px 8px;border-radius:999px}' +
    '#lt-mini span{font:600 12px system-ui,sans-serif;padding:0 6px;white-space:nowrap}' +
    '#lt-mini button{border-radius:999px;padding:6px 11px;font-size:15px}';
    document.head.appendChild(s);
  }

  function protegerToques(el) {
    // que los toques aquí no los tomen como golpes o caricias de Rocky
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'click'].forEach(function (ev) {
      el.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
  }

  function construir() {
    if (raiz) return;
    estilos();

    raiz = document.createElement('div');
    raiz.id = 'lt-root';
    raiz.innerHTML =
      '<div class="lt-cab"><span>📖 Leer un texto</span><button type="button" class="lt-x" id="lt-cerrar" aria-label="Cerrar">✕</button></div>' +
      '<div class="lt-fila">' +
        '<button type="button" id="lt-cam">📷 Tomar foto</button>' +
        '<button type="button" id="lt-gal">🖼️ Elegir imagen</button>' +
        '<button type="button" id="lt-pdf">📄 Elegir PDF</button>' +
      '</div>' +
      '<div id="lt-rango">Páginas: <input type="number" id="lt-desde" min="1" inputmode="numeric"> a ' +
        '<input type="number" id="lt-hasta" min="1" inputmode="numeric"> de <b id="lt-total"></b> ' +
        '<button type="button" id="lt-extraer" style="margin-left:6px">Extraer texto</button></div>' +
      '<div id="lt-estado">Toma una foto o elige un PDF. También puedes escribir o pegar un texto aquí abajo.</div>' +
      '<div id="lt-barra"><div id="lt-relleno"></div></div>' +
      '<textarea id="lt-texto" placeholder="Aquí aparecerá el texto. Puedes corregirlo o borrar lo que no quieras que lea."></textarea>' +
      '<div class="lt-fila">' +
        '<button type="button" id="lt-leer">▶ Leer</button>' +
        '<button type="button" id="lt-parar">⏹ Detener</button>' +
        '<button type="button" id="lt-borrar">🗑 Borrar</button>' +
        '<button type="button" id="lt-examen">📝 Crear examen</button>' +
      '</div>' +
      '<div id="lt-nota">Consejo: selecciona un fragmento del texto y Rocky leerá solo ese fragmento.</div>';
    document.body.appendChild(raiz);

    mini = document.createElement('div');
    mini.id = 'lt-mini';
    mini.innerHTML =
      '<span id="lt-prog">Leyendo…</span>' +
      '<button type="button" id="lt-mp" aria-label="Pausar o continuar">⏸</button>' +
      '<button type="button" id="lt-ms" aria-label="Detener">⏹</button>' +
      '<button type="button" id="lt-mv" aria-label="Ver el texto">📖</button>' +
      '<button type="button" id="lt-mx" aria-label="Cerrar">✕</button>';
    document.body.appendChild(mini);

    // Entradas de archivo (ocultas): se abren con los botones
    function entrada(accept, capture) {
      var i = document.createElement('input');
      i.type = 'file';
      i.accept = accept;
      if (capture) i.setAttribute('capture', capture);
      i.style.display = 'none';
      raiz.appendChild(i);
      return i;
    }
    inCam = entrada('image/*', 'environment');
    inGal = entrada('image/*');
    inPdf = entrada('application/pdf,.pdf');

    ta = raiz.querySelector('#lt-texto');
    elEstado = raiz.querySelector('#lt-estado');
    elBarra = raiz.querySelector('#lt-barra');
    elRelleno = raiz.querySelector('#lt-relleno');
    elRango = raiz.querySelector('#lt-rango');
    inDesde = raiz.querySelector('#lt-desde');
    inHasta = raiz.querySelector('#lt-hasta');
    elTotal = raiz.querySelector('#lt-total');
    btnLeer = raiz.querySelector('#lt-leer');
    btnMiniPausa = mini.querySelector('#lt-mp');
    elProg = mini.querySelector('#lt-prog');

    function alElegir(input, fn) {
      input.addEventListener('change', function () {
        var f = input.files && input.files[0];
        input.value = '';
        elRango.style.display = 'none';
        if (f) fn(f);
      });
    }
    alElegir(inCam, procesarImagen);
    alElegir(inGal, procesarImagen);
    alElegir(inPdf, procesarPDF);

    raiz.querySelector('#lt-cam').addEventListener('click', function () { inCam.click(); });
    raiz.querySelector('#lt-gal').addEventListener('click', function () { inGal.click(); });
    raiz.querySelector('#lt-pdf').addEventListener('click', function () { inPdf.click(); });
    raiz.querySelector('#lt-extraer').addEventListener('click', function () { extraerPaginas(inDesde.value, inHasta.value); });
    btnLeer.addEventListener('click', leer);
    raiz.querySelector('#lt-parar').addEventListener('click', function () { detener(); estado('Lectura detenida.'); });
    raiz.querySelector('#lt-borrar').addEventListener('click', function () {
      detener();
      ta.value = '';
      elRango.style.display = 'none';
      estado('Texto borrado. Toma una foto o elige un PDF.');
    });
    raiz.querySelector('#lt-cerrar').addEventListener('click', cerrarTarjeta);
    raiz.querySelector('#lt-examen').addEventListener('click', function () {   // examen con el texto de la clase (examen-clase.js)
      var t = ta.value.trim();
      if (!t) { estado('Primero carga o escribe el texto de la clase.'); return; }
      if (!window.examenClase) { estado('Falta subir el archivo examen-clase.js.'); return; }
      detener();
      raiz.classList.remove('on');
      window.examenClase.crear({ texto: t });
    });

    btnMiniPausa.addEventListener('click', function () { if (leyendo) pausar(); else continuar(); });
    mini.querySelector('#lt-ms').addEventListener('click', function () { detener(); raiz.classList.add('on'); estado('Lectura detenida.'); });
    mini.querySelector('#lt-mv').addEventListener('click', function () { mini.classList.remove('on'); raiz.classList.add('on'); });
    mini.querySelector('#lt-mx').addEventListener('click', function () { detener(); raiz.classList.remove('on'); });

    protegerToques(raiz);
    protegerToques(mini);
    window.addEventListener('pagehide', function () { try { speechSynthesis.cancel(); } catch (e) {} });
    actualizarBotones();
  }

  function abrir() {
    construir();
    mini.classList.remove('on');
    raiz.classList.add('on');
    actualizarBotones();
  }
  function cerrarTarjeta() {
    if (!raiz) return;
    raiz.classList.remove('on');
    if (leyendo || pausado) mini.classList.add('on');   // la lectura sigue con la barrita
  }
  function cerrarTodo() {
    detener();
    if (raiz) raiz.classList.remove('on');
  }

  /* =====================================================
     VOZ: se engancha a oyo() como los demás módulos
     (debe cargarse ANTES de escucha-siempre.js)
     Nota: mientras Rocky habla, el micrófono se apaga para no oírse
     a sí mismo, así que las órdenes de voz sirven antes de empezar o
     cuando la lectura está en pausa. Para pausar al instante, usa los botones.
     ===================================================== */
  function normalizar(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!]/g, ' ').replace(/[\s.,;:]+$/, '').trim();
  }

  function interpretar(texto) {
    var t = normalizar(texto);
    if (!t) return null;
    if (/\b(cierra|cerrar|quita|oculta)\b.*\b(lector|lectura)\b/.test(t)) {
      cerrarTodo();
      return { respuesta: 'Listo, cerré el lector.' };
    }
    if (/\b(continua|continuar|sigue|seguir|reanuda|reanudar|retoma)\b.*\b(leyendo|lectura|leer)\b/.test(t)) {
      if (pausado) { continuar(); return { respuesta: '' }; }
      return null;
    }
    if (/\b(pausa|pausar|deten|detener|para|parar|alto)\b.*\b(lectura|leyendo|lector)\b/.test(t)) {
      if (leyendo) { pausar(); return { respuesta: '' }; }
      if (pausado) { detener(); return { respuesta: '' }; }
      return null;
    }
    if (/\blector de texto\b/.test(t) ||
        (/\b(lee|leer|leeme|lea|leerme)\b/.test(t) && /\b(texto|foto|imagen|pdf|documento|libro|pagina|apunte|apuntes)\b/.test(t))) {
      abrir();
      return { respuesta: 'Claro. Toma una foto o elige un PDF y yo lo leo.' };
    }
    return null;
  }

  var vozConectada = false;
  function conectarVoz() {
    if (vozConectada || typeof oyo !== 'function') return;
    vozConectada = true;
    var anterior = oyo;
    oyo = function (texto) {
      var r = null;
      try { r = interpretar(texto); } catch (e) { r = null; }
      if (!r) { anterior(texto); return; }
      try { if (typeof atender === 'function') atender(); } catch (e) {}
      if (!r.respuesta) return;                         // la acción ya habla por sí sola o es silenciosa
      try { if (typeof set === 'function') set('nerd'); } catch (e) {}
      hablar(r.respuesta, function () {
        try { setTimeout(function () { if (!leyendo && typeof set === 'function') set('neutral'); }, 800); } catch (e) {}
      });
    };
  }
  conectarVoz();
  window.addEventListener('load', conectarVoz);

  /* =====================================================
     ACCESO DESDE EL PANEL (sección Estudio)
     ===================================================== */
  var botonPanel = null;
  function ponerEnPanel() {
    if (botonPanel) return true;
    if (window.panel && typeof window.panel.agregar === 'function') {
      botonPanel = window.panel.agregar('Estudio', '📖 leer texto', function () { abrir(); });
      return true;
    }
    return false;
  }
  if (!ponerEnPanel()) {
    var intentos = 0;
    var tmr = setInterval(function () {
      intentos++;
      if (ponerEnPanel() || intentos > 40) clearInterval(tmr);
    }, 500);
  }

  window.LectorTexto = {
    abrir: abrir,
    cerrar: cerrarTodo,
    pausar: pausar,
    continuar: continuar,
    interpretar: interpretar,
    _prueba: { limpiarTexto: limpiarTexto, trocear: trocear, mejorar: mejorar, textoDePagina: textoDePagina }
  };
})();
