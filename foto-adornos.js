// ===== Adornos para las fotos: marcos decorativos y efectos tiernos =====
// Va ANTES de foto.js en el index.html:
//     <script src="foto-adornos.js"></script>
//     <script src="foto.js"></script>
// Este archivo no toca la pantalla: solo dibuja sobre canvas. foto.js lo usa en su editor.
//
// MARCOS  : polaroid, curvo (festón), navidad, graduacion, corazon
// EFECTOS : conejo, gato, perro (nariz + lengua), mariposas, aureola, diablo, santa, grinch, audifonos, lentes, bigoton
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
  //  de los ojos y 1 unidad = ancho de la cara.  Cabeza (con pelo) arriba ≈ -0.8, ojos en x=±0.225,
  //  nariz ≈ +0.3, boca ≈ +0.52, mentón ≈ +0.75.
  //  F.nariz y F.boca son los puntos (en ese mismo espacio) donde están la nariz y la boca.
  //  px = cuántos píxeles mide una unidad (para sombras suaves).
  // =====================================================================

  // ---------- Herramientas de forma y pelaje ----------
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
  const trazoPts = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const cajaPts = p => {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    p.forEach(q => { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  };
  const mover = (p, dx, dy, sx, sy) => p.map(q => [q[0] * (sx || 1) + dx, q[1] * (sy || sx || 1) + dy]);
  const espejoX = (p, l) => (l < 0 ? p.map(q => [-q[0], q[1]]).reverse() : p);

  // Pelaje: relleno con degradado + miles de pelitos curvos + flequillo en el contorno (así se ve "esponjoso")
  //   o: { base:[arriba,abajo], colores:[...], n, largo, grosor, dir:(x,y)=>ángulo, disp, flecos, semilla, volumen:[claro,oscuro] }
  const pelaje = (c, pts, o) => {
    const bb = cajaPts(pts), r = azar(o.semilla || 1), cols = o.colores, dir = o.dir || (() => -Math.PI / 2);
    c.save();
    trazoPts(c, pts);
    c.fillStyle = lin(c, bb.x, bb.y, bb.x, bb.y + bb.h, [[0, o.base[0]], [1, o.base[1]]]);
    c.fill();
    c.clip();
    c.lineCap = 'round';
    for (let i = 0; i < o.n; i++) {
      const x = bb.x + r() * bb.w, y = bb.y + r() * bb.h;
      const a = dir(x, y) + (r() - 0.5) * (o.disp || 1.1), L = o.largo * (0.6 + r() * 0.9);
      const cx = x + Math.cos(a) * L * 0.5 + (r() - 0.5) * L * 0.35, cy = y + Math.sin(a) * L * 0.5 + (r() - 0.5) * L * 0.35;
      c.strokeStyle = cols[(r() * cols.length) | 0];
      c.globalAlpha = 0.35 + r() * 0.5;
      c.lineWidth = o.grosor * (0.6 + r() * 0.9);
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(cx, cy, x + Math.cos(a) * L, y + Math.sin(a) * L);
      c.stroke();
    }
    c.globalAlpha = 1;
    if (o.volumen) {                                   // luz suave al centro y sombra en los bordes
      c.fillStyle = rad(c, bb.x + bb.w * 0.5, bb.y + bb.h * 0.42, Math.min(bb.w, bb.h) * 0.08, Math.max(bb.w, bb.h) * 0.66,
        [[0, 'rgba(255,255,255,' + o.volumen[0] + ')'], [1, 'rgba(50,10,30,' + o.volumen[1] + ')']]);
      c.fillRect(bb.x, bb.y, bb.w, bb.h);
    }
    c.restore();
    c.save();                                          // flequillo hacia afuera
    c.lineCap = 'round';
    const m = pts.length, cen = { x: bb.x + bb.w / 2, y: bb.y + bb.h / 2 };
    for (let i = 0; i < m; i++) {
      const p = pts[i], q = pts[(i + 1) % m], pr = pts[(i + m - 1) % m];
      const tx = q[0] - pr[0], ty = q[1] - pr[1], l = Math.hypot(tx, ty) || 1;
      let nx = ty / l, ny = -tx / l;
      if (nx * (p[0] - cen.x) + ny * (p[1] - cen.y) < 0) { nx = -nx; ny = -ny; }
      for (let k = 0; k < (o.flecos || 2) + 1; k++) {
        const a = Math.atan2(ny, nx) + (r() - 0.5) * 1.1, L = o.largo * (0.5 + r() * 0.8);
        c.strokeStyle = cols[(r() * cols.length) | 0];
        c.globalAlpha = 0.3 + r() * 0.5;
        c.lineWidth = o.grosor * (0.5 + r() * 0.6);
        c.beginPath();
        c.moveTo(p[0] - nx * L * 0.5, p[1] - ny * L * 0.5);
        c.quadraticCurveTo(p[0] + Math.cos(a) * L * 0.3 + (r() - 0.5) * L * 0.3, p[1] + Math.sin(a) * L * 0.3 + (r() - 0.5) * L * 0.3, p[0] + Math.cos(a) * L * 0.55, p[1] + Math.sin(a) * L * 0.55);
        c.stroke();
      }
    }
    c.restore();
  };
  // Pelaje con sombra paralela debajo (para que "flote" sobre la foto)
  const pelajeSombra = (c, pts, px, o) => {
    c.save(); sombra(c, px, 0.014); trazoPts(c, pts); c.fillStyle = o.base[1]; c.fill(); c.restore();
    pelaje(c, pts, o);
  };

  const perfilOreja = (L, Wm, curva, redondez) => {   // oreja larga: base en (0,0), punta hacia -y, se dobla con "curva"
    const n = 36, ex = redondez || 0.75;
    const a = [], b = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const w = Wm * (Math.pow(Math.sin(Math.PI * Math.pow(t, 0.7)), ex) * 0.92 + 0.4 * Math.pow(1 - t, 3));
      const x0 = curva * t * t * L, y = -L * t;
      a.push([x0 - w, y]);
      b.push([x0 + w, y]);
    }
    return a.concat(b.reverse());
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
    c.fillStyle = rad(c, x, y, 0, Math.max(rx, ry), [[0, 'rgba(255,255,255,' + (alfa || 0.85) + ')'], [1, 'rgba(255,255,255,0)']]);
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(rx / Math.max(rx, ry), ry / Math.max(rx, ry)); c.translate(-x, -y);
    c.beginPath(); c.arc(x, y, Math.max(rx, ry), 0, TAU); c.fill(); c.restore();
  };

  const narizGato = (c, F) => {
    c.save();
    c.translate(F.nariz.x, F.nariz.y - 0.012);
    sombra(c, 400, 0.004);
    c.fillStyle = lin(c, 0, -0.035, 0, 0.045, [[0, '#ffa9bf'], [1, '#ee5f89']]);
    c.beginPath();
    c.moveTo(-0.048, -0.02);
    c.quadraticCurveTo(0, -0.048, 0.048, -0.02);
    c.quadraticCurveTo(0.036, 0.034, 0, 0.05);
    c.quadraticCurveTo(-0.036, 0.034, -0.048, -0.02);
    c.fill();
    sinSombra(c);
    brilloGloss(c, -0.014, -0.02, 0.022, 0.011, -0.3, 0.8);
    c.strokeStyle = 'rgba(120,30,60,.55)';             // trompita
    c.lineWidth = 0.006;
    c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 0.045); c.lineTo(0, 0.085); c.stroke();
    c.restore();
  };

  // ---------- Mariposa monarca / cola de golondrina ----------
  const mariposa = (c, px, x, y, t, rot, tipo, abre) => {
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
    [-1, 1].forEach(l => {
      c.save();
      c.scale(l * abre, 1);
      alas.forEach((segs, ia) => {
        const pts = muestrear(segs, 14);
        trazoPts(c, pts);
        c.fillStyle = rad(c, 0.08, ia ? 0.1 : -0.05, 0, 1.1, [[0, col[0]], [0.5, col[1]], [1, col[2]]]);
        c.fill();
        sinSombra(c);
        c.save();
        c.clip();
        c.fillStyle = rad(c, 0, 0, 0, 0.35, [[0, 'rgba(50,15,0,.55)'], [1, 'rgba(50,15,0,0)']]);   // sombra junto al cuerpo
        c.fillRect(-0.1, -1, 1.4, 2);
        c.strokeStyle = osc;
        c.lineJoin = 'round';
        c.lineWidth = 0.15;                                                  // borde negro ancho
        trazoPts(c, pts);
        c.stroke();
        c.lineWidth = 0.028;                                                 // venas
        c.lineCap = 'round';
        const venas = ia ? [[0.6, 0.0], [0.8, 0.3], [0.55, 0.62], [0.25, 0.7]] : [[0.95, -0.7], [1.08, -0.45], [1.0, -0.22], [0.75, -0.05], [0.5, -0.12]];
        venas.forEach(v => { c.beginPath(); c.moveTo(0.04, 0.0); c.quadraticCurveTo(v[0] * 0.5, v[1] * 0.3, v[0], v[1]); c.stroke(); });
        c.restore();
        c.fillStyle = 'rgba(255,255,255,.95)';                              // puntitos blancos del borde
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
    c.strokeStyle = osc;
    c.lineWidth = 0.028;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-0.015, -0.28); c.quadraticCurveTo(-0.1, -0.55, -0.3, -0.62);
    c.moveTo(0.015, -0.28); c.quadraticCurveTo(0.1, -0.55, 0.3, -0.62);
    c.stroke();
    c.fillStyle = osc;
    c.beginPath(); c.arc(-0.3, -0.62, 0.035, 0, TAU); c.arc(0.3, -0.62, 0.035, 0, TAU); c.fill();
    c.restore();
  };

  // ---------- Gorro rojo con borde de pelo y pompón (Santa y Grinch) ----------
  const gorro = (c, px, semilla) => {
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
    c.strokeStyle = 'rgba(70,0,12,.35)';                                                // pliegues de tela
    c.lineWidth = 0.022;
    c.lineCap = 'round';
    [[-0.35, -0.6, -0.4, -0.9, -0.2, -1.12], [0.05, -0.62, 0.12, -0.95, 0.3, -1.04], [0.4, -0.6, 0.55, -0.8, 0.7, -0.78]].forEach(v => {
      c.beginPath(); c.moveTo(v[0], v[1]); c.quadraticCurveTo(v[2], v[3], v[4], v[5]); c.stroke();
    });
    c.strokeStyle = 'rgba(255,170,180,.45)';                                           // brillo de la tela
    c.lineWidth = 0.03;
    c.beginPath(); c.moveTo(-0.38, -0.72); c.quadraticCurveTo(-0.38, -1.0, -0.12, -1.16); c.stroke();
    c.restore();
    const borde = muestrear([
      [-0.58, -0.47, -0.3, -0.69, 0.3, -0.69, 0.58, -0.47],
      recta(0.58, -0.47, 0.57, -0.33),
      [0.57, -0.33, 0.3, -0.53, -0.3, -0.53, -0.57, -0.33],
      recta(-0.57, -0.33, -0.58, -0.47),
    ], 14);
    const blanco = { base: ['#ffffff', '#ece5f0'], colores: ['#ffffff', '#fbf8ff', '#efe7f3', '#e2d8ea'], n: 1500, largo: 0.05, grosor: 0.007, flecos: 3, disp: 1.6, volumen: [0, 0.16] };
    pelajeSombra(c, borde, px, Object.assign({ semilla: semilla + 1, dir: x => (x > 0 ? 0.3 : Math.PI - 0.3) }, blanco));
    const pom = elipse(0.78, -0.55, 0.115, 0.115, 0, 36);
    pelajeSombra(c, pom, px, Object.assign({ semilla: semilla + 2, dir: (x, y) => Math.atan2(y + 0.55, x - 0.78), n: 700, largo: 0.04 }, blanco, { n: 700, largo: 0.04 }));
    c.restore();
  };

  // ---------- Barba y bigote de Santa ----------
  const barbaSanta = (c, F, px) => {
    const by = F.boca.y;
    const barba = muestrear([
      [-0.5, 0.26, -0.62, 0.65, -0.36, 0.98, 0, 1.06],
      [0, 1.06, 0.36, 0.98, 0.62, 0.65, 0.5, 0.26],
      [0.5, 0.26, 0.42, by + 0.04, 0.2, by + 0.1, 0, by + 0.1],
      [0, by + 0.1, -0.2, by + 0.1, -0.42, by + 0.04, -0.5, 0.26],
    ], 18);
    const blanco = { base: ['#ffffff', '#dcd3e6'], colores: ['#ffffff', '#f4eef9', '#e2d9ec', '#cfc4dc', '#bdb2cc'], largo: 0.07, grosor: 0.008, flecos: 3, disp: 1.5, volumen: [0, 0.14] };
    pelajeSombra(c, barba, px, Object.assign({ semilla: 21, n: 3200, dir: (x, y) => Math.PI / 2 + x * 0.9 }, blanco));
    [-1, 1].forEach(l => {
      const bg = elipse(l * 0.13, F.nariz.y + 0.1, 0.17, 0.075, -l * 0.35, 36);
      pelajeSombra(c, bg, px, Object.assign({ semilla: 30 + l, n: 900, dir: () => (l > 0 ? -0.3 : Math.PI + 0.3) }, blanco, { largo: 0.05 }));
    });
  };

  const EFECTOS = {
    conejo: {
      nombre: 'Conejito', icono: '🐰',
      dibujar(c, F, px) {
        rubor(c);
        [{ l: -1, giro: -0.4, curva: -0.42, dx: 0.2 }, { l: 1, giro: 0.17, curva: 0.08, dx: 0.2 }].forEach(e => {
          c.save();
          c.translate(e.l * e.dx, -0.7);
          c.rotate(e.giro);
          const ext = perfilOreja(0.6, 0.17, e.curva, 0.6);
          pelajeSombra(c, ext, px, { base: ['#ffffff', '#ece3ef'], colores: ['#ffffff', '#fdfbff', '#f1e8f4', '#e5dbea'], n: 1900, largo: 0.055, grosor: 0.0065, flecos: 3,
            dir: () => -Math.PI / 2 + e.curva * 0.6, disp: 1.5, semilla: 7 + e.l, volumen: [0, 0.14] });
          const int = mover(perfilOreja(0.47, 0.078, e.curva * 0.95, 0.6), 0, -0.05, 1, 1);
          pelaje(c, int, { base: ['#ffc4d3', '#ff8fb1'], colores: ['#ffe0e8', '#ffa9c1', '#ffcfdb', '#f77fa5'], n: 800, largo: 0.038, grosor: 0.005, flecos: 1,
            dir: () => -Math.PI / 2 + e.curva * 0.6, disp: 1.3, semilla: 11 + e.l, volumen: [0.18, 0.22] });
          c.restore();
        });
        narizGato(c, F);
      },
    },

    gato: {
      nombre: 'Gatito', icono: '🐱',
      dibujar(c, F, px) {
        rubor(c);
        const forma = muestrear([[-0.16, 0.1, -0.17, -0.1, -0.07, -0.27, 0.02, -0.35], [0.02, -0.35, 0.08, -0.29, 0.18, -0.1, 0.17, 0.1], [0.17, 0.1, 0.07, 0.15, -0.07, 0.15, -0.16, 0.1]], 16);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.31, -0.62);
          c.rotate(l * 0.3);
          pelajeSombra(c, forma, px, { base: ['#ffdcb0', '#f0ac70'], colores: ['#ffecd0', '#f9c895', '#e9a464', '#fff4e3'], n: 1100, largo: 0.04, grosor: 0.0055, flecos: 3,
            dir: () => -Math.PI / 2, disp: 1.4, semilla: 40 + l, volumen: [0.1, 0.16] });
          pelaje(c, mover(forma, 0, 0.06, 0.62, 0.62), { base: ['#ffcddb', '#ff97b5'], colores: ['#fff0f4', '#ffb6ca', '#ff9ab6', '#ffd9e3'], n: 500, largo: 0.035, grosor: 0.005, flecos: 3,
            dir: () => -Math.PI / 2, disp: 1.2, semilla: 50 + l, volumen: [0.2, 0.2] });
          c.restore();
        });
        narizGato(c, F);
        c.save();
        c.lineCap = 'round';
        [-1, 1].forEach(l => {
          [-0.05, 0.01, 0.07].forEach((dy, i) => {
            c.strokeStyle = 'rgba(255,255,255,.85)';
            c.lineWidth = 0.011;
            c.beginPath();
            c.moveTo(F.nariz.x + l * 0.13, F.nariz.y + dy * 0.6);
            c.quadraticCurveTo(F.nariz.x + l * 0.27, F.nariz.y + dy * 0.6 + (i - 1) * 0.015, F.nariz.x + l * 0.42, F.nariz.y + dy + (i - 1) * 0.04);
            c.stroke();
            c.strokeStyle = 'rgba(60,40,50,.5)';
            c.lineWidth = 0.004;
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
        [-1, 1].forEach(l => {                                  // orejas de peluche
          c.save();
          c.translate(l * 0.3, -0.64);
          c.scale(l, 1);
          c.rotate(1.3);
          const ext = perfilOreja(0.44, 0.2, 0.75, 0.42);
          pelajeSombra(c, ext, px, { base: ['#f7a9ae', '#df7782'], colores: ['#fbc0c3', '#f4a0a8', '#e98791', '#fdd0d1', '#d86d79'], n: 2400, largo: 0.05, grosor: 0.0065, flecos: 3,
            dir: () => -Math.PI / 2 + 0.35, disp: 1.5, semilla: 60 + l, volumen: [0.12, 0.2] });
          c.save();                                           // pliegue oscuro junto a la cabeza
          trazoPts(c, ext);
          c.clip();
          c.fillStyle = rad(c, 0.02, -0.02, 0, 0.22, [[0, 'rgba(120,30,50,.5)'], [1, 'rgba(120,30,50,0)']]);
          c.fillRect(-0.3, -0.5, 0.7, 0.7);
          c.restore();
          c.restore();
        });
        c.save();                                               // hocico con pelitos
        c.translate(F.nariz.x, F.nariz.y);
        c.scale(1.2, 1.2);
        const hocico = elipse(0, 0.012, 0.155, 0.108, 0, 44);
        pelaje(c, hocico, { base: ['#f8e4c9', '#e9c9a3'], colores: ['#fff0dd', '#f2d5b2', '#e6c19a', '#fff8ea'], n: 700, largo: 0.03, grosor: 0.0045, flecos: 2,
          dir: (x, y) => Math.atan2(y, x), disp: 1.2, semilla: 70, volumen: [0.15, 0.18] });
        c.fillStyle = 'rgba(90,50,30,.55)';                      // puntitos de los bigotes
        [[-0.09, 0.04], [-0.11, 0.065], [-0.075, 0.075], [-0.125, 0.035], [-0.06, 0.055]].forEach(p => {
          [-1, 1].forEach(l => { c.beginPath(); c.arc(l * p[0] * -1, p[1], 0.0045, 0, TAU); c.fill(); });
        });
        c.strokeStyle = 'rgba(60,25,15,.7)';                      // surquito hacia la boca
        c.lineWidth = 0.007;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0.04); c.lineTo(0, 0.1); c.stroke();
        sombra(c, px, 0.008);
        const nar = muestrear([[-0.075, -0.035, -0.07, -0.062, 0.07, -0.062, 0.075, -0.035], [0.075, -0.035, 0.085, 0.005, 0.045, 0.048, 0, 0.056], [0, 0.056, -0.045, 0.048, -0.085, 0.005, -0.075, -0.035]], 14);
        trazoPts(c, nar);
        c.fillStyle = rad(c, -0.02, -0.02, 0, 0.1, [[0, '#8a5848'], [0.55, '#4a261b'], [1, '#26110b']]);
        c.fill();
        sinSombra(c);
        c.fillStyle = 'rgba(15,5,3,.85)';                         // fosas nasales
        [-1, 1].forEach(l => { c.beginPath(); c.ellipse(l * 0.032, 0.022, 0.016, 0.009, l * 0.7, 0, TAU); c.fill(); });
        brilloGloss(c, -0.026, -0.032, 0.034, 0.015, -0.15, 0.9);
        c.restore();
        c.save();                                                 // lengua
        c.translate(F.boca.x, F.boca.y - 0.012);
        sombra(c, px, 0.012);
        const len = muestrear([[-0.085, 0, -0.088, 0.1, -0.095, 0.2, -0.07, 0.27], [-0.07, 0.27, -0.045, 0.33, 0.045, 0.33, 0.07, 0.27], [0.07, 0.27, 0.095, 0.2, 0.088, 0.1, 0.085, 0]], 16);
        trazoPts(c, len);
        c.fillStyle = lin(c, 0, 0, 0, 0.33, [[0, '#f47b98'], [0.5, '#f58aa4'], [1, '#e2607f']]);
        c.fill();
        sinSombra(c);
        c.save();
        c.clip();
        c.fillStyle = lin(c, 0, 0, 0, 0.1, [[0, 'rgba(120,20,50,.45)'], [1, 'rgba(120,20,50,0)']]);   // sombra bajo el labio
        c.fillRect(-0.12, 0, 0.24, 0.1);
        c.fillStyle = lin(c, -0.09, 0, 0.09, 0, [[0, 'rgba(120,20,50,.3)'], [0.25, 'rgba(120,20,50,0)'], [0.75, 'rgba(255,255,255,.12)'], [1, 'rgba(120,20,50,.25)']]);
        c.fillRect(-0.1, 0, 0.2, 0.34);
        c.restore();
        c.strokeStyle = 'rgba(165,40,75,.75)';                    // surco central
        c.lineWidth = 0.011;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(0, 0.02); c.quadraticCurveTo(0.004, 0.16, 0, 0.27); c.stroke();
        c.strokeStyle = 'rgba(255,220,230,.5)';
        c.lineWidth = 0.006;
        c.beginPath(); c.moveTo(0.012, 0.02); c.quadraticCurveTo(0.016, 0.16, 0.012, 0.26); c.stroke();
        brilloGloss(c, -0.04, 0.2, 0.03, 0.05, 0.2, 0.55);
        c.restore();
      },
    },

    mariposas: {
      nombre: 'Mariposas', icono: '🦋',
      dibujar(c, F, px) {
        [[-0.66, -0.7, 0.15, -0.5, 0, 1], [0.5, -0.84, 0.11, 0.4, 1, 0.75], [-0.94, -0.2, 0.12, 0.3, 1, 0.9],
         [0.94, -0.28, 0.18, -0.35, 0, 1], [-0.82, 0.42, 0.16, 0.55, 0, 0.8], [0.76, 0.58, 0.12, -0.6, 1, 1],
         [-0.2, -0.98, 0.09, 0.2, 0, 0.85], [0.3, -0.62, 0.075, -0.4, 1, 0.9], [-0.55, 0.92, 0.1, 0.2, 1, 0.7],
         [0.42, 0.98, 0.09, -0.3, 0, 0.9]].forEach(a => mariposa(c, px, a[0], a[1], a[2], a[3], a[4], a[5]));
      },
    },

    aureola: {
      nombre: 'Aureola', icono: '😇',
      dibujar(c, F, px) {
        c.save();
        c.translate(0, -1.02);
        c.rotate(-0.04);
        c.shadowColor = 'rgba(255,214,70,.95)';
        c.shadowBlur = px * 0.09;
        c.beginPath();
        c.ellipse(0, 0, 0.32, 0.085, 0, 0, TAU);
        c.ellipse(0, 0, 0.255, 0.056, 0, 0, TAU, true);
        c.fillStyle = lin(c, -0.32, -0.08, 0.32, 0.08, [[0, '#fff3a6'], [0.35, '#ffd23a'], [0.7, '#f3b500'], [1, '#ffe58a']]);
        c.fill('evenodd');
        sinSombra(c);
        c.strokeStyle = 'rgba(255,255,255,.85)';
        c.lineWidth = 0.011;
        c.lineCap = 'round';
        c.beginPath(); c.ellipse(0, -0.004, 0.29, 0.07, 0, Math.PI * 1.08, Math.PI * 1.85); c.stroke();
        c.strokeStyle = 'rgba(160,100,0,.55)';
        c.lineWidth = 0.006;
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
        rubor(c);
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.27, -0.7);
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
          c.strokeStyle = 'rgba(70,0,10,.35)';                    // anillos del cuerno
          c.lineWidth = 0.01;
          for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-0.1, 0.02 - i * 0.055); c.quadraticCurveTo(0, 0.0 - i * 0.055, 0.1, 0.02 - i * 0.055 - 0.015); c.stroke(); }
          c.strokeStyle = 'rgba(255,255,255,.55)';
          c.lineWidth = 0.014;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(-0.045, 0.0); c.quadraticCurveTo(-0.05, -0.15, 0.03, -0.27); c.stroke();
          c.restore();
          c.restore();
        });
        c.save();
        c.translate(F.boca.x, F.boca.y - 0.005);
        c.fillStyle = '#fff';
        c.strokeStyle = 'rgba(0,0,0,.2)';
        c.lineWidth = 0.004;
        [-1, 1].forEach(l => { c.beginPath(); c.moveTo(l * 0.065, 0); c.lineTo(l * 0.11, 0); c.lineTo(l * 0.09, 0.055); c.closePath(); c.fill(); c.stroke(); });
        c.restore();
      },
    },

    santa: {
      nombre: 'Santa', icono: '🎅',
      dibujar(c, F, px) {
        rubor(c);
        gorro(c, px, 80);
        barbaSanta(c, F, px);
      },
    },

    grinch: {
      nombre: 'Grinch', icono: '💚',
      dibujar(c, F, px) {
        c.save();                                               // cara verde con pelusa
        c.translate(0, 0.17);
        c.scale(1, 1.3);
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = rad(c, 0, 0, 0, 0.54, [[0, 'rgba(140,215,70,.85)'], [0.7, 'rgba(140,215,70,.78)'], [1, 'rgba(140,215,70,0)']]);
        c.beginPath(); c.arc(0, 0, 0.54, 0, TAU); c.fill();
        c.restore();
        c.save();
        c.translate(0, 0.17); c.scale(1, 1.3);
        c.beginPath(); c.arc(0, 0, 0.46, 0, TAU); c.clip();
        c.lineCap = 'round';
        const r = azar(91);
        const verdes = ['#b7ee7a', '#7fc542', '#5aa02c', '#d4ff9c'];
        for (let i = 0; i < 1400; i++) {
          const x = (r() - 0.5) * 0.95, y = (r() - 0.5) * 0.95, a = Math.atan2(y, x) + (r() - 0.5), L = 0.025 + r() * 0.025;
          c.strokeStyle = verdes[(r() * 4) | 0]; c.globalAlpha = 0.1 + r() * 0.16; c.lineWidth = 0.005;
          c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * L, y + Math.sin(a) * L); c.stroke();
        }
        c.restore();
        [-1, 1].forEach(l => {                                  // ojos amarillos
          c.save();
          c.translate(l * 0.225, 0);
          c.scale(1, 0.55);
          c.globalCompositeOperation = 'multiply';
          c.fillStyle = rad(c, 0, 0, 0, 0.1, [[0, 'rgba(255,236,70,.95)'], [0.7, 'rgba(255,230,80,.8)'], [1, 'rgba(255,230,80,0)']]);
          c.beginPath(); c.arc(0, 0, 0.1, 0, TAU); c.fill();
          c.restore();
        });
        [-1, 1].forEach(l => {                                  // orejas puntiagudas
          const oreja = espejoX(mover(muestrear([[0.46, 0.1, 0.6, 0.06, 0.78, -0.12, 0.9, -0.46], [0.9, -0.46, 0.76, -0.36, 0.6, -0.27, 0.47, -0.25], recta(0.47, -0.25, 0.46, 0.1)], 14), 0.4, 0.0, 0.8, 0.8), l);
          pelajeSombra(c, oreja, px, { base: ['#a8e468', '#5e9c30'], colores: ['#c9f58f', '#8fd14f', '#6aa83a', '#b3ec74'], n: 900, largo: 0.04, grosor: 0.0055, flecos: 3,
            dir: () => -Math.PI / 2 + l * 0.7, disp: 1.3, semilla: 95 + l, volumen: [0.1, 0.22] });
        });
        [-1, 1].forEach(l => {                                  // cejas malvadas
          const ceja = espejoX(muestrear([[0.06, -0.2, 0.16, -0.2, 0.3, -0.27, 0.42, -0.34], [0.42, -0.34, 0.31, -0.2, 0.17, -0.13, 0.06, -0.13], recta(0.06, -0.13, 0.06, -0.2)], 12), l);
          pelaje(c, ceja, { base: ['#2d4a18', '#12210a'], colores: ['#1a2c0e', '#3d6a22', '#0c1507', '#2a461a'], n: 500, largo: 0.04, grosor: 0.0055, flecos: 3, dir: () => (l > 0 ? -0.5 : Math.PI + 0.5), disp: 1.0, semilla: 99 + l });
        });
        gorro(c, px, 110);
      },
    },

    audifonos: {
      nombre: 'Audífonos', icono: '🎧',
      dibujar(c, F, px) {
        const banda = () => { c.beginPath(); c.moveTo(-0.56, -0.2); c.bezierCurveTo(-0.62, -1.2, 0.62, -1.2, 0.56, -0.2); };
        c.save();
        c.lineCap = 'round';
        c.save(); c.translate(0, 0.035); banda();                 // almohadilla inferior de tela
        c.strokeStyle = '#ffd2e0'; c.lineWidth = 0.07; sombra(c, px, 0.014); c.stroke(); c.restore();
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
          c.translate(l * 0.585, 0.0);
          c.rotate(l * -0.08);
          sombra(c, px, 0.016);
          c.fillStyle = '#fbe6ee';                                 // almohadilla
          c.beginPath(); c.ellipse(l * -0.02, 0.005, 0.105, 0.215, 0, 0, TAU); c.fill();
          sinSombra(c);
          c.fillStyle = rad(c, l * 0.02, -0.07, 0.01, 0.26, [[0, '#ffe9f1'], [0.45, '#f6a9c4'], [1, '#c95d86']]);
          c.beginPath(); c.ellipse(l * 0.02, 0, 0.1, 0.19, 0, 0, TAU); c.fill();   // copa metálica rosa
          c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 0.008;
          c.beginPath(); c.ellipse(l * 0.02, 0, 0.073, 0.145, 0, 0, TAU); c.stroke();
          c.fillStyle = 'rgba(255,255,255,.55)';
          c.beginPath(); c.ellipse(l * 0.0, -0.1, 0.03, 0.06, l * 0.25, 0, TAU); c.fill();
          c.fillStyle = '#e9edf2';                                  // eje que sostiene la banda
          c.fillRect(-0.016, -0.26, 0.032, 0.1);
          c.restore();
        });
      },
    },

    lentes: {
      nombre: 'Lentes de sol', icono: '😎',
      dibujar(c, F, px) {
        const lente = muestrear([[0.035, -0.115, 0.15, -0.14, 0.34, -0.14, 0.43, -0.105], [0.43, -0.105, 0.49, -0.07, 0.49, 0.07, 0.43, 0.115], [0.43, 0.115, 0.34, 0.17, 0.14, 0.17, 0.075, 0.1], [0.075, 0.1, 0.02, 0.05, 0.02, -0.06, 0.035, -0.115]], 14);
        c.save();
        c.translate(0, 0.0);
        sombra(c, px, 0.02);
        [-1, 1].forEach(l => {
          c.save();
          c.scale(l, 1);
          trazoPts(c, lente);
          c.fillStyle = '#10141a'; c.fill();
          sinSombra(c);
          c.save();
          trazoPts(c, lente);
          c.clip();
          c.fillStyle = lin(c, 0, -0.13, 0.4, 0.16, [[0, '#59677a'], [0.35, '#1c232d'], [1, '#07090c']]);
          c.fillRect(0, -0.2, 0.55, 0.4);
          c.fillStyle = lin(c, 0, -0.13, 0, 0.0, [[0, 'rgba(150,200,255,.45)'], [1, 'rgba(150,200,255,0)']]);   // reflejo de cielo
          c.fillRect(0, -0.2, 0.55, 0.2);
          c.fillStyle = 'rgba(255,255,255,.4)';                                                                 // destello
          c.beginPath(); c.moveTo(0.09, -0.12); c.lineTo(0.2, -0.12); c.lineTo(0.12, 0.14); c.lineTo(0.05, 0.14); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.22)';
          c.beginPath(); c.moveTo(0.23, -0.12); c.lineTo(0.27, -0.12); c.lineTo(0.2, 0.14); c.lineTo(0.17, 0.14); c.closePath(); c.fill();
          c.restore();
          trazoPts(c, lente);
          c.strokeStyle = lin(c, 0, -0.14, 0.45, 0.14, [[0, '#ffffff'], [0.5, '#9aa4b0'], [1, '#e8ecf1']]);
          c.lineWidth = 0.024;
          c.lineJoin = 'round';
          c.stroke();
          c.strokeStyle = lin(c, 0.4, -0.08, 0.6, -0.05, [[0, '#dfe5eb'], [1, '#7f8a97']]);              // patilla
          c.lineWidth = 0.022;
          c.lineCap = 'round';
          c.beginPath(); c.moveTo(0.46, -0.06); c.lineTo(0.58, -0.04); c.stroke();
          c.restore();
        });
        c.strokeStyle = lin(c, -0.05, 0, 0.05, 0, [[0, '#9aa4b0'], [0.5, '#fff'], [1, '#9aa4b0']]);    // puente
        c.lineWidth = 0.026;
        c.lineCap = 'round';
        c.beginPath(); c.moveTo(-0.03, -0.08); c.quadraticCurveTo(0, -0.1, 0.03, -0.08); c.stroke();
        c.restore();
      },
    },

    bigoton: {
      nombre: 'Bigotón', icono: '🥸',
      dibujar(c, F, px) {
        const negro = { base: ['#2a2a2e', '#0b0b0d'], colores: ['#050506', '#1d1d21', '#34343a', '#0f0f12'], largo: 0.05, grosor: 0.0065, flecos: 3, disp: 1.2 };
        [-1, 1].forEach(l => {                                  // cejas pobladas
          const ceja = espejoX(muestrear([[0.05, -0.25, 0.14, -0.3, 0.32, -0.31, 0.42, -0.25], [0.42, -0.25, 0.34, -0.19, 0.16, -0.17, 0.05, -0.15], recta(0.05, -0.15, 0.05, -0.25)], 12), l);
          pelaje(c, ceja, Object.assign({ n: 700, dir: x => (l > 0 ? -0.35 : Math.PI + 0.35), semilla: 120 + l }, negro));
        });
        c.save();                                               // lentes redondos
        [-1, 1].forEach(l => {
          c.save();
          c.translate(l * 0.225, 0);
          c.fillStyle = 'rgba(255,255,255,.1)';
          c.beginPath(); c.arc(0, 0, 0.165, 0, TAU); c.fill();
          c.strokeStyle = '#0d0d10';
          c.lineWidth = 0.02;
          c.stroke();
          c.strokeStyle = 'rgba(255,255,255,.65)';
          c.lineWidth = 0.011;
          c.lineCap = 'round';
          c.beginPath(); c.arc(0, 0, 0.125, Math.PI * 1.1, Math.PI * 1.4); c.stroke();
          c.restore();
        });
        c.strokeStyle = '#0d0d10';
        c.lineWidth = 0.02;
        c.beginPath(); c.arc(0, -0.12, 0.06, 0.15 * Math.PI, 0.85 * Math.PI, false); c.stroke();
        [-1, 1].forEach(l => { c.beginPath(); c.moveTo(l * 0.388, -0.02); c.lineTo(l * 0.5, -0.04); c.stroke(); });
        c.restore();
        c.save();                                               // nariz de payaso
        c.translate(F.nariz.x, F.nariz.y - 0.005);
        sombra(c, px, 0.016);
        c.fillStyle = rad(c, -0.03, -0.03, 0.005, 0.13, [[0, '#ffc0b8'], [0.5, '#f08a86'], [1, '#c45858']]);
        c.beginPath(); c.arc(0, 0, 0.098, 0, TAU); c.fill();
        sinSombra(c);
        brilloGloss(c, -0.032, -0.036, 0.028, 0.016, -0.6, 0.75);
        c.restore();
        const nm = F.nariz.y + 0.125;                            // bigote
        const bigote = muestrear([
          [-0.36, nm + 0.06, -0.24, nm - 0.09, -0.09, nm - 0.08, 0, nm - 0.035],
          [0, nm - 0.035, 0.09, nm - 0.08, 0.24, nm - 0.09, 0.36, nm + 0.06],
          [0.36, nm + 0.06, 0.28, nm + 0.15, 0.11, nm + 0.09, 0, nm + 0.065],
          [0, nm + 0.065, -0.11, nm + 0.09, -0.28, nm + 0.15, -0.36, nm + 0.06],
        ], 18);
        pelajeSombra(c, bigote, px, Object.assign({ n: 1300, dir: x => (x > 0 ? 0.3 : Math.PI - 0.3), semilla: 130 }, negro));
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
