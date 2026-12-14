// ===== OJOS: pupilas, brillo, mirada tierna y ojos de gatito =====
// Archivo independiente: no cambia ningún otro archivo. Agrega una pupila (con brillo) dentro de cada ojo
// y se activa o se apaga desde el panel (sección Estilo) o con la voz. Si quitas la línea <script> de
// ojos.js en index.html, Rocky vuelve a tener los ojos de siempre.
//
// Estados (el botón del panel los recorre en este orden):
//   sin pupilas · pupilas azules · pupilas negras · mirada tierna · ojos de gatito
//
// Por voz (cuando está atento):
//   "pupilas azules" / "pupilas negras" / "sin pupilas"   -> se quedan (se guardan en este celular)
//   "mirada tierna" / "ojitos tiernos"                    -> unos segundos y vuelve a lo anterior
//   "haz ojos de gatito" / "ponte como un gatito"         -> unos segundos y vuelve a lo anterior
(() => {
  const CLAVE = 'rocky_ojos';
  const SEG_TEMPORAL = 8;                    // cuánto dura "mirada tierna" o "gatito" pedidos por voz
  const face = document.getElementById('face');
  const ojosEl = document.getElementById('eyes');
  if (!face || !ojosEl) return;

  const ESTADOS = {
    off:    { modo: null,     color: 'azul',  etiqueta: 'ojos: sin pupilas' },
    azul:   { modo: 'normal', color: 'azul',  etiqueta: 'ojos: pupilas azules' },
    negra:  { modo: 'normal', color: 'negra', etiqueta: 'ojos: pupilas negras' },
    tierna: { modo: 'tierna', color: 'azul',  etiqueta: 'ojos: mirada tierna' },
    gato:   { modo: 'gato',   color: 'negra', etiqueta: 'ojos: de gatito' },
  };
  const ORDEN = ['off', 'azul', 'negra', 'tierna', 'gato'];

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #face{--pup1:#06194d;--pup2:#1a52b8}
    #face[data-pcolor=negra]{--pup1:#000;--pup2:#171b26}
    #face[data-pcolor=azul][data-e=enojo]{--pup1:#3a0612;--pup2:#7a1226}

    .ojoP{position:absolute;left:50%;top:var(--py,48%);width:var(--pw,44%);height:var(--ph,33%);
      translate:calc(-50% + var(--pdx,0vmin)) calc(-50% + var(--pdy,0vmin));
      opacity:0;pointer-events:none;transition:opacity .35s,width .45s,height .45s,translate .22s ease-out}
    #face[data-pupila] .ojoP{opacity:1}
    .ojoP .pup{position:absolute;inset:0;border-radius:50%;
      background:radial-gradient(circle at 50% 36%,var(--pup2) 0,var(--pup1) 74%)}
    .ojoP .br1,.ojoP .br2{position:absolute;border-radius:50%;background:#fff}
    .ojoP .br1{left:20%;top:15%;width:calc(var(--w) * var(--b1,.085));height:calc(var(--w) * var(--b1,.085));opacity:.95}
    .ojoP .br2{right:17%;bottom:19%;width:calc(var(--w) * var(--b2,.04));height:calc(var(--w) * var(--b2,.04));opacity:.7}

    /* Con los párpados de la alegría subidos, la pupila queda un poco más arriba */
    #face[data-e=alegria],#face[data-e=emocionado]{--py:42%}

    /* Pupilas normales */
    #face[data-pupila=normal]{--pw:50%;--ph:37.5%;--b1:.09;--b2:.042}
    #face[data-pupila=normal][data-e=asustado]{--pw:17%;--ph:13%}          /* ojo enorme y pupila diminuta */

    /* Mirada tierna: pupila muy dilatada, brillos grandes y un pulso suave */
    #face[data-pupila=tierna]{--pw:70%;--ph:52%;--py:50%;--b1:.13;--b2:.07}
    #face[data-pupila=tierna] .pup{animation:pupTierna 2.6s ease-in-out infinite}
    @keyframes pupTierna{0%,100%{transform:scale(1)}50%{transform:scale(.92)}}

    /* Ojos de gatito: pupila alargada, vertical */
    #face[data-pupila=gato]{--pw:19%;--ph:84%;--py:50%;--b1:.055}
    #face[data-pupila=gato] .br1{left:50%;top:12%;translate:-50% 0}
    #face[data-pupila=gato] .br2{display:none}

    /* El enamorado ya tiene su corazón dentro del ojo */
    #face[data-e=enamorado] .ojoP{opacity:0 !important}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas dentro de cada ojo (debajo de los párpados) ----------
  document.querySelectorAll('.eye').forEach(ojo => {
    const p = document.createElement('div');
    p.className = 'ojoP';
    p.innerHTML = '<i class="pup"></i><i class="br1"></i><i class="br2"></i>';
    ojo.insertBefore(p, ojo.firstChild);
  });

  // ---------- La pupila acompaña la mirada ----------
  // Cuando los ojos miran a un lado (gestos.js, la mariposa, el conejito...), la pupila se corre un poco más
  // dentro del ojo, y eso da la sensación de que de verdad mira.
  const num = v => parseFloat(v) || 0;
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  function mirada() {
    const t = (ojosEl.style.translate || '').split(/\s+/);
    const x = num(ojosEl.style.getPropertyValue('--lx')) + num(t[0]);
    const y = num(ojosEl.style.getPropertyValue('--ly')) + num(t[1]);
    face.style.setProperty('--pdx', limitar(x * 0.42, -3.5, 3.5).toFixed(2) + 'vmin');
    face.style.setProperty('--pdy', limitar(y * 0.55, -4.5, 4.5).toFixed(2) + 'vmin');
  }
  new MutationObserver(mirada).observe(ojosEl, { attributes: true, attributeFilter: ['style'] });
  mirada();

  // ---------- Estado ----------
  let base = 'azul';                         // por defecto: pupilas azules
  try { const g = localStorage.getItem(CLAVE); if (ESTADOS[g]) base = g; } catch (e) {}
  let temporal = null, tTemporal = null;
  let boton = null;

  function mostrar() {
    const e = ESTADOS[temporal || base];
    if (e.modo) face.dataset.pupila = e.modo; else delete face.dataset.pupila;
    face.dataset.pcolor = e.color;
    if (boton) boton.textContent = ESTADOS[base].etiqueta;
  }
  function fijar(id) {                       // cambio permanente (se recuerda en este celular)
    if (!ESTADOS[id]) return;
    base = id; temporal = null; clearTimeout(tTemporal);
    try { localStorage.setItem(CLAVE, id); } catch (e) {}
    mostrar();
  }
  function pasajero(id, seg) {               // cambio por unos segundos; luego vuelve a lo anterior
    temporal = id; clearTimeout(tTemporal);
    tTemporal = setTimeout(() => { temporal = null; mostrar(); }, (seg || SEG_TEMPORAL) * 1000);
    mostrar();
  }
  mostrar();

  // ---------- Botón en el panel (sección Estilo) ----------
  if (window.panel && window.panel.agregar) {
    boton = window.panel.agregar('Estilo', ESTADOS[base].etiqueta, () => {
      fijar(ORDEN[(ORDEN.indexOf(base) + 1) % ORDEN.length]);
    });
  }

  // ---------- Voz ----------
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const oyoSinOjos = oyo;
  oyo = function (texto) {
    try {
      if (atento) {
        const t = norm(texto);
        let hecho = true;
        if (/\b(sin pupilas|quita(?:te)? las pupilas|quitale las pupilas|ojos sin pupilas)\b/.test(t)) fijar('off');
        else if (/\bpupilas negras\b/.test(t)) fijar('negra');
        else if (/\bpupilas (azules|normales)\b|\bponte pupilas\b|\bponle pupilas\b/.test(t)) fijar('azul');
        else if (/\b(mirada tierna|ojitos tiernos|ojos tiernos|carita tierna|ojos de cachorro|ojitos de cachorro)\b/.test(t)) pasajero('tierna');
        else if (/\b(ojos|ojitos) de gat[oa]s?\b|\b(haz|hazte|ponte|pon)\b.*\bgat(o|ito|a|ita)\b|\bcomo (un |una )?gat(o|ito|a|ita)\b/.test(t)) pasajero('gato');
        else hecho = false;
        if (hecho) { try { atender(); } catch (e) {} return; }
      }
    } catch (e) { console.error('ojos.js:', e); }
    oyoSinOjos(texto);
  };

  window.ojos = { fijar, pasajero, estados: ORDEN };
})();
