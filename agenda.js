// ===== AGENDA: Rocky anota tus pendientes y te avisa a la hora =====
// Archivo independiente. Todo se guarda SOLO en este celular (localStorage).
//
// IMPORTANTE: Rocky es una página web, así que solo puede avisarte mientras está ABIERTO.
// Si estaba cerrado, te lo dice al abrirlo ("se te pasó...", "hoy tienes...").
//
// Por voz (cuando está atento):
//   Anotar:    "recuérdame llamar a mamá a las 5"
//              "anota que tengo cita con el dentista mañana a las 3 de la tarde"
//              "recuérdame en 20 minutos sacar la ropa"        (si falta algo, Rocky lo pregunta)
//   Consultar: "¿qué tengo pendiente hoy?" · "mi agenda" · "¿qué tengo mañana?"
//   Cerrar:    "ya lo hice" · "borra el pendiente del dentista" · "borra todos mis pendientes"
//   Cuando avisa: "listo" · "recuérdamelo en 10 minutos" · "bórralo"
// También hay un botón "📝 agenda" en el panel (sección Tiempo) para ver, agregar y borrar a mano.
(() => {
  const CLAVE = 'rocky_agenda';
  const SNOOZE_MIN = 10;                       // "recuérdamelo más tarde" sin decir cuánto
  const HORA_POR_DEFECTO = 8;                  // si dices solo el día ("mañana"), avisa a esta hora
  const AVISO_MAX_RETRASO_MIN = 10;            // si se pasó hace más que esto, no suena: se menciona al abrir
  const ESPERA_RESPUESTA_SEG = 30;

  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ---------- Datos ----------
  let items = [];                              // { id, texto, cuando (ms o null), avisado, hecho, creado }
  let ultimoId = 0;
  try {
    const g = JSON.parse(localStorage.getItem(CLAVE));
    if (Array.isArray(g)) items = g.filter(x => x && typeof x.texto === 'string');
  } catch (e) {}
  const haceSemana = Date.now() - 7 * 86400000;
  items = items.filter(x => !(x.hecho && (x.cuando || x.creado || 0) < haceSemana));   // los hechos se limpian solos tras una semana
  items.forEach(x => { ultimoId = Math.max(ultimoId, x.id || 0); });
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(items)); } catch (e) {} };

  const oyoSinAgenda = oyo;

  // ---------- Utilidades de texto ----------
  // plegar: quita tildes y pasa a minúsculas SIN cambiar el largo (así se puede cortar el texto original por posiciones)
  const CON = 'áéíóúüñÁÉÍÓÚÜÑ', SIN = 'aeiouunAEIOUUN';
  const plegar = s => s.replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, c => SIN[CON.indexOf(c)]).toLowerCase();
  const norm = s => plegar(s).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const mayus = s => s.charAt(0).toUpperCase() + s.slice(1);
  const dos = n => String(n).padStart(2, '0');

  const UNI = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10,
    once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20,
    veintiuno: 21, veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26,
    veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  function numTexto(s) {                       // "12", "quince", "treinta y cinco" -> número (o null)
    s = s.trim();
    if (/^\d+$/.test(s)) return parseInt(s, 10);
    const w = s.split(/\s+/);
    if (w.length === 1) return UNI[w[0]] !== undefined ? UNI[w[0]] : (DEC[w[0]] !== undefined ? DEC[w[0]] : null);
    if (w.length === 3 && DEC[w[0]] !== undefined && w[1] === 'y' && UNI[w[2]] !== undefined && UNI[w[2]] < 10) return DEC[w[0]] + UNI[w[2]];
    return null;
  }

  const inicioDia = ms => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const sumarDias = (ms, n) => { const d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); };

  // ---------- Entender "mañana a las 3 de la tarde", "en 20 minutos", "el lunes"... ----------
  const NUMW = '(\\d{1,2}|una|un|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)';
  function regexHora(desnuda) {
    return new RegExp('(?:\\ba\\s+)' + (desnuda ? '?' : '') + '\\bla[s]?\\s+' + NUMW +
      '(?::(\\d{2}))?(?:\\s*h\\b)?(?:\\s+y\\s+(media|cuarto|\\d{1,2})|\\s+menos\\s+(cuarto|\\d{1,2}))?(?:\\s+en\\s+punto)?');
  }

  function analizar(texto, opc) {
    opc = opc || {};
    const ahora = opc.ahora || Date.now();
    const hoy = inicioDia(ahora);
    let f = plegar(texto);
    const quitado = new Array(texto.length).fill(false);
    const buscar = rx => rx.exec(f);
    const quitar = m => {
      if (!m) return;
      for (let i = m.index; i < m.index + m[0].length; i++) quitado[i] = true;
      f = f.slice(0, m.index) + ' '.repeat(m[0].length) + f.slice(m.index + m[0].length);
    };

    // 1) La orden del principio ("recuérdame que...", "anota...")
    quitar(buscar(/^\s*(?:por favor\s+)?(?:recuerdame|recordarme|anota(?:me)?|apunta(?:me)?|agendame|agrega(?:me)?|pon(?:me)?(?:\s+un\s+recordatorio)?|nuevo\s+(?:pendiente|recordatorio))\b(?:\s+(?:en|a)\s+(?:mi|la)\s+(?:agenda|lista))?(?:\s+(?:que|de|para))?/));

    let cuandoRel = null;                      // "en 20 minutos"
    let dia = null;                            // medianoche del día pedido
    let hh = null, mm = 0, periodo = null, ampm = null;

    // 2) Cuenta regresiva
    let m;
    if ((m = buscar(/\ben\s+(?:una|1)\s+hora\s+y\s+media\b/))) { cuandoRel = 90 * 60000; quitar(m); }
    else if ((m = buscar(/\ben\s+media\s+hora\b/))) { cuandoRel = 30 * 60000; quitar(m); }
    else if ((m = buscar(/\ben\s+un\s+cuarto\s+de\s+hora\b/))) { cuandoRel = 15 * 60000; quitar(m); }
    else {
      const rx = /\ben\s+(\d+|[a-z]+(?:\s+y\s+[a-z]+)?)\s+(minutos?|min|horas?|dias?|semanas?)\b/;
      m = buscar(rx);
      if (m) {
        const n = numTexto(m[1]);
        if (n !== null && n > 0) {
          const u = m[2].charAt(0) === 'm' ? 60000 : m[2].charAt(0) === 'h' ? 3600000 : m[2].charAt(0) === 'd' ? 86400000 : 7 * 86400000;
          cuandoRel = n * u; quitar(m);
        }
      }
    }

    // 3) Momento del día
    if ((m = buscar(/\b(?:de|por|en)\s+la\s+(manana|tarde|noche|madrugada)\b/))) { periodo = m[1]; quitar(m); }
    if ((m = buscar(/\besta\s+(noche|tarde|manana)\b/))) { periodo = m[1]; dia = hoy; quitar(m); }
    if ((m = buscar(/(?<![a-z])([ap])\.?\s?m\b\.?/))) { ampm = m[1]; quitar(m); }
    if ((m = buscar(/\b(?:al\s+)?mediodia\b/))) { hh = 12; mm = 0; periodo = 'mediodia'; quitar(m); }
    if ((m = buscar(/\b(?:a\s+)?medianoche\b/))) { hh = 0; mm = 0; periodo = 'medianoche'; quitar(m); }

    // 4) La hora
    if (hh === null && cuandoRel === null) {
      m = buscar(regexHora(!!opc.desnuda));
      if (m) {
        hh = numTexto(m[1]);
        if (m[2]) mm = parseInt(m[2], 10);
        else if (m[3]) mm = m[3] === 'media' ? 30 : m[3] === 'cuarto' ? 15 : parseInt(m[3], 10);
        else if (m[4]) { const r = m[4] === 'cuarto' ? 15 : parseInt(m[4], 10); hh = (hh + 23) % 24; mm = 60 - r; }
        if (hh === null || hh > 24 || mm > 59) { hh = null; mm = 0; }
        else quitar(m);
      } else if (opc.desnuda) {                 // al responder "¿a qué hora?": basta con decir "5" o "5 y media"
        m = buscar(new RegExp('^\\s*' + NUMW + '(?::(\\d{2}))?(?:\\s+y\\s+(media|cuarto))?\\s*$'));
        if (m) { hh = numTexto(m[1]); mm = m[2] ? parseInt(m[2], 10) : (m[3] === 'media' ? 30 : m[3] === 'cuarto' ? 15 : 0); quitar(m); }
      }
    }

    // 5) El día
    if ((m = buscar(/\bpasado\s+manana\b/))) { dia = sumarDias(hoy, 2); quitar(m); }
    else if ((m = buscar(/\bmanana\b/))) { dia = sumarDias(hoy, 1); quitar(m); }
    else if ((m = buscar(/\bhoy\b/))) { dia = hoy; quitar(m); }
    else if ((m = buscar(/\b(?:la\s+)?(?:proxima\s+semana|semana\s+que\s+viene)\b/))) { dia = sumarDias(hoy, 7); quitar(m); }
    else {
      const rxFecha = new RegExp('\\b(?:el\\s+)?(\\d{1,2}|[a-z]+(?:\\s+y\\s+[a-z]+)?)\\s+de\\s+(' + MESES.map(plegar).join('|') + ')(?:\\s+(?:de|del)\\s+(\\d{4}))?\\b');
      const mf = buscar(rxFecha);
      const d = mf ? numTexto(mf[1]) : null;
      if (mf && d !== null && d >= 1 && d <= 31) {
        const mes = MESES.map(plegar).indexOf(mf[2]);
        let anio = mf[3] ? parseInt(mf[3], 10) : new Date(ahora).getFullYear();
        let t = new Date(anio, mes, d).getTime();
        if (!mf[3] && t < hoy) t = new Date(anio + 1, mes, d).getTime();
        dia = t; quitar(mf);
      } else {
        const mw = buscar(/\b(?:el\s+)?(?:proximo\s+|este\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/);
        if (mw) {
          const idx = DIAS.map(plegar).indexOf(mw[1]);
          let diff = (idx - new Date(hoy).getDay() + 7) % 7;
          if (diff === 0) diff = 7;
          dia = sumarDias(hoy, diff); quitar(mw);
        }
      }
    }

    // 6) Título: lo que queda del texto
    let titulo = texto.split('').map((c, i) => quitado[i] ? ' ' : c).join('').replace(/\s+/g, ' ').trim();
    const relleno = /^(?:que|de|del|para|a|al|en|y|por|me|mi)\s+/i;
    const relleno2 = /\s+(?:que|de|del|para|el|la|los|las|a|al|en|y|por|me|mi|un|una)$/i;
    for (let i = 0; i < 4; i++) titulo = titulo.replace(relleno, '').replace(relleno2, '');
    titulo = titulo.replace(/[,.;:]+$/, '').trim();
    if (titulo.length < 2) titulo = '';
    if (titulo) titulo = mayus(titulo);

    // 7) Armar el momento
    const res = { titulo, cuando: null, falta: null, pasado: false, dia };
    if (cuandoRel !== null) { res.cuando = ahora + cuandoRel; return res; }

    if (hh !== null) {
      if (ampm === 'p' && hh < 12) hh += 12;
      else if (ampm === 'a' && hh === 12) hh = 0;
      else if (periodo === 'tarde' && hh < 12) hh += 12;
      else if (periodo === 'noche') { if (hh >= 6 && hh < 12) hh += 12; else if (hh === 12) { hh = 0; if (dia !== null) dia = sumarDias(dia, 1); } }
      else if (periodo === 'madrugada' && hh === 12) hh = 0;
      else if (!periodo && !ampm && hh >= 1 && hh <= 6) hh += 12;     // "a las 5" se entiende como las 5 de la tarde
      if (periodo === 'medianoche' && dia !== null && dia === hoy) dia = sumarDias(hoy, 1);
      const sinPeriodo = !periodo && !ampm;
      let base = dia !== null ? dia : hoy;
      let t = base + hh * 3600000 + mm * 60000;
      if (dia === null && t <= ahora) {
        if (sinPeriodo && hh < 12 && t + 12 * 3600000 > ahora) t += 12 * 3600000;
        else t = sumarDias(base, 1) + hh * 3600000 + mm * 60000;
      }
      if (dia !== null && t < ahora - 60000) res.pasado = true;
      res.cuando = t;
      return res;
    }
    if (dia !== null) {
      if (dia === hoy) { res.falta = 'hora'; return res; }
      res.cuando = dia + HORA_POR_DEFECTO * 3600000;
      return res;
    }
    res.falta = 'cuando';
    return res;
  }

  // ---------- Decir una fecha/hora en palabras ----------
  function horaTexto(d) {
    const h = d.getHours(), mi = d.getMinutes();
    if (h === 0 && mi === 0) return 'a medianoche';
    if (h === 12 && mi === 0) return 'a las 12 del mediodía';
    let h12 = h % 12 || 12, min = '';
    if (mi === 15) min = ' y cuarto';
    else if (mi === 30) min = ' y media';
    else if (mi === 45) { h12 = (h + 1) % 12 || 12; min = ' menos cuarto'; }
    else if (mi !== 0) min = ':' + dos(mi);
    const hp = mi === 45 ? (h + 1) % 24 : h;
    const per = hp < 5 ? 'de la madrugada' : hp < 12 ? 'de la mañana' : hp < 19 ? 'de la tarde' : 'de la noche';
    return (h12 === 1 ? 'a la una' : 'a las ' + h12) + min + ' ' + per;
  }
  function diaTexto(ms, ahora) {
    const diff = Math.round((inicioDia(ms) - inicioDia(ahora || Date.now())) / 86400000);
    const d = new Date(ms);
    if (diff === 0) return 'hoy';
    if (diff === 1) return 'mañana';
    if (diff === -1) return 'ayer';
    if (diff > 1 && diff < 7) return 'el ' + DIAS[d.getDay()];
    return 'el ' + d.getDate() + ' de ' + MESES[d.getMonth()];
  }
  const cuandoTexto = (ms, ahora) => diaTexto(ms, ahora) + ' ' + horaTexto(new Date(ms));
  const corto = ms => mayus(diaTexto(ms)) + ' ' + dos(new Date(ms).getHours()) + ':' + dos(new Date(ms).getMinutes());

  // ---------- Sonido, vibración y nombre ----------
  let ctxA = null;
  function campanita() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ctxA) ctxA = new AC();
      if (ctxA.state === 'suspended') ctxA.resume();
      [[880, 0], [1320, 0.24]].forEach(([fr, d]) => {
        const o = ctxA.createOscillator(), g = ctxA.createGain(), t = ctxA.currentTime + d;
        o.type = 'sine'; o.frequency.value = fr;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.18, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
        o.connect(g); g.connect(ctxA.destination);
        o.start(t); o.stop(t + 1);
      });
    } catch (e) {}
  }
  const vibrar = () => { try { if (navigator.vibrate) navigator.vibrate([180, 90, 180]); } catch (e) {} };
  const nombreUsuario = () => { try { const p = window.perfilParaIA && window.perfilParaIA(); return p && p.nombre ? p.nombre : ''; } catch (e) { return ''; } };

  // ---------- Operaciones sobre la agenda ----------
  const pendientes = () => items.filter(x => !x.hecho).sort((a, b) => (a.cuando || 9e15) - (b.cuando || 9e15));
  let ultimoRef = null;                        // el último pendiente mencionado ("ya lo hice" se refiere a él)

  function agregar(texto, cuando) {
    const it = { id: ++ultimoId, texto, cuando: cuando || null, avisado: false, hecho: false, creado: Date.now() };
    items.push(it); guardar(); refrescarLista();
    return it;
  }
  function marcarHecho(it) { it.hecho = true; guardar(); refrescarLista(); }
  function borrar(it) { items = items.filter(x => x !== it); guardar(); refrescarLista(); }
  function posponer(it, ms) { it.cuando = Date.now() + ms; it.avisado = false; guardar(); refrescarLista(); }

  const PALABRAS_RELLENO = new Set(['borra', 'borrar', 'elimina', 'eliminar', 'quita', 'quitar', 'cancela', 'cancelar', 'el', 'la', 'los', 'las', 'de', 'del', 'mi', 'mis',
    'pendiente', 'pendientes', 'recordatorio', 'recordatorios', 'agenda', 'cita', 'citas', 'por', 'favor', 'que', 'tengo', 'un', 'una', 'para', 'sobre', 'ese', 'esa']);
  function buscarItem(t) {                     // el pendiente cuyo texto más se parezca a lo que dijiste
    const pal = t.split(' ').filter(w => w.length > 2 && !PALABRAS_RELLENO.has(w));
    if (!pal.length) return null;
    let mejor = null, punt = 0;
    pendientes().forEach(x => {
      const tt = norm(x.texto);
      const p = pal.filter(w => tt.indexOf(w) >= 0).length;
      if (p > punt) { punt = p; mejor = x; }
    });
    return mejor;
  }

  // ---------- Conversación ----------
  let etapa = null;                            // null | 'titulo' | 'cuando' | 'conf' | 'aviso' | 'borrar-todo'
  let borrador = null, reint = 0, tEspera = null, enAviso = [];

  function preguntar(nueva, frase, seg) {
    etapa = nueva;
    try { atender(); } catch (e) {}
    clearTimeout(tEspera);
    tEspera = setTimeout(() => { if (etapa) { etapa = null; borrador = null; } }, (seg || 30) * 1000);
    hablar(frase);
  }
  function terminar(frase, emocion) {
    etapa = null; borrador = null; reint = 0;
    clearTimeout(tEspera);
    try { atender(); } catch (e) {}
    if (emocion) { try { set(emocion); } catch (e) {} }
    hablar(frase, () => { setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800); });
  }
  const SI = /\b(si|sip|claro|correcto|exacto|asi es|aja|esta bien|perfecto|eso es|dale|ok|okay|vale|de acuerdo|guardalo|anotalo)\b/;
  const NO = /\b(no|nop|nope|incorrecto|negativo|equivocad[oa]|para nada)\b/;
  const siNo = t => (NO.test(t) && !SI.test(t)) ? false : (SI.test(t) ? true : null);
  const CANCELAR = /\b(cancela|cancelalo|olvidalo|olvida eso|no importa|dejalo|ya no)\b/;

  function iniciarAnotar(texto) {
    borrador = analizar(texto);
    reint = 0;
    continuarBorrador();
  }
  function continuarBorrador() {
    const b = borrador;
    if (!b.titulo) return preguntar('titulo', '¿Qué quieres que te recuerde?');
    if (b.pasado) return preguntar('cuando', 'Esa hora ya pasó. ¿Para cuándo lo anoto?');
    if (b.falta === 'hora') return preguntar('cuando', '¿A qué hora?');
    if (b.falta === 'cuando') return preguntar('cuando', '¿Cuándo te lo recuerdo?');
    preguntar('conf', 'Anoto: ' + b.titulo + ', ' + cuandoTexto(b.cuando) + '. ¿Está bien?');
  }
  function reintentar(frase) {
    if (++reint > 2) return terminar('Lo dejamos por ahora. Cuando quieras me lo dices otra vez.');
    preguntar(etapa, frase);
  }

  function procesar(texto) {
    const t = norm(texto);
    if (etapa === 'aviso') return respuestaAviso(texto, t);
    if (CANCELAR.test(t) && etapa !== 'conf') return terminar('Está bien, no anoto nada.');
    switch (etapa) {
      case 'titulo': {
        const r = analizar(texto, { desnuda: true });
        const tit = r.titulo || mayus(texto.trim());
        borrador.titulo = tit;
        if (r.cuando !== null && borrador.cuando === null) { borrador.cuando = r.cuando; borrador.falta = null; borrador.pasado = r.pasado; }
        return continuarBorrador();
      }
      case 'cuando': {
        const r = analizar(texto, { desnuda: true });
        if (r.cuando === null || r.pasado) return reintentar('No te entendí. Dime, por ejemplo: mañana a las 3 de la tarde, o: en 20 minutos.');
        if (borrador.dia && r.dia === null) {          // "¿a qué hora?" con el día ya dicho: se une
          const d = new Date(r.cuando);
          r.cuando = borrador.dia + d.getHours() * 3600000 + d.getMinutes() * 60000;
        }
        if (r.cuando < Date.now() - 60000) return reintentar('Esa hora ya pasó. ¿Para cuándo?');
        borrador.cuando = r.cuando; borrador.falta = null; borrador.pasado = false;
        return continuarBorrador();
      }
      case 'conf': {
        if (CANCELAR.test(t)) return terminar('Está bien, no anoto nada.');
        const r = siNo(t);
        if (r === null) return reintentar('¿Lo anoto? Responde sí o no.');
        if (!r) return terminar('Está bien, no lo anoto.');
        const it = agregar(borrador.titulo, borrador.cuando);
        ultimoRef = it;
        return terminar('Listo, anotado.', 'alegria');
      }
      case 'borrar-todo': {
        const r = siNo(t);
        if (r === true) { items = []; guardar(); refrescarLista(); return terminar('Listo, borré toda tu agenda.'); }
        return terminar('Está bien, no borro nada.');
      }
    }
  }

  // ---------- Órdenes sueltas ----------
  function leerPendientes(lista, intro) {
    const p = lista.slice(0, 4);
    if (!p.length) return;
    ultimoRef = p[0];
    const frases = p.map(x => x.texto + (x.cuando ? ', ' + cuandoTexto(x.cuando) : ''));
    const resto = lista.length > p.length ? ' Y ' + (lista.length - p.length) + ' más en tu agenda.' : '';
    hablar(intro + ' ' + frases.join('. ') + '.' + resto);
  }

  function comando(texto) {
    const t = norm(texto);

    // Borrar todo
    if (/\b(borra|elimina|vacia|limpia)\b.*\b(todos? (mis|los|las)|toda (mi|la)|mi) (pendientes|agenda|recordatorios)\b/.test(t) || /\b(borra|elimina|vacia|limpia) (la |mi )?agenda\b/.test(t)) {
      if (!pendientes().length) { hablar('Tu agenda ya está vacía.'); return true; }
      preguntar('borrar-todo', '¿Seguro que borro todos tus pendientes?');
      return true;
    }
    // Borrar uno
    if (/\b(borra|borrar|elimina|eliminar|quita|quitar|cancela|cancelar)\b.*\b(pendiente|recordatorio|cita)\b/.test(t)) {
      const it = buscarItem(t) || (pendientes().length === 1 ? pendientes()[0] : null);
      if (it) { borrar(it); hablar('Listo, borré: ' + it.texto + '.'); }
      else hablar(pendientes().length ? 'No encontré cuál. Dime una palabra del pendiente, por ejemplo: borra el pendiente del dentista.' : 'No tienes pendientes anotados.');
      return true;
    }
    // Ya lo hice
    if (/\b(ya lo hice|ya esta hecho|ya lo termine|ya termine|ya cumpli|ya lo cumpli|marcalo como hecho|marca como hecho)\b/.test(t)) {
      const it = (ultimoRef && !ultimoRef.hecho && items.indexOf(ultimoRef) >= 0) ? ultimoRef : null;
      if (it) { marcarHecho(it); ultimoRef = null; set('alegria'); hablar('¡Muy bien! Lo marqué como hecho.', () => setTimeout(() => { if (emo === 'alegria') set('neutral'); }, 800)); }
      else hablar('No sé a cuál te refieres. Dime: borra el pendiente, y una palabra de él.');
      return true;
    }
    // Consultar
    if (/\b(que|cuales|cuantos|cuantas|dime|leeme|lee)\b.*\b(pendientes?|recordatorios?|agenda|citas?)\b/.test(t) || /\bmi agenda\b/.test(t) ||
        /\bque tengo (para |que hacer )?(hoy|manana|esta semana|pendiente)\b/.test(t)) {
      const hoy = inicioDia(Date.now());
      let lista = pendientes(), intro = 'Tienes pendiente:', vacio = 'No tienes nada pendiente.';
      if (/\bhoy\b/.test(t)) { lista = lista.filter(x => x.cuando && x.cuando < hoy + 86400000); intro = 'Para hoy tienes:'; vacio = 'No tienes nada pendiente para hoy.'; }
      else if (/\bmanana\b/.test(t)) { lista = lista.filter(x => x.cuando && x.cuando >= hoy + 86400000 && x.cuando < hoy + 2 * 86400000); intro = 'Para mañana tienes:'; vacio = 'No tienes nada anotado para mañana.'; }
      else if (/\besta semana\b/.test(t)) { lista = lista.filter(x => x.cuando && x.cuando < hoy + 7 * 86400000); intro = 'Esta semana tienes:'; vacio = 'No tienes nada anotado para esta semana.'; }
      if (!lista.length) hablar(vacio); else leerPendientes(lista, intro);
      return true;
    }
    // Anotar
    if (/\b(recuerdame|recordarme|anota|anotame|apunta|apuntame|agendame|ponme un recordatorio|pon un recordatorio|nuevo pendiente|nuevo recordatorio)\b/.test(t) ||
        /\bagrega(me)?\b.*\b(agenda|lista de pendientes)\b/.test(t)) {
      iniciarAnotar(texto);
      return true;
    }
    return false;
  }

  // ---------- El aviso a la hora ----------
  function respuestaAviso(texto, t) {
    const it = enAviso.length ? enAviso[0] : null;
    const todos = enAviso.slice();
    const actuar = fn => { todos.forEach(fn); enAviso = []; };
    if (/\b(borralo|eliminalo|quitalo|borra|elimina)\b/.test(t)) { actuar(borrar); return terminar('Listo, lo borré.'); }
    if (/\b(recuerdame|recuerdamelo|despues|mas tarde|pospon|posponlo|otra vez|dentro de|en \d+|en un rato)\b/.test(t) && !/\bya lo hice\b/.test(t)) {
      const r = analizar(texto);
      let ms = SNOOZE_MIN * 60000;
      if (r.cuando !== null && r.cuando > Date.now()) ms = r.cuando - Date.now();
      actuar(x => posponer(x, ms));
      return terminar('Está bien, te aviso de nuevo ' + (ms >= 3600000 ? 'más tarde.' : 'en ' + Math.max(1, Math.round(ms / 60000)) + ' minutos.'));
    }
    if (/\b(listo|ya|hecho|gracias|ok|okay|vale|entendido|de acuerdo|perfecto|muchas gracias|ya lo hice|ya voy)\b/.test(t)) {
      actuar(marcarHecho); ultimoRef = null;
      return terminar('¡Perfecto!', 'alegria');
    }
    // No era una respuesta al aviso: se deja el aviso y se procesa normalmente
    etapa = null; clearTimeout(tEspera);
    if (!comando(texto)) oyoSinAgenda(texto);
  }

  // Banner en pantalla (sirve aunque Rocky tenga el micrófono apagado)
  const estilo = document.createElement('style');
  estilo.textContent = `
    #agAviso{position:fixed;z-index:45;left:50%;top:calc(12px + env(safe-area-inset-top,0px));translate:-50% -140%;
      width:min(88vw,380px);box-sizing:border-box;padding:10px 12px;border-radius:14px;color:#e8f6ff;
      background:rgba(7,14,24,.86);border:1px solid rgba(106,244,255,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 14px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .35s}
    #agAviso.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #agAviso .tit{font-size:11px;letter-spacing:.08em;color:#6af4ff;margin-bottom:4px}
    #agAviso .txt{margin:2px 0 8px;line-height:1.25}
    #agAviso .bt{display:flex;gap:6px;flex-wrap:wrap}
    #agAviso button,#agCaja button{font:600 12px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.7);
      border:1px solid rgba(29,58,82,.9);border-radius:999px;padding:6px 11px}
    #agAviso button:active,#agCaja button:active{background:rgba(18,64,92,.9)}
    #agCaja{position:fixed;z-index:44;right:calc(10px + env(safe-area-inset-right,0px));
      bottom:calc(102px + env(safe-area-inset-bottom,0px));width:min(92vw,340px);box-sizing:border-box;
      max-height:calc(100dvh - 130px - env(safe-area-inset-bottom,0px));overflow-y:auto;overscroll-behavior:contain;padding:10px;
      background:rgba(7,14,24,.82);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border:1px solid rgba(29,58,82,.8);
      border-radius:14px;color:#cfe9f5;font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transform:translateY(8px);
      transition:opacity .2s,transform .2s}
    #agCaja.on{opacity:1;pointer-events:auto;transform:none}
    #agCaja .cab{display:flex;justify-content:space-between;align-items:center;margin-bottom:6px}
    #agCaja .it{display:flex;align-items:center;gap:6px;padding:6px 4px;border-top:1px solid rgba(29,58,82,.6)}
    #agCaja .it .c{flex:1;min-width:0}
    #agCaja .it .c b{display:block;font-weight:600;overflow-wrap:anywhere}
    #agCaja .it .c i{font-style:normal;font-size:11px;opacity:.65}
    #agCaja .it.hecho .c{opacity:.45;text-decoration:line-through}
    #agCaja .vacio{opacity:.6;padding:8px 2px;font-weight:500}
    #agCaja .nuevo{display:flex;flex-direction:column;gap:5px;border-top:1px solid rgba(29,58,82,.8);margin-top:6px;padding-top:8px}
    #agCaja input{font:500 13px system-ui,sans-serif;color:#e8f6ff;background:rgba(4,10,18,.8);border:1px solid rgba(29,58,82,.9);
      border-radius:8px;padding:6px 8px;box-sizing:border-box;width:100%;color-scheme:dark}
  `;
  document.head.appendChild(estilo);

  const aviso = document.createElement('div');
  aviso.id = 'agAviso';
  document.body.appendChild(aviso);
  const cerrarAviso = () => aviso.classList.remove('on');

  function mostrarAviso(lista) {
    aviso.innerHTML = '';
    const tit = document.createElement('div'); tit.className = 'tit'; tit.textContent = '🔔 PENDIENTE';
    const txt = document.createElement('div'); txt.className = 'txt'; txt.textContent = lista.map(x => x.texto).join(' · ');
    const bt = document.createElement('div'); bt.className = 'bt';
    const boton = (t, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = ev => { ev.stopPropagation(); fn(); cerrarAviso(); etapa === 'aviso' && (etapa = null); enAviso = []; }; bt.appendChild(b); };
    boton('✓ Listo', () => lista.forEach(marcarHecho));
    boton('+10 min', () => lista.forEach(x => posponer(x, 10 * 60000)));
    boton('+1 hora', () => lista.forEach(x => posponer(x, 3600000)));
    boton('🗑', () => lista.forEach(borrar));
    aviso.append(tit, txt, bt);
    aviso.classList.add('on');
  }

  function avisar(lista) {
    lista.forEach(x => { x.avisado = true; });
    guardar(); refrescarLista();
    ultimoRef = lista[0];
    const n = nombreUsuario();
    const frase = (n ? 'Oye, ' + n + '. ' : 'Oye. ') + (lista.length === 1
      ? 'Tienes pendiente: ' + lista[0].texto + '.'
      : 'Tienes ' + lista.length + ' pendientes: ' + lista.map(x => x.texto).join(', ') + '.');
    campanita(); vibrar();
    mostrarAviso(lista);
    const listo = (typeof despertar === 'function' && emo === 'dormir') ? despertar() : Promise.resolve();
    listo.then(() => {
      try { set('alegria'); } catch (e) {}
      hablar(frase + (escuchando ? ' Dime listo, o dime: recuérdamelo en diez minutos.' : ''), () => {
        setTimeout(() => { try { if (emo === 'alegria') set('neutral'); } catch (e) {} }, 800);
        if (escuchando && aviso.classList.contains('on')) { enAviso = lista.slice(); preguntar('aviso', null, ESPERA_RESPUESTA_SEG); }
      });
    });
  }
  // preguntar() habla; para el aviso solo hay que quedarse esperando respuesta
  const preguntarOriginal = preguntar;
  preguntar = function (nueva, frase, seg) {
    if (nueva === 'aviso') {
      etapa = 'aviso';
      try { atender(); } catch (e) {}
      clearTimeout(tEspera);
      tEspera = setTimeout(() => { if (etapa === 'aviso') { etapa = null; enAviso = []; } }, (seg || 30) * 1000);
      return;
    }
    preguntarOriginal(nueva, frase, seg);
  };

  // Cada segundo: ¿llegó la hora de algo?
  setInterval(() => {
    if (window.splashActivo || hablando || etapa) return;
    try { if (window.temporizador && window.temporizador.estado() === 'sonando') return; } catch (e) {}
    const ahora = Date.now();
    const vencidos = pendientes().filter(x => x.cuando && !x.avisado && x.cuando <= ahora);
    if (!vencidos.length) return;
    const recientes = vencidos.filter(x => ahora - x.cuando <= AVISO_MAX_RETRASO_MIN * 60000);
    if (recientes.length) avisar(recientes);
  }, 1000);

  // Al abrir: un resumen de lo de hoy y de lo que se pasó mientras estaba cerrado
  let resumenHecho = false, primerMomento = 0;
  setInterval(() => {
    if (resumenHecho || window.splashActivo || !escuchando) return;
    if (!primerMomento) primerMomento = Date.now();
    if (Date.now() - primerMomento < 8000 || hablando || etapa) return;
    resumenHecho = true;
    const ahora = Date.now(), hoy = inicioDia(ahora);
    const pasados = pendientes().filter(x => x.cuando && x.cuando < ahora && (x.avisado || ahora - x.cuando > AVISO_MAX_RETRASO_MIN * 60000));
    const deHoy = pendientes().filter(x => x.cuando && x.cuando >= ahora && x.cuando < hoy + 86400000);
    if (!pasados.length && !deHoy.length) return;
    pasados.forEach(x => { x.avisado = true; });
    guardar();
    const partes = [];
    if (pasados.length) partes.push('Se te pasó: ' + pasados.slice(0, 3).map(x => x.texto).join(', ') + '.');
    if (deHoy.length) partes.push('Hoy tienes: ' + deHoy.slice(0, 3).map(x => x.texto + ' ' + horaTexto(new Date(x.cuando))).join(', ') + '.');
    ultimoRef = (pasados[0] || deHoy[0]);
    hablar(partes.join(' '));
  }, 2000);

  // ---------- Lista en pantalla (botón del panel) ----------
  const caja = document.createElement('div');
  caja.id = 'agCaja';
  document.body.appendChild(caja);
  let abierta = false;

  function refrescarLista() {
    if (!abierta) return;
    caja.innerHTML = '';
    const cab = document.createElement('div'); cab.className = 'cab';
    const b = document.createElement('b'); b.textContent = '📝 Agenda';
    const x = document.createElement('button'); x.type = 'button'; x.textContent = '✕'; x.onclick = ev => { ev.stopPropagation(); cerrarLista(); };
    cab.append(b, x); caja.appendChild(cab);

    const lista = pendientes().concat(items.filter(i => i.hecho).sort((a, b2) => (b2.cuando || 0) - (a.cuando || 0)).slice(0, 3));
    if (!lista.length) { const v = document.createElement('div'); v.className = 'vacio'; v.textContent = 'No tienes pendientes. Dile a Rocky: "recuérdame..."'; caja.appendChild(v); }
    lista.forEach(it => {
      const fila = document.createElement('div'); fila.className = 'it' + (it.hecho ? ' hecho' : '');
      const c = document.createElement('div'); c.className = 'c';
      const t = document.createElement('b'); t.textContent = it.texto;
      const w = document.createElement('i'); w.textContent = it.cuando ? corto(it.cuando) : 'sin hora';
      c.append(t, w);
      fila.appendChild(c);
      if (!it.hecho) { const ok = document.createElement('button'); ok.type = 'button'; ok.textContent = '✓'; ok.onclick = ev => { ev.stopPropagation(); marcarHecho(it); }; fila.appendChild(ok); }
      const del = document.createElement('button'); del.type = 'button'; del.textContent = '🗑'; del.onclick = ev => { ev.stopPropagation(); borrar(it); }; fila.appendChild(del);
      caja.appendChild(fila);
    });

    const nuevo = document.createElement('div'); nuevo.className = 'nuevo';
    const txt = document.createElement('input'); txt.type = 'text'; txt.placeholder = 'Nuevo pendiente...'; txt.maxLength = 120;
    const cuando = document.createElement('input'); cuando.type = 'datetime-local';
    const d = new Date(Date.now() + 3600000); d.setMinutes(0, 0, 0);
    cuando.value = d.getFullYear() + '-' + dos(d.getMonth() + 1) + '-' + dos(d.getDate()) + 'T' + dos(d.getHours()) + ':' + dos(d.getMinutes());
    const add = document.createElement('button'); add.type = 'button'; add.textContent = '+ Agregar';
    add.onclick = ev => {
      ev.stopPropagation();
      const tx = txt.value.trim(); if (!tx) { txt.focus(); return; }
      const ms = cuando.value ? new Date(cuando.value).getTime() : null;
      agregar(mayus(tx), ms && !isNaN(ms) ? ms : null);
    };
    nuevo.append(txt, cuando, add); caja.appendChild(nuevo);
  }
  function abrirLista() { abierta = true; refrescarLista(); caja.classList.add('on'); }
  function cerrarLista() { abierta = false; caja.classList.remove('on'); }
  document.addEventListener('click', ev => { if (abierta && !ev.target.closest('#agCaja')) cerrarLista(); });
  caja.addEventListener('click', ev => ev.stopPropagation());

  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Tiempo', '📝 agenda', () => setTimeout(abrirLista, 60));
  }

  // ---------- Se engancha a lo que oye Rocky ----------
  oyo = function (texto) {
    try {
      if (etapa) { if (!hablando) procesar(texto); return; }
      if (atento && comando(texto)) return;
    } catch (e) { console.error('agenda.js:', e); }
    oyoSinAgenda(texto);
  };

   window.agenda = {
    anotar: (texto, cuando) => agregar(texto, cuando),
    lista: () => items.slice(),
    marcar: id => { const it = items.find(x => x.id === id); if (it) marcarHecho(it); },
    borrar: id => { const it = items.find(x => x.id === id); if (it) borrar(it); },
    _analizar: analizar, _cuandoTexto: cuandoTexto
  };
})();
