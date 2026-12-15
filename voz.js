// ===== VOZ: escuchar, hablar y conversar con la IA =====
// Aquí vive todo lo que tiene que ver con el micrófono, la voz del personaje y la conexión con la IA.

// ──────────────────────────────────────────────────────────────────────────
// 1) Escuchar y hablar
// ──────────────────────────────────────────────────────────────────────────
// IDEA CLAVE: hay UNA sola "intención" (escuchando = la persona quiere el micrófono) y UN solo vigilante
// (vigilarMic) que es el único que enciende o apaga el micrófono. Así ya no hay varios temporizadores
// peleándose, y si algo falla (la voz no termina, la pantalla se apaga, el celular rechaza el arranque)
// el vigilante lo corrige solo.
//
//   escuchando  = la persona pidió escuchar (botón 🎤, botón flotante, "Hola"...)
//   pausaMic    = pausa temporal porque Rocky está hablando (no cambia la intención)
//   micOn       = el micrófono realmente está encendido ahora mismo
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec = null, escuchando = false, hablando = false, atento = false, atentoTimer;
let pausaMic = false, ultimaHabla = 0, micOn = false;
let ultimaEscucha = Date.now();             // última vez que se oyó a la persona (panel.js la usa para apagar el micrófono por inactividad)
let micIntentoHora = 0, micFallos = 0;      // para no reintentar de golpe: espera 0,4 s, 0,8 s, 1,6 s... (máx. 6 s)
const dbg = () => {};
const micBtn = document.createElement('button');
micBtn.textContent = '🎤 escuchar';
micBtn.onclick = ev => {
  ev.stopPropagation();
  escuchando ? detenerEscucha() : iniciarEscucha();
  showBar();
};
bar.appendChild(micBtn);

// ¿Debería estar encendido el micrófono en este momento?
function micDebeEstarOn(){
  return escuchando && !pausaMic && !document.hidden;
}

// Único lugar que enciende o apaga el micrófono. Se llama cada 0,4 s y en cada cambio importante.
function vigilarMic(){
  if (!SR || !rec) return;
  const debe = micDebeEstarOn();
  if (debe && !micOn) {
    const espera = Math.min(400 * Math.pow(2, micFallos), 6000);
    if (Date.now() - micIntentoHora < espera) return;
    micIntentoHora = Date.now();
    try { rec.start(); } catch (e) { /* ya estaba arrancando: onstart lo confirmará */ }
  } else if (!debe && micOn) {
    try { rec.abort(); } catch (e) {}
  }
}
setInterval(vigilarMic, 400);
// Al esconder la app o apagar la pantalla se apaga el micrófono; al volver, se reanuda solo si la persona lo había pedido
document.addEventListener('visibilitychange', vigilarMic);
window.addEventListener('pagehide', () => { try { rec && rec.abort(); } catch (e) {} });

function crearRec(){
  rec = new SR();
  rec.lang = 'es-419';
  rec.continuous = true;
  rec.interimResults = false;
  rec.onresult = e => {
    const r = e.results[e.results.length - 1];
    if (hablando || pausaMic || !escuchando || !r.isFinal) return;   // si ya no debe escuchar, descarta lo que llegue tarde
    const dicho = r[0].transcript.trim();
    if (esEco(dicho)) return;          // es la propia voz del personaje que entró por el micrófono
    ultimaEscucha = Date.now();        // oyó a una persona de verdad: reinicia la cuenta de inactividad
    oyo(dicho);
  };
  rec.onstart = () => { micOn = true; micFallos = 0; dbg('mic: encendido'); };
  rec.onend = () => { micOn = false; dbg('mic: apagado'); };   // si debe seguir encendido, vigilarMic lo reanuda
  rec.onerror = ev => {
    dbg('mic error: ' + ev.error);
    if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
      escuchando = false;
      micBtn.textContent = '🎤 micrófono bloqueado';
    } else if (ev.error !== 'no-speech' && ev.error !== 'aborted') {
      micFallos++;                       // error real (red, audio...): reintenta con más espera
    }
  };
}

// El personaje habla
function hablar(texto, despues){
  hablando = true;
  const mi = ++ultimaHabla;
  pausaMic = true;                      // pausa temporal; no toca "escuchando"
  try { if (rec && micOn) rec.abort(); } catch (e) {}
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const voces = speechSynthesis.getVoices();
  const voz = voces.find(v => /^es[-_](419|US|MX|PE)/i.test(v.lang)) || voces.find(v => /^es/i.test(v.lang));
  if (voz) { u.voice = voz; u.lang = voz.lang; } else { u.lang = 'es-419'; }

  let terminada = false;
  let seguro;
  const terminar = () => {
    if (terminada) return;              // onend, onerror y el seguro pueden llegar los tres: solo cuenta uno
    terminada = true;
    clearTimeout(seguro);
    setTimeout(() => {                  // 0,7 s de margen para que no se oiga a sí mismo
      if (mi === ultimaHabla) { hablando = false; pausaMic = false; vigilarMic(); }
    }, 700);
    if (despues) despues();
  };
  u.onend = u.onerror = terminar;
  // SEGURO: en algunos celulares la voz a veces nunca avisa que terminó y el micrófono se quedaba pausado para siempre
  seguro = setTimeout(terminar, 4000 + texto.length * 120);
  speechSynthesis.speak(u);
}
// (se conserva por compatibilidad con otros archivos)
function reanudarMic(){ vigilarMic(); }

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
    if (/\b(hola|rocky|roky|rocki|roqui|roquy|rockie)\b/.test(t)) {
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

// Pide encender el micrófono. Debe llamarse desde un toque de la persona (el celular lo exige para el permiso)
function iniciarEscucha(){
  if (!SR) { alert('Este navegador no permite reconocimiento de voz. Usa Chrome en Android.'); return; }
  if (!rec) crearRec();                 // se crea UNA sola vez y se reutiliza
  escuchando = true;
  micFallos = 0;
  micIntentoHora = 0;
  ultimaEscucha = Date.now();           // el minuto de inactividad empieza a contar desde aquí
  micBtn.textContent = '🎤 escuchando';
  vigilarMic();                         // arranca ya, dentro del toque
}

// Apaga el micrófono de verdad. Otros archivos (panel.js, inactividad) deben usar ESTA función, nunca rec.stop()
function detenerEscucha(){
  escuchando = false;
  try { rec && rec.abort(); } catch (e) {}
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

// Elige la emoción según lo que dice la respuesta de la IA
function emocionDe(texto) {
  const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const reglas = [
    ['asustado',    /\b(peligro|peligros[oa]s?|miedo|terror|fantasma|susto|aterrador)\b/],
    ['tristeza',    /\b(lamento|triste|tristeza|pena|siento mucho|perdida|murio|fallecio)\b/],
    ['enamorado',   /\b(amor|enamorad[oa]|romantic[oa]|te quiero|cariño|carino)\b/],
    ['sorprendido', /\b(sorprendente|asombros[oa]|increible|impresionante|extraordinari[oa])\b/],
    ['emocionado',  /\b(felicidades|enhorabuena|fiesta|celebrar|celebracion|genial|fantastic[oa])\b/],
    ['nerd',        /\b(cientific[oa]s?|ciencia|matematic[oa]s?|formula|ecuacion|atomo|planeta|galaxia|teoria)\b/],
    ['pensativo',   /\b(no se|no estoy segur[oa]|tal vez|quizas|depende|es dificil)\b/],
    ['avergonzado', /\b(disculpa|perdon|me equivoque|error mio)\b/],
    ['enojo',       /\b(injusto|indignante|inaceptable)\b/],
  ];
  for (const [e, rx] of reglas) if (rx.test(t)) return e;
  return 'alegria';                     // si no encuentra nada, queda como antes
}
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
      body: JSON.stringify({ mensajes: historial, perfil: window.perfilParaIA ? window.perfilParaIA() : null }),
    });
    const data = await r.json();
    if (!data.respuesta) throw new Error('sin respuesta');

    historial.push({ role: 'assistant', content: data.respuesta });
    atender();
    set(emocionDe(data.respuesta));
    hablar(data.respuesta, () => {
      pensando = false;
      atender();
      setTimeout(() => set('neutral'), 800);
    });
  } catch (e) {
    historial.pop();                    // descarta la pregunta que falló
    set('tristeza');
    hablar('Perdón, no pude conectarme. ¿Me lo repites?', () => {
      pensando = false;
      atender();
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

