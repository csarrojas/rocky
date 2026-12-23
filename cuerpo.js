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
// Con el cuerpo puesto, la camiseta y su botón 👕 se esconden (el cuerpo ya lleva su sudadera).
//
// ARCHIVOS: pon rocky-cuerpo.png en la misma carpeta que index.html.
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
  const PIES_X = 0.47;           // centro de los pies, a lo ancho del PNG (para la sombra)
  const PIES_Y = 0.985;          // altura de los pies dentro del PNG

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
    #cuerpo img{position:absolute;inset:0;width:100%;height:100%;display:block;transform-origin:50% 100%;
      filter:drop-shadow(0 6px 14px rgba(0,0,0,.55))}
    /* Sombra en el suelo: un charco de luz fría con el centro oscuro debajo de los zapatos */
    #cuerpoSombra{position:absolute;left:${PIES_X * 100}%;top:${PIES_Y * 100}%;width:96%;height:5%;translate:-50% -50%;
      background:radial-gradient(ellipse at center,rgba(0,0,0,.7) 0,rgba(0,0,0,.55) 30%,rgba(70,104,138,.24) 52%,rgba(70,104,138,0) 72%)}
    body.cuerpo-on:not(.examen-on) #cuerpo{opacity:1}

    /* La cara (ojos) se encoge y se coloca dentro de la capucha; --hx, --hy y --hr la mueven con la cabeza */
    body.cuerpo-on:not(.examen-on) #face{position:relative;z-index:1;
      scale:${K};
      translate:calc(var(--bh) * ${CARA_DX} + var(--hx,0px)) calc(var(--bh) * ${CARA_DY} + var(--hy,0px));
      rotate:var(--hr,0deg);
      --w:calc(var(--bh) * ${OJO_W / K});--h:calc(var(--bh) * ${OJO_H / K});transition:scale .5s ease}
    body.cuerpo-on.cuerpo-entra:not(.examen-on) #face{transition:scale .5s ease,translate .5s ease,rotate .5s ease}
    body.cuerpo-on:not(.examen-on) #eyes{gap:calc(var(--bh) * ${OJO_GAP / K})}

    /* La camiseta no se usa con el cuerpo */
    body.cuerpo-on #camiseta,body.cuerpo-on #camToggle,body.cuerpo-on #camRiel{display:none}
  `;
  document.head.appendChild(estilo);

  const cuerpo = document.createElement('div');
  cuerpo.id = 'cuerpo';
  cuerpo.innerHTML = '<i id="cuerpoSombra"></i><img alt="" src="' + IMAGEN + '">';
  document.body.appendChild(cuerpo);
  const img = cuerpo.querySelector('img'), sombra = cuerpo.querySelector('#cuerpoSombra');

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
