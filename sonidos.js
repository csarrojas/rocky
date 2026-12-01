// ===== Sonidos para cada estado de ánimo (sintetizados, sin archivos de audio) =====
// Se carga DESPUÉS de sueno.js (puede ir al final, tras abrir.js)

let sonidosActivos = true;
let sonandoHasta = 0;   // para que el micrófono no escuche los pitidos

function audioListo(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctxAudio && AC) ctxAudio = new AC();   // ctxAudio viene de sueno.js
  if (ctxAudio && ctxAudio.state !== 'running') ctxAudio.resume();
  return ctxAudio && ctxAudio.state === 'running' ? ctxAudio : null;
}

// Un pitido que cambia de tono: de f0 a f1 Hz durante dur segundos
function pitido(f0, f1, dur, tipo = 'sine', vol = 0.15, retraso = 0){
  const c = audioListo();
  if (!c) return;
  const t = c.currentTime + retraso;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
  sonandoHasta = Math.max(sonandoHasta, Date.now() + (retraso + dur) * 1000 + 500);
}

// Qué suena con cada emoción (el resto no suena)
const SONIDOS = {
  alegria(){                                   // tres chillidos que suben
    pitido(600, 1200, 0.12);
    pitido(800, 1600, 0.12, 'sine', 0.15, 0.15);
    pitido(1000, 2000, 0.16, 'sine', 0.15, 0.30);
  },
  enojo(){                                     // gruñido grave
    pitido(180, 80, 0.55, 'sawtooth', 0.12);
    pitido(190, 90, 0.55, 'square', 0.05);
  },
  tristeza(){                                  // dos tonos que bajan
    pitido(500, 280, 0.7, 'sine', 0.14);
    pitido(400, 200, 0.8, 'sine', 0.12, 0.55);
  },
  intriga(){                                   // "bip, bip... ¿?"
    pitido(520, 520, 0.09, 'square', 0.07);
    pitido(520, 520, 0.09, 'square', 0.07, 0.16);
    pitido(500, 950, 0.28, 'sine', 0.14, 0.34);
  },
  sueno(){                                     // bostezo: sube y baja despacio
    pitido(300, 480, 0.5, 'sine', 0.1);
    pitido(480, 190, 0.8, 'sine', 0.1, 0.45);
  },
};

// Suena solo cuando la emoción CAMBIA
const setSinSonido = set;
set = function(e){
  const antes = emo;
  setSinSonido(e);
  if (sonidosActivos && e !== antes && SONIDOS[e]) SONIDOS[e]();
};

// Que el micrófono ignore lo que suena justo durante un pitido
const oyoSinPitidos = oyo;
oyo = function(texto){
  if (Date.now() < sonandoHasta) return;
  oyoSinPitidos(texto);
};

// El navegador solo deja sonar después de un toque
['click', 'touchend'].forEach(ev =>
  document.addEventListener(ev, () => { if (ctxAudio && ctxAudio.state !== 'running') ctxAudio.resume(); }, { capture: true }));

// Botón para silenciar o activar los sonidos
const sndBtn = document.createElement('button');
sndBtn.textContent = '🔊 sonidos';
sndBtn.onclick = ev => {
  ev.stopPropagation();
  sonidosActivos = !sonidosActivos;
  sndBtn.textContent = sonidosActivos ? '🔊 sonidos' : '🔇 sin sonidos';
  showBar();
};
bar.appendChild(sndBtn);
