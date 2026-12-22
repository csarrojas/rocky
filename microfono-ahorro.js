// ===== MICRÓFONO CON AHORRO: para que el celular no se caliente =====
// Tres modos (botones en el panel, sección de micrófono):
//   🎤 micrófono siempre : como antes, queda abierto hasta que lo apagues
//   🔋 micrófono ahorro   : se apaga solo tras 3 minutos sin que nadie le hable ni toque la pantalla (modo normal)
//   👆 micrófono al tocar : igual, pero se apaga tras 1 minuto
// En ahorro y al tocar, además:
//   - Se apaga cuando Rocky se duerme o cuando se ve el reloj de noche.
//   - Al despertar o salir del reloj intenta encenderse solo; si el celular no lo deja, el botón 🎤 titila para que lo toques.
// Se enciende siempre con el botón 🎤 (como ahora).  Por voz: "modo ahorro", "micrófono siempre", "micrófono al tocar".
// En index.html, agrega DESPUÉS de escucha-siempre.js:   <script src="microfono-ahorro.js?v=1"></script>
(() => {
  const CLAVE = 'rockyMicModo';
  const MODO_INICIAL = 'ahorro';                       // el que usa la primera vez
  const MINUTOS = { ahorro: 3, toque: 1 };             // inactividad antes de apagar el micrófono

  let modo = MODO_INICIAL;
  try { const g = localStorage.getItem(CLAVE); if (g === 'siempre' || g === 'ahorro' || g === 'toque') modo = g; } catch (_) {}

  let ultimaActividad = Date.now(), estabaEscuchando = false, volverAEncender = false, tTitileo = 0;
  const hayActividad = () => { ultimaActividad = Date.now(); };

  // Cuenta como actividad: tocar la pantalla, que le hablen a Rocky (atender) o que Rocky hable
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => document.addEventListener(ev, hayActividad, true));
  const atenderAnterior = atender;
  atender = function () { hayActividad(); return atenderAnterior.apply(this, arguments); };

  const relojVisible = () => { try { return !!(window.relojNoche && window.relojNoche.activo()); } catch (_) { return false; } };
  const juegoActivo = () => { try { return !!(window.escuchaSiempre && window.escuchaSiempre.juegoActivo()); } catch (_) { return false; } };

  // Titileo propio del botón 🎤 cuando no pudo encenderse solo
  const estilo = document.createElement('style');
  estilo.textContent = '#micFlota.pideAh{opacity:1;border-color:#6af4ff;background:rgba(18,64,92,.75);animation:micPide 1.1s ease-in-out infinite}';
  document.head.appendChild(estilo);
  const titilar = () => {
    const b = document.getElementById('micFlota');
    if (b) b.classList.toggle('pideAh', Date.now() < tTitileo && !escuchando);
  };

  function revisar() {
    const ahora = Date.now();
    if (escuchando && !estabaEscuchando) ultimaActividad = ahora;   // acaba de encenderse
    estabaEscuchando = escuchando;
    titilar();
    if (modo === 'siempre') return;
    if (window.splashActivo || hablando || juegoActivo()) ultimaActividad = ahora;

    const duerme = emo === 'dormir' || relojVisible();
    if (escuchando) {
      if (duerme) { volverAEncender = true; detenerEscucha(); return; }               // dormido o con reloj: apagado
      if (ahora - ultimaActividad > MINUTOS[modo] * 60000) { volverAEncender = false; detenerEscucha(); }
    } else if (volverAEncender && !duerme && !busy && PERMITIDAS_AL_VOLVER.includes(emo)) {
      volverAEncender = false;
      ultimaActividad = ahora;
      try { window.escuchaSiempre.reencender(); } catch (_) {}
      setTimeout(() => { if (!micOn && !escuchando) tTitileo = Date.now() + 60000; }, 3000);   // el celular no lo dejó: pide un toque
    }
  }
  const PERMITIDAS_AL_VOLVER = ['neutral', 'alegria', 'acalorado', 'nublado', 'lluvioso', 'estrellada', 'aburrido'];
  setInterval(revisar, 1000);

  // ---------- Botones en el panel ----------
  const NOMBRES = { siempre: '🎤 micrófono siempre', ahorro: '🔋 micrófono ahorro', toque: '👆 micrófono al tocar' };
  const AVISOS = {
    siempre: 'Listo, escucharé siempre.',
    ahorro: 'Listo, escucharé en modo ahorro.',
    toque: 'Listo, escucharé solo cuando me toques.',
  };
  const botones = {};
  const marcar = () => { for (const m in botones) botones[m].textContent = (m === modo ? '✓ ' : '') + NOMBRES[m]; };
  function cambiar(m) {
    modo = m;
    try { localStorage.setItem(CLAVE, m); } catch (_) {}
    ultimaActividad = Date.now();
    marcar();
    try { if (emo !== 'dormir') hablar(AVISOS[m], () => {}); } catch (_) {}
  }
  for (const m of ['siempre', 'ahorro', 'toque']) {
    const alClic = () => cambiar(m);
    if (window.panel && window.panel.agregar) botones[m] = window.panel.agregar('', NOMBRES[m], alClic);
    else { botones[m] = document.createElement('button'); botones[m].onclick = alClic; bar.appendChild(botones[m]); }
  }
  marcar();

  // ---------- Por voz ----------
  const oyoSinAhorro = oyo;
  oyo = function (texto) {
    const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    const m = t.split(' ').length > 7 ? null
      : /\bmodo ahorro\b/.test(t) ? 'ahorro'
      : /\bmicrofono (siempre|abierto)\b/.test(t) ? 'siempre'
      : /\bmicrofono (al tocar|solo al tocar)\b/.test(t) ? 'toque' : null;
    if (!m) { oyoSinAhorro(texto); return; }
    cambiar(m);
  };

  window.microAhorro = { modo: () => modo, cambiar };
})();
