// ===== RONQUIDOS: "no ronques" / "deja de roncar" (sigue durmiendo) y "ronca" (vuelve a roncar) =====
// Se carga después de sonidos.js y comandos.js.
//   Callar:    "no ronques", "deja de roncar", "para de roncar", "sin ronquidos", "ya no ronques"
//   Reactivar: "ronca", "puedes roncar", "vuelve a roncar", "ronca otra vez"
// Si está dormido, obedece en silencio y sigue durmiendo (no despierta ni habla). Si está despierto, lo confirma.
// El ajuste se mantiene hasta que lo cambies (también hay un botón en el panel, sección Sistema).
{
  let sinRonquidos = false;

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // Mientras esté callado, "ronca" no hace nada (sonidos.js llama a empezarRonquido cada vez que se duerme)
  const empezarRonquidoOriginal = empezarRonquido;
  empezarRonquido = function () { if (sinRonquidos) return; empezarRonquidoOriginal(); };

  const callar = () => { sinRonquidos = true; pararRonquido(); actualizarBoton(); };
  const reactivar = () => { sinRonquidos = false; if (emo === 'dormir') empezarRonquido(); actualizarBoton(); };

  const PIDE_CALLAR = /\b(no|ya no) (ronques|ronque|roncar|puedes roncar|debes roncar|vas a roncar)\b|\b(deja|dejar|para|parar|detente|basta) (de )?(roncar|ronquidos)\b|\bsin ronquidos\b|\bno hagas (ese )?ruido\b|\b(calla|silencia|apaga) (los |el )?(ronquidos?|ronquido)\b/;
  const PIDE_ACTIVAR = /\b(ronca|roncar|vuelve a roncar|ronca otra vez|ronca de nuevo|sigue roncando|puedes roncar|activa (los )?ronquidos)\b/;

  const oyoSinRonquidos = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando; } catch (_) {}
    const t = norm(texto);
    if (!ocupado && t && t.split(' ').length <= 6) {
      const dormido = emo === 'dormir';
      if (PIDE_CALLAR.test(t)) {
        callar();
        if (!dormido) hablar('Está bien, cuando duerma no voy a roncar.');
        return;                                    // dormido: sigue durmiendo, sin decir nada
      }
      if (PIDE_ACTIVAR.test(t)) {
        reactivar();
        if (!dormido) hablar('Está bien, cuando duerma volveré a roncar.');
        return;
      }
    }
    oyoSinRonquidos(texto);
  };

  // Botón en el panel (Sistema)
  let boton = null;
  function actualizarBoton() { if (boton) boton.textContent = sinRonquidos ? '🔇 sin ronquidos' : '😴 ronquidos'; }
  if (window.panel) {
    boton = window.panel.agregar('Sistema', '😴 ronquidos', () => { sinRonquidos ? reactivar() : callar(); });
  }

  window.ronquidos = { callar, reactivar };
}
