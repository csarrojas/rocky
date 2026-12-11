// ===== CAMISETAS: elegir una camiseta para el personaje =====
// Un botón 👕 (arriba del engranaje, a la derecha) abre un riel vertical de cuadros con las camisetas.
// Tocas una y el personaje se la pone; el cuadro "✕" se la quita. Se recuerda la elección.
// También por voz: "ponte la camiseta de Alianza", "ponte la de la U", "quítate la camiseta", "¿qué camisetas tienes?"
//
// PARA AGREGAR UNA CAMISETA NUEVA: copia un bloque de la tabla CAMISETAS y cambia los colores.
//   - cuerpo: { color: '#...' }  (lisa)   o   { rayas: ['#claro', '#oscuro'] }  (rayas verticales)
//   - mangas, puno (borde de las mangas), cuello: { tipo: 'redondo' | 'v' | 'polo', color }, ribete (borde de abajo, opcional)
//   - alias: cómo se le puede llamar por voz (sin tildes y en minúscula)
//   - imagen: 'camisetas/mi-camiseta.png'  (opcional) para usar tu propio dibujo (PNG con fondo transparente)
{
  const CLAVE = 'rostroCamiseta';

  // ===== TABLA DE CAMISETAS (edita aquí) =====
  const CAMISETAS = [
    { id: 'alianza', nombre: 'Alianza Lima', alias: ['alianza', 'alianza lima', 'blanquiazul', 'blanquiazules', 'intimos'],
      cuerpo: { rayas: ['#f6f6f8', '#16294f'] }, mangas: '#f6f6f8', puno: '#d6282d', cuello: { tipo: 'v', color: '#16294f' } },
    { id: 'universitario', nombre: 'Universitario', alias: ['universitario', 'la u', 'crema', 'cremas', 'merengue', 'universitario de deportes'],
      cuerpo: { color: '#efe3c3' }, mangas: '#efe3c3', puno: '#7b1f2e', cuello: { tipo: 'polo', color: '#7b1f2e' }, ribete: '#7b1f2e' },
  ];

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ===== Dibujo de una camiseta (vista de frente) =====
  const T_BASE = 'M108,8 L88,14 L52,28 L66,88 L66,240 L234,240 L234,88 L248,28 L212,14 L192,8 ';
  const SIZQ = 'M52,28 L6,92 L46,114 L66,88 Z', SDER = 'M248,28 L294,92 L254,114 L234,88 Z';
  const dibujo = (c, u) => {
    if (c.imagen) return '<img src="' + c.imagen + '" alt="' + c.nombre + '" style="width:100%;height:100%;object-fit:contain;display:block">';
    const cu = c.cuello || { tipo: 'redondo', color: '#333' };
    const cuelloAbajo = cu.tipo === 'v' ? 'L150,58 L108,8 Z' : cu.tipo === 'polo' ? 'L150,40 L108,8 Z' : 'Q150,56 108,8 Z';
    const cuelloLinea = cu.tipo === 'v' ? 'M108,8 L150,58 L192,8' : cu.tipo === 'polo' ? 'M108,8 L150,40 L192,8' : 'M108,8 Q150,56 192,8';
    const T = T_BASE + cuelloAbajo;
    let relleno = '';
    if (c.cuerpo.rayas) {
      for (let k = 0; k < 9; k++) relleno += '<rect x="' + (42 + k * 24) + '" y="0" width="24" height="250" fill="' + c.cuerpo.rayas[k % 2 ? 0 : 1] + '"/>';
    } else relleno = '<rect x="0" y="0" width="300" height="250" fill="' + c.cuerpo.color + '"/>';
    const borde = 'fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1.6" stroke-linejoin="round"';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 250" width="100%" height="100%">' +
      '<defs><clipPath id="t' + u + '"><path d="' + T + '"/></clipPath>' +
      '<linearGradient id="g' + u + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient></defs>' +
      '<path d="' + SIZQ + '" fill="' + c.mangas + '"/><path d="' + SDER + '" fill="' + c.mangas + '"/>' +
      '<g clip-path="url(#t' + u + ')">' + relleno + '</g>' +
      '<path d="' + T + '" fill="url(#g' + u + ')"/><path d="' + SIZQ + '" fill="url(#g' + u + ')"/><path d="' + SDER + '" fill="url(#g' + u + ')"/>' +
      '<path d="M6,92 L46,114" stroke="' + c.puno + '" stroke-width="11"/><path d="M294,92 L254,114" stroke="' + c.puno + '" stroke-width="11"/>' +
      (c.ribete ? '<rect x="66" y="231" width="168" height="9" fill="' + c.ribete + '"/>' : '') +
      '<path d="' + cuelloLinea + '" fill="none" stroke="' + cu.color + '" stroke-width="' + (cu.tipo === 'polo' ? 13 : 9) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
      (cu.tipo === 'polo' ? '<path d="M150,40 L150,86" stroke="' + cu.color + '" stroke-width="3"/><circle cx="150" cy="56" r="2.6" fill="' + cu.color + '"/><circle cx="150" cy="70" r="2.6" fill="' + cu.color + '"/>' : '') +
      '<path d="' + T + '" ' + borde + '/><path d="' + SIZQ + '" ' + borde + '/><path d="' + SDER + '" ' + borde + '/>' +
      '</svg>';
  };

  // ===== Piezas de la pantalla =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #camiseta{position:fixed;left:50%;top:calc(50% + 21vmin);width:min(74vmin,80vw);aspect-ratio:300/250;z-index:1;pointer-events:none;
      opacity:0;transform:translate(-50%,28%) scale(.92);transition:opacity .45s ease,transform .55s cubic-bezier(.2,.9,.3,1.1)}
    #camiseta.on{opacity:1;transform:translate(-50%,0) scale(1)}
    body.examen-on #camiseta.on{opacity:0}                 /* durante un examen el recuadro ocupa esa zona */
    body.examen-on #camToggle,body.examen-on #camRiel{display:none}
    #camiseta .cam-in{width:100%;height:100%;filter:drop-shadow(0 6px 14px rgba(0,0,0,.55))}
    body:has(#face[data-e=dormir]) #camiseta .cam-in{animation:camResp 3.4s ease-in-out infinite;transform-origin:50% 0}
    @keyframes camResp{50%{transform:scale(1.02)}}
    #camToggle{position:fixed;z-index:30;right:calc(10px + env(safe-area-inset-right,0px));bottom:calc(58px + env(safe-area-inset-bottom,0px));
      width:36px;height:36px;padding:0;border-radius:50%;border:1px solid #1d3a52;background:rgba(11,22,36,.55);color:#9bd7ee;font:17px/1 system-ui,sans-serif;
      display:flex;align-items:center;justify-content:center;opacity:.6;transition:opacity .3s,border-color .3s,background .3s}
    #camToggle.abierto{opacity:1;border-color:#6af4ff;background:rgba(20,60,80,.6)}
    #camRiel{position:fixed;z-index:31;right:calc(8px + env(safe-area-inset-right,0px));top:50%;transform:translate(130%,-50%);
      display:flex;flex-direction:column;gap:5px;padding:5px;max-height:72vh;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;
      background:rgba(7,14,24,.4);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid rgba(29,58,82,.6);border-radius:12px;
      opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.2,.9,.3,1.1),opacity .25s}
    #camRiel.abierto{transform:translate(0,-50%);opacity:1;pointer-events:auto}
    #camRiel button{width:42px;height:42px;flex:none;padding:3px;border-radius:9px;border:2px solid #1d3a52;background:#0b1624;display:block;
      transition:border-color .2s,box-shadow .2s,transform .15s}
    #camRiel button:active{transform:scale(.93)}
    #camRiel button.sel{border-color:#39ff14;box-shadow:0 0 14px rgba(57,255,20,.55)}
    #camRiel button.ninguna{border-style:dashed;color:#6f93a8;font:600 17px/1 system-ui,sans-serif}
  `;
  document.head.appendChild(estilo);

  const cam = document.createElement('div');
  cam.id = 'camiseta';
  const toggle = document.createElement('button');
  toggle.id = 'camToggle'; toggle.type = 'button'; toggle.textContent = '👕'; toggle.setAttribute('aria-label', 'Camisetas');
  const riel = document.createElement('div');
  riel.id = 'camRiel';
  document.body.append(cam, riel, toggle);
  // Los toques sobre el riel no cuentan como golpes para el personaje
  ['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
    .forEach(ev => riel.addEventListener(ev, e => e.stopPropagation()));

  let actual = null, tCierra = null;
  const botones = {};
  const marcar = () => {
    Object.keys(botones).forEach(id => botones[id].classList.toggle('sel', id === (actual || 'ninguna')));
  };
  const cerrarRiel = () => { riel.classList.remove('abierto'); toggle.classList.remove('abierto'); clearTimeout(tCierra); };
  const abrirRiel = () => { riel.classList.add('abierto'); toggle.classList.add('abierto'); reiniciarCierre(); };
  const reiniciarCierre = () => { clearTimeout(tCierra); tCierra = setTimeout(cerrarRiel, 6000); };

  const aplicar = (id, guardar = true) => {
    const c = CAMISETAS.find(x => x.id === id) || null;
    actual = c ? c.id : null;
    if (c) { cam.innerHTML = '<div class="cam-in">' + dibujo(c, 'p') + '</div>'; requestAnimationFrame(() => cam.classList.add('on')); }
    else { cam.classList.remove('on'); }
    marcar();
    if (guardar) { try { actual ? localStorage.setItem(CLAVE, actual) : localStorage.removeItem(CLAVE); } catch (_) {} }
    return c;
  };

  // Botón "sin camiseta" + una casilla por camiseta
  const sin = document.createElement('button');
  sin.type = 'button'; sin.className = 'ninguna'; sin.textContent = '✕'; sin.title = 'Sin camiseta';
  sin.onclick = ev => { ev.stopPropagation(); aplicar(null); reiniciarCierre(); };
  riel.appendChild(sin); botones.ninguna = sin;
  CAMISETAS.forEach(c => {
    const b = document.createElement('button');
    b.type = 'button'; b.title = c.nombre; b.setAttribute('aria-label', c.nombre);
    b.innerHTML = dibujo(c, c.id);
    b.onclick = ev => { ev.stopPropagation(); aplicar(c.id); reiniciarCierre(); };
    riel.appendChild(b); botones[c.id] = b;
  });
  toggle.onclick = ev => { ev.stopPropagation(); riel.classList.contains('abierto') ? cerrarRiel() : abrirRiel(); };
  document.addEventListener('click', ev => { if (riel.classList.contains('abierto') && !ev.target.closest('#camRiel, #camToggle')) cerrarRiel(); });

  // Recordar la última camiseta elegida
  try { const guardada = localStorage.getItem(CLAVE); if (guardada) aplicar(guardada, false); else marcar(); } catch (_) { marcar(); }

  // ===== Por voz =====
  const decir = frase => { try { if (emo === 'dormir' && !busy) despertar().then(() => hablar(frase)); else hablar(frase); } catch (_) {} };
  const interpretar = t => {
    if (!/\b(camiseta|camisetas|polo|polos|playera|jersey)\b/.test(t) || t.split(' ').length > 10) return null;
    if (/\b(quitate|sacate|quita|saca|desvistete)\b/.test(t) || /\bsin camiseta\b/.test(t)) return { tipo: 'quitar' };
    if (/\b(que|cuales)\b.*\b(camisetas|polos)\b/.test(t)) return { tipo: 'lista' };
    if (/\b(ponte|ponerte|pon|usa|lleva|vistete|muestrame|quiero ver|cambia|cambiate|elige)\b/.test(t)) {
      const c = CAMISETAS.find(x => x.alias.some(a => new RegExp('\\b' + a + '\\b').test(t)));
      return c ? { tipo: 'poner', c } : { tipo: 'elegir' };
    }
    return null;
  };
  const oyoSinCamisetas = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const r = ocupado ? null : interpretar(norm(texto));
    if (!r) { oyoSinCamisetas(texto); return; }
    if (r.tipo === 'poner') { aplicar(r.c.id); decir('¡Listo! Ya llevo la camiseta de ' + r.c.nombre + '.'); }
    else if (r.tipo === 'quitar') { aplicar(null); decir('¡Listo! Me quité la camiseta.'); }
    else if (r.tipo === 'lista') { abrirRiel(); decir('Tengo ' + CAMISETAS.map(c => 'la de ' + c.nombre).join(' y ') + '. Elige una en el lado derecho.'); }
    else { abrirRiel(); decir('Elige la camiseta que quieras en el lado derecho.'); }
  };

  // ===== La camiseta acompaña los movimientos de los ojos (miradas, toques, etc.) =====
  const ojosEl = document.getElementById('eyes'), caraEl = document.getElementById('face');
  const seguirOjos = () => {
    if (ojosEl && caraEl && cam.classList.contains('on')) {
      const o = ojosEl.getBoundingClientRect(), c = caraEl.getBoundingClientRect();
      const dx = (o.left + o.width / 2) - (c.left + c.width / 2);
      const dy = (o.top + o.height / 2) - (c.top + c.height / 2);
      cam.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
    }
    requestAnimationFrame(seguirOjos);
  };
  requestAnimationFrame(seguirOjos);

  window.camisetas = { aplicar, abrir: abrirRiel, cerrar: cerrarRiel, lista: CAMISETAS, interpretar: t => interpretar(norm(t)) };
}
