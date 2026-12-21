// ===== RELOJ NOCHE / DESPERTADOR =====
// Cargar DESPUÉS de tiempo.js (por ejemplo, después de ojos.js).
// Aparece unos minutos después de que Rocky se duerme, o al instante desde 🕒 reloj → "Reloj de noche".
// Toca la pantalla mientras se ve la hora para abrir los controles.
(() => {
  const CLAVE = 'rocky_reloj_noche_v2';
  const COLORES = { rojo: '#d54b37', ambar: '#e8992e', azul: '#5aa9e6', blanco: '#e8e8e8', verde: '#4ccf6a' };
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
    #rn .flip{display:none;gap:calc(var(--w)*.14);justify-content:center;align-items:center;--h:calc(var(--w)*1.5)}
    #rn .carta{position:relative;width:var(--w);height:var(--h);perspective:600px}
    #rn .carta>div{position:absolute;left:0;width:100%;height:50%;overflow:hidden;background:#262626;backface-visibility:hidden}
    #rn .carta span{display:block;height:var(--h);line-height:var(--h);text-align:center;font:700 calc(var(--w)*1.15)/var(--h) Arial,Helvetica,sans-serif}
    #rn .arriba,#rn .cae{top:0;border-radius:10px 10px 0 0;border-bottom:1px solid #000;box-sizing:border-box;transform-origin:bottom}
    #rn .abajo,#rn .sube{top:50%;border-radius:0 0 10px 10px;transform-origin:top}
    #rn .abajo span,#rn .sube span{margin-top:calc(var(--h)/-2)}
    #rn .cae,#rn .sube{visibility:hidden}
    #rn .gira .cae{visibility:visible;animation:rnCae .25s ease-in forwards}
    #rn .gira .sube{visibility:visible;transform:rotateX(90deg);animation:rnSube .25s .25s ease-out forwards}
    @keyframes rnCae{to{transform:rotateX(-90deg)}}
    @keyframes rnSube{to{transform:rotateX(0)}}
    #rn .dp{display:flex;flex-direction:column;gap:calc(var(--w)*.4)}
    #rn .dp i{width:calc(var(--w)*.16);height:calc(var(--w)*.16);border-radius:50%;background:var(--c);opacity:.5}
    #rn .info{font-family:'Times New Roman',Times,serif;font-weight:400;text-transform:uppercase;font-size:max(9px,2vw);line-height:1.15;letter-spacing:.05em;margin-top:3.3vw;text-align:center;opacity:.75}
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
  rn.innerHTML = '<div class="vista"><svg></svg><div class="flip"></div><div class="info"></div></div><div class="ctl"></div>';
  document.body.appendChild(rn);
  const vista = rn.querySelector('.vista'), svg = rn.querySelector('svg'),
        info = rn.querySelector('.info'), flip = rn.querySelector('.flip'), ctl = rn.querySelector('.ctl');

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

  // Alto fino (trazos, 60 x 150)
  const ALTOS = [
    'M0 22.5A30 22.5 0 0 1 60 22.5V127.5A30 22.5 0 0 1 0 127.5Z',
    'M6 25.5L38 3V150',
    'M0 43.5V22.5A30 22.5 0 0 1 60 22.5V37.5L4 150H62',
    'M0 41.25V22.5A30 22.5 0 0 1 60 22.5V52.5C60 67.5 46 72.75 22 72.75C46 72.75 60 81 60 96V127.5A30 22.5 0 0 1 0 127.5V108.75',
    'M44 150V0L2 108H64',
    'M58 0H3V69C10 60 21 57 32 57C50 57 60 67.5 60 84V127.5A30 22.5 0 0 1 0 127.5V108.75',
    'M60 39V22.5A30 22.5 0 0 0 0 22.5V127.5A30 22.5 0 0 0 60 127.5V88.5A30 22.5 0 0 0 0 88.5',
    'M0 0H60L18 150',
    'M30 0C48 0 58 9 58 22.5V49.5C58 63.75 46 72 30 72C14 72 2 63.75 2 49.5V22.5C2 9 12 0 30 0ZM30 72C48 72 60 83.25 60 97.5V127.5A30 22.5 0 0 1 0 127.5V97.5C0 83.25 12 72 30 72Z',
    'M60 61.5A30 22.5 0 0 1 0 61.5V22.5A30 22.5 0 0 1 60 22.5V127.5A30 22.5 0 0 1 0 127.5V111'];
  // Redondeado: ancho y bajo (100 x 60)
  const REDONDOS = [
    'M30 0H70A30 30 0 0 1 70 60H30A30 30 0 0 1 30 0ZM30 30H70',
    'M35 0H45Q57 0 57 12V60',
    'M0 0H85A15 15 0 0 1 85 30H15A15 15 0 0 0 15 60H100',
    'M0 0H85A15 15 0 0 1 85 30H28M85 30A15 15 0 0 1 85 60H0',
    'M4 0V14Q4 32 24 32H90M90 0V60',
    'M100 0H15A15 15 0 0 0 15 30H85A15 15 0 0 1 85 60H0',
    'M100 0H30A30 30 0 0 0 30 60H82A15 15 0 0 0 82 30H32',
    'M4 0H86C101 0 104 14 88 20L4 60',
    'M15 0H85A15 15 0 0 1 85 30H15A15 15 0 0 1 15 0ZM15 30A15 15 0 0 0 15 60H85A15 15 0 0 0 85 30',
    'M100 60V20Q100 0 80 0H15A15 15 0 0 0 15 30H100'];
  const TRAZOS = {
    fino:    { d: ALTOS,    ancho: 60,  alto: 150, g: 8,  paso: 22, puntos: [46, 104], r: 7 },
    redondo: { d: REDONDOS, ancho: 100, alto: 60,  g: 12, paso: 32, puntos: [16, 44],  r: 7 } };
  const ESTILOS = { segmentos: 'Digital', cuadrado: 'Digital cuadrado', fino: 'Alto fino', redondo: 'Redondeado', flip: 'Flip' };
  if (!ESTILOS[cfg.estilo]) cfg.estilo = 'fino';   // quien tenía grueso o medio

  // Segmentos rectos con puntas redondas (estilo "Digital")
  const BARRAS = ['M15 6H47', 'M55.5 14V44', 'M55.5 60V90', 'M15 98H47', 'M6.5 60V90', 'M6.5 14V44', 'M15 52H47'];

  function dibujarTrazos(texto, t) {
    let x = 0, s = '';
    for (const c of texto.trim()) {
      if (c === ':') {
        s += t.puntos.map(y => `<circle cx="${x + t.r}" cy="${y}" r="${t.r}"/>`).join('');
        x += 2 * t.r + t.paso;
      } else {
        s += `<path transform="translate(${x} 0)" d="${t.d[+c]}" fill="none" stroke="var(--c)" stroke-width="${t.g}" stroke-linecap="round" stroke-linejoin="round"/>`;
        x += t.ancho + t.paso;
      }
    }
    const m = t.g / 2 + 3;
    svg.setAttribute('viewBox', `${-m} ${-m} ${x - t.paso + 2 * m} ${t.alto + 2 * m}`);
    svg.innerHTML = s;
  }

  // ---------- Flip (tarjetas que giran) ----------
  let forma = '';
  function dibujarFlip(texto) {
    const nueva = texto.replace(/[^:]/g, '0');
    if (nueva !== forma) {
      forma = nueva;
      flip.style.setProperty('--w', texto.length > 5 ? 'min(13.5vw,45vh)' : 'min(20vw,45vh)');
      flip.innerHTML = [...nueva].map(c => c === ':' ? '<div class="dp"><i></i><i></i></div>'
        : '<div class="carta">' + ['arriba', 'abajo', 'cae', 'sube'].map(k => `<div class="${k}"><span></span></div>`).join('') + '</div>').join('');
    }
    [...texto].forEach((c, i) => {
      const el = flip.children[i];
      if (c === ':' || el.dataset.v === c) return;
      const antes = el.dataset.v ?? c;
      el.dataset.v = c;
      el.querySelectorAll('span').forEach((sp, k) => sp.textContent = k === 0 || k === 3 ? c : antes);
      el.classList.remove('gira');
      if (antes !== c) { void el.offsetWidth; el.classList.add('gira'); }
      el.onanimationend = e => {
        if (e.animationName !== 'rnSube') return;
        el.querySelector('.abajo span').textContent = el.dataset.v;
        el.classList.remove('gira');
      };
    });
  }

  function dibujar(texto) {
    const esFlip = cfg.estilo === 'flip';
    svg.style.display = esFlip ? 'none' : '';
    flip.style.display = esFlip ? 'flex' : 'none';
    if (esFlip) return dibujarFlip(texto);
    if (TRAZOS[cfg.estilo]) return dibujarTrazos(texto, TRAZOS[cfg.estilo]);
    const recto = cfg.estilo === 'segmentos';
    const punto = y => `<circle cx="${x + 9}" cy="${y}" r="${recto ? 5.5 : 7}"/>`;
    let x = 0, s = '';
    for (const c of texto) {
      if (c === ':') {
        s += punto(32) + punto(74);
        x += 32;
      } else {
        const segs = c === ' ' ? '' : DIG[+c];
        s += `<g transform="translate(${x} 0)">` + POLI.map((p, i) => !segs.includes('abcdefg'[i]) ? '' : recto
          ? `<path d="${BARRAS[i]}" fill="none" stroke="var(--c)" stroke-width="11" stroke-linecap="round"/>`
          : `<polygon points="${p}"/>`).join('') + '</g>';
        x += 76;
      }
    }
    svg.setAttribute('viewBox', `-12 -2 ${x} 108`);
    svg.innerHTML = recto ? s : `<g transform="skewX(-6)">${s}</g>`;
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
    vista.style.opacity = cfg.brillo === 'auto' ? ((h * 60 + d.getMinutes() >= 23 * 60 + 30 || h < 5) ? 0.35 : 1) : cfg.brillo;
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
    try { pararRonquido(); } catch (e) {}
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
    try { screen.orientation?.unlock?.(); } catch (e) {}
    try { if (emo === 'dormir') empezarRonquido(); } catch (e) {}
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
        horaAlarma = hora.value || horaAlarma;
        if (!horaAlarma) return;
        hora.onchange = hora.oninput;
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
  window.relojNoche = { abrir, cerrar: ocultar, activo: () => visible };
  
  // ---------- Por voz ----------
  if (typeof oyo === 'function') {
    const oyoSinRelojNoche = oyo;
    oyo = function (texto) {
      const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const nombra = /\breloj (despertador|nocturno|de (la )?noche)\b|\bmodo (de )?(noche|nocturno)\b/.test(t) ||
        (/\b(muestra|muestrame|abre|activa|pon|ponme)( el)? despertador\b/.test(t) && !/\d|a las?\b/.test(t));
      const cerrar = /\b(quita|quitar|cierra|cerrar|sal|salir|oculta|ocultar|apaga|apagar|desactiva)( del?| el)*\b/.test(t) &&
        (nombra || (visible && /\breloj\b/.test(t)));
      if (!cerrar && !nombra) { oyoSinRelojNoche(texto); return; }
      try { atender(); } catch (e) {}
      if (cerrar) ocultar(); else abrir();
      hablar(cerrar ? 'Listo, quité el reloj.' : 'Aquí tienes tu reloj de noche.', () => {});
    };
  }
})();
