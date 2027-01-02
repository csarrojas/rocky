// Ludo para Rocky: 2 a 4 jugadores (contra Rocky, en un celular o en línea).
// Panel ⚙ (Juegos) o voz: "juguemos ludo". Por voz: "tira" y "salir".
(() => {
const URL_DB = "https://ehoganrfumkkdeliaehv.supabase.co";
const CLAVE = "sb_publishable_l4c8oz_8Lnj_oUTPX-Q6RA_BFRdJuQR"; // clave pública
const COL = ["#e53935", "#2eab4f", "#f9b915", "#1e88e5"], NOM = ["Rojo", "Verde", "Amarillo", "Azul"];
const PISTA = "1,6 2,6 3,6 4,6 5,6 6,5 6,4 6,3 6,2 6,1 6,0 7,0 8,0 8,1 8,2 8,3 8,4 8,5 9,6 10,6 11,6 12,6 13,6 14,6 14,7 14,8 13,8 12,8 11,8 10,8 9,8 8,9 8,10 8,11 8,12 8,13 8,14 7,14 6,14 6,13 6,12 6,11 6,10 6,9 5,8 4,8 3,8 2,8 1,8 0,8 0,7 0,6".split(" ").map(s => s.split(",").map(Number));
const SEGURAS = [0, 8, 13, 21, 26, 34, 39, 47];
const PATIO = [[0, 0], [9, 0], [9, 9], [0, 9]];
const FINAL = [k => [k, 7], k => [7, k], k => [14 - k, 7], k => [7, 14 - k]];
let E = null, modo = "rocky", cuantos = 4, panel = null, lienzo, c, animando = false, espera = null;
let db = null, canal = null, sala = null, yo = 0, partida = 0;
const $ = s => panel.querySelector(s);
const extras = window.salaExtras(); // chat, quién está en la sala y final
const pausa = ms => new Promise(r => setTimeout(r, ms));
const decir = t => { if (typeof hablar === "function") hablar(t); };

// ---------- Sonidos ----------
let audio = null;
function tono(f, d = .09, cuando = 0, tipo = "triangle", fin = f) {
  try {
    audio = audio || new AudioContext(); audio.resume();
    const t = audio.currentTime + cuando, o = audio.createOscillator(), g = audio.createGain();
    o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(fin, t + d);
    g.gain.setValueAtTime(.16, t); g.gain.exponentialRampToValueAtTime(.001, t + d);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + d);
  } catch (e) {}
}
const sPaso = () => tono(520, .07, 0, "triangle", 760);
const sDado = () => [0, 1, 2, 3, 4].forEach(i => tono(180 + Math.random() * 250, .04, i * .06, "square"));
const sComer = () => { tono(600, .35, 0, "sawtooth", 80); tono(130, .2, .3, "square", 60); };
const sMeta = () => [523, 659, 784, 1047].forEach((f, i) => tono(f, .18, i * .11));

// ---------- Reglas ----------
// avance de una ficha: -1 patio, 0-50 pista, 51-55 pasillo, 56 meta
function nuevo(n) {
  const col = n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n);
  return { n, col, unidos: 1, turno: 0, dado: 0, ultimo: 0, seises: 0, gana: -1, tiros: 0, f: col.map(() => [-1, -1, -1, -1]) };
}
const celda = (color, p) => (color * 13 + p) % 52;
const movibles = e => e.dado ? [0, 1, 2, 3].filter(i => { const p = e.f[e.turno][i]; return p < 0 ? e.dado === 6 : p + e.dado <= 56; }) : [];
function siguiente(e) { e.turno = (e.turno + 1) % e.n; e.seises = 0; e.dado = 0; }
function tirar(e, d) {
  e = structuredClone(e); e.dado = e.ultimo = d;
  e.tiros = (e.tiros || 0) + 1;
  e.seises = d === 6 ? e.seises + 1 : 0;
  if (e.seises === 3) siguiente(e); // tres seises seguidos: pierde el turno
  return e;
}
function mover(e, i) {
  e = structuredClone(e);
  const t = e.turno, p = e.f[t][i], q = p < 0 ? 0 : p + e.dado, color = e.col[t];
  e.f[t][i] = q;
  let comio = false;
  if (q <= 50 && !SEGURAS.includes(celda(color, q)))
    e.f.forEach((fs, j) => j !== t && fs.forEach((r, k) => {
      if (r >= 0 && r <= 50 && celda(e.col[j], r) === celda(color, q)) { e.f[j][k] = -1; comio = true; }
    }));
  if (e.f[t].every(r => r === 56)) { e.gana = t; e.dado = 0; }
  else if (e.dado === 6 || comio || q === 56) e.dado = 0; // juega otra vez
  else siguiente(e);
  return e;
}
function elegir(e) {
  const t = e.turno, color = e.col[t];
  const peligro = (q) => q >= 0 && q <= 50 && !SEGURAS.includes(celda(color, q)) && e.f.some((fs, j) => j !== t && fs.some(r => {
    const d = (celda(color, q) - celda(e.col[j], r) + 52) % 52; return r >= 0 && r <= 50 && d > 0 && d <= 6; }));
  const nota = i => {
    const p = e.f[t][i], n = mover(e, i), q = n.f[t][i];
    const comio = n.f.some((fs, j) => j !== t && fs.some((r, k) => r < 0 && e.f[j][k] >= 0));
    return q + (comio ? 200 : 0) + (q === 56 ? 150 : 0) + (p < 0 ? 100 : 0) + (q > 50 ? 40 : 0) - (peligro(q) ? 60 : 0) + (peligro(p) ? 50 : 0);
  };
  return movibles(e).sort((a, b) => nota(b) - nota(a))[0];
}

// ---------- Dibujo ----------
function punto(j, i, p) { // centro de una ficha, en casillas
  const color = E.col[j];
  if (p < 0) return [PATIO[color][0] + 2 + (i % 2) * 2, PATIO[color][1] + 2 + Math.floor(i / 2) * 2];
  if (p === 56) { const o = [[6.65, 7.5], [7.5, 6.65], [8.35, 7.5], [7.5, 8.35]][color]; return [o[0] + (i % 2) * .2 - .1, o[1] + (i > 1) * .2 - .1]; }
  const [x, y] = p > 50 ? FINAL[color](p - 50) : PISTA[celda(color, p)];
  return [x + .5, y + .5];
}
const S = 40;
function circulo(x, y, r, color, borde) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = color; c.fill(); if (borde) { c.strokeStyle = borde; c.lineWidth = 2; c.stroke(); } }
function caja(x, y, color) { c.fillStyle = color; c.fillRect(x * S, y * S, S, S); c.strokeStyle = "#7b6a55"; c.lineWidth = 1; c.strokeRect(x * S, y * S, S, S); }
function estrella(x, y, color) {
  c.beginPath();
  for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 6 : 15; c.lineTo(x + r * Math.cos(a), y + r * Math.sin(a)); }
  c.closePath(); c.fillStyle = color; c.fill();
}
function tablero() {
  c.fillStyle = "#fbf6ea"; c.fillRect(0, 0, 600, 600);
  PATIO.forEach(([x, y], k) => {
    const g = c.createLinearGradient(x * S, y * S, (x + 6) * S, (y + 6) * S);
    g.addColorStop(0, COL[k]); g.addColorStop(1, "#0006"); c.fillStyle = COL[k]; c.fillRect(x * S, y * S, 6 * S, 6 * S); c.fillStyle = g; c.globalAlpha = .35; c.fillRect(x * S, y * S, 6 * S, 6 * S); c.globalAlpha = 1;
    circulo((x + 3) * S, (y + 3) * S, 2.3 * S, "#fbf6ea");
    for (let i = 0; i < 4; i++) circulo((x + 2 + (i % 2) * 2) * S, (y + 2 + Math.floor(i / 2) * 2) * S, 22, COL[k] + "55", COL[k]);
  });
  PISTA.forEach(([x, y], i) => {
    const inicio = i % 13 === 0;
    caja(x, y, inicio ? COL[i / 13] : "#fff");
    if (SEGURAS.includes(i)) estrella((x + .5) * S, (y + .5) * S, inicio ? "#fff" : "#b9a98c");
  });
  FINAL.forEach((f, k) => { for (let j = 1; j <= 5; j++) caja(...f(j), COL[k]); });
  [[[6, 6], [6, 9]], [[6, 6], [9, 6]], [[9, 6], [9, 9]], [[6, 9], [9, 9]]].forEach(([a, b], k) => {
    c.beginPath(); c.moveTo(a[0] * S, a[1] * S); c.lineTo(b[0] * S, b[1] * S); c.lineTo(300, 300); c.closePath();
    c.fillStyle = COL[k]; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 2; c.stroke();
  });
}
function dibujar(pos) {
  if (!panel || !E) return;
  tablero();
  const juego = miTurno() ? movibles(E) : [], vistas = {};
  E.f.forEach((fs, j) => fs.forEach((p, i) => {
    let [x, y] = pos?.[j]?.[i] !== undefined ? punto(j, i, pos[j][i]) : punto(j, i, p);
    const k = x + "," + y, n = vistas[k] = (vistas[k] || 0) + 1;
    x = x * S + (n - 1) * 7; y = y * S - (n - 1) * 5;
    if (j === E.turno && juego.includes(i)) circulo(x, y, 21, "#fff9", "#222");
    circulo(x + 2, y + 5, 15, "#0005");
    const color = COL[E.col[j]], g = c.createRadialGradient(x - 6, y - 7, 2, x, y, 17);
    g.addColorStop(0, "#fff"); g.addColorStop(.35, color); g.addColorStop(1, "#000a");
    circulo(x, y, 15, color); circulo(x, y, 15, g, "#fff"); circulo(x, y, 6, color, "#fff8");
  }));
  pintarDado(E.ultimo || 1, E.col[E.turno]);
  cabecera();
}

const PLURAL = ["ROJAS", "VERDES", "AMARILLAS", "AZULES"];
function cabecera() {
  const color = E.col[E.turno], esperando = sala && E.unidos < E.n;
  $("#lu-titulo").textContent = sala ? "Sala " + sala : "Ludo";
  if (E.gana >= 0) $("#lu-estado").textContent = "🏆 ¡Ganó el " + NOM[E.col[E.gana]] + "!";
  else $("#lu-estado").innerHTML = "Turno del color: " + NOM[color] + '<span class="muestra" style="background:' + COL[color] + '"></span>';
  extras.montar(panel.querySelector(".sx-arriba"), panel.querySelector(".sx-abajo"), !!sala);
  // el final se muestra cuando la última ficha ya llegó
  if (!animando) extras.fin(panel, E.gana >= 0 ? "Ganó el " + NOM[E.col[E.gana]] : null,
    !sala && modo === "rocky" && E.gana > 0 ? "🤖" : "🏆");
  const mio = sala ? E.col[yo] : modo === "rocky" ? E.col[0] : null;
  $("#lu-color").textContent = mio !== null ? "Juegas con " + PLURAL[mio] : "Varios jugadores en un celular";
  $("#lu-pista").textContent = E.gana >= 0 ? "" :
    esperando ? "Esperando jugadores (" + E.unidos + "/" + E.n + ")" : E.dado ? "Mueve una ficha" : "Tira el dado";
}

function pintarDado(v, color) {
  const d = $("#lu-dado");
  d.style.background = COL[color];
  d.innerHTML = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(k => "<i" + ([[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][v - 1].includes(k) ? ' class="p"' : "") + "></i>").join("");
}
// El dado gira 4 segundos, cada vez más lento, y se detiene en el número
async function girarDado(final, color, esta) {
  const d = $("#lu-dado");
  d.classList.add("girando");
  $("#lu-pista").textContent = "Girando el dado...";
  const inicio = Date.now();
  let espacio = 70;
  while (Date.now() - inicio < 4000 - espacio && esta === partida) {
    pintarDado(1 + Math.floor(Math.random() * 6), color);
    tono(200 + Math.random() * 250, .04, 0, "square");
    await pausa(espacio);
    espacio *= 1.08;
  }
  d.classList.remove("girando");
  if (esta !== partida) return;
  pintarDado(final, color);
  tono(880, .18);
  await pausa(350);
}

// ---------- Turnos y animación ----------
const listo = () => E && E.gana < 0 && !animando && (!sala || E.unidos === E.n);
const miTurno = () => listo() && (sala ? E.turno === yo : modo === "local" || E.turno === 0);
async function aplicar(n) {
  const antes = E, esta = partida; animando = true;
  if (panel && (n.tiros || 0) > (antes.tiros || 0)) await girarDado(n.ultimo, antes.col[antes.turno], esta);
  if (esta !== partida) return; // se reinició o se cerró mientras giraba
  E = { ...n, f: antes.f }; // muestra el dado antes de mover
  const pos = structuredClone(antes.f);
  for (let j = 0; j < n.f.length; j++) for (let i = 0; i < 4; i++) {
    let p = antes.f[j][i]; const q = n.f[j][i];
    while (q >= 0 && p < q && panel && esta === partida) { p = p < 0 ? 0 : p + 1; pos[j][i] = p; sPaso(); dibujar(pos); await pausa(170); }
    if (q === 56 && antes.f[j][i] !== 56) sMeta();
  }
  if (n.f.some((fs, j) => fs.some((q, i) => q < 0 && antes.f[j][i] >= 0))) sComer();
  if (esta !== partida) return;
  E = n; animando = false; dibujar();
  if (n.gana >= 0 && antes.gana < 0) { sMeta(); decir("¡Ganó el " + NOM[n.col[n.gana]] + "!"); }
  seguir();
}
async function jugar(n) {
  if (sala) {
    const { error } = await db.from("ludo_salas").update({ estado: n }).eq("codigo", sala);
    if (error) return aviso("No se envió la jugada. Revisa tu internet.");
  }
  await aplicar(n);
}
function lanzar() {
  if (!miTurno() || E.dado) return;
  jugar(tirar(E, 1 + Math.floor(Math.random() * 6)));
}
// pasa el turno sin jugada, mueve la única ficha o juega Rocky
function seguir() {
  clearTimeout(espera);
  if (!panel || !listo()) return;
  const robot = !sala && modo === "rocky" && E.turno !== 0;
  if (!robot && !miTurno()) return;
  if (E.dado) {
    const m = movibles(E);
    if (!m.length) espera = setTimeout(() => { const n = structuredClone(E); siguiente(n); jugar(n); }, 900);
    else if (robot || m.length === 1) espera = setTimeout(() => jugar(mover(E, elegir(E))), 600);
  } else if (robot) espera = setTimeout(() => jugar(tirar(E, 1 + Math.floor(Math.random() * 6))), 800);
}
function tocar(ev) {
  if (!miTurno() || !E.dado) return;
  const r = lienzo.getBoundingClientRect(), x = (ev.clientX - r.left) * 15 / r.width, y = (ev.clientY - r.top) * 15 / r.height;
  let mejor = null, min = 1.2;
  movibles(E).forEach(i => { const [a, b] = punto(E.turno, i, E.f[E.turno][i]), d = Math.hypot(a - x, b - y); if (d < min) { min = d; mejor = i; } });
  if (mejor !== null) { clearTimeout(espera); jugar(mover(E, mejor)); }
}

// ---------- En línea ----------
const aviso = t => { if (panel) $("#lu-aviso").textContent = t; };
async function conectar() {
  if (db) return;
  const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  db = createClient(URL_DB, CLAVE);
}
const leer = async codigo => (await db.from("ludo_salas").select().eq("codigo", codigo).maybeSingle()).data;
async function refrescar() {
  if (!sala || animando) return;
  const fila = await leer(sala);
  if (fila && sala && !animando && JSON.stringify(fila.estado) !== JSON.stringify(E)) aplicar(fila.estado);
}
let sondeo = null;
function entrar(codigo, asiento, estado) {
  partida++; animando = false; sala = codigo; yo = asiento; E = estado;
  canal = db.channel("ludo-" + codigo).on("postgres_changes",
    { event: "UPDATE", schema: "public", table: "ludo_salas", filter: "codigo=eq." + codigo }, () => refrescar());
  extras.escuchar(canal, NOM[estado.col[asiento]]);
  canal.subscribe(x => { if (x === "SUBSCRIBED") { extras.anunciar(); refrescar(); } });
  sondeo = setInterval(refrescar, 4000); // por si se pierde un aviso
  menu(); dibujar();
}
async function crear() {
  aviso("Creando sala...");
  try {
    await conectar();
    for (let k = 0; k < 5; k++) {
      const codigo = String(1000 + Math.floor(Math.random() * 9000)), estado = nuevo(cuantos);
      const { error } = await db.from("ludo_salas").insert({ codigo, estado });
      if (!error) { aviso("Comparte el código " + codigo); return entrar(codigo, 0, estado); }
    }
  } catch (e) {}
  aviso("No se pudo crear la sala.");
}
async function unirse() {
  const codigo = $("#lu-codigo").value.trim();
  aviso("Entrando...");
  try {
    await conectar();
    for (let k = 0; k < 4; k++) {
      const fila = await leer(codigo);
      if (!fila) return aviso("No encontré esa sala.");
      const e = fila.estado, asiento = e.unidos;
      if (asiento >= e.n) return aviso("La sala está llena.");
      const n = { ...e, unidos: asiento + 1 };
      // solo entra si nadie más tomó ese lugar a la vez
      const { data } = await db.from("ludo_salas").update({ estado: n }).eq("codigo", codigo).eq("estado->unidos", asiento).select();
      if (data?.length) { aviso(""); return entrar(codigo, asiento, n); }
    }
    aviso("Intenta otra vez.");
  } catch (e) { aviso("No se pudo conectar."); }
}
function dejarSala() { if (canal) db.removeChannel(canal); clearInterval(sondeo); canal = sala = null; yo = 0; extras.salir(); }
function reiniciar() {
  clearTimeout(espera); partida++; animando = false; aviso("");
  if (sala) { const n = nuevo(E.n); n.unidos = E.unidos; return jugar(n); }
  E = nuevo(cuantos); dibujar(); seguir();
}

// ---------- Pantalla ----------
function menu() {
  const m = $("#lu-menu");
  const b = (id, t, activo) => '<button data-a="' + id + '"' + (activo ? ' class="act"' : "") + ">" + t + "</button>";
  m.innerHTML = sala ? b("nueva", "Nueva partida") + b("dejar", "Dejar sala") :
    b("rocky", "Contra Rocky", modo === "rocky") + b("local", "En un celular", modo === "local") + "<br>Jugadores: " +
    [2, 3, 4].map(n => b("n" + n, n, cuantos === n)).join("") + "<br>" + b("nueva", "Nueva partida") +
    b("crear", "Crear sala") + '<input id="lu-codigo" inputmode="numeric" maxlength="4" placeholder="Código">' + b("unir", "Unirse");
  m.querySelectorAll("button").forEach(x => x.onclick = () => {
    const a = x.dataset.a;
    x.classList.add("pulsado"); tono(700, .06);
    setTimeout(() => x.classList.remove("pulsado"), 600);
    if (a === "rocky" || a === "local") { modo = a; menu(); reiniciar(); }
    else if (a[0] === "n" && a.length === 2) { cuantos = +a[1]; menu(); reiniciar(); }
    else if (a === "nueva") reiniciar();
    else if (a === "crear") crear();
    else if (a === "unir") unirse();
    else { dejarSala(); menu(); reiniciar(); }
  });
}
function abrir() {
  if (panel) return;
  panel = document.createElement("div"); panel.id = "ludo";
  panel.innerHTML = `<style>
    #ludo{position:fixed;inset:0;z-index:40;overflow:auto;padding:10px;box-sizing:border-box;background:linear-gradient(#10233f,#04070d);color:#eef6ff;text-align:center;font-family:system-ui,sans-serif}
    #ludo canvas{width:100%;max-width:min(520px,68vh);border:6px solid #8a5a36;border-radius:14px;box-shadow:0 8px 24px #000a}
    #ludo button,#ludo input{margin:3px;padding:9px 12px;background:#173a5e;color:#eef6ff;border:1px solid #3d6b99;border-radius:12px;font-size:15px}
    #ludo input{width:80px}
    #ludo button.act{background:#2a78b8;border-color:#8fd3ff}
    #ludo button:active,#ludo button.pulsado{background:#f9b915;color:#111;transform:scale(.93)}
    #ludo .titulo { margin: 0 0 8px; font-size: 26px; color: #6fd8ff; }
    #ludo .turno { margin: 0; font-size: 19px; font-weight: bold; }
    #ludo .color { margin: 6px 0 12px; font-size: 16px; }
    #ludo .muestra { display: inline-block; width: 14px; height: 14px; margin-left: 6px; border-radius: 50%; border: 2px solid #f5e9d0; vertical-align: -2px; }
    #ludo .reglas { max-width: 420px; margin: 16px auto 0; padding: 12px 16px; box-sizing: border-box; text-align: left; background: #0a1624; border: 1px solid #1d3a52; border-radius: 14px; font-size: 14px; line-height: 1.45; }
    #ludo .reglas h4 { margin: 0 0 6px; font-size: 16px; text-align: center; }
    #ludo .reglas ul { margin: 0; padding-left: 18px; }
    #ludo #lu-pista{margin:8px 0 4px;font-size:15px}
    #ludo #lu-salir{display:block;margin:0 0 0 auto;width:42px;height:42px;padding:0;border-radius:50%;background:#7a1f2b;font-size:20px}
    #ludo #lu-dado.girando{animation:lu-giro .45s linear infinite}
    @keyframes lu-giro{50%{transform:rotate(180deg) scale(1.15)}100%{transform:rotate(360deg)}}
    #ludo #lu-dado{display:inline-grid;grid-template:repeat(3,1fr)/repeat(3,1fr);width:66px;height:66px;padding:8px;border:3px solid #fff;vertical-align:middle}
    #lu-dado i{width:11px;height:11px;border-radius:50%;place-self:center}
    #lu-dado i.p{background:#fff}
  </style><button id="lu-salir" aria-label="Salir">✕</button><h2 id="lu-titulo" class="titulo"></h2><p id="lu-estado" class="turno"></p><p id="lu-color" class="color"></p><div class="sx-arriba"></div><canvas width="600" height="600"></canvas><p id="lu-pista"></p><button id="lu-dado" aria-label="Tirar el dado"></button><p id="lu-aviso"></p><div class="sx-abajo"></div><div id="lu-menu"></div><div class="reglas"><h4>Reglas</h4><ul>
  <li>Cada jugador tiene 4 fichas. Gana quien lleve las 4 a la meta.</li>
  <li>Para sacar una ficha del patio necesitas un 6.</li>
  <li>Vuelves a tirar si sacas un 6, comes una ficha o llegas a la meta.</li>
  <li>Con tres 6 seguidos pierdes el turno.</li>
  <li>Si caes en la casilla de un rival, lo comes y su ficha regresa al patio.</li>
  <li>En las casillas con estrella y en las de salida nadie puede ser comido.</li>
  <li>Para entrar a la meta necesitas el número exacto. Si no puedes mover, pasa el turno.</li>
</ul></div>`;
  ["click","pointerdown","pointerup","pointermove","touchstart","touchmove","touchend","keydown","keyup"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  lienzo = $("canvas"); c = lienzo.getContext("2d");
  lienzo.onclick = tocar;
  $("#lu-dado").onclick = lanzar;
  $("#lu-salir").onclick = cerrar;
  if (!E) E = nuevo(cuantos);
  menu(); dibujar(); seguir();
}
function cerrar() { clearTimeout(espera); partida++; animando = false; panel?.remove(); panel = null; }
// Rocky no se duerme mientras juegan
setInterval(() => { if (panel) try { if (["neutral", "aburrido", "sueno", "dormir"].includes(emo)) cara("nerd"); } catch (e) {} }, 2000);

const oyoSinLudo = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase();
  if (panel) {
    if (/\b(salir|cerrar|terminar)\b/.test(t)) cerrar();
    else if (/\b(tira|tirar|lanza|lanzar)\b/.test(t)) lanzar();
    return;
  }
  if (/\b(juguemos|jugar|juega|jugamos)\b.*\b(ludo|ludoteca)\b/.test(t)) return abrir();
  oyoSinLudo(texto);
};
const btn = document.createElement("button");
btn.textContent = "🎲 ludo";
btn.dataset.cat = "Juegos";
btn.onclick = e => { e.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
