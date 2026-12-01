// ===== Sonidos para cada estado de ánimo (sintetizados, sin archivos de audio) =====
// Se carga DESPUÉS de sueno.js (puede ir al final, tras abrir.js)

const SONIDO_DURA = 5000;        // cuánto suena mientras se muestra la emoción (milisegundos)
const SONIDO_PAUSA = 2000;       // pausa antes de repetir (milisegundos)
const VOLUMEN_AL_HABLAR = 0.3;   // volumen mientras el personaje habla (0 = silencio, 1 = normal)

let sonidosActivos = true;
let sonandoHasta = 0;            // para que el micrófono no escuche los pitidos
let cicloTimers = [];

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
  const v = Math.max(0.0002, vol * (hablando ? VOLUMEN_AL_HABLAR : 1));
  const t = c.currentTime + retraso;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t);
  o.stop(t + dur + 0.05);
  sonandoHasta = Math.max(sonandoHasta, Date.now() + (retraso + dur) * 1000 + 500);
}

// Qué suena con cada emoción. "cada" = cada cuántos ms se repite el patrón dentro de los 5 segundos
const SONIDOS = {
  alegria: { cada: 900, tocar(){               // tres chillidos que suben
    pitido(600, 1200, 0.12);
    pitido(800, 1600, 0.12, 'sine', 0.15, 0.15);
    pitido(1000, 2000, 0.16, 'sine', 0.15, 0.30);
  }},
  enojo: { cada: 700, tocar(){                 // gruñido grave
    pitido(180, 80, 0.55, 'sawtooth', 0.12);
    pitido(190, 90, 0.55, 'square', 0.05);
  }},
  tristeza: { cada: 2200, tocar(){             // dos tonos que bajan
    pitido(500, 280, 0.7, 'sine', 0.14);
    pitido(400, 200, 0.8, 'sine', 0.12, 0.55);
  }},
  intriga: { cada: 1500, tocar(){              // suena como un signo de interrogación: ¿?
    pitido(450, 380, 0.2, 'sine', 0.13);           // la curva del signo
    pitido(380, 1100, 0.35, 'sine', 0.14, 0.22);   // sube de golpe
    pitido(1100, 1100, 0.08, 'sine', 0.1, 0.75);   // el punto
  }},
  sueno: { cada: 2400, tocar(){                // arrullo suave: tres notas que bajan
    pitido(440, 440, 0.4, 'triangle', 0.08);
    pitido(370, 370, 0.4, 'triangle', 0.08, 0.45);
    pitido(311, 311, 0.75, 'triangle', 0.08, 0.9);
  }},
};

function pararCiclo(){
  cicloTimers.forEach(clearTimeout);
  cicloTimers = [];
}

// Suena SONIDO_DURA, pausa SONIDO_PAUSA y repite, mientras la emoción siga puesta
function ciclo(e){
  pararCiclo();
  const s = SONIDOS[e];
  if (!s) return;
  const sonarUnaVez = () => {
    for (let t = 0; t < SONIDO_DURA; t += s.cada) {
      cicloTimers.push(setTimeout(() => { if (emo === e && sonidosActivos) s.tocar(); }, t));
    }
    cicloTimers.push(setTimeout(() => { if (emo === e && sonidosActivos) sonarUnaVez(); }, SONIDO_DURA + SONIDO_PAUSA));
  };
  sonarUnaVez();
}

// Cuando la emoción CAMBIA: se corta el sonido anterior y empieza el nuevo
const setSinSonido = set;
set = function(e){
  const antes = emo;
  setSinSonido(e);
  if (e === antes) return;
  pararCiclo();
  if (sonidosActivos && SONIDOS[e]) ciclo(e);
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
  pararCiclo();
  if (sonidosActivos && SONIDOS[emo]) ciclo(emo);
  showBar();
};
bar.appendChild(sndBtn);
