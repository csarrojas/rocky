/* =====================================================
   agenda-diaria.js — Agenda diaria de Rocky, como un cuaderno
   Archivo independiente. Usa los mismos pendientes de agenda.js
   (no duplica nada: lo que anotas aquí o por voz es lo mismo).

   - Icono 📒 al lado derecho (el post-it está al izquierdo)
   - Se abre tocando el icono o diciendo: "Rocky, abre mi agenda"
     (también: "abre mi agenda de mañana", "muéstrame la agenda del lunes")
   - Muestra lo pendiente del día. Con la agenda abierta puedes decir:
       "agéndame a las 3 reunión"  → se anota en el día que estás viendo
       "pasa la hoja" · "día anterior" · "ve a mañana" · "vuelve a hoy"
       "cierra la agenda"
   - Las hojas se pasan como en un libro: con las flechas ◀ ▶ o
     deslizando el dedo hacia los lados.
   - Tres modelos: clásico (neutro), rosa y azul noche. Se elige con los
     circulitos de arriba, o por voz: "pon la agenda rosa" / "azul" / "clásica".
     Se queda guardado en este celular.
   - Los pendientes que se quedaron de días anteriores aparecen en la
     hoja de hoy, en "Quedó pendiente".
   ===================================================== */
(function () {
  'use strict';

  /* ---------- Ajustes fáciles ---------- */
  var ICONO = { top: '105px', right: '8px' };   // icono 📒: misma altura (top) que el 📌 de postit.js (BOTON.top) para que queden en línea
  var CLAVE_MODELO = 'rocky_agenda_modelo';      // aquí se guarda el modelo elegido (neutro, rosa o azul)
  var SVG_ICONO = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" style="display:block;margin:auto">' +
    '<rect x="4.5" y="2.5" width="14.5" height="19" rx="2" fill="#e53935" stroke="#7f1313" stroke-width="1"/>' +
    '<rect x="4.5" y="2.5" width="3.6" height="19" rx="1.5" fill="#b71c1c"/>' +
    '<circle cx="6.3" cy="6.5" r=".9" fill="#ffe9e9"/><circle cx="6.3" cy="12" r=".9" fill="#ffe9e9"/><circle cx="6.3" cy="17.5" r=".9" fill="#ffe9e9"/>' +
    '<rect x="10" y="5.2" width="6.8" height="3.4" rx=".8" fill="#ffd2d2" opacity=".9"/>' +
    '<g transform="translate(21.4 6.8) rotate(135)">' +
    '<path d="M0 -1.5H10.3L13.8 0L10.3 1.5H0Z" fill="#ffca28" stroke="#5d4037" stroke-width=".35"/>' +
    '<rect x="0" y="-1.5" width="2" height="3" rx=".5" fill="#f48fb1" stroke="#5d4037" stroke-width=".25"/>' +
    '<rect x="2" y="-1.5" width="1.3" height="3" fill="#b0bec5"/>' +
    '<polygon points="10.3,-1.5 13.8,0 10.3,1.5" fill="#f3d3a6"/>' +
    '<polygon points="12.4,-.55 13.8,0 12.4,.55" fill="#37474f"/></g></svg>';

  // Modelos de agenda (el color de cada circulito es el que se ve para elegirlo)
  var MODELOS = [
    { id: 'neutro', n: 'Clásico', sw: 'linear-gradient(135deg,#fbf5e3 50%,#6b2f22 50%)' },
    { id: 'rosa',   n: 'Rosa',    sw: 'linear-gradient(135deg,#fff4f8 50%,#e0508f 50%)' },
    { id: 'azul',   n: 'Azul noche', sw: 'linear-gradient(135deg,#4cc2ff 50%,#1c2430 50%)' }
  ];
  var TOPE = '158px';                           // distancia desde arriba de la agenda abierta (debajo de la fecha)
  var HORA_POR_DEFECTO = 8;                     // si agregas a mano a otro día sin hora, se anota a esta hora

  var DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  var MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  var MESES_CORTO = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

  /* ---------- Estado ---------- */
  var raiz, escena, btnHoy, inTxt, inHora, ico, insignia;
  var visible = false, girando = false, diaVista = 0, firma = '', ctxA = null;
  var modelo = 'neutro';
  try { var gm = localStorage.getItem(CLAVE_MODELO); if (MODELOS.some(function (m) { return m.id === gm; })) modelo = gm; } catch (e) {}

  /* ---------- Utilidades ---------- */
  function ag() { return window.agenda || null; }
  function lista() { try { return (ag() && ag().lista()) || []; } catch (e) { return []; } }
  function dos(n) { return String(n).padStart(2, '0'); }
  function mayus(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function inicioDia(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function masDias(ms, n) { var d = new Date(ms); d.setDate(d.getDate() + n); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function hoyMs() { return inicioDia(Date.now()); }
  function difDias(a, b) { return Math.round((a - b) / 86400000); }
  function norm(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Lo que pertenece a la hoja de un día
  function delDia(dia) {
    var fin = masDias(dia, 1), hoy = hoyMs();
    var r = { atrasados: [], conHora: [], sinHora: [] };
    lista().forEach(function (x) {
      if (x.cuando) {
        if (x.cuando >= dia && x.cuando < fin) r.conHora.push(x);
        else if (dia === hoy && !x.hecho && x.cuando < hoy) r.atrasados.push(x);
      } else if (dia === hoy && !x.hecho) {
        r.sinHora.push(x);
      }
    });
    var porHora = function (a, b) { return a.cuando - b.cuando; };
    r.atrasados.sort(porHora);
    r.conHora.sort(porHora);
    return r;
  }
  function pendientesDeDia(dia) {
    var r = delDia(dia);
    return r.atrasados.concat(r.conHora, r.sinHora).filter(function (x) { return !x.hecho; });
  }

  function nombreDia(dia) {
    var diff = difDias(dia, hoyMs());
    if (diff === 0) return 'hoy';
    if (diff === 1) return 'mañana';
    if (diff === -1) return 'ayer';
    var d = new Date(dia);
    return 'el ' + DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  }

  /* ---------- Sonido de hoja ---------- */
  function sonidoHoja() {
    try {
      if (typeof sonidosActivos !== 'undefined' && !sonidosActivos) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctxA) ctxA = new AC();
      if (ctxA.state === 'suspended') ctxA.resume();
      var dur = 0.45, n = Math.floor(ctxA.sampleRate * dur);
      var buf = ctxA.createBuffer(1, n, ctxA.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < n; i++) {
        var f = i / n;
        d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * f) * Math.pow(1 - f, 0.6);
      }
      var src = ctxA.createBufferSource(); src.buffer = buf;
      var t = ctxA.currentTime;
      var bp = ctxA.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.8;
      bp.frequency.setValueAtTime(900, t); bp.frequency.exponentialRampToValueAtTime(3200, t + dur);
      var g = ctxA.createGain(); g.gain.value = 0.09;
      src.connect(bp); bp.connect(g); g.connect(ctxA.destination);
      src.start();
    } catch (e) {}
  }

  /* =====================================================
     ESTILOS
     ===================================================== */
  function estilos() {
    if (document.getElementById('ag-estilos')) return;
    var s = document.createElement('style');
    s.id = 'ag-estilos';
    s.textContent = '' +
    /* ---- icono ---- */
    '#ag-ico{position:fixed;right:calc(' + ICONO.right + ' + env(safe-area-inset-right,0px));top:' + ICONO.top + ';width:34px;height:34px;' +
      'border-radius:50%;border:1px solid rgba(255,255,255,.28);padding:0;z-index:50;opacity:.8;cursor:pointer;' +
      'background:rgba(20,30,46,.9);box-shadow:0 2px 6px rgba(0,0,0,.55)}' +
    '#ag-ico:active{opacity:1}' +
    '#ag-ico .bd{position:absolute;top:-6px;right:-6px;min-width:17px;height:17px;border-radius:9px;padding:0 4px;box-sizing:border-box;' +
      'background:#fff;color:#c62828;border:1px solid #c62828;font:700 10px/15px system-ui,sans-serif;display:none}' +
    /* ---- modelos: cada uno cambia estas variables ---- */
    '#ag-root{--cub:linear-gradient(160deg,#6b2f22,#43190f 60%,#2d1009);--cub-borde:#1f0a05;--cab:#f0dcc0;--radio-m:14px;--radio-p:3px 9px 9px 3px;' +
      '--papel:#fbf5e3;--papel2:rgba(251,245,227,.92);--tinta:#2d2a24;--acento:#b3382c;--linea:rgba(70,110,170,.22);--margen:rgba(200,60,60,.45);' +
      '--encb:rgba(200,60,60,.35);--hora:#8a3b2e;--sec:#a0522d;--mes:#7a6a50;--dorso:linear-gradient(90deg,#e6dcc0,#f1e9d0 40%,#f4eed9);' +
      '--nav:linear-gradient(180deg,#8a4a38,#5d2a1d);--navb:#1f0a05;--navs:#2d1009;--navt:#f4e6cf;--add:linear-gradient(180deg,#d9573f,#a33422);' +
      '--rel:#b3382c;--esquema:light;--fuente:"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS",cursive;--fsz:16px;' +
      '--fnum:Georgia,"Times New Roman",serif;--fnumpeso:700;--fsem:Georgia,"Times New Roman",serif}' +
    '#ag-root[data-modelo="rosa"]{--cub:linear-gradient(160deg,#f58bb7,#dd4f8d 55%,#a82a66);--cub-borde:#6e1342;--cab:#ffe3ef;--radio-m:20px;--radio-p:4px 14px 14px 4px;' +
      '--papel:#fff4f8;--papel2:rgba(255,244,248,.94);--tinta:#4a2336;--acento:#d6336c;--linea:rgba(230,110,160,.3);--margen:rgba(214,51,108,.5);' +
      '--encb:rgba(214,51,108,.4);--hora:#b02a64;--sec:#c2467c;--mes:#a5607e;--dorso:linear-gradient(90deg,#f6d3e2,#fbe3ee 40%,#fdeef4);' +
      '--nav:linear-gradient(180deg,#f08ab5,#c2417f);--navb:#6e1342;--navs:#7d1d4c;--navt:#fff;--add:linear-gradient(180deg,#ff80ad,#d6336c);--rel:#d6336c;' +
      '--fuente:"Segoe Print","Bradley Hand","Snell Roundhand","Comic Sans MS",cursive}' +
    '#ag-root[data-modelo="azul"]{--cub:linear-gradient(160deg,#2b3544,#18202c 60%,#0d121a);--cub-borde:#05080c;--cab:#cfe3f7;--radio-m:8px;--radio-p:2px 5px 5px 2px;' +
      '--papel:#2a303a;--papel2:rgba(36,42,52,.95);--tinta:#e6edf5;--acento:#4cc2ff;--linea:rgba(120,160,210,.17);--margen:rgba(76,194,255,.5);' +
      '--encb:rgba(76,194,255,.45);--hora:#7fd0ff;--sec:#6fb3e0;--mes:#8fa3b8;--dorso:linear-gradient(90deg,#1d242e,#252d39 40%,#2a323f);' +
      '--nav:linear-gradient(180deg,#3d4e66,#232d3d);--navb:#05080c;--navs:#0b1017;--navt:#dbeafe;--add:linear-gradient(180deg,#34a3de,#1c6aa0);--rel:#1c8fd0;--esquema:dark;' +
      '--fuente:ui-monospace,"SFMono-Regular",Menlo,"Courier New",monospace;--fsz:14px;--fnum:system-ui,-apple-system,"Segoe UI",sans-serif;--fnumpeso:800;--fsem:system-ui,-apple-system,"Segoe UI",sans-serif}' +
    /* ---- cuaderno ---- */
    '#ag-root{position:fixed;z-index:58;left:50%;top:' + TOPE + ';width:min(94vw,360px);transform:translate(-50%,10px);opacity:0;pointer-events:none;' +
      'transition:opacity .25s,transform .25s;font-family:system-ui,-apple-system,"Segoe UI",sans-serif;touch-action:manipulation}' +
    '#ag-root.on{opacity:1;pointer-events:auto;transform:translate(-50%,0)}' +
    '#ag-root .ag-marco{position:relative;padding:8px 10px 10px 8px;border-radius:var(--radio-m);border:1px solid var(--cub-borde);' +
      'background:var(--cub);box-shadow:0 12px 30px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.2)}' +
    '#ag-root .ag-cab{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px 22px;color:var(--cab);font:700 13px system-ui,sans-serif;letter-spacing:.06em}' +
    '#ag-root button{font:600 13px system-ui,sans-serif;cursor:pointer}' +
    '#ag-root .ag-x{flex:none;width:26px;height:26px;border-radius:50%;border:none;padding:0;color:#fff;background:linear-gradient(180deg,#e0504a,#a82a25);box-shadow:0 2px 0 #6d1714}' +
    '#ag-root .ag-mod{display:flex;gap:7px;margin-left:auto}' +
    '#ag-root .ag-mod button{width:20px;height:20px;border-radius:50%;padding:0;border:2px solid rgba(255,255,255,.4);box-shadow:0 1px 2px rgba(0,0,0,.5)}' +
    '#ag-root .ag-mod button.on{border-color:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.35),0 0 6px rgba(255,255,255,.7)}' +
    '#ag-root .ag-anillos{position:absolute;left:3px;top:40px;bottom:96px;width:24px;z-index:6;pointer-events:none;' +
      'background:radial-gradient(circle at 50% 50%,#f4f4f6 0,#c9ccd2 2.5px,#6f737b 4.5px,transparent 5.5px) 0 0/24px 30px repeat-y}' +
    '#ag-root .ag-escena{position:relative;margin-left:22px;height:max(220px,min(430px,calc(100dvh - ' + TOPE + ' - 250px)));' +
      'perspective:1500px;perspective-origin:15% 50%;touch-action:pan-y}' +
    '.ag-pag{position:absolute;inset:0;overflow:hidden;color:var(--tinta);border-radius:var(--radio-p);background:var(--papel);' +
      'box-shadow:inset 10px 0 12px -10px rgba(0,0,0,.45),inset -1px 0 0 rgba(0,0,0,.08)}' +
    '#ag-root[data-modelo="rosa"] .ag-pag{background-image:radial-gradient(rgba(240,130,175,.16) 1.4px,transparent 1.7px);background-size:16px 16px}' +
    '.ag-pag::before{content:"";position:absolute;left:62px;top:0;bottom:0;width:1px;background:var(--margen)}' +
    '.ag-enc{position:relative;height:82px;box-sizing:border-box;display:flex;align-items:center;gap:12px;padding:0 12px 0 14px;overflow:hidden;' +
      'border-bottom:2px solid var(--encb);background:var(--papel2)}' +
    '#ag-root[data-modelo="rosa"] .ag-enc::after{content:"♥ ♡ ♥";position:absolute;right:10px;top:6px;color:rgba(222,80,140,.55);font-size:11px;letter-spacing:5px}' +
    '#ag-root[data-modelo="azul"] .ag-enc{border-left:5px solid var(--acento)}' +
    '#ag-root[data-modelo="azul"] .ag-enc::after{content:"";position:absolute;right:0;top:0;bottom:0;width:70px;' +
      'background:repeating-linear-gradient(135deg,transparent 0 7px,rgba(76,194,255,.13) 7px 14px)}' +
    '.ag-num{font:var(--fnumpeso) 52px/1 var(--fnum);color:var(--acento)}' +
    '#ag-root[data-modelo="rosa"] .ag-num{font-style:italic}' +
    '.ag-meta{position:relative;z-index:1;display:flex;flex-direction:column;gap:3px;min-width:0}' +
    '.ag-mes{font:600 11px system-ui,sans-serif;letter-spacing:.12em;color:var(--mes);text-transform:uppercase}' +
    '.ag-sem{font:700 20px/1.1 var(--fsem);color:var(--tinta)}' +
    '.ag-rel{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;background:var(--rel);color:#fff;font:700 10px/16px system-ui,sans-serif;vertical-align:middle;letter-spacing:.05em}' +
    '.ag-lista{position:absolute;left:0;right:0;top:82px;bottom:0;overflow-y:auto;overscroll-behavior:contain;padding-bottom:8px;' +
      'background-image:repeating-linear-gradient(to bottom,transparent 0,transparent 31px,var(--linea) 31px,var(--linea) 32px);' +
      'background-attachment:local}' +
    '.ag-sec{position:relative;font:700 10px/32px system-ui,sans-serif;letter-spacing:.12em;color:var(--sec);padding-left:70px;text-transform:uppercase}' +
    '.ag-fila{position:relative;display:flex;align-items:flex-start;min-height:32px;padding-right:4px}' +
    '.ag-hora{flex:none;width:62px;box-sizing:border-box;padding:0 8px 0 4px;text-align:right;font:600 12px/32px ui-monospace,Menlo,monospace;color:var(--hora)}' +
    '.ag-txt{flex:1;min-width:0;padding-left:9px;font:var(--fsz)/32px var(--fuente);overflow-wrap:anywhere}' +
    '.ag-fila button{flex:none;align-self:center;width:28px;height:26px;padding:0;border:none;background:transparent;font-size:14px;opacity:.75;color:var(--tinta)}' +
    '.ag-fila button:active{opacity:1;transform:scale(1.15)}' +
    '.ag-fila.hecha .ag-txt{text-decoration:line-through;opacity:.45}' +
    '.ag-vacio{position:relative;padding:14px 14px 0 70px;font:var(--fsz)/1.4 var(--fuente);color:var(--mes)}' +
    '.ag-aviso{position:relative;padding:4px 10px 0 70px;font:500 11px/1.3 system-ui,sans-serif;color:#d44}' +
    /* ---- hoja que gira ---- */
    '.ag-hoja{position:absolute;inset:0;z-index:3;transform-origin:left center;transform-style:preserve-3d;' +
      'transition:transform .85s cubic-bezier(.45,.05,.25,1);will-change:transform}' +
    '.ag-cara{position:absolute;inset:0;-webkit-backface-visibility:hidden;backface-visibility:hidden}' +
    '.ag-cara.bk{transform:rotateY(180deg);border-radius:9px 3px 3px 9px;' +
      'background:var(--dorso);box-shadow:inset -8px 0 12px -10px rgba(0,0,0,.4)}' +
    '.ag-cara.fr::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:0;border-radius:var(--radio-p);' +
      'background:linear-gradient(90deg,rgba(0,0,0,.28),rgba(0,0,0,0) 45%);animation:agHojaSombra .85s ease-in-out}' +
    '.ag-sombra{position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:var(--radio-p);opacity:0;' +
      'background:linear-gradient(90deg,rgba(0,0,0,.35),rgba(0,0,0,0) 60%);animation:agSombra .85s ease-in-out}' +
    '@keyframes agHojaSombra{0%{opacity:0}50%{opacity:1}100%{opacity:0}}' +
    '@keyframes agSombra{0%{opacity:0}45%{opacity:1}100%{opacity:0}}' +
    /* ---- controles ---- */
    '#ag-root .ag-nav{display:flex;gap:8px;margin:8px 0 0 22px}' +
    '#ag-root .ag-nav button{border-radius:10px;border:1px solid var(--navb);padding:8px 6px;color:var(--navt);' +
      'background:var(--nav);box-shadow:0 2px 0 var(--navs)}' +
    '#ag-root .ag-nav button:active{transform:translateY(1px);box-shadow:0 1px 0 var(--navs)}' +
    '#ag-root .ag-nav .f{flex:0 0 52px;font-size:16px}' +
    '#ag-root .ag-nav .m{flex:1}' +
    '#ag-root .ag-nuevo{display:flex;gap:6px;margin:8px 0 0 22px}' +
    '#ag-root .ag-nuevo input{min-width:0;box-sizing:border-box;border-radius:9px;border:1px solid var(--cub-borde);padding:8px;background:var(--papel);color:var(--tinta);font:500 14px system-ui,sans-serif;color-scheme:var(--esquema)}' +
    '#ag-root .ag-nuevo .t{flex:1}' +
    '#ag-root .ag-nuevo .h{flex:0 0 96px}' +
    '#ag-root .ag-nuevo button{flex:0 0 40px;border-radius:9px;border:1px solid var(--cub-borde);color:#fff;background:var(--add);font-size:16px;padding:0}';
    document.head.appendChild(s);
  }

  /* =====================================================
     PÁGINAS
     ===================================================== */
  function boton(txt, titulo, fn) {
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = txt;
    b.title = titulo;
    b.addEventListener('click', function (e) { e.stopPropagation(); fn(); });
    return b;
  }

  function filaItem(x, etiqueta) {
    var f = document.createElement('div');
    f.className = 'ag-fila' + (x.hecho ? ' hecha' : '');
    var h = document.createElement('span'); h.className = 'ag-hora'; h.textContent = etiqueta;
    var t = document.createElement('span'); t.className = 'ag-txt'; t.textContent = x.texto;
    f.appendChild(h); f.appendChild(t);
    var A = ag();
    if (A && A.marcar && !x.hecho) f.appendChild(boton('✓', 'Hecho', function () { A.marcar(x.id); redibujar(); }));
    if (A && A.borrar) f.appendChild(boton('🗑', 'Borrar', function () { A.borrar(x.id); redibujar(); }));
    return f;
  }
  function seccion(txt) {
    var s = document.createElement('div'); s.className = 'ag-sec'; s.textContent = txt; return s;
  }
  function horaDe(ms) { var d = new Date(ms); return dos(d.getHours()) + ':' + dos(d.getMinutes()); }

  function crearPagina(dia) {
    var d = new Date(dia), hoy = hoyMs(), diff = difDias(dia, hoy);
    var pag = document.createElement('div');
    pag.className = 'ag-pag';

    var enc = document.createElement('div'); enc.className = 'ag-enc';
    var num = document.createElement('div'); num.className = 'ag-num'; num.textContent = d.getDate();
    var meta = document.createElement('div'); meta.className = 'ag-meta';
    var mes = document.createElement('div'); mes.className = 'ag-mes'; mes.textContent = MESES[d.getMonth()] + ' ' + d.getFullYear();
    var sem = document.createElement('div'); sem.className = 'ag-sem'; sem.textContent = mayus(DIAS[d.getDay()]);
    var rel = diff === 0 ? 'HOY' : diff === 1 ? 'MAÑANA' : diff === -1 ? 'AYER' : '';
    if (rel) { var r = document.createElement('span'); r.className = 'ag-rel'; r.textContent = rel; sem.appendChild(r); }
    meta.appendChild(mes); meta.appendChild(sem);
    enc.appendChild(num); enc.appendChild(meta);
    pag.appendChild(enc);

    var cont = document.createElement('div'); cont.className = 'ag-lista';
    var res = delDia(dia), total = 0;
    if (res.atrasados.length) {
      cont.appendChild(seccion('Quedó pendiente'));
      res.atrasados.forEach(function (x) {
        var dx = new Date(x.cuando);
        cont.appendChild(filaItem(x, dx.getDate() + ' ' + MESES_CORTO[dx.getMonth()]));
        total++;
      });
    }
    if (res.conHora.length) {
      if (res.atrasados.length) cont.appendChild(seccion('Hoy'));
      res.conHora.forEach(function (x) { cont.appendChild(filaItem(x, horaDe(x.cuando))); total++; });
    }
    if (res.sinHora.length) {
      cont.appendChild(seccion('Sin hora'));
      res.sinHora.forEach(function (x) { cont.appendChild(filaItem(x, '—')); total++; });
    }
    if (!total) {
      var v = document.createElement('div'); v.className = 'ag-vacio';
      v.textContent = diff < 0 ? 'Nada anotado este día.' : 'Nada anotado. Dile a Rocky: "agéndame a las 3 reunión".';
      cont.appendChild(v);
    }
    var A = ag();
    if (!A) {
      var w = document.createElement('div'); w.className = 'ag-aviso'; w.textContent = 'No encuentro agenda.js: cárgalo antes que este archivo.';
      cont.appendChild(w);
    } else if (!A.marcar || !A.borrar) {
      var w2 = document.createElement('div'); w2.className = 'ag-aviso'; w2.textContent = 'Para marcar o borrar desde aquí falta actualizar la última línea de agenda.js.';
      cont.appendChild(w2);
    }
    pag.appendChild(cont);
    return pag;
  }

  function actualizarNav() {
    if (btnHoy) btnHoy.textContent = diaVista === hoyMs() ? '📅 Hoy' : '↩ Volver a hoy';
  }

  function redibujar() {
    if (!escena || girando) return;
    var viejo = escena.querySelector('.ag-pag');
    var nueva = crearPagina(diaVista);
    var st = 0;
    if (viejo) { var sc = viejo.querySelector('.ag-lista'); if (sc) st = sc.scrollTop; escena.replaceChild(nueva, viejo); }
    else escena.appendChild(nueva);
    var nl = nueva.querySelector('.ag-lista');
    if (nl && st) nl.scrollTop = st;
    actualizarNav();
    actualizarInsignia();
  }

  /* ---------- Pasar la hoja ---------- */
  function irADia(nuevo, dir) {
    if (girando || nuevo === diaVista) return;
    if (!visible || !dir || !escena) { diaVista = nuevo; redibujar(); return; }
    girando = true;
    var viejo = escena.querySelector('.ag-pag');
    var nueva = crearPagina(nuevo);
    diaVista = nuevo;

    var hoja = document.createElement('div'); hoja.className = 'ag-hoja';
    var fr = document.createElement('div'); fr.className = 'ag-cara fr';
    var bk = document.createElement('div'); bk.className = 'ag-cara bk';
    hoja.appendChild(fr); hoja.appendChild(bk);
    var sombra = document.createElement('div'); sombra.className = 'ag-sombra';
    var destino;
    sonidoHoja();

    if (dir > 0) {
      // siguiente: la hoja de hoy se levanta hacia la izquierda y debajo aparece la nueva
      escena.insertBefore(nueva, viejo);
      fr.appendChild(viejo);
      hoja.style.transform = 'rotateY(0deg)';
      destino = 'rotateY(-180deg)';
    } else {
      // anterior: la hoja del día anterior vuelve desde la izquierda y tapa la actual
      fr.appendChild(nueva);
      hoja.style.transform = 'rotateY(-180deg)';
      destino = 'rotateY(0deg)';
    }
    escena.appendChild(sombra);
    escena.appendChild(hoja);
    void hoja.offsetWidth;                         // fuerza el cálculo para que la animación arranque
    hoja.style.transform = destino;

    var terminado = false;
    function fin() {
      if (terminado) return;
      terminado = true;
      if (dir < 0) { try { escena.replaceChild(nueva, viejo); } catch (e) {} }
      if (hoja.parentNode) hoja.parentNode.removeChild(hoja);
      if (sombra.parentNode) sombra.parentNode.removeChild(sombra);
      girando = false;
      redibujar();
    }
    hoja.addEventListener('transitionend', function (e) { if (e.propertyName === 'transform') fin(); });
    setTimeout(fin, 1100);
  }

  function siguiente() { irADia(masDias(diaVista, 1), 1); }
  function anterior() { irADia(masDias(diaVista, -1), -1); }
  function irAHoy() { var h = hoyMs(); if (h !== diaVista) irADia(h, h > diaVista ? 1 : -1); }

  /* =====================================================
     CONSTRUCCIÓN
     ===================================================== */
  function protegerToques(el) {
    ['pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchend', 'touchmove', 'mousedown', 'click'].forEach(function (ev) {
      el.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
  }

  function agregarManual() {
    var A = ag();
    var tx = (inTxt.value || '').trim();
    if (!tx) { inTxt.focus(); return; }
    if (!A) return;
    var d = new Date(diaVista), cuando = null;
    if (inHora.value) {
      var p = inHora.value.split(':');
      cuando = new Date(d.getFullYear(), d.getMonth(), d.getDate(), parseInt(p[0], 10), parseInt(p[1], 10)).getTime();
    } else if (diaVista !== hoyMs()) {
      cuando = new Date(d.getFullYear(), d.getMonth(), d.getDate(), HORA_POR_DEFECTO, 0).getTime();
    }
    A.anotar(mayus(tx), cuando);
    inTxt.value = '';
    inHora.value = '';
    redibujar();
  }

  function construir() {
    if (raiz) return;
    estilos();
    raiz = document.createElement('div');
    raiz.id = 'ag-root';
    raiz.innerHTML =
      '<div class="ag-marco">' +
        '<div class="ag-anillos"></div>' +
        '<div class="ag-cab"><span>📒 AGENDA</span></div>' +
        '<div class="ag-escena"></div>' +
        '<div class="ag-nav"></div>' +
        '<div class="ag-nuevo"></div>' +
      '</div>';
    document.body.appendChild(raiz);

    raiz.setAttribute('data-modelo', modelo);
    var cab = raiz.querySelector('.ag-cab');
    var x = boton('✕', 'Cerrar', cerrar); x.className = 'ag-x';
    var sel = document.createElement('div'); sel.className = 'ag-mod';
    MODELOS.forEach(function (m) {
      var b = document.createElement('button');
      b.type = 'button';
      b.title = m.n;
      b.setAttribute('data-m', m.id);
      b.style.background = m.sw;
      b.addEventListener('click', function (e) { e.stopPropagation(); aplicarModelo(m.id); });
      sel.appendChild(b);
    });
    cab.appendChild(sel);
    cab.appendChild(x);
    marcarModelo();

    escena = raiz.querySelector('.ag-escena');

    var nav = raiz.querySelector('.ag-nav');
    var bPrev = boton('◀', 'Día anterior', anterior); bPrev.className = 'f';
    btnHoy = boton('📅 Hoy', 'Ir a hoy', irAHoy); btnHoy.className = 'm';
    var bNext = boton('▶', 'Día siguiente', siguiente); bNext.className = 'f';
    nav.appendChild(bPrev); nav.appendChild(btnHoy); nav.appendChild(bNext);

    var nuevo = raiz.querySelector('.ag-nuevo');
    inTxt = document.createElement('input'); inTxt.type = 'text'; inTxt.className = 't'; inTxt.maxLength = 120; inTxt.placeholder = 'Nuevo: reunión...';
    inHora = document.createElement('input'); inHora.type = 'time'; inHora.className = 'h';
    inTxt.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); agregarManual(); } });
    nuevo.appendChild(inTxt); nuevo.appendChild(inHora);
    nuevo.appendChild(boton('➕', 'Agregar', agregarManual));

    // Deslizar el dedo para pasar la hoja
    var sx = 0, sy = 0, activo = false;
    escena.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; activo = true; });
    escena.addEventListener('pointerup', function (e) {
      if (!activo) return;
      activo = false;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) { if (dx < 0) siguiente(); else anterior(); }
    });
    escena.addEventListener('pointercancel', function () { activo = false; });

    protegerToques(raiz);
  }

  function marcarModelo() {
    if (!raiz) return;
    var bs = raiz.querySelectorAll('.ag-mod button');
    for (var i = 0; i < bs.length; i++) bs[i].classList.toggle('on', bs[i].getAttribute('data-m') === modelo);
  }
  function aplicarModelo(id) {
    if (!MODELOS.some(function (m) { return m.id === id; })) return false;
    modelo = id;
    try { localStorage.setItem(CLAVE_MODELO, id); } catch (e) {}
    if (raiz) raiz.setAttribute('data-modelo', id);
    marcarModelo();
    return true;
  }

  function abrir(dia) {
    construir();
    try { if (window.Calculadora && window.Calculadora.cerrar) window.Calculadora.cerrar(); } catch (e) {}
    girando = false;
    diaVista = (dia === undefined || dia === null) ? hoyMs() : dia;
    var viejo = escena.querySelector('.ag-hoja'); if (viejo) viejo.parentNode.removeChild(viejo);
    redibujar();
    raiz.classList.add('on');
    visible = true;
  }
  function cerrar() {
    if (!raiz) return;
    raiz.classList.remove('on');
    visible = false;
  }

  /* ---------- Icono y contador ---------- */
  function actualizarInsignia() {
    if (!insignia) return;
    var n = pendientesDeDia(hoyMs()).length;
    insignia.textContent = n > 99 ? '99+' : String(n);
    insignia.style.display = n > 0 ? 'block' : 'none';
  }
  function crearIcono() {
    if (document.getElementById('ag-ico')) return;
    estilos();
    ico = document.createElement('button');
    ico.id = 'ag-ico';
    ico.type = 'button';
    ico.title = 'Agenda diaria';
    ico.innerHTML = SVG_ICONO + '<span class="bd"></span>';
    insignia = ico.querySelector('.bd');
    ico.addEventListener('click', function (e) { e.stopPropagation(); if (visible) cerrar(); else abrir(); });
    ['pointerdown', 'touchstart', 'mousedown'].forEach(function (ev) {
      ico.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });
    document.body.appendChild(ico);
    actualizarInsignia();
  }

  // Revisa cada rato si cambió algo (por voz, por avisos, etc.) y refresca la hoja y el contador
  function vigilar() {
    var f = lista().map(function (x) { return [x.id, x.texto, x.cuando, x.hecho].join('|'); }).join(';') + '#' + hoyMs();
    if (f === firma) return;
    firma = f;
    actualizarInsignia();
    if (visible && !girando) redibujar();
  }

  /* =====================================================
     VOZ (se engancha a oyo() como agenda.js y los demás)
     Debe cargarse DESPUÉS de agenda.js y ANTES de escucha-siempre.js
     ===================================================== */
  function diaDeTexto(t) {
    var hoy = hoyMs();
    if (/\bpasado manana\b/.test(t)) return masDias(hoy, 2);
    if (/\bmanana\b/.test(t)) return masDias(hoy, 1);
    if (/\bayer\b/.test(t)) return masDias(hoy, -1);
    if (/\bhoy\b/.test(t)) return hoy;
    var m = /\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/.exec(t);
    if (m) {
      var idx = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'].indexOf(m[1]);
      var diff = (idx - new Date(hoy).getDay() + 7) % 7;
      if (diff === 0) diff = 7;
      return masDias(hoy, diff);
    }
    return null;
  }

  function resumenVoz(abriendo) {
    var cuando = nombreDia(diaVista);
    var pend = pendientesDeDia(diaVista);
    var pasado = diaVista < hoyMs();
    var ini = abriendo ? 'Aquí está tu agenda de ' + cuando + '.' : mayus(cuando) + '.';
    if (!pend.length) return ini + (pasado ? ' No hay nada pendiente.' : ' No tienes nada pendiente.');
    var cuenta = pend.length === 1 ? ' Tienes un pendiente.' : ' Tienes ' + pend.length + ' pendientes.';
    var primero = '';
    var A = ag();
    if (pend[0].cuando && A && A._cuandoTexto) primero = ' El primero es ' + pend[0].texto + ', ' + A._cuandoTexto(pend[0].cuando) + '.';
    return ini + cuenta + primero;
  }

  var RX_ANOTAR = /\b(recuerdame|recordarme|anota|anotame|apunta|apuntame|agendame|ponme un recordatorio|pon un recordatorio|nuevo pendiente|nuevo recordatorio)\b/;
  var RX_DIA = /\b(hoy|manana|pasado manana|ayer|lunes|martes|miercoles|jueves|viernes|sabado|domingo|semana|esta noche|esta tarde|esta manana|\d{1,2} de [a-z]+)\b/;
  var RX_REL = /\ben\s+(\d+|[a-z]+(?:\s+y\s+[a-z]+)?)\s+(minutos?|min|horas?|dias?|semanas?)\b|\ben\s+(media hora|una hora y media|un cuarto de hora)\b/;

  // Con la agenda abierta en otro día, "agéndame a las 3 reunión" se anota en ESE día
  function inyectarDia(texto) {
    if (!visible || diaVista === hoyMs()) return texto;
    var t = norm(texto);
    if (!RX_ANOTAR.test(t) || RX_DIA.test(t) || RX_REL.test(t)) return texto;
    var d = new Date(diaVista);
    return texto + ' el ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  }

  function interpretar(texto) {
    var t = norm(texto);
    if (!t) return null;

    if (/\bagenda\b/.test(t)) {
      if (/\b(pon|ponme|ponla|cambia|cambiala|usa|quiero|modelo|color)\b/.test(t)) {
        var mod = /\b(rosa|rosada|femenina|de nina|chica)\b/.test(t) ? 'rosa'
          : /\b(azul|oscura|noche|masculina|de nino|chico)\b/.test(t) ? 'azul'
          : /\b(neutra|neutro|clasica|clasico|normal|crema|cafe|marron)\b/.test(t) ? 'neutro' : null;
        if (mod) {
          aplicarModelo(mod);
          var nom = MODELOS.filter(function (m) { return m.id === mod; })[0].n;
          return { respuesta: 'Listo, agenda en modelo ' + nom.toLowerCase() + '.' };
        }
      }
      if (/\b(cierra|cerrar|guarda|oculta|esconde)\b/.test(t)) {
        cerrar();
        return { respuesta: 'Listo, cerré la agenda.' };
      }
      if (/\b(abre|abrir|abreme|muestra|muestrame|ensenia|ensename|ver|saca|despliega|desplega)\b/.test(t) &&
          !/\b(borra|elimina|vacia|limpia)\b/.test(t)) {
        var d = diaDeTexto(t);
        abrir(d === null ? undefined : d);
        return { respuesta: resumenVoz(true) };
      }
    }

    if (visible) {
      if (/\b(ve|ir|vamos|vuelve|volver|regresa|regresar|muestrame|ensename|abre)\b/.test(t)) {
        var dd = diaDeTexto(t);
        if (dd !== null) {
          if (dd !== diaVista) irADia(dd, dd > diaVista ? 1 : -1);
          return { respuesta: resumenVoz(false) };
        }
      }
      if (/\b(pasa|pasar|siguiente|proximo|proxima|adelante|avanza|voltea|voltear|gira)\b.*\b(hoja|pagina|dia)\b/.test(t)) {
        siguiente();
        return { respuesta: resumenVoz(false) };
      }
      if (/\b(anterior|atras|regresa|regresar|vuelve|volver|devuelve|devolver)\b.*\b(hoja|pagina|dia)\b/.test(t)) {
        anterior();
        return { respuesta: resumenVoz(false) };
      }
    }
    return null;
  }

  var vozConectada = false;
  function conectarVoz() {
    if (vozConectada || typeof oyo !== 'function') return;
    vozConectada = true;
    var anterior0 = oyo;
    oyo = function (texto) {
      var r = null, t2 = texto;
      try {
        var juego = window.escuchaSiempre && window.escuchaSiempre.juegoActivo && window.escuchaSiempre.juegoActivo();
        if (!juego || /agenda/i.test(texto)) r = interpretar(texto);
        if (!r && !juego) t2 = inyectarDia(texto);
      } catch (e) { r = null; t2 = texto; }
      if (!r) { anterior0(t2); return; }
      try { if (typeof atender === 'function') atender(); } catch (e) {}
      if (typeof hablar === 'function') hablar(r.respuesta);
    };
  }
  conectarVoz();
  window.addEventListener('load', conectarVoz);

  /* ---------- Inicio ---------- */
  function iniciar() {
    crearIcono();
    vigilar();
    setInterval(vigilar, 1500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();

  window.AgendaDiaria = {
    abrir: abrir,
    cerrar: cerrar,
    siguiente: siguiente,
    anterior: anterior,
    interpretar: interpretar,
    _prueba: { delDia: delDia, diaDeTexto: diaDeTexto, inyectarDia: inyectarDia, resumenVoz: resumenVoz, crearPagina: crearPagina,
               setDia: function (d) { diaVista = d; }, setVisible: function (v) { visible = v; } }
  };
})();
