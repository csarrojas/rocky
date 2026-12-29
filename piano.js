/* Musica de Rocky: piano y organo. Se abre con abrirPiano().
   Piano: Salamander Grand Piano, Alexander Holm, licencia CC BY 3.0 */
(function () {
  const NOTAS = ['C','Cs','D','Ds','E','F','Fs','G','Gs','A','As','B'];
  const NOMBRES = ['Do','','Re','','Mi','Fa','','Sol','','La','','Si'];
  const MUESTRAS = ['C3','Ds3','Fs3','A3','C4','Ds4','Fs4','A4','C5','Ds5','Fs5','A5','C6'];
  const midi = n => NOTAS.indexOf(n.slice(0,-1)) + 12 * (+n.slice(-1) + 1);
  let ctx, salida, buffers = {}, activas = new Map(), dedos = new Map();
  let octava = 4, instrumento = 'piano', pedal = false, panel;

  function iniciarAudio() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createDynamicsCompressor();
      salida.connect(ctx.destination);
      MUESTRAS.forEach(async n => {
        try {
          const r = await fetch('musica/' + n + '.mp3');
          if (!r.ok) throw 0;
          buffers[midi(n)] = await ctx.decodeAudioData(await r.arrayBuffer());
        } catch (e) { aviso('Faltan sonidos: revisa la carpeta musica'); }
      });
    }
    ctx.resume();
  }

  function sonar(m) {
    detener(m, true);
    const g = ctx.createGain(), fuentes = [];
    g.connect(salida);
    if (instrumento === 'piano') {
      const claves = Object.keys(buffers).map(Number);
      if (!claves.length) return;
      const base = claves.reduce((a, b) => Math.abs(b - m) < Math.abs(a - m) ? b : a);
      const s = ctx.createBufferSource();
      s.buffer = buffers[base];
      s.playbackRate.value = Math.pow(2, (m - base) / 12);
      g.gain.value = 0.9;
      s.connect(g); s.start(); fuentes.push(s);
    } else {
      const f = 440 * Math.pow(2, (m - 69) / 12);
      [[1, .18], [2, .1], [3, .06], [4, .04]].forEach(([k, v]) => {
        const o = ctx.createOscillator(), h = ctx.createGain();
        o.frequency.value = f * k; h.gain.value = v;
        o.connect(h); h.connect(g); o.start(); fuentes.push(o);
      });
      g.gain.setValueAtTime(0, ctx.currentTime);
      g.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.02);
    }
    activas.set(m, { g, fuentes, suelta: false });
  }

  function detener(m, forzar) {
    const n = activas.get(m);
    if (!n) return;
    if (!forzar && pedal && instrumento === 'piano') { n.suelta = true; return; }
    const t = ctx.currentTime;
    n.g.gain.setTargetAtTime(0, t, instrumento === 'piano' ? 0.09 : 0.03);
    n.fuentes.forEach(s => s.stop(t + 0.6));
    activas.delete(m);
  }

  const tecla = m => panel.querySelector('[data-m="' + m + '"]');
  function aviso(t) { panel.querySelector('#mu-aviso').textContent = t; }

  function bajar(id, x, y) {
    const el = document.elementFromPoint(x, y);
    const m = el && el.dataset.m ? +el.dataset.m : null;
    const antes = dedos.get(id);
    if (antes === m) return;
    dedos.set(id, m);
    if (antes) soltarNota(antes);
    if (m) { sonar(m); el.classList.add('on'); revisar(m); }
  }
  function soltarNota(m) {
    if ([...dedos.values()].includes(m)) return;
    detener(m);
    const el = tecla(m); if (el) el.classList.remove('on');
  }
  function levantar(e) {
    if (!dedos.has(e.pointerId)) return;
    const m = dedos.get(e.pointerId);
    dedos.delete(e.pointerId);
    if (m) soltarNota(m);
  }
  function callar() {
    dedos.clear();
    [...activas.keys()].forEach(m => detener(m, true));
    panel.querySelectorAll('.on[data-m]').forEach(e => e.classList.remove('on'));
  }

  const CANCIONES = {
    'Estrellita': 'C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4 G4 G4 F4 F4 E4 E4 D4 G4 G4 F4 F4 E4 E4 D4 C4 C4 G4 G4 A4 A4 G4 F4 F4 E4 E4 D4 D4 C4',
    'Himno a la alegría': 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4 D4 D4 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4 C4 C4',
    'Cumpleaños feliz': 'C4 C4 D4 C4 F4 E4 C4 C4 D4 C4 G4 F4 C4 C4 C5 A4 F4 E4 D4 As4 As4 A4 F4 G4 F4',
    'María tenía un corderito': 'E4 D4 C4 D4 E4 E4 E4 D4 D4 D4 E4 G4 G4 E4 D4 C4 D4 E4 E4 E4 E4 D4 D4 E4 D4 C4',
    'Martinillo': 'F4 G4 A4 F4 F4 G4 A4 F4 A4 As4 C5 A4 As4 C5 C5 D5 C5 As4 A4 F4 C5 D5 C5 As4 A4 F4 F4 C4 F4 F4 C4 F4'
  };
  let leccion = null, paso = 0, fallos = 0;

  function marcar() {
    panel.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
    if (leccion && leccion[paso]) tecla(leccion[paso]).classList.add('guia');
  }
  function empezar(nombre) {
    callar();
    leccion = CANCIONES[nombre] ? CANCIONES[nombre].split(' ').map(midi) : null;
    paso = 0; fallos = 0; octava = 4;
    dibujar();
    aviso(leccion ? 'Toca la tecla verde' : '');
  }
  function revisar(m) {
    if (!leccion) return;
    if (m !== leccion[paso]) { fallos++; return; }
    paso++;
    if (paso < leccion.length) {
      aviso(paso + ' de ' + leccion.length);
      // Si la nota se repite, se apaga un instante para que se note
      panel.querySelectorAll('.guia').forEach(e => e.classList.remove('guia'));
      setTimeout(marcar, 120);
      return;
    }
    const estrellas = fallos <= 2 ? 3 : fallos <= 6 ? 2 : 1;
    leccion = null; marcar();
    panel.querySelector('#mu-cancion').value = '';
    aviso('¡Muy bien! ' + '⭐'.repeat(estrellas));
    try { hablar('¡Muy bien! Terminaste la canción.'); } catch (e) {}
  }

  function dibujar() {
    const caja = panel.querySelector('#mu-teclas');
    let html = '', blancas = 0;
    const inicio = 12 * (octava + 1);
    for (let i = 0; i <= 16; i++) {
      const negra = !NOMBRES[i % 12];
      if (negra) html += `<div class="negra" data-m="${inicio + i}" style="left:${blancas * 10}%"></div>`;
      else { html += `<div class="blanca" data-m="${inicio + i}">${NOMBRES[i % 12]}${i % 12 ? '' : octava}</div>`; blancas++; }
    }
    caja.innerHTML = html;
    marcar();
  }

  function crear() {
    const css = document.createElement('style');
    css.textContent = `
#mu{position:fixed;inset:0;z-index:99999;background:#24140f;color:#fbeedc;display:flex;flex-direction:column;font-family:system-ui,sans-serif;user-select:none;-webkit-user-select:none;box-sizing:border-box}
#mu header{display:flex;flex-wrap:wrap;gap:8px;padding:8px;align-items:center}
#mu button{background:#4a2a1d;color:inherit;border:1px solid #b8863b;border-radius:8px;padding:8px 12px;font-size:15px}
#mu button.on{background:#b8863b;color:#24140f}
#mu-aviso{font-size:13px}
#mu-teclas{position:relative;flex:1;display:flex;min-height:0;touch-action:none;border-top:8px solid #8c1f28}
#mu .blanca{flex:1;background:#fffaf0;color:#6b5a4a;border:1px solid #24140f;border-radius:0 0 8px 8px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:10px}
#mu .negra{position:absolute;top:0;width:6.4%;height:58%;transform:translateX(-50%);background:#17100d;border-radius:0 0 6px 6px;z-index:1}
#mu .blanca.on{background:#f0cd85}
#mu .negra.on{background:#b8863b}
#mu .blanca.guia,#mu .negra.guia{background:#3ecf8e}
#mu select{background:#4a2a1d;color:inherit;border:1px solid #b8863b;border-radius:8px;padding:8px;font-size:15px}`;
    document.head.appendChild(css);
    panel = document.createElement('div');
    panel.id = 'mu';
    panel.innerHTML = `<header>
<button id="mu-salir">Volver</button><button id="mu-cred">Créditos</button>
<button data-i="piano" class="on">Piano</button>
<button data-i="organo">Órgano</button>
<button id="mu-guitarra">Guitarra</button>
<button id="mu-bateria">Batería</button>
<button id="mu-menos">Más grave</button>
<button id="mu-mas">Más agudo</button>
<button id="mu-pedal">Pedal</button>
<select id="mu-cancion"><option value="">Tocar libre</option>${Object.keys(CANCIONES).map(n => `<option value="${n}">${n}</option>`).join('')}</select>
<span id="mu-aviso"></span>
</header><div id="mu-teclas"></div>`;
    document.body.appendChild(panel);
    const caja = panel.querySelector('#mu-teclas');
    caja.addEventListener('pointerdown', e => {
      e.preventDefault(); iniciarAudio();
      if (e.target.hasPointerCapture(e.pointerId)) e.target.releasePointerCapture(e.pointerId);
      bajar(e.pointerId, e.clientX, e.clientY);
    });
    caja.addEventListener('pointermove', e => { if (dedos.has(e.pointerId)) bajar(e.pointerId, e.clientX, e.clientY); });
    caja.addEventListener('contextmenu', e => e.preventDefault());
    panel.addEventListener('pointerup', levantar);
    panel.addEventListener('pointercancel', levantar);
    ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','mousedown','mouseup','click','dblclick']
      .forEach(t => panel.addEventListener(t, e => e.stopPropagation()));
    document.addEventListener('visibilitychange', () => { if (document.hidden) callar(); });
    panel.querySelector('header').addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      iniciarAudio(); callar();
      if (b.id === 'mu-cred') return;
      if (b.id === 'mu-bateria') {
        if (window.abrirBateria) { panel.style.display = 'none'; window.abrirBateria(); }
        else aviso('Falta cargar bateria.js');
        return;
      }
      if (b.id === 'mu-guitarra') {
        if (window.abrirGuitarra) { panel.style.display = 'none'; window.abrirGuitarra(); }
        else aviso('Falta cargar guitarra.js');
        return;
      }
      if (b.dataset.i) {
        instrumento = b.dataset.i;
        panel.querySelectorAll('[data-i]').forEach(x => x.classList.toggle('on', x === b));
      } else if (b.id === 'mu-pedal') { pedal = !pedal; b.classList.toggle('on', pedal); }
      else if (b.id === 'mu-salir') { panel.style.display = 'none'; window.musicaAbierta = false; try { if (emo === 'nerd') cara('neutral'); } catch (err) {} window.dispatchEvent(new Event('musica:cerrada')); }
      else {
        octava = Math.max(3, Math.min(5, octava + (b.id === 'mu-mas' ? 1 : -1)));
        leccion = null;
        panel.querySelector('#mu-cancion').value = '';
        dibujar();
        aviso('Teclado ' + ['grave', 'medio', 'agudo'][octava - 3]);
      }
    });
    panel.querySelector('#mu-cancion').addEventListener('change', e => { iniciarAudio(); empezar(e.target.value); });
    dibujar();
  }

  function acomodar() {
    if (!panel) return;
    const w = window.innerWidth, h = window.innerHeight, vertical = h > w;
    Object.assign(panel.style, {
      right: 'auto', bottom: 'auto', transformOrigin: '0 0',
      width: (vertical ? h : w) + 'px',
      height: (vertical ? w : h) + 'px',
      left: (vertical ? w : 0) + 'px',
      transform: vertical ? 'rotate(90deg)' : 'none'
    });
  }
  window.addEventListener('resize', () => { if (panel) { callar(); acomodar(); } });

  window.abrirPiano = function () {
    window.musicaAbierta = true;
    if (!panel) crear();
    panel.style.display = 'flex';
    acomodar();
    iniciarAudio();
    window.dispatchEvent(new Event('musica:abierta'));
  };

  // Menú Recursos, dentro de Relax
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Relax', '🎹 instrumentos', () => {
      try { window.musica.detener(); } catch (e) {}
      window.abrirPiano();
    });
  }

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
  document.addEventListener('click', e => { if (e.target.id === 'mu-cred') creditos(); }, true);

  const abierto = () => panel && panel.style.display !== 'none';

  // Con Instrumentos abierto, Rocky solo atiende "salir" o "cerrar"
  if (typeof oyo === 'function') {
    const oyoSinPiano = oyo;
    oyo = function (texto) {
      if (!abierto()) return oyoSinPiano(texto);
      if (/^\s*(salir|cerrar)\s*$/i.test(texto)) panel.querySelector('#mu-salir').click();
    };
  }

  // Tampoco se duerme ni ronca mientras tocas
  setInterval(() => {
    if (!abierto()) return;
    try { if (['neutral', 'aburrido', 'sueno', 'dormir'].includes(emo)) cara('nerd'); } catch (e) {}
    try { pararRonquido(); } catch (e) {}
    try { if (window.relojNoche.activo()) window.relojNoche.cerrar(); } catch (e) {}
  }, 1000);
})();
