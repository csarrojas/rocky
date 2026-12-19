// ===== Tomar foto: un ojo se entrecierra, el otro se vuelve cámara, cuenta 3-2-1 y "clic" =====
// Se carga al final, DESPUÉS de alarma.js (la última línea de scripts del index.html).
// Se activa con la voz ("toma una foto", "sácame una selfie"...) o con el botón 📷 de la barra.
// Por voz también: "toma una foto sin filtro" (foto natural, sin embellecer).
// Después de la foto se abre un editor para elegir MARCO y EFECTO (requiere foto-adornos.js ANTES de este archivo).
// Por voz: "toma una foto sin adornos" (se salta el editor y guarda directo).
{
  // ---------- Ajustes (puedes cambiarlos) ----------
  const CAMARA = 'user';              // 'user' = cámara frontal (selfie) | 'environment' = cámara trasera
  const OJO_CAMARA = 'r';             // 'r' = el ojo derecho se vuelve cámara | 'l' = el izquierdo
  const CUENTA = 3;                   // desde qué número empieza la cuenta regresiva
  const BEEP_CUENTA = true;           // un pitidito suave con cada número
  const VOLUMEN_OBTURADOR = 0.6;      // volumen del "clic" de la foto (0 a 1)
  const FILTRO_BONITO = true;         // true = la foto sale con filtro embellecedor
  const INTENSIDAD_FILTRO = 0.85;     // 0 = casi nada ... 1 = muy marcado (efecto tipo "cámara de belleza")
  const GUARDAR_AUTOMATICO = true;    // true = la foto se descarga sola al tomarla (si el editor está activo, se guarda al pulsar "Guardar")
  const ADORNOS = true;               // true = después de la foto aparece el editor de marcos y efectos
  const LEYENDA = 'Rocky y yo';       // texto del marco Polaroid (se le agrega la fecha)
  const PREVISTA_MS = 9000;           // cuánto tiempo se ve la foto después de tomarla
  const SOLO_SI_ATENTO = false;       // true = solo obedece después de decir "Hola"

  const hablarSi = (t, d) => { if (typeof hablar === 'function') hablar(t, d); else if (d) d(); };
  const dos = n => String(n).padStart(2, '0');
  const crearError = nombre => Object.assign(new Error(nombre), { name: nombre });

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* Ojos en modo foto (el movimiento lo hace el código, cuadro a cuadro) */
    [data-e=foto] .eye{transition:transform .12s,opacity .5s,background .5s,box-shadow .4s,width .35s,height .35s,border-radius .35s}
    [data-e=foto] .eye.guina{--tt:-44%;--bt:50%}
    #face.f-parp .eye.guina .lid{transition:none}

    /* El otro ojo se convierte en cámara */
    [data-e=foto] .eye.cam{background:transparent;box-shadow:none;overflow:visible}
    [data-e=foto] .eye.cam .lid{display:none}
    #face[data-e=foto] .eye.cam{--open:1}
    .camara{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;
      opacity:0;scale:.2;transition:opacity .45s,scale .8s cubic-bezier(.3,1.7,.5,1)}
    .camara svg{display:block;width:146%;height:auto;flex:none;overflow:visible;transform-origin:50% 100%}
    [data-e=foto] .camara{opacity:1;scale:1}
    [data-e=foto] .camara svg{animation:fRespira 1.9s ease-in-out infinite}
    @keyframes fRespira{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.965)}}
    .camara.f-salto{animation:fSalto .38s ease-out}
    @keyframes fSalto{0%{transform:translateY(0) scale(1,1)}30%{transform:translateY(-7%) scale(.95,1.06)}
      62%{transform:translateY(0) scale(1.06,.93)}100%{transform:none}}
    #face.f-clic .camara{scale:.9;transition:scale .07s}
    #face.f-clic .f-boton{transform:translateY(4px)}
    .f-boton{transition:transform .05s}
    .f-cuerpo{fill:var(--eye)}
    .f-lente{transform-box:fill-box;transform-origin:50% 50%;transition:transform .08s}
    .camara.cierra .f-lente{transform:scaleY(.07)}
    .f-dil{transform-box:fill-box;transform-origin:50% 50%;transition:transform .35s}
    #face.f-rapido .f-dil{transform:scale(1.2)}
    .f-flash{fill:#04070d;opacity:.28}
    #face.f-rapido .f-flash{fill:#fff;opacity:1;animation:fFlash .22s steps(1) infinite}
    @keyframes fFlash{0%{opacity:1}50%{opacity:.25}}
    .f-led{animation:fLed 1s steps(1) infinite;animation-play-state:paused}
    [data-e=foto] .f-led{animation-play-state:running}
    #face.f-rapido .f-led{animation-duration:.22s}
    @keyframes fLed{0%{opacity:1}50%{opacity:.12}}
    .f-chispa{transform-box:fill-box;transform-origin:50% 50%;animation:fChispa 1.7s ease-in-out infinite;
      animation-play-state:paused;opacity:0}
    [data-e=foto] .f-chispa{animation-play-state:running}
    @keyframes fChispa{0%,100%{opacity:0;transform:scale(.2) rotate(0)}50%{opacity:1;transform:scale(1) rotate(35deg)}}

    /* Cuenta regresiva (debajo de los ojos) */
    #fotoNum{position:fixed;left:0;right:0;top:calc(50% + 19vmin);z-index:7;text-align:center;pointer-events:none;
      font:900 20vmin/1 ui-rounded,"Arial Rounded MT Bold","Nunito",system-ui,sans-serif;color:var(--eye);
      text-shadow:0 0 3vmin var(--eye),0 .8vmin 0 rgba(0,0,0,.35);opacity:0}
    #fotoNum.pop{animation:fotoPop 1s cubic-bezier(.2,1.5,.4,1) forwards}
    @keyframes fotoPop{0%{opacity:0;transform:scale(.3) rotate(-12deg)}22%{opacity:1;transform:scale(1.15) rotate(4deg)}
      34%{transform:scale(.97) rotate(-1deg)}44%{transform:scale(1) rotate(0)}
      82%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.8)}}
    #fotoNum::before{content:'';position:absolute;left:50%;top:50%;width:26vmin;height:26vmin;margin:-13vmin 0 0 -13vmin;
      border:.7vmin solid var(--eye);border-radius:50%;opacity:0}
    #fotoNum.pop::before{animation:fotoAro 1s ease-out}
    @keyframes fotoAro{0%{opacity:.8;transform:scale(.5)}100%{opacity:0;transform:scale(1.5)}}

    /* Destello blanco al disparar */
    #fotoFlash{position:fixed;inset:0;z-index:60;background:#fff;opacity:0;pointer-events:none}

    /* Vista de la foto recién tomada (esquina inferior izquierda) */
    #fotoVista{position:fixed;z-index:30;left:3vmin;bottom:calc(3vmin + env(safe-area-inset-bottom,0px));
      width:max(46vmin,180px);box-sizing:border-box;padding:1.6vmin 1.6vmin 0;background:#f4f7fa;border-radius:1vmin;
      box-shadow:0 1vmin 4vmin rgba(0,0,0,.6);rotate:-4deg;opacity:0;translate:0 6vmin;scale:.85;pointer-events:none;
      transition:opacity .35s,translate .5s cubic-bezier(.3,1.4,.5,1),scale .5s cubic-bezier(.3,1.4,.5,1)}
    #fotoVista.on{opacity:1;translate:0 0;scale:1;pointer-events:auto}
    #fotoVista .marco{position:relative}
    #fotoVista .etq{position:absolute;left:1vmin;top:1vmin;padding:.4vmin 1.4vmin;border-radius:999px;background:rgba(10,20,30,.72);
      color:#fff;font:600 max(10px,2vmin) system-ui,sans-serif;pointer-events:none}
    #fotoVista img{display:block;width:100%;height:auto;max-height:52vh;object-fit:contain;background:#000;border-radius:.4vmin}
    #fotoVista .btns{display:flex;flex-wrap:wrap;gap:1vmin;justify-content:center;padding:1.2vmin 0 1.4vmin}
    #fotoVista button{font:600 max(11px,2.2vmin) system-ui,sans-serif;color:#0b1624;background:#dbe7f0;border:0;
      border-radius:999px;padding:.8vmin 1.8vmin}
    #fotoVista button:active{background:#b9d2e3}

    /* Editor de marcos y efectos */
    #fotoEd{position:fixed;inset:0;z-index:70;display:none;background:rgba(8,12,22,.94);color:#fff;
      font:500 max(13px,2.2vmin) system-ui,sans-serif;padding:env(safe-area-inset-top,0) env(safe-area-inset-right,0) env(safe-area-inset-bottom,0) env(safe-area-inset-left,0)}
    #fotoEd.on{display:flex;gap:2vmin;padding:2vmin;box-sizing:border-box}
    #fotoEd .ed-lienzo{flex:1 1 55%;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1vmin}
    #fotoEd canvas{max-width:100%;max-height:calc(100% - 4vmin);object-fit:contain;border-radius:1vmin;touch-action:none;
      box-shadow:0 1vmin 4vmin rgba(0,0,0,.6);cursor:grab;background:#000}
    #fotoEd .ed-ayuda{font-size:max(11px,1.9vmin);opacity:.75;text-align:center}
    #fotoEd .ed-panel{flex:0 1 38%;min-width:0;overflow-y:auto;display:flex;flex-direction:column;gap:1.2vmin;justify-content:center}
    #fotoEd .ed-t{font-weight:700;opacity:.85;margin-top:.6vmin}
    #fotoEd .ed-fila{display:flex;flex-wrap:wrap;gap:1vmin}
    #fotoEd .chip{font:inherit;color:#fff;background:rgba(255,255,255,.12);border:2px solid transparent;border-radius:999px;padding:.9vmin 1.8vmin;white-space:nowrap}
    #fotoEd .chip[aria-pressed=true]{background:#ff7aa8;border-color:#fff;color:#2a0a18;font-weight:700}
    #fotoEd .ed-tam{display:flex;align-items:center;gap:1.4vmin}
    #fotoEd .ed-tam input{flex:1;accent-color:#ff7aa8}
    #fotoEd .ed-acc{display:flex;flex-wrap:wrap;gap:1vmin;margin-top:1vmin}
    #fotoEd .ed-acc button{font:inherit;font-weight:700;border:0;border-radius:999px;padding:1.2vmin 2.4vmin;color:#0b1624;background:#dbe7f0}
    #fotoEd .ed-acc .ok{background:#ff7aa8;color:#2a0a18}
    @media (orientation:portrait){#fotoEd.on{flex-direction:column}#fotoEd .ed-lienzo{flex:1 1 56%}#fotoEd .ed-panel{flex:1 1 44%;justify-content:flex-start}
      #fotoEd .chip{padding:1.1vmin 2vmin}}
  `;
  document.head.appendChild(estilo);

  // ---------- Elementos ----------
  const ojoCam = document.querySelector('.eye.' + OJO_CAMARA);
  const ojoGuina = document.querySelector('.eye.' + (OJO_CAMARA === 'r' ? 'l' : 'r'));
  ojoCam.classList.add('cam');
  ojoGuina.classList.add('guina');

  // Cámara redondita y simpática: el lente es un ojo (con pupila, brillos y parpadeo), mejillas y chispitas
  const estrella = (x, y, e, retraso) =>
    '<path class="f-chispa" style="animation-delay:' + retraso + 's" transform="translate(' + x + ' ' + y + ') scale(' + e + ')" ' +
    'd="M0-7 L2-2 L7 0 L2 2 L0 7 L-2 2 L-7 0 L-2-2Z" fill="#fff"/>';
  const CAMARA_SVG = '<svg viewBox="0 0 140 120">' +
    '<defs>' +
    '<radialGradient id="fotoVidrio" cx="50%" cy="62%" r="62%"><stop offset="0" stop-color="#9af3ff"/>' +
    '<stop offset=".5" stop-color="#2e9bc4"/><stop offset="1" stop-color="#0c3350"/></radialGradient>' +
    '<linearGradient id="fotoAro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4b7a95"/>' +
    '<stop offset="1" stop-color="#10283a"/></linearGradient>' +
    '</defs>' +
    '<rect class="f-cuerpo" x="20" y="4" width="46" height="30" rx="11"/>' +                       // visor
    '<rect x="96" y="12" width="30" height="10" rx="5" fill="#04070d" opacity=".3"/>' +             // base del botón
    '<rect class="f-boton" x="102" y="5" width="18" height="12" rx="6" fill="#ff7aa8"/>' +          // botón rosa
    '<rect class="f-cuerpo" x="4" y="20" width="132" height="96" rx="32"/>' +                       // cuerpo
    '<path d="M4 86 H136 Q136 116 104 116 H36 Q4 116 4 86Z" fill="#04070d" opacity=".12"/>' +      // sombra inferior
    '<path d="M22 40 Q70 25 118 40" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".5"/>' +
    '<rect class="f-flash" x="76" y="27" width="20" height="10" rx="5"/>' +                         // flash
    '<circle class="f-led" cx="126" cy="38" r="4.2" fill="#ff4d4d"/>' +
    '<ellipse cx="19" cy="94" rx="9.5" ry="6" fill="#ff7fa6" opacity=".65"/>' +                     // mejillas
    '<ellipse cx="121" cy="94" rx="9.5" ry="6" fill="#ff7fa6" opacity=".65"/>' +
    '<g class="f-lente">' +
    '<circle cx="70" cy="70" r="38" fill="#0a1a28"/>' +
    '<circle cx="70" cy="70" r="34" fill="url(#fotoAro)"/>' +
    '<circle cx="70" cy="70" r="28" fill="url(#fotoVidrio)"/>' +
    '<g class="f-pupila"><g class="f-dil">' +
    '<circle cx="70" cy="70" r="14.5" fill="#04070d"/>' +
    '<circle cx="64.5" cy="63.5" r="6" fill="#fff"/>' +                                              // brillo grande
    '<circle cx="76.5" cy="76" r="2.8" fill="#fff" opacity=".85"/>' +                                // brillo chico
    '</g></g></g>' +
    estrella(134, 12, 1, 0) + estrella(4, 34, .8, .6) + estrella(132, 108, .7, 1.1) +
    '</svg>';
  const camaraEl = document.createElement('i');
  camaraEl.className = 'camara';
  camaraEl.innerHTML = CAMARA_SVG;
  ojoCam.insertBefore(camaraEl, ojoCam.firstChild);
  const pupilaEl = camaraEl.querySelector('.f-pupila');

  const numEl = document.createElement('div');
  numEl.id = 'fotoNum';
  document.body.appendChild(numEl);

  const flashEl = document.createElement('div');
  flashEl.id = 'fotoFlash';
  document.body.appendChild(flashEl);

  const vista = document.createElement('div');
  vista.id = 'fotoVista';
  vista.innerHTML = '<div class="marco"><img alt="Foto tomada"><span class="etq"></span></div><div class="btns"></div>';
  document.body.appendChild(vista);
  const vistaImg = vista.querySelector('img');
  const vistaEtq = vista.querySelector('.etq');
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
  let raf = 0, tVista = null, urlFoto = null, urlOrig = null, verOriginal = false;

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

  // Toma la imagen en este mismo instante (devuelve un canvas, o null si no hay imagen)
  const capturar = function(){
    const w = video.videoWidth, h = video.videoHeight;
    if (!w || !h) return null;
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    cv.getContext('2d').drawImage(video, 0, 0, w, h);
    return cv;
  };
  const aBlob = cv => new Promise(r => cv.toBlob(r, 'image/jpeg', 0.92));

  // ---------- Filtro embellecedor ----------
  // Estilo "cámara de belleza": piel muy suave (sin borrar ojos, labios ni pelo), mucha más luz,
  // tono cálido y rosado, color vivo, brillo difuso ("glow") y detalles de ojos/labios más nítidos.
  const rampa = (x, a, b) => (x <= a ? 0 : x >= b ? 1 : (x - a) / (b - a));

  const desenfocar = function(cv, k){            // desenfoque rápido: reduce y vuelve a ampliar
    let w = cv.width, h = cv.height, src = cv;
    const objetivo = Math.max(8, Math.round(cv.width * k));
    while (w > objetivo) {
      const nw = Math.max(objetivo, Math.round(w / 2));
      const nh = Math.max(1, Math.round(h * nw / w));
      const c = document.createElement('canvas');
      c.width = nw;
      c.height = nh;
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(src, 0, 0, nw, nh);
      src = c; w = nw; h = nh;
    }
    const out = document.createElement('canvas');
    out.width = cv.width;
    out.height = cv.height;
    const o = out.getContext('2d');
    o.imageSmoothingQuality = 'high';
    o.drawImage(src, 0, 0, out.width, out.height);
    return out;
  };

  const embellecer = function(cv, fuerza = INTENSIDAD_FILTRO){
    const w = cv.width, h = cv.height, ctx = cv.getContext('2d');
    const f = Math.max(0, Math.min(1, fuerza));
    const suave = desenfocar(cv, 1 / 7);          // para alisar la piel
    const brillo = desenfocar(cv, 1 / 12);        // para el brillo difuso
    const A = ctx.getImageData(0, 0, w, h), a = A.data;
    const b = suave.getContext('2d').getImageData(0, 0, w, h).data;

    // curva de luz: levanta los tonos medios y un poco el contraste (tabla para ir rápido)
    const expo = 1 - 0.30 * f, cont = 1 + 0.07 * f;
    const luzT = new Float32Array(256);
    for (let v = 0; v < 256; v++) {
      const c = v + (255 * Math.pow(v / 255, expo) - v) * rampa(v, 18, 120);   // los negros (pupilas, cejas) no se lavan
      luzT[v] = Math.max(0, Math.min(255, (c - 128) * cont + 128 + 6 * f * rampa(v, 10, 90)));
    }
    const sat = 1 + 0.22 * f;
    const mezcla = 0.94 * f;                      // cuánto se alisa la piel

    for (let i = 0; i < a.length; i += 4) {
      const r0 = a[i], g0 = a[i + 1], b0 = a[i + 2];
      const br = b[i], bg = b[i + 1], bb = b[i + 2];
      // ¿es piel? (rango amplio de YCbCr, con bordes suaves)
      const cb = 128 - 0.168736 * r0 - 0.331264 * g0 + 0.5 * b0;
      const cr = 128 + 0.5 * r0 - 0.418688 * g0 - 0.081312 * b0;
      const piel = rampa(cb, 66, 82) * (1 - rampa(cb, 124, 138)) * rampa(cr, 126, 138) * (1 - rampa(cr, 172, 186));
      // ¿hay un borde? (ojos, cejas, labios, pelo: se conserva y hasta se realza)
      const dif = (Math.abs(r0 - br) + Math.abs(g0 - bg) + Math.abs(b0 - bb)) / 3;
      const plano = 1 - rampa(dif, 12, 46);
      const peso = mezcla * (0.45 + 0.55 * piel) * plano;
      let r = r0 + (br - r0) * peso;
      let g = g0 + (bg - g0) * peso;
      let bl = b0 + (bb - b0) * peso;
      const nitidez = 0.45 * f * rampa(dif, 22, 60);        // detalles más nítidos en los bordes
      r += (r0 - br) * nitidez;
      g += (g0 - bg) * nitidez;
      bl += (b0 - bb) * nitidez;
      // luz
      r = luzT[r < 0 ? 0 : r > 255 ? 255 : r | 0];
      g = luzT[g < 0 ? 0 : g > 255 ? 255 : g | 0];
      bl = luzT[bl < 0 ? 0 : bl > 255 ? 255 : bl | 0];
      // piel más luminosa y rosada, tono cálido general y color vivo
      const extra = 12 * piel * f;
      r += extra + 7 * f + 7 * piel * f;
      g += extra * 0.8 + 2 * f;
      bl += extra * 0.6 - 4 * f;
      const gris = 0.299 * r + 0.587 * g + 0.114 * bl;
      r = gris + (r - gris) * sat;
      g = gris + (g - gris) * sat;
      bl = gris + (bl - gris) * sat;
      a[i] = r < 0 ? 0 : r > 255 ? 255 : r;
      a[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      a[i + 2] = bl < 0 ? 0 : bl > 255 ? 255 : bl;
    }
    ctx.putImageData(A, 0, 0);
    // brillo difuso tipo "ensueño" y viñeteado leve
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.globalAlpha = 0.26 * f;
    ctx.drawImage(brillo, 0, 0);
    ctx.restore();
    const gr = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.max(w, h) * 0.75);
    gr.addColorStop(0, 'rgba(0,0,0,0)');
    gr.addColorStop(1, 'rgba(40,0,20,' + (0.26 * f).toFixed(3) + ')');
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, w, h);
    return cv;
  };

  // ---------- Vida: los ojos nunca se quedan quietos ----------
  // Cada ojo "salta" de vez en cuando a un nuevo punto (como los ojos de verdad), tiembla muy poquito,
  // respira, y el lente de la cámara mira alrededor y parpadea.
  const nuevoEstado = () => ({
    cam: { x: 0, y: 0, tx: 0, ty: 0, sig: 0 }, gui: { x: 0, y: 0, tx: 0, ty: 0, sig: 0 },
    pup: { x: 0, y: 0, tx: 0, ty: 0, sig: 0 }, fuerza: 0, cierre: 0, aprieta: 0, sigParp: 0, inicio: 0,
  });
  let est = nuevoEstado();

  const resorte = function(o, ms, amp, min, rango, k){
    if (ms > o.sig) {
      o.tx = (Math.random() * 2 - 1) * amp;
      o.ty = (Math.random() * 2 - 1) * amp * 0.8;
      o.sig = ms + min + Math.random() * rango;
    }
    o.x += (o.tx - o.x) * k;
    o.y += (o.ty - o.y) * k;
  };

  const vida = function(ms){
    if (!fotoActiva) return;
    if (!est.inicio) { est.inicio = ms; est.sigParp = ms + 1500; }
    const t = ms / 1000, n = v => v.toFixed(2);
    resorte(est.cam, ms, 1.1, 700, 1100, 0.09);
    resorte(est.gui, ms, 0.9, 800, 1200, 0.08);
    resorte(est.pup, ms, 4.5, 450, 1300, 0.25);

    // ojo-cámara: se mueve, respira y se inclina como si la sostuvieran
    ojoCam.style.translate = n(est.cam.x + 0.22 * Math.sin(t * 2.3)) + 'vmin ' + n(est.cam.y + 0.2 * Math.sin(t * 1.9 + 1)) + 'vmin';
    ojoCam.style.scale = n(1 + 0.012 * Math.sin(t * 1.7));
    camaraEl.style.rotate = n(1.6 * Math.sin(t * 0.9) + 0.8 * Math.sin(t * 2.1 + 2) + est.cam.x * 0.9) + 'deg';
    pupilaEl.style.transform = 'translate(' + n(est.pup.x) + 'px,' + n(est.pup.y) + 'px)';

    // ojo que apunta
    ojoGuina.style.translate = n(est.gui.x + 0.18 * Math.sin(t * 2.1 + 3)) + 'vmin ' + n(est.gui.y + 0.16 * Math.sin(t * 1.7)) + 'vmin';
    ojoGuina.style.rotate = n(1.4 * Math.sin(t * 1.1 + 0.5) + est.gui.x * 1.2) + 'deg';
    ojoGuina.style.scale = n(1 + 0.015 * Math.sin(t * 1.4 + 1));

    // el párpado "enfoca": se aprieta más al final de la cuenta, con cada parpadeo de la cámara y al disparar
    if (ms - est.inicio > 650) {
      face.classList.add('f-parp');
      est.fuerza += ((face.classList.contains('f-rapido') ? 4 : 0) - est.fuerza) * 0.08;
      est.aprieta *= 0.9;
      est.cierre *= 0.86;
      const tt = -44 + 2.5 * Math.sin(t * 1.3) - est.fuerza - 5 * est.aprieta;
      const bt = 50 + 2.5 * Math.sin(t * 1.1 + 1) + est.fuerza + 5 * est.aprieta;
      ojoGuina.style.setProperty('--tt', n(tt + (-8 - tt) * est.cierre) + '%');
      ojoGuina.style.setProperty('--bt', n(bt + (14 - bt) * est.cierre) + '%');
    }

    // el lente de la cámara parpadea (a veces dos veces seguidas)
    if (ms > est.sigParp && fase !== 'disparo') {
      camaraEl.classList.add('cierra');
      est.aprieta = 1;
      setTimeout(() => camaraEl.classList.remove('cierra'), 110);
      est.sigParp = ms + (Math.random() < 0.25 ? 260 : 2200 + Math.random() * 2800);
    }
    raf = requestAnimationFrame(vida);
  };

  const numero = function(n){
    numEl.textContent = n;
    numEl.classList.remove('pop');
    void numEl.offsetWidth;            // reinicia la animación
    numEl.classList.add('pop');
    camaraEl.classList.remove('f-salto');   // saltito de la cámara con cada número
    void camaraEl.offsetWidth;
    camaraEl.classList.add('f-salto');
    est.pup.tx = 0; est.pup.ty = 0;          // la pupila mira a la persona
    est.pup.sig = performance.now() + 1100;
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
    est.cierre = 1;
    face.classList.add('f-clic');
    setTimeout(() => face.classList.remove('f-clic'), 220);
  };

  // Deja todo como estaba (menos la cara, que cambia con set)
  const detener = function(){
    fotoActiva = false;
    fase = '';
    cancelAnimationFrame(raf);
    est = nuevoEstado();
    detenerCamara();
    [ojoCam, ojoGuina].forEach(o => {
      o.style.translate = '';
      o.style.rotate = '';
      o.style.scale = '';
      o.style.removeProperty('--tt');
      o.style.removeProperty('--bt');
    });
    camaraEl.style.rotate = '';
    camaraEl.classList.remove('cierra', 'f-salto');
    pupilaEl.style.transform = '';
    face.classList.remove('f-clic', 'f-rapido', 'f-parp');
    numEl.classList.remove('pop');
  };

  const abortar = function(volver){
    if (!fotoActiva) return;
    ficha++;
    detener();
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
    const u = [urlFoto, urlOrig];
    urlFoto = urlOrig = null;
    setTimeout(() => u.forEach(x => { if (x) URL.revokeObjectURL(x); }), 600);
  };

  const mostrarVista = function(blob, nombre, original, yaGuardada){
    cerrarVista();
    urlFoto = URL.createObjectURL(blob);
    urlOrig = original ? URL.createObjectURL(original) : null;
    verOriginal = false;
    vistaImg.src = urlFoto;
    vistaEtq.textContent = original ? '✨ Con filtro · toca para comparar' : '';
    vistaEtq.style.display = original ? '' : 'none';
    vistaBtns.innerHTML = '';
    const boton = (texto, alClic) => {
      const b = document.createElement('button');
      b.textContent = texto;
      b.onclick = alClic;
      vistaBtns.appendChild(b);
    };
    const archivo = new File([blob], nombre, { type: 'image/jpeg' });
    if (!GUARDAR_AUTOMATICO && !yaGuardada) boton('💾 Guardar', () => descargar(blob, nombre));
    if (original) boton('🖼 Original', () => descargar(original, nombre.replace('.jpg', '-original.jpg')));
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      boton('📤 Compartir', () => navigator.share({ files: [archivo], title: 'Foto' }).catch(() => {}));
    }
    boton('✕', cerrarVista);
    vista.classList.add('on');
    tVista = setTimeout(cerrarVista, PREVISTA_MS);
  };
  vistaImg.addEventListener('click', () => {      // tocar la foto: alterna entre con filtro y original
    if (!urlOrig) return;
    verOriginal = !verOriginal;
    vistaImg.src = verOriginal ? urlOrig : urlFoto;
    vistaEtq.textContent = verOriginal ? 'Original · toca para comparar' : '✨ Con filtro · toca para comparar';
  });
  vista.addEventListener('click', e => {      // tocar la vista no cuenta como tocar la pantalla
    e.stopPropagation();
    if (vista.classList.contains('on')) { clearTimeout(tVista); tVista = setTimeout(cerrarVista, PREVISTA_MS); }
  });

  // ---------- Editor: marcos y efectos ----------
  const ADN = () => window.fotoAdornos;
  const ed = document.createElement('div');
  ed.id = 'fotoEd';
  ed.innerHTML = '<div class="ed-lienzo"><canvas></canvas><div class="ed-ayuda"></div></div>' +
    '<div class="ed-panel"><div class="ed-t">Efectos</div><div class="ed-fila" data-g="efecto"></div>' +
    '<div class="ed-t ed-tv" style="display:none">Colores</div><div class="ed-fila" data-g="variante" style="display:none"></div>' +
    '<div class="ed-t">Marcos</div><div class="ed-fila" data-g="marco"></div>' +
    '<label class="ed-tam">Ancho de la foto <input class="r-w" type="range" min="40" max="100" value="100"></label>' +
    '<label class="ed-tam">Alto de la foto <input class="r-h" type="range" min="40" max="100" value="100"></label>' +
    '<label class="ed-tam">Tamaño del efecto <input class="r-tam" type="range" min="50" max="170" value="100"></label>' +
    '<label class="ed-tam">Inclinar efecto <input class="r-rot" type="range" min="-60" max="60" value="0"></label>' +
    '<div class="ed-acc"><button class="ok">💾 Guardar</button><button class="sin">Guardar sin adornos</button><button class="x">✕</button></div></div>';
  document.body.appendChild(ed);
  const edLienzo = ed.querySelector('canvas');
  const edAyuda = ed.querySelector('.ed-ayuda');
  const edRango = ed.querySelector('.r-tam'), edRot = ed.querySelector('.r-rot'), edAncho = ed.querySelector('.r-w'), edAlto = ed.querySelector('.r-h');
  let edE = null;

  const fraseAyuda = () => {
    if (!edE) return '';
    if (edE.efecto === 'ninguno') return 'Elige un efecto y un marco ✨';
    return (edE.buscando ? '🔎 Buscando tu carita… ' : '') + 'Arrastra la foto para acomodar el efecto';
  };

  const edPintar = function(){
    if (!edE) return;
    cancelAnimationFrame(edE.raf);
    edE.raf = requestAnimationFrame(() => {
      if (!edE) return;
      const cara = { ...edE.cara, s: edE.cara.s * edE.esc, ang: edE.cara.ang + edE.rot };
      const r = ADN().componer(edE.prev, {
        marco: edE.marco, efecto: edE.efecto, variante: edE.variante, cara: ADN().escalar(cara, edE.f), leyenda: edE.leyenda,
        recorte: { w: edE.cw, h: edE.ch }, centro: { x: edE.centro.x * edE.f, y: edE.centro.y * edE.f },
      });
      edE.m = r.m;
      edLienzo.width = r.cv.width;
      edLienzo.height = r.cv.height;
      edLienzo.getContext('2d').drawImage(r.cv, 0, 0);
      edAyuda.textContent = fraseAyuda();
    });
  };

  const edFila = function(grupo, lista, actual, alElegir, sinNinguno){
    const fila = ed.querySelector('[data-g=' + grupo + ']');
    fila.innerHTML = '';
    const poner = (id, texto) => {
      const b = document.createElement('button');
      b.className = 'chip';
      b.textContent = texto;
      b.setAttribute('aria-pressed', id === actual ? 'true' : 'false');
      b.onclick = () => {
        fila.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', 'false'));
        b.setAttribute('aria-pressed', 'true');
        alElegir(id);
      };
      fila.appendChild(b);
    };
    if (!sinNinguno) poner('ninguno', 'Ninguno');
    lista.forEach(x => poner(x.id, x.icono + ' ' + x.nombre));
  };

  const cerrarEditor = function(){
    if (edE) cancelAnimationFrame(edE.raf);
    edE = null;
    ed.classList.remove('on');
  };

  const abrirEditor = function(cv, nombre, original){
    cerrarVista();
    const A = ADN(), W = cv.width, H = cv.height;
    const f = Math.min(1, 900 / Math.max(W, H));
    const prev = document.createElement('canvas');
    prev.width = Math.round(W * f);
    prev.height = Math.round(H * f);
    prev.getContext('2d').drawImage(cv, 0, 0, prev.width, prev.height);
    const mio = { base: cv, prev, f, nombre, original, marco: 'ninguno', efecto: 'ninguno', esc: 1, rot: 0, cw: 1, ch: 1, tocoCorte: false, raf: 0, m: null,
      cara: A.caraEstimada(W, H), tocado: false, buscando: false,
      leyenda: LEYENDA + ' · ' + A.textoFecha() };
    mio.centro = { x: mio.cara.x, y: mio.cara.y + mio.cara.s * 0.12 };
    edE = mio;
    edRango.value = 100; edRot.value = 0; edAncho.value = 100; edAlto.value = 100;
    const filaVar = ed.querySelector('[data-g=variante]'), tituloVar = ed.querySelector('.ed-tv');
    const mostrarVariantes = function(){                       // colores del efecto elegido (lentes, audífonos)
      const e = A.efectos.filter(x => x.id === mio.efecto)[0];
      const hay = !!(e && e.variantes);
      filaVar.style.display = tituloVar.style.display = hay ? '' : 'none';
      mio.variante = hay ? e.variantes[0].id : null;
      if (hay) edFila('variante', e.variantes, mio.variante, v => { mio.variante = v; edPintar(); }, true);
    };
    edFila('efecto', A.efectos, 'ninguno', id => {
      mio.efecto = id;
      mostrarVariantes();
      if (id !== 'ninguno' && !mio.detectada && !mio.buscando && !mio.intentado) {   // busca la cara solo la primera vez que se usa un efecto
        mio.intentado = mio.buscando = true;
        A.detectarCara(cv).then(F => {
          mio.buscando = false;
          if (F && edE === mio && !mio.tocado) { mio.cara = F; mio.detectada = true; mio.centro = { x: F.x, y: F.y + F.s * 0.12 }; }
          edPintar();
        });
      }
      edPintar();
    });
    edFila('marco', A.marcos, 'ninguno', id => {
      mio.marco = id;
      if (!mio.tocoCorte) {                                   // evita marcos demasiado alargados (máx. 4:3 o 3:4); se puede cambiar con los controles
        const asp = W / H;
        mio.cw = id !== 'ninguno' && asp > 1.34 ? 1.34 / asp : 1;
        mio.ch = id !== 'ninguno' && asp < 0.75 ? asp / 0.75 : 1;
        edAncho.value = Math.round(mio.cw * 100); edAlto.value = Math.round(mio.ch * 100);
      }
      edPintar();
    });
    ed.classList.add('on');
    edPintar();
  };

  edRango.addEventListener('input', () => { if (edE) { edE.esc = edRango.value / 100; edE.tocado = true; edPintar(); } });
  edRot.addEventListener('input', () => { if (edE) { edE.rot = edRot.value * Math.PI / 180; edE.tocado = true; edPintar(); } });
  const alCorte = () => { if (edE) { edE.cw = edAncho.value / 100; edE.ch = edAlto.value / 100; edE.tocoCorte = true; edPintar(); } };
  edAncho.addEventListener('input', alCorte);
  edAlto.addEventListener('input', alCorte);

  // Arrastrar la foto mueve el efecto
  let arrastre = null;
  edLienzo.addEventListener('pointerdown', ev => {
    if (!edE || edE.efecto === 'ninguno') return;
    arrastre = { x: ev.clientX, y: ev.clientY };
    edLienzo.setPointerCapture(ev.pointerId);
    edLienzo.style.cursor = 'grabbing';
  });
  edLienzo.addEventListener('pointermove', ev => {
    if (!arrastre || !edE || !edE.m) return;
    const rect = edLienzo.getBoundingClientRect(), esc = edLienzo.width / rect.width, m = edE.m;
    const dx = (ev.clientX - arrastre.x) * esc, dy = (ev.clientY - arrastre.y) * esc;
    arrastre = { x: ev.clientX, y: ev.clientY };
    const cs = Math.cos(-m.rot), sn = Math.sin(-m.rot);
    edE.cara.x += ((dx * cs - dy * sn) / m.k) / edE.f;
    edE.cara.y += ((dx * sn + dy * cs) / m.k) / edE.f;
    edE.tocado = true;
    edPintar();
  });
  const finArrastre = () => { arrastre = null; edLienzo.style.cursor = ''; };
  edLienzo.addEventListener('pointerup', finArrastre);
  edLienzo.addEventListener('pointercancel', finArrastre);

  const edGuardar = async function(conAdornos){
    const e = edE;
    if (!e) return;
    const r = ADN().componer(e.base, conAdornos
      ? { marco: e.marco, efecto: e.efecto, variante: e.variante, cara: { ...e.cara, s: e.cara.s * e.esc, ang: e.cara.ang + e.rot }, leyenda: e.leyenda, recorte: { w: e.cw, h: e.ch }, centro: e.centro }
      : { marco: 'ninguno', efecto: 'ninguno' });
    const blob = await aBlob(r.cv);
    if (!blob) return;
    const nom = conAdornos && (e.marco !== 'ninguno' || e.efecto !== 'ninguno') ? e.nombre.replace('.jpg', '-adornos.jpg') : e.nombre;
    cerrarEditor();
    descargar(blob, nom);
    mostrarVista(blob, nom, e.original, true);
  };
  ed.querySelector('.ok').onclick = () => edGuardar(true);
  ed.querySelector('.sin').onclick = () => edGuardar(false);
  ed.querySelector('.x').onclick = cerrarEditor;
  ed.addEventListener('click', e => e.stopPropagation());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && edE) cerrarEditor(); });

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
    detener();
    set('tristeza');
    hablarSi(msg, () => setTimeout(() => { if (emo === 'tristeza') set('neutral'); }, 800));
  };

  // ---------- La secuencia completa ----------
  const tomar = async function(opciones = {}){
    if (fotoActiva) return;
    const conFiltro = opciones.filtro === undefined ? FILTRO_BONITO : !!opciones.filtro;
    const conEditor = (opciones.adornos === undefined ? ADORNOS : !!opciones.adornos) && !!window.fotoAdornos;
    cerrarEditor();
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
    raf = requestAnimationFrame(vida);

    try {
      await Promise.all([wait(1500), camP]);
      if (mio !== ficha) return;

      fase = 'cuenta';
      for (let n = CUENTA; n >= 1; n--) {
        face.classList.toggle('f-rapido', n === 1);                   // flash y lucecita se aceleran al final
        numero(n);
        if (BEEP_CUENTA) tono(n === 1 ? 1320 : 880, 0.09, 0.2);
        await wait(1000);
        if (mio !== ficha) return;
      }

      fase = 'disparo';
      const cv = capturar();                                           // la imagen se toma justo aquí
      if (!cv) throw crearError('SinImagen');
      const pOriginal = conFiltro ? aBlob(cv) : null;                  // copia sin filtro
      clic();
      sonidoObturador();
      destello();
      detenerCamara();

      await wait(60);                                                  // deja pintar el destello antes de procesar
      if (conFiltro) embellecer(cv);
      const [blob, original] = await Promise.all([aBlob(cv), pOriginal]);
      if (!blob) throw crearError('SinImagen');
      if (mio !== ficha) return;

      const d = new Date();
      const nombre = 'rostro-' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + '-' +
        dos(d.getHours()) + dos(d.getMinutes()) + dos(d.getSeconds()) + '.jpg';
      await wait(400);
      if (mio !== ficha) return;
      if (conEditor) abrirEditor(cv, nombre, original);
      else { mostrarVista(blob, nombre, original); if (GUARDAR_AUTOMATICO) descargar(blob, nombre); }

      await wait(500);
      if (mio !== ficha) return;
      detener();                                                       // la cámara vuelve a ser un ojo
      set('alegria');
      hablarSi(conEditor ? '¡Listo! Elige tu marco y tu efecto.' : '¡Listo! Quedó genial.', () => setTimeout(() => { if (emo === 'alegria') set('neutral'); }, 600));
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
  const pideNatural = t => /\b(sin filtro|sin efectos?|sin retoque|natural|al natural)\b/.test(t);
  const pideSinAdornos = t => /\b(sin (marcos?|adornos?|efectos? de adorno))\b/.test(t);
  const pideBonita = t => /\b(con filtro|embellecida|embellecedor|bonita|linda|guapa|hermosa)\b/.test(t);

  const oyoSinFoto = oyo;
  oyo = function(texto){
    try {
      const t = normalizar(texto);
      if (fotoActiva) {                                  // mientras toma la foto solo atiende "cancela"
        if (pideCancelar(t)) { abortar(true); hablarSi('Está bien, no tomo la foto.'); }
        return;
      }
      if (pideFoto(t) && (!SOLO_SI_ATENTO || atento)) {
        tomar({ filtro: pideNatural(t) ? false : pideBonita(t) ? true : undefined, adornos: pideSinAdornos(t) ? false : undefined });
        return;
      }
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

  // Mientras toma la foto no parpadea (los ojos hacen su propio movimiento)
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
    if (fotoActiva) abortar(true); else tomar();
  };
  bar.appendChild(btn);

  // Para usarlo desde otros archivos
  window.foto = {
    tomar, cancelar: () => abortar(true), activa: () => fotoActiva,
    entiende: t => pideFoto(normalizar(t)), _embellecer: embellecer,
  };
}
