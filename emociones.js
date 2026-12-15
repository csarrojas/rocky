// ===== EMOCIONES: todo lo que cambia la cara =====
// Dormir y despertar, parpadeo, alegría y todas las demás emociones (con sus adornos).

// ──────────────────────────────────────────────────────────────────────────
// 1) Respirar al dormir y despertar saludando
// (antes: sueno.js, parte visual)
// ──────────────────────────────────────────────────────────────────────────
// Respiración visible mientras duerme
const estiloSueno = document.createElement('style');
estiloSueno.textContent =
  '[data-e=dormir] #eyes{animation:resp 3.4s ease-in-out infinite}' +
  '@keyframes resp{0%,100%{transform:translateY(0) scale(1)}45%{transform:translateY(1.4vmin) scale(1.04)}}';
document.head.appendChild(estiloSueno);

// Al empezar a escuchar, el personaje se presenta. Si estaba dormido, primero despierta y luego se presenta.
// La presentación larga se dice en trozos, con una pausa entre uno y otro, y más despacio que el habla normal.
//   PAUSA_PRESENTACION    = milisegundos de silencio entre un trozo y el siguiente (sube el número para más pausa)
//   VELOCIDAD_PRESENTACION = velocidad de la voz: 1 = normal, 0.85 = un poco más lenta, 0.7 = bastante lenta
const PAUSA_PRESENTACION = 700;
const VELOCIDAD_PRESENTACION = 0.85;
const PRESENTACION_PARTES = [          // solo la primera vez que se abre la app
  'Hola. ¡Soy Rocky! Tu asistente y compañero virtual de ahora en adelante.',
  'Para hablarme, tienes que activar el ícono de micrófono en pantalla. Puedo ayudarte con cálculos matemáticos, mostrarte el valor de algunas constantes matemáticas, cálculo de fechas, mostrarte el mes del año que quieras,poner alarmas y temporizadores',
  'Podemos jugar con mis emociones, para ello puedes frotar la pantalla por unos segundos, darle uno o varios toques a la pantalla o también sacudir el celular. Otra manera de hacerlo es decirme: ponte triste, molesto, alegre, etcétera.',
  'Ahora puedes pedirme también que te muestre alguna imagen referida a algún tema que quieras como dinosaurios, planetas, células, lo que desees o quizás deseas que reproduzca alguna canción que te guste, sólo tienes que pedirmelo.',
  'Hay un panel en pantalla, con el ícono de un engranaje, donde puedes encontrar muchas cosas más: climas, fiestas, evaluaciones y juegos ( Black Jack, Sopa de letras, Sudoku, retos de ajedrez, etc). Sobre el engranaje, está la opción de ponerme camisetas de fútbol también por si te interesa.',
  'Podemos establecer conversaciones fluidas sobre el tema que quieras o en su defecto me puedes preguntar lo que desees',
  'Espero que te agrade la experiencia de estar conectado conmigo. Estoy a tu servicio las 24 horas, por ahora, así que será mejor que aproveches esta oportunidad.',
];
const SALUDO_CORTO = 'Hola. ¿Cómo puedo ayudarte?';                                           // las veces siguientes
let yaSePresento = false, presentacionSaltada = false;

// Velocidad de la voz: solo cambia mientras se dice la presentación (después vuelve a 1)
let velocidadVoz = 1;
const speakOriginal = speechSynthesis.speak.bind(speechSynthesis);
speechSynthesis.speak = u => { if (velocidadVoz !== 1) u.rate = velocidadVoz; speakOriginal(u); };

async function despertarSaludando(){
  if (!escuchando) return;                          // el micrófono no arrancó (bloqueado, no compatible...)
  if (emo === 'dormir') await despertar();          // despierta despacio
  if (!escuchando) return;                          // por si lo apagaron mientras despertaba
  const alegre = emo === 'neutral' || emo === 'aburrido';   // en una escena (clima, fiesta...) no se cambia la cara
  if (alegre) set('alegria');
  atender();
  const esPresentacion = !yaSePresento;
  yaSePresento = true;
  const terminar = () => {
    velocidadVoz = 1;
    ocultarSaltarPresentacion();
    if (alegre && emo === 'alegria') set('neutral');
    atender();
  };
  if (!esPresentacion) { hablar(SALUDO_CORTO, terminar); return; }
  mostrarSaltarPresentacion();                       // la presentación larga se puede saltar
  presentacionSaltada = false;
  velocidadVoz = VELOCIDAD_PRESENTACION;
  let n = 0;
  const siguiente = () => {
    if (presentacionSaltada || n >= PRESENTACION_PARTES.length) { terminar(); return; }
    hablar(PRESENTACION_PARTES[n++], () => (presentacionSaltada ? siguiente() : setTimeout(siguiente, PAUSA_PRESENTACION)));
  };
  siguiente();
}

// Botón "Saltar" mientras Rocky dice la presentación larga: corta la voz y deja todo listo para hablarle
const estiloSaltarPres = document.createElement('style');
estiloSaltarPres.textContent =
  '#saltarPres{position:fixed;z-index:40;left:50%;translate:-50% 0;bottom:calc(14px + env(safe-area-inset-bottom,0px));' +
  'font:600 13px system-ui,sans-serif;color:#9bd7ee;background:rgba(11,22,36,.7);border:1px solid #1d3a52;border-radius:999px;' +
  'padding:9px 16px;opacity:0;pointer-events:none;transition:opacity .3s}' +
  '#saltarPres.on{opacity:1;pointer-events:auto}' +
  '#saltarPres:active{background:rgba(18,64,92,.9)}';
document.head.appendChild(estiloSaltarPres);
const btnSaltarPres = document.createElement('button');
btnSaltarPres.id = 'saltarPres';
btnSaltarPres.type = 'button';
btnSaltarPres.textContent = '⏭ Saltar presentación';
['pointerdown', 'pointerup', 'pointermove', 'pointercancel', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'contextmenu']
  .forEach(ev => btnSaltarPres.addEventListener(ev, e => e.stopPropagation()));   // no cuenta como golpe al personaje
btnSaltarPres.onclick = ev => {
  ev.stopPropagation();
  presentacionSaltada = true;
  ocultarSaltarPresentacion();
  speechSynthesis.cancel();                          // al cortarse la voz se ejecuta lo que sigue a la frase
};
document.body.appendChild(btnSaltarPres);
const mostrarSaltarPresentacion = () => btnSaltarPres.classList.add('on');
const ocultarSaltarPresentacion = () => btnSaltarPres.classList.remove('on');
const iniciarEscuchaOriginal = iniciarEscucha;
iniciarEscucha = function(){
  iniciarEscuchaOriginal();
  despertarSaludando();
};


// ──────────────────────────────────────────────────────────────────────────
// 2) Parpadeo doble y alegría expresiva
// (antes: gestos.js, partes 1 y 2)
// ──────────────────────────────────────────────────────────────────────────
// --- 1) Parpadeo doble de vez en cuando ---
const parpadeoSimple = blink;
blink = function(){
  parpadeoSimple();
  // 1 de cada 3 veces parpadea otra vez enseguida
  if (Math.random() < 0.33) {
    setTimeout(() => { if (emo !== 'dormir') parpadeoSimple(); }, 300);
  }
};

// --- 2) Alegría más marcada: ojos en arco "^ ^", más brillo y saltitos ---
const estiloGestos = document.createElement('style');
estiloGestos.textContent =
  '[data-e=alegria]{--bt:12%}' +                       // el párpado inferior sube mucho: ojos en arco
  '[data-e=alegria] .eye{box-shadow:none}' +
  '[data-e=alegria] #eyes{animation:saltito .6s ease-in-out infinite}' +
  '@keyframes saltito{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.2vmin)}}';
document.head.appendChild(estiloGestos);


// ──────────────────────────────────────────────────────────────────────────
// 3) Enamorado, pensativo, asustado, nerd
// (antes: emociones.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Emociones nuevas: enamorado, pensativo, asustado y nerd =====
{
  // --- Estilos de cada emoción ---
  const estilo = document.createElement('style');
  estilo.textContent = `
    /* Botones un poco más compactos para que quepan todos */
    #bar{gap:6px}
    #bar button{padding:8px 11px;font-size:13px}

    /* Los ojos cambian de tamaño y de lugar con suavidad */
    .eye{transition:transform .12s,opacity .5s,background .4s,box-shadow .4s,width .35s,height .35s,translate .5s}
    #eyes{position:relative}

    /* ENAMORADO: ojos cian normales con un corazón rojo dentro que late */
    .corazon{display:block;position:absolute;inset:0;margin:auto;width:calc(var(--w) * .62);height:calc(var(--w) * .56);
      background:#ff2b4e;opacity:0;transform:scale(.4);transition:opacity .3s,transform .3s;
      clip-path:polygon(50.0% 23.9%, 50.3% 21.8%, 52.0% 16.2%, 56.3% 9.1%, 63.3% 3.0%, 72.5% 0.0%, 82.5% 1.4%, 91.5% 7.1%, 97.8% 16.3%, 100.0% 27.3%, 97.8% 38.8%, 91.5% 49.9%, 82.5% 60.2%, 72.5% 69.8%, 63.3% 78.8%, 56.3% 87.1%, 52.0% 93.8%, 50.3% 98.4%, 50.0% 100.0%, 49.7% 98.4%, 48.0% 93.8%, 43.7% 87.1%, 36.7% 78.8%, 27.5% 69.8%, 17.5% 60.2%, 8.5% 49.9%, 2.2% 38.8%, 0.0% 27.3%, 2.2% 16.3%, 8.5% 7.1%, 17.5% 1.4%, 27.5% 0.0%, 36.7% 3.0%, 43.7% 9.1%, 48.0% 16.2%, 49.7% 21.8%)}
    [data-e=enamorado] .corazon{opacity:1;transform:scale(1);animation:latido 1.1s ease-in-out infinite}
    @keyframes latido{0%,100%{transform:scale(1)}15%{transform:scale(1.18)}30%{transform:scale(1)}45%{transform:scale(1.1)}}

    /* PENSATIVO: un ojo al 30% y otro al 80% de apertura, en diagonal, y aparecen "..." */
    [data-e=pensativo] .l{--tt:-27%;--bt:60%;translate:3vmin 2vmin}    /* ojo izquierdo: más cerrado (30%) y más bajo */
    [data-e=pensativo] .r{--tt:-48%;--bt:71%;translate:3vmin -4vmin}   /* ojo derecho: abierto al 50% y más alto */
    #puntos{position:fixed;top:calc(50% - 35vmin);left:calc(50% + 30vmin);display:flex;gap:2.4vmin;opacity:0;transition:opacity .4s;pointer-events:none}
    #puntos i{display:block;width:3.2vmin;height:3.2vmin;border-radius:50%;background:var(--eye);animation:puntea 1.5s ease-in-out infinite}
    #puntos i:nth-child(2){animation-delay:.25s}
    #puntos i:nth-child(3){animation-delay:.5s}
    @keyframes puntea{0%,100%{opacity:.25;transform:translateY(0)}50%{opacity:1;transform:translateY(-1.2vmin)}}
    #face[data-e=pensativo] ~ #puntos{opacity:1}

    /* ASUSTADO: ojos enormes y redondos que tiemblan, con una gota de sudor */
    [data-e=asustado]{--eye:#c4f1ff;--w:28vmin;--h:38vmin}
    [data-e=asustado] .eye{border-radius:50%}
    [data-e=asustado] #eyes{animation:temblar .12s linear infinite}
    @keyframes temblar{0%,100%{transform:translate(0,0)}25%{transform:translate(-.7vmin,.3vmin)}50%{transform:translate(.7vmin,-.3vmin)}75%{transform:translate(-.4vmin,-.3vmin)}}
    #gota{position:fixed;top:calc(50% - 22vmin);left:calc(50% - 40vmin);width:3.6vmin;height:3.6vmin;background:#6ab7ff;border-radius:0 50% 50% 50%;transform:rotate(45deg);opacity:0;pointer-events:none}
    #face[data-e=asustado] ~ #gota{opacity:1;animation:gota 1.8s ease-in infinite}
    @keyframes gota{0%{transform:translateY(0) rotate(45deg);opacity:0}15%{opacity:1}100%{transform:translateY(9vmin) rotate(45deg);opacity:0}}

    /* NERD: lentes cuadrados alrededor de los ojos */
    [data-e=nerd]{--w:22vmin;--h:28vmin;--bt:84%}
    #lentes{position:absolute;left:-4vmin;right:-4vmin;top:-4vmin;bottom:-4vmin;display:flex;gap:5vmin;
      align-items:center;justify-content:center;opacity:0;transition:opacity .4s;pointer-events:none}
    #lentes::before{content:'';position:absolute;left:50%;top:42%;width:7vmin;height:1.3vmin;background:#dfe9f5;transform:translateX(-50%)}
    #lentes .marco{display:block;width:calc(var(--w) + 8vmin);height:calc(var(--h) + 8vmin);
      border:1.4vmin solid #dfe9f5;border-radius:3.5vmin;
      background:linear-gradient(115deg,rgba(255,255,255,.2) 0 12%,transparent 12% 20%,rgba(255,255,255,.12) 20% 27%,transparent 27%)}
    [data-e=nerd] #lentes{opacity:1}
  `;
  document.head.appendChild(estilo);

  // --- Piezas extra: corazones, lentes, puntos de pensar y gota de sudor ---
  document.querySelectorAll('.eye').forEach(ojo => {
    const c = document.createElement('i');
    c.className = 'corazon';
    ojo.insertBefore(c, ojo.firstChild);   // queda debajo de los párpados
  });

  const lentes = document.createElement('div');
  lentes.id = 'lentes';
  lentes.innerHTML = '<i class="marco"></i><i class="marco"></i>';
  document.getElementById('eyes').appendChild(lentes);

  const puntos = document.createElement('div');
  puntos.id = 'puntos';
  puntos.innerHTML = '<i></i><i></i><i></i>';
  document.body.appendChild(puntos);

  const gota = document.createElement('div');
  gota.id = 'gota';
  document.body.appendChild(gota);

  // --- Botones nuevos en la barra ---
  [['😍', 'enamorado'], ['🤔', 'pensativo'], ['😨', 'asustado'], ['🤓', 'nerd']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}


// ──────────────────────────────────────────────────────────────────────────
// 4) Llorando, mariposa y conejito
// (antes: emociones2.js, parte de emociones)
// ──────────────────────────────────────────────────────────────────────────
{
  const ojos = document.getElementById('eyes');
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #eyes{position:relative;transition:transform .25s ease,translate .15s linear}
    #bar{z-index:10}
    #lagrimas i{display:block}

    /* LLORANDO: ojos tristes que sollozan y lágrimas que brotan y caen */
    [data-e=llorando]{--tt:-48%;--tr:-22deg}
    [data-e=llorando] #eyes{animation:sollozo .9s ease-in-out infinite}
    @keyframes sollozo{0%,100%{transform:translateY(0)}50%{transform:translateY(.9vmin)}}
    #lagrimas{position:absolute;inset:0;display:flex;gap:13vmin;pointer-events:none;opacity:0;transition:opacity .4s}
    [data-e=llorando] #lagrimas{opacity:1}
    #lagrimas .col{position:relative;width:var(--w);height:var(--h)}
    #lagrimas i{position:absolute;left:50%;top:78%;margin-left:-1.8vmin;width:3.6vmin;height:3.6vmin;
      background:#8fdcff;border-radius:0 50% 50% 50%;transform:rotate(45deg) scale(0);opacity:0}
    [data-e=llorando] #lagrimas i{animation:lagrima 2.4s infinite}
    #lagrimas .col:nth-child(1) i:nth-child(1){animation-delay:0s}
    #lagrimas .col:nth-child(1) i:nth-child(2){animation-delay:1.2s}
    #lagrimas .col:nth-child(2) i:nth-child(1){animation-delay:.5s}
    #lagrimas .col:nth-child(2) i:nth-child(2){animation-delay:1.7s}
    @keyframes lagrima{
      0%{opacity:0;transform:translateY(0) rotate(45deg) scale(.2);animation-timing-function:ease-out}
      22%{opacity:1;transform:translateY(0) rotate(45deg) scale(1);animation-timing-function:ease-in}
      100%{opacity:0;transform:translateY(46vmin) rotate(45deg) scale(1.05)}
    }

    /* MARIPOSA y CONEJITO: objetos que los ojos siguen */
    #mariposa,#conejito{position:fixed;left:0;top:0;opacity:0;transition:opacity .4s;pointer-events:none;z-index:2}
    #mariposa{width:13vmin;height:10.4vmin}
    #conejito{width:20vmin;height:14vmin}
    #face[data-e=mariposa] ~ #mariposa,#face[data-e=conejito] ~ #conejito{opacity:1}
    #mariposa svg,#conejito svg{display:block}
    .alas{transform-box:view-box;transform-origin:50px 42px;animation:aletea .25s ease-in-out infinite alternate}
    @keyframes aletea{from{transform:scaleX(1)}to{transform:scaleX(.3)}}

  `;
  document.head.appendChild(estilo);

  // ---------- Piezas extra ----------
  const lagrimas = document.createElement('div');
  lagrimas.id = 'lagrimas';
  lagrimas.innerHTML = '<div class="col"><i></i><i></i></div><div class="col"><i></i><i></i></div>';
  ojos.appendChild(lagrimas);


  const mariposa = document.createElement('div');
  mariposa.id = 'mariposa';
  mariposa.innerHTML = `
    <svg viewBox="0 0 100 80" width="100%" height="100%">
      <g class="alas">
        <ellipse cx="27" cy="28" rx="24" ry="19" fill="#ff7bd5" transform="rotate(-22 27 28)"/>
        <ellipse cx="73" cy="28" rx="24" ry="19" fill="#ff7bd5" transform="rotate(22 73 28)"/>
        <ellipse cx="33" cy="56" rx="16" ry="13" fill="#ffb86b" transform="rotate(18 33 56)"/>
        <ellipse cx="67" cy="56" rx="16" ry="13" fill="#ffb86b" transform="rotate(-18 67 56)"/>
        <circle cx="26" cy="27" r="6" fill="#ffffff" opacity=".55"/>
        <circle cx="74" cy="27" r="6" fill="#ffffff" opacity=".55"/>
      </g>
      <ellipse cx="50" cy="42" rx="3.6" ry="22" fill="#f1e9ff"/>
      <path d="M48 22 Q42 8 36 6 M52 22 Q58 8 64 6" stroke="#f1e9ff" stroke-width="1.6" fill="none" stroke-linecap="round"/>
    </svg>`;

  const conejito = document.createElement('div');
  conejito.id = 'conejito';
  conejito.innerHTML = `
    <svg viewBox="0 0 100 70" width="100%" height="100%">
      <ellipse cx="33" cy="58" rx="15" ry="8" fill="#dfe4f5"/>
      <ellipse cx="45" cy="42" rx="29" ry="18" fill="#f6f8ff"/>
      <circle cx="17" cy="40" r="6.5" fill="#ffffff"/>
      <ellipse cx="63" cy="59" rx="9" ry="5" fill="#dfe4f5"/>
      <ellipse cx="80" cy="14" rx="4.2" ry="14" fill="#e9edfb" transform="rotate(14 80 28)"/>
      <ellipse cx="73" cy="13" rx="4.6" ry="15" fill="#f6f8ff" transform="rotate(-8 73 28)"/>
      <ellipse cx="73" cy="14" rx="2" ry="9.5" fill="#ffb3c8" transform="rotate(-8 73 28)"/>
      <circle cx="77" cy="36" r="12.5" fill="#f6f8ff"/>
      <circle cx="81" cy="33.5" r="2" fill="#04070d"/>
      <circle cx="89" cy="38.5" r="1.9" fill="#ff8fb0"/>
    </svg>`;


  document.body.append(mariposa, conejito);

  // ---------- Los ojos siguen a la mariposa o al conejito ----------
  const SIGUE = ['mariposa', 'conejito'];
  let raf = null, t0 = 0;

  const bucle = ts => {
    if (!SIGUE.includes(emo)) { raf = null; return; }
    const t = (ts - t0) / 1000;
    const W = innerWidth, H = innerHeight, vm = Math.min(W, H) / 100;
    let x, y;
    if (emo === 'mariposa') {
      // vuela de un lado a otro, subiendo y bajando
      x = W * (0.5 + 0.42 * Math.sin(t * 0.55));
      y = H * (0.40 + 0.24 * Math.sin(t * 0.9 + 1) + 0.06 * Math.sin(t * 2.4));
      const giro = Math.cos(t * 0.55) * 16;
      mariposa.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${giro}deg)`;
    } else {
      // salta por abajo, de izquierda a derecha, y vuelve a empezar
      const p = (t % 10) / 10;
      x = W * (-0.12 + 1.24 * p);
      const s = (t / 0.85) % 1;
      y = H - 9 * vm - Math.sin(Math.PI * s) * 13 * vm;
      const giro = (s - 0.5) * 24;
      conejito.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${giro}deg)`;
    }
    const tx = limitar((x - W / 2) / (W / 2), -1, 1) * 11;   // hacia dónde miran (en vmin)
    const ty = limitar((y - H / 2) / (H / 2), -1, 1) * 6;
    ojos.style.translate = `${tx.toFixed(2)}vmin ${ty.toFixed(2)}vmin`;
    raf = requestAnimationFrame(bucle);
  };

  const empezarSeguimiento = () => {
    t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(bucle);
  };

  // ---------- Qué pasa al cambiar de emoción ----------
  const setSinE2 = set;
  set = function(e){
    const antes = emo;
    setSinE2(e);
    if (e === antes) return;
    if (SIGUE.includes(antes) && !SIGUE.includes(e)) ojos.style.translate = '';
    if (SIGUE.includes(e)) empezarSeguimiento();
  };

  // ---------- Botones nuevos en la barra ----------
  [['😭', 'llorando'], ['🦋', 'mariposa'], ['🐰', 'conejito']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}


// ──────────────────────────────────────────────────────────────────────────
// 5) Sorprendido, aburrido, avergonzado, enfermo, emocionado
// (antes: emociones3.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Emociones 3: sorprendido, aburrido, avergonzado, enfermo y emocionado =====
{
  const ojos = document.getElementById('eyes');

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #eyes{position:relative}
    .eye{transition:transform .12s,opacity .5s,background .4s,box-shadow .4s,width .35s,height .35s,translate .5s,border-radius .35s}

    /* SORPRENDIDO: ojos enormes que dan un salto y aparece un "!" */
    [data-e=sorprendido]{--w:27vmin;--h:38vmin;--eye:#d8fbff}
    [data-e=sorprendido] .eye{border-radius:50%}
    [data-e=sorprendido] #eyes{animation:sorpresa .6s cubic-bezier(.3,1.6,.5,1)}
    @keyframes sorpresa{0%{transform:translateY(0) scale(.88)}35%{transform:translateY(-4vmin) scale(1.07)}100%{transform:translateY(0) scale(1)}}
    #signo{position:absolute;right:-13vmin;top:-3vmin;font:800 17vmin/1 system-ui,sans-serif;color:var(--eye);
      opacity:0;transform:scale(0) rotate(-12deg);transition:opacity .2s,transform .4s cubic-bezier(.3,1.7,.5,1);pointer-events:none}
    [data-e=sorprendido] #signo{opacity:1;transform:scale(1) rotate(-8deg)}

    /* ABURRIDO: párpados caídos y la mirada da vueltas lentamente */
    [data-e=aburrido]{--tt:-27%;--tr:-6deg;--eye:#5fcad8}
    [data-e=aburrido] #eyes{animation:aburrido 8s ease-in-out infinite}
    @keyframes aburrido{
      0%,100%{transform:translate(-6vmin,0)}
      25%{transform:translate(0,-3vmin)}
      50%{transform:translate(6vmin,0)}
      75%{transform:translate(0,2vmin)}
    }

    /* AVERGONZADO: ojos pequeños que miran hacia abajo y a un lado, con mejillas rosadas */
    [data-e=avergonzado]{--w:21vmin;--h:27vmin;--tt:-30%;--tr:-12deg}
    [data-e=avergonzado] #eyes{animation:timido 3.4s ease-in-out infinite}
    @keyframes timido{0%,100%{transform:translate(-3vmin,2vmin)}50%{transform:translate(-6vmin,3vmin)}}
    #rubor{position:absolute;inset:0;display:flex;gap:13vmin;pointer-events:none;opacity:0;transition:opacity .8s}
    [data-e=avergonzado] #rubor{opacity:1}
    #rubor .col{position:relative;width:var(--w);height:var(--h)}
    #rubor i{display:block;position:absolute;left:50%;top:96%;width:calc(var(--w) * .8);height:calc(var(--w) * .38);
      translate:-50% 0;border-radius:50%;background:rgba(255,95,135,.6);filter:blur(.8vmin);
      animation:rubor 2.4s ease-in-out infinite}
    @keyframes rubor{0%,100%{opacity:.55}50%{opacity:.95}}

    /* ENFERMO: ojos verdosos y caídos, con escalofríos y un termómetro */
    [data-e=enfermo]{--eye:#b9e07a;--tt:-35%;--tr:-14deg}
    [data-e=enfermo] #eyes{animation:escalofrio .35s linear infinite}
    @keyframes escalofrio{
      0%,100%{transform:translate(0,0)}
      25%{transform:translate(-.5vmin,.2vmin)}
      50%{transform:translate(.5vmin,-.2vmin)}
      75%{transform:translate(-.3vmin,-.2vmin)}
    }
    #termo{position:absolute;left:50%;top:112%;width:24vmin;translate:-50% 0;rotate:-8deg;
      opacity:0;transition:opacity .8s;pointer-events:none}
    [data-e=enfermo] #termo{opacity:1}
    #termo svg{display:block;width:100%;height:auto}
    #termo .mercurio{transform-box:fill-box;transform-origin:0 50%;animation:fiebre 5s ease-in-out infinite alternate}
    @keyframes fiebre{from{transform:scaleX(.45)}to{transform:scaleX(1)}}

    /* EMOCIONADO: ojos grandes con estrellas que brillan, saltitos y chispas */
    [data-e=emocionado]{--w:27vmin;--h:35vmin;--eye:#9ff6ff}
    [data-e=emocionado] #eyes{animation:brinco .5s ease-in-out infinite}
    @keyframes brinco{0%,100%{transform:translateY(0)}50%{transform:translateY(-3vmin)}}
    .estrella{display:block;position:absolute;inset:0;margin:auto;width:calc(var(--w) * .72);height:calc(var(--w) * .72);
      background:#fff3a0;opacity:0;transform:scale(.3) rotate(-30deg);transition:opacity .3s,transform .4s;
      clip-path:polygon(50.0% 0.0%, 62.3% 33.0%, 97.6% 34.5%, 70.0% 56.5%, 79.4% 90.5%, 50.0% 71.0%, 20.6% 90.5%, 30.0% 56.5%, 2.4% 34.5%, 37.7% 33.0%)}
    [data-e=emocionado] .estrella{opacity:1;transform:scale(1) rotate(0);animation:titilar 1.1s ease-in-out infinite}
    @keyframes titilar{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.18) rotate(8deg)}}
    #chispas{position:absolute;inset:0;pointer-events:none}
    .chispa{position:absolute;width:5.5vmin;height:5.5vmin;background:#fff3a0;opacity:0;
      clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)}
    [data-e=emocionado] .chispa{animation:chispa 1.2s ease-in-out infinite}
    .chispa:nth-child(1){left:-10vmin;top:-9vmin}
    .chispa:nth-child(2){right:-10vmin;top:-6vmin;animation-delay:.3s}
    .chispa:nth-child(3){left:-8vmin;bottom:-9vmin;animation-delay:.6s}
    .chispa:nth-child(4){right:-8vmin;bottom:-10vmin;animation-delay:.9s}
    @keyframes chispa{0%,100%{opacity:0;transform:scale(.2)}50%{opacity:1;transform:scale(1)}}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas extra ----------
  const signo = document.createElement('div');
  signo.id = 'signo';
  signo.textContent = '!';
  ojos.appendChild(signo);

  const rubor = document.createElement('div');
  rubor.id = 'rubor';
  rubor.innerHTML = '<div class="col"><i></i></div><div class="col"><i></i></div>';
  ojos.appendChild(rubor);

  const termo = document.createElement('div');
  termo.id = 'termo';
  termo.innerHTML = `
    <svg viewBox="0 0 130 30">
      <rect x="16" y="6" width="108" height="18" rx="9" fill="#e8f2ff" fill-opacity=".92"/>
      <rect class="mercurio" x="18" y="10" width="70" height="10" rx="5" fill="#ff4d5e"/>
      <circle cx="14" cy="15" r="12" fill="#ff4d5e"/>
      <path d="M96 6v6M104 6v4M112 6v6" stroke="#7d8fa8" stroke-width="1.6" stroke-linecap="round"/>
    </svg>`;
  ojos.appendChild(termo);

  const chispas = document.createElement('div');
  chispas.id = 'chispas';
  chispas.innerHTML = '<i class="chispa"></i>'.repeat(4);
  ojos.appendChild(chispas);

  document.querySelectorAll('.eye').forEach(ojo => {
    const e = document.createElement('i');
    e.className = 'estrella';
    ojo.insertBefore(e, ojo.firstChild);   // queda debajo de los párpados
  });

  // ---------- Botones nuevos en la barra ----------
  [['😲', 'sorprendido'], ['😑', 'aburrido'], ['😳', 'avergonzado'], ['🤒', 'enfermo'], ['🤩', 'emocionado']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}
