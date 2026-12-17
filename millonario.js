// ===== RETO MILLONARIO: Rocky hace las preguntas, tú contestas y ganas (soles de mentira) =====
// 15 preguntas de 4 opciones, cada vez más difíciles. Con la pregunta 5 aseguras S/ 1,000 y con la 10, S/ 32,000.
// Tienes tiempo límite para responder y 3 comodines (cada uno se usa una sola vez):
//     50:50 (quita dos opciones incorrectas) · Llamada a un amigo (Rocky hace de amigo) · Ayuda del público (votación)
// También puedes retirarte y quedarte con lo ganado. Si fallas o se acaba el tiempo, te llevas el último monto asegurado.
//
// CÓMO JUGARLO
//   - Por voz:  "juguemos al millonario"  ·  "quiero ser millonario"  ·  "reto millonario"
//   - Con el botón "💰 millonario" del panel (engranaje), sección "Juegos".
//   - Para responder:  di la letra ("la B", "opción D") o la respuesta ("Júpiter"), o toca la opción.
//     Rocky pregunta "¿Es tu respuesta final?" y dices "sí" (o "no" para cambiar).
//   - Comodines:  "cincuenta cincuenta" · "llamar a un amigo" · "ayuda del público"   (o toca el botón)
//   - Otras frases:  "repite la pregunta" · "me retiro" · "salir"
//   - OJO: mientras Rocky habla el micrófono está apagado; contesta cuando termine de leer las opciones.
//
// Las preguntas están en preguntas-millonario.js (hay 3 por nivel; en cada partida sale una al azar de cada nivel).
// En index.html, agrega estas dos líneas AL FINAL (después de foto.js), en este orden:
//     <script src="preguntas-millonario.js?v=1"></script>
//     <script src="millonario.js?v=1"></script>
{
  // ===== AJUSTES (edita aquí) =====
  const TIEMPO = [30, 30, 30, 30, 30, 45, 45, 45, 45, 45, 60, 60, 60, 60, 60];   // segundos para responder en cada pregunta
  const PREMIOS = [100, 200, 300, 500, 1000, 2000, 4000, 8000, 16000, 32000, 64000, 125000, 250000, 500000, 1000000];
  const PREMIOS_VOZ = ['cien soles', 'doscientos soles', 'trescientos soles', 'quinientos soles', 'mil soles', 'dos mil soles', 'cuatro mil soles',
    'ocho mil soles', 'dieciséis mil soles', 'treinta y dos mil soles', 'sesenta y cuatro mil soles', 'ciento veinticinco mil soles',
    'doscientos cincuenta mil soles', 'quinientos mil soles', 'un millón de soles'];
  const SEGUROS = [4, 9];               // después de acertar estas preguntas (la 5 y la 10) el monto queda asegurado
  const CONFIRMAR_RESPUESTA = true;     // true = Rocky pregunta "¿Es tu respuesta final?"; false = responde al primer intento
  const SUSPENSO_MS = 1600;             // pausa de suspenso antes de revelar si acertaste
  const CLAVE_MEJOR = 'rostroMillonarioMejor';
  // Probabilidad de que el "amigo" acierte, según la pregunta (de la 1 a la 15)
  const PROB_AMIGO = [0.97, 0.95, 0.93, 0.9, 0.86, 0.8, 0.75, 0.7, 0.65, 0.6, 0.55, 0.5, 0.45, 0.4, 0.35];

  const CATEGORIAS = { historia: ['🏛️', 'Historia'], astronomia: ['🪐', 'Astronomía'], quimica: ['⚗️', 'Química'], personajes: ['👤', 'Personajes'],
    geografia: ['🌎', 'Geografía'], ciencia: ['🔬', 'Ciencia'], arte: ['🎨', 'Arte y literatura'], peru: ['🇵🇪', 'Perú'], animales: ['🐾', 'Animales'],
    deportes: ['⚽', 'Deportes'], musica: ['🎵', 'Música'], general: ['❓', 'Cultura general'] };
  const LETRAS = ['A', 'B', 'C', 'D'];

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const barajar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const dinero = n => 'S/ ' + n.toLocaleString('en-US');
  const hablado = n => n === 0 ? 'nada' : (PREMIOS_VOZ[PREMIOS.indexOf(n)] || n + ' soles');

  // ===== Sonidos propios (no usan los avisos del micrófono, para no bloquear tus respuestas) =====
  let tonoTemp = 0;                                       // tono de la voz (se baja para la voz del "amigo")
  const speakAnterior = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = u => { if (tonoTemp) u.pitch = tonoTemp; speakAnterior(u); };
  const tono = (f0, f1, dur, tipo = 'sine', vol = 0.12, retraso = 0) => {
    try {
      if (typeof sonidosActivos !== 'undefined' && !sonidosActivos) return;
      const c = typeof audioListo === 'function' ? audioListo() : null;
      if (!c) return;
      const t = c.currentTime + retraso, o = c.createOscillator(), g = c.createGain();
      o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (_) {}
  };
  const sonAcierto = () => { [523, 659, 784].forEach((f, n) => tono(f, f, 0.16, 'triangle', 0.13, n * 0.13)); tono(1047, 1047, 0.4, 'triangle', 0.13, 0.4); };
  const sonFallo = () => tono(240, 90, 0.7, 'sawtooth', 0.12);
  const sonPremio = () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, n) => tono(f, f, 0.18, 'triangle', 0.13, n * 0.14));
  const sonTic = () => tono(1000, 900, 0.05, 'square', 0.05);
  const sonSuspenso = () => { tono(130, 110, 1.4, 'sine', 0.1); };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #mill{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}
    #mill.on{display:block}
    #mill .m-panel{position:absolute;left:50%;bottom:0;width:min(100%,580px);max-height:80vh;overflow-y:auto;transform:translate(-50%,110%);
      padding:12px 14px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto;touch-action:manipulation;
      background:linear-gradient(rgba(14,10,40,.97),rgba(4,6,18,.99));border:1px solid #3a2f7a;border-bottom:0;border-radius:22px 22px 0 0;
      box-shadow:0 -12px 40px rgba(255,216,77,.14);transition:transform .5s cubic-bezier(.2,.9,.3,1.08);font-family:system-ui,sans-serif;color:#dfe6ff}
    #mill.abierto .m-panel{transform:translate(-50%,0)}
    #mill .m-top{display:flex;align-items:center;gap:10px}
    #mill .m-dots{display:flex;gap:3px;flex:1}
    #mill .m-dot{flex:1;height:7px;border-radius:99px;background:#1c1a40;transition:background .3s}
    #mill .m-dot.seguro{box-shadow:inset 0 0 0 1px #ffd84d}
    #mill .m-dot.hecho{background:#39ff14}
    #mill .m-dot.ahora{background:#ffd84d;animation:mLate 1.2s ease-in-out infinite}
    @keyframes mLate{50%{opacity:.35}}
    #mill .m-x{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid #3a2f7a;background:#12102e;color:#b9b0ff;font:600 15px/1 system-ui,sans-serif}
    #mill .m-info{display:flex;justify-content:space-between;align-items:baseline;margin-top:9px;font:600 12px system-ui,sans-serif;letter-spacing:.06em;color:#8a82c9}
    #mill .m-info b{font:900 clamp(20px,6vw,26px) system-ui,sans-serif;color:#ffd84d;letter-spacing:.02em;text-shadow:0 0 14px rgba(255,216,77,.45)}
    #mill .m-tiempo{display:flex;align-items:center;gap:8px;margin-top:6px}
    #mill .m-barra{flex:1;height:8px;border-radius:99px;background:#1c1a40;overflow:hidden}
    #mill .m-barra i{display:block;height:100%;width:100%;background:#6af4ff;border-radius:99px;transition:width .25s linear,background .3s}
    #mill .m-barra.urge i{background:#ff4d4d}
    #mill .m-seg{min-width:34px;text-align:right;font:800 15px system-ui,sans-serif;color:#6af4ff}
    #mill .m-tiempo.urge .m-seg{color:#ff4d4d}
    #mill .m-tag{font:700 12px system-ui,sans-serif;text-align:center;color:#b9b0ff;margin-top:8px;letter-spacing:.04em}
    #mill .m-pregunta{font:800 clamp(18px,5.2vw,24px)/1.3 system-ui,sans-serif;text-align:center;color:#fff;margin:6px 2px 10px;animation:mEntra .35s ease}
    @keyframes mEntra{from{opacity:0;transform:translateY(10px) scale(.97)}}
    #mill .m-ops{display:flex;flex-direction:column;gap:7px}
    #mill .m-op{position:relative;overflow:hidden;display:flex;align-items:center;gap:12px;text-align:left;color:#f1f4ff;font:700 clamp(15px,4.4vw,19px) system-ui,sans-serif;
      background:#161338;border:2px solid #3a2f7a;border-radius:14px;padding:10px 12px;transition:transform .15s,background .2s,border-color .2s,box-shadow .2s,opacity .3s}
    #mill .m-op:active{transform:scale(.98)}
    #mill .m-op .l{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#2a2468;color:#ffd84d;font:800 15px system-ui,sans-serif;z-index:1}
    #mill .m-op .tx{flex:1;z-index:1}
    #mill .m-op .pct{flex:none;z-index:1;font:800 14px system-ui,sans-serif;color:#6af4ff}
    #mill .m-op .barra{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(106,244,255,.22);transition:width .8s ease}
    #mill .m-op.sel{background:#4a3a08;border-color:#ffb02e;box-shadow:0 0 20px rgba(255,176,46,.5)}
    #mill .m-op.ok{background:#0f4d1c;border-color:#39ff14;box-shadow:0 0 26px rgba(57,255,20,.65);transform:scale(1.03)}
    #mill .m-op.ok .l{background:#39ff14;color:#062a0c}
    #mill .m-op.mal{background:#4d1010;border-color:#ff3b3b;box-shadow:0 0 18px rgba(255,59,59,.45);animation:mSacude .45s}
    #mill .m-op.apagado{opacity:.18;pointer-events:none}
    @keyframes mSacude{20%{transform:translateX(-9px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
    #mill .m-fila{display:flex;gap:8px;margin-top:10px}
    #mill .m-fila button{flex:1;font:700 13px system-ui,sans-serif;color:#dfe6ff;background:#12102e;border:1px solid #3a2f7a;border-radius:12px;padding:10px 4px;transition:opacity .3s,background .2s}
    #mill .m-fila button:active{background:#2a2468}
    #mill .m-fila button.usada{opacity:.25;text-decoration:line-through;pointer-events:none}
    #mill .m-fila button.retiro{color:#ffb8b8;flex:.9}
    #mill .m-fila button.si{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #mill .m-fila button.no{background:#3a1212;border-color:#ff6b6b;color:#ffecec}
    #mill .m-aviso{margin-top:8px;text-align:center;font:500 12px system-ui,sans-serif;color:#8a82c9}
    #mill .m-fin{text-align:center;animation:mEntra .4s ease}
    #mill .m-fin .t{font:700 15px system-ui,sans-serif;color:#b9b0ff;margin-top:12px}
    #mill .m-fin .g{font:900 clamp(40px,13vw,64px)/1.1 system-ui,sans-serif;color:#ffd84d;text-shadow:0 0 24px rgba(255,216,77,.55);margin:6px 0}
    #mill .m-fin .s{font:500 14px system-ui,sans-serif;color:#9ea6d8;margin-bottom:12px}
    #mill .m-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
    #face{transition:translate .55s cubic-bezier(.2,.9,.3,1.08),scale .55s cubic-bezier(.2,.9,.3,1.08)}
    body.millonario-on #face{transform:none !important;translate:0 var(--m-dy,0px);scale:var(--m-s,1)}
    body.millonario-on #camiseta{opacity:0 !important}
    body.millonario-on #camToggle,body.millonario-on #camRiel{display:none}
    @media (max-height:560px){#mill .m-op{padding:6px 10px}#mill .m-pregunta{margin:2px 2px 6px}}
  `;
  document.head.appendChild(estilo);
  const raiz = document.createElement('div');
  raiz.id = 'mill';
  raiz.innerHTML = '<div class="m-panel"><div class="m-top"><div class="m-dots"></div><button class="m-x" type="button" aria-label="Salir">✕</button></div><div class="m-cuerpo"></div></div><canvas class="m-fx"></canvas>';
  document.body.appendChild(raiz);
  const panelEl = raiz.querySelector('.m-panel'), cuerpo = raiz.querySelector('.m-cuerpo'), puntosEl = raiz.querySelector('.m-dots');
  const lienzo = raiz.querySelector('.m-fx'), pincel = lienzo.getContext ? lienzo.getContext('2d') : null;
  // Los toques sobre el juego no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panelEl.addEventListener(ev, e => e.stopPropagation()));

  // ===== Confeti =====
  let parts = [], raf = 0;
  const COLORES = ['#ffd84d', '#6af4ff', '#ff00ff', '#39ff14', '#ff6b6b', '#ffffff'];
  const ajustarLienzo = () => { if (!pincel) return; const d = window.devicePixelRatio || 1; lienzo.width = innerWidth * d; lienzo.height = innerHeight * d; pincel.setTransform(d, 0, 0, d, 0, 0); };
  const animar = () => {
    if (raf || !pincel) return;
    const paso = () => {
      pincel.clearRect(0, 0, innerWidth, innerHeight);
      parts = parts.filter(p => p.vida > 0 && p.y < innerHeight + 30);
      parts.forEach(p => {
        p.vx *= 0.99; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vida--;
        pincel.save(); pincel.translate(p.x, p.y); pincel.rotate(p.rot); pincel.globalAlpha = Math.min(1, p.vida / 30);
        pincel.fillStyle = p.c; pincel.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); pincel.restore();
      });
      raf = parts.length ? requestAnimationFrame(paso) : 0;
      if (!parts.length) pincel.clearRect(0, 0, innerWidth, innerHeight);
    };
    raf = requestAnimationFrame(paso);
  };
  const explosion = (x, y, n, fuerza) => {
    ajustarLienzo();
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, v = (0.4 + Math.random() * 0.6) * fuerza;
      parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - fuerza * 0.5, g: 0.16 + Math.random() * 0.1, r: 3 + Math.random() * 4,
        c: COLORES[rnd(0, COLORES.length - 1)], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, vida: 70 + Math.random() * 40 });
    }
    animar();
  };
  const lluvia = n => {
    ajustarLienzo();
    for (let i = 0; i < n; i++) {
      parts.push({ x: Math.random() * innerWidth, y: -10 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, g: 0.05 + Math.random() * 0.05,
        r: 3 + Math.random() * 4, c: COLORES[rnd(0, COLORES.length - 1)], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, vida: 160 + Math.random() * 80 });
    }
    animar();
  };

  // ===== Voz y cara =====
  let turno = 0;                                        // para ignorar avisos de frases que ya fueron cortadas
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const decir = (texto, despues) => {
    let hecho = false, tf;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(tf); if (despues) despues(); };
    tf = setTimeout(fin, Math.max(8000, texto.length * 110));      // seguro: por si la voz nunca avisa que terminó
    try { hablar(texto, fin); } catch (_) { clearTimeout(tf); tf = setTimeout(fin, 1200); }
  };
  const decirAmigo = (texto, despues) => {              // la voz del "amigo" es más grave
    tonoTemp = 0.6;
    decir(texto, () => { tonoTemp = 0; if (despues) despues(); });
  };

  // ===== Estado =====
  let activo = false, estado = null, k = 0, preguntas = [], ayudas = {}, restante = 0, timerId = 0, ultimoSeg = -1, pendiente = null, yaExplicado = false;
  const seguroActual = () => (k > SEGUROS[1] ? PREMIOS[SEGUROS[1]] : k > SEGUROS[0] ? PREMIOS[SEGUROS[0]] : 0);   // monto asegurado con las preguntas ya acertadas
  const premioRetiro = () => (k > 0 ? PREMIOS[k - 1] : 0);
  const mejorGuardado = () => { try { return parseInt(localStorage.getItem(CLAVE_MEJOR), 10) || 0; } catch (_) { return 0; } };

  const crearPartida = () => {
    const banco = window.BANCO_MILLONARIO;
    if (!banco) return null;
    const lista = [];
    for (let n = 1; n <= 15; n++) {
      const pool = banco[n] || [];
      if (!pool.length) return null;
      const [cat, texto, ok, ...malas] = pool[rnd(0, pool.length - 1)];
      lista.push({ cat, texto, c: ok, opciones: barajar([ok, ...malas]) });
    }
    return lista;
  };

  const pintarPuntos = () => {
    puntosEl.innerHTML = '';
    for (let n = 0; n < 15; n++) {
      const d = document.createElement('div');
      d.className = 'm-dot' + (SEGUROS.includes(n) ? ' seguro' : '') + (n < k ? ' hecho' : n === k && estado !== 'fin' ? ' ahora' : '');
      puntosEl.appendChild(d);
    }
  };
  // ===== Ojos: se achican y se acomodan entre la fecha (arriba) y el recuadro del juego (abajo) =====
  //   Mientras el juego está abierto, la camiseta se oculta; al cerrarlo todo vuelve a como estaba.
  const TAM_MAX_OJOS = 0.55;                // tamaño máximo de los ojos durante el juego (1 = tamaño normal)
  const ajustarOjos = () => {
    if (!activo) return;
    const vw = innerWidth, vh = innerHeight, vmin = Math.min(vw, vh);
    let arriba = 10;                        // parte baja de la fecha (o del reloj)
    const reloj = document.getElementById('reloj');
    if (reloj) {
      [reloj, reloj.querySelector('.fecha span'), reloj.querySelector('.fecha')].forEach(el => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.height > 0) arriba = Math.max(arriba, r.bottom);
      });
    }
    const abajo = vh - panelEl.offsetHeight;                // parte alta del recuadro
    const alto = Math.max(abajo - arriba, 40);
    const s = Math.min(TAM_MAX_OJOS, Math.max(0.2, (alto * 0.86) / (0.38 * vmin)));   // 0.38 vmin = ojos más grandes (asustado)
    const centro = arriba + alto / 2;
    const css = document.documentElement.style;
    css.setProperty('--m-s', s.toFixed(3));
    css.setProperty('--m-dy', (centro - vh / 2).toFixed(1) + 'px');
  };
  let vigia = null;
  addEventListener('resize', ajustarOjos);

  const abrir = () => {
    document.body.classList.add('millonario-on', 'examen-on');            // examen-on: para que otros módulos no interrumpan el juego
    raiz.classList.add('on');
    ajustarOjos();
    if (!vigia && window.ResizeObserver) { vigia = new ResizeObserver(ajustarOjos); vigia.observe(panelEl); }   // si el recuadro cambia de alto, los ojos se reacomodan
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('abierto')));
  };
  const pararTiempo = () => { clearInterval(timerId); timerId = 0; };
  const cerrar = () => {
    turno++; pararTiempo(); tonoTemp = 0;
    activo = false; estado = null; pendiente = null;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('millonario-on', 'examen-on');
    if (vigia) { vigia.disconnect(); vigia = null; }
    setTimeout(() => { if (!activo) { raiz.classList.remove('on'); document.documentElement.style.removeProperty('--m-s'); document.documentElement.style.removeProperty('--m-dy'); } }, 700);
    if (['nerd', 'alegria', 'pensativo', 'emocionado', 'asustado', 'tristeza'].includes(emo)) cara('neutral');
  };
  raiz.querySelector('.m-x').onclick = ev => { ev.stopPropagation(); cerrar(); };

  // ===== Tiempo =====
  const pintarTiempo = () => {
    const barra = cuerpo.querySelector('.m-barra'), seg = cuerpo.querySelector('.m-seg'), caja = cuerpo.querySelector('.m-tiempo');
    if (!barra) return;
    barra.firstElementChild.style.width = Math.max(0, restante / TIEMPO[k] * 100) + '%';
    seg.textContent = Math.max(0, Math.ceil(restante));
    const urge = restante <= 10;
    barra.classList.toggle('urge', urge); caja.classList.toggle('urge', urge);
  };
  const correrTiempo = () => {
    pararTiempo();
    timerId = setInterval(() => {
      if (estado !== 'respondiendo') return;            // el tiempo solo corre mientras esperas tu respuesta
      restante -= 0.25;
      pintarTiempo();
      const s = Math.ceil(restante);
      if (restante <= 10 && s !== ultimoSeg && s > 0) { ultimoSeg = s; sonTic(); if (s === 10) cara('asustado'); }
      if (restante <= 0) tiempoAgotado();
    }, 250);
  };

  // ===== Preguntas =====
  const habladas = (q, solo) => q.opciones.map((v, n) => (!solo || solo.includes(n)) ? LETRAS[n] + ', ' + v : '').filter(Boolean).join('. ') + '.';
  const botonesOp = () => [...cuerpo.querySelectorAll('.m-op')];
  const habilitados = () => botonesOp().map((b, n) => ({ b, n })).filter(x => !x.b.classList.contains('apagado'));

  const pintarFilaAyudas = () => {
    const f = cuerpo.querySelector('.m-fila.ayudas');
    if (!f) return;
    f.innerHTML = '';
    [['cincuenta', '50:50'], ['amigo', '📞 Amigo'], ['publico', '👥 Público']].forEach(([id, txt]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = txt;
      if (!ayudas[id]) b.classList.add('usada');
      b.onclick = ev => { ev.stopPropagation(); usarAyuda(id); };
      f.appendChild(b);
    });
    const r = document.createElement('button'); r.type = 'button'; r.className = 'retiro'; r.textContent = '🏳️ Retirarme';
    r.onclick = ev => { ev.stopPropagation(); pedirRetiro(); };
    f.appendChild(r);
  };

  const preguntar = () => {
    estado = 'leyendo'; pendiente = null; ultimoSeg = -1;
    const q = preguntas[k];
    pintarPuntos();
    cuerpo.innerHTML = '';
    const info = document.createElement('div'); info.className = 'm-info';
    info.innerHTML = '<span>PREGUNTA ' + (k + 1) + ' DE 15</span><b>' + dinero(PREMIOS[k]) + '</b><span>🔒 ' + dinero(seguroActual()) + '</span>';
    const tm = document.createElement('div'); tm.className = 'm-tiempo';
    tm.innerHTML = '<div class="m-barra"><i></i></div><span class="m-seg">' + TIEMPO[k] + '</span>';
    const cat = CATEGORIAS[q.cat] || ['❓', 'General'];
    const tag = document.createElement('div'); tag.className = 'm-tag'; tag.textContent = cat[0] + ' ' + cat[1];
    const p = document.createElement('div'); p.className = 'm-pregunta'; p.textContent = q.texto;
    const ops = document.createElement('div'); ops.className = 'm-ops';
    q.opciones.forEach((v, n) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'm-op'; b.dataset.v = v; b.dataset.n = n;
      b.innerHTML = '<span class="barra"></span><span class="l"></span><span class="tx"></span><span class="pct"></span>';
      b.querySelector('.l').textContent = LETRAS[n]; b.querySelector('.tx').textContent = v;
      b.onclick = ev => { ev.stopPropagation(); elegir(b); };
      ops.appendChild(b);
    });
    const fila = document.createElement('div'); fila.className = 'm-fila ayudas';
    cuerpo.append(info, tm, tag, p, ops, fila);
    pintarFilaAyudas();
    if (typeof escuchando !== 'undefined' && !escuchando) {
      const av = document.createElement('div'); av.className = 'm-aviso'; av.textContent = 'Activa el 🎤 para responder con la voz, o toca la respuesta.';
      cuerpo.appendChild(av);
    }
    const mi = ++turno;
    const intro = (k === 0 ? '' : k === 14 ? '¡La pregunta del millón! ' : SEGUROS.includes(k - 1) ? '' : '') + 'Pregunta ' + (k + 1) + ', por ' + hablado(PREMIOS[k]) + '. ';
    cara('nerd');
    decir(intro + q.texto + ' ' + habladas(q), () => {
      if (mi !== turno) return;
      restante = TIEMPO[k]; pintarTiempo();
      estado = 'respondiendo';
      cara('pensativo');
      correrTiempo();
    });
  };

  // ===== Elegir y confirmar =====
  const mostrarConfirma = (textoSi, textoNo) => {
    const f = cuerpo.querySelector('.m-fila.ayudas');
    f.innerHTML = '';
    const si = document.createElement('button'); si.type = 'button'; si.className = 'si'; si.textContent = textoSi;
    const no = document.createElement('button'); no.type = 'button'; no.className = 'no'; no.textContent = textoNo;
    si.onclick = ev => { ev.stopPropagation(); confirmarSi(); };
    no.onclick = ev => { ev.stopPropagation(); confirmarNo(); };
    f.append(si, no);
  };
  const elegir = btn => {
    if (estado !== 'respondiendo' && estado !== 'confirmando') return;
    if (!CONFIRMAR_RESPUESTA) { resolver(btn); return; }
    if (estado === 'confirmando' && pendiente && pendiente.tipo === 'respuesta' && pendiente.btn === btn) { confirmarSi(); return; }
    botonesOp().forEach(b => b.classList.remove('sel'));
    btn.classList.add('sel');
    estado = 'confirmando'; pendiente = { tipo: 'respuesta', btn };
    mostrarConfirma('✅ Respuesta final', '↩️ Cambiar');
    const mi = ++turno;
    decir('¿Es tu respuesta final? Opción ' + LETRAS[+btn.dataset.n] + ', ' + btn.dataset.v + '.', () => { if (mi === turno) cara('pensativo'); });
  };
  const confirmarSi = () => {
    if (estado !== 'confirmando' || !pendiente) return;
    const p = pendiente; pendiente = null;
    if (p.tipo === 'respuesta') resolver(p.btn); else retirar();
  };
  const confirmarNo = () => {
    if (estado !== 'confirmando') return;
    pendiente = null;
    botonesOp().forEach(b => b.classList.remove('sel'));
    pintarFilaAyudas();
    estado = 'respondiendo';
    turno++; try { speechSynthesis.cancel(); } catch (_) {}
  };

  // ===== Revelar =====
  const resolver = btn => {
    estado = 'revelando'; pararTiempo();
    cuerpo.querySelectorAll('.m-fila button').forEach(b => { b.style.pointerEvents = 'none'; });
    const q = preguntas[k], mi = ++turno;
    const acerto = btn.dataset.v === q.c;
    btn.classList.add('sel');
    cara('pensativo');
    sonSuspenso();
    decir('Respuesta final...', () => {
      if (mi !== turno) return;
      setTimeout(() => { if (mi === turno) revelar(btn, acerto); }, SUSPENSO_MS);
    });
  };
  const marcarCorrecta = () => {
    const q = preguntas[k];
    botonesOp().forEach(b => { b.classList.remove('sel'); if (b.dataset.v === q.c) b.classList.add('ok'); });
  };
  const revelar = (btn, acerto) => {
    const q = preguntas[k], mi = ++turno;
    btn.classList.remove('sel');
    if (acerto) {
      marcarCorrecta();
      const r = btn.getBoundingClientRect();
      explosion(r.left + r.width / 2, r.top + r.height / 2, 50, 7);
      sonAcierto();
      const asegura = SEGUROS.includes(k);
      cara(asegura || k >= 9 ? 'emocionado' : 'alegria');
      const premio = PREMIOS[k];
      k++;
      pintarPuntos();
      if (k >= 15) { terminar('millon', premio); return; }
      const msg = asegura ? '¡Correcto! Ya tienes asegurados ' + hablado(premio) + '.' : '¡Correcto! Ya tienes ' + hablado(premio) + '.';
      decir(msg, () => { if (mi === turno) setTimeout(() => { if (mi === turno) preguntar(); }, 500); });
    } else {
      btn.classList.add('mal');
      marcarCorrecta();
      sonFallo();
      cara('tristeza');
      terminar('fallo', seguroActual(), q);
    }
  };
  const tiempoAgotado = () => {
    if (estado !== 'respondiendo') return;
    estado = 'revelando'; pararTiempo();
    const q = preguntas[k];
    marcarCorrecta();
    sonFallo();
    cara('tristeza');
    terminar('tiempo', seguroActual(), q);
  };

  // ===== Comodines =====
  const usarAyuda = tipo => {
    if (estado !== 'respondiendo' || !ayudas[tipo]) return;
    ayudas[tipo] = false;
    estado = 'ayuda';
    pintarFilaAyudas();
    const q = preguntas[k], mi = ++turno;
    const vuelta = () => { if (mi === turno) { estado = 'respondiendo'; cara('pensativo'); } };
    const vivos = habilitados();
    if (tipo === 'cincuenta') {
      const idxOk = q.opciones.indexOf(q.c);
      barajar(vivos.filter(x => x.n !== idxOk)).slice(0, 2).forEach(x => x.b.classList.add('apagado'));
      const quedan = habilitados().map(x => x.n);
      cara('nerd');
      decir('Cincuenta cincuenta. Quedan dos opciones. ' + habladas(q, quedan), vuelta);
    } else if (tipo === 'amigo') {
      const p = PROB_AMIGO[k], idxOk = q.opciones.indexOf(q.c);
      const malas = vivos.filter(x => x.n !== idxOk);
      const sug = Math.random() < p ? idxOk : malas[rnd(0, malas.length - 1)].n;
      const conf = p >= 0.85 ? 'Estoy casi seguro.' : p >= 0.6 ? 'Creo que es esa, pero no estoy del todo seguro.' : 'Uf, está difícil. Es solo una corazonada.';
      cara('alegria');
      decir('Llamando a tu amigo...', () => {
        if (mi !== turno) return;
        decirAmigo('Hola. A ver, déjame pensar. Yo diría que es la ' + LETRAS[sug] + ', ' + q.opciones[sug] + '. ' + conf, () => {
          if (mi !== turno) return;
          decir('Gracias, amigo. Tu amigo cree que es la ' + LETRAS[sug] + '.', vuelta);
        });
      });
    } else {
      const idxOk = q.opciones.indexOf(q.c);
      const base = Math.max(34, 92 - 4 * k - rnd(0, 8));
      const pct = {};
      const lista = vivos.map(x => x.n);
      const otros = lista.filter(n => n !== idxOk);
      let resto = 100 - base;
      otros.forEach((n, j) => { const v = j === otros.length - 1 ? resto : rnd(0, Math.min(resto, Math.round(resto * 0.7))); pct[n] = v; resto -= v; });
      pct[idxOk] = base;
      vivos.forEach(x => { const v = pct[x.n] || 0; x.b.querySelector('.pct').textContent = v + '%'; x.b.querySelector('.barra').style.width = v + '%'; });
      cara('nerd');
      decir('El público ha votado. ' + lista.map(n => LETRAS[n] + ', ' + (pct[n] || 0) + ' por ciento').join('. ') + '.', vuelta);
    }
  };

  // ===== Retirarse =====
  const pedirRetiro = () => {
    if (estado !== 'respondiendo') return;
    estado = 'confirmando'; pendiente = { tipo: 'retiro' };
    botonesOp().forEach(b => b.classList.remove('sel'));
    mostrarConfirma('🏳️ Sí, retirarme', '▶ Seguir jugando');
    const mi = ++turno, p = premioRetiro();
    decir(p ? '¿Seguro que quieres retirarte con ' + hablado(p) + '?' : '¿Seguro que quieres retirarte sin nada?', () => { if (mi === turno) cara('pensativo'); });
  };
  const retirar = () => { pararTiempo(); marcarCorrecta(); terminar('retiro', premioRetiro(), preguntas[k]); };

  // ===== Final =====
  const terminar = (motivo, premio, q) => {
    estado = 'fin'; pararTiempo();
    pintarPuntos();
    const mi = ++turno;
    let mejor = mejorGuardado();
    if (premio > mejor) { mejor = premio; try { localStorage.setItem(CLAVE_MEJOR, String(premio)); } catch (_) {} }
    const correcta = q ? 'La respuesta correcta era ' + q.c + '.' : '';
    const titulos = { millon: '🏆 ¡MILLONARIO!', fallo: '❌ RESPUESTA INCORRECTA', tiempo: '⏰ SE ACABÓ EL TIEMPO', retiro: '🏳️ TE RETIRASTE' };
    const mensajes = {
      millon: '¡Increíble! ¡Respondiste las quince preguntas y ganaste un millón de soles! ¡Eres millonario!',
      fallo: 'Respuesta incorrecta. ' + correcta + (premio ? ' Te llevas ' + hablado(premio) + '.' : ' Esta vez no te llevas nada, pero puedes intentarlo otra vez.'),
      tiempo: 'Se acabó el tiempo. ' + correcta + (premio ? ' Te llevas ' + hablado(premio) + '.' : ' Esta vez no te llevas nada, pero puedes intentarlo otra vez.'),
      retiro: premio ? 'Buena decisión. Te retiras con ' + hablado(premio) + '.' : 'Te retiras sin nada. ¡Vuelve a intentarlo cuando quieras!',
    };
    const f = document.createElement('div'); f.className = 'm-fin';
    f.innerHTML = '<div class="t"></div><div class="g"></div><div class="s"></div>';
    f.querySelector('.t').textContent = titulos[motivo];
    f.querySelector('.g').textContent = dinero(premio);
    f.querySelector('.s').textContent = 'Tu mejor premio: ' + dinero(mejor) + (motivo === 'fallo' || motivo === 'tiempo' ? ' · ' + correcta : '');
    const fila = document.createElement('div'); fila.className = 'm-fila';
    const otra = document.createElement('button'); otra.type = 'button'; otra.textContent = '🔁 Jugar otra vez';
    const salir = document.createElement('button'); salir.type = 'button'; salir.textContent = 'Salir';
    otra.onclick = ev => { ev.stopPropagation(); empezar(); };
    salir.onclick = ev => { ev.stopPropagation(); cerrar(); };
    fila.append(otra, salir); f.appendChild(fila);
    const demora = motivo === 'fallo' || motivo === 'tiempo' ? 1800 : 600;         // se ve unos segundos la respuesta correcta
    setTimeout(() => { if (mi === turno) { cuerpo.innerHTML = ''; cuerpo.appendChild(f); } }, demora);
    if (motivo === 'millon') { sonPremio(); lluvia(260); cara('emocionado'); }
    else if (premio >= PREMIOS[SEGUROS[0]]) { if (motivo === 'retiro') lluvia(120); cara(motivo === 'retiro' ? 'alegria' : 'tristeza'); }
    else cara(motivo === 'retiro' ? 'neutral' : 'tristeza');
    decir(mensajes[motivo], () => { if (mi === turno) cara('neutral'); });
  };

  // ===== Empezar =====
  const empezar = async () => {
    const mi = ++turno;
    const yaAbierto = activo;
    activo = true; estado = 'espera'; pararTiempo();
    try { atento = false; clearTimeout(atentoTimer); } catch (_) {}        // para que voz.js no cambie la cara a mitad del juego
    if (emo === 'dormir' && !busy) await despertar();
    while (busy) await wait(200);
    if (mi !== turno || !activo) return;
    const lista = crearPartida();
    if (!lista) {
      activo = false; estado = null; raiz.classList.remove('abierto', 'on'); document.body.classList.remove('millonario-on', 'examen-on');
      decir('No encuentro las preguntas del millonario. Revisa que el archivo preguntas-millonario.js esté subido junto al index.');
      return;
    }
    preguntas = lista; k = 0; ayudas = { cincuenta: true, amigo: true, publico: true }; pendiente = null;
    cuerpo.innerHTML = ''; pintarPuntos();
    if (!yaAbierto) abrir();
    cara('nerd');
    correrTiempo();
    const intro1 = yaExplicado ? '¡Vamos a jugar al millonario! Son quince preguntas y tres comodines. ¡Mucha suerte!'
      : '¡Bienvenido al reto millonario! Son quince preguntas con cuatro opciones cada una. Con la pregunta cinco aseguras mil soles, y con la diez, treinta y dos mil.';
    const intro2 = 'Tienes tres comodines: cincuenta cincuenta, llamada a un amigo y ayuda del público. Responde diciendo la letra o la respuesta, y confirma diciendo: sí. También puedes retirarte cuando quieras. ¡Empecemos!';
    cuerpo.innerHTML = '<div class="m-fin"><div class="t">💰 RETO MILLONARIO</div><div class="g">' + dinero(1000000) + '</div></div>';
    decir(intro1, () => {
      if (mi !== turno) return;
      if (yaExplicado) { preguntar(); return; }
      yaExplicado = true;
      decir(intro2, () => { if (mi === turno) preguntar(); });
    });
  };

  // ===== Voz =====
  const PIDE = t => {
    if (!/\bmillonari[oa]s?\b/.test(t) || t.split(' ').length > 10) return false;
    if (/\b(que es|cuanto|cuantos|tengo|tiene|soy|sere|seras)\b/.test(t) && !/quiero ser/.test(t)) return false;
    return /\b(jugar|juguemos|jugamos|juego|quiero|queremos|vamos|empieza|empecemos|inicia|iniciar|comienza|ponme|pon|reto|quien|abre|arranca)\b/.test(t);
  };
  const MAPA_LETRAS = { a: 0, b: 1, be: 1, ve: 1, v: 1, c: 2, ce: 2, se: 2, d: 3, de: 3, primera: 0, segunda: 1, tercera: 2, cuarta: 3 };
  const SI = t => t.split(' ').length <= 5 && /\b(si|sii|claro|confirmo|confirmado|final|dale|seguro|segura|exacto|vale|ok|okay|correcto|adelante)\b/.test(t) && !/\bno\b/.test(t);
  const NO = t => t.split(' ').length <= 5 && /\b(no|espera|espere|cambio|cambiar|cambiala|otra|todavia|aun no|momento|seguir jugando|sigo|sigamos)\b/.test(t);

  const oyoSinMillonario = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { empezar(); return; }
      oyoSinMillonario(texto);
      return;
    }
    if (ocupado) return;                                  // durante el juego no se atiende a la IA
    const t = norm(texto);
    if (/\b(salir|terminar|terminemos|cancelar|cancela|basta|detente|ya no quiero)\b/.test(t)) { cerrar(); return; }
    if (estado === 'fin') {
      if (/\b(otra vez|de nuevo|nuevo|repetir|empezar|empieza|jugar|juguemos|revancha)\b/.test(t)) empezar();
      else if (/\b(gracias|no|listo|chao|adios|nada)\b/.test(t)) cerrar();
      return;
    }
    if (estado === 'confirmando') {
      if (SI(t)) { confirmarSi(); return; }
      if (pendiente && pendiente.tipo === 'respuesta') {
        const L = t.match(/^(?:(?:la|el|opcion|alternativa|respuesta|letra|es|mejor|yo digo|digo|cambio a|cambio por)\s+)*(a|be|b|ve|v|ce|c|se|de|d|primera|segunda|tercera|cuarta)$/);
        if (L) { const b = botonesOp().find(x => +x.dataset.n === MAPA_LETRAS[L[1]] && !x.classList.contains('apagado')); if (b && b !== pendiente.btn) { elegir(b); return; } }
      }
      if (NO(t)) { confirmarNo(); return; }
      return;
    }
    if (estado !== 'respondiendo') return;
    if (/\b(repite|repetir|que dijiste|cual era)\b/.test(t) || /\botra vez\b/.test(t)) {
      estado = 'leyendo'; pararTiempo();
      const mi = ++turno, q = preguntas[k];
      decir(q.texto + ' ' + habladas(q, habilitados().map(x => x.n)), () => { if (mi === turno) { estado = 'respondiendo'; correrTiempo(); } });
      return;
    }
    if (/\b(retiro|retirarme|retirar|me planto|plantarme|ya no sigo|me quedo con)\b/.test(t)) { pedirRetiro(); return; }
    if (/\b(5050|mitad|quita dos|quitar dos)\b/.test(t) || /\b(50|cincuenta)\b.*\b(50|cincuenta)\b/.test(t)) { usarAyuda('cincuenta'); return; }
    if (/\b(llam\w*|amigo|amiga|telefono|celular)\b/.test(t)) { usarAyuda('amigo'); return; }
    if (/\b(publico|audiencia|votacion|gente)\b/.test(t)) { usarAyuda('publico'); return; }
    const todos = habilitados().map(x => x.b);
    let boton = null;
    const L = t.match(/^(?:(?:la|el|opcion|alternativa|respuesta|letra|es|yo digo|digo|creo que es|mi respuesta es|elijo|escojo|la respuesta es)\s+)*(a|be|b|ve|v|ce|c|se|de|d|primera|segunda|tercera|cuarta)$/);
    if (L) boton = todos.find(b => +b.dataset.n === MAPA_LETRAS[L[1]]);
    if (!boton) {
      let n = null;
      try { n = window.matematicas && window.matematicas.numero ? window.matematicas.numero(texto) : null; } catch (_) {}
      const coinc = todos.filter(b => { const o = norm(b.dataset.v); return (n !== null && o === String(n)) || (o.length >= 3 && (t.includes(o) || (t.length >= 4 && o.includes(t)))); });
      if (coinc.length === 1) boton = coinc[0];
    }
    if (boton) elegir(boton);
  };

  // Botón en el panel ⚙ (sección "Juegos")
  const btn = document.createElement('button');
  btn.textContent = '💰 millonario';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); if (!activo) empezar(); };
  bar.appendChild(btn);

  window.millonario = { empezar, cerrar, pide: texto => PIDE(norm(texto)), estado: () => estado };
}
