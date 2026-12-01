// ===== Sonidos para cada estado de ánimo (sintetizados, sin archivos de audio) =====
// Se carga DESPUÉS de sueno.js (puede ir al final, tras abrir.js)

const SONIDO_DURA = 1500;        // cuánto suena mientras se muestra la emoción (milisegundos)
const SONIDO_PAUSA = 5000;       // pausa antes de repetir (milisegundos)
const VOLUMEN_AL_HABLAR = 0.3;   // volumen mientras el personaje habla (0 = silencio, 1 = normal)

let sonidosActivos = true;
let sonandoHasta = 0;            // para que el micrófono no escuche los sonidos
let cicloTimers = [];
let despertando = false;

function audioListo(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!ctxAudio && AC) ctxAudio = new AC();   // ctxAudio viene de sueno.js
  if (ctxAudio && ctxAudio.state !== 'running') ctxAudio.resume();
  return ctxAudio && ctxAudio.state === 'running' ? ctxAudio : null;
}

function volumen(v){
  return Math.max(0.0002, v * (hablando ? VOLUMEN_AL_HABLAR : 1));
}

function marcarSonando(retraso, dur){
  sonandoHasta = Math.max(sonandoHasta, Date.now() + (retraso + dur) * 1000 + 500);
}

// Un pitido que cambia de tono: de f0 a f1 Hz durante dur segundos
function pitido(f0, f1, dur, tipo = 'sine', vol = 0.15, retraso = 0){
  const c = audioListo();
  if (!c) return;
  const v = volumen(vol);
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
  marcarSonando(retraso, dur);
}

// Una "vocal" sintética (como "oooh" o "aaah").
//   tonos  = alturas de la voz en Hz, repartidas a lo largo de la duración
//   formas = forma de la boca en cada punto: [F1, F2]; cambiarla cambia la vocal
function vocal(retraso, dur, tonos, formas, vol = 0.12){
  const c = audioListo();
  if (!c) return;
  const v = volumen(vol);
  const t = c.currentTime + retraso;
  const n = tonos.length - 1;
  const fuente = c.createOscillator();
  fuente.type = 'sawtooth';
  tonos.forEach((f, i) => {
    if (i === 0) fuente.frequency.setValueAtTime(f, t);
    else fuente.frequency.linearRampToValueAtTime(f, t + dur * i / n);
  });
  const lfo = c.createOscillator();            // vibrato suave, como una voz viva
  lfo.frequency.value = 5.5;
  const lfoVol = c.createGain();
  lfoVol.gain.value = 3;
  lfo.connect(lfoVol);
  lfoVol.connect(fuente.frequency);
  const salida = c.createGain();
  salida.gain.setValueAtTime(0.0001, t);
  salida.gain.exponentialRampToValueAtTime(v, t + Math.min(0.2, dur / 3));
  salida.gain.setValueAtTime(v, t + dur * 0.6);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const m = formas.length - 1;
  [4, 2.5].forEach((ganancia, k) => {          // dos "resonancias" de la boca
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.Q.value = 4;
    formas.forEach((forma, i) => {
      if (i === 0) f.frequency.setValueAtTime(forma[k], t);
      else f.frequency.linearRampToValueAtTime(forma[k], t + dur * i / m);
    });
    const g = c.createGain();
    g.gain.value = ganancia;
    fuente.connect(f);
    f.connect(g);
    g.connect(salida);
  });
  salida.connect(c.destination);
  fuente.start(t);
  lfo.start(t);
  fuente.stop(t + dur + 0.05);
  lfo.stop(t + dur + 0.05);
  marcarSonando(retraso, dur);
}

// Soplido de aire (para el final del bostezo)
function aire(retraso, dur, vol = 0.05){
  const c = audioListo();
  if (!c) return;
  const t = c.currentTime + retraso;
  const buf = c.createBuffer(1, Math.ceil(c.sampleRate * dur), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const fuente = c.createBufferSource();
  fuente.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = 1500;
  f.Q.value = 0.8;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volumen(vol), t + dur * 0.3);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  fuente.connect(f);
  f.connect(g);
  g.connect(c.destination);
  fuente.start(t);
  marcarSonando(retraso, dur);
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
  intriga: { cada: 1800, tocar(){              // "Ummmm...?" (la voz sube al final)
    vocal(0, 1.3, [150, 140, 155, 195], [[270, 900], [270, 900]], 0.13);
  }},
  sueno: { cada: 3000, tocar(){                // bostezo: "aaaah" que sube y luego se deshace
    vocal(0, 1.0, [160, 210, 270], [[350, 800], [800, 1200]], 0.12);    // inhala, abre la boca
    vocal(1.0, 1.4, [270, 190, 110], [[800, 1200], [500, 900]], 0.12);  // exhala
    aire(1.5, 0.9, 0.05);
  }},
};

// "Ohhh... Ahhh" al terminar de despertar
function sonidoDespertar(){
  vocal(0, 1.0, [200, 235, 250], [[380, 800], [450, 850], [450, 850]], 0.13);   // Ohhh
  vocal(1.1, 1.3, [260, 235, 185], [[700, 1150], [800, 1250], [700, 1150]], 0.13); // Ahhh
}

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

// Para saber cuándo está despertando
const despertarSinSonido = despertar;
despertar = async function(){
  despertando = true;
  try { await despertarSinSonido(); } finally { despertando = false; }
};

// Cuando la emoción CAMBIA: se corta el sonido anterior y empieza el nuevo
const setSinSonido = set;
set = function(e){
  const antes = emo;
  setSinSonido(e);
  if (e === antes) return;
  pararCiclo();
  if (!sonidosActivos) return;
  if (e === 'neutral' && despertando) sonidoDespertar();   // los ojos terminan de abrirse
  else if (SONIDOS[e]) ciclo(e);
};

// Que el micrófono ignore lo que suena justo durante un sonido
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
