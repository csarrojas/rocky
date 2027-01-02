// Ajedrez para Rocky (contra Rocky, en línea o dos en un celular).
// Panel ⚙ (Ajedrez) o por voz: "juguemos ajedrez". Por voz: "salir".
(() => {
const URL_DB = "https://ehoganrfumkkdeliaehv.supabase.co";
const CLAVE = "sb_publishable_l4c8oz_8Lnj_oUTPX-Q6RA_BFRdJuQR"; // clave pública
let db = null, canal = null, sala = null, miColor = null, aviso = "";
let cola = Promise.resolve();
let modo = "rocky", nivel = "normal", espera = null;
const enviados = new Set(); // para ignorar el eco de mis propias jugadas
const extras = window.salaExtras(); // chat, quién está en la sala y final

const estilo = document.createElement("style");
estilo.textContent = `
  #ajedrez-juego { position: fixed; inset: 0; z-index: 40; overflow: auto; padding: 16px; box-sizing: border-box; background: #04070d; color: #e8fbff; touch-action: manipulation; text-align: center; font-family: system-ui, sans-serif; }
  #ajedrez-juego button { cursor: pointer; }
  #ajedrez-juego #damas-nueva, #ajedrez-juego #damas-cerrar { background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; }
  #ajedrez-juego #damas-cerrar { margin: 12px 0 0 8px; padding: 10px 20px; }
  #ajedrez-juego #damas-tablero { display: grid; grid-template-columns: repeat(8, 1fr); max-width: 420px; margin: 0 auto; border: 6px solid #5b3a24; border-radius: 8px; overflow: hidden; }
  #ajedrez-juego .casilla { aspect-ratio: 1; min-width: 0; padding: 0; border: 0; background: #ecd9b6; display: grid; place-items: center; }
  #ajedrez-juego .oscura { background: #8a5a36; }
  #ajedrez-juego .elegida { background: #d9a520; }
  #ajedrez-juego .ficha { width: 76%; height: 76%; border-radius: 50%; display: grid; place-items: center; color: #ffd45c; font-size: 20px; box-shadow: inset 0 -4px 0 rgba(0,0,0,.35), 0 0 0 2px #f5e9d0; }
  #ajedrez-juego .r { background: #c0262c; }
  #ajedrez-juego .n { background: #1d1d1f; }
  #ajedrez-juego .punto { width: 14px; height: 14px; border-radius: 50%; background: #ffd45c; }
  #ajedrez-juego #damas-nueva { margin-top: 12px; padding: 10px 20px; }
  #ajedrez-juego .pieza { font-size: min(9vw, 40px); line-height: 1; }
  #ajedrez-juego .pieza.w { color: #fff; text-shadow: 0 0 3px #000, 0 0 2px #000; }
  #ajedrez-juego .pieza.b { color: #111; text-shadow: 0 0 2px #fff; }
  #ajedrez-juego .destino { box-shadow: inset 0 0 0 4px #ffd45c; }
  #ajedrez-juego #damas-online { margin-top: 14px; }
  #ajedrez-juego #damas-online button, #ajedrez-juego input { margin: 4px; padding: 10px 14px; background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; font-size: 16px; }
  #ajedrez-juego #damas-online button.activo { background: #1f6f8f; border-color: #6fd8ff; }
  #ajedrez-juego input { width: 110px; text-align: center; }
  #ajedrez-juego .titulo { margin: 0 0 8px; font-size: 26px; color: #6fd8ff; }
  #ajedrez-juego .turno { margin: 0; font-size: 19px; font-weight: bold; }
  #ajedrez-juego .color { margin: 6px 0 12px; font-size: 16px; }
  #ajedrez-juego .muestra { display: inline-block; width: 14px; height: 14px; margin-left: 6px; border-radius: 50%; border: 2px solid #f5e9d0; vertical-align: -2px; }
  #ajedrez-juego .reglas { max-width: 420px; margin: 16px auto 0; padding: 12px 16px; box-sizing: border-box; text-align: left; background: #0a1624; border: 1px solid #1d3a52; border-radius: 14px; font-size: 14px; line-height: 1.45; }
  #ajedrez-juego .reglas h4 { margin: 0 0 6px; font-size: 16px; text-align: center; }
  #ajedrez-juego .reglas ul { margin: 0; padding-left: 18px; }
`;
document.head.appendChild(estilo);

// "r"/"n" = peón rojo/negro, "R"/"N" = dama
let juego = null, Chess = null, sel = null;
const LIB = "https://cdn.jsdelivr.net/npm/chess.js@1.4.0/+esm";
const PIEZA = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
const nombre = c => (c === "w" ? "Blancas" : "Negras");
async function cargar() {
  if (juego) return;
  Chess = (await import(LIB)).Chess;
  juego = new Chess();
}

function reiniciar() {
  juego.reset();
  sel = null;
  dibujar();
  guardar();
  turnoRocky();
}

function tocar(c) {
  const t = juego.turn();
  if (sala && t !== miColor) return;
  if (!sala && modo === "rocky" && t === "b") return;
  if (juego.get(c)?.color === t) { sel = c; return dibujar(); }
  if (!sel || !juego.moves({ square: sel, verbose: true }).some(m => m.to === c)) return;
  juego.move({ from: sel, to: c, promotion: "q" }); // el peón corona como dama
  sel = null;
  dibujar();
  guardar();
  if (!sala && modo === "rocky" && juego.isCheckmate()) decir("Jaque mate. ¡Bien jugado!");
  turnoRocky();
}

// ---------- Rocky como rival (juega con las Negras) ----------
const decir = texto => { if (typeof hablar === "function") hablar(texto); };
const VALOR = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };

// Valor del tablero para quien tiene el turno
function valorar() {
  let v = 0;
  juego.board().forEach((fila, f) => fila.forEach((p, c) => {
    if (!p) return;
    const centro = 7 - Math.abs(3.5 - f) - Math.abs(3.5 - c);
    let x = VALOR[p.type];
    if (p.type === "p") x += (p.color === "w" ? 6 - f : f - 1) * 6 + centro * 2;
    else if (p.type === "n" || p.type === "b") x += centro * 6;
    v += p.color === "w" ? x : -x;
  }));
  return juego.turn() === "w" ? v : -v;
}

function buscar(prof, alfa, beta, extra) {
  const movs = juego.moves();
  if (!movs.length) return juego.isCheck() ? -100000 - prof : 0;
  if (juego.isDraw()) return 0;
  let lista = movs;
  if (prof <= 0) {
    // al final solo sigue mirando las capturas
    const quieto = valorar();
    if (extra <= 0 || quieto >= beta) return quieto;
    alfa = Math.max(alfa, quieto);
    lista = movs.filter(m => m.includes("x"));
    extra--;
  }
  lista.sort((a, b) => b.includes("x") - a.includes("x"));
  for (const m of lista) {
    juego.move(m);
    const v = -buscar(prof - 1, -beta, -alfa, extra);
    juego.undo();
    if (v >= beta) return v;
    alfa = Math.max(alfa, v);
  }
  return alfa;
}

function elegir() {
  const movs = juego.moves();
  const azar = l => l[Math.floor(Math.random() * l.length)];
  if (nivel === "facil") return azar(movs);
  const prof = nivel === "dificil" ? 2 : 1;
  let mejor = -Infinity, elegidas = [];
  for (const m of movs) {
    juego.move(m);
    const v = -buscar(prof, -Infinity, -mejor + 1, 1);
    juego.undo();
    if (v > mejor) { mejor = v; elegidas = [m]; }
    else if (v === mejor) elegidas.push(m);
  }
  return azar(elegidas);
}

function turnoRocky() {
  clearTimeout(espera);
  if (sala || modo !== "rocky" || juego.turn() !== "b" || juego.isGameOver()) return;
  espera = setTimeout(() => {
    if (!document.getElementById("ajedrez-juego")) return;
    const m = juego.move(elegir());
    dibujar();
    if (juego.isCheckmate()) decir("Jaque mate. ¿Jugamos otra?");
    else if (juego.isCheck()) decir("Jaque.");
    else if (m.captured) decir("Te comí una pieza.");
  }, 500);
}

function cabecera() {
  const t = juego.turn();
  const contraRocky = !sala && modo === "rocky";
  document.getElementById("aj-titulo").textContent = sala ? "Sala " + sala : "Ajedrez";
  const estado = document.getElementById("damas-estado");
  if (juego.isCheckmate()) estado.textContent = "Jaque mate: ganan las " + nombre(t === "w" ? "b" : "w");
  else if (juego.isDraw()) estado.textContent = "Tablas";
  else estado.innerHTML = "Turno del color: " + nombre(t) +
    '<span class="muestra" style="background:' + (t === "w" ? "#fff" : "#111") + '"></span>' +
    (juego.isCheck() ? " · ¡Jaque!" : "");
  const juegoPanel = document.getElementById("ajedrez-juego");
  extras.montar(juegoPanel.querySelector(".sx-arriba"), juegoPanel.querySelector(".sx-abajo"), !!sala);
  const mate = juego.isCheckmate(), tablas = !mate && juego.isDraw();
  extras.fin(juegoPanel, mate ? "Ganan las " + nombre(t === "w" ? "b" : "w") : tablas ? "Tablas" : null,
    tablas ? "🤝" : contraRocky && t === "w" ? "🤖" : "🏆");
  const mio = sala ? miColor : contraRocky ? "w" : null;
  document.getElementById("aj-color").textContent =
    mio ? "Juegas con " + nombre(mio).toUpperCase() : "Dos jugadores en un celular";
}

function dibujar() {
  cabecera();
  document.getElementById("damas-aviso").textContent = aviso;
  const destinos = sel ? juego.moves({ square: sel, verbose: true }).map(m => m.to) : [];
  const orden = [...Array(64).keys()];
  if (miColor === "b") orden.reverse();
  const div = document.getElementById("damas-tablero");
  div.innerHTML = "";
  orden.forEach(i => {
    const f = Math.floor(i / 8), c = i % 8;
    const casilla = "abcdefgh"[c] + (8 - f);
    const p = juego.get(casilla);
    const b = document.createElement("button");
    b.className = "casilla";
    if ((f + c) % 2 === 1) b.classList.add("oscura");
    if (sel === casilla) b.classList.add("elegida");
    if (destinos.includes(casilla)) b.classList.add("destino");
    b.setAttribute("aria-label", casilla);
    if (p) {
      const pieza = document.createElement("span");
      pieza.className = "pieza " + p.color;
      pieza.textContent = PIEZA[p.type] + "\uFE0E";
      b.appendChild(pieza);
    }
    b.onclick = () => tocar(casilla);
    div.appendChild(b);
  });
}

// ---------- En línea ----------
function avisar(msg) {
  aviso = msg;
  const el = document.getElementById("damas-aviso");
  if (el) el.textContent = msg;
}

function conectar() {
  if (db) return Promise.resolve();
  return new Promise((ok, mal) => {
    const crear = () => { db = window.supabase.createClient(URL_DB, CLAVE); ok(); };
    if (window.supabase?.createClient) return crear();
    const sc = document.createElement("script");
    sc.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2";
    sc.onload = crear;
    sc.onerror = () => { sc.remove(); mal(); };
    document.head.appendChild(sc);
  });
}

function guardar() {
  if (!sala) return;
  const codigo = sala, fen = juego.fen();
  enviados.add(fen);
  cola = cola.then(async () => {
    const { error } = await db.from("ajedrez_salas").update({ fen }).eq("codigo", codigo);
    if (error) { enviados.delete(fen); avisar("No se envió la jugada. Revisa tu internet y sal y vuelve a unirte."); }
  });
}

function recibir(fila) {
  if (!sala || !fila || fila.codigo !== sala) return;
  if (enviados.delete(fila.fen) || fila.fen === juego.fen()) return;
  juego.load(fila.fen);
  sel = null;
  if (document.getElementById("ajedrez-juego")) dibujar();
}

async function refrescar() {
  if (!sala) return;
  await cola;
  const { data } = await db.from("ajedrez_salas").select().eq("codigo", sala).maybeSingle();
  enviados.clear();
  recibir(data);
}

function entrar(codigo, color, fila) {
  clearTimeout(espera);
  sala = codigo;
  miColor = color;
  enviados.clear();
  juego.load(fila.fen);
  sel = null;
  canal = db.channel("ajedrez-" + codigo)
    .on("postgres_changes",
      { event: "UPDATE", schema: "public", table: "ajedrez_salas", filter: "codigo=eq." + codigo },
      ev => recibir(ev.new))
    ;
  extras.escuchar(canal, nombre(color));
  canal.subscribe(x => { if (x === "SUBSCRIBED") { extras.anunciar(); refrescar(); } });
  menu();
  dibujar();
}

async function crearSala() {
  avisar("Creando sala...");
  try {
    await conectar();
    for (let n = 0; n < 5; n++) {
      const codigo = String(Math.floor(1000 + Math.random() * 9000));
      const fila = { codigo, fen: new Chess().fen() };
      const { error } = await db.from("ajedrez_salas").insert(fila);
      if (!error) {
        aviso = "Comparte el código " + codigo + " con tu rival.";
        return entrar(codigo, "w", fila);
      }
      if (error.code !== "23505") break;
    }
  } catch (e) {}
  avisar("No se pudo crear la sala.");
}

async function unirse() {
  const codigo = document.getElementById("damas-codigo")?.value.trim();
  if (!/^\d{4}$/.test(codigo || "")) return avisar("Escribe los 4 números del código.");
  avisar("Entrando...");
  try {
    await conectar();
    const { data } = await db.from("ajedrez_salas").select().eq("codigo", codigo).maybeSingle();
    if (data) { aviso = ""; return entrar(codigo, "b", data); }
    avisar("No encontré esa sala.");
  } catch (e) {
    avisar("No se pudo conectar.");
  }
}

function salirSala() {
  if (canal) db.removeChannel(canal);
  canal = sala = miColor = null;
  extras.salir();
  aviso = "";
  menu();
  reiniciar();
}

function menu() {
  const m = document.getElementById("damas-online");
  if (!m) return;
  if (sala) {
    m.innerHTML = '<button id="damas-dejar">Dejar sala</button>';
    m.querySelector("#damas-dejar").onclick = salirSala;
    return;
  }
  const act = si => (si ? ' class="activo"' : "");
  let html = '<button id="damas-rocky"' + act(modo === "rocky") + '>Contra Rocky</button><button id="damas-local"' + act(modo === "local") + '>Dos en un celular</button><br>';
  if (modo === "rocky")
    html += '<button id="damas-facil"' + act(nivel === "facil") + '>Fácil</button><button id="damas-normal"' + act(nivel === "normal") + '>Normal</button><button id="damas-dificil"' + act(nivel === "dificil") + '>Difícil</button><br>';
  html += '<p>Jugar en línea</p><button id="damas-crear">Crear sala</button><br><input id="damas-codigo" inputmode="numeric" maxlength="4" placeholder="Código"><button id="damas-unir">Unirse</button>';
  m.innerHTML = html;
  const boton = (id, f) => { const b = m.querySelector("#damas-" + id); if (b) b.onclick = f; };
  for (const x of ["rocky", "local"]) boton(x, () => { if (modo !== x) { modo = x; menu(); reiniciar(); } });
  for (const x of ["facil", "normal", "dificil"]) boton(x, () => { nivel = x; menu(); turnoRocky(); });
  boton("crear", crearSala);
  boton("unir", unirse);
}

document.addEventListener("visibilitychange", () => { if (!document.hidden) refrescar(); });

const REGLAS = `<div class="reglas"><h4>Reglas</h4><ul>
  <li>Empiezan las Blancas y se turnan una jugada cada uno.</li>
  <li>Toca tu pieza y verás marcadas las casillas a las que puede ir.</li>
  <li><b>Comer no es obligatorio.</b></li>
  <li>Si tu rey está en jaque, debes salir del jaque. Gana quien da jaque mate.</li>
  <li>Enroque: toca el rey y muévelo dos casillas, si la jugada está permitida.</li>
  <li>El peón puede comer al paso, y al llegar al final se convierte en dama.</li>
  <li>Hay tablas por rey ahogado, por falta de piezas para dar mate o tras 50 jugadas de cada lado sin comer ni mover un peón.</li>
</ul></div>`;

async function abrir() {
  if (document.getElementById("ajedrez-juego") || document.getElementById("damas-juego")) return;
  const c = document.body.classList;
  if (["examen-on", "bj-on", "ah-on", "sd-on", "reto-on"].some(x => c.contains(x))) return;
  try { await cargar(); } catch (e) { return decir("No pude cargar el ajedrez. Revisa tu internet."); }
  if (document.getElementById("ajedrez-juego")) return;
  document.body.classList.add("aj-on");
  const panel = document.createElement("div");
  panel.id = "ajedrez-juego";
  panel.innerHTML = '<h2 id="aj-titulo" class="titulo"></h2><p id="damas-estado" class="turno"></p><p id="aj-color" class="color"></p><div class="sx-arriba"></div><div id="damas-tablero"></div><div class="sx-abajo"></div><p id="damas-aviso"></p><button id="damas-nueva">Nueva partida</button><button id="damas-cerrar">Salir</button><div id="damas-online"></div>' + REGLAS;
  // Los toques sobre el juego no llegan a los gestos de Rocky
  ["click", "pointerdown", "pointerup", "pointermove", "pointercancel", "touchstart", "touchmove", "touchend", "touchcancel", "contextmenu", "keydown", "keyup"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  panel.querySelector("#damas-nueva").onclick = reiniciar;
  panel.querySelector("#damas-cerrar").onclick = cerrar;
  menu();
  dibujar();
  turnoRocky();
}
function cerrar() {
  clearTimeout(espera);
  document.getElementById("ajedrez-juego")?.remove();
  document.body.classList.remove("aj-on");
}

// Voz
const oyoSinPartida = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase();
  if (document.getElementById("ajedrez-juego")) {
    if (/\b(salir|salgamos|terminar|cerrar)\b/.test(t)) cerrar();
    return;
  }
  if (/\b(juguemos|jugar|juega|jugamos)\b.*\bajedrez\b/.test(t)) { abrir(); return; }
  oyoSinPartida(texto);
};

// Botón en el panel ⚙ (sección "Juegos")
const btn = document.createElement("button");
btn.textContent = "♟ Ajedrez";
btn.dataset.cat = "Ajedrez";
btn.onclick = ev => { ev.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
