// ===== ETAPA 3: voz (escuchar "Hola" y hablar en español) =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let rec, escuchando = false, hablando = false, atento = false, atentoTimer;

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
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(texto);
  const voces = speechSynthesis.getVoices();
  const voz = voces.find(v => /^es[-_](419|US|MX|PE)/i.test(v.lang)) || voces.find(v => /^es/i.test(v.lang));
  if (voz) { u.voice = voz; u.lang = voz.lang; } else { u.lang = 'es-419'; }
  u.onend = u.onerror = () => {
    setTimeout(() => { hablando = false; }, 700); // evita que se oiga a sí mismo
    if (despues) despues();
  };
  speechSynthesis.speak(u);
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
    oyo(r[0].transcript.trim());
  };
  rec.onend = () => { if (escuchando) setTimeout(() => { try { rec.start(); } catch (e) {} }, 300); };
  rec.onerror = ev => {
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
