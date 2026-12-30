// letrero.js - Letrero LED para Rocky. Se abre con abrirLetrero()
(function () {
  const FILAS = 20; // puntos LED de alto
  const COLORES = ['#4da6ff', '#ff3b30', '#39ff5a', '#ffd60a', '#ff4fd8', '#ffffff'];

  // [nombre, fuente, peso, respeta minúsculas]
  const LETRAS = [
    ['Clásica', 'Arial, sans-serif', 'bold', false],
    ['Gruesa', 'Anton, Impact, sans-serif', '400', false],
    ['Cursiva', 'Pacifico, cursive', '400', true],
    ['Elegante', 'Georgia, serif', 'bold', false],
    ['Máquina', '"Courier Prime", monospace', 'bold', false],
    // Las elegantes usan más filas de puntos para tener más detalle
    ['Retro', 'Lobster, cursive', '400', true, 28],
    ['Manuscrita', '"Dancing Script", cursive', '700', true, 28],
    ['Imperial', 'Cinzel, serif', '700', true, 28],
    ['De gala', '"Playfair Display", serif', 'italic 900', true, 28],
    ['Futurista', 'Orbitron, sans-serif', '800', true, 28]
  ];
  const enlace = document.createElement('link');
  enlace.rel = 'stylesheet';
  enlace.href = 'https://fonts.googleapis.com/css2?family=Anton&family=Courier+Prime:wght@700&family=Pacifico&family=Lobster&family=Dancing+Script:wght@700&family=Cinzel:wght@700&family=Orbitron:wght@800&family=Playfair+Display:ital,wght@1,900&display=swap';
  const estilos = new Promise(listo => { enlace.onload = enlace.onerror = listo; });
  document.head.appendChild(enlace);

  window.abrirLetrero = function () {
    if (document.getElementById('letrero')) return;
    window.letreroAbierto = true;
    window.musicaAbierta = true;
    window.dispatchEvent(new Event('musica:abierta'));

    let color = COLORES[0], x = 0, anterior = 0, puntos = [], ancho = 0, anim;
    let bloqueo = null, letra = LETRAS[0];
    let grande = false, verControles = false;

    const capa = document.createElement('div');
    capa.id = 'letrero';
    capa.innerHTML = `
      <style>
        #letrero{position:fixed;inset:0;z-index:99999;background:#10151f;color:#fff;
          display:flex;flex-direction:column;justify-content:safe center;align-items:center;overflow:auto;
          gap:18px;font-family:system-ui,sans-serif}
        #letrero .marco{width:94%;max-width:900px;background:#eee;padding:10px;border-radius:10px}
        #letrero canvas{display:block;width:100%;aspect-ratio:4/1;background:#05070a}
        #letrero .controles{width:94%;max-width:500px;display:flex;flex-direction:column;gap:14px}
        #letrero input[type=text]{font-size:18px;padding:12px;border-radius:8px;border:0}
        #letrero .colores{display:flex;justify-content:space-between}
        #letrero .colores button{width:42px;height:42px;border-radius:50%;border:3px solid transparent}
        #letrero .colores button.activo{border-color:#fff;transform:scale(1.15)}
        #letrero select{font-size:17px;padding:8px;border-radius:8px}
        #letrero .grande{font-size:17px;padding:12px;border-radius:8px;border:0;background:#4da6ff;color:#05070a}
        #letrero .cerrar{position:absolute;top:14px;right:14px;font-size:24px;background:none;border:0;color:#fff}
        #letrero.completo .controles, #letrero.completo .cerrar{display:none}
        #letrero.completo .marco{position:fixed;left:0;top:0;max-width:none;padding:0;border-radius:0}
        #letrero.completo canvas{height:100%;aspect-ratio:auto}
      </style>
      <button class="cerrar" aria-label="Cerrar">✕</button>
      <div class="marco"><canvas></canvas></div>
      <div class="controles">
        <input type="text" maxlength="120" placeholder="Escribe tu mensaje">
        <div class="colores"></div>
        <label>Tipo de letra <select></select></label>
        <label>Velocidad <input type="range" min="8" max="60" value="25"></label>
        <button class="grande">Pantalla completa</button>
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
      const [, familia, peso, minusculas, filas = FILAS] = letra;
      const msg = (minusculas ? texto.value : texto.value.toUpperCase()) || ' ';
      // Ajusta cada tipo de letra para que entre en el alto del letrero
      a.font = peso + ' 100px ' + familia;
      const medida = a.measureText('H' + msg);
      const sube = medida.actualBoundingBoxAscent, baja = medida.actualBoundingBoxDescent;
      const tam = (filas - 2) * 100 / (sube + baja);
      const fuente = peso + ' ' + tam + 'px ' + familia;
      a.font = fuente;
      ancho = Math.ceil(a.measureText(msg).width) + 4;
      aux.width = ancho;
      aux.height = filas;
      a.font = fuente;
      a.fillStyle = '#fff';
      a.textBaseline = 'alphabetic';
      a.fillText(msg, 2, 1 + sube * tam / 100);
      const datos = a.getImageData(0, 0, ancho, filas).data;
      puntos = [];
      for (let f = 0; f < filas; f++)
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
      const filas = letra[4] || FILAS;
      const celda = h / filas;
      const columnas = Math.ceil(w / celda);

      if (anterior) x -= (t - anterior) / 1000 * velocidad.value * (letra[4] || FILAS) / FILAS;
      anterior = t;
      if (x < -ancho) x = columnas;

      ctx.clearRect(0, 0, w, h);
      // LEDs apagados
      ctx.fillStyle = '#18202c';
      for (let f = 0; f < filas; f++)
        for (let c = 0; c < columnas; c++)
          punto((c + 0.5) * celda, (f + 0.5) * celda, celda * 0.36);
      // LEDs encendidos, con un brillo suave que no recalienta el celular
      ctx.fillStyle = color;
      const inicio = Math.floor(x);
      for (const [c, f] of puntos) {
        const col = c + inicio;
        if (col < 0 || col >= columnas) continue;
        const cx = (col + 0.5) * celda, cy = (f + 0.5) * celda;
        ctx.globalAlpha = 0.22; punto(cx, cy, celda * 0.62);
        ctx.globalAlpha = 1; punto(cx, cy, celda * 0.42);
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

    const lista = capa.querySelector('select');
    LETRAS.forEach((l, i) => lista.add(new Option(l[0], i)));
    async function elegirLetra() {
      letra = LETRAS[lista.value];
      try { await estilos; await document.fonts.load(letra[2] + ' 20px ' + letra[1]); } catch (e) {}
      preparar(); x = 2;
    }
    lista.onchange = elegirLetra;
    try { lista.value = localStorage.getItem('letreroLetra') || 0; } catch (e) {}
    lista.addEventListener('change', () => { try { localStorage.setItem('letreroLetra', lista.value); } catch (e) {} });

    // Celular horizontal = pantalla completa automática
    function acomodar() {
      const w = window.innerWidth, h = window.innerHeight;
      const acostado = w > h && h < 600 && document.activeElement !== texto;
      const lleno = grande || (acostado && !verControles);
      capa.classList.toggle('completo', lleno);
      const marco = capa.querySelector('.marco');
      marco.style.cssText = '';
      if (!lleno) return;
      const girar = h > w;
      Object.assign(marco.style, {
        width: (girar ? h : w) + 'px', height: (girar ? w : h) + 'px',
        left: (girar ? w : 0) + 'px', transformOrigin: '0 0',
        transform: girar ? 'rotate(90deg)' : 'none'
      });
    }
    window.addEventListener('resize', acomodar);
    texto.addEventListener('blur', acomodar);

    function pantallaEntera() {
      try { capa.requestFullscreen().catch(() => {}); } catch (e) {}
      try { navigator.wakeLock.request('screen').then(b => bloqueo = b).catch(() => {}); } catch (e) {}
    }
    function salirEntera() {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      if (bloqueo) { bloqueo.release(); bloqueo = null; }
    }

    capa.querySelector('.grande').onclick = e => {
      e.stopPropagation();
      texto.blur();
      grande = true; verControles = false;
      pantallaEntera(); acomodar();
    };

    // Tocar el letrero alterna entre pantalla completa y controles
    capa.querySelector('.marco').onclick = () => {
      if (capa.classList.contains('completo')) {
        grande = false; verControles = true; salirEntera();
      } else {
        texto.blur();
        grande = true; verControles = false; pantallaEntera();
      }
      acomodar();
    };

    capa.querySelector('.cerrar').onclick = () => {
      cancelAnimationFrame(anim);
      window.removeEventListener('resize', acomodar);
      salirEntera();
      capa.remove();
      window.letreroAbierto = false;
      window.musicaAbierta = false;
      try { if (emo === 'nerd') cara('neutral'); } catch (err) {}
      window.dispatchEvent(new Event('musica:cerrada'));
    };

    elegirLetra();
    acomodar();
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
