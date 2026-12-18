// ===== EXÁMENES: tablas (sumas, restas, multiplicaciones, divisiones) y cultura general =====
// "Rocky, tómame un examen"  ->  10 preguntas. Rocky dice la pregunta, abajo aparecen 3 alternativas
// y tocas una (o dices el número). Si aciertas pasa a la siguiente; si fallas dice "Vuelve a intentarlo".
//
// Cómo pedirlo:  "tómame un examen" · "hazme una prueba de multiplicar" · "examen de sumas"
//                "examen de la tabla del 7"   (también con el botón 📝 examen del panel ⚙)
//                "examen de cultura general"  (preguntas de nivel 1 a 3; el banco está en preguntas-cultura.js)
// Durante el examen:  di el número o la respuesta ("Júpiter", "la B") · "repite la pregunta" · "salir"
{
  // ===== AJUSTES (edita aquí) =====
  const PREGUNTAS = 10;
  const RANGO = {                       // números que se usan en cada tipo
    suma:  [2, 30],                     // a + b, con a y b entre 2 y 30
    resta: [10, 50],                    // a - b, con a entre 10 y 50 (b menor que a)
    mult:  [2, 10],                     // tablas del 2 al 10
    div:   [2, 10],                     // divisiones exactas de esas mismas tablas
  };
  const ELOGIOS = ['¡Correcto!', '¡Muy bien!', '¡Excelente!', '¡Eso es!', '¡Perfecto!', '¡Genial!'];
  const REINTENTO = 'Vuelve a intentarlo.';

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const barajar = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = rnd(0, i); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const NUMPAL = { uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10 };
  const ESTILOS = { suma: 'sumas', resta: 'restas', mult: 'multiplicaciones', div: 'divisiones', mixto: 'mezcla de todo' };

  // ===== Cultura general =====
  const CATEGORIAS = { historia: ['🏛️', 'Historia'], astronomia: ['🪐', 'Astronomía'], quimica: ['⚗️', 'Química'], personajes: ['👤', 'Personajes históricos'],
    geografia: ['🌎', 'Geografía'], ciencia: ['🔬', 'Ciencia'], arte: ['🎨', 'Arte y literatura'], peru: ['🇵🇪', 'Perú'], clase: ['📚', 'Tu clase'] };
  const CUPO_NIVEL = { 1: 4, 2: 3, 3: 3 };                           // 4 fáciles, 3 intermedias y 3 difíciles
  const hablable = s => s.replace(/₂/g, ' 2').replace(/₃/g, ' 3');
  const crearCultura = () => {
    const banco = window.BANCO_CULTURA;
    if (!banco) return null;
    const lista = [];
    let anterior = '';
    [1, 2, 3].forEach(nivel => {
      const pool = barajar((banco[nivel] || []).slice());
      for (let n = 0; n < CUPO_NIVEL[nivel] && pool.length; n++) {
        let k = pool.findIndex(x => x[0] !== anterior);                  // evita dos de la misma materia seguidas
        if (k < 0) k = 0;
        const [cat, texto, ok, m1, m2] = pool.splice(k, 1)[0];
        anterior = cat;
        lista.push({ cultura: true, nivel, cat, texto, habla: hablable(texto), c: ok, opciones: barajar([ok, m1, m2]), fallos: 0 });
      }
    });
    return lista;
  };

  // ===== Preguntas de tablas =====
  function crearPregunta(tipo, tabla, b0) {
    let a, b, c, signo, voz;
    if (tipo === 'suma')  { a = rnd(...RANGO.suma); b = rnd(...RANGO.suma); c = a + b; signo = '+'; voz = a + ' más ' + b; }
    if (tipo === 'resta') { a = rnd(...RANGO.resta); b = rnd(1, a - 1); c = a - b; signo = '−'; voz = a + ' menos ' + b; }
    if (tipo === 'mult')  { a = tabla || rnd(...RANGO.mult); b = b0 || rnd(...RANGO.mult); c = a * b; signo = '×'; voz = a + ' por ' + b; }
    if (tipo === 'div')   { b = tabla || rnd(...RANGO.div); c = b0 || rnd(...RANGO.div); a = b * c; signo = '÷'; voz = a + ' entre ' + b; }
    // alternativas: la correcta y dos que se le parecen
    const cand = new Set();
    [1, 2, 10, a, b].forEach(d => [c + d, c - d].forEach(v => { if (v >= 0 && v !== c && v !== a && v !== b) cand.add(v); }));
    const cerca = [...cand].sort((x, y) => Math.abs(x - c) + Math.random() * 3 - (Math.abs(y - c) + Math.random() * 3)).slice(0, 6);
    const malas = barajar(cerca).slice(0, 2);
    return { tipo, a, b, c, signo, voz, habla: '¿Cuánto es ' + voz + '?', texto: a + ' ' + signo + ' ' + b, opciones: barajar([c, ...malas]), fallos: 0 };
  }
  function crearExamen(modo, tabla) {
    if (modo === 'cultura') return crearCultura();
    if (modo === 'clase') return window.examenClase ? window.examenClase.preguntas() : null;   // preguntas de la clase (examen-clase.js)
    const lista = [];
    const vistos = new Set();
    let tipos;
    if (modo === 'mixto') tipos = barajar(['suma', 'suma', 'resta', 'resta', 'mult', 'mult', 'mult', 'div', 'div', 'div']);
    else tipos = Array(PREGUNTAS).fill(modo);
    const factores = barajar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);          // para "la tabla del 7": cada factor una vez
    tipos.forEach((tipo, k) => {
      let q, intentos = 0;
      do { q = crearPregunta(tipo, tabla, tabla ? factores[k % 10] : 0); intentos++; } while (vistos.has(q.texto) && intentos < 40);
      vistos.add(q.texto);
      lista.push(q);
    });
    return lista;
  }

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #examen{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}
    #examen.on{display:block}
    #examen .ex-panel{position:absolute;left:50%;bottom:0;width:min(100%,560px);transform:translate(-50%,110%);
      padding:12px 14px calc(16px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto;touch-action:manipulation;
      background:linear-gradient(rgba(10,22,36,.96),rgba(4,9,16,.98));border:1px solid #1d3a52;border-bottom:0;border-radius:22px 22px 0 0;
      box-shadow:0 -12px 40px rgba(106,244,255,.14);transition:transform .5s cubic-bezier(.2,.9,.3,1.08);font-family:system-ui,sans-serif;color:#cfe9f5}
    #examen.abierto .ex-panel{transform:translate(-50%,0)}
    #examen .ex-top{display:flex;align-items:center;gap:10px}
    #examen .ex-puntos{display:flex;gap:5px;flex:1}
    #examen .ex-punto{flex:1;height:6px;border-radius:99px;background:#16283a;transition:background .3s,box-shadow .3s}
    #examen .ex-punto.bien{background:#39ff14;box-shadow:0 0 8px rgba(57,255,20,.6)}
    #examen .ex-punto.regular{background:#ffb84d;box-shadow:0 0 8px rgba(255,184,77,.5)}
    #examen .ex-punto.ahora{background:#6af4ff;animation:exLate 1.2s ease-in-out infinite}
    @keyframes exLate{50%{opacity:.35}}
    #examen .ex-x{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;font:600 15px/1 system-ui,sans-serif}
    #examen .ex-num{font:600 12px system-ui,sans-serif;letter-spacing:.12em;text-align:center;color:#6f93a8;margin-top:10px}
    #examen .ex-pregunta{font:800 clamp(38px,11vw,56px)/1.1 system-ui,sans-serif;text-align:center;color:#6af4ff;margin:4px 0 14px;
      text-shadow:0 0 18px rgba(106,244,255,.55);animation:exEntra .35s ease}
    @keyframes exEntra{from{opacity:0;transform:translateY(10px) scale(.96)}}
    #examen .ex-opciones{display:flex;gap:10px}
    #examen .ex-opciones button,#examen .ex-fin button,#examen .ex-menu button{font:800 clamp(26px,8vw,36px) system-ui,sans-serif;color:#e8fbff;
      background:#0d2236;border:2px solid #1d4a6a;border-radius:16px;padding:16px 6px;flex:1;transition:transform .15s,background .2s,border-color .2s,box-shadow .2s,opacity .3s}
    #examen .ex-opciones button:active,#examen .ex-fin button:active,#examen .ex-menu button:active{transform:scale(.95);background:#12405c}
    #examen .ex-opciones button.ok{background:#0f4d1c;border-color:#39ff14;box-shadow:0 0 26px rgba(57,255,20,.65);transform:scale(1.07);color:#eaffea}
    #examen .ex-opciones button.mal{background:#4d1010;border-color:#ff3b3b;box-shadow:0 0 18px rgba(255,59,59,.45);opacity:.5;pointer-events:none;animation:exSacude .45s}
    #examen .ex-opciones button.apagado{opacity:.3;pointer-events:none}
    @keyframes exSacude{20%{transform:translateX(-9px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(6px)}}
    #examen .ex-panel{max-height:78vh;overflow-y:auto}
    #face{transition:transform .5s ease}
    body.examen-on #face{transform:translateY(-9vh)}
    #examen .ex-tag{font:700 12px system-ui,sans-serif;text-align:center;color:#ffd84d;margin-top:3px;letter-spacing:.04em}
    #examen .ex-pregunta.larga{font-size:clamp(19px,5.4vw,25px);line-height:1.3;margin:8px 2px 12px;color:#e8fbff;text-shadow:0 0 14px rgba(106,244,255,.35)}
    #examen .ex-opciones.texto{flex-direction:column;gap:8px}
    #examen .ex-opciones.texto button{display:flex;align-items:center;gap:12px;text-align:left;font:700 clamp(16px,4.6vw,20px) system-ui,sans-serif;padding:11px 14px;flex:none}
    #examen .ex-opciones.texto .l{flex:none;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#16384f;color:#6af4ff;font:800 15px system-ui,sans-serif}
    #examen .ex-opciones.texto button.ok .l{background:#39ff14;color:#062a0c}
    #examen .ex-punto.fallo{background:#ff3b3b;box-shadow:0 0 8px rgba(255,59,59,.5)}
    #examen .ex-explica{margin-top:12px;padding:10px 12px;border-radius:12px;background:#0b2233;border:1px solid #1d4a6a;font:600 clamp(15px,4.2vw,18px)/1.4 system-ui,sans-serif;color:#e8fbff;animation:exEntra .35s ease}
    #examen .ex-explica button{display:block;width:100%;margin-top:10px;font:800 17px system-ui,sans-serif;color:#e8fbff;background:#0d2236;border:2px solid #1d4a6a;border-radius:14px;padding:12px}
    #examen .ex-fin{text-align:center;animation:exEntra .4s ease}
    #examen .ex-fin .t{font:700 15px system-ui,sans-serif;color:#9bd7ee;margin-top:12px}
    #examen .ex-fin .g{font:900 clamp(56px,18vw,84px)/1 system-ui,sans-serif;color:#39ff14;text-shadow:0 0 24px rgba(57,255,20,.55);margin:2px 0}
    #examen .ex-fin .e{font-size:30px;letter-spacing:.1em;margin-bottom:12px}
    #examen .ex-fin .fila,#examen .ex-menu .fila{display:flex;gap:10px;flex-wrap:wrap}
    #examen .ex-fin button,#examen .ex-menu button{font-size:17px;padding:13px 10px}
    #examen .ex-menu{animation:exEntra .35s ease}
    #examen .ex-menu .t{font:700 17px system-ui,sans-serif;text-align:center;margin:12px 0 12px;color:#e8fbff}
    #examen .ex-menu button{flex:1 1 40%}
    #examen .ex-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
    @media (max-height:520px){#examen .ex-pregunta{font-size:30px;margin:2px 0 8px}#examen .ex-opciones button{padding:9px 6px;font-size:22px}#examen .ex-fin .g{font-size:46px}}
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'examen';
  raiz.innerHTML = '<div class="ex-panel"><div class="ex-top"><div class="ex-puntos"></div><button class="ex-x" type="button" aria-label="Salir">✕</button></div><div class="ex-cuerpo"></div></div><canvas class="ex-fx"></canvas>';
  document.body.appendChild(raiz);
  const panel = raiz.querySelector('.ex-panel'), cuerpo = raiz.querySelector('.ex-cuerpo'), puntosEl = raiz.querySelector('.ex-puntos');
  const lienzo = raiz.querySelector('.ex-fx'), pincel = lienzo.getContext('2d');
  // Los toques sobre el examen no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));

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
  const explosion = (x, y, n, fuerza) => {
    ajustarLienzo();
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, v = (0.4 + Math.random() * 0.6) * fuerza;
      parts.push({ x, y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - fuerza * 0.5, g: 0.16 + Math.random() * 0.1, r: 3 + Math.random() * 4,
        c: COLORES[rnd(0, COLORES.length - 1)], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, vida: 70 + Math.random() * 40 });
    }
    animarConfeti();
  };
  const lluvia = n => {
    ajustarLienzo();
    for (let i = 0; i < n; i++) {
      parts.push({ x: Math.random() * innerWidth, y: -10 - Math.random() * innerHeight * 0.5, vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, g: 0.05 + Math.random() * 0.05,
        r: 3 + Math.random() * 4, c: COLORES[rnd(0, COLORES.length - 1)], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3, vida: 160 + Math.random() * 80 });
    }
    animarConfeti();
  };

  // ===== Voz y cara =====
  let turno = 0;                                      // para ignorar avisos de frases que ya fueron cortadas
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const decir = (texto, despues) => {
    let hecho = false, tf;
    const fin = () => { if (hecho) return; hecho = true; clearTimeout(tf); if (despues) despues(); };
    tf = setTimeout(fin, 8000);
    try { hablar(texto, fin); } catch (_) { clearTimeout(tf); tf = setTimeout(fin, 1200); }
  };
  const sonidoError = () => { try { if (typeof pitido === 'function') { pitido(320, 190, 0.28, 'sine', 0.14); } } catch (_) {} };

  // ===== Estado del examen =====
  let activo = false, estado = null, modo = 'mixto', tabla = 0, preguntas = [], i = 0, puntos = [], aciertos = 0;

  const pintarPuntos = () => {
    puntosEl.innerHTML = '';
    for (let k = 0; k < preguntas.length; k++) {
      const d = document.createElement('div');
      d.className = 'ex-punto' + (puntos[k] ? ' ' + puntos[k] : k === i && estado !== 'fin' ? ' ahora' : '');
      puntosEl.appendChild(d);
    }
  };
  const abrir = () => {
    document.body.classList.add('examen-on');                // los ojos suben un poco para que el recuadro no los tape
    raiz.classList.add('on');
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('abierto')));
  };
  const cerrar = () => {
    turno++;
    activo = false; estado = null;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('examen-on');
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 550);
    if (emo === 'nerd' || emo === 'alegria' || emo === 'pensativo' || emo === 'emocionado') cara('neutral');
  };
  raiz.querySelector('.ex-x').onclick = ev => { ev.stopPropagation(); cerrar(); };

  const letras = ['A', 'B', 'C'];
  const opcionesHabladas = q => q.opciones.map((v, k) => letras[k] + ', ' + hablable(String(v))).join('. ') + '.';
  const textoPregunta = q => q.habla + (q.cultura ? ' ' + opcionesHabladas(q) : '');
  const pregunta = () => {
    estado = 'pregunta';
    const q = preguntas[i];
    pintarPuntos();
    cuerpo.innerHTML = '';
    const n = document.createElement('div'); n.className = 'ex-num'; n.textContent = 'PREGUNTA ' + (i + 1) + ' DE ' + preguntas.length;
    const p = document.createElement('div'); p.className = 'ex-pregunta' + (q.cultura ? ' larga' : ''); p.textContent = q.cultura ? q.texto : q.texto + ' = ?';
    const ops = document.createElement('div'); ops.className = 'ex-opciones' + (q.cultura ? ' texto' : '');
    q.opciones.forEach((v, k) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.v = v;
      if (q.cultura) {
        const l = document.createElement('span'); l.className = 'l'; l.textContent = letras[k];
        const tx = document.createElement('span'); tx.textContent = v;
        b.append(l, tx);
      } else b.textContent = v;
      b.onclick = ev => { ev.stopPropagation(); elegir(v, b); };
      ops.appendChild(b);
    });
    cuerpo.append(n);
    if (q.cultura) { const info = CATEGORIAS[q.cat] || ['❓', 'General']; const tg = document.createElement('div'); tg.className = 'ex-tag'; tg.textContent = q.clase ? info[0] + ' ' + (q.tema || info[1]).toUpperCase() : 'NIVEL ' + q.nivel + ' · ' + info[0] + ' ' + info[1]; cuerpo.append(tg); }
    cuerpo.append(p, ops);
    let intro;
    if (q.cultura) intro = (i === 0 ? (q.clase ? '¡Empecemos! ' : '¡Empecemos! Nivel ' + q.nivel + '. ') : q.nivel !== preguntas[i - 1].nivel ? '¡Subimos al nivel ' + q.nivel + '! ' : '') +
                           (i === preguntas.length - 1 ? 'Última pregunta. ' : 'Pregunta ' + (i + 1) + '. ');
    else intro = i === 0 ? '¡Empecemos! Pregunta uno. ' : i === preguntas.length - 1 ? 'Última pregunta. ' : 'Pregunta ' + (i + 1) + '. ';
    const mi = ++turno;
    decir(intro + textoPregunta(q), () => { if (mi === turno) cara('nerd'); });
  };
  const repetir = () => { if (estado === 'pregunta') { const mi = ++turno; decir(textoPregunta(preguntas[i]), () => { if (mi === turno) cara('nerd'); }); } };

  const elegir = (v, boton) => {
    if (estado !== 'pregunta') return;
    const q = preguntas[i];
    const mi = ++turno;
    if (v === q.c) {
      estado = 'espera';
      if (q.fallos === 0) aciertos++;
      puntos[i] = q.fallos ? 'regular' : 'bien';
      pintarPuntos();
      cuerpo.querySelectorAll('.ex-opciones button').forEach(b => b.classList.add(b === boton ? 'ok' : 'apagado'));
      const r = boton.getBoundingClientRect();
      explosion(r.left + r.width / 2, r.top + r.height / 2, 46, 7);
      cara('alegria');
      decir(ELOGIOS[rnd(0, ELOGIOS.length - 1)], () => {
        if (mi !== turno) return;
        cara('nerd');
        i++;
        i >= preguntas.length ? terminar() : pregunta();
      });
    } else {
      q.fallos++;
      boton.classList.add('mal');
      sonidoError();
      cara('pensativo');
      if (q.explicacion && q.fallos >= 2) { explicar(q, mi); return; }   // pregunta de clase: explica cómo se resuelve
      decir(REINTENTO, () => { if (mi === turno) cara('nerd'); });
    }
  };

  // Pregunta de clase fallada dos veces: marca la correcta y Rocky explica cómo se resuelve
  const explicar = (q, mi) => {
    estado = 'explicacion';
    puntos[i] = 'fallo';
    pintarPuntos();
    cuerpo.querySelectorAll('.ex-opciones button').forEach(b => { if (b.dataset.v === q.c) b.classList.add('ok'); else if (!b.classList.contains('mal')) b.classList.add('apagado'); });
    const caja = document.createElement('div'); caja.className = 'ex-explica';
    const tx = document.createElement('div'); tx.textContent = '💡 ' + q.explicacion;
    const sig = document.createElement('button'); sig.type = 'button'; sig.textContent = i + 1 >= preguntas.length ? 'Ver resultado ▶' : 'Siguiente ▶';
    sig.onclick = ev => { ev.stopPropagation(); avanzar(); };
    caja.append(tx, sig); cuerpo.appendChild(caja);
    cara('nerd');
    decir('La respuesta correcta es ' + hablable(String(q.c)) + '. ' + hablable(q.explicacion), () => { if (mi === turno) cara('nerd'); });
  };
  const avanzar = () => {
    if (estado !== 'explicacion') return;
    turno++;
    try { speechSynthesis.cancel(); } catch (_) {}
    i++;
    i >= preguntas.length ? terminar() : pregunta();
  };

  const terminar = () => {
    estado = 'fin';
    pintarPuntos();
    const n = preguntas.length;
    const estrellas = Math.round(aciertos / n * 5);
    const msg = aciertos === n ? '¡Perfecto! Acertaste las ' + n + ' a la primera. ¡Eres un genio!'
      : aciertos >= n * 0.8 ? '¡Muy bien! Acertaste ' + aciertos + ' de ' + n + ' a la primera.'
      : aciertos >= n * 0.5 ? 'Buen trabajo. Acertaste ' + aciertos + ' de ' + n + ' a la primera. ¡Sigue practicando!'
      : 'Acertaste ' + aciertos + ' de ' + n + ' a la primera. ¡No te rindas! Practicando vas a mejorar.';
    cuerpo.innerHTML = '';
    const f = document.createElement('div'); f.className = 'ex-fin';
    f.innerHTML = '<div class="t">¡TERMINASTE!</div><div class="g">' + aciertos + '/' + n + '</div><div class="e">' + '⭐'.repeat(estrellas) + '<span style="opacity:.25">' + '⭐'.repeat(5 - estrellas) + '</span></div>';
    const fila = document.createElement('div'); fila.className = 'fila';
    const otra = document.createElement('button'); otra.type = 'button'; otra.textContent = '🔁 Otra vez';
    const salir = document.createElement('button'); salir.type = 'button'; salir.textContent = 'Salir';
    otra.onclick = ev => { ev.stopPropagation(); empezar(modo, tabla); };
    salir.onclick = ev => { ev.stopPropagation(); cerrar(); };
    fila.append(otra, salir); f.appendChild(fila); cuerpo.appendChild(f);
    lluvia(aciertos >= n * 0.5 ? 150 : 60);
    cara(aciertos >= n * 0.5 ? 'alegria' : 'neutral');
    const mi = ++turno;
    decir(msg, () => { if (mi === turno) cara('neutral'); });
  };

  const menu = () => {
    estado = 'menu'; puntos = []; preguntas = []; puntosEl.innerHTML = '';
    cuerpo.innerHTML = '';
    const m = document.createElement('div'); m.className = 'ex-menu';
    m.innerHTML = '<div class="t">📝 ¿De qué quieres el examen?</div>';
    const fila = document.createElement('div'); fila.className = 'fila';
    [['🎲 Mezcla', 'mixto'], ['➕ Sumas', 'suma'], ['➖ Restas', 'resta'], ['✖️ Multiplicar', 'mult'], ['➗ Dividir', 'div'], ['🧠 Cultura general', 'cultura'], ['📚 De mi clase', 'clase']].forEach(([txt, md]) => {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = txt;
      b.onclick = ev => { ev.stopPropagation(); if (md === 'clase') { cerrar(); if (window.examenClase) window.examenClase.abrir(); } else empezar(md, 0); };
      fila.appendChild(b);
    });
    m.appendChild(fila); cuerpo.appendChild(m);
  };

  const empezar = async (md, tb) => {
    modo = md || 'mixto'; tabla = tb || 0;
    const mi = ++turno;
    const yaAbierto = activo;
    activo = true;
    try { atento = false; clearTimeout(atentoTimer); } catch (_) {}      // para que voz.js no cambie la cara a mitad del examen
    if (!yaAbierto) { estado = 'espera'; }
    if (emo === 'dormir' && !busy) await despertar();
    while (busy) await wait(200);
    if (mi !== turno || !activo) return;
    preguntas = crearExamen(modo, tabla);
    if (!preguntas || !preguntas.length) { activo = false; estado = null; raiz.classList.remove('abierto', 'on'); document.body.classList.remove('examen-on'); decir(modo === 'cultura' ? 'No encuentro las preguntas de cultura general. Revisa que el archivo preguntas-cultura.js esté subido junto al index.' : 'Todavía no tengo preguntas para ese examen.'); return; }
    i = 0; aciertos = 0; puntos = [];
    abrir();
    cara('nerd');
    pregunta();
  };

  // ===== Voz =====
  const PIDE = t => {
    if (!/\b(examen|prueba|test|quiz|evaluacion)\b/.test(t)) return null;
    if (t.split(' ').length > 12) return null;
    if (/\b(tengo|tuve|mi|mis|fue|resultado|nota|que es|que son|como|cuando|por que|cual|donde|quien)\b/.test(t)) return null;
    if (!/\b(tomame|toma|tomar|hazme|haz|hagamos|hacer|dame|ponme|quiero|queremos|vamos|empieza|empecemos|inicia|iniciar|comienza|comencemos|practic\w+)\b/.test(t) && !/^(examen|prueba|test|quiz)\b/.test(t)) return null;
    let tb = 0;
    const m = t.match(/\btabla (?:del|de la|de) (\w+)/);
    if (m) tb = parseInt(m[1], 10) || NUMPAL[m[1]] || 0;
    const md = /\b(cultura|trivia|conocimientos?|culturales?)\b/.test(t) ? 'cultura' : tb ? 'mult' : /\bsuma/.test(t) ? 'suma' : /\bresta/.test(t) ? 'resta' : /\b(multiplic|tabla)/.test(t) ? 'mult' : /\b(divisi|dividir)/.test(t) ? 'div' : 'mixto';
    return { modo: md, tabla: tb };
  };

  const oyoSinExamen = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado) { const p = PIDE(norm(texto)); if (p) { empezar(p.modo, p.tabla); return; } }
      oyoSinExamen(texto);
      return;
    }
    if (ocupado) return;                                    // durante el examen no se atiende a la IA
    const t = norm(texto);
    if (estado === 'menu') { const p = PIDE(t); if (p) empezar(p.modo, p.tabla); else if (/\b(salir|cancelar|cancela)\b/.test(t)) cerrar(); return; }
    if (/\b(salir|terminar|terminemos|cancelar|cancela|basta|detente|ya no quiero)\b/.test(t)) { cerrar(); return; }
    if (estado === 'fin') {
      if (/\b(otra vez|de nuevo|nuevo examen|repetir|empezar|empieza)\b/.test(t)) empezar(modo, tabla);
      else if (/\b(gracias|no|listo|chao|adios)\b/.test(t)) cerrar();
      return;
    }
    if (estado === 'explicacion') { if (/\b(siguiente|continua|continuar|sigue|seguir|listo|entendi|ok|vale)\b/.test(t)) avanzar(); return; }
    if (estado !== 'pregunta') return;
    if (/\b(repite|repetir|otra vez|que dijiste|cual era)\b/.test(t)) { repetir(); return; }
    const todos = [...cuerpo.querySelectorAll('.ex-opciones button')].filter(b => !b.classList.contains('mal'));
    let boton = null;
    if (preguntas[i] && preguntas[i].cultura) {
      const L = t.match(/^(?:(?:la|el|opcion|alternativa|respuesta|letra|es|yo digo|digo|creo que es)\s+)*(a|be|b|ve|v|ce|c|se|primera|segunda|tercera)$/);
      if (L) boton = todos.find(b => letras[{ a: 0, b: 1, be: 1, ve: 1, v: 1, c: 2, ce: 2, se: 2, primera: 0, segunda: 1, tercera: 2 }[L[1]]] === b.querySelector('.l').textContent);
      if (!boton) {
        let n = null;
        try { n = window.matematicas && window.matematicas.numero ? window.matematicas.numero(texto) : null; } catch (_) {}
        const coinc = todos.filter(b => { const o = norm(b.dataset.v); return (n !== null && o === String(n)) || (o.length >= 3 && (t.includes(o) || (t.length >= 4 && o.includes(t)))); });
        if (coinc.length === 1) boton = coinc[0];
      }
      if (boton) elegir(boton.dataset.v, boton);
      return;
    }
    let n = null;
    try { n = window.matematicas && window.matematicas.numero ? window.matematicas.numero(texto) : (/^\d+$/.test(t) ? +t : null); } catch (_) {}
    if (n === null) return;
    boton = todos.find(b => +b.dataset.v === n);
    if (boton) elegir(n, boton);
  };

  // Botón en el panel ⚙ (sección "Estudio")
  const btn = document.createElement('button');
  btn.textContent = '📝 examen';
  btn.dataset.cat = 'Estudio';
  btn.onclick = ev => {
    ev.stopPropagation();
    if (activo) return;
    activo = true; turno++; abrir(); if (emo !== 'dormir') cara('nerd'); menu();
  };
  bar.appendChild(btn);
  const btnCultura = document.createElement('button');
  btnCultura.textContent = '🧠 cultura general';
  btnCultura.dataset.cat = 'Estudio';
  btnCultura.onclick = ev => { ev.stopPropagation(); if (!activo) empezar('cultura', 0); };
  bar.appendChild(btnCultura);

  window.examen = { empezar, cerrar, activo: () => activo, pide: texto => PIDE(norm(texto)) };
}
