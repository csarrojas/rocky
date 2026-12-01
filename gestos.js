// ===== Gestos extra: parpadeo doble, alegría expresiva y filtro de eco =====
// Este archivo se carga DESPUÉS de voz.js y sueno.js

// --- 1) Parpadeo doble de vez en cuando ---
const parpadeoSimple = blink;
blink = function(){
  parpadeoSimple();
  // 1 de cada 3 veces parpadea otra vez enseguida
  if (Math.random() < 0.33) {
    setTimeout(() => { if (emo !== 'dormir') parpadeoSimple(); }, 300);
  }
};

// --- 2) Alegría más marcada: ojos en arco "^ ^", más brillo y saltitos ---
const estiloGestos = document.createElement('style');
estiloGestos.textContent =
  '[data-e=alegria]{--bt:12%}' +                       // el párpado inferior sube mucho: ojos en arco
  '[data-e=alegria] .eye{box-shadow:0 0 11vmin var(--eye)}' +
  '[data-e=alegria] #eyes{animation:saltito .6s ease-in-out infinite}' +
  '@keyframes saltito{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2vmin)}}';
document.head.appendChild(estiloGestos);

// --- 3) Que no se escuche a sí mismo (evita el "Dijiste..." justo después del saludo) ---
let ultimoDicho = '', ultimoDichoHora = 0;
const limpiar = s => s.toLowerCase().replace(/[¿?¡!.,]/g, '').trim();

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
