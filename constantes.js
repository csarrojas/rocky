// ===== CONSTANTES POR VOZ: Rocky dice el valor y lo muestra unos segundos en pantalla =====
// Se carga justo después de matematicas.js (antes de examen.js).
//
// Ejemplos:  "¿cuál es el valor de pi?" · "dime el número e" · "número de oro" · "velocidad de la luz"
//            "constante gravitatoria" · "gravedad" · "constante de Planck" · "masa del electrón"
//            "cuánto pesa un protón" · "número de Avogadro" · "constante de los gases" · "cero absoluto"
//            "¿qué constantes sabes?"
//
// También están como botones en el engranaje (sección "Constantes") para tocarlos sin hablar.
//
// Valores: CODATA / SI (los exactos están marcados). En pantalla se muestran con 5 decimales (redondeados).
// Para cambiar cuánto dura la tarjeta: SEGUNDOS_EN_PANTALLA.
//
// PARA AGREGAR UNA CONSTANTE: copia una línea de la tabla CONSTANTES y cambia sus datos.
//   - fuerte: frases que bastan por sí solas para pedirla (en minúscula y sin tildes)
//   - debil:  palabras ambiguas que solo valen si la frase pide un valor ("cuál es", "dime", "valor"...)
//   - voz:    lo que dice Rocky (los dígitos se separan para que se oigan bien)
{
  const SEGUNDOS_EN_PANTALLA = 8;

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:()"]/g, ' ').replace(/\bpor favor\b/g, ' ').replace(/\s+/g, ' ').trim();

  // ---------- Ayudas para decir los números ----------
  const D = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  const ENT = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece',
    'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés',
    'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
  const dig = s => s.replace(/\d/g, d => ' ' + D[+d] + ' ').replace(/,/g, ' coma ').replace(/\s+/g, ' ').trim();   // "6,67" -> "seis coma seis siete"
  const palEnt = n => n < 30 ? ENT[n] : 'treinta' + (n % 10 ? ' y ' + ENT[n % 10] : '');
  const ci = (m, exp, unidad) => dig(m) + ' por diez a la ' + (exp < 0 ? 'menos ' : '') + palEnt(Math.abs(exp)) + ' ' + unidad;
  const sup = e => '× 10<sup>' + (e < 0 ? '−' : '') + Math.abs(e) + '</sup>';

  // ===== TABLA DE CONSTANTES (edita aquí) =====
  // grupo, símbolo, nombre, valor (se ve en pantalla), unidad, nota, voz, texto del botón, fuerte, debil
  const CONSTANTES = [
    // ---------- Matemáticas ----------
    { id: 'pi', grupo: 'Matemática', sim: 'π', nombre: 'Pi', valor: '3,14159…', unidad: '', nota: 'Longitud de la circunferencia ÷ su diámetro',
      voz: 'Pi es aproximadamente ' + dig('3,14159') + ', y sigue sin fin.', boton: 'π Pi',
      fuerte: [/\bnumero pi\b/, /\bvalor de pi\b/, /\bconstante pi\b/], debil: [/\bpi\b/] },
    { id: 'mascheroni', grupo: 'Matemática', sim: 'γ', nombre: 'Euler–Mascheroni', valor: '0,57722…', unidad: '', nota: 'Constante gamma de Euler',
      voz: 'La constante de Euler Mascheroni es aproximadamente ' + dig('0,57722') + '.', boton: 'γ Euler–Mascheroni',
      fuerte: [/\bmascheroni\b/, /\bgamma de euler\b/], debil: [] },
    { id: 'e', grupo: 'Matemática', sim: 'e', nombre: 'Número e (Euler)', valor: '2,71828…', unidad: '', nota: 'Base de los logaritmos naturales',
      voz: 'El número e es aproximadamente ' + dig('2,71828') + ', y sigue sin fin.', boton: 'e Euler',
      fuerte: [/\bnumero (e|he|eh|ee|y|de euler|de neper|de napier)\b/, /\bconstante (e|he|eh|de euler|de neper)\b/, /\bvalor (de|del) (la )?(e|he|eh)\b/,
               /\b(cuanto|que) (vale|es|valor tiene) (la |el )?(e|he|eh)\b/, /\bcual es (la |el )?(e|he|eh)\b/, /\bla e de euler\b/,
               /\b(dime|dame|muestra|muestrame) (la |el )?(e|he|eh)\b/],
      debil: [] },
    { id: 'phi', grupo: 'Matemática', sim: 'φ', nombre: 'Número áureo (phi)', valor: '1,61803…', unidad: '', nota: '(1 + √5) ÷ 2 · razón áurea',
      voz: 'Phi, el número de oro, es aproximadamente ' + dig('1,61803') + '.', boton: 'φ Número de oro',
      fuerte: [/\bnumero (de oro|aureo)\b/, /\b(razon|proporcion|seccion) aurea\b/, /\bdivina proporcion\b/, /\bphi\b/], debil: [/\bfi\b/] },

    // ---------- Física ----------
    { id: 'c', grupo: 'Física', sim: 'c', nombre: 'Velocidad de la luz', valor: '299 792 458', unidad: 'm/s', nota: 'Valor exacto · casi 300 000 km/s',
      voz: 'La velocidad de la luz en el vacío es doscientos noventa y nueve millones setecientos noventa y dos mil cuatrocientos cincuenta y ocho metros por segundo, casi trescientos mil kilómetros por segundo.',
      boton: 'c Luz', fuerte: [/\b(velocidad|rapidez) de (la )?luz\b/, /\bconstante c\b/], debil: [] },
    { id: 'G', grupo: 'Física', sim: 'G', nombre: 'Constante gravitatoria', valor: '6,67430 ' + sup(-11), unidad: 'N·m²/kg²', nota: 'Gravitación universal de Newton',
      voz: 'La constante gravitatoria vale aproximadamente ' + ci('6,67430', -11, 'newton metro cuadrado por kilogramo cuadrado') + '.',
      boton: 'G Gravitación', fuerte: [/\bconstante (de |de la )?gravit\w*/, /\bgravitacion universal\b/, /\bconstante g mayuscula\b/], debil: [] },
    { id: 'g', grupo: 'Física', sim: 'g', nombre: 'Gravedad terrestre', valor: '9,80665', unidad: 'm/s²', nota: 'Valor estándar (cae un cuerpo libre)',
      voz: 'La aceleración de la gravedad estándar es ' + dig('9,80665') + ' metros por segundo al cuadrado, casi nueve coma ocho.',
      boton: 'g Gravedad', fuerte: [/\baceleracion (de la |de )?(gravedad|gravitatoria)\b/, /\bgravedad (terrestre|de la tierra|en la tierra|estandar)\b/], debil: [/\bgravedad\b/] },
    { id: 'hbar', grupo: 'Física', sim: 'ħ', nombre: 'Planck reducida', valor: '1,05457 ' + sup(-34), unidad: 'J·s', nota: 'h ÷ 2π',
      voz: 'La constante de Planck reducida vale aproximadamente ' + ci('1,05457', -34, 'julios segundo') + '.',
      boton: 'ħ Planck reducida', fuerte: [/\bplanck reducida\b/, /\bh barra\b/, /\bconstante de dirac\b/], debil: [] },
    { id: 'h', grupo: 'Física', sim: 'h', nombre: 'Constante de Planck', valor: '6,62607 ' + sup(-34), unidad: 'J·s', nota: 'Valor exacto',
      voz: 'La constante de Planck vale aproximadamente ' + ci('6,62607', -34, 'julios segundo') + '.',
      boton: 'h Planck', fuerte: [/\bplanck\b/], debil: [] },
    { id: 'sigma', grupo: 'Física', sim: 'σ', nombre: 'Stefan–Boltzmann', valor: '5,67037 ' + sup(-8), unidad: 'W/(m²·K⁴)', nota: 'Radiación del cuerpo negro',
      voz: 'La constante de Stefan Boltzmann vale aproximadamente ' + ci('5,67037', -8, 'vatios por metro cuadrado kelvin a la cuarta') + '.',
      boton: 'σ Stefan–Boltzmann', fuerte: [/\bstefan\b/], debil: [] },
    { id: 'kB', grupo: 'Física', sim: 'k', nombre: 'Constante de Boltzmann', valor: '1,38065 ' + sup(-23), unidad: 'J/K', nota: 'Valor exacto',
      voz: 'La constante de Boltzmann vale aproximadamente ' + ci('1,38065', -23, 'julios por kelvin') + '.',
      boton: 'k Boltzmann', fuerte: [/\bboltzmann\b/], debil: [] },
    { id: 'qe', grupo: 'Física', sim: 'e', nombre: 'Carga elemental', valor: '1,60218 ' + sup(-19), unidad: 'C', nota: 'Carga del protón (el electrón es negativa) · valor exacto',
      voz: 'La carga elemental, la del protón, vale aproximadamente ' + ci('1,60218', -19, 'culombios') + '. La del electrón es la misma, pero negativa.',
      boton: 'e⁻ Carga', fuerte: [/\bcarga (electrica )?(elemental|del electron|de un electron|del proton|de un proton|fundamental)\b/], debil: [] },
    { id: 'eV', grupo: 'Física', sim: 'eV', nombre: 'Electronvoltio', valor: '1,60218 ' + sup(-19), unidad: 'J', nota: 'Valor exacto',
      voz: 'Un electronvoltio equivale aproximadamente a ' + ci('1,60218', -19, 'julios') + '.',
      boton: 'eV Electronvoltio', fuerte: [/\belectron ?voltios?\b/], debil: [] },
    { id: 'me', grupo: 'Física', sim: 'mₑ', nombre: 'Masa del electrón', valor: '9,10938 ' + sup(-31), unidad: 'kg', nota: '≈ 0,511 MeV/c²',
      voz: 'La masa del electrón es aproximadamente ' + ci('9,10938', -31, 'kilogramos') + '.',
      boton: 'mₑ Electrón', fuerte: [/\b(masa|peso|pesa|pesan)\b.*\belectron(es)?\b/], debil: [] },
    { id: 'mp', grupo: 'Física', sim: 'mₚ', nombre: 'Masa del protón', valor: '1,67262 ' + sup(-27), unidad: 'kg', nota: 'Unas 1 836 veces la del electrón',
      voz: 'La masa del protón es aproximadamente ' + ci('1,67262', -27, 'kilogramos') + '.',
      boton: 'mₚ Protón', fuerte: [/\b(masa|peso|pesa|pesan)\b.*\bproton(es)?\b/], debil: [] },
    { id: 'mn', grupo: 'Física', sim: 'mₙ', nombre: 'Masa del neutrón', valor: '1,67493 ' + sup(-27), unidad: 'kg', nota: 'Un poco mayor que la del protón',
      voz: 'La masa del neutrón es aproximadamente ' + ci('1,67493', -27, 'kilogramos') + '.',
      boton: 'mₙ Neutrón', fuerte: [/\b(masa|peso|pesa|pesan)\b.*\bneutron(es)?\b/], debil: [] },
    { id: 'eps0', grupo: 'Física', sim: 'ε₀', nombre: 'Permitividad del vacío', valor: '8,85419 ' + sup(-12), unidad: 'F/m', nota: 'Constante eléctrica',
      voz: 'La permitividad del vacío vale aproximadamente ' + ci('8,85419', -12, 'faradios por metro') + '.',
      boton: 'ε₀ Permitividad', fuerte: [/\bpermitividad\b/, /\bepsilon (cero|sub cero)\b/, /\bconstante electrica\b/], debil: [] },
    { id: 'mu0', grupo: 'Física', sim: 'μ₀', nombre: 'Permeabilidad del vacío', valor: '1,25664 ' + sup(-6), unidad: 'N/A²', nota: 'Constante magnética',
      voz: 'La permeabilidad magnética del vacío vale aproximadamente ' + ci('1,25664', -6, 'newton por amperio al cuadrado') + '.',
      boton: 'μ₀ Permeabilidad', fuerte: [/\bpermeabilidad\b/, /\bmu (cero|sub cero)\b/, /\bconstante magnetica\b/], debil: [] },
    { id: 'alfa', grupo: 'Física', sim: 'α', nombre: 'Estructura fina', valor: '7,29735 ' + sup(-3), unidad: '', nota: '≈ 1 ÷ 137,036 · no tiene unidades',
      voz: 'La constante de estructura fina vale aproximadamente ' + ci('7,29735', -3, '') + ', casi uno entre ciento treinta y siete.',
      boton: 'α Estructura fina', fuerte: [/\bestructura fina\b/], debil: [] },
    { id: 'a0', grupo: 'Física', sim: 'a₀', nombre: 'Radio de Bohr', valor: '5,29177 ' + sup(-11), unidad: 'm', nota: 'Tamaño del átomo de hidrógeno',
      voz: 'El radio de Bohr es aproximadamente ' + ci('5,29177', -11, 'metros') + '.',
      boton: 'a₀ Radio de Bohr', fuerte: [/\bradio de bohr\b/], debil: [] },

    // ---------- Química ----------
    { id: 'NA', grupo: 'Química', sim: 'Nₐ', nombre: 'Número de Avogadro', valor: '6,02214 ' + sup(23), unidad: 'mol⁻¹', nota: 'Partículas en un mol · valor exacto',
      voz: 'El número de Avogadro es aproximadamente ' + ci('6,02214', 23, 'partículas por mol') + '.',
      boton: 'Nₐ Avogadro', fuerte: [/\bavogadro\b/, /\bparticulas (hay )?en un mol\b/, /\bmoleculas (hay )?en un mol\b/], debil: [] },
    { id: 'R', grupo: 'Química', sim: 'R', nombre: 'Constante de los gases', valor: '8,31446', unidad: 'J/(mol·K)', nota: 'En atm·L/(mol·K) ≈ 0,082057',
      voz: 'La constante de los gases ideales vale aproximadamente ' + dig('8,31446') + ' julios por mol kelvin.',
      boton: 'R Gases', fuerte: [/\bconstante (universal )?de los gases( ideales)?\b/, /\bconstante r\b/], debil: [] },
    { id: 'F', grupo: 'Química', sim: 'F', nombre: 'Constante de Faraday', valor: '96 485,33', unidad: 'C/mol', nota: 'Carga de un mol de electrones',
      voz: 'La constante de Faraday es de unos noventa y seis mil cuatrocientos ochenta y cinco culombios por mol.',
      boton: 'F Faraday', fuerte: [/\bfaraday\b/], debil: [] },
    { id: 'u', grupo: 'Química', sim: 'u', nombre: 'Unidad de masa atómica', valor: '1,66054 ' + sup(-27), unidad: 'kg', nota: '1/12 de la masa del carbono-12',
      voz: 'Una unidad de masa atómica equivale aproximadamente a ' + ci('1,66054', -27, 'kilogramos') + '.',
      boton: 'u Masa atómica', fuerte: [/\bunidad de masa atomica\b/, /\buma\b/, /\bdalton\b/], debil: [] },
    { id: 'Vm', grupo: 'Química', sim: 'Vₘ', nombre: 'Volumen molar de un gas', valor: '22,414', unidad: 'L/mol', nota: 'A 0 °C y 1 atm',
      voz: 'Un mol de gas ideal ocupa ' + dig('22,414') + ' litros a cero grados Celsius y una atmósfera.',
      boton: 'Vₘ Volumen molar', fuerte: [/\bvolumen molar\b/, /\bvolumen de un mol\b/], debil: [] },
    { id: 'atm', grupo: 'Química', sim: 'atm', nombre: 'Atmósfera estándar', valor: '101 325', unidad: 'Pa', nota: '= 1 atm = 760 mmHg',
      voz: 'Una atmósfera estándar equivale a ciento un mil trescientos veinticinco pascales.',
      boton: 'atm Atmósfera', fuerte: [/\b(una )?atmosfera (estandar|normal)\b/, /\bpresion atmosferica (estandar|normal)\b/], debil: [] },
    { id: 'T0', grupo: 'Química', sim: '0 K', nombre: 'Cero absoluto', valor: '−273,15', unidad: '°C', nota: '= 0 kelvin · la temperatura más baja posible',
      voz: 'El cero absoluto es menos doscientos setenta y tres coma quince grados Celsius, que equivale a cero kelvin.',
      boton: '0 K Cero absoluto', fuerte: [/\bcero absoluto\b/], debil: [] },
  ];

  // ---------- Entender lo que se dijo ----------
  const PIDE = /\b(valor|vale|valen|cuanto|cuanta|cual|dime|dame|muestra|muestrame|numero|constante)\b/;
  const OPERACION = /\b(mas|menos|por|entre|dividido|multiplicado|elevado|raiz|seno|coseno|tangente|logaritmo|cuadrado|cubo|veces)\b/;
  const EXPLICA = /^(que es|que son|como|por que|porque|explica|explicame|ensename|para que|quien|cuando|donde|historia)\b/;

  const buscar = texto => {
    const t = norm(texto);
    if (!t || t.split(' ').length > 14) return null;
    if (/\d/.test(t) || OPERACION.test(t) || EXPLICA.test(t)) return null;   // las cuentas son de matematicas.js; las explicaciones, de la IA
    if (document.body.classList.contains('examen-on')) return null;          // durante un examen no se interrumpe
    const pide = PIDE.test(t);
    for (const c of CONSTANTES) {
      if (c.fuerte.some(r => r.test(t)) || (pide && c.debil.some(r => r.test(t)))) return { c };
    }
    if (/\bconstantes\b/.test(t) && /\b(que|cuales|cuantas|dime|dame|sabes|conoces|tienes|puedes)\b/.test(t)) return { lista: true };
    return null;
  };

  // ---------- La tarjeta en pantalla ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #face{transition:opacity .5s ease .2s}
    body.con-const #face{opacity:0;transition:opacity .5s ease}
    #const{position:fixed;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;
      background:radial-gradient(120% 90% at 50% 0%,#1d2f63 0%,#111c42 55%,#0a1230 100%);color:#eef4ff;
      font-family:system-ui,"Segoe UI",sans-serif;text-align:center;
      padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px);
      opacity:0;visibility:hidden;transition:opacity .4s ease,visibility 0s linear .4s}
    body.con-const #const{opacity:1;visibility:visible;transition:opacity .5s ease .2s,visibility 0s}
    #const .tarjeta{width:min(92vw,640px);display:flex;flex-direction:column;align-items:center;gap:1.4vmin;
      padding:5vmin 4vmin 4vmin;border-radius:5vmin;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.14);
      box-shadow:0 2vmin 6vmin rgba(0,0,0,.35)}
    #const .grupo{font-size:clamp(12px,2.6vmin,20px);letter-spacing:.14em;text-transform:uppercase;color:#9ff0d4;font-weight:700}
    #const .sim{font-size:clamp(46px,16vmin,130px);line-height:1;font-weight:800;color:#ffd9a8}
    #const .nom{font-size:clamp(18px,4.6vmin,36px);font-weight:700}
    #const .val{font-size:clamp(24px,7.6vmin,60px);font-weight:800;color:#6af4ff;line-height:1.15;overflow-wrap:anywhere}
    #const .val small{font-size:.55em;font-weight:600;color:#cfe9f5;margin-left:.3em}
    #const .nota{font-size:clamp(12px,2.8vmin,22px);color:#b7c6e6;min-height:1.2em}
    #const .tiempo{width:70%;height:5px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:2vmin}
    #const .tiempo i{display:block;height:100%;width:100%;background:#39ff14;opacity:.7;transform-origin:left;transform:scaleX(1)}
    #const.cuenta .tiempo i{animation:constCuenta var(--seg,5s) linear forwards}
    @keyframes constCuenta{to{transform:scaleX(0)}}
  `;
  document.head.appendChild(estilo);

  const cuadro = document.createElement('div');
  cuadro.id = 'const';
  cuadro.innerHTML = '<div class="tarjeta"><div class="grupo"></div><div class="sim"></div><div class="nom"></div>' +
    '<div class="val"></div><div class="nota"></div><div class="tiempo"><i></i></div></div>';
  document.body.appendChild(cuadro);
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => cuadro.addEventListener(ev, e => e.stopPropagation()));   // los toques sobre la tarjeta no cuentan como golpes
  const q = s => cuadro.querySelector(s);
  let tCierra = null;

  const cerrar = () => {
    clearTimeout(tCierra);
    document.body.classList.remove('con-const');
    cuadro.classList.remove('cuenta');
  };
  cuadro.addEventListener('click', ev => { ev.stopPropagation(); cerrar(); });   // un toque la cierra antes

  const mostrar = c => {
    q('.grupo').textContent = c.grupo;
    q('.sim').textContent = c.sim;
    q('.nom').textContent = c.nombre;
    q('.val').innerHTML = c.valor + (c.unidad ? '<small>' + c.unidad + '</small>' : '');
    q('.nota').textContent = c.nota || '';
    cuadro.style.setProperty('--seg', SEGUNDOS_EN_PANTALLA + 's');
    cuadro.classList.remove('cuenta');
    void cuadro.offsetWidth;                         // reinicia la barrita de tiempo
    cuadro.classList.add('cuenta');
    document.body.classList.add('con-const');
    clearTimeout(tCierra);
    tCierra = setTimeout(cerrar, SEGUNDOS_EN_PANTALLA * 1000);
  };

  // ---------- Hablar y mostrar ----------
  const mantenerAtento = () => {
    try { if (atento) { clearTimeout(atentoTimer); atentoTimer = setTimeout(() => { atento = false; }, 15000); } } catch (e) {}
  };
  const responder = async c => {
    if (emo === 'dormir' && !busy) await despertar();
    mostrar(c);
    const lentes = emo === 'neutral';                // con lentes de "nerd" mientras explica
    if (lentes) set('nerd');
    hablar(c.voz, () => { if (lentes && emo === 'nerd') set('neutral'); });
  };
  const decirLista = async () => {
    if (emo === 'dormir' && !busy) await despertar();
    hablar('Te puedo decir constantes matemáticas, como pi, e y el número de oro; físicas, como la velocidad de la luz, la gravedad, ' +
           'la constante de Planck y la masa del electrón; y químicas, como el número de Avogadro. Pídemelas, o búscalas en el engranaje, en Constantes.');
  };

  const oyoSinConstantes = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
    if (!ocupado) {
      let r = null;
      try { r = buscar(texto); } catch (e) { console.error(e); }
      if (r) { mantenerAtento(); r.lista ? decirLista() : responder(r.c); return; }
    }
    oyoSinConstantes(texto);
  };

  // ---------- Botones en el engranaje (sección "Constantes") ----------
  CONSTANTES.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = c.boton;
    b.dataset.cat = 'Constantes';
    b.onclick = ev => { ev.stopPropagation(); responder(c); };
    bar.appendChild(b);
  });

  window.constantes = { lista: CONSTANTES, buscar, mostrar, cerrar };
}
