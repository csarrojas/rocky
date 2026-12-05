// ===== Calendario por voz: "muéstrame el mes de enero del 2020" =====
// Se carga AL FINAL, después de alarma.js.
// Los ojos se desvanecen, aparece el mes (domingo primero) y se marcan los feriados de Perú.
{
  // ---------- Ajustes (puedes cambiarlos) ----------
  const SEGUNDOS_VISIBLE = 60;     // se cierra solo después de este tiempo (0 = se queda hasta cerrarlo)
  const HABLAR_RESUMEN = true;     // true = además dice los feriados del mes en voz alta
  const PAIS = 'PE';               // por ahora solo existe Perú (ver FERIADOS_POR_PAIS más abajo)

  // Días especiales que tú quieras marcar (puentes, días no laborables, cumpleaños...).
  // Formato:  'AAAA-MM-DD': 'Nombre'
  const EXTRAS = {
    // '2026-07-27': 'Día no laborable (sector público)',
  };

  // ---- LÓGICA ----
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
                 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const DIAS_CORTOS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const ANIO_MIN = 1583, ANIO_MAX = 9999;      // calendario gregoriano

  // ---------- Feriados de Perú ----------
  // [mes, día, nombre, primer año en que fue feriado nacional]
  const FIJOS_PE = [
    [1, 1, 'Año Nuevo', 1992],
    [5, 1, 'Día del Trabajo', 1992],
    [6, 7, 'Batalla de Arica y Día de la Bandera', 2024],   // Ley 31788 (jun 2023)
    [6, 29, 'San Pedro y San Pablo', 1992],
    [7, 23, 'Día de la Fuerza Aérea del Perú', 2023],       // Ley 31822 (jul 2023)
    [7, 28, 'Fiestas Patrias', 1992],
    [7, 29, 'Fiestas Patrias', 1992],
    [8, 6, 'Batalla de Junín', 2022],                       // Ley 31530 (jul 2022)
    [8, 30, 'Santa Rosa de Lima', 1992],
    [10, 8, 'Combate de Angamos', 1992],
    [11, 1, 'Todos los Santos', 1992],
    [12, 8, 'Inmaculada Concepción', 1992],
    [12, 9, 'Batalla de Ayacucho', 2022],                   // Ley 31381 (dic 2021)
    [12, 25, 'Navidad', 1992],
  ];
  const DESDE_PE = 1992;   // la lista de feriados vigente parte del D. Leg. 713 (fines de 1991)

  // Domingo de Pascua (algoritmo de Meeus/Jones/Butcher) -> [mes 1-12, día]
  const pascua = a => {
    const A = a % 19, B = Math.floor(a / 100), C = a % 100, D = Math.floor(B / 4), E = B % 4;
    const F = Math.floor((B + 8) / 25), G = Math.floor((B - F + 1) / 3);
    const H = (19 * A + B - D - G + 15) % 30, I = Math.floor(C / 4), K = C % 4;
    const L = (32 + 2 * E + 2 * I - H - K) % 7, M = Math.floor((A + 11 * H + 22 * L) / 451);
    const mes = Math.floor((H + L - 7 * M + 114) / 31), dia = ((H + L - 7 * M + 114) % 31) + 1;
    return [mes, dia];
  };

  const feriadosPeru = a => {
    if (a < DESDE_PE) return [];
    const lista = FIJOS_PE.filter(f => a >= f[3]).map(f => ({ m: f[0] - 1, d: f[1], n: f[2] }));
    const [pm, pd] = pascua(a);
    [[-3, 'Jueves Santo'], [-2, 'Viernes Santo']].forEach(([desp, nombre]) => {
      const f = new Date(Date.UTC(a, pm - 1, pd + desp));
      lista.push({ m: f.getUTCMonth(), d: f.getUTCDate(), n: nombre });
    });
    return lista;
  };

  // Para agregar otro país: una función que reciba el año y devuelva [{m (0-11), d, n}]
  const FERIADOS_POR_PAIS = { PE: { nombre: 'Perú', desde: DESDE_PE, calcular: feriadosPeru } };
  const PAIS_ACTUAL = FERIADOS_POR_PAIS[PAIS] || FERIADOS_POR_PAIS.PE;

  const feriadosDelMes = (a, m) => {
    const lista = PAIS_ACTUAL.calcular(a).filter(f => f.m === m).map(f => ({ d: f.d, n: f.n, extra: false }));
    Object.keys(EXTRAS).forEach(k => {
      const p = k.split('-').map(Number);
      if (p[0] === a && p[1] - 1 === m) lista.push({ d: p[2], n: EXTRAS[k], extra: true });
    });
    return lista.sort((x, y) => x.d - y.d);
  };

  // ---------- Entender lo que se dice ----------
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d)[.\s](?=\d{3}\b)/g, '$1')               // "2.020" o "2 020" -> "2020"
    .replace(/[¿?¡!;,:.()"']/g, ' ').replace(/\s+/g, ' ').trim();

  const NOMBRES_MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
                       'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const mesDe = t => {
    for (let i = 0; i < 12; i++) if (new RegExp('\\b' + NOMBRES_MES[i] + '\\b').test(t)) return i;
    return /\bsetiembre\b/.test(t) ? 8 : -1;
  };

  const UNI = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8,
    nueve: 9, diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
    dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintidos: 22, veintitres: 23,
    veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  const CEN = { cien: 100, ciento: 100, doscientos: 200, trescientos: 300, cuatrocientos: 400, quinientos: 500,
    seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };
  const esNum = k => k in UNI || k in DEC || k in CEN || k === 'mil' || /^\d+$/.test(k);

  // Año dicho con cifras ("2020") o con palabras ("dos mil veinte", "mil novecientos noventa y cinco")
  const anioDe = t => {
    const c = t.match(/\b([1-9]\d{3})\b/);
    if (c) return Number(c[1]);
    const tk = t.split(' ');
    for (let i = 0; i < tk.length; i++) {
      if (!esNum(tk[i])) continue;
      const run = [];
      let j = i;
      while (j < tk.length && (esNum(tk[j]) || (tk[j] === 'y' && run.length && j + 1 < tk.length && esNum(tk[j + 1])))) {
        run.push(tk[j]); j++;
      }
      i = j;
      if (!run.includes('mil')) continue;
      let tot = 0, cur = 0;
      run.forEach(k => {
        if (k === 'y') return;
        if (k === 'mil') { tot += (cur || 1) * 1000; cur = 0; }
        else cur += (k in UNI ? UNI[k] : k in DEC ? DEC[k] : k in CEN ? CEN[k] : Number(k));
      });
      if (tot + cur >= 1000) return tot + cur;
    }
    return null;
  };

  const anioRelativo = (t, aHoy) => {
    if (/\b(ano pasado|ano anterior|ultimo ano)\b/.test(t)) return aHoy - 1;
    if (/\b(proximo ano|ano que viene|ano siguiente|ano entrante)\b/.test(t)) return aHoy + 1;
    if (/\beste ano\b/.test(t)) return aHoy;
    return null;
  };

  const VERBO = /\b(muestra|muestrame|mostrar|mostrarme|ensena|ensename|ensenar|abre|abrir|ver|veo)\b/;
  const CIERRA = /\b(cierra|cierralo|cerrar|quita|quitalo|quitar|oculta|ocultalo|ocultar|esconde|escondelo|esconder|vuelve|volver|regresa|regresar|salir|sal|listo|gracias|basta|ya esta|ya termine|ojos|apaga|apagalo)\b/;

  const desplazar = (m, a, delta) => {
    const idx = a * 12 + m + delta;
    return { m: ((idx % 12) + 12) % 12, a: Math.floor(idx / 12) };
  };

  // Devuelve qué hacer: {tipo:'mostrar', m, a} | {tipo:'preguntar', anio} | {tipo:'cerrar'} | {tipo:'cancelar'} | null
  // ctx = { abierto, vis:{m,a}, hoy:{m,a}, pendiente:{anio}|null }
  const interpretar = (texto, ctx) => {
    const t = norm(texto);
    if (!t) return null;
    if (/\b(temporizador|timer|cuenta regresiva|cuenta atras|alarma)\b/.test(t)) return null;
    const tk = t.split(' ');
    const { abierto, vis, hoy, pendiente } = ctx;
    const mes = mesDe(t);
    const anio = anioDe(t);
    const relAnio = anio === null ? anioRelativo(t, hoy.a) : null;
    const pideVer = VERBO.test(t);
    const calend = /\bcalendario\b/.test(t);
    const dicePedido = calend || /\bmes\b/.test(t);
    const mostrar = (m, a) => ({ tipo: 'mostrar', m, a });

    // Le pregunté "¿de qué mes?" y ahora contesta
    if (pendiente) {
      if (mes >= 0) return mostrar(mes, anio !== null ? anio : relAnio !== null ? relAnio : pendiente.anio);
      if (/\b(cancela|olvidalo|nada|no)\b/.test(t)) return { tipo: 'cancelar' };
    }

    // Un mes concreto: "muéstrame el mes de enero del 2020"
    if (mes >= 0 && (dicePedido || (pideVer && tk.length <= 8) || (abierto && tk.length <= 4))) {
      const a = anio !== null ? anio : relAnio !== null ? relAnio : (abierto ? vis.a : hoy.a);
      return mostrar(mes, a);
    }

    // Un año sin mes
    if (mes < 0 && anio !== null && (dicePedido || (abierto && tk.length <= 4))) {
      return abierto ? mostrar(vis.m, anio) : { tipo: 'preguntar', anio };
    }

    // Mes anterior / siguiente / actual
    const puedePedir = pideVer || calend || abierto;
    if (puedePedir && mes < 0 && anio === null) {
      const base = abierto ? vis : hoy;
      if (abierto && /\b(ano siguiente|proximo ano|ano que viene)\b/.test(t)) { const r = desplazar(vis.m, vis.a, 12); return mostrar(r.m, r.a); }
      if (abierto && /\b(ano anterior|ano pasado)\b/.test(t)) { const r = desplazar(vis.m, vis.a, -12); return mostrar(r.m, r.a); }
      const sig = /\b(mes siguiente|siguiente mes|proximo mes|mes proximo|mes que viene|mes entrante)\b/.test(t) ||
                  (abierto && /\b(siguiente|proximo|adelante|avanza|avanzar)\b/.test(t));
      const ant = /\b(mes anterior|anterior mes|mes pasado|pasado mes|ultimo mes|mes previo)\b/.test(t) ||
                  (abierto && /\b(anterior|atras|previo|retrocede|retroceder)\b/.test(t));
      if (sig) { const r = desplazar(base.m, base.a, 1); return mostrar(r.m, r.a); }
      if (ant) { const r = desplazar(base.m, base.a, -1); return mostrar(r.m, r.a); }
      if (/\b(este mes|mes actual|mes en curso|mes de hoy|hoy)\b/.test(t) && (pideVer || calend)) return mostrar(hoy.m, hoy.a);
    }

    // Solo "calendario"
    if (!abierto && calend && (pideVer || tk.length <= 3)) return mostrar(hoy.m, hoy.a);

    // Cerrar
    if (abierto && CIERRA.test(t) && tk.length <= 6) return { tipo: 'cerrar' };
    return null;
  };

  // Lo que dice en voz alta
  const resumenHablado = (m, a) => {
    const base = MESES[m] + ' de ' + a;
    if (a < PAIS_ACTUAL.desde) return base + '. Antes de ' + PAIS_ACTUAL.desde + ' no tengo feriados.';
    const fer = feriadosDelMes(a, m);
    if (!fer.length) return base + '. No hay feriados.';
    const lista = fer.map(f => 'el ' + f.d + ', ' + f.n).join('; ');
    return base + '. ' + (fer.length === 1 ? 'Hay un feriado: ' : 'Hay ' + fer.length + ' feriados: ') + lista + '.';
  };
  // ---- FIN LÓGICA ----

  // ---------- Estilos ----------
  // Letra redondeada y amable (si no hay internet usa la redondeada del propio teléfono)
  const fuente = document.createElement('link');
  fuente.rel = 'stylesheet';
  fuente.href = 'https://fonts.googleapis.com/css2?family=Nunito:wght@500;700;800&display=swap';
  document.head.appendChild(fuente);

  const estilo = document.createElement('style');
  estilo.textContent = `
    /* Los ojos se desvanecen al aparecer el calendario y vuelven despacio al cerrarlo */
    #face{transition:opacity .8s ease .3s}
    body.con-cal #face{opacity:0;transition:opacity .8s ease}

    #cal{position:fixed;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;
      --c:min(12vw,10vmin);                                   /* tamaño de cada día */
      background:radial-gradient(120% 90% at 50% 0%,#2a2358 0%,#17204a 55%,#0d1633 100%);
      color:#f4eeff;font-family:"Nunito","SF Pro Rounded","Arial Rounded MT Bold",ui-rounded,"Segoe UI",system-ui,sans-serif;
      opacity:0;visibility:hidden;transition:opacity .6s ease,visibility 0s linear .6s;
      padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)}
    body.con-cal #cal{opacity:1;visibility:visible;transition:opacity .9s ease .5s,visibility 0s}

    #cal .tarjeta{display:flex;flex-direction:column;align-items:center;gap:calc(var(--c) * .22);
      padding:calc(var(--c) * .5) calc(var(--c) * .45);border-radius:calc(var(--c) * .9);
      background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);
      box-shadow:0 2vmin 6vmin rgba(0,0,0,.35)}

    #cal .cab{width:100%;display:flex;align-items:center;justify-content:space-between;gap:calc(var(--c) * .3)}
    #cal .tit{flex:1;text-align:center;font-size:calc(var(--c) * .72);font-weight:800;line-height:1.1;color:#ffd9a8;letter-spacing:.01em}
    #cal .tit b{font-weight:700;color:#9ff0d4;margin-left:.2em}
    #cal .nav{width:calc(var(--c) * .8);height:calc(var(--c) * .8);min-width:36px;min-height:36px;border-radius:50%;border:0;
      background:rgba(255,255,255,.14);color:#ffe9cc;font-size:calc(var(--c) * .5);font-weight:800;line-height:1;font-family:inherit;padding:0;
      display:flex;align-items:center;justify-content:center}
    #cal .nav:active{background:rgba(255,255,255,.28)}
    #cal .cerrar{position:absolute;top:calc(2vmin + env(safe-area-inset-top,0px));right:calc(2.4vmin + env(safe-area-inset-right,0px));
      width:max(8vmin,38px);height:max(8vmin,38px);border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#f4eeff;
      font-size:4.4vmin;font-weight:700;line-height:1;font-family:inherit;padding:0;display:flex;align-items:center;justify-content:center}
    #cal .cerrar:active{background:rgba(255,255,255,.26)}

    #cal .sem,#cal .dias{display:grid;grid-template-columns:repeat(7,var(--c));gap:calc(var(--c) * .1)}
    #cal .sem div{text-align:center;font-size:calc(var(--c) * .34);font-weight:800;color:#c9c2ff;letter-spacing:.03em}
    #cal .sem .dom{color:#ff9fb2}
    #cal .dias{grid-auto-rows:var(--c)}

    #cal .d{display:flex;align-items:center;justify-content:center;border-radius:50%;
      font-size:calc(var(--c) * .46);font-weight:700;color:#f4eeff;font-variant-numeric:tabular-nums}
    #cal .d.dom{color:#ff9fb2}
    #cal .d.fer{background:linear-gradient(145deg,#ffd37a,#ffab5e);color:#4a2a00;font-weight:800;
      box-shadow:0 .6vmin 1.6vmin rgba(255,171,94,.35)}
    #cal .d.ext{border:2px dashed #9ff0d4;color:#9ff0d4}
    /* Feriados del mes, en letra pequeña al pie (no ensanchan la tarjeta) */
    #cal .ley{width:0;min-width:100%;display:flex;flex-direction:column;gap:calc(var(--c) * .06);text-align:center;
      font-size:calc(var(--c) * .27);line-height:1.25;font-weight:600;color:#ffd9a8}
    #cal .ley .vacio{color:#a9a4d6}
    #cal .ley .ext{color:#9ff0d4}
    #cal .ley b{font-weight:800}
    #cal .d.hoy{box-shadow:0 0 0 calc(var(--c) * .07) #9ff0d4 inset}
    @media (orientation:portrait){#cal{--c:11vw}}
    #cal .d.hoy.fer{box-shadow:0 0 0 calc(var(--c) * .07) #9ff0d4 inset,0 .6vmin 1.6vmin rgba(255,171,94,.35)}
  `;
  document.head.appendChild(estilo);

  // ---------- Elementos ----------
  const cal = document.createElement('div');
  cal.id = 'cal';
  cal.innerHTML =
    '<button class="cerrar" data-n="x" aria-label="Cerrar">✕</button>' +
    '<div class="tarjeta">' +
      '<div class="cab">' +
        '<button class="nav" data-n="-1" aria-label="Mes anterior">‹</button>' +
        '<div class="tit"></div>' +
        '<button class="nav" data-n="1" aria-label="Mes siguiente">›</button>' +
      '</div>' +
      '<div class="grilla"></div>' +
      '<div class="ley"></div>' +
    '</div>';
  document.body.appendChild(cal);
  const titEl = cal.querySelector('.tit');
  const grillaEl = cal.querySelector('.grilla');
  const leyEl = cal.querySelector('.ley');

  let vis = null, abierto = false, pendiente = null, cierraTimer = null;

  // ---------- Dibujar un mes ----------
  const dibujar = (m, a) => {
    const fer = feriadosDelMes(a, m);
    const porDia = {};
    fer.forEach(f => { porDia[f.d] = f; });
    const inicio = new Date(Date.UTC(a, m, 1)).getUTCDay();     // 0 = domingo
    const total = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
    const h = new Date();
    const hoyDia = (h.getFullYear() === a && h.getMonth() === m) ? h.getDate() : -1;

    titEl.innerHTML = MESES[m] + ' <b>' + a + '</b>';

    let html = '<div class="sem">' + DIAS_CORTOS.map((d, i) => '<div' + (i === 0 ? ' class="dom"' : '') + '>' + d + '</div>').join('') + '</div>';
    html += '<div class="dias">';
    for (let i = 0; i < inicio; i++) html += '<div></div>';
    for (let d = 1; d <= total; d++) {
      const c = ['d'];
      if ((inicio + d - 1) % 7 === 0) c.push('dom');
      if (porDia[d]) c.push(porDia[d].extra ? 'ext' : 'fer');
      if (d === hoyDia) c.push('hoy');
      html += '<div class="' + c.join(' ') + '">' + d + '</div>';
    }
    grillaEl.innerHTML = html + '</div>';

    let ley = '';
    if (!fer.length) {
      ley = '<div class="vacio">' + (a < PAIS_ACTUAL.desde ? 'Sin datos de feriados antes de ' + PAIS_ACTUAL.desde : 'Sin feriados este mes') + '</div>';
    } else {
      fer.forEach(f => {
        ley += '<div' + (f.extra ? ' class="ext"' : '') + '><b>' + DIAS_CORTOS[(inicio + f.d - 1) % 7] + ' ' + f.d + '</b> · ' + f.n + '</div>';
      });
    }
    leyEl.innerHTML = ley;
  };

  // ---------- Abrir y cerrar ----------
  const programarCierre = () => {
    clearTimeout(cierraTimer);
    if (SEGUNDOS_VISIBLE > 0) cierraTimer = setTimeout(cerrar, SEGUNDOS_VISIBLE * 1000);
  };

  function mostrar(m, a, conVoz){
    if (!(a >= ANIO_MIN && a <= ANIO_MAX)) {
      if (conVoz && typeof hablar === 'function') hablar('Solo puedo mostrar años entre ' + ANIO_MIN + ' y ' + ANIO_MAX + '.');
      return;
    }
    vis = { m, a };
    dibujar(m, a);
    abierto = true;
    document.body.classList.add('con-cal');
    programarCierre();
    if (conVoz && HABLAR_RESUMEN && typeof hablar === 'function') hablar(resumenHablado(m, a));
  }

  function cerrar(){
    clearTimeout(cierraTimer);
    abierto = false;
    document.body.classList.remove('con-cal');
  }

  const mover = delta => {
    if (!abierto) return;
    const r = desplazar(vis.m, vis.a, delta);
    mostrar(r.m, r.a, false);
  };

  // Botones dentro del calendario
  cal.addEventListener('click', ev => {
    ev.stopPropagation();
    if (typeof keepAwake === 'function') keepAwake();
    const b = ev.target.closest('button[data-n]');
    if (!b) return;
    if (b.dataset.n === 'x') cerrar(); else mover(Number(b.dataset.n));
  });

  // Deslizar el dedo a los lados cambia de mes
  let tx = 0, ty = 0;
  cal.addEventListener('touchstart', e => {
    if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }
  }, { passive: true });
  cal.addEventListener('touchend', e => {
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) mover(dx < 0 ? 1 : -1);
  }, { passive: true });

  // Si suena la alarma o el temporizador, el calendario se va para que se vea y se pueda apagar
  new MutationObserver(() => { if (abierto && face.classList.contains('t-suena')) cerrar(); })
    .observe(face, { attributes: true, attributeFilter: ['class'] });

  // ---------- Voz ----------
  const manejar = texto => {
    if (face.classList.contains('t-suena')) return false;      // deja que la alarma se apague con su propia voz
    if (pendiente && Date.now() > pendiente.hasta) pendiente = null;
    const h = new Date();
    const accion = interpretar(texto, {
      abierto, vis, hoy: { m: h.getMonth(), a: h.getFullYear() }, pendiente,
    });
    if (pendiente && !(accion && accion.tipo === 'mostrar')) pendiente = null;
    if (!accion) return false;
    if (accion.tipo === 'mostrar') { pendiente = null; mostrar(accion.m, accion.a, true); }
    else if (accion.tipo === 'preguntar') {
      pendiente = { anio: accion.anio, hasta: Date.now() + 15000 };
      if (typeof hablar === 'function') hablar('¿De qué mes?');
    }
    else if (accion.tipo === 'cerrar') cerrar();
    return true;
  };

  const oyoSinCal = oyo;
  oyo = function(texto){
    try { if (manejar(texto)) return; } catch (e) { console.error(e); }
    oyoSinCal(texto);
  };

  // ---------- Botón en la barra ----------
  const btn = document.createElement('button');
  btn.textContent = '📅 calendario';
  btn.onclick = ev => {
    ev.stopPropagation();
    const h = new Date();
    if (abierto) cerrar(); else mostrar(h.getMonth(), h.getFullYear(), false);
    showBar();
  };
  bar.appendChild(btn);
}
