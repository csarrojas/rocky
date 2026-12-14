// ===== HISTORIA: "Háblame de ti", "¿quién eres?", "Cuéntame de ti" =====
// Roky cuenta quién lo creó y cómo nació. Para cambiar lo que dice, edita el texto de HISTORIA.
// Funciona si ya está atento (después de decir "Hola") o si en la frase se menciona su nombre:
//   "Roky, háblame de ti"  /  "Rocky, ¿quién eres tú?"  /  (ya atento) "Cuéntame de ti"
{
  const HISTORIA =
    'Soy una aplicación creada en diciembre del 2026 por mi padre: César Rojas Huamán, un Ingeniero Electrónico de la ' +
    'Universidad Nacional de Ingeniería, ubicada en Lima Perú. ' +
    'Nací como una aplicación para su propio entretenimiento, posteriormente decidió compartirme con los demás.' +
    'El desarrollo fue rápido: la primera versión beta la tenía lista en 3 días, y durante una semana estuvo ' +
    'implementando algunas funciones para hacerme más entretenida. ' +
    'Si bien él considera que no estoy concluido al 100 por cierto, pretende tenerme listo para enero del 2027. ' +
    'La idea de crearme nació al ver tantos pequeños bots de escritorio que existen hoy en día, así que decidió utilizar un ' +
    'elemento tan común y pontente como los teléfonos celulares para crear un asistente virtual. ' +
    'Esa es mi historia por ahora. Pronto tendré una nueva actualización y se las iré contando.';

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  const pideHistoria = t => {
    if (t.split(' ').length > 10) return false;                        // una orden corta, no una conversación larga
    return /\b(hablame|cuentame|dime|platicame)\b.*\b(de|sobre|acerca de)\b.*\bti\b/.test(t) ||
           /\bquien eres\b/.test(t) ||
           /\bpresentate\b/.test(t);
  };
  const llamaPorNombre = t => /\b(rocky|roky|rocki|roqui)\b/.test(t);

  const contar = () => {
    clearTimeout(atentoTimer);            // que el "atento" no venza a media historia
    atento = true;
    const decirla = () => {
      set('alegria');
      hablar(HISTORIA, () => {
        atender();                        // queda atento otros 15 s después de terminar
        setTimeout(() => set('neutral'), 800);
      });
    };
    if (emo === 'dormir' && !busy) despertar().then(decirla); else decirla();
  };

  const oyoSinHistoria = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const t = norm(texto);
    if (!ocupado && pideHistoria(t) && (atento || llamaPorNombre(t))) { contar(); return; }
    oyoSinHistoria(texto);
  };

  window.historia = { contar, texto: HISTORIA };
}
