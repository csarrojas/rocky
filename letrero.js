// letrero.js - Letrero LED para Rocky. Se abre con abrirLetrero()
(function () {
  const FILAS = 20; // puntos LED de alto
  const COLORES = ['#4da6ff', '#ff3b30', '#39ff5a', '#ffd60a', '#ff4fd8', '#ffffff'];

  window.abrirLetrero = function () {
    if (document.getElementById('letrero')) return;
    window.letreroAbierto = true;
    window.musicaAbierta = true;
    window.dispatchEvent(new Event('musica:abierta'));

    let color = COLORES[0], x = 0, anterior = 0, puntos = [], ancho = 0, anim;
    let bloqueo = null;

    const capa = document.createElement('div');
    capa.id = 'letrero';
    capa.innerHTML = `
      <style>
        #letrero{position:fixed;inset:0;z-index:99999;background:#10151f;color:#fff;
          display:flex;flex-direction:column;justify-content:center;align-items:center;
          gap:18px;font-family:system-ui,sans-serif}
        #letrero .marco{width:94%;max-width:900px;background:#eee;padding:10px;border-radius:10px}
        #letrero canvas{display:block;width:100%;aspect-ratio:4/1;background:#05070a}
        #letrero .controles{width:94%;max-width:500px;display:flex;flex-direction:column;gap:14px}
        #letrero input[type=text]{font-size:18px;padding:12px;border-radius:8px;border:0}
        #letrero .colores{display:flex;justify-content:space-between}
        #letrero .colores button{width:42px;height:42px;border-radius:50%;border:3px solid transparent}
        #letrero .colores button.activo{border-color:#fff;transform:scale(1.15)}
        #letrero .grande{font-size:17px;padding:12px;border-radius:8px;border:0;background:#4da6ff;color:#05070a}
        #letrero .cerrar{position:absolute;top:14px;right:14px;font-size:24px;background:none;border:0;color:#fff}
        #letrero.completo .controles, #letrero.completo .cerrar{display:none}
        #letrero.completo .marco{width:98%;max-width:none;padding:0;background:none}
        @media (orientation:portrait){
          #letrero.completo .marco{width:96vh;flex:none;transform:rotate(90deg)}
        }
      </style>
      <button class="cerrar" aria-label="Cerrar">✕</button>
      <div class="marco"><canvas></canvas></div>
      <div class="controles">
        <input type="text" maxlength="120" placeholder="Escribe tu mensaje">
        <div class="colores"></div>
        <label>Velocidad <input type="range" min="8" max="60" value="25"></label>
        <button class="grande">Ver en grande (toca para volver)</button>
      </div>`;
    document.body.appendChild(capa);
    // Los toques en el letrero no llegan a Rocky
    ['pointerdown','pointermove','pointerup','pointercancel','touchstart','touchmove','touchend','mousedown','mouseup','click','dblclick']
      .forEach(n => capa.addEventListener(n, e => e.stopPropagation()));

    const lienzo = capa.querySelector('canvas');
    const ctx = lienzo.getContext('2d');
    const texto = capa.querySelector('input[type=text]');
    const velocidad = capa.querySelector('input[type=range]');

    try { texto.value = localStorage.getItem('letreroTexto') || ''; } catch (e) {}
    if (!texto.value) texto.value = '¡HOLA! SOY ROCKY';

    // Convierte el texto en una lista de puntos encendidos
    function preparar() {
      const aux = document.createElement('canvas');
      const a = aux.getContext('2d', { willReadFrequently: true });
      const fuente = 'bold 17px Arial, sans-serif';
      const msg = texto.value.toUpperCase() || ' ';
      a.font = fuente;
      ancho = Math.ceil(a.measureText(msg).width) + 2;
      aux.width = ancho;
      aux.height = FILAS;
      a.font = fuente;
      a.fillStyle = '#fff';
      a.textBaseline = 'alphabetic';
      a.fillText(msg, 1, 17);
      const datos = a.getImageData(0, 0, ancho, FILAS).data;
      puntos = [];
      for (let f = 0; f < FILAS; f++)
        for (let c = 0; c < ancho; c++)
          if (datos[(f * ancho + c) * 4 + 3] > 110) puntos.push([c, f]);
      try { localStorage.setItem('letreroTexto', texto.value); } catch (e) {}
    }

    function punto(cx, cy, r) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function dibujar(t) {
      const escala = window.devicePixelRatio || 1;
      const w = Math.round(lienzo.clientWidth * escala);
      const h = Math.round(lienzo.clientHeight * escala);
      if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; }
      const celda = h / FILAS;
      const columnas = Math.ceil(w / celda);

      if (anterior) x -= (t - anterior) / 1000 * velocidad.value;
      anterior = t;
      if (x < -ancho) x = columnas;

      ctx.clearRect(0, 0, w, h);
      // LEDs apagados
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#18202c';
      for (let f = 0; f < FILAS; f++)
        for (let c = 0; c < columnas; c++)
          punto((c + 0.5) * celda, (f + 0.5) * celda, celda * 0.36);
      // LEDs encendidos
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.shadowBlur = celda * 0.6;
      const inicio = Math.floor(x);
      for (const [c, f] of puntos) {
        const col = c + inicio;
        if (col >= 0 && col < columnas) punto((col + 0.5) * celda, (f + 0.5) * celda, celda * 0.42);
      }
      anim = requestAnimationFrame(dibujar);
    }

    const caja = capa.querySelector('.colores');
    COLORES.forEach((c, i) => {
      const b = document.createElement('button');
      b.style.background = c;
      b.setAttribute('aria-label', 'Color ' + (i + 1));
      if (i === 0) b.className = 'activo';
      b.onclick = () => {
        color = c;
        caja.querySelectorAll('button').forEach(o => o.classList.remove('activo'));
        b.classList.add('activo');
      };
      caja.appendChild(b);
    });

    texto.oninput = () => { preparar(); x = 2; };

    capa.querySelector('.grande').onclick = async (e) => {
      e.stopPropagation();
      texto.blur();
      capa.classList.add('completo');
      try { bloqueo = await navigator.wakeLock.request('screen'); } catch (err) {}
    };

    capa.onclick = () => {
      if (!capa.classList.contains('completo')) return;
      capa.classList.remove('completo');
      if (bloqueo) { bloqueo.release(); bloqueo = null; }
    };

    capa.querySelector('.cerrar').onclick = () => {
      cancelAnimationFrame(anim);
      if (bloqueo) bloqueo.release();
      capa.remove();
      window.letreroAbierto = false;
      window.musicaAbierta = false;
      try { if (emo === 'nerd') cara('neutral'); } catch (err) {}
      window.dispatchEvent(new Event('musica:cerrada'));
    };

    preparar();
    anim = requestAnimationFrame(dibujar);
  };

  // Menú Recursos, dentro de Relax
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Relax', '💡 letrero led', () => {
      try { window.musica.detener(); } catch (e) {}
      window.abrirLetrero();
    });
  }

  // Con el letrero abierto, Rocky solo atiende "salir" o "cerrar"
  if (typeof oyo === 'function') {
    const oyoSinLetrero = oyo;
    oyo = function (dicho) {
      if (!window.letreroAbierto) return oyoSinLetrero(dicho);
      if (/^\s*(salir|cerrar)\s*$/i.test(dicho)) document.querySelector('#letrero .cerrar').click();
    };
  }

  // Tampoco se duerme ni ronca
  setInterval(() => {
    if (!window.letreroAbierto) return;
    try { if (['neutral', 'aburrido', 'sueno', 'dormir'].includes(emo)) cara('nerd'); } catch (e) {}
    try { pararRonquido(); } catch (e) {}
    try { if (window.relojNoche.activo()) window.relojNoche.cerrar(); } catch (e) {}
  }, 1000);
})();
