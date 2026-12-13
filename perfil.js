// ===== PERFIL: Rocky recuerda tu nombre, tu edad y tu cumpleaños =====
// Todo se guarda SOLO en este celular (localStorage). Al worker únicamente viajan el nombre y la edad
// (la IA los usa para hablarte con cercanía); el cumpleaños nunca sale del celular.
//
// Qué hace:
//  - La primera vez que le hablas, Rocky se presenta y te pregunta nombre, edad (opcional) y cumpleaños (opcional).
//  - Repite lo que entendió y espera un "sí" o un "no" antes de guardar.
//  - Te saluda por tu nombre y el día de tu cumpleaños te lo celebra.
//  - Órdenes por voz: "me llamo ...", "tengo ... años", "mi cumpleaños es el ... de ...",
//    "¿cómo me llamo?", "¿cuántos años tengo?", "¿cuándo es mi cumpleaños?" y "olvida mis datos".
(() => {
  const CLAVE = 'rocky_perfil';
  const CLAVE_FIESTA = 'rocky_cumple_celebrado';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS_MES = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  const SALUDO_ORIGINAL = 'Hola. ¿Cómo puedo ayudarte?';   // el de emociones.js (SALUDO_CORTO)

  let perfil = {};
  try { perfil = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(perfil)); } catch (e) {} };

  const oyoSinPerfil = oyo;                    // la cadena de siempre (comandos, IA...)

  // ---------- Utilidades de lectura ----------
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\bsetiembre\b/g, 'septiembre').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  const UNI = { cero: 0, un: 1, uno: 1, una: 1, primero: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
    diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19,
    veinte: 20, veintiuno: 21, veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25,
    veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };

  // Primer número que aparezca (en cifras o en palabras)
  function numeroEn(t) {
    const m = t.match(/\b\d{1,3}\b/);
    if (m) return parseInt(m[0], 10);
    const w = t.split(' ');
    for (let i = 0; i < w.length; i++) {
      if (DEC[w[i]] !== undefined) {
        let n = DEC[w[i]];
        if (w[i + 1] === 'y' && UNI[w[i + 2]] !== undefined && UNI[w[i + 2]] < 10) n += UNI[w[i + 2]];
        return n;
      }
      if (UNI[w[i]] !== undefined) return UNI[w[i]];
    }
    return null;
  }

  function leerEdad(t) {
    const n = numeroEn(t);
    return n !== null && n >= 3 && n <= 110 ? n : null;
  }

  function leerFecha(t) {
    const m = MESES.findIndex(x => new RegExp('\\b' + x + '\\b').test(t));
    if (m < 0) return null;
    const partes = t.split(new RegExp('\\b' + MESES[m] + '\\b'));
    let d = numeroEn(partes[0]);                 // "15 de marzo"
    if (d === null) d = numeroEn(partes[1] || ''); // "marzo 15"
    if (d === null || d < 1 || d > DIAS_MES[m]) return null;
    return { d, m };
  }

  const PARAR = new Set(['y', 'e', 'tengo', 'de', 'del', 'me', 'mi', 'es', 'soy', 'el', 'la', 'un', 'una', 'pues', 'gracias', 'tambien', 'por', 'favor', 'mucho', 'gusto']);
  const NO_NOMBRE = new Set(['si', 'no', 'nada', 'ahora', 'luego', 'despues', 'hola', 'que', 'como', 'cual', 'porque', 'nunca', 'mismo', 'ya']);
  function leerNombre(texto) {
    let t = texto.replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
    t = t.replace(/^(?:hola\s+)?(?:yo\s+)?(?:me llamo|mi nombre es|mi nombre|ll[aá]mame|me dicen|puedes llamarme|me puedes llamar|soy)\s+/i, '');
    const out = [];
    for (const w of t.split(' ')) {
      const n = norm(w);
      if (out.length === 0 && NO_NOMBRE.has(n)) return null;
      if (PARAR.has(n)) break;
      if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'-]{2,20}$/.test(w)) break;
      out.push(w[0].toUpperCase() + w.slice(1).toLowerCase());
      if (out.length === 2) break;
    }
    return out.length ? out.join(' ') : null;
  }

  const SI = /\b(si|sip|claro|correcto|exacto|asi es|aja|esta bien|perfecto|eso es|afirmativo|dale|ok|okay|vale|de acuerdo)\b/;
  const NO = /\b(no|nop|nope|incorrecto|negativo|equivocad[oa]|para nada)\b/;
  const OMITIR = /\b(ahora no|despues|luego|otro dia|mas tarde|no quiero|prefiero no|no me gusta|no deseo|paso|omitir|saltar|no se)\b/;
  const siNo = t => (NO.test(t) && !SI.test(t)) ? false : (SI.test(t) ? true : null);
  const quiereOmitir = t => OMITIR.test(t) || t === 'no';

  const fechaTexto = c => c.d + ' de ' + MESES[c.m];
  const claveHoy = () => { const h = new Date(); return h.getFullYear() + '-' + h.getMonth() + '-' + h.getDate(); };
  const esCumpleHoy = () => { const h = new Date(); return !!perfil.cumple && h.getDate() === perfil.cumple.d && h.getMonth() === perfil.cumple.m; };

  // ---------- La conversación para conocerte ----------
  let etapa = null;          // null = sin conversación; si no: 'nombre', 'conf-nombre', 'edad', 'conf-edad', 'cumple', 'conf-cumple'
  let pendiente = null;      // lo que entendió y espera que confirmes
  let consulta = null;       // la pregunta que le hiciste justo antes, para contestarla al terminar
  let tEspera = null;
  let desdeOrden = false;    // true si la conversación empezó con una orden suelta ("me llamo..."): entonces no sigue preguntando lo demás
  let preguntadoEnSesion = false;
  const saltados = new Set();
  const reint = {};

  function preguntar(nuevaEtapa, frase) {
    etapa = nuevaEtapa;
    try { atender(); } catch (e) {}
    clearTimeout(tEspera);
    tEspera = setTimeout(() => { if (etapa) { etapa = null; pendiente = null; consulta = null; } }, 30000);   // si no contestas, lo deja para otro momento
    try { if (emo === 'neutral') set('intriga'); } catch (e) {}
    hablar(frase);
  }

  function repetir(destino, frase) {         // no entendió: vuelve a preguntar (máximo 3 veces)
    reint[destino] = (reint[destino] || 0) + 1;
    if (reint[destino] > 3) { terminarFlujo('Lo dejamos por ahora. Cuando quieras me lo dices.'); return; }
    preguntar(destino, frase);
  }

  function terminarFlujo(frase, emocion) {
    etapa = null; pendiente = null;
    clearTimeout(tEspera);
    const c = consulta; consulta = null;
    try { atender(); } catch (e) {}
    if (emocion) { try { set(emocion); } catch (e) {} }
    hablar(frase, () => {
      setTimeout(() => { try { if (emo === 'alegria' || emo === 'intriga') set('neutral'); } catch (e) {} }, 800);
      if (c) { try { atender(); } catch (e) {} oyoSinPerfil(c); }
    });
  }

  function rechazar() {
    perfil.rechazos = (perfil.rechazos || 0) + 1;
    guardar();
    terminarFlujo('Está bien, sin problema. Cuando quieras, dime: me llamo, y tu nombre.');
  }

  function siguientePaso(prefijo) {
    const p = prefijo ? prefijo + ' ' : '';
    if (!perfil.nombre) return preguntar('nombre', p + '¿Cómo te llamas? Si prefieres no decirlo, di: ahora no.');
    if (perfil.edad == null && !saltados.has('edad')) return preguntar('edad', p + '¿Cuántos años tienes? Si prefieres no decirlo, di: prefiero no decirlo.');
    if (!perfil.cumple && !saltados.has('cumple')) return preguntar('cumple', p + '¿Cuándo es tu cumpleaños? Dime el día y el mes.');
    terminarFlujo(p + 'Listo, ' + perfil.nombre + '. Ya te recuerdo. Si algún día quieres que olvide tus datos, dime: olvida mis datos. ' +
      (consulta ? 'Ahora sí, voy con tu pregunta.' : '¿En qué te puedo ayudar?'), 'alegria');
  }

  // Procesa lo que dijiste mientras hay una conversación en curso
  function procesar(texto) {
    const t = norm(texto);
    switch (etapa) {
      case 'nombre': {
        if (quiereOmitir(t)) return rechazar();
        const n = leerNombre(texto);
        if (!n) return repetir('nombre', 'No te entendí bien. ¿Cómo te llamas?');
        pendiente = n;
        return preguntar('conf-nombre', '¿Te llamas ' + n + '?');
      }
      case 'conf-nombre': {
        const r = siNo(t);
        if (r === null) return repetir('conf-nombre', '¿Te llamas ' + pendiente + '? Responde sí o no.');
        if (!r) return repetir('nombre', 'Perdón. Dime tu nombre otra vez, despacio.');
        perfil.nombre = pendiente; guardar();
        if (desdeOrden) return terminarFlujo('Listo, lo recordaré.', 'alegria');
        return siguientePaso('Mucho gusto, ' + perfil.nombre + '.');
      }
      case 'edad': {
        if (quiereOmitir(t)) { saltados.add('edad'); return siguientePaso('Sin problema.'); }
        const n = leerEdad(t);
        if (n === null) return repetir('edad', 'No te entendí. ¿Cuántos años tienes?');
        pendiente = n;
        return preguntar('conf-edad', '¿Tienes ' + n + ' años?');
      }
      case 'conf-edad': {
        const r = siNo(t);
        if (r === null) return repetir('conf-edad', '¿Tienes ' + pendiente + ' años? Responde sí o no.');
        if (!r) return repetir('edad', 'Perdón. Dime tu edad otra vez.');
        perfil.edad = pendiente; guardar();
        if (desdeOrden) return terminarFlujo('Listo, lo recordaré.', 'alegria');
        return siguientePaso('Gracias.');
      }
      case 'cumple': {
        if (quiereOmitir(t)) { saltados.add('cumple'); return siguientePaso('Sin problema.'); }
        const f = leerFecha(t);
        if (!f) return repetir('cumple', 'No te entendí. Dime el día y el mes, por ejemplo: quince de marzo.');
        pendiente = f;
        return preguntar('conf-cumple', '¿Tu cumpleaños es el ' + fechaTexto(f) + '?');
      }
      case 'conf-cumple': {
        const r = siNo(t);
        if (r === null) return repetir('conf-cumple', '¿Tu cumpleaños es el ' + fechaTexto(pendiente) + '? Responde sí o no.');
        if (!r) return repetir('cumple', 'Perdón. Dime tu cumpleaños otra vez, con el día y el mes.');
        perfil.cumple = pendiente; guardar();
        if (desdeOrden) return terminarFlujo('Listo, lo recordaré.', 'alegria');
        return siguientePaso('Anotado.');
      }
    }
  }

  // ---------- Órdenes sueltas (cuando está atento) ----------
  function ordenPerfil(texto) {
    const t = norm(texto);
    if (/\b(olvida|borra|elimina)\b.*\b(mis datos|todo lo que sabes|mi informacion|mi nombre)\b/.test(t)) {
      perfil = {};
      try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE_FIESTA); } catch (e) {}
      saltados.clear();
      hablar('Listo, olvidé tus datos.');
      return true;
    }
    if (/\b(como me llamo|sabes mi nombre|cual es mi nombre|quien soy)\b/.test(t)) {
      hablar(perfil.nombre ? 'Te llamas ' + perfil.nombre + '.' : 'Todavía no lo sé. Dime: me llamo, y tu nombre.');
      return true;
    }
    if (/\b(cuantos anos tengo|que edad tengo)\b/.test(t)) {
      hablar(perfil.edad != null ? 'Tienes ' + perfil.edad + ' años.' : 'Todavía no lo sé. Dime: tengo, y tu edad.');
      return true;
    }
    if (/\bcuando es mi cumpleanos\b/.test(t)) {
      hablar(perfil.cumple ? 'Tu cumpleaños es el ' + fechaTexto(perfil.cumple) + '.' : 'Todavía no lo sé. Dime: mi cumpleaños es el, y el día y el mes.');
      return true;
    }
    if (/\b(me llamo|mi nombre es|llamame|puedes llamarme)\b/.test(t)) {
      const n = leerNombre(texto);
      if (n) { desdeOrden = true; pendiente = n; preguntar('conf-nombre', '¿Te llamas ' + n + '?'); return true; }
    }
    if (/\btengo\b/.test(t) && /\banos\b/.test(t)) {
      const n = leerEdad(t);
      if (n !== null) { desdeOrden = true; pendiente = n; preguntar('conf-edad', '¿Tienes ' + n + ' años?'); return true; }
    }
    if (/\b(mi cumpleanos|cumplo anos|naci)\b/.test(t)) {
      const f = leerFecha(t);
      if (f) { desdeOrden = true; pendiente = f; preguntar('conf-cumple', '¿Tu cumpleaños es el ' + fechaTexto(f) + '?'); return true; }
    }
    return false;
  }

  // ¿Es el momento de presentarse y preguntar? (primera vez, y sin insistir si ya dijo que no dos veces)
  function tocaPreguntar(texto) {
    if (perfil.nombre || preguntadoEnSesion || (perfil.rechazos || 0) >= 2) return false;
    try { if (window.comandos && window.comandos.interpretar(texto)) return false; } catch (e) {}   // si es una orden conocida, que se cumpla
    preguntadoEnSesion = true;
    desdeOrden = false;
    Object.keys(reint).forEach(k => delete reint[k]);
    const t = norm(texto);
    const saludo = t.split(' ').length <= 3 && /^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|que tal)\b/.test(t);
    if (!saludo) consulta = texto;
    siguientePaso(saludo ? '¡Hola! Soy Rocky, y me encantaría conocerte.' : 'Antes de contestarte, me encantaría conocerte.');
    return true;
  }

  // ---------- Se engancha a lo que oye Rocky ----------
  oyo = function (texto) {
    try {
      if (etapa) { if (!hablando) procesar(texto); return; }
      if (atento) {
        if (ordenPerfil(texto)) return;
        if (tocaPreguntar(texto)) return;
      }
    } catch (e) { console.error('perfil.js:', e); }
    oyoSinPerfil(texto);
  };

  // ---------- Saludo con tu nombre y fiesta de cumpleaños ----------
  const hablarSinPerfil = hablar;
  hablar = function (texto, despues) {
    if (texto === SALUDO_ORIGINAL && perfil.nombre) {
      let fiesta = false;
      try { fiesta = esCumpleHoy() && localStorage.getItem(CLAVE_FIESTA) !== claveHoy(); } catch (e) {}
      if (fiesta) {
        try { localStorage.setItem(CLAVE_FIESTA, claveHoy()); } catch (e) {}
        texto = '¡Feliz cumpleaños, ' + perfil.nombre + '! Hoy es tu día. ¿Cómo puedo ayudarte?';
        setTimeout(() => { try { choose('cumpleanos'); } catch (e) {} }, 300);
      } else {
        texto = 'Hola, ' + perfil.nombre + '. ¿Cómo puedo ayudarte?';
      }
    }
    hablarSinPerfil(texto, despues);
  };

  // Lo que se envía al worker (el cumpleaños NO se envía)
  window.perfilParaIA = () => perfil.nombre ? { nombre: perfil.nombre, edad: perfil.edad != null ? perfil.edad : null } : null;
})();
