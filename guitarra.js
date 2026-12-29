/* Guitarra de Rocky. Se abre con abrirGuitarra().
   Sonidos: tonejs-instruments (N. Brosowsky), licencia CC BY 3.0 */
(function () {
  const AL_AIRE = [40, 45, 50, 55, 59, 64];
  const MUESTRAS = { E2: 40, A2: 45, D3: 50, G3: 55, B3: 59, E4: 64, A4: 69 };
  // Traste de cada cuerda, de la más grave a la más aguda. x = no suena
  const ACORDES = { Libre: '000000', Do: 'x32010', Re: 'xx0232', Rem: 'xx0231', Mi: '022100', Mim: '022000', Fa: '133211', Sol: '320003', Lam: 'x02210' };
  // Melodías: una nota a la vez. Cada nota: [cuerda (0 = la más gruesa), traste, nombre]
  const NOTA = { G3: [3, 0, 'Sol'], A3: [3, 2, 'La'], B3: [4, 0, 'Si'], C4: [4, 1, 'Do'], D4: [4, 3, 'Re'],
    E4: [5, 0, 'Mi'], F4: [5, 1, 'Fa'], G4: [5, 3, 'Sol'], A4: [5, 5, 'La'] };
  const CANCIONES = {
    'Cumpleaños feliz': 'G3 G3 A3 G3 C4 B3 G3 G3 A3 G3 D4 C4 G3 G3 G4 E4 C4 B3 A3 F4 F4 E4 C4 D4 C4',
    'Estrellita': 'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4',
    'Himno a la alegría': 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4',
    'María tenía un corderito': 'E4 D4 C4 D4 E4 E4 E4 D4 D4 D4 E4 G4 G4 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4'
  };
  let ctx, salida, panel, acorde = 'Libre', cancion = null, paso = 0, buffers = {}, sonando = [], dedos = new Map();

  function iniciarAudio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createDynamicsCompressor();
      salida.connect(ctx.destination);
      Object.entries(MUESTRAS).forEach(async ([n, m]) => {
        try {
          const r = await fetch('guitarra/' + n + '.mp3');
          if (!r.ok) throw 0;
          buffers[m] = await ctx.decodeAudioData(await r.arrayBuffer());
        } catch (e) { aviso('Faltan sonidos: revisa la carpeta guitarra'); }
      });
    }
    ctx.resume();
  }

  const $ = s => panel.querySelector(s);
  const aviso = t => { $('#gu-aviso').textContent = t; };

  function apagar(c) {
    const n = sonando[c];
    if (!n) return;
    n.g.gain.setTargetAtTime(0, ctx.currentTime, 0.04);
    n.s.stop(ctx.currentTime + 0.3);
    sonando[c] = null;
  }

  function cuerda(c, traste = ACORDES[acorde][c]) {
    apagar(c);
    const el = panel.querySelectorAll('.cuerda')[c];
    if (traste !== 'x') {
      el.classList.add('on');
      setTimeout(() => el.classList.remove('on'), 150);
    }
    const claves = Object.keys(buffers).map(Number);
    if (traste === 'x' || !claves.length) return;
    const m = AL_AIRE[c] + Number(traste);
    const base = claves.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buffers[base];
    s.playbackRate.value = Math.pow(2, (m - base) / 12);
    g.gain.value = 0.7;
    s.connect(g); g.connect(salida); s.start();
    sonando[c] = { s, g };
  }

  function mover(e) {
    const d = dedos.get(e.pointerId);
    if (!d) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const zona = el && el.closest('.cuerda');
    const c = zona ? Number(zona.dataset.c) : null;
    if (c === null || c === d.ultima) return;
    // Si el dedo va muy rápido, también suenan las cuerdas que saltó
    if (d.ultima !== null) {
      const dir = c > d.ultima ? 1 : -1;
      for (let i = d.ultima + dir; i !== c + dir; i += dir) { cuerda(i); d.tocadas.add(i); }
    } else { cuerda(c); d.tocadas.add(c); }
    d.ultima = c;
  }

  function tocarNota(e) {
    const zona = e.target.closest('.cuerda');
    const [c, traste] = NOTA[cancion[paso]];
    if (!zona || Number(zona.dataset.c) !== c) return;
    cuerda(c, traste);
    paso++;
    if (paso < cancion.length) { marcar(); return; }
    cancion = null; marcar();
    $('select').value = '';
    premio();
    aviso('¡Muy bien! Terminaste ⭐⭐⭐');
    try { hablar('¡Muy bien! Terminaste la canción.'); } catch (err) {}
  }

  function marcar() {
    panel.querySelectorAll('[data-a]').forEach(x => x.classList.toggle('on', x.dataset.a === acorde));
    panel.querySelectorAll('.punto').forEach(x => x.remove());
    $('nav').style.display = cancion ? 'none' : '';
    const primera = [...ACORDES[acorde]].findIndex(t => t !== 'x');
    panel.querySelectorAll('.cuerda').forEach((el, c) => {
      el.classList.toggle('muda', !cancion && ACORDES[acorde][c] === 'x');
      el.classList.toggle('inicio', !cancion && c === primera);
      el.classList.toggle('apagada', !!cancion && c !== NOTA[cancion[paso]][0]);
    });
    if (!cancion) { aviso('Toca un acorde y desliza por las cuerdas verdes'); return; }
    const [c, traste, nombre] = NOTA[cancion[paso]];
    const p = document.createElement('span');
    p.className = 'punto';
    p.textContent = nombre;
    p.style.left = (traste ? 13 + traste * 14 : 12) + '%';
    panel.querySelectorAll('.cuerda')[c].appendChild(p);
    aviso((paso + 1) + ' de ' + cancion.length + ': toca el círculo ' + nombre + (traste ? ' (traste ' + traste + ')' : ' (cuerda al aire)'));
  }

  function premio() {
    const p = document.createElement('div');
    p.className = 'bien';
    p.textContent = '¡Bien! 🎉';
    $('#gu-cuerdas').appendChild(p);
    setTimeout(() => p.remove(), 700);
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
    sonando.forEach((n, c) => apagar(c));
    dedos.clear();
    panel.style.display = 'none';
    window.musicaAbierta = false; try { if (emo === 'nerd') cara('neutral'); } catch (err) {}
  }

  function crear() {
    const css = document.createElement('style');
    css.textContent = `
#gu{position:fixed;top:0;z-index:99999;transform-origin:0 0;box-sizing:border-box;background:#2b180d;color:#fbeedc;display:flex;flex-direction:column;font-family:system-ui,sans-serif;user-select:none;-webkit-user-select:none}
#gu header,#gu nav{display:flex;flex-wrap:wrap;gap:6px;padding:6px;align-items:center}
#gu nav button{flex:1}
#gu nav{margin-top:14px}
#gu button,#gu select{background:#4a2a1d;color:inherit;border:1px solid #b8863b;border-radius:8px;padding:8px 10px;font-size:15px}
#gu button.on{background:#b8863b;color:#24140f}
#gu button.guia{background:#3ecf8e;color:#24140f}
#gu-aviso{font-size:15px;font-weight:700;width:100%}
#gu-cuerdas{position:relative;flex:1;display:flex;flex-direction:column;min-height:0;touch-action:none;background:linear-gradient(90deg,#8a4f22,#c98a45,#8a4f22)}
#gu .cuerda{flex:1;display:flex;align-items:center}
#gu .cuerda i{width:100%;background:#eee3c8;box-shadow:0 3px 3px #0007}
#gu .cuerda.on i{background:#fff;box-shadow:0 0 10px 3px #fff6c0}
#gu .cuerda{position:relative}
#gu .cuerda i{background:#3ecf8e}
#gu .cuerda.muda i{background:#eee3c8;opacity:.3}
#gu .cuerda.muda::after{content:'✕';position:absolute;left:10px;font-size:22px;font-weight:700;color:#fff}
#gu .cuerda.inicio::before{content:'Empieza aquí ↓';position:absolute;left:8px;z-index:1;background:#3ecf8e;color:#10261a;border-radius:6px;padding:1px 8px;font-size:13px;font-weight:700}
#gu .cuerda.apagada i{background:#eee3c8;opacity:.3}
#gu .punto{position:absolute;top:50%;transform:translate(-50%,-50%);z-index:2;width:46px;height:46px;border-radius:50%;background:#3ecf8e;color:#10261a;border:3px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:15px}
#gu .traste{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:linear-gradient(90deg,#777,#eee,#777);pointer-events:none}
#gu .traste.cejuela{width:9px;margin-left:-5px;background:#f6ead0}
#gu small{position:absolute;bottom:0;transform:translateX(-50%);z-index:3;font-size:12px;background:#2b180dcc;border-radius:4px;padding:0 5px;pointer-events:none}
#gu .bien{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:54px;font-weight:700;text-shadow:0 2px 8px #000;pointer-events:none}`;
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.id = 'gu';
    panel.innerHTML = `<header><button id="gu-salir">Volver</button><button id="gu-cred">Créditos</button><button id="gu-piano">Piano</button><button id="gu-bateria">Batería</button>
<select><option value="">Tocar libre</option>${Object.keys(CANCIONES).map(n => `<option>${n}</option>`).join('')}</select>
<span id="gu-aviso">Elige un acorde y desliza el dedo</span></header>
<div id="gu-cuerdas">${AL_AIRE.map((m, c) => `<div class="cuerda" data-c="${c}"><i style="height:${7 - c}px"></i></div>`).join('')}</div>
<nav>${Object.keys(ACORDES).map(a => `<button data-a="${a}">${a}</button>`).join('')}</nav>`;
    document.body.appendChild(panel);

    const caja = $('#gu-cuerdas');
    // Cejuela en 20% y un traste cada 14%, con su número
    for (let t = 0; t <= 5; t++) {
      const linea = document.createElement('div');
      linea.className = t ? 'traste' : 'traste cejuela';
      linea.style.left = (20 + t * 14) + '%';
      caja.prepend(linea);
      const num = document.createElement('small');
      num.textContent = t ? t : 'Al aire';
      num.style.left = (t ? 13 + t * 14 : 12) + '%';
      caja.appendChild(num);
    }
    caja.addEventListener('pointerdown', e => {
      e.preventDefault(); iniciarAudio();
      if (e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
      if (cancion) { tocarNota(e); return; }
      dedos.set(e.pointerId, { ultima: null, tocadas: new Set(), contado: false });
      mover(e);
    });
    caja.addEventListener('pointermove', mover);
    ['pointerup', 'pointercancel'].forEach(t => panel.addEventListener(t, e => dedos.delete(e.pointerId)));
    // Los toques se quedan aquí y no llegan a Rocky
    ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click', 'dblclick']
      .forEach(t => panel.addEventListener(t, e => e.stopPropagation()));
    $('nav').addEventListener('pointerdown', e => {
      const b = e.target.closest('[data-a]');
      if (b) { iniciarAudio(); acorde = b.dataset.a; marcar(); }
    });
    $('#gu-salir').onclick = cerrar;
    $('#gu-bateria').onclick = () => { cerrar(); if (window.abrirBateria) window.abrirBateria(); };
    $('#gu-piano').onclick = () => { cerrar(); if (window.abrirPiano) window.abrirPiano(); };
    $('select').onchange = e => {
      iniciarAudio();
      cancion = CANCIONES[e.target.value] ? CANCIONES[e.target.value].split(' ') : null;
      paso = 0; marcar();
    };
    marcar();
  }

  window.abrirGuitarra = function () {
    if (!panel) crear();
    panel.style.display = 'flex';
    acorde = 'Libre';
    marcar();
    window.musicaAbierta = true;
    acomodar(); iniciarAudio();
  };
  window.addEventListener('resize', acomodar);

  // Créditos de los sonidos
  function creditos() {
    const c = document.createElement('div');
    c.style.cssText = 'position:absolute;inset:0;z-index:5;background:#24140f;color:#fbeedc;overflow:auto;padding:20px;font-size:15px;line-height:1.6';
    const lic = '<a style="color:#f0cd85" target="_blank" href="https://creativecommons.org/licenses/by/3.0/deed.es">CC BY 3.0</a>';
    const ver = u => '<a style="color:#f0cd85" target="_blank" href="' + u + '">Ver fuente</a>';
    c.innerHTML = '<h3>Créditos de los sonidos</h3>' +
      '<p>Piano: Salamander Grand Piano, de Alexander Holm. Licencia ' + lic + '. ' + ver('https://github.com/Tonejs/audio/tree/master/salamander') + '</p>' +
      '<p>Guitarra: tonejs-instruments, recopilación de N. Brosowsky. Licencia ' + lic + '. ' + ver('https://github.com/nbrosowsky/tonejs-instruments') + '</p>' +
      '<p>En la app se cambia el tono de las grabaciones para obtener otras notas.</p>';
    const b = document.createElement('button');
    b.textContent = 'Cerrar';
    b.onclick = e => { e.stopPropagation(); c.remove(); };
    c.appendChild(b);
    panel.appendChild(c);
  }
  document.addEventListener('click', e => { if (e.target.id === 'gu-cred') creditos(); }, true);

  const abierto = () => panel && panel.style.display !== 'none';
  // Con la guitarra abierta, Rocky solo atiende "salir" o "cerrar", y no se duerme
  if (typeof oyo === 'function') {
    const oyoSinGuitarra = oyo;
    oyo = function (texto) {
      if (!abierto()) return oyoSinGuitarra(texto);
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
