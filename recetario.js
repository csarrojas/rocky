// ===== RECETARIO PERUANO: platos y tragos =====
// Archivo independiente. Rocky muestra la foto, dice los ingredientes y te guía paso a paso.
// Fotos:  platos/ceviche.jpg, platos/lomo-saltado.jpg, platos/aji-de-gallina.jpg, platos/causa-rellena.jpg
//         tragos/pisco-sour.jpg, tragos/chilcano.jpg, tragos/capitan.jpg, tragos/algarrobina.jpg, tragos/chicha-morada.jpg
//
// Por voz (cuando está atento):
//   "receta del ceviche"  ·  "¿cómo se prepara el lomo saltado?"  ·  "ingredientes de la causa"
//   "receta del pisco sour"  ·  "cómo se hace un chilcano"  ·  "qué recetas tienes"  ·  "qué tragos tienes"
//   Con la receta abierta: "ingredientes"  ·  "preparación" / "empezar"  ·  "siguiente"  ·  "anterior"
//                          "repite"  ·  "cierra la receta"
// Cárgalo DESPUÉS de imagenes.js en index.html:  <script src="recetario.js"></script>
(() => {
  const SEG_AUTOCIERRE = 300;                  // la tarjeta se cierra sola tras 5 min sin usarla
  const TOPE_PX = 98;                         // espacio libre arriba (para que se vea la hora). Súbelo si aún la tapa
  const FOTO_VH = 32;                          // alto máximo de la foto (% de la pantalla). La foto se ve COMPLETA; súbelo para foto más grande
  const DEPURAR = true;                        // true = borde ROJO en la tarjeta para confirmar que este archivo se carga. Ponlo en false al terminar
  const BAJO_PX = 100;                         // hasta dónde llega la tarjeta por ABAJO (distancia al borde inferior). Más alto = tarjeta más corta

  // ---------- Las recetas ----------
  // Para agregar una nueva: copia un bloque, cambia los datos y pon su foto en la carpeta indicada.
  // tipo: 'plato' o 'trago'   ·   cierre: frase final opcional que dice Rocky al terminar
  const CUIDADO = ' Y recuerda: si tomas alcohol, que sea con responsabilidad.';
  const RECETAS = [
    // ===================== PLATOS =====================
    {
      tipo: 'plato', id: 'ceviche', nombre: 'Ceviche', para: 'para 4 personas',
      foto: 'platos/ceviche.jpg',
      claves: /\b(ceviche|cebiche|seviche)\b/,
      resumen: 'El plato bandera del Perú: pescado fresco "cocido" en limón.',
      ingredientes: [
        '800 gramos de filete de pescado blanco muy fresco (lenguado, corvina o pejerrey)',
        'El jugo de 20 limones, más o menos una taza',
        '1 cebolla roja grande en pluma fina',
        '1 ají limo, o ají amarillo, picado sin venas ni pepas',
        '1 diente de ajo pequeño, molido',
        '2 cucharadas de culantro picado',
        '1 cucharadita de sal, y una pizca de pimienta',
        '2 camotes sancochados, en rodajas',
        '2 choclos sancochados, desgranados',
        'Hojas de lechuga y un poco de cancha para acompañar',
      ],
      pasos: [
        'Lava la cebolla en pluma con agua fría y sal por cinco minutos. Escúrrela bien. Así pierde el picor fuerte.',
        'Corta el pescado en cubos de dos centímetros y ponlo en un bol grande. Mantenlo frío.',
        'Sazona el pescado con la sal, la pimienta, el ajo molido y el ají limo picado. Mezcla suavemente.',
        'Agrega el jugo de limón recién exprimido y la cebolla. Revuelve y deja reposar solo de tres a cinco minutos. El pescado debe quedar jugoso por dentro.',
        'Prueba y corrige la sal y el limón. Añade el culantro picado al final.',
        'Sirve de inmediato en platos hondos, con su leche de tigre. Acompaña con el camote, el choclo, la lechuga y la cancha.',
      ],
    },
    {
      tipo: 'plato', id: 'lomo-saltado', nombre: 'Lomo saltado', para: 'para 4 personas',
      foto: 'platos/lomo-saltado.jpg',
      claves: /\b(lomo saltado|lomito saltado|lomo)\b/,
      resumen: 'La fusión criolla y china: lomo salteado al wok con papas fritas.',
      ingredientes: [
        '600 gramos de lomo fino de res, cortado en tiras',
        '2 cebollas rojas grandes, en gajos gruesos',
        '3 tomates firmes, en gajos',
        '1 ají amarillo, en tiras',
        '3 cucharadas de sillao, la salsa de soya',
        '1 cucharada de vinagre tinto',
        '2 dientes de ajo picados',
        'Comino, pimienta y sal al gusto',
        '4 papas amarillas grandes, para freír',
        '2 tazas de arroz blanco cocido',
        'Culantro picado y aceite',
      ],
      pasos: [
        'Corta las papas en bastones, fríelas en aceite caliente hasta que estén doradas y resérvalas.',
        'Sazona la carne con sal, pimienta y comino. Mezcla el sillao con el vinagre en una taza.',
        'Calienta muy bien el wok o una sartén grande con aceite. Es clave que esté bien caliente.',
        'Saltea la carne en tandas, sin amontonar, un minuto por lado, hasta que dore. Resérvala.',
        'En el mismo wok, saltea el ajo, la cebolla y el ají amarillo por un minuto. Deben quedar crocantes.',
        'Devuelve la carne, agrega el tomate y la mezcla de sillao y vinagre. Salta todo por un minuto más.',
        'Apaga el fuego, añade el culantro picado y las papas fritas, y mezcla rápido.',
        'Sirve enseguida, acompañado con el arroz blanco.',
      ],
    },
    {
      tipo: 'plato', id: 'aji-de-gallina', nombre: 'Ají de gallina', para: 'para 4 personas',
      foto: 'platos/aji-de-gallina.jpg',
      claves: /\b(aji de gallina)\b/,
      resumen: 'Una cremosa salsa de ají amarillo con pollo deshilachado.',
      ingredientes: [
        '500 gramos de pechuga de pollo',
        '4 rebanadas de pan de molde, sin corteza',
        '1 lata de leche evaporada',
        '3 ajíes amarillos, o media taza de pasta de ají amarillo',
        '1 cebolla roja mediana, picada fina',
        '2 dientes de ajo picados',
        '3 cucharadas de queso parmesano rallado',
        '3 cucharadas de nueces o maní molido',
        'Sal, pimienta y un poco de aceite',
        '4 papas amarillas sancochadas',
        '2 huevos duros, aceitunas negras y 2 tazas de arroz blanco, para servir',
      ],
      pasos: [
        'Hierve la pechuga con un poco de sal hasta que esté tierna. Sácala, deshilácha y guarda un poco del caldo.',
        'Remoja el pan en la leche evaporada. Licúalo con el ají amarillo hasta tener una crema suave.',
        'En una olla, calienta aceite y sofríe la cebolla y el ajo a fuego medio hasta que estén transparentes.',
        'Agrega la crema de ají y el pan, y cocina cinco minutos moviendo siempre. Si está muy espesa, suéltala con el caldo.',
        'Incorpora el pollo deshilachado, las nueces y el queso parmesano. Cocina cinco minutos más y rectifica la sal.',
        'Sirve sobre las papas amarillas en rodajas, con el huevo duro, las aceitunas y el arroz blanco al lado.',
      ],
    },
    {
      tipo: 'plato', id: 'causa-rellena', nombre: 'Causa rellena', para: 'para 4 personas',
      foto: 'platos/causa-rellena.jpg',
      claves: /\b(causa rellena|causa limena|causa)\b/,
      resumen: 'Una torre fría de papa amarilla sazonada con limón y ají, rellena de pollo.',
      ingredientes: [
        '1 kilo de papa amarilla',
        'El jugo de 4 limones',
        '3 cucharadas de pasta de ají amarillo',
        '3 cucharadas de aceite',
        'Sal al gusto',
        '300 gramos de pechuga de pollo cocida y deshilachada',
        'Media taza de mayonesa',
        '1 cebolla pequeña picada fina',
        '2 paltas maduras, en rodajas',
        '2 huevos duros y aceitunas negras, para decorar',
      ],
      pasos: [
        'Sancocha las papas con cáscara hasta que estén suaves. Pélalas calientes y aplástalas hasta tener un puré sin grumos.',
        'Deja entibiar y amasa con la pasta de ají amarillo, el aceite, el jugo de limón y la sal, hasta que quede una masa suave y uniforme.',
        'Mezcla el pollo deshilachado con la mayonesa, la cebolla picada y una pizca de sal.',
        'Cubre un molde con film. Pon una capa de masa de papa y apriétala bien.',
        'Extiende el relleno de pollo y encima unas rodajas de palta.',
        'Cubre con otra capa de masa y presiona suavemente. Lleva a la refrigeradora por 30 minutos.',
        'Desmolda, decora con rodajas de huevo duro, aceitunas y palta, y sirve bien fría.',
      ],
    },

    // ===================== TRAGOS =====================
    {
      tipo: 'trago', id: 'pisco-sour', nombre: 'Pisco sour', para: 'para 4 tragos',
      foto: 'tragos/pisco-sour.jpg',
      claves: /\b(pisco sour|pisco sauer|pisco sauer)\b/,
      resumen: 'El trago bandera del Perú: pisco, limón y una espuma suave.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta, o sea, ocho onzas',
        '120 mililitros de jugo de limón recién exprimido',
        '90 mililitros de jarabe de goma, o azúcar disuelta en agua',
        '2 claras de huevo',
        'Una taza de hielo en cubos',
        'Gotas de amargo de angostura, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, el jugo de limón, el jarabe de goma y las claras de huevo.',
        'Agrega el hielo y licúa solo de diez a quince segundos. Si licúas más, el hielo se deshace y el trago queda aguado.',
        'Cuela y sirve en vasos o copas frías, sin hielo.',
        'Deja reposar un momento para que se forme la espuma arriba.',
        'Decora con tres gotas de amargo de angostura sobre la espuma. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'chilcano', nombre: 'Chilcano de pisco', para: 'para 4 tragos',
      foto: 'tragos/chilcano.jpg',
      claves: /\b(chilcano|chilcano de pisco)\b/,
      resumen: 'Un trago largo y refrescante: pisco, limón y ginger ale.',
      cierre: CUIDADO,
      ingredientes: [
        '200 mililitros de pisco',
        'El jugo de 2 limones',
        '600 mililitros de ginger ale bien frío',
        'Hielo en cubos',
        'Rodajas de limón, para decorar',
        'Gotas de amargo de angostura, opcional',
      ],
      pasos: [
        'Llena cuatro vasos altos con hielo hasta arriba.',
        'En cada vaso echa cincuenta mililitros de pisco y un chorrito de jugo de limón.',
        'Completa con ginger ale, sin llenar del todo, y mezcla muy suavemente con una cuchara larga.',
        'Decora con una rodaja de limón y, si quieres, unas gotas de amargo de angostura. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'capitan', nombre: 'Capitán', para: 'para 4 tragos',
      foto: 'tragos/capitan.jpg',
      claves: /\b(capitan|el capitan)\b/,
      resumen: 'Un clásico peruano de pisco con vermut rojo, fuerte y aromático.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco quebranta',
        '120 mililitros de vermut rojo',
        'Gotas de amargo de angostura',
        'Hielo en cubos',
        '4 cerezas, para decorar',
      ],
      pasos: [
        'Llena una jarra mezcladora con hielo.',
        'Añade el pisco, el vermut rojo y unas gotas de amargo de angostura.',
        'Revuelve con una cuchara larga por veinte segundos, para enfriar sin diluir demasiado.',
        'Cuela en copas frías y decora cada una con una cereza. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'algarrobina', nombre: 'Cóctel de algarrobina', para: 'para 4 tragos',
      foto: 'tragos/algarrobina.jpg',
      claves: /\b(algarrobina|coctel de algarrobina)\b/,
      resumen: 'Cremoso y dulce, con el jarabe de algarrobo típico del norte del Perú.',
      cierre: CUIDADO,
      ingredientes: [
        '240 mililitros de pisco',
        '160 mililitros de leche evaporada bien fría',
        '4 cucharadas de algarrobina',
        '2 yemas de huevo fresco',
        'Una taza de hielo',
        'Canela en polvo, para decorar',
      ],
      pasos: [
        'Pon en la licuadora el pisco, la leche evaporada, la algarrobina y las yemas.',
        'Agrega el hielo y licúa por unos quince segundos, hasta que quede cremoso y con espuma.',
        'Sirve en copas frías, sin colar el hielo si te gusta bien espeso, o colado si lo prefieres suave.',
        'Espolvorea un poco de canela encima. ¡Salud!',
      ],
    },
    {
      tipo: 'trago', id: 'chicha-morada', nombre: 'Chicha morada', para: 'para 4 vasos',
      foto: 'tragos/chicha-morada.jpg',
      claves: /\b(chicha morada|chicha)\b/,
      resumen: 'La bebida sin alcohol más querida del Perú, hecha con maíz morado.',
      ingredientes: [
        '250 gramos de maíz morado, secado',
        '1 manzana, con cáscara',
        'La cáscara de media piña',
        '1 rama de canela',
        '3 clavos de olor',
        'Media taza de azúcar, o a tu gusto',
        'El jugo de 2 limones',
        '1 litro y medio de agua',
      ],
      pasos: [
        'Lava bien el maíz morado y ponlo en una olla con el agua, la cáscara de piña, la manzana en trozos, la canela y los clavos.',
        'Hierve a fuego medio por unos cuarenta minutos, hasta que el agua tome un color morado intenso.',
        'Apaga el fuego, cuela y deja enfriar.',
        'Añade el azúcar, mezcla hasta que se disuelva y agrega el jugo de limón.',
        'Sirve bien fría, con hielo. ¡Salud!',
      ],
    },
  ];

  const oyoSinRecetario = oyo;

  // ---------- Utilidades ----------
  const CON = 'áéíóúüñÁÉÍÓÚÜÑ', SIN = 'aeiouunAEIOUUN';
  const plegar = s => s.replace(/[áéíóúüñÁÉÍÓÚÜÑ]/g, c => SIN[CON.indexOf(c)]).toLowerCase();
  const norm = s => plegar(s).replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const safe = fn => { try { fn(); } catch (e) {} };
  const delTipo = t => RECETAS.filter(r => r.tipo === t);

  // ---------- Tarjeta en pantalla ----------
  // Va pegada ARRIBA, justo debajo del espacio de la hora (TOPE_PX), y crece hacia abajo.
  const estilo = document.createElement('style');
  estilo.textContent = `
    #recCaja{position:fixed;z-index:43;left:50%;bottom:auto;top:calc(${TOPE_PX}px + env(safe-area-inset-top,0px));
      translate:-50% -24px;width:min(94vw,520px);
      height:calc(100dvh - ${TOPE_PX}px - ${BAJO_PX}px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
      box-sizing:border-box;padding:8px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.92);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s;
      display:flex;flex-direction:column;gap:6px;overflow:hidden${DEPURAR ? ';outline:1px solid rgba(200,205,210,.55)' : ''}}
    #recCaja.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #recCaja .foto{flex:none;min-height:64px;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.05);
      display:flex;align-items:center;justify-content:center}
    #recCaja .foto img{width:auto;max-width:100%;height:auto;max-height:${FOTO_VH}vh;object-fit:contain;display:block}
    #recCaja .foto.sin img{display:none}
    #recCaja .foto.sin::after{content:"🍽";font-size:40px;opacity:.6}
    #recCaja .tit{flex:none;font-size:15px}
    #recCaja .res{flex:none;font-size:11px;opacity:.7;font-weight:500;margin-top:-4px}
    #recCaja .tabs{flex:none;display:flex;gap:6px}
    #recCaja .tabs button{flex:1}
    #recCaja .tabs button.act{background:rgba(18,64,92,.95);color:#e8f6ff}
    #recCaja .lista{flex:1 1 0;min-height:92px;overflow-y:auto;scroll-behavior:smooth;
      display:flex;flex-direction:column;gap:6px;padding:2px 2px 8px;-webkit-overflow-scrolling:touch}
    #recCaja .it{flex:none;font-size:13px;font-weight:500;line-height:1.35;padding:7px 9px;border-radius:10px;
      background:rgba(255,255,255,.04);opacity:.55;transition:opacity .25s,background .25s}
    #recCaja .it.ing{opacity:.92;padding:4px 9px}
    #recCaja .it.act{opacity:1;background:rgba(18,64,92,.85);outline:1px solid rgba(155,215,238,.55)}
    #recCaja .it.sig{opacity:.85}
    #recCaja .it b{color:#9bd7ee;margin-right:4px}
    #recCaja .bt{flex:none;display:flex;gap:6px;align-items:center}
    #recCaja .bt span{flex:1;text-align:center;font-size:11px;opacity:.7}
    #recCaja button{font:600 13px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.75);
      border:1px solid rgba(29,58,82,.9);border-radius:999px;padding:6px 12px}
    #recCaja button:active{background:rgba(18,64,92,.9)}
    @media (orientation:landscape) and (max-height:520px){
      #recCaja{width:min(96vw,640px)}
      #recCaja .foto{min-height:40px}
      #recCaja .foto img{max-height:30vh}
      #recCaja .lista{min-height:70px}
    }
  `;
  document.head.appendChild(estilo);

  const caja = document.createElement('div');
  caja.id = 'recCaja';
  caja.innerHTML =
    '<div class="foto"><img alt=""></div>' +
    '<div class="tit"></div><div class="res"></div>' +
    '<div class="tabs"><button type="button" data-a="ing">Ingredientes</button><button type="button" data-a="pas">Preparación</button></div>' +
    '<div class="lista"></div>' +
    '<div class="bt"><button type="button" data-a="ant">◀</button><span></span><button type="button" data-a="sig">▶</button><button type="button" data-a="rep">🔊</button><button type="button" data-a="x">✕</button></div>';
  document.body.appendChild(caja);
  const el = s => caja.querySelector(s);
  const fotoEl = el('.foto'), imgEl = el('.foto img'), titEl = el('.tit'), resEl = el('.res'),
        listaEl = el('.lista'), cuentaEl = el('.bt span'),
        tabIng = el('[data-a="ing"]'), tabPas = el('[data-a="pas"]');

  // Altura calculada con JavaScript (no depende de 100dvh): desde donde empieza la tarjeta hasta BAJO_PX del borde inferior
  function ajustarAlto() {
    const h = Math.max(220, window.innerHeight - caja.offsetTop - BAJO_PX);
    caja.style.height = h + 'px';
    caja.style.maxHeight = 'none';
  }
  window.addEventListener('resize', ajustarAlto);

  let rec = null, vista = 'ing', paso = 0, abierta = false, tCierre = null, ocupado = false;

  function programarCierre() {
    clearTimeout(tCierre);
    tCierre = setTimeout(cerrar, SEG_AUTOCIERRE * 1000);
  }
  function cerrar() {
    abierta = false;
    caja.classList.remove('on');
    clearTimeout(tCierre);
    safe(() => speechSynthesis.cancel());
  }

  function pintar() {
    if (!rec) return;
    titEl.textContent = rec.nombre + ' · ' + rec.para;
    resEl.textContent = rec.resumen;
    tabIng.classList.toggle('act', vista === 'ing');
    tabPas.classList.toggle('act', vista === 'pas');
    listaEl.innerHTML = '';
    if (vista === 'ing') {
      rec.ingredientes.forEach(t => {
        const d = document.createElement('div');
        d.className = 'it ing';
        d.textContent = '• ' + t;
        listaEl.appendChild(d);
      });
      cuentaEl.textContent = rec.ingredientes.length + ' ingredientes';
      listaEl.scrollTop = 0;
    } else {
      rec.pasos.forEach((t, i) => {
        const d = document.createElement('div');
        d.className = 'it' + (i === paso ? ' act' : (i === paso + 1 ? ' sig' : ''));
        d.innerHTML = '<b>' + (i + 1) + '.</b>';
        d.appendChild(document.createTextNode(t));
        listaEl.appendChild(d);
      });
      cuentaEl.textContent = 'Paso ' + (paso + 1) + ' de ' + rec.pasos.length;
      const activo = listaEl.querySelector('.act');
      if (activo) listaEl.scrollTop = Math.max(0, activo.offsetTop - listaEl.offsetTop - 2);
    }
    programarCierre();
  }

  // ---------- Hablar ----------
  function volverNeutral() {
    safe(() => atender());
    setTimeout(() => safe(() => { if (emo === 'alegria') set('neutral'); }), 800);
  }
  function leerIngredientes() {
    safe(() => set('alegria'));
    hablar('Para ' + rec.nombre + ', ' + rec.para + ', necesitas: ' + rec.ingredientes.join('. ') +
      '. Cuando quieras, dime preparación para empezar.', volverNeutral);
  }
  function leerPaso() {
    safe(() => set('alegria'));
    const ultimo = paso === rec.pasos.length - 1;
    hablar('Paso ' + (paso + 1) + '. ' + rec.pasos[paso] + (ultimo ? ' ¡Listo!' + (rec.cierre || ' Buen provecho.') : ''), volverNeutral);
  }

  // ---------- Acciones ----------
  function verIngredientes(hablarlo) {
    vista = 'ing';
    pintar();
    if (hablarlo) leerIngredientes();
  }
  function verPreparacion(desde) {
    vista = 'pas';
    if (typeof desde === 'number') paso = desde;
    pintar();
    leerPaso();
  }
  function siguiente() {
    if (!rec) return;
    if (vista === 'ing') { verPreparacion(0); return; }
    if (paso >= rec.pasos.length - 1) {
      safe(() => atender());
      hablar('Ese era el último paso.' + (rec.cierre || ' ¡Buen provecho!'));
      return;
    }
    paso++;
    pintar();
    leerPaso();
  }
  function anterior() {
    if (!rec) return;
    if (vista === 'ing') return;
    if (paso === 0) { verIngredientes(false); return; }
    paso--;
    pintar();
    leerPaso();
  }
  function repetir() {
    if (!rec) return;
    vista === 'ing' ? leerIngredientes() : leerPaso();
  }

  function mostrar(r) {
    if (ocupado) return;
    ocupado = true; setTimeout(() => { ocupado = false; }, 600);
    if (window.imagenes && window.imagenes.cerrar) safe(() => window.imagenes.cerrar());
    rec = r; vista = 'ing'; paso = 0;
    fotoEl.classList.remove('sin');
    imgEl.onerror = () => fotoEl.classList.add('sin');   // si aún no está la foto, no se rompe nada
    imgEl.src = r.foto;
    abierta = true;
    ajustarAlto();
    pintar();
    caja.classList.add('on');
    safe(() => atender());
    safe(() => set('alegria'));
    hablar('Aquí tienes la receta de ' + r.nombre + '. ' + r.resumen + ' ' + r.para.charAt(0).toUpperCase() + r.para.slice(1) +
      ' necesitas: ' + r.ingredientes.join('. ') + '. Cuando quieras, dime preparación para empezar.', volverNeutral);
  }

  function listar(tipo) {
    safe(() => atender());
    safe(() => set('alegria'));
    const nombres = delTipo(tipo).map(r => r.nombre);
    const lista = nombres.length > 1 ? nombres.slice(0, -1).join(', ') + ' y ' + nombres[nombres.length - 1] : nombres[0];
    const que = tipo === 'trago' ? 'tragos y bebidas peruanas' : 'platos peruanos';
    hablar('En mi recetario tengo estos ' + que + ': ' + lista + '. Pídeme, por ejemplo, la receta de ' + nombres[0].toLowerCase() + '.', volverNeutral);
  }

  caja.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) { programarCierre(); return; }
    const a = b.dataset.a;
    if (a === 'x') cerrar();
    else if (a === 'ing') { verIngredientes(false); }
    else if (a === 'pas') { vista = 'pas'; pintar(); }
    else if (a === 'sig') { vista === 'ing' ? (vista = 'pas', pintar()) : (paso < rec.pasos.length - 1 && (paso++, pintar())); }
    else if (a === 'ant') { vista === 'pas' && (paso === 0 ? verIngredientes(false) : (paso--, pintar())); }
    else if (a === 'rep') repetir();
  });
  document.addEventListener('click', ev => { if (abierta && !ev.target.closest('#recCaja')) cerrar(); });

  // ---------- Voz ----------
  const RX_PEDIDO = /\b(receta|recetas|recetario|prepar\w*|ingredientes?|cocin\w*|como (se )?(hace|hago|hacer|cocina|preparo)|plato|trago|tragos|coctel|cocteles|bebida)\b/;
  const RX_LISTA_TRAGOS = /\b(que|cuales|cuantos|cuantas)\b.*\b(tragos|cocteles|bebidas|tragos peruanos)\b|\b(carta|lista) de (tragos|cocteles|bebidas)\b|\brecetario de (tragos|bebidas)\b/;
  const RX_LISTA_PLATOS = /\b(que|cuales|cuantas)\b.*\b(recetas|platos|platillos|comidas)\b|\brecetario\b|\bmuestrame (las )?recetas\b/;

  function plato(t) { return RECETAS.find(r => r.claves.test(t)) || null; }

  oyo = function (texto) {
    try {
      if (atento) {
        const t = norm(texto);

        // Con la receta abierta: órdenes de navegación
        if (abierta && rec) {
          if (/\b(cierra|cerrar|quita|quitar|oculta|ocultar|guarda)\b.*\b(receta|tarjeta|plato|trago)\b|\bya termine\b|\bya esta\b|\bgracias rocky\b/.test(t)) {
            cerrar(); safe(() => atender()); return;
          }
          if (/^(siguiente|sigue|continua|continuar|listo|ya|otro paso|siguiente paso|el siguiente)$/.test(t) || /\b(siguiente|proximo) paso\b/.test(t)) {
            siguiente(); safe(() => atender()); return;
          }
          if (/^(anterior|atras|vuelve|regresa)$/.test(t) || /\b(paso anterior|anterior paso|vuelve al paso)\b/.test(t)) {
            anterior(); safe(() => atender()); return;
          }
          if (/^(repite|repetir|repitelo|otra vez|de nuevo|repite el paso|repite eso)$/.test(t) || /\brepite\b.*\b(paso|ingredientes)\b/.test(t)) {
            repetir(); safe(() => atender()); return;
          }
          if (/^(los )?ingredientes( de nuevo)?$|\bque (lleva|necesito|ingredientes)\b/.test(t)) {
            verIngredientes(true); safe(() => atender()); return;
          }
          if (/^(la )?(preparacion|pasos|empezar|empieza|comenzar|comienza|empecemos|vamos a cocinar)$/.test(t) || /\b(la )?preparacion\b|\bempezar a cocinar\b|\bme dices los pasos\b/.test(t)) {
            verPreparacion(0); safe(() => atender()); return;
          }
          const otra = /\b(receta|prepar|ingrediente|plato|trago)/.test(t) ? plato(t) : null;
          if (otra && otra !== rec) { mostrar(otra); return; }
        }

        // Preguntar qué hay en el recetario
        if (!plato(t)) {
          if (RX_LISTA_TRAGOS.test(t)) { listar('trago'); return; }
          if (RX_LISTA_PLATOS.test(t)) { listar('plato'); return; }
        }
        // Pedir una receta
        const p = plato(t);
        if (p && RX_PEDIDO.test(t)) { mostrar(p); return; }
      }
    } catch (e) { console.error('recetario.js:', e); }
    oyoSinRecetario(texto);
  };

  // ---------- Botones del panel ----------
  function pedirPorPanel(tipo, pregunta) {
    const q = window.prompt(pregunta + ' (' + delTipo(tipo).map(r => r.nombre).join(', ') + ')');
    if (!q) return;
    const p = delTipo(tipo).find(r => r.claves.test(norm(q)));
    if (p) mostrar(p); else hablar('No tengo esa receta todavía.');
  }
  if (window.panel && window.panel.agregar) {
    window.panel.agregar('Curiosidades', '🍲 recetario', () => pedirPorPanel('plato', '¿Qué plato quieres preparar?'));
    window.panel.agregar('Curiosidades', '🍹 tragos', () => pedirPorPanel('trago', '¿Qué trago quieres preparar?'));
  }

  window.recetario = { mostrar, cerrar, recetas: RECETAS };
})();
