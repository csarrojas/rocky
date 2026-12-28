// Oculta a Rocky mientras hay un juego, la calculadora u otra pantalla encima (ahorra batería y calor)
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = 'body.rocky-oculto #cuerpo, body.rocky-oculto #face, body.rocky-oculto #cuerpoAura{display:none !important}';
  document.head.appendChild(estilo);

  // Lo que es parte de Rocky o del menú no cuenta
  const PROPIOS = ['cuerpo', 'face', 'cuerpoAura', 'cuerpoFlash', 'recursos', 'panelMenu', 'bar'];

  function tapa(el) {
    if (PROPIOS.includes(el.id) || /^(SCRIPT|STYLE)$/.test(el.tagName)) return false;
    const s = getComputedStyle(el);
    if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.5 || s.pointerEvents === 'none') return false;
    if (s.position !== 'fixed' && s.position !== 'absolute') return false;
    const r = el.getBoundingClientRect();
    const ancho = Math.max(0, Math.min(r.right, innerWidth) - Math.max(r.left, 0));
    const alto = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0));
    return ancho * alto > innerWidth * innerHeight * 0.4;   // cubre más del 40 % de la pantalla
  }
  function revisar() {
    document.body.classList.toggle('rocky-oculto', [...document.body.children].some(tapa));
  }
  setInterval(revisar, 700);
  document.addEventListener('click', () => setTimeout(revisar, 150), true);
})();
