// ===== TIEMPO: reloj, temporizador, cronómetro y alarma =====
// Todo lo que tiene que ver con la hora, la fecha, los avisos y las campanas.

// ──────────────────────────────────────────────────────────────────────────
// 1) Reloj y fecha (con panel de estilos)
// (antes: reloj2.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Reloj 2: hora digital con 5 estilos, colores y opacidad editables =====
{
  const CLAVE = 'rostroReloj2';

  // Valores con los que arranca (si el panel no los ha cambiado)
  const POR_DEFECTO = {
    estilo: 'siete',      // siete | puntos | fino | terminal | contorno
    colH: '#ff00ff',      // color de la hora (fucsia)
    colF: '#39ff14',      // color de la fecha (verde fosforescente)
    opH: 0.8,            // opacidad de la hora (1 = sólido, menos = más tenue)
    opF: 0.8,            // opacidad de la fecha
    h24: true,            // true = 24 horas, false = 12 horas
    seg: true,            // mostrar segundos
  };

  const ESTILOS = [['siete', '7 segmentos'], ['puntos', 'Matriz de puntos'], ['fino', 'Delgado'],
                   ['terminal', 'Terminal'], ['contorno', 'Contorno']];
  const COLORES = ['#ff00ff', '#a6f5b1', '#39ff14', '#7dffe0', '#6af4ff', '#ffffff', '#ffe08a', '#ff9aa8', '#c9b3ff'];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
                 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Ajustes guardados ----------
  const ajustes = Object.assign({}, POR_DEFECTO);
  try { Object.assign(ajustes, JSON.parse(localStorage.getItem(CLAVE) || '{}')); } catch (e) {}
  const validar = () => {
    if (!ESTILOS.some(x => x[0] === ajustes.estilo)) ajustes.estilo = POR_DEFECTO.estilo;
    ['opH', 'opF'].forEach(k => { ajustes[k] = limitar(Number(ajustes[k]) || POR_DEFECTO[k], 0.05, 1); });
    ['colH', 'colF'].forEach(k => { if (!/^#[0-9a-f]{6}$/i.test(ajustes[k])) ajustes[k] = POR_DEFECTO[k]; });
    ajustes.h24 = !!ajustes.h24;
    ajustes.seg = !!ajustes.seg;
  };
  // Quien nunca cambió el color (o la opacidad) con el panel pasa a los nuevos valores de arranque
  if (ajustes.colH === '#a6f5b1') ajustes.colH = POR_DEFECTO.colH;
  if (ajustes.colF === '#a6f5b1') ajustes.colF = POR_DEFECTO.colF;
  if (ajustes.opH === 0.45) ajustes.opH = POR_DEFECTO.opH;
  if (ajustes.opF === 0.35) ajustes.opF = POR_DEFECTO.opF;
  validar();
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(ajustes)); } catch (e) {} };

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #reloj{position:fixed;top:calc(2vmin + env(safe-area-inset-top,0px));left:0;right:0;z-index:6;
      text-align:center;pointer-events:none;--dig:calc(var(--h) * .44)}

    /* La hora */
    #reloj .hora{display:flex;justify-content:center;align-items:center;gap:calc(var(--dig) * .09);
      color:var(--ch);opacity:var(--oh)}
    #reloj .hora svg{display:block;height:var(--dig);width:auto;fill:currentColor}
    #reloj .hora .off{opacity:.12}
    #reloj .hora .suf{align-self:flex-end;margin-left:calc(var(--dig) * .15);font:600 calc(var(--dig) * .28) system-ui,sans-serif}

    #reloj .hora.fino,#reloj .hora.terminal,#reloj .hora.contorno{font-size:calc(var(--dig) * 1.38);line-height:1}
    #reloj .hora.fino{font-family:system-ui,"Helvetica Neue",Arial,sans-serif;font-weight:200;letter-spacing:.06em;
      font-variant-numeric:tabular-nums}
    #reloj .hora.terminal{font-family:ui-monospace,"Courier New",monospace;font-weight:700;letter-spacing:.02em}
    #reloj .hora.contorno{font-family:system-ui,Arial,sans-serif;font-weight:800;letter-spacing:.05em;
      font-variant-numeric:tabular-nums;color:transparent;-webkit-text-stroke:calc(var(--dig) * .035) var(--ch)}

    /* La fecha: letra pequeña y alargada (angosta y alta) */
    #reloj .fecha{margin-top:calc(var(--dig) * .12);color:var(--cf);opacity:var(--of);
      font-family:system-ui,sans-serif;font-weight:500;font-size:calc(var(--h) * .105);letter-spacing:.1em}
    #reloj .fecha span{display:inline-block;transform:scale(.78,1.5);transform-origin:50% 0;
      margin-bottom:calc(var(--h) * .06)}

    /* Panel para editar el reloj */
    #panelReloj{position:fixed;z-index:20;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));translate:-50% 0;
      width:min(94vw,780px);box-sizing:border-box;padding:8px 12px;background:rgba(7,14,24,.96);
      border:1px solid #1d3a52;border-radius:14px;color:#cfe9f5;font:600 12px system-ui,sans-serif;display:none}
    #panelReloj.abierto{display:block}
    #panelReloj .fila{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:5px 0}
    #panelReloj .etq{min-width:50px;opacity:.8}
    #panelReloj button{font:600 12px system-ui,sans-serif;color:#9bd7ee;background:#0b1624;
      border:1px solid #1d3a52;border-radius:999px;padding:7px 10px}
    #panelReloj button.sel{background:#12405c;color:#fff;border-color:#2f7aa6}
    #panelReloj button.col{width:24px;height:24px;padding:0;border:2px solid transparent}
    #panelReloj button.col.sel{border-color:#fff}
    #panelReloj input[type=color]{width:26px;height:26px;padding:0;border:0;border-radius:50%;background:none}
    #panelReloj .pct{min-width:42px;text-align:center}
  `;
  document.head.appendChild(estilo);

  // ---------- Dibujo de los números ----------
  // 7 segmentos: cada segmento es un hexágono alargado
  const hex = (cx, cy, hl, horizontal) => {
    const ht = 4.5;
    const pts = horizontal
      ? [[cx - hl, cy], [cx - hl + ht, cy - ht], [cx + hl - ht, cy - ht], [cx + hl, cy], [cx + hl - ht, cy + ht], [cx - hl + ht, cy + ht]]
      : [[cx, cy - hl], [cx + ht, cy - hl + ht], [cx + ht, cy + hl - ht], [cx, cy + hl], [cx - ht, cy + hl - ht], [cx - ht, cy - hl + ht]];
    return pts.map(p => p.join(',')).join(' ');
  };
  const SEG = [hex(31, 7, 20, true), hex(55, 29.5, 18.5, false), hex(55, 74.5, 18.5, false), hex(31, 97, 20, true),
               hex(7, 74.5, 18.5, false), hex(7, 29.5, 18.5, false), hex(31, 52, 20, true)];   // a b c d e f g
  const DIGITOS = { '0': 'abcdef', '1': 'bc', '2': 'abdeg', '3': 'abcdg', '4': 'bcfg',
                    '5': 'acdfg', '6': 'acdefg', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg' };

  const digito7 = c => '<svg viewBox="0 0 62 104">' + SEG.map((p, i) =>
    '<polygon points="' + p + '"' + (DIGITOS[c].indexOf('abcdefg'[i]) >= 0 ? '' : ' class="off"') + '/>').join('') + '</svg>';
  const dosPuntos7 = '<svg viewBox="0 0 20 104"><rect x="5.5" y="27" width="9" height="9"/><rect x="5.5" y="68" width="9" height="9"/></svg>';

  // Matriz de puntos 5 x 7
  const GLIFOS = {
    '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
    '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
    '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
    '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  };
  const digitoPuntos = c => {
    let s = '<svg viewBox="0 0 50 70">';
    GLIFOS[c].forEach((fila, r) => {
      for (let k = 0; k < 5; k++) {
        s += '<circle cx="' + (5 + k * 10) + '" cy="' + (5 + r * 10) + '" r="3.6"' + (fila[k] === '1' ? '' : ' class="off"') + '/>';
      }
    });
    return s + '</svg>';
  };
  const dosPuntosMatriz = '<svg viewBox="0 0 20 70"><circle cx="10" cy="25" r="3.6"/><circle cx="10" cy="45" r="3.6"/></svg>';

  const dibujar = texto => {
    const e = ajustes.estilo;
    if (e === 'siete') return texto.split('').map(c => c === ':' ? dosPuntos7 : digito7(c)).join('');
    if (e === 'puntos') return texto.split('').map(c => c === ':' ? dosPuntosMatriz : digitoPuntos(c)).join('');
    return texto;   // delgado, terminal y contorno usan texto normal
  };

  // ---------- Elementos del reloj ----------
  const viejo = document.getElementById('reloj');   // quita el reloj anterior si sigue cargado
  if (viejo) viejo.remove();

  const reloj = document.createElement('div');
  reloj.id = 'reloj';
  const horaEl = document.createElement('div');
  const fechaEl = document.createElement('div');
  fechaEl.className = 'fecha';
  reloj.appendChild(horaEl);
  reloj.appendChild(fechaEl);
  document.body.appendChild(reloj);

  // ---------- Actualizar cada segundo ----------
  const dos = n => String(n).padStart(2, '0');
  let ultimo = '';

  const actualizar = (forzar) => {
    const d = new Date();
    let h = d.getHours(), sufijo = '';
    if (!ajustes.h24) { sufijo = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; }
    const texto = (ajustes.h24 ? dos(h) : String(h)) + ':' + dos(d.getMinutes()) + (ajustes.seg ? ':' + dos(d.getSeconds()) : '');
    const fecha = DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' ' + d.getFullYear();
    const clave = ajustes.estilo + '|' + texto + '|' + sufijo + '|' + fecha;
    if (!forzar && clave === ultimo) return;
    ultimo = clave;
    horaEl.className = 'hora ' + ajustes.estilo;
    horaEl.innerHTML = dibujar(texto) + (sufijo ? '<span class="suf">' + sufijo + '</span>' : '');
    fechaEl.innerHTML = '<span>' + fecha + '</span>';
  };

  const aplicarColores = () => {
    reloj.style.setProperty('--ch', ajustes.colH);
    reloj.style.setProperty('--cf', ajustes.colF);
    reloj.style.setProperty('--oh', String(ajustes.opH));
    reloj.style.setProperty('--of', String(ajustes.opF));
  };

  // ---------- Panel de edición ----------
  const panel = document.createElement('div');
  panel.id = 'panelReloj';
  panel.addEventListener('click', e => e.stopPropagation());
  document.body.appendChild(panel);

  const crearBoton = (texto, alClic, clase) => {
    const b = document.createElement('button');
    b.textContent = texto;
    if (clase) b.className = clase;
    b.onclick = alClic;
    return b;
  };
  const crearFila = (etiqueta) => {
    const f = document.createElement('div');
    f.className = 'fila';
    const e = document.createElement('span');
    e.className = 'etq';
    e.textContent = etiqueta;
    f.appendChild(e);
    panel.appendChild(f);
    return f;
  };

  const marcables = [];   // [elemento, función que dice si está seleccionado]
  const marcar = (el, activo) => { marcables.push([el, activo]); };

  const refrescar = () => {
    marcables.forEach(([el, activo]) => {
      if (activo()) el.classList.add('sel'); else el.classList.remove('sel');
    });
    pctH.textContent = Math.round(ajustes.opH * 100) + '%';
    pctF.textContent = Math.round(ajustes.opF * 100) + '%';
  };
  const aplicar = () => {
    aplicarColores();
    actualizar(true);
    refrescar();
    guardar();
  };

  // Fila 1: estilo de los números
  const filaEstilo = crearFila('Números');
  ESTILOS.forEach(([clave, nombre]) => {
    const b = crearBoton(nombre, () => { ajustes.estilo = clave; aplicar(); });
    marcar(b, () => ajustes.estilo === clave);
    filaEstilo.appendChild(b);
  });

  // Filas de color y opacidad (hora y fecha)
  let pctH, pctF;
  const filaColor = (etiqueta, claveColor, claveOpacidad) => {
    const f = crearFila(etiqueta);
    COLORES.forEach(c => {
      const b = crearBoton('', () => { ajustes[claveColor] = c; aplicar(); }, 'col');
      b.style.background = c;
      marcar(b, () => ajustes[claveColor].toLowerCase() === c);
      f.appendChild(b);
    });
    const libre = document.createElement('input');       // cualquier otro color
    libre.type = 'color';
    libre.value = ajustes[claveColor];
    libre.addEventListener('input', () => { ajustes[claveColor] = libre.value; aplicar(); });
    f.appendChild(libre);

    const cambiar = paso => () => {
      ajustes[claveOpacidad] = limitar(Math.round((ajustes[claveOpacidad] + paso) * 100) / 100, 0.05, 1);
      aplicar();
    };
    const pct = document.createElement('span');
    pct.className = 'pct';
    f.appendChild(crearBoton('−', cambiar(-0.05)));
    f.appendChild(pct);
    f.appendChild(crearBoton('+', cambiar(0.05)));
    return pct;
  };
  pctH = filaColor('Hora', 'colH', 'opH');
  pctF = filaColor('Fecha', 'colF', 'opF');

  // Última fila: opciones
  const filaOpc = crearFila('Opciones');
  const b24 = crearBoton('24 horas', () => { ajustes.h24 = !ajustes.h24; aplicar(); });
  marcar(b24, () => ajustes.h24);
  const bSeg = crearBoton('Segundos', () => { ajustes.seg = !ajustes.seg; aplicar(); });
  marcar(bSeg, () => ajustes.seg);
  filaOpc.appendChild(b24);
  filaOpc.appendChild(bSeg);
  filaOpc.appendChild(crearBoton('Restablecer', () => {
    Object.assign(ajustes, POR_DEFECTO);
    aplicar();
  }));
  // El botón Cerrar va en una fila propia, abajo y al centro del cuadro
  const filaCierre = document.createElement('div');
  filaCierre.className = 'fila';
  filaCierre.style.justifyContent = 'center';
  filaCierre.appendChild(crearBoton('✕ Cerrar', () => panel.classList.remove('abierto')));
  panel.appendChild(filaCierre);

  // Botón en la barra para abrir el panel
  const abrirBtn = document.createElement('button');
  abrirBtn.textContent = '🕒 reloj';
  abrirBtn.onclick = ev => {
    ev.stopPropagation();
    panel.classList.toggle('abierto');
    showBar();
  };
  bar.appendChild(abrirBtn);

  aplicar();
  setInterval(actualizar, 1000);
   window.relojAPI = { dibujar, ajustes };
}


// ──────────────────────────────────────────────────────────────────────────
// 2) Temporizador y campanas
// (antes: temporizador.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Temporizador con voz, campanas y alarma =====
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
    /* Temporizador en marcha o en pausa: la hora y la fecha se quedan, y la cuenta aparece debajo, más pequeña */
    body.con-temp.temp-debajo #reloj > .hora{opacity:var(--oh)}
    body.con-temp.temp-debajo #reloj > .fecha{opacity:var(--of)}
    body.temp-debajo #tempBox{position:static;--dig:calc(var(--h) * .24);margin-top:calc(var(--h) * .03)}
    /* Los números del temporizador son anaranjados (las alarmas conservan el color de la hora) */
    body.t-naranja #tempBox{--ch:#ff8c1a}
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
    document.body.classList.toggle('temp-debajo', estado === 'corriendo' || estado === 'pausado');
    document.body.classList.toggle('t-naranja', !(estado === 'sonando' && infoSuena));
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
    document.body.classList.remove('con-temp', 'temp-debajo', 't-naranja');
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


// ──────────────────────────────────────────────────────────────────────────
// 2b) Cronómetro (cuenta hacia arriba)
// ──────────────────────────────────────────────────────────────────────────
// ===== Cronómetro: sale debajo de la hora (el mismo lugar del temporizador) y se maneja con iconos =====
//   Botón "⏱ cronómetro" en la barra > panel con iconos:  ↺ reiniciar · ▶/⏸ iniciar o pausar · 🚩 vuelta · ■ quitar · ✕ cerrar
//   Por voz: "inicia el cronómetro", "pausa", "continúa", "vuelta", "¿cuánto va?", "reinicia el cronómetro", "quita el cronómetro".
//   Si hay un temporizador o una alarma en pantalla, ellos tienen prioridad: el cronómetro se esconde (sigue contando) y vuelve al terminar.
{
  const CLAVE = 'rostroCronometro';
  const COLOR = '#6af4ff';               // color de los números del cronómetro (el temporizador es anaranjado)
  const API = window.relojAPI;           // dibuja los números con el estilo del reloj
  const dos = n => String(n).padStart(2, '0');
  const hablarSi = t => { if (typeof hablar === 'function') hablar(t); };

  let estado = 'inactivo';               // inactivo | corriendo | pausado   (pausado con 0 = "listo")
  let desde = 0, acum = 0, vueltas = [];  // vueltas: [{ total, parcial }]
  let tTick = null, claveVista = '';

  const transcurrido = () => (estado === 'corriendo' ? acum + (Date.now() - desde) : acum);
  const formato = ms => {
    const s = Math.floor(Math.max(0, ms) / 1000);
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    return h > 0 ? h + ':' + dos(m) + ':' + dos(x) : dos(m) + ':' + dos(x);
  };
  const decir = ms => {                  // "1 minuto y 30 segundos"
    const s = Math.floor(ms / 1000);
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60;
    const p = [];
    if (h) p.push(h + (h === 1 ? ' hora' : ' horas'));
    if (m) p.push(m + (m === 1 ? ' minuto' : ' minutos'));
    if (x || !p.length) p.push(x + (x === 1 ? ' segundo' : ' segundos'));
    return p.length > 1 ? p.slice(0, -1).join(', ') + ' y ' + p[p.length - 1] : p[0];
  };
  const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* La cuenta sale debajo de la hora y la fecha, más pequeña (igual que el temporizador en marcha) */
    #cronoBox{display:none;pointer-events:none;--ch:${COLOR};--dig:calc(var(--h) * .24);margin-top:calc(var(--h) * .03)}
    body.con-crono #cronoBox{display:block;animation:cronoEntra .6s ease}
    @keyframes cronoEntra{from{opacity:0}to{opacity:1}}
    body.con-temp #cronoBox{display:none !important}   /* el temporizador y las alarmas tienen prioridad */

    #panelCrono{position:fixed;z-index:20;left:50%;bottom:calc(8px + env(safe-area-inset-bottom,0px));translate:-50% 0;
      width:min(94vw,400px);box-sizing:border-box;padding:12px 14px 14px;background:rgba(7,14,24,.96);
      border:1px solid #1d3a52;border-radius:14px;color:#cfe9f5;font:600 12px system-ui,sans-serif;display:none}
    #panelCrono.abierto{display:block}
    #panelCrono .botones{display:flex;align-items:center;justify-content:center;gap:14px}
    #panelCrono button{display:flex;align-items:center;justify-content:center;width:48px;height:48px;padding:0;border-radius:50%;
      border:1px solid #1d3a52;background:#0b1624;color:#9bd7ee;transition:opacity .2s,background .15s}
    #panelCrono button svg{width:52%;height:52%;fill:currentColor;display:block}
    #panelCrono button:active{background:#12405c}
    #panelCrono button:disabled{opacity:.3}
    #panelCrono button.principal{width:64px;height:64px;color:${COLOR};border-color:${COLOR};background:rgba(106,244,255,.1)}
    #panelCrono button.cerrar{position:absolute;top:6px;right:6px;width:30px;height:30px;border-color:transparent;background:none;opacity:.7}
    #panelCrono .vueltas{max-height:4.8em;overflow-y:auto;text-align:center;line-height:1.6;margin:0 0 10px;opacity:.85;
      font-variant-numeric:tabular-nums}
    #panelCrono .vueltas:empty{display:none}
  `;
  document.head.appendChild(estilo);

  // ---------- Pantalla: debajo de la hora ----------
  const reloj = document.getElementById('reloj');
  const caja = document.createElement('div');
  caja.id = 'cronoBox';
  const horaC = document.createElement('div');
  horaC.className = 'hora';
  const fechaC = document.createElement('div');
  fechaC.className = 'fecha';
  caja.appendChild(horaC);
  caja.appendChild(fechaC);
  if (!API) {   // sin el reloj: estilo sencillo de respaldo
    horaC.style.cssText = 'font:700 8vmin/1 ui-monospace,monospace;color:' + COLOR + ';opacity:.8';
    fechaC.style.cssText = 'font:500 3vmin system-ui,sans-serif;color:' + COLOR + ';opacity:.6';
  }
  (reloj || document.body).appendChild(caja);

  // ---------- Iconos y panel ----------
  const svg = d => '<svg viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const I_PLAY = svg('M8 5v14l11-7z');
  const I_PAUSA = svg('M7 5h4v14H7zM13 5h4v14h-4z');
  const I_REINICIAR = svg('M12 5V1L7 6l5 5V7c3.31 0 6 2.69 6 6s-2.69 6-6 6-6-2.69-6-6H4c0 4.42 3.58 8 8 8s8-3.58 8-8-3.58-8-8-8z');
  const I_VUELTA = svg('M14.4 6L14 4H5v17h2v-7h5.6l.4 2h7V6z');
  const I_QUITAR = svg('M6 6h12v12H6z');
  const I_CERRAR = svg('M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z');

  const panel = document.createElement('div');
  panel.id = 'panelCrono';
  ['click', 'pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  const lista = document.createElement('div');
  lista.className = 'vueltas';
  const fila = document.createElement('div');
  fila.className = 'botones';
  const icono = (dibujo, titulo, alClic, clase) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = dibujo;
    b.title = titulo;
    b.setAttribute('aria-label', titulo);
    if (clase) b.className = clase;
    b.onclick = ev => { ev.stopPropagation(); alClic(); };
    return b;
  };
  const bReiniciar = icono(I_REINICIAR, 'Reiniciar a cero', () => reiniciar());
  const bMain = icono(I_PLAY, 'Iniciar', () => alternar(), 'principal');
  const bVuelta = icono(I_VUELTA, 'Vuelta', () => vuelta(false));
  const bQuitar = icono(I_QUITAR, 'Quitar el cronómetro', () => cancelar());
  const bCerrar = icono(I_CERRAR, 'Cerrar', () => cerrarPanel(), 'cerrar');
  [bReiniciar, bMain, bVuelta, bQuitar].forEach(b => fila.appendChild(b));
  panel.append(bCerrar, lista, fila);
  document.body.appendChild(panel);

  const renderVueltas = () => {
    lista.innerHTML = vueltas.slice(-4).map((v, k, arr) => {
      const n = vueltas.length - arr.length + k + 1;
      return 'Vuelta ' + n + ' · ' + formato(v.parcial) + ' · total ' + formato(v.total);
    }).reverse().join('<br>');
  };

  // ---------- Dibujar ----------
  const pintar = () => {
    const activo = estado !== 'inactivo', corre = estado === 'corriendo', t = transcurrido();
    document.body.classList.toggle('con-crono', activo);
    bMain.innerHTML = corre ? I_PAUSA : I_PLAY;
    const nombreMain = corre ? 'Pausar' : (acum > 0 ? 'Continuar' : 'Iniciar');
    bMain.title = nombreMain;
    bMain.setAttribute('aria-label', nombreMain);
    bVuelta.disabled = !corre;
    bReiniciar.disabled = !(corre || acum > 0);
    bQuitar.disabled = !activo;
    if (!activo) { claveVista = ''; return; }
    const ultima = vueltas[vueltas.length - 1];
    const etiqueta = corre ? (ultima ? 'Vuelta ' + vueltas.length + ' · ' + formato(ultima.parcial) : 'Cronómetro')
      : (acum > 0 ? 'Cronómetro · en pausa' : 'Cronómetro · listo');
    const texto = formato(t), est = API ? API.ajustes.estilo : '';
    const clave = est + '|' + texto + '|' + etiqueta;
    if (clave !== claveVista) {
      claveVista = clave;
      horaC.className = 'hora ' + est;
      horaC.innerHTML = API ? API.dibujar(texto) : texto;
      fechaC.innerHTML = '<span>' + etiqueta + '</span>';
    }
  };
  const guardar = () => {
    try {
      if (estado === 'inactivo' || (estado === 'pausado' && acum === 0)) localStorage.removeItem(CLAVE);
      else localStorage.setItem(CLAVE, JSON.stringify({ estado, desde, acum, vueltas }));
    } catch (e) {}
  };
  const arrancarTick = () => {
    clearInterval(tTick);
    tTick = estado === 'corriendo' ? setInterval(pintar, 250) : null;
  };

  // ---------- El cronómetro ----------
  const hayTempEnPantalla = () => document.body.classList.contains('con-temp');
  const iniciar = () => {                         // inicia, o continúa si estaba en pausa
    if (estado === 'corriendo') return true;
    if (hayTempEnPantalla()) { hablarSi('Hay un temporizador o una alarma en pantalla. Termínalo primero.'); return false; }
    if (estado === 'inactivo') { acum = 0; vueltas = []; }
    desde = Date.now();
    estado = 'corriendo';
    arrancarTick(); pintar(); renderVueltas(); guardar();
    return true;
  };
  const pausar = () => {
    if (estado !== 'corriendo') return false;
    acum = transcurrido();
    estado = 'pausado';
    arrancarTick(); pintar(); guardar();
    return true;
  };
  const alternar = () => { if (estado === 'corriendo') pausar(); else iniciar(); };
  const reiniciar = () => {                       // vuelve a cero y queda "listo" (se inicia con ▶)
    if (estado === 'inactivo') return false;
    acum = 0; vueltas = []; desde = Date.now();
    estado = 'pausado';
    arrancarTick(); pintar(); renderVueltas(); guardar();
    return true;
  };
  const vuelta = hablar_ => {
    if (estado !== 'corriendo') return null;
    const t = transcurrido();
    const previo = vueltas.length ? vueltas[vueltas.length - 1].total : 0;
    vueltas.push({ total: t, parcial: t - previo });
    pintar(); renderVueltas(); guardar();
    if (hablar_) hablarSi('Vuelta ' + vueltas.length + ': ' + decir(t - previo) + '.');
    return vueltas[vueltas.length - 1];
  };
  const cancelar = () => {
    estado = 'inactivo'; acum = 0; vueltas = [];
    arrancarTick(); pintar(); renderVueltas(); guardar();
  };
  const mostrarListo = () => { if (estado === 'inactivo') { estado = 'pausado'; acum = 0; vueltas = []; pintar(); renderVueltas(); } };

  const abrirPanel = () => {
    ['panelReloj', 'panelTemp'].forEach(id => { const o = document.getElementById(id); if (o) o.classList.remove('abierto'); });
    mostrarListo();                               // así ves de una vez dónde saldrá la cuenta
    panel.classList.add('abierto');
    renderVueltas();
  };
  function cerrarPanel() {
    panel.classList.remove('abierto');
    if (estado === 'pausado' && acum === 0) cancelar();   // si no se usó, se quita de la pantalla
  }

  // Botón en la barra
  const abrirBtn = document.createElement('button');
  abrirBtn.textContent = '⏱ cronómetro';
  abrirBtn.dataset.cat = 'Tiempo';
  abrirBtn.onclick = ev => {
    ev.stopPropagation();
    if (panel.classList.contains('abierto')) cerrarPanel(); else abrirPanel();
    showBar();
  };
  bar.appendChild(abrirBtn);
  // Si se toca otro botón de la barra (otro panel), este panel se cierra
  document.addEventListener('click', ev => {
    if (!panel.classList.contains('abierto')) return;
    const b = ev.target.closest && ev.target.closest('button');
    if (b && b !== abrirBtn && !panel.contains(b)) cerrarPanel();
  }, true);

  // ---------- Por voz (se revisa antes de mandar la frase a la IA) ----------
  const manejar = texto => {
    const t = normalizar(texto);
    if (t.split(' ').length > 10) return false;
    let otro = 'inactivo';
    try { if (window.temporizador) otro = window.temporizador.estado(); } catch (e) {}
    if (otro === 'sonando') return false;        // con una alarma sonando solo se atiende a la alarma
    const nombre = /\b(cronometro|crono)\b/.test(t);
    const activo = estado !== 'inactivo';
    if (!nombre && (!activo || otro !== 'inactivo')) return false;   // sin nombre, solo si el cronómetro está a la vista y no hay temporizador

    const reVuelta = /\b(vuelta|parcial|lap)\b/, rePausa = /\b(pausa|pausar|pausalo)\b/;
    const reSigue = /\b(continua|continuar|reanuda|reanudar|sigue|seguir|retoma|retomar)\b/;
    const reCuanto = /\bcuanto (va|lleva|marca|tiempo va|tiempo lleva|tiempo marca)\b|\bque tiempo (va|lleva|marca)\b/;

    if (nombre) {
      if (/\b(cancela|cancelar|apaga|apagar|quita|quitar|borra|borrar|elimina|eliminar|cierra|cerrar|oculta|ocultar)\b/.test(t)) {
        cancelar(); cerrarPanel(); hablarSi('Listo, quité el cronómetro.'); return true;
      }
      if (/\b(reinicia|reiniciar|resetea|resetear|reset|en cero|a cero|de nuevo|otra vez)\b/.test(t)) {
        if (reiniciar()) hablarSi('Cronómetro en cero.'); else hablarSi('El cronómetro no está en pantalla.');
        return true;
      }
      if (reCuanto.test(t)) {
        hablarSi(activo ? 'Van ' + decir(transcurrido()) + '.' : 'El cronómetro no está en marcha.'); return true;
      }
      if (rePausa.test(t) || /\b(deten|detener|detenlo|detente|para|parar|paralo|stop)\b/.test(t)) {
        if (pausar()) hablarSi('Detenido en ' + decir(transcurrido()) + '.'); else hablarSi(activo ? 'Ya está en pausa.' : 'El cronómetro no está en marcha.');
        return true;
      }
      if (reVuelta.test(t)) {
        if (!vuelta(true)) hablarSi('El cronómetro tiene que estar en marcha.');
        return true;
      }
      if (/\b(muestra|muestrame|abre|abrir|ver)\b/.test(t)) { abrirPanel(); return true; }
      // iniciar o continuar ("inicia el cronómetro", "pon un cronómetro", o solo "cronómetro")
      const continuaba = estado === 'pausado' && acum > 0;
      if (estado === 'corriendo') { hablarSi('Ya está corriendo. Van ' + decir(transcurrido()) + '.'); return true; }
      if (iniciar()) hablarSi(continuaba ? 'Seguimos. Van ' + decir(transcurrido()) + '.' : 'Cronómetro en marcha.');
      return true;
    }
    // Sin nombre, con el cronómetro a la vista: pausa, continúa, vuelta, "¿cuánto va?"
    if (rePausa.test(t)) { if (pausar()) hablarSi('Detenido en ' + decir(transcurrido()) + '.'); return true; }
    if (reSigue.test(t) && estado === 'pausado') { if (iniciar()) hablarSi('Seguimos. Van ' + decir(transcurrido()) + '.'); return true; }
    if (reVuelta.test(t) && estado === 'corriendo') { vuelta(true); return true; }
    if (reCuanto.test(t)) { hablarSi('Van ' + decir(transcurrido()) + '.'); return true; }
    return false;
  };
  const oyoSinCrono = oyo;
  oyo = function (texto) {
    try { if (manejar(texto)) return; } catch (e) {}
    oyoSinCrono(texto);
  };

  // ---------- Al abrir la página: continuar un cronómetro que estaba en marcha ----------
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || 'null');
    if (g && (g.estado === 'corriendo' || g.estado === 'pausado')) {
      estado = g.estado; desde = g.desde || 0; acum = g.acum || 0;
      vueltas = Array.isArray(g.vueltas) ? g.vueltas : [];
      if (estado === 'corriendo' && !desde) estado = 'pausado';
      arrancarTick(); pintar(); renderVueltas();
    }
  } catch (e) {}

  window.cronometro = {
    iniciar, pausar, reiniciar, vuelta: () => vuelta(false), cancelar,
    estado: () => estado, ms: transcurrido, manejar,
  };
}


// ──────────────────────────────────────────────────────────────────────────
// 3) Alarmas a una hora
// (antes: alarma.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Alarmas por voz (a una hora del día) =====
if (window.temporizador && window.temporizador.sonar) {
  const T = window.temporizador;
  const API = window.relojAPI;
  const CLAVE = 'rostroAlarmas';
  const PERMITIR_ALARMA_MEDIANOCHE = false;   // false = no existen alarmas a las 00:00 (ni guardadas ni nuevas)
  const dos = n => String(n).padStart(2, '0');
  const hablarSi = t => { if (typeof hablar === 'function') hablar(t); };

  const NOMBRES_DIA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const BONITO_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  // ---------- Guardado ----------
  let alarmas = [];       // { id, h, m, repetir: 'una' | 'diaria' | 'laborables', proxima, pospuesta }
  let ultimoId = 0;
  let pendiente = null;   // el personaje está esperando una respuesta: { tipo: 'hora' | 'quitar', hasta }

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(alarmas)); } catch (e) {} };

  const siguiente = a => {                       // la siguiente vez que sonará una alarma que se repite
    const d = new Date(a.proxima);
    d.setDate(d.getDate() + 1);
    d.setHours(a.h, a.m, 0, 0);
    if (a.repetir === 'laborables') while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    return d.getTime();
  };

  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    if (Array.isArray(g)) alarmas = g.filter(a => a && typeof a.proxima === 'number' && a.h >= 0 && a.h < 24 && a.m >= 0 && a.m < 60 &&
      (PERMITIR_ALARMA_MEDIANOCHE || !(a.h === 0 && a.m === 0)));   // se descartan las de medianoche que hubieran quedado guardadas
    guardar();
    alarmas.forEach(a => {
      ultimoId = Math.max(ultimoId, a.id || 0);
      if (a.repetir !== 'una') { let n = 0; while (a.proxima <= Date.now() - 120000 && n++ < 400) a.proxima = siguiente(a); }
    });
  } catch (e) {}

  // ---------- Entender la hora que se dice ----------
  // Devuelve { cand: [{h, m}], dia, repetir } o null si no hay una hora en la frase
  const interpretar = original => {
    let t = T.normalizar(original);
    t = t.replace(/\bde la manana\b/g, ' per_m ').replace(/\bde la madrugada\b/g, ' per_d ')
         .replace(/\bde la tarde\b/g, ' per_t ').replace(/\b(de la noche|por la noche)\b/g, ' per_n ')
         .replace(/\ba m\b|\bam\b/g, ' per_m ').replace(/\bp m\b|\bpm\b/g, ' per_t ');
    t = T.numerosACifras(t.replace(/\s+/g, ' ').trim());
    t = t.replace(/\b(las )?(24|veinticuatro) horas\b/g, ' ');   // "las 24 horas" es una duración, no una hora del reloj

    let repetir = 'una';
    const laborables = /\b(de lunes a viernes|entre semana|dias laborables|dias de semana|laborables)\b/;
    const diaria = /\b(todos los dias|cada dia|diaria|diariamente|todas las mananas|cada manana)\b/;
    if (laborables.test(t)) { repetir = 'laborables'; t = t.replace(laborables, ' '); }
    else if (diaria.test(t)) { repetir = 'diaria'; t = t.replace(diaria, ' '); }

    let dia = null;
    if (/\bpasado manana\b/.test(t)) dia = { tipo: 'pasado' };
    else if (/\bmanana\b/.test(t)) dia = { tipo: 'manana' };
    else if (/\bhoy\b/.test(t)) dia = { tipo: 'hoy' };
    else {
      const w = t.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/);
      if (w) dia = { tipo: 'semana', n: NOMBRES_DIA.indexOf(w[1]) };
    }

    let h = null, m = 0, especial = false;
    if (/\bmediodia\b/.test(t)) { h = 12; especial = true; }
    else if (/\bmedianoche\b/.test(t)) { h = 0; especial = true; }
    else {
      let r = t.match(/\b(\d{1,2}):(\d{2})\b/);
      if (r) { h = +r[1]; m = +r[2]; }
      else {
        r = t.match(/\b(?:a |de |para )?las? (\d{1,2})\b/);   // "a las 6", "de las 6", "para las 6", "a la 1"
        if (r) {
          h = +r[1];
          const resto = t.slice(r.index + r[0].length);
          let x;
          if ((x = resto.match(/^ y (media|cuarto|\d{1,2})\b/))) m = x[1] === 'media' ? 30 : x[1] === 'cuarto' ? 15 : +x[1];
          else if ((x = resto.match(/^ menos (cuarto|\d{1,2})\b/))) {
            const n = x[1] === 'cuarto' ? 15 : +x[1];
            h = h === 1 ? 12 : h === 0 ? 23 : h - 1;
            m = 60 - n;
          } else if ((x = resto.match(/^ (\d{2})\b/)) && +x[1] < 60) m = +x[1];
        }
      }
    }
    if (h === null || h > 24 || m > 59) return null;

    const per = (t.match(/\bper_([mtnd])\b/) || [])[1] || null;
    let cand;
    if (especial) cand = [{ h, m: 0 }];
    else if (h === 0 || h > 12) cand = [{ h: h % 24, m }];
    else if (per === 'm') cand = [{ h: h === 12 ? 12 : h, m }];
    else if (per === 't') cand = [{ h: h === 12 ? 12 : h + 12, m }];
    else if (per === 'n') cand = [{ h: h === 12 ? 0 : h >= 6 ? h + 12 : h, m }];
    else if (per === 'd') cand = [{ h: h === 12 ? 0 : h, m }];
    else cand = [{ h: h % 12, m }, { h: h % 12 + 12, m }];   // sin "de la mañana/tarde": se elige la más próxima
    return { cand, dia, repetir };
  };

  // Calcula cuándo sonará (la próxima vez que llegue esa hora)
  const resolver = (it, ahora) => {
    let cand = it.cand;
    if (cand.length > 1 && (it.repetir !== 'una' || (it.dia && it.dia.tipo !== 'hoy'))) cand = [cand[0]];   // para despertar: por la mañana
    const opciones = cand.map(c => {
      const d = new Date(ahora);
      d.setHours(c.h, c.m, 0, 0);
      if (it.dia && it.dia.tipo === 'manana') d.setDate(d.getDate() + 1);
      else if (it.dia && it.dia.tipo === 'pasado') d.setDate(d.getDate() + 2);
      else if (it.dia && it.dia.tipo === 'semana') d.setDate(d.getDate() + (it.dia.n - d.getDay() + 7) % 7);
      if (d.getTime() <= ahora) {
        if (!it.dia || it.dia.tipo === 'hoy') d.setDate(d.getDate() + 1);
        else if (it.dia.tipo === 'semana') d.setDate(d.getDate() + 7);
      }
      if (it.repetir === 'laborables') while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
      return { h: c.h, m: c.m, t: d.getTime() };
    });
    opciones.sort((a, b) => a.t - b.t);
    return opciones[0];
  };

  // ---------- Cómo se dicen y se muestran las horas ----------
  const decirHora = (h, m) => {
    if (h === 0 && m === 0) return 'medianoche';
    if (h === 12 && m === 0) return 'mediodía';
    const periodo = h < 6 ? 'de la madrugada' : h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche';
    let h12 = h % 12 || 12, resto;
    if (m === 0) resto = ' en punto';
    else if (m === 15) resto = ' y cuarto';
    else if (m === 30) resto = ' y media';
    else if (m === 45) { h12 = (h + 1) % 12 || 12; resto = ' menos cuarto'; }
    else resto = ' y ' + m;
    return (h12 === 1 ? 'la una' : 'las ' + h12) + resto + ' ' + periodo;
  };

  const textoHora = (h, m) => {
    if (API && !API.ajustes.h24) return (h % 12 || 12) + ':' + dos(m) + (h >= 12 ? ' PM' : ' AM');
    return dos(h) + ':' + dos(m);
  };

  const cuando = a => {
    const d = new Date(a.proxima), hoy = new Date(), man = new Date(hoy);
    man.setDate(man.getDate() + 1);
    let dia = '';
    if (a.repetir === 'diaria') dia = 'todos los días ';
    else if (a.repetir === 'laborables') dia = 'de lunes a viernes ';
    else if (d.toDateString() !== hoy.toDateString()) dia = d.toDateString() === man.toDateString() ? 'mañana ' : 'el ' + BONITO_DIA[d.getDay()] + ' ';
    return dia + 'a ' + decirHora(a.h, a.m);
  };

  // ---------- Indicador debajo de la fecha ----------
  const reloj = document.getElementById('reloj');
  let ind = null;
  if (reloj) {
    ind = document.createElement('div');
    ind.className = 'fecha alarmas';
    reloj.appendChild(ind);
  }
  const ordenadas = () => alarmas.slice().sort((a, b) => a.proxima - b.proxima);
  const pintarIndicador = () => {
    if (!ind) return;
    if (!alarmas.length) { ind.style.display = 'none'; return; }
    ind.style.display = '';
    ind.innerHTML = '<span>⏰ ' + ordenadas().slice(0, 3).map(a => textoHora(a.h, a.m)).join(' · ') + '</span>';
  };

  // ---------- Crear, quitar y consultar ----------
  const crear = it => {
    const r = resolver(it, Date.now());
    if (!PERMITIR_ALARMA_MEDIANOCHE && r.h === 0 && r.m === 0) { return; }   // sin avisar: así no molesta si llegó por error
    const a = { id: ++ultimoId, h: r.h, m: r.m, repetir: it.repetir, proxima: r.t };
    if (alarmas.some(x => x.h === a.h && x.m === a.m && x.repetir === a.repetir && !x.pospuesta)) {
      hablarSi('Ya la tenía programada.');
      return;
    }
    alarmas.push(a);
    guardar();
    pintarIndicador();
    hablarSi('Listo, sonará ' + cuando(a) + '.');
  };
  const quitarLista = lista => {
    alarmas = alarmas.filter(a => lista.indexOf(a) < 0);
    guardar();
    pintarIndicador();
  };
  const quitarTodas = () => {
    if (!alarmas.length) { hablarSi('No tienes nada programado.'); return; }
    quitarLista(alarmas.slice());
    hablarSi('Listo, quité todas.');
  };
  const quitarHora = it => {
    const lista = alarmas.filter(a => !a.pospuesta && it.cand.some(c => c.h === a.h && c.m === a.m));
    if (!lista.length) { hablarSi('No encuentro una a esa hora.'); return; }
    quitarLista(lista);
    hablarSi('Listo, quité la de ' + decirHora(lista[0].h, lista[0].m) + '.');
  };
  const listaTexto = () => ordenadas().map(a => decirHora(a.h, a.m)).join(', ');
  const listar = () => {
    if (!alarmas.length) hablarSi('No tienes nada programado.');
    else hablarSi('Tienes programado: ' + listaTexto() + '.');
  };

  // ---------- Comandos de voz ----------
  const manejar = texto => {
    const t = T.normalizar(texto);
    const ahora = Date.now();
    if (pendiente && ahora > pendiente.hasta) pendiente = null;
    const dicenAlarma = /\balarmas?\b/.test(t);
    const quitar = /\b(cancela|cancelar|cancelala|cancelalas|quita|quitar|quitala|quitalas|elimina|eliminar|eliminala|borra|borrar|borrala|apaga|apagar|apagala|desactiva|desactivar|olvida|olvidala)\b/.test(t);

    // Con la alarma sonando
    if (T.estado() === 'sonando') {
      if (/\b(pospon|posponer|posponla|posponlo|pospone|snooze|mas tarde|otro rato|minutos mas|minuto mas|unos minutos)\b/.test(t)) {
        const dur = T.duracionDe(texto) || 5 * 60000;
        T.detener();
        const d = new Date(ahora + dur);
        alarmas.push({ id: ++ultimoId, h: d.getHours(), m: d.getMinutes(), repetir: 'una', proxima: ahora + dur, pospuesta: true });
        guardar();
        pintarIndicador();
        hablarSi('Está bien, te aviso en ' + T.decir(dur) + '.');
        return true;
      }
      if (dicenAlarma && quitar) { T.detener(); return true; }
      return false;   // "listo", "para", etc. los resuelve el temporizador
    }

    // Respuesta a una pregunta del personaje
    if (pendiente) {
      const p = pendiente;
      pendiente = null;
      if (p.tipo === 'hora') {
        const it = interpretar(texto);
        if (it) { crear(it); return true; }
        return false;
      }
      if (p.tipo === 'quitar') {
        if (/\btodas?\b/.test(t)) { quitarTodas(); return true; }
        const it = interpretar(texto);
        if (it) { quitarHora(it); return true; }
        return false;
      }
    }

    // Consultar
    if (/\b(que alarmas|cuantas alarmas|cuales son mis alarmas|tengo (alguna |una |otra )?alarma|a que hora (es|esta) (mi|la) alarma|alarmas (tengo|hay|programadas|activas))\b/.test(t)) {
      listar();
      return true;
    }

    // Quitar
    if (dicenAlarma && quitar) {
      if (/\btodas\b/.test(t)) { quitarTodas(); return true; }
      const it = interpretar(texto);
      if (it) { quitarHora(it); return true; }
      if (!alarmas.length) { hablarSi('No tienes nada programado.'); return true; }
      if (alarmas.length === 1) { quitarHora({ cand: [{ h: alarmas[0].h, m: alarmas[0].m }] }); return true; }
      hablarSi('Tienes programado: ' + listaTexto() + '. ¿Cuál quito?');
      pendiente = { tipo: 'quitar', hasta: ahora + 15000 };
      return true;
    }

    // Crear
    const it = interpretar(texto);
    const despierta = /\b(despiertame|despertame|avisame a|recuerdame a)\b/.test(t);
    if ((dicenAlarma || despierta) && it) { crear(it); return true; }
    if (dicenAlarma && !it) {
      const dur = T.duracionDe(texto);
      if (dur) { T.iniciar(dur); hablarSi('Listo, ' + T.decir(dur) + '.'); return true; }   // "alarma en 10 minutos" = temporizador
      if (/\b(pon|ponme|poner|programa|programame|crea|configura|configurame|activa|agrega|nueva|otra)\b/.test(t)) {
        hablarSi('¿A qué hora?');
        pendiente = { tipo: 'hora', hasta: ahora + 15000 };
        return true;
      }
    }
    return false;
  };

  const oyoSinAlarma = oyo;
  oyo = function(texto){
    try { if (manejar(texto)) return; } catch (e) { console.error(e); }
    oyoSinAlarma(texto);
  };

  // ---------- Revisar cada segundo si llegó la hora ----------
  const revisar = () => {
    if (window.splashActivo) return;   // durante la presentación inicial no suena nada
    if (!alarmas.length || T.estado() === 'sonando') return;
    const ahora = Date.now();
    const a = ordenadas().filter(x => x.proxima <= ahora)[0];
    if (!a) return;
    const retraso = ahora - a.proxima;
    if (a.repetir === 'una') alarmas = alarmas.filter(x => x !== a);
    else a.proxima = siguiente(a);
    guardar();
    pintarIndicador();
    if (retraso > 120000) return;   // se pasó hace mucho (la página estaba cerrada o el teléfono apagado)
    T.sonar({
      texto: textoHora(a.h, a.m),
      etiqueta: a.pospuesta ? '¡De nuevo!' : '¡Alarma!',
      voz: a.h >= 5 && a.h < 12 ? '¡Buenos días! Ya es la hora.' : '¡Ya es la hora!',
      segundos: 90,
    });
  };
  setInterval(revisar, 1000);
  setInterval(pintarIndicador, 30000);
  pintarIndicador();

  window.alarmas = { crear: texto => manejar(texto), lista: () => alarmas.slice() };
} else {
  console.warn('alarma.js necesita la versión nueva de temporizador.js (cárgalo antes).');
}
