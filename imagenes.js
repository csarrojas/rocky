// ===== IMÁGENES: "muéstrame una imagen de una célula" =====
// Archivo independiente. Busca en Wikipedia (gratis, sin clave), muestra la imagen principal del artículo
// en una tarjeta con su crédito, y Rocky lee en voz alta la primera frase de la descripción.
//
// Por voz (cuando está atento):
//   "muéstrame una imagen de una célula"  ·  "quiero ver una foto de un dinosaurio rex"
//   "otra imagen" / "siguiente" / "anterior"  ·  "cierra la imagen"
// También hay un botón "🖼 imágenes" en el panel (sección Curiosidades) para escribir lo que quieres ver.
(() => {
  const LEER_DESCRIPCION = true;               // Rocky dice la primera frase de la descripción
  const SEG_AUTOCIERRE = 60;                   // la tarjeta se cierra sola
  const MAX_IMAGENES = 12;
  const BLOQUEADAS = /porn|sexo|sexual|desnud|erotic|xxx|genital|\bpene\b|vagina|\bgore\b|asesinat|suicid|droga|cocaina|heroina/;
  const ICONOS = /^(?:File:|Archivo:)?(?:Commons-logo|Wiki|Question_book|Ambox|Edit-clear|Padlock|Flag_of|Symbol|Increase|Decrease|Portal|Nuvola|Crystal|OOjs|Folder|Cscr|P_vip|Wikiquote|Wikisource|Wikispecies|Wiktionary|Wikinews|Wikibooks|Wikiversity|Disambig|Searchtool|Stub|Loudspeaker|Speaker|Gnome|Information_icon|Mergefrom|Mergeto|Lock-|Semi-protection|Star_empty|Star_full|Blue_pencil|Crystal_Clear|Cc-|Gray_|Red_x|Green_tick|Yes_check|X_mark|Tango)/i;

  const oyoSinImagenes = oyo;

  // ---------- Utilidades ----------
  const CON = 'áéíóúüñÁÉÍÓÚÜÑ', SIN = 'aeiouunAEIOUUN';
  const plegar = s => s.replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, c => SIN[CON.indexOf(c)]).toLowerCase();
  const norm = s => plegar(s).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const enc = encodeURIComponent;

  async function pedir(url) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 9000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) throw new Error('http ' + r.status);
      return await r.json();
    } finally { clearTimeout(t); }
  }

  // ---------- Buscar en Wikipedia ----------
  const cache = new Map();
  async function buscarArticulo(q, lang) {
    const url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1' +
      '&generator=search&gsrlimit=4&gsrsearch=' + enc(q) +
      '&prop=pageimages|extracts|images&piprop=thumbnail|name&pithumbsize=900&exintro=1&explaintext=1&exsentences=3&imlimit=60';
    const d = await pedir(url);
    const paginas = Object.values((d.query && d.query.pages) || {}).sort((a, b) => (a.index || 99) - (b.index || 99));
    const p = paginas.find(x => x.thumbnail && x.thumbnail.source);
    if (!p) return null;
    return {
      lang,
      titulo: p.title,
      extracto: (p.extract || '').trim(),
      principal: p.thumbnail.source,
      archivoPrincipal: p.pageimage || '',
      archivos: (p.images || []).map(i => i.title).filter(t => !ICONOS.test(t) && !/\.(ogg|oga|webm|ogv|mp3|wav|pdf|tif|tiff|djvu)$/i.test(t)),
    };
  }
  async function buscar(q) {
    if (cache.has(q)) return cache.get(q);
    let r = null;
    try { r = await buscarArticulo(q, 'es'); } catch (e) {}
    if (!r) { try { r = await buscarArticulo(q, 'en'); } catch (e) {} }
    if (r) cache.set(q, r);
    return r;
  }
  async function cargarMas(r) {                // otras imágenes del mismo artículo
    if (r.masCargadas) return;
    r.masCargadas = true;
    const titulos = r.archivos.filter(t => t.replace(/^(File|Archivo):/i, '').replace(/ /g, '_') !== (r.archivoPrincipal || '').replace(/ /g, '_')).slice(0, 20);
    if (!titulos.length) return;
    const url = 'https://' + r.lang + '.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo' +
      '&iiprop=url|size|mime|extmetadata&iiurlwidth=900&titles=' + enc(titulos.join('|'));
    try {
      const d = await pedir(url);
      Object.values((d.query && d.query.pages) || {}).forEach(p => {
        const ii = p.imageinfo && p.imageinfo[0];
        if (!ii || !/^image\/(jpeg|png|webp|svg\+xml)$/.test(ii.mime || '')) return;
        if ((ii.width || 0) < 250 || (ii.height || 0) < 150) return;
        const md = ii.extmetadata || {};
        const autor = md.Artist && md.Artist.value ? md.Artist.value.replace(/<[^>]+>/g, '').trim().slice(0, 60) : '';
        r.extras = r.extras || [];
        if (r.extras.length < MAX_IMAGENES) r.extras.push({ src: ii.thumburl || ii.url, credito: (autor || 'Wikimedia Commons') });
      });
    } catch (e) {}
  }

  // ---------- Tarjeta en pantalla ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #imgCaja{position:fixed;z-index:43;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));translate:-50% 110%;
      width:min(94vw,520px);max-height:50dvh;box-sizing:border-box;padding:8px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.86);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s;
      display:flex;flex-direction:column;gap:6px}
    #imgCaja.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #imgCaja .vis{position:relative;flex:1;min-height:0;display:flex;align-items:center;justify-content:center;
      background:rgba(255,255,255,.04);border-radius:10px;overflow:hidden}
    #imgCaja img{max-width:100%;max-height:calc(50dvh - 110px);object-fit:contain;display:block;background:#fff;border-radius:6px}
    #imgCaja .tit{font-size:14px}
    #imgCaja .cre{font-size:10.5px;opacity:.6;font-weight:500;overflow-wrap:anywhere}
    #imgCaja .desc{font-size:11.5px;opacity:.85;font-weight:500;line-height:1.3;max-height:3.9em;overflow:hidden}
    #imgCaja .bt{display:flex;gap:6px;align-items:center}
    #imgCaja .bt span{flex:1;text-align:center;font-size:11px;opacity:.7}
    #imgCaja button{font:600 13px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.75);
      border:1px solid rgba(29,58,82,.9);border-radius:999px;padding:6px 12px}
    #imgCaja button:active{background:rgba(18,64,92,.9)}
  `;
  document.head.appendChild(estilo);

  const caja = document.createElement('div');
  caja.id = 'imgCaja';
  caja.innerHTML = '<div class="vis"><img alt=""></div><div class="tit"></div><div class="desc"></div><div class="cre"></div>' +
    '<div class="bt"><button type="button" data-a="ant">◀</button><span></span><button type="button" data-a="sig">▶</button><button type="button" data-a="x">✕</button></div>';
  document.body.appendChild(caja);
  const el = s => caja.querySelector(s);
  const imgEl = el('img'), titEl = el('.tit'), descEl = el('.desc'), creEl = el('.cre'), cuentaEl = el('.bt span');

  let art = null, indice = 0, tCierre = null, abierta = false;
  const lista = () => art ? [{ src: art.principal, credito: 'Wikipedia' }].concat(art.extras || []) : [];

  function programarCierre() {
    clearTimeout(tCierre);
    tCierre = setTimeout(cerrar, SEG_AUTOCIERRE * 1000);
  }
  function pintar() {
    const l = lista();
    if (!l.length) return;
    indice = (indice + l.length) % l.length;
    const it = l[indice];
    imgEl.onerror = () => { if (l.length > 1) { (art.extras || []).splice(Math.max(0, indice - 1), 1); indice = 0; pintar(); } };
    imgEl.src = it.src;
    titEl.textContent = art.titulo;
    descEl.textContent = indice === 0 ? art.extracto.replace(/\s+/g, ' ').slice(0, 200) : '';
    descEl.style.display = indice === 0 ? '' : 'none';
    creEl.textContent = 'Imagen: ' + it.credito + ' · ' + (art.lang === 'es' ? 'es' : 'en') + '.wikipedia.org';
    cuentaEl.textContent = l.length > 1 ? (indice + 1) + ' / ' + l.length : '';
    programarCierre();
  }
  function cerrar() {
    abierta = false;
    caja.classList.remove('on');
    clearTimeout(tCierre);
  }
  async function siguiente(paso) {
    if (!art) return false;
    if (!art.masCargadas) await cargarMas(art);
    const l = lista();
    if (l.length < 2) return false;
    indice += paso;
    pintar();
    return true;
  }
  caja.addEventListener('click', async ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'x') cerrar();
    else if (b.dataset.a === 'sig') siguiente(1);
    else if (b.dataset.a === 'ant') siguiente(-1);
  });
  document.addEventListener('click', ev => { if (abierta && !ev.target.closest('#imgCaja')) cerrar(); });

  // ---------- Mostrar ----------
  const primeraFrase = t => {
    const limpio = t.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
    const m = limpio.match(/^.{20,260}?[.!?](?=\s|$)/);
    return (m ? m[0] : limpio.slice(0, 200)).trim();
  };
  let ocupado = false;
  async function mostrar(q) {
    q = q.trim();
    if (!q || ocupado) return;
    if (BLOQUEADAS.test(norm(q))) { try { set('tristeza'); } catch (e) {} hablar('Esa imagen no la puedo mostrar aquí.'); return; }
    ocupado = true;
    try { set('intriga'); atender(); } catch (e) {}
    let r = null;
    try { r = await buscar(q); } catch (e) {}
    ocupado = false;
    if (!r) {
      try { set('tristeza'); } catch (e) {}
      hablar('No encontré una imagen de ' + q + '.', () => setTimeout(() => { try { if (emo === 'tristeza') set('neutral'); } catch (e) {} }, 800));
      return;
    }
    art = r; indice = 0;
    abierta = true;
    pintar();
    caja.classList.add('on');
    try { set('alegria'); atender(); } catch (e) {}
    const frase = 'Aquí tienes ' + r.titulo + '.' + (LEER_DESCRIPCION && r.extracto ? ' ' + primeraFrase(r.extracto) : '');
    hablar(frase, () => {
      try { atender(); } catch (e) {}
      setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800);
    });
  }

  // ---------- Voz ----------
  const VERBOS = '(?:muestrame|ensename|muestra|ensena|quiero ver|dejame ver|busca|buscame|dame|ver|pon|ponme|abre)';
  const COSAS = '(?:imagenes|imagen|fotografias|fotografia|fotos|foto|dibujos|dibujo|ilustraciones|ilustracion|diagramas|diagrama|esquemas|esquema)';
  const RX_PEDIR = new RegExp('\\b' + VERBOS + '\\b.*?\\b' + COSAS + '\\s+(?:de|del)\\s+(.+)$');
  function consultaDe(texto) {                 // saca "una célula" de "muéstrame una imagen de una célula", conservando las tildes
    const f = plegar(texto).replace(/[¿?¡!.,;:]/g, ' ');
    const m = RX_PEDIR.exec(f);
    if (!m) return null;
    if (/\b(selfie|tomame|hazme|sacame)\b/.test(f)) return null;
    const ini = m.index + m[0].length - m[1].length;
    let q = texto.slice(ini).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    q = q.replace(/^(?:una?|el|la|los|las|unos|unas)\s+/i, '').replace(/\s+por favor$/i, '').trim();
    return q.slice(0, 80);
  }

  oyo = function (texto) {
    try {
      if (atento) {
        const t = norm(texto);
        if (abierta) {
          if (/\b(otra|siguiente|mas)\b.*\b(imagen|foto)\b|^(otra|siguiente)$/.test(t)) {
            siguiente(1).then(ok => { if (!ok) hablar('No tengo más imágenes de eso.'); });
            try { atender(); } catch (e) {}
            return;
          }
          if (/\b(anterior)\b.*\b(imagen|foto)\b|^anterior$/.test(t)) { siguiente(-1); try { atender(); } catch (e) {} return; }
          if (/\b(cierra|cerrar|quita|quitar|oculta|ocultar|guarda)\b.*\b(imagen|foto|tarjeta)\b|\bya la vi\b|\bya la vimos\b/.test(t)) { cerrar(); try { atender(); } catch (e) {} return; }
        }
        const q = consultaDe(texto);
        if (q) { mostrar(q); return; }
      }
    } catch (e) { console.error('imagenes.js:', e); }
    oyoSinImagenes(texto);
  };

  // ---------- Botón del panel ----------
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Curiosidades', '🖼 imágenes', () => {
      const q = window.prompt('¿Qué imagen quieres ver? (por ejemplo: una célula)');
      if (q) mostrar(q);
    });
  }

  window.imagenes = { mostrar, cerrar };
})();
