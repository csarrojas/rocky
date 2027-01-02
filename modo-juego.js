// ===== MODO JUEGO: mientras hay un juego abierto, Rocky no se duerme, no ronca y no sale el reloj de noche =====
// Se carga al final, después de ludo.js y letrero.js. Las alarmas que tú pongas siguen sonando.
(() => {
  // Cómo reconocer cada juego abierto (para sumar otro, agrégalo aquí)
  const PANELES = "#damas-juego, #ludo, #ajedrez-juego, #rodante, #cr";
  const CLASES = ["examen-on", "bj-on", "ah-on", "sd-on", "ga-on", "reto-on", "pm-on", "sl-on", "millonario-on"];

  const jugando = () => !!document.querySelector(PANELES) ||
    CLASES.some(c => document.body.classList.contains(c));
  window.modoJuego = { activo: jugando };

  const empezarRonquidoSinJuego = empezarRonquido;
  empezarRonquido = function () { if (!jugando()) empezarRonquidoSinJuego(); };

  let antes = false;
  setInterval(() => {
    const ahora = jugando();
    if (ahora) {
      try { if (["neutral", "aburrido", "sueno", "dormir"].includes(emo)) cara("nerd"); } catch (e) {}
      try { pararRonquido(); } catch (e) {}
      if (window.relojNoche?.activo()) window.relojNoche.cerrar();
    } else if (antes) {
      // al salir del juego, Rocky vuelve a la normalidad
      try { if (emo === "nerd") cara("neutral"); } catch (e) {}
    }
    antes = ahora;
  }, 500);
})();
