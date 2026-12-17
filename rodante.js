// rodante.js — Juego de inclinación para Rocky (acelerómetro + giroscopio)
// Para cambiar el nombre del juego, edita la línea de abajo.
(function () {
'use strict';
const NOMBRE = 'Rodante';
const NIVELES = [["##########", "#S....#..#", "#.....#..#", "####..#..#", "#.....#..#", "#.o...#..#", "#..####..#", "#..#.....#", "#.o#.....#", "#..#..#..#", "#.....#..#", "#.....#.G#", "##########"], ["##########", "#S.#.....#", "#..#...o.#", "#..#..#..#", "#.o.o.#..#", "#.....#.o#", "#######..#", "#........#", "#.o......#", "#..#######", "#..#.....#", "#..#.....#", "#..#..#..#", "#.....#..#", "#.....#.G#", "##########"], ["##########", "#S...o...#", "#........#", "#######..#", "#...o.#..#", "#.#...#.o#", "#..#..#..#", "#.o#..#..#", "#..#.o#.##", "#..#..#..#", "#.o#.o.o.#", "#..#.....#", "#..#######", "#.o......#", "#.......G#", "##########"], ["##########", "#S.......#", "#...o..o.#", "#######..#", "#o.....#.#", "##...o...#", "#..#######", "#.o#.o...#", "#..#.#..o#", "#..####..#", "#........#", "#o..o..o.#", "#..#..#..#", "#.....#..#", "#...o.#.G#", "##########"], ["##########", "#S.......#", "#...#o.o.#", "#######..#", "#.....#o.#", "#.#.o###.#", "#..#..#..#", "#o.#....o#", "#..#.o...#", "#..####..#", "#o...o.o.#", "#........#", "#..####..#", "#........#", "#....o..G#", "##########"]];

// ---------- Ajustes de física (puedes tocarlos para cambiar la sensación) ----------
const RAD = 0.3;        // radio de la bola (en celdas)
const G = 62;           // fuerza de la inclinación (sube para que ruede más rápido)
const ROCE = 0.6;       // rozamiento al rodar
const VMAX = 15;        // velocidad máxima
const REBOTE = 0.38;    // cuánto rebota en las paredes
const GRADOS_MAX = 20;  // inclinación (en grados) que da la fuerza máxima
const VIBRACION = true; // false = el celular nunca vibra

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let ov, cv, ctx, hud = {}, msg;
let W = 0, H = 0, DPR = 1, cell = 20, angDib = 0, cache = null;
let activo = false, raf = 0, last = 0, acc = 0;
let lvl = 0, grid = [], R_ = 0, C_ = 0, inicio = { x: 1.5, y: 1.5 }, meta = { x: 1.5, y: 1.5 }, holes = [];
let b = { x: 1.5, y: 1.5, vx: 0, vy: 0 };
let estado = 'menu';              // menu | calibrando | jugando | cayendo | ganado
let anim = { t: 0, x: 0, y: 0 };
let tiempo = 0, caidasNivel = 0, totalT = 0, totalC = 0;
let tilt = { x: 0, y: 0 }, objetivo = { x: 0, y: 0 }, ref = null, sensorOK = false, sensorEsperado = false, curS = null, cal = { t: 0 };
const CAL_SEG = 2.1;     // segundos de la cuenta 3-2-1 para calibrar al empezar cada nivel
let teclas = {}, arrastre = null, shake = 0, confeti = [];
let rotM = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const PUNTOS = [[.7, .2, .68], [-.5, .5, .7], [.1, -.75, .65], [-.2, .1, .97], [.6, -.4, .69], [-.7, -.3, .65], [.2, .85, .48]];

// ---------- Sonido (todo sintetizado, no hace falta ningún archivo) ----------
let AC = null, master, rollGain, rollFilt, ruido, sonido = true, ultimoGolpe = 0;
function audio() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();
    master = AC.createGain(); master.gain.value = 0.9; master.connect(AC.destination);
    ruido = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
    const d = ruido.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const src = AC.createBufferSource(); src.buffer = ruido; src.loop = true;
    rollFilt = AC.createBiquadFilter(); rollFilt.type = 'bandpass'; rollFilt.frequency.value = 250; rollFilt.Q.value = 0.7;
    rollGain = AC.createGain(); rollGain.gain.value = 0;
    src.connect(rollFilt); rollFilt.connect(rollGain); rollGain.connect(master); src.start();
  } catch (e) { AC = null; }
}
function tono(tipo, f0, f1, t, dur, vol, destino) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(destino || master); o.start(t); o.stop(t + dur + 0.02);
}
function soplo(tipo, freq, q, t, dur, vol) {
  const n = AC.createBufferSource(); n.buffer = ruido;
  const f = AC.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; f.Q.value = q;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  n.connect(f); f.connect(g); g.connect(master); n.start(t, Math.random() * 0.5); n.stop(t + dur + 0.02);
}
function sonidoGolpe(imp) {
  if (!AC || !sonido) return;
  const t = AC.currentTime; if (t - ultimoGolpe < 0.05) return; ultimoGolpe = t;
  const v = clamp(imp / 12, 0.06, 1);
  tono('sine', 170 + 70 * v, 52, t, 0.17, 0.08 + 0.7 * v);                  // golpe sordo de madera
  soplo('bandpass', 1500 + Math.random() * 1500, 1.3, t, 0.07, 0.04 + 0.38 * v);  // chasquido seco
  if (v > 0.35) {                                                             // resonancia metálica de la bola
    tono('triangle', 1180 + Math.random() * 120, 1100, t, 0.16, 0.05 * v);
    tono('sine', 2310 + Math.random() * 200, 2200, t, 0.1, 0.03 * v);
  }
}
function sonidoCaida() {
  if (!AC || !sonido) return;
  const t = AC.currentTime;
  tono('sine', 1000, 130, t, 0.55, 0.16);                // silbido de caída
  soplo('lowpass', 700, 0.5, t + 0.05, 0.45, 0.18);      // roce
  tono('sine', 95, 38, t + 0.55, 0.35, 0.8);             // golpe hueco al fondo
  soplo('bandpass', 900, 1, t + 0.58, 0.25, 0.25);       // rebotecitos
  soplo('bandpass', 1300, 1, t + 0.78, 0.1, 0.12);
}
function sonidoVictoria(final) {
  if (!AC || !sonido) return;
  const t = AC.currentTime;
  const notas = final ? [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5] : [523.25, 659.25, 783.99, 1046.5];
  notas.forEach((f, i) => {
    const tt = t + i * (final ? 0.14 : 0.12);
    tono('triangle', f, f, tt, 0.55, 0.28);
    tono('sine', f * 2, f * 2, tt, 0.4, 0.08);
  });
  const tf = t + notas.length * (final ? 0.14 : 0.12) + 0.05;
  [523.25, 659.25, 783.99, 1046.5].forEach(f => tono('triangle', f, f, tf, final ? 1.6 : 1.0, 0.18));
  for (let i = 0; i < 6; i++) soplo('highpass', 6000, 0.7, tf + i * 0.07, 0.12, 0.07);   // destellos
}
function sonidoClic() { if (!AC || !sonido) return; const t = AC.currentTime; tono('sine', 660, 880, t, 0.08, 0.15); }
function vibrar(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

// ---------- Niveles ----------
function cargar(n) {
  lvl = n;
  const rows = NIVELES[n];
  R_ = rows.length; C_ = rows[0].length; holes = []; grid = [];
  for (let y = 0; y < R_; y++) {
    grid.push([]);
    for (let x = 0; x < C_; x++) {
      const ch = rows[y][x];
      if (ch === 'S') inicio = { x: x + 0.5, y: y + 0.5 };
      if (ch === 'G') meta = { x: x + 0.5, y: y + 0.5 };
      if (ch === 'o') holes.push({ x: x + 0.5, y: y + 0.5 });
      grid[y].push(ch === '#' ? '#' : '.');
    }
  }
  b = { x: inicio.x, y: inicio.y, vx: 0, vy: 0 };
  rotM = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  tiempo = 0; caidasNivel = 0; confeti = []; shake = 0;
  medir(); estado = (sensorOK || sensorEsperado) ? 'calibrando' : 'jugando'; cal.t = 0; acc = 0; ocultarMsg(); actualizarHud();
}

// ---------- Tablero pre-dibujado (madera, paredes con relieve, agujeros) ----------
function hacerCache() {
  const px = Math.max(8, cell * DPR);
  const c = document.createElement('canvas');
  c.width = Math.ceil(C_ * px); c.height = Math.ceil(R_ * px);
  const g = c.getContext('2d'); g.scale(px, px);
  const fondo = g.createLinearGradient(0, 0, C_, R_);
  fondo.addColorStop(0, '#c98f52'); fondo.addColorStop(1, '#a26a35');
  g.fillStyle = fondo; g.fillRect(0, 0, C_, R_);
  let sem = 7; const rnd = () => (sem = (sem * 16807) % 2147483647) / 2147483647;   // veta de madera siempre igual
  for (let i = 0; i < 90; i++) {
    g.strokeStyle = 'rgba(' + (rnd() < 0.5 ? '70,38,15' : '235,190,130') + ',' + (0.04 + rnd() * 0.08) + ')';
    g.lineWidth = 0.01 + rnd() * 0.04; g.beginPath();
    const y = rnd() * R_, x0 = rnd() * C_;
    g.moveTo(x0, y); g.bezierCurveTo(x0 + 2, y + (rnd() - 0.5) * 0.4, x0 + 5, y + (rnd() - 0.5) * 0.4, x0 + 9 + rnd() * 6, y + (rnd() - 0.5) * 0.3);
    g.stroke();
  }
  // sombras de las paredes sobre el piso
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 0.2 * px; g.shadowOffsetX = 0.12 * px; g.shadowOffsetY = 0.16 * px;
  g.fillStyle = '#000';
  for (let y = 0; y < R_; y++) for (let x = 0; x < C_; x++) if (grid[y][x] === '#') g.fillRect(x, y, 1, 1);
  g.restore();
  // costado oscuro de las paredes (altura) y luego la cara de arriba
  g.fillStyle = '#5a3416';
  for (let y = 0; y < R_; y++) for (let x = 0; x < C_; x++) if (grid[y][x] === '#') g.fillRect(x, y + 0.1, 1, 1);
  const tapa = g.createLinearGradient(0, 0, C_, R_);
  tapa.addColorStop(0, '#f0c98f'); tapa.addColorStop(1, '#d8a566');
  g.fillStyle = tapa;
  for (let y = 0; y < R_; y++) for (let x = 0; x < C_; x++) if (grid[y][x] === '#') g.fillRect(x, y - 0.02, 1, 1.0);
  g.fillStyle = 'rgba(255,255,255,.18)';
  for (let y = 0; y < R_; y++) for (let x = 0; x < C_; x++) if (grid[y][x] === '#' && (y === 0 || grid[y - 1][x] !== '#')) g.fillRect(x, y - 0.02, 1, 0.05);
  // agujeros
  holes.forEach(h => {
    const r = g.createRadialGradient(h.x, h.y, 0.02, h.x, h.y, 0.46);
    r.addColorStop(0, '#000'); r.addColorStop(0.7, '#0d0703'); r.addColorStop(1, '#3a2210');
    g.fillStyle = r; g.beginPath(); g.arc(h.x, h.y, 0.46, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,220,170,.35)'; g.lineWidth = 0.04; g.beginPath(); g.arc(h.x, h.y + 0.01, 0.46, 0.15, Math.PI - 0.15); g.stroke();
  });
  // meta (agujero verde luminoso)
  const gl = g.createRadialGradient(meta.x, meta.y, 0.05, meta.x, meta.y, 0.75);
  gl.addColorStop(0, 'rgba(57,255,20,.85)'); gl.addColorStop(0.5, 'rgba(57,255,20,.25)'); gl.addColorStop(1, 'rgba(57,255,20,0)');
  g.fillStyle = gl; g.beginPath(); g.arc(meta.x, meta.y, 0.75, 0, 7); g.fill();
  const rm = g.createRadialGradient(meta.x, meta.y, 0.02, meta.x, meta.y, 0.42);
  rm.addColorStop(0, '#031'); rm.addColorStop(1, '#0a3d14');
  g.fillStyle = rm; g.beginPath(); g.arc(meta.x, meta.y, 0.42, 0, 7); g.fill();
  g.strokeStyle = '#39ff14'; g.lineWidth = 0.06; g.beginPath(); g.arc(meta.x, meta.y, 0.42, 0, 7); g.stroke();
  cache = c;
}

// ---------- Física ----------
function paso(dt) {
  const tb = tilt;      // la inclinación ya viene en los ejes del celular, igual que el tablero
  b.vx += tb.x * G * dt; b.vy += tb.y * G * dt;
  const f = Math.exp(-ROCE * dt); b.vx *= f; b.vy *= f;
  const sp = Math.hypot(b.vx, b.vy);
  if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
  b.x += b.vx * dt; b.y += b.vy * dt;
  // giro de la bola (para ver cómo rueda)
  if (sp > 0.01) {
    const th = sp * dt / RAD, ax = -b.vy / sp, ay = b.vx / sp, c = Math.cos(th), s = Math.sin(th), m = rotM, n = [];
    for (let i = 0; i < 3; i++) {
      const px = m[i * 3], py = m[i * 3 + 1], pz = m[i * 3 + 2];
      const cx = ay * pz, cy = -ax * pz, cz = ax * py - ay * px;       // eje × punto
      const d = ax * px + ay * py;
      n.push(px * c + cx * s + ax * d * (1 - c), py * c + cy * s + ay * d * (1 - c), pz * c + cz * s);
    }
    rotM = n;
  }
  // paredes
  const cx0 = Math.floor(b.x), cy0 = Math.floor(b.y);
  for (let j = cy0 - 1; j <= cy0 + 1; j++) for (let i = cx0 - 1; i <= cx0 + 1; i++) {
    if (!grid[j] || grid[j][i] !== '#') continue;
    const qx = clamp(b.x, i, i + 1), qy = clamp(b.y, j, j + 1);
    let dx = b.x - qx, dy = b.y - qy, d = Math.hypot(dx, dy);
    if (d >= RAD) continue;
    if (d < 1e-6) { dx = b.x - (i + 0.5); dy = b.y - (j + 0.5); d = Math.hypot(dx, dy) || 1; }
    const nx = dx / d, ny = dy / d;
    b.x += nx * (RAD - d); b.y += ny * (RAD - d);
    const vn = b.vx * nx + b.vy * ny;
    if (vn < 0) {
      b.vx -= (1 + REBOTE) * vn * nx; b.vy -= (1 + REBOTE) * vn * ny;
      b.vx *= 0.995; b.vy *= 0.995;
      if (-vn > 1.3) golpe(-vn);
    }
  }
  // agujeros: la bola se siente atraída al borde y cae
  for (const h of holes) {
    const d = Math.hypot(b.x - h.x, b.y - h.y);
    if (d < 0.6) {
      if (d > 0.001) { const a = 16 * (1 - d / 0.6) * dt; b.vx += (h.x - b.x) / d * a; b.vy += (h.y - b.y) / d * a; }
      if (d < 0.26) { caer(h); return; }
    }
  }
  const dm = Math.hypot(b.x - meta.x, b.y - meta.y);
  if (dm < 0.55 && dm > 0.001) { const a = 14 * (1 - dm / 0.55) * dt; b.vx += (meta.x - b.x) / dm * a; b.vy += (meta.y - b.y) / dm * a; }
  if (dm < 0.22) ganar();
}
function golpe(imp) {
  sonidoGolpe(imp);
  if (imp > 4) shake = Math.max(shake, Math.min(1, (imp - 4) / 10));
  if (VIBRACION && imp > 7) vibrar(Math.round(clamp(imp, 7, 12)));   // toquecito corto, como una bolita pequeña
}
function caer(h) {
  estado = 'cayendo'; anim = { t: 0, x: h.x, y: h.y, sx: b.x, sy: b.y };
  sonidoCaida(); if (VIBRACION) vibrar(30);
}
function ganar() {
  estado = 'ganado'; anim = { t: 0, x: meta.x, y: meta.y, sx: b.x, sy: b.y };
  totalT += tiempo; totalC += caidasNivel;
  const ultimo = lvl === NIVELES.length - 1;
  sonidoVictoria(ultimo); if (VIBRACION) vibrar([30, 60, 30]);
  lanzarConfeti(ultimo ? 160 : 90);
  let mejor = null;
  try {
    const k = 'rodanteMejor' + lvl, p = parseFloat(localStorage.getItem(k));
    mejor = (!isNaN(p) && p <= tiempo) ? p : tiempo;
    if (mejor === tiempo) localStorage.setItem(k, String(tiempo));
  } catch (e) {}
  setTimeout(() => { if (activo && estado === 'ganado') mostrarVictoria(ultimo, mejor); }, 900);
}

// ---------- Dibujo ----------
function medir() {
  if (!cv) return;
  DPR = Math.min(window.devicePixelRatio || 1, 3);
  W = innerWidth; H = innerHeight;
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  cv.style.width = W + 'px'; cv.style.height = H + 'px';
  angDib = angulo();
  const top = 58 + 8, lado = 10, abajo = 10;
  const aw = W - lado * 2, ah = H - top - abajo;
  const de_lado = angDib === 90 || angDib === 270;
  cell = de_lado ? Math.min(aw / R_, ah / C_) : Math.min(aw / C_, ah / R_);
  if (R_) hacerCache();
}
function aPantalla() {   // transformación tablero -> pantalla (en unidades de celda)
  const top = 58 + 8, cxp = W / 2, cyp = top + (H - top - 10) / 2;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.translate(cxp, cyp);
  ctx.rotate(-angDib * Math.PI / 180);   // el tablero siempre queda fijo respecto al cuerpo del celular
  ctx.scale(cell, cell); ctx.translate(-C_ / 2, -R_ / 2);
}
function dibujar() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
  aPantalla();
  if (shake > 0.01) ctx.translate((Math.random() - 0.5) * shake * 0.04, (Math.random() - 0.5) * shake * 0.04);
  if (cache) ctx.drawImage(cache, 0, 0, C_, R_);
  // sombra y bola
  let bx = b.x, by = b.y, esc = 1;
  if (estado === 'cayendo' || estado === 'ganado') {
    const k = clamp(anim.t / (estado === 'cayendo' ? 0.5 : 0.35), 0, 1);
    bx = anim.sx + (anim.x - anim.sx) * k; by = anim.sy + (anim.y - anim.sy) * k; esc = 1 - k * 0.92;
  }
  const r = RAD * esc, ox = 0.06 + tilt.x * 0.05, oy = 0.09 + tilt.y * 0.05;
  const sh = ctx.createRadialGradient(bx + ox, by + oy, r * 0.2, bx + ox, by + oy, r * 1.25);
  sh.addColorStop(0, 'rgba(0,0,0,.55)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(bx + ox, by + oy, r * 1.25, 0, 7); ctx.fill();
  const cuerpo = ctx.createRadialGradient(bx - r * 0.38, by - r * 0.42, r * 0.08, bx, by, r);
  cuerpo.addColorStop(0, '#ffffff'); cuerpo.addColorStop(0.25, '#d6dde4'); cuerpo.addColorStop(0.7, '#6d7883'); cuerpo.addColorStop(1, '#1c2228');
  ctx.fillStyle = cuerpo; ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(bx, by, r, 0, 7); ctx.clip();
  ctx.fillStyle = 'rgba(20,28,36,.38)';
  for (const p of PUNTOS) {      // manchitas que giran con la bola
    const x = rotM[0] * p[0] + rotM[1] * p[1] + rotM[2] * p[2], y = rotM[3] * p[0] + rotM[4] * p[1] + rotM[5] * p[2], z = rotM[6] * p[0] + rotM[7] * p[1] + rotM[8] * p[2];
    if (z > 0.1) { ctx.beginPath(); ctx.ellipse(bx + x * r, by + y * r, r * 0.16 * z, r * 0.16, 0, 0, 7); ctx.fill(); }
  }
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(bx - r * 0.38, by - r * 0.45, r * 0.2, r * 0.12, -0.6, 0, 7); ctx.fill();
  // confeti (en pantalla)
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (estado === 'calibrando') {
    const n = Math.max(1, Math.ceil(3 - cal.t / (CAL_SEG / 3)));
    ctx.fillStyle = 'rgba(4,7,13,.6)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.fillStyle = '#cfe'; ctx.font = '600 17px system-ui,sans-serif';
    ctx.fillText('Sostén el celular como vas a jugar', W / 2, H / 2 - 80);
    ctx.fillText('y mantenlo quieto…', W / 2, H / 2 - 54);
    ctx.fillStyle = '#6af4ff'; ctx.font = '800 96px system-ui,sans-serif'; ctx.fillText(String(n), W / 2, H / 2 + 28);
  }
  for (const c of confeti) {
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.globalAlpha = clamp(c.vida, 0, 1);
    ctx.fillStyle = c.col; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
  }
}
function lanzarConfeti(n) {
  const top = 58 + 8, cxp = W / 2, cyp = top + (H - top - 10) / 2;
  let sx = (meta.x - C_ / 2) * cell, sy = (meta.y - R_ / 2) * cell;
  { const r = -angDib * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), px = sx; sx = px * c - sy * s; sy = px * s + sy * c; }
  const cols = ['#39ff14', '#6af4ff', '#ffd93b', '#ff5d8f', '#ffffff', '#ff9d2e'];
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * 380;
    confeti.push({ x: cxp + sx, y: cyp + sy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 220, r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, col: cols[i % cols.length], vida: 1.4 + Math.random() });
  }
}

// ---------- Bucle principal ----------
function frame(ts) {
  if (!activo) return;
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if (W !== innerWidth || H !== innerHeight || angDib !== angulo()) { if (angDib !== angulo()) { if (estado === 'jugando') iniciarCalib(); else ref = null; } medir(); }
  // control: sensor, o dedo/teclado si no hay sensor
  if (!sensorOK && estado !== 'calibrando') {
    let tx = 0, ty = 0;
    if (arrastre) { tx = clamp(arrastre.dx / 110, -1, 1); ty = clamp(arrastre.dy / 110, -1, 1); }
    if (teclas.ArrowLeft || teclas.a) tx -= 1; if (teclas.ArrowRight || teclas.d) tx += 1;
    if (teclas.ArrowUp || teclas.w) ty -= 1; if (teclas.ArrowDown || teclas.s) ty += 1;
    tx = clamp(tx, -1, 1); ty = clamp(ty, -1, 1);
    const ar = angDib * Math.PI / 180, ca = Math.cos(ar), sa = Math.sin(ar);   // de pantalla a ejes del tablero
    objetivo.x = tx * ca - ty * sa; objetivo.y = tx * sa + ty * ca;
  }
  const k = Math.min(1, dt * 24);
  tilt.x += (objetivo.x - tilt.x) * k; tilt.y += (objetivo.y - tilt.y) * k;
  if (estado === 'calibrando') {
    cal.t += dt; objetivo.x = objetivo.y = 0;
    if (cal.t >= CAL_SEG) { ref = (sensorOK && curS) ? { x: curS.x, y: curS.y } : null; estado = 'jugando'; acc = 0; sonidoClic(); }
  } else if (estado === 'jugando') {
    acc += dt; tiempo += dt;
    while (acc >= 1 / 120) { paso(1 / 120); acc -= 1 / 120; if (estado !== 'jugando') break; }
  } else if (estado === 'cayendo') {
    anim.t += dt; tiempo += dt;
    if (anim.t > 1.1) { caidasNivel++; b = { x: inicio.x, y: inicio.y, vx: 0, vy: 0 }; estado = 'jugando'; acc = 0; actualizarHud(); }
  } else if (estado === 'ganado') anim.t += dt;
  for (const c of confeti) { c.vy += 520 * dt; c.vx *= 0.99; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt; c.vida -= dt * 0.55; }
  confeti = confeti.filter(c => c.vida > 0 && c.y < H + 40);
  shake *= Math.exp(-9 * dt);
  // sonido de rodar
  if (AC && rollGain) {
    const sp = estado === 'jugando' ? Math.hypot(b.vx, b.vy) : 0, t = AC.currentTime;
    rollGain.gain.setTargetAtTime(sonido ? Math.min(0.32, sp * sp * 0.012 + sp * 0.01) : 0, t, 0.05);
    rollFilt.frequency.setTargetAtTime(140 + sp * 85, t, 0.05);
  }
  actualizarHud();
  dibujar();
}
function fmt(t) { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }
function actualizarHud() {
  if (!hud.t) return;
  hud.n.textContent = NOMBRE + ' · Nivel ' + (lvl + 1) + '/' + NIVELES.length;
  hud.t.textContent = '⏱ ' + fmt(tiempo);
  hud.c.textContent = '🕳 ' + caidasNivel;
}

// ---------- Sensores ----------
function angulo() { const a = (screen.orientation && screen.orientation.angle) || window.orientation || 0; return ((a % 360) + 360) % 360; }
const A_GRADOS = 180 / Math.PI;
function onOri(e) {
  if (e.beta == null || e.gamma == null) return;
  sensorOK = true;
  // Hacia dónde tira la gravedad, en los ejes del celular. Así funciona igual de pie, acostado o de lado.
  const be = e.beta / A_GRADOS, ga = e.gamma / A_GRADOS;
  const gx = Math.sin(ga) * Math.cos(be), gy = -Math.sin(be);
  const x = Math.asin(clamp(gx, -1, 1)) * A_GRADOS, y = Math.asin(clamp(-gy, -1, 1)) * A_GRADOS;
  if (!curS) curS = { x, y }; else { curS.x += (x - curS.x) * 0.35; curS.y += (y - curS.y) * 0.35; }
  if (!ref && estado !== 'calibrando' && estado !== 'menu') ref = { x: curS.x, y: curS.y };
  if (!ref || estado === 'calibrando') { objetivo.x = 0; objetivo.y = 0; return; }
  const f = v => { const m = Math.abs(v); if (m < 1) return 0; return Math.sign(v) * Math.min(1, (m - 1) / (GRADOS_MAX - 1)); };
  objetivo.x = f(curS.x - ref.x); objetivo.y = f(curS.y - ref.y);
}
function iniciarCalib() { if (estado === 'jugando') { estado = 'calibrando'; cal.t = 0; objetivo.x = objetivo.y = 0; } }
async function pedirSensores() {
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const r = await DeviceOrientationEvent.requestPermission();
      if (r !== 'granted') return false;
    }
    window.addEventListener('deviceorientation', onOri);
    return true;
  } catch (e) { return false; }
}

// ---------- Pantallas y menús ----------
function ocultarMsg() { msg.style.display = 'none'; msg.innerHTML = ''; }
function panel(html) { msg.innerHTML = html; msg.style.display = 'flex'; }
function boton(id, txt, fn) { const el = msg.querySelector('#' + id); if (el) el.onclick = ev => { ev.stopPropagation(); fn(); }; }
function mostrarMenu() {
  estado = 'menu';
  panel('<div class="r-t">' + NOMBRE + '</div><div class="r-s">Inclina el celular para llevar la bola hasta la luz verde.<br>Cuidado con los agujeros.</div>' +
    '<button id="r-go" class="r-b">▶ Toca para empezar</button><div class="r-p">La bola rueda hacia el borde que bajas. Sostén el celular como lo usas normalmente: al empezar cada nivel hay una cuenta 3-2-1 para calibrar.</div>');
  boton('r-go', '', async () => {
    audio(); sonidoClic();
    const ok = await pedirSensores();
    ref = null; totalT = 0; totalC = 0; sensorEsperado = ok;
    if (!ok) sensorOK = false;
    cargar(0);
    if (!ok) { hud.n.textContent = 'Sin sensores: arrastra el dedo'; }
  });
}
function mostrarVictoria(ultimo, mejor) {
  if (!ultimo) {
    panel('<div class="r-t">¡Nivel superado! 🎉</div><div class="r-s">Tiempo: <b>' + fmt(tiempo) + '</b> · Caídas: <b>' + caidasNivel + '</b>' + (mejor != null ? '<br>Tu mejor tiempo: ' + fmt(mejor) : '') + '</div><button id="r-sig" class="r-b">Siguiente nivel ▶</button>');
    boton('r-sig', '', () => { audio(); sonidoClic(); cargar(lvl + 1); });
  } else {
    panel('<div class="r-t">¡Completaste ' + NOMBRE + '! 🏆</div><div class="r-s">Tiempo total: <b>' + fmt(totalT) + '</b><br>Caídas totales: <b>' + totalC + '</b></div><button id="r-otra" class="r-b">Jugar otra vez</button><button id="r-sal" class="r-b r-b2">Salir</button>');
    boton('r-otra', '', () => { audio(); sonidoClic(); totalT = 0; totalC = 0; cargar(0); });
    boton('r-sal', '', cerrar);
  }
}

// ---------- Abrir / cerrar ----------
function css() {
  if (document.getElementById('rodante-css')) return;
  const s = document.createElement('style'); s.id = 'rodante-css';
  s.textContent = '#rodante{position:fixed;inset:0;z-index:90;background:radial-gradient(#12283f,#04070d 75%);touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif}' +
    '#rodante canvas{position:absolute;inset:0}' +
    '#rodante .r-hud{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top,0px)) 10px 8px;color:#6af4ff;font-weight:600;font-size:14px}' +
    '#rodante .r-hud .r-n{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#rodante .r-hud button{font:600 16px system-ui;color:#6af4ff;background:#0b1624;border:1px solid #1d3a52;border-radius:999px;padding:7px 12px}' +
    '#rodante .r-hud button:active{background:#12304a}' +
    '#rodante .r-msg{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center;padding:24px;background:rgba(4,7,13,.78);color:#dff;}' +
    '#rodante .r-t{font-size:30px;font-weight:800;color:#6af4ff;letter-spacing:.04em}' +
    '#rodante .r-s{font-size:16px;line-height:1.5;color:#cfe}' +
    '#rodante .r-p{font-size:12px;color:#7aa}' +
    '#rodante .r-b{font:700 18px system-ui;color:#04070d;background:#6af4ff;border:0;border-radius:999px;padding:14px 26px}' +
    '#rodante .r-b2{background:#0b1624;color:#6af4ff;border:1px solid #1d3a52}';
  document.head.appendChild(s);
}
function btn(txt, fn) { const b2 = document.createElement('button'); b2.textContent = txt; b2.onclick = ev => { ev.stopPropagation(); fn(); }; return b2; }
function abrir() {
  if (activo) return;
  css(); activo = true; sensorOK = false; sensorEsperado = false; ref = null; curS = null; objetivo = { x: 0, y: 0 }; tilt = { x: 0, y: 0 };
  ov = document.createElement('div'); ov.id = 'rodante';
  cv = document.createElement('canvas'); ctx = cv.getContext('2d');
  const barra = document.createElement('div'); barra.className = 'r-hud';
  hud.n = document.createElement('div'); hud.n.className = 'r-n';
  hud.t = document.createElement('div'); hud.c = document.createElement('div');
  const bSon = btn('🔊', () => { sonido = !sonido; bSon.textContent = sonido ? '🔊' : '🔇'; });
  const bCal = btn('⌖', () => { if (estado === 'jugando') iniciarCalib(); else ref = null; sonidoClic(); });
  const bRei = btn('↺', () => { if (estado === 'jugando') { caidasNivel++; b = { x: inicio.x, y: inicio.y, vx: 0, vy: 0 }; } });
  const bSal = btn('✕', cerrar);
  [hud.n, hud.t, hud.c, bCal, bRei, bSon, bSal].forEach(e => barra.appendChild(e));
  msg = document.createElement('div'); msg.className = 'r-msg';
  ov.appendChild(cv); ov.appendChild(barra); ov.appendChild(msg);
  // los toques del juego no llegan al resto de Rocky (para que no los lea como golpes)
  ['click', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu', 'mousedown', 'mouseup']
    .forEach(ev => ov.addEventListener(ev, e => { e.stopPropagation(); if (ev === 'contextmenu' || ev === 'touchmove') e.preventDefault(); }, { passive: false }));
  cv.addEventListener('pointerdown', e => { if (!sensorOK) arrastre = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; });
  cv.addEventListener('pointermove', e => { if (arrastre) { arrastre.dx = e.clientX - arrastre.x; arrastre.dy = e.clientY - arrastre.y; } });
  ['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { arrastre = null; }));
  document.body.appendChild(ov);
  window.addEventListener('resize', onResize); window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKey, true);
  document.addEventListener('visibilitychange', onVis);
  R_ = NIVELES[0].length; C_ = NIVELES[0][0].length; grid = []; holes = [];
  for (let y = 0; y < R_; y++) { grid.push([]); for (let x = 0; x < C_; x++) grid[y].push(NIVELES[0][y][x] === '#' ? '#' : '.'); }
  medir(); mostrarMenu();
  last = performance.now(); raf = requestAnimationFrame(frame);
}
function cerrar() {
  if (!activo) return;
  activo = false; cancelAnimationFrame(raf);
  window.removeEventListener('deviceorientation', onOri); window.removeEventListener('resize', onResize);
  window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKey, true);
  document.removeEventListener('visibilitychange', onVis);
  if (AC && rollGain) rollGain.gain.value = 0;
  if (ov) ov.remove();
  ov = cv = ctx = null; hud = {}; estado = 'menu'; teclas = {}; arrastre = null;
}
function onResize() { medir(); }
function onKey(e) {
  if (!activo) return;
  if (e.key === 'Escape' && e.type === 'keydown') { cerrar(); return; }
  const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].includes(k)) { teclas[k] = e.type === 'keydown'; e.preventDefault(); e.stopPropagation(); }
}
function onVis() { if (document.hidden) { if (AC && rollGain) rollGain.gain.value = 0; } else last = performance.now(); }

// Botón en el panel de Rocky (sección 🎮 Juegos), igual que los demás juegos
function ponerBoton() {
  const barra = document.getElementById('bar');
  if (!barra || barra.querySelector('[data-rodante]')) return;
  const bt = document.createElement('button');
  bt.type = 'button'; bt.dataset.rodante = '1'; bt.dataset.cat = 'juegos';
  bt.textContent = '🎱 ' + NOMBRE;
  bt.onclick = ev => { ev.stopPropagation(); abrir(); };
  barra.appendChild(bt);
}
ponerBoton();

window.Rodante = { abrir, cerrar, nombre: NOMBRE };
window.abrirRodante = abrir;
if (/[?&]juego=rodante\b/.test(location.search)) window.addEventListener('load', () => setTimeout(abrir, 300));
})();
