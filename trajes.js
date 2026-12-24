// ===== TRAJES NAVIDEÑOS para Rocky (Santa y duende gruñón) =====
// Se eligen con el botón 👕 o por voz: "ponte el traje de Santa", "ponte el traje verde", "quítate el traje".
// Necesita traje-santa.png y traje-verde.png junto a index.html. Carga este archivo DESPUÉS de cuerpo.js.
(() => {
const CLAVE = "rockyTraje";
const TRAJES = { santa: "de Santa", verde: "de duende gruñón" };
const piel = document.getElementById("cuerpoPiel"), riel = document.getElementById("camRiel");
if (!piel) return;

const estilo = document.createElement("style");
estilo.textContent = `
  #cuerpoPiel>img#traje{left:-17.284%;top:-9.533%;width:134.568%;height:109.533%;max-width:none;display:none}
  body.traje-on #cuerpoPiel>img#traje{display:block}
  body.traje-on #gorroNoel{display:none !important}
  #camRiel button img.mini{width:100%;height:100%;object-fit:contain}
`;
document.head.appendChild(estilo);
const capa = document.createElement("img");
capa.id = "traje"; capa.alt = "";
piel.appendChild(capa);

let actual = null;
function poner(id) {
  actual = TRAJES[id] ? id : null;
  if (actual) {
    window.camisetas?.aplicar(null);          // el traje reemplaza a la camiseta
    window.cuerpo?.mostrar(true);             // se ve con el cuerpo entero
    capa.src = "traje-" + actual + ".png?v=1";
  }
  document.body.classList.toggle("traje-on", !!actual);
  try { actual ? localStorage.setItem(CLAVE, actual) : localStorage.removeItem(CLAVE); } catch (e) {}
}

// Casillas en el riel de camisetas
if (riel) {
  Object.keys(TRAJES).forEach(id => {
    const b = document.createElement("button");
    b.type = "button"; b.title = "Traje " + TRAJES[id];
    b.innerHTML = '<img class="mini" alt="" src="traje-' + id + '.png?v=1">';
    b.onclick = e => { e.stopPropagation(); poner(id); };
    riel.appendChild(b);
  });
  riel.querySelector(".ninguna")?.addEventListener("click", () => poner(null));
}
// Si eliges una camiseta (con el dedo o la voz), se quita el traje
setInterval(() => {
  try { if (actual && localStorage.getItem("rostroCamiseta")) poner(null); } catch (e) {}
}, 300);

try { poner(localStorage.getItem(CLAVE)); } catch (e) {}

const oyoSinTrajes = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let ocupado = false;
  try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
  if (!ocupado && /\b(traje|disfraz)\b/.test(t)) {
    if (/\b(quitate|quita|sacate|saca)\b/.test(t)) { poner(null); return hablar("Listo, me quité el traje."); }
    const id = /santa|noel|rojo/.test(t) ? "santa" : /verde|duende|grunon/.test(t) ? "verde" : null;
    if (id) { poner(id); return hablar("¡Feliz Navidad! Ya tengo puesto el traje " + TRAJES[id] + "."); }
  }
  oyoSinTrajes(texto);
};
window.trajes = { poner };
})();
