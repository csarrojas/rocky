// ===== CUERPO: Rocky de cuerpo entero (dibujo "capucha negra") =====
// Archivo independiente: no cambia ningún otro archivo. Muestra el cuerpo de la imagen (rocky-cuerpo.png)
// y coloca los ojos de siempre (con todas sus emociones, miradas y pupilas) dentro de la capucha.
// Si quitas la línea <script> de cuerpo.js en index.html, Rocky vuelve a ser solo ojos.
//
// Por defecto se muestra al abrir la app. Para ocultarlo:
//   - Panel, sección Estilo: botón "cuerpo: no / sí"
//   - Por voz (cuando está atento): "muestra tu cuerpo" / "quiero ver tu cuerpo"  ->  lo muestra
//                                   "oculta tu cuerpo" / "solo los ojos"           ->  lo oculta
//   - Se recuerda la elección en este celular.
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

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const caraEl = document.getElementById('face');
  if (!caraEl) return;

  const estilo = document.createElement('style');
  estilo.textContent = `
    :root{--bh:min(${ALTO_PANTALLA}vh,${ALTO_PANTALLA * 2.5}vw)}
    @supports (height:1dvh){:root{--bh:min(${ALTO_PANTALLA}dvh,${ALTO_PANTALLA * 2.5}vw)}}
    #cuerpo{position:fixed;left:50%;top:50%;height:var(--bh);aspect-ratio:405/1049;z-index:0;pointer-events:none;
      translate:-50% -50%;opacity:0;transition:opacity .5s ease}
    #cuerpo img{width:100%;height:100%;display:block;filter:drop-shadow(0 6px 14px rgba(0,0,0,.55))}
    body.cuerpo-on:not(.examen-on) #cuerpo{opacity:1}
    body:has(#face[data-e=dormir]) #cuerpo img{animation:cuerpoResp 3.4s ease-in-out infinite;transform-origin:50% 100%}
    @keyframes cuerpoResp{50%{transform:scale(1.008)}}

    /* La cara (ojos) se encoge y se coloca dentro de la capucha */
    body.cuerpo-on:not(.examen-on) #face{position:relative;z-index:1;
      scale:${K};translate:calc(var(--bh) * ${CARA_DX}) calc(var(--bh) * ${CARA_DY});
      --w:calc(var(--bh) * ${OJO_W / K});--h:calc(var(--bh) * ${OJO_H / K});transition:scale .5s ease,translate .5s ease}
    body.cuerpo-on:not(.examen-on) #eyes{gap:calc(var(--bh) * ${OJO_GAP / K})}

    /* La camiseta no se usa con el cuerpo */
    body.cuerpo-on #camiseta,body.cuerpo-on #camToggle,body.cuerpo-on #camRiel{display:none}
  `;
  document.head.appendChild(estilo);

  const cuerpo = document.createElement('div');
  cuerpo.id = 'cuerpo';
  cuerpo.innerHTML = '<img alt="" src="' + IMAGEN + '">';
  document.body.appendChild(cuerpo);

  let activo = false, boton = null;
  const mostrar = (si, guardar = true) => {
    activo = !!si;
    document.body.classList.toggle('cuerpo-on', activo);
    if (boton) boton.textContent = 'cuerpo: ' + (activo ? 'sí' : 'no');
    if (guardar) { try { localStorage.setItem(CLAVE, activo ? '1' : '0'); } catch (_) {} }
  };
  // Por defecto se muestra el cuerpo; solo se oculta si lo pediste tú ("solo los ojos" o el botón del panel)
  let oculto = false;
  try { oculto = localStorage.getItem(CLAVE) === '0'; } catch (_) {}
  if (!oculto) mostrar(true, false);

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
