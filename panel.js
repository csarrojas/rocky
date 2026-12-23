// ===== PANEL: el engranaje con todos los recursos =====
// La pantalla queda limpia: solo se ve un engranaje pequeño en una esquina. Al tocarlo se despliega
// el panel con todos los botones, ordenados por secciones. Los botones que crean los demás archivos
// (con bar.appendChild(boton)) se acomodan aquí solos, incluso los de archivos nuevos.
//
// Para agregar un recurso nuevo desde otro archivo:
//     panel.agregar('Calendario', '📅 hoy', () => { ... });      // crea la sección si no existe
{
  // ---------- Secciones (el orden es el orden en el panel) ----------
      const SECCIONES = [
    { id: 'sistema',   titulo: '⚙️ Sistema',
      palabras: ['escuchar', 'escuchando', 'micr', 'sonidos', 'pantalla completa'] },
    { id: 'tiempo',    titulo: '🕒 Tiempo',
      palabras: ['reloj', 'temporizador', 'calendario'] },
    { id: 'emociones', titulo: '😊 Emociones',
      palabras: ['neutral', 'alegria', 'enojo', 'tristeza', 'sueno', 'dormir', 'despertar', 'intriga', 'enamorado',
                 'pensativo', 'asustado', 'nerd', 'llorando', 'mariposa', 'conejito', 'sorprendido', 'aburrido',
                 'avergonzado', 'enfermo', 'emocionado'] },
    { id: 'climas',    titulo: '🌦️ Climas',
      palabras: ['acalorado', 'nublado', 'lluvioso', 'estrellada'] },
    { id: 'fiestas',   titulo: '🎉 Festividades',
      palabras: ['cumpleaños', 'navidad', 'año nuevo', 'halloween', 'festividad'] },
    { id: 'estudio',   titulo: '📚 Estudio',
      palabras: ['examen', 'cultura'] },
    { id: 'juegos',    titulo: '🎮 Juegos',
      palabras: ['blackjack', 'ahorcado', 'galaga', 'pacman', 'sopa', 'sudoku', 'ajedrez', 'retos', 'mate en'] },
    { id: 'curiosidades', titulo: '🔎 Curiosidades',
      palabras: ['dato', 'historia', 'curios'] },
    { id: 'cocina',    titulo: '🍽️ Cocina',
      palabras: ['recetario', 'tragos', 'receta'] },
    { id: 'relax',     titulo: '😌 Relax',
     palabras: ['chiste', 'adivinanza', 'selfie', 'foto'] },
    { id: 'estilo',    titulo: '👕 Estilo',
      palabras: ['camiseta'] },
    { id: 'otros',     titulo: '🧩 Otros', palabras: [] },
  ];
    const SE_QUEDA_ABIERTO = ['sonidos', 'ojos:'];       // botones que no cierran el panel al tocarlos
    const OCULTOS = ['constante'];              // botones que no se muestran en el panel (en cualquier sección)
    // Botones que no se muestran SOLO en la sección indicada (siguen existiendo, pero fuera del panel)
    const OCULTOS_EN = { relax: ['repetir', 'desde el 1'] };
    // Botones a los que se les cambia el texto en el panel: { seccion, contiene (sin tildes ni mayúsculas), texto }
    const RENOMBRAR = [ { seccion: 'relax', contiene: 'foto', texto: '🤳 selfie' } ];
    // Secciones que, en vez de desplegarse como lista pequeña, abren un MENÚ grande en columnas.
    // Para agregar otras, escribe su id aquí: 'climas', 'fiestas', 'estudio', 'curiosidades', 'relax', 'estilo', 'tiempo'...
    const SECCIONES_MENU = ['emociones', 'juegos'];
    const MENU_TOPE_PX = 98;                    // distancia al borde superior (deja libre la hora y la fecha)
    const MENU_BAJO_PX = 100;                   // espacio libre abajo para los iconos. Más alto = menú más corto

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #bar{display:none !important}
    #engranaje{position:fixed;z-index:30;right:calc(10px + env(safe-area-inset-right,0px));
      bottom:calc(10px + env(safe-area-inset-bottom,0px));width:42px;height:42px;padding:0;border-radius:50%;
      border:1px solid #1d3a52;background:rgba(11,22,36,.55);color:#9bd7ee;font:21px/1 system-ui,sans-serif;
      display:flex;align-items:center;justify-content:center;opacity:.4;transition:opacity .3s,transform .4s}
    #engranaje.abierto{opacity:.95;transform:rotate(90deg)}
    #recursos{position:fixed;z-index:30;right:calc(10px + env(safe-area-inset-right,0px));
      bottom:calc(102px + env(safe-area-inset-bottom,0px));width:min(46vw,190px);box-sizing:border-box;
      max-height:calc(100vh - 120px);max-height:calc(100dvh - 120px - env(safe-area-inset-bottom,0px));
      overflow-y:auto;touch-action:pan-y;overscroll-behavior:contain;padding:5px 7px;
      background:rgba(7,14,24,.5);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
      border:1px solid rgba(29,58,82,.7);border-radius:12px;color:#cfe9f5;
      font:600 11.5px system-ui,sans-serif;opacity:0;pointer-events:none;transform:translateY(8px);
      transition:opacity .2s,transform .2s}
    #recursos.abierto{opacity:1;pointer-events:auto;transform:none}
    #recursos .rec-cab{display:flex;align-items:center;justify-content:space-between;margin-bottom:2px}
    #recursos .rec-cab b{font-size:12px;letter-spacing:.04em}
    #recursos details{margin:3px 0;border:1px solid rgba(20,40,58,.8);border-radius:9px;background:rgba(10,19,32,.35)}
    #recursos summary{list-style:none;padding:5px 9px;cursor:pointer;display:flex;justify-content:space-between}
    #recursos summary::-webkit-details-marker{display:none}
    #recursos summary span{opacity:.55;font-weight:500}
    #recursos details[open] summary{border-bottom:1px solid rgba(20,40,58,.8)}
    #recursos .rec-lista{display:flex;flex-wrap:wrap;gap:4px;padding:6px}
    #recursos button{font:600 11.5px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.55);border:1px solid rgba(29,58,82,.8);
      border-radius:999px;padding:5px 9px}
    #recursos button:active{background:rgba(18,64,92,.8)}
    #recursos .rec-x{padding:3px 8px}
    /* Riel de camisetas: más pequeño y transparente (body delante para que mande sobre los estilos de camisetas.js) */
    body #camRiel{gap:5px;padding:5px;border-radius:12px;background:rgba(7,14,24,.4);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);
      border:1px solid rgba(29,58,82,.6);box-shadow:none}
    body #camRiel button{width:42px;height:42px;padding:3px;border-radius:9px;background:rgba(11,22,36,.45);border-width:1.5px}
    body #camRiel button.ninguna{font-size:17px}
    body #camToggle{width:36px;height:36px;font-size:17px;bottom:calc(58px + env(safe-area-inset-bottom,0px))}
    /* Secciones que abren menú: la lista pequeña no se usa, solo el título */
    #recursos details.es-menu .rec-lista{display:none !important}
    #recursos details.es-menu summary div::after{content:' ▸';opacity:.6}
    /* Menú en columnas (mismo estilo que el recetario) */
    #panelMenu{position:fixed;z-index:44;left:50%;top:calc(${MENU_TOPE_PX}px + env(safe-area-inset-top,0px));
      translate:-50% -24px;width:min(94vw,520px);
      max-height:calc(100dvh - ${MENU_TOPE_PX}px - ${MENU_BAJO_PX}px - env(safe-area-inset-top,0px) - env(safe-area-inset-bottom,0px));
      box-sizing:border-box;padding:10px;border-radius:16px;color:#e8f6ff;
      background:rgba(7,14,24,.94);border:1px solid rgba(29,58,82,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);
      font:600 13px system-ui,sans-serif;opacity:0;pointer-events:none;transition:translate .35s ease,opacity .3s;
      display:flex;flex-direction:column;gap:8px;overflow:hidden}
    #panelMenu.on{translate:-50% 0;opacity:1;pointer-events:auto}
    #panelMenu .cab{flex:none;display:flex;align-items:center;gap:8px}
    #panelMenu .cab span{flex:1;font-size:15px}
    #panelMenu .rej{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;
      display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
    #panelMenu button{font:600 13px/1.25 system-ui,sans-serif;color:#cfeefb;background:rgba(11,22,36,.75);
      border:1px solid rgba(29,58,82,.9);border-radius:12px;padding:11px 8px;text-align:center}
    #panelMenu button:active{background:rgba(18,64,92,.9)}
    #panelMenu .x{flex:none;border-radius:999px;padding:6px 12px;color:#9bd7ee}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas ----------
  const engranaje = document.createElement('button');
  engranaje.id = 'engranaje';
  engranaje.type = 'button';
  engranaje.textContent = '⚙';
  engranaje.setAttribute('aria-label', 'Recursos');

  const panelEl = document.createElement('div');
  panelEl.id = 'recursos';
  const cab = document.createElement('div');
  cab.className = 'rec-cab';
  cab.innerHTML = '<b>Recursos</b>';
  const cerrarBtn = document.createElement('button');
  cerrarBtn.type = 'button';
  cerrarBtn.className = 'rec-x';
  cerrarBtn.textContent = '✕';
  cab.appendChild(cerrarBtn);
  panelEl.appendChild(cab);
  document.body.appendChild(panelEl);
  document.body.appendChild(engranaje);

  // ---------- Secciones y botones ----------
  const secciones = {};
  const crearSeccion = (id, titulo, abierta) => {
    const d = document.createElement('details');
    if (abierta) d.open = true;
    const s = document.createElement('summary');
    const t = document.createElement('div');
    t.textContent = titulo;
    const n = document.createElement('span');
    s.appendChild(t);
    s.appendChild(n);
    const lista = document.createElement('div');
    lista.className = 'rec-lista';
    d.appendChild(s);
    d.appendChild(lista);
    d.style.display = 'none';                 // se muestra cuando tiene botones
    if (SECCIONES_MENU.indexOf(id) >= 0) {     // esta sección abre un menú grande en vez de desplegarse
      d.classList.add('es-menu');
      s.addEventListener('click', ev => { ev.preventDefault(); abrirMenu(id); });
    }
    d.addEventListener('toggle', () => {       // se abre una sección a la vez, para que quepa en pantallas pequeñas
      if (d.open) Object.keys(secciones).forEach(k => { if (secciones[k].d !== d) secciones[k].d.open = false; });
    });
    panelEl.appendChild(d);
    secciones[id] = { d, lista, n, cuenta: 0 };
    return secciones[id];
  };
  SECCIONES.forEach(s => crearSeccion(s.id, s.titulo, s.abierta));

  const quitarTildes = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const clasificar = btn => {
    const cat = btn.dataset.cat || '';
    const texto = quitarTildes(btn.textContent + ' ' + cat);
    if (cat) {
      const conocida = SECCIONES.find(s => s.id === cat || s.titulo.toLowerCase().indexOf(cat.toLowerCase()) >= 0);
      if (conocida) return conocida.id;
    }
    const hallada = SECCIONES.find(s => s.palabras.some(w => texto.indexOf(quitarTildes(w)) >= 0));
    if (hallada) return hallada.id;
    if (cat) {
      const id = 'cat_' + quitarTildes(cat).replace(/\W+/g, '_');
      if (!secciones[id]) crearSeccion(id, '🧩 ' + cat, false);
      return id;
    }
    return 'otros';
  };
  const colocar = btn => {
    if (btn.tagName !== 'BUTTON' || btn.dataset.enPanel) return;
    btn.dataset.enPanel = '1';
    if (OCULTOS.some(w => quitarTildes(btn.textContent + ' ' + (btn.dataset.cat || '')).indexOf(w) >= 0)) return;   // no se muestra en el panel
    const id = clasificar(btn);
    const txt = quitarTildes(btn.textContent);
    if ((OCULTOS_EN[id] || []).some(w => txt.indexOf(w) >= 0)) return;                 // oculto en esta sección
    RENOMBRAR.forEach(r => { if (r.seccion === id && txt.indexOf(r.contiene) >= 0) btn.textContent = r.texto; });
    const sec = secciones[id];
    sec.lista.appendChild(btn);
    sec.cuenta++;
    sec.n.textContent = sec.cuenta;
    sec.d.style.display = '';
  };

  // Los botones que ya existen y los que lleguen después
  const barra = document.getElementById('bar');
  [...barra.children].forEach(colocar);
  new MutationObserver(lista => lista.forEach(m => m.addedNodes.forEach(colocar))).observe(barra, { childList: true });

  // ---------- Abrir y cerrar ----------
  const abrir = () => {
    ['panelReloj', 'panelTemp'].forEach(id => { const p = document.getElementById(id); if (p) p.classList.remove('abierto'); });
    panelEl.classList.add('abierto');
    engranaje.classList.add('abierto');
  };
  const cerrar = () => {
    panelEl.classList.remove('abierto');
    engranaje.classList.remove('abierto');
  };
  const alternar = () => (panelEl.classList.contains('abierto') ? cerrar() : abrir());

  // ---------- Menú en columnas (Emociones, Juegos...) ----------
  // Muestra los botones de la sección como una lista grande; al tocar uno se ejecuta el botón original.
  const panelMenu = document.createElement('div');
  panelMenu.id = 'panelMenu';
  panelMenu.innerHTML = '<div class="cab"><span class="tt"></span><button type="button" class="x" aria-label="Cerrar">✕</button></div><div class="rej"></div>';
  document.body.appendChild(panelMenu);
  let menuAbierto = false, tMenu = 0, tMenuCierre = null;

  const cerrarMenu = () => {
    menuAbierto = false;
    panelMenu.classList.remove('on');
    clearTimeout(tMenuCierre);
  };
  const abrirMenu = id => {
    const sec = secciones[id];
    if (!sec) return;
    const cfg = SECCIONES.find(x => x.id === id);
    panelMenu.querySelector('.tt').textContent = cfg ? cfg.titulo : id;
    const rej = panelMenu.querySelector('.rej');
    rej.textContent = '';
    [...sec.lista.children].forEach(orig => {   // los botones de la sección, tal como llegaron (incluso los que se agreguen después)
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = orig.textContent;
      b._origen = orig;
      rej.appendChild(b);
    });
    rej.scrollTop = 0;
    cerrar();                                    // se esconde el panel pequeño
    menuAbierto = true;
    tMenu = Date.now();                          // para que el mismo toque que lo abre no lo cierre
    panelMenu.classList.add('on');
    clearTimeout(tMenuCierre);
    tMenuCierre = setTimeout(cerrarMenu, 60000); // se cierra solo al minuto sin usarlo
  };
  panelMenu.addEventListener('click', ev => {
    ev.stopPropagation();
    const b = ev.target.closest('button');
    if (!b) return;
    cerrarMenu();
    if (b._origen) b._origen.click();            // ejecuta el botón original (emoción, juego...)
  });
  document.addEventListener('click', ev => {     // tocar fuera del menú lo cierra
    if (menuAbierto && Date.now() - tMenu > 500 && !ev.target.closest('#panelMenu')) cerrarMenu();
  });

  engranaje.addEventListener('click', ev => { ev.stopPropagation(); alternar(); });
  cerrarBtn.addEventListener('click', ev => { ev.stopPropagation(); cerrar(); });
  panelEl.addEventListener('click', ev => {   // en fase de captura: los botones de los otros archivos frenan el evento
    const b = ev.target.closest && ev.target.closest('button');
    if (!b || b === cerrarBtn) return;
    if (SE_QUEDA_ABIERTO.some(w => quitarTildes(b.textContent).indexOf(w) >= 0)) return;
    setTimeout(cerrar, 0);                    // primero se ejecuta el botón, luego se cierra el panel
  }, true);
  document.addEventListener('click', ev => {   // tocar fuera del panel lo cierra
    if (panelEl.classList.contains('abierto') && !ev.target.closest('#recursos, #engranaje')) cerrar();
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape') cerrar(); });

  // Los botones ya no "aparecen" al tocar la pantalla: se deja sin efecto la función que los mostraba
  showBar = function(){};

  // ---------- Botón de micrófono (esquina opuesta al engranaje) ----------
  // Un toque: empieza a escuchar (si está dormido, despierta y saluda). Otro toque: deja de escuchar.
  const estiloMic = document.createElement('style');
  estiloMic.textContent = `
    #micFlota{position:fixed;z-index:30;left:calc(10px + env(safe-area-inset-left,0px));
      bottom:calc(10px + env(safe-area-inset-bottom,0px));width:42px;height:42px;padding:0;border-radius:50%;
      border:1px solid #1d3a52;background:rgba(11,22,36,.55);color:#9bd7ee;font:20px/1 system-ui,sans-serif;
      display:flex;align-items:center;justify-content:center;opacity:.6;transition:opacity .3s,background .3s,border-color .3s}
    #micFlota.escuchando{opacity:1;border-color:#39ff14;background:rgba(20,70,30,.6);animation:micPulso 1.6s ease-in-out infinite}
    #micFlota.pausa{opacity:.9;border-color:#e0b020;background:rgba(70,55,10,.55)}   /* quiere escuchar, pero el micrófono está en pausa (Rocky habla o reintenta) */
    #micFlota.bloqueado{opacity:.25;border-color:#6b2a2a}
    @keyframes micPulso{0%,100%{box-shadow:0 0 0 0 rgba(57,255,20,.45)}50%{box-shadow:0 0 0 9px rgba(57,255,20,0)}}
  `;
  document.head.appendChild(estiloMic);

  const micFlota = document.createElement('button');
  micFlota.id = 'micFlota';
  micFlota.type = 'button';
  micFlota.textContent = '🎤';
  micFlota.setAttribute('aria-label', 'Escuchar');
  document.body.appendChild(micFlota);

  micFlota.addEventListener('click', ev => {
    ev.stopPropagation();
    cerrar();
    escuchando ? detenerEscucha() : iniciarEscucha();
  });

  // Que el botón refleje el estado REAL del micrófono:
  //   verde y pulsando = encendido y oyendo · ámbar = quiere escuchar pero está en pausa (Rocky habla o reintenta)
  //   apagado = no escucha · rojizo = bloqueado por el navegador
  const refrescarMic = () => {
    const t = micBtn.textContent;
    const quiere = t.indexOf('escuchando') >= 0;
    micFlota.classList.toggle('escuchando', quiere && micOn);
    micFlota.classList.toggle('pausa', quiere && !micOn);
    micFlota.classList.toggle('bloqueado', t.indexOf('bloqueado') >= 0);
  };
  new MutationObserver(refrescarMic).observe(micBtn, { childList: true, characterData: true, subtree: true });
  setInterval(refrescarMic, 500);
  refrescarMic();

  // ---------- Inactividad ----------
  //   El micrófono se apaga solo si pasa 1 minuto sin oír a nadie (ni hablar al personaje).
  //   El engranaje y la camiseta se ocultan tras 20 segundos sin tocar la pantalla; un toque los devuelve.
  const MIC_INACTIVO_SEG = 60;
  const BOTONES_INACTIVO_SEG = 20;
  let ultimoToque = Date.now();             // la última vez que se oyó a la persona vive en voz.js (ultimaEscucha)

  const estiloIna = document.createElement('style');
  estiloIna.textContent = `
    #engranaje,#camToggle{transition:opacity .6s,transform .4s,border-color .3s,background .3s}
    body.botones-ocultos #engranaje,body.botones-ocultos #camToggle,body.botones-ocultos #camRiel{opacity:0 !important;pointer-events:none !important}
  `;
  document.head.appendChild(estiloIna);

  const hayActividad = () => {
    ultimoToque = Date.now();
    document.body.classList.remove('botones-ocultos');
  };
  ['pointerdown', 'touchstart', 'click', 'keydown'].forEach(ev => document.addEventListener(ev, hayActividad, true));

  setInterval(() => {
    const ahora = Date.now();
    if (window.splashActivo) { ultimoToque = ahora; ultimaEscucha = ahora; return; }
    if (escuchando) {
      let habla = false;
      try { habla = hablando; } catch (_) {}
      if (habla) ultimaEscucha = ahora;
      else if (ahora - ultimaEscucha > MIC_INACTIVO_SEG * 1000) detenerEscucha();
    }
    const algoAbierto = panelEl.classList.contains('abierto') || menuAbierto ||
      !!document.querySelector('#camRiel.abierto, #panelReloj.abierto, #panelTemp.abierto');
    if (algoAbierto) ultimoToque = ahora;
    if (ahora - ultimoToque > BOTONES_INACTIVO_SEG * 1000 && !document.body.classList.contains('botones-ocultos')) {
      cerrar();
      document.body.classList.add('botones-ocultos');
    }
  }, 1000);

  // ---------- Para agregar recursos desde otros archivos ----------
  window.panel = {
    agregar(categoria, texto, alClic) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = texto;
      if (categoria) b.dataset.cat = categoria;
      b.onclick = alClic;
      barra.appendChild(b);
      return b;
    },
    abrir, cerrar,
  };
}
