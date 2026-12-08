// ===== MATEMÁTICAS POR VOZ: Rocky resuelve operaciones sin usar la IA =====
// Calcula en el propio teléfono (exacto, rápido y sin internet). Lo que no entiende como operación
// sigue su camino hacia la IA. Se carga después de comandos.js.
//
// Ejemplos:  "7 por 8" · "cuánto es 144 entre 12" · "2 elevado a la 10" · "5 al cuadrado"
//            "raíz cuadrada de 144" · "raíz cúbica de 27" · "logaritmo de 1000"
//            "logaritmo en base 2 de 8" · "logaritmo natural de 10" · "seno de 30" · "coseno de 60"
//            "tangente de 45" · "arcoseno de 0,5" · "el 20 por ciento de 150" · "la mitad de 50"
//            "veinticinco por cuatro" · "2 + 3 * 4"
//
// Los ángulos se entienden en GRADOS, salvo que digas "radianes" o uses pi ("seno de pi sobre 2").
{
  // ===== Números en palabras =====
  const UNI = { cero: 0, un: 1, uno: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9, diez: 10, once: 11, doce: 12,
    trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiun: 21, veintiuno: 21, veintiuna: 21,
    veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  const DEC = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  const CEN = { cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, cuatrocientas: 400,
    quinientos: 500, quinientas: 500, seiscientos: 600, seiscientas: 600, setecientos: 700, setecientas: 700, ochocientos: 800, ochocientas: 800,
    novecientos: 900, novecientas: 900 };
  const esNum = w => w in UNI || w in DEC || w in CEN || w === 'mil' || w === 'millon' || w === 'millones';

  function palabrasANumeros(t) {
    const w = t.split(' '), out = [];
    for (let i = 0; i < w.length; i++) {
      if (!esNum(w[i])) { out.push(w[i]); continue; }
      let total = 0, cur = 0, j = i;
      while (j < w.length) {
        const p = w[j];
        if (p in UNI) cur += UNI[p]; else if (p in DEC) cur += DEC[p]; else if (p in CEN) cur += CEN[p];
        else if (p === 'mil') { total += (cur || 1) * 1000; cur = 0; }
        else if (p === 'millon' || p === 'millones') { total += (cur || 1) * 1e6; cur = 0; }
        else if (p === 'y' && w[j - 1] in DEC && w[j + 1] in UNI && UNI[w[j + 1]] >= 1 && UNI[w[j + 1]] <= 9) { /* "treinta y cinco" */ }
        else break;
        j++;
      }
      out.push(String(total + cur));
      i = j - 1;
    }
    return out.join(' ');
  }

  // ===== Texto -> fichas =====
  const N = '(-?\\d+(?:\\.\\d+)?|pi)';
  const ORD = { cuarta: 4, quinta: 5, sexta: 6, septima: 7, octava: 8, novena: 9, decima: 10 };
  function limpiarTexto(s) {
    return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/(\d),(\d)/g, '$1.$2').replace(/[¿?¡!;:,]/g, ' ').replace(/\.(?!\d)/g, ' ')
      .replace(/(\d)\s*[x×]\s*(\d)/g, '$1 * $2').replace(/[×]/g, ' * ').replace(/÷/g, ' / ')
      .replace(/°/g, ' deg ').replace(/([+\-*/^()%])/g, ' $1 ').replace(/\s+/g, ' ').trim();
  }
  function fichas(texto) {
    let t = palabrasANumeros(limpiarTexto(texto).replace(/\bpor ciento\b/g, ' % '));
    t = t.replace(/(\d+) (?:coma|punto) (\d+)/g, '$1.$2');
    const R = [
      // sumar, restar, multiplicar y dividir "a la escolar"
      [new RegExp('\\b(?:la )?suma de ' + N + ' y ' + N, 'g'), '$1 + $2'],
      [new RegExp('\\b(?:la )?(?:resta|diferencia) (?:de|entre) ' + N + ' y ' + N, 'g'), '$1 - $2'],
      [new RegExp('\\b(?:el )?producto de ' + N + ' y ' + N, 'g'), '$1 * $2'],
      [new RegExp('\\b(?:el )?cociente (?:de|entre) ' + N + ' y ' + N, 'g'), '$1 / $2'],
      // porcentajes y atajos
      [/%\s*de\b/g, ' % * '],
      [/\b(?:la )?mitad de\b/g, ' mitad '], [/\bel doble de\b/g, ' doble '], [/\bel triple de\b/g, ' triple '], [/\bel cuadruple de\b/g, ' cuadruple '],
      // raíces
      [/\braiz (cuarta|quinta|sexta|septima|octava|novena|decima) de\b/g, (m, o) => ' root ' + ORD[o] + ' '],
      [/\braiz cubica( de)?\b/g, ' cbrt '], [/\braiz cuadrada( de)?\b|\braiz de\b/g, ' sqrt '],
      // logaritmos
      [new RegExp('\\b(?:logaritmo|log) (?:en )?base ' + N + ' de\\b', 'g'), ' logb $1 '],
      [/\b(?:logaritmo (?:natural|neperiano)( de)?|ln( de)?)\b/g, ' ln '],
      [/\b(?:logaritmo (?:decimal )?de|logaritmo|log( de)?)\b/g, ' log '],
      // trigonometría (primero las inversas y las menos comunes)
      [/\b(?:arco ?seno|arcsen|arcsin|seno inverso)( de)?\b/g, ' asin '], [/\b(?:arco ?coseno|arccos|coseno inverso)( de)?\b/g, ' acos '],
      [/\b(?:arco ?tangente|arctan|tangente inversa)( de)?\b/g, ' atan '],
      [/\bcotangente( de)?\b/g, ' cot '], [/\bcosecante( de)?\b/g, ' csc '], [/\bsecante( de)?\b/g, ' sec '],
      [/\bcoseno( de)?\b/g, ' cos '], [/\b(?:seno|sen)( de)?\b/g, ' sin '], [/\b(?:tangente|tan)( de)?\b/g, ' tan '],
      [/\bgrados?\b/g, ' deg '], [/\bradianes|\bradian\b|\brad\b/g, ' rad '],
      // operaciones
      [/\bmultiplicad[oa] (?:por|con)\b|\bmultiplicar por\b|\bveces\b/g, ' * '],
      [/\bdividid[oa] (?:entre|por|en)\b|\bdividir (?:entre|por)\b|\bdividid[oa]\b/g, ' / '],
      [/\belevad[oa] a la potencia( de)?\b|\belevad[oa] a la\b|\belevad[oa] a\b|\ba la potencia( de)?\b|\belevad[oa]\b/g, ' ^ '],
      [/\bal cuadrado\b/g, ' ^ 2 '], [/\bal cubo\b/g, ' ^ 3 '],
      [/(\d|pi|\))\s+a la\s+(?=\d)/g, '$1 ^ '],
      [/\bmas\b/g, ' + '], [/\bmenos\b/g, ' - '], [/\bpor\b/g, ' * '], [/\b(?:entre|sobre)\b/g, ' / '],
      // palabras de relleno
      [/\b(?:rocky|por favor|puedes|me|decir|decirme|dime|dame|cuanto|cuantos|es|son|da|dan|vale|valen|sale|resulta|igual a|calcula|calculame|calcular|resuelve|resuelveme|resolver|cual|el resultado de|resultado|de|la|el|los|las)\b/g, ' '],
    ];
    R.forEach(([re, to]) => { t = t.replace(re, to); });
    return t.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  }

  // ===== Analizador y calculadora =====
  class SinSentido extends Error {}                 // no es una operación: se la deja a la IA
  const mate = msg => { const e = new Error(msg); e.mate = true; return e; };
  const FUN = ['mitad', 'doble', 'triple', 'cuadruple', 'sqrt', 'cbrt', 'ln', 'log', 'logb', 'root', 'sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'asin', 'acos', 'atan'];
  const VECES = { mitad: 0.5, doble: 2, triple: 3, cuadruple: 4 };
  const TRIG = ['sin', 'cos', 'tan', 'cot', 'sec', 'csc'];
  const NOMBRE = { sqrt: 'raíz cuadrada de', cbrt: 'raíz cúbica de', ln: 'logaritmo natural de', log: 'logaritmo de',
    sin: 'seno de', cos: 'coseno de', tan: 'tangente de', cot: 'cotangente de', sec: 'secante de', csc: 'cosecante de',
    asin: 'arcoseno de', acos: 'arcocoseno de', atan: 'arcotangente de' };
  const num = x => String(x).replace('.', ',');
  const redondea = x => (Math.abs(x) < 1e-12 ? 0 : x);

  function calcular(tokens) {
    let i = 0, ops = 0;
    const ver = () => tokens[i];
    const sig = () => tokens[i++];
    const OPW = { '+': 'más', '-': 'menos', '*': 'por', '/': 'entre' };

    function expr() {
      let a = term();
      while (ver() === '+' || ver() === '-') {
        const o = sig(), b = term(); ops++;
        a = { v: o === '+' ? a.v + b.v : a.v - b.v, s: a.s + ' ' + OPW[o] + ' ' + b.s };
      }
      return a;
    }
    function term() {
      let a = potencia();
      while (ver() === '*' || ver() === '/') {
        const o = sig(), b = potencia(); ops++;
        if (o === '/' && b.v === 0) throw mate('No se puede dividir entre cero.');
        a = { v: o === '*' ? a.v * b.v : a.v / b.v, s: a.s + ' ' + OPW[o] + ' ' + b.s };
      }
      return a;
    }
    function potencia() {
      const a = unario();
      if (ver() === '^') {
        sig(); const b = potencia(); ops++;                       // se agrupa de derecha a izquierda
        const v = Math.pow(a.v, b.v);
        if (Number.isNaN(v)) throw mate('Esa potencia no tiene resultado entre los números reales.');
        const forma = b.v === 2 ? 'al cuadrado' : b.v === 3 ? 'al cubo' : 'elevado a ' + b.s;
        return { v, s: a.s + ' ' + forma };
      }
      return a;
    }
    function unario() {
      if (ver() === '-') { sig(); const a = unario(); return { v: -a.v, s: 'menos ' + a.s, pi: a.pi }; }
      if (ver() === '+') { sig(); return unario(); }
      return postfijo();
    }
    function postfijo() {
      let a = atomo();
      while (ver() === '%') { sig(); a = { v: a.v / 100, s: a.s + ' por ciento' }; }
      return a;
    }
    function atomoConSigno() {
      if (ver() === '-') { sig(); const a = atomoConSigno(); return { v: -a.v, s: 'menos ' + a.s, pi: a.pi }; }
      return postfijo();
    }
    function atomo() {
      const t = sig();
      if (t === undefined) throw new SinSentido();
      if (/^\d+(\.\d+)?$/.test(t)) return { v: parseFloat(t), s: num(parseFloat(t)) };
      if (t === 'pi') return { v: Math.PI, s: 'pi', pi: true };
      if (t === '(') { const a = expr(); if (sig() !== ')') throw new SinSentido(); return { v: a.v, s: '(' + a.s + ')', pi: a.pi }; }
      if (FUN.includes(t)) return funcion(t);
      throw new SinSentido();
    }
    function funcion(f) {
      ops++;
      if (f in VECES) { const x = atomoConSigno(); return { v: x.v * VECES[f], s: (f === 'mitad' ? 'la mitad' : 'el ' + f.replace('cuadruple', 'cuádruple')) + ' de ' + x.s }; }
      if (f === 'logb' || f === 'root') {
        const b = atomo(), x = atomoConSigno();
        if (f === 'logb') {
          if (!(b.v > 0) || b.v === 1) throw mate('La base del logaritmo debe ser positiva y distinta de 1.');
          if (!(x.v > 0)) throw mate('El logaritmo solo existe para números positivos.');
          return { v: Math.log(x.v) / Math.log(b.v), s: 'logaritmo en base ' + b.s + ' de ' + x.s };
        }
        const n = b.v;
        if (x.v < 0 && n % 2 === 0) throw mate('No existe esa raíz de un número negativo.');
        const v = x.v < 0 ? -Math.pow(-x.v, 1 / n) : Math.pow(x.v, 1 / n);
        return { v, s: 'raíz de índice ' + b.s + ' de ' + x.s };
      }
      if (TRIG.includes(f)) {
        // el ángulo puede ser un producto o cociente ("pi sobre 2"); sin unidad: grados (o radianes si lleva pi)
        let a = atomoConSigno(), conPi = !!a.pi;
        while (ver() === '*' || ver() === '/') {
          const o = sig(), b = atomoConSigno(); conPi = conPi || !!b.pi;
          if (o === '/' && b.v === 0) throw mate('No se puede dividir entre cero.');
          a = { v: o === '*' ? a.v * b.v : a.v / b.v, s: a.s + ' ' + OPW[o] + ' ' + b.s };
        }
        let rad = conPi, unidad = '';
        if (ver() === 'deg') { sig(); rad = false; unidad = ' grados'; }
        else if (ver() === 'rad') { sig(); rad = true; unidad = ' radianes'; }
        else if (!conPi) unidad = ' grados';
        const ang = rad ? a.v : a.v * Math.PI / 180;
        const s = redondea(Math.sin(ang)), c = redondea(Math.cos(ang));
        let v;
        if (f === 'sin') v = s; else if (f === 'cos') v = c;
        else if (f === 'tan') { if (c === 0) throw mate('La tangente de ' + a.s + unidad + ' no está definida.'); v = redondea(s / c); }
        else if (f === 'cot') { if (s === 0) throw mate('La cotangente de ' + a.s + unidad + ' no está definida.'); v = redondea(c / s); }
        else if (f === 'sec') { if (c === 0) throw mate('La secante de ' + a.s + unidad + ' no está definida.'); v = 1 / c; }
        else { if (s === 0) throw mate('La cosecante de ' + a.s + unidad + ' no está definida.'); v = 1 / s; }
        return { v, s: NOMBRE[f] + ' ' + a.s + unidad };
      }
      const x = atomoConSigno();
      if (f === 'sqrt') { if (x.v < 0) throw mate('No existe la raíz cuadrada real de un número negativo.'); return { v: Math.sqrt(x.v), s: NOMBRE[f] + ' ' + x.s }; }
      if (f === 'cbrt') return { v: Math.cbrt(x.v), s: NOMBRE[f] + ' ' + x.s };
      if (f === 'ln' || f === 'log') {
        if (!(x.v > 0)) throw mate('El logaritmo solo existe para números positivos.');
        return { v: f === 'ln' ? Math.log(x.v) : Math.log10(x.v), s: NOMBRE[f] + ' ' + x.s };
      }
      if (f === 'asin' || f === 'acos') {
        if (x.v < -1 || x.v > 1) throw mate('Ese valor solo existe entre menos 1 y 1.');
        return { v: (f === 'asin' ? Math.asin(x.v) : Math.acos(x.v)) * 180 / Math.PI, s: NOMBRE[f] + ' ' + x.s, grados: true };
      }
      return { v: Math.atan(x.v) * 180 / Math.PI, s: NOMBRE[f] + ' ' + x.s, grados: true };    // atan
    }

    const r = expr();
    if (i !== tokens.length) throw new SinSentido();            // sobraron fichas
    return { ...r, ops };
  }

  // ===== Decir el resultado =====
  function decirNumero(x) {
    if (!Number.isFinite(x)) throw mate('Ese resultado es demasiado grande.');
    const a = Math.abs(x);
    let txt, aprox = false;
    if (a !== 0 && (a >= 1e15 || a < 1e-4)) {                    // notación científica hablada
      const exp = Math.floor(Math.log10(a)), man = a / Math.pow(10, exp);
      txt = num(Math.round(man * 100) / 100) + ' por 10 elevado a ' + exp; aprox = true;
    } else {
      const r = Math.round(a * 1e4) / 1e4;
      aprox = Math.abs(a - r) > 1e-9 * Math.max(1, a);
      txt = num(r);
    }
    return (x < 0 ? 'menos ' : '') + txt + (aprox ? '|aprox' : '');
  }
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  // Devuelve { frase } si era una operación (o un error matemático), o null si no lo era
  function resolverMate(texto) {
    const t0 = limpiarTexto(texto);
    if (!t0) return null;
    // Cosas del tiempo las manejan temporizador y alarma
    if (/\b(temporizador|timer|alarma|minutos?|segundos?|horas?|dias?|semanas?|meses|anos?)\b/.test(t0)) return null;
    // Preguntas de explicación van a la IA ("¿cómo se calcula...?", "¿qué es...?")
    if (/^(como|por que|que es|que son|explica|explicame|ensename|para que|cuando|donde|quien)\b/.test(t0)) return null;
    let tokens;
    try { tokens = fichas(texto); } catch (e) { return null; }
    if (!tokens.length || !tokens.every(k => /^(\d+(\.\d+)?|[+\-*/^()%]|pi|deg|rad)$/.test(k) || FUN.includes(k))) return null;
    if (tokens.filter(k => /^\d/.test(k) || k === 'pi').length === 0) return null;
    let r;
    try { r = calcular(tokens); }
    catch (e) { if (e && e.mate) return { frase: e.message }; return null; }
    if (!r.ops) return null;                                      // un número suelto no es una operación
    try {
      const d = decirNumero(r.v).split('|');
      const unidad = r.grados ? ' grados' : '';
      r.s = r.s.replace(/(\d[\d,]*) por ciento por /, 'el $1 por ciento de ');
      return { frase: cap(r.s) + ' es ' + (d[1] ? 'aproximadamente ' : '') + d[0] + unidad + '.', valor: r.v };
    } catch (e) { return e && e.mate ? { frase: e.message } : null; }
  }

  // ===== Conectar con la voz =====
  let ocupadoHablando = false;
  const mantenerAtento = () => {
    try { if (atento) { clearTimeout(atentoTimer); atentoTimer = setTimeout(() => { atento = false; }, 15000); } } catch (e) {}
  };
  const responder = async frase => {
    if (emo === 'dormir' && !busy) await despertar();
    const lentes = emo === 'neutral';                             // con lentes de "nerd" mientras explica
    if (lentes) set('nerd');
    hablar(frase, () => { if (lentes && emo === 'nerd') set('neutral'); });
  };

  const oyoSinMates = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
    if (!ocupado) {
      let r = null;
      try { r = resolverMate(texto); } catch (e) { console.error(e); }
      if (r) { mantenerAtento(); responder(r.frase); return; }
    }
    oyoSinMates(texto);
  };

  // Para otros módulos (p. ej. el examen): ¿lo dicho es solo un número? ("treinta y cinco", "es 35", "la respuesta es 35")
  const soloNumero = texto => {
    const t = palabrasANumeros(limpiarTexto(texto)).replace(/\b(la respuesta es|respuesta|creo que es|creo que|sera|seria|es|son|el|la)\b/g, ' ').replace(/\s+/g, ' ').trim();
    return /^-?\d+(\.\d+)?$/.test(t) ? parseFloat(t) : null;
  };

  window.matematicas = { resolver: resolverMate, numero: soloNumero };
}
