// ===== ESCUCHA SIEMPRE: el micrófono queda abierto y Rocky solo responde cuando oye su nombre =====
// Como un altavoz inteligente: mientras la página esté abierta (y la pantalla encendida), Rocky escucha de fondo.
// No hace nada con lo que oye, EXCEPTO cuando alguien lo llama por su nombre:
//     "Rocky"  ·  "Hola Rocky"  ·  "Hey Rocky"  ·  "Rocky, cuéntame un chiste"  ·  "Oye Roki, ¿qué hora es?"
//   - Si dices el nombre y luego la orden en la misma frase, la ejecuta ("Rocky, ponme una alarma en 10 minutos").
//   - Si solo dices el nombre, Rocky levanta una ceja (cara de intriga) y suena un "ding": te escucha 15 segundos
//     sin que repitas el nombre (también queda atento 15 segundos después de contestarte, para seguir conversando).
//   - Si está dormido, "Hola Rocky" lo despierta.
//   - Mientras Rocky habla el micrófono se apaga (eso ya lo hace voz.js); cuando termina, vuelve a escuchar solo.
//   - Los juegos con voz (examen, millonario, blackjack...) siguen funcionando como hasta ahora, sin pedir el nombre.
//
// BOTÓN DEL MICRÓFONO (🎤): ahora es el interruptor general.
//   - Si lo apagas, Rocky deja de escuchar y NO vuelve a encenderse solo hasta que lo toques otra vez (o recargues la página).
//   - Al abrir la app, intenta encenderse solo. Si el celular exige permiso, se enciende con tu primer toque en la pantalla.
//
// IMPORTANTE (conviene saberlo)
//   - Solo escucha con la pantalla encendida y la app abierta; si el celular se bloquea o cambias de aplicación, Chrome apaga el micrófono
//     (Rocky ya mantiene la pantalla despierta; lo ideal es tenerlo en un soporte y cargando).
//   - Chrome envía el audio a los servidores de Google para transcribirlo, y con el micrófono siempre abierto eso es continuo.
//     En Android verás el punto verde del micrófono todo el tiempo.
//
// Para ver qué clases tiene la pantalla cuando abres un juego (y así dejarlo "sin pedir nombre"), abre la app con ?diag=1 al final de la dirección.
//
// En index.html, agrega esta línea AL FINAL (después de traductor.js):
//     <script src="escucha-siempre.js?v=1"></script>
{
  // ===== AJUSTES (edita aquí) =====
  const ACTIVAR = true;                       // false = todo vuelve a como era antes (el micrófono solo con el botón y sin pedir el nombre)
  const RESPUESTA_SOLO_NOMBRE = '';           // lo que dice cuando solo oye "Rocky" (vacío = sin voz, solo ojos y sonido). Ejemplo: 'Dime.'
  const RESPUESTA_SALUDO = '¡Hola! Te escucho.';   // lo que dice con "Hola Rocky" (o si estaba dormido)
  const CLASES_JUEGO = ['examen-on', 'bj-on', 'millonario-on'];   // si <body> tiene alguna, el juego está en curso y no se pide el nombre
  const INCLUIR_ROQUE = false;                // true = también reconoce "roque" como su nombre (ojo: es una jugada de ajedrez)
  const MS_AVISO_MIC = 3000;                  // si el micrófono no arranca solo en este tiempo, espera tu primer toque

  // ===== Nombre y saludos =====
  const NOMBRES = ['rocky', 'roky', 'roki', 'rocki', 'roqui', 'roquy', 'rockie', 'rokie', 'rockey', 'rokey'];
  if (INCLUIR_ROQUE) NOMBRES.push('roque');
  const reNombre = new RegExp('(?:\\b(?:hola|hey|ey|oye|ok|okay|eh|buenas|buenos dias|buen dia|buenas tardes|buenas noches)\\s+)*\\b(?:' + NOMBRES.join('|') + ')\\b[\\s,;:.!?]*', 'g');
  // Copia sin tildes ni signos, del mismo largo que el original (para poder recortar el original con sus tildes)
  const plano = s => s.toLowerCase().replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n').replace(/[¿?¡!.,;:"“”()]/g, ' ');

  // Busca el nombre en la frase. Devuelve { hay, hola, resto } (resto = la frase sin el nombre ni el saludo)
  const analizar = texto => {
    const t = texto.normalize('NFC');
    const m = plano(t);
    reNombre.lastIndex = 0;
    let hay = false, hola = false, resto = '', desde = 0, r;
    while ((r = reNombre.exec(m)) !== null) {
      if (r[0] === '') { reNombre.lastIndex++; continue; }
      hay = true;
      if (/\b(hola|buenas|buenos dias|buen dia)\b/.test(r[0])) hola = true;
      resto += t.slice(desde, r.index) + ' ';
      desde = r.index + r[0].length;
    }
    resto += t.slice(desde);
    resto = resto.replace(/\s+/g, ' ').replace(/^[\s,;:.!?¡¿]+|[\s,;:]+$/g, '').trim();
    return { hay, hola, resto };
  };

  const juegoActivo = () => CLASES_JUEGO.some(c => document.body.classList.contains(c));

  // Sonido corto de "te oí" (propio: no usa los avisos de sonidos.js para no bloquear la frase que sigue)
  const ding = () => {
    try {
      if (typeof sonidosActivos !== 'undefined' && !sonidosActivos) return;
      const c = typeof audioListo === 'function' ? audioListo() : null;
      if (!c) return;
      const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(880, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.12);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.1, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.25);
    } catch (_) {}
  };

  // ===== Filtro: solo deja pasar lo que viene del micrófono si lo llamaron por su nombre =====
  // (Las órdenes que otros archivos mandan a oyo() directamente no se tocan.)
  let marcaMic = 0;
  const esEcoAnterior = esEco;
  esEco = function (texto) {                    // voz.js llama a esEco() justo antes de oyo() con lo que oyó el micrófono
    const eco = esEcoAnterior(texto);
    marcaMic = eco ? 0 : Date.now();
    return eco;
  };

  const oyoAnterior = oyo;
  oyo = function (texto) {
    const delMic = marcaMic && Date.now() - marcaMic < 100;
    marcaMic = 0;
    if (!ACTIVAR || !delMic) { oyoAnterior(texto); return; }
    const a = analizar(texto);

    if (juegoActivo()) { oyoAnterior(a.hay && a.resto ? a.resto : texto); return; }       // en un juego no se pide el nombre

    if (a.hay) {
      ding();
      const dormido = emo === 'dormir' && !busy;
      if (!a.resto) {                                  // solo dijo el nombre (o "Hola Rocky")
        atender();
        if (dormido || a.hola) {
          const listo = dormido ? despertar() : Promise.resolve();
          listo.then(() => { set('alegria'); hablar(RESPUESTA_SALUDO, () => set('neutral')); });
        } else {
          if (emo === 'neutral' || emo === 'aburrido') set('intriga');                     // levanta una ceja: "te escucho"
          if (RESPUESTA_SOLO_NOMBRE) hablar(RESPUESTA_SOLO_NOMBRE, () => {});
        }
        return;
      }
      atender();                                        // para que la IA y los demás módulos atiendan la orden
      if (dormido) despertar().then(() => oyoAnterior(a.resto)); else oyoAnterior(a.resto);
      return;
    }

    if (atento) { oyoAnterior(texto); return; }        // ventana de conversación abierta (después de llamarlo o de que contestó)
    // nadie lo llamó: se ignora lo que se oyó
  };

  // ===== Mantener el micrófono abierto =====
  let apagadoPorUsuario = false;                        // la persona apagó el micrófono con el botón: no se vuelve a encender solo
  const iniciarOriginal = iniciarEscucha;               // (el original de voz.js ya con el saludo de emociones.js)
  const iniciarSinSaludo = () => { try { (typeof iniciarEscuchaOriginal === 'function' ? iniciarEscuchaOriginal : iniciarOriginal)(); } catch (_) {} };

  iniciarEscucha = function () { apagadoPorUsuario = false; iniciarOriginal(); };       // el botón 🎤 al encender: con saludo, como siempre
  const detenerAnterior = detenerEscucha;
  detenerEscucha = function () { apagadoPorUsuario = true; detenerAnterior(); };

  const bloqueado = () => /bloqueado/.test(micBtn.textContent);
  let esperandoToque = false;
  const arrancar = () => {
    if (!ACTIVAR || escuchando || apagadoPorUsuario || bloqueado()) return;
    iniciarSinSaludo();                                 // enciende sin presentación ni saludo
  };
  const esperarToque = () => {
    if (esperandoToque) return;
    esperandoToque = true;
    const alToque = () => {
      ['pointerup', 'touchend', 'click'].forEach(ev => document.removeEventListener(ev, alToque, true));
      esperandoToque = false;
      arrancar();
    };
    ['pointerup', 'touchend', 'click'].forEach(ev => document.addEventListener(ev, alToque, true));
  };

  const arranqueInicial = async () => {
    if (!ACTIVAR || !SR) return;
    let permiso = 'prompt';
    try { permiso = (await navigator.permissions.query({ name: 'microphone' })).state; } catch (_) {}
    if (permiso === 'granted') {
      arrancar();
      setTimeout(() => { if (!micOn && !apagadoPorUsuario) { try { detenerAnterior(); } catch (_) {} esperarToque(); } }, MS_AVISO_MIC);   // el celular no lo dejó sin un toque
    } else {
      esperarToque();
    }
  };

  if (ACTIVAR) {
    // Espera a que termine la presentación inicial
    const espera = setInterval(() => {
      if (window.splashActivo) return;
      clearInterval(espera);
      setTimeout(arranqueInicial, 400);
    }, 400);

    // Con el micrófono abierto siempre, panel.js no debe apagarlo por "inactividad" (1 minuto sin oír a nadie)
    setInterval(() => { if (escuchando && !apagadoPorUsuario) ultimaEscucha = Date.now(); }, 5000);
    // Si el micrófono se cayó por algo del celular (no por el botón), se vuelve a pedir con el siguiente toque
    setInterval(() => { if (!escuchando && !apagadoPorUsuario && !bloqueado() && !window.splashActivo) esperarToque(); }, 5000);
  }

  // ===== Modo diagnóstico: ?diag=1 muestra arriba qué clases tiene la pantalla y el estado del micrófono =====
  try {
    if (/[?&]diag=1/.test(location.search)) {
      const d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:4px;top:4px;right:4px;z-index:99999;background:#000c;color:#0f0;font:11px/1.35 monospace;padding:4px 8px;border-radius:6px;pointer-events:none;white-space:pre-wrap';
      document.body.appendChild(d);
      setInterval(() => {
        d.textContent = 'clases: ' + (document.body.className || '(ninguna)') + '\nmic: ' + (micOn ? 'ENCENDIDO' : 'apagado') +
          ' | quiere escuchar: ' + escuchando + ' | atento: ' + atento + ' | juego: ' + juegoActivo() + ' | apagado por usuario: ' + apagadoPorUsuario;
      }, 500);
    }
  } catch (_) {}

  window.escuchaSiempre = { analizar, juegoActivo, reencender: () => { apagadoPorUsuario = false; arrancar(); } };
}
