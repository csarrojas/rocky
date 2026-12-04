// ===== Temporizador con voz, campanas y alarma =====
// Se carga al final, después de reloj2.js y de todos los demás archivos.
{
  const CLAVE = 'rostroTemporizador';
  const SEGUNDOS_ALARMA = 60;            // la alarma se apaga sola después de este tiempo
  const API = window.relojAPI;           // viene de reloj2.js: dibuja los números con tu estilo
  const dos = n => String(n).padStart(2, '0');
  const hablarSi = t => { if (typeof hablar === 'function') hablar(t); };

  let estado = 'inactivo';               // inactivo | corriendo | pausado | sonando
  let fin = 0, restante = 0, total = 0;
  let tTick = null, tSonido = null, tVibra = null, tAuto = null, tHabla = null;
  let claveVista = '', ctxPropio = null, comp = null;
  let infoSuena = null, guardadoTemp = null;   // datos de una alarma que está sonando / temporizador interrumpido

  // ---------- Entender números y tiempos en español ----------
  const UNIDADES = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8,
    nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
    dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21, veintidos: 22,
    veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DECENAS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  const CENTENAS = { cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500 };

  const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d),(\d)/g, '$1.$2').replace(/[¿?¡!;,]/g, ' ')
    .replace(/(?<!\d)\.|\.(?!\d)/g, ' ').replace(/\s+/g, ' ').trim();   // se conserva el punto decimal (2.5)

  // "treinta y cinco" -> "35"
  const numerosACifras = t => {
    const tk = t.split(' ');
    const out = [];
    for (let i = 0; i < tk.length; i++) {
      let w = tk[i];
      if (w in CENTENAS || w in DECENAS || w in UNIDADES) {
        let v = 0;
        if (w in CENTENAS) { v += CENTENAS[w]; i++; w = tk[i]; }
        if (w in DECENAS) {
          v += DECENAS[w]; i++; w = tk[i];
          if (w === 'y' && tk[i + 1] in UNIDADES && UNIDADES[tk[i + 1]] > 0 && UNIDADES[tk[i + 1]] < 10) { v += UNIDADES[tk[i + 1]]; i += 2; }
        } else if (w in UNIDADES) { v += UNIDADES[w]; i++; }
        i--;
        out.push(String(v));
      } else out.push(w);
    }
    return out.join(' ');
  };

  // Devuelve la duración en milisegundos que se menciona en la frase (o null)
  const duracionDe = original => {
    let t = normalizar(original);
    t = t.replace(/\btres cuartos de hora\b/g, '45 minutos').replace(/\b(un )?cuarto de hora\b/g, '15 minutos')
         .replace(/\bmedia hora\b/g, '30 minutos');
    t = numerosACifras(t);
    t = t.replace(/(\d+) horas? y medi[oa]/g, (m, n) => (n * 60 + 30) + ' minutos');
    t = t.replace(/(\d+) minutos? y medi[oa]/g, (m, n) => (n * 60 + 30) + ' segundos');
    let ms = 0, hallado = false;
    t.replace(/(\d+(?:\.\d+)?)\s*(horas?|hrs?|minutos?|mins?|segundos?|segs?|h|s)\b/g, (m, n, u) => {
      hallado = true;
      ms += parseFloat(n) * (u[0] === 'h' ? 3600000 : u[0] === 'm' ? 60000 : 1000);
      return m;
    });
    if (!hallado) {
      const c = t.match(/\b(\d{1,2}):(\d{2})(?::(\d{2}))?\b/);
      if (c) ms = c[3] ? (+c[1] * 3600 + +c[2] * 60 + +c[3]) * 1000 : (+c[1] * 60 + +c[2]) * 1000;
    }
    return ms > 0 ? Math.round(ms) : null;
  };

  // "1 minuto y 30 segundos"
  const decir = ms => {
    const s = Math.round(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    const p = [];
    if (h) p.push(h + (h === 1 ? ' hora' : ' horas'));
    if (m) p.push(m + (m === 1 ? ' minuto' : ' minutos'));
    if (x || !p.length) p.push(x + (x === 1 ? ' segundo' : ' segundos'));
    return p.length > 1 ? p.slice(0, -1).join(', ') + ' y ' + p[p.length - 1] : p[0];
  };

  const formato = ms => {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return h > 0 ? h + ':' + dos(m) + ':' + dos(x) : dos(m) + ':' + dos(x);
  };

  const horaFin = () => {
    const d = new Date(fin);
    let h = d.getHours(), suf = '';
    if (API && !API.ajustes.h24) { suf = h >= 12 ? ' PM' : ' AM'; h = h % 12 || 12; }
    return (API && !API.ajustes.h24 ? h : dos(h)) + ':' + dos(d.getMinutes()) + suf;
  };

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* El temporizador ocupa el lugar del reloj: la hora y la fecha se desvanecen */
    #reloj > .hora,#reloj > .fecha{transition:opacity 1s}
    body.con-temp #reloj > .hora,body.con-temp #reloj > .fecha{opacity:0}
    body.con-temp #reloj{opacity:1 !important}
    #tempBox{position:absolute;left:0;right:0;top:0;opacity:0;transition:opacity 1s;pointer-events:none}
    body.con-temp #tempBox{opacity:1}
    #face.t-suena ~ #reloj #tempBox .hora{animation:parpadeaHora .6s steps(2,start) infinite}
    @keyframes parpadeaHora{0%,100%{opacity:var(--oh)}50%{opacity:.1}}

    /* Últimos segundos: los ojos se ponen ámbar y laten */
    #face.t-alerta{--eye:#ffb347}
    #face.t-pulso .eye{animation:latidoTemp .5s ease-in-out infinite}
    @keyframes latidoTemp{0%,100%{scale:1}50%{scale:1.1}}

    /* Al llegar a cero: los ojos se convierten en campanas que vibran */
    [data-e=campanas] .eye{background:transparent;box-shadow:none;overflow:visible}
    [data-e=campanas] .lid{display:none}
    #face[data-e=campanas].blink .eye{--open:1}
    .campana{display:block;position:absolute;inset:-5% -14%;opacity:0;scale:.3;transform-origin:50% 8%;
      transition:opacity .6s,scale .7s cubic-bezier(.3,1.6,.5,1)}
    .campana svg{display:block;width:100%;height:100%;overflow:visible}
    [data-e=campanas] .campana{opacity:1;scale:1;animation:vibraCampana .09s linear infinite}
    @keyframes vibraCampana{0%,100%{rotate:-7deg}50%{rotate:7deg}}
    .campana .badajo{transform-box:fill-box;transform-origin:50% 0;animation:badajo .18s ease-in-out infinite alternate;
      animation-play-state:paused}
    [data-e=campanas] .campana .badajo{animation-play-state:running}
    @keyframes badajo{from{transform:rotate(-20deg)}to{transform:rotate(20deg)}}
    .campana .onda{animation:onda .45s ease-out infinite;animation-play-state:paused}
    [data-e=campanas] .campana .onda{animation-play-state:running}
    @keyframes onda{0%{opacity:.9}100%{opacity:0}}

    /* Panel de atajos */
    #panelTemp{position:fixed;z-index:20;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));translate:-50% 0;
      width:min(94vw,640px);box-sizing:border-box;padding:8px 12px;background:rgba(7,14,24,.96);
      border:1px solid #1d3a52;border-radius:14px;color:#cfe9f5;font:600 12px system-ui,sans-serif;display:none}
    #panelTemp.abierto{display:block}
    #panelTemp .fila{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
    #panelTemp .etq{min-width:50px;opacity:.8}
    #panelTemp button{font:600 12px system-ui,sans-serif;color:#9bd7ee;background:#0b1624;border:1px solid #1d3a52;
      border-radius:999px;padding:7px 10px}
    #panelTemp button:active{background:#12405c}
  `;
  document.head.appendChild(estilo);

  // ---------- Pantalla: el temporizador en el lugar del reloj ----------
  const reloj = document.getElementById('reloj');
  const caja = document.createElement('div');
  caja.id = 'tempBox';
  const horaT = document.createElement('div');
  horaT.className = 'hora';
  const fechaT = document.createElement('div');
  fechaT.className = 'fecha';
  caja.appendChild(horaT);
  caja.appendChild(fechaT);
  if (!API) {   // sin reloj2.js: estilo sencillo de respaldo
    caja.style.cssText = 'position:fixed;top:2vmin;left:0;right:0;text-align:center;opacity:0;transition:opacity 1s;z-index:6';
    horaT.style.cssText = 'font:700 14vmin/1 ui-monospace,monospace;color:#a6f5b1;opacity:.6';
    fechaT.style.cssText = 'font:500 3.4vmin system-ui,sans-serif;color:#a6f5b1;opacity:.5;margin-top:1vmin';
  }
  (reloj || document.body).appendChild(caja);
  let btnPausa = null;

  const pintar = () => {
    const ms = estado === 'corriendo' ? fin - Date.now() : estado === 'pausado' ? restante : 0;
    const texto = estado === 'sonando' && infoSuena ? infoSuena.texto : formato(ms);
    const etiqueta = estado === 'pausado' ? 'Temporizador en pausa'
      : estado === 'sonando' ? (infoSuena ? infoSuena.etiqueta : '¡Tiempo!') : 'Temporizador · suena ' + horaFin();
    const est = API ? API.ajustes.estilo : '';
    const clave = est + '|' + texto + '|' + etiqueta;
    if (clave !== claveVista) {
      claveVista = clave;
      horaT.className = 'hora ' + est;
      horaT.innerHTML = API ? API.dibujar(texto) : texto;
      fechaT.innerHTML = '<span>' + etiqueta + '</span>';
    }
    face.classList.toggle('t-alerta', estado === 'corriendo' && ms <= 10000);
    face.classList.toggle('t-pulso', estado === 'corriendo' && ms <= 5000);
    face.classList.toggle('t-suena', estado === 'sonando');
    if (btnPausa) btnPausa.textContent = estado === 'pausado' ? '▶ Continuar' : '⏸ Pausa';
  };

  const guardar = () => {
    try { localStorage.setItem(CLAVE, JSON.stringify({ estado, fin, restante, total })); } catch (e) {}
  };

  // ---------- Sonido de alarma (campanilla de despertador) ----------
  const audio = () => {
    const AC = window.AudioContext || window.webkitAudioContext;
    let c = (typeof ctxAudio !== 'undefined') ? ctxAudio : null;   // ctxAudio viene de sueno.js
    if (!c && AC) c = ctxPropio = ctxPropio || new AC();
    if (c && c.state !== 'running') c.resume();
    if (!c || c.state !== 'running') return null;
    if (!comp || comp.context !== c) { comp = c.createDynamicsCompressor(); comp.connect(c.destination); }
    return c;
  };
  const golpe = (c, t, f0, vol) => {
    [[1, 1], [2.76, 0.55], [5.4, 0.3], [8.93, 0.15]].forEach(([r, g]) => {
      const o = c.createOscillator(), a = c.createGain();
      o.type = 'sine';
      o.frequency.value = f0 * r;
      a.gain.setValueAtTime(0.0001, t);
      a.gain.exponentialRampToValueAtTime(vol * g, t + 0.004);
      a.gain.exponentialRampToValueAtTime(0.0001, t + (r > 3 ? 0.12 : 0.22));
      o.connect(a);
      a.connect(comp);
      o.start(t);
      o.stop(t + 0.25);
    });
  };
  const rafaga = () => {                      // "brrrring": golpes rápidos alternados
    const c = audio();
    if (!c) return;
    const t0 = c.currentTime + 0.02;
    for (let i = 0; i < 10; i++) golpe(c, t0 + i * 0.075, 1180 + (i % 2) * 40, 0.1);
  };
  const iniciarSonido = () => {
    detenerSonido();
    rafaga();
    tSonido = setInterval(rafaga, 1700);
  };
  const detenerSonido = () => { clearInterval(tSonido); tSonido = null; };

  const iniciarVibracion = () => {
    if (!navigator.vibrate) return;
    const v = () => navigator.vibrate([350, 150, 350, 150, 350]);
    v();
    tVibra = setInterval(v, 2200);
  };
  const detenerVibracion = () => {
    clearInterval(tVibra);
    tVibra = null;
    if (navigator.vibrate) navigator.vibrate(0);
  };

  // ---------- El temporizador ----------
  const tick = () => {
    if (estado === 'corriendo' && fin - Date.now() <= 0) { sonarAlarma(); return; }
    pintar();
  };
  const arrancarTick = () => {
    clearInterval(tTick);
    tTick = setInterval(tick, 200);
    document.body.classList.add('con-temp');
  };
  const apagarPantalla = () => {
    clearInterval(tTick);
    tTick = null;
    document.body.classList.remove('con-temp');
    face.classList.remove('t-alerta', 't-pulso', 't-suena');
    claveVista = '';
  };

  const iniciar = (ms, avisar) => {
    detenerAlarmaSilenciosa();
    infoSuena = null;
    guardadoTemp = null;
    total = ms;
    restante = ms;
    fin = Date.now() + ms;
    estado = 'corriendo';
    arrancarTick();
    pintar();
    guardar();
    if (avisar) hablarSi('Listo, ' + decir(ms) + '.');
  };
  const pausar = () => {
    if (estado !== 'corriendo') return false;
    restante = Math.max(0, fin - Date.now());
    estado = 'pausado';
    pintar();
    guardar();
    return true;
  };
  const reanudar = () => {
    if (estado !== 'pausado') return false;
    fin = Date.now() + restante;
    estado = 'corriendo';
    pintar();
    guardar();
    return true;
  };
  const cambiarTiempo = delta => {                 // delta en ms (puede ser negativo)
    if (estado === 'corriendo') fin += delta; else if (estado === 'pausado') restante += delta; else return;
    total = Math.max(1000, total + delta);
    const queda = estado === 'corriendo' ? fin - Date.now() : restante;
    if (queda <= 0) { sonarAlarma(); return; }
    pintar();
    guardar();
  };
  const quedan = () => (estado === 'corriendo' ? fin - Date.now() : restante);
  const reiniciar = () => { if (total > 0) iniciar(total, false); };
  const cancelar = avisar => {
    estado = 'inactivo';
    apagarPantalla();
    guardar();
    if (avisar) hablarSi('Cancelado.');
  };

  const sonarAlarma = info => {
    infoSuena = info || null;
    guardadoTemp = null;
    if (info && (estado === 'corriendo' || estado === 'pausado')) {   // una alarma interrumpe un temporizador: queda en pausa
      guardadoTemp = { restante: estado === 'corriendo' ? Math.max(0, fin - Date.now()) : restante, total };
    }
    estado = 'sonando';
    restante = 0;
    guardar();
    set('campanas');
    pintar();
    iniciarSonido();
    iniciarVibracion();
    clearTimeout(tHabla);
    tHabla = setTimeout(() => hablarSi(info && info.voz ? info.voz : '¡Se acabó el tiempo!'), 1800);
    clearTimeout(tAuto);
    tAuto = setTimeout(() => detenerAlarma(), ((info && info.segundos) || SEGUNDOS_ALARMA) * 1000);
  };
  function detenerAlarmaSilenciosa(){
    detenerSonido();
    detenerVibracion();
    clearTimeout(tHabla);
    clearTimeout(tAuto);
  }
  const detenerAlarma = () => {
    detenerAlarmaSilenciosa();
    infoSuena = null;
    if (emo === 'campanas') set('neutral');
    if (guardadoTemp) {                       // el temporizador que se interrumpió sigue en pausa
      total = guardadoTemp.total;
      restante = guardadoTemp.restante;
      guardadoTemp = null;
      estado = 'pausado';
      arrancarTick();
      claveVista = '';
      pintar();
      guardar();
      return;
    }
    estado = 'inactivo';
    apagarPantalla();
    guardar();
  };

  // ---------- Comandos de voz (se revisan ANTES de mandar la frase a la IA) ----------
  const manejar = texto => {
    const t = normalizar(texto);
    const dur = duracionDe(texto);
    const hayTemp = estado === 'corriendo' || estado === 'pausado';

    if (estado === 'sonando') {
      if (/\b(para|parar|deten|detener|detente|listo|apaga|apagar|silencio|basta|ya|callate)\b/.test(t)) { detenerAlarma(); return true; }
      return false;
    }

    const nombre = /\b(temporizador|timer|cuenta regresiva|cuenta atras|alarma)\b/.test(t);

    if (hayTemp) {
      if (/\bcuanto (falta|queda|tiempo falta|tiempo queda|me queda)\b|\bque tanto falta\b/.test(t) && !/\bpara\b/.test(t)) {
        hablarSi('Faltan ' + decir(quedan()) + '.');
        return true;
      }
      if (/\b(cancela|cancelar|cancelalo|elimina|eliminar|borra|borrar|olvidalo)\b/.test(t) ||
          (nombre && /\b(deten|detener|para|parar|apaga|apagar|quita|quitar)\b/.test(t) && !dur)) {
        cancelar(true);
        return true;
      }
      if (/\b(pausa|pausar|pausalo)\b/.test(t)) { if (pausar()) hablarSi('En pausa.'); return true; }
      if (/\b(continua|continuar|reanuda|reanudar|sigue|seguir|retoma|retomar)\b/.test(t) && estado === 'pausado') {
        reanudar();
        hablarSi('Seguimos. Quedan ' + decir(quedan()) + '.');
        return true;
      }
      if (/\b(reinicia|reiniciar|de nuevo|otra vez|empieza otra vez|empezar de nuevo)\b/.test(t) && total > 0) {
        reiniciar();
        hablarSi('Otra vez, ' + decir(total) + '.');
        return true;
      }
      if (dur && nombre && /\b(pon|ponme|programa|inicia|activa|nuevo|otro|crea|arma)\b/.test(t)) {
        iniciar(dur, true);
        return true;
      }
      if (dur && /\b(agrega|agregale|agregar|anade|anadele|anadir|suma|sumale|sumar|mas|alarga|extiende)\b/.test(t)) {
        cambiarTiempo(dur);
        if (estado !== 'sonando') hablarSi('Listo, quedan ' + decir(quedan()) + '.');
        return true;
      }
      if (dur && /\b(quita|quitale|quitar|resta|restale|restar|menos|acorta|reduce)\b/.test(t)) {
        cambiarTiempo(-dur);
        if (estado !== 'sonando') hablarSi('Listo, quedan ' + decir(quedan()) + '.');
        return true;
      }
      if (dur && /\b(cambia|cambialo|cambiar|ponlo|ponle|que sea|mejor|ajusta|ajustalo|dejalo)\b/.test(t)) {
        iniciar(dur, true);
        return true;
      }
    }

    // Crear un temporizador nuevo
    if (/\b(temporizador|timer|cuenta regresiva|cuenta atras|avisame en|avisame dentro de)\b/.test(t)) {
      if (dur) { iniciar(dur, true); return true; }
      hablarSi('¿De cuánto tiempo? Dímelo en minutos o segundos.');
      return true;
    }
    return false;
  };

  const oyoSinTemp = oyo;
  oyo = function(texto){
    try { if (manejar(texto)) return; } catch (e) {}
    oyoSinTemp(texto);
  };

  // Tocar la pantalla apaga la alarma (es lo más seguro: la campana puede tapar tu voz)
  document.addEventListener('click', ev => {
    if (estado === 'sonando') { ev.stopPropagation(); ev.preventDefault(); detenerAlarma(); }
  }, true);

  // ---------- Campanas dentro de los ojos ----------
  const CAMPANA = '<svg viewBox="0 0 100 130">' +
    '<path class="onda" d="M92 38 Q106 58 92 78" fill="none" stroke="#ffe066" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="onda" style="animation-delay:.22s" d="M8 38 Q-6 58 8 78" fill="none" stroke="#ffe066" stroke-width="4" stroke-linecap="round"/>' +
    '<circle cx="50" cy="10" r="7" fill="#e9a812"/>' +
    '<path d="M50 14 C30 14 24 34 24 56 C24 76 18 86 10 96 L90 96 C82 86 76 76 76 56 C76 34 70 14 50 14 Z" fill="#ffd23a"/>' +
    '<path d="M36 28 C30 40 30 56 32 70" fill="none" stroke="#fff3a0" stroke-width="4" stroke-linecap="round" opacity=".8"/>' +
    '<rect x="6" y="94" width="88" height="11" rx="5.5" fill="#f0b429"/>' +
    '<g class="badajo"><line x1="50" y1="105" x2="50" y2="112" stroke="#b9770e" stroke-width="3"/>' +
    '<circle cx="50" cy="118" r="9" fill="#d99a14"/></g></svg>';
  document.querySelectorAll('.eye').forEach(ojo => {
    const c = document.createElement('i');
    c.className = 'campana';
    c.innerHTML = CAMPANA;
    ojo.insertBefore(c, ojo.firstChild);
  });

  // ---------- Panel de atajos (por si la voz falla) ----------
  const panel = document.createElement('div');
  panel.id = 'panelTemp';
  panel.addEventListener('click', e => e.stopPropagation());
  document.body.appendChild(panel);

  const boton = (texto, alClic) => {
    const b = document.createElement('button');
    b.textContent = texto;
    b.onclick = alClic;
    return b;
  };
  const fila = etiqueta => {
    const f = document.createElement('div');
    f.className = 'fila';
    const e = document.createElement('span');
    e.className = 'etq';
    e.textContent = etiqueta;
    f.appendChild(e);
    panel.appendChild(f);
    return f;
  };
  const sumar = ms => () => { if (estado === 'inactivo') iniciar(ms, false); else cambiarTiempo(ms); };

  const filaMas = fila('Sumar');
  [['+10 s', 10000], ['+30 s', 30000], ['+1 min', 60000], ['+5 min', 300000], ['+10 min', 600000]]
    .forEach(([n, ms]) => filaMas.appendChild(boton(n, sumar(ms))));
  const filaMenos = fila('Restar');
  [['−10 s', 10000], ['−1 min', 60000]].forEach(([n, ms]) => filaMenos.appendChild(boton(n, () => cambiarTiempo(-ms))));
  const filaCtl = fila('Control');
  btnPausa = boton('⏸ Pausa', () => { if (estado === 'pausado') reanudar(); else pausar(); });
  filaCtl.appendChild(btnPausa);
  filaCtl.appendChild(boton('🔄 Reiniciar', reiniciar));
  filaCtl.appendChild(boton('✖ Cancelar', () => { if (estado !== 'inactivo') { if (estado === 'sonando') detenerAlarma(); else cancelar(false); } }));
  filaCtl.appendChild(boton('✕ Cerrar', () => panel.classList.remove('abierto')));

  const abrirBtn = document.createElement('button');
  abrirBtn.textContent = '⏱ temporizador';
  abrirBtn.onclick = ev => {
    ev.stopPropagation();
    const otro = document.getElementById('panelReloj');
    if (otro) otro.classList.remove('abierto');
    panel.classList.toggle('abierto');
    showBar();
  };
  bar.appendChild(abrirBtn);

  // ---------- Al abrir la página: continuar un temporizador que estaba en marcha ----------
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && (g.estado === 'corriendo' || g.estado === 'pausado')) {
      total = g.total || 0;
      restante = g.restante || 0;
      fin = g.fin || 0;
      if (g.estado === 'pausado') { estado = 'pausado'; arrancarTick(); pintar(); }
      else if (fin - Date.now() > -120000) { estado = 'corriendo'; arrancarTick(); pintar(); }   // si ya pasó hace poco, sonará enseguida
    }
  } catch (e) {}

  // Para usarlo desde otros archivos (por ejemplo, el futuro cerebro.js)
  window.temporizador = {
    iniciar: ms => iniciar(ms, false), pausar, reanudar, cancelar: () => cancelar(false),
    agregar: ms => cambiarTiempo(ms), estado: () => estado, quedan, duracionDe, manejar,
    sonar: info => sonarAlarma(info), detener: () => detenerAlarma(), normalizar, numerosACifras, decir,
  };
}
