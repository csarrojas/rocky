// Carrera de Rocky: juego independiente con mando en pantalla
(function () {
  // Ruta: mayormente recta, con pocas curvas [inicio, fin, dirección] en metros
  const META = 3000, CURVAS = [[500, 680, 1], [1300, 1480, -1], [2200, 2380, 1]];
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
  // Mini mapa de la ruta: la línea se dobla donde hay curvas
  function mapa(W, H) {
    const x = W - 90, y = 45, alto = H * 0.42;
    const punto = d => [x + curvaEn(d) * 24, y + alto * (1 - d / META)];
    c.fillStyle = 'rgba(0,0,0,.55)'; c.beginPath(); c.roundRect(x - 45, 34, 90, alto + 34, 10); c.fill();
    [[META, '#fff'], [Math.min(e.dist, META), '#39ff14']].forEach(([hasta, color]) => {
      c.strokeStyle = color; c.lineWidth = 4; c.beginPath();
      for (let d = 0; d <= hasta; d += 30) c.lineTo(...punto(d));
      c.stroke();
    });
    c.fillStyle = '#ff3b30'; c.beginPath(); c.arc(...punto(Math.min(e.dist, META)), 6, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.font = 'bold 12px system-ui'; c.fillText('Meta', x + 28, y + 6);
  }

  let raiz, cv, c, anim, audio, e, teclas = {};

  const css = `
  #cr{position:fixed;inset:0;z-index:99999;background:#14261c;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif;color:#fff}
  #cr canvas{display:block;width:100%;height:100%}
  #cr button{position:absolute;border:2px solid #aab4ff;background:#eef0f6;color:#222a55;font-weight:700;border-radius:50%;width:19vh;height:19vh;font-size:5vh;touch-action:none}
  #cr .chico{width:auto;height:auto;border-radius:20px;padding:6px 12px;font-size:14px;top:8px}
  #cr .aviso{position:absolute;inset:0;background:#14261c;display:none;align-items:center;justify-content:center;font-size:22px;text-align:center}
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
    const h = w * 0.75;
    caja(x - w * 0.55, y - h * 0.08, w * 1.1, h * 0.14, h * 0.07, 'rgba(0,0,0,.45)');
    [-0.48, 0.3].forEach(k => caja(x + w * k, y - h * 0.22, w * 0.18, h * 0.24, w * 0.04, '#0c0c0e'));
    forma(degradado(y - h, y - h * 0.55, '#f5f7fa', o.color), [[x - w * 0.38, y - h * 0.55], [x - w * 0.28, y - h], [x + w * 0.28, y - h], [x + w * 0.38, y - h * 0.55]]);
    forma('#24344a', [[x - w * 0.31, y - h * 0.6], [x - w * 0.24, y - h * 0.92], [x + w * 0.24, y - h * 0.92], [x + w * 0.31, y - h * 0.6]]);
    caja(x - w / 2, y - h * 0.6, w, h * 0.48, w * 0.1, degradado(y - h * 0.6, y - h * 0.12, o.color, '#1b1d22'));
    [-0.44, 0.26].forEach(k => caja(x + w * k, y - h * 0.48, w * 0.18, h * 0.11, w * 0.03, '#ff3b30'));
    caja(x - w * 0.14, y - h * 0.33, w * 0.28, h * 0.12, 2, '#eee');
  }

  function cabina(W, H, dir) {
    const t = '#121316';
    forma(t, [[0, 0], [W, 0], [W, H * 0.07], [W * 0.75, H * 0.11], [W * 0.27, H * 0.11], [0, H * 0.2]]);
    forma(t, [[0, 0], [W * 0.29, H * 0.09], [W * 0.14, H * 0.72], [0, H * 0.75]]);
    forma(t, [[W, 0], [W * 0.82, H * 0.08], [W * 0.94, H * 0.72], [W, H * 0.73]]);
    caja(W * 0.56, H * 0.1, W * 0.2, H * 0.11, 10, t);
    caja(W * 0.57, H * 0.115, W * 0.18, H * 0.08, 6, degradado(H * 0.11, H * 0.2, '#9cc4e6', '#50555c'));
    // Tablero: capó, cubierta acolchada, rejillas y pantalla
    forma(degradado(H * 0.66, H * 0.76, '#ff5a50', '#7d0a0e'), [[0, H * 0.74], [W * 0.3, H * 0.66], [W * 0.7, H * 0.66], [W, H * 0.72], [W, H], [0, H]]);
    forma(degradado(H * 0.69, H, '#454850', '#08080a'), [[0, H * 0.77], [W * 0.28, H * 0.7], [W * 0.72, H * 0.7], [W, H * 0.75], [W, H], [0, H]]);
    c.strokeStyle = '#8a3b3b'; c.lineWidth = 1.5; c.setLineDash([5, 5]);
    c.beginPath(); c.moveTo(0, H * 0.8); c.quadraticCurveTo(W / 2, H * 0.68, W, H * 0.78); c.stroke(); c.setLineDash([]);
    [0.1, 0.87].forEach(k => {
      caja(W * k - H * 0.09, H * 0.81, H * 0.18, H * 0.09, 12, '#b9bec7');
      caja(W * k - H * 0.08, H * 0.82, H * 0.16, H * 0.07, 9, '#0a0b0d');
      for (let n = 1; n < 4; n++) caja(W * k - H * 0.07, H * (0.82 + n * 0.017), H * 0.14, 2, 1, '#5b6069');
    });
    const px = W * 0.67, pw = W * 0.14, py = H * 0.75, ph = H * 0.16;
    caja(px - 5, py - 5, pw + 10, ph + 10, 10, '#15161a'); caja(px, py, pw, ph, 6, degradado(py, py + ph, '#14385c', '#06101d'));
    c.strokeStyle = '#4fd0ff'; c.lineWidth = 3; c.beginPath(); c.moveTo(px + pw / 2, py + ph * 0.85);
    c.quadraticCurveTo(px + pw / 2, py + ph * 0.5, px + pw * (0.5 + (e.curva || 0) * 0.35), py + ph * 0.25); c.stroke();
    c.fillStyle = '#cfefff'; c.textAlign = 'center'; c.font = `bold ${H * 0.035}px system-ui`; c.fillText('Rocky GPS', px + pw / 2, py + ph * 0.2);
    // Cuadro de instrumentos
    caja(W / 2 - H * 0.27, H * 0.56, H * 0.54, H * 0.2, H * 0.09, '#101114');
    [-1, 1].forEach(l => {
      const x = W / 2 + l * H * 0.15, y = H * 0.655, r = H * 0.085;
      c.fillStyle = '#05060a'; c.strokeStyle = '#d5d9e0'; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
      c.lineWidth = 2;
      for (let n = 0; n <= 10; n++) {
        const a = Math.PI * (0.75 + n * 0.15);
        c.strokeStyle = n > 7 ? '#ff3b30' : '#eee'; c.beginPath();
        c.moveTo(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72); c.lineTo(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9); c.stroke();
      }
      const a = Math.PI * (0.75 + e.v * (l > 0 ? 1.1 : 0.8));
      c.strokeStyle = '#ff6a3d'; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75); c.stroke();
    });
    c.fillStyle = '#7fe3ff'; c.font = `bold ${H * 0.05}px system-ui`; c.fillText(e.v * 120 | 0, W / 2, H * 0.66);
    volante(W, H, dir);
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
    c.save(); c.translate(W / 2, H * 0.99); c.rotate(e.giro);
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
    piel.addColorStop(0, '#e2a87e'); piel.addColorStop(1, '#8f5638');
    forma(piel, [[x - R * 0.02, y + R * 0.1], [x + R * 0.2, y], [x + R * 0.82, R * 0.75], [x + R * 0.38, R * 0.95]]); // antebrazo
    forma('#27406b', [[x + R * 0.3, R * 0.25], [x + R * 0.57, R * 0.13], [x + R * 0.95, R * 0.9], [x + R * 0.36, R * 1.15]]); // manga
    c.fillStyle = piel; c.beginPath(); c.ellipse(x + R * 0.08, y + R * 0.03, R * 0.14, R * 0.2, -0.5, 0, 7); c.fill(); // palma
    for (let n = 0; n < 4; n++) {                              // cuatro dedos envolviendo el aro
      const dy = y - R * 0.14 + n * R * 0.09, dx = x + n * R * 0.035;
      trazo('#7a482f', R * 0.09, dx + R * 0.09, dy, dx - R * 0.04, dy - R * 0.08, dx - R * 0.15, dy + R * 0.02);
      trazo(piel, R * 0.072, dx + R * 0.09, dy, dx - R * 0.04, dy - R * 0.08, dx - R * 0.15, dy + R * 0.02);
      trazo('#f0c4a2', R * 0.028, dx - R * 0.14, dy + R * 0.015, dx - R * 0.14, dy + R * 0.015, dx - R * 0.15, dy + R * 0.02); // uña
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
    if (H <= W && e.vidas > 0 && e.dist < META) {
      e.v += (Math.min(1.2, 0.5 + e.dist / 3000) - e.v) * dt;
      e.x = Math.max(0.12, Math.min(0.88, e.x + dir * dt * 0.7));
      // La curva cambia con la distancia y empuja el auto hacia afuera
      e.curva = curvaEn(e.dist + 40);
      e.x = Math.max(0.12, Math.min(0.88, e.x - e.curva * e.v * dt * 0.25));
      e.dist += e.v * dt * 60; e.inmune -= dt; e.sig -= e.v * dt;
      if (e.sig <= 0) {
        e.cosas.push({ x: [0.17, 0.5, 0.83][Math.random() * 3 | 0], z: 30, moneda: Math.random() < 0.35,
          color: ['#d9dde3', '#1f5fbf', '#e8912d', '#2c2f36'][Math.random() * 4 | 0] });
        e.sig = 0.8;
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
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 16px system-ui';
    c.fillText(`${nombreUsuario()}   ${e.v * 120 | 0} km/h   ${e.dist | 0}/${META} m   Monedas ${e.monedas}   Vidas ${e.vidas}`, W / 2, 24);
    mapa(W, H);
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
    cv.onpointerdown = () => { if (e.vidas <= 0 || e.dist >= META) nuevo(); };
    boton('◀', 'left:3vw;bottom:28vh;opacity:.75', 'izq');
    boton('▶', 'right:3vw;bottom:28vh;opacity:.75', 'der');
    boton('Salir', 'right:8px;z-index:2', null, 'chico').onclick = cerrar;
    audio = new (window.AudioContext || window.webkitAudioContext)();
    nuevo(); anim = requestAnimationFrame(cuadro);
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
