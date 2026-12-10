// ===== SOPA DE LETRAS: encuentra todas las palabras escondidas del tema =====
// 14 temas (animales, espacio, Perú, dinosaurios...). Cada partida elige al azar 10 o 15 palabras del tema.
// Se abre desde el panel ⚙ (sección "Juegos" > 🔤 sopa de letras) o por voz: "juguemos sopa de letras", "sopa de letras de animales".
//
// Cómo jugar:  Celular: arrastra el dedo sobre las letras de una palabra (en línea recta) y suelta.
//              También vale tocar la primera letra y luego la última.
//              Teclado/ratón: arrastra con el ratón · P = pausa · H = pista · Esc = salir.
//              Por voz:  "pista" · "pausa" · "continuar" · "salir"  (en el menú: di el tema o "diez palabras" / "quince palabras")
// Modo 10 palabras: tablero de 12×12, palabras hacia → ↓ ↘.   Modo 15 palabras: tablero de 14×14, palabras en las 8 direcciones.
// Guarda tu mejor tiempo por tema y por modo.
//
// Para agregar un tema nuevo: copia una línea de TEMAS (más abajo), cambia sus datos y pon 15 a 20 palabras (una sola palabra, máx. 12 letras).
{
  // ===== AJUSTES (edita aquí) =====
  const PALABRAS_POR_DEFECTO = 10;  // 10 o 15 (se puede cambiar en el menú)
  const PISTAS = 3;                 // pistas por partida (💡 muestra la primera letra de una palabra)
  const SEG_PISTA = 4;              // segundos que se ve la pista
  const HABLAR = true;              // false = Rocky no dice nada en voz alta
  const HABLAR_PALABRA = true;      // Rocky dice cada palabra que encuentras
  const CLAVE = 'rostroSopaLetras';

  // ===== Temas =====  id · emo · nombre · color · voz (qué se dice para elegirlo) · palabras (con acentos, como se escriben)
  const TEMAS = [
    { id: 'animales', emo: '🐶', nombre: 'Animales', color: '#ffb347', voz: 'animal', palabras: ['Perro', 'Gato', 'Caballo', 'Elefante', 'Jirafa', 'León', 'Tigre', 'Mono', 'Conejo', 'Delfín', 'Ballena', 'Tortuga', 'Cebra', 'Oso', 'Zorro', 'Pingüino', 'Cocodrilo', 'Búho', 'Lobo', 'Canguro'] },
    { id: 'frutas', emo: '🍎', nombre: 'Frutas y verduras', color: '#ff6b81', voz: 'fruta|verdura', palabras: ['Manzana', 'Plátano', 'Naranja', 'Fresa', 'Uva', 'Sandía', 'Mango', 'Piña', 'Papaya', 'Limón', 'Durazno', 'Cereza', 'Melón', 'Zanahoria', 'Tomate', 'Cebolla', 'Lechuga', 'Maíz', 'Palta', 'Pepino'] },
    { id: 'paises', emo: '🌎', nombre: 'Países', color: '#4da3ff', voz: 'pais', palabras: ['Perú', 'Chile', 'Brasil', 'México', 'España', 'Francia', 'Italia', 'Japón', 'China', 'Egipto', 'Canadá', 'Argentina', 'Colombia', 'Ecuador', 'Bolivia', 'Alemania', 'Australia', 'India', 'Cuba', 'Uruguay'] },
    { id: 'deportes', emo: '⚽', nombre: 'Deportes', color: '#5be37d', voz: 'deporte', palabras: ['Fútbol', 'Tenis', 'Natación', 'Voleibol', 'Baloncesto', 'Ciclismo', 'Atletismo', 'Boxeo', 'Judo', 'Karate', 'Golf', 'Surf', 'Esquí', 'Rugby', 'Béisbol', 'Gimnasia', 'Remo', 'Patinaje', 'Esgrima', 'Skate'] },
    { id: 'cuerpo', emo: '🫀', nombre: 'Cuerpo humano', color: '#ff7a7a', voz: 'cuerpo', palabras: ['Cabeza', 'Cerebro', 'Corazón', 'Pulmón', 'Hígado', 'Estómago', 'Hueso', 'Músculo', 'Rodilla', 'Codo', 'Hombro', 'Muñeca', 'Tobillo', 'Cuello', 'Espalda', 'Dedo', 'Nariz', 'Oreja', 'Lengua', 'Diente'] },
    { id: 'espacio', emo: '🚀', nombre: 'Espacio', color: '#a78bfa', voz: 'espacio|planeta|universo', palabras: ['Sol', 'Luna', 'Tierra', 'Marte', 'Júpiter', 'Saturno', 'Venus', 'Mercurio', 'Neptuno', 'Urano', 'Cometa', 'Galaxia', 'Estrella', 'Planeta', 'Cohete', 'Astronauta', 'Órbita', 'Eclipse', 'Asteroide', 'Telescopio'] },
    { id: 'mar', emo: '🐙', nombre: 'El mar', color: '#2ee6d6', voz: '\\bmar\\b|oceano|fondo del mar', palabras: ['Tiburón', 'Pulpo', 'Medusa', 'Coral', 'Alga', 'Caracol', 'Cangrejo', 'Langosta', 'Foca', 'Calamar', 'Almeja', 'Marea', 'Playa', 'Arena', 'Barco', 'Ancla', 'Anguila', 'Concha', 'Isla', 'Delfín'] },
    { id: 'comida', emo: '🍕', nombre: 'Comida', color: '#ffd23f', voz: 'comida|comer|cocina', palabras: ['Pizza', 'Pasta', 'Arroz', 'Pan', 'Queso', 'Huevo', 'Sopa', 'Ensalada', 'Hamburguesa', 'Tacos', 'Ceviche', 'Empanada', 'Helado', 'Galleta', 'Chocolate', 'Pollo', 'Lentejas', 'Frijoles', 'Tamal', 'Pastel'] },
    { id: 'profesiones', emo: '🧑‍🚒', nombre: 'Profesiones', color: '#ff9f5a', voz: 'profesion|oficio|trabajo', palabras: ['Doctor', 'Maestro', 'Bombero', 'Policía', 'Piloto', 'Cocinero', 'Pintor', 'Músico', 'Ingeniero', 'Abogado', 'Dentista', 'Carpintero', 'Chofer', 'Actor', 'Cantante', 'Científico', 'Granjero', 'Panadero', 'Enfermero', 'Albañil'] },
    { id: 'peru', emo: '🇵🇪', nombre: 'Perú', color: '#ff4d6d', voz: 'peru', palabras: ['Lima', 'Cusco', 'Arequipa', 'Titicaca', 'Alpaca', 'Cóndor', 'Ceviche', 'Quinua', 'Inca', 'Amazonas', 'Lúcuma', 'Pisco', 'Andes', 'Nazca', 'Piura', 'Paracas', 'Huaraz', 'Quena', 'Vicuña', 'Choclo'] },
    { id: 'dinos', emo: '🦖', nombre: 'Dinosaurios', color: '#9be15d', voz: 'dinosaurio|dino', palabras: ['Fósil', 'Jurásico', 'Cretácico', 'Garras', 'Dientes', 'Cuernos', 'Volcán', 'Meteorito', 'Extinción', 'Herbívoro', 'Carnívoro', 'Triceratops', 'Raptor', 'Diplodocus', 'Cola', 'Huevo', 'Cuello', 'Selva', 'Pantano', 'Escamas'] },
    { id: 'tecno', emo: '🤖', nombre: 'Tecnología', color: '#4de1ff', voz: 'tecnologia|robot|computadora', palabras: ['Robot', 'Internet', 'Teclado', 'Ratón', 'Pantalla', 'Celular', 'Cámara', 'Código', 'Programa', 'Pixel', 'Archivo', 'Carpeta', 'Correo', 'Mensaje', 'Batería', 'Cable', 'Antena', 'Sensor', 'Satélite', 'Juego'] },
    { id: 'musica', emo: '🎸', nombre: 'Música', color: '#f472b6', voz: 'musica|instrumento', palabras: ['Guitarra', 'Piano', 'Violín', 'Batería', 'Flauta', 'Trompeta', 'Tambor', 'Arpa', 'Saxofón', 'Cello', 'Melodía', 'Ritmo', 'Canción', 'Orquesta', 'Coro', 'Nota', 'Acorde', 'Concierto', 'Micrófono', 'Bajo'] },
    { id: 'naturaleza', emo: '🌳', nombre: 'Naturaleza', color: '#6ee7a0', voz: 'naturaleza|bosque|plantas', palabras: ['Árbol', 'Río', 'Montaña', 'Bosque', 'Lago', 'Cascada', 'Selva', 'Desierto', 'Flor', 'Hoja', 'Nube', 'Lluvia', 'Rayo', 'Viento', 'Valle', 'Isla', 'Cueva', 'Arcoíris', 'Semilla', 'Pradera'] },
  ];

  // ===== Modos =====
  const TAM = { 10: 12, 15: 14 };                                   // lado del tablero según cuántas palabras
  const DIR_FACIL = [[0, 1], [1, 0], [1, 1]];                       // [fila, columna]: → ↓ ↘
  const DIR_TODAS = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];
  const COLORES = ['#ff8fa3', '#ffd166', '#7ae582', '#6ee7f2', '#c4a7ff', '#ffa94d', '#9bf6ff', '#f4a6ff', '#caffbf', '#ffc6a8'];
  const RELLENO = 'AAAAAEEEEEIIIOOOOUUBCCDDFGHJLLMMNNPQRRSSSTTVXYZ';  // letras con que se llenan los huecos (más vocales, como en español)
  const U = 40;                                                      // tamaño lógico de cada casilla
  const FUENTE = 'ui-rounded,"Arial Rounded MT Bold","Trebuchet MS",system-ui,sans-serif';

  // ===== Utilidades =====
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const mezclar = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const limpia = w => w.toUpperCase().replace(/Ñ/g, '\u0001').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\u0001/g, 'Ñ');   // "Pingüino" → "PINGUINO", "Vicuña" → "VICUÑA"
  const mmss = s => { s = Math.floor(s); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); };
  const hablado = s => { s = Math.floor(s); const m = Math.floor(s / 60), r = s % 60; return (m ? m + (m === 1 ? ' minuto' : ' minutos') : '') + (m && r ? ' y ' : '') + (r || !m ? r + (r === 1 ? ' segundo' : ' segundos') : ''); };

  // ===== Estado =====
  let activo = false, estado = null, sesion = 0, raf = 0, ultimo = 0, reloj = 0;
  let tema = null, juego = null, modo = PALABRAS_POR_DEFECTO, hallo = 0, pistasQ = PISTAS, pista = null;
  let tiempo = 0, segVisto = -1, sel = null, pend = null, ini = null, arrastra = false, falloT = 0, lado = 300, nColor = 0;
  let rec = {};
  try {
    const s = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (s) { rec = s.r || {}; if (s.m === 10 || s.m === 15) modo = s.m; }
  } catch (_) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify({ r: rec, m: modo })); } catch (_) {} };

  // ===== Pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #sl{--ac:#4de1ff;--tot:560px;position:fixed;inset:0;z-index:40;display:none;background:radial-gradient(circle at 50% 15%,#0d1d33,#02040a 72%);
      touch-action:none;opacity:0;transition:opacity .4s ease;font-family:${FUENTE};color:#cfe9f5;-webkit-user-select:none;user-select:none}
    #sl.on{display:block}
    #sl.abierto{opacity:1}
    #sl .sl-juego{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;
      padding:calc(6px + env(safe-area-inset-top,0px)) 10px calc(8px + env(safe-area-inset-bottom,0px));box-sizing:border-box}
    #sl.jug .sl-juego{display:flex}
    #sl .sl-cab,#sl .sl-info{display:flex;align-items:center;width:min(100%,var(--tot))}
    #sl .sl-cab{justify-content:space-between}
    #sl .sl-tit{font:800 clamp(17px,5vw,22px) ${FUENTE};color:#e8fbff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #sl .sl-tit i{font-style:normal;margin-right:6px}
    #sl .sl-btns{display:flex;gap:8px;flex:none}
    #sl .sl-btns button{min-width:38px;height:38px;padding:0 10px;border-radius:19px;border:1px solid #1d3a52;background:rgba(11,22,36,.85);color:#9bd7ee;font:700 15px/1 ${FUENTE};touch-action:manipulation}
    #sl .sl-btns button:active{background:#12304a}
    #sl .sl-btns button:disabled{opacity:.35}
    #sl .sl-info{gap:10px;font:800 15px ${FUENTE};color:#9bd7ee;font-variant-numeric:tabular-nums}
    #sl .sl-barra{flex:1;height:6px;border-radius:3px;background:#0f2133;overflow:hidden}
    #sl .sl-barra i{display:block;height:100%;width:0;background:var(--ac);border-radius:3px;transition:width .35s ease}
    #sl .sl-main{display:flex;flex-direction:column;align-items:center;gap:10px}
    #sl.ancho .sl-main{flex-direction:row;align-items:flex-start;gap:16px}
    #sl .sl-lienzo{border-radius:16px;background:#071220;box-shadow:0 0 0 2px var(--ac),0 10px 40px rgba(0,0,0,.5);touch-action:none;flex:none}
    #sl .sl-lista{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-content:flex-start;overflow:auto;box-sizing:border-box}
    #sl.ancho .sl-lista{justify-content:flex-start}
    #sl .sl-w{padding:5px 11px;border-radius:999px;border:1px solid #1d3a52;background:#0c1d2e;color:#a9d3e6;font:700 clamp(12px,3.6vw,15px) ${FUENTE};transition:background .3s,color .3s}
    #sl .sl-w.ok{color:#06121e;border-color:transparent}
    #sl .sl-w.ok::before{content:'✓ '}
    #sl .sl-carta{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(90vw,400px);max-height:90vh;overflow:auto;box-sizing:border-box;padding:18px 16px 16px;
      text-align:center;background:linear-gradient(rgba(10,22,36,.96),rgba(4,9,16,.98));border:1px solid #1d3a52;border-radius:22px;
      box-shadow:0 0 50px rgba(77,225,255,.12);z-index:3;display:none}
    #sl .sl-carta.on{display:block;animation:slPop .35s cubic-bezier(.2,.9,.3,1.2)}
    @keyframes slPop{from{opacity:0;transform:translate(-50%,-46%) scale(.92)}to{opacity:1;transform:translate(-50%,-50%)}}
    @media (prefers-reduced-motion:reduce){#sl .sl-carta.on{animation:none}#sl .sl-barra i,#sl .sl-w{transition:none}}
    #sl .sl-t{font:800 23px ${FUENTE};color:#e8fbff;margin-bottom:6px}
    #sl .sl-s{font:600 14px/1.45 ${FUENTE};color:#9bd7ee;margin:4px 0}
    #sl .sl-s b{color:#ffd84d}
    #sl .sl-n{font:600 12px/1.4 ${FUENTE};color:#6f93a8;margin:10px 0 2px}
    #sl .sl-botones{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
    #sl .sl-et{flex:1 1 100%;font:700 13px ${FUENTE};color:#6f93a8;text-align:left;margin-top:4px}
    #sl .sl-botones button{flex:1 1 40%;font:800 clamp(14px,4vw,17px) ${FUENTE};color:#e8fbff;background:#0f2a3d;border:1px solid #1d3a52;
      border-radius:14px;padding:12px 6px;touch-action:manipulation}
    #sl .sl-botones button:active{transform:scale(.95);background:#12405c}
    #sl .sl-botones button.princ{background:#0f4d1c;border-color:#39ff14;color:#eaffea}
    #sl .sl-botones button.sel{border-color:#ffd84d;color:#ffd84d;background:#1c2f3c}
    body.sl-on #camiseta{opacity:0 !important}
    body.sl-on #camToggle,body.sl-on #camRiel{display:none}
  `;
  document.head.appendChild(estilo);

  const raiz = document.createElement('div');
  raiz.id = 'sl';
  raiz.innerHTML =
    '<div class="sl-juego">' +
      '<div class="sl-cab"><div class="sl-tit"></div>' +
        '<div class="sl-btns"><button class="sl-h" type="button" aria-label="Pista">💡</button><button class="sl-p" type="button" aria-label="Pausa">⏸</button><button class="sl-x" type="button" aria-label="Salir">✕</button></div></div>' +
      '<div class="sl-info"><span class="sl-tm">00:00</span><div class="sl-barra"><i></i></div><span class="sl-cu">0/0</span></div>' +
      '<div class="sl-main"><canvas class="sl-lienzo"></canvas><div class="sl-lista"></div></div>' +
    '</div>' +
    '<div class="sl-carta"></div>';
  document.body.appendChild(raiz);
  const q = s => raiz.querySelector(s);
  const lienzo = q('.sl-lienzo'), pincel = lienzo.getContext('2d'), carta = q('.sl-carta'), lista = q('.sl-lista');
  const btnPausa = q('.sl-p'), btnPista = q('.sl-h'), elTit = q('.sl-tit'), elTm = q('.sl-tm'), elCu = q('.sl-cu'), elBarra = q('.sl-barra i');

  const medir = () => {
    const iw = innerWidth, ih = innerHeight, ancho = iw > ih * 1.15, cab = 84;
    raiz.classList.toggle('ancho', ancho);
    lado = Math.max(200, ancho ? Math.min(ih - cab - 12, iw * 0.58, 640) : Math.min(iw - 20, ih - cab - 130, 560));
    const d = Math.min(2, window.devicePixelRatio || 1), n = (juego ? juego.tam : 12) * U;
    lienzo.style.width = lienzo.style.height = lado + 'px';
    lienzo.width = lienzo.height = Math.round(lado * d);
    pincel.setTransform(lienzo.width / n, 0, 0, lienzo.height / n, 0, 0);
    raiz.style.setProperty('--tot', (ancho ? Math.min(iw - 20, 1000) : lado) + 'px');
    if (ancho) { lista.style.width = Math.min(320, iw - lado - 50) + 'px'; lista.style.maxHeight = (ih - cab - 12) + 'px'; }
    else { lista.style.width = lado + 'px'; lista.style.maxHeight = Math.max(70, ih - cab - lado - 30) + 'px'; }
  };
  window.addEventListener('resize', () => { if (activo) medir(); });

  // ===== Voz, cara y sonido =====
  const cara = e => { try { if (emo !== e) set(e); } catch (_) {} };
  const decir = t => { if (!HABLAR) return; try { hablar(t); } catch (_) {} };
  const sonido = (f0, f1, d, tipo, v, r) => { try { if (typeof pitido === 'function' && sonidosActivos) pitido(f0, f1, d, tipo || 'sine', v || 0.09, r || 0); } catch (_) {} };
  const sAcierto = () => { sonido(620, 620, 0.1); sonido(930, 930, 0.16, 'sine', 0.09, 0.1); };
  const sFallo = () => sonido(220, 150, 0.18, 'triangle', 0.07);
  const sPista = () => sonido(900, 1300, 0.12, 'sine', 0.07);
  const sFin = () => { [523, 659, 784, 1046].forEach((f, i) => sonido(f, f, 0.16, 'sine', 0.1, i * 0.13)); };

  // ===== Generar el tablero =====
  function generar(t, n) {
    const tam = TAM[n], dirs = n === 10 ? DIR_FACIL : DIR_TODAS;
    const cabe = t.palabras.filter(w => limpia(w).length <= tam);
    for (let intento = 0; intento < 200; intento++) {
      const elegidas = mezclar(cabe).slice(0, n);
      const rej = Array.from({ length: tam }, () => Array(tam).fill(''));
      const pal = [];
      let ok = true;
      for (const w of elegidas.slice().sort((a, b) => limpia(b).length - limpia(a).length)) {      // primero las largas
        const L = limpia(w);
        let puesta = null;
        for (let k = 0; k < 300 && !puesta; k++) {
          const d = dirs[rnd(0, dirs.length - 1)], r0 = rnd(0, tam - 1), c0 = rnd(0, tam - 1);
          const r1 = r0 + d[0] * (L.length - 1), c1 = c0 + d[1] * (L.length - 1);
          if (r1 < 0 || r1 >= tam || c1 < 0 || c1 >= tam) continue;
          let libre = true;
          for (let i = 0; i < L.length && libre; i++) { const x = rej[r0 + d[0] * i][c0 + d[1] * i]; if (x && x !== L[i]) libre = false; }
          if (libre) puesta = { r0, c0, r1, c1, d };
        }
        if (!puesta) { ok = false; break; }
        for (let i = 0; i < L.length; i++) rej[puesta.r0 + puesta.d[0] * i][puesta.c0 + puesta.d[1] * i] = L[i];
        pal.push({ txt: w, L, r0: puesta.r0, c0: puesta.c0, hallada: false, color: 0, s: null, el: null });
      }
      if (!ok) continue;
      for (let r = 0; r < tam; r++) for (let c = 0; c < tam; c++) if (!rej[r][c]) rej[r][c] = RELLENO[rnd(0, RELLENO.length - 1)];
      pal.sort((a, b) => a.L.localeCompare(b.L, 'es'));
      return { tam, rej, pal, usada: Array.from({ length: tam }, () => Array(tam).fill(false)) };
    }
    return null;
  }

  // ===== Cartas (menú, pausa, fin) =====
  const boton = (texto, clase, alClic) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = texto;
    if (clase) b.className = clase;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    return b;
  };
  const mostrarCarta = (titulo, lineas, botones, nota) => {
    carta.innerHTML = '<div class="sl-t">' + titulo + '</div>' + lineas.map(l => '<div class="sl-s">' + l + '</div>').join('') + (nota ? '<div class="sl-n">' + nota + '</div>' : '');
    const fila = document.createElement('div'); fila.className = 'sl-botones';
    botones.forEach(b => {
      if (typeof b === 'string') { const e = document.createElement('div'); e.className = 'sl-et'; e.textContent = b; fila.appendChild(e); } else fila.appendChild(b);
    });
    carta.appendChild(fila);
    carta.scrollTop = 0;
    carta.classList.remove('on'); void carta.offsetWidth; carta.classList.add('on');
  };
  const ocultarCarta = () => carta.classList.remove('on');
  const ponerModo = n => { modo = n; guardar(); cartaMenu(); };
  const cartaMenu = () => {
    estado = 'menu'; raiz.classList.remove('jug');
    mostrarCarta('🔤 Sopa de letras', ['Encuentra las palabras escondidas.'], [
      '¿Cuántas palabras?',
      boton('10 palabras', modo === 10 ? 'sel' : '', () => ponerModo(10)),
      boton('15 palabras', modo === 15 ? 'sel' : '', () => ponerModo(15)),
      'Elige un tema',
      boton('🎲 Sorpresa', 'princ', () => empezar('azar')),
      ...TEMAS.map(t => boton(t.emo + ' ' + t.nombre, '', () => empezar(t))),
      boton('Salir', '', cerrar),
    ], '👆 Arrastra el dedo sobre las letras, o toca la primera y la última<br>🎤 Di un tema, o "diez palabras" / "quince palabras"');
  };
  const cartaPausa = () => mostrarCarta('⏸ Pausa', [tema.emo + ' ' + tema.nombre, 'Llevas <b>' + hallo + '</b> de ' + juego.pal.length + ' · ' + mmss(tiempo)],
    [boton('Continuar', 'princ', reanudar), boton('Salir', '', cerrar)]);
  const cartaFin = nuevo => {
    const k = tema.id + '_' + modo;
    mostrarCarta(nuevo ? '🏆 ¡Nuevo récord!' : '🎉 ¡Las encontraste todas!',
      [tema.emo + ' ' + tema.nombre + ' · ' + juego.pal.length + ' palabras', 'Tiempo: <b>' + mmss(tiempo) + '</b>', 'Mejor tiempo: <b>' + mmss(rec[k]) + '</b>', 'Pistas usadas: ' + (PISTAS - pistasQ)],
      [boton('🔁 Otra sopa', 'princ', () => empezar(tema)), boton('🎨 Otro tema', '', cartaMenu), boton('Salir', '', cerrar)]);
  };

  // ===== Partida =====
  function empezar(t) {
    if (t === 'azar' || !t) { const otros = TEMAS.filter(x => x !== tema); t = otros[rnd(0, otros.length - 1)]; }
    const j = generar(t, modo);
    if (!j) return;                                                     // (no debería pasar)
    tema = t; juego = j; hallo = 0; pistasQ = PISTAS; pista = null; tiempo = 0; segVisto = -1; sel = pend = ini = null; arrastra = false; falloT = 0; nColor = 0;
    raiz.style.setProperty('--ac', tema.color);
    elTit.innerHTML = '<i>' + tema.emo + '</i>' + tema.nombre;
    lista.innerHTML = '';
    juego.pal.forEach(p => { const s = document.createElement('span'); s.className = 'sl-w'; s.textContent = p.txt; p.el = s; lista.appendChild(s); });
    raiz.classList.add('jug');
    estado = 'jugando';
    ocultarCarta();
    medir(); hud();
    decir('Sopa de letras de ' + tema.nombre.toLowerCase() + '. Encuentra ' + juego.pal.length + ' palabras.');
  }
  function hud() {
    elTm.textContent = mmss(tiempo);
    elCu.textContent = hallo + '/' + juego.pal.length;
    elBarra.style.width = (100 * hallo / juego.pal.length) + '%';
    btnPista.textContent = '💡 ' + pistasQ;
    btnPista.disabled = pistasQ <= 0 || estado !== 'jugando';
  }
  function pausar() {
    if (estado !== 'jugando') return;
    estado = 'pausa'; sel = pend = null; arrastra = false;
    cartaPausa(); hud();
  }
  function reanudar() {
    if (estado !== 'pausa') return;
    estado = 'jugando'; ocultarCarta(); hud();
  }
  function darPista() {
    if (estado !== 'jugando' || pistasQ <= 0) return;
    const faltan = juego.pal.filter(p => !p.hallada);
    if (!faltan.length) return;
    const p = faltan[rnd(0, faltan.length - 1)];
    pistasQ--; pista = { r: p.r0, c: p.c0, t: SEG_PISTA };
    sPista(); hud();
  }

  // Línea recta de (r0,c0) hacia (r,c), ajustada a una de las 8 direcciones
  function linea(r0, c0, r, c) {
    const dr = r - r0, dc = c - c0, tam = juego.tam;
    if (!dr && !dc) return { r0, c0, r1: r0, c1: c0 };
    const k = Math.round(Math.atan2(dr, dc) / (Math.PI / 4)), sr = Math.round(Math.sin(k * Math.PI / 4)), sc = Math.round(Math.cos(k * Math.PI / 4));
    let t = Math.max(0, Math.round((dr * sr + dc * sc) / (sr * sr + sc * sc)));
    while (t > 0 && (r0 + sr * t < 0 || r0 + sr * t >= tam || c0 + sc * t < 0 || c0 + sc * t >= tam)) t--;
    return { r0, c0, r1: r0 + sr * t, c1: c0 + sc * t };
  }
  const celdas = s => {
    const dr = Math.sign(s.r1 - s.r0), dc = Math.sign(s.c1 - s.c0), n = Math.max(Math.abs(s.r1 - s.r0), Math.abs(s.c1 - s.c0)) + 1, a = [];
    for (let i = 0; i < n; i++) a.push([s.r0 + dr * i, s.c0 + dc * i]);
    return a;
  };
  function probar() {
    const s = sel, cs = celdas(s);
    if (cs.length < 2) { sel = null; return; }
    const txt = cs.map(([r, c]) => juego.rej[r][c]).join(''), rev = txt.split('').reverse().join('');
    const p = juego.pal.find(x => !x.hallada && (x.L === txt || x.L === rev));
    if (p) {
      p.hallada = true; p.s = s; p.color = nColor++ % COLORES.length;
      cs.forEach(([r, c]) => { juego.usada[r][c] = true; });
      p.el.classList.add('ok'); p.el.style.background = COLORES[p.color];
      hallo++; sel = null; pend = null;
      if (pista && pista.r === p.r0 && pista.c === p.c0) pista = null;
      hud(); sAcierto();
      if (hallo === juego.pal.length) terminar();
      else if (HABLAR_PALABRA) decir(p.txt);
    } else { falloT = 0.35; sFallo(); }
  }
  function terminar() {
    estado = 'fin'; pista = null; hud(); sFin();
    const k = tema.id + '_' + modo, nuevo = !rec[k] || tiempo < rec[k];
    if (nuevo) { rec[k] = Math.floor(tiempo); guardar(); }
    const ses = sesion;
    decir(nuevo ? '¡Nuevo récord! Lo lograste en ' + hablado(tiempo) + '.' : '¡Muy bien! Las encontraste todas en ' + hablado(tiempo) + '.');
    setTimeout(() => { if (activo && ses === sesion && estado === 'fin') cartaFin(nuevo); }, 900);
  }

  // ===== Control táctil / ratón =====
  const celdaDe = ev => {
    const b = lienzo.getBoundingClientRect(), t = b.width / juego.tam;
    return [limitar(Math.floor((ev.clientY - b.top) / t), 0, juego.tam - 1), limitar(Math.floor((ev.clientX - b.left) / t), 0, juego.tam - 1)];
  };
  lienzo.addEventListener('pointerdown', ev => {
    if (estado !== 'jugando' || !juego) return;
    const [r, c] = celdaDe(ev);
    try { lienzo.setPointerCapture(ev.pointerId); } catch (_) {}
    falloT = 0;
    if (pend) {                                                          // segundo toque: de la primera a esta letra
      const dr = r - pend.r, dc = c - pend.c;
      if ((dr || dc) && (!dr || !dc || Math.abs(dr) === Math.abs(dc))) { sel = linea(pend.r, pend.c, r, c); pend = null; arrastra = false; probar(); return; }
      pend = null;
    }
    arrastra = true; ini = [r, c]; sel = { r0: r, c0: c, r1: r, c1: c };
  });
  lienzo.addEventListener('pointermove', ev => {
    if (!arrastra || estado !== 'jugando') return;
    const [r, c] = celdaDe(ev);
    sel = linea(ini[0], ini[1], r, c);
  });
  const soltar = () => {
    if (!arrastra) return;
    arrastra = false;
    if (estado !== 'jugando' || !sel) return;
    if (sel.r0 === sel.r1 && sel.c0 === sel.c1) pend = { r: ini[0], c: ini[1] };       // solo tocó una letra: espera el segundo toque
    else probar();
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', () => { arrastra = false; sel = null; });
  ['click', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => raiz.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'contextmenu' || (ev === 'touchmove' && estado === 'jugando')) e.preventDefault(); }, { passive: false }));

  // ===== Dibujo =====
  function capsula(c, s, color, alfa, grosor) {
    const x0 = (s.c0 + 0.5) * U, y0 = (s.r0 + 0.5) * U, x1 = (s.c1 + 0.5) * U, y1 = (s.r1 + 0.5) * U;
    c.globalAlpha = alfa; c.strokeStyle = color; c.lineWidth = U * grosor;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1); c.stroke();
    c.globalAlpha = 1;
  }
  function dibujar() {
    const c = pincel, n = juego ? juego.tam * U : 12 * U;
    c.setTransform(lienzo.width / n, 0, 0, lienzo.height / n, 0, 0);
    c.clearRect(0, 0, n, n);
    if (!juego || estado === 'pausa' || estado === 'menu') return;      // en pausa no se ve el tablero (para no hacer trampa)
    c.lineCap = 'round';
    juego.pal.forEach(p => { if (p.hallada) capsula(c, p.s, COLORES[p.color], 0.95, 0.8); });
    if (sel) capsula(c, sel, falloT > 0 ? '#ff5a5a' : tema.color, 0.55, 0.82);
    c.font = '800 ' + (U * 0.52) + 'px ' + FUENTE; c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let r = 0; r < juego.tam; r++) for (let k = 0; k < juego.tam; k++) {
      c.fillStyle = juego.usada[r][k] ? '#06121e' : '#d9edf8';
      c.fillText(juego.rej[r][k], (k + 0.5) * U, (r + 0.5) * U + 1.5);
    }
    if (pista) {
      c.strokeStyle = tema.color; c.lineWidth = 3.2;
      c.globalAlpha = Math.min(1, pista.t);
      c.beginPath(); c.arc((pista.c + 0.5) * U, (pista.r + 0.5) * U, U * (0.5 + 0.1 * Math.sin(reloj * 9)), 0, 6.283); c.stroke();
      c.globalAlpha = 1;
    }
  }
  function bucle(ahora) {
    raf = requestAnimationFrame(bucle);
    const dt = Math.min(0.05, Math.max(0, (ahora - ultimo) / 1000));
    ultimo = ahora; reloj += dt;
    if (estado === 'jugando') {
      tiempo += dt;
      if (Math.floor(tiempo) !== segVisto) { segVisto = Math.floor(tiempo); elTm.textContent = mmss(tiempo); }
      if (pista) { pista.t -= dt; if (pista.t <= 0) pista = null; }
    }
    if (falloT > 0) { falloT -= dt; if (falloT <= 0) { falloT = 0; sel = null; } }
    dibujar();
  }

  // ===== Abrir y cerrar =====
  function abrir() {
    if (activo) return;
    const b = document.body.classList;
    if (b.contains('examen-on') || b.contains('bj-on') || b.contains('ah-on') || b.contains('ga-on') || b.contains('pm-on')) return;      // no se mezcla con otro juego
    activo = true; sesion++;
    try { if (emo === 'dormir') cara('neutral'); } catch (_) {}
    b.add('sl-on');
    raiz.classList.add('on');
    juego = null; estado = 'menu';
    medir();
    requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('abierto')));
    ultimo = performance.now();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(bucle);
    cartaMenu();
    decir('¡Vamos a jugar a la sopa de letras! Elige un tema.');
  }
  function cerrar() {
    sesion++;
    activo = false; estado = null; juego = null;
    cancelAnimationFrame(raf); raf = 0;
    try { speechSynthesis.cancel(); } catch (_) {}
    raiz.classList.remove('abierto', 'jug');
    document.body.classList.remove('sl-on');
    ocultarCarta();
    setTimeout(() => { if (!activo) raiz.classList.remove('on'); }, 450);
  }
  q('.sl-x').onclick = ev => { ev.stopPropagation(); cerrar(); };
  btnPausa.onclick = ev => { ev.stopPropagation(); pausar(); };
  btnPista.onclick = ev => { ev.stopPropagation(); darPista(); };
  document.addEventListener('keydown', ev => {
    if (!activo) return;
    const k = ev.key.toLowerCase();
    if (k === 'escape') cerrar();
    else if (k === 'p') (estado === 'pausa') ? reanudar() : pausar();
    else if (k === 'h') darPista();
  });
  document.addEventListener('visibilitychange', () => { if (activo && document.hidden) pausar(); });

  // ===== Voz =====
  const PIDE = t => {
    if (t.split(' ').length > 10) return false;
    if (/\b(que es|como se|cuando|por que|quien|reglas|historia|significa|receta)\b/.test(t)) return false;
    if (/^(la |una )?(sopa de letras|sopaletras|sopa letras|buscapalabras|busca palabras)$/.test(t)) return true;
    const juego = /\b(sopa de letras|sopaletras|sopa letras|buscapalabras|busca palabras|encuentra palabras)\b/.test(t);
    const verbo = /\b(jugar|juguemos|juega|jugamos|juego|partida|echemos|a jugar|vamos|quiero|hagamos|hacer)\b/.test(t);
    return juego && verbo;
  };
  const SALIR = /\b(salir|salgamos|terminar|terminemos|cancelar|cancela|ya no quiero|dejar de jugar|no quiero jugar)\b/;
  const temaDe = t => TEMAS.find(x => new RegExp(x.voz).test(t));
  const cantidadDe = t => /\b(diez|10)\b/.test(t) ? 10 : /\b(quince|15)\b/.test(t) ? 15 : 0;
  const escuchar = t => {
    if (SALIR.test(t)) { cerrar(); return; }
    if (estado === 'menu') {
      const n = cantidadDe(t), tm = temaDe(t);
      if (n && n !== modo) { modo = n; guardar(); cartaMenu(); }
      if (tm) empezar(tm);
      else if (!n && /\b(sorpresa|azar|cualquiera|cualquier|jugar|empezar|empieza|empecemos|dale|vamos|listo|si|juguemos)\b/.test(t)) empezar('azar');
      return;
    }
    if (estado === 'pausa') { if (/\b(continuar|continua|continuemos|seguir|sigue|seguimos|reanudar|reanuda|dale|vamos)\b/.test(t)) reanudar(); return; }
    if (estado === 'jugando') {
      if (/\b(pausa|pausar|espera|esperame|alto|para|detente)\b/.test(t)) pausar();
      else if (/\b(pista|ayuda|ayudame|no encuentro|dame una pista)\b/.test(t)) darPista();
      return;
    }
    if (estado === 'fin') {
      if (/\b(cambiar|otro tema|distinto|diferente|menu)\b/.test(t)) { cartaMenu(); return; }
      if (/\b(no|gracias|chao|adios|listo|termina|ya)\b/.test(t) && !/\b(otra|nueva|de nuevo)\b/.test(t)) { cerrar(); return; }
      if (/\b(otra|otro|nueva|de nuevo|dale|si|sigamos|seguimos|continuar|continuemos|jugar|repetir|empezar)\b/.test(t)) empezar(tema);
    }
  };

  const oyoSinSopa = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (!activo) {
      const t = norm(texto);
      if (!ocupado && PIDE(t)) {
        abrir();
        const n = cantidadDe(t), tm = temaDe(t);                         // "sopa de letras de animales" arranca directo
        if (n) { modo = n; guardar(); }
        if (tm && activo) empezar(tm);
        return;
      }
      oyoSinSopa(texto);
      return;
    }
    escuchar(norm(texto));                                  // mientras se juega no se atiende a la IA (y se oyen las órdenes aunque Rocky hable)
  };

  // ===== Botón en el panel ⚙ (sección "Juegos") =====
  const btn = document.createElement('button');
  btn.textContent = '🔤 sopa de letras';
  btn.dataset.cat = 'Juegos';
  btn.onclick = ev => { ev.stopPropagation(); abrir(); };
  bar.appendChild(btn);

  window.sopaDeLetras = { abrir, cerrar, pide: texto => PIDE(norm(texto)) };
}
