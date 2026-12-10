// ===== SUDOKU: completa la cuadrícula sin repetir números =====
// Cada fila, cada columna y cada cuadro de 3×3 debe tener los números del 1 al 9 una sola vez.
// Rocky te prepara un sudoku nuevo (siempre con una única solución), te anima, te da pistas y celebra contigo.
// Se abre desde el panel ⚙ (sección "Juegos" > 🔢 sudoku) o por voz: "juguemos sudoku".
//
// Cómo jugar:  toca una casilla y luego un número del teclado.
//              ✏️ Notas: anota candidatos pequeños en la casilla · 🧽 Borrar · ↩️ Deshacer · 💡 Pista
//              Por voz:  "fila 3 columna 5" · "pon el 7" · "borra" · "pista" · "deshacer" · "notas" · "salir"
//              Teclado (en computadora): 1-9 pone, flechas mueven, Retroceso borra, N activa las notas.
// La partida se guarda sola: al volver a abrir el juego puedes continuarla.
{
  // ===== AJUSTES (edita aquí) =====
  const PISTAS_MAX = 3;                      // pistas por partida
  const ERRORES_MAX = 3;                     // errores permitidos (0 = sin límite)
  const CORREGIR_AL_INSTANTE = true;         // true = una casilla equivocada se pinta de rojo y cuenta como error
  const HABLAR = true;                       // false = Rocky no dice nada en voz alta
  const DADOS = { facil: 42, medio: 34, dificil: 28 };   // casillas ya rellenas al empezar (menos = más difícil)
  const NIVELES = { facil: ['🌱', 'Fácil'], medio: ['🌿', 'Medio'], dificil: ['🔥', 'Difícil'] };
  const CLAVE_JUEGO = 'rostroSudokuJuego', CLAVE_EST = 'rostroSudokuStats';

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const barajar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:"']/g, ' ').replace(/\s+/g, ' ').trim();
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  const dichoTiempo = s => { const m = Math.floor(s / 60), r = s % 60; return (m ? m + (m === 1 ? ' minuto' : ' minutos') : '') + (m && r ? ' y ' : '') + (r || !m ? r + (r === 1 ? ' segundo' : ' segundos') : ''); };
  const F = new Uint8Array(81), C = new Uint8Array(81), B = new Uint8Array(81);
  for (let i = 0; i < 81; i++) { F[i] = (i / 9) | 0; C[i] = i % 9; B[i] = ((F[i] / 3) | 0) * 3 + ((C[i] / 3) | 0); }
  const PARES = [];                                       // las 20 casillas que comparten fila, columna o cuadro con cada una
  for (let i = 0; i < 81; i++) { const s = new Set(); for (let j = 0; j < 81; j++) if (j !== i && (F[j] === F[i] || C[j] === C[i] || B[j] === B[i])) s.add(j); PARES.push([...s]); }
  const UNIDADES = [];                                    // 27 grupos de 9 casillas
  for (let k = 0; k < 9; k++) {
    UNIDADES.push([...Array(81).keys()].filter(i => F[i] === k), [...Array(81).keys()].filter(i => C[i] === k), [...Array(81).keys()].filter(i => B[i] === k));
  }
  const CUENTA = new Uint8Array(1024);
  for (let m = 0; m < 1024; m++) { let n = 0, x = m; while (x) { n += x & 1; x >>= 1; } CUENTA[m] = n; }

  // ===== Generador: tablero completo + quitar números dejando una única solución =====
  // contar() resuelve el sudoku por retroceso y cuenta soluciones (se detiene al llegar a "limite")
  function contar(g, limite) {
    const r = new Int16Array(9), c = new Int16Array(9), b = new Int16Array(9);
    for (let i = 0; i < 81; i++) if (g[i]) { const m = 1 << g[i]; r[F[i]] |= m; c[C[i]] |= m; b[B[i]] |= m; }
    let n = 0;
    const rec = () => {
      let mejor = -1, mejorN = 10, mejorMask = 0;
      for (let i = 0; i < 81; i++) if (!g[i]) {
        const libres = ~(r[F[i]] | c[C[i]] | b[B[i]]) & 0x3FE, k = CUENTA[libres];
        if (k === 0) return;
        if (k < mejorN) { mejorN = k; mejor = i; mejorMask = libres; if (k === 1) break; }
      }
      if (mejor < 0) { n++; return; }
      for (let d = 1; d <= 9 && n < limite; d++) if (mejorMask & (1 << d)) {
        const m = 1 << d;
        g[mejor] = d; r[F[mejor]] |= m; c[C[mejor]] |= m; b[B[mejor]] |= m;
        rec();
        g[mejor] = 0; r[F[mejor]] &= ~m; c[C[mejor]] &= ~m; b[B[mejor]] &= ~m;
      }
    };
    rec();
    return n;
  }
  // llenar() construye un tablero completo al azar
  function llenar(g) {
    const r = new Int16Array(9), c = new Int16Array(9), b = new Int16Array(9);
    const rec = () => {
      let mejor = -1, mejorN = 10, mejorMask = 0;
      for (let i = 0; i < 81; i++) if (!g[i]) {
        const libres = ~(r[F[i]] | c[C[i]] | b[B[i]]) & 0x3FE, k = CUENTA[libres];
        if (k === 0) return false;
        if (k < mejorN) { mejorN = k; mejor = i; mejorMask = libres; }
      }
      if (mejor < 0) return true;
      for (const d of barajar([1, 2, 3, 4, 5, 6, 7, 8, 9])) if (mejorMask & (1 << d)) {
        const m = 1 << d;
        g[mejor] = d; r[F[mejor]] |= m; c[C[mejor]] |= m; b[B[mejor]] |= m;
        if (rec()) return true;
        g[mejor] = 0; r[F[mejor]] &= ~m; c[C[mejor]] &= ~m; b[B[mejor]] &= ~m;
      }
      return false;
    };
    return rec();
  }
  function generar(nivel) {
    const sol = new Int8Array(81);
    llenar(sol);
    const p = sol.slice(), meta = DADOS[nivel];
    let dados = 81;
    for (const i of barajar([...Array(41).keys()])) {       // se quitan de a pares simétricos (casilla i y la opuesta 80−i)
      if (dados <= meta) break;
      const j = 80 - i, a = p[i], bj = p[j];
      p[i] = 0; p[j] = 0;
      if (contar(p, 2) !== 1) { p[i] = a; p[j] = bj; } else dados -= (i === j ? 1 : 2);
    }
    return { p, sol };
  }

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, tCara = 0, tReloj = 0, tToast = 0;
  let nivel = 'facil', puzzle = null, sol = null, val = null, dado = null, notas = null, pf = null;
  let seleccion = -1, modoNotas = false, tiempo = 0, errores = 0, pistas = 0, deshacerPila = [], ocupadoGenerando = false;
  let est = { facil: { g: 0, mejor: 0 }, medio: { g: 0, mejor: 0 }, dificil: { g: 0, mejor: 0 } };
  try { const s = JSON.parse(localStorage.getItem(CLAVE_EST) || 'null'); if (s) Object.keys(est).forEach(k => { if (s[k]) est[k] = { g: s[k].g | 0, mejor: s[k].mejor | 0 }; }); } catch (_) {}
  const guardarEst = () => { try { localStorage.setItem(CLAVE_EST, JSON.stringify(est)); } catch (_) {} };
  const hayGuardada = () => { try { const s = JSON.parse(localStorage.getItem(CLAVE_JUEGO) || 'null'); return s && s.v ? s : null; } catch (_) { return null; } };
  const guardarJuego = () => {
    if (!val || estado !== 'jugando') return;
    try {
      localStorage.setItem(CLAVE_JUEGO, JSON.stringify({ nivel, p: [...puzzle].join(''), s: [...sol].join(''), v: [...val].join(''), n: [...notas], f: [...pf].join(''), t: tiempo, e: errores, h: pistas }));
    } catch (_) {}
  };
  const borrarGuardada = () => { try { localStorage.removeItem(CLAVE_JUEGO); } catch (_) {} };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #sd{position:fixed;inset:0;z-index:40;pointer-events:none;display:none;--g:min(calc(100vw - 28px),380px,calc(100vh - 310px))}
    @supports (height:100dvh){#sd{--g:min(calc(100vw - 28px),380px,calc(100dvh - 310px))}}
    #sd.on{display:block}
    #sd .sd-panel{position:absolute;left:50%;bottom:0;width:min(100%,560px);transform:translate(-50%,110%);
      padding:10px 14px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto;touch-action:manipulation;
      max-height:94vh;overflow-y:auto;background:linear-gradient(rgba(10,22,36,.97),rgba(4,9,16,.99));border:1px solid #1d3a52;border-bottom:0;
      border-radius:22px 22px 0 0;box-shadow:0 -12px 40px rgba(106,244,255,.12);transition:transform .5s cubic-bezier(.2,.9,.3,1.08);
      font-family:system-ui,sans-serif;color:#cfe9f5;-webkit-user-select:none;user-select:none}
    #sd.abierto .sd-panel{transform:translate(-50%,0)}
    #sd .sd-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px}
    #sd .sd-tit{flex:1;min-width:0;font:800 16px system-ui,sans-serif;color:#e8fbff;white-space:nowrap}
    #sd .sd-tit small{font:700 11px system-ui,sans-serif;color:#9bd7ee;margin-left:6px;letter-spacing:.05em}
    #sd .sd-dato{font:700 12.5px system-ui,sans-serif;color:#9bd7ee;background:rgba(106,244,255,.08);border:1px solid #1d3a52;border-radius:99px;padding:4px 10px;white-space:nowrap}
    #sd .sd-dato.malo{color:#ff9f9f;border-color:#7a1717;background:rgba(122,23,23,.25)}
    #sd .sd-top button{flex:none;width:32px;height:32px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;font:600 15px/1 system-ui,sans-serif}
    #sd[data-e=menu] .sd-dato{display:none}
    #sd .sd-menu{display:none;text-align:center;padding:4px 0 6px}
    #sd[data-e=menu] .sd-menu{display:block}
    #sd[data-e=menu] .sd-tab,#sd[data-e=menu] .sd-ctl{display:none}
    #sd .sd-menu .t{font:800 17px system-ui,sans-serif;color:#e8fbff;margin:6px 0 12px}
    #sd .sd-botones{display:flex;flex-direction:column;gap:9px}
    #sd .sd-botones button,#sd .sd-fin button{font:800 clamp(15px,4.4vw,18px) system-ui,sans-serif;color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:13px 10px;touch-action:manipulation;display:flex;justify-content:space-between;align-items:center;gap:10px}
    #sd .sd-botones button small{font:600 12px system-ui,sans-serif;color:#7fb0c8}
    #sd .sd-botones button:active,#sd .sd-fin button:active{transform:scale(.97);background:#12405c}
    #sd .sd-botones button.princ,#sd .sd-fin button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #sd .sd-tab{position:relative;width:var(--g);margin:0 auto}
    #sd .sd-grid{width:var(--g);height:var(--g);display:grid;grid-template-columns:repeat(9,1fr);grid-template-rows:repeat(9,1fr);
      border:2px solid #4a86ab;border-radius:10px;overflow:hidden;background:#0b1624;touch-action:manipulation}
    #sd .sd-c{position:relative;display:flex;align-items:center;justify-content:center;border:.5px solid #1d3a52;cursor:pointer;
      font:700 calc(var(--g) / 9 * .56)/1 system-ui,sans-serif;color:#6af4ff;background:#0b1624;transition:background .12s}
    #sd .sd-c.d3{border-right:2px solid #4a86ab}
    #sd .sd-c.r3{border-bottom:2px solid #4a86ab}
    #sd .sd-c.fijo{color:#e8fbff;font-weight:800}
    #sd .sd-c.pista{color:#ffd84d}
    #sd .sd-c.rel{background:#0f2233}
    #sd .sd-c.igual{background:#17506f}
    #sd .sd-c.sel{background:#1c5f85;box-shadow:inset 0 0 0 2px #6af4ff}
    #sd .sd-c.mal{color:#ff6b6b;background:#2a1014}
    #sd .sd-c.mal.sel{background:#4a1a20}
    #sd .sd-c.listo{animation:sdOla .5s ease}
    #sd .sd-nt{display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);width:100%;height:100%;padding:1px;box-sizing:border-box;
      font:600 calc(var(--g) / 9 * .25)/1 system-ui,sans-serif;color:#8fb4c8;text-align:center}
    #sd .sd-nt span{display:flex;align-items:center;justify-content:center}
    @keyframes sdOla{0%{background:#39ff14;color:#04110a}100%{}}
    #sd .sd-toast{position:absolute;left:50%;top:8px;transform:translate(-50%,-8px);max-width:92%;padding:7px 14px;border-radius:99px;pointer-events:none;
      background:rgba(4,12,20,.94);border:1px solid #6af4ff;color:#e8fbff;font:700 13px/1.25 system-ui,sans-serif;text-align:center;opacity:0;transition:opacity .25s,transform .25s;z-index:3}
    #sd .sd-toast.on{opacity:1;transform:translate(-50%,0)}
    #sd .sd-toast.bien{border-color:#39ff14;color:#d9ffd0}
    #sd .sd-toast.mal{border-color:#ff6b6b;color:#ffd0d0}
    #sd .sd-ctl{width:var(--g);margin:8px auto 0}
    #sd .sd-pad{display:grid;grid-template-columns:repeat(9,1fr);gap:4px}
    #sd .sd-pad button{position:relative;height:44px;padding:0;border-radius:10px;border:1px solid #1d3a52;background:#0f2a3d;color:#e8fbff;
      font:800 20px system-ui,sans-serif;touch-action:manipulation}
    #sd .sd-pad button small{position:absolute;right:3px;bottom:1px;font:600 9px system-ui,sans-serif;color:#7fb0c8}
    #sd .sd-pad button:active{transform:scale(.92);background:#12405c}
    #sd .sd-pad button:disabled{opacity:.25;pointer-events:none}
    #sd .sd-tools{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px}
    #sd .sd-tools button{height:44px;padding:0 2px;border-radius:12px;border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;font:700 12.5px system-ui,sans-serif;touch-action:manipulation}
    #sd .sd-tools button:active{transform:scale(.95);background:#12405c}
    #sd .sd-tools button.on{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #sd .sd-tools button:disabled{opacity:.3;pointer-events:none}
    #sd .sd-fin{display:none;grid-template-columns:1fr 1fr;gap:8px}
    #sd .sd-fin button{justify-content:center;text-align:center}
    #sd[data-e=fin] .sd-pad,#sd[data-e=fin] .sd-tools{display:none}
    #sd[data-e=fin] .sd-fin{display:grid}
    #sd .sd-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
    /* Rocky se hace pequeño y sube (o se va a la izquierda en horizontal) para que el recuadro no lo tape */
    #face{transition:translate .55s cubic-bezier(.2,.9,.3,1.08),scale .55s cubic-bezier(.2,.9,.3,1.08)}
    body.sd-on #face{translate:0 calc(var(--sd-h,0px) / -2);scale:.6}
    @media (orientation:portrait) and (max-width:400px){#sd .sd-tit .nom{display:none}}
    @media (orientation:portrait) and (max-height:700px){body.sd-on #face{opacity:0}}
    body.sd-on #camiseta{opacity:0 !important}
    body.sd-on #camToggle,body.sd-on #camRiel{display:none}
    @media (orientation:landscape){
      #sd{--g:min(calc(100vh - 28px),calc(100vw - 440px))}
      @supports (height:100dvh){#sd{--g:min(calc(100dvh - 28px),calc(100vw - 440px))}}
      #sd .sd-panel{left:auto;right:0;top:0;bottom:0;width:calc(var(--g) + 272px);max-height:none;transform:translate(110%,0);border-radius:22px 0 0 22px;
        border:1px solid #1d3a52;border-right:0;padding:10px 14px calc(10px + env(safe-area-inset-bottom,0px));box-sizing:border-box;
        display:grid;grid-template-columns:var(--g) 1fr;grid-template-rows:auto 1fr;column-gap:14px;align-content:center}
      #sd.abierto .sd-panel{transform:none}
      #sd .sd-top{grid-column:2;grid-row:1;margin-bottom:6px}
      #sd .sd-tit{flex-basis:100%}
      #sd[data-e=menu] .sd-tit{flex-basis:auto}
      #sd .sd-tab{grid-column:1;grid-row:1 / span 2;margin:0;align-self:center}
      #sd .sd-ctl{grid-column:2;grid-row:2;width:auto;margin:0;align-self:center}
      #sd[data-e=menu] .sd-top{grid-column:1 / -1}
      #sd .sd-menu{grid-column:1 / -1;grid-row:2}
      #sd .sd-pad{grid-template-columns:repeat(3,1fr);gap:5px}
      #sd .sd-pad button{height:clamp(34px,calc((100vh - 250px) / 3),50px)}
      #sd .sd-tools{grid-template-columns:repeat(2,1fr)}
      #sd .sd-tools button{height:38px}
      body.sd-on #face{translate:calc(var(--sd-w,0px) / -2) 0}
    }
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'sd';
  raiz.dataset.e = 'menu';
  raiz.innerHTML =
    '<div class="sd-panel">' +
      '<div class="sd-top"><div class="sd-tit">🔢<span class="nom"> Sudoku</span><small class="sd-nv"></small></div>' +
        '<span class="sd-dato sd-tm">⏱ 00:00</span><span class="sd-dato sd-er">❌ 0/3</span>' +
        '<button class="sd-nuevo" type="button" aria-label="Menú">☰</button><button class="sd-x" type="button" aria-label="Salir">✕</button></div>' +
      '<div class="sd-menu"></div>' +
      '<div class="sd-tab"><div class="sd-grid"></div><div class="sd-toast"></div></div>' +
      '<div class="sd-ctl"><div class="sd-pad"></div><div class="sd-tools"></div><div class="sd-fin"></div></div>' +
    '</div><canvas class="sd-fx"></canvas>';
  document.body.appendChild(raiz);
  const panelEl = raiz.querySelector('.sd-panel'), menuEl = raiz.querySelector('.sd-menu'), gridEl = raiz.querySelector('.sd-grid');
  const toastEl = raiz.querySelector('.sd-toast'), padEl = raiz.querySelector('.sd-pad'), toolsEl = raiz.querySelector('.sd-tools'), finEl = raiz.querySelector('.sd-fin');
  const nvEl = raiz.querySelector('.sd-nv'), tmEl = raiz.querySelector('.sd-tm'), erEl = raiz.querySelector('.sd-er');
  const lienzo = raiz.querySelector('.sd-fx'), pincel = lienzo.getContext('2d');
  // Los toques sobre el juego no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panelEl.addEventListener(ev, e => e.stopPropagation()));

  const medir = () => {
    document.documentElement.style.setProperty('--sd-h', panelEl.offsetHeight + 'px');
    document.documentElement.style.setProperty('--sd-w', panelEl.offsetWidth + 'px');
  };
  if (window.ResizeObserver) new ResizeObserver(medir).observe(panelEl);
  window.addEventListener('resize', medir);

  // Casillas
  const celdas = [];
  for (let i = 0; i < 81; i++) {
    const d = document.createElement('div');
    d.className = 'sd-c' + (C[i] === 2 || C[i] === 5 ? ' d3' : '') + (F[i] === 2 || F[i] === 5 ? ' r3' : '');
    d.onclick = ev => { ev.stopPropagation(); seleccionar(i); };
    gridEl.appendChild(d); celdas.push(d);
  }
  // Teclado de números
  const botonesPad = [];
  for (let d = 1; d <= 9; d++) {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = d + '<small></small>';
    b.onclick = ev => { ev.stopPropagation(); poner(d); };
    padEl.appendChild(b); botonesPad.push(b);
  }
  // Herramientas
  const herr = (txt, fn) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = txt; b.onclick = ev => { ev.stopPropagation(); fn(); }; toolsEl.appendChild(b); return b; };
  const btnNotas = herr('✏️ Notas', () => alternarNotas());
  herr('🧽 Borrar', () => borrar());
  herr('↩️ Deshacer', () => deshacer());
  const btnPista = herr('💡 Pista', () => pista());

  // ===== Confeti =====
  let parts = [], raf = 0;
  const COLORES = ['#39ff14', '#6af4ff', '#ff00ff', '#ffd84d', '#ff6b6b', '#ffffff'];
  const ajustarLienzo = () => { const d = window.devicePixelRatio || 1; lienzo.width = innerWidth * d; lienzo.height = innerHeight * d; pincel.setTransform(d, 0, 0, d, 0, 0); };
  const animarConfeti = () => {
    if (raf) return;
    const paso = () => {
      pincel.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(p => p.vida > 0 && p.y < innerHeight + 30);
      parts.forEach(p => {
        p.vx *= 0.99; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida--;
        pincel.save(); pincel.translate(p.x, p.y); pincel.rotate(p.rot);
        pincel.globalAlpha = Math.min(1, p.vida / 30); pincel.fillStyle = p.c; pincel.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
        pincel.restore();
      });
      raf = parts.length ? requestAnimationFrame(paso) : 0;
      if (!parts.length) pincel.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(paso);
  };
  const confeti = n => {
    ajustarLienzo();
    for (let i = 0; i < n; i++) {
      parts.push({ x: Math.random() * innerWidth, y: -10 - Math.random() * innerHeight * 0.4, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2,
        g: 0.05 + Math.random() * 0.05, r: 3 + Math.random() * 4, c: COLORES[rnd(0, COLORES.length - 1)], rot: Math.random() * 6,
        vr: (Math.random() - 0.5) * 0.3, vida: 150 + Math.random() * 80 });
    }
    animarConfeti();
  };

  // ===== Voz, cara y sonido =====
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const caraUnRato = (e, ms) => {
    cara(e);
    clearTimeout(tCara);
    const s = sesion;
    tCara = setTimeout(() => { if (activo && s === sesion && emo === e) cara('neutral'); }, ms || 2200);
  };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.08, r || 0); } catch (_) {} };
  const sonidoPon = () => sonido(700, 520, 0.07, 'triangle', 0.07);
  const sonidoMal = () => sonido(260, 160, 0.3, 'sine', 0.1);
  const sonidoUnidad = () => { sonido(600, 600, 0.1); sonido(800, 800, 0.1, 'sine', 0.08, 0.1); sonido(1000, 1000, 0.18, 'sine', 0.08, 0.2); };
  const sonidoGana = () => { sonido(520, 520, 0.12); sonido(660, 660, 0.12, 'sine', 0.1, 0.12); sonido(880, 880, 0.12, 'sine', 0.1, 0.24); sonido(1040, 1040, 0.3, 'sine', 0.1, 0.36); };
  const sonidoPierde = () => { sonido(330, 220, 0.25, 'sine', 0.1); sonido(250, 140, 0.4, 'sine', 0.1, 0.24); };

  const toast = (t, clase, ms) => {
    toastEl.textContent = t; toastEl.className = 'sd-toast on' + (clase ? ' ' + clase : '');
    clearTimeout(tToast); tToast = setTimeout(() => toastEl.classList.remove('on'), ms || 2200);
  };

  // ===== Dibujar =====
  const conflicto = i => { const v = val[i]; return v && PARES[i].some(j => val[j] === v); };
  const pintar = () => {
    const sv = seleccion >= 0 ? val[seleccion] : 0;
    const rel = seleccion >= 0 ? new Set(PARES[seleccion]) : null;
    const cuenta = new Array(10).fill(0);
    for (let i = 0; i < 81; i++) {
      const c = celdas[i], v = val[i];
      if (v) cuenta[v]++;
      const mal = v && !dado[i] && ((CORREGIR_AL_INSTANTE && v !== sol[i]) || conflicto(i));
      c.classList.toggle('fijo', !!dado[i]);
      c.classList.toggle('pista', !!pf[i]);
      c.classList.toggle('mal', !!mal);
      c.classList.toggle('sel', i === seleccion);
      c.classList.toggle('rel', !!(rel && rel.has(i)) && i !== seleccion);
      c.classList.toggle('igual', !!(sv && v === sv && i !== seleccion));
      const firma = v ? 'v' + v : 'n' + notas[i];
      if (c._f !== firma) {
        c._f = firma;
        if (v) c.textContent = v;
        else if (notas[i]) { let s = ''; for (let d = 1; d <= 9; d++) s += '<span>' + ((notas[i] >> d) & 1 ? d : '') + '</span>'; c.innerHTML = '<div class="sd-nt">' + s + '</div>'; }
        else c.textContent = '';
      }
    }
    botonesPad.forEach((b, k) => {
      const d = k + 1, falta = 9 - cuenta[d];
      b.disabled = falta <= 0 || estado !== 'jugando';
      b.querySelector('small').textContent = falta > 0 ? falta : '';
    });
    btnNotas.classList.toggle('on', modoNotas);
    btnNotas.disabled = btnPista.disabled = estado !== 'jugando';
    btnPista.innerHTML = '💡 Pista ' + (PISTAS_MAX - pistas > 0 ? '(' + (PISTAS_MAX - pistas) + ')' : '');
    if (pistas >= PISTAS_MAX) btnPista.disabled = true;
    erEl.textContent = '❌ ' + errores + (ERRORES_MAX ? '/' + ERRORES_MAX : '');
    erEl.classList.toggle('malo', errores > 0);
    tmEl.textContent = '⏱ ' + fmt(tiempo);
  };

  // ===== Jugadas =====
  function seleccionar(i) { if (estado !== 'jugando' && estado !== 'fin') return; seleccion = i; pintar(); }
  function alternarNotas() { if (estado !== 'jugando') return; modoNotas = !modoNotas; pintar(); toast(modoNotas ? '✏️ Notas activadas' : '✏️ Notas desactivadas'); }
  const apilar = i => { deshacerPila.push({ i, v: val[i], n: notas[i], pf: pf[i], peers: PARES[i].map(j => [j, notas[j]]) }); if (deshacerPila.length > 200) deshacerPila.shift(); };

  function poner(d, comoNota) {
    if (estado !== 'jugando') return;
    if (seleccion < 0) { toast('Primero toca una casilla', '', 1600); return; }
    const i = seleccion;
    if (dado[i]) { toast('Esa casilla ya viene dada', '', 1600); return; }
    const nota = comoNota !== undefined ? comoNota : modoNotas;
    if (nota) {
      if (val[i]) { toast('Borra el número para anotar', '', 1600); return; }
      apilar(i); notas[i] ^= (1 << d); pintar(); guardarJuego(); return;
    }
    if (val[i] === d) { borrar(); return; }
    apilar(i);
    val[i] = d; notas[i] = 0; pf[i] = 0;
    PARES[i].forEach(j => { if (!val[j]) notas[j] &= ~(1 << d); });     // quita ese candidato de la fila, columna y cuadro
    sonidoPon();
    if (CORREGIR_AL_INSTANTE && d !== sol[i]) {
      errores++;
      sonidoMal(); caraUnRato('asustado', 1500);
      toast('Ese número no va aquí', 'mal', 1800);
      pintar(); guardarJuego();
      if (ERRORES_MAX && errores >= ERRORES_MAX) { perder(); return; }
      decir('Ese no va ahí.');
      return;
    }
    const hechas = [UNIDADES[F[i] * 3], UNIDADES[C[i] * 3 + 1], UNIDADES[B[i] * 3 + 2]].filter(u => u.every(j => val[j] === sol[j]));   // fila, columna y cuadro recién completados
    pintar(); guardarJuego();
    if (val.every((v, k) => v === sol[k])) { ganar(); return; }
    if (hechas.length) {
      hechas.forEach(u => u.forEach(j => { celdas[j].classList.remove('listo'); void celdas[j].offsetWidth; celdas[j].classList.add('listo'); }));
      sonidoUnidad(); caraUnRato('alegria', 1400);
      toast('¡Completaste ' + (hechas.length > 1 ? 'varias zonas!' : 'una zona!'), 'bien', 1600);
    }
  }
  function borrar() {
    if (estado !== 'jugando' || seleccion < 0) return;
    const i = seleccion;
    if (dado[i]) { toast('Esa casilla ya viene dada', '', 1600); return; }
    if (!val[i] && !notas[i]) return;
    apilar(i); val[i] = 0; notas[i] = 0; pf[i] = 0;
    pintar(); guardarJuego();
  }
  function deshacer() {
    if (estado !== 'jugando') return;
    const m = deshacerPila.pop();
    if (!m) { toast('No hay nada que deshacer', '', 1400); return; }
    val[m.i] = m.v; notas[m.i] = m.n; pf[m.i] = m.pf;
    m.peers.forEach(([j, n]) => { notas[j] = n; });
    seleccion = m.i;
    pintar(); guardarJuego();
  }
  function pista() {
    if (estado !== 'jugando') return;
    if (pistas >= PISTAS_MAX) { toast('Ya no te quedan pistas', '', 1600); return; }
    let i = seleccion;
    if (i < 0 || dado[i] || val[i] === sol[i]) {
      // casilla con menos candidatos (la más fácil de deducir); si hay errores, se corrige uno primero
      const malas = [...Array(81).keys()].filter(k => !dado[k] && val[k] && val[k] !== sol[k]);
      if (malas.length) i = malas[0];
      else {
        let mejor = -1, mejorN = 10;
        for (let k = 0; k < 81; k++) if (!val[k]) {
          let m = 0; PARES[k].forEach(j => { if (val[j]) m |= 1 << val[j]; });
          const n = 9 - CUENTA[m & 0x3FE];
          if (n < mejorN) { mejorN = n; mejor = k; }
        }
        i = mejor;
      }
    }
    if (i < 0) return;
    apilar(i);
    val[i] = sol[i]; notas[i] = 0; pf[i] = 1;
    PARES[i].forEach(j => { if (!val[j]) notas[j] &= ~(1 << sol[i]); });
    pistas++; seleccion = i;
    sonidoPon();
    const txt = 'En la fila ' + (F[i] + 1) + ', columna ' + (C[i] + 1) + ' va un ' + sol[i] + '.';
    toast('💡 ' + txt, 'bien', 3000);
    pintar(); guardarJuego();
    if (val.every((v, k) => v === sol[k])) { ganar(); return; }
    caraUnRato('pensativo', 1800);
    decir(txt);
  }

  // ===== Flujo de la partida =====
  function pintarMenu() {
    estado = 'menu'; raiz.dataset.e = 'menu'; clearInterval(tReloj);
    nvEl.textContent = '';
    menuEl.innerHTML = '<div class="t">¿Qué nivel quieres?</div>';
    const caja = document.createElement('div'); caja.className = 'sd-botones';
    const g = hayGuardada();
    if (g) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'princ';
      b.innerHTML = '<span>▶ Continuar partida</span><small>' + NIVELES[g.nivel][1] + ' · ' + fmt(g.t | 0) + '</small>';
      b.onclick = ev => { ev.stopPropagation(); continuar(); };
      caja.appendChild(b);
    }
    Object.keys(NIVELES).forEach(k => {
      const b = document.createElement('button'); b.type = 'button';
      b.innerHTML = '<span>' + NIVELES[k][0] + ' ' + NIVELES[k][1] + '</span><small>' + (est[k].g ? '✔ ' + est[k].g + ' · 🏆 ' + fmt(est[k].mejor) : 'sin ganar aún') + '</small>';
      b.onclick = ev => { ev.stopPropagation(); empezar(k); };
      caja.appendChild(b);
    });
    menuEl.appendChild(caja);
  }

  function cargar(p, s, v, n, f) {
    puzzle = Int8Array.from(p); sol = Int8Array.from(s); val = Int8Array.from(v);
    dado = new Uint8Array(81); puzzle.forEach((x, i) => { dado[i] = x ? 1 : 0; });
    notas = Uint16Array.from(n); pf = Uint8Array.from(f);
  }
  function arrancarReloj() {
    clearInterval(tReloj);
    const s = sesion;
    tReloj = setInterval(() => {
      if (!activo || s !== sesion || estado !== 'jugando') return;
      tiempo++; tmEl.textContent = '⏱ ' + fmt(tiempo);
      if (tiempo % 5 === 0) guardarJuego();
    }, 1000);
  }
  function entrarAJuego(mensaje) {
    estado = 'jugando'; raiz.dataset.e = 'jugando';
    nvEl.textContent = '· ' + NIVELES[nivel][1];
    seleccion = -1; modoNotas = false; deshacerPila = [];
    pintar(); arrancarReloj(); guardarJuego();
    if (mensaje) decir(mensaje);
  }
  function empezar(k) {
    if (!activo || ocupadoGenerando) return;
    nivel = k; ocupadoGenerando = true;
    const s = sesion;
    estado = 'generando'; raiz.dataset.e = 'generando';
    toast('Preparando tu sudoku…', '', 4000);
    cara('pensativo');
    setTimeout(() => {
      ocupadoGenerando = false;
      if (!activo || s !== sesion) return;
      const { p, sol: so } = generar(k);
      cargar(p, so, p, new Array(81).fill(0), new Array(81).fill(0));
      tiempo = 0; errores = 0; pistas = 0;
      toastEl.classList.remove('on');
      cara('neutral');
      entrarAJuego('¡Listo! Es un sudoku ' + NIVELES[k][1].toLowerCase() + '. Toca una casilla y elige un número.');
    }, 80);
  }
  function continuar() {
    const g = hayGuardada();
    if (!g) return;
    nivel = g.nivel; tiempo = g.t | 0; errores = g.e | 0; pistas = g.h | 0;
    cargar([...g.p].map(Number), [...g.s].map(Number), [...g.v].map(Number), g.n, [...g.f].map(Number));
    entrarAJuego('Seguimos con tu sudoku. ¡Tú puedes!');
  }
  function reintentar() {
    val = Int8Array.from(puzzle); notas = new Uint16Array(81); pf = new Uint8Array(81);
    tiempo = 0; errores = 0; pistas = 0;
    entrarAJuego('Vamos otra vez con el mismo sudoku.');
  }

  function pintarFin(gano) {
    estado = 'fin'; raiz.dataset.e = 'fin'; clearInterval(tReloj);
    finEl.innerHTML = '';
    const mk = (txt, clase, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; if (clase) b.className = clase; b.onclick = ev => { ev.stopPropagation(); fn(); }; finEl.appendChild(b); };
    if (gano) mk('Otro sudoku ' + NIVELES[nivel][1].toLowerCase(), 'princ', () => empezar(nivel));
    else { mk('Reintentar este sudoku', 'princ', reintentar); mk('Otro sudoku ' + NIVELES[nivel][1].toLowerCase(), '', () => empezar(nivel)); }
    mk('Cambiar de nivel', '', pintarMenu);
    mk('Salir', '', cerrar);
    pintar();
  }
  function ganar() {
    borrarGuardada();
    const nuevo = !est[nivel].mejor || tiempo < est[nivel].mejor;
    est[nivel].g++; if (nuevo) est[nivel].mejor = tiempo;
    guardarEst();
    seleccion = -1;
    estado = 'fin';
    pintarFin(true);
    toast(nuevo && est[nivel].g > 1 ? '🏆 ¡Nuevo récord! ' + fmt(tiempo) : '🎉 ¡Sudoku completo en ' + fmt(tiempo) + '!', 'bien', 5000);
    caraUnRato('emocionado', 3500);
    sonidoGana(); confeti(130);
    decir('¡Lo lograste! Completaste el sudoku ' + NIVELES[nivel][1].toLowerCase() + ' en ' + dichoTiempo(tiempo) + '.' + (nuevo && est[nivel].g > 1 ? ' ¡Y es tu mejor tiempo!' : ''));
  }
  function perder() {
    borrarGuardada();
    estado = 'fin';
    pintarFin(false);
    toast('Llegaste a ' + ERRORES_MAX + ' errores', 'mal', 5000);
    caraUnRato('tristeza', 3000);
    sonidoPierde();
    decir('Ay, llegaste a ' + ERRORES_MAX + ' errores. No pasa nada, ¡inténtalo otra vez!');
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    const b = document.body.classList;
    if (b.contains('examen-on') || b.contains('bj-on') || b.contains('ah-on')) return;   // no se mezcla con otro juego
    activo = true; sesion++; ocupadoGenerando = false;
    if (emo === 'dormir') cara('neutral');
    if (!val) { puzzle = new Int8Array(81); sol = new Int8Array(81); val = new Int8Array(81); dado = new Uint8Array(81); notas = new Uint16Array(81); pf = new Uint8Array(81); }
    document.body.classList.add('sd-on');
    raiz.classList.add('on');
    pintarMenu(); pintar();
    medir();
    requestAnimationFrame(() => requestAnimationFrame(() => { medir(); raiz.classList.add('abierto'); }));
    cara('neutral');
    decir(hayGuardada() ? '¡Vamos a jugar sudoku! Puedes continuar tu partida o empezar una nueva.' : '¡Vamos a jugar sudoku! Elige un nivel.');
  }
  function cerrar() {
    guardarJuego();
    sesion++;
    activo = false; ocupadoGenerando = false; clearInterval(tReloj); clearTimeout(tCara);
    estado = null;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('sd-on');
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 550);
    if (['pensativo', 'alegria', 'tristeza', 'asustado', 'emocionado'].includes(emo)) cara('neutral');
  }
  raiz.querySelector('.sd-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  raiz.querySelector('.sd-nuevo').onclick = ev => { ev.stopPropagation(); if (estado === 'jugando') guardarJuego(); if (estado !== 'generando') pintarMenu(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && activo) guardarJuego(); });
  document.addEventListener('keydown', ev => {
    if (!activo) return;
    if (ev.key === 'Escape') { cerrar(); return; }
    if (estado !== 'jugando') return;
    if (/^[1-9]$/.test(ev.key)) { poner(+ev.key); return; }
    if (ev.key === 'Backspace' || ev.key === 'Delete') { borrar(); return; }
    if (ev.key.toLowerCase() === 'n') { alternarNotas(); return; }
    const mov = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -9, ArrowDown: 9 }[ev.key];
    if (mov) { ev.preventDefault(); const base = seleccion < 0 ? 40 : seleccion; const n = base + mov; if (n >= 0 && n < 81 && !(mov === -1 && C[base] === 0) && !(mov === 1 && C[base] === 8)) seleccionar(n); }
  });

  // ===== Voz =====
  const NUMP = { uno: 1, una: 1, un: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
  const num = w => /^[1-9]$/.test(w) ? +w : (NUMP[w] || 0);
  const PIDE = t => {
    if (t.split(' ').length > 9) return false;
    if (/\b(que es|como se|cuando|por que|quien|reglas|historia)\b/.test(t)) return false;
    if (/^(el )?sudoku$/.test(t)) return true;
    return /\bsudoku\b/.test(t) && /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar|vamos)\b/.test(t);
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const DIGITO = '([1-9]|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)';
  const escuchar = t => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'menu') {
      if (/\b(continuar|seguir|reanudar|sigamos|seguimos)\b/.test(t) && hayGuardada()) continuar();
      else if (/\bfacil\b/.test(t)) empezar('facil');
      else if (/\b(medio|normal|intermedio)\b/.test(t)) empezar('medio');
      else if (/\b(dificil|experto|avanzado)\b/.test(t)) empezar('dificil');
      return;
    }
    if (estado === 'fin') {
      if (/\b(reintentar|repetir|mismo)\b/.test(t) && puzzle) reintentar();
      else if (/\b(nivel|menu|cambiar|dificultad)\b/.test(t)) pintarMenu();
      else if (/\b(otro|otra|nuevo|nueva|de nuevo|dale|si|sigamos|seguimos|continuar|jugar)\b/.test(t)) empezar(nivel);
      else if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t)) cerrar();
      return;
    }
    if (estado !== 'jugando') return;
    if (/\b(pista|ayuda|ayudame)\b/.test(t)) { pista(); return; }
    if (/\b(deshacer|deshaz|atras|undo)\b/.test(t)) { deshacer(); return; }
    if (/\b(borra|borrar|borro|limpia|limpiar|quita|quitar)\b/.test(t)) { borrar(); return; }
    if (/\b(nuevo juego|otro sudoku|menu|cambiar de nivel|cambiar dificultad)\b/.test(t)) { guardarJuego(); pintarMenu(); return; }
    if (/^(activa |desactiva |quita |pon )?(las )?(notas|lapiz|apuntes)( activadas)?$/.test(t)) { alternarNotas(); return; }
    const f = t.match(/\bfila (\S+)/), c = t.match(/\bcolumna (\S+)/);
    if (f && c && num(f[1]) && num(c[1])) seleccionar((num(f[1]) - 1) * 9 + (num(c[1]) - 1));
    else if ((f && !c) || (c && !f)) { toast('Dime fila y columna: «fila 3 columna 5»', '', 2200); return; }
    const d = t.match(new RegExp('\\b(?:pon|pone|ponme|poner|coloca|escribe|anota|apunta|es|va|el|un|una|numero)\\s+(?:el\\s+|un\\s+|una\\s+)?(?:numero\\s+)?' + DIGITO + '\\b')) ||
              t.match(new RegExp('^' + DIGITO + '$'));
    if (d) poner(num(d[1]), /\b(anota|apunta|nota)\b/.test(t) ? true : undefined);
  };

  const oyoSinSudoku = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { abrir(); return; }
      oyoSinSudoku(texto);
      return;
    }
    if (ocupado) return;                                   // mientras se juega no se atiende a la IA
    escuchar(norm(texto));
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🔢 sudoku';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  // _generar y _solucion: solo para pruebas
  window.sudoku = { abrir, cerrar, pide: t => PIDE(norm(t)), _generar: generar, _contar: contar, _solucion: () => (sol ? [...sol] : null) };
}
