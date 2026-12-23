// ===== GALAXIA (estilo Galaga): defiende el espacio con la nave de Rocky =====
// Tu nave dispara sola. Las naves enemigas entran en formación, se balancean y se lanzan en picada contra ti;
// además caen rocas del espacio que puedes romper a tiros (las grandes se parten en dos).
// Se abre desde el panel ⚙ (sección "Juegos" > 🚀 galaxia) o por voz: "juguemos galaga", "quiero jugar a las naves".
//
// Cómo jugar:  Celular: arrastra el dedo por la pantalla y la nave te sigue (dispara sola).
//              Teclado: ← → (o A D) para moverte · P = pausa · Esc = salir.
//              Por voz:  "pausa" · "continuar" · "salir"
// Regalos que sueltan los enemigos:  ⚡ más disparos (hasta 3) · 🛡 escudo · ❤ vida extra
// 10 niveles distintos: nivel 4 lluvia de rocas, nivel 5 Acorazado, nivel 10 Nave Nodriza.
//
// Para ajustar la dificultad cambia los valores de AJUSTES (más abajo).
{
  // ===== AJUSTES (edita aquí) =====
  const VIDAS = 3;                  // vidas al empezar
  const MAX_VIDAS = 5;              // máximo de vidas (con los regalos ❤)
  const DISPARO_CADA = 0.2;         // segundos entre disparos (menos = dispara más rápido)
  const PROB_REGALO = 0.1;          // probabilidad de que un enemigo suelte un regalo (0.1 = 10%)
  const NIVEL_INICIAL = 1;          // para probar: pon 5 o 10 y empiezas en ese jefe
  const BONO_TORMENTA = 500;        // puntos por sobrevivir la lluvia de rocas
  const HABLAR = true;              // false = Rocky no dice nada en voz alta
  const CLAVE = 'rostroGalaga';
  const ALTO = 640;                 // tamaño interno del campo de juego (no hace falta tocarlo)

  // ===== LOS 10 NIVELES =====
  // vel = velocidad de picada · pican = cuántos atacan a la vez · tiro = segundos entre disparos (0 = no disparan)
  // abanico = balas por disparo · duro = golpes extra · forma = dibujo de la formación
  const NIVELES = [
    { nom: 'Reconocimiento', cols: 5, filas: 2, vel: 140, pican: 1, tiro: 0, abanico: 1 },
    { nom: 'Enjambre en V', cols: 7, filas: 3, vel: 175, pican: 2, tiro: 2, abanico: 1, forma: 'v' },
    { nom: 'Fuego en abanico', cols: 7, filas: 4, vel: 185, pican: 2, tiro: 1.8, abanico: 3, forma: 'rombo' },
    { nom: 'Lluvia de rocas', tormenta: true },
    { nom: '¡EL ACORAZADO!', jefe: 1 },
    { nom: 'Kamikazes', cols: 8, filas: 3, vel: 300, pican: 6, tiro: 0, abanico: 1, forma: 'alas' },
    { nom: 'Flota blindada', cols: 7, filas: 4, vel: 200, pican: 3, tiro: 1.3, abanico: 3, duro: 2 },
    { nom: 'Campo minado', cols: 8, filas: 3, vel: 230, pican: 4, tiro: 1.1, abanico: 1, forma: 'v', rocas: 1.3 },
    { nom: 'Guardia de élite', cols: 8, filas: 5, vel: 260, pican: 5, tiro: 0.8, abanico: 3, duro: 1, forma: 'alas' },
    { nom: '¡LA NAVE NODRIZA!', jefe: 2 }
  ];
  const nivel = () => NIVELES[oleada - 1];

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const azar = (a, b) => a + Math.random() * (b - a);
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const bez = (a, b, c, u) => (1 - u) * (1 - u) * a + 2 * (1 - u) * u * b + u * u * c;
  const cerca = (a, b, r) => (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y) < r * r;

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, raf = 0, ultimo = 0, tCara = 0;
  let W = 360, esc = 1;                                           // ancho interno y escala a pantalla
  let jug, balas, balasE, enemigos, rocas, regalos, parts, textos;
  let puntos = 0, record = 0, oleada = 1, vidas = VIDAS;
  let tiempo = 0, tOleada = 0, tPica = 2, tDisp = 2, tRoca = 5, tTormenta = 0, tormenta = false, tSig = 0, tFinal = 0;
  let banner = null, sacudida = 0, tx = null, jefe = null;
  const teclas = {};
  const estrellas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random() * ALTO, v: azar(15, 90), r: azar(.5, 1.6) }));
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (s) record = s.r | 0;
  } catch (_) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ r: record })); } catch (_) {} };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #ga{position:fixed;inset:0;z-index:40;display:none;background:radial-gradient(circle at 50% 30%,#0b1a30,#02040a 70%);
      touch-action:none;opacity:0;transition:opacity .4s ease;font-family:system-ui,sans-serif;color:#cfe9f5}
    #ga.on{display:block}
    #ga.abierto{opacity:1}
    #ga .ga-lienzo{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:#050a14;box-shadow:0 0 0 1px #12304a,0 0 40px rgba(106,244,255,.1);touch-action:none}
    #ga .ga-btns{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));right:10px;display:flex;gap:8px;z-index:2}
    #ga .ga-btns button{width:38px;height:38px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:rgba(11,22,36,.85);color:#9bd7ee;font:600 16px/1 system-ui,sans-serif;touch-action:manipulation}
    #ga .ga-btns button:active{background:#12304a}
    #ga .ga-carta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(88vw,380px);box-sizing:border-box;padding:18px 16px 16px;
      text-align:center;background:linear-gradient(rgba(10,22,36,.95),rgba(4,9,16,.97));border:1px solid #1d3a52;border-radius:22px;
      box-shadow:0 0 50px rgba(106,244,255,.15);z-index:3;display:none}
    #ga .ga-carta.on{display:block;animation:gaPop .35s cubic-bezier(.2,.9,.3,1.2)}
    @keyframes gaPop{from{opacity:0;transform:translate(-50%,-46%) scale(.9)}to{opacity:1;transform:translate(-50%,-50%)}}
    #ga .ga-t{font:800 22px system-ui,sans-serif;color:#e8fbff;margin-bottom:6px}
    #ga .ga-s{font:600 14px/1.45 system-ui,sans-serif;color:#9bd7ee;margin:4px 0}
    #ga .ga-s b{color:#ffd84d}
    #ga .ga-n{font:600 12px/1.4 system-ui,sans-serif;color:#6f93a8;margin:10px 0 2px}
    #ga .ga-botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    #ga .ga-botones button{flex:1 1 40%;font:800 clamp(15px,4.4vw,18px) system-ui,sans-serif;color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:13px 8px;touch-action:manipulation}
    #ga .ga-botones button:active{transform:scale(.95);background:#12405c}
    #ga .ga-botones button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    body.ga-on #camiseta{opacity:0 !important}
    body.ga-on #camToggle,body.ga-on #camRiel{display:none}
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'ga';
  raiz.innerHTML =
    '<canvas class="ga-lienzo"></canvas>' +
    '<div class="ga-btns"><button class="ga-p" type="button" aria-label="Pausa">⏸</button><button class="ga-x" type="button" aria-label="Salir">✕</button></div>' +
    '<div class="ga-carta"></div>';
  document.body.appendChild(raiz);
  const lienzo = raiz.querySelector('.ga-lienzo'), pincel = lienzo.getContext('2d'), carta = raiz.querySelector('.ga-carta');
  const btnPausa = raiz.querySelector('.ga-p');

  const medir = () => {
    const iw = innerWidth, ih = innerHeight;
    W = Math.round(limitar(ALTO * iw / ih, 300, 560));
    esc = Math.min(iw / W, ih / ALTO);
    const d = Math.min(2, window.devicePixelRatio || 1);
    lienzo.style.width = W * esc + 'px';
    lienzo.style.height = ALTO * esc + 'px';
    lienzo.width = Math.round(W * esc * d);
    lienzo.height = Math.round(ALTO * esc * d);
    pincel.setTransform(lienzo.width / W, 0, 0, lienzo.height / ALTO, 0, 0);
  };
  window.addEventListener('resize', () => { if (activo) medir(); });

  // Control: el dedo (o el mouse) mueve la nave. Los toques no llegan a los gestos del personaje.
  const aX = ev => { const r = lienzo.getBoundingClientRect(); tx = (ev.clientX - r.left) / r.width * W; };
  raiz.addEventListener('pointerdown', ev => { if (estado === 'jugando') aX(ev); });
  raiz.addEventListener('pointermove', ev => { if (estado === 'jugando') aX(ev); });
  ['click', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => raiz.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'contextmenu' || (ev === 'touchmove' && estado === 'jugando')) e.preventDefault(); }, { passive: false }));

  // ===== Voz, cara y sonido =====
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.09, r || 0); } catch (_) {} };
  const sDisparo = () => sonido(900, 420, 0.07, 'square', 0.022);
  const sPum = () => sonido(520, 130, 0.14, 'square', 0.05);
  const sBoom = () => { sonido(220, 40, 0.3, 'sawtooth', 0.08); sonido(120, 30, 0.35, 'sine', 0.09, 0.03); };
  const sRoca = () => sonido(160, 70, 0.1, 'sawtooth', 0.05);
  const sRegalo = () => { sonido(600, 900, 0.1, 'sine', 0.09); sonido(900, 1300, 0.14, 'sine', 0.09, 0.1); };
  const sOleada = () => { sonido(440, 440, 0.1); sonido(660, 660, 0.1, 'sine', 0.09, 0.11); sonido(880, 880, 0.2, 'sine', 0.09, 0.22); };
  const sFin = () => { sonido(330, 220, 0.25, 'sine', 0.1); sonido(250, 120, 0.5, 'sine', 0.1, 0.25); };

  // ===== Cartas (menú, pausa, fin) =====
  const boton = (texto, clase, alClic) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    if (clase) b.className = clase;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    return b;
  };
  const mostrarCarta = (titulo, lineas, botones, nota) => {
    carta.innerHTML = '<div class="ga-t">' + titulo + '</div>' + lineas.map(l => '<div class="ga-s">' + l + '</div>').join('') + (nota ? '<div class="ga-n">' + nota + '</div>' : '');
    const fila = document.createElement('div'); fila.className = 'ga-botones';
    botones.forEach(b => fila.appendChild(b));
    carta.appendChild(fila);
    carta.classList.remove('on'); void carta.offsetWidth; carta.classList.add('on');
  };
  const ocultarCarta = () => carta.classList.remove('on');
  const cartaMenu = () => {
    estado = 'menu';
    mostrarCarta('🚀 Galaxia', ['Destruye las naves y las rocas.', 'Récord: <b>' + record + '</b>'],
      [boton('🚀 Jugar', 'princ', empezar), boton('Salir', '', cerrar)],
      '👆 Arrastra el dedo para mover la nave (dispara sola)<br>⌨️ ← → o A D · P pausa');
  };
  const cartaPausa = () => mostrarCarta('⏸ Pausa', ['Puntos: <b>' + puntos + '</b> · Oleada ' + oleada],
    [boton('Continuar', 'princ', reanudar), boton('Salir', '', cerrar)]);
  const cartaFin = nuevo => mostrarCarta(nuevo ? '🏆 ¡Nuevo récord!' : '💥 Fin de la partida',
    ['Puntos: <b>' + puntos + '</b>', 'Llegaste al nivel ' + oleada, 'Récord: <b>' + record + '</b>'],
    [boton('Otra vez', 'princ', empezar), boton('Salir', '', cerrar)]);

  // ===== Creación de cosas =====
  const nuevaRoca = (grande, x, y, vx, vy) => {
    const r = grande ? 24 : 12, pts = [];
    for (let i = 0; i < 9; i++) pts.push(r * azar(.75, 1.05));
    return { x, y, vx, vy, r, gr: grande, hp: grande ? 3 : 1, rot: Math.random() * 6, vr: azar(-1.5, 1.5), pts, flash: 0 };
  };
  const lanzarRoca = () => {
    rocas.push(nuevaRoca(Math.random() < 0.45, azar(20, W - 20), -40, azar(-40, 40), azar(60, 110) + oleada * 10));
  };
  const explosion = (x, y, color, n) => {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283, v = azar(30, 200);
      parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: azar(.3, .8), max: .8, c: i % 3 ? color : '#ffffff', r: azar(1, 2.8) });
    }
  };
  const texto = (x, y, t, c) => textos.push({ x, y, t, c: c || '#ffd84d', vida: 0.9 });
  const sumar = (p, x, y) => { puntos += p; texto(x, y, '+' + p); };

  const slotX = e => W / 2 + (e.c - (e.cols - 1) / 2) * 34 + Math.sin(tiempo * 0.9) * Math.max(6, Math.min(30, (W - (e.cols - 1) * 34) / 2 - 22));
  const slotY = e => 80 + e.f * 32 + Math.sin(tiempo * 1.7 + e.c) * 2;

  function crearEnemigos() {
    const N = nivel(), cols = N.cols, filas = N.filas, mitad = (cols - 1) / 2;
    let i = 0;
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < cols; c++) {
        const d = Math.abs(c - mitad);
        if (N.forma === 'v' && Math.abs(f - Math.round((mitad - d) * (filas - 1) / mitad)) > 1) continue;
        if (N.forma === 'rombo' && d + Math.abs(f - (filas - 1) / 2) * 1.6 > mitad + 0.6) continue;
        if (N.forma === 'alas' && d < 1) continue;
        const tipo = f === 0 && filas >= 3 ? 2 : f < filas / 2 ? 1 : 0, lado = i % 2 ? 1 : -1;
        enemigos.push({ tipo, hp: (tipo === 2 ? 2 : 1) + (N.duro || 0), c, f, cols, estado: 'espera', espera: 1.1 + (i >> 1) * 0.12, u: 0, lado, x: -99, y: -99, t: 0, ph: Math.random() * 6, flash: 0, disp: false });
        i++;
      }
    }
  }

  function crearJefe(clase) {
    const gran = clase === 2;
    jefe = { clase, x: W / 2, y: -90, meta: gran ? 130 : 110, w: gran ? 150 : 96, h: gran ? 70 : 48,
      hp: gran ? 320 : 100, max: gran ? 320 : 100, t: 0, td: 2.5, ts: 4, tl: 6, laser: 0, lx: 0, flash: 0, premio: 0 };
  }

  function iniciarOleada() {
    const N = nivel();
    enemigos = []; balasE = []; rocas = []; jefe = null; tSig = 0;
    tormenta = !!N.tormenta;
    tOleada = 0; tPica = 3; tDisp = 2.5; tRoca = tormenta ? 1.2 : 4;
    if (N.jefe) {
      crearJefe(N.jefe);
      jug.pot = Math.max(jug.pot, N.jefe === 2 ? 3 : 2); jug.esc = 6;       // ayuda para el jefe
    } else if (tormenta) tTormenta = 18;
    else crearEnemigos();
    banner = { t: 2.4, txt: 'Nivel ' + oleada + ': ' + N.nom };
    sOleada();
  }

  // ===== Jefes =====
  const tiroJefe = (x, y, ang, v) => balasE.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v });

  function moverJefe(dt) {
    const b = jefe, gran = b.clase === 2, furia = b.hp < b.max / 2;
    b.t += dt; if (b.flash > 0) b.flash -= dt;
    if (b.y < b.meta) { b.y += 60 * dt; return; }
    b.x = W / 2 + Math.sin(b.t * (furia ? 1.2 : 0.7)) * Math.max(20, (W - b.w) / 2 - 8);
    const boca = b.y + b.h / 2, apunta = Math.atan2(jug.y - boca, jug.x - b.x);
    // abanico
    if ((b.td -= dt) <= 0) {
      const n = gran ? (furia ? 4 : 3) : (furia ? 3 : 2);
      for (let k = -n; k <= n; k++) tiroJefe(b.x, boca, 1.571 + k * 0.22, gran ? 190 : 165);
      b.td = furia ? 1.5 : 2.1;
    }
    // ráfaga apuntada
    if ((gran || furia) && (b.ts -= dt) <= 0) {
      [-b.w / 3, b.w / 3].forEach(dx => { for (let k = 0; k < (gran ? 3 : 1); k++) tiroJefe(b.x + dx, b.y + 10, apunta, 240 + k * 45); });
      b.ts = furia ? 1.8 : 2.8;
    }
    // rayo láser de la nodriza: primero avisa (línea fina) y luego dispara
    if (gran) {
      if (b.laser > 0) {
        b.laser -= dt;
        if (b.laser > 0 && b.laser < 0.8 && Math.abs(jug.x - b.lx) < 22) golpeJugador();
      } else if ((b.tl -= dt) <= 0) { b.laser = 1.9; b.lx = jug.x; b.tl = furia ? 4 : 6; sonido(200, 900, 1, 'sawtooth', 0.05); }
    }
  }

  function dañarJefe() {
    const b = jefe;
    b.hp--; b.flash = 0.06; b.premio++; sRoca();
    if (b.premio >= 40 && b.hp > 0) { b.premio = 0; regalos.push({ x: b.x, y: b.y, tipo: Math.random() < 0.6 ? 1 : 2 }); }
    if (b.hp > 0) return;
    for (let k = 0; k < 6; k++) explosion(b.x + azar(-b.w / 2, b.w / 2), b.y + azar(-20, 20), k % 2 ? '#ff9f2e' : '#ff5d8f', 25);
    sumar(b.clase === 2 ? 10000 : 3000, b.x, b.y);
    sacudida = 0.6; sBoom(); jefe = null; balasE = [];
  }

  function empezar() {
    sesion++;
    ocultarCarta();
    medir();
    puntos = 0; oleada = NIVEL_INICIAL; vidas = VIDAS; tiempo = 0; tFinal = 0; sacudida = 0; tx = null;
    jug = { x: W / 2, y: ALTO - 70, cd: 0, pot: 1, esc: 0, inv: 2, rev: 0 };
    balas = []; balasE = []; enemigos = []; rocas = []; regalos = []; parts = []; textos = [];
    estado = 'jugando';
    btnPausa.style.visibility = 'visible';
    iniciarOleada();
    cara('neutral');
  }

  function pausar() {
    if (estado !== 'jugando' || tFinal > 0) return;
    estado = 'pausa'; cartaPausa();
  }
  function reanudar() {
    if (estado !== 'pausa') return;
    ocultarCarta(); estado = 'jugando'; ultimo = performance.now();
  }

  function terminar() {
    tFinal = 1.6; jug.rev = 99;
    sFin();
  }
  function fin() {
    estado = 'fin'; tFinal = 0;
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; guardar(); }
    btnPausa.style.visibility = 'hidden';
    cartaFin(nuevo);
    decir(nuevo ? '¡Nuevo récord! ' + puntos + ' puntos. ¡Qué buen piloto!' : 'Fin de la partida. Hiciste ' + puntos + ' puntos. ¿Otra vez?');
  }

  function victoria() {
    estado = 'fin';
    if (puntos > record) { record = puntos; guardar(); }
    btnPausa.style.visibility = 'hidden';
    mostrarCarta('🏆 ¡Salvaste la galaxia!', ['Completaste los 10 niveles.', 'Puntos: <b>' + puntos + '</b>'],
      [boton('Otra vez', 'princ', empezar), boton('Salir', '', cerrar)]);
    decir('¡Increíble! Destruiste la nave nodriza y salvaste la galaxia.');
  }

  // ===== Reglas =====
  function golpeJugador() {
    if (jug.rev > 0 || jug.inv > 0) return;
    if (jug.esc > 0) { jug.esc = 0; jug.inv = 1; sonido(300, 600, 0.15, 'sine', 0.08); return; }
    vidas--; explosion(jug.x, jug.y, '#6af4ff', 32); sacudida = 0.35; sBoom();
    jug.pot = Math.max(1, jug.pot - 1);
    if (vidas <= 0) terminar(); else { jug.rev = 1; jug.inv = 3; }
  }

  function matarEnemigo(e) {
    const base = [50, 80, 150][e.tipo], p = e.estado === 'pica' ? base * 2 : base;
    sumar(p, e.x, e.y);
    explosion(e.x, e.y, ['#ffd84d', '#ff6b9a', '#7dff6b'][e.tipo], 14);
    sPum();
    if (Math.random() < PROB_REGALO) {
      const r = Math.random();
      regalos.push({ x: e.x, y: e.y, tipo: r < 0.6 ? 0 : r < 0.88 ? 1 : 2 });
    }
    enemigos.splice(enemigos.indexOf(e), 1);
  }

  function dañarRoca(r, d) {
    r.hp -= d; r.flash = 0.1;
    if (r.hp > 0) { sRoca(); return; }
    explosion(r.x, r.y, '#aab6c6', r.gr ? 16 : 8);
    sumar(r.gr ? 50 : 20, r.x, r.y);
    sRoca();
    if (r.gr) { rocas.push(nuevaRoca(false, r.x - 8, r.y, r.vx - 55, r.vy + 10), nuevaRoca(false, r.x + 8, r.y, r.vx + 55, r.vy + 10)); }
    rocas.splice(rocas.indexOf(r), 1);
  }

  function dispararEnemigo(e) {
    const ang = limitar(Math.atan2(jug.y - e.y, jug.x - e.x), 1.05, 2.09);
    const v = 180 + oleada * 12, n = nivel().abanico || 1;
    for (let k = 0; k < n; k++) { const a = ang + (k - (n - 1) / 2) * 0.28; balasE.push({ x: e.x, y: e.y + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); }
  }

  function actualizar(dt) {
    tiempo += dt; tOleada += dt;
    if (sacudida > 0) sacudida -= dt;
    if (banner && (banner.t -= dt) <= 0) banner = null;

    // --- jugador ---
    const dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
    if (jug.rev > 0) {
      if (jug.rev < 90 && (jug.rev -= dt) <= 0) { jug.rev = 0; jug.x = W / 2; tx = null; }
    } else {
      if (dir) { jug.x += dir * 290 * dt; tx = null; }
      else if (tx !== null) jug.x += (tx - jug.x) * Math.min(1, dt * 16);
      jug.x = limitar(jug.x, 18, W - 18);
      jug.cd -= dt;
      if (jug.cd <= 0) {
        jug.cd = DISPARO_CADA * (jug.pot >= 3 ? 0.9 : 1);
        const y = jug.y - 18, b = (dx, vx) => balas.push({ x: jug.x + dx, y, vx: vx || 0, vy: -600 });
        if (jug.pot === 1) b(0); else if (jug.pot === 2) { b(-7); b(7); } else { b(0); b(-10, -80); b(10, 80); }
        sDisparo();
      }
    }
    if (jug.inv > 0) jug.inv -= dt;
    if (jug.esc > 0) jug.esc -= dt;

    // --- estrellas, partículas, textos ---
    estrellas.forEach(s => { s.y += s.v * dt; if (s.y > ALTO) { s.y = 0; s.x = Math.random(); } });
    parts = parts.filter(p => (p.vida -= dt) > 0);
    parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.98; p.vy *= 0.98; });
    textos = textos.filter(t => (t.vida -= dt) > 0);
    textos.forEach(t => { t.y -= 30 * dt; });

    // --- balas ---
    balas.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    balas = balas.filter(b => b.y > -20 && b.x > -20 && b.x < W + 20);
    balasE.forEach(b => { b.x += b.vx * dt; b.y += b.vy * dt; });
    balasE = balasE.filter(b => b.y < ALTO + 20 && b.x > -20 && b.x < W + 20);

    // --- enemigos ---
    const n0 = enemigos.length;
    let picando = 0;
    enemigos.forEach(e => {
      if (e.flash > 0) e.flash -= dt;
      if (e.estado === 'espera') { if ((e.espera -= dt) <= 0) e.estado = 'entra'; return; }
      if (e.estado === 'entra') {
        e.u += dt / 1.8;
        const u = Math.min(1, e.u), sx = slotX(e), sy = slotY(e);
        e.x = bez(e.lado < 0 ? -30 : W + 30, e.lado < 0 ? W * 0.85 : W * 0.15, sx, u);
        e.y = bez(120, ALTO * 0.62, sy, u);
        if (e.u >= 1) e.estado = 'form';
      } else if (e.estado === 'form') {
        e.x = slotX(e); e.y = slotY(e);
      } else if (e.estado === 'pica') {
        picando++;
        e.t += dt;
        e.y += nivel().vel * dt;
        e.x += ((jug.x - e.x) * 0.55 + Math.cos(e.t * 3.2 + e.ph) * 120) * dt;
        e.x = limitar(e.x, 12, W - 12);
        if (!e.disp && e.t > 0.5 && e.y < ALTO * 0.6) { e.disp = true; dispararEnemigo(e); }
        if (e.y > ALTO + 30) { e.y = -30; e.x = slotX(e); e.estado = 'vuelve'; }
      } else if (e.estado === 'vuelve') {
        picando++;
        const sx = slotX(e), sy = slotY(e), dx = sx - e.x, dy = sy - e.y, d = Math.hypot(dx, dy);
        if (d < 6) e.estado = 'form'; else { e.x += dx / d * 230 * dt; e.y += dy / d * 230 * dt; }
      }
    });
    if (jefe) moverJefe(dt);
    // picadas y disparos desde la formación
    const enForm = enemigos.filter(e => e.estado === 'form');
    if (tOleada > 4 && enForm.length) {
      tPica -= dt;
      if (tPica <= 0 && picando < nivel().pican) {
        const e = enForm[rnd(0, enForm.length - 1)];
        e.estado = 'pica'; e.t = 0; e.disp = false;
        tPica = Math.max(0.25, 2.2 - oleada * 0.22) * azar(0.7, 1.3);
      }
      if (nivel().tiro) {
        tDisp -= dt;
        if (tDisp <= 0) { dispararEnemigo(enForm[rnd(0, enForm.length - 1)]); tDisp = nivel().tiro * azar(0.7, 1.3); }
      }
    }

    // --- rocas ---
    if (tormenta ? tTormenta > 0 : !jefe && nivel().rocas && tOleada > 3) {
      tRoca -= dt;
      if (tRoca <= 0) { lanzarRoca(); tRoca = tormenta ? 0.42 : nivel().rocas; }
    }
    rocas.forEach(r => { r.x += r.vx * dt; r.y += r.vy * dt; r.rot += r.vr * dt; if (r.flash > 0) r.flash -= dt; });
    rocas = rocas.filter(r => r.y < ALTO + 50 && r.x > -70 && r.x < W + 70);

    // --- regalos ---
    regalos.forEach(g => { g.y += 90 * dt; });
    regalos = regalos.filter(g => g.y < ALTO + 20);

    // --- choques: tus balas ---
    for (let i = balas.length - 1; i >= 0; i--) {
      const b = balas[i];
      let dado = false;
      if (jefe && Math.abs(b.x - jefe.x) < jefe.w / 2 && Math.abs(b.y - jefe.y) < jefe.h / 2) { dañarJefe(); balas.splice(i, 1); continue; }
      for (const e of enemigos) {
        if (e.estado === 'espera') continue;
        if (cerca(b, e, e.tipo === 2 ? 15 : 12)) {
          dado = true;
          if (--e.hp <= 0) matarEnemigo(e); else { e.flash = 0.1; sRoca(); }
          break;
        }
      }
      if (!dado) for (const r of rocas) { if (cerca(b, r, r.r)) { dado = true; dañarRoca(r, 1); break; } }
      if (dado) balas.splice(i, 1);
    }

    // --- choques contra el jugador ---
    if (jug.rev <= 0) {
      for (const e of enemigos.slice()) {
        if (e.estado !== 'espera' && cerca(e, jug, 18)) {
          if (jug.inv <= 0 && jug.esc <= 0) matarEnemigo(e);
          golpeJugador();
        }
      }
      for (const r of rocas.slice()) if (cerca(r, jug, r.r + 8)) { dañarRoca(r, 3); golpeJugador(); }
      for (let i = balasE.length - 1; i >= 0; i--) if (cerca(balasE[i], jug, 11)) { balasE.splice(i, 1); golpeJugador(); }
      for (let i = regalos.length - 1; i >= 0; i--) {
        const g = regalos[i];
        if (!cerca(g, jug, 24)) continue;
        regalos.splice(i, 1); sRegalo();
        if (g.tipo === 0) { jug.pot = Math.min(3, jug.pot + 1); texto(jug.x, jug.y - 24, jug.pot >= 3 ? 'TRIPLE' : 'DOBLE', '#ffd84d'); }
        else if (g.tipo === 1) { jug.esc = 8; texto(jug.x, jug.y - 24, 'ESCUDO', '#6af4ff'); }
        else { vidas = Math.min(MAX_VIDAS, vidas + 1); texto(jug.x, jug.y - 24, '+1 ❤', '#ff6b6b'); }
      }
    }

    // --- fin de la partida (pequeña pausa para ver la explosión) ---
    if (tFinal > 0) { if ((tFinal -= dt) <= 0) fin(); return; }

    // --- ¿oleada terminada? ---
    let lista = false;
    if (tormenta) lista = tTormenta <= 0 && (rocas.length === 0 || tTormenta < -6);
    else lista = !jefe && n0 === 0 && enemigos.length === 0 && tOleada > 2;
    if (tormenta && tTormenta > -10) tTormenta -= dt;
    if (lista) {
      if (tSig === 0) {
        tSig = 1.6;
        if (tormenta) { puntos += BONO_TORMENTA; banner = { t: 2, txt: '¡Sobreviviste! +' + BONO_TORMENTA }; }
        else banner = { t: 1.5, txt: '¡Nivel superado!' };
      }
    }
    if (tSig > 0 && (tSig -= dt) <= 0) {
      if (oleada >= NIVELES.length) victoria(); else { oleada++; iniciarOleada(); }
    }
  }

  // ===== Dibujo =====
  const COL_ENE = [['#ffd84d', '#3b8cff'], ['#ff5d8f', '#ffb3cc'], ['#7dff6b', '#a45bff']];
  function dibujarNave(x, y) {
    const c = pincel;
    c.save(); c.translate(x, y);
    const f = 8 + Math.random() * 7;
    c.fillStyle = '#ff9f2e'; c.beginPath(); c.moveTo(-5, 12); c.lineTo(0, 12 + f); c.lineTo(5, 12); c.fill();
    c.fillStyle = '#ffe58a'; c.beginPath(); c.moveTo(-2.5, 12); c.lineTo(0, 12 + f * 0.55); c.lineTo(2.5, 12); c.fill();
    c.fillStyle = '#cfeaff'; c.strokeStyle = '#6af4ff'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(0, -20); c.lineTo(7, -3); c.lineTo(19, 12); c.lineTo(8, 9); c.lineTo(0, 15); c.lineTo(-8, 9); c.lineTo(-19, 12); c.lineTo(-7, -3); c.closePath();
    c.fill(); c.stroke();
    c.fillStyle = '#04070d'; c.beginPath(); c.ellipse(0, -2, 6, 8, 0, 0, 6.283); c.fill();
    c.fillStyle = '#6af4ff';                                              // los ojos de Rocky en la cabina
    c.beginPath(); c.ellipse(-2.4, -2.5, 1.5, 3, 0, 0, 6.283); c.ellipse(2.4, -2.5, 1.5, 3, 0, 0, 6.283); c.fill();
    c.restore();
  }
  function dibujarEnemigo(e) {
    const c = pincel, [a, b] = COL_ENE[e.tipo], ala = Math.sin(tiempo * 14 + e.ph) * 0.5;
    c.save(); c.translate(e.x, e.y);
    if (e.estado === 'pica') c.rotate(Math.sin(e.t * 3.2 + e.ph) * 0.3);
    const cuerpo = e.flash > 0 ? '#ffffff' : a;
    if (e.tipo === 0) {                                                   // abeja
      c.fillStyle = b; [-1, 1].forEach(s => { c.save(); c.rotate(s * (0.5 + ala)); c.beginPath(); c.ellipse(s * 10, -3, 8, 4, 0, 0, 6.283); c.fill(); c.restore(); });
      c.fillStyle = cuerpo; c.beginPath(); c.ellipse(0, 0, 8, 10, 0, 0, 6.283); c.fill();
      c.fillStyle = '#04070d'; c.fillRect(-7, -1, 14, 2.5); c.fillRect(-6, 4, 12, 2);
    } else if (e.tipo === 1) {                                            // mariposa
      c.fillStyle = e.flash > 0 ? '#fff' : b;
      [-1, 1].forEach(s => { c.save(); c.scale(s, 1 + ala * 0.4); c.beginPath(); c.moveTo(2, 0); c.lineTo(13, -10); c.lineTo(12, 4); c.lineTo(5, 10); c.closePath(); c.fill(); c.restore(); });
      c.fillStyle = cuerpo; c.beginPath(); c.ellipse(0, 0, 5, 10, 0, 0, 6.283); c.fill();
    } else {                                                              // jefe
      const danado = e.hp < 2;
      c.fillStyle = e.flash > 0 ? '#fff' : danado ? '#ff9d4d' : a;
      c.beginPath(); c.ellipse(0, 0, 14, 11, 0, 0, 6.283); c.fill();
      c.fillStyle = b; c.beginPath(); c.moveTo(-14, -2); c.lineTo(-20, -12 + ala * 4); c.lineTo(-8, -8); c.moveTo(14, -2); c.lineTo(20, -12 + ala * 4); c.lineTo(8, -8); c.fill();
      c.fillRect(-10, 6, 5, 7); c.fillRect(5, 6, 5, 7);
    }
    c.fillStyle = '#ff2a2a'; c.beginPath(); c.arc(-3.5, -2, 1.8, 0, 6.283); c.arc(3.5, -2, 1.8, 0, 6.283); c.fill();
    c.restore();
  }
  function dibujarJefe(b) {
    const c = pincel, w = b.w / 2, h = b.h / 2, gran = b.clase === 2;
    if (b.laser > 0) {
      const fuerte = b.laser < 0.8;
      c.fillStyle = fuerte ? 'rgba(255,70,200,.85)' : 'rgba(255,70,200,.35)';
      c.fillRect(b.lx - (fuerte ? 18 : 1), b.y + h, fuerte ? 36 : 2, ALTO);
    }
    c.save(); c.translate(b.x, b.y);
    c.fillStyle = b.flash > 0 ? '#ffffff' : gran ? '#8b3dff' : '#c0392b';
    c.strokeStyle = gran ? '#ff46c8' : '#ffb347'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-w, -h * 0.3); c.lineTo(-w * 0.5, -h); c.lineTo(w * 0.5, -h); c.lineTo(w, -h * 0.3);
    c.lineTo(w * 0.6, h * 0.6); c.lineTo(0, h); c.lineTo(-w * 0.6, h * 0.6); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#04070d'; [-w / 2, w / 2].forEach(x => c.fillRect(x - 6, h * 0.2, 12, h * 0.7));       // cañones
    c.fillStyle = Math.floor(tiempo * 6) % 2 ? '#ff2a2a' : '#ffd84d';
    c.beginPath(); c.arc(0, -h * 0.15, gran ? 14 : 9, 0, 6.283); c.fill();
    c.restore();
    c.fillStyle = '#22303f'; c.fillRect(W / 2 - 100, 60, 200, 8);                                       // barra de vida
    c.fillStyle = '#ff4d4d'; c.fillRect(W / 2 - 100, 60, 200 * b.hp / b.max, 8);
  }

  function dibujarRoca(r) {
    const c = pincel;
    c.save(); c.translate(r.x, r.y); c.rotate(r.rot);
    c.beginPath();
    r.pts.forEach((p, i) => { const a = i / r.pts.length * 6.283; i ? c.lineTo(Math.cos(a) * p, Math.sin(a) * p) : c.moveTo(p, 0); });
    c.closePath();
    c.fillStyle = r.flash > 0 ? '#e8eef7' : '#3a4452'; c.fill();
    c.strokeStyle = '#8fa0b3'; c.lineWidth = 1.6; c.stroke();
    if (r.gr) { c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(-5, -4, 5, 0, 6.283); c.arc(6, 6, 3.5, 0, 6.283); c.fill(); }
    c.restore();
  }
  function dibujarRegalo(g) {
    const c = pincel, col = ['#ffd84d', '#6af4ff', '#ff6b6b'][g.tipo];
    c.save(); c.translate(g.x, g.y);
    c.fillStyle = 'rgba(4,9,16,.85)'; c.strokeStyle = col; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, 11 + Math.sin(tiempo * 8) * 1.2, 0, 6.283); c.fill(); c.stroke();
    c.fillStyle = col; c.font = '700 13px system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(['⚡', '🛡', '❤'][g.tipo], 0, 1);
    c.restore();
  }

  function dibujar() {
    const c = pincel;
    c.save();
    c.fillStyle = '#050a14'; c.fillRect(0, 0, W, ALTO);
    estrellas.forEach(s => { c.fillStyle = 'rgba(255,255,255,' + (0.25 + s.r / 2.4) + ')'; c.fillRect(s.x * W, s.y, s.r, s.r); });
    if (estado === 'jugando' || estado === 'pausa' || estado === 'fin') {
      if (sacudida > 0) c.translate(azar(-4, 4) * sacudida * 3, azar(-4, 4) * sacudida * 3);
      rocas.forEach(dibujarRoca);
      enemigos.forEach(e => { if (e.estado !== 'espera') dibujarEnemigo(e); });
      if (jefe) dibujarJefe(jefe);
      regalos.forEach(dibujarRegalo);
      c.fillStyle = '#ffe58a';
      balas.forEach(b => c.fillRect(b.x - 1.5, b.y - 7, 3, 12));
      c.fillStyle = '#ff5a5a';
      balasE.forEach(b => { c.beginPath(); c.arc(b.x, b.y, 3.5, 0, 6.283); c.fill(); });
      if (jug.rev <= 0 && (jug.inv <= 0 || Math.floor(tiempo * 14) % 2)) {
        dibujarNave(jug.x, jug.y);
        if (jug.esc > 0 && (jug.esc > 2 || Math.floor(tiempo * 10) % 2)) {
          c.strokeStyle = 'rgba(106,244,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(jug.x, jug.y, 27, 0, 6.283); c.stroke();
        }
      }
      parts.forEach(p => { c.globalAlpha = Math.max(0, p.vida / p.max); c.fillStyle = p.c; c.fillRect(p.x, p.y, p.r, p.r); });
      c.globalAlpha = 1;
      c.textAlign = 'center'; c.font = '800 14px system-ui,sans-serif';
      textos.forEach(t => { c.globalAlpha = Math.min(1, t.vida * 2); c.fillStyle = t.c; c.fillText(t.t, t.x, t.y); });
      c.globalAlpha = 1;
      // marcador
      c.textAlign = 'left'; c.textBaseline = 'alphabetic';
      c.fillStyle = '#e8fbff'; c.font = '800 18px system-ui,sans-serif'; c.fillText(String(puntos).padStart(6, '0'), 12, 28 + 4);
      c.fillStyle = '#6f93a8'; c.font = '600 11px system-ui,sans-serif'; c.fillText('RÉCORD ' + Math.max(record, puntos), 12, 48);
      c.textAlign = 'right'; c.fillStyle = '#9bd7ee'; c.font = '700 12px system-ui,sans-serif'; c.fillText('NIVEL ' + oleada + '/10', W - 12, ALTO - 14);
      c.save(); c.translate(0, 0);                                        // vidas
      for (let i = 0; i < vidas; i++) { c.save(); c.translate(22 + i * 26, ALTO - 20); c.scale(.55, .55); c.fillStyle = '#cfeaff'; c.beginPath(); c.moveTo(0, -20); c.lineTo(7, -3); c.lineTo(19, 12); c.lineTo(0, 15); c.lineTo(-19, 12); c.lineTo(-7, -3); c.closePath(); c.fill(); c.restore(); }
      c.restore();
      if (banner) {
        c.globalAlpha = Math.min(1, banner.t * 1.5); c.textAlign = 'center'; c.fillStyle = '#6af4ff';
        c.font = '800 28px system-ui,sans-serif'; c.fillText(banner.txt, W / 2, ALTO * 0.42); c.globalAlpha = 1;
      }
    }
    c.restore();
  }

  function bucle(ahora) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.033, Math.max(0, (ahora - ultimo) / 1000));
    ultimo = ahora;
    if (estado === 'jugando') actualizar(dt);
    else estrellas.forEach(s => { s.y += s.v * dt * 0.5; if (s.y > ALTO) { s.y = 0; s.x = Math.random(); } });
    dibujar();
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    const b = document.body.classList;
    if (b.contains('examen-on') || b.contains('bj-on') || b.contains('ah-on')) return;      // no se mezcla con otro juego
    activo = true; sesion++;
    if (emo === 'dormir') cara('neutral');
    b.add('ga-on');
    raiz.classList.add('on');
    medir();
    btnPausa.style.visibility = 'hidden';
    jug = { x: W / 2, y: ALTO - 70, cd: 0, pot: 1, esc: 0, inv: 0, rev: 0 };
    balas = []; balasE = []; enemigos = []; rocas = []; regalos = []; parts = []; textos = [];
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('abierto')));
    ultimo = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
    cartaMenu();
    decir('¡A defender la galaxia! Toca jugar.');
  }
  function cerrar() {
    sesion++;
    activo = false; estado = null; tFinal = 0;
    clearTimeout(tCara);
    cancelAnimationFrame(raf); raf = 0;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('ga-on');
    ocultarCarta();
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 450);
  }
  raiz.querySelector('.ga-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  btnPausa.onclick = ev => { ev.stopPropagation(); pausar(); };
  document.addEventListener('keydown', ev => {
    if (!activo) return;
    const k = ev.key.toLowerCase();
    if (k === 'escape') { cerrar(); return; }
    if (k === 'arrowleft' || k === 'a') teclas.izq = true;
    if (k === 'arrowright' || k === 'd') teclas.der = true;
    if (k === 'p') estado === 'pausa' ? reanudar() : pausar();
    if (estado === 'jugando' && (k === 'arrowleft' || k === 'arrowright' || k === ' ')) ev.preventDefault();
  });
  document.addEventListener('keyup', ev => {
    const k = ev.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') teclas.izq = false;
    if (k === 'arrowright' || k === 'd') teclas.der = false;
  });
  document.addEventListener('visibilitychange', () => { if (activo && document.hidden) pausar(); });

  // ===== Voz =====
  const PIDE = t => {
    if (t.split(' ').length > 9) return false;
    if (/\b(que es|como se|cuando|por que|quien|reglas|historia|significa)\b/.test(t)) return false;
    if (/^(el )?(galaga|galaxia|marcianitos?)$/.test(t)) return true;
    const juego = /\b(galaga|galaxia|marcianitos?|naves|space invaders|invasores|disparar|matamarcianos)\b/.test(t);
    const verbo = /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar|vamos)\b/.test(t);
    return juego && verbo;
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const escuchar = t => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'menu') { if (/\b(jugar|empezar|empieza|empecemos|comenzar|comienza|dale|vamos|listo|si|juguemos)\b/.test(t)) empezar(); return; }
    if (estado === 'pausa') { if (/\b(continuar|continua|continuemos|seguir|sigue|seguimos|reanudar|reanuda|dale|vamos)\b/.test(t)) reanudar(); return; }
    if (estado === 'jugando') { if (/\b(pausa|pausar|espera|esperame|alto|para|detente)\b/.test(t)) pausar(); return; }
    if (estado === 'fin') {
      if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t) && !/\b(otra|nueva|de nuevo)\b/.test(t)) { cerrar(); return; }
      if (/\b(otra|otro|nueva|de nuevo|dale|si|sigamos|seguimos|continuar|continuemos|jugar|repetir|empezar)\b/.test(t)) empezar();
    }
  };

  const oyoSinGalaga = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { abrir(); return; }
      oyoSinGalaga(texto);
      return;
    }
    if (ocupado) return;                                   // mientras se juega no se atiende a la IA
    escuchar(norm(texto));
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🚀 galaxia';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  window.galaga = { abrir, cerrar, pide: texto => PIDE(norm(texto)) };
}
