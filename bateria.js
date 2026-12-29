/* Bateria de Rocky. Se abre con abrirBateria().
   Sonidos: VCSL (Versilian Community Sample Library), dominio publico CC0 */
(function () {
  // nombre: [texto, izquierda %, arriba %, tamaño %]
  const PIEZAS = {
    platillo: ['Platillo', 3, 2, 22], tom1: ['Tom 1', 30, 4, 18], tom2: ['Tom 2', 52, 4, 18], abierto: ['Hi-hat abierto', 76, 2, 20],
    hihat: ['Hi-hat', 3, 52, 21], caja: ['Caja', 27, 50, 21], bombo: ['Bombo', 52, 48, 24]
  };
  // Cada paso puede tener varias piezas juntas (separadas por +)
  const RITMOS = {
    'Bombo y caja': 'bombo caja bombo caja bombo caja bombo caja',
    'Rock básico': 'hihat+bombo hihat hihat+caja hihat hihat+bombo hihat hihat+caja hihat',
    'Paseo por los toms': 'caja caja tom1 tom1 tom2 tom2 bombo+platillo'
  };
  let ctx, salida, panel, ritmo = null, pasos = [], paso = 0, dadas = new Set(), buffers = {}, relojes = [];
  const $ = s => panel.querySelector(s);
  const aviso = t => { $('#ba-aviso').textContent = t; };

  function iniciarAudio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createDynamicsCompressor();
      salida.connect(ctx.destination);
      Object.keys(PIEZAS).forEach(async n => {
        try {
          const r = await fetch('bateria/' + n + '.mp3');
          if (!r.ok) throw 0;
          buffers[n] = await ctx.decodeAudioData(await r.arrayBuffer());
        } catch (e) { aviso('Faltan sonidos: revisa la carpeta bateria'); }
      });
    }
    ctx.resume();
  }

  function sonar(n) {
    const el = $('[data-p="' + n + '"]');
    el.classList.add('on');
    setTimeout(() => el.classList.remove('on'), 130);
    if (!buffers[n]) return;
    const s = ctx.createBufferSource();
    s.buffer = buffers[n];
    s.connect(salida);
    s.start();
  }

  function marcar() {
    panel.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
    if (!ritmo) return;
    pasos[paso].forEach(n => { if (!dadas.has(n)) $('[data-p="' + n + '"]').classList.add('guia'); });
    aviso((paso + 1) + ' de ' + pasos.length + ': toca ' + pasos[paso].map(n => PIEZAS[n][0]).join(' y ') + (pasos[paso].length > 1 ? ' a la vez' : ''));
  }

  function golpear(n) {
    pararDemo();
    sonar(n);
    if (!ritmo || !pasos[paso].includes(n)) return;
    dadas.add(n);
    if (dadas.size < pasos[paso].length) { marcar(); return; }
    dadas.clear();
    paso++;
    panel.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
    if (paso < pasos.length) { setTimeout(() => { if (ritmo) marcar(); }, 100); return; }
    ritmo = null;
    $('select').value = '';
    aviso('¡Muy bien! Terminaste ⭐⭐⭐');
    try { hablar('¡Muy bien! Terminaste el ritmo.'); } catch (e) {}
  }

  function pararDemo() { relojes.forEach(clearTimeout); relojes = []; }
  function escuchar() {
    pararDemo();
    if (!ritmo) { aviso('Primero elige un ritmo'); return; }
    pasos.forEach((p, i) => relojes.push(setTimeout(() => p.forEach(sonar), i * 400)));
  }

  function empezar(nombre) {
    pararDemo(); dadas.clear(); paso = 0;
    ritmo = RITMOS[nombre] || null;
    pasos = ritmo ? ritmo.split(' ').map(p => p.split('+')) : [];
    marcar();
    if (!ritmo) aviso('Toca los tambores');
  }

  function acomodar() {
    if (!panel) return;
    const w = window.innerWidth, h = window.innerHeight, v = h > w;
    Object.assign(panel.style, {
      width: (v ? h : w) + 'px', height: (v ? w : h) + 'px',
      left: (v ? w : 0) + 'px', transform: v ? 'rotate(90deg)' : 'none'
    });
  }

  function cerrar() {
    pararDemo();
    panel.style.display = 'none';
    window.musicaAbierta = false;
    try { if (emo === 'nerd') cara('neutral'); } catch (e) {}
  }

  function crear() {
    const css = document.createElement('style');
    css.textContent = `
#ba{position:fixed;top:0;z-index:99999;transform-origin:0 0;box-sizing:border-box;background:#161b2c;color:#fbeedc;display:flex;flex-direction:column;font-family:system-ui,sans-serif;user-select:none;-webkit-user-select:none}
#ba header{display:flex;flex-wrap:wrap;gap:6px;padding:6px;align-items:center}
#ba button,#ba select{background:#2c3556;color:inherit;border:1px solid #8ea0e0;border-radius:8px;padding:8px 10px;font-size:15px}
#ba-aviso{font-size:15px;font-weight:700;width:100%}
#ba-set{position:relative;flex:1;min-height:0;touch-action:none}
#ba-set button{position:absolute;aspect-ratio:1;max-height:48%;border-radius:50%;border:8px solid #b3263a;background:#eee8da;color:#222;font-weight:700;padding:2px}
#ba-set button.metal{background:#d9b24a;border-color:#a8842c}
#ba-set button.guia{background:#3ecf8e;border-color:#fff}
#ba-set button.on{transform:scale(.92);filter:brightness(1.3)}`;
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.id = 'ba';
    panel.innerHTML = `<header><button id="ba-salir">Volver</button><button id="ba-piano">Piano</button><button id="ba-guitarra">Guitarra</button>
<select><option value="">Tocar libre</option>${Object.keys(RITMOS).map(n => `<option>${n}</option>`).join('')}</select>
<button id="ba-oir">▶ Escuchar</button><span id="ba-aviso">Toca los tambores</span></header>
<div id="ba-set">${Object.entries(PIEZAS).map(([n, [t, x, y, d]]) => `<button data-p="${n}" class="${/plat|hat|abierto/.test(n) ? 'metal' : ''}" style="left:${x}%;top:${y}%;width:${d}%">${t}</button>`).join('')}</div>`;
    document.body.appendChild(panel);
    $('#ba-set').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      e.preventDefault(); iniciarAudio(); golpear(b.dataset.p);
    });
    // Los toques se quedan aquí y no llegan a Rocky
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'dblclick']
      .forEach(t => panel.addEventListener(t, e => e.stopPropagation()));
    $('#ba-salir').onclick = cerrar;
    $('#ba-piano').onclick = () => { cerrar(); if (window.abrirPiano) window.abrirPiano(); };
    $('#ba-guitarra').onclick = () => { cerrar(); if (window.abrirGuitarra) window.abrirGuitarra(); };
    $('#ba-oir').onclick = () => { iniciarAudio(); escuchar(); };
    $('select').onchange = e => { iniciarAudio(); empezar(e.target.value); };
  }

  window.abrirBateria = function () {
    if (!panel) crear();
    panel.style.display = 'flex';
    window.musicaAbierta = true;
    acomodar(); iniciarAudio();
  };
  window.addEventListener('resize', acomodar);

  const abierto = () => panel && panel.style.display !== 'none';
  if (typeof oyo === 'function') {
    const oyoSinBateria = oyo;
    oyo = function (texto) {
      if (!abierto()) return oyoSinBateria(texto);
      if (/^\s*(salir|cerrar)\s*$/i.test(texto)) cerrar();
    };
  }
  setInterval(() => {
    if (!abierto()) return;
    try { if (['neutral', 'aburrido', 'sueno', 'dormir'].includes(emo)) cara('nerd'); } catch (e) {}
    try { pararRonquido(); } catch (e) {}
    try { if (window.relojNoche.activo()) window.relojNoche.cerrar(); } catch (e) {}
  }, 1000);
})();
