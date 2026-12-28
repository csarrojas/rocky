// Carrera de Rocky: juego independiente con mando en pantalla
(function () {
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
    return [W / 2 + (lado - (e.x - 0.5)) * W * 1.5 / z, H * 0.4 + (H * 0.42 - (alto || 0) * H) / z];
  }

  function paisaje(W, H) {
    c.fillStyle = degradado(0, H * 0.4, '#2f78c4', '#dcecf7'); c.fillRect(0, 0, W, H * 0.4);
    c.fillStyle = degradado(H * 0.4, H, '#a7a89f', '#57584f'); c.fillRect(0, H * 0.4, W, H);
    forma(degradado(H * 0.4, H * 0.8, '#8b9098', '#34373e'), [P(-0.5, 40, 0, W, H), P(0.5, 40, 0, W, H), P(0.5, 0.8, 0, W, H), P(-0.5, 0.8, 0, W, H)]);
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
    forma(degradado(H * 0.67, H * 0.77, '#ff4d45', '#8f0f12'), [[0, H * 0.75], [W * 0.3, H * 0.67], [W * 0.7, H * 0.67], [W, H * 0.73], [W, H], [0, H]]);
    forma(degradado(H * 0.71, H, '#33353b', '#08080a'), [[0, H * 0.79], [W * 0.3, H * 0.72], [W * 0.7, H * 0.72], [W, H * 0.77], [W, H], [0, H]]);
    caja(W * 0.68, H * 0.76, W * 0.17, H * 0.17, 10, '#05070a');
    c.fillStyle = '#7fd4ff'; c.textAlign = 'center'; c.font = `bold ${H * 0.045}px system-ui`;
    c.fillText('Rocky', W * 0.765, H * 0.86);
    const R = H * 0.3;
    c.save(); c.translate(W / 2, H * 0.98); c.rotate(dir * 0.6);
    c.strokeStyle = '#0a0a0c'; c.lineWidth = R * 0.19; c.lineCap = 'round';
    c.beginPath(); c.arc(0, 0, R, 0, 7); c.moveTo(-R, 0); c.lineTo(R, 0); c.moveTo(0, 0); c.lineTo(0, R); c.stroke();
    c.strokeStyle = '#4a4d55'; c.lineWidth = 3; c.beginPath(); c.arc(0, 0, R * 1.03, 3.5, 5.9); c.stroke();
    caja(-R * 0.35, -R * 0.2, R * 0.7, R * 0.42, R * 0.12, '#202228');
    [-1, 1].forEach(l => {
      c.strokeStyle = '#b97a55'; c.lineWidth = R * 0.2;
      c.beginPath(); c.moveTo(l * R * 1.35, R * 0.6); c.lineTo(l * R * 0.95, -R * 0.35); c.stroke();
      c.fillStyle = '#c98a62'; c.beginPath(); c.arc(l * R * 0.93, -R * 0.38, R * 0.15, 0, 7); c.fill();
    });
    c.restore();
    [-1, 1].forEach(l => {
      const x = W / 2 + l * H * 0.11, y = H * 0.625, r = H * 0.075;
      c.fillStyle = '#08090c'; c.strokeStyle = '#c9cdd4'; c.lineWidth = 3;
      c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.stroke();
      const a = Math.PI * (0.8 + e.v * (l > 0 ? 1 : 0.7));
      c.strokeStyle = '#ff3b30'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); c.stroke();
    });
  }

  function cuadro(t) {
    anim = requestAnimationFrame(cuadro);
    const W = innerWidth, H = innerHeight;
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const dt = Math.min((t - (e.antes || t)) / 1000, 0.05); e.antes = t;
    const dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
    if (H <= W && e.vidas > 0) {
      e.v += (Math.min(1.2, 0.5 + e.dist / 3000) - e.v) * dt;
      e.x = Math.max(0.12, Math.min(0.88, e.x + dir * dt * 0.7));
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
    c.fillText(`${e.v * 120 | 0} km/h   ${e.dist | 0} m   Monedas ${e.monedas}   Vidas ${e.vidas}`, W / 2, 24);
    if (e.vidas <= 0) {
      c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = 'bold 28px system-ui';
      c.fillText(`Fin de la carrera: ${e.dist | 0} metros`, W / 2, H / 2 - 10);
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
    cv.onpointerdown = () => { if (e.vidas <= 0) nuevo(); };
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
