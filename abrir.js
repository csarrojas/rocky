// ===== Abrirle los ojos con dos dedos mientras duerme (sin despertarlo) =====
// Se carga DESPUÉS de sueno.js (puede ir al final, tras gestos.js)

const SE_QUEDAN_ABIERTOS = false;   // true = el ojo queda abierto hasta pulsar ☀️ despertar

const ojosEls = [...document.querySelectorAll('.eye')];
let ojoActivo = null, dist0 = 0, alto = 1, progreso = 0, cierraTimer;

const estiloAbrir = document.createElement('style');
estiloAbrir.textContent =
  'html,body{touch-action:none}' +                          // evita que el pellizco haga zoom en la página
  '.abriendo .lid{transition:transform .08s linear}' +      // sigue a los dedos
  '.cerrando .lid{transition:transform 1.6s ease-in-out}';  // se vuelve a cerrar despacio
document.head.appendChild(estiloAbrir);

function distancia(t){
  return Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
}

// Qué ojo está más cerca de los dos dedos
function ojoBajoDedos(t){
  const mx = (t[0].clientX + t[1].clientX) / 2;
  const my = (t[0].clientY + t[1].clientY) / 2;
  let mejor = null, mejorD = Infinity;
  ojosEls.forEach(o => {
    const r = o.getBoundingClientRect();
    const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
    if (d < r.height && d < mejorD) { mejor = o; mejorD = d; }
  });
  return mejor;
}

// p va de 0 (cerrado) a 1 (abierto del todo)
function abrirOjo(o, p){
  o.style.setProperty('--tt', (-105 * p) + '%');
  o.style.setProperty('--bt', (45 + 60 * p) + '%');
  o.style.opacity = 0.45 + 0.5 * p;
}

function limpiarOjos(){
  ojosEls.forEach(o => {
    o.style.removeProperty('--tt');
    o.style.removeProperty('--bt');
    o.style.removeProperty('opacity');
  });
}

document.addEventListener('touchstart', e => {
  if (emo !== 'dormir' || busy || e.touches.length !== 2) return;
  const o = ojoBajoDedos(e.touches);
  if (!o) return;
  clearTimeout(cierraTimer);
  face.classList.remove('cerrando');
  face.classList.add('abriendo');
  ojoActivo = o;
  dist0 = distancia(e.touches);
  alto = o.getBoundingClientRect().height * 0.9;   // cuánto hay que separar los dedos para abrir del todo
  progreso = 0;
}, { passive: false });

document.addEventListener('touchmove', e => {
  if (!ojoActivo || e.touches.length < 2) return;
  e.preventDefault();
  progreso = Math.max(0, Math.min(1, (distancia(e.touches) - dist0) / alto));
  abrirOjo(ojoActivo, progreso);
}, { passive: false });

function soltar(e){
  if (!ojoActivo || e.touches.length >= 2) return;
  const o = ojoActivo;
  ojoActivo = null;
  face.classList.remove('abriendo');
  if (SE_QUEDAN_ABIERTOS) return;
  // espera un momento y vuelve a cerrar el ojo, despacio
  cierraTimer = setTimeout(() => {
    if (emo !== 'dormir') return;
    face.classList.add('cerrando');
    abrirOjo(o, 0);
    setTimeout(() => face.classList.remove('cerrando'), 1700);
  }, 1200);
}
['touchend', 'touchcancel'].forEach(ev => document.addEventListener(ev, soltar));

// Al despertar (o cambiar de emoción) se limpia todo y el despertar sigue su curso normal
const setSinOjos = set;
set = function(e){
  if (e !== 'dormir') {
    clearTimeout(cierraTimer);
    ojoActivo = null;
    face.classList.remove('abriendo', 'cerrando');
    limpiarOjos();
  }
  setSinOjos(e);
};
