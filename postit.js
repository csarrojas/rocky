/* =====================================================
   postit.js — Notas adhesivas (post-it) para Rocky
   Archivo independiente: no modifica ningún otro archivo.
   - Botón 📌 para crear una nota (texto breve, color y diseño)
   - Se pegan sobre la pantalla, se arrastran con el dedo
   - Tocar una nota muestra la ✕ para quitarla
   - Se guardan solo en este celular (localStorage)
   - Para usar por código/voz más adelante: Postit.agregar("texto")
   ===================================================== */
(function () {
  'use strict';

  var CLAVE = 'rocky_postits';
  var MAX_NOTAS = 8;      // máximo de notas pegadas a la vez
  var MAX_LETRAS = 70;    // texto breve

  // Posición del botón 📌 (cámbiala si choca con otro botón)
    var BOTON = { top: '105px', left: '8px' };

  var COLORES = [
    { n: 'Amarillo', f: '#fff176', s: '#f4d93a' },
    { n: 'Rosa',     f: '#ff9ec7', s: '#f070a4' },
    { n: 'Celeste',  f: '#8fd8ff', s: '#5bb9ea' },
    { n: 'Verde',    f: '#b6f59a', s: '#86d96a' },
    { n: 'Naranja',  f: '#ffbd6e', s: '#f2993a' },
    { n: 'Lila',     f: '#d6b0ff', s: '#b283ee' }
  ];

  var DISENOS = [
    { id: 'clasico',  n: 'Clásico' },
    { id: 'esquina',  n: 'Esquina doblada' },
    { id: 'cinta',    n: 'Con cinta' },
    { id: 'chincheta', n: 'Chincheta' },
    { id: 'rayado',   n: 'Rayado' },
    { id: 'bandera',  n: 'Bandera' }
  ];

  var notas = [];
  var contenedor, boton, editor;

  /* ---------- Guardar / cargar ---------- */
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(notas)); } catch (e) {}
  }
  function cargar() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE) || '[]');
      if (Array.isArray(d)) notas = d.slice(0, MAX_NOTAS);
    } catch (e) { notas = []; }
  }

  /* ---------- Estilos ---------- */
  function estilos() {
    var css = '' +
    '#pi-cont{position:fixed;inset:0;pointer-events:none;z-index:50}' +
    '.pi-nota{position:absolute;width:112px;pointer-events:auto;touch-action:none;' +
      'filter:drop-shadow(2px 4px 4px rgba(0,0,0,.45));transform:rotate(var(--r));' +
      'transition:transform .15s;user-select:none;-webkit-user-select:none}' +
    '.pi-nota.pi-arr{transform:rotate(0deg) scale(1.06);transition:none}' +
    '.pi-papel{min-height:104px;padding:18px 10px 12px;box-sizing:border-box;' +
      'background:linear-gradient(180deg,var(--c) 82%,var(--s));color:#33302a;' +
      'font:15px/1.2 "Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive;' +
      'word-break:break-word;text-align:center;display:flex;align-items:center;justify-content:center}' +
    '.pi-x{position:absolute;top:-10px;right:-10px;width:26px;height:26px;border-radius:50%;' +
      'border:none;background:#d32f2f;color:#fff;font-size:14px;line-height:26px;padding:0;' +
      'display:none;cursor:pointer;z-index:3}' +
    '.pi-nota.pi-sel .pi-x{display:block}' +
    /* esquina doblada */
    '.pi-d-esquina .pi-papel{clip-path:polygon(0 0,100% 0,100% 76%,76% 100%,0 100%);position:relative}' +
    '.pi-d-esquina .pi-papel::after{content:"";position:absolute;right:0;bottom:0;width:24%;height:24%;' +
      'background:linear-gradient(135deg,rgba(0,0,0,.22) 50%,transparent 50%)}' +
    /* cinta */
    '.pi-d-cinta::before{content:"";position:absolute;top:-9px;left:50%;width:50%;height:19px;z-index:2;' +
      'transform:translateX(-50%) rotate(-4deg);background:rgba(255,255,255,.6);' +
      'border-left:2px dotted rgba(0,0,0,.12);border-right:2px dotted rgba(0,0,0,.12)}' +
    /* chincheta */
    '.pi-d-chincheta::before{content:"";position:absolute;top:-7px;left:50%;width:18px;height:18px;z-index:2;' +
      'margin-left:-9px;border-radius:50%;' +
      'background:radial-gradient(circle at 35% 30%,#ff8a80,#d32f2f 60%,#8e1b1b);' +
      'box-shadow:2px 3px 3px rgba(0,0,0,.4)}' +
    /* rayado */
    '.pi-d-rayado .pi-papel{padding-left:20px;line-height:20px;' +
      'background-color:var(--c);' +
      'background-image:linear-gradient(90deg,transparent 14px,rgba(220,50,50,.55) 14px,rgba(220,50,50,.55) 15px,transparent 15px),' +
      'repeating-linear-gradient(180deg,transparent 0,transparent 19px,rgba(40,90,160,.35) 19px,rgba(40,90,160,.35) 20px)}' +
    /* bandera (corte en V abajo) */
    '.pi-d-bandera .pi-papel{padding-bottom:26px;clip-path:polygon(0 0,100% 0,100% 100%,50% 84%,0 100%)}' +
    /* editor */
    '#pi-btn{position:fixed;width:34px;height:34px;border-radius:50%;border:none;font-size:17px;' +
      'background:rgba(255,241,118,.85);box-shadow:0 2px 6px rgba(0,0,0,.5);opacity:.55;z-index:50;padding:0;cursor:pointer}' +
    '#pi-btn:active{opacity:1}' +
    '#pi-edit{position:fixed;inset:0;background:rgba(0,0,0,.65);z-index:9000;display:none;' +
      'align-items:center;justify-content:center;padding:14px;box-sizing:border-box}' +
    '#pi-edit.pi-ver{display:flex}' +
    '#pi-panel{background:#1d1f27;color:#eee;border-radius:14px;padding:16px;width:100%;max-width:340px;' +
      'font:15px system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.6)}' +
    '#pi-panel h3{margin:0 0 10px;font-size:17px}' +
    '#pi-panel textarea{width:100%;box-sizing:border-box;height:74px;border-radius:8px;border:none;' +
      'padding:8px;font:15px system-ui,sans-serif;resize:none}' +
    '#pi-cont-letras{font-size:12px;opacity:.7;text-align:right;margin:2px 0 8px}' +
    '.pi-fila{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0 12px}' +
    '.pi-col{width:30px;height:30px;border-radius:50%;border:3px solid transparent;cursor:pointer;padding:0}' +
    '.pi-col.on{border-color:#fff}' +
    '.pi-dis{padding:6px 9px;border-radius:8px;border:2px solid #444;background:#2a2d38;color:#eee;' +
      'font-size:13px;cursor:pointer}' +
    '.pi-dis.on{border-color:#fff176}' +
    '.pi-acc{display:flex;gap:10px;margin-top:6px}' +
    '.pi-acc button{flex:1;padding:10px;border-radius:9px;border:none;font-size:15px;cursor:pointer}' +
    '#pi-ok{background:#fff176;color:#222;font-weight:600}' +
    '#pi-no{background:#3a3d4a;color:#eee}' +
    '#pi-todas{background:none;border:none;color:#ff8a80;font-size:12px;margin-top:10px;cursor:pointer;padding:0}';
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- Dibujar notas ---------- */
  function pintar() {
    contenedor.innerHTML = '';
    notas.forEach(function (n) { contenedor.appendChild(crearElemento(n)); });
  }

  function colocar(el, n) {
    var w = el.offsetWidth || 112;
    var h = el.offsetHeight || 110;
    var x = n.x * Math.max(0, window.innerWidth - w);
    var y = n.y * Math.max(0, window.innerHeight - h);
    el.style.left = x + 'px';
    el.style.top = y + 'px';
  }

  function crearElemento(n) {
    var el = document.createElement('div');
    el.className = 'pi-nota pi-d-' + n.d;
    el.style.setProperty('--c', n.c);
    el.style.setProperty('--s', n.s);
    el.style.setProperty('--r', n.r + 'deg');

    var papel = document.createElement('div');
    papel.className = 'pi-papel';
    papel.textContent = n.t;
    el.appendChild(papel);

    var x = document.createElement('button');
    x.className = 'pi-x';
    x.textContent = '✕';
    x.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    x.addEventListener('click', function (e) {
      e.stopPropagation();
      notas = notas.filter(function (m) { return m.id !== n.id; });
      guardar();
      pintar();
    });
    el.appendChild(x);

    // Arrastrar con el dedo / tocar para mostrar la ✕
    var ini = null;
    el.addEventListener('pointerdown', function (e) {
      e.stopPropagation();
      ini = { px: e.clientX, py: e.clientY, l: el.offsetLeft, t: el.offsetTop, mov: false };
      try { el.setPointerCapture(e.pointerId); } catch (er) {}
    });
    el.addEventListener('pointermove', function (e) {
      if (!ini) return;
      var dx = e.clientX - ini.px, dy = e.clientY - ini.py;
      if (!ini.mov && Math.abs(dx) + Math.abs(dy) > 6) {
        ini.mov = true;
        el.classList.add('pi-arr');
      }
      if (ini.mov) {
        var maxX = window.innerWidth - el.offsetWidth;
        var maxY = window.innerHeight - el.offsetHeight;
        el.style.left = Math.min(Math.max(0, ini.l + dx), maxX) + 'px';
        el.style.top = Math.min(Math.max(0, ini.t + dy), maxY) + 'px';
      }
    });
    function soltar(e) {
      if (!ini) return;
      e.stopPropagation();
      if (ini.mov) {
        el.classList.remove('pi-arr');
        var maxX = Math.max(1, window.innerWidth - el.offsetWidth);
        var maxY = Math.max(1, window.innerHeight - el.offsetHeight);
        n.x = el.offsetLeft / maxX;
        n.y = el.offsetTop / maxY;
        guardar();
      } else {
        var estaba = el.classList.contains('pi-sel');
        var todas = contenedor.querySelectorAll('.pi-sel');
        for (var i = 0; i < todas.length; i++) todas[i].classList.remove('pi-sel');
        if (!estaba) {
          el.classList.add('pi-sel');
          setTimeout(function () { el.classList.remove('pi-sel'); }, 4000);
        }
      }
      ini = null;
    }
    el.addEventListener('pointerup', soltar);
    el.addEventListener('pointercancel', soltar);
    ['click', 'touchstart', 'mousedown'].forEach(function (ev) {
      el.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });

    // Colocar cuando ya está en el documento
    requestAnimationFrame(function () { colocar(el, n); });
    return el;
  }

  /* ---------- Agregar una nota ---------- */
  function azar(a) { return a[Math.floor(Math.random() * a.length)]; }

  function agregar(texto, opciones) {
    texto = String(texto || '').replace(/\s+/g, ' ').trim().slice(0, MAX_LETRAS);
    if (!texto) return false;
    opciones = opciones || {};
    var col = COLORES[opciones.color] || azar(COLORES);
    var dis = opciones.diseno || azar(DISENOS).id;
    // Se pegan hacia los costados para no tapar la cara de Rocky
    var lado = Math.random() < 0.5;
    var n = {
      id: Date.now() + Math.floor(Math.random() * 1000),
      t: texto,
      c: col.f,
      s: col.s,
      d: dis,
      r: Math.round((Math.random() * 10 - 5) * 10) / 10,
      x: lado ? 0.01 + Math.random() * 0.08 : 0.91 + Math.random() * 0.08,
      y: 0.1 + Math.random() * 0.65
    };
    if (notas.length >= MAX_NOTAS) notas.shift(); // la más antigua se despega
    notas.push(n);
    guardar();
    pintar();
    return true;
  }

  /* ---------- Ventana para crear ---------- */
  var selColor = 0, selDiseno = 'clasico';

  function construirEditor() {
    editor = document.createElement('div');
    editor.id = 'pi-edit';
    var p = document.createElement('div');
    p.id = 'pi-panel';
    p.innerHTML =
      '<h3>📌 Nuevo post-it</h3>' +
      '<textarea id="pi-txt" maxlength="' + MAX_LETRAS + '" placeholder="Ej: Llevar el cuaderno de mate"></textarea>' +
      '<div id="pi-cont-letras">0/' + MAX_LETRAS + '</div>' +
      '<div>Color</div><div class="pi-fila" id="pi-cols"></div>' +
      '<div>Diseño</div><div class="pi-fila" id="pi-dis"></div>' +
      '<div class="pi-acc"><button id="pi-no">Cancelar</button><button id="pi-ok">Pegar</button></div>' +
      '<button id="pi-todas">Despegar todas las notas</button>';
    editor.appendChild(p);
    document.body.appendChild(editor);

    var cols = p.querySelector('#pi-cols');
    COLORES.forEach(function (c, i) {
      var b = document.createElement('button');
      b.className = 'pi-col' + (i === selColor ? ' on' : '');
      b.style.background = c.f;
      b.title = c.n;
      b.addEventListener('click', function () {
        selColor = i;
        var t = cols.querySelectorAll('.pi-col');
        for (var k = 0; k < t.length; k++) t[k].classList.toggle('on', k === i);
      });
      cols.appendChild(b);
    });

    var dis = p.querySelector('#pi-dis');
    DISENOS.forEach(function (d) {
      var b = document.createElement('button');
      b.className = 'pi-dis' + (d.id === selDiseno ? ' on' : '');
      b.textContent = d.n;
      b.addEventListener('click', function () {
        selDiseno = d.id;
        var t = dis.querySelectorAll('.pi-dis');
        for (var k = 0; k < t.length; k++) t[k].classList.toggle('on', t[k] === b);
      });
      dis.appendChild(b);
    });

    var txt = p.querySelector('#pi-txt');
    txt.addEventListener('input', function () {
      p.querySelector('#pi-cont-letras').textContent = txt.value.length + '/' + MAX_LETRAS;
    });
    p.querySelector('#pi-no').addEventListener('click', cerrarEditor);
    p.querySelector('#pi-ok').addEventListener('click', function () {
      if (agregar(txt.value, { color: selColor, diseno: selDiseno })) {
        txt.value = '';
        p.querySelector('#pi-cont-letras').textContent = '0/' + MAX_LETRAS;
        cerrarEditor();
      } else {
        txt.focus();
      }
    });
    p.querySelector('#pi-todas').addEventListener('click', function () {
      notas = [];
      guardar();
      pintar();
      cerrarEditor();
    });
    ['click', 'touchstart', 'pointerdown', 'mousedown'].forEach(function (ev) {
      editor.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
  }

  function abrirEditor() {
    if (!editor) construirEditor();
    editor.classList.add('pi-ver');
    var t = document.getElementById('pi-txt');
    if (t) setTimeout(function () { t.focus(); }, 80);
  }
  function cerrarEditor() {
    if (editor) editor.classList.remove('pi-ver');
  }

  /* ---------- Inicio ---------- */
  function iniciar() {
    if (document.getElementById('pi-cont')) return;
    estilos();
    cargar();

    contenedor = document.createElement('div');
    contenedor.id = 'pi-cont';
    document.body.appendChild(contenedor);

    boton = document.createElement('button');
    boton.id = 'pi-btn';
    boton.textContent = '📌';
    boton.title = 'Nuevo post-it';
    boton.style.top = BOTON.top;
    boton.style.left = BOTON.left;
    boton.addEventListener('click', function (e) { e.stopPropagation(); abrirEditor(); });
    ['pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) {
      boton.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    document.body.appendChild(boton);

    pintar();
    window.addEventListener('resize', pintar);
    window.addEventListener('orientationchange', function () { setTimeout(pintar, 300); });
  }

  // Para usar desde otros archivos o por voz más adelante
  window.Postit = {
    agregar: agregar,
    borrarTodos: function () { notas = []; guardar(); pintar(); },
    abrir: abrirEditor
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
