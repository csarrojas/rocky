// ===== COMANDOS DE VOZ: emociones, "cuánto falta para...", hora y fecha =====
// Se cargan después de tiempo.js. Todo lo que no sea un comando sigue su camino hacia la IA.
//
//   EMOCIONES   "ponte contento", "alegre", "sonríe", "ponte triste", "duérmete", "despierta"...
//   CUENTA      "¿cuánto falta para Navidad?", "para el 25 de diciembre", "para las 5 de la tarde"...
//   HORA/FECHA  "¿qué hora es?", "¿qué día es hoy?"
//
// Para agregar sinónimos edita la tabla EMOCIONES (están escritos sin tildes y en minúscula).
{
  // ===== AJUSTES (edita aquí) =====
  const VOLVER_A_NEUTRAL_TRAS = 15;   // segundos que dura una emoción pedida por voz (0 = se queda hasta otra orden)
  const MAX_PALABRAS = 8;             // una frase más larga que esto se considera conversación y va a la IA

  // ===== TABLA DE EMOCIONES =====
  //   d = frases que ya son una orden por sí solas ("sonríe", "duérmete")
  //   a = palabras que cuentan como orden si dices "ponte ..." / "cara de ..." o si las dices solas ("alegre")
  // El orden importa: lo más específico va primero ("feliz navidad" antes que "feliz").
  const EMOCIONES = [
    { e: 'dormir',      d: ['duermete', 'a dormir', 'a la cama', 'buenas noches', 'descansa', 'a descansar', 'cierra los ojos'],
                        a: ['dormid[oa]', 'dormir'] },
    { e: 'despertar',   d: ['despierta', 'despiertate', 'levantate', 'a despertar', 'arriba'], a: [] },
    { e: 'cumpleanos',  d: ['feliz cumpleanos'], a: ['cumpleanos', 'pastel de cumpleanos'] },
    { e: 'navidad',     d: ['feliz navidad', 'jo jo jo', 'ho ho ho'], a: ['navidad', 'navideno', 'navidena', 'papa noel', 'santa claus'] },
    { e: 'halloween',   d: ['feliz halloween'], a: ['halloween', 'dia de brujas', 'bruja', 'fantasma'] },
    { e: 'nublado',     d: [], a: ['nublado', 'nubes', 'nuboso', 'dia nublado'] },
    { e: 'lluvioso',    d: [], a: ['lluvioso', 'lluvia', 'llueve', 'lloviendo', 'dia de lluvia'] },
    { e: 'estrellada',  d: ['noche estrellada', 'cielo estrellado'], a: ['estrellada', 'estrellas'] },
    { e: 'acalorado',   d: ['que calor'], a: ['acalorad[oa]', 'calor', 'con calor', 'sudando', 'sofocad[oa]', 'caluros[oa]'] },
    { e: 'mariposa',    d: ['mira la mariposa', 'sigue la mariposa'], a: ['mariposa'] },
    { e: 'conejito',    d: ['mira el conejito', 'sigue al conejito'], a: ['conejito', 'conejo'] },
    { e: 'nerd',        i: ['inteligente', 'list[oa]'], d: ['ponte los lentes', 'ponte lentes'], a: ['nerd', 'geek', 'estudios[oa]', 'sabelotodo', 'lentes'] },
    { e: 'enamorado',   d: ['enamorate'], a: ['enamorad[oa]', 'romantic[oa]', 'amor', 'corazones', 'corazon'] },
    { e: 'intriga',     d: ['levanta la ceja'], a: ['intrigad[oa]', 'curios[oa]', 'sospechos[oa]', 'desconfiad[oa]', 'intriga', 'esceptic[oa]'] },
    { e: 'pensativo',   d: ['piensa', 'reflexiona', 'ponte a pensar'], a: ['pensativ[oa]', 'pensando', 'reflexiv[oa]'] },
    { e: 'asustado',    d: ['asustate', 'ponte a temblar'], a: ['asustad[oa]', 'miedo', 'con miedo', 'aterrad[oa]', 'espantad[oa]', 'temblando'] },
    { e: 'sorprendido', d: ['sorprendete'], a: ['sorprendid[oa]', 'sorpresa', 'asombrad[oa]', 'impresionad[oa]', 'wow'] },
    { e: 'aburrido',    d: ['aburrete'], a: ['aburrid[oa]', 'aburrimiento'] },
    { e: 'avergonzado', d: ['avergonzate'], a: ['avergonzad[oa]', 'verguenza', 'timid[oa]', 'sonrojad[oa]', 'apenad[oa]'] },
    { e: 'enfermo',     d: ['enfermate'], a: ['enferm[oa]', 'fiebre', 'resfriad[oa]', 'con gripe'] },
    { e: 'emocionado',  d: ['emocionate'], a: ['emocionad[oa]', 'entusiasmad[oa]', 'ilusionad[oa]', 'emocion', 'con emocion'] },
    { e: 'llorando',    d: ['llora', 'ponte a llorar'], a: ['llorando', 'llorar', 'sollozando', 'lagrimas'] },
    { e: 'tristeza',    d: ['entristecete'], a: ['triste', 'tristeza', 'deprimid[oa]', 'melancolic[oa]', 'desanimad[oa]'] },
    { e: 'enojo',       i: ['brav[oa]'], d: ['enojate', 'enfadate', 'molestate'], a: ['enojad[oa]', 'enfadad[oa]', 'molest[oa]', 'furios[oa]', 'rabia', 'rabios[oa]', 'enojo'] },
    { e: 'sueno',       d: ['bosteza', 'tienes sueno', 'estas cansad[oa]'], a: ['somnolient[oa]', 'adormilad[oa]', 'con sueno', 'cansad[oa]'] },
    { e: 'alegria',     d: ['sonrie', 'sonreir', 'riete', 'reirte', 'sonriele'], a: ['content[oa]', 'alegre', 'feliz', 'alegria', 'sonriente', 'de buen humor', 'animad[oa]'] },
    { e: 'neutral',     d: ['calmate', 'calma', 'tranquilizate', 'vuelve a la normalidad', 'cara normal'], a: ['normal', 'neutral', 'tranquil[oa]', 'seri[oa]'] },
  ];
  // Estas se quedan hasta que pidas otra cosa (no vuelven solas a neutral)
  const SE_QUEDAN = ['neutral', 'dormir', 'despertar', 'acalorado', 'nublado', 'lluvioso', 'cumpleanos', 'navidad', 'halloween', 'mariposa', 'conejito','estrellada'];

  const IMPERATIVO = /\b(ponte|ponerte|pon|hazte|haz|muestra|muestrame|muestrate|actua|estate|estar|siente|sientete|cara de|cara|quiero verte|te pongas|te ponga|que estes|que seas|ten)\b/;
  const INTERROGATIVO = /^(que|por que|como|cuando|donde|quien|quienes|cual|cuales|cuanto|cuantos|cuantas|para que|sabes|dime)\b/;
  const PERSONAL = /\b(estoy|estamos|soy|me|mi|mis|tengo|quiero|quisiera|necesito|debo|puedo|podemos|voy|vamos|nos|yo)\b/;

  // ===== Utilidades =====
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const DIAS = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const DIAS_BONITO = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const NUM = { una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12 };

  const limpiar = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/\b([ap])\.?\s?m\b\.?/g, '$1m')          // a.m. / p. m. -> am / pm
    .replace(/(\d)\.(\d{2})\b/g, '$1:$2')              // 5.30 -> 5:30
    .replace(/[¿?¡!,;.]/g, ' ').replace(/\s+/g, ' ').trim();
  const rx = fuentes => (fuentes || []).map(f => new RegExp('\\b(?:' + f + ')\\b'));
  EMOCIONES.forEach(x => { x.dr = rx(x.d); x.ar = rx(x.a); x.ir = rx(x.i); });

  const inicioDia = d => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const nombreHora = h => (h === 0 ? 'de la noche' : h < 6 ? 'de la madrugada' : h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche');
  const horaTexto = (h, m) => (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + nombreHora(h);

  // ===== EMOCIONES =====
  function detectarEmocion(t) {
    const n = t.split(' ').length;
    if (n > MAX_PALABRAS) return null;
    const imp = IMPERATIVO.test(t);
    if (!imp && INTERROGATIVO.test(t)) return null;
    const personal = !imp && PERSONAL.test(t);
    for (const x of EMOCIONES) {
      if (x.dr.some(r => r.test(t))) return x.e;
      if ((imp || (!personal && n <= 3)) && x.ar.some(r => r.test(t))) return x.e;
      if (imp && x.ir.some(r => r.test(t))) return x.e;                // solo con "ponte ..."
    }
    return null;
  }

  // ===== CUÁNTO FALTA =====
  const nth = (anio, mes, diaSemana, k) => {                 // k-ésimo día de la semana del mes (p. ej. 2.º domingo de mayo)
    const primero = new Date(anio, mes, 1).getDay();
    return new Date(anio, mes, 1 + ((diaSemana - primero + 7) % 7) + 7 * (k - 1));
  };
  const FIESTAS = [
    { re: /\bnavidad\b/,                          nombre: 'Navidad',          f: y => new Date(y, 11, 25) },
    { re: /\bnochebuena\b/,                       nombre: 'Nochebuena',       f: y => new Date(y, 11, 24) },
    { re: /\b(ano nuevo|fin de ano|fin del ano|nochevieja)\b/, nombre: 'Año Nuevo', f: y => new Date(y + 1, 0, 1) },
    { re: /\bhalloween\b/,                        nombre: 'Halloween',        f: y => new Date(y, 9, 31) },
    { re: /\b(san valentin|dia de los enamorados)\b/, nombre: 'San Valentín', f: y => new Date(y, 1, 14) },
    { re: /\b(fiestas patrias|independencia)\b/,  nombre: 'Fiestas Patrias',  f: y => new Date(y, 6, 28) },
    { re: /\bdia de la madre\b/,                  nombre: 'el Día de la Madre', f: y => nth(y, 4, 0, 2) },
    { re: /\bdia del padre\b/,                    nombre: 'el Día del Padre', f: y => nth(y, 5, 0, 3) },
    { re: /\bdia de la mujer\b/,                  nombre: 'el Día de la Mujer', f: y => new Date(y, 2, 8) },
    { re: /\bdia del trabajo\b/,                  nombre: 'el Día del Trabajo', f: y => new Date(y, 4, 1) },
  ];
  const proxima = (fn, ahora) => {
    const hoy = inicioDia(ahora);
    for (let y = ahora.getFullYear(); y <= ahora.getFullYear() + 2; y++) { const d = fn(y); if (d >= hoy) return d; }
    return null;
  };

  // Lee una hora dentro de la frase. Devuelve { c: [horas posibles], m, explicita } o null
  function leerHora(t) {
    if (/\bmedianoche|media noche\b/.test(t)) return { c: [0], m: 0, texto: 'medianoche' };
    if (/\bmediodia\b/.test(t)) return { c: [12], m: 0, texto: 'mediodía' };
    let h, m = 0, mer = '', mm;
    if ((mm = t.match(/\b(\d{1,2}):(\d{2})\s?(am|pm)?\b/))) { h = +mm[1]; m = +mm[2]; mer = mm[3] || ''; }
    else if ((mm = t.match(/\b(\d{1,2})\s?(am|pm)\b/))) { h = +mm[1]; mer = mm[2]; }
    else if ((mm = t.match(/\b(?:a )?(?:las?) (\d{1,2})(?: (y|menos) (media|cuarto|\d{1,2}))?(?: (am|pm|de la manana|de la tarde|de la noche|de la madrugada|del dia|en punto|horas?))?\b/))) {
      h = +mm[1];
      if (mm[2]) {
        const v = mm[3] === 'media' ? 30 : mm[3] === 'cuarto' ? 15 : +mm[3];
        if (mm[2] === 'y') m = v; else { m = 60 - v; h = h - 1; }
      }
      mer = mm[4] || '';
    } else return null;
    if (h > 24 || m > 59) return null;
    const noche = /noche/.test(mer), tarde = /tarde|pm/.test(mer), manana = /manana|madrugada|am/.test(mer);
    if (h >= 13 || h === 0) return { c: [h % 24], m };
    if (manana) return { c: [h === 12 ? 0 : h], m };
    if (noche) return { c: [h === 12 ? 0 : h < 6 ? h : h + 12], m };
    if (tarde) return { c: [h < 12 ? h + 12 : h], m };
    return { c: [h % 12, (h % 12) + 12], m, ambigua: true };      // sin am/pm: puede ser de la mañana o de la tarde
  }

  // Busca para cuándo es la pregunta. Devuelve { fecha, solo, etiqueta } o null
  function leerObjetivo(t, ahora) {
    const hoy0 = inicioDia(ahora);
    const t2 = t.replace(/\b(de|en|por) la manana\b/g, ' ');       // "de la mañana" es parte de la hora, no un día
    const h = leerHora(t);
    let dia = null, etiqueta = '', relativo = false;

    for (const f of FIESTAS) if (f.re.test(t)) { dia = proxima(f.f, ahora); etiqueta = f.nombre; break; }
    let mm;
    if (!dia && (mm = t.match(new RegExp('\\b(\\d{1,2}) de (' + MESES.join('|') + '|setiembre)(?: (?:de|del) (\\d{4}))?\\b')))) {
      const mes = mm[2] === 'setiembre' ? 8 : MESES.indexOf(mm[2]), d = +mm[1];
      dia = mm[3] ? new Date(+mm[3], mes, d) : proxima(y => new Date(y, mes, d), ahora);
      etiqueta = 'el ' + d + ' de ' + MESES[mes];
    }
    if (!dia && (mm = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/))) {
      const d = +mm[1], mes = +mm[2] - 1;
      if (mes >= 0 && mes < 12) {
        const y0 = mm[3] ? (+mm[3] < 100 ? 2000 + +mm[3] : +mm[3]) : null;
        dia = y0 ? new Date(y0, mes, d) : proxima(y => new Date(y, mes, d), ahora);
        etiqueta = 'el ' + d + ' de ' + MESES[mes];
      }
    }
    if (!dia && /\bpasado manana\b/.test(t2)) { dia = new Date(hoy0.getTime() + 2 * 864e5); etiqueta = 'pasado mañana'; relativo = true; }
    if (!dia && /\bmanana\b/.test(t2)) { dia = new Date(hoy0.getTime() + 864e5); etiqueta = 'mañana'; relativo = true; }
    if (!dia && /\bhoy\b/.test(t)) { dia = hoy0; etiqueta = 'hoy'; relativo = true; }
    if (!dia && (mm = t.match(new RegExp('\\b(' + DIAS.join('|') + ')\\b')))) {
      const dow = DIAS.indexOf(mm[1]);
      let diff = (dow - ahora.getDay() + 7) % 7;
      if (diff === 0 && !(h && h.c.some(x => new Date(hoy0.getFullYear(), hoy0.getMonth(), hoy0.getDate(), x, h.m) > ahora))) diff = 7;
      dia = new Date(hoy0.getFullYear(), hoy0.getMonth(), hoy0.getDate() + diff);
      etiqueta = 'el ' + DIAS_BONITO[dow];
    }
    if (!dia && (mm = t.match(/\bel (\d{1,2})\b(?! ?(?:de|am|pm|:|\d))/))) {
      const d = +mm[1];
      if (d >= 1 && d <= 31) {
        let mes = ahora.getMonth(), y = ahora.getFullYear();
        if (d < ahora.getDate()) { mes++; if (mes > 11) { mes = 0; y++; } }
        dia = new Date(y, mes, d);
        etiqueta = 'el ' + d + ' de ' + MESES[dia.getMonth()];
      }
    }
    if (!dia && !h) return null;

    if (dia && !h) return { fecha: dia, solo: true, etiqueta, relativo };
    // Hay hora
    const en = (d, x) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), x, h.m);
    let fecha;
    if (!dia) {                                                      // solo hora: la próxima vez que sea esa hora
      fecha = h.c.map(x => en(hoy0, x)).filter(d => d > ahora).sort((a, b) => a - b)[0]
           || en(new Date(hoy0.getTime() + 864e5), h.c[0]);
      etiqueta = h.texto ? h.texto : 'las ' + horaTexto(fecha.getHours(), h.m);
    } else {
      const esHoy = dia.getTime() === hoy0.getTime();
      const cand = h.c.map(x => en(dia, x));
      fecha = esHoy ? (cand.filter(d => d > ahora).sort((a, b) => a - b)[0] || cand[cand.length - 1])
                    : (h.ambigua ? (h.c[0] >= 7 && h.c[0] <= 11 ? cand[0] : cand[1]) : cand[0]);
      etiqueta += ' a las ' + (h.texto || horaTexto(fecha.getHours(), h.m));
    }
    return { fecha, solo: false, etiqueta, relativo };
  }

  const unidad = (n, uno, varios) => (n === 1 ? uno : n + ' ' + varios);
  function frase(ahora, o) {
    const ms = o.fecha - ahora;
    if (o.solo && inicioDia(o.fecha).getTime() === inicioDia(ahora).getTime()) return cap(o.etiqueta) + ' es hoy.';
    if (ms <= 0) return 'Eso ya pasó.';
    const dias = Math.round((inicioDia(o.fecha) - inicioDia(ahora)) / 864e5);
    if (o.solo && dias >= 2) return 'Faltan ' + dias + ' días para ' + o.etiqueta + '.';
    const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
    let partes, valor;
    if (d > 0) { partes = [unidad(d, 'un día', 'días')]; if (h) partes.push(unidad(h, 'una hora', 'horas')); valor = d; }
    else if (h > 0) { partes = [unidad(h, 'una hora', 'horas')]; if (m) partes.push(unidad(m, 'un minuto', 'minutos')); valor = h; }
    else if (m > 0) { partes = [unidad(m, 'un minuto', 'minutos')]; valor = m; }
    else return 'Falta menos de un minuto para ' + o.etiqueta + '.';
    return (partes.length === 1 && valor === 1 ? 'Falta ' : 'Faltan ') + partes.join(' y ') + ' para ' + o.etiqueta + '.';
  }

  const PIDE_FALTA = t => (/\b(cuanto|cuantos|cuantas|falta|faltan|queda|quedan)\b/.test(t)) &&
    /\b(falta|faltan|queda|quedan|hay|resta|restan)\b/.test(t) && /\b(para|hasta)\b/.test(t);
  const AYUDA_FALTA = 'No entendí para cuándo. Dime una fecha o una hora, por ejemplo: cuánto falta para el 25 de diciembre.';

  // ===== Interpretar lo que se dijo =====
  function interpretar(texto, ahora = new Date()) {
    const t = limpiar(texto);
    if (!t) return null;
    // Hora y fecha de hoy
    if (/\bque hora(s)? (es|son)\b|\b(dime|dame|me dices|me puedes decir) la hora\b/.test(t)) {
      const h = ahora.getHours(), m = ahora.getMinutes();
      const dice = (h % 12 || 12) === 1 ? 'Es la ' : 'Son las ';
      return { tipo: 'decir', frase: dice + (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + ' ' + nombreHora(h) + '.' };
    }
    if (/\bque (dia|fecha) es hoy\b|\ba cuantos estamos\b|\bque fecha es\b/.test(t)) {
      return { tipo: 'decir', frase: 'Hoy es ' + DIAS_BONITO[ahora.getDay()] + ' ' + ahora.getDate() + ' de ' + MESES[ahora.getMonth()] + ' de ' + ahora.getFullYear() + '.' };
    }
    // Cuánto falta (si habla del temporizador o la alarma, lo maneja tiempo.js)
    if (PIDE_FALTA(t) && !/\b(temporizador|timer|cuenta regresiva|alarma)\b/.test(t)) {
      const o = leerObjetivo(t.replace(/\b(una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)\b/g, w => NUM[w]), ahora);
      return { tipo: 'decir', frase: o ? frase(ahora, o) : AYUDA_FALTA };
    }
    const e = detectarEmocion(t);
    if (e) return { tipo: 'emocion', e };
    return null;
  }

  // ===== Ejecutar =====
  let tVolver = null;
  const mantenerAtento = () => {          // sigue atento sin que voz.js lo devuelva a neutral al terminar
    try { if (atento) { clearTimeout(atentoTimer); atentoTimer = setTimeout(() => { atento = false; }, 15000); } } catch (e) {}
  };
  const decirCuando = fr => {
    if (emo === 'dormir' && !busy) despertar().then(() => hablar(fr)); else hablar(fr);
  };
  async function aplicar(e) {
    clearTimeout(tVolver);
    if (e === 'despertar') { if (emo === 'dormir' && !busy) despertar(); else if (!busy) choose('neutral'); return; }
    if (e === 'dormir') { if (!busy) choose('dormir'); return; }
    if (busy) return;                                  // está despertando: que termine
    if (emo === 'dormir') await despertar();           // si dormía, primero despierta
    choose(e);
    if (VOLVER_A_NEUTRAL_TRAS > 0 && !SE_QUEDAN.includes(e)) {
      tVolver = setTimeout(() => { if (emo === e) set('neutral'); }, VOLVER_A_NEUTRAL_TRAS * 1000);
    }
  }
  function manejar(texto) {
    const r = interpretar(texto);
    if (!r) return false;
    mantenerAtento();
    if (r.tipo === 'emocion') aplicar(r.e); else decirCuando(r.frase);
    return true;
  }

  const oyoSinComandos = oyo;
  oyo = function (texto) {
    // Si está hablando o sonando algo, se deja que los filtros de siempre descarten lo que se escuchó
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
    if (!ocupado) { try { if (manejar(texto)) return; } catch (e) { console.error(e); } }
    oyoSinComandos(texto);
  };

  window.comandos = { interpretar };
}
