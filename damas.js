// Damas para Rocky (contra Rocky, en línea o dos en un celular).
// Se abre desde el panel ⚙ (Juegos) o por voz: "juguemos damas". Por voz: "salir".
(() => {
const URL_DB = "https://ehoganrfumkkdeliaehv.supabase.co";
const CLAVE = "sb_publishable_l4c8oz_8Lnj_oUTPX-Q6RA_BFRdJuQR"; // clave pública
let db = null, canal = null, sala = null, miColor = null, aviso = "";
let cola = Promise.resolve();
let modo = "rocky", nivel = "normal", espera = null;
let mensajes = [], sinLeer = 0, chatAbierto = false; // chat de la sala
const enviados = new Set(); // para ignorar el eco de mis propias jugadas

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
  #damas-juego #damas-online { margin-top: 14px; }
  #damas-juego #damas-online button, #damas-juego input { margin: 4px; padding: 10px 14px; background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; font-size: 16px; }
  #damas-juego #damas-online button.activo { background: #1f6f8f; border-color: #6fd8ff; }
  #damas-juego input { width: 110px; text-align: center; }
  #damas-juego #damas-titulo { margin: 0 0 8px; font-size: 26px; color: #6fd8ff; }
  #damas-juego #damas-estado { margin: 0; font-size: 19px; font-weight: bold; }
  #damas-juego #damas-color { margin: 6px 0 12px; font-size: 16px; }
  #damas-juego .muestra { display: inline-block; width: 14px; height: 14px; margin-left: 6px; border-radius: 50%; border: 2px solid #f5e9d0; vertical-align: -2px; }
  #damas-juego #damas-reglas { max-width: 420px; margin: 16px auto 0; padding: 12px 16px; box-sizing: border-box; text-align: left; background: #0a1624; border: 1px solid #1d3a52; border-radius: 14px; font-size: 14px; line-height: 1.45; }
  #damas-juego #damas-reglas h4 { margin: 0 0 6px; font-size: 16px; text-align: center; }
  #damas-juego #damas-reglas ul { margin: 0; padding-left: 18px; }
  #damas-juego #damas-chat { max-width: 420px; margin: 12px auto 0; }
  #damas-juego #damas-chat button { background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; padding: 10px 16px; font-size: 16px; }
  #damas-juego #damas-chat-caja { margin-top: 8px; padding: 10px; background: #0a1624; border: 1px solid #1d3a52; border-radius: 14px; }
  #damas-juego #damas-mensajes { height: 130px; overflow-y: auto; text-align: left; font-size: 15px; overflow-wrap: anywhere; }
  #damas-juego #damas-mensajes div { margin: 0 0 4px; }
  #damas-juego #damas-escribir { display: flex; gap: 6px; margin-top: 8px; }
  #damas-juego #damas-texto { flex: 1; min-width: 0; width: auto; margin: 0; text-align: left; }
  #damas-juego [hidden] { display: none !important; }
`;
document.head.appendChild(estilo);

// "r"/"n" = peón rojo/negro, "R"/"N" = dama
let tablero, turno, sel, cadena;

function reiniciar() {
  tablero = tableroInicial();
  turno = "r";
  sel = cadena = null;
  dibujar();
  guardar();
  turnoRocky();
}

function tableroInicial() {
  return Array.from({ length: 64 }, (_, i) => {
    const f = Math.floor(i / 8), c = i % 8;
    if ((f + c) % 2 === 0) return null;
    return f < 3 ? "n" : f > 4 ? "r" : null;
  });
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
function jugadasDe(t, tu, ca) {
  const todas = [];
  t.forEach((p, i) => {
    if (p && p.toLowerCase() === tu && (ca === null || i === ca))
      todas.push({ i, ...movimientos(t, i) });
  });
  const hayCaptura = todas.some(m => m.capturas.length);
  const res = {};
  for (const m of todas) {
    const lista = hayCaptura ? m.capturas : m.simples;
    if (lista.length) res[m.i] = lista;
  }
  return res;
}
const jugadas = () => jugadasDe(tablero, turno, cadena);
const otro = c => (c === "r" ? "n" : "r");

// Devuelve el nuevo estado sin modificar el anterior
function aplicar(t0, tu, desde, jugada) {
  const t = [...t0];
  let pieza = t[desde];
  t[desde] = null;
  if (jugada.victima !== null) t[jugada.victima] = null;
  const fila = Math.floor(jugada.a / 8);
  const corona = (pieza === "r" && fila === 0) || (pieza === "n" && fila === 7);
  if (corona) pieza = pieza.toUpperCase();
  t[jugada.a] = pieza;
  const sigue = jugada.victima !== null && !corona && movimientos(t, jugada.a).capturas.length > 0;
  return { t, tu: sigue ? tu : otro(tu), ca: sigue ? jugada.a : null };
}

function mover(desde, jugada) {
  const n = aplicar(tablero, turno, desde, jugada);
  tablero = n.t;
  turno = n.tu;
  cadena = sel = n.ca;
  dibujar();
  guardar();
}

function tocar(i) {
  if (sala && turno !== miColor) return;
  if (!sala && modo === "rocky" && turno === "n") return;
  const posibles = jugadas();
  if (posibles[i]) { sel = i; return dibujar(); }
  const jugada = sel !== null && posibles[sel]?.find(m => m.a === i);
  if (!jugada) return;
  mover(sel, jugada);
  if (!sala && modo === "rocky" && Object.keys(jugadas()).length === 0) decir("Me ganaste. ¡Bien jugado!");
  turnoRocky();
}

// ---------- Rocky como rival (juega con las Negras) ----------
const decir = texto => { if (typeof hablar === "function") hablar(texto); };
const lista = pos => Object.entries(pos).flatMap(([i, ms]) => ms.map(m => [Number(i), m]));

// Valor del tablero para las Negras
function valorar(t) {
  let v = 0;
  t.forEach((p, i) => {
    if (!p) return;
    const f = Math.floor(i / 8), c = i % 8;
    let x = p === "n" || p === "r" ? 100 + 4 * (p === "n" ? f : 7 - f) : 260;
    if (c === 0 || c === 7) x += 5;
    v += p.toLowerCase() === "n" ? x : -x;
  });
  return v;
}

function buscar(t, tu, ca, prof, alfa, beta) {
  const movs = lista(jugadasDe(t, tu, ca));
  if (!movs.length) return tu === "n" ? -100000 - prof : 100000 + prof;
  // no corta el cálculo en medio de una captura
  if (prof <= 0 && (prof <= -6 || movs[0][1].victima === null)) return valorar(t);
  let mejor = tu === "n" ? -Infinity : Infinity;
  for (const [d, j] of movs) {
    const n = aplicar(t, tu, d, j);
    const v = buscar(n.t, n.tu, n.ca, prof - 1, alfa, beta);
    if (tu === "n") { mejor = Math.max(mejor, v); alfa = Math.max(alfa, v); }
    else { mejor = Math.min(mejor, v); beta = Math.min(beta, v); }
    if (alfa >= beta) break;
  }
  return mejor;
}

function elegir() {
  const movs = lista(jugadas());
  const azar = l => l[Math.floor(Math.random() * l.length)];
  if (nivel === "facil") return azar(movs);
  const prof = nivel === "dificil" ? 5 : 2;
  const notas = movs.map(([d, j]) => {
    const n = aplicar(tablero, turno, d, j);
    return buscar(n.t, n.tu, n.ca, prof, -Infinity, Infinity);
  });
  const max = Math.max(...notas);
  return azar(movs.filter((_, k) => notas[k] === max));
}

function turnoRocky() {
  clearTimeout(espera);
  if (sala || modo !== "rocky" || turno !== "n") return;
  espera = setTimeout(() => {
    if (!document.getElementById("damas-juego") || !lista(jugadas()).length) return;
    const [desde, jugada] = elegir();
    const comio = jugada.victima !== null, inicio = cadena === null;
    mover(desde, jugada);
    if (!lista(jugadas()).length) decir("Gané esta partida. ¿Jugamos otra?");
    else if (comio && inicio) decir("Te comí una ficha.");
    turnoRocky();
  }, 700);
}

function dibujar() {
  const posibles = jugadas();
  const fin = Object.keys(posibles).length === 0;
  const nombre = c => (c === "r" ? "Rojas" : "Negras");
  const color = c => (c === "r" ? "Rojo" : "Negro");
  const muestra = c => '<span class="muestra ' + c + '"></span>';
  const contraRocky = !sala && modo === "rocky";

  // 1. Título
  document.getElementById("damas-titulo").textContent = sala ? "Sala " + sala : "Damas";

  // 2. Turno (o ganador)
  const estado = document.getElementById("damas-estado");
  if (fin) {
    estado.textContent = contraRocky
      ? (turno === "n" ? "¡Ganaste!" : "Ganó Rocky")
      : "Ganan las " + nombre(otro(turno));
  } else {
    estado.innerHTML = "Turno del color: " + color(turno) + muestra(turno);
  }

  // 3. Con qué fichas juegas
  const mio = sala ? miColor : contraRocky ? "r" : null;
  document.getElementById("damas-color").textContent =
    mio ? "Juegas con " + nombre(mio).toUpperCase() : "Dos jugadores en un celular";
  document.getElementById("damas-aviso").textContent = aviso;

  const div = document.getElementById("damas-tablero");
  pintarChat();
  div.innerHTML = "";
  const orden = [...tablero.keys()];
  if (miColor === "n") orden.reverse();
  orden.forEach(i => {
    const p = tablero[i];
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


// ---------- Chat de la sala (los mensajes no se guardan) ----------
function pintarChat() {
  const chat = document.getElementById("damas-chat");
  if (!chat) return;
  chat.hidden = !sala;
  document.getElementById("damas-chat-caja").hidden = !chatAbierto;
  document.getElementById("damas-chat-boton").textContent =
    chatAbierto ? "💬 Cerrar chat" : "💬 Chat" + (sinLeer ? " (" + sinLeer + ")" : "");
  const lista = document.getElementById("damas-mensajes");
  lista.innerHTML = "";
  for (const m of mensajes) {
    const linea = document.createElement("div");
    linea.textContent = m.quien + ": " + m.texto; // textContent: nunca se ejecuta como código
    lista.appendChild(linea);
  }
  lista.scrollTop = lista.scrollHeight;
}

function agregarMensaje(quien, texto) {
  mensajes.push({ quien, texto });
  if (mensajes.length > 50) mensajes.shift();
}

function recibirMensaje(datos) {
  if (!sala || typeof datos?.texto !== "string") return;
  agregarMensaje(miColor === "r" ? "Negras" : "Rojas", datos.texto.slice(0, 200));
  if (!chatAbierto || !document.getElementById("damas-juego")) sinLeer++;
  pintarChat();
}

async function enviarMensaje() {
  const caja = document.getElementById("damas-texto");
  const texto = caja?.value.trim();
  if (!texto || !canal) return;
  caja.value = "";
  const res = await canal.send({ type: "broadcast", event: "chat", payload: { texto } });
  if (res === "ok") agregarMensaje("Tú", texto);
  else agregarMensaje("Aviso", "no se envió el mensaje, revisa tu internet.");
  pintarChat();
}

function abrirChat() {
  chatAbierto = !chatAbierto;
  if (chatAbierto) sinLeer = 0;
  pintarChat();
}

function borrarChat() {
  mensajes = [];
  sinLeer = 0;
  chatAbierto = false;
}

// ---------- En línea ----------
const firma = (t, tu, ca) => JSON.stringify([t, tu, ca]);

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
  const codigo = sala;
  const datos = { tablero: [...tablero], turno, cadena };
  const f = firma(datos.tablero, turno, cadena);
  enviados.add(f);
  cola = cola.then(async () => {
    const { error } = await db.from("damas_salas").update(datos).eq("codigo", codigo);
    if (error) { enviados.delete(f); avisar("No se envió la jugada. Revisa tu internet y sal y vuelve a unirte."); }
  });
}

function recibir(fila) {
  if (!sala || !fila || fila.codigo !== sala) return;
  if (enviados.delete(firma(fila.tablero, fila.turno, fila.cadena))) return;
  tablero = fila.tablero;
  turno = fila.turno;
  cadena = fila.cadena;
  sel = cadena;
  if (document.getElementById("damas-juego")) dibujar();
}

async function refrescar() {
  if (!sala) return;
  await cola;
  const { data } = await db.from("damas_salas").select().eq("codigo", sala).maybeSingle();
  enviados.clear();
  recibir(data);
}

function entrar(codigo, color, fila) {
  clearTimeout(espera);
  sala = codigo;
  miColor = color;
  enviados.clear();
  borrarChat();
  tablero = fila.tablero;
  turno = fila.turno;
  cadena = fila.cadena;
  sel = cadena;
  canal = db.channel("damas-" + codigo)
    .on("postgres_changes",
      { event: "UPDATE", schema: "public", table: "damas_salas", filter: "codigo=eq." + codigo },
      ev => recibir(ev.new))
    .on("broadcast", { event: "chat" }, ev => recibirMensaje(ev.payload))
    .subscribe(estado => { if (estado === "SUBSCRIBED") refrescar(); });
  menu();
  dibujar();
}

async function crearSala() {
  avisar("Creando sala...");
  try {
    await conectar();
    for (let n = 0; n < 5; n++) {
      const codigo = String(Math.floor(1000 + Math.random() * 9000));
      const fila = { codigo, tablero: tableroInicial(), turno: "r", cadena: null };
      const { error } = await db.from("damas_salas").insert(fila);
      if (!error) {
        aviso = "Comparte el código " + codigo + " con tu rival.";
        return entrar(codigo, "r", fila);
      }
      if (error.code !== "23505") break; // 23505 = código repetido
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
    const { data } = await db.from("damas_salas").select().eq("codigo", codigo).maybeSingle();
    if (data) { aviso = ""; return entrar(codigo, "n", data); }
    avisar("No encontré esa sala.");
  } catch (e) {
    avisar("No se pudo conectar.");
  }
}

function salirSala() {
  if (canal) db.removeChannel(canal);
  canal = sala = miColor = null;
  aviso = "";
  borrarChat();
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

const REGLAS = `<div id="damas-reglas"><h4>Reglas</h4><ul>
  <li>Empiezan las Rojas y se juega en diagonal, por las casillas oscuras.</li>
  <li><b>Comer es obligatorio:</b> si puedes comer, debes hacerlo. Si hay varias opciones, tú eliges.</li>
  <li>Si después de comer la misma ficha puede seguir comiendo, debe continuar.</li>
  <li>El peón avanza una casilla hacia adelante y solo come hacia adelante.</li>
  <li>Al llegar a la última fila se corona como dama ♛ y ahí termina su turno.</li>
  <li>La dama se mueve y come en diagonal, adelante o atrás, a cualquier distancia.</li>
  <li>Gana quien deja al rival sin fichas o sin jugadas posibles.</li>
	</ul></div>`;

const CHAT = '<div id="damas-chat" hidden><button id="damas-chat-boton"></button><div id="damas-chat-caja" hidden><div id="damas-mensajes"></div><div id="damas-escribir"><input id="damas-texto" maxlength="200" placeholder="Escribe un mensaje" autocomplete="off"><button id="damas-enviar">Enviar</button></div></div></div>';

function abrir() {
  if (document.getElementById("damas-juego")) return;
  const c = document.body.classList;
  if (["examen-on", "bj-on", "ah-on", "sd-on"].some(x => c.contains(x))) return;
  const panel = document.createElement("div");
  panel.id = "damas-juego";
  panel.innerHTML = '<h2 id="damas-titulo"></h2><p id="damas-estado"></p><p id="damas-color"></p><div id="damas-tablero"></div>' + CHAT + '<p id="damas-aviso"></p><button id="damas-nueva">Nueva partida</button><button id="damas-cerrar">Salir</button><div id="damas-online"></div>' + REGLAS;
  // Los toques sobre el juego no llegan a los gestos de Rocky
  ["click", "pointerdown", "pointerup", "pointermove", "pointercancel", "touchstart", "touchmove", "touchend", "touchcancel", "contextmenu", "keydown", "keyup"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  panel.querySelector("#damas-nueva").onclick = reiniciar;
  panel.querySelector("#damas-cerrar").onclick = cerrar;
  panel.querySelector("#damas-chat-boton").onclick = abrirChat;
  panel.querySelector("#damas-enviar").onclick = enviarMensaje;
  panel.querySelector("#damas-texto").addEventListener("keydown", e => { if (e.key === "Enter") enviarMensaje(); });
  chatAbierto = false;
  menu();
  if (tablero) { dibujar(); turnoRocky(); } else reiniciar();
}
function cerrar() {
  clearTimeout(espera);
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
btn.textContent = "⛀ Damas";
btn.dataset.cat = "Juegos";
btn.onclick = ev => { ev.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
