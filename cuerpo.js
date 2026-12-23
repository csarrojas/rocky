// ===== CUERPO: Rocky de cuerpo entero (estilo) =====
// Archivo independiente. Agrega al panel (sección Estilo) el botón "🧍 rocky: solo ojos / cuerpo entero".
// En "cuerpo entero" los ojos de siempre (pupilas, gatito, párpados, gestos, fiestas...) quedan dentro de la capucha,
// y el cuerpo reacciona a cada emoción: salta de alegría, tiembla de enojo, agacha la cabeza si está triste, etc.
// Por voz (cuando está atento): "cuerpo entero" / "solo los ojos".
// Va DESPUÉS de panel.js y ojos.js. Si quitas su línea <script>, todo vuelve a ser como antes.
(() => {
  const CLAVE = 'rocky_cuerpo';
  const face = document.getElementById('face');
  if (!face) return;

  const css = document.createElement('style');
  css.textContent = `
    @property --by{syntax:'<length>';inherits:true;initial-value:0px}
    @property --bx{syntax:'<length>';inherits:true;initial-value:0px}
    @property --hr{syntax:'<angle>';inherits:true;initial-value:0deg}

    #rk{position:fixed;inset:0;display:none;align-items:center;justify-content:center;pointer-events:none;z-index:0}
    body.cuerpo #rk{display:flex}
    #rk svg{height:var(--H);width:auto;aspect-ratio:3/5;overflow:visible;translate:var(--bx) var(--by)}
    #rk .cab{transform-box:view-box;transform-origin:150px 200px;rotate:var(--hr)}
    #rk .br{transform-box:view-box;transition:rotate .6s ease}
    #rk .bi{transform-origin:96px 208px;rotate:var(--al)}
    #rk .bd{transform-origin:204px 208px;rotate:var(--ar)}

    /* Los ojos de siempre, pequeños, dentro de la capucha (la cabeza y los ojos giran juntos desde el cuello) */
    body.cuerpo{--eye:#f4f8ff;--H:92vmin;--s:.26;--D:calc(var(--H) * .6308);--al:6deg;--ar:-6deg;
      transition:--hr .8s ease,--by .8s ease;animation:rk-respira 4s ease-in-out infinite alternate}
    body.cuerpo #face{position:relative;z-index:1;scale:var(--s);rotate:var(--hr);
      transform-origin:50% calc(50% + var(--D));
      translate:var(--bx) calc(var(--H) * -.1 - var(--D) + var(--by))}
    body.cuerpo .eye{box-shadow:0 0 40px color-mix(in srgb,var(--eye) 45%,transparent)}

    /* Gestos del cuerpo según la emoción */
    body.cuerpo[data-ce=alegria],body.cuerpo[data-ce=emocionado],body.cuerpo[data-ce=sorprendido]
      {--al:135deg;--ar:-135deg;animation:rk-salta .45s ease-in-out infinite alternate}
    body.cuerpo[data-ce=cumpleanos],body.cuerpo[data-ce=navidad],body.cuerpo[data-ce=anonuevo],body.cuerpo[data-ce=enamorado],body.cuerpo[data-ce=halloween]
      {--al:120deg;--ar:-120deg;animation:rk-baila .7s ease-in-out infinite alternate}
    body.cuerpo[data-ce=enojo]{--al:20deg;--ar:-20deg;--hr:-3deg;animation:rk-tiembla .08s linear infinite alternate}
    body.cuerpo[data-ce=asustado]{--al:140deg;--ar:-140deg;animation:rk-tiembla .07s linear infinite alternate}
    body.cuerpo[data-ce=tristeza]{--hr:12deg;--by:1.2vmin;--al:-4deg;--ar:4deg;animation:rk-sollozo 2s ease-in-out infinite alternate}
    body.cuerpo[data-ce=sueno]{--hr:7deg;animation:rk-cabecea 2.4s ease-in-out infinite alternate}
    body.cuerpo[data-ce=dormir]{--hr:20deg;--by:1.6vmin;--al:-6deg;--ar:6deg;animation:rk-lento 5s ease-in-out infinite alternate}
    body.cuerpo[data-ce=intriga],body.cuerpo[data-ce=pensativo]{--hr:-9deg;--ar:-125deg}
    @keyframes rk-respira{from{--by:0px}to{--by:-.5vmin}}
    @keyframes rk-salta{from{--by:0px}to{--by:-2.8vmin}}
    @keyframes rk-baila{from{--hr:-5deg;--by:0px}to{--hr:5deg;--by:-1.5vmin}}
    @keyframes rk-tiembla{from{--bx:-.5vmin}to{--bx:.5vmin}}
    @keyframes rk-sollozo{from{--by:1.2vmin}to{--by:1.8vmin}}
    @keyframes rk-cabecea{from{--hr:4deg}to{--hr:9deg}}
    @keyframes rk-lento{from{--by:1.6vmin}to{--by:2.1vmin}}
  `;
  document.head.appendChild(css);

  // ---------- Dibujo ----------
  const brazo = (cls, d, hx) =>
    '<g class="br ' + cls + '"><path d="' + d + '" fill="none" stroke="#0a0b0f" stroke-width="36" stroke-linecap="round"/>' +
    '<path d="' + d + '" fill="none" stroke="#1d2028" stroke-width="30" stroke-linecap="round"/>' +
    '<circle cx="' + hx + '" cy="326" r="15" fill="#17181e" stroke="#0a0b0f" stroke-width="3"/></g>';
  const pierna = (d) => '<path d="' + d + '" stroke="#0a0b0f" stroke-width="46" stroke-linecap="round"/><path d="' + d + '" stroke="#15171c" stroke-width="40" stroke-linecap="round"/>';
  const rk = document.createElement('div');
  rk.id = 'rk';
  rk.innerHTML = '<svg viewBox="0 0 300 500"><ellipse cx="150" cy="482" rx="110" ry="12" fill="#0f1a2b"/>' +
    '<g fill="none">' + pierna('M114 336L110 446') + pierna('M186 336L190 446') + '</g>' +
    '<ellipse cx="104" cy="464" rx="34" ry="18" fill="#1b1d23" stroke="#0a0b0f" stroke-width="4"/>' +
    '<ellipse cx="196" cy="464" rx="34" ry="18" fill="#1b1d23" stroke="#0a0b0f" stroke-width="4"/>' +
    '<path d="M88 200Q150 226 212 200L226 336Q150 352 74 336Z" fill="#1d2028" stroke="#0a0b0f" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M74 322Q150 338 226 322L226 336Q150 352 74 336Z" fill="#16181e"/>' +
    brazo('bi', 'M96 210Q70 262 74 316', 74) + brazo('bd', 'M204 210Q230 262 226 316', 226) +
    '<g class="cab"><path d="M150 14C95 14 66 62 70 122C72 170 100 200 150 202C200 200 228 170 230 122C234 62 205 14 150 14Z" fill="#23262e" stroke="#0a0b0f" stroke-width="4"/>' +
    '<path d="M150 16V52" stroke="#0a0b0f" stroke-width="3"/>' +
    '<ellipse cx="150" cy="118" rx="62" ry="56" fill="var(--bg)" stroke="#3a3f4b" stroke-width="3"/></g></svg>';
  document.body.insertBefore(rk, face);

  // ---------- Estado ----------
  const sync = () => { document.body.dataset.ce = face.dataset.e || ''; };
  new MutationObserver(sync).observe(face, { attributes: true, attributeFilter: ['data-e'] });
  sync();

  let activo = false, boton = null;
  try { activo = localStorage.getItem(CLAVE) === 'cuerpo'; } catch (e) {}
  function mostrar() {
    document.body.classList.toggle('cuerpo', activo);
    if (boton) boton.textContent = '🧍 rocky: ' + (activo ? 'cuerpo entero' : 'solo ojos');
  }
  function fijar(v) {
    activo = !!v;
    try { localStorage.setItem(CLAVE, activo ? 'cuerpo' : 'ojos'); } catch (e) {}
    mostrar();
  }
  if (window.panel && window.panel.agregar) {
    boton = window.panel.agregar('Estilo', '🧍 rocky: solo ojos', () => fijar(!activo));
  }
  mostrar();

  // ---------- Voz ----------
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const oyoSinCuerpo = oyo;
  oyo = function (texto) {
    try {
      if (atento) {
        const t = norm(texto);
        if (/\b(cuerpo entero|de cuerpo completo|muestrate completo|muestra tu cuerpo)\b/.test(t)) { fijar(true); try { atender(); } catch (e) {} return; }
        if (/\b(solo (los )?ojos|solo ojitos|sin cuerpo|esconde tu cuerpo)\b/.test(t)) { fijar(false); try { atender(); } catch (e) {} return; }
      }
    } catch (e) { console.error('cuerpo.js:', e); }
    oyoSinCuerpo(texto);
  };

  window.cuerpo = { fijar };
})();
