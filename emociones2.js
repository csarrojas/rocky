// ===== Emociones 2: llorando, mariposa, conejito y acalorado =====
// Se carga DESPUÉS de emociones.js (al final, tras sonidos.js)
{
  const ojos = document.getElementById('eyes');
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #eyes{position:relative;transition:transform .25s ease,translate .15s linear}
    #bar{z-index:10}
    #sol i,#lagrimas i,#sudor i,#gafas i{display:block}

    /* LLORANDO: ojos tristes que sollozan y lágrimas que brotan y caen */
    [data-e=llorando]{--tt:-48%;--tr:-22deg}
    [data-e=llorando] #eyes{animation:sollozo .9s ease-in-out infinite}
    @keyframes sollozo{0%,100%{transform:translateY(0)}50%{transform:translateY(.9vmin)}}
    #lagrimas{position:absolute;inset:0;display:flex;gap:13vmin;pointer-events:none;opacity:0;transition:opacity .4s}
    [data-e=llorando] #lagrimas{opacity:1}
    #lagrimas .col{position:relative;width:var(--w);height:var(--h)}
    #lagrimas i{position:absolute;left:50%;top:78%;margin-left:-1.8vmin;width:3.6vmin;height:3.6vmin;
      background:#8fdcff;border-radius:0 50% 50% 50%;transform:rotate(-45deg) scale(0);opacity:0}
    [data-e=llorando] #lagrimas i{animation:lagrima 2.4s infinite}
    #lagrimas .col:nth-child(1) i:nth-child(1){animation-delay:0s}
    #lagrimas .col:nth-child(1) i:nth-child(2){animation-delay:1.2s}
    #lagrimas .col:nth-child(2) i:nth-child(1){animation-delay:.5s}
    #lagrimas .col:nth-child(2) i:nth-child(2){animation-delay:1.7s}
    @keyframes lagrima{
      0%{opacity:0;transform:translateY(0) rotate(-45deg) scale(.2);animation-timing-function:ease-out}
      22%{opacity:1;transform:translateY(0) rotate(-45deg) scale(1);animation-timing-function:ease-in}
      100%{opacity:0;transform:translateY(46vmin) rotate(-45deg) scale(1.05)}
    }

    /* MARIPOSA y CONEJITO: objetos que los ojos siguen */
    #mariposa,#conejito{position:fixed;left:0;top:0;opacity:0;transition:opacity .4s;pointer-events:none;z-index:2}
    #mariposa{width:13vmin;height:10.4vmin}
    #conejito{width:20vmin;height:14vmin}
    #face[data-e=mariposa] ~ #mariposa,#face[data-e=conejito] ~ #conejito{opacity:1}
    #mariposa svg,#conejito svg{display:block}
    .alas{transform-box:view-box;transform-origin:50px 42px;animation:aletea .25s ease-in-out infinite alternate}
    @keyframes aletea{from{transform:scaleX(1)}to{transform:scaleX(.3)}}

    /* ACALORADO: calor, sudor, rayos del sol y lentes de sol azules */
    [data-e=acalorado]{--tt:-42%;--bt:68%;--tr:-10deg}
    [data-e=acalorado].ac-rayos{--eye:#fff0a8}
    [data-e=acalorado].ac-gafas{--tt:-70%;--bt:62%;--tr:0deg;--eye:#6af4ff}

    #sol{position:fixed;top:0;right:0;width:0;height:0;z-index:3;pointer-events:none}
    #sol .calor{position:fixed;inset:0;background:radial-gradient(circle at 100% 0,rgba(255,160,40,.25),transparent 65%);
      opacity:0;transition:opacity 1.2s}
    #sol .disco{position:absolute;top:-28vmin;right:-28vmin;width:56vmin;height:56vmin;border-radius:50%;
      background:radial-gradient(circle,#fffbd6 0 30%,#ffd43b 31% 55%,rgba(255,170,40,0) 70%);
      transform:scale(0);transition:transform 1s cubic-bezier(.2,1.4,.4,1)}
    #sol .rayo{position:absolute;top:0;right:0;width:var(--largo,70vmax);height:var(--h,2.8vmin);
      margin-top:calc(var(--h,2.8vmin) / -2);transform-origin:100% 50%;
      background:linear-gradient(to left,rgba(255,236,130,.8),rgba(255,236,130,.35) 85%,rgba(255,236,130,0));
      opacity:0;transform:rotate(calc(var(--ang,-25deg) + var(--off,0deg))) scaleX(0);
      transition:transform 1s ease-out,opacity .6s}
    #sol .rayo:nth-child(3){--off:-9deg;--h:1.6vmin}
    #sol .rayo:nth-child(4){--off:-4.5deg;--h:2.4vmin}
    #sol .rayo:nth-child(5){--off:0deg;--h:3.2vmin}
    #sol .rayo:nth-child(6){--off:4.5deg;--h:2.4vmin}
    #sol .rayo:nth-child(7){--off:9deg;--h:1.6vmin}
    #face.ac-sol ~ #sol .disco{transform:scale(1)}
    #face.ac-sol ~ #sol .calor{opacity:1}
    #face.ac-rayos ~ #sol .rayo{opacity:1;transform:rotate(calc(var(--ang,-25deg) + var(--off,0deg))) scaleX(1)}
    #face.ac-gafas ~ #sol .rayo{opacity:.2}

    #sudor{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .5s}
    [data-e=acalorado]:not(.ac-gafas) #sudor{opacity:1}
    #sudor i{position:absolute;top:-6vmin;width:3vmin;height:3vmin;background:#8fdcff;
      border-radius:0 50% 50% 50%;transform:rotate(-45deg);opacity:0}
    [data-e=acalorado] #sudor i{animation:sudar 2.2s ease-in infinite}
    #sudor i:nth-child(1){left:6%;animation-delay:0s}
    #sudor i:nth-child(2){left:28%;animation-delay:.7s}
    #sudor i:nth-child(3){left:50%;animation-delay:1.3s}
    #sudor i:nth-child(4){left:72%;animation-delay:.3s}
    #sudor i:nth-child(5){left:94%;animation-delay:1s}
    @keyframes sudar{
      0%{transform:translateY(0) rotate(-45deg);opacity:0}
      15%{opacity:1}
      100%{transform:translateY(34vmin) rotate(-45deg);opacity:0}
    }

    #gafas{position:absolute;left:-5vmin;right:-5vmin;top:-3vmin;bottom:-3vmin;display:flex;gap:3vmin;
      align-items:center;justify-content:center;pointer-events:none;opacity:0;
      transform:translateY(-42vmin) rotate(-8deg);transition:opacity .15s,transform .8s cubic-bezier(.3,1.5,.5,1)}
    #gafas::before{content:'';position:absolute;left:50%;top:34%;width:5vmin;height:1.4vmin;background:#f7fbff;
      transform:translateX(-50%)}
    #gafas .lente{width:calc(var(--w) + 10vmin);height:calc(var(--h) + 6vmin);border:1.4vmin solid #f7fbff;
      border-radius:4vmin 4vmin 10vmin 10vmin;
      background:
        linear-gradient(115deg,rgba(255,255,255,.35) 0 10%,transparent 10% 18%,rgba(255,255,255,.2) 18% 24%,transparent 24%),
        linear-gradient(135deg,rgba(54,183,255,.6),rgba(10,75,214,.62))}
    [data-e=acalorado].ac-gafas #gafas{opacity:1;transform:none}
  `;
  document.head.appendChild(estilo);

  // ---------- Piezas extra ----------
  const lagrimas = document.createElement('div');
  lagrimas.id = 'lagrimas';
  lagrimas.innerHTML = '<div class="col"><i></i><i></i></div><div class="col"><i></i><i></i></div>';
  ojos.appendChild(lagrimas);

  const sudor = document.createElement('div');
  sudor.id = 'sudor';
  sudor.innerHTML = '<i></i>'.repeat(5);
  ojos.appendChild(sudor);

  const gafas = document.createElement('div');
  gafas.id = 'gafas';
  gafas.innerHTML = '<i class="lente"></i><i class="lente"></i>';
  ojos.appendChild(gafas);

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

  const sol = document.createElement('div');
  sol.id = 'sol';
  sol.innerHTML = '<i class="calor"></i><i class="disco"></i>' + '<i class="rayo"></i>'.repeat(5);

  document.body.append(mariposa, conejito, sol);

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

  // ---------- Acalorado: sol, rayos y luego los lentes de sol ----------
  let acTimers = [];

  const calcularRayos = () => {
    const r = ojos.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = innerWidth - cx, dy = cy;               // de la esquina superior derecha hasta los ojos
    sol.style.setProperty('--ang', (-Math.atan2(dy, dx) * 180 / Math.PI) + 'deg');
    sol.style.setProperty('--largo', Math.hypot(dx, dy) + 'px');
  };

  const limpiarCalor = () => {
    acTimers.forEach(clearTimeout);
    acTimers = [];
    face.classList.remove('ac-sol', 'ac-rayos', 'ac-gafas');
  };

  const empezarCalor = () => {
    limpiarCalor();
    calcularRayos();
    face.classList.add('ac-sol');                                          // aparece el sol
    acTimers.push(setTimeout(() => face.classList.add('ac-rayos'), 600));  // caen los rayos sobre los ojos
    acTimers.push(setTimeout(() => face.classList.add('ac-gafas'), 4200)); // se pone los lentes de sol
  };

  addEventListener('resize', () => { if (emo === 'acalorado') calcularRayos(); });

  // ---------- Qué pasa al cambiar de emoción ----------
  const setSinE2 = set;
  set = function(e){
    const antes = emo;
    setSinE2(e);
    if (e === antes) return;
    if (antes === 'acalorado') limpiarCalor();
    if (SIGUE.includes(antes) && !SIGUE.includes(e)) ojos.style.translate = '';
    if (e === 'acalorado') empezarCalor();
    if (SIGUE.includes(e)) empezarSeguimiento();
  };

  // ---------- Botones nuevos en la barra ----------
  [['😭', 'llorando'], ['🦋', 'mariposa'], ['🐰', 'conejito'], ['🥵', 'acalorado']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}
