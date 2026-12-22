// Damas para Rocky (2 jugadores en un celular).
// Se abre desde el panel ⚙ (Juegos) o por voz: "juguemos damas". Por voz: "salir".
(() => {
const estilo = document.createElement("style");
estilo.textContent = `
  #damas-juego { position: fixed; inset: 0; z-index: 40; overflow: auto; padding: 16px; box-sizing: border-box; background: #04070d; color: #e8fbff; touch-action: manipulation; text-align: center; font-family: system-ui, sans-serif; }
  #damas-juego button { cursor: pointer; }
  #damas-juego #damas-nueva, #damas-juego #damas-cerrar { background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; }
  #damas-juego #damas-cerrar { margin: 12px 0 0 8px; padding: 10px 20px; }
  #damas-juego #damas-tablero { display: grid; grid-template-columns: repeat(8, 1fr); max-width: 420px; margin: 0 auto; border: 6px solid #5b3a24; border-radius: 8px; overflow: hidden; }
  #damas-juego .casilla { aspect-ratio: 1; min-width: 0; padding: 0; border: 0; background: #ecd9b6; display: grid; place-items: center; }
  #damas-juego .oscura { background: #8a5a36; }
  #damas-juego .elegida { background: #d9a520; }
  #damas-juego .ficha { width: 76%; height: 76%; border-radius: 50%; display: grid; place-items: center; color: #ffd45c; font-size: 20px; box-shadow: inset 0 -4px 0 rgba(0,0,0,.35), 0 0 0 2px #f5e9d0; }
  #damas-juego .r { background: #c0262c; }
  #damas-juego .n { background: #1d1d1f; }
  #damas-juego .punto { width: 14px; height: 14px; border-radius: 50%; background: #ffd45c; }
  #damas-juego #damas-nueva { margin-top: 12px; padding: 10px 20px; }
`;
document.head.appendChild(estilo);

// "r"/"n" = peón rojo/negro, "R"/"N" = dama
let tablero, turno, sel, cadena;

function reiniciar() {
  tablero = Array.from({ length: 64 }, (_, i) => {
    const f = Math.floor(i / 8), c = i % 8;
    if ((f + c) % 2 === 0) return null;
    return f < 3 ? "n" : f > 4 ? "r" : null;
  });
  turno = "r";
  sel = cadena = null;
  dibujar();
}

const dentro = (f, c) => f >= 0 && f < 8 && c >= 0 && c < 8;

function movimientos(t, i) {
  const p = t[i];
  const f = Math.floor(i / 8), c = i % 8;
  const dama = p === p.toUpperCase();
  const color = p.toLowerCase();
  const dirs = dama ? [-1, 1] : [color === "r" ? -1 : 1];
  const simples = [], capturas = [];

  for (const df of dirs) {
    for (const dc of [-1, 1]) {
      let y = f + df, x = c + dc, victima = null;
      while (dentro(y, x)) {
        const j = y * 8 + x;
        if (!t[j]) {
          if (victima !== null) capturas.push({ a: j, victima });
          else simples.push({ a: j, victima: null });
          if (!dama) break;
        } else {
          if (t[j].toLowerCase() === color || victima !== null) break;
          victima = j;
          if (!dama) {
            const y2 = y + df, x2 = x + dc;
            if (dentro(y2, x2) && !t[y2 * 8 + x2]) capturas.push({ a: y2 * 8 + x2, victima: j });
            break;
          }
        }
        y += df;
        x += dc;
      }
    }
  }
  return { simples, capturas };
}

// Jugadas permitidas del turno (capturar es obligatorio)
function jugadas() {
  const todas = [];
  tablero.forEach((p, i) => {
    if (p && p.toLowerCase() === turno && (cadena === null || i === cadena))
      todas.push({ i, ...movimientos(tablero, i) });
  });
  const hayCaptura = todas.some(m => m.capturas.length);
  const res = {};
  for (const m of todas) {
    const lista = hayCaptura ? m.capturas : m.simples;
    if (lista.length) res[m.i] = lista;
  }
  return res;
}

function tocar(i) {
  const posibles = jugadas();
  if (posibles[i]) { sel = i; return dibujar(); }
  const jugada = sel !== null && posibles[sel]?.find(m => m.a === i);
  if (!jugada) return;

  let pieza = tablero[sel];
  tablero[sel] = null;
  if (jugada.victima !== null) tablero[jugada.victima] = null;

  const fila = Math.floor(i / 8);
  const corona = (pieza === "r" && fila === 0) || (pieza === "n" && fila === 7);
  if (corona) pieza = pieza.toUpperCase();
  tablero[i] = pieza;

  if (jugada.victima !== null && !corona && movimientos(tablero, i).capturas.length) {
    sel = cadena = i;
  } else {
    sel = cadena = null;
    turno = turno === "r" ? "n" : "r";
  }
  dibujar();
}

function dibujar() {
  const posibles = jugadas();
  const fin = Object.keys(posibles).length === 0;
  const nombre = c => (c === "r" ? "Rojas" : "Negras");
  document.getElementById("damas-estado").textContent = fin
    ? "Ganan las " + nombre(turno === "r" ? "n" : "r")
    : "Turno: " + nombre(turno);

  const div = document.getElementById("damas-tablero");
  div.innerHTML = "";
  tablero.forEach((p, i) => {
    const b = document.createElement("button");
    b.className = "casilla";
    if ((Math.floor(i / 8) + (i % 8)) % 2 === 1) b.classList.add("oscura");
    if (sel === i) b.classList.add("elegida");
    b.setAttribute("aria-label", "Casilla " + (i + 1));
    if (p) {
      const ficha = document.createElement("span");
      ficha.className = "ficha " + p.toLowerCase();
      ficha.textContent = p === p.toUpperCase() ? "♛" : "";
      b.appendChild(ficha);
    }
    if (sel !== null && posibles[sel]?.some(m => m.a === i)) {
      const punto = document.createElement("span");
      punto.className = "punto";
      b.appendChild(punto);
    }
    b.onclick = () => tocar(i);
    div.appendChild(b);
  });
}


function abrir() {
  if (document.getElementById("damas-juego")) return;
  const c = document.body.classList;
  if (["examen-on", "bj-on", "ah-on", "sd-on"].some(x => c.contains(x))) return;
  const panel = document.createElement("div");
  panel.id = "damas-juego";
  panel.innerHTML = '<h3 id="damas-estado"></h3><div id="damas-tablero"></div><button id="damas-nueva">Nueva partida</button><button id="damas-cerrar">Salir</button>';
  // Los toques sobre el juego no llegan a los gestos de Rocky
  ["click", "pointerdown", "pointerup", "pointermove", "pointercancel", "touchstart", "touchmove", "touchend", "touchcancel", "contextmenu"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  panel.querySelector("#damas-nueva").onclick = reiniciar;
  panel.querySelector("#damas-cerrar").onclick = cerrar;
  if (tablero) dibujar(); else reiniciar();
}
function cerrar() {
  document.getElementById("damas-juego")?.remove();
}

// Voz
const oyoSinDamas = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase();
  if (document.getElementById("damas-juego")) {
    if (/\b(salir|salgamos|terminar|cerrar)\b/.test(t)) cerrar();
    return;
  }
  if (/\b(juguemos|jugar|juega|jugamos)\b.*\bdamas\b/.test(t)) { abrir(); return; }
  oyoSinDamas(texto);
};

// Botón en el panel ⚙ (sección "Juegos")
const btn = document.createElement("button");
btn.textContent = "⛀ damas";
btn.dataset.cat = "Juegos";
btn.onclick = ev => { ev.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
