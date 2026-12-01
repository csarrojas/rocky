// ===== Arranca dormido y roncando; al pulsar "escuchar" despierta y saluda =====
// Este archivo se carga DESPUÉS de voz.js

let ctxAudio, filtro, envolvente, ronqTimer, quiereRonquidos = false;

// Ronquido sintético (sin archivos de audio): ruido grave con vibración
function prepararRonquido(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctxAudio = new AC();
  const buf = ctxAudio.createBuffer(1, ctxAudio.sampleRate * 2, ctxAudio.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ruido = ctxAudio.createBufferSource();
  ruido.buffer = buf;
  ruido.loop = true;
  filtro = ctxAudio.createBiquadFilter();
  filtro.type = 'lowpass';
  filtro.frequency.value = 420;
  const temblor = ctxAudio.createGain();   // el "traqueteo" del ronquido
  temblor.gain.value = 0.5;
  const lfo = ctxAudio.createOscillator();
  lfo.frequency.value = 26;
  const lfoVol = ctxAudio.createGain();
  lfoVol.gain.value = 0.5;
  lfo.connect(lfoVol);
  lfoVol.connect(temblor.gain);
  envolvente = ctxAudio.createGain();      // sube y baja como la respiración
  envolvente.gain.value = 0;
  ruido.connect(filtro);
  filtro.connect(temblor);
  temblor.connect(envolvente);
  envolvente.connect(ctxAudio.destination);
  ruido.start();
  lfo.start();
}

function respirar(){
  const t = ctxAudio.currentTime, g = envolvente.gain;
  g.cancelScheduledValues(t);
  g.setValueAtTime(0.0001, t);
  g.linearRampToValueAtTime(0.22, t + 0.9);    // inspira
  g.linearRampToValueAtTime(0.04, t + 1.2);
  g.linearRampToValueAtTime(0.45, t + 1.8);    // ronca al sacar el aire
  g.linearRampToValueAtTime(0.0001, t + 2.8);
}

function empezarRonquido(){
  quiereRonquidos = true;
  try {
    if (!ctxAudio) prepararRonquido();
    if (!ctxAudio) return;
    ctxAudio.resume();                          // el sonido real empieza con el primer toque
  } catch (e) { return; }
  if (!ronqTimer) { respirar(); ronqTimer = setInterval(respirar, 3400); }
}

function pararRonquido(){
  quiereRonquidos = false;
  clearInterval(ronqTimer);
  ronqTimer = null;
  if (ctxAudio && envolvente) {
    envolvente.gain.cancelScheduledValues(ctxAudio.currentTime);
    envolvente.gain.setTargetAtTime(0.0001, ctxAudio.currentTime, 0.1);
  }
}

// El navegador no deja sonar nada hasta que la persona toca la pantalla
['click', 'touchend'].forEach(ev =>
  document.addEventListener(ev, () => { if (quiereRonquidos && ctxAudio) ctxAudio.resume(); }));

// Cada vez que se pone en "dormir" ronca; con cualquier otra emoción se calla
const setOriginal = set;
set = function(e){
  setOriginal(e);
  e === 'dormir' ? empezarRonquido() : pararRonquido();
};

// Respiración visible mientras duerme
const estiloSueno = document.createElement('style');
estiloSueno.textContent =
  '[data-e=dormir] #eyes{animation:resp 3.4s ease-in-out infinite}' +
  '@keyframes resp{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(1.4vmin) scale(1.04)}}';
document.head.appendChild(estiloSueno);

// Al pulsar "escuchar" estando dormido: despierta y saluda
async function despertarSaludando(){
  if (emo !== 'dormir') return;
  await despertar();
  set('alegria');
  atender();
  hablar('Hola, buen día. ¿cómo estás? Perdóname, me había quedado dormido. ¿En qué te puedo ayudarte?', () => {
    set('neutral');
    atender();
  });
}
const iniciarEscuchaOriginal = iniciarEscucha;
iniciarEscucha = function(){
  iniciarEscuchaOriginal();
  despertarSaludando();
};

// Estado inicial: dormido
set('dormir');
