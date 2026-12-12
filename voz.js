// ===== VOZ: escuchar, hablar y conversar con la IA =====
// Aquí vive todo lo que tiene que ver con el micrófono, la voz del personaje y la conexión con la IA.

// ──────────────────────────────────────────────────────────────────────────
// 1) Escuchar y hablar
// (antes: voz.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== ETAPA 3: voz (escuchar "Hola" y hablar en español) =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, escuchando = false, hablando = false, atento = false, atentoTimer;
let pausaMic = false, ultimaHabla = 0, micOn = false;
const dbg = t => { try { let d = document.getElementById('dbgVoz'); if (!d) { d = document.createElement('div'); d.id = 'dbgVoz'; d.style.cssText = 'position:fixed;top:4px;left:4px;z-index:99999;background:#000c;color:#0f0;font:13px monospace;padding:4px 8px;border-radius:6px;pointer-events:none'; document.body.appendChild(d); } d.textContent = t; } catch (_) {} };
dbg('voz.js v24 cargado');
const micBtn = document.createElement('button');
micBtn.textContent = '🎤 escuchar';
micBtn.onclick = ev => {
  ev.stopPropagation();
  escuchando ? detenerEscucha() : iniciarEscucha();
  showBar();
};
bar.appendChild(micBtn);

// El personaje habla
function hablar(texto, despues){
  hablando = true;
  const mi = ++ultimaHabla;
  pausaMic = true; try { if (rec && escuchando) rec.abort(); } catch (e) {}
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const voces = speechSynthesis.getVoices();
  const voz = voces.find(v => /^es[-_](419|US|MX|PE)/i.test(v.lang)) || voces.find(v => /^es/i.test(v.lang));
  if (voz) { u.voice = voz; u.lang = voz.lang; } else { u.lang = 'es-419'; }
  u.onend = u.onerror = () => {
    setTimeout(() => { hablando = false; if (mi === ultimaHabla) { pausaMic = false; reanudarMic(); } }, 700); // evita que se oiga a sí mismo
    if (despues) despues();
  };
  speechSynthesis.speak(u);
}
// Vuelve a encender el micrófono; si el celular aún no lo deja, reintenta cada 0,6 s (hasta 15 veces)
function reanudarMic(intento = 0){
  if (!escuchando || pausaMic || micOn || intento > 15) return;
  try { rec.start(); } catch (e) {}
  setTimeout(() => reanudarMic(intento + 1), 600);
}
// Después de decir "Hola" queda atento unos segundos
function atender(){
  atento = true;
  clearTimeout(atentoTimer);
  atentoTimer = setTimeout(() => { atento = false; if (emo !== 'dormir') set('neutral'); }, 15000);
}

// Qué hace con lo que escucha
function oyo(texto){
  const t = texto.toLowerCase();
  if (!atento) {
    if (/\bhola\b/.test(t)) {
      atender();
      const listo = emo === 'dormir' ? despertar() : Promise.resolve();
      listo.then(() => {
        set('alegria');
        hablar('¡Hola! Te escucho.', () => set('neutral'));
      });
    }
    return;
  }
  atender();
  set('intriga');
  // Aquí en la Etapa 4 conectaremos la IA
  hablar('Dijiste: ' + texto + '. Pronto podré responderte con inteligencia artificial.', () => {
    set('alegria');
    setTimeout(() => set('neutral'), 1500);
  });
}

function iniciarEscucha(){
  if (!SR) { alert('Este navegador no permite reconocimiento de voz. Usa Chrome en Android.'); return; }
  if (escuchando) return;
  rec = new SR();
  rec.lang = 'es-419';
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = e => {
    const r = e.results[e.results.length - 1];
    if (hablando || !r.isFinal) return;
    const dicho = r[0].transcript.trim();
    if (esEco(dicho)) return;          // es la propia voz del personaje que entró por el micrófono
    oyo(dicho);
  };
  rec.onstart = () => { micOn = true; dbg('mic: encendido'); };
  rec.onend = () => { micOn = false; dbg('mic: apagado'); if (escuchando && !pausaMic) setTimeout(() => { try { rec.start(); } catch (e) {} }, 300); };
  rec.onerror = ev => {
    dbg('mic error: ' + ev.error);
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      escuchando = false;
      micBtn.textContent = '🎤 micrófono bloqueado';
    }
  };
  escuchando = true;
  rec.start();
  micBtn.textContent = '🎤 escuchando';
}

function detenerEscucha(){
  escuchando = false;
  if (rec) rec.stop();
  micBtn.textContent = '🎤 escuchar';
}


// ──────────────────────────────────────────────────────────────────────────
// 2) Conversación con la IA (Cloudflare Worker)
// (antes: ia.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== ETAPA 4: respuestas con inteligencia artificial =====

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


// ──────────────────────────────────────────────────────────────────────────
// 3) Filtro de eco: que no se escuche a sí mismo
// (antes: gestos.js, parte 3)
// ──────────────────────────────────────────────────────────────────────────
// --- 3) Que no se escuche a sí mismo (evita el "Dijiste..." justo después del saludo) ---
let ultimoDicho = '', ultimoDichoHora = 0;
const limpiar = s => s.toLowerCase().replace(/[¿?¡!.,]/g, '').trim();

// ¿Lo que oyó es, casi todo, lo que el personaje acaba de decir? (pasa con las frases largas: el micrófono las entrega
// en trozos que llegan cuando ya terminó de hablar, y otros módulos podrían tomarlos por órdenes, p. ej. "poner alarma ... las 24 horas")
function esEco(texto){
  if (!ultimoDicho || Date.now() - ultimoDichoHora > 240000) return false;
  const sinTildes = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const largas = sinTildes(limpiar(texto)).split(/\s+/).filter(w => w.length >= 4);
  if (largas.length < 4) return false;                       // una orden corta nunca se toma por eco
  const suyas = new Set(sinTildes(ultimoDicho).split(/\s+/));
  return largas.filter(w => suyas.has(w)).length / largas.length >= 0.75;
}

const hablarSinFiltro = hablar;
hablar = function(texto, despues){
  ultimoDicho = limpiar(texto);
  ultimoDichoHora = Date.now();
  hablarSinFiltro(texto, despues);
};

const oyoSinFiltro = oyo;
oyo = function(texto){
  const t = limpiar(texto);
  const reciente = Date.now() - ultimoDichoHora < 12000;
  if (reciente && ultimoDicho.length > 10 && t.length > 6 &&
      (ultimoDicho.includes(t) || t.includes(ultimoDicho.slice(0, 15)))) {
    return; // es su propia voz que entró por el micrófono
  }
  oyoSinFiltro(texto);
};

