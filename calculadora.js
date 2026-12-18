/* =====================================================
   calculadora.js — Calculadora científica para Rocky
   Archivo independiente: no modifica ningún otro archivo.
   - Se muestra debajo de la fecha, con aspecto de calculadora real
   - Se abre desde el panel (sección Estudio) o por voz
   - Funciones: + − × ÷, potencias, raíces, sin/cos/tan (y sus
     inversas), ln, log, factorial, %, π, e, Ans, EXP, DEG/RAD
   - Por código:  Calculadora.abrir()  Calculadora.cerrar()
                  Calculadora.interpretar("calcula 5 por 8")
   ===================================================== */
(function () {
  'use strict';

  /* ---------- Ajustes fáciles ---------- */
  var TOP = '158px';          // distancia desde arriba (debajo de la fecha)
  var BOTON_RESPALDO = true;  // botón 🧮 flotante si no se encuentra la sección Estudio
  var CLAVE_MODO = 'rocky_calc_modo';

  /* ---------- Estado ---------- */
  var expr = '';          // lo que se ve escrito
  var resTxt = '';        // resultado en pantalla
  var ans = 0;            // última respuesta
  var mostrado = false;   // true justo después de pulsar "="
  var segunda = false;    // tecla 2nd activa
  var modoDeg = true;     // grados por defecto
  var visible = false;
  var raiz, lcdExpr, lcdRes, indSeg, indModo, teclaModo;

  try { if (localStorage.getItem(CLAVE_MODO) === 'rad') modoDeg = false; } catch (e) {}

  /* =====================================================
     MOTOR MATEMÁTICO (sin eval, seguro)
     ===================================================== */
  function Err(tipo) { this.tipo = tipo; }   // 'sin' (sintaxis) | 'mat' (matemático)

  var PALABRAS = [
    ['sin⁻¹', 'fn', 'asin'], ['cos⁻¹', 'fn', 'acos'], ['tan⁻¹', 'fn', 'atan'],
    ['sin', 'fn', 'sin'], ['cos', 'fn', 'cos'], ['tan', 'fn', 'tan'],
    ['ln', 'fn', 'ln'], ['log', 'fn', 'log'], ['abs', 'fn', 'abs'],
    ['√', 'fn', 'sqrt'], ['∛', 'fn', 'cbrt'],
    ['Ans', 'ans'], ['π', 'pi'], ['e', 'e']
  ];

  function tokenizar(s) {
    var out = [], i = 0;
    while (i < s.length) {
      var c = s.charAt(i);
      if (c === ' ') { i++; continue; }
      if (/[0-9.]/.test(c)) {
        var m = /^\d*\.?\d*/.exec(s.slice(i))[0];
        if (m === '' || m === '.') throw new Err('sin');
        out.push({ t: 'num', v: parseFloat(m) });
        i += m.length;
        continue;
      }
      var hallada = false;
      for (var j = 0; j < PALABRAS.length; j++) {
        var w = PALABRAS[j];
        if (s.substr(i, w[0].length) === w[0]) {
          if (w[1] === 'fn') out.push({ t: 'fn', n: w[2] });
          else if (w[1] === 'ans') out.push({ t: 'num', v: ans });
          else if (w[1] === 'pi') out.push({ t: 'num', v: Math.PI });
          else out.push({ t: 'num', v: Math.E });
          i += w[0].length;
          hallada = true;
          break;
        }
      }
      if (hallada) continue;
      if (c === '+') out.push({ t: '+' });
      else if (c === '-' || c === '−') out.push({ t: '-' });
      else if (c === '×' || c === '*') out.push({ t: '*' });
      else if (c === '÷' || c === '/') out.push({ t: '/' });
      else if (c === '^' || c === '(' || c === ')' || c === '!' || c === '%') out.push({ t: c });
      else throw new Err('sin');
      i++;
    }
    return out;
  }

  function limpiar(x) { return Math.abs(x) < 1e-12 ? 0 : x; }

  function fact(v) {
    if (v < 0 || v !== Math.floor(v) || v > 170) throw new Err('mat');
    var r = 1;
    for (var i = 2; i <= v; i++) r *= i;
    return r;
  }

  function aplicar(n, a) {
    var rad = modoDeg ? a * Math.PI / 180 : a;
    switch (n) {
      case 'sin':
        if (modoDeg && a % 180 === 0) return 0;
        return limpiar(Math.sin(rad));
      case 'cos':
        if (modoDeg && Math.abs(a % 180) === 90) return 0;
        return limpiar(Math.cos(rad));
      case 'tan':
        if (modoDeg) {
          if (Math.abs(a % 180) === 90) throw new Err('mat');
          if (a % 180 === 0) return 0;
        } else if (Math.abs(Math.cos(a)) < 1e-15) throw new Err('mat');
        return limpiar(Math.tan(rad));
      case 'asin':
        if (Math.abs(a) > 1) throw new Err('mat');
        return limpiar(modoDeg ? Math.asin(a) * 180 / Math.PI : Math.asin(a));
      case 'acos':
        if (Math.abs(a) > 1) throw new Err('mat');
        return limpiar(modoDeg ? Math.acos(a) * 180 / Math.PI : Math.acos(a));
      case 'atan':
        return limpiar(modoDeg ? Math.atan(a) * 180 / Math.PI : Math.atan(a));
      case 'ln':
        if (a <= 0) throw new Err('mat');
        return Math.log(a);
      case 'log':
        if (a <= 0) throw new Err('mat');
        return Math.log10(a);
      case 'sqrt':
        if (a < 0) throw new Err('mat');
        return Math.sqrt(a);
      case 'cbrt':
        return Math.cbrt(a);
      case 'abs':
        return Math.abs(a);
    }
    throw new Err('sin');
  }

  function evaluar(s) {
    var tk = tokenizar(s), p = 0;
    function peek() { return tk[p]; }
    function sig() { return tk[p++]; }
    function inicioPrimario(k) { return k.t === 'num' || k.t === 'fn' || k.t === '('; }

    function expresion() {
      var v = termino();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var o = sig().t;
        var r = termino();
        v = (o === '+') ? v + r : v - r;
      }
      return v;
    }
    function termino() {
      var v = unario();
      for (;;) {
        var k = peek();
        if (!k) break;
        if (k.t === '*') { sig(); v *= unario(); }
        else if (k.t === '/') {
          sig();
          var r = unario();
          if (r === 0) throw new Err('mat');
          v /= r;
        }
        else if (inicioPrimario(k)) { v *= unario(); }   // multiplicación implícita: 2π, 3(4)
        else break;
      }
      return v;
    }
    function unario() {
      var k = peek();
      if (k && k.t === '+') { sig(); return unario(); }
      if (k && k.t === '-') { sig(); return -unario(); }
      return potencia();
    }
    function potencia() {
      var b = postfijo();
      if (peek() && peek().t === '^') {
        sig();
        var e = unario();
        var r = Math.pow(b, e);
        if (isNaN(r)) throw new Err('mat');
        return r;
      }
      return b;
    }
    function postfijo() {
      var v = primario();
      while (peek() && (peek().t === '!' || peek().t === '%')) {
        var t = sig().t;
        v = (t === '!') ? fact(v) : v / 100;
      }
      return v;
    }
    function primario() {
      var k = sig();
      if (!k) throw new Err('sin');
      if (k.t === 'num') return k.v;
      if (k.t === '(') {
        var v = expresion();
        if (peek() && peek().t === ')') sig();     // si falta ")" se cierra sola
        return v;
      }
      if (k.t === 'fn') {
        var a;
        if (peek() && peek().t === '(') {
          sig();
          a = expresion();
          if (peek() && peek().t === ')') sig();
        } else {
          a = unario();
        }
        return aplicar(k.n, a);
      }
      throw new Err('sin');
    }

    var v = expresion();
    if (p < tk.length) throw new Err('sin');
    if (!isFinite(v) || isNaN(v)) throw new Err('mat');
    return v;
  }

  function fmt(x) {
    if (x === 0) return '0';
    var a = Math.abs(x), s;
    if (a >= 1e10 || a < 1e-9) {
      s = x.toExponential(9).replace(/\.?0+e/, 'e').replace('e+', '×10^').replace('e', '×10^');
    } else {
      s = String(parseFloat(x.toPrecision(10)));
    }
    return s.replace('-', '−');
  }

  /* =====================================================
     PANTALLA Y TECLAS
     ===================================================== */
  function render() {
    if (!lcdExpr) return;
    lcdExpr.textContent = expr;
    lcdRes.textContent = resTxt || (expr ? '' : '0');
    lcdExpr.scrollLeft = lcdExpr.scrollWidth;
    indSeg.style.visibility = segunda ? 'visible' : 'hidden';
    indModo.textContent = modoDeg ? 'DEG' : 'RAD';
    if (teclaModo) teclaModo.textContent = modoDeg ? 'DEG' : 'RAD';
    raiz.classList.toggle('seg-on', segunda);
  }

  function ins(txt, nuevo) {
    if (mostrado) {
      var esOp = /^[+−×÷^!%]/.test(txt);
      expr = (esOp && !nuevo) ? 'Ans' : '';
      mostrado = false;
    }
    resTxt = '';
    expr += txt;
    segunda = false;
    render();
  }

  function borrarUno() {
    if (mostrado) { limpiarTodo(); return; }
    var fin = ['sin⁻¹(', 'cos⁻¹(', 'tan⁻¹(', 'sin(', 'cos(', 'tan(', 'ln(', 'log(', 'abs(', '√(', '∛(', 'Ans'];
    var quitado = false;
    for (var i = 0; i < fin.length; i++) {
      var f = fin[i];
      if (expr.length >= f.length && expr.slice(-f.length) === f) {
        expr = expr.slice(0, -f.length);
        quitado = true;
        break;
      }
    }
    if (!quitado) expr = expr.slice(0, -1);
    resTxt = '';
    segunda = false;
    render();
  }

  function limpiarTodo() {
    expr = '';
    resTxt = '';
    mostrado = false;
    segunda = false;
    render();
  }

  function igual() {
    if (!expr) return;
    segunda = false;
    try {
      var r = evaluar(expr);
      ans = r;
      resTxt = fmt(r);
      mostrado = true;
    } catch (e) {
      resTxt = (e && e.tipo === 'mat') ? 'Error matemático' : 'Error de sintaxis';
      mostrado = false;
    }
    render();
  }

  function alternarModo() {
    modoDeg = !modoDeg;
    try { localStorage.setItem(CLAVE_MODO, modoDeg ? 'deg' : 'rad'); } catch (e) {}
    segunda = false;
    render();
  }

  function alternarSegunda() { segunda = !segunda; render(); }

  /* Definición de teclas: [etiqueta, etiqueta 2nd, acción, acción 2nd, clase, extra] */
  function bloqueFunciones() {
    return [
      { l: '2nd', c: 'k-2nd', a: alternarSegunda },
      { l: 'DEG', c: 'k-fn', a: alternarModo, modo: true },
      { l: 'x²', l2: 'x³', c: 'k-fn', a: function () { ins('^2'); }, a2: function () { ins('^3'); } },
      { l: 'xʸ', l2: '', c: 'k-fn', a: function () { ins('^'); } },
      { l: '√', l2: '∛', c: 'k-fn', a: function () { ins('√('); }, a2: function () { ins('∛('); } },

      { l: 'sin', l2: 'sin⁻¹', c: 'k-fn', a: function () { ins('sin('); }, a2: function () { ins('sin⁻¹('); } },
      { l: 'cos', l2: 'cos⁻¹', c: 'k-fn', a: function () { ins('cos('); }, a2: function () { ins('cos⁻¹('); } },
      { l: 'tan', l2: 'tan⁻¹', c: 'k-fn', a: function () { ins('tan('); }, a2: function () { ins('tan⁻¹('); } },
      { l: 'ln', l2: 'eˣ', c: 'k-fn', a: function () { ins('ln('); }, a2: function () { ins('e^('); } },
      { l: 'log', l2: '10ˣ', c: 'k-fn', a: function () { ins('log('); }, a2: function () { ins('10^('); } },

      { l: '(', c: 'k-fn', a: function () { ins('('); } },
      { l: ')', c: 'k-fn', a: function () { ins(')'); } },
      { l: 'π', c: 'k-fn', a: function () { ins('π'); } },
      { l: 'e', c: 'k-fn', a: function () { ins('e'); } },
      { l: 'n!', c: 'k-fn', a: function () { ins('!'); } },

      { l: '1/x', c: 'k-fn', a: function () { ins('^(−1)'); } },
      { l: '(−)', c: 'k-fn', a: function () { ins('−', true); } },
      { l: '%', c: 'k-fn', a: function () { ins('%'); } },
      { l: 'EXP', c: 'k-fn', a: function () { ins('×10^'); } },
      { l: '|x|', c: 'k-fn', a: function () { ins('abs('); } }
    ];
  }

  function bloquePrincipal() {
    function d(n) { return { l: n, c: 'k-num', a: function () { ins(n); } }; }
    return [
      d('7'), d('8'), d('9'),
      { l: 'DEL', c: 'k-del', a: borrarUno },
      { l: 'AC', c: 'k-del', a: limpiarTodo },

      d('4'), d('5'), d('6'),
      { l: '×', c: 'k-op', a: function () { ins('×'); } },
      { l: '÷', c: 'k-op', a: function () { ins('÷'); } },

      d('1'), d('2'), d('3'),
      { l: '+', c: 'k-op', a: function () { ins('+'); } },
      { l: '−', c: 'k-op', a: function () { ins('−'); } },

      d('0'),
      { l: '.', c: 'k-num', a: function () { ins('.'); } },
      { l: 'Ans', c: 'k-op', a: function () { ins('Ans'); } },
      { l: '=', c: 'k-eq', a: igual, ancho: true }
    ];
  }

  function crearTecla(k, cont, claseAlto) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ck ' + k.c + ' ' + claseAlto + (k.ancho ? ' ck-ancho' : '');
    var html = '';
    if (k.l2) html += '<i class="s2">' + k.l2 + '</i>';
    html += '<b>' + k.l + '</b>';
    b.innerHTML = html;
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      if (segunda && k.a2) { k.a2(); } else { k.a(); }
    });
    if (k.modo) teclaModo = b.querySelector('b');
    cont.appendChild(b);
  }

  /* ---------- Estilos ---------- */
  function estilos() {
    var css = '' +
    '#calc-root{position:fixed;left:50%;top:' + TOP + ';transform:translateX(-50%);width:min(92vw,330px);' +
      'z-index:60;display:none;box-sizing:border-box;max-height:calc(100vh - ' + TOP + ' - 6px);overflow-y:auto;' +
      'padding:10px 10px 12px;border-radius:18px;border:1px solid #0b0c0e;' +
      'background:linear-gradient(160deg,#3d4046 0%,#25272b 55%,#18191c 100%);' +
      'box-shadow:0 12px 30px rgba(0,0,0,.75),inset 0 1px 0 rgba(255,255,255,.18),inset 0 -3px 6px rgba(0,0,0,.6);' +
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;user-select:none;-webkit-user-select:none;' +
      'touch-action:manipulation}' +
    '#calc-root.calc-ver{display:block}' +
    '#calc-cab{display:flex;align-items:center;gap:8px;margin-bottom:6px}' +
    '#calc-marca{flex:1;line-height:1}' +
    '#calc-marca b{display:block;font-size:15px;letter-spacing:2px;font-style:italic;color:#d9dce1;text-shadow:0 1px 0 #000}' +
    '#calc-marca span{font-size:8px;letter-spacing:1.5px;color:#9ba0a8}' +
    '#calc-solar{width:74px;height:20px;border-radius:3px;border:1px solid #0c0d0f;' +
      'background:repeating-linear-gradient(90deg,transparent 0,transparent 17px,rgba(0,0,0,.55) 17px,rgba(0,0,0,.55) 18px),' +
      'linear-gradient(180deg,#4a3b2c,#2c2118);box-shadow:inset 0 1px 2px rgba(255,255,255,.2)}' +
    '#calc-cerrar{width:24px;height:24px;border-radius:50%;border:none;padding:0;cursor:pointer;font-size:12px;' +
      'color:#fff;background:linear-gradient(180deg,#e0504a,#a82a25);box-shadow:0 2px 0 #6d1714,0 3px 4px rgba(0,0,0,.5)}' +
    '#calc-lcd{border-radius:7px;padding:4px 9px 6px;margin:4px 0 10px;border:3px solid #0c0d0f;' +
      'background:linear-gradient(180deg,#c9d4b0,#aebb92);color:#1a2312;' +
      'box-shadow:inset 0 3px 6px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.15);' +
      'font-family:"Courier New",ui-monospace,monospace}' +
    '#calc-ind{display:flex;gap:8px;font-size:9px;font-weight:700;height:11px;letter-spacing:.5px}' +
    '#calc-expr{height:19px;line-height:19px;font-size:15px;text-align:right;white-space:nowrap;overflow:hidden}' +
    '#calc-res{height:32px;line-height:32px;font-size:27px;font-weight:700;text-align:right;white-space:nowrap;overflow:hidden}' +
    '.cg{display:grid;grid-template-columns:repeat(5,1fr);gap:7px 6px}' +
    '.cg-f{margin-bottom:11px;padding-bottom:11px;border-bottom:1px solid rgba(255,255,255,.08)}' +
    '.ck{border:none;border-radius:9px;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;' +
      'justify-content:center;color:var(--t);background:linear-gradient(180deg,var(--b2),var(--b));' +
      'box-shadow:0 3px 0 var(--sh),0 4px 5px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.35);' +
      'transition:transform .05s,box-shadow .05s;-webkit-tap-highlight-color:transparent}' +
    '.ck:active{transform:translateY(2px);box-shadow:0 1px 0 var(--sh),0 1px 2px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,255,255,.25)}' +
    '.ck b{font-weight:600;line-height:1}' +
    '.ck .s2{font-style:normal;font-size:9px;line-height:9px;color:#f3c13a;font-weight:600;margin-bottom:1px}' +
    '.seg-on .ck .s2{color:#fff;text-shadow:0 0 5px #f3c13a}' +
    '.seg-on .k-2nd{box-shadow:0 3px 0 var(--sh),0 0 10px #f3c13a,inset 0 1px 0 rgba(255,255,255,.5)}' +
    '.alto-f{height:clamp(30px,4.6vh,38px)}' +
    '.alto-f b{font-size:13px}' +
    '.alto-p{height:clamp(32px,5.5vh,46px)}' +
    '.alto-p b{font-size:19px}' +
    '.k-num{--b:#e9e9e6;--b2:#fbfbf9;--sh:#9d9d98;--t:#1c1c1c}' +
    '.k-fn{--b:#4a4e55;--b2:#666b73;--sh:#24272b;--t:#f1f1f1}' +
    '.k-op{--b:#6f757e;--b2:#8c929b;--sh:#383c42;--t:#fff}' +
    '.k-del{--b:#e8772e;--b2:#fb9a58;--sh:#9c4d16;--t:#fff}' +
    '.k-eq{--b:#2a6fd1;--b2:#4b8ef0;--sh:#173f7d;--t:#fff}' +
    '.k-2nd{--b:#e8b122;--b2:#fad257;--sh:#94700c;--t:#2a2000}' +
    '.ck-ancho{grid-column:span 2}';
    var s = document.createElement('style');
    s.textContent = css;
    document.head.appendChild(s);
  }

  /* ---------- Construcción ---------- */
  function construir() {
    if (raiz) return;
    estilos();
    raiz = document.createElement('div');
    raiz.id = 'calc-root';
    raiz.innerHTML =
      '<div id="calc-cab">' +
        '<div id="calc-marca"><b>ROCKY</b><span>SCIENTIFIC · fx-R570</span></div>' +
        '<div id="calc-solar"></div>' +
        '<button id="calc-cerrar" type="button" title="Cerrar">✕</button>' +
      '</div>' +
      '<div id="calc-lcd">' +
        '<div id="calc-ind"><span id="calc-i2" style="visibility:hidden">2nd</span><span id="calc-im">DEG</span></div>' +
        '<div id="calc-expr"></div>' +
        '<div id="calc-res">0</div>' +
      '</div>' +
      '<div class="cg cg-f" id="calc-gf"></div>' +
      '<div class="cg" id="calc-gp"></div>';
    document.body.appendChild(raiz);

    lcdExpr = raiz.querySelector('#calc-expr');
    lcdRes = raiz.querySelector('#calc-res');
    indSeg = raiz.querySelector('#calc-i2');
    indModo = raiz.querySelector('#calc-im');

    bloqueFunciones().forEach(function (k) { crearTecla(k, raiz.querySelector('#calc-gf'), 'alto-f'); });
    bloquePrincipal().forEach(function (k) { crearTecla(k, raiz.querySelector('#calc-gp'), 'alto-p'); });

    raiz.querySelector('#calc-cerrar').addEventListener('click', function (e) { e.stopPropagation(); cerrar(); });

    // Para que los toques en la calculadora no activen los gestos de Rocky
    ['pointerdown', 'touchstart', 'mousedown', 'click', 'touchmove'].forEach(function (ev) {
      raiz.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true });
    });

    // Teclado (útil en laptop)
    document.addEventListener('keydown', function (e) {
      if (!visible) return;
      var t = e.target && e.target.tagName;
      if (t === 'INPUT' || t === 'TEXTAREA') return;
      var k = e.key;
      if (/^[0-9.]$/.test(k)) ins(k);
      else if (k === '+') ins('+');
      else if (k === '-') ins('−');
      else if (k === '*') ins('×');
      else if (k === '/') { ins('÷'); e.preventDefault(); }
      else if (k === '^') ins('^');
      else if (k === '(' || k === ')') ins(k);
      else if (k === '!') ins('!');
      else if (k === '%') ins('%');
      else if (k === 'Enter' || k === '=') { igual(); e.preventDefault(); }
      else if (k === 'Backspace') borrarUno();
      else if (k === 'Escape') cerrar();
      else return;
    });
    render();
  }

  function abrir() {
    construir();
    raiz.classList.add('calc-ver');
    visible = true;
    render();
  }
  function cerrar() {
    if (raiz) raiz.classList.remove('calc-ver');
    visible = false;
  }
  function alternar() { if (visible) cerrar(); else abrir(); }

  /* =====================================================
     VOZ: convierte frases habladas en cuentas
     ===================================================== */
  var NUMEROS = {
    cero: 0, un: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9,
    diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17,
    dieciocho: 18, diecinueve: 19, veinte: 20, treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60,
    setenta: 70, ochenta: 80, noventa: 90, cien: 100, mil: 1000
  };

  function normalizar(t) {
    return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!]/g, ' ').replace(/[\s.,;:]+$/, '').trim();
  }

  // Devuelve la expresión matemática o null si la frase no es una cuenta
  function hablaAExpresion(texto) {
    var s = ' ' + normalizar(texto) + ' ';
    s = s.replace(/\b(rocky|hola|hey|oye|por favor|calcula(me)?|calcular|cuanto (es|son|da|seria|sale)|cuantos son|dime|resuelve(me)?|cual es el resultado de|el resultado de|resultado de|cual es|en la calculadora|con la calculadora|la calculadora|la|el)\b/g, ' ');
    s = s.replace(/(\d),(\d)/g, '$1.$2');
    s = s.replace(/\b(cero|un|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte|treinta|cuarenta|cincuenta|sesenta|setenta|ochenta|noventa|cien|mil)\b/g,
      function (m) { return String(NUMEROS[m]); });
    s = s.replace(/\bpor ciento\b/g, '%').replace(/%\s*de\b/g, '% ×');
    s = s.replace(/\bmultiplicado (por|entre)\b|\bveces\b|\bpor\b/g, '×');
    s = s.replace(/\bdividido (entre|por)\b|\bentre\b|\bsobre\b/g, '÷');
    s = s.replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '−');
    s = s.replace(/\belevado al cuadrado\b|\bal cuadrado\b/g, '^2');
    s = s.replace(/\belevado al cubo\b|\bal cubo\b/g, '^3');
    s = s.replace(/\b(elevado a la potencia de|elevado a la|elevado al|elevado a|a la potencia de|a la potencia)\b/g, '^');
    s = s.replace(/\braiz cubica de\b/g, '∛(').replace(/\braiz cuadrada de\b|\braiz de\b/g, '√(');
    s = s.replace(/\blogaritmo natural de\b|\bln de\b/g, 'ln(');
    s = s.replace(/\blogaritmo (en base 10 )?de\b|\blog de\b/g, 'log(');
    s = s.replace(/\bseno de\b/g, 'sin(').replace(/\bcoseno de\b/g, 'cos(').replace(/\btangente de\b/g, 'tan(');
    s = s.replace(/\bfactorial de (\d+)/g, '$1!');
    s = s.replace(/\bpi\b/g, 'π');
    s = s.replace(/(√|∛|sin|cos|tan|ln|log)\(\s*(\d+(?:\.\d+)?|π)/g, '$1($2)');

    var resto = s.replace(/sin|cos|tan|ln|log/g, '');
    if (/[a-z]/.test(resto)) return null;                     // quedan palabras sueltas: no es una cuenta
    if (!/[0-9π]/.test(s)) return null;
    if (!/[+−×÷^!%√∛]|sin|cos|tan|ln|log/.test(s)) return null; // un número solo no es una cuenta

    s = s.replace(/\s+/g, function (m, off, str) {
      return (/\d/.test(str.charAt(off - 1)) && /\d/.test(str.charAt(off + m.length))) ? ' ' : '';
    });
    return s.trim();
  }

  function paraDecir(txt) {
    return txt.replace('−', 'menos ').replace('×10^', ' por diez a la ').replace('.', ' coma ');
  }

  // Calcula sin tocar la pantalla (devuelve texto del resultado o "Error ...")
  function calcular(e) {
    try { return fmt(evaluar(e)); }
    catch (er) { return (er && er.tipo === 'mat') ? 'Error matemático' : 'Error de sintaxis'; }
  }

  /* Devuelve { respuesta: "texto para decir" } si la frase era para la calculadora, o null */
  function interpretar(texto) {
    var t = normalizar(texto);
    if (!t) return null;

    if (/\bcalculadora\b/.test(t)) {
      if (/\b(cierra|cerrar|quita|oculta|guarda|apaga)\b/.test(t)) {
        cerrar();
        return { respuesta: 'Listo, cerré la calculadora.' };
      }
      if (/\b(limpia|borra|reinicia)\b/.test(t)) {
        abrir(); limpiarTodo();
        return { respuesta: 'Calculadora limpia.' };
      }
      if (/\bradianes\b/.test(t)) {
        abrir(); if (modoDeg) alternarModo();
        return { respuesta: 'Calculadora en radianes.' };
      }
      if (/\bgrados\b/.test(t)) {
        abrir(); if (!modoDeg) alternarModo();
        return { respuesta: 'Calculadora en grados.' };
      }
      var e0 = hablaAExpresion(t);
      if (!e0) {
        var pideAbrir = /\b(abre|abrir|muestra|muestrame|saca|enciende|prende|pon|ponme|activa|quiero|necesito|usar|usa|dame|ver)\b/.test(t) ||
          t.split(' ').length <= 3;
        if (!pideAbrir) return null;
        abrir();
        return { respuesta: 'Aquí tienes la calculadora científica.' };
      }
    }

    var e = hablaAExpresion(t);
    if (e) {
      try {
        var r = evaluar(e);
        abrir();
        expr = e;
        ans = r;
        resTxt = fmt(r);
        mostrado = true;
        render();
        return { respuesta: 'El resultado es ' + paraDecir(resTxt) + '.' };
      } catch (er) {
        if (/calcul|cuanto|resuelve/.test(t)) {
          return { respuesta: (er && er.tipo === 'mat') ? 'Esa operación no tiene resultado matemático.' : 'No pude resolver esa operación.' };
        }
      }
    }
    return null;
  }

  /* =====================================================
     ACCESO DESDE EL PANEL (sección Estudio)
     ===================================================== */
  var botonDelPanel = null;
  function integrarPanel() {
    // Forma oficial: el panel de Rocky ya sabe agregar botones a sus secciones
    if (window.panel && typeof window.panel.agregar === 'function') {
      if (!botonDelPanel) botonDelPanel = window.panel.agregar('Estudio', '🧮 calculadora', function () { abrir(); });
      return true;
    }
    if (document.getElementById('calc-panel-btn')) return true;
    var cand = document.querySelectorAll('summary,h1,h2,h3,h4,h5,legend,button,div,span,p,li,label');
    for (var i = 0; i < cand.length; i++) {
      var el = cand[i];
      if (el.children.length > 2) continue;
      var txt = (el.textContent || '').replace(/[^A-Za-zÁÉÍÓÚáéíóúÑñ ]/g, '').trim().toLowerCase();
      if (txt !== 'estudio') continue;

      var cont;
      if (el.tagName === 'SUMMARY') cont = el.parentElement;
      else {
        var sib = el.nextElementSibling;
        cont = (sib && sib.children.length > 0) ? sib : el.parentElement;
      }
      if (!cont) continue;

      var ref = null;
      var botones = cont.querySelectorAll('button');
      for (var j = 0; j < botones.length; j++) {
        if (!botones[j].closest('summary')) { ref = botones[j]; break; }
      }
      var b = document.createElement('button');
      b.id = 'calc-panel-btn';
      b.type = 'button';
      b.textContent = '🧮 Calculadora científica';
      if (ref) b.className = ref.className;
      else b.style.cssText = 'margin:4px;padding:8px 10px;border-radius:8px;border:none;cursor:pointer';
      b.addEventListener('click', function (ev) { ev.stopPropagation(); abrir(); });
      cont.appendChild(b);
      return true;
    }
    return false;
  }

  function botonRespaldo() {
    if (document.getElementById('calc-panel-btn') || document.getElementById('calc-btn-respaldo')) return;
    var b = document.createElement('button');
    b.id = 'calc-btn-respaldo';
    b.type = 'button';
    b.textContent = '🧮';
    b.title = 'Calculadora científica';
    b.style.cssText = 'position:fixed;left:8px;top:160px;width:30px;height:30px;border-radius:50%;border:none;' +
      'font-size:15px;padding:0;z-index:50;opacity:.55;background:rgba(220,220,225,.85);' +
      'box-shadow:0 2px 6px rgba(0,0,0,.5);cursor:pointer';
    b.addEventListener('click', function (e) { e.stopPropagation(); alternar(); });
    document.body.appendChild(b);
  }

  function iniciar() {
    var intentos = 0;
    var t = setInterval(function () {
      intentos++;
      if (integrarPanel()) { clearInterval(t); return; }
      if (intentos >= 12) {
        clearInterval(t);
        if (BOTON_RESPALDO) botonRespaldo();
      }
    }, 500);
  }

  /* =====================================================
     CONEXIÓN CON LA VOZ DE ROCKY
     Se engancha a oyo() igual que los demás módulos: si la frase es
     para la calculadora la atiende; si no, la deja pasar.
     (Debe cargarse ANTES de escucha-siempre.js)
     ===================================================== */
  var vozConectada = false;
  function conectarVoz() {
    if (vozConectada || typeof oyo !== 'function') return;
    vozConectada = true;
    var anterior = oyo;
    oyo = function (texto) {
      var r = null;
      try {
        var juego = window.escuchaSiempre && window.escuchaSiempre.juegoActivo && window.escuchaSiempre.juegoActivo();
        // dentro de un juego solo se atiende si nombran la calculadora
        if (!juego || /calculadora/i.test(texto)) r = interpretar(texto);
      } catch (e) { r = null; }
      if (!r) { anterior(texto); return; }
      try { if (typeof atender === 'function') atender(); } catch (e) {}
      try { if (typeof set === 'function') set('nerd'); } catch (e) {}
      hablar(r.respuesta, function () {
        try {
          if (typeof atender === 'function') atender();
          setTimeout(function () { if (typeof set === 'function') set('neutral'); }, 800);
        } catch (e) {}
      });
    };
  }
  conectarVoz();
  window.addEventListener('load', conectarVoz);

  window.Calculadora = {
    abrir: abrir,
    cerrar: cerrar,
    alternar: alternar,
    interpretar: interpretar,
    calcular: calcular,
    _habla: hablaAExpresion
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }
})();
