// ===== Reloj 2: hora digital con 5 estilos, colores y opacidad editables =====
// REEMPLAZA a reloj.js: va en el mismo lugar donde estaba esa línea (antes de climas.js)
{
  const CLAVE = 'rostroReloj2';

  // Valores con los que arranca (si el panel no los ha cambiado)
  const POR_DEFECTO = {
    estilo: 'siete',      // siete | puntos | fino | terminal | contorno
    colH: '#a6f5b1',      // color de la hora (verde claro)
    colF: '#a6f5b1',      // color de la fecha
    opH: 0.45,            // opacidad de la hora (1 = sólido, menos = más tenue)
    opF: 0.35,            // opacidad de la fecha
    h24: true,            // true = 24 horas, false = 12 horas
    seg: true,            // mostrar segundos
  };

  const ESTILOS = [['siete', '7 segmentos'], ['puntos', 'Matriz de puntos'], ['fino', 'Delgado'],
                   ['terminal', 'Terminal'], ['contorno', 'Contorno']];
  const COLORES = ['#a6f5b1', '#39ff14', '#7dffe0', '#6af4ff', '#ffffff', '#ffe08a', '#ff9aa8', '#c9b3ff'];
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
  filaOpc.appendChild(crearBoton('✕ Cerrar', () => panel.classList.remove('abierto')));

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
