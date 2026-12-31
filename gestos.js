// ===== GESTOS: lo que haces con el dedo sobre la pantalla =====
// Por ahora: abrirle un ojo con dos dedos mientras duerme. Aquí irán frotar, golpes, etc.

// ──────────────────────────────────────────────────────────────────────────
// 1) Abrirle un ojo con dos dedos mientras duerme
// (antes: abrir.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Abrirle los ojos con dos dedos mientras duerme (sin despertarlo) =====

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
    setTimeout(() => face.classList.remove('cerrando'), 600);
  }, 0);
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


// ──────────────────────────────────────────────────────────────────────────
// 2) Gestos con un dedo (toques, golpes, frotar, mantener) y sacudir el teléfono
// ──────────────────────────────────────────────────────────────────────────
// El personaje reacciona solo a lo que haces en la pantalla. Las reglas están en la tabla
// de abajo: cambia una emoción o un tiempo y listo. Todas las reacciones son pasajeras:
// después vuelve a como estaba.
{
  // ===== TABLA DE REACCIONES (edita aquí) =====
  const GESTOS = {
    toqueDoble:   { emocion: 'sorprendido', segundos: 2 },    // 2 toques seguidos
    golpes:       { emocion: 'enojo',       segundos: 5 },    // 3 o más toques rápidos
    harto:        { emocion: 'enojo',       segundos: 9 },    // 7 o más toques rápidos
    frotar:       { emocion: 'alegria',     segundos: 1.6 },  // frotar con un dedo (se renueva mientras sigues)
    emocionado:   { emocion: 'emocionado',  segundos: 1.6 },  // frotar más de EMOCION_TRAS segundos
    caricia:      { emocion: 'enamorado',   segundos: 1.6 },  // si sigues frotando más de CARICIA_TRAS segundos
    adormilado:   { emocion: 'sueno' },                       // dedo quieto sobre la pantalla
    sacudida:     { emocion: 'asustado',    segundos: 3 },    // sacudir el teléfono
  };
  const ALEGRIA_TRAS = 1.5;          // segundos frotando para que se alegre
  const EMOCION_TRAS = 3.5;          // segundos frotando para que se emocione
  const CARICIA_TRAS = 6;          // segundos frotando para que se enamore
  const ADORMILADO_TRAS = 1.1;     // segundos con el dedo quieto para que se ponga adormilado
  const DORMIR_TRAS = 5;           // segundos con el dedo quieto para que se duerma
  const ABURRIDO_TRAS = 120;       // segundos sin que nadie le haga caso para que se aburra
  const DORMIR_SOLO_TRAS = 300;    // segundos sin que nadie le haga caso para que se duerma
  // Toques mientras DUERME (se cuentan como una serie de toques seguidos):
  //   1 toque = no pasa nada | 2 = abre un ojo hasta la mitad | 3 = despierta normal | 4 o más = se enoja
  const PAUSA_SERIE = 0.6;         // segundos sin tocar para dar por terminada la serie de toques
  const MITAD_SEGUNDOS = 2.5;      // cuánto se queda el ojo medio abierto antes de volver a cerrarse
  const UMBRAL_SACUDIDA = 18;      // qué tan fuerte hay que sacudir el teléfono (más alto = más fuerte)

  // Durante estas escenas el personaje no reacciona a los gestos (para no estropearlas)
  const ESCENAS = ['cumpleanos', 'navidad', 'halloween', 'campanas', 'mariposa', 'conejito'];
  const SIGUE = ['mariposa', 'conejito'];    // estas escenas mueven los ojos solas
  const IGNORAR = '#engranaje,#recursos,#panelReloj,#panelTemp,button,input,summary,details,select';

  const ojos = document.getElementById('eyes');
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const libre = () => !ESCENAS.includes(emo);

  // ---------- Reaccionar y volver a como estaba ----------
  let base = null, tReaccion = null, reaccionActual = null;
  const reaccionar = (emocion, segundos) => {
    if (!libre()) return;                                                      // en una escena (clima, fiesta...) no reacciona
    if (reaccionActual === null) base = emo === 'dormir' ? 'neutral' : emo;   // si estaba dormido, se queda despierto
    reaccionActual = emocion;
    window.enReaccion = true;                                                   // los climas saben que es solo una reacción
    if (emo !== emocion) set(emocion);
    window.enReaccion = false;
    clearTimeout(tReaccion);
    tReaccion = setTimeout(() => {
      window.enReaccion = true;
      if (emo === emocion) set(base);
      window.enReaccion = false;
      reaccionActual = null;
    }, segundos * 1000);
  };

  // ---------- Que nunca se quede en una emoción de aburrimiento si alguien le hace caso ----------
  let ultima = Date.now(), porAburrimiento = false;
  const actividad = () => {
    ultima = Date.now();
    if (porAburrimiento && emo === 'aburrido') set('neutral');
    porAburrimiento = false;
  };
  setInterval(() => {
    const seg = (Date.now() - ultima) / 1000;
    const vez = Math.floor(seg / (ABURRIDO_TRAS / 3));
    if (emo === 'neutral' && (vez === 1 || vez === 2) && window.relojVisto !== ultima + ':' + vez) { window.relojVisto = ultima + ':' + vez; window.rockyReloj?.(3000); }
    if (emo === 'neutral' && seg > ABURRIDO_TRAS) { porAburrimiento = true; set('aburrido'); }
    else if (emo === 'aburrido' && porAburrimiento && seg > DORMIR_SOLO_TRAS) { porAburrimiento = false; set('dormir'); }
  }, 5000);
  const oyoSinInactividad = oyo;            // hablarle también cuenta como hacerle caso
  oyo = function(texto){ actividad(); oyoSinInactividad(texto); };

  // ---------- Los ojos miran hacia donde tocas ----------
  let tMirada = null;
  const soltarMirada = () => { if (!SIGUE.includes(emo)) ojos.style.translate = ''; };
  const mirarHacia = (x, y, ms) => {
    if (SIGUE.includes(emo) || emo === 'dormir' || !libre()) return;
    ojos.style.translate = (limitar((x - innerWidth / 2) / (innerWidth / 2), -1, 1) * 9).toFixed(2) + 'vmin ' +
                           (limitar((y - innerHeight / 2) / (innerHeight / 2), -1, 1) * 5).toFixed(2) + 'vmin';
    clearTimeout(tMirada);
    if (ms) tMirada = setTimeout(soltarMirada, ms);
  };

  // ---------- Un dedo apoyado ----------
  let p = null, dedos = 0, tMant1 = null, tMant2 = null, frotaDesde = 0, ultimaFrota = 0;
  const toques = [];
  const MIN_TRAMO = 30;                       // un "vaivén" necesita al menos 30 píxeles de recorrido

  const cancelarMantener = () => { clearTimeout(tMant1); clearTimeout(tMant2); };
  const iniciarMantener = () => {
    cancelarMantener();
    tMant1 = setTimeout(() => {
      if (p && p.mov <= 18 && libre() && emo !== 'dormir') { p.mantenido = true; reaccionar(GESTOS.adormilado.emocion, 600); }
    }, ADORMILADO_TRAS * 1000);
    tMant2 = setTimeout(() => {
      if (p && p.mantenido && emo === GESTOS.adormilado.emocion) { clearTimeout(tReaccion); reaccionActual = null; set('dormir'); }
    }, DORMIR_TRAS * 1000);
  };

  document.addEventListener('pointerdown', e => {
    actividad();
    dedos++;
    if (dedos > 1) { p = null; cancelarMantener(); return; }              // dos dedos: lo maneja la parte de abrir el ojo
    if (e.target.closest && e.target.closest(IGNORAR)) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    p = { id: e.pointerId, x0: e.clientX, y0: e.clientY, t0: Date.now(), x: e.clientX, y: e.clientY,
          mov: 0, sigX: 0, sigY: 0, segX: 0, segY: 0, reversos: [], frotando: false, mantenido: false };
    mirarHacia(e.clientX, e.clientY);
    iniciarMantener();
  });

  document.addEventListener('pointermove', e => {
    if (!p || e.pointerId !== p.id) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX;
    p.y = e.clientY;
    p.mov = Math.max(p.mov, Math.hypot(p.x - p.x0, p.y - p.y0));
    mirarHacia(p.x, p.y);
    if (p.mov > 18) cancelarMantener();                                   // ya no está quieto
    // Cada cambio de sentido (con un tramo mínimo) cuenta como un vaivén
    [['X', dx], ['Y', dy]].forEach(([ej, d]) => {
      if (Math.abs(d) < 1.5) return;
      const s = Math.sign(d);
      if (p['sig' + ej] === 0) p['sig' + ej] = s;
      if (s === p['sig' + ej]) p['seg' + ej] += Math.abs(d);
      else {
        if (p['seg' + ej] >= MIN_TRAMO) p.reversos.push(Date.now());
        p['sig' + ej] = s;
        p['seg' + ej] = Math.abs(d);
      }
    });
    const ahora = Date.now();
    p.reversos = p.reversos.filter(t => ahora - t < 1500);
    if (p.reversos.length >= 3 && libre() && emo !== 'dormir') {           // frotando
      cancelarMantener();
      if (!p.frotando || ahora - ultimaFrota > 2000) frotaDesde = ahora;
      p.frotando = true;
      ultimaFrota = ahora;
      const seg = (ahora - frotaDesde) / 1000;
      const g = seg >= CARICIA_TRAS ? GESTOS.caricia : seg >= EMOCION_TRAS ? GESTOS.emocionado : seg >= ALEGRIA_TRAS ? GESTOS.frotar : null;
      if (g) reaccionar(g.emocion, g.segundos);
    }
  });

  // ---------- Toques mientras duerme ----------
  let serie = 0, tSerie = null, tMitad = null, serieX = 0;
  const ojoCercano = x => ojosEls.reduce((mejor, o) => {
    const r = o.getBoundingClientRect();
    const d = Math.abs(x - (r.left + r.width / 2));
    return !mejor || d < mejor.d ? { o, d } : mejor;
  }, null).o;
  const abrirMitad = x => {
    const o = ojoCercano(x);
    clearTimeout(cierraTimer);
    clearTimeout(tMitad);
    face.classList.remove('cerrando');
    abrirOjo(o, 0.5);                                   // el ojo más cercano al toque se entreabre
    tMitad = setTimeout(() => {
      if (emo !== 'dormir') return;
      face.classList.add('cerrando');                   // y se vuelve a cerrar despacio
      abrirOjo(o, 0);
      setTimeout(() => face.classList.remove('cerrando'), 1700);
    }, MITAD_SEGUNDOS * 1000);
  };
  const cerrarSerie = () => {
    const n = serie;
    serie = 0;
    if (emo !== 'dormir' || busy) return;               // ya no está dormido: no se hace nada
    if (n >= 7) reaccionar(GESTOS.harto.emocion, GESTOS.harto.segundos);
    else if (n >= 4) reaccionar(GESTOS.golpes.emocion, GESTOS.golpes.segundos);
    else if (n === 3) despertar();                      // despierta de manera normal
    else if (n === 2) abrirMitad(serieX);
  };
  const toqueDormido = x => {
    serie++;
    serieX = x;
    clearTimeout(tSerie);
    tSerie = setTimeout(cerrarSerie, PAUSA_SERIE * 1000);
  };

  const registrarToque = (x, y) => {
    if (emo === 'dormir' && !busy) { toqueDormido(x); return; }   // dormido: tiene sus propias reglas
    const ahora = Date.now();
    toques.push(ahora);
    while (toques.length && ahora - toques[0] > 1600) toques.shift();
    const n = toques.length;
    if (n >= 7) reaccionar(GESTOS.harto.emocion, GESTOS.harto.segundos);               // también despierta si dormía
    else if (n >= 3) reaccionar(GESTOS.golpes.emocion, GESTOS.golpes.segundos);
    else if (libre() && emo !== 'dormir') {
      if (n === 2) reaccionar(GESTOS.toqueDoble.emocion, GESTOS.toqueDoble.segundos);
      else mirarHacia(x, y, 1200);
    }
  };

  const soltar = e => {
    if (dedos > 0) dedos--;
    if (!p || e.pointerId !== p.id) return;
    cancelarMantener();
    const q = p;
    p = null;
    soltarMirada();
    if (q.mantenido && reaccionActual === GESTOS.adormilado.emocion) reaccionar(GESTOS.adormilado.emocion, 0.8);   // se le pasa el sueño
    if (Date.now() - q.t0 < 320 && q.mov < 18 && !q.frotando && !q.mantenido) registrarToque(q.x, q.y);
  };
  document.addEventListener('pointerup', soltar);
  document.addEventListener('pointercancel', e => { if (dedos > 0) dedos--; if (p && e.pointerId === p.id) { cancelarMantener(); p = null; soltarMirada(); } });
  document.addEventListener('contextmenu', e => e.preventDefault());   // que mantener presionado no abra menús del navegador

  // La primera vez que se toca la pantalla se permite el sonido y se mantiene la pantalla encendida
  document.addEventListener('pointerup', () => {
    if (typeof ctxAudio !== 'undefined' && ctxAudio && ctxAudio.state !== 'running') ctxAudio.resume();
    if (typeof keepAwake === 'function') keepAwake();
  }, { once: true });

  // ---------- Sacudir el teléfono ----------
  let picos = [];
  window.addEventListener('devicemotion', e => {
    const a = e.accelerationIncludingGravity;
    if (!a) return;
    const fuerza = Math.abs(Math.hypot(a.x || 0, a.y || 0, a.z || 0) - 9.81);
    if (fuerza < UMBRAL_SACUDIDA) return;
    const t = Date.now();
    if (!picos.length || t - picos[picos.length - 1] > 120) picos.push(t);
    picos = picos.filter(x => t - x < 900);
    if (picos.length >= 4 && libre()) {          // varios golpes de movimiento seguidos = sacudida (también despierta)
      picos = [];
      actividad();
      reaccionar(GESTOS.sacudida.emocion, GESTOS.sacudida.segundos);
    }
  });
}
