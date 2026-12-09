// ===== BLACKJACK (21): tú contra Rocky =====
// Rocky reparte y juega de crupier. Ganas al llegar más cerca de 21 que él sin pasarte.
// Se abre desde el panel ⚙ (sección "Juegos" > 🃏 blackjack) o por voz: "juguemos blackjack", "quiero jugar veintiuno".
//
// Reglas:  · Empiezas con 100 fichas (se guardan en el celular).
//          · Blackjack (As + figura/10 en las dos primeras cartas) paga 3 a 2.
//          · Rocky pide carta hasta llegar a 17 y se planta en 17 o más.
//          · Puedes Pedir, Plantarte o Doblar (solo con las 2 primeras cartas: doblas la apuesta y recibes 1 carta).
// Por voz durante la partida:
//          apuesta:  "apuesto 25" · "apuesto todo" · "reparte"
//          tu turno: "pido" / "carta" · "me planto" · "doblo"
//          al final: "otra mano" · "salir"          (también "repite" no hace falta: todo se ve en pantalla)
{
  // ===== AJUSTES (edita aquí) =====
  const FICHAS_INICIALES = 100;
  const APUESTAS = [5, 10, 25, 50];      // fichas que aparecen para apostar
  const MAZOS = 6;                       // cantidad de mazos del zapato (se vuelve a barajar cuando queda poco)
  const PAGO_BLACKJACK = 1.5;            // 1.5 = paga 3 a 2
  const CRUPIER_SE_PLANTA_EN = 17;       // Rocky pide carta mientras tenga menos que esto
  const HABLAR = true;                   // false = Rocky no dice nada en voz alta
  const PAUSA = 650;                     // milisegundos entre cada carta que saca Rocky
  const CLAVE = 'rostroBlackjack';

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const barajar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  const RANGOS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  const PALOS = ['♠', '♥', '♦', '♣'];
  const NUMS = { cinco: 5, diez: 10, quince: 15, veinte: 20, veinticinco: 25, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90, cien: 100 };

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, tCara = 0;
  let fichas = FICHAS_INICIALES, apuesta = 10, apuestaMano = 0, ganadas = 0, perdidas = 0, empates = 0;
  let zapato = [], jugador = [], crupier = [], oculta = false, elOculta = null;
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (s && s.fichas > 0) { fichas = s.fichas | 0; ganadas = s.g | 0; perdidas = s.p | 0; empates = s.e | 0; }
  } catch (_) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ fichas, g: ganadas, p: perdidas, e: empates })); } catch (_) {} };

  // ===== Cartas =====
  const nuevoZapato = () => {
    const z = [];
    for (let m = 0; m < MAZOS; m++) PALOS.forEach(s => RANGOS.forEach(r => z.push({ r, s })));
    return barajar(z);
  };
  const sacar = () => { if (!zapato.length) zapato = nuevoZapato(); return zapato.pop(); };
  const valor = mano => {
    let t = 0, a = 0;
    mano.forEach(c => { if (c.r === 'A') { a++; t += 11; } else if (c.r === '10' || 'JQK'.includes(c.r)) t += 10; else t += +c.r; });
    while (t > 21 && a > 0) { t -= 10; a--; }
    return { t, suave: a > 0 };
  };
  const esBJ = mano => mano.length === 2 && valor(mano).t === 21;
  const nombreCarta = c => c.r === 'A' ? 'un as' : c.r === 'J' ? 'una jota' : c.r === 'Q' ? 'una reina' : c.r === 'K' ? 'un rey' : 'un ' + c.r;
  const frente = c => '<span class="r">' + c.r + '</span><span class="s1">' + c.s + '</span><span class="s2">' + c.s + '</span>';
  const esRoja = c => c.s === '♥' || c.s === '♦';

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #bj{position:fixed;inset:0;z-index:40;pointer-events:none;display:none;--cw:clamp(44px,15vmin,72px)}
    #bj.on{display:block}
    #bj .bj-panel{position:absolute;left:50%;bottom:0;width:min(100%,560px);transform:translate(-50%,110%);
      padding:10px 14px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto;touch-action:manipulation;
      max-height:86vh;overflow-y:auto;background:linear-gradient(rgba(10,22,36,.96),rgba(4,9,16,.98));border:1px solid #1d3a52;border-bottom:0;
      border-radius:22px 22px 0 0;box-shadow:0 -12px 40px rgba(57,255,20,.1);transition:transform .5s cubic-bezier(.2,.9,.3,1.08);
      font-family:system-ui,sans-serif;color:#cfe9f5}
    #bj.abierto .bj-panel{transform:translate(-50%,0)}
    #bj .bj-top{display:flex;align-items:center;gap:8px}
    #bj .bj-fich{flex:1;font:800 18px system-ui,sans-serif;color:#ffd84d}
    #bj .bj-fich small{font:600 11px system-ui,sans-serif;color:#6f93a8;margin-left:8px;letter-spacing:.04em}
    #bj .bj-top button{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;font:600 15px/1 system-ui,sans-serif}
    #bj .bj-mesa{margin-top:8px;padding:8px 8px 6px;border-radius:16px;border:1px solid #14503a;box-shadow:inset 0 0 26px rgba(0,0,0,.5);
      background:radial-gradient(ellipse at 50% 35%,#0e402f,#06251c 72%)}
    #bj .bj-fila{display:flex;align-items:center;justify-content:space-between;margin:0 4px;font:800 11.5px system-ui,sans-serif;letter-spacing:.12em;color:#8fd9b8}
    #bj .bj-total{min-width:34px;text-align:center;padding:2px 9px;border-radius:99px;background:rgba(0,0,0,.35);color:#e8fbff;font:800 13px system-ui,sans-serif;letter-spacing:.02em}
    #bj .bj-total:empty{visibility:hidden}
    #bj .bj-total.pasado{background:#7a1717;color:#ffd6d6}
    #bj .bj-total.bj{background:#6b5200;color:#ffe27a}
    #bj .bj-mano{display:flex;justify-content:center;align-items:center;min-height:calc(var(--cw) * 1.4 + 8px);padding:4px 0}
    #bj .bj-mano .bj-carta + .bj-carta{margin-left:calc(var(--cw) * -.42)}
    #bj .bj-msg{min-height:42px;display:flex;align-items:center;justify-content:center;text-align:center;margin:0 6px;
      font:800 clamp(15px,4.4vw,19px)/1.2 system-ui,sans-serif;color:#e8fbff}
    #bj .bj-msg.gana{color:#39ff14;text-shadow:0 0 16px rgba(57,255,20,.5)}
    #bj .bj-msg.pierde{color:#ff7b7b}
    #bj .bj-msg.empata{color:#ffd84d}
    #bj .bj-carta{flex:none;width:var(--cw);aspect-ratio:5/7;border-radius:calc(var(--cw) * .13);background:#fbfbfb;color:#15151a;position:relative;
      box-shadow:0 4px 10px rgba(0,0,0,.55);font-family:system-ui,sans-serif;animation:bjDa .38s cubic-bezier(.2,.9,.3,1.1)}
    #bj .bj-carta.roja{color:#d4202c}
    #bj .bj-carta .r{position:absolute;left:9%;top:5%;font-weight:800;font-size:calc(var(--cw) * .31);line-height:1}
    #bj .bj-carta .s1{position:absolute;left:10%;top:calc(var(--cw) * .37);font-size:calc(var(--cw) * .26);line-height:1}
    #bj .bj-carta .s2{position:absolute;right:11%;bottom:7%;font-size:calc(var(--cw) * .52);line-height:1}
    #bj .bj-carta.dorso{background:repeating-linear-gradient(45deg,#0d5a78 0 5px,#0a3b52 5px 10px);border:calc(var(--cw) * .06) solid #fbfbfb}
    #bj .bj-carta.gira{animation:bjGira .45s ease}
    @keyframes bjDa{from{opacity:0;transform:translate(0,-60px) rotate(-10deg) scale(.9)}to{opacity:1;transform:none}}
    @keyframes bjGira{from{transform:rotateY(90deg)}to{transform:none}}
    #bj .bj-ctl{margin-top:10px;min-height:112px;display:flex;flex-wrap:wrap;gap:8px;align-content:center;justify-content:center}
    #bj .bj-ctl button{flex:1 1 28%;font:800 clamp(15px,4.4vw,18px) system-ui,sans-serif;color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:13px 8px;touch-action:manipulation}
    #bj .bj-ctl button:active{transform:scale(.95);background:#12405c}
    #bj .bj-ctl button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #bj .bj-ctl button:disabled{opacity:.3;pointer-events:none}
    #bj .bj-ctl .bj-chips{flex:1 1 100%;display:flex;gap:12px;justify-content:center}
    #bj .bj-ctl .ficha{flex:none;width:clamp(46px,14vmin,60px);height:clamp(46px,14vmin,60px);padding:0;border-radius:50%;
      border:3px dashed rgba(255,255,255,.65);font:800 16px/1 system-ui,sans-serif;color:#fff;box-shadow:0 3px 8px rgba(0,0,0,.5)}
    #bj .bj-ctl .ficha.v5{background:#b3262e}#bj .bj-ctl .ficha.v10{background:#1f5fbf}
    #bj .bj-ctl .ficha.v25{background:#1c8a3a}#bj .bj-ctl .ficha.v50{background:#26262c}
    #bj .bj-ctl .ficha.vx{background:#6a3fb5}
    #bj .bj-ctl .ficha.sel{box-shadow:0 0 0 3px #39ff14,0 0 16px rgba(57,255,20,.6);transform:translateY(-3px)}
    #bj .bj-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
    /* Rocky sube (o se va a la izquierda en horizontal) para que el recuadro no lo tape */
    #face{transition:translate .55s cubic-bezier(.2,.9,.3,1.08)}
    body.bj-on #face{translate:0 calc(var(--bj-h,0px) / -2)}
    body.bj-on #camiseta{opacity:0 !important}
    body.bj-on #camToggle,body.bj-on #camRiel{display:none}
    @media (orientation:landscape){
      #bj{--cw:clamp(38px,10.5vmin,60px)}
      #bj .bj-panel{left:auto;right:0;top:0;bottom:0;width:min(56vw,540px);max-height:none;transform:translate(110%,0);border-radius:22px 0 0 22px;
        border:1px solid #1d3a52;border-right:0;padding:8px 14px calc(8px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:center}
      #bj.abierto .bj-panel{transform:none}
      #bj .bj-ctl{min-height:96px;margin-top:6px}
      #bj .bj-ctl button{padding:10px 6px}
      #bj .bj-ctl .ficha{width:44px;height:44px;font-size:14px}
      #bj .bj-msg{min-height:34px}
      body.bj-on #face{translate:calc(var(--bj-w,0px) / -2) 0}
    }
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'bj';
  raiz.innerHTML =
    '<div class="bj-panel">' +
      '<div class="bj-top"><div class="bj-fich">🪙 <span class="bj-n"></span><small class="bj-st"></small></div>' +
        '<button class="bj-r" type="button" aria-label="Reiniciar fichas">↺</button><button class="bj-x" type="button" aria-label="Salir">✕</button></div>' +
      '<div class="bj-mesa">' +
        '<div class="bj-fila"><span>ROCKY</span><span class="bj-total" data-t="c"></span></div>' +
        '<div class="bj-mano" data-m="c"></div>' +
        '<div class="bj-msg"></div>' +
        '<div class="bj-fila"><span>TÚ</span><span class="bj-total" data-t="j"></span></div>' +
        '<div class="bj-mano" data-m="j"></div>' +
      '</div>' +
      '<div class="bj-ctl"></div>' +
    '</div><canvas class="bj-fx"></canvas>';
  document.body.appendChild(raiz);
  const panelEl = raiz.querySelector('.bj-panel'), ctl = raiz.querySelector('.bj-ctl'), msgEl = raiz.querySelector('.bj-msg');
  const manos = { j: raiz.querySelector('[data-m=j]'), c: raiz.querySelector('[data-m=c]') };
  const tot = { j: raiz.querySelector('[data-t=j]'), c: raiz.querySelector('[data-t=c]') };
  const fichasEl = raiz.querySelector('.bj-n'), statsEl = raiz.querySelector('.bj-st');
  const lienzo = raiz.querySelector('.bj-fx'), pincel = lienzo.getContext('2d');
  // Los toques sobre el juego no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panelEl.addEventListener(ev, e => e.stopPropagation()));

  // Rocky se desplaza según el tamaño real del recuadro
  const medir = () => {
    document.documentElement.style.setProperty('--bj-h', panelEl.offsetHeight + 'px');
    document.documentElement.style.setProperty('--bj-w', panelEl.offsetWidth + 'px');
  };
  if (window.ResizeObserver) new ResizeObserver(medir).observe(panelEl);
  window.addEventListener('resize', medir);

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
  const caraUnRato = (e, ms) => {                       // pone una cara y luego vuelve a neutral
    cara(e);
    clearTimeout(tCara);
    const s = sesion;
    tCara = setTimeout(() => { if (activo && s === sesion && emo === e) cara('neutral'); }, ms || 2600);
  };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.09, r || 0); } catch (_) {} };
  const sonidoCarta = () => sonido(900, 450, 0.07, 'triangle', 0.07);
  const sonidoGana = () => { sonido(520, 520, 0.12, 'sine', 0.1); sonido(660, 660, 0.12, 'sine', 0.1, 0.12); sonido(880, 880, 0.22, 'sine', 0.1, 0.24); };
  const sonidoPierde = () => { sonido(330, 220, 0.25, 'sine', 0.1); sonido(250, 150, 0.35, 'sine', 0.1, 0.22); };

  // ===== Dibujo de la mesa =====
  const msg = (t, clase) => { msgEl.textContent = t || ''; msgEl.className = 'bj-msg' + (clase ? ' ' + clase : ''); };
  const pintarFichas = () => {
    fichasEl.textContent = fichas;
    statsEl.textContent = 'G ' + ganadas + ' · P ' + perdidas + ' · E ' + empates;
  };
  const pintarTotales = () => {
    const vj = valor(jugador), vc = oculta ? valor(crupier.slice(0, 1)) : valor(crupier);
    tot.j.textContent = !jugador.length ? '' : esBJ(jugador) ? 'BLACKJACK' : vj.suave && vj.t < 21 ? (vj.t - 10) + ' / ' + vj.t : vj.t;
    tot.c.textContent = !crupier.length ? '' : oculta ? vc.t + ' + ?' : esBJ(crupier) ? 'BLACKJACK' : vc.t;
    tot.j.classList.toggle('pasado', vj.t > 21);
    tot.c.classList.toggle('pasado', !oculta && vc.t > 21);
    tot.j.classList.toggle('bj', esBJ(jugador));
    tot.c.classList.toggle('bj', !oculta && esBJ(crupier));
  };
  const crearCarta = (c, dorso) => {
    const d = document.createElement('div');
    d.className = 'bj-carta' + (dorso ? ' dorso' : esRoja(c) ? ' roja' : '');
    if (!dorso) d.innerHTML = frente(c);
    return d;
  };
  const darCarta = (quien, dorso) => {
    const c = sacar();
    (quien === 'j' ? jugador : crupier).push(c);
    const el = crearCarta(c, dorso);
    manos[quien].appendChild(el);
    sonidoCarta();
    pintarTotales();
    return el;
  };
  const revelar = async () => {
    if (!oculta) return;
    oculta = false;
    const c = crupier[1];
    if (elOculta) { elOculta.className = 'bj-carta gira' + (esRoja(c) ? ' roja' : ''); elOculta.innerHTML = frente(c); }
    sonidoCarta();
    pintarTotales();
    await esperar(550);
  };

  // ===== Controles según el momento =====
  const boton = (texto, clase, alClic, apagado) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    if (clase) b.className = clase;
    if (apagado) b.disabled = true;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    ctl.appendChild(b);
    return b;
  };
  const ajustarApuesta = () => {
    if (apuesta > fichas || apuesta < 1) apuesta = [...APUESTAS].reverse().find(v => v <= fichas) || Math.max(1, fichas);
  };
  const pintarControles = () => {
    ctl.innerHTML = '';
    if (estado === 'apuesta') {
      ajustarApuesta();
      const fila = document.createElement('div'); fila.className = 'bj-chips';
      let opciones = APUESTAS.filter(v => v <= fichas);
      if (!opciones.length) opciones = [fichas];
      opciones.forEach(v => {
        const b = document.createElement('button');
        b.type = 'button'; b.textContent = v; b.className = 'ficha v' + (APUESTAS.includes(v) ? v : 'x') + (v === apuesta ? ' sel' : '');
        b.onclick = ev => { ev.stopPropagation(); apuesta = v; msg('Apuesta: ' + apuesta + ' 🪙'); pintarControles(); };
        fila.appendChild(b);
      });
      ctl.appendChild(fila);
      boton('Repartir · ' + apuesta + ' 🪙', 'princ', repartir);
    } else if (estado === 'jugando') {
      boton('Pedir carta', 'princ', pedir);
      boton('Plantarme', '', plantar);
      boton('Doblar', '', doblar, jugador.length !== 2 || fichas < apuestaMano);
    } else if (estado === 'resultado') {
      boton('Otra mano', 'princ', nuevaMano);
      boton('Salir', '', cerrar);
    } else if (estado === 'sinfichas') {
      boton('Nueva partida · ' + FICHAS_INICIALES + ' 🪙', 'princ', reiniciar);
      boton('Salir', '', cerrar);
    }
  };

  // ===== Flujo de la partida =====
  const vivo = s => activo && s === sesion;
  const limpiarMesa = () => {
    jugador = []; crupier = []; oculta = false; elOculta = null;
    manos.j.innerHTML = ''; manos.c.innerHTML = '';
    pintarTotales();
  };
  function nuevaMano() {
    estado = 'apuesta';
    limpiarMesa();
    ajustarApuesta();
    msg('Haz tu apuesta: ' + apuesta + ' 🪙');
    pintarControles();
    caraUnRato('neutral', 10);
    decir('Haz tu apuesta.');
  }
  function reiniciar() {
    fichas = FICHAS_INICIALES; ganadas = perdidas = empates = 0; apuesta = 10;
    guardar(); pintarFichas();
    nuevaMano();
  }

  async function repartir() {
    if (estado !== 'apuesta') return;
    ajustarApuesta();
    if (apuesta < 1 || apuesta > fichas) return;
    const s = sesion;
    estado = 'reparto';
    apuestaMano = apuesta;
    fichas -= apuestaMano;
    pintarFichas(); guardar();
    ctl.innerHTML = '';
    msg('');
    limpiarMesa();
    if (zapato.length < MAZOS * 52 * 0.25) zapato = nuevoZapato();
    oculta = true;
    darCarta('j');                          await esperar(380); if (!vivo(s)) return;
    darCarta('c');                          await esperar(380); if (!vivo(s)) return;
    darCarta('j');                          await esperar(380); if (!vivo(s)) return;
    elOculta = darCarta('c', true);         await esperar(500); if (!vivo(s)) return;
    const bj = esBJ(jugador), bc = esBJ(crupier);
    if (bj || bc) { await revelar(); if (!vivo(s)) return; resolver(bj && bc ? 'empate' : bj ? 'blackjack' : 'crupierBJ'); return; }
    estado = 'jugando';
    pintarControles();
    msg('Tu turno: ¿pides carta o te plantas?');
    decir('Tienes ' + valor(jugador).t + '. Yo muestro ' + nombreCarta(crupier[0]) + '.');
  }

  async function pedir() {
    if (estado !== 'jugando') return;
    const s = sesion;
    estado = 'mov';
    darCarta('j');
    pintarControles();
    const v = valor(jugador).t;
    if (v > 21) { await esperar(600); if (!vivo(s)) return; await revelar(); if (!vivo(s)) return; resolver('pasado'); return; }
    if (v === 21) { decir('Veintiuno.'); await esperar(700); if (!vivo(s)) return; plantar(); return; }
    decir('Tienes ' + v + '.');
    await esperar(450); if (!vivo(s)) return;
    estado = 'jugando';
    pintarControles();
  }

  async function doblar() {
    if (estado !== 'jugando' || jugador.length !== 2 || fichas < apuestaMano) return;
    const s = sesion;
    estado = 'mov';
    fichas -= apuestaMano; apuestaMano *= 2;
    pintarFichas(); guardar();
    darCarta('j');
    pintarControles();
    const v = valor(jugador).t;
    msg('Doblas la apuesta: ' + apuestaMano + ' 🪙');
    decir('Doblas. Tienes ' + v + '.');
    await esperar(900); if (!vivo(s)) return;
    if (v > 21) { await revelar(); if (!vivo(s)) return; resolver('pasado'); }
    else plantar();
  }

  async function plantar() {
    if (estado !== 'jugando' && estado !== 'mov') return;
    const s = sesion;
    estado = 'crupier';
    pintarControles();
    msg('Me toca a mí…');
    cara('pensativo');
    await esperar(450); if (!vivo(s)) return;
    await revelar(); if (!vivo(s)) return;
    while (valor(crupier).t < CRUPIER_SE_PLANTA_EN) {
      await esperar(PAUSA); if (!vivo(s)) return;
      darCarta('c');
    }
    await esperar(600); if (!vivo(s)) return;
    const j = valor(jugador).t, c = valor(crupier).t;
    resolver(c > 21 ? 'crupierPasa' : j > c ? 'gana' : j < c ? 'pierde' : 'empate');
  }

  function resolver(tipo) {
    const j = valor(jugador).t, c = valor(crupier).t;
    let pago = 0, texto, habla, clase, carita, gano = false;
    switch (tipo) {
      case 'blackjack':
        pago = apuestaMano + Math.floor(apuestaMano * PAGO_BLACKJACK); gano = true;
        texto = '¡BLACKJACK! Ganas +' + (pago - apuestaMano) + ' 🪙'; habla = '¡Blackjack! Qué suerte tienes. Ganas ' + (pago - apuestaMano) + ' fichas.'; carita = 'sorprendido'; break;
      case 'gana':
        pago = apuestaMano * 2; gano = true;
        texto = 'Tú ' + j + ' · Yo ' + c + '. ¡Ganas! +' + apuestaMano + ' 🪙'; habla = 'Tienes ' + j + ' y yo ' + c + '. Ganaste. Felicidades.'; carita = 'tristeza'; break;
      case 'crupierPasa':
        pago = apuestaMano * 2; gano = true;
        texto = 'Me pasé con ' + c + '. ¡Ganas! +' + apuestaMano + ' 🪙'; habla = 'Me pasé con ' + c + '. Ganaste.'; carita = 'tristeza'; break;
      case 'empate':
        pago = apuestaMano;
        texto = 'Empate. Recuperas tu apuesta.'; habla = 'Empatamos.'; carita = 'pensativo'; break;
      case 'pasado':
        texto = 'Te pasaste con ' + j + '. Gano yo. −' + apuestaMano + ' 🪙'; habla = 'Te pasaste con ' + j + '. Gané yo.'; carita = 'alegria'; break;
      case 'crupierBJ':
        texto = 'Rocky tiene Blackjack. −' + apuestaMano + ' 🪙'; habla = 'Tengo blackjack. Gané yo.'; carita = 'alegria'; break;
      default: // pierde
        texto = 'Yo ' + c + ' · Tú ' + j + '. ¡Gano yo! −' + apuestaMano + ' 🪙'; habla = 'Yo tengo ' + c + ' y tú ' + j + '. ¡Gané!'; carita = 'alegria';
    }
    fichas += pago;
    if (gano) ganadas++; else if (tipo === 'empate') empates++; else perdidas++;
    clase = gano ? 'gana' : tipo === 'empate' ? 'empata' : 'pierde';
    guardar(); pintarFichas();
    msg(texto, clase);
    caraUnRato(carita, 2800);
    if (gano) { sonidoGana(); confeti(tipo === 'blackjack' ? 130 : 70); } else if (tipo !== 'empate') sonidoPierde();
    if (fichas <= 0) {
      estado = 'sinfichas';
      decir(habla + ' Te quedaste sin fichas.');
      setTimeout(() => { if (estado === 'sinfichas') msg('Te quedaste sin fichas. ¿Empezamos de nuevo?', 'pierde'); }, 1800);
    } else {
      estado = 'resultado';
      decir(habla);
    }
    pintarControles();
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    if (document.body.classList.contains('examen-on')) return;        // no se mezcla con un examen
    activo = true; sesion++;
    if (fichas <= 0) { fichas = FICHAS_INICIALES; ganadas = perdidas = empates = 0; guardar(); }
    if (emo === 'dormir') cara('neutral');
    pintarFichas();
    document.body.classList.add('bj-on');
    raiz.classList.add('on');
    medir();
    requestAnimationFrame(() => requestAnimationFrame(() => { medir(); raiz.classList.add('abierto'); }));
    estado = 'apuesta';
    limpiarMesa();
    ajustarApuesta();
    msg('Haz tu apuesta: ' + apuesta + ' 🪙');
    pintarControles();
    cara('neutral');
    decir('¡Juguemos veintiuno! Tienes ' + fichas + ' fichas. Haz tu apuesta.');
  }
  function cerrar() {
    sesion++;
    activo = false; estado = null;
    clearTimeout(tCara);
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('bj-on');
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 550);
    if (['pensativo', 'alegria', 'tristeza', 'sorprendido', 'intriga'].includes(emo)) cara('neutral');
  }
  raiz.querySelector('.bj-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  raiz.querySelector('.bj-r').onclick = ev => {
    ev.stopPropagation();
    if (!['apuesta', 'resultado', 'sinfichas'].includes(estado)) return;
    if (confirm('¿Reiniciar a ' + FICHAS_INICIALES + ' fichas y borrar las estadísticas?')) reiniciar();
  };
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && activo) cerrar(); });

  // ===== Voz =====
  const numeroDe = (t, crudo) => {
    const d = t.match(/\b(\d+)\b/);
    if (d) return +d[1];
    const w = Object.keys(NUMS).find(k => new RegExp('\\b' + k + '\\b').test(t));
    if (w) return NUMS[w];
    try { if (window.matematicas && window.matematicas.numero) { const n = window.matematicas.numero(crudo); if (n !== null && n !== undefined) return n; } } catch (_) {}
    return null;
  };
  const PIDE = t => {
    if (t.split(' ').length > 9) return false;
    if (/\b(tengo|tuve|mi|fue|que es|como se|cuando|por que|quien|reglas|ganar|gane|perdi)\b/.test(t)) return false;
    if (/^(black ?jack|veintiuno|veintiun|21)$/.test(t)) return true;
    const juego = /\b(black ?jack|blac yac|veintiuno|veintiun|21|cartas|naipes)\b/.test(t);
    const verbo = /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar)\b/.test(t);
    return juego && verbo;
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const escuchar = (t, crudo) => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'apuesta') {
      let n = null;
      if (/\b(todo|todas|all in|las fichas)\b/.test(t)) n = fichas; else n = numeroDe(t, crudo);
      if (n !== null && n >= 1) {
        if (n > fichas) { decir('Solo tienes ' + fichas + ' fichas.'); return; }
        apuesta = n; msg('Apuesta: ' + apuesta + ' 🪙'); pintarControles();
        if (/\b(reparte|repartir|reparteme|empieza|empezar|dale|vamos|jugar)\b/.test(t)) repartir();
        else decir('Apuesta de ' + n + '. Di reparte cuando quieras.');
        return;
      }
      if (/\b(reparte|repartir|reparteme|dame cartas|dame las cartas|empieza|empezar|empecemos|dale|vamos|listo|jugar|juguemos|si)\b/.test(t)) repartir();
      return;
    }
    if (estado === 'jugando') {
      if (/\b(doblar|doblo|doble|dobla|duplicar|duplico|double)\b/.test(t)) doblar();
      else if (/\b(me planto|plantarme|plantarse|planto|me quedo|quedo|no mas|no quiero mas|suficiente|con esta|estoy bien|paso|plantate)\b/.test(t)) plantar();
      else if (/\b(pedir|pido|pide|carta|una mas|otra mas|dame una|dame otra|dame carta|dame mas|hit)\b/.test(t)) pedir();
      return;
    }
    if (estado === 'resultado' || estado === 'sinfichas') {
      if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t) && !/\b(otra|nueva|de nuevo)\b/.test(t)) { cerrar(); return; }
      if (/\b(otra mano|otra vez|otra|de nuevo|repartir|reparte|sigamos|seguimos|continuar|continuemos|si|dale|claro|nueva partida|reiniciar|empezar|jugar)\b/.test(t)) {
        estado === 'sinfichas' ? reiniciar() : nuevaMano();
      }
    }
  };

  const oyoSinBlackjack = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { abrir(); return; }
      oyoSinBlackjack(texto);
      return;
    }
    if (ocupado) return;                                   // mientras se juega no se atiende a la IA
    escuchar(norm(texto), texto);
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🃏 blackjack';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  window.blackjack = { abrir, cerrar, pide: texto => PIDE(norm(texto)) };
}
