// ===== MÚSICA: "reprodúceme una canción de Bruno Mars" =====
// Archivo independiente. Busca en el catálogo público de iTunes (gratis, sin clave) y reproduce el FRAGMENTO
// DE 30 SEGUNDOS que Apple ofrece, con la portada, el título y un botón para abrir la canción completa en YouTube.
// (Las canciones completas de artistas no se pueden reproducir gratis dentro de una página; por eso el botón.)
//
// Por voz (cuando está atento):
//   "reprodúceme una canción de Bruno Mars"  ·  "ponme música de Shakira"  ·  "ponme la canción Uptown Funk de Bruno Mars"
//   "ponme música relajante" / "clásica" / "para dormir" / "infantil" / "para bailar"
//   Al terminar el fragmento: "otra canción" · "gracias" (la cierra)
// También hay un botón "🎵 música" en el panel (sección Relax) para escribir lo que quieres escuchar.
// Mientras suena, el micrófono se pausa (para no oír la música); para parar, toca ⏹ en la tarjeta.
(() => {
  const PAIS = 'us';                           // tienda de iTunes donde se busca (la de EE. UU. tiene el catálogo más amplio)
  const RETRASO_ARRANQUE_MS = 900;             // espera a que voz.js reabra el micrófono, para volver a pausarlo
  const oyoSinMusica = oyo;

  // ---------- Utilidades ----------
  const CON = 'áéíóúüñÁÉÍÓÚÜÑ', SIN = 'aeiouunAEIOUUN';
  const plegar = s => s.replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, c => SIN[CON.indexOf(c)]).toLowerCase();
  const norm = s => plegar(s).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- Búsqueda en iTunes (JSONP, el método oficial para páginas web) ----------
  const cache = new Map();
  function itunes(term) {
    return new Promise((res, rej) => {
      const cb = '__itunes' + Date.now() + Math.floor(Math.random() * 1e4);
      const s = document.createElement('script');
      let to;
      const fin = (ok, v) => { clearTimeout(to); try { delete window[cb]; } catch (e) { window[cb] = undefined; } s.remove(); ok ? res(v) : rej(v); };
      to = setTimeout(() => fin(false, new Error('tiempo agotado')), 9000);
      window[cb] = d => fin(true, d);
      s.onerror = () => fin(false, new Error('sin conexión'));
      s.src = 'https://itunes.apple.com/search?media=music&entity=song&limit=25&country=' + PAIS + '&term=' + encodeURIComponent(term) + '&callback=' + cb;
      document.head.appendChild(s);
    });
  }
  async function buscar(term) {
    if (cache.has(term)) return cache.get(term);
    const d = await itunes(term);
    const vistos = new Set();
    const lista = (d.results || []).filter(r => r.previewUrl && r.trackName && !vistos.has(plegar(r.trackName + r.artistName)) && vistos.add(plegar(r.trackName + r.artistName)));
    cache.set(term, lista);
    return lista;
  }

  // ---------- Tarjeta ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #musCaja{position:fixed;z-index:43;left:50%;bottom:calc(64px + env(safe-area-inset-bottom,0px));translate:-50% 160%;
      width:min(72vw,400px);box-sizing:border-box;padding:8px 10px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.88);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s}
    #musCaja.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #musCaja .fila{display:flex;gap:10px;align-items:center}
    #musCaja img{width:56px;height:56px;border-radius:10px;object-fit:cover;background:#12202f;flex:none}
    #musCaja .info{flex:1;min-width:0}
    #musCaja .tit{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #musCaja .art{font-size:12px;opacity:.75;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    #musCaja .barra{height:3px;border-radius:2px;background:rgba(255,255,255,.12);margin-top:6px;overflow:hidden}
    #musCaja .barra i{display:block;height:100%;width:0;background:#6af4ff}
    #musCaja .bt{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap;align-items:center}
    #musCaja .nota{font-size:10px;opacity:.5;font-weight:500;margin-left:auto}
    #musCaja button,#musCaja a.yt{font:600 12px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.75);text-decoration:none;
      border:1px solid rgba(29,58,82,.9);border-radius:999px;padding:6px 11px}
    #musCaja button:active,#musCaja a.yt:active{background:rgba(18,64,92,.9)}
    #musCaja.enlace img,#musCaja.enlace .barra,#musCaja.enlace [data-a=play],#musCaja.enlace [data-a=otra],#musCaja.enlace [data-a=stop]{display:none}
    #musCaja .x{position:absolute;top:6px;right:8px;padding:3px 9px}
    #musCaja .info{padding-right:30px}
  `;
  document.head.appendChild(estilo);

  const caja = document.createElement('div');
  caja.id = 'musCaja';
  caja.innerHTML = '<button type="button" class="x" data-a="x" aria-label="Cerrar">✕</button><div class="fila"><img alt=""><div class="info"><div class="tit"></div><div class="art"></div><div class="barra"><i></i></div></div></div>' +
    '<div class="bt"><button type="button" data-a="play">▶</button><button type="button" data-a="stop">⏹</button><button type="button" data-a="otra">⏭ otra</button>' +
    '<a class="yt" target="_blank" rel="noopener">▶ completa en YouTube</a><span class="nota">Vista previa de 30 s · Apple</span></div>';
  document.body.appendChild(caja);
  const q = s => caja.querySelector(s);
  const portada = q('img'), titEl = q('.tit'), artEl = q('.art'), barra = q('.barra i'), ytEl = q('a.yt'), playEl = q('[data-a=play]'), notaEl = q('.nota');

  // ---------- Reproducción ----------
  const audio = new Audio();
  audio.preload = 'auto';
  let cola = [], puntero = -1, pista = null, sonando = false, tema = '', etapa = null, tEspera = null, ticket = 0;
  const tocadas = new Set();

  // Mientras suena, el micrófono queda pausado (si no, Rocky se "oiría" la música)
  function pausarMic(si) {
    try {
      if (si) { pausaMic = true; if (rec && micOn) rec.abort(); }
      else { pausaMic = false; vigilarMic(); }
    } catch (e) {}
  }
  setInterval(() => { if (sonando) { try { pausaMic = true; } catch (e) {} } }, 200);

  function pintarPista() {
    caja.classList.remove('enlace');
    notaEl.textContent = 'Vista previa de 30 s · Apple';
    portada.src = (pista.artworkUrl100 || '').replace('100x100', '300x300');
    titEl.textContent = pista.trackName;
    artEl.textContent = pista.artistName + (pista.collectionName ? ' · ' + pista.collectionName : '');
    ytEl.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(pista.trackName + ' ' + pista.artistName);
    barra.style.width = '0';
    caja.classList.add('on');
  }
  audio.ontimeupdate = () => { if (audio.duration) barra.style.width = (100 * audio.currentTime / audio.duration) + '%'; };
  audio.onplay = () => { playEl.textContent = '⏸'; };
  audio.onpause = () => { playEl.textContent = '▶'; };
  audio.onerror = () => { if (sonando) { terminarSonido(); hablar('No pude reproducir esa canción.'); } };
  audio.onended = () => {
    terminarSonido();
    if (!pista) return;
    try { set('alegria'); atender(); } catch (e) {}
    setTimeout(() => {
      if (!pista) return;
      hablar('Eso fue un fragmento. ¿Quieres otra canción, o la completa en YouTube? Toca el botón de abajo.', () => {
        try { atender(); } catch (e) {}
        etapa = 'despues';
        clearTimeout(tEspera);
        tEspera = setTimeout(() => { etapa = null; cerrarTarjeta(); }, 40000);
        setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800);
      });
    }, 800);
  };

  function terminarSonido() {
    sonando = false;
    pausarMic(false);
  }
  function cerrarTarjeta() {
    caja.classList.remove('on');
    pista = null;
  }
  function detener(cerrar) {
    ticket++;
    try { audio.pause(); } catch (e) {}
    if (sonando) terminarSonido();
    etapa = null; clearTimeout(tEspera);
    if (cerrar) { cerrarTarjeta(); try { if (emo === 'alegria') set('neutral'); } catch (e) {} }
  }

  function iniciar() {
    if (!pista) return;
    pintarPista();
    tocadas.add(pista.trackId);
    audio.src = pista.previewUrl;
    sonando = true;
    pausarMic(true);
    try { set('alegria'); } catch (e) {}
    const p = audio.play();
    if (p && p.catch) p.catch(() => {            // el navegador pidió un toque para reproducir: se queda la tarjeta con ▶
      sonando = false; pausarMic(false);
    });
  }

  // Si no se puede reproducir aquí (no hay vista previa, falló la conexión...) o se pide "en YouTube": solo el enlace
  let tEnlace = null;
  function tarjetaEnlace(consulta, frase) {
    detener(false);
    pista = null;
    caja.classList.add('enlace');
    titEl.textContent = consulta;
    artEl.textContent = 'Toca el botón para escucharla en YouTube';
    ytEl.href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(consulta);
    notaEl.textContent = 'Enlace a YouTube';
    caja.classList.add('on');
    clearTimeout(tEnlace);
    tEnlace = setTimeout(() => { if (!pista) cerrarTarjeta(); }, 60000);
    try { set('alegria'); atender(); } catch (e) {}
    hablar(frase, () => { try { atender(); } catch (e) {} setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800); });
  }

  function reproducirActual() {
    const mio = ++ticket;
    hablar('Te pongo ' + pista.trackName + ', de ' + pista.artistName + '.', () => setTimeout(() => { if (mio === ticket) iniciar(); }, RETRASO_ARRANQUE_MS));
  }

  async function tocar(consulta, aleatorio) {
    consulta = consulta.trim();
    if (!consulta) return;
    detener(false);
    try { set('intriga'); atender(); } catch (e) {}
    let lista = [];
    try { lista = await buscar(consulta); } catch (e) {}
    if (!lista.length) {
      tarjetaEnlace(consulta, 'No pude reproducirla aquí, pero te dejé el enlace a YouTube. Toca el botón.');
      return;
    }
    tema = consulta;
    cola = lista;
    const nuevas = lista.filter(x => !tocadas.has(x.trackId));
    const base = (nuevas.length ? nuevas : lista);
    const elegida = aleatorio ? base[Math.floor(Math.random() * Math.min(8, base.length))] : base[0];
    puntero = cola.indexOf(elegida);
    pista = elegida;
    reproducirActual();
  }
  function otra() {
    detener(false);
    if (!cola.length) { hablar('Dime qué quieres escuchar. Por ejemplo: ponme música de Shakira.'); return; }
    const nuevas = cola.filter(x => !tocadas.has(x.trackId));
    if (!nuevas.length) { hablar('Esas eran todas las que encontré de eso.'); cerrarTarjeta(); return; }
    pista = nuevas[0];
    puntero = cola.indexOf(pista);
    reproducirActual();
  }

  caja.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.a === 'stop' || b.dataset.a === 'x') detener(true);
    else if (b.dataset.a === 'otra') otra();
    else if (b.dataset.a === 'play') {
      if (audio.paused && pista) { sonando = true; pausarMic(true); audio.play().catch(() => {}); }
      else { audio.pause(); sonando = false; pausarMic(false); }
    }
  });
  document.addEventListener('click', ev => { if (caja.classList.contains('on') && !sonando && !ev.target.closest('#musCaja')) detener(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && sonando) { audio.pause(); terminarSonido(); } });

  // ---------- Voz ----------
  const ATAJOS = [
    [/\brelajante\b|\bpara relajar/, 'relaxing music'],
    [/\bpara dormir\b|\bde cuna\b/, 'sleep music'],
    [/\bclasica\b/, 'classical piano'],
    [/\binfantil(es)?\b|\bpara ninos\b/, 'canciones infantiles'],
    [/\bpara bailar\b|\bde fiesta\b|\bbailable\b/, 'dance hits'],
    [/\bjazz\b/, 'jazz'],
    [/\brock\b/, 'rock hits'],
    [/\bsalsa\b/, 'salsa hits'],
    [/\bcumbia\b/, 'cumbia hits'],
  ];
  const RX_VERBO = /\b(reproduceme|reproduce|reproducir|ponme|pon|ponga|toca|tocame|quiero escuchar|quiero oir|escuchar|dame|busca|buscame)\b/;
  const RX_NOMBRE = /\b(canciones|cancion|musica)\b/;

  function pedidoDeMusica(texto) {              // devuelve { consulta, aleatorio, soloEnlace } o null
    const f = plegar(texto).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    const mv = RX_VERBO.exec(f);
    if (!mv) return null;
    const yt = /\byoutube\b/.test(f);
    const reproduce = /\b(reproduceme|reproduce|reproducir)\b/.test(f);
    const m = RX_NOMBRE.exec(f);
    if (!m && !yt && !reproduce) return null;
    if (/\b(para|deten|detener|apaga|quita|silencio|pausa)\b.*\b(musica|cancion)\b/.test(f)) return null;
    if (/\b(otra|siguiente)\b/.test(f) && !/\bde\b/.test(f)) return null;
    let resto = m ? f.slice(m.index + m[0].length) : f.slice(mv.index + mv[0].length);
    resto = resto.replace(/\b(?:en|por|desde|con|a traves de)\s+youtube\b/g, ' ').replace(/\byoutube\b/g, ' ').replace(/\bpor favor\b/g, ' ').replace(/\s+/g, ' ').trim();
    if (!resto && !m && !yt) return null;
    for (const [rx, term] of ATAJOS) if (rx.test(resto) || rx.test(f)) return { consulta: term, aleatorio: true, soloEnlace: yt };
    const empiezaConDe = /^(?:de|del|de la)\s+/.test(resto);
    resto = resto.replace(/^(?:de|del|de la|la|el|una|un|que se llama|llamada|llamado|titulada)\s+/, '').replace(/\s+(?:de|del)\s+/g, ' ').trim();
    if (!resto) return { consulta: '', aleatorio: true, soloEnlace: yt };
    return { consulta: resto, aleatorio: empiezaConDe, soloEnlace: yt };
  }

  function procesarEtapa(texto) {
    const t = norm(texto);
    if (etapa === 'pedir') {
      etapa = null; clearTimeout(tEspera);
      if (/\b(nada|cancela|olvidalo|no)\b/.test(t) && t.split(' ').length <= 3) { hablar('Está bien.'); return; }
      const ped = pedidoDeMusica('ponme musica ' + texto);
      tocar(ped && ped.consulta ? ped.consulta : texto, !!(ped && ped.aleatorio));
      return;
    }
    if (etapa === 'despues') {
      if (/\b(otra|siguiente|si|dale|claro|mas|quiero otra)\b/.test(t)) { etapa = null; clearTimeout(tEspera); otra(); return; }
      if (/\b(completa|entera|youtube)\b/.test(t)) { hablar('Toca el botón de YouTube de la tarjeta.', () => { try { atender(); } catch (e) {} }); return; }
      etapa = null; clearTimeout(tEspera);
      if (/\b(no|gracias|ya|nada|basta|listo|cierra)\b/.test(t)) { cerrarTarjeta(); try { set('alegria'); } catch (e) {} hablar('¡Cuando quieras!', () => setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800)); return; }
      oyoSinMusica(texto);
    }
  }

  oyo = function (texto) {
    try {
      if (etapa && !hablando) { procesarEtapa(texto); return; }
      if (atento) {
        const t = norm(texto);
        if (/\b(para|deten|detener|detente|apaga|quita|cierra|pausa)\b.*\b(musica|cancion|reproductor)\b/.test(t)) { detener(true); return; }
        if (pista && /\b(otra|siguiente|cambia)\b.*\b(cancion|musica|tema)\b/.test(t)) { otra(); return; }
        const ped = pedidoDeMusica(texto);
        if (ped) {
          if (!ped.consulta) {
            etapa = 'pedir'; clearTimeout(tEspera);
            tEspera = setTimeout(() => { etapa = null; }, 30000);
            try { atender(); } catch (e) {}
            hablar('¿Qué quieres escuchar? Dime un artista o una canción.');
          } else if (ped.soloEnlace) tarjetaEnlace(ped.consulta, 'Aquí tienes el enlace para escucharla en YouTube. Toca el botón.');
          else tocar(ped.consulta, ped.aleatorio);
          return;
        }
      }
    } catch (e) { console.error('musica.js:', e); }
    oyoSinMusica(texto);
  };

  // ---------- Botón del panel ----------
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Relax', '🎵 música', () => {
      const s = window.prompt('¿Qué canción o artista quieres escuchar? (por ejemplo: Bruno Mars)');
      if (s) tocar(s, false);
    });
  }

  window.musica = { tocar, detener: () => detener(true), otra };
})();
