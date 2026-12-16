// ===== RELOJ NOCHE / DESPERTADOR =====
// Cargar DESPUÉS de tiempo.js (por ejemplo, después de ojos.js).
// Aparece unos minutos después de que Rocky se duerme, o al instante desde 🕒 reloj → "Reloj de noche".
// Toca la pantalla mientras se ve la hora para abrir los controles.
(() => {
  const CLAVE = 'rocky_reloj_noche_v2';
  const COLORES = { rojo: '#d54b37', ambar: '#e8992e', azul: '#5aa9e6', blanco: '#e8e8e8' };
  const BRILLOS = [['auto', 'Auto'], [1, '100%'], [0.6, '60%'], [0.35, '35%'], [0.15, '15%']];
  const ESPERAS = [0, 1, 3, 5, 10];          // minutos dormido antes de mostrar el reloj
  const face = document.getElementById('face');
  if (!face) return;

  const cfg = { estilo: 'segmentos', color: 'rojo', brillo: 'auto', espera: 3, h24: true, seg: true, fecha: false };
  try { Object.assign(cfg, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(cfg)); } catch (e) {} };

  const css = document.createElement('style');
  css.textContent = `
    #rn{position:fixed;inset:0;z-index:1000;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;
      opacity:0;visibility:hidden;transition:opacity 1.2s,visibility 1.2s;font:600 14px system-ui,sans-serif;color:var(--c);
      user-select:none;-webkit-tap-highlight-color:transparent}
    #rn.on{opacity:1;visibility:visible}
    #rn .vista{display:flex;flex-direction:column;align-items:center;width:100%;transition:translate 3s}
    #rn svg{width:96vw;max-height:80vh;fill:var(--c)}
    #rn .info{font-size:max(15px,5vmin);letter-spacing:.06em;margin-top:2vmin;text-align:center;opacity:.75}
    #rn .ctl{position:absolute;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));translate:-50% 0;width:min(96vw,720px);
      max-height:92vh;overflow:auto;box-sizing:border-box;padding:8px 12px;background:#0d0f13;border:1px solid #30343c;border-radius:16px;color:#ddd;display:none}
    #rn .ctl.ver{display:block}
    #rn .fila{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;margin:6px 0}
    #rn button,#rn input{font:inherit;color:#ddd;background:#181b21;border:1px solid #353a44;border-radius:999px;padding:7px 12px;color-scheme:dark}
    #rn button.sel{border-color:var(--c);color:var(--c)}
  `;
  document.head.appendChild(css);

  const rn = document.createElement('div');
  rn.id = 'rn';
  rn.innerHTML = '<div class="vista"><svg></svg><div class="info"></div></div><div class="ctl"></div>';
  document.body.appendChild(rn);
  const vista = rn.querySelector('.vista'), svg = rn.querySelector('svg'),
        info = rn.querySelector('.info'), ctl = rn.querySelector('.ctl');

  // ---------- Números de 7 segmentos, inclinados ----------
  const POLI = [                                  // segmentos a b c d e f g
    '9,6.5 15.5,0 46.5,0 53,6.5 46.5,13 15.5,13',
    '55.5,8 62,14.5 62,44 55.5,50.5 49,44 49,14.5',
    '55.5,53.5 62,60 62,89.5 55.5,96 49,89.5 49,60',
    '9,97.5 15.5,91 46.5,91 53,97.5 46.5,104 15.5,104',
    '6.5,53.5 13,60 13,89.5 6.5,96 0,89.5 0,60',
    '6.5,8 13,14.5 13,44 6.5,50.5 0,44 0,14.5',
    '9,52 15.5,45.5 46.5,45.5 53,52 46.5,58.5 15.5,58.5'];
  const DIG = ['abcdef', 'bc', 'abdeg', 'abcdg', 'bcfg', 'acdfg', 'acdefg', 'abc', 'abcdefg', 'abcdfg'];

  // Números altos (trazos) para los estilos grueso, medio y fino
  const ALTOS = [
    'M0 30A30 30 0 0 1 60 30V170A30 30 0 0 1 0 170Z',
    'M6 34L38 4V200',
    'M0 58V30A30 30 0 0 1 60 30V50L4 200H62',
    'M0 55V30A30 30 0 0 1 60 30V70C60 90 46 97 22 97C46 97 60 108 60 128V170A30 30 0 0 1 0 170V145',
    'M44 200V0L2 144H64',
    'M58 0H3V92C10 80 21 76 32 76C50 76 60 90 60 112V170A30 30 0 0 1 0 170V145',
    'M60 52V30A30 30 0 0 0 0 30V170A30 30 0 0 0 60 170V118A30 30 0 0 0 0 118',
    'M0 0H60L18 200',
    'M30 0C48 0 58 12 58 30V66C58 85 46 96 30 96C14 96 2 85 2 66V30C2 12 12 0 30 0ZM30 96C48 96 60 111 60 130V170A30 30 0 0 1 0 170V130C0 111 12 96 30 96Z',
    'M60 82A30 30 0 0 1 0 82V30A30 30 0 0 1 60 30V170A30 30 0 0 1 0 170V148'];
  const GROSOR = { grueso: 24, medio: 15, fino: 8 };
  const ESTILOS = { segmentos: 'Digital', cuadrado: 'Digital cuadrado', grueso: 'Alto grueso', medio: 'Alto medio', fino: 'Alto fino' };

  function dibujarAlto(texto, g) {
    let x = 0, s = '';
    const r = 6 + g / 4;
    for (const c of texto.trim()) {
      if (c === ':') {
        s += `<circle cx="${x + r}" cy="62" r="${r}"/><circle cx="${x + r}" cy="138" r="${r}"/>`;
        x += 2 * r + g / 2 + 12;
      } else {
        s += `<path transform="translate(${x} 0)" d="${ALTOS[+c]}" fill="none" stroke="var(--c)" stroke-width="${g}" stroke-linejoin="round"/>`;
        x += 72 + g;
      }
    }
    const m = g / 2 + 3;
    svg.setAttribute('viewBox', `${-m} ${-m} ${x - 12 - g + 2 * m} ${200 + 2 * m}`);
    svg.innerHTML = s;
  }

  function dibujar(texto) {
    if (GROSOR[cfg.estilo]) return dibujarAlto(texto, GROSOR[cfg.estilo]);
    const punto = y => cfg.estilo === 'cuadrado'
      ? `<rect x="${x + 2}" y="${y - 7}" width="14" height="14"/>`
      : `<circle cx="${x + 9}" cy="${y}" r="7"/>`;
    let x = 0, s = '';
    for (const c of texto) {
      if (c === ':') {
        s += punto(32) + punto(74);
        x += 32;
      } else {
        const segs = c === ' ' ? '' : DIG[+c];
        s += `<g transform="translate(${x} 0)">` + POLI.map((p, i) => segs.includes('abcdefg'[i]) ? `<polygon points="${p}"/>` : '').join('') + '</g>';
        x += 76;
      }
    }
    svg.setAttribute('viewBox', `-12 -2 ${x} 108`);
    svg.innerHTML = `<g transform="skewX(-6)">${s}</g>`;
  }

  // ---------- Pintar ----------
  const dos = n => String(n).padStart(2, '0');
  let visible = false, manual = false, tEspera, tCtl, tic, ultimoMin = -1, candado = null;

  function pintar() {
    const d = new Date(), h = d.getHours();
    const hh = cfg.h24 ? dos(h) : String(h % 12 || 12).padStart(2, ' ');
    dibujar(hh + ':' + dos(d.getMinutes()) + (cfg.seg ? ':' + dos(d.getSeconds()) : ''));
    const partes = [];
    if (!cfg.h24) partes.push(h >= 12 ? 'PM' : 'AM');
    if (cfg.fecha) partes.push(d.toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    const lista = window.alarmas ? window.alarmas.lista().sort((a, b) => a.proxima - b.proxima) : [];
    if (lista.length) partes.push('⏰ ' + dos(lista[0].h) + ':' + dos(lista[0].m));
    info.textContent = partes.join('   ');

    rn.style.setProperty('--c', COLORES[cfg.color] || COLORES.rojo);
    vista.style.opacity = cfg.brillo === 'auto' ? (h >= 22 || h < 7 ? 0.35 : 1) : cfg.brillo;
    if (d.getMinutes() !== ultimoMin) {          // cuida la pantalla AMOLED
      ultimoMin = d.getMinutes();
      vista.style.translate = `${(Math.random() * 2 - 1).toFixed(2)}vw ${(Math.random() * 4 - 2).toFixed(2)}vh`;
    }
    if (window.temporizador && window.temporizador.estado() === 'sonando') ocultar();   // deja ver las campanas
  }

  async function pantallaEncendida() {
    try { candado = await navigator.wakeLock?.request('screen'); } catch (e) {}
  }
  function mostrar() {
    if (visible) return;
    visible = true;
    rn.classList.add('on');
    pintar();
    tic = setInterval(pintar, 1000);
    pantallaEncendida();
  }
  function ocultar() {
    visible = manual = false;
    clearInterval(tic);
    clearTimeout(tEspera);
    rn.classList.remove('on');
    ctl.classList.remove('ver');
    candado?.release().catch(() => {});
    candado = null;
  }
  document.addEventListener('visibilitychange', () => { if (visible && !document.hidden) pantallaEncendida(); });

  // ---------- Se activa al dormir ----------
  function programar() {
    clearTimeout(tEspera);
    if (face.dataset.e === 'dormir') tEspera = setTimeout(mostrar, cfg.espera * 60000);
    else if (!manual || face.dataset.e === 'campanas') ocultar();
  }
  new MutationObserver(programar).observe(face, { attributes: true, attributeFilter: ['data-e'] });

  // ---------- Controles ----------
  function boton(fila, texto, accion, marcado) {
    const b = document.createElement('button');
    b.textContent = texto;
    if (marcado) b.className = 'sel';
    b.onclick = () => { accion(); guardar(); if (visible) { pintar(); armar(); } };
    fila.appendChild(b);
    return b;
  }
  function fila(titulo) {
    const f = document.createElement('div');
    f.className = 'fila';
    if (titulo) f.append(titulo);
    ctl.appendChild(f);
    return f;
  }
  let horaAlarma = '06:00';
  function armar() {
    ctl.innerHTML = '';
    let f = fila('Números');
    Object.entries(ESTILOS).forEach(([k, n]) => boton(f, n, () => cfg.estilo = k, cfg.estilo === k));
    f = fila();
    boton(f, '24 horas', () => cfg.h24 = !cfg.h24, cfg.h24);
    boton(f, 'Segundos', () => cfg.seg = !cfg.seg, cfg.seg);
    boton(f, 'Fecha', () => cfg.fecha = !cfg.fecha, cfg.fecha);
    f = fila('Color');
    Object.keys(COLORES).forEach(c => boton(f, c, () => cfg.color = c, cfg.color === c));
    f = fila('Brillo');
    BRILLOS.forEach(([v, n]) => boton(f, n, () => cfg.brillo = v, cfg.brillo === v));
    f = fila('Mostrar al dormir tras');
    ESPERAS.forEach(m => boton(f, m ? m + ' min' : 'ya', () => cfg.espera = m, cfg.espera === m));
    if (window.alarmas) {
      f = fila('Alarma');
      const hora = document.createElement('input');
      hora.type = 'time';
      hora.value = horaAlarma;
      hora.oninput = () => horaAlarma = hora.value;
      f.appendChild(hora);
      boton(f, 'Poner', () => {
        if (!horaAlarma) return;
        const h = +horaAlarma.split(':')[0];
        const sufijo = h === 0 || h > 12 ? '' : h === 12 ? ' pm' : ' am';
        window.alarmas.crear('pon una alarma a las ' + horaAlarma + sufijo);
      });
      boton(f, 'Quitar todas', () => window.alarmas.crear('quitar todas las alarmas'));
    }
    f = fila();
    boton(f, 'Pantalla completa', () => {
      document.documentElement.requestFullscreen?.()?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {});
    });
    boton(f, 'Salir del reloj', ocultar);
  }
  function cerrarLuego() {
    clearTimeout(tCtl);
    tCtl = setTimeout(() => ctl.classList.remove('ver'), 15000);
  }
  // Los toques sobre el reloj no llegan a Rocky (no lo despiertan)
  ['pointerdown', 'pointerup', 'touchstart', 'touchend'].forEach(t => rn.addEventListener(t, e => e.stopPropagation()));
  rn.addEventListener('click', e => {
    e.stopPropagation();
    cerrarLuego();
    if (!ctl.contains(e.target) && e.target.isConnected) {
      if (!ctl.classList.contains('ver')) armar();
      ctl.classList.toggle('ver');
    }
  });
  ctl.addEventListener('input', cerrarLuego);

  // ---------- Entrada directa desde 🕒 reloj ----------
  const abrir = () => { manual = true; mostrar(); };
  const panelReloj = document.getElementById('panelReloj');
  if (panelReloj) {
    const f = document.createElement('div');
    f.className = 'fila';
    f.style.justifyContent = 'center';
    const b = document.createElement('button');
    b.textContent = '🌙 Reloj de noche';
    b.onclick = () => { panelReloj.classList.remove('abierto'); abrir(); };
    f.appendChild(b);
    panelReloj.appendChild(f);
  }

  programar();
  window.relojNoche = { abrir, cerrar: ocultar };
})();
