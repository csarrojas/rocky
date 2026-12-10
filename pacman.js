// ===== PACMAN (comecocos): come todos los puntos sin que te atrapen los fantasmas =====
// Recorre el laberinto comiendo puntos. Los 4 fantasmas te persiguen (cada uno a su manera).
// Si comes una bolita grande 🟡 los fantasmas se ponen azules y puedes comértelos por unos segundos.
// Se abre desde el panel ⚙ (sección "Juegos" > 🟡 pacman) o por voz: "juguemos pacman", "quiero jugar comecocos".
//
// Cómo jugar:  Celular: desliza el dedo (← ↑ ↓ →) para girar; Pacman sigue solo hasta chocar con una pared.
//              Teclado: flechas (o W A S D) · P = pausa · Esc = salir.
//              Por voz:  "arriba" · "abajo" · "izquierda" · "derecha" · "pausa" · "continuar" · "salir"
// Puntos:  punto 10 · bolita grande 50 · fantasmas 200-400-800-1600 · frutas 100 a 1000 · vida extra a los 10 000.
// Hay un túnel en el centro de cada lado: sales por un lado y apareces por el otro.
//
// Para ajustar la dificultad cambia los valores de AJUSTES (más abajo).
{
  // ===== AJUSTES (edita aquí) =====
  const VIDAS = 3;                  // vidas al empezar
  const VEL_PACMAN = 7.6;           // casillas por segundo
  const VEL_FANTASMA = 6.4;         // velocidad de los fantasmas en el nivel 1 (sube un poco cada nivel)
  const SUBE_POR_NIVEL = 0.25;      // cuánto aumenta la velocidad de los fantasmas en cada nivel
  const SUSTO_SEG = 7;              // segundos que dura el susto en el nivel 1 (baja en cada nivel, mínimo 2)
  const VIDA_EXTRA_EN = 10000;      // puntos para ganar una vida extra
  const HABLAR = true;              // false = Rocky no dice nada en voz alta
  const CLAVE = 'rostroPacman';

  // ===== Laberinto =====  # pared · . punto · o bolita grande · - puerta de la casa · P inicio de Pacman · G casa de fantasmas
  const MAPA = [
    '###################',
    '#........#........#',
    '#o##.###.#.###.##o#',
    '#.................#',
    '#.##.#.#####.#.##.#',
    '#....#...#...#....#',
    '####.### # ###.####',
    '   #.#       #.#   ',
    '####.# ##-## #.####',
    '    .  #GGG#  .    ',
    '####.# ##### #.####',
    '   #.#       #.#   ',
    '####.# ##### #.####',
    '#........#........#',
    '#.##.###.#.###.##.#',
    '#o.#.....P.....#.o#',
    '##.#.#.#####.#.#.##',
    '#....#...#...#....#',
    '#.######.#.######.#',
    '#.................#',
    '###################',
  ];
  const COLS = 19, FILAS = 21, C = 20, TOP = 40, W = COLS * C, H = TOP + FILAS * C + 34;
  const DIRS = [[0, -1], [-1, 0], [0, 1], [1, 0]];                // arriba, izquierda, abajo, derecha
  const FASES = [7, 20, 7, 20, 5, 20, 5, 1e9];                    // segundos: dispersar, perseguir, dispersar...
  const FRUTAS = [['🍒', 100], ['🍓', 300], ['🍊', 500], ['🍎', 700], ['🍇', 1000]];
  const COLORES = ['#ff2a2a', '#ffb8de', '#4de1ff', '#ffb852'];   // Blinky, Pinky, Inky, Clyde
  const ESQUINAS = [[16, 0], [2, 0], [17, 20], [1, 20]];          // adónde van cuando "se dispersan"

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const wrapX = x => (x + COLS) % COLS;

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, raf = 0, ultimo = 0, esc = 1;
  let mapa = null, restantes = 0, comidos = 0;
  let pac, fantasmas = [], fruta = null, textos = [];
  let puntos = 0, record = 0, nivel = 1, vidas = VIDAS, vidaExtra = false;
  let tiempo = 0, tEstado = 0, tLib = 0, tModo = 0, fase = 0, tSusto = 0, cadena = 0, banner = null, tFlash = 0;
  const teclas = {};
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (s) record = s.r | 0;
  } catch (_) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ r: record })); } catch (_) {} };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #pm{position:fixed;inset:0;z-index:40;display:none;background:radial-gradient(circle at 50% 30%,#0b1a30,#02040a 70%);
      touch-action:none;opacity:0;transition:opacity .4s ease;font-family:system-ui,sans-serif;color:#cfe9f5}
    #pm.on{display:block}
    #pm.abierto{opacity:1}
    #pm .pm-lienzo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#02040c;box-shadow:0 0 0 1px #12304a,0 0 40px rgba(255,216,77,.08);touch-action:none}
    #pm .pm-btns{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:10px;display:flex;gap:8px;z-index:2}
    #pm .pm-btns button{width:38px;height:38px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:rgba(11,22,36,.85);color:#9bd7ee;font:600 16px/1 system-ui,sans-serif;touch-action:manipulation}
    #pm .pm-btns button:active{background:#12304a}
    #pm .pm-carta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,380px);box-sizing:border-box;padding:18px 16px 16px;
      text-align:center;background:linear-gradient(rgba(10,22,36,.95),rgba(4,9,16,.97));border:1px solid #1d3a52;border-radius:22px;
      box-shadow:0 0 50px rgba(255,216,77,.12);z-index:3;display:none}
    #pm .pm-carta.on{display:block;animation:pmPop .35s cubic-bezier(.2,.9,.3,1.2)}
    @keyframes pmPop{from{opacity:0;transform:translate(-50%,-46%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%)}}
    #pm .pm-t{font:800 22px system-ui,sans-serif;color:#e8fbff;margin-bottom:6px}
    #pm .pm-s{font:600 14px/1.45 system-ui,sans-serif;color:#9bd7ee;margin:4px 0}
    #pm .pm-s b{color:#ffd84d}
    #pm .pm-n{font:600 12px/1.4 system-ui,sans-serif;color:#6f93a8;margin:10px 0 2px}
    #pm .pm-botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    #pm .pm-botones button{flex:1 1 40%;font:800 clamp(15px,4.4vw,18px) system-ui,sans-serif;color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:13px 8px;touch-action:manipulation}
    #pm .pm-botones button:active{transform:scale(.95);background:#12405c}
    #pm .pm-botones button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    body.pm-on #camiseta{opacity:0 !important}
    body.pm-on #camToggle,body.pm-on #camRiel{display:none}
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'pm';
  raiz.innerHTML =
    '<canvas class="pm-lienzo"></canvas>' +
    '<div class="pm-btns"><button class="pm-p" type="button" aria-label="Pausa">⏸</button><button class="pm-x" type="button" aria-label="Salir">✕</button></div>' +
    '<div class="pm-carta"></div>';
  document.body.appendChild(raiz);
  const lienzo = raiz.querySelector('.pm-lienzo'), pincel = lienzo.getContext('2d'), carta = raiz.querySelector('.pm-carta');
  const btnPausa = raiz.querySelector('.pm-p');
  const fondoA = document.createElement('canvas'), fondoB = document.createElement('canvas');   // muros azules y muros blancos (parpadeo)

  // ===== Laberinto: preparar =====
  const BASE = MAPA.map(r => r.split('').map(ch => (ch === 'P' || ch === 'G') ? ' ' : ch));
  mapa = BASE;
  const libre = (x, y, fant) => {
    if (y < 0 || y >= FILAS) return false;
    const c = mapa[y][wrapX(x)];
    return c === '#' ? false : c === '-' ? !!fant : true;
  };
  const bfs = (sx, sy) => {
    const d = Array.from({ length: FILAS }, () => Array(COLS).fill(1e9)), q = [[sx, sy]];
    d[sy][sx] = 0;
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      DIRS.forEach(([dx, dy]) => {
        const nx = wrapX(x + dx), ny = y + dy;
        if (libre(nx, ny, true) && d[ny][nx] > d[y][x] + 1) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]); }
      });
    }
    return d;
  };
  {   // lo que no se puede alcanzar se vuelve pared (así no se dibujan bordes raros afuera)
    const d = bfs(9, 15);
    for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) if (d[y][x] >= 1e9 && BASE[y][x] !== '#') BASE[y][x] = '#';
  }
  const mapaCasa = bfs(9, 9), mapaSalida = bfs(9, 7);                  // distancias para volver a la casa y para salir de ella

  const pintarMuros = (cv, color) => {
    const kx = lienzo.width / W, ky = lienzo.height / H;
    cv.width = Math.max(1, Math.round(W * kx)); cv.height = Math.max(1, Math.round(FILAS * C * ky));
    const c = cv.getContext('2d');
    c.setTransform(kx, 0, 0, ky, 0, 0);
    c.clearRect(0, 0, W, FILAS * C);
    c.fillStyle = '#060c28';
    for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) if (BASE[y][x] === '#') c.fillRect(x * C, y * C, C, C);
    c.strokeStyle = color; c.lineWidth = 2.6; c.lineCap = 'round'; c.lineJoin = 'round';
    c.beginPath();
    const pared = (x, y) => BASE[y][x] === '#';
    for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) {
      if (!pared(x, y)) continue;
      const x0 = x * C, y0 = y * C;
      if (y > 0 && !pared(x, y - 1)) { c.moveTo(x0, y0); c.lineTo(x0 + C, y0); }
      if (y < FILAS - 1 && !pared(x, y + 1)) { c.moveTo(x0, y0 + C); c.lineTo(x0 + C, y0 + C); }
      if (x > 0 && !pared(x - 1, y)) { c.moveTo(x0, y0); c.lineTo(x0, y0 + C); }
      if (x < COLS - 1 && !pared(x + 1, y)) { c.moveTo(x0 + C, y0); c.lineTo(x0 + C, y0 + C); }
    }
    c.stroke();
  };

  const medir = () => {
    const iw = innerWidth, ih = innerHeight;
    esc = Math.min(iw / W, ih / H);
    const d = Math.min(2, window.devicePixelRatio || 1);
    lienzo.style.width = W * esc + 'px';
    lienzo.style.height = H * esc + 'px';
    lienzo.width = Math.round(W * esc * d);
    lienzo.height = Math.round(H * esc * d);
    pincel.setTransform(lienzo.width / W, 0, 0, lienzo.height / H, 0, 0);
    pintarMuros(fondoA, '#2a5bff'); pintarMuros(fondoB, '#ffffff');
  };
  window.addEventListener('resize', () => { if (activo) medir(); });

  // Control: deslizar el dedo cambia la dirección. Los toques no llegan a los gestos del personaje.
  let ancla = null;
  raiz.addEventListener('pointerdown', ev => { ancla = { x: ev.clientX, y: ev.clientY }; });
  raiz.addEventListener('pointermove', ev => {
    if (!ancla || estado === null) return;
    const dx = ev.clientX - ancla.x, dy = ev.clientY - ancla.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    if (Math.abs(dx) > Math.abs(dy)) quiere(dx > 0 ? 1 : -1, 0); else quiere(0, dy > 0 ? 1 : -1);
    ancla = { x: ev.clientX, y: ev.clientY };
  });
  ['pointerup', 'pointercancel'].forEach(ev => raiz.addEventListener(ev, () => { ancla = null; }));
  ['click', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => raiz.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'contextmenu' || (ev === 'touchmove' && estado === 'jugando')) e.preventDefault(); }, { passive: false }));

  // ===== Voz, cara y sonido =====
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.09, r || 0); } catch (_) {} };
  let waka = 0;
  const sPunto = () => { waka ^= 1; sonido(waka ? 330 : 460, waka ? 460 : 330, 0.06, 'square', 0.03); };
  const sBolita = () => sonido(180, 520, 0.25, 'sawtooth', 0.06);
  const sFantasma = () => { sonido(300, 900, 0.18, 'square', 0.06); sonido(900, 1300, 0.12, 'square', 0.05, 0.16); };
  const sFruta = () => { sonido(700, 1100, 0.1, 'sine', 0.09); sonido(1100, 1500, 0.14, 'sine', 0.09, 0.1); };
  const sMuerte = () => { for (let i = 0; i < 8; i++) sonido(700 - i * 70, 650 - i * 70, 0.1, 'square', 0.05, i * 0.11); };
  const sListo = () => { sonido(440, 440, 0.1); sonido(660, 660, 0.1, 'sine', 0.09, 0.12); sonido(880, 880, 0.2, 'sine', 0.09, 0.24); };
  const sNivel = () => { sonido(520, 520, 0.12); sonido(660, 660, 0.12, 'sine', 0.1, 0.12); sonido(880, 880, 0.12, 'sine', 0.1, 0.24); sonido(1040, 1040, 0.3, 'sine', 0.1, 0.36); };

  // ===== Cartas (menú, pausa, fin) =====
  const boton = (texto, clase, alClic) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    if (clase) b.className = clase;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    return b;
  };
  const mostrarCarta = (titulo, lineas, botones, nota) => {
    carta.innerHTML = '<div class="pm-t">' + titulo + '</div>' + lineas.map(l => '<div class="pm-s">' + l + '</div>').join('') + (nota ? '<div class="pm-n">' + nota + '</div>' : '');
    const fila = document.createElement('div'); fila.className = 'pm-botones';
    botones.forEach(b => fila.appendChild(b));
    carta.appendChild(fila);
    carta.classList.remove('on'); void carta.offsetWidth; carta.classList.add('on');
  };
  const ocultarCarta = () => carta.classList.remove('on');
  const cartaMenu = () => {
    estado = 'menu';
    mostrarCarta('🟡 Pacman', ['Come todos los puntos y huye de los fantasmas.', 'Récord: <b>' + record + '</b>'],
      [boton('🟡 Jugar', 'princ', empezar), boton('Salir', '', cerrar)],
      '👆 Desliza el dedo para girar (← ↑ ↓ →)<br>⌨️ Flechas o WASD · P pausa<br>🎤 Di: arriba, abajo, izquierda, derecha');
  };
  const cartaPausa = () => mostrarCarta('⏸ Pausa', ['Puntos: <b>' + puntos + '</b> · Nivel ' + nivel],
    [boton('Continuar', 'princ', reanudar), boton('Salir', '', cerrar)]);
  const cartaFin = nuevo => mostrarCarta(nuevo ? '🏆 ¡Nuevo récord!' : '👻 Fin de la partida',
    ['Puntos: <b>' + puntos + '</b>', 'Llegaste al nivel ' + nivel, 'Récord: <b>' + record + '</b>'],
    [boton('Otra vez', 'princ', empezar), boton('Salir', '', cerrar)]);

  // ===== Movimiento por casillas =====
  // Cada personaje está en una casilla (tx, ty) y avanza "prog" (0 a 1) hacia la siguiente en su dirección (dx, dy).
  const posX = e => e.tx + e.dx * e.prog, posY = e => e.ty + e.dy * e.prog;
  function paso(e, d, elegir) {
    if (e.dx || e.dy) e.anim += d;
    while (d > 0) {
      if (!e.dx && !e.dy) { elegir(e); if (!e.dx && !e.dy) return; }
      const falta = 1 - e.prog;
      if (d < falta) { e.prog += d; return; }
      d -= falta;
      e.tx = wrapX(e.tx + e.dx); e.ty += e.dy; e.prog = 0;
      elegir(e);
      if (!e.dx && !e.dy) return;
    }
  }
  function voltear(e) {
    if (!e.dx && !e.dy) return;
    e.tx = wrapX(e.tx + e.dx); e.ty += e.dy;
    e.dx = -e.dx; e.dy = -e.dy; e.prog = 1 - e.prog;
    if (e.prog >= 1) e.prog = 0.999;
  }
  function quiere(dx, dy) {
    if (!pac) return;
    pac.want = { dx, dy };
    if (estado === 'jugando' && (pac.dx || pac.dy) && pac.dx === -dx && pac.dy === -dy) voltear(pac);
  }

  // ===== Pacman =====
  function comer(p) {
    const c = mapa[p.ty][p.tx];
    if (c === '.' || c === 'o') {
      mapa[p.ty][p.tx] = ' '; restantes--; comidos++;
      if (c === 'o') {
        sumar(50); sBolita();
        tSusto = Math.max(2, SUSTO_SEG - (nivel - 1) * 0.8); cadena = 0;
        fantasmas.forEach(g => { if (g.estado === 'normal') { if (!g.susto) voltear(g); g.susto = true; } });
      } else { sumar(10); sPunto(); }
      if (comidos === 70 || comidos === 170) fruta = { x: 9, y: 11, t: 9.5 };
    }
  }
  function elegirPac(p) {
    comer(p);
    const w = p.want;
    if ((w.dx || w.dy) && libre(p.tx + w.dx, p.ty + w.dy, false)) { p.dx = w.dx; p.dy = w.dy; }
    else if (!(p.dx || p.dy) || !libre(p.tx + p.dx, p.ty + p.dy, false)) { p.dx = 0; p.dy = 0; }
    if (p.dx || p.dy) p.cara = Math.atan2(p.dy, p.dx);
  }

  // ===== Fantasmas =====
  const objetivo = g => {
    if (g.modo === 'dispersa') return ESQUINAS[g.n];
    const px = pac.tx, py = pac.ty, ax = px + pac.dx * 4, ay = py + pac.dy * 4;
    if (g.n === 0) return [px, py];
    if (g.n === 1) return [ax, ay];
    if (g.n === 2) { const b = fantasmas[0], mx = px + pac.dx * 2, my = py + pac.dy * 2; return [mx * 2 - b.tx, my * 2 - b.ty]; }
    return Math.hypot(g.tx - px, g.ty - py) > 8 ? [px, py] : ESQUINAS[3];
  };
  function elegirG(g) {
    if (g.estado === 'casa') { g.dx = 0; g.dy = 0; return; }
    if (g.estado === 'comido' && g.tx === 9 && g.ty === 9) { g.estado = 'salida'; g.susto = false; }
    if (g.estado === 'salida' && g.tx === 9 && g.ty === 7) g.estado = 'normal';
    let mejor = null;
    if (g.estado === 'comido' || g.estado === 'salida') {                 // camino más corto (pueden cruzar la puerta)
      const m = g.estado === 'comido' ? mapaCasa : mapaSalida;
      let dm = 1e9;
      DIRS.forEach(d => {
        const nx = wrapX(g.tx + d[0]), ny = g.ty + d[1];
        if (libre(nx, ny, true) && m[ny][nx] < dm) { dm = m[ny][nx]; mejor = d; }
      });
    } else {
      let ops = DIRS.filter(d => !(d[0] === -g.dx && d[1] === -g.dy) && libre(g.tx + d[0], g.ty + d[1], false));
      if (!ops.length) ops = DIRS.filter(d => libre(g.tx + d[0], g.ty + d[1], false));
      if (g.susto) mejor = ops[rnd(0, ops.length - 1)];
      else {
        const [ox, oy] = objetivo(g);
        let dm = 1e9;
        ops.forEach(d => {
          const nx = g.tx + d[0], ny = g.ty + d[1], dd = (nx - ox) * (nx - ox) + (ny - oy) * (ny - oy);
          if (dd < dm) { dm = dd; mejor = d; }
        });
      }
    }
    if (mejor) { g.dx = mejor[0]; g.dy = mejor[1]; } else { g.dx = 0; g.dy = 0; }
  }
  const velocidad = g => {
    if (g.estado === 'comido') return 13;
    if (g.estado === 'salida') return 5;
    if (g.susto) return 3.8;
    let v = VEL_FANTASMA + (nivel - 1) * SUBE_POR_NIVEL;
    if (g.n === 0 && restantes < 25) v += 0.6;                            // Blinky se enoja al final
    if (g.ty === 9 && (g.tx < 4 || g.tx > 14)) v *= 0.55;                 // en el túnel van lento
    return Math.min(v, VEL_PACMAN - 0.4);
  };

  // ===== Partida =====
  const sumar = p => {
    puntos += p;
    if (!vidaExtra && puntos >= VIDA_EXTRA_EN) { vidaExtra = true; vidas++; texto(pac ? posX(pac) : 9, pac ? posY(pac) : 15, '¡VIDA EXTRA!', '#7dff6b'); sFruta(); }
  };
  const texto = (x, y, t, c) => textos.push({ x: x * C + C / 2, y: TOP + y * C + C / 2, t, c: c || '#4de1ff', vida: 1 });

  function reiniciarPosiciones() {
    pac = { tx: 9, ty: 15, dx: 0, dy: 0, prog: 0, want: { dx: 0, dy: 0 }, anim: 0, cara: Math.PI };
    fantasmas = [
      { n: 0, estado: 'normal', tx: 9, ty: 7, dx: -1, dy: 0 },
      { n: 1, estado: 'casa', tx: 9, ty: 9, dx: 0, dy: 0, libera: 1 },
      { n: 2, estado: 'casa', tx: 8, ty: 9, dx: 0, dy: 0, libera: 3.5 },
      { n: 3, estado: 'casa', tx: 10, ty: 9, dx: 0, dy: 0, libera: 6 },
    ].map(g => Object.assign(g, { prog: 0, anim: 0, susto: false, modo: 'dispersa', col: COLORES[g.n] }));
    tLib = 0; tSusto = 0; fase = 0; tModo = FASES[0]; fruta = null; textos = []; cadena = 0;
    estado = 'listo'; tEstado = 2.2; banner = '¡LISTO!';
    sListo();
  }
  function nuevoNivel() {
    mapa = BASE.map(r => r.slice());
    restantes = 0; comidos = 0;
    mapa.forEach(r => r.forEach(c => { if (c === '.' || c === 'o') restantes++; }));
    reiniciarPosiciones();
  }
  function empezar() {
    sesion++;
    ocultarCarta();
    medir();
    puntos = 0; nivel = 1; vidas = VIDAS; vidaExtra = false; tiempo = 0; tFlash = 0;
    nuevoNivel();
    btnPausa.style.visibility = 'visible';
    cara('neutral');
  }
  function pausar() {
    if (estado !== 'jugando' && estado !== 'listo') return;
    estado = estado === 'listo' ? 'pausaListo' : 'pausa'; cartaPausa();
  }
  function reanudar() {
    if (estado !== 'pausa' && estado !== 'pausaListo') return;
    estado = estado === 'pausaListo' ? 'listo' : 'jugando'; ocultarCarta(); ultimo = performance.now();
  }
  function morir() {
    estado = 'muerte'; tEstado = 1.7; vidas--; banner = null; sMuerte();
  }
  function fin() {
    estado = 'fin';
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; guardar(); }
    btnPausa.style.visibility = 'hidden';
    cartaFin(nuevo);
    decir(nuevo ? '¡Nuevo récord! ' + puntos + ' puntos. ¡Eres un campeón!' : 'Te atraparon. Hiciste ' + puntos + ' puntos. ¿Otra vez?');
  }

  function actualizar(dt) {
    tiempo += dt;
    textos = textos.filter(t => (t.vida -= dt) > 0);
    textos.forEach(t => { t.y -= 20 * dt; });
    if (estado === 'listo') { if ((tEstado -= dt) <= 0) { estado = 'jugando'; banner = null; } return; }
    if (estado === 'muerte') { if ((tEstado -= dt) <= 0) { if (vidas <= 0) fin(); else reiniciarPosiciones(); } return; }
    if (estado === 'nivel') { tFlash += dt; if ((tEstado -= dt) <= 0) { nivel++; nuevoNivel(); decir('¡Nivel ' + nivel + '!'); } return; }

    // --- tiempos: casa de fantasmas, susto, dispersar/perseguir ---
    tLib += dt;
    fantasmas.forEach(g => { if (g.estado === 'casa' && tLib >= g.libera / (1 + 0.1 * (nivel - 1))) g.estado = 'salida'; });
    if (tSusto > 0) {
      if ((tSusto -= dt) <= 0) fantasmas.forEach(g => { g.susto = false; });
    } else if ((tModo -= dt) <= 0) {
      fase = Math.min(fase + 1, FASES.length - 1);
      tModo = FASES[fase];
      const m = fase % 2 ? 'persigue' : 'dispersa';
      fantasmas.forEach(g => { g.modo = m; if (g.estado === 'normal') voltear(g); });
    }

    // --- movimiento ---
    paso(pac, VEL_PACMAN * dt, elegirPac);
    fantasmas.forEach(g => { if (g.estado !== 'casa') paso(g, velocidad(g) * dt, elegirG); });

    // --- fruta ---
    if (fruta) {
      fruta.t -= dt;
      if (fruta.t <= 0) fruta = null;
      else if (Math.hypot(posX(pac) - fruta.x, posY(pac) - fruta.y) < 0.7) {
        const f = FRUTAS[Math.min(nivel - 1, FRUTAS.length - 1)];
        sumar(f[1]); texto(fruta.x, fruta.y, '+' + f[1], '#ffd84d'); sFruta(); fruta = null;
      }
    }

    // --- choques con fantasmas ---
    for (const g of fantasmas) {
      if (g.estado === 'casa' || g.estado === 'comido') continue;
      if (Math.hypot(posX(pac) - posX(g), posY(pac) - posY(g)) > 0.6) continue;
      if (g.susto) {
        const p = 200 * Math.pow(2, Math.min(cadena, 3));
        cadena++; sumar(p); texto(posX(g), posY(g), '+' + p); sFantasma();
        g.estado = 'comido'; g.susto = false;
      } else { morir(); return; }
    }

    // --- ¡nivel completado! ---
    if (restantes <= 0) { estado = 'nivel'; tEstado = 2; tFlash = 0; sNivel(); }
  }

  // ===== Dibujo =====
  function dibujarPac(c) {
    const x = posX(pac) * C + C / 2, y = TOP + posY(pac) * C + C / 2;
    c.save(); c.translate(x, y);
    c.fillStyle = '#ffe14d';
    c.beginPath();
    if (estado === 'muerte') {
      const u = limitar(1 - tEstado / 1.7, 0, 1), m = Math.max(0.02, u * Math.PI);
      c.moveTo(0, 0); c.arc(0, 0, 8.8, -Math.PI / 2 + m, -Math.PI / 2 + 2 * Math.PI - m);
    } else {
      const m = 0.05 + 0.3 * Math.abs(Math.sin(pac.anim * 3.2)) * (pac.dx || pac.dy ? 1 : 0.4);
      c.rotate(pac.cara); c.moveTo(0, 0); c.arc(0, 0, 8.8, m, 2 * Math.PI - m);
    }
    c.closePath(); c.fill();
    c.restore();
  }
  function dibujarFantasma(c, g) {
    const x = posX(g) * C + C / 2, y = TOP + posY(g) * C + C / 2 + (g.estado === 'casa' ? Math.sin(tiempo * 6 + g.n) * 2 : 0);
    c.save(); c.translate(x, y);
    const blanco = g.susto && tSusto < 2 && Math.floor(tiempo * 8) % 2;
    if (g.estado !== 'comido') {
      c.fillStyle = g.susto ? (blanco ? '#ffffff' : '#2121ff') : g.col;
      const w = Math.floor(tiempo * 8) % 2 ? 2.5 : 0;
      c.beginPath(); c.arc(0, -1, 8.6, Math.PI, 0);
      c.lineTo(8.6, 8); c.lineTo(5.7, 5.5 + w); c.lineTo(2.9, 8); c.lineTo(0, 5.5 + w); c.lineTo(-2.9, 8); c.lineTo(-5.7, 5.5 + w); c.lineTo(-8.6, 8);
      c.closePath(); c.fill();
    }
    if (g.susto && g.estado !== 'comido') {
      c.fillStyle = blanco ? '#ff2a2a' : '#ffd0a0';
      c.fillRect(-4.2, -3.2, 2.4, 2.4); c.fillRect(1.8, -3.2, 2.4, 2.4);
      c.strokeStyle = c.fillStyle; c.lineWidth = 1.2; c.beginPath();
      [-5.5, -2.8, 0, 2.8, 5.5].forEach((px, i) => { i ? c.lineTo(px, 3 + (i % 2 ? -1.5 : 1)) : c.moveTo(px, 3.5); });
      c.stroke();
    } else {
      c.fillStyle = '#fff';
      c.beginPath(); c.ellipse(-3.3, -2.5, 2.7, 3.4, 0, 0, 6.283); c.ellipse(3.3, -2.5, 2.7, 3.4, 0, 0, 6.283); c.fill();
      c.fillStyle = '#1b2cff';
      c.beginPath(); c.arc(-3.3 + g.dx * 1.3, -2.5 + g.dy * 1.5, 1.5, 0, 6.283); c.arc(3.3 + g.dx * 1.3, -2.5 + g.dy * 1.5, 1.5, 0, 6.283); c.fill();
    }
    c.restore();
  }
  function dibujar() {
    const c = pincel;
    c.save();
    c.fillStyle = '#02040c'; c.fillRect(0, 0, W, H);
    if (mapa && pac) {
      const blanco = estado === 'nivel' && Math.floor(tFlash * 4) % 2;
      c.drawImage(blanco ? fondoB : fondoA, 0, TOP, W, FILAS * C);
      c.strokeStyle = '#ffb8de'; c.lineWidth = 3; c.beginPath(); c.moveTo(9 * C + 1, TOP + 8 * C + C / 2); c.lineTo(10 * C - 1, TOP + 8 * C + C / 2); c.stroke();
      // puntos y bolitas
      c.fillStyle = '#ffd9a8';
      const parpadeo = Math.floor(tiempo * 3) % 2;
      for (let y = 0; y < FILAS; y++) for (let x = 0; x < COLS; x++) {
        const k = mapa[y][x];
        if (k === '.') c.fillRect(x * C + C / 2 - 1.6, TOP + y * C + C / 2 - 1.6, 3.2, 3.2);
        else if (k === 'o' && (parpadeo || estado !== 'jugando')) { c.beginPath(); c.arc(x * C + C / 2, TOP + y * C + C / 2, 5.5, 0, 6.283); c.fill(); }
      }
      if (fruta) { c.font = '17px serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(FRUTAS[Math.min(nivel - 1, FRUTAS.length - 1)][0], fruta.x * C + C / 2, TOP + fruta.y * C + C / 2 + 1); }
      if (estado !== 'nivel') {
        if (estado !== 'muerte') fantasmas.forEach(g => dibujarFantasma(c, g));
        dibujarPac(c);
      } else dibujarPac(c);
      c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '800 13px system-ui,sans-serif';
      textos.forEach(t => { c.globalAlpha = Math.min(1, t.vida * 2); c.fillStyle = t.c; c.fillText(t.t, t.x, t.y); });
      c.globalAlpha = 1;
      if (banner) { c.fillStyle = '#ffe14d'; c.font = '800 17px system-ui,sans-serif'; c.fillText(banner, W / 2, TOP + 11 * C + 15); }
      // marcador
      c.textAlign = 'left'; c.fillStyle = '#e8fbff'; c.font = '800 18px system-ui,sans-serif'; c.fillText(String(puntos).padStart(6, '0'), 10, 26);
      c.fillStyle = '#6f93a8'; c.font = '600 11px system-ui,sans-serif'; c.fillText('RÉCORD ' + Math.max(record, puntos), 10, 38);
      c.textAlign = 'center'; c.fillStyle = '#9bd7ee'; c.font = '700 12px system-ui,sans-serif'; c.fillText('NIVEL ' + nivel, W / 2 + 20, 26);
      // vidas y fruta
      const yb = TOP + FILAS * C + 18;
      c.fillStyle = '#ffe14d';
      for (let i = 0; i < Math.max(0, vidas - (estado === 'jugando' || estado === 'listo' ? 1 : 0)); i++) {
        c.beginPath(); c.moveTo(18 + i * 24, yb); c.arc(18 + i * 24, yb, 8, 0.55, 2 * Math.PI - 0.55); c.closePath(); c.fill();
      }
      c.textAlign = 'right'; c.font = '16px serif'; c.textBaseline = 'middle';
      for (let i = 0; i < Math.min(nivel, FRUTAS.length); i++) c.fillText(FRUTAS[i][0], W - 8 - (Math.min(nivel, FRUTAS.length) - 1 - i) * 22, yb);
    }
    c.restore();
  }

  function bucle(ahora) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.033, Math.max(0, (ahora - ultimo) / 1000));
    ultimo = ahora;
    if (estado === 'jugando' || estado === 'listo' || estado === 'muerte' || estado === 'nivel') actualizar(dt); else tiempo += dt;
    dibujar();
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    const b = document.body.classList;
    if (b.contains('examen-on') || b.contains('bj-on') || b.contains('ah-on') || b.contains('ga-on')) return;      // no se mezcla con otro juego
    activo = true; sesion++;
    if (emo === 'dormir') cara('neutral');
    b.add('pm-on');
    raiz.classList.add('on');
    medir();
    btnPausa.style.visibility = 'hidden';
    nuevoNivel(); estado = 'menu'; banner = null;                       // se ve el laberinto detrás del menú
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('abierto')));
    ultimo = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
    cartaMenu();
    decir('¡Vamos a jugar a Pacman! Toca jugar.');
  }
  function cerrar() {
    sesion++;
    activo = false; estado = null;
    cancelAnimationFrame(raf); raf = 0;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('pm-on');
    ocultarCarta();
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 450);
  }
  raiz.querySelector('.pm-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  btnPausa.onclick = ev => { ev.stopPropagation(); pausar(); };
  document.addEventListener('keydown', ev => {
    if (!activo) return;
    const k = ev.key.toLowerCase();
    if (k === 'escape') { cerrar(); return; }
    if (k === 'p') { (estado === 'pausa' || estado === 'pausaListo') ? reanudar() : pausar(); return; }
    const d = { arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0], arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1] }[k];
    if (d) { quiere(d[0], d[1]); ev.preventDefault(); }
  });
  document.addEventListener('visibilitychange', () => { if (activo && document.hidden) pausar(); });

  // ===== Voz =====
  const PIDE = t => {
    if (t.split(' ').length > 9) return false;
    if (/\b(que es|como se|cuando|por que|quien|reglas|historia|significa)\b/.test(t)) return false;
    if (/^(el )?(pac ?man|comecocos|come cocos)$/.test(t)) return true;
    const juego = /\b(pac ?man|pac man|pacmal|comecocos|come cocos|fantasmitas|fantasmas)\b/.test(t);
    const verbo = /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar|vamos)\b/.test(t);
    return juego && verbo;
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const escuchar = t => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'menu') { if (/\b(jugar|empezar|empieza|empecemos|comenzar|comienza|dale|vamos|listo|si|juguemos)\b/.test(t)) empezar(); return; }
    if (estado === 'pausa' || estado === 'pausaListo') { if (/\b(continuar|continua|continuemos|seguir|sigue|seguimos|reanudar|reanuda|dale|vamos)\b/.test(t)) reanudar(); return; }
    if (estado === 'jugando' || estado === 'listo') {
      if (/\b(pausa|pausar|espera|esperame|alto|para|detente)\b/.test(t)) { pausar(); return; }
      if (/\b(arriba|sube|subir|norte)\b/.test(t)) quiere(0, -1);
      else if (/\b(abajo|baja|bajar|sur)\b/.test(t)) quiere(0, 1);
      else if (/\b(izquierda|izquierdo|oeste)\b/.test(t)) quiere(-1, 0);
      else if (/\b(derecha|derecho|este)\b/.test(t)) quiere(1, 0);
      return;
    }
    if (estado === 'fin') {
      if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t) && !/\b(otra|nueva|de nuevo)\b/.test(t)) { cerrar(); return; }
      if (/\b(otra|otro|nueva|de nuevo|dale|si|sigamos|seguimos|continuar|continuemos|jugar|repetir|empezar)\b/.test(t)) empezar();
    }
  };

  const oyoSinPacman = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { abrir(); return; }
      oyoSinPacman(texto);
      return;
    }
    escuchar(norm(texto));                                  // mientras se juega no se atiende a la IA (y se oyen las órdenes aunque Rocky hable)
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🟡 pacman';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  window.pacman = { abrir, cerrar, pide: texto => PIDE(norm(texto)) };
}
