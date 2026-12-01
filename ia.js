// ===== ETAPA 4: respuestas con inteligencia artificial =====
// Se carga DESPUÉS de voz.js y sueno.js, y ANTES de gestos.js

// 👉 Pega aquí la dirección de tu Worker de Cloudflare
const URL_IA = "https://rostro-ia.csarrojas.workers.dev";

let historial = [];
let pensando = false;

const oyoSinIA = oyo;
oyo = async function(texto){
  // Si no está atento, se comporta como antes (espera el "Hola")
  if (!atento) { oyoSinIA(texto); return; }
  if (pensando) return;                 // ya está procesando una pregunta

  pensando = true;
  atender();
  set('intriga');                       // cara de "pensando"

  historial.push({ role: 'user', content: texto });
  if (historial.length > 10) historial = historial.slice(-10);

  try {
    const r = await fetch(URL_IA, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensajes: historial }),
    });
    const data = await r.json();
    if (!data.respuesta) throw new Error('sin respuesta');

    historial.push({ role: 'assistant', content: data.respuesta });
    atender();
    set('alegria');
    hablar(data.respuesta, () => {
      pensando = false;
      setTimeout(() => set('neutral'), 800);
    });
  } catch (e) {
    historial.pop();                    // descarta la pregunta que falló
    set('tristeza');
    hablar('Perdón, no pude conectarme. ¿Me lo repites?', () => {
      pensando = false;
      setTimeout(() => set('neutral'), 800);
    });
  }
};
