// ===== POSTURAS de Rocky según la emoción =====
// Enojo: puños arriba, con el aura de cuerpo.js · aburrido: brazos cruzados · pensativo/intriga: mano en la cabeza ·
// asustado/nervioso: manos en la boca.
// Si un traje (santa, verde...) todavía no tiene su imagen "poder-<traje>.png", al enojarse usa los brazos cruzados con ese traje.
// Necesita la carpeta "poses". Carga este archivo DESPUÉS de cuerpo.js y trajes.js.
(() => {
const POSTURA = { aburrido: "cruzado", enojo: "poder", pensativo: "pensativo", intriga: "pensativo",
  asustado: "asustado", nervioso: "asustado", preocupado: "asustado" };
const cara = document.getElementById("face"), piel = document.getElementById("cuerpoPiel");
if (!cara || !piel) return;

const estilo = document.createElement("style");
estilo.textContent = `
  #pose{position:absolute;left:-22.222%;top:-9.533%;width:144.444%;height:109.533%;display:none}
  #pose>*{position:absolute;inset:0;width:100%;height:100%;display:block}
  body.pose-on #pose{display:block}
  body.pose-on #cuerpoPiel>img,body.pose-on #cuerpoCamisa{visibility:hidden}
`;
document.head.appendChild(estilo);
const caja = document.createElement("div");
caja.id = "pose";
piel.appendChild(caja);

const ruta = n => "poses/" + n + ".png?v=3";
// descarga las posturas al abrir para que el cambio no parpadee
const existe = {};                                  // qué imágenes se pudieron cargar (true/false); así sabemos si falta alguna
function cargar(n) {
  if (n in existe) return; existe[n] = false;
  const i = new Image(); i.onload = () => { existe[n] = true; };
  i.onerror = () => console.warn("poses.js: no se encontró " + ruta(n) + " (revisa que esté en la carpeta poses con ese nombre exacto)");
  i.src = ruta(n);
}
[...new Set(Object.values(POSTURA))].forEach(p => ["", "-camisa", "-sombra"].forEach(x => cargar(p + x)));
const hay = n => { cargar(n); return existe[n] === true; };

// Camiseta elegida (de camisetas.js) sobre la postura
function camisa(c, p) {
  let relleno = '<rect width="585" height="1149" fill="' + c.cuerpo.color + '"/>';
  if (c.cuerpo.rayas) {
    relleno = "";
    for (let k = 0; k < 20; k++) relleno += '<rect x="' + k * 30 + '" width="30" height="1149" fill="' + c.cuerpo.rayas[k % 2] + '"/>';
  }
  const dibujo = '<g transform="translate(100.5 502) scale(1.25)">' + (c.detalle || "") + (c.emblema || "") + "</g>";
  const m = "url(" + ruta(p + "-camisa") + ") center/100% 100% no-repeat";
  return '<div style="-webkit-mask:' + m + ";mask:" + m + '"><svg viewBox="0 0 585 1149" preserveAspectRatio="none" width="100%" height="100%">' +
    relleno + dibujo + '<image href="' + ruta(p + "-sombra") + '" width="585" height="1149" preserveAspectRatio="none"/></svg></div>';
}

let antes = "";
function revisar() {
  let p = POSTURA[cara.dataset.e];
  let traje = null, camiseta = null;
  try {
    traje = document.body.classList.contains("traje-on") ? localStorage.getItem("rockyTraje") : null;
    camiseta = localStorage.getItem("rostroCamiseta");
  } catch (e) {}
  if (p === "poder" && (!hay("poder") || (traje && !hay("poder-" + traje)))) p = "cruzado";   // sin imagen de poder (o de ese traje): brazos cruzados
  if (p && (!hay(p) || (traje && !hay(p + "-" + traje)))) p = null;                          // sin imagen de la postura: se queda el cuerpo normal
  const c = window.camisetas?.lista?.find(x => x.id === camiseta);
  const conCamisa = !traje && p && c && !c.imagen && hay(p + "-camisa") && hay(p + "-sombra");
  const ahora = [p, traje, camiseta, !!conCamisa].join("|");
  if (ahora === antes) return;
  antes = ahora;
  document.body.classList.toggle("pose-on", !!p);
  document.body.classList.toggle("pose-poder", p === "poder");              // cuerpo.js lo usa para el brillo del contorno
  const capaTraje = document.getElementById("traje");
  if (capaTraje) capaTraje.style.visibility = p ? "hidden" : "";
  if (!p) return;
  let html = '<img alt="" src="' + ruta(p) + '">';
  if (traje) html += '<img alt="" src="' + ruta(p + "-" + traje) + '">';
  else if (conCamisa) html += camisa(c, p);
  caja.innerHTML = html;
}
setInterval(revisar, 200);
})();
