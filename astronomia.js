// Astronomía para Rocky: mapa del cielo según tu ciudad y la hora.
// Panel ⚙ (Estudio) o voz: "abre astronomía". Por voz: "salir".
(() => {
// [nombre, estrellas [ascensión recta (h), declinación (°)], líneas, explicación]
const C = [
["Orión",[[5.92,7.4],[5.42,6.3],[5.68,-1.9],[5.6,-1.2],[5.53,-.3],[5.8,-9.7],[5.24,-8.2]],"0-2 1-4 2-3 3-4 2-5 4-6 0-1","El cazador. Tres estrellas en fila forman su cinturón. Betelgeuse es rojiza y Rigel azulada."],
["Can Mayor",[[6.75,-16.7],[6.38,-18],[7.14,-26.4],[6.98,-29],[7.4,-29.3]],"0-1 0-2 2-3 2-4","El perro de Orión. Tiene a Sirio, la estrella más brillante del cielo nocturno."],
["Can Menor",[[7.66,5.2],[7.45,8.3]],"0-1","El perro pequeño. Su estrella principal es Proción."],
["Tauro",[[4.6,16.5],[4.33,15.6],[4.48,19.2],[5.44,28.6],[5.63,21.1]],"1-0 1-2 2-3 0-4","El toro. Aldebarán es su ojo rojizo. Allí también están las Pléyades."],
["Géminis",[[7.58,31.9],[7.76,28],[6.73,25.1],[6.38,22.5],[7.34,22],[6.63,16.4]],"0-2 2-3 1-4 4-5 0-1","Los gemelos Cástor y Pólux, que dan nombre a sus dos estrellas principales."],
["Auriga",[[5.28,46],[6,44.9],[6,37.2],[5.44,28.6],[4.95,33.2]],"0-1 1-2 2-3 3-4 4-0","El cochero. Capella es una de las estrellas más brillantes."],
["Leo",[[10.14,12],[10.33,19.8],[10.28,23.4],[9.76,23.8],[11.24,20.5],[11.82,14.6],[11.24,15.4]],"0-1 1-2 2-3 1-4 4-5 5-6 6-0","El león. Su cabeza parece un signo de interrogación al revés y Régulo es su corazón."],
["Virgo",[[13.42,-11.2],[12.69,-1.4],[13.04,11],[12.93,3.4],[11.84,1.8]],"0-1 1-3 3-2 1-4","La doncella. Su estrella Espiga representa una espiga de trigo."],
["Boyero",[[14.26,19.2],[14.75,27],[15.26,33.3],[15.03,40.4],[14.53,38.3],[14.53,30.4]],"0-1 1-2 2-3 3-4 4-5 5-0","El pastor. Arturo es una gigante anaranjada muy brillante."],
["Escorpio",[[16.01,-22.6],[16.49,-26.4],[16.84,-34.3],[16.9,-42.4],[17.62,-43],[17.71,-39],[17.56,-37.1]],"0-1 1-2 2-3 3-4 4-5 5-6","El escorpión. Antares, roja, es su corazón, y la cola se curva como un gancho."],
["Sagitario",[[18.4,-34.4],[18.35,-29.8],[18.47,-25.4],[18.92,-26.3],[19.04,-29.9],[18.1,-30.4]],"5-1 1-2 2-3 3-4 4-0 0-1","El arquero; parece una tetera. Hacia allí está el centro de la Vía Láctea."],
["Cruz del Sur",[[12.44,-63.1],[12.52,-57.1],[12.8,-59.7],[12.25,-58.7]],"0-1 2-3","La constelación más pequeña. En el Perú se la relaciona con la chacana, y ayuda a ubicar el sur."],
["Centauro",[[14.66,-60.8],[14.06,-60.4],[13.66,-53.5],[14.11,-36.4]],"0-1 1-2 2-3","El centauro. Alfa Centauri es el sistema estelar más cercano al Sol."],
["Quilla",[[6.4,-52.7],[8.38,-59.5],[9.22,-69.7],[9.28,-59.3]],"0-1 1-2 1-3","La quilla del barco Argo. Canopus es la segunda estrella más brillante de la noche."],
["Osa Mayor",[[11.06,61.8],[11.03,56.4],[11.9,53.7],[12.26,57],[12.9,56],[13.4,54.9],[13.79,49.3]],"0-1 1-2 2-3 3-0 3-4 4-5 5-6","Contiene el Carro. Dos de sus estrellas señalan hacia la estrella Polar."],
["Casiopea",[[.15,59.2],[.68,56.5],[.95,60.7],[1.43,60.2],[1.9,63.7]],"0-1 1-2 2-3 3-4","La reina. Tiene forma de W o de M."],
["Cisne",[[20.69,45.3],[20.37,40.3],[19.51,28],[19.75,45.1],[20.77,34]],"0-1 1-2 3-1 1-4","El cisne, también llamado Cruz del Norte. Deneb es su cola."],
["Lira",[[18.62,38.8],[18.83,33.4],[18.98,32.7],[18.75,37.6]],"0-3 3-1 1-2 2-3","El arpa de Orfeo. Vega es muy brillante y azulada."],
["Águila",[[19.85,8.9],[19.77,10.6],[19.92,6.4],[19.09,13.9],[19.42,3.1]],"1-0 0-2 0-3 0-4","El águila. Altair, con Vega y Deneb, forma el Triángulo de verano."],
["Pegaso",[[23.08,15.2],[23.06,28.1],[.14,29.1],[.22,15.2],[21.74,9.9]],"0-1 1-2 2-3 3-0 0-4","El caballo alado. Destaca por su gran cuadrado de estrellas."]
];
const rad = Math.PI / 180;
let lugar = { nombre: "Lima, Perú", lat: -12.05, lon: -77.04, zona: "America/Lima" };
let horas = 0, puntos = [], elegida = null, panel = null;
try { lugar = JSON.parse(localStorage.getItem("rockyCielo")) || lugar; } catch (e) {}
const decir = t => { if (typeof hablar === "function") hablar(t); };
const $ = s => panel.querySelector(s);

// Altura y dirección de un astro en un momento y lugar
function posicion(ar, dec, ms) {
  const lst = 280.46061837 + 360.98564736629 * (ms / 86400000 + 2440587.5 - 2451545) + lugar.lon;
  const H = (lst - ar * 15) * rad, d = dec * rad, f = lugar.lat * rad;
  const alt = Math.asin(Math.sin(d) * Math.sin(f) + Math.cos(d) * Math.cos(f) * Math.cos(H));
  const az = Math.atan2(-Math.cos(d) * Math.sin(H), Math.sin(d) * Math.cos(f) - Math.cos(d) * Math.cos(H) * Math.sin(f));
  return { alt: alt / rad, az };
}
// Posición aproximada del Sol, para saber si es de día
function alturaSol(ms) {
  const n = ms / 86400000 + 2440587.5 - 2451545;
  const g = (357.53 + .9856 * n) * rad;
  const L = (280.46 + .9856 * n + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) * rad, e = 23.44 * rad;
  return posicion(Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)) / rad / 15, Math.asin(Math.sin(e) * Math.sin(L)) / rad, ms).alt;
}

// ---------- Vista: mirando el cielo junto a Rocky ----------
let mira = 0, alza = 35; // hacia dónde mira (0 = norte) y cuánto levanta la vista
const FONDO = Array.from({ length: 700 }, () => [Math.random() * 6.283, Math.asin(Math.random()) / rad, Math.random() * 1.3 + .4]);

function proyector(W, H) {
  const A = mira * rad, h = alza * rad, F = Math.max(W, H) * .55;
  return (az, alt) => {
    const a = alt * rad;
    const e = Math.cos(a) * Math.sin(az), n = Math.cos(a) * Math.cos(az), z = Math.sin(a);
    const d = e * Math.sin(A) * Math.cos(h) + n * Math.cos(A) * Math.cos(h) + z * Math.sin(h);
    if (d < -.3) return null;
    const x = e * Math.cos(A) - n * Math.sin(A);
    const y = -e * Math.sin(A) * Math.sin(h) - n * Math.cos(A) * Math.sin(h) + z * Math.cos(h);
    const k = 2 * F / (1 + d);
    return { x: W / 2 + k * x, y: H / 2 - k * y };
  };
}

// Rocky mirando el cielo (imagen recortada)
const ROCKY = new Image();
ROCKY.onload = () => dibujar();
ROCKY.src = "rocky-cielo.png";
function rostro(c, W, H) {
  if (!ROCKY.naturalWidth) return;
  const alto = Math.min(H * .34, W * .7), ancho = alto * ROCKY.naturalWidth / ROCKY.naturalHeight;
  c.drawImage(ROCKY, W * .02, H - alto, ancho, alto);
}

function dibujar() {
  if (!panel) return;
  const ms = Date.now() + horas * 3600000, lienzo = $("canvas"), c = lienzo.getContext("2d");
  const W = lienzo.width = innerWidth, H = lienzo.height = innerHeight;
  const P = proyector(W, H);
  const cielo = c.createLinearGradient(0, 0, 0, H);
  cielo.addColorStop(0, "#02040d"); cielo.addColorStop(1, "#142a52");
  c.fillStyle = cielo; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff";
  FONDO.forEach(([az, alt, r]) => { const q = P(az, alt); if (q) { c.globalAlpha = r / 2; c.fillRect(q.x, q.y, r, r); } });
  c.globalAlpha = 1; c.textAlign = "center";
  puntos = [];
  C.forEach(([nombre, estrellas, lineas], k) => {
    const p = estrellas.map(([ar, dec]) => {
      const { alt, az } = posicion(ar, dec, ms), q = P(az, alt);
      return q && alt > 0 ? { ...q, k } : null;
    });
    const sel = k === elegida;
    c.strokeStyle = sel ? "#ffd84d" : "rgba(130,190,255,.55)"; c.lineWidth = sel ? 2.5 : 1.2;
    lineas.split(" ").forEach(l => {
      const [i, j] = l.split("-").map(n => p[n]);
      if (i && j) { c.beginPath(); c.moveTo(i.x, i.y); c.lineTo(j.x, j.y); c.stroke(); }
    });
    const vis = p.filter(Boolean);
    c.fillStyle = "#fff"; c.shadowColor = "#bfe3ff"; c.shadowBlur = 10;
    vis.forEach(q => { c.beginPath(); c.arc(q.x, q.y, 3, 0, 7); c.fill(); puntos.push(q); });
    c.shadowBlur = 0;
    if (vis.length > p.length / 2) {
      c.fillStyle = sel ? "#ffd84d" : "#9bd7ee"; c.font = "15px system-ui";
      c.fillText(nombre, vis.reduce((t, q) => t + q.x, 0) / vis.length, Math.min(...vis.map(q => q.y)) - 10);
    }
  });
  // suelo y horizonte
  const suelo = [];
  for (let g = -110; g <= 110; g += 5) { const q = P((mira + g) * rad, 0); if (q) suelo.push(q); }
  c.fillStyle = "#050b10";
  c.beginPath(); c.moveTo(suelo[0].x, H + 2000);
  suelo.forEach(q => c.lineTo(q.x, q.y));
  c.lineTo(suelo[suelo.length - 1].x, H + 2000); c.fill();
  c.fillStyle = "#ffd84d"; c.font = "bold 18px system-ui";
  [["N", 0], ["E", 90], ["S", 180], ["O", 270]].forEach(([t, g]) => { const q = P(g * rad, 0); if (q) c.fillText(t, q.x, q.y + 20); });
  rostro(c, W, H);
  let hora;
  try { hora = new Date(ms).toLocaleString("es", { timeZone: lugar.zona, dateStyle: "medium", timeStyle: "short" }); }
  catch (e) { hora = new Date(ms).toLocaleString("es"); }
  $("#as-info").textContent = lugar.nombre + " · " + hora;
}

// Si es de día, salta a la próxima noche
function anochecer() {
  horas = 0;
  while (horas < 24 && alturaSol(Date.now() + horas * 3600000) > -8) horas++;
}

function explicar(k) {
  elegida = k;
  $("#as-texto").textContent = C[k][0] + ": " + C[k][3];
  dibujar();
  decir(C[k][0] + ". " + C[k][3]);
}

function cambiar(nuevo) {
  lugar = nuevo; elegida = null;
  anochecer();
  try { localStorage.setItem("rockyCielo", JSON.stringify(lugar)); } catch (e) {}
  if (panel) { $("#as-texto").textContent = "Toca una constelación."; $("#as-horas").value = horas; dibujar(); }
}

async function buscar() {
  const q = $("#as-ciudad").value.trim();
  if (!q) return;
  const [ciudad, pais] = q.split(",").map(x => x.trim().toLowerCase());
  try {
    const r = await fetch("https://geocoding-api.open-meteo.com/v1/search?count=20&language=es&name=" + encodeURIComponent(ciudad));
    const lista = (await r.json()).results || [];
    const g = pais ? lista.find(x => (x.country || "").toLowerCase() === pais) : lista[0];
    if (!g) { $("#as-texto").textContent = "No encontré ese lugar. Escribe: ciudad, país"; return; }
    cambiar({ nombre: g.name + ", " + g.country, lat: g.latitude, lon: g.longitude, zona: g.timezone });
  } catch (e) { $("#as-texto").textContent = "No pude buscar. Revisa tu internet."; }
}

function miUbicacion() {
  navigator.geolocation?.getCurrentPosition(
    p => cambiar({ nombre: "Mi ubicación", lat: p.coords.latitude, lon: p.coords.longitude, zona: Intl.DateTimeFormat().resolvedOptions().timeZone }),
    () => { if (panel) $("#as-texto").textContent = "No pude ver tu ubicación. Escribe tu ciudad."; });
}

function abrir() {
  if (panel) return;
  panel = document.createElement("div");
  panel.id = "astro";
  panel.innerHTML = `<style>
    #astro{position:fixed;inset:0;z-index:40;background:#02040d;color:#e8fbff;font-family:system-ui,sans-serif;text-align:center}
    #astro canvas{position:absolute;inset:0;touch-action:none}
    #astro .arriba,#astro .abajo{position:absolute;left:0;right:0;padding:8px}
    #astro .arriba{top:env(safe-area-inset-top,0px)}
    #astro .abajo{bottom:env(safe-area-inset-bottom,0px);padding-left:47%}
    #astro button,#astro input[type=text]{margin:2px;padding:8px 10px;background:rgba(15,42,61,.85);color:#e8fbff;border:1px solid #1d3a52;border-radius:12px;font-size:14px}
    #astro input[type=text]{width:40%}
    #astro p{margin:4px;font-size:14px;text-shadow:0 0 4px #000}
  </style>
  <canvas></canvas>
  <div class="arriba"><input type="text" id="as-ciudad" placeholder="Ciudad, país"><button id="as-buscar">Buscar</button><button id="as-gps">📍</button><button id="as-salir">✕</button><p id="as-info"></p></div>
  <div class="abajo"><p id="as-texto">Desliza para mirar alrededor y toca una constelación.</p><input type="range" id="as-horas" min="0" max="36" aria-label="Adelantar horas" style="width:90%"></div>`;
  ["click","pointerdown","pointerup","pointermove","touchstart","touchmove","touchend","keydown","keyup"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  $("#as-buscar").onclick = buscar;
  $("#as-ciudad").onkeydown = e => { e.stopPropagation(); if (e.key === "Enter") buscar(); };
  $("#as-gps").onclick = miUbicacion;
  $("#as-salir").onclick = cerrar;
  anochecer();
  $("#as-horas").value = horas;
  $("#as-horas").oninput = e => { horas = Number(e.target.value); dibujar(); };
  // deslizar = girar la mirada; toque corto = elegir constelación
  const lienzo = $("canvas");
  let ini = null, movio = false;
  lienzo.onpointerdown = e => { e.stopPropagation(); ini = { x: e.clientX, y: e.clientY }; movio = false; lienzo.setPointerCapture(e.pointerId); };
  lienzo.onpointermove = e => {
    e.stopPropagation();
    if (!ini) return;
    const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
    if (!movio && Math.hypot(dx, dy) < 8) return;
    movio = true;
    mira = (mira - dx * .2 + 360) % 360;
    alza = Math.max(15, Math.min(80, alza + dy * .2));
    ini = { x: e.clientX, y: e.clientY };
    dibujar();
  };
  lienzo.onpointerup = e => {
    e.stopPropagation(); ini = null;
    if (movio) return;
    let mejor = null, min = 45;
    puntos.forEach(p => { const d = Math.hypot(p.x - e.clientX, p.y - e.clientY); if (d < min) { min = d; mejor = p; } });
    if (mejor) explicar(mejor.k);
  };
  dibujar();
}
window.addEventListener("resize", dibujar);
function cerrar() {
  panel?.remove(); panel = null;
  try { speechSynthesis.cancel(); } catch (e) {}
}

const oyoSinCielo = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (panel) {
    if (/\b(salir|cerrar|terminar)\b/.test(t)) return cerrar();
    const k = C.findIndex(x => t.includes(x[0].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")));
    if (k >= 0) explicar(k);
    return;
  }
  if (/\b(abre|abrir|estudiar|vamos a)\b.*\bastronomia\b/.test(t)) return abrir();
  oyoSinCielo(texto);
};

const btn = document.createElement("button");
btn.textContent = "🔭 astronomía";
btn.dataset.cat = "Estudio";
btn.onclick = e => { e.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
