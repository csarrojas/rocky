// ===== Fiestas: cumpleaños, navidad y halloween (sin sonido) =====
// Se carga al final, después de emociones3.js y climas.js
{
  const ojos = document.getElementById('eyes');
  const al = (a, b) => a + Math.random() * (b - a);      // número al azar entre a y b
  const f1 = n => n.toFixed(1);
  const pts = lista => lista.map(p => f1(p[0]) + ',' + f1(p[1])).join(' ');

  // ---------- Dibujos ----------

  // Gorrito de cumpleaños
  const xl = y => 50 - 44 * (y - 6) / 106;
  const xr = y => 50 + 44 * (y - 6) / 106;
  const banda = (y1, y2, c) =>
    '<polygon points="' + pts([[xl(y1), y1], [xr(y1), y1], [xr(y2), y2], [xl(y2), y2]]) + '" fill="' + c + '"/>';
  const GORRO_FIESTA = '<svg viewBox="0 0 100 124">' +
    '<polygon points="50,6 94,112 6,112" fill="#ff5fa2"/>' +
    banda(30, 44, '#44d9ff') + banda(62, 76, '#ffe066') + banda(92, 106, '#44d9ff') +
    '<circle cx="50" cy="54" r="3.2" fill="#fff" fill-opacity=".9"/>' +
    '<circle cx="36" cy="86" r="3.2" fill="#fff" fill-opacity=".9"/><circle cx="64" cy="86" r="3.2" fill="#fff" fill-opacity=".9"/>' +
    '<rect x="2" y="106" width="96" height="12" rx="6" fill="#fff3a0"/>' +
    '<circle cx="50" cy="9" r="9" fill="#ffe066"/><circle cx="47" cy="6" r="3" fill="#fff" fill-opacity=".6"/></svg>';

  // Torta con velitas y carita emocionada
  const TORTA = '<svg viewBox="0 0 200 150">' +
    '<ellipse cx="100" cy="142" rx="92" ry="7" fill="#cfd8e8" fill-opacity=".55"/>' +
    '<rect x="18" y="88" width="164" height="50" rx="12" fill="#ff9ec4"/>' +
    '<path d="M18 100 Q18 90 30 90 L170 90 Q182 90 182 100 Q172 114 160 100 Q148 116 136 100 Q124 114 112 100 Q100 116 88 100 Q76 114 64 100 Q52 116 40 100 Q28 112 18 100 Z" fill="#fff0d6"/>' +
    '<rect x="34" y="118" width="6" height="3" rx="1.5" fill="#44d9ff" transform="rotate(20 37 119)"/>' +
    '<rect x="70" y="124" width="6" height="3" rx="1.5" fill="#ffe066" transform="rotate(-25 73 125)"/>' +
    '<rect x="112" y="119" width="6" height="3" rx="1.5" fill="#7dff9a" transform="rotate(35 115 120)"/>' +
    '<rect x="150" y="124" width="6" height="3" rx="1.5" fill="#c9b3ff" transform="rotate(-15 153 125)"/>' +
    '<rect x="71" y="26" width="8" height="28" rx="2" fill="#6ad4ff"/>' +
    '<rect x="96" y="22" width="8" height="32" rx="2" fill="#ffe066"/>' +
    '<rect x="121" y="26" width="8" height="28" rx="2" fill="#ff7aa8"/>' +
    '<path class="llama" d="M75 24 C69 17 75 10 75 5 C81 11 82 18 75 24 Z" fill="#ffb02e"/>' +
    '<path class="llama" style="animation-delay:.15s" d="M100 20 C94 13 100 6 100 1 C106 7 107 14 100 20 Z" fill="#ffb02e"/>' +
    '<path class="llama" style="animation-delay:.3s" d="M125 24 C119 17 125 10 125 5 C131 11 132 18 125 24 Z" fill="#ffb02e"/>' +
    '<rect x="45" y="50" width="110" height="42" rx="10" fill="#fff0d6"/>' +
    '<path d="M45 60 Q45 50 57 50 L143 50 Q155 50 155 60 Q147 72 137 60 Q127 74 117 60 Q107 72 97 60 Q87 74 77 60 Q67 72 57 60 Q51 66 45 60 Z" fill="#ff9ec4"/>' +
    '<circle cx="86" cy="75" r="5.5" fill="#3a2340"/><circle cx="84.5" cy="73" r="1.9" fill="#fff"/><circle cx="87.6" cy="77" r="1" fill="#fff"/>' +
    '<circle cx="114" cy="75" r="5.5" fill="#3a2340"/><circle cx="112.5" cy="73" r="1.9" fill="#fff"/><circle cx="115.6" cy="77" r="1" fill="#fff"/>' +
    '<ellipse cx="74" cy="83" rx="6" ry="3.5" fill="#ff8fb0" fill-opacity=".75"/><ellipse cx="126" cy="83" rx="6" ry="3.5" fill="#ff8fb0" fill-opacity=".75"/>' +
    '<path d="M92 82 Q100 95 108 82 Z" fill="#c2385f"/><ellipse cx="100" cy="89" rx="4" ry="2.4" fill="#ff8fb0"/></svg>';

  // Gorro de Papá Noel
  const GORRO_NOEL = '<svg viewBox="0 0 140 110">' +
    '<path d="M12 90 C16 52 44 22 96 16 C110 14 118 18 122 24 C112 44 112 70 128 90 Z" fill="#d6283e"/>' +
    '<path d="M14 80 C20 52 46 26 94 19" fill="none" stroke="#f26b7d" stroke-width="3" stroke-linecap="round" opacity=".7"/>' +
    '<circle cx="124" cy="26" r="11" fill="#fff"/>' +
    '<rect x="4" y="84" width="132" height="22" rx="11" fill="#fff"/></svg>';

  // Bufanda navideña (roja con rayas blancas y verdes y una punta colgando)
  const yb = x => { const t = (x - 8) / 284; return 24 + 108 * t * (1 - t); };
  const franja = (x, w, c) =>
    '<polygon points="' + pts([[x, yb(x)], [x + w, yb(x + w)], [x + w, yb(x + w) + 44], [x, yb(x) + 44]]) + '" fill="' + c + '"/>';
  const izq = s => [208 + 4 * s, 68 + 58 * s];
  const der = s => [246 + 4 * s, 72 + 58 * s];
  const cinta = (s1, s2, c) => '<polygon points="' + pts([izq(s1), der(s1), der(s2), izq(s2)]) + '" fill="' + c + '"/>';
  let franjas = '', flecos = '';
  for (let i = 0; i < 6; i++) {
    const x = 30 + i * 42;
    franjas += franja(x, 12, '#fff') + franja(x + 18, 8, '#1f9d55');
  }
  for (let k = 0; k < 6; k++) {
    const x = 213 + k * 7, y = 126 + (x - 212) * 0.105;
    flecos += '<line x1="' + f1(x) + '" y1="' + f1(y) + '" x2="' + f1(x) + '" y2="' + f1(y + 10) + '" stroke="' + (k % 2 ? '#fff' : '#d6283e') +
              '" stroke-width="3.4" stroke-linecap="round"/>';
  }
  const BUFANDA = '<svg viewBox="0 0 300 150">' +
    '<polygon points="' + pts([izq(0), der(0), der(1), izq(1)]) + '" fill="#d6283e"/>' +
    cinta(0.45, 0.56, '#fff') + cinta(0.66, 0.76, '#1f9d55') + cinta(0.86, 0.96, '#fff') + flecos +
    '<path d="M8 24 Q150 78 292 24 L292 68 Q150 122 8 68 Z" fill="#d6283e"/>' + franjas + '</svg>';

  // Sombrero de bruja
  const GORRO_BRUJA = '<svg viewBox="0 0 130 120">' +
    '<ellipse cx="65" cy="102" rx="62" ry="13" fill="#4b2a7a"/>' +
    '<path d="M32 100 C40 72 52 46 66 26 C72 16 84 12 102 20 C90 24 86 32 88 46 C92 68 98 84 98 100 Z" fill="#6a3bb0"/>' +
    '<polygon points="35,86 95,86 98,100 32,100" fill="#ff8a1f"/>' +
    '<rect x="57" y="83" width="16" height="20" rx="2.5" fill="#ffd23a"/><rect x="61" y="87" width="8" height="12" rx="1.5" fill="#6a3bb0"/>' +
    '<circle cx="58" cy="62" r="2.6" fill="#ffd23a"/><circle cx="72" cy="46" r="2" fill="#ffd23a"/><circle cx="76" cy="68" r="2.2" fill="#ffd23a"/></svg>';

  // Luna llena
  const LUNA = '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#fff3b0"/>' +
    '<circle cx="34" cy="38" r="8" fill="#ecdc92"/><circle cx="62" cy="58" r="11" fill="#ecdc92"/>' +
    '<circle cx="60" cy="28" r="5" fill="#ecdc92"/><circle cx="32" cy="66" r="6" fill="#ecdc92"/></svg>';

  // Murciélago
  const MURCIELAGO = '<svg viewBox="0 0 100 50" fill="#5a44a3">' +
    '<g class="alaI"><path d="M46 22 Q34 6 4 12 Q14 20 12 30 Q22 24 28 34 Q36 26 46 30 Z"/></g>' +
    '<g class="alaD"><path d="M54 22 Q66 6 96 12 Q86 20 88 30 Q78 24 72 34 Q64 26 54 30 Z"/></g>' +
    '<ellipse cx="50" cy="27" rx="6.5" ry="10"/><circle cx="50" cy="16" r="6"/>' +
    '<polygon points="45,13 46,3 50,10"/><polygon points="55,13 54,3 50,10"/>' +
    '<circle cx="47.5" cy="16" r="1.3" fill="#ff9a2e"/><circle cx="52.5" cy="16" r="1.3" fill="#ff9a2e"/></svg>';

  // Calabaza con carita luminosa
  const CALABAZA = '<svg viewBox="0 0 140 120">' +
    '<ellipse cx="42" cy="72" rx="32" ry="37" fill="#f57a12"/><ellipse cx="98" cy="72" rx="32" ry="37" fill="#f57a12"/>' +
    '<ellipse cx="70" cy="72" rx="28" ry="39" fill="#ff9d33"/>' +
    '<path d="M64 38 Q60 22 70 14 Q82 20 76 38 Z" fill="#4d7a2a"/>' +
    '<polygon points="46,68 62,68 54,52" fill="#ffe066"/><polygon points="78,68 94,68 86,52" fill="#ffe066"/>' +
    '<polygon points="66,76 74,76 70,69" fill="#ffe066"/>' +
    '<path d="M44 82 Q70 110 96 82 L90 83 L84 92 L77 84 L70 93 L63 84 L56 92 L50 83 Z" fill="#ffe066"/></svg>';

  // Fantasmita
  const FANTASMA = '<svg viewBox="0 0 100 110">' +
    '<path d="M10 60 Q10 8 50 8 Q90 8 90 60 L90 100 Q80 90 70 100 Q60 90 50 100 Q40 90 30 100 Q20 90 10 100 Z" fill="#f4f6ff" fill-opacity=".93"/>' +
    '<ellipse cx="35" cy="46" rx="5.5" ry="8" fill="#2b2144"/><ellipse cx="65" cy="46" rx="5.5" ry="8" fill="#2b2144"/>' +
    '<ellipse cx="50" cy="66" rx="6" ry="7.5" fill="#2b2144"/>' +
    '<ellipse cx="24" cy="60" rx="6" ry="3.5" fill="#ff9ec4" fill-opacity=".7"/><ellipse cx="76" cy="60" rx="6" ry="3.5" fill="#ff9ec4" fill-opacity=".7"/></svg>';

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #eyes{position:relative}
    #reloj{transition:opacity 1s}
    /* En las fiestas el reloj se atenúa para no chocar con los adornos */
    #face[data-e=cumpleanos] ~ #reloj,#face[data-e=navidad] ~ #reloj,#face[data-e=halloween] ~ #reloj{opacity:.2}

    /* Los ojos en cada fiesta */
    [data-e=cumpleanos]{--bt:24%}
    [data-e=cumpleanos] #eyes{animation:balanceoFiesta 1.4s ease-in-out infinite}
    @keyframes balanceoFiesta{0%,100%{transform:translateY(0)}50%{transform:translateY(-1.2vmin)}}
    [data-e=navidad]{--eye:#ffeab0;--bt:34%}
    [data-e=halloween]{--eye:#ff9a2e;--tt:-32%;--tr:14deg;--bt:66%}

    /* Piezas que van sobre la cara */
    .fpieza{position:absolute;pointer-events:none;opacity:0;
      transition:opacity .7s,translate .9s cubic-bezier(.3,1.4,.5,1)}
    .fpieza svg{display:block;width:100%;height:auto;overflow:visible}

    #gorroFiesta{left:60%;top:-23vmin;width:20vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:16deg}
    [data-e=cumpleanos] #gorroFiesta{opacity:1;translate:-50% 0;animation:meceFiesta 2.6s ease-in-out infinite}
    @keyframes meceFiesta{0%,100%{rotate:14deg}50%{rotate:18deg}}

    #torta{left:50%;top:106%;width:36vmin;translate:-50% 14vmin}
    [data-e=cumpleanos] #torta{opacity:1;translate:-50% 0}
    #torta .llama{transform-box:fill-box;transform-origin:50% 100%;animation:llama .5s ease-in-out infinite alternate}
    @keyframes llama{from{transform:scale(1,1) rotate(-4deg)}to{transform:scale(.88,1.14) rotate(4deg)}}

    #gorroNoel{left:38%;top:-21vmin;width:30vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:10deg}
    [data-e=navidad] #gorroNoel{opacity:1;translate:-50% 0;animation:meceNoel 3s ease-in-out infinite}
    @keyframes meceNoel{0%,100%{rotate:8deg}50%{rotate:12deg}}

    #bufanda{left:50%;top:104%;width:62vmin;translate:-50% 6vmin}
    [data-e=navidad] #bufanda{opacity:1;translate:-50% 0}

    #gorroBruja{left:52%;top:-28vmin;width:32vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:-8deg}
    [data-e=halloween] #gorroBruja{opacity:1;translate:-50% 0;animation:meceBruja 3.4s ease-in-out infinite}
    @keyframes meceBruja{0%,100%{rotate:-10deg}50%{rotate:-5deg}}

    /* Capas de ambiente (se desvanecen despacio al entrar y salir) */
    .fcapa{position:fixed;pointer-events:none;z-index:4;opacity:0;transition:opacity 1.4s}
    #confeti,#nieve{inset:0;overflow:hidden}
    #face[data-e=cumpleanos] ~ #confeti,#face[data-e=navidad] ~ #nieve,#face[data-e=navidad] ~ #luces,
    #face[data-e=halloween] ~ #luna,#face[data-e=halloween] ~ #murcis,
    #face[data-e=halloween] ~ #calabaza,#face[data-e=halloween] ~ #fantasma{opacity:1}

    /* Confeti */
    #confeti i{position:absolute;top:0;width:1.3vmin;height:2.6vmin;border-radius:.3vmin;
      animation:confeti 10s linear infinite;animation-play-state:paused}
    #face[data-e=cumpleanos] ~ #confeti i{animation-play-state:running}
    @keyframes confeti{from{transform:translate(0,-6vmin) rotate(0)}to{transform:translate(var(--dx),106vh) rotate(var(--giro))}}

    /* Nieve */
    #nieve i{position:absolute;top:0;border-radius:50%;background:#fff;
      animation:nieve 12s linear infinite;animation-play-state:paused}
    #face[data-e=navidad] ~ #nieve i{animation-play-state:running}
    @keyframes nieve{from{transform:translate(0,-4vmin)}to{transform:translate(var(--dx),106vh)}}

    /* Luces navideñas */
    #luces{left:0;right:0;top:0;height:8vmin}
    #luces .cable{position:absolute;left:0;right:0;top:1.2vmin;height:.4vmin;background:#2f5a3a}
    #luces i{position:absolute;top:1.5vmin;width:2.3vmin;height:3.1vmin;border-radius:50% 50% 55% 55%;
      animation:luz 1.8s ease-in-out infinite;animation-play-state:paused}
    #luces i:nth-child(odd){margin-top:1.4vmin}
    #face[data-e=navidad] ~ #luces i{animation-play-state:running}
    @keyframes luz{0%,100%{opacity:.4;box-shadow:0 0 0 transparent}50%{opacity:1;box-shadow:0 0 2.2vmin currentColor}}

    /* Halloween */
    #luna{left:4vmin;top:3vmin;width:20vmin}
    #luna svg,#calabaza svg,#fantasma svg{display:block;width:100%;height:auto}
    #luna svg{filter:drop-shadow(0 0 3vmin rgba(255,240,170,.55))}
    #murcis{inset:0;overflow:hidden}
    #murcis i{position:absolute;left:0;animation:vuela 18s linear infinite;animation-play-state:paused}
    #murcis i svg{display:block;width:100%;height:auto;animation:balanceoMurci 2.2s ease-in-out infinite alternate;animation-play-state:paused}
    #face[data-e=halloween] ~ #murcis i,#face[data-e=halloween] ~ #murcis i svg{animation-play-state:running}
    @keyframes vuela{from{transform:translateX(-16vmin)}to{transform:translateX(calc(100vw + 6vmin))}}
    @keyframes balanceoMurci{from{transform:translateY(-2.5vmin)}to{transform:translateY(2.5vmin)}}
    .alaI{transform-box:view-box;transform-origin:46px 26px;animation:aletaI .28s ease-in-out infinite alternate;animation-play-state:paused}
    .alaD{transform-box:view-box;transform-origin:54px 26px;animation:aletaD .28s ease-in-out infinite alternate;animation-play-state:paused}
    #face[data-e=halloween] ~ #murcis .alaI,#face[data-e=halloween] ~ #murcis .alaD{animation-play-state:running}
    @keyframes aletaI{from{transform:rotate(-14deg) scaleY(1)}to{transform:rotate(18deg) scaleY(.7)}}
    @keyframes aletaD{from{transform:rotate(14deg) scaleY(1)}to{transform:rotate(-18deg) scaleY(.7)}}
    #calabaza{right:5vmin;bottom:2vmin;width:24vmin}
    #calabaza svg{animation:brilla 1.9s ease-in-out infinite alternate;animation-play-state:paused}
    @keyframes brilla{from{filter:drop-shadow(0 0 1.2vmin #ff9a2e)}to{filter:drop-shadow(0 0 2.8vmin #ffd23a)}}
    #fantasma{left:6vmin;bottom:3vmin;width:17vmin;animation:flota 3.2s ease-in-out infinite alternate;animation-play-state:paused}
    #face[data-e=halloween] ~ #calabaza svg,#face[data-e=halloween] ~ #fantasma{animation-play-state:running}
    @keyframes flota{from{translate:0 0}to{translate:0 -3vmin}}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas sobre la cara (dentro de #eyes) ----------
  const pieza = (id, svg) => {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'fpieza';
    d.innerHTML = svg;
    ojos.appendChild(d);
  };
  pieza('gorroFiesta', GORRO_FIESTA);
  pieza('torta', TORTA);
  pieza('gorroNoel', GORRO_NOEL);
  pieza('bufanda', BUFANDA);
  pieza('gorroBruja', GORRO_BRUJA);

  // ---------- Capas de ambiente (a pantalla completa) ----------
  const capa = (id, html) => {
    const d = document.createElement('div');
    d.id = id;
    d.className = 'fcapa';
    if (html) d.innerHTML = html;
    document.body.appendChild(d);
    return d;
  };

  // Confeti
  const confeti = capa('confeti');
  const COLORES_CONFETI = ['#ff5fa2', '#44d9ff', '#ffe066', '#7dff9a', '#c9b3ff', '#ff9a52'];
  for (let i = 0; i < 44; i++) {
    const p = document.createElement('i');
    p.style.cssText = 'left:' + f1(al(0, 100)) + '%;background:' + COLORES_CONFETI[i % COLORES_CONFETI.length] +
      ';--dx:' + f1(al(-8, 8)) + 'vmin;--giro:' + Math.round(al(180, 720)) + 'deg;animation-duration:' + f1(al(7, 13)) +
      's;animation-delay:-' + f1(al(0, 13)) + 's';
    confeti.appendChild(p);
  }

  // Nieve
  const nieve = capa('nieve');
  for (let i = 0; i < 42; i++) {
    const t = al(0.8, 1.9);
    const p = document.createElement('i');
    p.style.cssText = 'left:' + f1(al(0, 100)) + '%;width:' + f1(t) + 'vmin;height:' + f1(t) + 'vmin;opacity:' + f1(al(0.55, 0.95)) +
      ';--dx:' + f1(al(-6, 6)) + 'vmin;animation-duration:' + f1(al(9, 18)) + 's;animation-delay:-' + f1(al(0, 18)) + 's';
    nieve.appendChild(p);
  }

  // Luces navideñas
  const luces = capa('luces', '<div class="cable"></div>');
  const COLORES_LUCES = ['#ff4d5e', '#ffe066', '#4dff88', '#5ab8ff'];
  for (let i = 0; i < 18; i++) {
    const b = document.createElement('i');
    const c = COLORES_LUCES[i % COLORES_LUCES.length];
    b.style.cssText = 'left:' + f1((i + 0.5) * 100 / 18) + '%;background:' + c + ';color:' + c + ';animation-delay:-' + f1(i * 0.23) + 's';
    luces.appendChild(b);
  }

  // Halloween
  capa('luna', LUNA);
  const murcis = capa('murcis');
  [[9, 10, 18, 0], [24, 8, 21, -7], [15, 12, 24, -13]].forEach(([top, ancho, dur, retraso]) => {
    const m = document.createElement('i');
    m.style.cssText = 'top:' + top + 'vmin;width:' + ancho + 'vmin;animation-duration:' + dur + 's;animation-delay:' + retraso + 's';
    m.innerHTML = MURCIELAGO;
    murcis.appendChild(m);
  });
  capa('calabaza', CALABAZA);
  capa('fantasma', FANTASMA);

  // ---------- Botones nuevos en la barra ----------
  [['🎂', 'cumpleanos', 'cumpleaños'], ['🎄', 'navidad', 'navidad'], ['🎃', 'halloween', 'halloween']].forEach(([ico, e, nombre]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + nombre;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}
