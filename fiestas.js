// ===== FIESTAS: cumpleaños, navidad, año nuevo y halloween =====

// ===== Fiestas: cumpleaños, navidad y halloween (sin sonido) =====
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

  // ----- Navidad: árbol, chimenea con medias y cartel -----
  const BOLAS = [[52, 58, '#ff4d5e'], [70, 84, '#5ab8ff'], [46, 94, '#ffd84a'], [78, 112, '#ff4d5e'], [38, 128, '#5ab8ff'], [88, 132, '#ff8fc0'], [60, 120, '#ffd84a'], [62, 42, '#ff4d5e']]
    .map((b, i) => '<circle class="bola" style="animation-delay:-' + f1(i * 0.37) + 's" cx="' + b[0] + '" cy="' + b[1] + '" r="5" fill="' + b[2] + '"/>').join('');
  const ARBOL = '<svg viewBox="0 0 120 172"><rect x="51" y="140" width="18" height="26" fill="#7a4a24"/>' +
    '<g stroke-linejoin="round" stroke-width="8"><polygon points="60,76 104,142 16,142" fill="#1b6e3a" stroke="#1b6e3a"/>' +
    '<polygon points="60,48 98,104 22,104" fill="#208443" stroke="#208443"/><polygon points="60,22 90,68 30,68" fill="#279a4d" stroke="#279a4d"/></g>' +
    '<path d="M34 66Q60 82 86 62M26 102Q60 122 94 98M18 138Q60 160 102 134" fill="none" stroke="#ffd84a" stroke-width="2.6" stroke-linecap="round"/>' + BOLAS +
    '<polygon points="60,2 64,13 76,13 66,20 70,32 60,25 50,32 54,20 44,13 56,13" fill="#ffd84a"/>' +
    '<rect x="4" y="150" width="30" height="20" rx="2" fill="#d6283e"/><rect x="16" y="150" width="6" height="20" fill="#ffd84a"/>' +
    '<rect x="86" y="154" width="28" height="16" rx="2" fill="#3b82d6"/><rect x="97" y="154" width="6" height="16" fill="#fff"/></svg>';

  let ladrillos = '';
  for (let r = 0, y = 40; y < 172; r++, y += 12) {
    ladrillos += 'M14 ' + y + 'H186';
    for (let x = 14 + (r % 2 ? 12 : 24); x < 186; x += 24) ladrillos += 'M' + x + ' ' + y + 'V' + (y + 12);
  }
  const media = (x, c1, c2, d) => '<g transform="translate(' + x + ' 40)"><g class="media" style="animation-delay:-' + d + 's">' +
    '<path d="M1 9H23V44Q23 54 34 56Q42 59 40 68Q37 76 24 74Q2 70 1 46Z" fill="' + c1 + '"/>' +
    '<rect x="1" y="22" width="22" height="5" fill="' + c2 + '"/><path d="M24 74Q37 76 40 68Q42 59 34 56Q27 63 26 74Z" fill="' + c2 + '"/>' +
    '<rect width="24" height="9" rx="3" fill="#fff"/></g></g>';
  const CHIMENEA = '<svg viewBox="0 0 200 172"><rect x="14" y="40" width="172" height="132" fill="#a34b3b"/>' +
    '<path d="' + ladrillos + '" stroke="#7d352a" stroke-width="1.2" fill="none"/>' +
    '<path d="M72 172V112Q72 98 100 98Q128 98 128 112V172Z" fill="#1b0f0c"/><rect x="80" y="157" width="40" height="8" rx="4" fill="#5a3418"/>' +
    '<path class="fu" d="M86 160Q78 140 90 122Q94 136 100 128Q106 144 98 160Z" fill="#ff7a1a"/>' +
    '<path class="fu" style="animation-delay:-.2s" d="M102 160Q96 142 108 126Q112 140 118 134Q122 148 114 160Z" fill="#ff9d2e"/>' +
    '<path class="fu" style="animation-delay:-.4s" d="M95 160Q92 148 100 140Q106 150 104 160Z" fill="#ffe066"/>' +
    '<rect x="4" y="24" width="192" height="18" rx="4" fill="#6b3f1e"/><rect x="4" y="24" width="192" height="5" rx="2.5" fill="#8a5a2e"/>' +
    '<path d="M6 26Q30 40 54 26T102 26T150 26T194 26" fill="none" stroke="#1f9d55" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="30" cy="34" r="3.2" fill="#d6283e"/><circle cx="78" cy="34" r="3.2" fill="#d6283e"/><circle cx="126" cy="34" r="3.2" fill="#d6283e"/><circle cx="174" cy="34" r="3.2" fill="#d6283e"/>' +
    media(4, '#d6283e', '#1f9d55', 0) + media(30, '#1f9d55', '#d6283e', 1) + media(132, '#d6283e', '#fff', 2) + media(158, '#1f9d55', '#fff', .5) + '</svg>';

  const cartel = (texto, sub, fondo, borde, color, adorno) =>
    '<svg viewBox="0 0 360 100"><rect x="6" y="6" width="348" height="88" rx="22" fill="' + fondo + '" stroke="' + borde + '" stroke-width="6"/>' +
    '<rect x="16" y="16" width="328" height="68" rx="14" fill="none" stroke="' + borde + '" stroke-opacity=".5" stroke-width="2" stroke-dasharray="3 6"/>' + adorno +
    '<text x="180" y="' + (sub ? 56 : 62) + '" text-anchor="middle" font-family="Georgia,\'Times New Roman\',serif" font-style="italic" font-weight="700" font-size="' + (sub ? 38 : 40) + '" fill="' + color + '">' + texto + '</text>' +
    (sub ? '<text x="180" y="80" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="16" letter-spacing="6" fill="#dfe6f0">' + sub + '</text>' : '') + '</svg>';
  const acebo = x => '<g transform="translate(' + x + ' 10)"><ellipse rx="13" ry="5" transform="rotate(-25)" fill="#1f9d55"/><ellipse rx="13" ry="5" transform="rotate(25)" fill="#2fb86a"/><circle cy="2" r="4.5" fill="#d6283e"/></g>';
  const CARTEL_NOEL = cartel('Merry Christmas', '', '#1f6b3f', '#f2c14e', '#fff3c4', acebo(26) + acebo(334));
  const ANIO = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0);
  const chispas = [[28, 24], [332, 24], [24, 74], [336, 74]].map(p => '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="3.5" fill="#f2c14e"/>').join('');
  const CARTEL_ANIO = cartel('Happy New Year', String(ANIO), '#14213d', '#f2c14e', '#f2c14e', chispas);

  // ----- Año nuevo: sombrero, collar de cotillón, botella y copa -----
  const SOMBRERO_ANIO = '<svg viewBox="0 0 100 130"><polygon points="50,10 92,112 8,112" fill="#f2c14e"/>' +
    banda(36, 48, '#fff7d6') + banda(72, 84, '#dfe6f0') +
    '<circle cx="50" cy="62" r="3" fill="#fff"/><circle cx="38" cy="98" r="3" fill="#fff"/><circle cx="62" cy="98" r="3" fill="#fff"/>' +
    '<rect x="2" y="106" width="96" height="12" rx="6" fill="#dfe6f0"/>' +
    '<path d="M50 10Q30 -6 20 14M50 10Q72 -8 84 12M50 10Q48 -10 64 -14" fill="none" stroke="#ff5fa2" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M50 10Q36 -12 28 -6" fill="none" stroke="#44d9ff" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="10" r="8" fill="#dfe6f0"/></svg>';
  const CUENTAS = ['#f2c14e', '#e8edf5', '#ff5fa2', '#44d9ff', '#f2c14e', '#c9b3ff'];
  let cuentas = '';
  for (let i = 0; i <= 24; i++) {
    const t = i / 24, u = 1 - t;
    const x = u * u * 10 + 2 * u * t * 150 + t * t * 290, y = u * u * 10 + 2 * u * t * 120 + t * t * 10;
    cuentas += '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="7" fill="' + CUENTAS[i % 6] + '"/><circle cx="' + f1(x - 2) + '" cy="' + f1(y - 2) + '" r="2" fill="#fff" fill-opacity=".6"/>';
  }
  const COLLAR = '<svg viewBox="0 0 300 108">' + cuentas + '<circle cx="150" cy="84" r="20" fill="#f2c14e" stroke="#c9962a" stroke-width="3"/>' +
    '<text x="150" y="90" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="16" fill="#6b4300">' + ANIO + '</text></svg>';
  const BOTELLA = '<svg viewBox="0 0 90 230"><rect class="corcho" x="38" y="12" width="14" height="16" rx="3" fill="#d9b27c"/>' +
    '<circle class="burb" cx="40" cy="26" r="4" fill="#fff"/><circle class="burb" style="animation-delay:-.5s" cx="48" cy="26" r="3" fill="#fff"/><circle class="burb" style="animation-delay:-1s" cx="44" cy="24" r="5" fill="#fff"/>' +
    '<rect x="36" y="30" width="18" height="60" fill="#123d27"/><path d="M36 80Q10 100 10 130V218Q10 226 18 226H72Q80 226 80 218V130Q80 100 54 80Z" fill="#164b30"/>' +
    '<rect x="33" y="30" width="24" height="40" rx="2" fill="#f2c14e"/><rect x="22" y="138" width="46" height="56" rx="4" fill="#f6ecd2"/>' +
    '<circle cx="45" cy="158" r="8" fill="#f2c14e"/><rect x="30" y="174" width="30" height="4" fill="#c9962a"/><rect x="34" y="182" width="22" height="3" fill="#c9962a"/>' +
    '<path d="M18 120V208" stroke="#fff" stroke-opacity=".25" stroke-width="4" stroke-linecap="round"/></svg>';
  const COPA = '<svg viewBox="0 0 70 190"><path d="M18 34H52V86Q52 120 35 124Q18 120 18 86Z" fill="#f7d774"/>' +
    '<circle class="burb2" cx="28" cy="100" r="2.4" fill="#fff"/><circle class="burb2" style="animation-delay:-.7s" cx="40" cy="92" r="2" fill="#fff"/><circle class="burb2" style="animation-delay:-1.4s" cx="34" cy="108" r="2.8" fill="#fff"/><circle class="burb2" style="animation-delay:-2s" cx="44" cy="104" r="2" fill="#fff"/>' +
    '<path d="M16 8H54V86Q54 124 35 128Q16 124 16 86Z" fill="#dfeaff" fill-opacity=".16" stroke="#dfeaff" stroke-width="2.5"/>' +
    '<rect x="32.5" y="128" width="5" height="46" fill="#dfeaff"/><ellipse cx="35" cy="177" rx="20" ry="5" fill="#dfeaff"/>' +
    '<path d="M23 20V80" stroke="#fff" stroke-opacity=".5" stroke-width="2.5" stroke-linecap="round"/></svg>';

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
    #face[data-e=cumpleanos] ~ #reloj,#face[data-e=navidad] ~ #reloj,#face[data-e=anonuevo] ~ #reloj,#face[data-e=halloween] ~ #reloj{opacity:.2}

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

    #gorroNoel{left:38%;top:-28vmin;width:40vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:10deg}
    [data-e=navidad] #gorroNoel{opacity:1;translate:-50% 0;animation:meceNoel 3s ease-in-out infinite}
    @keyframes meceNoel{0%,100%{rotate:8deg}50%{rotate:12deg}}

        [data-e=anonuevo]{--eye:#fff0b8;--bt:32%}
    #gorroAnio{left:60%;top:-26vmin;width:21vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:14deg}
    [data-e=anonuevo] #gorroAnio{opacity:1;translate:-50% 0;animation:meceFiesta 2.6s ease-in-out infinite}
    #collar{left:50%;top:104%;width:50vmin;translate:-50% 6vmin}
    [data-e=anonuevo] #collar{opacity:1;translate:-50% 0}

    /* Escenas de Navidad y Año Nuevo (capas a pantalla completa) */
    .fcapa svg{display:block;width:100%;height:auto;overflow:visible}
    #arbol{left:3vmin;bottom:1vmin;width:34vmin}
    #chimenea{right:3vmin;bottom:1vmin;width:46vmin}
    #cartelNoel,#cartelAnio{left:50%;bottom:2vmin;width:56vmin;translate:-50% 0}
    #botella{left:7vmin;bottom:2vmin;width:19vmin}
    #botella svg{rotate:-9deg}
    #copa{right:9vmin;bottom:2vmin;width:16vmin}
    #face[data-e=navidad] ~ :is(#arbol,#chimenea,#cartelNoel),#face[data-e=anonuevo] ~ :is(#botella,#copa,#cartelAnio){opacity:1}
    .bola{animation:parpadeo 2s ease-in-out infinite alternate}
    @keyframes parpadeo{from{opacity:.5}to{opacity:1}}
    .fu{transform-box:fill-box;transform-origin:50% 100%;animation:fuego .6s ease-in-out infinite alternate}
    @keyframes fuego{from{transform:scale(1,.9) skewX(-4deg)}to{transform:scale(.9,1.12) skewX(4deg)}}
    .media{transform-box:fill-box;transform-origin:50% 0;animation:balanceaMedia 3s ease-in-out infinite alternate}
    @keyframes balanceaMedia{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
    .corcho{transform-box:fill-box;animation:corcho 3.2s ease-out infinite}
    @keyframes corcho{0%{transform:none;opacity:1}45%{transform:translate(10px,-50px) rotate(170deg);opacity:0}100%{transform:translate(10px,-50px);opacity:0}}
    .burb{animation:burbuja 1.6s ease-out infinite}
    @keyframes burbuja{0%{transform:translateY(0) scale(.6);opacity:0}30%{opacity:.9}100%{transform:translateY(-36px) scale(1.3);opacity:0}}
    .burb2{animation:burbuja2 2.4s linear infinite}
    @keyframes burbuja2{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-62px);opacity:0}}
    .bola,.fu,.media,.corcho,.burb,.burb2{animation-play-state:paused}
    #face[data-e=navidad] ~ :is(#arbol,#chimenea) :is(.bola,.fu,.media),#face[data-e=anonuevo] ~ :is(#botella,#copa) :is(.corcho,.burb,.burb2){animation-play-state:running}

    #gorroBruja{left:52%;top:-28vmin;width:32vmin;translate:-50% -16vmin;transform-origin:50% 100%;rotate:-8deg}
    [data-e=halloween] #gorroBruja{opacity:1;translate:-50% 0;animation:meceBruja 3.4s ease-in-out infinite}
    @keyframes meceBruja{0%,100%{rotate:-10deg}50%{rotate:-5deg}}

    /* Capas de ambiente (se desvanecen despacio al entrar y salir) */
    .fcapa{position:fixed;pointer-events:none;z-index:4;opacity:0;transition:opacity 1.4s}
    #confeti,#nieve{inset:0;overflow:hidden}
    #face[data-e=cumpleanos] ~ #confeti,#face[data-e=anonuevo] ~ #confeti,#face[data-e=navidad] ~ #nieve,#face[data-e=navidad] ~ #luces,
    #face[data-e=halloween] ~ #luna,#face[data-e=halloween] ~ #murcis,
    #face[data-e=halloween] ~ #calabaza,#face[data-e=halloween] ~ #fantasma{opacity:1}

    /* Confeti */
    #confeti i{position:absolute;top:0;width:1.3vmin;height:2.6vmin;border-radius:.3vmin;
      animation:confeti 10s linear infinite;animation-play-state:paused}
    #face[data-e=cumpleanos] ~ #confeti i,#face[data-e=anonuevo] ~ #confeti i{animation-play-state:running}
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
  pieza('collar', COLLAR);
  pieza('gorroAnio', SOMBRERO_ANIO);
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

  // Navidad y Año Nuevo
  capa('arbol', ARBOL);
  capa('chimenea', CHIMENEA);
  capa('cartelNoel', CARTEL_NOEL);
  capa('botella', BOTELLA);
  capa('copa', COPA);
  capa('cartelAnio', CARTEL_ANIO);

  // ---------- Botones nuevos en la barra ----------
  [['🎂', 'cumpleanos', 'cumpleaños'], ['🎄', 'navidad', 'navidad'], ['🎃', 'halloween', 'halloween'], ['🥂', 'anonuevo', 'año nuevo']].forEach(([ico, e, nombre]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + nombre;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}
