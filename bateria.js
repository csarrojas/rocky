/* Bateria de Rocky. Se abre con abrirBateria().
   Sonidos: VCSL (Versilian Community Sample Library), dominio publico CC0 */
(function () {
  // nombre: [texto, x, y, radio, tipo] en un dibujo de 1000 x 600
  const PIEZAS = {
    tom1: ['Tom 1', 385, 215, 105, 'tambor'], tom2: ['Tom 2', 615, 215, 105, 'tambor'],
    hihat: ['Hi-hat', 135, 250, 125, 'plato'], platillo: ['Platillo', 865, 180, 130, 'plato'],
    caja: ['Caja', 275, 450, 125, 'tambor'], tom3: ['Tom de piso', 750, 440, 145, 'tambor'],
    bombo: ['Bombo', 505, 460, 95, 'bombo'], abierto: ['Abierto', 100, 75, 68, 'plato']
  };
  function dibujo(n, [t, x, y, r, tipo]) {
    const c = (rr, extra) => `<circle cx="${x}" cy="${y}" r="${rr}" ${extra}/>`;
    let d;
    if (tipo === 'plato') d = c(r, 'class="piel" fill="url(#oro)" stroke="#8a6a1c" stroke-width="3"') +
      c(r * .7, 'fill="none" stroke="#fff6" stroke-width="3"') + c(r * .2, 'fill="#e8c766" stroke="#8a6a1c" stroke-width="3"');
    else if (tipo === 'tambor') d = c(r, 'fill="#c3202f"') + c(r - 9, 'fill="#d9dde3"') + c(r - 18, 'class="piel" fill="#f4f0e4"');
    else d = `<rect x="${x - 70}" y="${y - 90}" width="140" height="200" rx="22" class="piel" fill="#2f7d4f"/>
      <rect x="${x - 28}" y="${y - 60}" width="56" height="140" rx="10" fill="#cfd4da"/>`;
    const palos = n === 'caja' ? `<path d="M200 420L360 500M205 470L355 525" stroke="#d9a866" stroke-width="12" stroke-linecap="round"/>` : '';
    const ty = tipo === 'plato' ? y + r * .55 : tipo === 'bombo' ? y + 100 : y - r * .3;
    return `<g data-p="${n}">${d}${palos}<text x="${x}" y="${ty}">${t}</text></g>`;
  }
  // Cada paso puede tener varias piezas juntas (separadas por +)
  const RITMOS = {
    'Bombo y caja': 'bombo caja bombo caja bombo caja bombo caja',
    'Rock básico': 'hihat+bombo hihat hihat+caja hihat hihat+bombo hihat hihat+caja hihat',
    'Paseo por los toms': 'caja caja tom1 tom1 tom2 tom2 tom3 tom3 bombo+platillo'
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
          const r = await fetch('bateria/' + (n === 'tom3' ? 'tom2' : n) + '.mp3');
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
    if (n === 'tom3') s.playbackRate.value = 0.75;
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
#ba-set svg{width:100%;height:100%}
#ba-set g{cursor:pointer;transform-box:fill-box;transform-origin:center}
#ba-set text{font:700 26px system-ui,sans-serif;fill:#1b1b1b;text-anchor:middle;pointer-events:none}
#ba-set g.guia .piel{fill:#3ecf8e;stroke:#fff;stroke-width:8}
#ba-set g.on{transform:scale(.94);filter:brightness(1.25)}`;
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.id = 'ba';
    panel.innerHTML = `<header><button id="ba-salir">Volver</button><button id="ba-piano">Piano</button><button id="ba-guitarra">Guitarra</button>
<select><option value="">Tocar libre</option>${Object.keys(RITMOS).map(n => `<option>${n}</option>`).join('')}</select>
<button id="ba-oir">▶ Escuchar</button><span id="ba-aviso">Toca los tambores</span></header>
<div id="ba-set"><svg viewBox="0 0 1000 600"><defs><radialGradient id="oro"><stop offset="0" stop-color="#fbe7a1"/><stop offset="1" stop-color="#c2962f"/></radialGradient></defs>
<rect x="340" y="90" width="320" height="270" rx="28" fill="#a81825" stroke="#d9dde3" stroke-width="14"/>
${Object.entries(PIEZAS).map(([n, p]) => dibujo(n, p)).join('')}</svg></div>`;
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
