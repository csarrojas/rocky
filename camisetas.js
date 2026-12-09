// ===== CAMISETAS: el personaje se pone una camiseta =====
// Al abrir el engranaje aparece, a la derecha, un carrusel vertical con las camisetas.
// Un toque en una camiseta se la pone al personaje: solo se ve el cuello y un poco de pecho, bajo la cabeza redonda,
// y se mueve junto con los ojos. El primer cuadro (🚫) se la quita.
// El último cuadro (＋) agrega camisetas nuevas desde la galería. Mantén pulsada una camiseta agregada para borrarla.
//
// Camisetas que vienen con la app: pon la imagen (mejor PNG sin fondo) en la carpeta y agrégala a DEFECTO.
// Cargar este archivo DESPUÉS de panel.js.
(function arrancar(intento){
  // ancho = ancho de la imagen (en "k", ver abajo); y = cuánto baja la imagen desde el borde de la cabeza.
  // Si una camiseta no deja ver bien el escudo o el cuello, se ajusta aquí (las agregadas usan CAMISETA_BASE).
  const CAMISETA_BASE = { ancho: 100, y: 10 };
  const DEFECTO = [
    { id: 'd1', src: 'camiseta1.png' },     // Alianza
    { id: 'd2', src: 'camiseta2.png' },     // Universitario (la U queda en el pecho, lado derecho)
  ];
  // Medidas del personaje, en vmin (iguales a las de los ojos en index.html)
  const CABEZA_R = 36;          // radio de la cabeza redonda
  const OJOS_ALTO = 32;         // alto de los ojos (--h)
  const VENTANA_ANCHO = 66;     // ancho de la franja de camiseta que se ve (en k)
  const VENTANA_ALTO = 54;      // alto de la franja de camiseta que se ve (en k)
  const MAX_LADO = 800;         // las fotos agregadas se reducen a este tamaño (px) para ocupar poco espacio
  const TOL_FONDO = 60;         // quitar fondo: qué tan parecido al color de las esquinas debe ser un píxel del borde
  const TOL_VECINO = 18;        // quitar fondo: cuánto puede cambiar el color entre píxeles vecinos (acepta degradados)
  const LS = 'rostro-camiseta';

  // Si el panel todavía no existe (este archivo se cargó antes que panel.js), reintenta unos segundos
  const panelEl = document.getElementById('recursos');
  if (!panelEl) {
    if ((intento || 0) < 50) setTimeout(() => arrancar((intento || 0) + 1), 200);
    else console.warn('camisetas.js: no encontré el panel (#recursos). ¿Está cargado panel.js?');
    return;
  }

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* La camiseta vive dentro de #eyes: se mueve con los ojos sin código extra */
    #eyes{position:relative}
    #camiseta{--k:min(1vmin,calc((50vh + var(--sube,0vmin) - 18vmin) / ${VENTANA_ALTO}));
      position:absolute;left:50%;top:100%;translate:-50% 0;width:calc(${VENTANA_ANCHO} * var(--k));
      height:calc(${VENTANA_ALTO} * var(--k));overflow:hidden;pointer-events:none;user-select:none;opacity:0;transition:opacity .45s;
      /* la cabeza redonda "tapa" la parte de arriba: queda el cuello curvo debajo */
      -webkit-mask-image:linear-gradient(#000 78%,transparent),linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),radial-gradient(circle at 50% -${OJOS_ALTO / 2}vmin,transparent ${CABEZA_R - 0.5}vmin,#000 ${CABEZA_R + 0.5}vmin);
      mask-image:linear-gradient(#000 78%,transparent),linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent),radial-gradient(circle at 50% -${OJOS_ALTO / 2}vmin,transparent ${CABEZA_R - 0.5}vmin,#000 ${CABEZA_R + 0.5}vmin);
      -webkit-mask-composite:source-in,source-in;mask-composite:intersect,intersect}
    #camiseta.on{opacity:1}
    #face{transition:translate .4s ease}
    /* en pantalla horizontal falta alto: con camiseta, la cara sube un poco */
    @media (orientation:landscape){ body.con-camiseta{--sube:8vmin} body.con-camiseta #face{translate:0 -8vmin} }
    #camiseta img{position:absolute;left:50%;top:calc(var(--jy,10) * var(--k));translate:-50% 0;
      width:calc(var(--jw,100) * var(--k));height:auto;max-width:none}
    #carrusel{position:fixed;z-index:29;right:calc(8px + env(safe-area-inset-right,0px));
      bottom:calc(60px + env(safe-area-inset-bottom,0px));width:80px;box-sizing:border-box;
      max-height:calc(100vh - 78px);max-height:calc(100dvh - 78px - env(safe-area-inset-bottom,0px));
      display:flex;flex-direction:column;gap:8px;padding:8px 6px;overflow-y:auto;touch-action:pan-y;
      overscroll-behavior:contain;scrollbar-width:none;background:rgba(7,14,24,.97);border:1px solid #1d3a52;
      border-radius:14px;opacity:0;pointer-events:none;transform:translateX(10px);transition:opacity .2s,transform .2s}
    #carrusel::-webkit-scrollbar{display:none}
    #carrusel.abierto{opacity:1;pointer-events:auto;transform:none}
    #carrusel button{flex:0 0 auto;width:100%;height:80px;padding:4px;border-radius:12px;border:2px solid #14283a;
      background:#0a1320;color:#9bd7ee;font:600 22px system-ui,sans-serif;display:flex;align-items:center;
      justify-content:center;-webkit-touch-callout:none}
    #carrusel button img{max-width:100%;max-height:100%;object-fit:contain;pointer-events:none}
    #carrusel button.sel{border-color:#6af4ff;background:#10283c}
    #carrusel button.mas{border-style:dashed}
    #carrusel button:active{background:#12405c}
    /* el panel de recursos se corre a la izquierda para dejar sitio al carrusel */
    #recursos{right:calc(96px + env(safe-area-inset-right,0px));width:min(calc(100vw - 116px),520px)}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas ----------
  const caja = document.createElement('div');
  caja.id = 'camiseta';
  const img = document.createElement('img');
  img.alt = '';
  img.draggable = false;
  caja.appendChild(img);
  (document.getElementById('eyes') || document.body).appendChild(caja);   // dentro de los ojos: los sigue

  const carrusel = document.createElement('div');
  carrusel.id = 'carrusel';
  document.body.appendChild(carrusel);

  const entrada = document.createElement('input');
  entrada.type = 'file';
  entrada.accept = 'image/*';
  entrada.multiple = true;
  entrada.style.display = 'none';
  document.body.appendChild(entrada);

  // El carrusel aparece y desaparece junto con el panel del engranaje
  new MutationObserver(() => carrusel.classList.toggle('abierto', panelEl.classList.contains('abierto')))
    .observe(panelEl, { attributes: true, attributeFilter: ['class'] });
  carrusel.classList.toggle('abierto', panelEl.classList.contains('abierto'));

  // Que tocar o deslizar el carrusel no cuente como golpe (gestos.js) ni cierre el panel
  ['click', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel']
    .forEach(ev => carrusel.addEventListener(ev, e => e.stopPropagation()));

  // ---------- Almacenamiento (las camisetas agregadas se guardan en el dispositivo) ----------
  let propias = [];
  const abrirDB = () => new Promise((ok, no) => {
    const r = indexedDB.open('rostro-camisetas', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('c', { keyPath: 'id' });
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
  const dbOp = async (modo, fn) => {
    const db = await abrirDB();
    return new Promise((ok, no) => {
      const t = db.transaction('c', modo), s = t.objectStore('c'), r = fn(s);
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  };
  const guardarPropia = it => dbOp('readwrite', s => s.put({ id: it.id, src: it.src, t: it.t })).catch(() => {});
  const borrarPropia = id => dbOp('readwrite', s => s.delete(id)).catch(() => {});
  const cargarPropias = () => dbOp('readonly', s => s.getAll()).then(l => (l || []).sort((a, b) => a.t - b.t)).catch(() => []);

  const todas = () => DEFECTO.concat(propias);
  let actual = null;
  try { actual = localStorage.getItem(LS) || null; } catch (e) {}

  // ---------- Mostrar la camiseta ----------
  let ficha = 0;
  function ponerCamiseta(it){
    const mia = ++ficha;
    caja.classList.remove('on');
    document.body.classList.toggle('con-camiseta', !!it);
    if (!it) return;
    const t = new Image();
    t.onload = () => {
      if (mia !== ficha) return;
      img.src = it.src;
      caja.style.setProperty('--jw', it.ancho || CAMISETA_BASE.ancho);
      caja.style.setProperty('--jy', it.y != null ? it.y : CAMISETA_BASE.y);
      caja.classList.add('on');
    };
    t.onerror = () => console.warn('camisetas.js: no se pudo cargar la imagen ' + String(it.src).slice(0, 60));
    t.src = it.src;
  }

  // Tras elegir, el panel se cierra solo (un instante después) para que se vea la camiseta puesta
  const cerrarPronto = () => setTimeout(() => { if (window.panel) window.panel.cerrar(); }, 450);

  function elegir(id){
    actual = id;
    try { id ? localStorage.setItem(LS, id) : localStorage.removeItem(LS); } catch (e) {}
    ponerCamiseta(todas().find(c => c.id === id) || null);
    marcar();
  }

  function marcar(){
    [...carrusel.querySelectorAll('button[data-id]')].forEach(b => b.classList.toggle('sel', b.dataset.id === (actual || '')));
  }

  // ---------- Carrusel ----------
  function boton(id, contenido){
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.id = id;
    if (typeof contenido === 'string') b.textContent = contenido; else b.appendChild(contenido);
    return b;
  }

  function render(){
    carrusel.innerHTML = '';
    const ninguna = boton('', '🚫');
    ninguna.setAttribute('aria-label', 'Sin camiseta');
    ninguna.onclick = () => { elegir(null); cerrarPronto(); };
    carrusel.appendChild(ninguna);

    todas().forEach(it => {
      const im = document.createElement('img');
      im.src = it.src;
      im.alt = '';
      im.draggable = false;
      const b = boton(it.id, im);
      b.onclick = () => { if (!b._largo) { elegir(it.id); cerrarPronto(); } b._largo = false; };
      if (propias.includes(it)) {            // mantener pulsada una camiseta agregada: borrarla
        let tm;
        const cancelar = () => clearTimeout(tm);
        b.addEventListener('pointerdown', () => { tm = setTimeout(() => { b._largo = true; quitar(it); }, 650); });
        ['pointerup', 'pointerleave', 'pointercancel', 'pointermove'].forEach(ev => b.addEventListener(ev, cancelar));
        b.addEventListener('contextmenu', e => { e.preventDefault(); cancelar(); b._largo = true; quitar(it); });
      }
      carrusel.appendChild(b);
    });

    const mas = document.createElement('button');
    mas.type = 'button';
    mas.className = 'mas';
    mas.textContent = '＋';
    mas.setAttribute('aria-label', 'Agregar camiseta');
    mas.onclick = () => { entrada.value = ''; entrada.click(); };
    carrusel.appendChild(mas);
    marcar();
  }

  function quitar(it){
    if (!confirm('¿Borrar esta camiseta?')) return;
    propias = propias.filter(c => c !== it);
    borrarPropia(it.id);
    if (actual === it.id) elegir(null);
    render();
  }

  // ---------- Agregar camisetas desde la galería ----------
  const leer = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  const cargarImg = url => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });

  function lienzo(im){
    const k = Math.min(1, MAX_LADO / Math.max(im.naturalWidth, im.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(im.naturalWidth * k));
    c.height = Math.max(1, Math.round(im.naturalHeight * k));
    c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height);
    return c;
  }

  const conTransparencia = c => {
    const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    for (let i = 3; i < d.length; i += 4 * 7) if (d[i] < 250) return true;
    return false;
  };

  // Quita un fondo liso o en degradado: parte de los bordes y avanza mientras el color no cambie bruscamente.
  // Si la camiseta tiene zonas del mismo color que el fondo (p. ej. blanca sobre fondo blanco) puede comerse parte de ella.
  function quitarFondo(c){
    const x = c.getContext('2d'), W = c.width, H = c.height;
    const im = x.getImageData(0, 0, W, H), d = im.data;
    const esq = [0, (W - 1) * 4, (H - 1) * W * 4, ((H - 1) * W + W - 1) * 4];
    const ref = [0, 1, 2].map(k => Math.round(esq.reduce((s, i) => s + d[i + k], 0) / 4));
    const dif = (i, j) => Math.abs(d[i] - d[j]) + Math.abs(d[i + 1] - d[j + 1]) + Math.abs(d[i + 2] - d[j + 2]);
    const aRef = i => Math.abs(d[i] - ref[0]) + Math.abs(d[i + 1] - ref[1]) + Math.abs(d[i + 2] - ref[2]);
    const vis = new Uint8Array(W * H), pila = [];
    const probar = (p, desde) => {
      if (vis[p]) return;
      const i = p * 4;
      if (aRef(i) > TOL_FONDO * 2 || (desde >= 0 && dif(i, desde * 4) > TOL_VECINO)) return;
      vis[p] = 1; pila.push(p);
    };
    for (let i = 0; i < W; i++) { probar(i, -1); probar((H - 1) * W + i, -1); }
    for (let j = 0; j < H; j++) { probar(j * W, -1); probar(j * W + W - 1, -1); }
    while (pila.length) {
      const p = pila.pop(), px = p % W, py = (p - px) / W;
      if (px > 0) probar(p - 1, p);
      if (px < W - 1) probar(p + 1, p);
      if (py > 0) probar(p - W, p);
      if (py < H - 1) probar(p + W, p);
    }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let p = 0; p < W * H; p++) {
      const px = p % W, py = (p - px) / W;
      if (vis[p]) { d[p * 4 + 3] = 0; continue; }
      const borde = (px > 0 && vis[p - 1]) || (px < W - 1 && vis[p + 1]) || (py > 0 && vis[p - W]) || (py < H - 1 && vis[p + W]);
      if (borde) d[p * 4 + 3] = 150;           // borde suave
      if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    if (x1 < 0) return c;                       // se borró todo: se deja la imagen original
    x.putImageData(im, 0, 0);
    const r = document.createElement('canvas');
    r.width = x1 - x0 + 1; r.height = y1 - y0 + 1;
    r.getContext('2d').drawImage(c, x0, y0, r.width, r.height, 0, 0, r.width, r.height);
    return r;
  }

  entrada.addEventListener('change', async () => {
    const archivos = [...entrada.files].filter(f => /^image\//.test(f.type));
    if (!archivos.length) return;
    const lienzos = [];
    for (const f of archivos) {
      try { lienzos.push(lienzo(await cargarImg(await leer(f)))); } catch (e) {}
    }
    const opacas = lienzos.filter(c => !conTransparencia(c));
    const sinFondo = opacas.length > 0 &&
      confirm('¿Quitar el fondo automáticamente?\n\nAceptar: si el fondo es liso o degradado. Si la camiseta tiene zonas del mismo color que el fondo, puede salir mal (la puedes borrar manteniéndola pulsada).\nCancelar: dejarla tal cual.');
    let ultima = null;
    for (const c0 of lienzos) {
      const transp = conTransparencia(c0);
      const c = (!transp && sinFondo) ? quitarFondo(c0) : c0;
      const png = transp || (!transp && sinFondo);
      const it = { id: 'u' + Date.now() + Math.random().toString(36).slice(2, 6), t: Date.now(),
                   src: png ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.9) };
      propias.push(it);
      guardarPropia(it);
      ultima = it;
    }
    render();
    if (ultima) {
      elegir(ultima.id);
      cerrarPronto();
      const b = carrusel.querySelector('button[data-id="' + ultima.id + '"]');
      if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' });
    }
  });

  // ---------- Inicio ----------
  render();
  cargarPropias().then(l => {
    propias = l;
    render();
    if (actual && todas().some(c => c.id === actual)) ponerCamiseta(todas().find(c => c.id === actual));
    else actual = null;
    marcar();
  });
  if (actual && DEFECTO.some(c => c.id === actual)) ponerCamiseta(DEFECTO.find(c => c.id === actual));

  window.camisetas = { elegir, lista: todas };
})();
