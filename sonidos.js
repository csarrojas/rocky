// ===== SONIDOS: todo el audio (sintetizado, sin archivos) =====
// Ronquido al dormir y los sonidos de alegría, enojo y tristeza.

// ──────────────────────────────────────────────────────────────────────────
// 1) Ronquido al dormir
// (antes: sueno.js, parte de audio)
// ──────────────────────────────────────────────────────────────────────────
let ctxAudio, filtro, envolvente, ronqTimer, quiereRonquidos = false;

// Ronquido sintético (sin archivos de audio): ruido grave con vibración
function prepararRonquido(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctxAudio = ctxAudio || new AC();            // si otro sonido ya creó el audio, se reutiliza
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
  if (window.splashActivo || document.hidden || !sonidosActivos || (window.relojNoche && window.relojNoche.activo())) return;   // no ronca en la presentación inicial, con la app en segundo plano ni con "sin sonidos"
  quiereRonquidos = true;
  try {
    if (!ctxAudio || !envolvente) prepararRonquido();   // también si el audio existía pero sin el ronquido preparado
    if (!ctxAudio || !envolvente) return;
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


// ──────────────────────────────────────────────────────────────────────────
// 2) Sonidos de las emociones
// (antes: sonidos.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Sonidos para cada estado de ánimo (sintetizados, sin archivos de audio) =====

const SONIDO_DURA = 1500;        // cuánto suena mientras se muestra la emoción (milisegundos)
const SONIDO_PAUSA = 5000;       // pausa antes de repetir (milisegundos)
const VOLUMEN_AL_HABLAR = 0.3;   // volumen mientras el personaje habla (0 = silencio, 1 = normal)

let sonidosActivos = true;
let sonandoHasta = 0;            // para que el micrófono no escuche los sonidos
let cicloTimers = [];
let despertando = false;

function audioListo(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if (document.hidden) return null;           // con la app en segundo plano o la pantalla apagada no suena nada
  if (!ctxAudio && AC) ctxAudio = new AC();   // el ronquido (arriba) crea el audio; si no, se crea aquí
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
  if (SONIDOS[e]) ciclo(e);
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
  if (!sonidosActivos) pararRonquido();                  // "sin sonidos" también calla el ronquido
  else if (emo === 'dormir') empezarRonquido();
  else if (SONIDOS[emo]) ciclo(emo);
  showBar();
};
bar.appendChild(sndBtn);

// Al esconder la app o apagar la pantalla se calla todo; al volver, retoma lo que corresponda
document.addEventListener('visibilitychange', () => {
  if (!ctxAudio) return;
  if (document.hidden) {
    pararRonquido();
    pararCiclo();
    ctxAudio.suspend();
  } else {
    ctxAudio.resume();
    if (!sonidosActivos) return;
    if (emo === 'dormir') empezarRonquido();
    else if (SONIDOS[emo]) ciclo(emo);
  }
});


// ──────────────────────────────────────────────────────────────────────────
// 3) Estado inicial: dormido
// (antes: sueno.js, final)
// ──────────────────────────────────────────────────────────────────────────
set(typeof estadoInicial === 'function' ? estadoInicial() : 'dormir');   // dormido o despierto según la hora
