// ===== CUERPO: Rocky de cuerpo entero (dibujo "capucha negra") =====
// Archivo independiente: no cambia ningún otro archivo. Muestra el cuerpo de la imagen (rocky-cuerpo.png)
// y coloca los ojos de siempre (con todas sus emociones, miradas y pupilas) dentro de la capucha.
// Si quitas la línea <script> de cuerpo.js en index.html, Rocky vuelve a ser solo ojos.
//
// Por defecto se muestra al abrir la app. Para ocultarlo o mostrarlo:
//   - Panel, sección Estilo: botón "cuerpo: no / sí"
//   - Por voz (cuando está atento): "muestra tu cuerpo" / "quiero ver tu cuerpo"  ->  lo muestra
//                                   "oculta tu cuerpo" / "solo los ojos"           ->  lo oculta
//   - Se recuerda la elección en este celular.
//
// Tamaños: grande (como siempre), mediano (la cabeza llega justo debajo de la fecha) y pequeño (justo debajo del temporizador).
//   - Panel, sección Estilo: botón "tamaño: grande / mediano / pequeño"
//   - Por voz: "hazte pequeño", "ponte mediano", "hazte grande", "más pequeño", "más grande"
//   Los pies siempre quedan en el mismo suelo; solo cambia hasta dónde sube la cabeza.
//
// ENOJO CON PODER: cuando Rocky se enoja, lo envuelve un aura de energía dorada (llamas, relámpagos y chispas), con destello y
//   onda de choque al empezar, brillo en el contorno y el cuerpo temblando. La postura (puños arriba) la pone poses.js.
//   Solo ocurre con la emoción de enojo y con el cuerpo puesto; al calmarse, todo vuelve a como estaba. No hay botón ni orden de voz.
//
// Movimiento: el cuerpo respira y se balancea apenas; además acompaña la emoción
// (salta de alegría, tiembla de enojo o de susto, se encoge de tristeza, inclina la cabeza con intriga...).
// La cabeza y los ojos se mueven siempre juntos. Si el celular tiene activado "reducir movimiento", el cuerpo se queda quieto.
//
// Camisetas: con el cuerpo puesto, la camiseta que elijas con el botón 👕 (camisetas.js) se pinta SOBRE la
// sudadera de Rocky, con sus pliegues y costuras, y se mueve junto con el cuerpo. camisetas.js no se modifica.
//
// ARCHIVOS: pon rocky-cuerpo.png, rocky-camisa.png y rocky-camisa-sombra.png en la misma carpeta que index.html.
(() => {
  const CLAVE = 'rocky_cuerpo', CLAVE_TAM = 'rocky_cuerpo_tam';
  const IMAGEN = 'rocky-cuerpo.png?v=1';
  const PODER_EMOCIONES = ['enojo'];                            // con qué emociones aparece el aura (nombres de data-e)
  const HALO = 'poses/poder-halo.png?v=1', HALO_PAD = 60;       // brillo del contorno (solo con la postura de poder de poses.js)

  // ===== MEDIDAS tomadas de la imagen (si cambias el dibujo, ajusta solo estas) =====
  // Todo en proporción a la altura del cuerpo (BH) y de su ancho (405 x 1049 px en el PNG).
  const ALTO_PANTALLA = 86;      // el cuerpo ocupa este % del alto de la pantalla
  // ===== TAMAÑOS: hasta dónde sube la cabeza =====
  // El script busca en pantalla el texto de la fecha y del temporizador y deja la cabeza justo debajo.
  // Si tu fecha o temporizador tienen otro nombre, agrégalo aquí (selectores CSS separados por comas).
  const SEL_FECHA = '#fecha,.fecha,[id*="fecha" i],[class*="fecha" i]';
  const SEL_RELOJ = '#reloj';        // si no hay nada con nombre de fecha, se usa el bloque del reloj completo
  const SEL_TEMPORIZADOR = '#temporizador,.temporizador,[id*="temporiz" i],[class*="temporiz" i],#timer,.timer,[id*="cronometro" i]';
  const RESPALDO_FECHA = 0.14;       // si no encuentra la fecha: la cabeza llega a este % del alto de la pantalla
  const RESPALDO_TEMP_EXTRA = 0.09;  // si no encuentra el temporizador (por ejemplo cuando no está activo): este % más abajo que la fecha
  const MARGEN = 6;                  // píxeles de aire entre la cabeza y lo de arriba
  const PIE = 0.07;                  // los pies quedan a este % del borde de abajo
  const TAMANOS = ['grande', 'mediano', 'pequeno'];
  const OJO_H = 0.0686;          // alto de cada ojo en reposo (× altura del cuerpo); el ancho y el tamaño de cada emoción lo manda emociones.js
  const OJO_SEP = 1.9;           // distancia entre los centros de los ojos, en anchos de ojo (el dibujo original usa 2.36; menos = más juntos)
  const MIRADA = 0.55;           // cuánto se desplazan los ojos al mirar a un lado (1 = igual que antes; menos = se quedan dentro del rostro)
  const CARA_DX = -0.0189;       // los ojos quedan un poco a la izquierda del centro del cuerpo
  const CARA_DY = -0.255;        // y arriba, dentro de la capucha
  const CARA_ALTO = 0.755;       // altura de los ojos medida desde los pies (× altura del cuerpo)

  // ===== GORROS y piezas de fiestas.js sobre la capucha (× altura del cuerpo) =====
  const CAPUCHA_ARRIBA = 0.199;  // distancia desde el borde de arriba de los ojos hasta lo más alto de la capucha
  const GORROS = {               // w: ancho, h: alto/ancho del dibujo, l: posición a lo ancho (% de la cara), s: cuánto se hunde en la capucha
    gorroFiesta: { w: 0.10,  h: 1.24,  l: 63, s: 0.050 },
    gorroNoel:   { w: 0.20,  h: 0.786, l: 47, s: 0.085 },
    gorroAnio:   { w: 0.105, h: 1.3,   l: 63, s: 0.062 },
    gorroBruja:  { w: 0.17,  h: 0.923, l: 61, s: 0.085 },
  };

  // ===== CAMISETA sobre la sudadera (medidas en píxeles del PNG de 405 x 1049) =====
  // Zonas donde se pinta la tela. Los bordes de afuera los recorta la silueta; aquí solo importan los cortes de adentro.
  const CAM_COSTURA_DER = 'L292,470 L284,560 L292,650 L296,708';    // costura del brazo derecho (de arriba abajo)
  const CAM_BAJO = 'L250,713 L196,716 L140,713';                    // borde de abajo (a la altura del elástico de la sudadera)
  const CAM_COSTURA_IZQ = 'L84,708 L84,650 L90,560 L98,470';        // costura del brazo izquierdo (de abajo arriba)
  const CAM_MANGA_IZQ = 'M96,398 L98,470 L92,526 L0,548 L0,380 Z';  // manga corta: termina a media altura del brazo
  const CAM_MANGA_DER = 'M300,398 L292,470 L290,526 L405,548 L405,380 Z';
  const CAM_PUNO_IZQ = 'M94,519 L0,541', CAM_PUNO_DER = 'M291,519 L405,541';   // borde de las mangas
  const CAM_ESC = 1.25, CAM_X = 10.5, CAM_Y = 402;                  // cómo se acomoda el dibujo del torso de camisetas.js (300x250) sobre el cuerpo
  const CUELLOS = {                                                  // escote de arriba (el resto queda como sudadera)
    redondo: 'L126,406 Q198,466 270,406',
    polo:    'L126,406 Q198,452 270,406',
    v:       'L126,406 L198,468 L270,406',
  };

  // ===== SOMBRA en el suelo: un contacto bajo cada zapato (el pie izquierdo está más atrás, por eso más arriba) =====
  const SUELO = [                                                    // cx, cy, rx, ry (en píxeles del PNG)
    [112, 1002, 105, 30],
    [300, 1030, 88, 22],
  ];
  // ===== MOVIMIENTO según la emoción (edita aquí) =====
  //   resp: cuánto respira (0.01 = 1 %)   fr: respiraciones por segundo   sway: balanceo en grados
  //   hop: salto (× altura del cuerpo)    hopHz: saltos por segundo       tremor: temblor (× altura)
  //   slump: se encoge (+) o se infla (−) tilt: inclinación fija en grados
  const BASE = { resp: .006, fr: .25, sway: .5, hop: 0, hopHz: 1, tremor: 0, slump: 0, tilt: 0 };
  const EMOCIONES = {
    dormir:     { resp: .010, fr: .29, sway: 0 },
    sueno:      { resp: .008, fr: .20, sway: .2, slump: .006 },
    alegria:    { sway: 1.1, hop: .012, hopHz: .85 },
    emocionado: { sway: 1.4, hop: .016, hopHz: 1.1 },
    cumpleanos: { sway: 1.2, hop: .014, hopHz: .95 },
    enojo:      { resp: .012, fr: .9, sway: .15, tremor: .0010, slump: 0 },
    tristeza:   { resp: .004, fr: .18, sway: .2, slump: .014, tilt: -.9 },
    asustado:   { resp: .012, fr: .85, sway: 0, tremor: .0018, slump: .01 },
    intriga:    { sway: .2, tilt: 1.6 },
  };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const caraEl = document.getElementById('face');
  if (!caraEl) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
    :root{--bh:min(${ALTO_PANTALLA}vh,${ALTO_PANTALLA * 2.5}vw);--pie:${PIE * 100}vh;--cy:calc(50vh - var(--pie) - var(--bh) / 2)}
    @supports (height:1dvh){:root{--bh:min(${ALTO_PANTALLA}dvh,${ALTO_PANTALLA * 2.5}vw);--pie:${PIE * 100}dvh;--cy:calc(50dvh - var(--pie) - var(--bh) / 2)}}
    /* El cuerpo se apoya en el suelo (--pie); --cy es cuánto más abajo del centro de la pantalla queda el centro del cuerpo */
    #cuerpo{position:fixed;left:50%;bottom:var(--pie);height:var(--bh);aspect-ratio:405/1049;z-index:0;pointer-events:none;
      translate:-50% 0;opacity:0;transition:opacity .5s ease}
    #cuerpoPiel{position:absolute;inset:0;transform-origin:50% 100%;will-change:transform}
    #cuerpoPiel>img{position:absolute;inset:0;width:100%;height:100%;display:block}
    /* Camiseta: se pinta con la silueta de la sudadera como molde */
    #cuerpoCamisa{position:absolute;inset:0;opacity:0;transition:opacity .4s ease;
      -webkit-mask:url(rocky-camisa.png) center/100% 100% no-repeat;mask:url(rocky-camisa.png) center/100% 100% no-repeat}
    #cuerpoCamisa.on{opacity:1}
    #cuerpoCamisa svg{position:absolute;inset:0;width:100%;height:100%;display:block}
    /* Aura de enojo y destello al empezar */
    #cuerpoAura{position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;display:none}
    #cuerpoFlash{position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;
      background:radial-gradient(circle at 50% 55%,rgba(255,248,205,.96) 0,rgba(255,206,70,.5) 38%,rgba(255,150,20,0) 72%)}
    #cuerpoFlash.on{animation:cuerpoFlash .8s ease-out}
    @keyframes cuerpoFlash{0%{opacity:0}12%{opacity:1}100%{opacity:0}}
    /* Sombra en el suelo: un charco de luz fría y un contacto oscuro bajo cada zapato */
    #cuerpoSuelo{position:absolute;inset:0;width:100%;height:100%;overflow:visible;transform-origin:50% 98.5%}
    body.cuerpo-on:not(.examen-on) #cuerpo{opacity:1}

    /* La cara (ojos) se encoge y se coloca dentro de la capucha; --hx, --hy y --hr la mueven con la cabeza.
       No se tocan --w ni --h: cada emoción conserva su tamaño de ojos. --ks = cuánto se reduce todo (lo calcula el script) */
    :root{--ks:.43}
    body.cuerpo-on:not(.examen-on) #face{position:relative;z-index:1;
      scale:var(--ks);
      translate:calc(var(--bh) * ${CARA_DX} + var(--hx,0px)) calc(var(--bh) * ${CARA_DY} + var(--cy) + var(--hy,0px));
      rotate:var(--hr,0deg);
      --gapO:${((OJO_SEP - 1) * 24).toFixed(2)}vmin;transition:scale .5s ease}
    body.cuerpo-on.cuerpo-entra:not(.examen-on) #face{transition:scale .5s ease,translate .5s ease,rotate .5s ease}
    /* Los ojos se separan como en el dibujo, y lo que se dibuja alrededor de ellos (rubor, lágrimas, lentes) se separa igual */
    body.cuerpo-on:not(.examen-on) :is(#eyes,#rubor,#lagrimas){gap:var(--gapO)}
    /* Los datos curiosos apagan la cara cuando sale la foto (porque la foto reemplazaba a los ojos); con el cuerpo puesto los ojos se quedan, con su cara de intriga */
    body.cuerpo-on.dato-on #face{opacity:1 !important}
    /* Al mirar a un lado los ojos se mueven menos, para no salirse del rostro (las emociones con animación propia no se afectan) */
    body.cuerpo-on:not(.examen-on) #eyes{transform:translate(calc(var(--lx,0px) * ${MIRADA}),calc(var(--ly,0px) * ${MIRADA}))}
    body.cuerpo-on:not(.examen-on) #lentes{gap:calc(var(--gapO) - 8vmin)}
    body.cuerpo-on:not(.examen-on) #lentes::before{width:calc(var(--gapO) - 6vmin)}
    /* Piezas que estaban fijas a la pantalla: ahora siguen a la cabeza */
    body.cuerpo-on:not(.examen-on) #puntos{top:calc(50% + var(--cy) - var(--bh) * .36);left:calc(50% + var(--bh) * .14)}
    body.cuerpo-on:not(.examen-on) #gota{top:calc(50% + var(--cy) - var(--bh) * .32);left:calc(50% - var(--bh) * .13)}
    /* Gorros, torta y collar de fiestas.js: sobre la capucha y a la altura del pecho y del cuello */
    ${Object.entries(GORROS).map(([id, g]) => 'body.cuerpo-on:not(.examen-on) #' + id + '{left:' + g.l + '%;width:calc(var(--bh) * ' + g.w + ' / var(--ks));top:calc(var(--bh) * ' + (-(CAPUCHA_ARRIBA + g.w * g.h - g.s)).toFixed(4) + ' / var(--ks))}').join('\n    ')}
    body.cuerpo-on:not(.examen-on) #torta{left:61%;width:calc(var(--bh) * .2 / var(--ks));top:calc(var(--bh) * .285 / var(--ks))}
    body.cuerpo-on:not(.examen-on) #collar{left:59%;width:calc(var(--bh) * .27 / var(--ks));top:calc(var(--bh) * .18 / var(--ks))}

    /* La camiseta flotante de camisetas.js no se usa con el cuerpo (se pinta sobre la sudadera); el botón 👕 sí queda */
    body.cuerpo-on #camiseta{display:none}
  `;
  document.head.appendChild(estilo);

  const cuerpo = document.createElement('div');
  cuerpo.id = 'cuerpo';
  const suelo = '<svg id="cuerpoSuelo" viewBox="0 0 405 1049" preserveAspectRatio="none"><defs>' +
    '<radialGradient id="cs-p"><stop offset="0" stop-color="#4e7094" stop-opacity=".34"/><stop offset=".55" stop-color="#466486" stop-opacity=".16"/><stop offset="1" stop-color="#466486" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="cs-o"><stop offset="0" stop-opacity=".95"/><stop offset=".6" stop-opacity=".6"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="198" cy="1018" rx="250" ry="40" fill="url(#cs-p)"/>' +
    SUELO.map(e => '<ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="' + e[2] + '" ry="' + e[3] + '" fill="url(#cs-o)"/>').join('') + '</svg>';
  cuerpo.innerHTML = suelo + '<div id="cuerpoPiel"><img alt="" src="' + IMAGEN + '"><div id="cuerpoCamisa"></div></div>';
  document.body.appendChild(cuerpo);
  const aura = document.createElement('canvas'); aura.id = 'cuerpoAura'; document.body.insertBefore(aura, cuerpo);   // detrás del cuerpo
  const destello = document.createElement('div'); destello.id = 'cuerpoFlash'; document.body.appendChild(destello);
  const img = cuerpo.querySelector('#cuerpoPiel'), sombra = cuerpo.querySelector('#cuerpoSuelo'), camisaEl = cuerpo.querySelector('#cuerpoCamisa');

  let activo = false, boton = null, tEntra = null;
  let poderOn = false, pp = 0;                                   // pp: 0 = normal, 1 = aura completa
  const mostrar = (si, guardar = true) => {
    activo = !!si;
    document.body.classList.add('cuerpo-entra');             // por un momento la cara se desliza a su sitio
    clearTimeout(tEntra); tEntra = setTimeout(() => document.body.classList.remove('cuerpo-entra'), 700);
    document.body.classList.toggle('cuerpo-on', activo);
    if (!activo) { poderOn = false; document.body.classList.remove('cuerpo-poder'); }
    if (boton) boton.textContent = 'cuerpo: ' + (activo ? 'sí' : 'no');
    if (guardar) { try { localStorage.setItem(CLAVE, activo ? '1' : '0'); } catch (_) {} }
  };
  // Por defecto se muestra el cuerpo; solo se oculta si lo pediste tú ("solo los ojos" o el botón del panel)
  let oculto = false;
  try { oculto = localStorage.getItem(CLAVE) === '0'; } catch (_) {}
  if (!oculto) mostrar(true, false);

  // ---------- Tamaños del cuerpo ----------
  let tam = 'grande';
  try { const g = localStorage.getItem(CLAVE_TAM); if (TAMANOS.includes(g)) tam = g; } catch (_) {}
  const opacidadReal = e => {                                // opacidad con la que de verdad se ve (cuenta también la de los contenedores)
    let o = 1;
    for (let n = e; n && n !== document.documentElement; n = n.parentElement) {
      const c = getComputedStyle(n);
      if (c.display === 'none' || c.visibility === 'hidden') return 0;
      o *= +c.opacity;
    }
    return o;
  };
  const visible = e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && opacidadReal(e) > 0.05; };
  const IGNORAR = '#cuerpo,#face,#datoCard';                 // cosas que se llaman "fecha" pero no son el reloj (la ficha de los datos curiosos)
  const fondoDe = sel => {                                   // borde de abajo del texto más bajo que cumpla el selector
    let m = null;
    try { document.querySelectorAll(sel).forEach(e => {
      if (e.closest(IGNORAR) || !visible(e)) return;
      const b = e.getBoundingClientRect().bottom;
      if (b > innerHeight * 0.5) return;                     // la fecha y el temporizador están arriba: lo que esté en la mitad de abajo no cuenta
      m = m === null ? b : Math.max(m, b);
    }); } catch (_) {}
    return m;
  };
  let yFecha = null, yTemp = null;
  function medirReloj() { yFecha = fondoDe(SEL_FECHA); if (yFecha === null) yFecha = fondoDe(SEL_RELOJ); yTemp = fondoDe(SEL_TEMPORIZADOR); }
  setInterval(() => { if (activo && tam !== 'grande') medirReloj(); }, 700);
  addEventListener('resize', () => { medirReloj(); });
  const objetivoBH = () => {
    const H = innerHeight, W = innerWidth, grande = Math.min(ALTO_PANTALLA / 100 * H, ALTO_PANTALLA * 2.5 / 100 * W);
    if (tam === 'grande') return grande;
    const fecha = yFecha !== null ? yFecha : RESPALDO_FECHA * H;
    const temp = yTemp !== null ? yTemp : fecha + RESPALDO_TEMP_EXTRA * H;
    const arriba = tam === 'mediano' ? fecha : Math.max(temp, fecha);
    const bh = (H - PIE * H - (arriba + MARGEN)) / 0.9905;   // la coronilla está a ~1 % de la altura del PNG
    return Math.max(0.25 * H, Math.min(grande, bh));
  };
  let bhAct = null, bhPub = -1;
  function ajustarTamano(suave) {                              // acerca la altura del cuerpo a la del tamaño elegido
    const obj = objetivoBH();
    bhAct = (bhAct === null || !suave) ? obj : bhAct + (obj - bhAct) * 0.14;
    if (Math.abs(bhAct - bhPub) > 0.15) { document.documentElement.style.setProperty('--bh', bhAct.toFixed(1) + 'px'); bhPub = bhAct; }
  }
  const poner = id => {
    if (!TAMANOS.includes(id)) return;
    tam = id; medirReloj();
    try { localStorage.setItem(CLAVE_TAM, id); } catch (_) {}
    if (botonTam) botonTam.textContent = 'tamaño: ' + (id === 'pequeno' ? 'pequeño' : id);
  };
  let botonTam = null;

  // ---------- Tamaño de la cara: los ojos en reposo (32vmin de alto) se reducen hasta medir lo mismo que en el dibujo ----------
  let ksAnt = 0;
  function medirCara() {
    const BH = cuerpo.offsetHeight, vmin = Math.min(innerWidth, innerHeight) / 100;
    if (!BH) return;
    const ks = OJO_H * BH / (32 * vmin);
    if (Math.abs(ks - ksAnt) > 0.0005) { ksAnt = ks; document.documentElement.style.setProperty('--ks', ks.toFixed(4)); }
  }
  addEventListener('resize', medirCara); addEventListener('orientationchange', () => setTimeout(medirCara, 250));
  medirReloj(); ajustarTamano(false); medirCara();

  // ---------- Movimiento del cuerpo (la cabeza arrastra a los ojos) ----------
  const reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = Object.assign({}, BASE);
  let quieto = true, ultimoCuadro = 0;
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    if (ms - ultimoCuadro < 30) return;                 // ahorro: unos 30 cuadros por segundo (o menos)
    ultimoCuadro = ms;
    if (document.body.classList.contains('rocky-oculto')) return;   // hay un juego encima: no se anima
    if (activo) { ajustarTamano(!reducir); medirCara(); }
    actualizarPoder(ms);
    const vivo = activo && !document.body.classList.contains('examen-on') && !reducir;
    if (!vivo) {
      if (!quieto) {                                           // dejar todo en su sitio una sola vez
        img.style.transform = ''; sombra.style.scale = ''; sombra.style.opacity = '';
        ['--hx', '--hy', '--hr'].forEach(v => caraEl.style.removeProperty(v));
        quieto = true;
      }
      return;
    }
    quieto = false;
    const t = ms / 1000, BH = cuerpo.offsetHeight || 1;
    const meta = Object.assign({}, BASE, EMOCIONES[caraEl.dataset.e] || {});
    if (poderOn && pp < 0.9) meta.tremor = 0.0018;                // al cargar el poder tiembla más
    for (const k in BASE) cur[k] += (meta[k] - cur[k]) * 0.06;  // cambia de una emoción a otra con suavidad

    const resp = cur.resp * Math.sin(2 * Math.PI * cur.fr * t);
    let sy = 1 - cur.slump + resp, salto = 0;
    if (cur.hop > 0.0005) {                                    // saltito en 3 tiempos: se agacha, vuela y al caer se aplasta
      const g = 0.4 * Math.min(cur.hop / 0.012, 1.5), f = (t * cur.hopHz) % 1;
      if (f < 0.14) sy -= 0.022 * g * Math.sin(Math.PI * f / 0.14);
      else if (f < 0.60) { const u = (f - 0.14) / 0.46; salto = 0.4 * 4 * u * (1 - u) * cur.hop * BH; sy += 0.01 * g * Math.sin(Math.PI * u); }
      else if (f < 0.76) sy -= 0.026 * g * Math.sin(Math.PI * (f - 0.60) / 0.16);
    }
    const sx = 1 - (sy - 1) * 0.5;                            // al agacharse se ensancha, al estirarse se afina
    const rot = cur.tilt + cur.sway * (Math.sin(2 * Math.PI * 0.13 * t) + 0.4 * Math.sin(2 * Math.PI * 0.31 * t + 1));
    const tx = 0.3 * cur.tremor * BH * (Math.sin(2 * Math.PI * 17 * t) + 0.6 * Math.sin(2 * Math.PI * 29 * t + 1));
    const ty = -salto;

    // Cuerpo: gira y se estira desde los pies
    img.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) rotate(' + rot.toFixed(3) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
    const alto = salto / BH;                                   // mientras más alto, más chica y clara la sombra
    sombra.style.scale = Math.max(0.55, 1 - alto * 22).toFixed(3);
    sombra.style.opacity = Math.max(0.35, 1 - alto * 40).toFixed(3);

    // Cabeza: calculo dónde queda el punto de los ojos con esa misma transformación y muevo la cara ahí
    const px = CARA_DX * BH, py = -CARA_ALTO * BH, a = rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    const qx = sx * px, qy = sy * py;
    const nx = tx + qx * c - qy * s, ny = ty + qx * s + qy * c;
    caraEl.style.setProperty('--hx', (nx - px).toFixed(2) + 'px');
    caraEl.style.setProperty('--hy', (ny - py).toFixed(2) + 'px');
    caraEl.style.setProperty('--hr', rot.toFixed(3) + 'deg');
  }
  requestAnimationFrame(cuadro);

  // ---------- Camiseta sobre la sudadera ----------
  function dibujoCamisa(c) {
    const cu = c.cuello || { tipo: 'redondo', color: '#333' };
    const neck = CUELLOS[cu.tipo] || CUELLOS.redondo;
    const torso = 'M96,398 ' + neck + ' L300,398 ' + CAM_COSTURA_DER + ' ' + CAM_BAJO + ' ' + CAM_COSTURA_IZQ + ' Z';
    let relleno = '';
    if (c.cuerpo.rayas) {
      for (let k = 0; k < 9; k++) relleno += '<rect x="' + (42 + k * 24) + '" y="-300" width="24" height="1200" fill="' + c.cuerpo.rayas[k % 2 ? 0 : 1] + '"/>';
    } else relleno = '<rect x="-200" y="-300" width="700" height="1200" fill="' + c.cuerpo.color + '"/>';
    const g = '<g transform="translate(' + CAM_X + ' ' + CAM_Y + ') scale(' + CAM_ESC + ')">';
    const cuelloLinea = '<path d="M126,406 ' + neck.replace(/^L126,406 /, '') + '" fill="none" stroke="' + cu.color + '" stroke-width="' + (cu.tipo === 'polo' ? 15 : 11) + '" stroke-linecap="round" stroke-linejoin="round"/>';
    const polo = cu.tipo === 'polo' ?
      '<path d="M198,440 L198,500" stroke="' + cu.color + '" stroke-width="4"/><circle cx="198" cy="458" r="3.2" fill="' + cu.color + '"/><circle cx="198" cy="476" r="3.2" fill="' + cu.color + '"/>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 405 1049" preserveAspectRatio="none"><defs>' +
      '<clipPath id="cz-t"><path d="' + torso + '"/></clipPath>' +
      '<clipPath id="cz-i"><path d="' + CAM_MANGA_IZQ + '"/></clipPath><clipPath id="cz-d"><path d="' + CAM_MANGA_DER + '"/></clipPath>' +
      '<clipPath id="cz-u"><path d="' + torso + '"/><path d="' + CAM_MANGA_IZQ + '"/><path d="' + CAM_MANGA_DER + '"/></clipPath></defs>' +
      '<g clip-path="url(#cz-i)"><rect width="405" height="1049" fill="' + c.mangas + '"/></g>' +
      '<g clip-path="url(#cz-d)"><rect width="405" height="1049" fill="' + c.mangas + '"/></g>' +
      '<g clip-path="url(#cz-t)">' + g + relleno + (c.detalle || '') + '</g>' +
      (c.ribete ? '<rect x="0" y="698" width="405" height="22" fill="' + c.ribete + '" clip-path="url(#cz-t)"/>' : '') + '</g>' +
      '<g clip-path="url(#cz-u)">' + g + (c.emblema || '') + '</g></g>' +
      '<g clip-path="url(#cz-i)"><path d="' + CAM_PUNO_IZQ + '" stroke="' + c.puno + '" stroke-width="15"/></g>' +
      '<g clip-path="url(#cz-d)"><path d="' + CAM_PUNO_DER + '" stroke="' + c.puno + '" stroke-width="15"/></g>' +
      cuelloLinea + polo +
      '<g clip-path="url(#cz-u)"><image href="rocky-camisa-sombra.png" width="405" height="1049" preserveAspectRatio="none"/></g>' +
      '</svg>';
  }
  let camisaId = null;
  function sincronizarCamisa() {                       // lee la camiseta elegida en camisetas.js (se guarda en este celular)
    let id = null;
    try { id = localStorage.getItem('rostroCamiseta'); } catch (_) {}
    if (id === camisaId) return;
    const lista = (window.camisetas && window.camisetas.lista) || [];
    const c = lista.find(x => x.id === id);
    camisaId = c ? c.id : null;
    if (c && !c.imagen) { camisaEl.innerHTML = dibujoCamisa(c); camisaEl.classList.add('on'); }
    else camisaEl.classList.remove('on');
  }
  setInterval(sincronizarCamisa, 300);
  document.addEventListener('click', () => setTimeout(sincronizarCamisa, 80), true);
  sincronizarCamisa();

  // ---------- AURA DE ENOJO: energía dorada alrededor del cuerpo ----------
  const ctx = aura.getContext('2d');
  let dpr = 1, ppTxt = '', tAnt = 0, tPrevPoder = 0, ema = 16, calidad = 1, haloOk = false;
  const halo = new Image(); let haloIniciado = false; halo.onload = () => { haloOk = true; };
  const iniciarHalo = () => { if (haloIniciado) return; haloIniciado = true; halo.src = (window.posesEmbebidas && window.posesEmbebidas['poder-halo']) || HALO; };   // poses.js trae el brillo incrustado
  setTimeout(iniciarHalo, 1500);
  const medirLienzo = () => { dpr = Math.min(window.devicePixelRatio || 1, 1.5); aura.width = Math.round(innerWidth * dpr); aura.height = Math.round(innerHeight * dpr); };
  addEventListener('resize', medirLienzo); medirLienzo();

  let sem = 7; const rnd = () => { sem = (sem * 16807) % 2147483647; return (sem - 1) / 2147483646; };
  const llamas = [], NL = 64;                                  // lenguas de fuego repartidas alrededor del cuerpo
  for (let i = 0; i < NL; i++) llamas.push({ a: (i + rnd() * 0.8) / NL * Math.PI * 2, l: 0.35 + rnd() * 1.15, w: 0.5 + rnd() * 0.6, ph: rnd() * 6.28, sp: 2.2 + rnd() * 3.2, k: rnd() * 2 - 1 });
  const CAPAS = [                                              // de afuera (rojo) hacia adentro (casi blanco)
    { e: 1.00, col: '255,70,10',   al: 0.30 },
    { e: 0.80, col: '255,140,20',  al: 0.38 },
    { e: 0.60, col: '255,212,60',  al: 0.46 },
    { e: 0.38, col: '255,250,205', al: 0.55 },
  ];
  const rayos = [], chispas = [], ondas = [];

  function llama(c, bx, by, dx, dy, L, w, sway, kink) {        // una lengua de fuego: base ancha, punta afilada y curva
    const nx = -dy, ny = dx;
    c.beginPath();
    c.moveTo(bx - nx * w, by - ny * w);
    c.quadraticCurveTo(bx - nx * w * 0.5 + dx * L * 0.55 + nx * kink, by - ny * w * 0.5 + dy * L * 0.55 + ny * kink, bx + dx * L + nx * sway, by + dy * L + ny * sway);
    c.quadraticCurveTo(bx + nx * w * 0.5 + dx * L * 0.5 - nx * kink * 0.6, by + ny * w * 0.5 + dy * L * 0.5 - ny * kink * 0.6, bx + nx * w, by + ny * w);
    c.closePath(); c.fill();
  }
  function nuevoRayo(cx, cy, rx, ry, BH, t) {
    const a = rnd() * Math.PI * 2, ex = Math.cos(a), ey = Math.sin(a);
    let x = cx + ex * rx * 0.95, y = cy + ey * ry * 0.95, ang = Math.atan2(ey * 0.6 - 0.5, ex);
    const pts = [[x, y]], n = 6 + Math.floor(rnd() * 4), ramas = [];
    for (let i = 0; i < n; i++) {
      ang += (rnd() - 0.5) * 1.4; const l = BH * (0.035 + rnd() * 0.03);
      x += Math.cos(ang) * l; y += Math.sin(ang) * l; pts.push([x, y]);
      if (i === 2 && rnd() < 0.6) {                            // a veces se bifurca
        let bx = x, by = y, ba = ang + (rnd() < 0.5 ? -0.9 : 0.9); const rp = [[bx, by]];
        for (let j = 0; j < 3; j++) { ba += (rnd() - 0.5) * 1.2; bx += Math.cos(ba) * BH * 0.03; by += Math.sin(ba) * BH * 0.03; rp.push([bx, by]); }
        ramas.push(rp);
      }
    }
    return { pts, ramas, t0: t, vida: 0.10 + rnd() * 0.12, w: 1.1 + rnd() * 1.2 };
  }
  function trazo(c, pts) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }

  function dibujarAura(ms) {
    const t = ms / 1000, dtReal = Math.max(0.001, t - tAnt), dt = Math.min(0.05, dtReal); tAnt = t;
    ema += (dtReal * 1000 - ema) * 0.05;                       // si el celular va lento, se dibujan menos llamas
    if (ema > 45 && calidad > 0.5) calidad = 0.5; else if (ema < 22 && calidad < 1) calidad = 1;
    const r = cuerpo.getBoundingClientRect(), BH = r.height;
    if (!BH) return;
    const cx = r.left + r.width / 2, cy = r.bottom - BH * 0.5, rx = BH * 0.30, ry = BH * 0.46, p = pp, W = innerWidth, H = innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const pulso = 0.9 + 0.1 * Math.sin(t * 9) + 0.05 * Math.sin(t * 23);

    // resplandor general
    let g = ctx.createRadialGradient(cx, cy, BH * 0.05, cx, cy, BH * 0.95);
    g.addColorStop(0, 'rgba(255,225,110,' + (0.55 * p * pulso).toFixed(3) + ')');
    g.addColorStop(0.4, 'rgba(255,160,30,' + (0.28 * p * pulso).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,100,10,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - BH, cy - BH, BH * 2, BH * 2);

    // destello en el suelo
    ctx.save(); ctx.translate(cx, r.bottom - BH * 0.015); ctx.scale(1, 0.2);
    g = ctx.createRadialGradient(0, 0, BH * 0.02, 0, 0, BH * 0.6);
    g.addColorStop(0, 'rgba(255,240,170,' + (0.8 * p * pulso).toFixed(3) + ')');
    g.addColorStop(0.5, 'rgba(255,170,40,' + (0.4 * p).toFixed(3) + ')');
    g.addColorStop(1, 'rgba(255,110,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, BH * 0.6, 0, Math.PI * 2); ctx.fill(); ctx.restore();

    // llamas
    for (const C of CAPAS) {
      ctx.fillStyle = 'rgba(' + C.col + ',' + (C.al * p).toFixed(3) + ')';
      for (let fi = 0; fi < llamas.length; fi += (calidad < 1 ? 2 : 1)) {
        const f = llamas[fi];
        const fl = 1 + 0.28 * Math.sin(t * f.sp + f.ph) + 0.12 * Math.sin(t * f.sp * 2.3 + f.ph * 1.7);
        const ex = Math.cos(f.a), ey = Math.sin(f.a);
        const bx = cx + ex * rx * 0.8, by = cy + ey * ry * 0.8;
        let nx = ex * ry, ny = ey * rx; const nl = Math.hypot(nx, ny); nx /= nl; ny /= nl;       // hacia afuera de la elipse...
        let dx = nx * 0.8, dy = ny * 0.35 - 0.85; const dl = Math.hypot(dx, dy); dx /= dl; dy /= dl;   // ...pero todas las llamas suben
        const len = BH * (0.10 + 0.19 * f.l) * C.e * fl * Math.pow(p, 0.8) * (ey < -0.6 ? 1.05 : 1.15);
        const w = BH * 0.032 * f.w * (0.5 + 0.5 * C.e) * (calidad < 1 ? 1.5 : 1);
        llama(ctx, bx, by, dx, dy, len, w, Math.sin(t * f.sp * 1.3 + f.ph) * w * 1.2, f.k * w);
      }
    }

    // brillo del contorno (solo con la postura de poder)
    if (haloOk && document.body.classList.contains('pose-poder')) {
      const sc = BH / 1049;                                    // las posturas se miden sobre el PNG normal de 1049 px de alto
      ctx.globalAlpha = Math.min(1, p) * (0.85 + 0.15 * pulso);
      ctx.drawImage(halo, r.left + (-90 - HALO_PAD) * sc, r.top + (-100 - HALO_PAD) * sc, (585 + 2 * HALO_PAD) * sc, (1149 + 2 * HALO_PAD) * sc);
      ctx.globalAlpha = 1;
    }

    // ondas de choque al empezar
    for (let i = ondas.length - 1; i >= 0; i--) {
      const e = (t - ondas[i].t0) / 0.8;
      if (e >= 1) { ondas.splice(i, 1); continue; }
      if (e < 0) continue;
      ctx.strokeStyle = 'rgba(255,232,130,' + (0.9 * (1 - e) * Math.max(p, 0.5)).toFixed(3) + ')'; ctx.lineWidth = 1 + 7 * (1 - e);
      ctx.beginPath(); ctx.ellipse(cx, cy, BH * (0.12 + e * 0.95) * 0.7, BH * (0.12 + e * 0.95) * 0.9, 0, 0, Math.PI * 2); ctx.stroke();
    }

    if (!reducir) {
      // relámpagos
      if (p > 0.4 && Math.random() < dt * 7 * p) rayos.push(nuevoRayo(cx, cy, rx, ry, BH, t));
      ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.shadowColor = 'rgba(255,200,40,1)'; ctx.shadowBlur = 14;
      for (let i = rayos.length - 1; i >= 0; i--) {
        const q = rayos[i], e = (t - q.t0) / q.vida;
        if (e >= 1) { rayos.splice(i, 1); continue; }
        const al = (1 - e) * p;
        for (const trz of [q.pts].concat(q.ramas)) {
          ctx.strokeStyle = 'rgba(255,225,110,' + (0.85 * al).toFixed(3) + ')'; ctx.lineWidth = q.w * 3; trazo(ctx, trz);
          ctx.strokeStyle = 'rgba(255,255,255,' + al.toFixed(3) + ')'; ctx.lineWidth = q.w; trazo(ctx, trz);
        }
      }
      ctx.shadowBlur = 0;

      // chispas que suben
      if (Math.random() < dt * 45 * p) {
        const a = rnd() * Math.PI * 2;
        chispas.push({ x: cx + Math.cos(a) * rx * 0.95, y: cy + Math.sin(a) * ry * 0.95, vx: (rnd() - 0.5) * 30, vy: -(50 + rnd() * 140) * BH / 800, t0: t, vida: 0.7 + rnd() * 0.9, s: 1 + rnd() * 1.8 });
      }
      for (let i = chispas.length - 1; i >= 0; i--) {
        const c = chispas[i], e = (t - c.t0) / c.vida;
        if (e >= 1) { chispas.splice(i, 1); continue; }
        c.x += c.vx * dt; c.y += c.vy * dt;
        ctx.fillStyle = 'rgba(255,240,170,' + ((1 - e) * p).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y, c.s * (1 - e * 0.5), 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  function lanzarDestello() {
    if (!reducir) { destello.classList.remove('on'); void destello.offsetWidth; destello.classList.add('on'); }
    const t = performance.now() / 1000; ondas.push({ t0: t }, { t0: t + 0.18 });
  }
  function actualizarPoder(ms) {
    const quiere = activo && PODER_EMOCIONES.includes(caraEl.dataset.e) && !document.body.classList.contains('examen-on');
    if (quiere) iniciarHalo();
    if (quiere !== poderOn) { poderOn = quiere; document.body.classList.toggle('cuerpo-poder', quiere); if (quiere) lanzarDestello(); }
    if (!activo) pp = 0;
    const obj = poderOn ? 1 : 0;
    const dtp = Math.min(0.25, Math.max(0.001, (ms - tPrevPoder) / 1000)); tPrevPoder = ms;
    if (pp !== obj) { pp += (obj - pp) * (reducir ? 1 : 1 - Math.exp(-dtp * (obj ? 3.0 : 3.4))); if (Math.abs(obj - pp) < 0.003) pp = obj; }   // sube en ~1 s y baja en ~1 s
    const txt = pp.toFixed(3);
    if (txt !== ppTxt) { ppTxt = txt; document.documentElement.style.setProperty('--pp', txt); }
    if (pp > 0.003) { if (aura.style.display !== 'block') { aura.style.display = 'block'; tAnt = ms / 1000; ema = 16; } dibujarAura(ms); }
    else if (aura.style.display !== 'none') { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, aura.width, aura.height); aura.style.display = 'none'; rayos.length = chispas.length = ondas.length = 0; }
  }

  // ---------- Botón en el panel (sección Estilo) ----------
  if (window.panel && window.panel.agregar) {
    boton = window.panel.agregar('Estilo', 'cuerpo: ' + (activo ? 'sí' : 'no'), () => mostrar(!activo));
    botonTam = window.panel.agregar('Estilo', 'tamaño: ' + (tam === 'pequeno' ? 'pequeño' : tam), () => {
      if (!activo) mostrar(true);
      poner(TAMANOS[(TAMANOS.indexOf(tam) + 1) % TAMANOS.length]);
    });
  }

  // ---------- Por voz ----------
  const decir = frase => { try { if (emo === 'dormir' && !busy) despertar().then(() => hablar(frase)); else hablar(frase); } catch (_) {} };
  const interpretar = t => {
    if (t.split(' ').length > 9) return null;
    if (/\bmas (pequeno|chico|chiquito|pequenito)\b|\b(encogete|achicate)\b/.test(t)) return 'tam:menos';
    if (/\bmas grande\b|\b(agrandate|crece)\b/.test(t)) return 'tam:mas';
    if (/\b(hazte|ponte|pon|vuelve|tamano|modo)\b.*\b(pequeno|pequenito|chico|chiquito|diminuto)\b/.test(t)) return 'tam:pequeno';
    if (/\b(hazte|ponte|pon|vuelve|tamano|modo)\b.*\b(mediano|medio|normal)\b/.test(t)) return 'tam:mediano';
    if (/\b(hazte|ponte|pon|vuelve|tamano|modo)\b.*\b(grande|grandote)\b/.test(t)) return 'tam:grande';
    if (/\b(oculta|esconde|quita|quitate|sacate|guarda)\b.*\b(cuerpo)\b|\bsolo (los )?(ojos|ojitos|cara)\b|\bsin cuerpo\b/.test(t)) return 'ocultar';
    if (/\b(muestra|muestrame|ensena|ensename|pon|ponte|quiero ver|saca|sal con)\b.*\b(cuerpo)\b|\bcuerpo entero\b/.test(t)) return 'mostrar';
    return null;
  };
  const oyoSinCuerpo = oyo;
  oyo = function (texto) {
    let r = null;
    try { if (atento && !(hablando || Date.now() < sonandoHasta)) r = interpretar(norm(texto)); } catch (_) {}
    if (!r) { oyoSinCuerpo(texto); return; }
    try { atender(); } catch (_) {}
    if (r.startsWith('tam:')) {
      let id = r.slice(4); const i = TAMANOS.indexOf(tam);
      if (id === 'mas') id = TAMANOS[Math.max(0, i - 1)]; else if (id === 'menos') id = TAMANOS[Math.min(TAMANOS.length - 1, i + 1)];
      if (!activo) mostrar(true);
      poner(id); decir(id === 'pequeno' ? 'Listo, ahora soy pequeño.' : id === 'mediano' ? 'Listo, ahora soy mediano.' : 'Listo, vuelvo a mi tamaño grande.');
    } else if (r === 'mostrar') { mostrar(true); decir('¡Listo! Aquí estoy, de cuerpo entero.'); }
    else { mostrar(false); decir('Listo, vuelvo a ser solo ojos.'); }
  };

  window.cuerpo = { mostrar, alternar: () => mostrar(!activo), activo: () => activo, tamano: poner, tamanos: TAMANOS, poderActivo: () => poderOn };
})();
