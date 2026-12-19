// ===== Adornos para las fotos: marcos decorativos y efectos tiernos =====
// Va ANTES de foto.js en el index.html:
//     <script src="foto-adornos.js"></script>
//     <script src="foto.js"></script>
// Este archivo no toca la pantalla: solo dibuja sobre canvas. foto.js lo usa en su editor.
//
// MARCOS  : polaroid, nubes (borde ondulado), navidad (corona ovalada), graduacion (arco), corazon
// EFECTOS : conejo, gato, perro (orejas, nariz y lengua copiadas de la referencia), mariposas, aureola, diablo,
//           santa, grinch, audifonos y lentes (con colores), bigoton
//
// Para ubicar los efectos en la cara usa, en este orden:
//   1) FaceDetector del navegador (si existe)   2) MediaPipe (se descarga de internet la 1ª vez)
//   3) una posición estimada al centro de la foto (el usuario puede arrastrar y cambiar el tamaño).
(function (root) {
  'use strict';

  const CONFIG = {
    mediapipe: true,            // false = no intentar descargar MediaPipe (solo FaceDetector o estimación)
    esperaMediapipeMs: 20000,   // cuánto esperar la primera descarga del modelo
  };

  const TAU = Math.PI * 2;
  const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const textoFecha = (d = new Date()) => d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear();

  // ---------- Utilidades de dibujo ----------
  const crear = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
  };
  const azar = semilla => { let s = (semilla >>> 0) || 1; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
  const lin = (c, x0, y0, x1, y1, paradas) => {
    const g = c.createLinearGradient(x0, y0, x1, y1);
    paradas.forEach(p => g.addColorStop(p[0], p[1]));
    return g;
  };
  const rad = (c, x, y, r0, r1, paradas) => {
    const g = c.createRadialGradient(x, y, r0, x, y, r1);
    paradas.forEach(p => g.addColorStop(p[0], p[1]));
    return g;
  };
  const rr = (c, x, y, w, h, r) => {            // rectángulo con esquinas redondas
    r = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  };
  const corazon = (c, cx, cy, w) => {           // camino de un corazón centrado en (cx,cy) con ancho w
    const k = w / 32;
    c.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = i / 120 * TAU;
      const x = 16 * Math.pow(Math.sin(t), 3);
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      const px = cx + x * k, py = cy - (y + 2.5) * k;
      if (i) c.lineTo(px, py); else c.moveTo(px, py);
    }
    c.closePath();
  };
  const brillito = (c, x, y, r, color) => {    // estrellita de 4 puntas
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 - Math.PI / 2, d = i % 2 ? r * 0.3 : r;
      if (i) c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d); else c.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.fill();
  };
  const sombra = (c, px, dy = 0.012) => {
    c.shadowColor = 'rgba(50,10,40,.28)';
    c.shadowBlur = px * 0.025;
    c.shadowOffsetY = px * dy;
  };
  const sinSombra = c => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; c.shadowOffsetX = 0; };

  // ---------- Formas ----------
  const muestrear = (segs, n) => {                // curvas cúbicas [x0,y0, c1x,c1y, c2x,c2y, x1,y1] -> lista de puntos
    const p = [];
    segs.forEach(s => {
      for (let i = 0; i < n; i++) {
        const t = i / n, u = 1 - t;
        p.push([u * u * u * s[0] + 3 * u * u * t * s[2] + 3 * u * t * t * s[4] + t * t * t * s[6],
                u * u * u * s[1] + 3 * u * u * t * s[3] + 3 * u * t * t * s[5] + t * t * t * s[7]]);
      }
    });
    return p;
  };
  const recta = (x0, y0, x1, y1) => [x0, y0, x0 + (x1 - x0) / 3, y0 + (y1 - y0) / 3, x0 + 2 * (x1 - x0) / 3, y0 + 2 * (y1 - y0) / 3, x1, y1];
  const elipse = (cx, cy, rx, ry, rot, n = 40) => {
    const p = [], cs = Math.cos(rot || 0), sn = Math.sin(rot || 0);
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
      p.push([cx + x * cs - y * sn, cy + x * sn + y * cs]);
    }
    return p;
  };
  const superEl = (cx, cy, rx, ry, p, n = 140) => {      // elipse "cuadradita" (p=2 elipse, p grande = rectángulo)
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = i / n * TAU, ct = Math.cos(t), st = Math.sin(t);
      pts.push([cx + Math.sign(ct) * Math.pow(Math.abs(ct), 2 / p) * rx, cy + Math.sign(st) * Math.pow(Math.abs(st), 2 / p) * ry]);
    }
    return pts;
  };
  const ondas = (cx, cy, rx, ry, p, picos, amp, n = 360) => {    // contorno festoneado (nubecita)
    const pts = superEl(cx, cy, rx, ry, p, n);
    return pts.map((q, i) => {
      const r = 1 + amp * (Math.abs(Math.sin(i / n * picos * Math.PI)) - 0.6);
      return [cx + (q[0] - cx) * r, cy + (q[1] - cy) * r];
    });
  };
  const trazoPts = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const cajaPts = p => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    p.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const mover = (p, dx, dy, sx, sy) => p.map(q => [q[0] * (sx || 1) + dx, q[1] * (sy || sx || 1) + dy]);
  const espejoX = (p, l) => (l < 0 ? p.map(q => [-q[0], q[1]]).reverse() : p);
  // cinta con ancho variable siguiendo una curva (orejas, cejas...): ancho(t) en unidades, t de t0 a t1
  const cinta = (seg, ancho, t0, t1, n) => {
    n = n || 40; t0 = t0 || 0; t1 = t1 === undefined ? 1 : t1;
    const P = [];
    for (let i = 0; i <= n; i++) {
      const t = t0 + (t1 - t0) * i / n, u = 1 - t;
      P.push([u * u * u * seg[0] + 3 * u * u * t * seg[2] + 3 * u * t * t * seg[4] + t * t * t * seg[6],
              u * u * u * seg[1] + 3 * u * u * t * seg[3] + 3 * u * t * t * seg[5] + t * t * t * seg[7]]);
    }
    const A = [], B = [];
    for (let i = 0; i <= n; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      const w = ancho(t0 + (t1 - t0) * i / n);
      A.push([P[i][0] - ty / l * w, P[i][1] + tx / l * w]);
      B.push([P[i][0] + ty / l * w, P[i][1] - tx / l * w]);
    }
    return A.concat(B.reverse());
  };
  // nubecita de círculos (barba, borde del gorro, pompón): cada círculo con luz y sombra para dar volumen
  const bolita = (c, x, y, r, claro, oscuro) => {
    c.fillStyle = rad(c, x - r * 0.3, y - r * 0.35, r * 0.1, r * 1.15, [[0, claro], [1, oscuro]]);
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  };

  // =====================================================================
  //  MARCOS   dibujar(base, opciones) -> { cv, m:{rot,k,ox,oy} }
  //  m dice dónde quedó la foto dentro del marco:  punto_final = (ox,oy) + giro(rot) * (k * punto_foto)
  //  (así los efectos se dibujan ENCIMA del marco y pueden sobresalir de la foto)
  // =====================================================================
  const fondoPastel = (c, w, h, a, b, semilla) => {
    c.fillStyle = lin(c, 0, 0, w, h, [[0, a], [1, b]]);
    c.fillRect(0, 0, w, h);
    const r = azar(semilla);
    c.fillStyle = 'rgba(255,255,255,.45)';
    for (let i = 0; i < 46; i++) { c.beginPath(); c.arc(r() * w, r() * h, Math.min(w, h) * (0.004 + r() * 0.012), 0, TAU); c.fill(); }
  };

  // 1) Polaroid: dos papeles apilados, el de arriba con leyenda y cinta adhesiva
  const papelPolaroid = (base, o, conFoto) => {
    const W = base.width, H = base.height;
    const lado = W * 0.055, arriba = W * 0.055, abajo = W * 0.2;
    const pw = W + 2 * lado, ph = H + arriba + abajo;
    const P = crear(pw, ph), c = P.getContext('2d');
    c.save();
    rr(c, 0, 0, pw, ph, W * 0.012);
    c.clip();
    c.fillStyle = lin(c, 0, 0, 0, ph, [[0, '#fffefb'], [1, '#f3eee4']]);
    c.fillRect(0, 0, pw, ph);
    if (conFoto) {
      c.drawImage(base, lado, arriba);
      c.strokeStyle = 'rgba(0,0,0,.14)';
      c.lineWidth = Math.max(1, W * 0.002);
      c.strokeRect(lado, arriba, W, H);
      c.fillStyle = '#4b4458';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.font = Math.round(abajo * 0.27) + 'px "Segoe Print","Bradley Hand","Marker Felt","Chalkboard SE","Comic Sans MS",cursive';
      c.fillText(o.leyenda || '', pw / 2, arriba + H + abajo * 0.4, pw * 0.9);
      c.fillStyle = '#f0709a';
      corazon(c, pw / 2, arriba + H + abajo * 0.74, abajo * 0.15);
      c.fill();
    }
    c.restore();
    return { P, pw, ph, lado, arriba };
  };
  const polaroid = (base, o) => {
    const fr = papelPolaroid(base, o, true), atras = papelPolaroid(base, o, false);
    const pw = fr.pw, ph = fr.ph, lado = fr.lado, arriba = fr.arriba;
    const ang = -0.05, cs = Math.cos(ang), sn = Math.sin(ang);
    const bw = Math.abs(pw * cs) + Math.abs(ph * sn), bh = Math.abs(pw * sn) + Math.abs(ph * cs);
    const pad = Math.max(bw, bh) * 0.08, Wo = bw + 2 * pad, Ho = bh + 2 * pad;
    const out = crear(Wo, Ho), d = out.getContext('2d');
    fondoPastel(d, Wo, Ho, '#ffd6e4', '#d9e4ff', 11);
    d.save();                                           // papel de atrás, girado al otro lado
    d.translate(Wo / 2, Ho / 2);
    d.rotate(0.07);
    d.shadowColor = 'rgba(60,30,60,.3)'; d.shadowBlur = Wo * 0.025; d.shadowOffsetY = Wo * 0.01;
    d.drawImage(atras.P, -pw / 2, -ph / 2);
    d.restore();
    d.save();
    d.translate(Wo / 2, Ho / 2);
    d.rotate(ang);
    d.shadowColor = 'rgba(60,30,60,.38)';
    d.shadowBlur = Wo * 0.03;
    d.shadowOffsetY = Wo * 0.012;
    d.drawImage(fr.P, -pw / 2, -ph / 2);
    sinSombra(d);
    d.translate(0, -ph / 2 + arriba * 0.2);            // cinta adhesiva
    d.rotate(0.06);
    const tw = pw * 0.26, th = pw * 0.065;
    d.fillStyle = 'rgba(255,203,96,.82)';
    d.fillRect(-tw / 2, -th / 2, tw, th);
    d.fillStyle = 'rgba(255,255,255,.35)';
    for (let x = -tw / 2; x < tw / 2; x += th * 0.7) d.fillRect(x, -th / 2, th * 0.3, th);
    d.restore();
    const ox = Wo / 2 + cs * (lado - pw / 2) - sn * (arriba - ph / 2);
    const oy = Ho / 2 + sn * (lado - pw / 2) + cs * (arriba - ph / 2);
    return { cv: out, m: { rot: ang, k: 1, ox, oy } };
  };

  // 2) Nubes: la foto en una "nube" redondeada con borde ondulado, cielo pastel, nubecitas y estrellas
  const nubes = (base) => {
    const W = base.width, H = base.height, mn = Math.min(W, H), b = mn * 0.14;
    const Wo = W + 2 * b, Ho = H + 2 * b;
    const out = crear(Wo, Ho), c = out.getContext('2d');
    c.fillStyle = lin(c, 0, 0, Wo, Ho, [[0, '#bfe4ff'], [0.5, '#e4d8ff'], [1, '#ffd0e4']]);
    c.fillRect(0, 0, Wo, Ho);
    const r = azar(17);
    for (let i = 0; i < 9; i++) {                          // nubecitas del fondo
      const cx = r() * Wo, cy = r() * Ho, s = mn * (0.05 + r() * 0.05);
      c.fillStyle = 'rgba(255,255,255,.65)';
      [[0, 0, 1], [-1.1, 0.25, 0.75], [1.1, 0.25, 0.8], [0.4, -0.5, 0.7]].forEach(q => { c.beginPath(); c.arc(cx + q[0] * s, cy + q[1] * s, s * q[2], 0, TAU); c.fill(); });
    }
    for (let i = 0; i < 16; i++) brillito(c, r() * Wo, r() * Ho, mn * (0.012 + r() * 0.02), 'rgba(255,255,255,.9)');
    const borde = ondas(Wo / 2, Ho / 2, Wo / 2 - 3, Ho / 2 - 3, 3.2, 44, 0.05);
    c.save();
    c.shadowColor = 'rgba(120,70,160,.4)'; c.shadowBlur = b * 0.2; c.shadowOffsetY = b * 0.06;
    trazoPts(c, borde);
    c.fillStyle = '#fff';
    c.fill();
    c.restore();
    const costura = superEl(Wo / 2, Ho / 2, Wo / 2 - b * 0.55, Ho / 2 - b * 0.55, 3.2);
    c.setLineDash([b * 0.12, b * 0.1]);
    c.strokeStyle = '#ff8fb8';
    c.lineWidth = b * 0.05;
    trazoPts(c, costura);
    c.stroke();
    c.setLineDash([]);
    const foto = superEl(Wo / 2, Ho / 2, W / 2, H / 2, 3.4);
    c.save();
    trazoPts(c, foto);
    c.clip();
    c.drawImage(base, b, b);
    c.restore();
    c.strokeStyle = '#ff9fc4';
    c.lineWidth = b * 0.07;
    trazoPts(c, foto);
    c.stroke();
    [[0.5, 0.2], [0.14, 0.4], [0.86, 0.6], [0.5, 0.98], [0.2, 0.9]].forEach((q, i) => {   // corazones en la banda
      c.fillStyle = i % 2 ? '#ff8fb8' : '#ff6f9f';
      corazon(c, q[0] * Wo, q[1] === 0.2 ? b * 0.3 : q[1] * Ho, b * 0.34);
      c.fill();
    });
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: b } };
  };

  // 3) Navideño: corona de pino ovalada con luces, adornos, bayas y moño
  const hojaPino = (c, L, w, c1, c2) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(L * 0.5, -w, L, 0);
    c.quadraticCurveTo(L * 0.5, w, 0, 0);
    c.fillStyle = lin(c, 0, -w, 0, w, [[0, c1], [1, c2]]);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.22)';
    c.lineWidth = L * 0.03;
    c.beginPath(); c.moveTo(L * 0.1, 0); c.lineTo(L * 0.85, 0); c.stroke();
  };
  const moño = (c, x, y, s) => {
    c.save();
    c.translate(x, y);
    c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = s * 0.1; c.shadowOffsetY = s * 0.05;
    [-1, 1].forEach(l => {                                          // colas
      c.save(); c.rotate(l * 0.35);
      c.beginPath(); c.moveTo(0, 0); c.lineTo(l * s * 0.18, s * 0.95); c.lineTo(l * s * 0.02, s * 0.8); c.lineTo(-l * s * 0.1, s * 0.98); c.lineTo(-l * s * 0.12, 0); c.closePath();
      c.fillStyle = '#c1122c'; c.fill(); c.restore();
    });
    [-1, 1].forEach(l => {                                          // lazos
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(l * s * 0.5, -s * 0.55, l * s * 1.0, -s * 0.35, l * s * 0.95, s * 0.05);
      c.bezierCurveTo(l * s * 0.9, s * 0.4, l * s * 0.4, s * 0.25, 0, 0);
      c.fillStyle = lin(c, 0, -s * 0.5, l * s, s * 0.3, [[0, '#ff4a60'], [1, '#b30f27']]);
      c.fill();
    });
    sinSombra(c);
    c.strokeStyle = 'rgba(255,200,205,.5)'; c.lineWidth = s * 0.03;
    [-1, 1].forEach(l => { c.beginPath(); c.moveTo(l * s * 0.2, -s * 0.12); c.quadraticCurveTo(l * s * 0.55, -s * 0.3, l * s * 0.75, -s * 0.12); c.stroke(); });
    c.fillStyle = rad(c, -s * 0.03, -s * 0.05, 0, s * 0.2, [[0, '#ffe08a'], [1, '#d99a1b']]);
    c.beginPath(); c.arc(0, 0, s * 0.16, 0, TAU); c.fill();
    c.restore();
  };
  const navidad = (base) => {
    const W = base.width, H = base.height, mn = Math.min(W, H), b = mn * 0.17;
    const Wo = W + 2 * b, Ho = H + 2 * b;
    const out = crear(Wo, Ho), c = out.getContext('2d');
    c.fillStyle = rad(c, Wo / 2, Ho / 2, mn * 0.2, Math.max(Wo, Ho) * 0.75, [[0, '#b01b30'], [1, '#5b0a19']]);
    c.fillRect(0, 0, Wo, Ho);
    const r = azar(5);
    for (let i = 0; i < 70; i++) {                                    // nieve y destellos de fondo
      const x = r() * Wo, y = r() * Ho, rd = mn * (0.003 + r() * 0.007);
      c.fillStyle = 'rgba(255,255,255,' + (0.35 + r() * 0.5).toFixed(2) + ')';
      c.beginPath(); c.arc(x, y, rd, 0, TAU); c.fill();
    }
    for (let i = 0; i < 10; i++) brillito(c, r() * Wo, r() * Ho, mn * (0.012 + r() * 0.015), 'rgba(255,224,140,.9)');
    const foto = superEl(Wo / 2, Ho / 2, W / 2, H / 2, 2.5);
    c.save();
    trazoPts(c, foto);
    c.clip();
    c.drawImage(base, b, b);
    c.restore();
    const anillo = superEl(Wo / 2, Ho / 2, W / 2 + b * 0.2, H / 2 + b * 0.2, 2.5, 150);
    c.save();                                                         // base oscura de la corona
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = b * 0.2; c.shadowOffsetY = b * 0.06;
    trazoPts(c, anillo);
    c.strokeStyle = '#17491f';
    c.lineWidth = b * 0.8;
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
    const n = anillo.length, verdes = [['#3fae5d', '#13682f'], ['#2f9a4e', '#0f5526'], ['#58c273', '#1d7a38']];
    const punto = i => {
      const p = anillo[(i + n) % n], a = anillo[(i - 1 + n) % n], z = anillo[(i + 1) % n];
      const tx = z[0] - a[0], ty = z[1] - a[1], l = Math.hypot(tx, ty) || 1;
      return { x: p[0], y: p[1], ang: Math.atan2(ty, tx), nx: -ty / l, ny: tx / l };
    };
    for (let pasada = 0; pasada < 2; pasada++) {                      // ramitas de pino
      for (let i = 0; i < n; i += 1) {
        const q = punto(i);
        for (let k = 0; k < 3; k++) {
          c.save();
          c.translate(q.x, q.y);
          c.rotate(q.ang + (k - 1) * 0.85 + (r() - 0.5) * 0.5 + (pasada ? 0.4 : 0));
          const g = verdes[(r() * 3) | 0], L = b * (pasada ? 0.5 : 0.7) * (0.8 + r() * 0.4);
          hojaPino(c, L, L * 0.2, g[0], g[1]);
          c.restore();
        }
      }
    }
    for (let i = 0; i < n; i += 9) {                                  // bayas
      const q = punto(i);
      [[0, 0], [0.12, 0.1], [-0.1, 0.12]].forEach(o => bolita(c, q.x + q.nx * b * o[0] * 2 + q.ny * b * o[1] * 2, q.y + q.ny * b * o[0] * 2 - q.nx * b * o[1] * 2, b * 0.075, '#ff8a8a', '#a3101f'));
    }
    const colores = [['#ff6b7a', '#a3101f'], ['#ffe08a', '#c58a12'], ['#8fd3ff', '#2a6cb0']];
    for (let i = 4, k = 0; i < n; i += 15, k++) {                     // esferas navideñas
      const q = punto(i), col = colores[k % 3], rr0 = b * 0.17;
      c.save(); sombra(c, b, 0.05);
      bolita(c, q.x, q.y, rr0, '#fff', col[0]);
      c.fillStyle = rad(c, q.x - rr0 * 0.3, q.y - rr0 * 0.35, rr0 * 0.05, rr0 * 1.1, [[0, 'rgba(255,255,255,.95)'], [0.25, col[0]], [1, col[1]]]);
      c.beginPath(); c.arc(q.x, q.y, rr0, 0, TAU); c.fill();
      sinSombra(c);
      c.fillStyle = '#d9a21b';
      c.fillRect(q.x - rr0 * 0.3, q.y - rr0 * 1.25, rr0 * 0.6, rr0 * 0.35);
      c.restore();
    }
    const lc = ['#ff5a6a', '#ffe14d', '#5ad2ff', '#8dff6a'];
    for (let i = 0, k = 0; i < n; i += 5, k++) {                      // lucecitas
      const q = punto(i), x = q.x - q.nx * b * 0.3, y = q.y - q.ny * b * 0.3, col = lc[k % 4];
      c.fillStyle = rad(c, x, y, 0, b * 0.22, [[0, col + 'cc'], [1, col + '00']]);
      c.beginPath(); c.arc(x, y, b * 0.22, 0, TAU); c.fill();
      c.fillStyle = col;
      c.beginPath(); c.arc(x, y, b * 0.05, 0, TAU); c.fill();
    }
    c.strokeStyle = 'rgba(255,224,140,.85)';
    c.lineWidth = b * 0.03;
    trazoPts(c, foto);
    c.stroke();
    let abajo = 0;
    for (let i = 0; i < n; i++) if (anillo[i][1] > anillo[abajo][1]) abajo = i;
    moño(c, anillo[abajo][0], anillo[abajo][1] - b * 0.05, b * 0.8);
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: b } };
  };

  // 4) Graduación: foto en arco, azul marino y dorado, birrete, estrellas y cinta "¡Lo lograste!"
  const birrete = (c, cx, cy, w) => {
    c.save();
    c.translate(cx, cy);
    c.shadowColor = 'rgba(0,0,0,.4)';
    c.shadowBlur = w * 0.04;
    c.fillStyle = lin(c, 0, 0, 0, w * 0.25, [[0, '#2a3573'], [1, '#10173a']]);
    c.beginPath();
    c.moveTo(-w * 0.27, -w * 0.02); c.lineTo(-w * 0.27, w * 0.12);
    c.quadraticCurveTo(0, w * 0.3, w * 0.27, w * 0.12); c.lineTo(w * 0.27, -w * 0.02);
    c.closePath(); c.fill();
    c.fillStyle = lin(c, 0, -w * 0.22, 0, w * 0.18, [[0, '#3b4a9b'], [1, '#1a2354']]);
    c.beginPath();
    c.moveTo(-w * 0.5, -w * 0.05); c.lineTo(0, -w * 0.25); c.lineTo(w * 0.5, -w * 0.05); c.lineTo(0, w * 0.15);
    c.closePath(); c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = w * 0.01; c.stroke();
    c.fillStyle = '#f2c94c';
    c.beginPath(); c.arc(0, -w * 0.05, w * 0.03, 0, TAU); c.fill();
    c.strokeStyle = '#f2c94c'; c.lineWidth = w * 0.014; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, -w * 0.05); c.quadraticCurveTo(w * 0.3, -w * 0.02, w * 0.4, w * 0.03); c.lineTo(w * 0.4, w * 0.2); c.stroke();
    c.fillStyle = lin(c, 0, w * 0.18, 0, w * 0.32, [[0, '#ffe08a'], [1, '#d9a21b']]);
    c.beginPath(); c.moveTo(w * 0.375, w * 0.18); c.lineTo(w * 0.425, w * 0.18); c.lineTo(w * 0.44, w * 0.32); c.lineTo(w * 0.36, w * 0.32); c.closePath(); c.fill();
    c.restore();
  };
  const arco = (c, x, y, w, h, Rv) => {
    c.beginPath();
    c.moveTo(x, y + h);
    c.lineTo(x, y + Rv);
    c.ellipse(x + w / 2, y + Rv, w / 2, Rv, 0, Math.PI, TAU);
    c.lineTo(x + w, y + h);
    c.closePath();
  };
  const graduacion = (base, o) => {
    const W = base.width, H = base.height, mn = Math.min(W, H);
    const b = mn * 0.07, top = mn * 0.22, bot = mn * 0.22;
    const Wo = W + 2 * b, Ho = H + top + bot, Rv = Math.min(W * 0.5, H * 0.42);
    const out = crear(Wo, Ho), c = out.getContext('2d');
    c.fillStyle = lin(c, 0, 0, Wo, Ho, [[0, '#2a3677'], [1, '#101636']]);
    c.fillRect(0, 0, Wo, Ho);
    const r = azar(9), oroC = ['#ffe9a0', '#f2c94c', '#ffffff'];
    for (let i = 0; i < 30; i++) brillito(c, r() * Wo, r() * Ho, mn * (0.008 + r() * 0.016), oroC[i % 3]);
    const oro = lin(c, 0, 0, Wo, Ho, [[0, '#fff0a8'], [0.4, '#e9b83c'], [0.7, '#fff0a8'], [1, '#c8921a']]);
    c.strokeStyle = oro;
    [[0.045, 0.014], [0.02, 0.006]].forEach(q => {                    // doble marco dorado siguiendo el arco
      const g = mn * q[0];
      arco(c, b - g, top - g, W + 2 * g, H + 2 * g, Rv + g);
      c.lineWidth = mn * q[1];
      c.stroke();
    });
    c.save();
    arco(c, b, top, W, H, Rv);
    c.clip();
    c.drawImage(base, b, top);
    const rr2 = azar(21), cols = ['#f2c94c', '#ff8fb3', '#ffffff', '#8fd3ff', '#ffb347'];
    for (let i = 0; i < 70; i++) {                                    // confeti
      const x = b + rr2() * W, y = top + Math.pow(rr2(), 1.8) * H * 0.9, s = mn * (0.012 + rr2() * 0.014);
      c.save(); c.translate(x, y); c.rotate(rr2() * TAU); c.fillStyle = cols[i % cols.length]; c.globalAlpha = 0.92;
      c.fillRect(-s / 2, -s * 0.25, s, s * 0.5); c.restore();
    }
    c.restore();
    birrete(c, Wo / 2, top * 0.5, mn * 0.34);
    const yb = top + H + bot * 0.2, hh = bot * 0.68, x0 = Wo * 0.08, x1 = Wo * 0.92;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.4)'; c.shadowBlur = mn * 0.015; c.shadowOffsetY = mn * 0.006;
    c.beginPath();
    c.moveTo(x0, yb); c.lineTo(x1, yb); c.lineTo(x1 - hh * 0.3, yb + hh / 2); c.lineTo(x1, yb + hh);
    c.lineTo(x0, yb + hh); c.lineTo(x0 + hh * 0.3, yb + hh / 2); c.closePath();
    c.fillStyle = lin(c, 0, yb, 0, yb + hh, [[0, '#ffe58f'], [0.5, '#f0bd3f'], [1, '#d9a21b']]);
    c.fill();
    c.restore();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#17204d';
    c.font = 'bold italic ' + Math.round(hh * 0.5) + 'px Georgia,"Times New Roman",serif';
    c.fillText('¡LO LOGRASTE!', Wo / 2, yb + hh * 0.4, (x1 - x0) * 0.8);
    c.font = '600 ' + Math.round(hh * 0.2) + 'px Georgia,"Times New Roman",serif';
    c.fillText('P R O M O C I Ó N   ' + (o.anio || new Date().getFullYear()), Wo / 2, yb + hh * 0.78, (x1 - x0) * 0.8);
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: top } };
  };

  // 5) Corazón: la foto dentro de un corazón con borde brillante sobre fondo de corazoncitos
  const corazonMarco = (base, o) => {
    const W = base.width, H = base.height, mn = Math.min(W, H);
    const S = Math.round(mn * 1.18);
    const out = crear(S, S), c = out.getContext('2d');
    c.fillStyle = lin(c, 0, 0, S, S, [[0, '#ffd2e3'], [1, '#ffa9c8']]);
    c.fillRect(0, 0, S, S);
    const r = azar(3);
    for (let i = 0; i < 34; i++) {
      c.globalAlpha = 0.25 + r() * 0.35;
      c.fillStyle = r() < 0.5 ? '#ffffff' : '#ff7aa8';
      corazon(c, r() * S, r() * S, S * (0.03 + r() * 0.07));
      c.fill();
    }
    c.globalAlpha = 1;
    const hw = S * 0.86, hh = hw * 29 / 32, cx = S / 2, cy = S * 0.5;
    c.save();
    c.shadowColor = 'rgba(255,50,120,.55)'; c.shadowBlur = S * 0.045;
    c.fillStyle = lin(c, 0, cy - hh / 2, 0, cy + hh / 2, [[0, '#fff'], [1, '#ffe0ec']]);
    corazon(c, cx, cy, hw * 1.05);
    c.fill();
    c.restore();
    const k = Math.max(hw / W, hh / H);
    let ox = cx - k * W / 2, oy = cy - k * H / 2;
    if (o.cara) {
      ox = cx - k * o.cara.x;
      oy = cy - hh * 0.04 - k * (o.cara.y + o.cara.s * 0.12);
      ox = Math.min(cx - hw / 2, Math.max(cx + hw / 2 - k * W, ox));
      oy = Math.min(cy - hh / 2, Math.max(cy + hh / 2 - k * H, oy));
    }
    c.save();
    corazon(c, cx, cy, hw);
    c.clip();
    c.drawImage(base, ox, oy, W * k, H * k);
    c.restore();
    c.strokeStyle = '#ff7aa8'; c.lineWidth = S * 0.006;
    corazon(c, cx, cy, hw);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = S * 0.01;           // brillo del borde
    c.beginPath();
    for (let i = 0; i <= 30; i++) {
      const t = (0.62 + i / 30 * 0.28) * TAU, kk = hw * 1.03 / 32;
      const x = 16 * Math.pow(Math.sin(t), 3), y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
      if (i) c.lineTo(cx + x * kk, cy - (y + 2.5) * kk); else c.moveTo(cx + x * kk, cy - (y + 2.5) * kk);
    }
    c.stroke();
    brillito(c, S * 0.13, S * 0.13, S * 0.045, '#fff');
    brillito(c, S * 0.88, S * 0.2, S * 0.03, '#fff');
    brillito(c, S * 0.9, S * 0.86, S * 0.04, '#fff');
    return { cv: out, m: { rot: 0, k, ox, oy } };
  };

  const MARCOS = {
    polaroid:   { nombre: 'Polaroid',   icono: '📷', dibujar: polaroid },
    curvo:      { nombre: 'Nubes',      icono: '☁️', dibujar: nubes },
    navidad:    { nombre: 'Navideño',   icono: '🎄', dibujar: navidad },
    graduacion: { nombre: 'Graduación', icono: '🎓', dibujar: graduacion },
    corazon:    { nombre: 'Corazón',    icono: '💖', dibujar: corazonMarco },
  };

  // =====================================================================
  //  EFECTOS   dibujar(c, F, px, variante)
  //  El dibujo se hace en el "espacio de la cara": origen en el punto medio de los ojos, el eje X sigue la línea
  //  de los ojos y 1 unidad = ancho de la cara.  Cabeza (con pelo) arriba ≈ -0.8, ojos en x=±0.225,
  //  nariz ≈ +0.3, boca ≈ +0.52, mentón ≈ +0.75.
  //  F.nariz y F.boca son los puntos (en ese mismo espacio) donde están la nariz y la boca.
  //  px = cuántos píxeles mide una unidad (para sombras suaves).
  // =====================================================================

  // Recortes de la referencia del perrito (orejas, nariz con hocico y lengua), con transparencia.
  // Cada uno trae su posición (x,y,w,h) en píxeles de la foto de referencia.
  const SPR = {"oreja_i":{"x":93,"y":22,"w":146,"h":130,"src":"data:image/webp;base64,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"},"oreja_d":{"x":340,"y":56,"w":123,"h":128,"src":"data:image/webp;base64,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"},"lengua":{"x":216,"y":308,"w":64,"h":96,"src":"data:image/webp;base64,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"},"nariz":{"x":221,"y":222,"w":105,"h":69,"src":"data:image/webp;base64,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"}};
  const REF = { mx: 272.5, my: 200.8, ang: 0.2476, S: 213 };       // ojos de la foto de referencia
  const ligar = k => { const d = SPR[k]; if (typeof Image !== 'undefined') { d.img = new Image(); d.img.src = d.src; } };
  Object.keys(SPR).forEach(ligar);
  const listoSpr = s => !!(s && s.img && (s.img.naturalWidth === undefined ? s.img.width > 0 : s.img.naturalWidth > 0));
  const refLocal = (x, y) => {                                      // punto de la referencia -> espacio de la cara
    const dx = x - REF.mx, dy = y - REF.my, ca = Math.cos(REF.ang), sa = Math.sin(REF.ang);
    return { x: (dx * ca + dy * sa) / REF.S, y: (-dx * sa + dy * ca) / REF.S };
  };
  const pegar = (c, px, nombre, dx, dy) => {                        // dibuja el recorte; (dx,dy) lo desplaza en unidades de cara
    const s = SPR[nombre];
    if (!listoSpr(s)) return;
    c.save();
    sombra(c, px, 0.008);
    c.translate(dx || 0, dy || 0);
    c.scale(1 / REF.S, 1 / REF.S);
    c.rotate(-REF.ang);
    c.translate(-REF.mx, -REF.my);
    c.drawImage(s.img, s.x, s.y, s.w, s.h);
    c.restore();
  };

  const rubor = c => {
    sinSombra(c);
    [-1, 1].forEach(l => {
      c.save();
      c.translate(l * 0.29, 0.2);
      c.scale(1, 0.62);
      c.fillStyle = rad(c, 0, 0, 0, 0.12, [[0, 'rgba(255,105,150,.5)'], [1, 'rgba(255,105,150,0)']]);
      c.beginPath(); c.arc(0, 0, 0.12, 0, TAU); c.fill();
      c.restore();
    });
  };
  const brilloGloss = (c, x, y, rx, ry, rot, alfa) => {
    const m = Math.max(rx, ry);
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(rx / m, ry / m);
    c.fillStyle = rad(c, 0, 0, 0, m, [[0, 'rgba(255,255,255,' + (alfa || 0.85) + ')'], [1, 'rgba(255,255,255,0)']]);
    c.beginPath(); c.arc(0, 0, m, 0, TAU); c.fill(); c.restore();
  };
  // Bigotes bien visibles: línea blanca con contorno oscuro (se ven sobre piel clara u oscura)
  const bigotes = (c, F, largo, color) => {
    c.save();
    c.lineCap = 'round';
    [-1, 1].forEach(l => {
      [-1, 0, 1].forEach(i => {
        const x0 = F.nariz.x + l * 0.17, y0 = F.nariz.y + 0.02 + i * 0.03;
        const x1 = F.nariz.x + l * (0.17 + largo), y1 = y0 + i * 0.085 - 0.01;
        const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 - 0.045;
        [[0.018, 'rgba(30,15,25,.55)'], [0.009, color || '#ffffff']].forEach(s => {
          c.lineWidth = s[0]; c.strokeStyle = s[1];
          c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke();
        });
      });
    });
    c.restore();
  };
  const narizGato = (c, F) => {
    c.save();
    c.translate(F.nariz.x, F.nariz.y - 0.012);
    c.scale(1.6, 1.6);
    sombra(c, 400, 0.004);
    c.fillStyle = lin(c, 0, -0.035, 0, 0.045, [[0, '#ffa9bf'], [1, '#ee5f89']]);
    c.beginPath();
    c.moveTo(-0.05, -0.02);
    c.quadraticCurveTo(0, -0.05, 0.05, -0.02);
    c.quadraticCurveTo(0.037, 0.034, 0, 0.052);
    c.quadraticCurveTo(-0.037, 0.034, -0.05, -0.02);
    c.fill();
    sinSombra(c);
    brilloGloss(c, -0.014, -0.02, 0.022, 0.011, -0.3, 0.8);
    c.strokeStyle = 'rgba(120,30,60,.55)'; c.lineWidth = 0.006; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0.048); c.lineTo(0, 0.09); c.stroke();
    c.restore();
  };

  // ---------- Mariposa monarca / cola de golondrina (con perspectiva: de frente, 3/4 o de costado) ----------
  const mariposa = (c, px, x, y, t, rot, tipo, abreI, abreD) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.scale(t, t);
    const col = tipo ? ['#fff4a0', '#ffd21f', '#e8a200'] : ['#ffc86a', '#ff8d22', '#d9480f'], osc = '#1c0f08';
    const alas = [
      [[0, 0, 0.1, -0.62, 0.85, -0.98, 1.06, -0.56], [1.06, -0.56, 1.14, -0.3, 0.9, -0.1, 0.45, 0.08], [0.45, 0.08, 0.25, 0.1, 0.08, 0.05, 0, 0]],
      [[0, 0.02, 0.45, 0.05, 0.96, 0.2, 0.86, 0.5], [0.86, 0.5, 0.76, 0.8, 0.3, 0.8, 0.08, 0.42], [0.08, 0.42, 0.03, 0.25, 0, 0.1, 0, 0.02]],
    ];
    sombra(c, px * t, 0.25);
    [[-1, abreI], [1, abreD]].forEach(a => {
      const l = a[0], ab = a[1];
      c.save();
      c.transform(l * ab, 0, l * (1 - ab) * 0.25, 1, 0, 0);       // al cerrarse el ala se achata y se inclina
      alas.forEach((segs, ia) => {
        const pts = muestrear(segs, 14);
        trazoPts(c, pts);
        c.fillStyle = rad(c, 0.08, ia ? 0.1 : -0.05, 0, 1.1, [[0, col[0]], [0.5, col[1]], [1, col[2]]]);
        c.fill();
        sinSombra(c);
        c.save();
        c.clip();
        c.fillStyle = rad(c, 0, 0, 0, 0.35, [[0, 'rgba(50,15,0,.55)'], [1, 'rgba(50,15,0,0)']]);
        c.fillRect(-0.1, -1, 1.4, 2);
        c.strokeStyle = osc; c.lineJoin = 'round'; c.lineWidth = 0.15;
        trazoPts(c, pts);
        c.stroke();
        c.lineWidth = 0.028; c.lineCap = 'round';
        const venas = ia ? [[0.6, 0.0], [0.8, 0.3], [0.55, 0.62], [0.25, 0.7]] : [[0.95, -0.7], [1.08, -0.45], [1.0, -0.22], [0.75, -0.05], [0.5, -0.12]];
        venas.forEach(v => { c.beginPath(); c.moveTo(0.04, 0.0); c.quadraticCurveTo(v[0] * 0.5, v[1] * 0.3, v[0], v[1]); c.stroke(); });
        c.restore();
        c.fillStyle = 'rgba(255,255,255,.95)';
        pts.forEach((q, i) => { if (i % 3 === 1) { c.beginPath(); c.arc(q[0] * 0.945, q[1] * 0.945 + (ia ? -0.01 : 0.01), i % 2 ? 0.026 : 0.037, 0, TAU); c.fill(); } });
        sombra(c, px * t, 0.25);
      });
      c.restore();
    });
    sombra(c, px * t, 0.25);
    c.fillStyle = osc;
    c.beginPath(); c.ellipse(0, 0.04, 0.055, 0.32, 0, 0, TAU); c.fill();
    sinSombra(c);
    c.fillStyle = 'rgba(255,255,255,.8)';
    [-0.1, -0.02, 0.06, 0.14].forEach(yy => { c.beginPath(); c.arc(0.012, yy, 0.01, 0, TAU); c.fill(); });
    c.strokeStyle = osc; c.lineWidth = 0.028; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-0.015, -0.28); c.quadraticCurveTo(-0.1, -0.55, -0.3, -0.62);
    c.moveTo(0.015, -0.28); c.quadraticCurveTo(0.1, -0.55, 0.3, -0.62);
    c.stroke();
    c.fillStyle = osc;
    c.beginPath(); c.arc(-0.3, -0.62, 0.035, 0, TAU); c.arc(0.3, -0.62, 0.035, 0, TAU); c.fill();
    c.restore();
  };

  // ---------- Gorro rojo de felpa con borde y pompón esponjosos (Santa y Grinch) ----------
  const nubeBlanca = (c, px, bolas) => {
    c.save();
    sombra(c, px, 0.014);
    c.fillStyle = '#f4eff9';
    bolas.forEach(b => { c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.fill(); });      // silueta de nube
    sinSombra(c);
    bolas.forEach(b => {                                                                    // volumen suave, sin bordes marcados
      c.fillStyle = rad(c, b[0] - b[2] * 0.25, b[1] - b[2] * 0.35, 0, b[2] * 1.05, [[0, 'rgba(255,255,255,1)'], [0.65, 'rgba(255,255,255,.55)'], [1, 'rgba(205,190,225,.28)']]);
      c.beginPath(); c.arc(b[0], b[1], b[2], 0, TAU); c.fill();
    });
    c.restore();
  };
  const gorro = (c, px) => {
    c.save();
    c.translate(0, 0.06);
    const cuerpo = muestrear([
      [-0.54, -0.46, -0.62, -0.92, -0.12, -1.3, 0.34, -1.02],
      [0.34, -1.02, 0.55, -0.9, 0.74, -0.8, 0.77, -0.58],
      [0.77, -0.58, 0.68, -0.56, 0.6, -0.5, 0.54, -0.46],
      [0.54, -0.46, 0.3, -0.66, -0.3, -0.66, -0.54, -0.46],
    ], 16);
    c.save(); sombra(c, px, 0.02); trazoPts(c, cuerpo); c.fillStyle = '#c0172e'; c.fill(); c.restore();
    c.save();
    trazoPts(c, cuerpo);
    c.clip();
    c.fillStyle = lin(c, -0.5, -1.2, 0.7, -0.5, [[0, '#f0475c'], [0.45, '#d11f38'], [1, '#8f0d22']]);
    c.fillRect(-0.7, -1.4, 1.6, 1);
    c.strokeStyle = 'rgba(70,0,12,.3)'; c.lineWidth = 0.025; c.lineCap = 'round';
    [[-0.35, -0.6, -0.4, -0.9, -0.2, -1.12], [0.05, -0.62, 0.12, -0.95, 0.3, -1.04], [0.4, -0.6, 0.55, -0.8, 0.7, -0.78]].forEach(v => {
      c.beginPath(); c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[2], v[3], v[4], v[5]); c.stroke();
    });
    c.strokeStyle = 'rgba(255,170,180,.45)'; c.lineWidth = 0.035;
    c.beginPath(); c.moveTo(-0.38, -0.72); c.quadraticCurveTo(-0.38, -1.0, -0.12, -1.16); c.stroke();
    c.restore();
    const banda = cinta([-0.6, -0.4, -0.3, -0.6, 0.3, -0.6, 0.6, -0.4], () => 0.075, 0, 1, 30);
    c.save(); sombra(c, px, 0.014); trazoPts(c, banda); c.fillStyle = '#efe8f5'; c.fill(); c.restore();
    const bolas = [];
    for (let i = 0; i <= 22; i++) {
      const x = -0.6 + 1.2 * i / 22, y = -0.4 - 0.15 * (1 - Math.pow(x / 0.6, 2));
      bolas.push([x, y - 0.012, 0.095]);
      if (i < 22) bolas.push([x + 0.027, y + 0.035, 0.085]);
    }
    nubeBlanca(c, px, bolas);
    nubeBlanca(c, px, [[0.78, -0.55, 0.115], [0.7, -0.62, 0.07], [0.86, -0.6, 0.07], [0.72, -0.48, 0.07], [0.85, -0.48, 0.065], [0.78, -0.68, 0.06]]);
    c.restore();
  };

  // Mechón: cinta curva que se afina en la punta, con volumen y una hebra de pelo
  const puntoCubico = (g, t) => { const u = 1 - t; return [u * u * u * g[0] + 3 * u * u * t * g[2] + 3 * u * t * t * g[4] + t * t * t * g[6], u * u * u * g[1] + 3 * u * u * t * g[3] + 3 * u * t * t * g[5] + t * t * t * g[7]]; };
  const mechon = (c, px, seg, ancho, claro, oscuro) => {
    const f = cinta(seg, ancho, 0, 1, 24), bb = cajaPts(f);
    c.save();
    sombra(c, px, 0.006);
    trazoPts(c, f);
    c.fillStyle = lin(c, bb.x, bb.y, bb.x + bb.w, bb.y + bb.h, [[0, claro], [1, oscuro]]);
    c.fill();
    sinSombra(c);
    c.strokeStyle = 'rgba(150,135,175,.32)'; c.lineWidth = 0.005; c.lineJoin = 'round';
    trazoPts(c, f); c.stroke();
    c.strokeStyle = 'rgba(175,160,200,.35)'; c.lineWidth = 0.004; c.lineCap = 'round';   // hebra central
    c.beginPath();
    for (let i = 0; i <= 12; i++) { const q = puntoCubico(seg, 0.12 + 0.68 * i / 12); if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }
    c.stroke();
    c.restore();
  };
  const barbaSanta = (c, F, px) => {
    const by = F.boca.y, r = azar(77);
    const T = u => ({ x: -0.52 + 1.04 * u, y: 0.2 + (by + 0.12 - 0.2) * (1 - Math.pow(2 * u - 1, 2)) });   // borde de arriba: pasa por debajo de la boca
    const contorno = muestrear([[-0.52, 0.2, -0.68, 0.7, -0.38, 1.0, 0, 1.08], [0, 1.08, 0.38, 1.0, 0.68, 0.7, 0.52, 0.2]], 18);
    for (let i = 20; i >= 0; i--) { const q = T(i / 20); contorno.push([q.x, q.y]); }
    c.save(); sombra(c, px, 0.016);
    trazoPts(c, contorno); c.fillStyle = '#d6cce3'; c.fill();
    c.restore();
    trazoPts(c, contorno);
    c.fillStyle = lin(c, 0, 0.2, 0, 1.1, [[0, '#e9e2f2'], [1, '#cdc2dc']]);
    c.fill();
    const capa = (n, ancho, claro, oscuro, off, k) => {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5 + off) / n, S = T(u), d = (u - 0.5) * 0.7, dx = Math.sin(d), dy = Math.cos(d);
        const yFin = (0.9 + 0.22 * (1 - Math.abs(2 * u - 1))) * k + (1 - k) * 0.5;
        const L = Math.max(0.2, (yFin - S.y) / dy) * (0.92 + 0.12 * r());
        const w = (i % 2 ? 1 : -1) * 0.055, curl = (u < 0.5 ? -1 : 1) * (0.03 + 0.05 * r());
        const P0 = [S.x, S.y - 0.04];
        mechon(c, px, [P0[0], P0[1], P0[0] + dx * L * 0.33 + w, P0[1] + dy * L * 0.33, P0[0] + dx * L * 0.66 - w, P0[1] + dy * L * 0.66, P0[0] + dx * L + curl, P0[1] + dy * L],
          t => ancho * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * t)), 0.38), claro, oscuro);
      }
    };
    capa(11, 0.11, '#e7e0f1', '#cbc0da', 0, 1.0);
    capa(12, 0.1, '#f4f0f9', '#d8cfe5', 0.5, 0.93);
    capa(10, 0.09, '#ffffff', '#e6dfef', 0.25, 0.85);
    [-1, 1].forEach(l => {                                           // bigote con las puntas hacia arriba
      const ny = F.nariz.y;
      mechon(c, px, [l * 0.01, ny + 0.07, l * 0.1, ny + 0.16, l * 0.25, ny + 0.16, l * 0.36, ny + 0.03], t => 0.062 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * t)), 0.6), '#ffffff', '#e0d8ec');
      mechon(c, px, [l * 0.01, ny + 0.09, l * 0.09, ny + 0.17, l * 0.2, ny + 0.17, l * 0.29, ny + 0.09], t => 0.046 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * t)), 0.6), '#ffffff', '#e8e1f1');
    });
  };

  const EFECTOS = {
    conejo: {
      nombre: 'Conejito', icono: '🐰',
      dibujar(c, F, px) {
        rubor(c);
        const esponjoso = (forma) => {                              // blanco de peluche con volumen y borde suave
          const bb = cajaPts(forma);
          c.save(); sombra(c, px, 0.014); trazoPts(c, forma); c.fillStyle = '#f3ecf7'; c.fill(); c.restore();
          c.save();
          c.shadowColor = 'rgba(255,255,255,.95)'; c.shadowBlur = px * 0.025;
          trazoPts(c, forma);
          c.fillStyle = lin(c, bb.x, bb.y, bb.x + bb.w * 0.4, bb.y + bb.h, [[0, '#ffffff'], [0.55, '#faf5fc'], [1, '#e6dced']]);
          c.fill();
          c.restore();
          c.save();
          trazoPts(c, forma); c.clip();
          c.fillStyle = rad(c, bb.x + bb.w * 0.35, bb.y + bb.h * 0.3, 0, Math.max(bb.w, bb.h) * 0.6, [[0, 'rgba(255,255,255,.95)'], [1, 'rgba(255,255,255,0)']]);
          c.fillRect(bb.x, bb.y, bb.w, bb.h);
          c.fillStyle = lin(c, bb.x + bb.w, bb.y, bb.x, bb.y, [[0, 'rgba(160,140,190,.28)'], [0.45, 'rgba(160,140,190,0)']]);
          c.fillRect(bb.x, bb.y, bb.w, bb.h);
          c.restore();
        };
        const rosa = (seg, ancho, t0, t1) => {
          const f = cinta(seg, ancho, t0, t1, 40), bb = cajaPts(f);
          c.save();
          c.shadowColor = 'rgba(255,150,185,.8)'; c.shadowBlur = px * 0.012;
          trazoPts(c, f);
          c.fillStyle = lin(c, bb.x, bb.y, bb.x + bb.w, bb.y + bb.h, [[0, '#ffc6d8'], [0.5, '#ff8fb2'], [1, '#ffb2c9']]);
          c.fill();
          c.restore();
        };
        // oreja derecha: completamente paradita
        c.save();
        c.translate(0.2, -0.5); c.rotate(0.1);
        const sd = [0, 0, 0.015, -0.25, 0.04, -0.5, 0.07, -0.8];
        esponjoso(cinta(sd, t => 0.125 * Math.pow(Math.sin(Math.PI * (0.08 + 0.92 * t)), 0.5), 0, 1, 50));
        rosa(sd, t => 0.05 * Math.pow(Math.sin(Math.PI * (0.04 + 0.96 * (t - 0.03) / 0.79)), 0.6) + 0.005, 0.03, 0.82);
        c.restore();
        // oreja izquierda: doblada por la mitad (parte de abajo parada, la punta cae hacia afuera)
        c.save();
        c.translate(-0.2, -0.5); c.rotate(-0.06);
        const s1 = [0, 0, -0.005, -0.1, -0.012, -0.22, -0.02, -0.36];
        esponjoso(cinta(s1, t => 0.095 * (0.8 + 0.2 * Math.sin(Math.PI * Math.min(1, t * 1.1))), 0, 1, 30));
        rosa(s1, () => 0.042, 0.04, 0.98);
        c.save();                                                      // sombra del pliegue
        c.fillStyle = rad(c, -0.02, -0.34, 0, 0.1, [[0, 'rgba(150,120,170,.55)'], [1, 'rgba(150,120,170,0)']]);
        c.beginPath(); c.arc(-0.02, -0.34, 0.1, 0, TAU); c.fill();
        c.restore();
        const s2 = [-0.02, -0.36, -0.1, -0.45, -0.25, -0.42, -0.33, -0.22];
        esponjoso(cinta(s2, t => 0.108 * Math.pow(Math.sin(Math.PI * (0.5 + 0.5 * t)), 0.42), 0, 1, 40));
        c.save();                                                      // línea del doblez
        c.strokeStyle = 'rgba(150,125,175,.45)'; c.lineWidth = 0.006; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-0.075, -0.37); c.quadraticCurveTo(-0.02, -0.33, 0.04, -0.37); c.stroke();
        c.restore();
        c.restore();
        narizGato(c, F);
        c.save();                                                      // dientecitos de conejo
        c.translate(F.boca.x, F.boca.y - 0.014);
        sombra(c, px, 0.006);
        [-1, 1].forEach(l => {
          rr(c, l < 0 ? -0.054 : 0.004, 0, 0.05, 0.078, 0.016);
          c.fillStyle = lin(c, 0, 0, 0, 0.078, [[0, '#ffffff'], [1, '#ece6f0']]);
          c.fill();
        });
        sinSombra(c);
        c.strokeStyle = 'rgba(150,130,165,.6)'; c.lineWidth = 0.004;
        [-1, 1].forEach(l => { rr(c, l < 0 ? -0.054 : 0.004, 0, 0.05, 0.078, 0.016); c.stroke(); });
        c.restore();
      },
    },

    gato: {
      nombre: 'Gatito', icono: '🐱',
      dibujar(c, F, px) {
        rubor(c);
        const forma = muestrear([[-0.16, 0.1, -0.17, -0.1, -0.07, -0.27, 0.02, -0.35], [0.02, -0.35, 0.08, -0.29, 0.18, -0.1, 0.17, 0.1], [0.17, 0.1, 0.07, 0.15, -0.07, 0.15, -0.16, 0.1]], 18);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.3, -0.5);
          c.rotate(l * 0.3);
          c.save(); sombra(c, px, 0.014); trazoPts(c, forma); c.fillStyle = '#6f757f'; c.fill(); c.restore();
          c.save();
          c.shadowColor = 'rgba(215,220,228,.9)'; c.shadowBlur = px * 0.02;
          trazoPts(c, forma);
          c.fillStyle = lin(c, 0, -0.35, 0, 0.12, [[0, '#c4c9d1'], [0.55, '#9ca2ac'], [1, '#737985']]);
          c.fill();
          c.restore();
          const dentro = mover(forma, 0, 0.055, 0.62, 0.64);
          c.save();
          trazoPts(c, dentro);
          c.fillStyle = lin(c, 0, -0.2, 0, 0.12, [[0, '#ffffff'], [1, '#eceef3']]);
          c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = px * 0.012;
          c.fill();
          c.restore();
          brilloGloss(c, 0, 0.04, 0.07, 0.05, 0, 0.8);                // mechoncito blanco de adentro
          brilloGloss(c, -0.015, -0.2, 0.025, 0.07, 0.1, 0.45);       // brillo del borde
          c.restore();
        });
        narizGato(c, F);
        bigotes(c, F, 0.4);
      },
    },

    perro: {
      nombre: 'Perrito', icono: '🐶',
      dibujar(c, F, px) {
        // orejas, nariz con hocico y lengua: recortes de la referencia
        pegar(c, px, 'oreja_i', 0, 0);
        pegar(c, px, 'oreja_d', 0, 0);
        const n0 = refLocal(273, 262), b0 = refLocal(248, 308);
        pegar(c, px, 'nariz', F.nariz.x - n0.x, F.nariz.y - n0.y);
        bigotes(c, F, 0.36, '#4a2c20');
        pegar(c, px, 'lengua', F.boca.x - b0.x, F.boca.y - 0.035 - b0.y);
      },
    },

    mariposas: {
      nombre: 'Mariposas', icono: '🦋',
      dibujar(c, F, px) {
        // [x, y, tamaño, giro, tipo(0 monarca/1 amarilla), ala izq abierta, ala der abierta]  (ala cerrada ≈ 0.2 = de costado)
        [[-0.7, -0.72, 0.16, -0.5, 0, 1, 1], [0.52, -0.84, 0.12, 0.45, 1, 0.5, 0.8], [-0.96, -0.2, 0.13, 0.3, 1, 0.95, 0.95],
         [0.95, -0.3, 0.19, -0.35, 0, 1, 0.85], [-0.84, 0.44, 0.17, 0.55, 0, 0.2, 0.75], [0.78, 0.6, 0.13, -0.6, 1, 0.9, 0.3],
         [-0.2, -0.98, 0.1, 0.3, 0, 0.18, 0.5], [0.32, -0.62, 0.08, -0.4, 1, 0.3, 0.35], [-0.58, 0.94, 0.11, 0.2, 1, 0.6, 1],
         [0.44, 1.0, 0.1, -0.3, 0, 0.25, 0.25], [-1.05, -0.62, 0.1, 0.8, 0, 0.35, 0.9], [1.02, 0.12, 0.1, -0.9, 0, 0.15, 0.6]
        ].forEach(a => mariposa(c, px, a[0], a[1], a[2], a[3], a[4], a[5], a[6]));
      },
    },

    aureola: {
      nombre: 'Aureola', icono: '😇',
      dibujar(c, F, px) {
        c.save();
        c.translate(0, -1.08);
        c.rotate(-0.04);
        c.scale(1.35, 1.35);
        c.shadowColor = 'rgba(255,214,70,.95)';
        c.shadowBlur = px * 0.07;
        c.beginPath();
        c.ellipse(0, 0, 0.32, 0.085, 0, 0, TAU);
        c.ellipse(0, 0, 0.255, 0.056, 0, 0, TAU, true);
        c.fillStyle = lin(c, -0.32, -0.08, 0.32, 0.08, [[0, '#fff3a6'], [0.35, '#ffd23a'], [0.7, '#f3b500'], [1, '#ffe58a']]);
        c.fill('evenodd');
        sinSombra(c);
        c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 0.011; c.lineCap = 'round';
        c.beginPath(); c.ellipse(0, -0.004, 0.29, 0.07, 0, Math.PI * 1.08, Math.PI * 1.85); c.stroke();
        c.strokeStyle = 'rgba(160,100,0,.55)'; c.lineWidth = 0.006;
        c.beginPath(); c.ellipse(0, 0.004, 0.285, 0.07, 0, 0.1, Math.PI - 0.1); c.stroke();
        c.restore();
        brillito(c, -0.38, -1.13, 0.05, '#fffbe0');
        brillito(c, 0.4, -0.97, 0.038, '#fffbe0');
        brillito(c, 0.06, -1.22, 0.032, '#fffbe0');
      },
    },

    diablo: {
      nombre: 'Diablito', icono: '😈',
      dibujar(c, F, px) {
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.27, -0.6);
          c.rotate(l * 0.12);
          c.scale(l, 1);
          const cuerno = muestrear([[-0.085, 0.05, -0.1, -0.12, -0.03, -0.26, 0.13, -0.36], [0.13, -0.36, 0.06, -0.21, 0.085, -0.08, 0.085, 0.05], recta(0.085, 0.05, -0.085, 0.05)], 16);
          sombra(c, px, 0.014);
          trazoPts(c, cuerno);
          c.fillStyle = '#a30019';
          c.fill();
          sinSombra(c);
          c.save();
          trazoPts(c, cuerno);
          c.clip();
          c.fillStyle = lin(c, -0.09, 0, 0.1, -0.3, [[0, '#7d0014'], [0.45, '#e01b36'], [1, '#ff6a70']]);
          c.fillRect(-0.2, -0.45, 0.4, 0.55);
          c.strokeStyle = 'rgba(70,0,10,.35)'; c.lineWidth = 0.01;
          for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-0.1, 0.02 - i * 0.055); c.quadraticCurveTo(0, 0.0 - i * 0.055, 0.1, 0.02 - i * 0.055 - 0.015); c.stroke(); }
          c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 0.014; c.lineCap = 'round';
          c.beginPath(); c.moveTo(-0.045, 0.0); c.quadraticCurveTo(-0.05, -0.15, 0.03, -0.27); c.stroke();
          c.restore();
          c.restore();
        });
      },
    },

    santa: {
      nombre: 'Santa', icono: '🎅',
      dibujar(c, F, px) {
        rubor(c);
        barbaSanta(c, F, px);
        gorro(c, px);
      },
    },

    audifonos: {
      nombre: 'Audífonos', icono: '🎧',
      variantes: [
        { id: 'rosa', nombre: 'Rosa', icono: '🩷', c: ['#ffe9f1', '#f6a9c4', '#c95d86', '#ffd2e0'] },
        { id: 'azul', nombre: 'Azul', icono: '💙', c: ['#e6f4ff', '#7cc0ff', '#2f6fc0', '#bfe0ff'] },
        { id: 'negro', nombre: 'Negro', icono: '🖤', c: ['#9aa4b4', '#3a414d', '#10131a', '#3a414d'] },
        { id: 'dorado', nombre: 'Dorado', icono: '💛', c: ['#fff4c2', '#f2c94c', '#b07d0c', '#ffe9a0'] },
      ],
      dibujar(c, F, px, v) {
        const col = v.c;
        const banda = () => { c.beginPath(); c.moveTo(-0.6, -0.26); c.bezierCurveTo(-0.66, -1.24, 0.66, -1.24, 0.6, -0.26); };
        c.save();
        c.lineCap = 'round';
        c.save(); c.translate(0, 0.035); banda();
        c.strokeStyle = col[3]; c.lineWidth = 0.07; sombra(c, px, 0.014); c.stroke(); c.restore();
        banda();
        c.strokeStyle = lin(c, -0.6, -1, 0.6, -0.2, [[0, '#f6f8fb'], [0.4, '#aab3bf'], [0.7, '#eef1f5'], [1, '#8d97a4']]);
        c.lineWidth = 0.04;
        sombra(c, px, 0.012);
        c.stroke();
        sinSombra(c);
        banda();
        c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 0.008; c.stroke();
        c.restore();
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.62, 0.02);
          c.rotate(l * -0.08);
          sombra(c, px, 0.016);
          c.fillStyle = col[0];
          c.beginPath(); c.ellipse(l * -0.025, 0.005, 0.15, 0.3, 0, 0, TAU); c.fill();
          sinSombra(c);
          c.fillStyle = rad(c, l * 0.02, -0.1, 0.01, 0.36, [[0, col[0]], [0.45, col[1]], [1, col[2]]]);
          c.beginPath(); c.ellipse(l * 0.02, 0, 0.14, 0.265, 0, 0, TAU); c.fill();
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.008;
          c.beginPath(); c.ellipse(l * 0.02, 0, 0.1, 0.2, 0, 0, TAU); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.55)';
          c.beginPath(); c.ellipse(l * 0.0, -0.14, 0.04, 0.085, l * 0.25, 0, TAU); c.fill();
          c.fillStyle = '#e9edf2';
          c.fillRect(-0.02, -0.36, 0.04, 0.12);
          c.restore();
        });
      },
    },

    lentes: {
      nombre: 'Lentes', icono: '😎',
      variantes: [
        { id: 'arcoiris', nombre: 'Arcoíris', icono: '🌈', arco: true },
        { id: 'negro', nombre: 'Negros', icono: '🖤', c: ['#59677a', '#1c232d', '#07090c'] },
        { id: 'azul', nombre: 'Azules', icono: '💙', c: ['#a6dcff', '#2f86e8', '#0a2f8f'] },
        { id: 'rojo', nombre: 'Rojos', icono: '❤️', c: ['#ffb8b0', '#e5283f', '#7d0a1c'] },
        { id: 'amarillo', nombre: 'Amarillos', icono: '💛', c: ['#fff8b0', '#ffd21f', '#d68a00'] },
        { id: 'rosa', nombre: 'Rosados', icono: '🩷', c: ['#ffd0e2', '#ff7fb0', '#c92a73'] },
      ],
      dibujar(c, F, px, v) {
        const der = muestrear([[0.035, -0.115, 0.15, -0.14, 0.34, -0.14, 0.43, -0.105], [0.43, -0.105, 0.49, -0.07, 0.49, 0.07, 0.43, 0.115], [0.43, 0.115, 0.34, 0.17, 0.14, 0.17, 0.075, 0.1], [0.075, 0.1, 0.02, 0.05, 0.02, -0.06, 0.035, -0.115]], 14);
        const lentes = [espejoX(der, -1), der];
        const relleno = (l) => {
          if (v.arco) {
            const g = c.createLinearGradient(-0.5, -0.1, 0.5, 0.12);                  // degradé de arcoíris que cruza ambos lentes
            [[0, '#ff3b3b'], [0.17, '#ff9a1f'], [0.34, '#ffe629'], [0.5, '#3ddc5a'], [0.67, '#22c7ee'], [0.84, '#3b6bff'], [1, '#b04dff']].forEach(p => g.addColorStop(p[0], p[1]));
            return g;
          }
          const s = l > 0 ? 1 : -1;
          return lin(c, s * 0.04, -0.14, s * 0.46, 0.17, [[0, v.c[0]], [0.4, v.c[1]], [1, v.c[2]]]);
        };
        c.save();
        c.scale(1.12, 1.12);
        sombra(c, px, 0.02);
        lentes.forEach((pts, i) => { trazoPts(c, pts); c.fillStyle = '#10141a'; c.fill(); });
        sinSombra(c);
        lentes.forEach((pts, i) => {
          const l = i ? 1 : -1;
          c.save();
          trazoPts(c, pts);
          c.clip();
          c.fillStyle = relleno(l);
          c.fillRect(-0.6, -0.25, 1.2, 0.5);
          c.fillStyle = lin(c, 0, -0.14, 0, 0.0, [[0, 'rgba(255,255,255,.35)'], [1, 'rgba(255,255,255,0)']]);   // reflejo de cielo
          c.fillRect(-0.6, -0.25, 1.2, 0.25);
          c.fillStyle = 'rgba(255,255,255,.5)';                                                              // destellos
          c.beginPath(); c.moveTo(l * 0.09, -0.12); c.lineTo(l * 0.2, -0.12); c.lineTo(l * 0.12, 0.14); c.lineTo(l * 0.05, 0.14); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.28)';
          c.beginPath(); c.moveTo(l * 0.23, -0.12); c.lineTo(l * 0.27, -0.12); c.lineTo(l * 0.2, 0.14); c.lineTo(l * 0.17, 0.14); c.closePath(); c.fill();
          c.restore();
          trazoPts(c, pts);
          c.strokeStyle = v.arco ? '#ffffff' : lin(c, -0.45, -0.14, 0.45, 0.14, [[0, '#ffffff'], [0.5, '#9aa4b0'], [1, '#e8ecf1']]);
          c.lineWidth = 0.026;
          c.lineJoin = 'round';
          c.stroke();
        });
        c.strokeStyle = v.arco ? '#ffffff' : '#c9d1da';                                              // puente (sin patillas)
        c.lineWidth = 0.028; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-0.03, -0.08); c.quadraticCurveTo(0, -0.1, 0.03, -0.08); c.stroke();
        c.restore();
      },
    },

    bigoton: {
      nombre: 'Bigotón', icono: '🥸',
      dibujar(c, F, px) {
        const peludo = (pts, amp) => pts.map((q, i) => {            // contorno con "cerditas" para que parezca pelo
          const a = pts[(i + pts.length - 1) % pts.length], z = pts[(i + 1) % pts.length];
          const tx = z[0] - a[0], ty = z[1] - a[1], l = Math.hypot(tx, ty) || 1, d = (i % 2 ? 1 : -0.2) * amp;
          return [q[0] + ty / l * d, q[1] - tx / l * d];
        });
        const negro = (pts, amp, clip) => {
          const f = peludo(pts, amp), bb = cajaPts(f);
          c.save();
          sombra(c, px, 0.012);
          trazoPts(c, f);
          c.fillStyle = lin(c, bb.x, bb.y, bb.x, bb.y + bb.h, [[0, '#3a3a40'], [0.5, '#17171b'], [1, '#08080a']]);
          c.fill();
          sinSombra(c);
          trazoPts(c, f); c.clip();
          c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 0.008; c.lineCap = 'round';
          for (let i = 0; i < 7; i++) {
            const x = bb.x + bb.w * (0.1 + i * 0.13);
            c.beginPath(); c.moveTo(x, bb.y + bb.h * 0.15); c.quadraticCurveTo(x + bb.w * 0.05, bb.y + bb.h * 0.5, x + bb.w * 0.02, bb.y + bb.h * 0.9); c.stroke();
          }
          c.restore();
        };
        [-1, 1].forEach(l => {                                      // cejas pobladas
          negro(espejoX(muestrear([[0.05, -0.25, 0.14, -0.3, 0.32, -0.31, 0.42, -0.25], [0.42, -0.25, 0.34, -0.19, 0.16, -0.17, 0.05, -0.15], recta(0.05, -0.15, 0.05, -0.25)], 16), l), 0.006);
        });
        c.save();                                                   // lentes redondos
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.225, 0);
          c.fillStyle = 'rgba(255,255,255,.1)';
          c.beginPath(); c.arc(0, 0, 0.165, 0, TAU); c.fill();
          c.strokeStyle = '#0d0d10'; c.lineWidth = 0.02; c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 0.011; c.lineCap = 'round';
          c.beginPath(); c.arc(0, 0, 0.125, Math.PI * 1.1, Math.PI * 1.4); c.stroke();
          c.restore();
        });
        c.strokeStyle = '#0d0d10'; c.lineWidth = 0.02;
        c.beginPath(); c.arc(0, -0.12, 0.06, 0.15 * Math.PI, 0.85 * Math.PI, false); c.stroke();
        c.restore();
        c.save();                                                   // nariz de payaso
        c.translate(F.nariz.x, F.nariz.y - 0.005);
        sombra(c, px, 0.016);
        c.fillStyle = rad(c, -0.03, -0.03, 0.005, 0.13, [[0, '#ffc0b8'], [0.5, '#f08a86'], [1, '#c45858']]);
        c.beginPath(); c.arc(0, 0, 0.098, 0, TAU); c.fill();
        sinSombra(c);
        brilloGloss(c, -0.032, -0.036, 0.028, 0.016, -0.6, 0.75);
        c.restore();
        const nm = F.nariz.y + 0.125;                               // bigote
        negro(muestrear([
          [-0.36, nm + 0.06, -0.24, nm - 0.09, -0.09, nm - 0.08, 0, nm - 0.035],
          [0, nm - 0.035, 0.09, nm - 0.08, 0.24, nm - 0.09, 0.36, nm + 0.06],
          [0.36, nm + 0.06, 0.28, nm + 0.15, 0.11, nm + 0.09, 0, nm + 0.065],
          [0, nm + 0.065, -0.11, nm + 0.09, -0.28, nm + 0.15, -0.36, nm + 0.06],
        ], 22), 0.007);
      },
    },
  };

  const lista = obj => Object.keys(obj).map(id => ({ id, nombre: obj[id].nombre, icono: obj[id].icono,
    variantes: obj[id].variantes ? obj[id].variantes.map(v => ({ id: v.id, nombre: v.nombre, icono: v.icono })) : null }));

  // =====================================================================
  //  Composición  componer(base, { marco, efecto, variante, cara, leyenda, anio }) -> { cv, m }
  //  base no se modifica. La cara (F) está en píxeles de base.
  // =====================================================================
  const componer = function (base, op) {
    op = op || {};
    const marco = MARCOS[op.marco], ef = EFECTOS[op.efecto];
    let cara = op.cara;
    const rc = op.recorte;
    if (rc && (rc.w < 0.995 || rc.h < 0.995)) {          // recorta la foto (ancho/alto) alrededor de la cara
      const cw = Math.max(8, Math.round(base.width * rc.w)), ch = Math.max(8, Math.round(base.height * rc.h));
      const ctr = op.centro || (cara ? { x: cara.x, y: cara.y + cara.s * 0.12 } : { x: base.width / 2, y: base.height / 2 });
      const x0 = Math.round(Math.min(base.width - cw, Math.max(0, ctr.x - cw / 2))), y0 = Math.round(Math.min(base.height - ch, Math.max(0, ctr.y - ch / 2)));
      const rec = crear(cw, ch);
      rec.getContext('2d').drawImage(base, x0, y0, cw, ch, 0, 0, cw, ch);
      base = rec;
      if (cara) cara = Object.assign({}, cara, { x: cara.x - x0, y: cara.y - y0 });
      op = Object.assign({}, op, { cara });
    }
    let r;
    if (marco) r = marco.dibujar(base, op);
    else {
      const cv = crear(base.width, base.height);
      cv.getContext('2d').drawImage(base, 0, 0);
      r = { cv, m: { rot: 0, k: 1, ox: 0, oy: 0 } };
    }
    if (ef && cara) {
      const c = r.cv.getContext('2d'), m = r.m, F = cara;
      const v = ef.variantes ? (ef.variantes.filter(x => x.id === op.variante)[0] || ef.variantes[0]) : null;
      c.save();
      c.translate(m.ox, m.oy);
      c.rotate(m.rot);
      c.scale(m.k, m.k);
      c.translate(F.x, F.y);
      c.rotate(F.ang);
      c.scale(F.s, F.s);
      ef.dibujar(c, F, F.s * m.k, v);
      c.restore();
    }
    return r;
  };

  // =====================================================================
  //  Dónde está la cara
  // =====================================================================
  const armarCara = function (ojoI, ojoD, nar, boc, S) {
    const mx = (ojoI.x + ojoD.x) / 2, my = (ojoI.y + ojoD.y) / 2;
    let ang = Math.atan2(ojoD.y - ojoI.y, ojoD.x - ojoI.x);
    if (!isFinite(ang) || Math.abs(ang) > 0.9) ang = 0;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const loc = p => ({ x: ((p.x - mx) * ca + (p.y - my) * sa) / S, y: (-(p.x - mx) * sa + (p.y - my) * ca) / S });
    const lim = (v, a, b) => Math.max(a, Math.min(b, v));
    const n = nar ? loc(nar) : { x: 0, y: 0.33 }, b = boc ? loc(boc) : { x: 0, y: 0.57 };
    return {
      x: mx, y: my, s: S, ang,
      nariz: { x: lim(n.x, -0.15, 0.15), y: lim(n.y, 0.2, 0.5) },
      boca: { x: lim(b.x, -0.2, 0.2), y: lim(b.y, 0.42, 0.78) },
    };
  };

  const caraEstimada = function (W, H) {            // la cara "de selfie": centrada y grande
    const S = Math.min(W * 0.44, H * 0.4);
    return { x: W / 2, y: H * 0.37, s: S, ang: 0, nariz: { x: 0, y: 0.33 }, boca: { x: 0, y: 0.57 } };
  };

  const escalar = (F, f) => ({ x: F.x * f, y: F.y * f, s: F.s * f, ang: F.ang, nariz: F.nariz, boca: F.boca });

  const promedio = pts => ({ x: pts.reduce((a, p) => a + p.x, 0) / pts.length, y: pts.reduce((a, p) => a + p.y, 0) / pts.length });

  const conNavegador = async function (cv) {
    if (!('FaceDetector' in root)) return null;
    const det = new root.FaceDetector({ fastMode: false, maxDetectedFaces: 1 });
    const r = await det.detect(cv);
    if (!r || !r.length) return null;
    const f = r.slice().sort((a, b) => b.boundingBox.width * b.boundingBox.height - a.boundingBox.width * a.boundingBox.height)[0];
    const bb = f.boundingBox, marcas = f.landmarks || [];
    const de = t => marcas.filter(l => l.type === t && l.locations && l.locations.length).map(l => promedio(l.locations));
    const ojos = de('eye').sort((a, b) => a.x - b.x), nar = de('nose')[0] || null, boc = de('mouth')[0] || null;
    let I, D, S;
    if (ojos.length >= 2) {
      I = ojos[0]; D = ojos[ojos.length - 1];
      S = Math.max(bb.width * 0.8, Math.min(bb.width * 1.4, Math.hypot(D.x - I.x, D.y - I.y) / 0.45));
    } else {
      const mid = { x: bb.x + bb.width / 2, y: bb.y + bb.height * 0.42 };
      S = bb.width * 1.05;
      I = { x: mid.x - S * 0.225, y: mid.y }; D = { x: mid.x + S * 0.225, y: mid.y };
    }
    return armarCara(I, D, nar, boc, S);
  };

  let mp = null;
  const cargarMediapipe = function () {
    if (!mp) {
      const base = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
      mp = (async () => {
        const m = await import(base + '/vision_bundle.mjs');
        const fs = await m.FilesetResolver.forVisionTasks(base + '/wasm');
        return m.FaceLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task' },
          runningMode: 'IMAGE', numFaces: 1,
        });
      })();
      mp.catch(() => { mp = null; });
    }
    return mp;
  };

  const conMediapipe = async function (cv) {
    if (!CONFIG.mediapipe) return null;
    const lm = await Promise.race([cargarMediapipe(), new Promise((_, no) => setTimeout(() => no(new Error('tiempo')), CONFIG.esperaMediapipeMs))]);
    const res = lm.detect(cv);
    const p = res && res.faceLandmarks && res.faceLandmarks[0];
    if (!p) return null;
    const W = cv.width, H = cv.height, pt = i => ({ x: p[i].x * W, y: p[i].y * H });
    const ojoA = promedio([pt(33), pt(133)]), ojoB = promedio([pt(362), pt(263)]);
    const [I, D] = ojoA.x < ojoB.x ? [ojoA, ojoB] : [ojoB, ojoA];
    const a = pt(234), b = pt(454);
    return armarCara(I, D, pt(1), promedio([pt(13), pt(14)]), Math.hypot(b.x - a.x, b.y - a.y));
  };

  // Devuelve la cara encontrada, o null si no se pudo (entonces se usa caraEstimada)
  const detectarCara = async function (cv) {
    try { const f = await conNavegador(cv); if (f) return f; } catch (e) { /* sigue con lo siguiente */ }
    try { const f = await conMediapipe(cv); if (f) return f; } catch (e) { console.warn('adornos: MediaPipe no disponible', e && e.message); }
    return null;
  };

  root.fotoAdornos = {
    config: CONFIG,
    marcos: lista(MARCOS),
    efectos: lista(EFECTOS),
    componer, detectarCara, caraEstimada, escalar, textoFecha,
    _sprites: SPR,
  };
})(typeof window !== 'undefined' ? window : globalThis);
