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
    [105, 1008, 96, 15],
    [300, 1033, 80, 13],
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
    enojo:      { resp: .008, fr: .55, sway: 0, tremor: .0012, slump: -.004 },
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
    #cuerpoPiel{position:absolute;inset:0;transform-origin:50% 100%;filter:drop-shadow(0 6px 14px rgba(0,0,0,.55))}
    #cuerpoPiel>img{position:absolute;inset:0;width:100%;height:100%;display:block}
    /* Camiseta: se pinta con la silueta de la sudadera como molde */
    #cuerpoCamisa{position:absolute;inset:0;opacity:0;transition:opacity .4s ease;
      -webkit-mask:url(rocky-camisa.png) center/100% 100% no-repeat;mask:url(rocky-camisa.png) center/100% 100% no-repeat}
    #cuerpoCamisa.on{opacity:1}
    #cuerpoCamisa svg{position:absolute;inset:0;width:100%;height:100%;display:block}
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
  const img = cuerpo.querySelector('#cuerpoPiel'), sombra = cuerpo.querySelector('#cuerpoSuelo'), camisaEl = cuerpo.querySelector('#cuerpoCamisa');

  let activo = false, boton = null, tEntra = null;
  const mostrar = (si, guardar = true) => {
    activo = !!si;
    document.body.classList.add('cuerpo-entra');             // por un momento la cara se desliza a su sitio
    clearTimeout(tEntra); tEntra = setTimeout(() => document.body.classList.remove('cuerpo-entra'), 700);
    document.body.classList.toggle('cuerpo-on', activo);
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
  const visible = e => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 0 && r.height > 0 && c.visibility !== 'hidden' && c.display !== 'none' && +c.opacity > 0.05; };
  const fondoDe = sel => {                                   // borde de abajo del texto más bajo que cumpla el selector
    let m = null;
    try { document.querySelectorAll(sel).forEach(e => { if (e.closest('#cuerpo,#face') || !visible(e)) return; const b = e.getBoundingClientRect().bottom; m = m === null ? b : Math.max(m, b); }); } catch (_) {}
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
  let quieto = true;
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    if (activo) { ajustarTamano(!reducir); medirCara(); }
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
    for (const k in BASE) cur[k] += (meta[k] - cur[k]) * 0.03;  // cambia de una emoción a otra con suavidad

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

  window.cuerpo = { mostrar, alternar: () => mostrar(!activo), activo: () => activo, tamano: poner, tamanos: TAMANOS };
})();
