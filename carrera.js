// Carrera de Rocky: juego independiente con mando en pantalla
(function () {
  // Pistas [largo en metros, pausa entre autos, esquinas del circuito]
  const NIVELES = [
    [2400, 0.95, [[35,55],[95,55],[95,5],[5,5],[5,55]]],
    [3400, 0.75, [[30,55],[95,55],[95,5],[62,5],[62,30],[36,30],[36,5],[5,5],[5,55]]],
    [4600, 0.6, [[30,55],[95,55],[95,36],[68,36],[68,20],[95,20],[95,4],[48,4],[48,39],[28,39],[28,4],[5,4],[5,55]]]];
  let META, PAUSA, PISTA, CURVAS, nivel = 1;
  const largo = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  function elegirNivel(n) {
    nivel = n; [META, PAUSA, PISTA] = NIVELES[n - 1];
    const vuelta = PISTA.concat([PISTA[0]]);
    const total = vuelta.slice(1).reduce((t, p, i) => t + largo(vuelta[i], p), 0);
    let d = 0; CURVAS = [];
    for (let i = 1; i < PISTA.length; i++) {
      const a = PISTA[i - 1], b = PISTA[i], n2 = vuelta[i + 1];
      d += largo(a, b) * META / total;
      const giro = Math.sign((b[0] - a[0]) * (n2[1] - b[1]) - (b[1] - a[1]) * (n2[0] - b[0]));
      if (giro) CURVAS.push([d - 70, d + 70, giro]);
    }
  }
  elegirNivel(1);
  function curvaEn(d) {
    const k = CURVAS.find(k => d > k[0] && d < k[1]);
    return k ? k[2] * Math.sin(Math.PI * (d - k[0]) / (k[1] - k[0])) : 0;
  }
  function nombreUsuario() {
    try {
      const p = window.perfilParaIA && window.perfilParaIA();
      if (p && p.nombre) return String(p.nombre);
      const m = typeof p === 'string' && p.match(/nombre\s*(?:es|:)\s*([\p{L}]+)/iu);
      if (m) return m[1];
    } catch (x) {}
    return 'Piloto';
  }
  // Autos: [nombre, color, color oscuro, velocidad, manejo, imagen]
  const AUTOS = [['Rayo', '#e5262d', '#6d080c', 1.2, 0.85, 'rojo'], ['Cóndor', '#1668d8', '#072c66', 1, 1, 'azul'],
    ['Puma', '#f5c518', '#7a5c00', 1.1, 0.92, 'amarillo'], ['Selva', '#22b83a', '#0b5218', 0.9, 1.2, 'verde']];
  let mio = AUTOS[0], listo = false;

  // Circuito visto desde arriba: césped, árboles, pianos, salida y posición
  function ruta(rx, ry, rw, rh, avance) {
    const k = Math.min(rw / 100, rh / 60), ox = rx + (rw - 100 * k) / 2, oy = ry + (rh - 60 * k) / 2;
    const q = PISTA.map(p => [ox + p[0] * k, oy + p[1] * k]);
    c.fillStyle = '#6f9a1f'; c.fillRect(rx, ry, rw, rh);
    for (let i = 0; i < 40; i++) {
      c.fillStyle = i % 3 ? '#4d6e18' : '#3d5a12'; c.beginPath();
      c.arc(rx + (i * 61.8 % 97) / 97 * rw, ry + (i * 38.2 % 89) / 89 * rh, k * 1.3, 0, 7); c.fill();
    }
    [['#c0261f', 45, 46, 16, 5], ['#3a3d44', 74, 44, 12, 5], ['#6a22c9', 11, 43, 5, 7]].forEach(b => caja(ox + b[1] * k, oy + b[2] * k, b[3] * k, b[4] * k, k, b[0]));
    const camino = () => {
      const fin = q.concat([q[0], q[1]]);
      c.beginPath(); c.moveTo(...q[0]);
      for (let i = 1; i < fin.length - 1; i++) c.arcTo(...fin[i], ...fin[i + 1], k * 5);
    };
    c.lineJoin = c.lineCap = 'round';
    [[7.4, '#ecd9a6', []], [6, '#fff', []], [6, '#d22', [k * 2, k * 2]], [4.6, '#3a3d44', []], [0.35, '#fff', [k * 1.5, k * 2]]].forEach(([w, col, raya]) => {
      c.lineWidth = w * k; c.strokeStyle = col; c.setLineDash(raya); camino(); c.stroke();
    });
    c.setLineDash([]);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(q[0][0] + (i > 3) * k, q[0][1] + (i % 4 - 2) * k, k, k); }
    // posición del jugador sobre la vuelta
    const v = q.concat([q[0]]), tramos = v.slice(1).map((p, i) => largo(v[i], p));
    let resto = Math.min(avance / META, 1) * tramos.reduce((a, b) => a + b, 0), i = 0;
    while (i < tramos.length - 1 && resto > tramos[i]) resto -= tramos[i++];
    const f = resto / tramos[i];
    c.fillStyle = mio[1]; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath();
    c.arc(v[i][0] + (v[i + 1][0] - v[i][0]) * f, v[i][1] + (v[i + 1][1] - v[i][1]) * f, Math.max(4, k * 2), 0, 7); c.fill(); c.stroke();
  }

  function menu() {
    listo = false;
    const m = document.createElement('div'); m.className = 'menu';
    const titulo = '<b>Garaje de ' + nombreUsuario().replace(/[<>&]/g, '') + '</b><div class="fila">';
    m.innerHTML = titulo + AUTOS.map((a, i) => '<button class="op" data-i="' + i + '"><img alt="" src="carrera-' + a[5] + '.png">' + a[0] +
      '<small>Velocidad ' + Math.round(a[3] * 80) + ' · Manejo ' + Math.round(a[4] * 80) + '</small></button>').join('') + '</div>';
    m.onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return;
      if (b.dataset.i) {                       // paso 2: nivel
        mio = AUTOS[b.dataset.i];
        m.innerHTML = '<b>Elige la pista</b><div class="fila">' + ['Fácil', 'Media', 'Difícil'].map((t, i) =>
          '<button class="op" data-n="' + (i + 1) + '">Nivel ' + (i + 1) + '<small>' + t + ' · ' + NIVELES[i][0] + ' m</small></button>').join('') + '</div>';
      } else if (b.dataset.n) {                // paso 3: ver la pista y salir
        elegirNivel(+b.dataset.n); m.remove(); nuevo(); e.verRuta = true;
        const ir = boton('Empezar', 'left:50%;top:auto;bottom:4vh;transform:translateX(-50%);font-size:20px;padding:10px 30px', null, 'chico');
        ir.onclick = () => { ir.remove(); e.verRuta = false; listo = true; };
      }
    };
    raiz.appendChild(m);
  }

  let raiz, cv, c, anim, audio, e, teclas = {};

  const css = `
  #cr{position:fixed;inset:0;z-index:99999;background:#14261c;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif;color:#fff}
  #cr canvas{display:block;width:100%;height:100%}
  #cr button{position:absolute;border:2px solid #aab4ff;background:#eef0f6;color:#222a55;font-weight:700;border-radius:50%;width:19vh;height:19vh;font-size:5vh;touch-action:none}
  #cr .chico{width:auto;height:auto;border-radius:20px;padding:6px 12px;font-size:14px;top:8px}
  #cr .aviso{position:absolute;inset:0;background:#14261c;display:none;align-items:center;justify-content:center;font-size:22px;text-align:center}
  #cr .menu{position:absolute;inset:0;background:#10151f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;font-size:20px}
  #cr .fila{display:flex;gap:2vw;width:94vw}
  #cr .op{position:static;flex:1;width:auto;height:auto;border-radius:14px;padding:10px;font-size:16px;background:#1d2636;color:#fff}
  #cr .op img{display:block;width:100%}
  #cr .op small{display:block;font-weight:400;font-size:11px}
  @media (orientation:portrait){#cr .aviso{display:flex}}`;

  function sonido(f, d) {
    try {
      const o = audio.createOscillator(), g = audio.createGain();
      o.frequency.value = f; o.type = 'square'; g.gain.value = 0.08;
      o.connect(g); g.connect(audio.destination); o.start(); o.stop(audio.currentTime + d);
    } catch (x) {}
  }

  function nuevo() { e = { x: 0.5, v: 0, dist: 0, monedas: 0, vidas: 3, cosas: [], sig: 0, inmune: 0, antes: 0 }; }

  function boton(txt, estilo, tecla, clase) {
    const b = document.createElement('button');
    b.textContent = txt; b.style.cssText = estilo; if (clase) b.className = clase;
    if (tecla) {
      b.onpointerdown = ev => { ev.preventDefault(); teclas[tecla] = true; };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => teclas[tecla] = false;
    }
    raiz.appendChild(b); return b;
  }

  function forma(color, pts) {
    c.fillStyle = color; c.beginPath();
    pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]));
    c.fill();
  }
  function degradado(y1, y2, a, b) {
    const g = c.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, a); g.addColorStop(1, b); return g;
  }
  function caja(x, y, w, h, r, color) { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }

  // Perspectiva: z es la distancia; lado -0.5..0.5 es la pista
  function P(lado, z, alto, W, H) {
    return [W / 2 + (lado - (e.x - 0.5)) * W * 1.5 / z + (e.curva || 0) * z * W * 0.016, H * 0.4 + (H * 0.42 - (alto || 0) * H) / z];
  }

  function paisaje(W, H) {
    c.fillStyle = degradado(0, H * 0.4, '#2f78c4', '#dcecf7'); c.fillRect(0, 0, W, H * 0.4);
    c.fillStyle = degradado(H * 0.4, H, '#a7a89f', '#57584f'); c.fillRect(0, H * 0.4, W, H);
    const zs = [0.8, 1.2, 1.7, 2.4, 3.3, 4.5, 6, 8, 11, 15, 20, 27, 40];
    forma(degradado(H * 0.4, H * 0.8, '#8b9098', '#34373e'), [...zs.map(z => P(-0.5, z, 0, W, H)), ...[...zs].reverse().map(z => P(0.5, z, 0, W, H))]);
    const d = e.dist / 7, colores = ['#8d5a48', '#b9a58c', '#6f7d8c', '#a4735a'];
    for (let n = Math.floor(d / 3) + 13; n * 3 - d > -2; n--) {
      const z = Math.max(0.7, n * 3 - d), z2 = Math.max(0.7, z + 2.7);
      [-1, 1].forEach(l => {
        const k = (n + (l > 0 ? 2 : 0)) % 4, h = 0.9 + k * 0.25, x = l * 0.85;
        forma(colores[k], [P(x, z, 0, W, H), P(x, z2, 0, W, H), P(x, z2, h, W, H), P(x, z, h, W, H)]);
        for (let f = 0.15; f < h - 0.15; f += 0.25)
          for (let v = 0.25; v < 2.5; v += 0.8)
            forma(f < 0.3 ? '#2b2f36' : '#bcd8ec', [P(x, z + v, f, W, H), P(x, z + v + 0.45, f, W, H), P(x, z + v + 0.45, f + 0.13, W, H), P(x, z + v, f + 0.13, W, H)]);
        const a = P(l * 0.62, z, 0, W, H), b = P(l * 0.62, z, 0.7, W, H);
        c.strokeStyle = '#3d4248'; c.lineWidth = 6 / z + 1;
        c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(b[0] - l * W * 0.08 / z, b[1]); c.stroke();
      });
    }
    for (let z = 24 - (d % 2); z > -1; z -= 2) {
      const a = Math.max(0.8, z), b = Math.max(0.8, z + 1);
      [-0.167, 0.167, -0.47, 0.47].forEach(l => forma('#f4f4ee', [P(l - 0.006, a, 0, W, H), P(l + 0.006, a, 0, W, H), P(l + 0.006, b, 0, W, H), P(l - 0.006, b, 0, W, H)]));
    }
  }

  function vehiculo(o, W, H) {
    const p = P(o.x - 0.5, o.z, 0, W, H), w = W * 0.33 / o.z, x = p[0], y = p[1];
    if (o.moneda) {
      c.fillStyle = '#ffd23f'; c.strokeStyle = '#a87b00'; c.lineWidth = w * 0.05;
      c.beginPath(); c.arc(x, y - w * 0.35, w * 0.18, 0, 7); c.fill(); c.stroke(); return;
    }
    const h = w * 0.68, col = o.color;
    const poli = (color, pts) => forma(color, pts.map(p => [x + p[0] * w, y - p[1] * h]));
    caja(x - w * 0.6, y - h * 0.1, w * 1.2, h * 0.16, h * 0.08, 'rgba(0,0,0,.45)');
    [-0.54, 0.32].forEach(n => caja(x + w * n, y - h * 0.34, w * 0.22, h * 0.36, w * 0.06, '#0b0b0d'));
    poli(degradado(y - h, y - h * 0.6, '#fff', col), [[-0.32, 0.62], [-0.22, 0.93], [-0.1, 0.99], [0.1, 0.99], [0.22, 0.93], [0.32, 0.62]]);
    poli('#16243a', [[-0.26, 0.64], [-0.18, 0.89], [0.18, 0.89], [0.26, 0.64]]);
    poli(degradado(y - h * 0.68, y - h * 0.12, col, '#15161a'), [[-0.5, 0.16], [-0.53, 0.45], [-0.4, 0.65], [0.4, 0.65], [0.53, 0.45], [0.5, 0.16]]);
    poli('rgba(255,255,255,.35)', [[-0.42, 0.6], [0.42, 0.6], [0.45, 0.54], [-0.45, 0.54]]);
    [-0.34, 0.34].forEach(n => poli('#15161a', [[n - 0.03, 0.62], [n - 0.03, 0.74], [n + 0.03, 0.74], [n + 0.03, 0.62]]));
    poli(col, [[-0.55, 0.73], [-0.5, 0.82], [0.5, 0.82], [0.55, 0.73]]);
    [-0.45, 0.19].forEach(n => caja(x + w * n, y - h * 0.46, w * 0.26, h * 0.08, h * 0.04, '#ff2a1f'));
    poli('#0b0c10', [[-0.42, 0.14], [-0.36, 0.28], [0.36, 0.28], [0.42, 0.14]]);
    [-0.25, 0.25].forEach(n => { c.fillStyle = '#b9bec7'; c.beginPath(); c.arc(x + w * n, y - h * 0.19, w * 0.045, 0, 7); c.fill(); });
    caja(x - w * 0.11, y - h * 0.38, w * 0.22, h * 0.1, 2, '#eee');
  }

  function cabina(W, H, dir) {
    const t = '#121316';
    forma(t, [[0, 0], [W, 0], [W, H * 0.07], [W * 0.75, H * 0.11], [W * 0.27, H * 0.11], [0, H * 0.2]]);
    forma(t, [[0, 0], [W * 0.29, H * 0.09], [W * 0.14, H * 0.72], [0, H * 0.75]]);
    forma(t, [[W, 0], [W * 0.82, H * 0.08], [W * 0.94, H * 0.72], [W, H * 0.73]]);
    caja(W * 0.56, H * 0.1, W * 0.2, H * 0.11, 10, t);
    caja(W * 0.57, H * 0.115, W * 0.18, H * 0.08, 6, degradado(H * 0.11, H * 0.2, '#9cc4e6', '#50555c'));
    // Tablero: capó, cubierta acolchada, rejillas y pantalla
    forma(degradado(H * 0.66, H * 0.76, mio[1], mio[2]), [[0, H * 0.74], [W * 0.3, H * 0.66], [W * 0.7, H * 0.66], [W, H * 0.72], [W, H], [0, H]]);
    forma(degradado(H * 0.69, H, '#454850', '#08080a'), [[0, H * 0.77], [W * 0.28, H * 0.7], [W * 0.72, H * 0.7], [W, H * 0.75], [W, H], [0, H]]);
    c.strokeStyle = '#8a3b3b'; c.lineWidth = 1.5; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(0, H * 0.8); c.quadraticCurveTo(W / 2, H * 0.68, W, H * 0.78); c.stroke(); c.setLineDash([]);
    [0.1, 0.87].forEach(k => {
      caja(W * k - H * 0.09, H * 0.81, H * 0.18, H * 0.09, 12, '#b9bec7');
      caja(W * k - H * 0.08, H * 0.82, H * 0.16, H * 0.07, 9, '#0a0b0d');
      for (let n = 1; n < 4; n++) caja(W * k - H * 0.07, H * (0.82 + n * 0.017), H * 0.14, 2, 1, '#5b6069');
    });
    // Consola central: pantalla con la ruta, botones y palanca de cambios
    const px = W * 0.56, pw = W * 0.2, py = H * 0.71, ph = H * 0.22;
    caja(px - 8, py - 8, pw + 16, H - py + 8, 12, '#17181d'); caja(px, py, pw, ph, 6, '#0b2038');
    ruta(px + 4, py + 4, pw - 8, ph - 8, e.dist);
    for (let n = 0; n < 5; n++) caja(px + n * pw / 5 + 4, py + ph + H * 0.015, pw / 5 - 8, H * 0.03, 4, n === 2 ? '#d93a32' : '#4a4e57');
    const gx = W * 0.82, gy = H * 0.84;
    caja(gx - H * 0.07, gy + H * 0.06, H * 0.14, H * 0.1, 14, '#1b1c21');
    trazo('#b9bec7', H * 0.022, gx, gy + H * 0.09, gx, gy + H * 0.04, gx, gy);
    c.fillStyle = '#d5d9e0'; c.beginPath(); c.arc(gx, gy, H * 0.038, 0, 7); c.fill();
    c.fillStyle = '#111'; c.textAlign = 'center'; c.font = `bold ${H * 0.035}px system-ui`; c.fillText(Math.min(6, 1 + e.v * 4 | 0), gx, gy + H * 0.012);
    volante(W, H, dir);
  }

  function reloj(x, y, r, valor, nombre, texto, color) {
    c.fillStyle = '#06080d'; c.strokeStyle = '#c9cdd4'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
    const a = Math.PI * 0.75, v = Math.max(0, Math.min(1, valor)) * Math.PI * 1.5;
    c.lineCap = 'butt'; c.lineWidth = r * 0.16;
    c.strokeStyle = '#2a2f3a'; c.beginPath(); c.arc(x, y, r * 0.8, a, a + Math.PI * 1.5); c.stroke();
    c.strokeStyle = color; c.beginPath(); c.arc(x, y, r * 0.8, a, a + v); c.stroke();
    c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + v) * r * 0.62, y + Math.sin(a + v) * r * 0.62); c.stroke();
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = `bold ${r * 0.34}px system-ui`; c.fillText(texto, x, y + r * 0.45);
    c.font = `${r * 0.24}px system-ui`; c.fillText(nombre, x, y + r * 0.8);
  }
  function relojes(W, H) {
    const r = Math.min(H * 0.1, W * 0.055), y = 40 + r;
    e.acel = (e.acel || 0) + (Math.max(0, e.v - (e.vAnt || 0)) * 120 - (e.acel || 0)) * 0.05; e.vAnt = e.v;
    e.temp = (e.temp || 70) + (65 + e.v * 30 - (e.temp || 70)) * 0.003;
    [[e.v / 1.5, 'km/h', e.v * 120 | 0, '#39ff14'], [0.2 + (e.v * 4 % 1) * 0.6, 'RPM', (2 + (e.v * 4 % 1) * 5).toFixed(1), '#ffb020'],
      [(e.temp - 50) / 70, 'Temp', (e.temp | 0) + '°', '#ff4d45'], [e.acel, 'Acel.', (Math.min(1, e.acel) * 100 | 0) + '%', '#4fd0ff']]
      .forEach((g, i) => reloj(8 + r + i * r * 2.15, y, r, g[0], g[1], g[2], g[3]));
  }

  function trazo(color, ancho, x1, y1, cx, cy, x2, y2) {
    c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); c.stroke();
  }
  function aro(r, ancho, color, desde, hasta) {
    c.strokeStyle = color; c.lineWidth = ancho; c.beginPath(); c.arc(0, 0, r, desde || 0, hasta || 7); c.stroke();
  }

  function volante(W, H, dir) {
    const R = H * 0.31;
    e.giro = (e.giro || 0) + (dir * 0.55 + (e.curva || 0) * 0.25 - (e.giro || 0)) * 0.15; // giro suave
    c.save(); c.translate(W * 0.34, H * 0.99); c.rotate(e.giro);
    // Radios metálicos y aro de cuero con brillo y costura
    [[-R, -R * 0.05], [R, -R * 0.05], [0, R]].forEach(p => {
      trazo('#8d929b', R * 0.17, 0, 0, p[0] / 2, p[1] / 2, p[0], p[1]);
      trazo('#d8dce2', R * 0.04, 0, 0, p[0] / 2, p[1] / 2 - 4, p[0], p[1]);
    });
    aro(R, R * 0.2, '#0b0b0d'); aro(R, R * 0.14, '#202127'); aro(R * 1.04, R * 0.035, '#62656e', 3.4, 6);
    c.setLineDash([3, 6]); aro(R * 0.93, 1.5, '#d8453d'); c.setLineDash([]);
    caja(-R * 0.4, -R * 0.24, R * 0.8, R * 0.5, R * 0.18, degradado(-R * 0.24, R * 0.26, '#3b3e46', '#121317'));
    c.fillStyle = '#e8ebf0'; c.textAlign = 'center'; c.font = `bold ${R * 0.2}px system-ui`; c.fillText('R', 0, R * 0.08);
    [-0.62, -0.52, 0.52, 0.62].forEach(k => caja(R * k - 4, -R * 0.1, 8, R * 0.09, 3, '#c9cdd4'));
    [-1, 1].forEach(l => mano(l, R));
    c.restore();
  }

  // Mano derecha (l = 1) o izquierda (l = -1) agarrando el volante a las 10 y 2
  function mano(l, R) {
    c.save(); c.scale(l, 1);
    const x = R * 0.9, y = -R * 0.44;
    const piel = c.createLinearGradient(x - R * 0.2, y, x + R * 0.4, y + R * 0.3);
    piel.addColorStop(0, '#565a4c'); piel.addColorStop(1, '#22241d');
    forma(piel, [[x - R * 0.02, y + R * 0.1], [x + R * 0.2, y], [x + R * 0.82, R * 0.75], [x + R * 0.38, R * 0.95]]); // antebrazo
    forma('#3b4230', [[x + R * 0.3, R * 0.25], [x + R * 0.57, R * 0.13], [x + R * 0.95, R * 0.9], [x + R * 0.36, R * 1.15]]); // manga
    c.fillStyle = piel; c.beginPath(); c.ellipse(x + R * 0.08, y + R * 0.03, R * 0.14, R * 0.2, -0.5, 0, 7); c.fill(); // palma
    for (let n = 0; n < 4; n++) {                              // cuatro dedos envolviendo el aro
      const dy = y - R * 0.14 + n * R * 0.09, dx = x + n * R * 0.035;
      trazo('#0f100c', R * 0.09, dx + R * 0.09, dy, dx - R * 0.04, dy - R * 0.08, dx - R * 0.15, dy + R * 0.02);
      trazo(piel, R * 0.072, dx + R * 0.09, dy, dx - R * 0.04, dy - R * 0.08, dx - R * 0.15, dy + R * 0.02);
      trazo('#8b907c', R * 0.028, dx - R * 0.14, dy + R * 0.015, dx - R * 0.14, dy + R * 0.015, dx - R * 0.15, dy + R * 0.02); // uña
    }
    trazo(piel, R * 0.1, x + R * 0.05, y + R * 0.18, x - R * 0.13, y + R * 0.2, x - R * 0.14, y + R * 0.06); // pulgar
    c.restore();
  }

  function cuadro(t) {
    anim = requestAnimationFrame(cuadro);
    const W = innerWidth, H = innerHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const dt = Math.min((t - (e.antes || t)) / 1000, 0.05); e.antes = t;
    const dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
    if (listo && H <= W && e.vidas > 0 && e.dist < META) {
      e.v += (Math.min(1.2, 0.5 + e.dist / 3000) * mio[3] - e.v) * dt;
      e.x = Math.max(0.12, Math.min(0.88, e.x + dir * dt * 0.7 * mio[4]));
      // La curva cambia con la distancia y empuja el auto hacia afuera
      e.curva = curvaEn(e.dist + 40);
      e.x = Math.max(0.12, Math.min(0.88, e.x - e.curva * e.v * dt * 0.25));
      e.dist += e.v * dt * 60; e.inmune -= dt; e.sig -= e.v * dt;
      if (e.sig <= 0) {
        e.cosas.push({ x: [0.17, 0.5, 0.83][Math.random() * 3 | 0], z: 30, moneda: Math.random() < 0.35,
          color: ['#d9dde3', '#1f5fbf', '#e8912d', '#7b2fd0', '#e5262d'][Math.random() * 4 | 0] });
        e.sig = PAUSA;
      }
      e.cosas.forEach(o => {
        o.z -= dt * e.v * (o.moneda ? 14 : 10);
        if (o.z < 1.7 && !o.visto) {
          o.visto = true;
          if (Math.abs(o.x - e.x) > 0.2) return;
          if (o.moneda) { o.fuera = true; e.monedas++; sonido(900, 0.08); }
          else if (e.inmune <= 0) {
            o.fuera = true; e.vidas--; e.inmune = 1.5; e.v = 0.15; sonido(90, 0.35);
            if (navigator.vibrate) navigator.vibrate(200);
          }
        }
      });
      e.cosas = e.cosas.filter(o => !o.fuera && o.z > 1);
    }
    c.save();
    if (e.inmune > 1) c.translate((Math.random() - 0.5) * 14, (Math.random() - 0.5) * 14);
    paisaje(W, H);
    [...e.cosas].sort((a, b) => b.z - a.z).forEach(o => vehiculo(o, W, H));
    cabina(W, H, dir);
    c.restore();
    relojes(W, H);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 16px system-ui';
    c.fillText(`${nombreUsuario()}   ${e.dist | 0}/${META} m   Monedas ${e.monedas}   Vidas ${e.vidas}`, W / 2, 24);
    if (e.verRuta) {
      c.fillStyle = '#10151f'; c.fillRect(0, 0, W, H);
      ruta(W * 0.08, H * 0.14, W * 0.84, H * 0.7, 0);
      c.fillStyle = '#fff'; c.font = 'bold 18px system-ui'; c.fillText(`Nivel ${nivel}: ${META} m y ${CURVAS.length} curvas`, W / 2, H * 0.09);
    }
    c.textAlign = 'center';
    if (e.vidas <= 0 || e.dist >= META) {
      c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = 'bold 28px system-ui';
      c.fillText(e.dist >= META ? `¡Llegaste a la meta, ${nombreUsuario()}!` : `Fin de la carrera, ${nombreUsuario()}: ${e.dist | 0} metros`, W / 2, H / 2 - 10);
      c.fillText('Toca el centro para repetir', W / 2, H / 2 + 30);
    }
  }

  function cerrar() {
    cancelAnimationFrame(anim);
    raiz.remove(); raiz = null; teclas = {};
    if (audio) audio.close();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  window.abrirCarrera = async function () {
    if (raiz) return;
    if (typeof detenerEscucha === 'function') detenerEscucha(); // que no escuche durante el juego
    raiz = document.createElement('div'); raiz.id = 'cr';
    raiz.innerHTML = `<style>${css}</style><canvas></canvas><div class="aviso">Gira el celular<br>en horizontal</div>`;
    document.body.appendChild(raiz);
    cv = raiz.querySelector('canvas'); c = cv.getContext('2d');
    // Si se abrió por voz, el primer toque activa el sonido y la pantalla completa
    raiz.addEventListener('pointerup', async ev => {
      if (!raiz || ev.target.textContent === 'Salir') return;
      audio.resume();
      if (!document.fullscreenElement) try { await raiz.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (x) {}
    });
    cv.onpointerdown = () => { if (listo && (e.vidas <= 0 || e.dist >= META)) menu(); };
    boton('◀', 'left:3vw;bottom:28vh;opacity:.75', 'izq');
    boton('▶', 'right:3vw;bottom:28vh;opacity:.75', 'der');
    boton('Salir', 'right:8px;z-index:2', null, 'chico').onclick = cerrar;
    audio = new (window.AudioContext || window.webkitAudioContext)();
    nuevo(); menu(); anim = requestAnimationFrame(cuadro);
    try { await raiz.requestFullscreen(); await screen.orientation.lock('landscape'); } catch (x) {}
  };

  // Botón en el panel, sección Juegos
  if (window.panel) window.panel.agregar('juegos', '🏎️ Carrera', () => window.abrirCarrera());

  // Orden por voz: "Rocky, carrera", "jugar carrera", "abre la carrera"
  if (typeof oyo === 'function') {
    const oyoAntes = oyo;
    oyo = function (texto) {
      const t = texto.toLowerCase();
      if (/\bcarreras?\b/.test(t) && /\b(rocky|roky|rocki|roqui|jugar|juguemos|juega|abre|abrir|pon)\b/.test(t)) {
        window.abrirCarrera();
        return;
      }
      return oyoAntes(texto);
    };
  }
})();
