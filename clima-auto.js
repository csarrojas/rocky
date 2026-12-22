// ===== CLIMA AUTOMÁTICO: por horario o con el clima real =====
// Tres modos (botones en el panel, sección Climas):
//   🕐 clima por horario : 6:00-8:59 nublado | 9:00-17:59 caluroso | 18:00-5:59 noche estrellada
//   🌐 clima real        : usa el clima de verdad (Open-Meteo, gratis, sin clave). Si no hay internet, usa el horario.
//   ✋ clima manual       : no cambia nada solo
// Por voz: "clima por horario", "clima real", "clima manual".
// Reglas: no cambia nada mientras se ve el reloj de noche (al salir del reloj, aparece el clima que toque),
// ni mientras Rocky duerme o tiene otra emoción (cumpleaños, enojo, etc.). Si eliges un clima a mano, se queda
// hasta que el clima automático cambie de verdad (por ejemplo, a las 6 pm o cuando empiece a llover).
// En index.html, agrega DESPUÉS de reloj-noche.js:   <script src="clima-auto.js?v=1"></script>
(() => {
  const CLAVE = 'rockyClimaModo';
  const LAT = -12.05, LON = -77.04;        // Lima. Cambia estos números para otra ciudad
  const CALOR_DESDE = 24;                  // en modo real: de día y despejado, "caluroso" desde estos °C (si no, cara normal)
  const MIN_ENTRE_CONSULTAS = 30;
  const PERMITIDAS = ['neutral', 'acalorado', 'nublado', 'lluvioso', 'estrellada'];

  let modo = 'horario';
  try { const g = localStorage.getItem(CLAVE); if (['horario', 'real', 'manual'].includes(g)) modo = g; } catch (_) {}
  let datos = null, tIntento = 0, espera = 0, pidiendo = false, ultimo = null, pendiente = null;

  function porHorario() {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    return m >= 360 && m < 540 ? 'nublado' : m >= 540 && m < 1080 ? 'acalorado' : 'estrellada';
  }

  function porClima() {
    if (!datos) return porHorario();
    const c = datos.weather_code, nubes = datos.cloud_cover, lluvia = datos.precipitation, t = datos.temperature_2m;
    if (lluvia > 0 || (c >= 51 && c <= 67) || (c >= 80 && c <= 82) || c >= 95) return 'lluvioso';
    if (!datos.is_day) return 'estrellada';
    if (nubes >= 60 || c === 45 || c === 48) return 'nublado';
    return t >= CALOR_DESDE ? 'acalorado' : 'neutral';
  }

  async function pedirClima() {
    if (pidiendo || Date.now() - tIntento < espera) return;
    pidiendo = true; tIntento = Date.now();
    try {
      const r = await fetch('https://api.open-meteo.com/v1/forecast?latitude=' + LAT + '&longitude=' + LON +
        '&current=temperature_2m,weather_code,cloud_cover,precipitation,is_day');
      const j = await r.json();
      if (j && j.current) { datos = j.current; espera = MIN_ENTRE_CONSULTAS * 60000; }
      else espera = 2 * 60000;
    } catch (_) { espera = 2 * 60000; }
    pidiendo = false;
  }

  const objetivo = () => modo === 'horario' ? porHorario() : modo === 'real' ? porClima() : null;

  function puedeAplicar() {
    if (window.splashActivo) return false;                    // durante la presentación inicial no se toca nada
    try { if (window.relojNoche && window.relojNoche.activo()) return false; } catch (_) {}   // con el reloj de noche, nada
    try { if (busy) return false; } catch (_) {}
    return PERMITIDAS.includes(emo);
  }

  function evaluar(forzar) {
    if (modo === 'manual') { pendiente = null; return; }
    const o = objetivo();
    if (forzar || o !== ultimo) { ultimo = o; pendiente = o; neutralPedido = false; }
    if (pendiente && puedeAplicar()) {
      const e = pendiente; pendiente = null;
      if (emo !== e) set(e);
    }
  }

  // ---------- Si algo lo devuelve a "neutral" (saludo, charla, etc.), vuelve el clima ----------
  // Cuando TÚ eliges "neutral" (botón o "vuelve a la normalidad") se respeta y se queda neutral.
  let neutralPedido = false, tRestaurar = null;
  const chooseSinClimaAuto = choose;
  choose = function (e) { neutralPedido = (e === 'neutral'); chooseSinClimaAuto(e); };
  const setSinClimaAuto = set;
  set = function (e) {
    const antes = emo;
    setSinClimaAuto(e);
    if (e === 'neutral' && antes !== 'neutral' && modo !== 'manual' && !neutralPedido) {
      clearTimeout(tRestaurar);
      tRestaurar = setTimeout(() => { if (emo === 'neutral') { pendiente = objetivo(); evaluar(false); } }, 1500);
    }
  };

  // ---------- Botones en el panel ----------
  const NOMBRES = { horario: '🕐 clima por horario', real: '🌐 clima real', manual: '✋ clima manual' };
  const botones = {};
  const marcar = () => { for (const m in botones) botones[m].textContent = (m === modo ? '✓ ' : '') + NOMBRES[m]; };
  const AVISOS = {
    horario: 'Listo, el clima seguirá el horario.',
    real: 'Listo, usaré el clima real.',
    manual: 'Listo, ya no cambiaré el clima solo.',
  };
  async function cambiar(m) {
    modo = m;
    try { localStorage.setItem(CLAVE, m); } catch (_) {}
    ultimo = null; pendiente = null;
    marcar();
    if (m === 'real') { espera = 0; await pedirClima(); }
    evaluar(true);
    try { if (emo !== 'dormir') hablar(AVISOS[m], () => {}); } catch (_) {}
  }
  for (const m of ['horario', 'real', 'manual']) {
    const onclick = () => cambiar(m);
    if (window.panel && window.panel.agregar) botones[m] = window.panel.agregar('Climas', NOMBRES[m], onclick);
    else { botones[m] = document.createElement('button'); botones[m].onclick = onclick; bar.appendChild(botones[m]); }
  }
  marcar();

  // ---------- Por voz ----------
  const oyoSinClimaAuto = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    if (ocupado || t.split(' ').length > 8 || !/\bclima\b/.test(t) || /^(como|que|cual|cuando)\b/.test(t)) { oyoSinClimaAuto(texto); return; }
    const m = /\b(manual|desactiva|apaga|quita|deja de)\b/.test(t) ? 'manual'
            : /\b(real|de verdad)\b/.test(t) ? 'real'
            : /\b(horario|por horas|automatico)\b/.test(t) ? 'horario' : null;
    if (!m) { oyoSinClimaAuto(texto); return; }
    try { atender(); } catch (_) {}
    cambiar(m);
  };

  // ---------- En marcha ----------
  setInterval(() => { if (modo === 'real') pedirClima(); evaluar(false); }, 5000);
  if (modo === 'real') pedirClima();
  evaluar(false);

  window.climaAuto = { modo: () => modo, cambiar, objetivo };
})();
