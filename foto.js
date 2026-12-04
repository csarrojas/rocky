// ===== Tomar foto: un ojo se entrecierra, el otro se vuelve cámara, cuenta 3-2-1 y "clic" =====
// Se carga al final, DESPUÉS de alarma.js (la última línea de scripts del index.html).
// Se activa con la voz ("toma una foto", "sácame una selfie"...) o con el botón 📷 de la barra.
{
  // ---------- Ajustes (puedes cambiarlos) ----------
  const CAMARA = 'user';              // 'user' = cámara frontal (selfie) | 'environment' = cámara trasera
  const OJO_CAMARA = 'r';             // 'r' = el ojo derecho se vuelve cámara | 'l' = el izquierdo
  const CUENTA = 3;                   // desde qué número empieza la cuenta regresiva
  const BEEP_CUENTA = true;           // un pitidito suave con cada número
  const VOLUMEN_OBTURADOR = 0.6;      // volumen del "clic" de la foto (0 a 1)
  const GUARDAR_AUTOMATICO = true;    // true = la foto se descarga sola al tomarla
  const PREVISTA_MS = 7000;           // cuánto tiempo se ve la foto después de tomarla
  const SOLO_SI_ATENTO = false;       // true = solo obedece después de decir "Hola"

  const hablarSi = (t, d) => { if (typeof hablar === 'function') hablar(t, d); else if (d) d(); };
  const dos = n => String(n).padStart(2, '0');
  const crearError = nombre => Object.assign(new Error(nombre), { name: nombre });

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* El ojo que apunta se entrecierra, como mirando por el visor */
    [data-e=foto] .eye{transition:transform .12s,opacity .5s,background .5s,box-shadow .4s,width .35s,height .35s,
      translate 1s ease-in-out,rotate 1s ease-in-out,border-radius .35s}
    [data-e=foto] .eye.guina{--tt:-44%;--bt:50%}
    #face.f-clic .eye.guina .lid{transition:transform .06s}

    /* El otro ojo se convierte en cámara */
    [data-e=foto] .eye.cam{background:transparent;box-shadow:none;overflow:visible}
    [data-e=foto] .eye.cam .lid{display:none}
    #face[data-e=foto] .eye.cam{--open:1}
    .camara{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;
      opacity:0;scale:.3;transition:opacity .5s,scale .7s cubic-bezier(.3,1.6,.5,1),rotate 1s ease-in-out}
    .camara svg{display:block;width:138%;height:auto;flex:none;overflow:visible}
    [data-e=foto] .camara{opacity:1;scale:1}
    #face.f-clic .camara{scale:.9;transition:scale .07s}
    .f-cuerpo{fill:var(--eye)}
    .f-led{animation:fLed 1s steps(1) infinite;animation-play-state:paused}
    [data-e=foto] .f-led{animation-play-state:running}
    #face.f-rapido .f-led{animation-duration:.22s}
    @keyframes fLed{0%{opacity:1}50%{opacity:.12}}
    .f-iris{transform-box:fill-box;transform-origin:50% 50%;animation:fEnfoca 2.4s ease-in-out infinite alternate;
      animation-play-state:paused}
    [data-e=foto] .f-iris{animation-play-state:running}
    @keyframes fEnfoca{from{transform:scale(.92)}to{transform:scale(1.06)}}
    .f-brillo{animation:fBrillo 3s ease-in-out infinite alternate;animation-play-state:paused}
    [data-e=foto] .f-brillo{animation-play-state:running}
    @keyframes fBrillo{from{opacity:.6}to{opacity:1}}

    /* Cuenta regresiva (debajo de los ojos) */
    #fotoNum{position:fixed;left:0;right:0;top:calc(50% + 19vmin);z-index:7;text-align:center;pointer-events:none;
      font:800 20vmin/1 system-ui,sans-serif;color:var(--eye);text-shadow:0 0 3vmin var(--eye);opacity:0}
    #fotoNum.pop{animation:fotoPop 1s ease-out forwards}
    @keyframes fotoPop{0%{opacity:0;transform:scale(1.7)}22%{opacity:1;transform:scale(1)}
      80%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.85)}}

    /* Destello blanco al disparar */
    #fotoFlash{position:fixed;inset:0;z-index:60;background:#fff;opacity:0;pointer-events:none}

    /* Vista de la foto recién tomada (esquina inferior izquierda) */
    #fotoVista{position:fixed;z-index:30;left:3vmin;bottom:calc(3vmin + env(safe-area-inset-bottom,0px));
      width:max(34vmin,140px);box-sizing:border-box;padding:1.6vmin 1.6vmin 0;background:#f4f7fa;border-radius:1vmin;
      box-shadow:0 1vmin 4vmin rgba(0,0,0,.6);rotate:-4deg;opacity:0;translate:0 6vmin;scale:.85;pointer-events:none;
      transition:opacity .35s,translate .5s cubic-bezier(.3,1.4,.5,1),scale .5s cubic-bezier(.3,1.4,.5,1)}
    #fotoVista.on{opacity:1;translate:0 0;scale:1;pointer-events:auto}
    #fotoVista img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover;background:#000;border-radius:.4vmin}
    #fotoVista .btns{display:flex;gap:1vmin;justify-content:center;padding:1.2vmin 0 1.4vmin}
    #fotoVista button{font:600 max(11px,2.2vmin) system-ui,sans-serif;color:#0b1624;background:#dbe7f0;border:0;
      border-radius:999px;padding:.8vmin 1.8vmin}
    #fotoVista button:active{background:#b9d2e3}
  `;
  document.head.appendChild(estilo);

  // ---------- Elementos ----------
  const ojoCam = document.querySelector('.eye.' + OJO_CAMARA);
  const ojoGuina = document.querySelector('.eye.' + (OJO_CAMARA === 'r' ? 'l' : 'r'));
  ojoCam.classList.add('cam');
  ojoGuina.classList.add('guina');

  const CAMARA_SVG = '<svg viewBox="0 0 120 100">' +
    '<defs><radialGradient id="fotoVidrio" cx="42%" cy="38%" r="70%"><stop offset="0" stop-color="#3aa6c8"/>' +
    '<stop offset=".45" stop-color="#0f3550"/><stop offset="1" stop-color="#04070d"/></radialGradient></defs>' +
    '<path class="f-cuerpo" d="M36 22 L44 9 Q46 6 50 6 L70 6 Q74 6 76 9 L84 22 Z"/>' +
    '<rect class="f-cuerpo" x="4" y="18" width="112" height="76" rx="15"/>' +
    '<rect x="92" y="9" width="15" height="9" rx="3.5" fill="#04070d" opacity=".4"/>' +
    '<rect x="13" y="26" width="20" height="9" rx="3" fill="#04070d" opacity=".28"/>' +
    '<circle class="f-led" cx="102" cy="34" r="4.6" fill="#ff4d4d"/>' +
    '<circle cx="60" cy="58" r="33" fill="#04070d"/>' +
    '<circle cx="60" cy="58" r="28" fill="#0e2536" stroke="#2b536d" stroke-width="2"/>' +
    '<g class="f-iris"><circle cx="60" cy="58" r="20" fill="url(#fotoVidrio)"/>' +
    '<circle cx="60" cy="58" r="11" fill="#04070d" opacity=".75"/></g>' +
    '<g class="f-brillo"><ellipse cx="50" cy="48" rx="6.5" ry="4" fill="#fff" opacity=".85" transform="rotate(-35 50 48)"/>' +
    '<circle cx="70" cy="68" r="2.6" fill="#fff" opacity=".6"/></g></svg>';
  const camaraEl = document.createElement('i');
  camaraEl.className = 'camara';
  camaraEl.innerHTML = CAMARA_SVG;
  ojoCam.insertBefore(camaraEl, ojoCam.firstChild);

  const numEl = document.createElement('div');
  numEl.id = 'fotoNum';
  document.body.appendChild(numEl);

  const flashEl = document.createElement('div');
  flashEl.id = 'fotoFlash';
  document.body.appendChild(flashEl);

  const vista = document.createElement('div');
  vista.id = 'fotoVista';
  vista.innerHTML = '<img alt="Foto tomada"><div class="btns"></div>';
  document.body.appendChild(vista);
  const vistaImg = vista.querySelector('img');
  const vistaBtns = vista.querySelector('.btns');

  // Video oculto: de aquí se toma la imagen de la cámara
  const video = document.createElement('video');
  video.muted = true;
  video.autoplay = true;
  video.playsInline = true;
  video.setAttribute('playsinline', '');
  video.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';
  document.body.appendChild(video);

  // ---------- Sonidos (sintetizados, igual que en sonidos.js) ----------
  const audio = () => (typeof audioListo === 'function' ? audioListo() : null);
  const marca = (retraso, dur) => { if (typeof marcarSonando === 'function') marcarSonando(retraso, dur); };

  // Pitidito de la cuenta regresiva
  const tono = function(f, dur, vol, retraso = 0){
    const c = audio();
    if (!c) return;
    const t = c.currentTime + retraso;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
    marca(retraso, dur);
  };

  // Ráfaga corta de ruido filtrado (el "tic" mecánico del obturador)
  const golpe = function(c, t, dur, tipo, freq, vol){
    const buf = c.createBuffer(1, Math.max(1, Math.ceil(c.sampleRate * dur)), c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const fuente = c.createBufferSource();
    fuente.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = tipo;
    f.frequency.value = freq;
    f.Q.value = 0.9;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    fuente.connect(f);
    f.connect(g);
    g.connect(c.destination);
    fuente.start(t);
  };

  // Golpecito grave (el cuerpo de la cámara)
  const thunk = function(c, t, f0, f1, dur, vol){
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  };

  // "Clic-clac" de una cámara
  const sonidoObturador = function(){
    const c = audio();
    if (!c) return;
    const t = c.currentTime + 0.01, v = VOLUMEN_OBTURADOR;
    golpe(c, t, 0.03, 'highpass', 2500, v * 0.9);          // clic: se abre
    thunk(c, t, 220, 70, 0.05, v * 0.6);
    golpe(c, t + 0.075, 0.05, 'bandpass', 1400, v);        // clac: se cierra
    thunk(c, t + 0.075, 150, 55, 0.09, v * 0.7);
    marca(0.01, 0.4);
  };

  // ---------- Cámara ----------
  let fotoActiva = false, fase = '', ficha = 0, stream = null;
  let tVida = null, tVista = null, urlFoto = null;

  const abrirCamara = async function(mio){
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw crearError('SinApi');
    const s = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: CAMARA, width: { ideal: 1920 }, height: { ideal: 1080 } },
      audio: false,
    });
    if (mio !== ficha) { s.getTracks().forEach(t => t.stop()); throw crearError('Cancelado'); }
    stream = s;
    video.srcObject = s;
    await video.play().catch(() => {});
    if (!video.videoWidth) {
      await new Promise(r => { video.addEventListener('loadedmetadata', r, { once: true }); setTimeout(r, 2500); });
    }
  };

  const detenerCamara = function(){
    if (stream) stream.getTracks().forEach(t => t.stop());   // se apaga la cámara (y su lucecita) siempre
    stream = null;
    video.srcObject = null;
  };

  // Toma la imagen en este mismo instante y la devuelve como archivo JPG
  const capturar = function(){
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return Promise.resolve(null);
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    cv.getContext('2d').drawImage(video, 0, 0, w, h);
    return new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));
  };

  // ---------- Efectos visuales ----------
  // Los ojos nunca se quedan quietos: pequeños movimientos al azar, como una cámara en la mano
  const vida = function(){
    clearTimeout(tVida);
    if (!fotoActiva) return;
    const r = a => (Math.random() * 2 - 1) * a;
    ojoCam.style.translate = r(0.9).toFixed(2) + 'vmin ' + r(0.7).toFixed(2) + 'vmin';
    camaraEl.style.rotate = r(1.6).toFixed(2) + 'deg';
    ojoGuina.style.translate = r(0.7).toFixed(2) + 'vmin ' + r(0.6).toFixed(2) + 'vmin';
    ojoGuina.style.rotate = r(2).toFixed(2) + 'deg';
    ojoGuina.style.setProperty('--tt', (-44 + r(3)).toFixed(1) + '%');   // el párpado ajusta, como enfocando
    ojoGuina.style.setProperty('--bt', (50 + r(3)).toFixed(1) + '%');
    tVida = setTimeout(vida, 500 + Math.random() * 700);
  };

  const numero = function(n){
    numEl.textContent = n;
    numEl.classList.remove('pop');
    void numEl.offsetWidth;            // reinicia la animación
    numEl.classList.add('pop');
  };

  const destello = function(){
    flashEl.style.transition = 'none';
    flashEl.style.opacity = '.85';
    void flashEl.offsetWidth;
    flashEl.style.transition = 'opacity .45s ease-out';
    flashEl.style.opacity = '0';
  };

  // Al disparar: el ojo que apunta se cierra de golpe y la cámara da un "clic"
  const clic = function(){
    clearTimeout(tVida);
    face.classList.add('f-clic');
    ojoGuina.style.setProperty('--tt', '-6%');
    ojoGuina.style.setProperty('--bt', '12%');
    setTimeout(() => face.classList.remove('f-clic'), 220);
  };

  // Deja todo como estaba (menos la cara, que cambia con set)
  const limpiar = function(){
    fotoActiva = false;
    fase = '';
    clearTimeout(tVida);
    detenerCamara();
    [ojoCam, ojoGuina].forEach(o => {
      o.style.translate = '';
      o.style.rotate = '';
      o.style.removeProperty('--tt');
      o.style.removeProperty('--bt');
    });
    camaraEl.style.rotate = '';
    face.classList.remove('f-clic', 'f-rapido');
    numEl.classList.remove('pop');
  };

  const abortar = function(volver){
    if (!fotoActiva) return;
    ficha++;
    limpiar();
    if (volver) set('neutral');
  };

  // ---------- La foto recién tomada ----------
  const descargar = function(blob, nombre){
    const u = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = u;
    a.download = nombre;
    a.addEventListener('click', e => e.stopPropagation());   // que no cuente como un toque en la pantalla
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 5000);
  };

  const cerrarVista = function(){
    clearTimeout(tVista);
    vista.classList.remove('on');
    const u = urlFoto;
    urlFoto = null;
    if (u) setTimeout(() => URL.revokeObjectURL(u), 600);
  };

  const mostrarVista = function(blob, nombre){
    cerrarVista();
    urlFoto = URL.createObjectURL(blob);
    vistaImg.src = urlFoto;
    vistaBtns.innerHTML = '';
    const boton = (texto, alClic) => {
      const b = document.createElement('button');
      b.textContent = texto;
      b.onclick = alClic;
      vistaBtns.appendChild(b);
    };
    const archivo = new File([blob], nombre, { type: 'image/jpeg' });
    if (!GUARDAR_AUTOMATICO) boton('💾 Guardar', () => descargar(blob, nombre));
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      boton('📤 Compartir', () => navigator.share({ files: [archivo], title: 'Foto' }).catch(() => {}));
    }
    boton('✕', cerrarVista);
    vista.classList.add('on');
    tVista = setTimeout(cerrarVista, PREVISTA_MS);
  };
  vista.addEventListener('click', e => {      // tocar la vista no cuenta como tocar la pantalla
    e.stopPropagation();
    if (vista.classList.contains('on')) { clearTimeout(tVista); tVista = setTimeout(cerrarVista, PREVISTA_MS); }
  });

  // ---------- Si algo sale mal ----------
  const fallo = function(e){
    console.warn('foto.js:', e);
    const msg = e.name === 'NotAllowedError' || e.name === 'SecurityError'
      ? 'No tengo permiso para usar la cámara. Actívala en los ajustes del navegador.'
      : e.name === 'NotFoundError' || e.name === 'OverconstrainedError'
        ? 'No encontré ninguna cámara.'
        : e.name === 'SinApi'
          ? 'La cámara solo funciona con una conexión segura.'
          : 'No pude tomar la foto.';
    limpiar();
    set('tristeza');
    hablarSi(msg, () => setTimeout(() => { if (emo === 'tristeza') set('neutral'); }, 800));
  };

  // ---------- La secuencia completa ----------
  const tomar = async function(){
    if (fotoActiva) return;
    while (typeof busy !== 'undefined' && busy) await wait(250);     // si está despertando, espera
    if (emo === 'dormir') await despertar();
    if (fotoActiva) return;

    const mio = ++ficha;
    fotoActiva = true;
    fase = 'preparando';
    bar.classList.remove('on');
    cerrarVista();

    const camP = abrirCamara(mio);      // se pide la cámara mientras los ojos se transforman
    camP.catch(() => {});               // el error se atiende más abajo
    set('foto');
    hablarSi('¡Claro! Sonríe.');
    vida();

    try {
      await Promise.all([wait(1500), camP]);
      if (mio !== ficha) return;

      fase = 'cuenta';
      for (let n = CUENTA; n >= 1; n--) {
        numero(n);
        face.classList.toggle('f-rapido', n === 1);                   // la lucecita se acelera al final
        if (BEEP_CUENTA) tono(n === 1 ? 1320 : 880, 0.09, 0.2);
        await wait(1000);
        if (mio !== ficha) return;
      }

      fase = 'disparo';
      const pendiente = capturar();                                    // la imagen se toma justo aquí
      clic();
      sonidoObturador();
      destello();
      detenerCamara();
      const blob = await pendiente;
      if (!blob) throw crearError('SinImagen');
      if (mio !== ficha) return;

      const d = new Date();
      const nombre = 'rostro-' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' +
        dos(d.getHours()) + dos(d.getMinutes()) + dos(d.getSeconds()) + '.jpg';
      await wait(450);
      if (mio !== ficha) return;
      mostrarVista(blob, nombre);
      if (GUARDAR_AUTOMATICO) descargar(blob, nombre);

      await wait(500);
      if (mio !== ficha) return;
      limpiar();                                                       // la cámara vuelve a ser un ojo
      set('alegria');
      hablarSi('¡Listo! Quedó genial.', () => setTimeout(() => { if (emo === 'alegria') set('neutral'); }, 600));
    } catch (e) {
      if (mio !== ficha) return;
      fallo(e);
    }
  };

  // ---------- Entender la orden por voz ----------
  const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  const VERBOS = 'toma|tomar|tomame|tomanos|tomale|saca|sacar|sacame|sacanos|sacale|hazme|haznos|haz|hacer|captura|capturar|dispara|disparar';
  const OBJETOS = 'foto|fotos|fotografia|fotografias|selfie|selfi|retrato';
  const reAccion = new RegExp('\\b(?:' + VERBOS + ')\\b(?:\\s+\\S+){0,4}?\\s+(?:' + OBJETOS + ')\\b');
  const reNegacion = new RegExp('\\b(?:no|nunca|ni)\\b(?:\\s+\\S+){0,2}?\\s+(?:' + VERBOS + ')\\b');
  const reCorto = /^(?:(?:por favor|quiero|quisiera|necesito|dame|me das|una|otra|nueva)\s+)*(?:foto|fotografia|selfie|selfi)(?:\s+por favor)?$/;

  const pideFoto = t => !reNegacion.test(t) && (reAccion.test(t) || reCorto.test(t));
  const pideCancelar = t => /\b(cancela|cancelar|cancelalo|cancelala|detente|detenla|alto|espera|para|parar|basta|no)\b/.test(t);

  const oyoSinFoto = oyo;
  oyo = function(texto){
    try {
      const t = normalizar(texto);
      if (fotoActiva) {                                  // mientras toma la foto solo atiende "cancela"
        if (pideCancelar(t)) { abortar(true); hablarSi('Está bien, no tomo la foto.'); }
        return;
      }
      if (pideFoto(t) && (!SOLO_SI_ATENTO || atento)) { tomar(); return; }
    } catch (e) { console.error(e); }
    oyoSinFoto(texto);
  };

  // ---------- Integración con el resto de la cara ----------
  // Si cambia la emoción por otro motivo (por ejemplo, suena una alarma), se cancela la foto
  const setSinFoto = set;
  set = function(e){
    if (fotoActiva && e !== 'foto') abortar(false);
    setSinFoto(e);
  };

  // Mientras toma la foto no parpadea (los ojos solo hacen su movimiento suave)
  const blinkSinFoto = blink;
  blink = function(){
    if (fotoActiva) return;
    blinkSinFoto();
  };

  // Tocar la pantalla durante la cuenta regresiva cancela la foto
  document.addEventListener('click', () => {
    if (fotoActiva && fase !== 'disparo') abortar(true);
  });

  // Botón en la barra (si se pulsa durante la cuenta, cancela)
  const btn = document.createElement('button');
  btn.textContent = '📷 foto';
  btn.onclick = ev => {
    ev.stopPropagation();
    fotoActiva ? abortar(true) : tomar();
  };
  bar.appendChild(btn);

  // Para usarlo desde otros archivos
  window.foto = { tomar, cancelar: () => abortar(true), activa: () => fotoActiva, entiende: t => pideFoto(normalizar(t)) };
}
