// ===== PIZARRA: dibuja o haz croquis con el dedo =====
// Se abre desde el panel (sección Estudio > 🎨 pizarra) o por voz: "abre la pizarra", "quiero dibujar", "abre el croquis".
// Por voz también: "cierra la pizarra", "borra la pizarra" (se puede deshacer con ↩).
// Arriba: colores · grosor · 🧽 borrador · ↩ deshacer · ↪ rehacer.
// Abajo (con nombre): 🗑 Limpiar (toca dos veces) · Fondo (pizarra / papel / cuadrícula) · 💾 Guardar imagen · ✕ Cerrar.
// El dibujo se guarda solo en el celular y vuelve a aparecer la próxima vez que abras la pizarra.
// En index.html, agrega DESPUÉS de calculadora.js:   <script src="pizarra.js?v=1"></script>
// Y en gestos.js (línea 137), agrega '#pizarra,' al principio de la lista IGNORAR, para que dibujar no se tome como caricias a Rocky.
(() => {
  const CLAVE = 'rockyPizarra';
  const FONDOS = ['pizarra', 'papel', 'cuadricula'];
  const ICONO_FONDO = { pizarra: '⬛', papel: '⬜', cuadricula: '▦' };
  const COLORES = ['auto', '#ff4d4d', '#ffb02e', '#ffe44d', '#4cd964', '#4da6ff', '#b57bff', '#ff7bd0'];
  const GROSORES = [3, 7, 14];

  let fondo = 'pizarra', color = 'auto', grosor = 1, borrador = false;
  let trazos = [], rehacer = [], actual = null, abierta = false, idDedo = null;
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && Array.isArray(g.trazos)) { trazos = g.trazos; if (FONDOS.includes(g.fondo)) fondo = g.fondo; }
  } catch (_) {}

  // ---------- Estilos y piezas ----------
  const css = document.createElement('style');
  css.textContent = `
    #pizarra{position:fixed;inset:0;z-index:80;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent}
    #pizarra.on{display:block}
    #pizarra.f-pizarra{background:#1c2b26}
    #pizarra.f-papel{background:#fbfaf5}
    #pizarra.f-cuadricula{background-color:#fbfaf5;background-image:linear-gradient(rgba(40,70,110,.18) 1px,transparent 1px),linear-gradient(90deg,rgba(40,70,110,.18) 1px,transparent 1px);background-size:28px 28px}
    #pizarra canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
    #pzBarra,#pzAcc{position:absolute;left:0;right:0;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;align-items:center;
      background:rgba(10,16,24,.82);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
    #pzBarra{top:0;padding:calc(6px + env(safe-area-inset-top,0px)) 8px 6px}
    #pzAcc{bottom:0;flex-wrap:nowrap;padding:6px 8px calc(6px + env(safe-area-inset-bottom,0px))}
    #pzAcc button{flex:1;height:54px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:0 4px}
    #pzAcc button span{font-size:20px;line-height:1}
    #pzAcc button small{font:600 11px system-ui,sans-serif;line-height:1.1}
    #pzBarra button,#pzAcc button{flex:none;min-width:38px;height:38px;padding:0 8px;border-radius:12px;border:1px solid #2c4a62;background:#12202e;color:#d6efff;font:600 15px system-ui,sans-serif}
    #pzBarra button.sel{border-color:#6af4ff;box-shadow:0 0 0 2px rgba(106,244,255,.35)}
    #pzBarra .col{width:34px;min-width:34px;height:34px;padding:0;border-radius:50%;border:2px solid #2c4a62}
    #pzBarra .col.auto{background:linear-gradient(135deg,#fff 50%,#111 50%)}
    #pzBarra .gr i{display:block;margin:auto;border-radius:50%;background:#d6efff}
    #pzBarra .salto{flex-basis:100%;height:0}
  `;
  document.head.appendChild(css);

  const raiz = document.createElement('div');
  raiz.id = 'pizarra';
  raiz.innerHTML = '<canvas></canvas><div id="pzBarra"></div><div id="pzAcc"></div>';
  document.body.appendChild(raiz);
  const lienzo = raiz.querySelector('canvas'), barra = raiz.querySelector('#pzBarra'), acc = raiz.querySelector('#pzAcc'), g = lienzo.getContext('2d');
  const btn = (txt, clase, alClic, padre) => {
    const b = document.createElement('button');
    b.type = 'button'; b.innerHTML = txt; if (clase) b.className = clase; b.onclick = alClic;
    (padre || barra).appendChild(b); return b;
  };
  const salto = () => { const s = document.createElement('span'); s.className = 'salto'; barra.appendChild(s); };   // fila nueva
  const etiqueta = (icono, texto) => '<span>' + icono + '</span><small>' + texto + '</small>';

  // ---------- Dibujo ----------
  const tinta = c => c === 'auto' ? (fondo === 'pizarra' ? '#f4f4ee' : '#15181c') : c;

  function pintarTrazo(t) {
    const p = t.p;
    if (!p.length) return;
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.globalCompositeOperation = t.e ? 'destination-out' : 'source-over';
    g.strokeStyle = g.fillStyle = tinta(t.c);
    g.lineWidth = t.w;
    if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], t.w / 2, 0, 7); g.fill(); g.restore(); return; }
    g.beginPath();
    g.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) {                        // curvas suaves entre puntos
      g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    }
    g.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    g.stroke();
    g.restore();
  }
  function repintar() {
    g.clearRect(0, 0, innerWidth, innerHeight);
    for (const t of trazos) { if (t.borrar) g.clearRect(0, 0, innerWidth, innerHeight); else pintarTrazo(t); }
  }
  function ajustar() {
    const d = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(innerWidth * d);
    lienzo.height = Math.round(innerHeight * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    repintar();
  }
  addEventListener('resize', () => { if (abierta) ajustar(); });

  const guardarLocal = () => {
    try {
      const s = JSON.stringify({ fondo, trazos });
      if (s.length < 1500000) localStorage.setItem(CLAVE, s);
    } catch (_) {}
  };

  lienzo.addEventListener('pointerdown', e => {
    if (idDedo !== null) return;                                    // un solo dedo a la vez
    idDedo = e.pointerId;
    try { lienzo.setPointerCapture(e.pointerId); } catch (_) {}
    const w = GROSORES[grosor] * (borrador ? 2.5 : 1) * (e.pointerType === 'pen' && e.pressure ? 0.5 + e.pressure : 1);
    actual = { c: color, w, e: borrador, p: [[Math.round(e.clientX), Math.round(e.clientY)]] };
    trazos.push(actual); rehacer = [];
    pintarTrazo(actual);
    e.preventDefault();
  });
  lienzo.addEventListener('pointermove', e => {
    if (!actual || e.pointerId !== idDedo) return;
    const x = Math.round(e.clientX), y = Math.round(e.clientY), u = actual.p[actual.p.length - 1];
    if (Math.abs(x - u[0]) + Math.abs(y - u[1]) < 2) return;
    actual.p.push([x, y]);
    repintarUltimo();
    e.preventDefault();
  });
  // Para no repintar todo en cada movimiento, se repinta solo desde el último trazo si es de pincel;
  // el borrador sí necesita repintar todo (para que se vea bien con transparencia)
  function repintarUltimo() {
    if (actual.e) { repintar(); return; }
    const t = actual, p = t.p, n = p.length;
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = tinta(t.c); g.lineWidth = t.w;
    g.beginPath();
    const a = n > 2 ? [(p[n - 3][0] + p[n - 2][0]) / 2, (p[n - 3][1] + p[n - 2][1]) / 2] : p[0];
    g.moveTo(a[0], a[1]);
    g.quadraticCurveTo(p[n - 2][0], p[n - 2][1], (p[n - 2][0] + p[n - 1][0]) / 2, (p[n - 2][1] + p[n - 1][1]) / 2);
    g.lineTo(p[n - 1][0], p[n - 1][1]);
    g.stroke();
    g.restore();
  }
  const soltar = e => {
    if (e.pointerId !== idDedo) return;
    idDedo = null;
    if (actual) { if (actual.p.length > 1) repintar(); actual = null; guardarLocal(); }
  };
  lienzo.addEventListener('pointerup', soltar);
  lienzo.addEventListener('pointercancel', soltar);

  // ---------- Acciones ----------
  function deshacer() {
    if (!trazos.length) return;
    rehacer.push(trazos.pop());
    repintar(); guardarLocal();
  }
  function rehacerUno() {
    if (!rehacer.length) return;
    trazos.push(rehacer.pop());
    repintar(); guardarLocal();
  }
  function limpiar() {
    if (!trazos.length || trazos[trazos.length - 1].borrar) return;
    trazos.push({ borrar: true }); rehacer = [];
    repintar(); guardarLocal();
  }
  function ponerFondo(f) {
    fondo = f;
    raiz.className = (abierta ? 'on ' : '') + 'f-' + f;
    bFondo.innerHTML = etiqueta(ICONO_FONDO[f], 'Fondo');
    repintar(); guardarLocal();
  }

  async function guardarImagen() {
    const d = Math.min(window.devicePixelRatio || 1, 2), W = innerWidth, H = innerHeight;
    const c = document.createElement('canvas');
    c.width = Math.round(W * d); c.height = Math.round(H * d);
    const x = c.getContext('2d');
    x.scale(d, d);
    x.fillStyle = fondo === 'pizarra' ? '#1c2b26' : '#fbfaf5';
    x.fillRect(0, 0, W, H);
    if (fondo === 'cuadricula') {
      x.strokeStyle = 'rgba(40,70,110,.18)'; x.lineWidth = 1; x.beginPath();
      for (let i = 0; i <= W; i += 28) { x.moveTo(i + .5, 0); x.lineTo(i + .5, H); }
      for (let j = 0; j <= H; j += 28) { x.moveTo(0, j + .5); x.lineTo(W, j + .5); }
      x.stroke();
    }
    x.drawImage(lienzo, 0, 0, W, H);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    if (!blob) return;
    const archivo = new File([blob], 'pizarra-' + new Date().toISOString().slice(0, 16).replace(/[-:T]/g, '') + '.png', { type: 'image/png' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [archivo] })) { await navigator.share({ files: [archivo], title: 'Pizarra' }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = archivo.name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  // ---------- Barra de herramientas ----------
  const botonesColor = COLORES.map(c => {
    const b = btn('', 'col' + (c === 'auto' ? ' auto' : ''), () => { color = c; borrador = false; marcar(); });
    if (c !== 'auto') b.style.background = c;
    return b;
  });
  salto();
  const botonesGrosor = GROSORES.map((w, i) => btn('<i style="width:' + (4 + i * 4) + 'px;height:' + (4 + i * 4) + 'px"></i>', 'gr', () => { grosor = i; marcar(); }));
  const bBorrador = btn('🧽', '', () => { borrador = !borrador; marcar(); });
  btn('↩', '', deshacer);
  btn('↪', '', rehacerUno);
  // Barra de abajo: acciones con nombre, siempre a la vista
  let tLimpiar = 0;
  const bLimpiar = btn(etiqueta('🗑', 'Limpiar'), '', () => {
    if (Date.now() < tLimpiar) { tLimpiar = 0; bLimpiar.innerHTML = etiqueta('🗑', 'Limpiar'); limpiar(); return; }
    tLimpiar = Date.now() + 2500; bLimpiar.innerHTML = etiqueta('❓', '¿Seguro?');
    setTimeout(() => { if (Date.now() >= tLimpiar) { tLimpiar = 0; bLimpiar.innerHTML = etiqueta('🗑', 'Limpiar'); } }, 2600);
  }, acc);
  const bFondo = btn(etiqueta(ICONO_FONDO[fondo], 'Fondo'), '', () => ponerFondo(FONDOS[(FONDOS.indexOf(fondo) + 1) % FONDOS.length]), acc);
  btn(etiqueta('💾', 'Guardar'), '', guardarImagen, acc);
  btn(etiqueta('✕', 'Cerrar'), '', () => cerrar(), acc);

  function marcar() {
    botonesColor.forEach((b, i) => b.classList.toggle('sel', !borrador && COLORES[i] === color));
    botonesGrosor.forEach((b, i) => b.classList.toggle('sel', i === grosor));
    bBorrador.classList.toggle('sel', borrador);
  }

  // ---------- Abrir y cerrar ----------
  function abrir() {
    try { window.panel && window.panel.cerrar && window.panel.cerrar(); } catch (_) {}
    abierta = true;
    raiz.className = 'on f-' + fondo;
    marcar();
    ajustar();
  }
  function cerrar() { abierta = false; idDedo = null; actual = null; raiz.className = 'f-' + fondo; }

  if (window.panel && window.panel.agregar) window.panel.agregar('Estudio', '🎨 pizarra', abrir);
  else { const b = document.createElement('button'); b.textContent = '🎨 pizarra'; b.onclick = abrir; bar.appendChild(b); }

  // ---------- Por voz ----------
  const oyoSinPizarra = oyo;
  oyo = function (texto) {
    const t = texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    if (t.split(' ').length > 8) { oyoSinPizarra(texto); return; }
    const nombra = /\b(pizarra|pizarron|croquis)\b/.test(t);
    if (nombra && /\b(cierra|cerrar|quita|sal de|salir de|oculta)\b/.test(t)) { try { atender(); } catch (_) {} cerrar(); return; }
    if (nombra && abierta && /\b(borra|borrar|limpia|limpiar)\b/.test(t)) { try { atender(); } catch (_) {} limpiar(); return; }
    if ((nombra && /\b(abre|abrir|muestra|muestrame|pon|ponme|quiero|usar|usa|dame)\b/.test(t)) || /\bquiero dibujar\b/.test(t)) {
      try { atender(); } catch (_) {}
      abrir(); return;
    }
    oyoSinPizarra(texto);
  };

  window.pizarra = { abrir, cerrar, limpiar, deshacer, trazos: () => trazos.length };
})();
