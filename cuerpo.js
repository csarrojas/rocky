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
// Movimiento: el cuerpo respira y se balancea apenas; además acompaña la emoción
// (salta de alegría, tiembla de enojo o de susto, se encoge de tristeza, inclina la cabeza con intriga...).
// La cabeza y los ojos se mueven siempre juntos. Si el celular tiene activado "reducir movimiento", el cuerpo se queda quieto.
//
// Camisetas: con el cuerpo puesto, la camiseta que elijas con el botón 👕 (camisetas.js) se pinta SOBRE la
// sudadera de Rocky, con sus pliegues y costuras, y se mueve junto con el cuerpo. camisetas.js no se modifica.
//
// ARCHIVOS: pon rocky-cuerpo.png, rocky-camisa.png y rocky-camisa-sombra.png en la misma carpeta que index.html.
(() => {
  const CLAVE = 'rocky_cuerpo';
  const IMAGEN = 'rocky-cuerpo.png?v=1';

  // ===== MEDIDAS tomadas de la imagen (si cambias el dibujo, ajusta solo estas) =====
  // Todo en proporción a la altura del cuerpo (BH) y de su ancho (405 x 1049 px en el PNG).
  const ALTO_PANTALLA = 92;      // el cuerpo ocupa este % del alto de la pantalla
  const K = 0.25;                // cuánto se encoge la cara (ojos + movimientos) para caber en la capucha
  const OJO_W = 0.049;           // ancho de cada ojo        (× altura del cuerpo)
  const OJO_H = 0.0686;          // alto de cada ojo
  const OJO_GAP = 0.0667;        // separación entre los ojos
  const CARA_DX = -0.0189;       // los ojos quedan un poco a la izquierda del centro del cuerpo
  const CARA_DY = -0.255;        // y arriba, dentro de la capucha
  const CARA_ALTO = 0.755;       // altura de los ojos medida desde los pies (× altura del cuerpo)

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
    :root{--bh:min(${ALTO_PANTALLA}vh,${ALTO_PANTALLA * 2.5}vw)}
    @supports (height:1dvh){:root{--bh:min(${ALTO_PANTALLA}dvh,${ALTO_PANTALLA * 2.5}vw)}}
    #cuerpo{position:fixed;left:50%;top:50%;height:var(--bh);aspect-ratio:405/1049;z-index:0;pointer-events:none;
      translate:-50% -50%;opacity:0;transition:opacity .5s ease}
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

    /* La cara (ojos) se encoge y se coloca dentro de la capucha; --hx, --hy y --hr la mueven con la cabeza */
    body.cuerpo-on:not(.examen-on) #face{position:relative;z-index:1;
      scale:${K};
      translate:calc(var(--bh) * ${CARA_DX} + var(--hx,0px)) calc(var(--bh) * ${CARA_DY} + var(--hy,0px));
      rotate:var(--hr,0deg);
      --w:calc(var(--bh) * ${OJO_W / K});--h:calc(var(--bh) * ${OJO_H / K});transition:scale .5s ease}
    body.cuerpo-on.cuerpo-entra:not(.examen-on) #face{transition:scale .5s ease,translate .5s ease,rotate .5s ease}
    body.cuerpo-on:not(.examen-on) #eyes{gap:calc(var(--bh) * ${OJO_GAP / K})}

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

  // ---------- Movimiento del cuerpo (la cabeza arrastra a los ojos) ----------
  const reducir = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cur = Object.assign({}, BASE);
  let quieto = true;
  function cuadro(ms) {
    requestAnimationFrame(cuadro);
    const vivo = activo && !document.body.classList.contains('examen-on') && !reducir;
    if (!vivo) {
      if (!quieto) {                                           // dejar todo en su sitio una sola vez
        img.style.transform = ''; sombra.style.scale = '';
        ['--hx', '--hy', '--hr'].forEach(v => caraEl.style.removeProperty(v));
        quieto = true;
      }
      return;
    }
    quieto = false;
    const t = ms / 1000, BH = cuerpo.offsetHeight || 1;
    const meta = Object.assign({}, BASE, EMOCIONES[caraEl.dataset.e] || {});
    for (const k in BASE) cur[k] += (meta[k] - cur[k]) * 0.06;  // cambia de una emoción a otra con suavidad

    const resp = cur.resp * Math.sin(2 * Math.PI * cur.fr * t);
    const sy = 1 - cur.slump + resp, sx = 1 - resp * 0.35;
    const rot = cur.tilt + cur.sway * (Math.sin(2 * Math.PI * 0.13 * t) + 0.4 * Math.sin(2 * Math.PI * 0.31 * t + 1));
    const salto = cur.hop * BH * Math.pow(Math.abs(Math.sin(Math.PI * cur.hopHz * t)), 0.85);
    const tx = cur.tremor * BH * (Math.sin(2 * Math.PI * 17 * t) + 0.6 * Math.sin(2 * Math.PI * 29 * t + 1));
    const ty = -salto;

    // Cuerpo: gira y se estira desde los pies
    img.style.transform = 'translate(' + tx.toFixed(2) + 'px,' + ty.toFixed(2) + 'px) rotate(' + rot.toFixed(3) + 'deg) scale(' + sx.toFixed(4) + ',' + sy.toFixed(4) + ')';
    sombra.style.scale = (1 - (salto / BH) * 7).toFixed(3);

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
  }

  // ---------- Por voz ----------
  const decir = frase => { try { if (emo === 'dormir' && !busy) despertar().then(() => hablar(frase)); else hablar(frase); } catch (_) {} };
  const interpretar = t => {
    if (t.split(' ').length > 9) return null;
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
    if (r === 'mostrar') { mostrar(true); decir('¡Listo! Aquí estoy, de cuerpo entero.'); }
    else { mostrar(false); decir('Listo, vuelvo a ser solo ojos.'); }
  };

  window.cuerpo = { mostrar, alternar: () => mostrar(!activo), activo: () => activo };
})();
