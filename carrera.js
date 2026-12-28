// Carrera de Rocky: juego independiente con mando en pantalla
(function () {
  let raiz, cv, c, anim, audio, e, teclas = {}, inclinar = false, giro = 0;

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

  function orientar(ev) {
    const a = (screen.orientation && screen.orientation.angle) || window.orientation || 0;
    const b = a === 90 ? ev.beta : -ev.beta;
    giro = Math.max(-1, Math.min(1, (b || 0) / 20));
  }

  function boton(txt, estilo, tecla, clase) {
    const b = document.createElement('button');
    b.textContent = txt; b.style.cssText = estilo; if (clase) b.className = clase;
    if (tecla) {
      b.onpointerdown = ev => { ev.preventDefault(); teclas[tecla] = true; };
      b.onpointerup = b.onpointercancel = b.onpointerleave = () => teclas[tecla] = false;
    }
    raiz.appendChild(b); return b;
  }

  function auto(x, y, w, color) {
    const h = w * 1.7;
    c.fillStyle = '#111';
    [[-.6, -.35], [.4, -.35], [-.6, .15], [.4, .15]].forEach(p => c.fillRect(x + p[0] * w, y + p[1] * h, w * .2, h * .22));
    c.fillStyle = color; c.beginPath(); c.roundRect(x - w / 2, y - h / 2, w, h, w * .25); c.fill();
    c.fillStyle = '#9fd8ff'; c.fillRect(x - w * .35, y - h * .2, w * .7, h * .18);
  }

  function cuadro(t) {
    anim = requestAnimationFrame(cuadro);
    const W = cv.width = innerWidth, H = cv.height = innerHeight;
    const dt = Math.min((t - (e.antes || t)) / 1000, 0.05); e.antes = t;
    const vertical = H > W, ancho = Math.min(W * 0.46, H), izq = (W - ancho) / 2, w = ancho / 8, yo = H * 0.78;

    if (!vertical && e.vidas > 0) {
      const meta = teclas.frena ? 0.15 : teclas.acelera ? 1.3 : 0.55;
      e.v += (meta - e.v) * dt * 2;
      let dir = (teclas.der ? 1 : 0) - (teclas.izq ? 1 : 0);
      if (!dir && inclinar) dir = giro;
      e.x = Math.max(0.08, Math.min(0.92, e.x + dir * dt * 0.8));
      e.dist += e.v * dt * 100; e.inmune -= dt; e.sig -= e.v * dt;
      if (e.sig <= 0) {
        e.cosas.push({ x: [0.17, 0.5, 0.83][Math.random() * 3 | 0], y: -0.2, moneda: Math.random() < 0.4 });
        e.sig = Math.max(0.3, 0.55 - e.dist / 20000);
      }
      e.cosas.forEach(o => {
        o.y += dt * e.v * (o.moneda ? 1 : 0.8);
        const dx = Math.abs(o.x - e.x) * ancho, dy = Math.abs(o.y * H - yo);
        if (dx < w * 0.9 && dy < w * 1.5) {
          if (o.moneda) { o.fuera = true; e.monedas++; sonido(900, 0.08); }
          else if (e.inmune <= 0) {
            o.fuera = true; e.vidas--; e.inmune = 1.5; e.v = 0.1; sonido(90, 0.35);
            if (navigator.vibrate) navigator.vibrate(200);
          }
        }
      });
      e.cosas = e.cosas.filter(o => !o.fuera && o.y < 1.2);
    }

    c.fillStyle = '#2f7d46'; c.fillRect(0, 0, W, H);
    c.fillStyle = '#3b3f4a'; c.fillRect(izq, 0, ancho, H);
    const paso = (e.dist * H / 100) % 80;
    for (let y = -80 + paso; y < H; y += 80) {
      c.fillStyle = '#fff';
      c.fillRect(izq + ancho / 3, y, 5, 40); c.fillRect(izq + ancho * 2 / 3, y, 5, 40);
      c.fillStyle = '#e5484d'; c.fillRect(izq - 10, y, 10, 40); c.fillRect(izq + ancho, y, 10, 40);
    }
    e.cosas.forEach(o => {
      const x = izq + o.x * ancho, y = o.y * H;
      if (!o.moneda) return auto(x, y, w, '#e8912d');
      c.fillStyle = '#ffd23f'; c.beginPath(); c.arc(x, y, w * 0.3, 0, 7); c.fill();
    });
    if (e.inmune <= 0 || Math.floor(t / 100) % 2) auto(izq + e.x * ancho, yo, w, '#3d5afe');

    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = 'bold 16px system-ui';
    c.fillText(`Metros ${e.dist | 0}   Monedas ${e.monedas}   Vidas ${e.vidas}`, W / 2, 24);
    c.fillText('Rocky', izq + e.x * ancho, yo + w * 1.2);
    if (e.vidas <= 0) {
      c.fillStyle = 'rgba(0,0,0,.75)'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#fff'; c.font = 'bold 28px system-ui';
      c.fillText(`Fin de la carrera: ${e.dist | 0} metros`, W / 2, H / 2 - 10);
      c.fillText('Toca el centro para repetir', W / 2, H / 2 + 30);
    }
  }

  function cerrar() {
    cancelAnimationFrame(anim);
    removeEventListener('deviceorientation', orientar);
    raiz.remove(); raiz = null; teclas = {}; inclinar = false;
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
    boton('◀', 'left:3vw;bottom:8vh', 'izq');
    boton('▶', 'left:calc(3vw + 21vh);bottom:8vh', 'der');
    boton('▲', 'right:3vw;bottom:30vh', 'acelera');
    boton('▼', 'right:calc(3vw + 18vh);bottom:8vh', 'frena');
    boton('Salir', 'right:8px;z-index:2', null, 'chico').onclick = cerrar;
    const inc = boton('Inclinar: no', 'left:8px', null, 'chico');
    inc.onclick = async () => {
      const D = window.DeviceOrientationEvent;
      if (!inclinar && D && D.requestPermission && await D.requestPermission() !== 'granted') return;
      inclinar = !inclinar; inc.textContent = 'Inclinar: ' + (inclinar ? 'sí' : 'no');
      if (inclinar) addEventListener('deviceorientation', orientar);
    };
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
