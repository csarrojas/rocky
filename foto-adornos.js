// ===== Adornos para las fotos: marcos decorativos y efectos tiernos =====
// Va ANTES de foto.js en el index.html:
//     <script src="foto-adornos.js"></script>
//     <script src="foto.js"></script>
// Este archivo no toca la pantalla: solo dibuja sobre canvas. foto.js lo usa en su editor.
//
// MARCOS  : polaroid, curvo (festón), navidad, graduacion, corazon
// EFECTOS : conejo, gato, perro (nariz + lengua), mariposas, aureola, diablo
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
  const sinSombra = c => { c.shadowColor = 'transparent'; c.shadowBlur = 0; c.shadowOffsetY = 0; };

  // =====================================================================
  //  MARCOS   dibujar(base, opciones) -> { cv, m:{rot,k,ox,oy} }
  //  m dice dónde quedó la foto dentro del marco:  punto_final = (ox,oy) + giro(rot) * (k * punto_foto)
  //  (así los efectos se pueden dibujar ENCIMA del marco y hasta sobresalir de la foto)
  // =====================================================================
  const fondoPastel = (c, w, h, a, b, semilla) => {
    c.fillStyle = lin(c, 0, 0, w, h, [[0, a], [1, b]]);
    c.fillRect(0, 0, w, h);
    const r = azar(semilla);
    c.fillStyle = 'rgba(255,255,255,.45)';
    for (let i = 0; i < 46; i++) { c.beginPath(); c.arc(r() * w, r() * h, Math.min(w, h) * (0.004 + r() * 0.012), 0, TAU); c.fill(); }
  };

  // 1) Polaroid: papel blanco con leyenda, ligeramente girado, con cinta adhesiva
  const polaroid = (base, o) => {
    const W = base.width, H = base.height;
    const lado = W * 0.055, arriba = W * 0.055, abajo = W * 0.2;
    const pw = W + 2 * lado, ph = H + arriba + abajo;
    const P = crear(pw, ph), c = P.getContext('2d');
    c.fillStyle = lin(c, 0, 0, 0, ph, [[0, '#fffefb'], [1, '#f3eee4']]);
    c.fillRect(0, 0, pw, ph);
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

    const ang = -0.05, cs = Math.cos(ang), sn = Math.sin(ang);
    const bw = Math.abs(pw * cs) + Math.abs(ph * sn), bh = Math.abs(pw * sn) + Math.abs(ph * cs);
    const pad = Math.max(bw, bh) * 0.07, Wo = bw + 2 * pad, Ho = bh + 2 * pad;
    const out = crear(Wo, Ho), d = out.getContext('2d');
    fondoPastel(d, Wo, Ho, '#ffd6e4', '#d9e4ff', 11);
    d.save();
    d.translate(Wo / 2, Ho / 2);
    d.rotate(ang);
    d.shadowColor = 'rgba(60,30,60,.38)';
    d.shadowBlur = Wo * 0.03;
    d.shadowOffsetY = Wo * 0.012;
    d.drawImage(P, -pw / 2, -ph / 2);
    sinSombra(d);
    d.translate(0, -ph / 2 + arriba * 0.2);       // cinta adhesiva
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

  // 2) Curvo: borde blanco de nubecitas (festón) con costura rosa y corazoncitos
  const feston = (base) => {
    const W = base.width, H = base.height, mn = Math.min(W, H), b = mn * 0.1;
    const Wo = W + 2 * b, Ho = H + 2 * b;
    const out = crear(Wo, Ho), c = out.getContext('2d');
    fondoPastel(c, Wo, Ho, '#ff9ec1', '#ffc4d9', 23);
    const a = b * 0.42, r = b * 0.42;
    c.save();
    c.shadowColor = 'rgba(150,30,80,.35)';
    c.shadowBlur = b * 0.18;
    c.shadowOffsetY = b * 0.05;
    c.fillStyle = '#fff';
    c.fillRect(a, a, Wo - 2 * a, Ho - 2 * a);
    const arco = (x0, y0, x1, y1) => {
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, y1 - y0) / (r * 1.7)));
      for (let i = 0; i <= n; i++) {
        c.beginPath();
        c.arc(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, r, 0, TAU);
        c.fill();
      }
    };
    arco(a, a, Wo - a, a); arco(a, Ho - a, Wo - a, Ho - a); arco(a, a, a, Ho - a); arco(Wo - a, a, Wo - a, Ho - a);
    c.restore();
    c.setLineDash([b * 0.12, b * 0.1]);            // costurita
    c.strokeStyle = '#ff8fb3';
    c.lineWidth = b * 0.05;
    rr(c, b * 0.64, b * 0.64, Wo - b * 1.28, Ho - b * 1.28, b * 0.35);
    c.stroke();
    c.setLineDash([]);
    c.save();
    rr(c, b, b, W, H, mn * 0.07);
    c.clip();
    c.drawImage(base, b, b);
    c.restore();
    c.strokeStyle = '#ff9fbd';
    c.lineWidth = b * 0.07;
    rr(c, b, b, W, H, mn * 0.07);
    c.stroke();
    [[a, a], [Wo - a, a], [a, Ho - a], [Wo - a, Ho - a]].forEach(p => {
      c.fillStyle = '#ff6f9f';
      corazon(c, p[0], p[1], b * 0.52);
      c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = b * 0.04;
      c.stroke();
    });
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: b } };
  };

  // 3) Navideño: bastón de caramelo, luces, nieve y acebo
  const hoja = (c, L, w, c1, c2) => {
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(L * 0.5, -w, L, 0);
    c.quadraticCurveTo(L * 0.5, w, 0, 0);
    c.fillStyle = lin(c, 0, -w, 0, w, [[0, c1], [1, c2]]);
    c.fill();
    c.strokeStyle = 'rgba(255,255,255,.35)';
    c.lineWidth = L * 0.02;
    c.beginPath();
    c.moveTo(L * 0.08, 0);
    c.lineTo(L * 0.9, 0);
    c.stroke();
  };
  const acebo = (c, x, y, s, rot) => {
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.shadowColor = 'rgba(0,0,0,.3)';
    c.shadowBlur = s * 0.06;
    [-0.55, 0.05, 0.65].forEach(a => { c.save(); c.rotate(a); hoja(c, s, s * 0.23, '#34a357', '#12642f'); c.restore(); });
    [[0.05, 0.02], [0.2, -0.09], [0.14, 0.12]].forEach(p => {
      c.fillStyle = rad(c, p[0] * s - s * 0.03, p[1] * s - s * 0.03, 0, s * 0.1, [[0, '#ff8a8a'], [0.4, '#e0192d'], [1, '#8e0718']]);
      c.beginPath();
      c.arc(p[0] * s, p[1] * s, s * 0.09, 0, TAU);
      c.fill();
    });
    c.restore();
  };
  const navidad = (base) => {
    const W = base.width, H = base.height, mn = Math.min(W, H), b = mn * 0.085;
    const Wo = W + 2 * b, Ho = H + 2 * b;
    const out = crear(Wo, Ho), c = out.getContext('2d');
    c.fillStyle = lin(c, 0, 0, Wo, Ho, [[0, '#d63a45'], [1, '#a81c2b']]);
    c.fillRect(0, 0, Wo, Ho);
    c.save();                                       // franjas de bastón de caramelo
    c.beginPath();
    c.rect(0, 0, Wo, Ho);
    c.rect(b, b, W, H);
    c.clip('evenodd');
    const sp = b * 1.15;
    c.strokeStyle = 'rgba(255,255,255,.93)';
    c.lineWidth = sp * 0.42;
    for (let x = -Ho; x < Wo + Ho; x += sp) { c.beginPath(); c.moveTo(x, Ho); c.lineTo(x + Ho, 0); c.stroke(); }
    c.restore();
    c.drawImage(base, b, b);
    const lw = b * 0.16;
    c.strokeStyle = '#1f7a3d';
    c.lineWidth = lw;
    c.strokeRect(b - lw / 2, b - lw / 2, W + lw, H + lw);

    const r = azar(5);
    // montoncito de nieve abajo
    const yb = b + H, base0 = yb - H * 0.04, n = Math.max(6, Math.round(W / (mn * 0.2))), seg = W / n;
    c.save();
    c.beginPath();
    c.moveTo(b, yb);
    c.lineTo(b, base0);
    for (let i = 0; i < n; i++) c.quadraticCurveTo(b + seg * (i + 0.5), base0 - H * (0.03 + r() * 0.035), b + seg * (i + 1), base0);
    c.lineTo(b + W, yb);
    c.closePath();
    c.shadowColor = 'rgba(30,60,110,.35)';
    c.shadowBlur = mn * 0.015;
    c.shadowOffsetY = -mn * 0.004;
    c.fillStyle = lin(c, 0, base0 - H * 0.06, 0, yb, [[0, '#ffffff'], [1, '#d8e8f6']]);
    c.fill();
    c.restore();
    // copos
    for (let i = 0; i < 70; i++) {
      const x = b + r() * W, y = b + r() * H * 0.95, rd = mn * (0.003 + r() * 0.007);
      c.fillStyle = rad(c, x, y, 0, rd, [[0, 'rgba(255,255,255,' + (0.6 + r() * 0.4).toFixed(2) + ')'], [1, 'rgba(255,255,255,0)']]);
      c.beginPath();
      c.arc(x, y, rd * 1.6, 0, TAU);
      c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = b + r() * W, y = b + mn * 0.1 + r() * H * 0.7, s = mn * (0.012 + r() * 0.012);
      c.lineWidth = s * 0.18;
      for (let k = 0; k < 3; k++) {
        const a = k * Math.PI / 3;
        c.beginPath(); c.moveTo(x - Math.cos(a) * s, y - Math.sin(a) * s); c.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); c.stroke();
      }
    }
    // guirnalda de luces
    const y0 = b + mn * 0.012, sag = mn * 0.032, nl = Math.max(5, Math.round(W / (mn * 0.17))), sl = W / nl;
    c.strokeStyle = '#123a22';
    c.lineWidth = Math.max(1.5, mn * 0.005);
    c.beginPath();
    c.moveTo(b, y0);
    for (let i = 0; i < nl; i++) c.quadraticCurveTo(b + sl * (i + 0.5), y0 + sag * 2, b + sl * (i + 1), y0);
    c.stroke();
    const colores = ['#ff4d5a', '#ffd84d', '#4dd2ff', '#7dff6a'];
    for (let i = 0; i < nl; i++) {
      const x = b + sl * (i + 0.5), y = y0 + sag, br = mn * 0.016, col = colores[i % 4];
      c.fillStyle = rad(c, x, y + br * 1.4, 0, br * 3.2, [[0, col + 'aa'], [1, col + '00']]);
      c.beginPath(); c.arc(x, y + br * 1.4, br * 3.2, 0, TAU); c.fill();
      c.fillStyle = '#12361e';
      c.fillRect(x - br * 0.4, y - br * 0.2, br * 0.8, br * 0.7);
      c.fillStyle = rad(c, x - br * 0.3, y + br * 0.9, 0, br * 1.3, [[0, '#fff'], [0.35, col], [1, col]]);
      c.beginPath(); c.ellipse(x, y + br * 1.3, br * 0.8, br * 1.1, 0, 0, TAU); c.fill();
    }
    acebo(c, b * 0.3, b * 0.3, b * 1.9, 0.78);
    acebo(c, Wo - b * 0.3, Ho - b * 0.3, b * 1.9, Math.PI + 0.78);
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: b } };
  };

  // 4) Graduación: azul marino y dorado, birrete, confeti y cinta "¡Lo lograste!"
  const birrete = (c, cx, cy, w) => {
    c.save();
    c.translate(cx, cy);
    c.shadowColor = 'rgba(0,0,0,.4)';
    c.shadowBlur = w * 0.04;
    c.fillStyle = lin(c, 0, 0, 0, w * 0.25, [[0, '#2a3573'], [1, '#10173a']]);       // copa
    c.beginPath();
    c.moveTo(-w * 0.27, -w * 0.02);
    c.lineTo(-w * 0.27, w * 0.12);
    c.quadraticCurveTo(0, w * 0.3, w * 0.27, w * 0.12);
    c.lineTo(w * 0.27, -w * 0.02);
    c.closePath();
    c.fill();
    c.fillStyle = lin(c, 0, -w * 0.22, 0, w * 0.18, [[0, '#3b4a9b'], [1, '#1a2354']]);   // tabla
    c.beginPath();
    c.moveTo(-w * 0.5, -w * 0.05);
    c.lineTo(0, -w * 0.25);
    c.lineTo(w * 0.5, -w * 0.05);
    c.lineTo(0, w * 0.15);
    c.closePath();
    c.fill();
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,.28)';
    c.lineWidth = w * 0.01;
    c.stroke();
    c.fillStyle = '#f2c94c';
    c.beginPath(); c.arc(0, -w * 0.05, w * 0.03, 0, TAU); c.fill();
    c.strokeStyle = '#f2c94c';                                                         // cordón y borla
    c.lineWidth = w * 0.014;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, -w * 0.05);
    c.quadraticCurveTo(w * 0.3, -w * 0.02, w * 0.4, w * 0.03);
    c.lineTo(w * 0.4, w * 0.2);
    c.stroke();
    c.fillStyle = lin(c, 0, w * 0.18, 0, w * 0.32, [[0, '#ffe08a'], [1, '#d9a21b']]);
    c.beginPath();
    c.moveTo(w * 0.375, w * 0.18);
    c.lineTo(w * 0.425, w * 0.18);
    c.lineTo(w * 0.44, w * 0.32);
    c.lineTo(w * 0.36, w * 0.32);
    c.closePath();
    c.fill();
    c.restore();
  };
  const graduacion = (base, o) => {
    const W = base.width, H = base.height, mn = Math.min(W, H);
    const b = mn * 0.05, top = mn * 0.15, bot = mn * 0.21;
    const Wo = W + 2 * b, Ho = H + top + bot;
    const out = crear(Wo, Ho), c = out.getContext('2d');
    c.fillStyle = lin(c, 0, 0, Wo, Ho, [[0, '#2a3677'], [1, '#111838']]);
    c.fillRect(0, 0, Wo, Ho);
    const oro = lin(c, 0, 0, Wo, Ho, [[0, '#fff0a8'], [0.4, '#e9b83c'], [0.7, '#fff0a8'], [1, '#c8921a']]);
    c.strokeStyle = oro;
    c.lineWidth = mn * 0.006;
    c.strokeRect(b * 0.35, b * 0.35, Wo - b * 0.7, Ho - b * 0.7);
    c.drawImage(base, b, top);
    const g = mn * 0.012;
    c.lineWidth = g * 0.8;
    c.strokeRect(b - g, top - g, W + 2 * g, H + 2 * g);
    // confeti
    const r = azar(9), cols = ['#f2c94c', '#ff8fb3', '#ffffff', '#8fd3ff', '#ffb347'];
    for (let i = 0; i < 80; i++) {
      const x = b + r() * W, y = top + Math.pow(r(), 1.8) * H * 0.9, s = mn * (0.012 + r() * 0.014);
      c.save();
      c.translate(x, y);
      c.rotate(r() * TAU);
      c.fillStyle = cols[i % cols.length];
      c.globalAlpha = 0.92;
      c.fillRect(-s / 2, -s * 0.25, s, s * 0.5);
      c.restore();
    }
    birrete(c, Wo / 2, top * 0.6, mn * 0.24);
    // cinta
    const yb = top + H + bot * 0.2, hh = bot * 0.68, x0 = Wo * 0.1, x1 = Wo * 0.9;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.4)';
    c.shadowBlur = mn * 0.015;
    c.shadowOffsetY = mn * 0.006;
    c.beginPath();
    c.moveTo(x0, yb); c.lineTo(x1, yb); c.lineTo(x1 - hh * 0.3, yb + hh / 2); c.lineTo(x1, yb + hh);
    c.lineTo(x0, yb + hh); c.lineTo(x0 + hh * 0.3, yb + hh / 2); c.closePath();
    c.fillStyle = lin(c, 0, yb, 0, yb + hh, [[0, '#ffe58f'], [0.5, '#f0bd3f'], [1, '#d9a21b']]);
    c.fill();
    c.restore();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = '#17204d';
    c.font = 'bold italic ' + Math.round(hh * 0.5) + 'px Georgia,"Times New Roman",serif';
    c.fillText('¡LO LOGRASTE!', Wo / 2, yb + hh * 0.4, (x1 - x0) * 0.8);
    c.font = '600 ' + Math.round(hh * 0.2) + 'px Georgia,"Times New Roman",serif';
    c.fillText('P R O M O C I Ó N   ' + (o.anio || new Date().getFullYear()), Wo / 2, yb + hh * 0.78, (x1 - x0) * 0.8);
    return { cv: out, m: { rot: 0, k: 1, ox: b, oy: top } };
  };

  // 5) Corazón: la foto dentro de un corazón sobre fondo de corazoncitos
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
    c.shadowColor = 'rgba(255,50,120,.55)';
    c.shadowBlur = S * 0.045;
    c.fillStyle = '#fff';
    corazon(c, cx, cy, hw * 1.04);
    c.fill();
    c.restore();
    const k = Math.max(hw / W, hh / H);
    let ox = cx - k * W / 2, oy = cy - k * H / 2;
    if (o.cara) {                                    // centra la carita dentro del corazón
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
    c.strokeStyle = '#ff7aa8';
    c.lineWidth = S * 0.006;
    corazon(c, cx, cy, hw);
    c.stroke();
    brillito(c, S * 0.13, S * 0.13, S * 0.045, '#fff');
    brillito(c, S * 0.88, S * 0.2, S * 0.03, '#fff');
    brillito(c, S * 0.9, S * 0.86, S * 0.04, '#fff');
    return { cv: out, m: { rot: 0, k, ox, oy } };
  };

  const MARCOS = {
    polaroid:   { nombre: 'Polaroid',   icono: '📷', dibujar: polaroid },
    curvo:      { nombre: 'Curvo',      icono: '☁️', dibujar: feston },
    navidad:    { nombre: 'Navideño',   icono: '🎄', dibujar: navidad },
    graduacion: { nombre: 'Graduación', icono: '🎓', dibujar: graduacion },
    corazon:    { nombre: 'Corazón',    icono: '💖', dibujar: corazonMarco },
  };

  // =====================================================================
  //  EFECTOS   dibujar(c, F, px)
  //  El dibujo se hace en el "espacio de la cara": origen en el punto medio de los ojos, el eje X sigue la línea
  //  de los ojos y 1 unidad = ancho de la cara.  Cabeza (con pelo) arriba ≈ -0.8, nariz ≈ +0.3, boca ≈ +0.52, mentón ≈ +0.75.
  //  F.nariz y F.boca son los puntos (en ese mismo espacio) donde están la nariz y la boca.
  //  px = cuántos píxeles mide una unidad (para sombras suaves).
  // =====================================================================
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
  const narizRosa = (c, F) => {
    c.save();
    c.translate(F.nariz.x, F.nariz.y - 0.01);
    c.fillStyle = lin(c, 0, -0.03, 0, 0.04, [[0, '#ff9db8'], [1, '#f2668d']]);
    c.beginPath();
    c.moveTo(-0.04, -0.018);
    c.quadraticCurveTo(0, -0.04, 0.04, -0.018);
    c.quadraticCurveTo(0.03, 0.03, 0, 0.042);
    c.quadraticCurveTo(-0.03, 0.03, -0.04, -0.018);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,.6)';
    c.beginPath(); c.ellipse(-0.012, -0.018, 0.012, 0.007, -0.3, 0, TAU); c.fill();
    c.restore();
  };

  const EFECTOS = {
    conejo: {
      nombre: 'Conejito', icono: '🐰',
      dibujar(c, F, px) {
        rubor(c);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.2, -0.7);
          c.rotate(l * 0.17 + (l < 0 ? -0.12 : 0.02));
          sombra(c, px);
          c.beginPath();
          c.moveTo(0, 0.02);
          c.bezierCurveTo(-0.17, -0.08, -0.16, -0.46, 0, -0.58);
          c.bezierCurveTo(0.16, -0.46, 0.17, -0.08, 0, 0.02);
          c.closePath();
          c.fillStyle = lin(c, 0, -0.58, 0, 0.02, [[0, '#ffffff'], [1, '#f0e4ee']]);
          c.fill();
          sinSombra(c);
          c.beginPath();
          c.moveTo(0, -0.01);
          c.bezierCurveTo(-0.09, -0.09, -0.085, -0.36, 0, -0.46);
          c.bezierCurveTo(0.085, -0.36, 0.09, -0.09, 0, -0.01);
          c.closePath();
          c.fillStyle = lin(c, 0, -0.46, 0, 0, [[0, '#ffc9d8'], [1, '#ff93b3']]);
          c.fill();
          c.restore();
        });
        narizRosa(c, F);
      },
    },

    gato: {
      nombre: 'Gatito', icono: '🐱',
      dibujar(c, F, px) {
        rubor(c);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.31, -0.62);
          c.rotate(l * 0.3);
          const oreja = () => {
            c.beginPath();
            c.moveTo(-0.16, 0.1);
            c.quadraticCurveTo(-0.16, -0.13, -0.03, -0.31);
            c.quadraticCurveTo(0.01, -0.35, 0.05, -0.3);
            c.quadraticCurveTo(0.17, -0.13, 0.16, 0.1);
            c.closePath();
          };
          sombra(c, px);
          oreja();
          c.fillStyle = lin(c, 0, -0.35, 0, 0.1, [[0, '#ffd9a8'], [1, '#f4b978']]);
          c.fill();
          sinSombra(c);
          c.save();
          c.translate(0, 0.045);
          c.scale(0.6, 0.62);
          oreja();
          c.fillStyle = lin(c, 0, -0.35, 0, 0.1, [[0, '#ffc2d2'], [1, '#ff93ae']]);
          c.fill();
          c.restore();
          c.restore();
        });
        narizRosa(c, F);
        c.save();                                         // bigotes
        c.strokeStyle = 'rgba(70,45,60,.65)';
        c.lineWidth = 0.007;
        c.lineCap = 'round';
        [-1, 1].forEach(l => {
          [-0.05, 0.01, 0.07].forEach((dy, i) => {
            c.beginPath();
            c.moveTo(F.nariz.x + l * 0.14, F.nariz.y + dy * 0.6);
            c.quadraticCurveTo(F.nariz.x + l * 0.27, F.nariz.y + dy * 0.6 + (i - 1) * 0.015, F.nariz.x + l * 0.4, F.nariz.y + dy + (i - 1) * 0.035);
            c.stroke();
          });
        });
        c.restore();
      },
    },

    perro: {
      nombre: 'Perrito', icono: '🐶',
      dibujar(c, F, px) {
        rubor(c);
        [-1, 1].forEach(l => {                            // orejas caídas
          c.save();
          c.translate(l * 0.38, -0.68);
          c.rotate(l * 0.5);
          c.scale(l, 1);
          sombra(c, px);
          c.beginPath();
          c.moveTo(0, -0.1);
          c.bezierCurveTo(0.13, -0.12, 0.2, 0.08, 0.16, 0.24);
          c.bezierCurveTo(0.12, 0.38, -0.09, 0.35, -0.09, 0.18);
          c.bezierCurveTo(-0.1, 0.05, -0.08, -0.06, 0, -0.1);
          c.closePath();
          c.fillStyle = lin(c, 0, -0.1, 0, 0.45, [[0, '#f9b1b1'], [1, '#e5767f']]);
          c.fill();
          sinSombra(c);
          c.fillStyle = 'rgba(255,225,225,.45)';
          c.beginPath(); c.ellipse(0.04, 0.1, 0.05, 0.12, -0.15, 0, TAU); c.fill();
          c.restore();
        });
        c.save();                                          // hocico + nariz
        c.translate(F.nariz.x, F.nariz.y);
        c.fillStyle = 'rgba(247,224,196,.9)';
        c.beginPath(); c.ellipse(0, 0.01, 0.14, 0.095, 0, 0, TAU); c.fill();
        sombra(c, px, 0.006);
        c.fillStyle = lin(c, 0, -0.04, 0, 0.045, [[0, '#7a4634'], [1, '#3b1d14']]);
        c.beginPath(); c.ellipse(0, -0.005, 0.065, 0.045, 0, 0, TAU); c.fill();
        sinSombra(c);
        c.fillStyle = 'rgba(255,255,255,.55)';
        c.beginPath(); c.ellipse(-0.02, -0.02, 0.022, 0.011, -0.2, 0, TAU); c.fill();
        c.restore();
        c.save();                                          // lengüita
        c.translate(F.boca.x, F.boca.y - 0.01);
        sombra(c, px, 0.008);
        c.beginPath();
        c.moveTo(-0.075, 0);
        c.lineTo(-0.075, 0.14);
        c.bezierCurveTo(-0.075, 0.26, 0.075, 0.26, 0.075, 0.14);
        c.lineTo(0.075, 0);
        c.closePath();
        c.fillStyle = lin(c, 0, 0, 0, 0.23, [[0, '#ff9bb0'], [1, '#f2678a']]);
        c.fill();
        sinSombra(c);
        c.strokeStyle = '#df557a';
        c.lineWidth = 0.008;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0.02); c.lineTo(0, 0.16); c.stroke();
        c.restore();
      },
    },

    mariposas: {
      nombre: 'Mariposas', icono: '🦋',
      dibujar(c, F, px) {
        const mariposa = (x, y, t, rot, tipo, abre) => {
          c.save();
          c.translate(x, y);
          c.rotate(rot);
          c.scale(t, t);
          const col = tipo ? ['#fff08a', '#ffc61a', '#e59c00'] : ['#ffc15c', '#ff8a1f', '#e0520f'], osc = '#25140a';
          sombra(c, px * t, 0.2);
          [-1, 1].forEach(l => {
            c.save();
            c.scale(l * abre, 1);
            [[0, 0, 0.15, -0.75, 1.05, -0.9, 1.0, -0.2, 0.98, 0.08, 0.4, 0.1, 0, 0],
             [0, 0.03, 0.5, 0.08, 0.9, 0.3, 0.68, 0.62, 0.45, 0.85, 0.1, 0.55, 0, 0.03]].forEach(a => {
              c.beginPath();
              c.moveTo(a[0], a[1]);
              c.bezierCurveTo(a[2], a[3], a[4], a[5], a[6], a[7]);
              c.bezierCurveTo(a[8], a[9], a[10], a[11], a[12], a[13]);
              c.closePath();
              c.fillStyle = rad(c, 0.1, 0, 0, 1, [[0, col[0]], [0.55, col[1]], [1, col[2]]]);
              c.fill();
              c.lineWidth = 0.06;
              c.lineJoin = 'round';
              c.strokeStyle = osc;
              c.stroke();
            });
            sinSombra(c);
            c.lineWidth = 0.024;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(0.05, -0.02); c.lineTo(0.85, -0.47);
            c.moveTo(0.05, -0.02); c.lineTo(0.95, -0.18);
            c.moveTo(0.05, 0.05); c.lineTo(0.6, 0.45);
            c.stroke();
            c.fillStyle = 'rgba(255,255,255,.92)';
            [[0.9, -0.42], [0.97, -0.27], [0.93, -0.1], [0.62, 0.55], [0.5, 0.68]].forEach(p => {
              c.beginPath(); c.arc(p[0], p[1], 0.035, 0, TAU); c.fill();
            });
            c.restore();
          });
          sombra(c, px * t, 0.2);
          c.fillStyle = osc;
          c.beginPath(); c.ellipse(0, 0.02, 0.055, 0.3, 0, 0, TAU); c.fill();
          sinSombra(c);
          c.strokeStyle = osc;
          c.lineWidth = 0.03;
          c.lineCap = 'round';
          c.beginPath();
          c.moveTo(-0.02, -0.26); c.quadraticCurveTo(-0.12, -0.5, -0.25, -0.55);
          c.moveTo(0.02, -0.26); c.quadraticCurveTo(0.12, -0.5, 0.25, -0.55);
          c.stroke();
          c.restore();
        };
        [[-0.66, -0.7, 0.15, -0.5, 0, 1], [0.5, -0.82, 0.11, 0.4, 1, 0.8], [-0.94, -0.2, 0.12, 0.3, 1, 0.9],
         [0.92, -0.28, 0.17, -0.35, 0, 1], [-0.8, 0.4, 0.16, 0.55, 0, 0.85], [0.74, 0.56, 0.12, -0.6, 1, 1],
         [-0.2, -0.96, 0.09, 0.2, 0, 0.9], [0.3, -0.6, 0.075, -0.4, 1, 0.9], [-0.52, 0.9, 0.1, 0.2, 1, 0.8],
         [0.4, 0.96, 0.09, -0.3, 0, 0.9]].forEach(a => mariposa(a[0], a[1], a[2], a[3], a[4], a[5]));
      },
    },

    aureola: {
      nombre: 'Aureola', icono: '😇',
      dibujar(c, F, px) {
        c.save();
        c.translate(0, -1.02);
        c.rotate(-0.03);
        c.shadowColor = 'rgba(255,214,70,.95)';
        c.shadowBlur = px * 0.07;
        c.strokeStyle = lin(c, -0.3, 0, 0.3, 0, [[0, '#ffe98a'], [0.5, '#ffc928'], [1, '#e3a100']]);
        c.lineWidth = 0.045;
        c.beginPath(); c.ellipse(0, 0, 0.3, 0.075, 0, 0, TAU); c.stroke();
        sinSombra(c);
        c.strokeStyle = 'rgba(255,255,255,.75)';
        c.lineWidth = 0.012;
        c.beginPath(); c.ellipse(0, -0.008, 0.29, 0.064, 0, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
        c.restore();
        brillito(c, -0.36, -1.12, 0.045, '#fff6c2');
        brillito(c, 0.38, -0.96, 0.035, '#fff6c2');
        brillito(c, 0.06, -1.2, 0.03, '#fff6c2');
      },
    },

    diablo: {
      nombre: 'Diablito', icono: '😈',
      dibujar(c, F, px) {
        rubor(c);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.27, -0.7);
          c.rotate(l * 0.12);
          c.scale(l, 1);
          sombra(c, px);
          c.beginPath();
          c.moveTo(-0.075, 0.04);
          c.bezierCurveTo(-0.09, -0.12, -0.03, -0.25, 0.11, -0.33);
          c.bezierCurveTo(0.05, -0.2, 0.075, -0.08, 0.075, 0.04);
          c.closePath();
          c.fillStyle = lin(c, -0.08, 0, 0.1, -0.3, [[0, '#a8001c'], [1, '#ff5a5a']]);
          c.fill();
          sinSombra(c);
          c.strokeStyle = 'rgba(255,255,255,.4)';
          c.lineWidth = 0.012;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(-0.03, -0.02); c.quadraticCurveTo(-0.03, -0.15, 0.04, -0.24); c.stroke();
          c.restore();
        });
        c.save();                                          // colmillitos
        c.translate(F.boca.x, F.boca.y - 0.005);
        c.fillStyle = '#fff';
        c.strokeStyle = 'rgba(0,0,0,.18)';
        c.lineWidth = 0.004;
        [-1, 1].forEach(l => {
          c.beginPath();
          c.moveTo(l * 0.07, 0); c.lineTo(l * 0.11, 0); c.lineTo(l * 0.09, 0.05);
          c.closePath();
          c.fill(); c.stroke();
        });
        c.restore();
      },
    },
  };

  const lista = obj => Object.keys(obj).map(id => ({ id, nombre: obj[id].nombre, icono: obj[id].icono }));

  // =====================================================================
  //  Composición  componer(base, { marco, efecto, cara, leyenda, anio }) -> { cv, m }
  //  base no se modifica. La cara (F) está en píxeles de base.
  // =====================================================================
  const componer = function (base, op) {
    op = op || {};
    const marco = MARCOS[op.marco], ef = EFECTOS[op.efecto];
    let r;
    if (marco) r = marco.dibujar(base, op);
    else {
      const cv = crear(base.width, base.height);
      cv.getContext('2d').drawImage(base, 0, 0);
      r = { cv, m: { rot: 0, k: 1, ox: 0, oy: 0 } };
    }
    if (ef && op.cara) {
      const c = r.cv.getContext('2d'), m = r.m, F = op.cara;
      c.save();
      c.translate(m.ox, m.oy);
      c.rotate(m.rot);
      c.scale(m.k, m.k);
      c.translate(F.x, F.y);
      c.rotate(F.ang);
      c.scale(F.s, F.s);
      ef.dibujar(c, F, F.s * m.k);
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
    const n = nar ? loc(nar) : { x: 0, y: 0.3 }, b = boc ? loc(boc) : { x: 0, y: 0.52 };
    return {
      x: mx, y: my, s: S, ang,
      nariz: { x: lim(n.x, -0.15, 0.15), y: lim(n.y, 0.18, 0.45) },
      boca: { x: lim(b.x, -0.2, 0.2), y: lim(b.y, 0.4, 0.72) },
    };
  };

  const caraEstimada = function (W, H) {            // la cara "de selfie": centrada y grande
    const S = Math.min(W * 0.44, H * 0.4);
    return { x: W / 2, y: H * 0.37, s: S, ang: 0, nariz: { x: 0, y: 0.3 }, boca: { x: 0, y: 0.52 } };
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
  };
})(typeof window !== 'undefined' ? window : globalThis);
