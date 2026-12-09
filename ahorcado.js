// ===== AHORCADO: adivina la palabra que piensa Rocky =====
// Rocky elige una palabra de la categoría que escojas y tú adivinas letra por letra. Tienes 6 vidas:
// cada letra que no está le quita una al muñeco (que tiene los ojos de Rocky).
// Se abre desde el panel ⚙ (sección "Juegos" > 🔤 ahorcado) o por voz: "juguemos al ahorcado".
//
// Cómo jugar:  toca las letras del teclado, o dilas:  "la A" · "efe" · "eñe" · "doble ve"
//              Para arriesgar la palabra completa:  "es perro" · "la palabra es perro"  (si fallas, pierdes una vida)
//              "pista" regala una letra (cuesta una vida) · "otra palabra" · "cambiar de categoría" · "salir"
//
// Para agregar palabras: añádelas a la lista de su categoría en PALABRAS (con tildes y ñ como se escriben;
// pueden tener espacios, p. ej. "machu picchu"). Para una categoría nueva: agrégala también en CATEGORIAS.
{
  // ===== AJUSTES (edita aquí) =====
  const VIDAS = 6;                  // errores permitidos (el dibujo tiene 6 partes)
  const HABLAR = true;              // false = Rocky no dice nada en voz alta
  const NO_REPETIR = 25;            // cuántas palabras recientes evita repetir
  const CLAVE = 'rostroAhorcado';

  const CATEGORIAS = {
    animales: ['🐾', 'Animales'], comida: ['🍎', 'Comida'], paises: ['🌎', 'Países'], peru: ['🇵🇪', 'Perú'],
    objetos: ['🏠', 'Objetos'], deportes: ['⚽', 'Deportes'], ciencia: ['🔭', 'Ciencia'],
  };
  const PALABRAS = {
    animales: ['perro', 'gato', 'elefante', 'jirafa', 'delfín', 'caballo', 'tortuga', 'mariposa', 'cocodrilo', 'pingüino', 'murciélago',
      'serpiente', 'gallina', 'conejo', 'ballena', 'tiburón', 'mono', 'león', 'tigre', 'cóndor', 'llama', 'alpaca', 'vicuña', 'pulpo',
      'hormiga', 'abeja', 'canguro', 'oso hormiguero', 'cuy', 'zorrillo'],
    comida: ['manzana', 'plátano', 'naranja', 'sandía', 'fresa', 'uva', 'piña', 'mango', 'papaya', 'limón', 'durazno', 'cereza', 'zanahoria',
      'tomate', 'cebolla', 'lechuga', 'papa', 'choclo', 'maracuyá', 'chirimoya', 'lúcuma', 'aguaymanto', 'brócoli', 'helado', 'chocolate',
      'pizza', 'hamburguesa', 'empanada'],
    paises: ['perú', 'chile', 'argentina', 'brasil', 'colombia', 'ecuador', 'bolivia', 'españa', 'méxico', 'francia', 'italia', 'japón',
      'canadá', 'australia', 'egipto', 'alemania', 'venezuela', 'uruguay', 'paraguay', 'china', 'costa rica', 'panamá', 'portugal', 'cuba'],
    peru: ['machu picchu', 'lima', 'cusco', 'arequipa', 'trujillo', 'iquitos', 'piura', 'ceviche', 'pisco', 'lomo saltado', 'inca', 'quinua',
      'lago titicaca', 'nazca', 'amazonas', 'paracas', 'huaraz', 'chicha morada', 'pachamanca', 'marinera', 'cajón', 'papa a la huancaína',
      'ají de gallina', 'tacna', 'puno', 'sacsayhuamán'],
    objetos: ['mesa', 'silla', 'cama', 'ventana', 'puerta', 'televisor', 'refrigeradora', 'cuchara', 'tenedor', 'lámpara', 'almohada', 'espejo',
      'teléfono', 'reloj', 'mochila', 'zapatos', 'escoba', 'cuaderno', 'lápiz', 'libro', 'computadora', 'paraguas', 'bicicleta', 'guitarra'],
    deportes: ['fútbol', 'vóley', 'básquet', 'natación', 'ciclismo', 'tenis', 'atletismo', 'boxeo', 'karate', 'béisbol', 'gimnasia', 'surf',
      'patinaje', 'rugby', 'esgrima', 'golf', 'judo', 'maratón', 'ajedrez', 'skate'],
    ciencia: ['planeta', 'estrella', 'galaxia', 'cohete', 'luna', 'telescopio', 'volcán', 'océano', 'trueno', 'arcoíris', 'dinosaurio', 'robot',
      'átomo', 'microscopio', 'satélite', 'eclipse', 'cometa', 'gravedad', 'oxígeno', 'electricidad', 'magnetismo', 'terremoto'],
  };

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const elegirDe = arr => arr[rnd(0, arr.length - 1)];
  const esperar = ms => new Promise(r => setTimeout(r, ms));
  // base('Á') -> 'a' · base('ü') -> 'u' · base('ñ') -> 'ñ'
  const base = c => c.toLowerCase() === 'ñ' ? 'ñ' : c.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const norm = s => s.toLowerCase().replace(/ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'ñ')
    .replace(/[¿?¡!.,;:"']/g, ' ').replace(/\s+/g, ' ').trim();
  const ABC = 'abcdefghijklmnñopqrstuvwxyz'.split('');
  const NOMBRES = { a: 'a', be: 'b', ce: 'c', de: 'd', e: 'e', efe: 'f', ge: 'g', hache: 'h', ache: 'h', i: 'i', jota: 'j', ka: 'k', ku: 'q',
    ele: 'l', eme: 'm', ene: 'n', 'eñe': 'ñ', o: 'o', pe: 'p', cu: 'q', erre: 'r', ere: 'r', ese: 's', te: 't', u: 'u', uve: 'v', ve: 'v',
    'doble ve': 'w', 'doble u': 'w', equis: 'x', ye: 'y', 'i griega': 'y', zeta: 'z', seta: 'z' };

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, tCara = 0;
  let cat = null;                                   // categoría elegida ('mezcla' = de todas)
  let secreta = null, letras = [], usadas = new Set(), errores = 0, recientes = [];
  let ganadas = 0, perdidas = 0, racha = 0, mejor = 0;
  const teclas = {};
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (s) { ganadas = s.g | 0; perdidas = s.p | 0; racha = s.r | 0; mejor = s.m | 0; }
  } catch (_) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ g: ganadas, p: perdidas, r: racha, m: mejor })); } catch (_) {} };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #ah{position:fixed;inset:0;z-index:40;pointer-events:none;display:none}
    #ah.on{display:block}
    #ah .ah-panel{position:absolute;left:50%;bottom:0;width:min(100%,560px);transform:translate(-50%,110%);
      padding:10px 14px calc(14px + env(safe-area-inset-bottom,0px));box-sizing:border-box;pointer-events:auto;touch-action:manipulation;
      max-height:90vh;overflow-y:auto;background:linear-gradient(rgba(10,22,36,.96),rgba(4,9,16,.98));border:1px solid #1d3a52;border-bottom:0;
      border-radius:22px 22px 0 0;box-shadow:0 -12px 40px rgba(106,244,255,.12);transition:transform .5s cubic-bezier(.2,.9,.3,1.08);
      font-family:system-ui,sans-serif;color:#cfe9f5}
    #ah.abierto .ah-panel{transform:translate(-50%,0)}
    #ah .ah-top{display:flex;align-items:center;gap:8px}
    #ah .ah-tit{flex:1;font:800 16px system-ui,sans-serif;color:#e8fbff}
    #ah .ah-tit small{font:600 11px system-ui,sans-serif;color:#6f93a8;margin-left:8px;letter-spacing:.04em}
    #ah .ah-top button{width:34px;height:34px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;font:600 15px/1 system-ui,sans-serif}
    #ah .ah-juego{display:flex;gap:10px;align-items:center;margin-top:6px}
    #ah .ah-dib{flex:none;width:clamp(86px,27vmin,128px)}
    #ah .ah-dib svg{width:100%;height:auto;display:block;overflow:visible}
    #ah .ah-dib .base{stroke:#8fb4c8;stroke-width:5;stroke-linecap:round;stroke-linejoin:round;fill:none}
    #ah .ah-dib .p{opacity:0;stroke:#ffd84d;stroke-width:4.5;stroke-linecap:round;fill:none}
    #ah .ah-dib .p.on{opacity:1;animation:ahPop .35s cubic-bezier(.2,.9,.3,1.3);transform-origin:88px 58px}
    #ah .ah-dib .cab{fill:#0b1624}
    #ah .ah-dib .ojo{fill:#6af4ff;stroke:none}
    #ah .ah-dib .cruz{display:none;stroke:#ff6b6b;stroke-width:2.6;stroke-linecap:round}
    #ah .ah-dib.perdio .ojo{display:none}
    #ah .ah-dib.perdio .cruz{display:block}
    #ah .ah-dib.perdio .p{stroke:#ff9f9f}
    @keyframes ahPop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
    #ah .ah-info{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px;align-items:flex-start}
    #ah .ah-cat{font:800 13px system-ui,sans-serif;letter-spacing:.06em;color:#9bd7ee;background:rgba(106,244,255,.08);border:1px solid #1d3a52;border-radius:99px;padding:4px 11px}
    #ah .ah-vidas{font-size:19px;letter-spacing:2px;line-height:1}
    #ah .ah-msg{min-height:38px;font:800 clamp(14px,4.2vw,18px)/1.25 system-ui,sans-serif;color:#e8fbff}
    #ah .ah-msg.gana{color:#39ff14;text-shadow:0 0 16px rgba(57,255,20,.5)}
    #ah .ah-msg.pierde{color:#ff7b7b}
    #ah .ah-pista{font:700 13px system-ui,sans-serif;color:#ffd84d;background:#1d1a08;border:1px solid #5a4b12;border-radius:99px;padding:6px 12px;touch-action:manipulation}
    #ah .ah-pista:active{background:#3a3210}
    #ah .ah-pista:disabled{opacity:.3;pointer-events:none}
    #ah .ah-pal{display:flex;flex-wrap:wrap;justify-content:center;gap:6px 16px;margin:10px 0 8px;min-height:40px}
    #ah .ah-g{display:flex;gap:4px}
    #ah .ah-c{--cl:clamp(15px,calc((var(--ah-w,360px) - 60px) / var(--n,8) - 4px),30px);width:var(--cl);height:calc(var(--cl) * 1.3);
      border-bottom:3px solid #6af4ff;text-align:center;font:800 calc(var(--cl) * .85)/calc(var(--cl) * 1.25) system-ui,sans-serif;color:#e8fbff}
    #ah .ah-c.sale{animation:ahPop .3s cubic-bezier(.2,.9,.3,1.3)}
    #ah .ah-c.fallo{color:#ff7b7b;border-color:#7a1717}
    #ah .ah-zona{display:flex;flex-direction:column;justify-content:center}
    #ah .ah-teclas{display:grid;grid-template-columns:repeat(9,1fr);gap:5px}
    #ah .ah-teclas button{height:clamp(36px,5.6vh,44px);padding:0;border-radius:10px;border:1px solid #1d3a52;background:#0f2a3d;color:#e8fbff;
      font:800 17px system-ui,sans-serif;touch-action:manipulation}
    #ah .ah-teclas button:active{transform:scale(.92);background:#12405c}
    #ah .ah-teclas button.ok{background:#0f4d1c;border-color:#39ff14;color:#eaffea;pointer-events:none}
    #ah .ah-teclas button.mal{background:#3b1010;border-color:#7a1717;color:#ff9f9f;opacity:.55;pointer-events:none}
    #ah .ah-teclas button:disabled{pointer-events:none}
    #ah .ah-menu{text-align:center}
    #ah .ah-menu .t{font:800 17px system-ui,sans-serif;color:#e8fbff;margin:10px 0 12px}
    #ah .ah-botones{display:flex;flex-wrap:wrap;gap:8px}
    #ah .ah-botones button{flex:1 1 40%;font:800 clamp(15px,4.4vw,18px) system-ui,sans-serif;color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:13px 8px;touch-action:manipulation}
    #ah .ah-botones button:active{transform:scale(.95);background:#12405c}
    #ah .ah-botones button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #ah .ah-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none}
    /* Rocky sube (o se va a la izquierda en horizontal) para que el recuadro no lo tape */
    #face{transition:translate .55s cubic-bezier(.2,.9,.3,1.08)}
    body.ah-on #face{translate:0 calc(var(--ah-h,0px) / -2)}
    body.ah-on #camiseta{opacity:0 !important}
    body.ah-on #camToggle,body.ah-on #camRiel{display:none}
    @media (orientation:landscape){
      #ah .ah-panel{left:auto;right:0;top:0;bottom:0;width:min(58vw,560px);max-height:none;transform:translate(110%,0);border-radius:22px 0 0 22px;
        border:1px solid #1d3a52;border-right:0;padding:8px 14px calc(8px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:center}
      #ah.abierto .ah-panel{transform:none}
      #ah .ah-dib{width:clamp(70px,22vmin,100px)}
      #ah .ah-pal{margin:6px 0}
      #ah .ah-msg{min-height:30px}
      #ah .ah-teclas button{height:clamp(30px,8.5vh,38px);font-size:15px}
      body.ah-on #face{translate:calc(var(--ah-w,0px) / -2) 0}
    }
  `;
  document.head.appendChild(estilo);

  const dibujoSVG =
    '<svg viewBox="0 0 120 140"><g class="base"><path d="M10 132 H82"/><path d="M28 132 V12 H88 V30"/><path d="M28 36 L46 12"/></g>' +
    '<g class="p" data-p="1"><circle class="cab" cx="88" cy="44" r="14"/><ellipse class="ojo" cx="83" cy="43" rx="2.6" ry="4.4"/><ellipse class="ojo" cx="93" cy="43" rx="2.6" ry="4.4"/>' +
    '<path class="cruz" d="M80.5 40 L85.5 46 M85.5 40 L80.5 46 M90.5 40 L95.5 46 M95.5 40 L90.5 46"/></g>' +
    '<path class="p" data-p="2" d="M88 58 V94"/><path class="p" data-p="3" d="M88 68 L70 84"/><path class="p" data-p="4" d="M88 68 L106 84"/>' +
    '<path class="p" data-p="5" d="M88 94 L72 118"/><path class="p" data-p="6" d="M88 94 L104 118"/></svg>';

  const raiz = document.createElement('div');
  raiz.id = 'ah';
  raiz.innerHTML =
    '<div class="ah-panel">' +
      '<div class="ah-top"><div class="ah-tit">🔤 Ahorcado<small class="ah-st"></small></div>' +
        '<button class="ah-r" type="button" aria-label="Reiniciar marcador">↺</button><button class="ah-x" type="button" aria-label="Salir">✕</button></div>' +
      '<div class="ah-juego"><div class="ah-dib">' + dibujoSVG + '</div>' +
        '<div class="ah-info"><span class="ah-cat"></span><span class="ah-vidas"></span><button class="ah-pista" type="button">💡 Pista (−1 vida)</button></div></div>' +
      '<div class="ah-msg"></div>' +
      '<div class="ah-pal"></div>' +
      '<div class="ah-zona"></div>' +
    '</div><canvas class="ah-fx"></canvas>';
  document.body.appendChild(raiz);
  const panelEl = raiz.querySelector('.ah-panel'), zona = raiz.querySelector('.ah-zona'), msgEl = raiz.querySelector('.ah-msg');
  const palEl = raiz.querySelector('.ah-pal'), dibEl = raiz.querySelector('.ah-dib'), juegoEl = raiz.querySelector('.ah-juego');
  const catEl = raiz.querySelector('.ah-cat'), vidasEl = raiz.querySelector('.ah-vidas'), stEl = raiz.querySelector('.ah-st');
  const pistaBtn = raiz.querySelector('.ah-pista');
  const lienzo = raiz.querySelector('.ah-fx'), pincel = lienzo.getContext('2d');
  // Los toques sobre el juego no llegan a los gestos del personaje (no cuentan como golpes)
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panelEl.addEventListener(ev, e => e.stopPropagation()));

  const medir = () => {
    document.documentElement.style.setProperty('--ah-h', panelEl.offsetHeight + 'px');
    document.documentElement.style.setProperty('--ah-w', panelEl.offsetWidth + 'px');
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
  const caraUnRato = (e, ms) => {
    cara(e);
    clearTimeout(tCara);
    const s = sesion;
    tCara = setTimeout(() => { if (activo && s === sesion && emo === e) cara('neutral'); }, ms || 2400);
  };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.09, r || 0); } catch (_) {} };
  const sonidoBien = () => { sonido(660, 880, 0.12, 'sine', 0.09); };
  const sonidoMal = () => { sonido(300, 180, 0.28, 'sine', 0.1); };
  const sonidoGana = () => { sonido(520, 520, 0.12); sonido(660, 660, 0.12, 'sine', 0.1, 0.12); sonido(880, 880, 0.24, 'sine', 0.1, 0.24); };
  const sonidoPierde = () => { sonido(330, 220, 0.25, 'sine', 0.1); sonido(250, 140, 0.4, 'sine', 0.1, 0.24); };

  // ===== Dibujo del juego =====
  const msg = (t, clase) => { msgEl.textContent = t || ''; msgEl.className = 'ah-msg' + (clase ? ' ' + clase : ''); };
  const pintarMarcador = () => { stEl.textContent = 'G ' + ganadas + ' · P ' + perdidas + ' · 🔥 ' + racha + (mejor ? ' (récord ' + mejor + ')' : ''); };
  const pintarVidas = () => { vidasEl.textContent = '❤️'.repeat(Math.max(0, VIDAS - errores)) + '🖤'.repeat(Math.min(VIDAS, errores)); };
  const pintarMunieco = () => {
    dibEl.querySelectorAll('.p').forEach(p => p.classList.toggle('on', +p.dataset.p <= errores));
  };
  const nombreCat = c => c === 'mezcla' ? ['🎲', 'Mezcla'] : CATEGORIAS[c];
  const gano = () => letras.every(l => l.esp || usadas.has(l.b));

  const pintarPalabra = (revelar) => {
    palEl.innerHTML = '';
    const grupos = [[]];
    letras.forEach(l => { if (l.esp) grupos.push([]); else grupos[grupos.length - 1].push(l); });
    palEl.style.setProperty('--n', Math.max(...grupos.map(g => g.length), 4));
    grupos.filter(g => g.length).forEach(g => {
      const caja = document.createElement('div'); caja.className = 'ah-g';
      g.forEach(l => {
        const c = document.createElement('div');
        const visible = usadas.has(l.b) || revelar;
        c.className = 'ah-c' + (revelar && !usadas.has(l.b) ? ' fallo' : '') + (visible && l.nueva ? ' sale' : '');
        c.textContent = visible ? l.ch.toUpperCase() : '';
        l.nueva = false;
        caja.appendChild(c);
      });
      palEl.appendChild(caja);
    });
  };

  // ===== Zona de abajo: menú, teclado o botones finales =====
  const boton = (texto, clase, alClic) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    if (clase) b.className = clase;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    return b;
  };
  const pintarMenu = () => {
    estado = 'menu';
    juegoEl.style.display = 'none'; palEl.style.display = 'none';
    msg('');
    zona.innerHTML = '';
    const m = document.createElement('div'); m.className = 'ah-menu';
    m.innerHTML = '<div class="t">Elige una categoría</div>';
    const fila = document.createElement('div'); fila.className = 'ah-botones';
    Object.keys(CATEGORIAS).forEach(k => fila.appendChild(boton(CATEGORIAS[k][0] + ' ' + CATEGORIAS[k][1], '', () => empezar(k))));
    fila.appendChild(boton('🎲 Mezcla de todo', 'princ', () => empezar('mezcla')));
    m.appendChild(fila);
    zona.appendChild(m);
  };
  const pintarTeclado = () => {
    zona.innerHTML = '';
    const g = document.createElement('div'); g.className = 'ah-teclas';
    ABC.forEach(l => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = l.toUpperCase();
      if (usadas.has(l)) b.className = letras.some(x => x.b === l) ? 'ok' : 'mal';
      b.onclick = ev => { ev.stopPropagation(); letra(l); };
      teclas[l] = b; g.appendChild(b);
    });
    zona.appendChild(g);
  };
  const pintarFin = () => {
    zona.innerHTML = '';
    const fila = document.createElement('div'); fila.className = 'ah-botones';
    fila.appendChild(boton('Otra palabra', 'princ', () => empezar(cat)));
    fila.appendChild(boton('Categorías', '', pintarMenu));
    fila.appendChild(boton('Salir', '', cerrar));
    zona.appendChild(fila);
  };

  // ===== Flujo de la partida =====
  function elegirPalabra(c) {
    let pool = [];
    if (c === 'mezcla') Object.keys(PALABRAS).forEach(k => PALABRAS[k].forEach(w => pool.push({ txt: w, cat: k })));
    else PALABRAS[c].forEach(w => pool.push({ txt: w, cat: c }));
    const libres = pool.filter(p => !recientes.includes(p.txt));
    const p = elegirDe(libres.length ? libres : pool);
    recientes.push(p.txt);
    if (recientes.length > Math.min(NO_REPETIR, pool.length - 1)) recientes.shift();
    return p;
  }

  function empezar(c) {
    if (!activo) return;
    cat = c;
    secreta = elegirPalabra(c);
    letras = [...secreta.txt].map(ch => ({ ch, b: base(ch), esp: ch === ' ', nueva: false }));
    usadas = new Set(); errores = 0;
    estado = 'jugando';
    juegoEl.style.display = ''; palEl.style.display = '';
    dibEl.classList.remove('perdio');
    const [ico, nom] = nombreCat(secreta.cat);
    catEl.textContent = ico + ' ' + nom;
    pistaBtn.disabled = false;
    pintarMunieco(); pintarVidas(); pintarPalabra(false); pintarTeclado();
    msg('Adivina la palabra: ' + letras.filter(l => !l.esp).length + ' letras');
    cara('neutral');
    decir('Ya pensé una palabra de ' + nom.toLowerCase() + '. Tiene ' + letras.filter(l => !l.esp).length + ' letras. ¡Adivina!');
  }

  function letra(b) {
    if (estado !== 'jugando' || usadas.has(b)) return;
    usadas.add(b);
    const n = letras.filter(l => l.b === b).length;
    if (n > 0) {
      letras.forEach(l => { if (l.b === b) l.nueva = true; });
      if (teclas[b]) teclas[b].className = 'ok';
      pintarPalabra(false);
      sonidoBien();
      if (gano()) { ganar(); return; }
      msg('¡Sí! Hay ' + n + ' ' + b.toUpperCase());
      caraUnRato('alegria', 1100);
      decir('¡Sí! Hay ' + n + '.');
    } else {
      errores++;
      if (teclas[b]) teclas[b].className = 'mal';
      pintarMunieco(); pintarVidas();
      sonidoMal();
      if (errores >= VIDAS) { perder(); return; }
      msg('No hay ninguna ' + b.toUpperCase());
      if (errores === VIDAS - 1) { caraUnRato('asustado', 2400); decir('No hay ninguna ' + b.toUpperCase() + '. ¡Cuidado, es tu última vida!'); }
      else { caraUnRato('intriga', 1200); decir('No hay ninguna ' + b.toUpperCase() + '.'); }
    }
  }

  function pista() {
    if (estado !== 'jugando' || errores >= VIDAS - 1) return;
    const faltan = [...new Set(letras.filter(l => !l.esp && !usadas.has(l.b)).map(l => l.b))];
    if (!faltan.length) return;
    const b = elegirDe(faltan);
    usadas.add(b); errores++;
    letras.forEach(l => { if (l.b === b) l.nueva = true; });
    if (teclas[b]) teclas[b].className = 'ok';
    pintarPalabra(false); pintarMunieco(); pintarVidas();
    sonidoBien();
    if (gano()) { ganar(); return; }
    msg('Pista: la ' + b.toUpperCase() + ' (−1 vida)');
    decir('Te regalo la ' + b.toUpperCase() + '.');
    if (errores >= VIDAS - 1) pistaBtn.disabled = true;
  }

  function arriesgar(texto) {
    if (estado !== 'jugando') return;
    if (norm(texto) === norm(secreta.txt)) {
      letras.forEach(l => { if (!l.esp) { if (!usadas.has(l.b)) l.nueva = true; usadas.add(l.b); } });
      pintarPalabra(false); ganar();
    } else {
      errores++;
      pintarMunieco(); pintarVidas(); sonidoMal();
      if (errores >= VIDAS) { perder(); return; }
      msg('No es «' + texto + '»');
      caraUnRato('pensativo', 1600);
      decir('No, no es ' + texto + '.');
    }
  }

  function ganar() {
    estado = 'fin';
    ganadas++; racha++; mejor = Math.max(mejor, racha);
    guardar(); pintarMarcador();
    pistaBtn.disabled = true;
    msg('¡Ganaste! Era «' + secreta.txt.toUpperCase() + '»', 'gana');
    caraUnRato('emocionado', 3200);
    sonidoGana(); confeti(110);
    decir('¡Muy bien! ¡Ganaste! La palabra era ' + secreta.txt + '.');
    pintarFin();
  }

  function perder() {
    estado = 'fin';
    perdidas++; racha = 0;
    guardar(); pintarMarcador();
    pistaBtn.disabled = true;
    dibEl.classList.add('perdio');
    pintarMunieco(); pintarVidas();
    pintarPalabra(true);
    msg('Se acabaron las vidas. Era «' + secreta.txt.toUpperCase() + '»', 'pierde');
    caraUnRato('tristeza', 3000);
    sonidoPierde();
    decir('Ay, perdiste. La palabra era ' + secreta.txt + '. ¡Inténtalo otra vez, tú puedes!');
    pintarFin();
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    if (document.body.classList.contains('examen-on') || document.body.classList.contains('bj-on')) return;   // no se mezcla con otro juego
    activo = true; sesion++;
    if (emo === 'dormir') cara('neutral');
    pintarMarcador();
    document.body.classList.add('ah-on');
    raiz.classList.add('on');
    medir();
    requestAnimationFrame(() => requestAnimationFrame(() => { medir(); raiz.classList.add('abierto'); }));
    pintarMenu();
    cara('neutral');
    decir('¡Vamos a jugar al ahorcado! Elige una categoría.');
  }
  function cerrar() {
    sesion++;
    activo = false; estado = null;
    clearTimeout(tCara);
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto');
    document.body.classList.remove('ah-on');
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 550);
    if (['pensativo', 'alegria', 'tristeza', 'asustado', 'intriga', 'emocionado'].includes(emo)) cara('neutral');
  }
  raiz.querySelector('.ah-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  raiz.querySelector('.ah-r').onclick = ev => {
    ev.stopPropagation();
    if (confirm('¿Reiniciar el marcador (ganadas, perdidas y racha)?')) { ganadas = perdidas = racha = mejor = 0; guardar(); pintarMarcador(); }
  };
  pistaBtn.onclick = ev => { ev.stopPropagation(); pista(); };
  document.addEventListener('keydown', ev => {
    if (!activo) return;
    if (ev.key === 'Escape') { cerrar(); return; }
    const k = ev.key.length === 1 ? ev.key.toLowerCase() : '';
    if (estado === 'jugando' && k && ABC.includes(k)) letra(k);
  });

  // ===== Voz =====
  const PIDE = t => {
    if (t.split(' ').length > 9) return false;
    if (/\b(que es|como se|cuando|por que|quien|reglas|historia)\b/.test(t)) return false;
    if (/^(el )?ahorcado$/.test(t)) return true;
    return /\bahorcado\b/.test(t) && /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar|vamos)\b/.test(t);
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const letraDe = t => {
    const x = t.replace(/^((la|el|una|con|pon|pone|ponme|di|dame|prueba|pruebo|elijo|escojo|quiero|digo|intento|letra|de|tiene|tenga)\s+)+/, '').trim();
    if (NOMBRES[x]) return NOMBRES[x];
    return x.length === 1 && ABC.includes(x) ? x : null;
  };
  const CATS_VOZ = [
    [/\b(mezcla|todo|todas|cualquiera|sorpresa|aleatorio|al azar)\b/, 'mezcla'], [/\banimales?\b/, 'animales'], [/\b(comida|frutas?|verduras?|alimentos?)\b/, 'comida'],
    [/\bpaises\b|\bpais\b/, 'paises'], [/\bperu\b/, 'peru'], [/\b(objetos?|cosas)\b/, 'objetos'], [/\bdeportes?\b/, 'deportes'], [/\b(ciencias?|espacio)\b/, 'ciencia'],
  ];
  const escuchar = t => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'menu') {
      const c = CATS_VOZ.find(([re]) => re.test(t));
      if (c) empezar(c[1]);
      return;
    }
    if (estado === 'fin') {
      if (/\b(categoria|categorias|cambiar|cambiemos)\b/.test(t)) { pintarMenu(); decir('Elige una categoría.'); }
      else if (/\b(otra|otro|nueva|nuevo|de nuevo|dale|si|sigamos|seguimos|continuar|continuemos|jugar|repetir)\b/.test(t)) empezar(cat);
      else if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t)) cerrar();
      return;
    }
    if (estado !== 'jugando') return;
    if (/\b(categoria|categorias|cambiar de categoria)\b/.test(t)) { pintarMenu(); decir('Elige una categoría.'); return; }
    if (/\b(otra palabra|nueva palabra|cambiar palabra|me rindo)\b/.test(t)) { empezar(cat); return; }
    if (/\b(pista|ayuda|ayudame|una pista)\b/.test(t)) { pista(); return; }
    const m = t.match(/^(?:la palabra es|la respuesta es|creo que es|yo creo que es|es|resolver|resuelvo|adivino|se llama|la palabra)\s+(.+)$/);
    if (m) {
      const l = letraDe(m[1]);
      if (l && m[1].length <= 2) letra(l); else arriesgar(m[1]);
      return;
    }
    if (norm(secreta.txt) === t) { arriesgar(t); return; }         // dijo la palabra tal cual
    const l = letraDe(t);
    if (l) letra(l);
  };

  const oyoSinAhorcado = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      if (!ocupado && PIDE(norm(texto))) { abrir(); return; }
      oyoSinAhorcado(texto);
      return;
    }
    if (ocupado) return;                                   // mientras se juega no se atiende a la IA
    escuchar(norm(texto));
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🔤 ahorcado';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  window.ahorcado = { abrir, cerrar, pide: texto => PIDE(norm(texto)), _palabra: () => (secreta ? secreta.txt : null) };   // _palabra: solo para pruebas
}
