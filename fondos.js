// Fondos para Rocky: negro, guinda, azul oscuro, de día o automático según la hora.
// Botón en el panel ⚙ (Sistema) o voz: "pon el fondo guinda", "fondo azul", "fondo de día", "fondo negro".
// No cambia la variable --bg (la usan los párpados); solo pinta detrás de Rocky cuando se ve su cuerpo.
(() => {
const FONDOS = {
  negro: ["⚫ Negro", ""],
  guinda: ["🍷 Guinda", "radial-gradient(ellipse at 50% 40%, #7a1f36, #3a0b18 60%, #1c050c)"],
  azul: ["🔵 Azul oscuro", "radial-gradient(ellipse at 50% 40%, #1d3f78, #0c1c3d 60%, #050b1c)"],
  dia: ["☀️ De día", "radial-gradient(circle at 82% 22%, #fff6c9 0 5%, #ffe27a88 8%, transparent 16%), linear-gradient(#5fb3ee 0%, #bfe6ff 62%, #e9f7ff 80%, #8fc46a 80.3%, #5c9443 100%)"],
  auto: ["🌗 Automático", null]
};
const CLAVE = "rockyFondo";
let elegido = "negro";
try { elegido = FONDOS[localStorage.getItem(CLAVE)] ? localStorage.getItem(CLAVE) : "negro"; } catch (e) {}

const estilo = document.createElement("style");
document.head.appendChild(estilo);
function pintar() {
  let id = elegido;
  if (id === "auto") { const h = new Date().getHours(); id = h >= 6 && h < 18 ? "dia" : "azul"; }
  const css = FONDOS[id][1];
  const nuevo = css ? "body.cuerpo-on{background:" + css + " !important}" : "";
  if (estilo.textContent !== nuevo) estilo.textContent = nuevo;
}
function poner(id) {
  elegido = id;
  try { localStorage.setItem(CLAVE, id); } catch (e) {}
  pintar();
}
pintar();
setInterval(pintar, 60000); // para el modo automático

// Botón: cada toque pasa al siguiente fondo
const orden = Object.keys(FONDOS);
const btn = document.createElement("button");
const rotulo = () => (btn.textContent = "Fondo: " + FONDOS[elegido][0]);
rotulo();
btn.dataset.cat = "Sistema";
btn.onclick = e => { e.stopPropagation(); poner(orden[(orden.indexOf(elegido) + 1) % orden.length]); rotulo(); };
bar.appendChild(btn);

const oyoSinFondos = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (/\bfondo\b/.test(t)) {
    const id = /guinda|vino/.test(t) ? "guinda" : /azul/.test(t) ? "azul" : /\bdia\b/.test(t) ? "dia" : /negro/.test(t) ? "negro" : /automatic/.test(t) ? "auto" : null;
    if (id) { poner(id); rotulo(); return hablar("Listo, cambié el fondo."); }
  }
  oyoSinFondos(texto);
};
})();
