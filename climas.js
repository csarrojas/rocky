// ===== CLIMAS: calor, nublado y lluvioso =====
// Una sola escena continua: el sol, las nubes y la lluvia cambian despacio de un clima a otro.

// ──────────────────────────────────────────────────────────────────────────
// 1) Calor (acalorado): sol, rayos, sudor y lentes de sol
// (antes: emociones2.js, parte de acalorado)
// ──────────────────────────────────────────────────────────────────────────
{
  const ojos = document.getElementById('eyes');

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #sol i,#sudor i,#gafas i{display:block}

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
      border-radius:0 50% 50% 50%;transform:rotate(45deg);opacity:0}
    [data-e=acalorado] #sudor i{animation:sudar 2.2s ease-in infinite}
    #sudor i:nth-child(1){left:6%;animation-delay:0s}
    #sudor i:nth-child(2){left:28%;animation-delay:.7s}
    #sudor i:nth-child(3){left:50%;animation-delay:1.3s}
    #sudor i:nth-child(4){left:72%;animation-delay:.3s}
    #sudor i:nth-child(5){left:94%;animation-delay:1s}
    @keyframes sudar{
      0%{transform:translateY(0) rotate(45deg);opacity:0}
      15%{opacity:1}
      100%{transform:translateY(34vmin) rotate(45deg);opacity:0}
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
  const sudor = document.createElement('div');
  sudor.id = 'sudor';
  sudor.innerHTML = '<i></i>'.repeat(5);
  ojos.appendChild(sudor);

  const gafas = document.createElement('div');
  gafas.id = 'gafas';
  gafas.innerHTML = '<i class="lente"></i><i class="lente"></i>';
  ojos.appendChild(gafas);

  const sol = document.createElement('div');
  sol.id = 'sol';
  sol.innerHTML = '<i class="calor"></i><i class="disco"></i>' + '<i class="rayo"></i>'.repeat(5);

  document.body.append(sol);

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
  const setSinAcalorado = set;
  set = function(e){
    const antes = emo;
    setSinAcalorado(e);
    if (e === antes) return;
    if (window.enReaccion) return;            // una reacción a un gesto no apaga el clima
    if (antes === 'acalorado') limpiarCalor();
    if (e === 'acalorado') empezarCalor();
  };

  // ---------- Botón en la barra ----------
  [['🥵', 'acalorado']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}


// ──────────────────────────────────────────────────────────────────────────
// 2) Nublado y lluvioso
// (antes: climas.js)
// ──────────────────────────────────────────────────────────────────────────
// ===== Climas: nublado y lluvioso (junto con acalorado) =====
{
  const ojos = document.getElementById('eyes');
  const sol = document.getElementById('sol');
  const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
  const CLIMAS = ['acalorado', 'nublado', 'lluvioso', 'estrellada'];
  const MAX_GOTAS = 280;   // cantidad de gotas cuando llueve a todo su ritmo

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #reloj{z-index:6}

    /* En los tres climas los ojos y los párpados cambian con calma */
    #face.clima .lid{transition:transform 2.4s ease-in-out}
    #face.clima .eye{transition:transform .12s,opacity .5s,background 2.4s,box-shadow 2.4s,width 2.4s,height 2.4s,translate .5s,border-radius 2.4s}

    /* Los lentes de sol se van despacio: suben y se desvanecen */
    [data-e=nublado] #gafas,[data-e=lluvioso] #gafas{transition:opacity 2.6s ease-in,transform 2.8s ease-in-out}

    /* Si se vuelve al calor desde otro clima, el sol regresa despacio */
    #face.clima[data-e=acalorado] ~ #sol .disco{transition:transform 5s ease-in-out}
    #face.clima[data-e=acalorado] ~ #sol .calor{transition:opacity 5s ease}
    #face.clima[data-e=acalorado] ~ #sol .rayo{transition:transform 3s ease-out,opacity 3s ease}

    /* NUBLADO: el sol sigue en su lugar, pero casi tapado; sus rayos casi no se ven */
    #face[data-c=nublado] ~ #sol .disco{transform:scale(1);transition:transform 5s ease-in-out}
    #face[data-c=nublado] ~ #sol .calor{opacity:.35;transition:opacity 6s ease}
    #face[data-c=nublado] ~ #sol .rayo{opacity:.2;transform:rotate(calc(var(--ang,-25deg) + var(--off,0deg))) scaleX(1);
      transition:transform 4s ease-out,opacity 6s ease}

    /* LLUVIOSO: el sol se apaga despacio y los ojos se asustan */
    #face[data-c=lluvioso] ~ #sol .disco{transform:scale(0);transition:transform 8s ease-in-out}
    #face[data-c=lluvioso] ~ #sol .calor{opacity:0;transition:opacity 6s ease}
    #face[data-c=lluvioso] ~ #sol .rayo{opacity:0;transform:rotate(calc(var(--ang,-25deg) + var(--off,0deg))) scaleX(1);
      transition:transform 4s ease-out,opacity 4s ease}
    [data-e=lluvioso]{--eye:#bfe9ff;--w:28vmin;--h:38vmin}
    [data-e=lluvioso] .eye{border-radius:50%}
    [data-e=lluvioso] #eyes{animation:temblar .12s linear 5s infinite}

    /* NUBES */
    #nubes{position:fixed;inset:0;z-index:4;pointer-events:none;overflow:hidden}
    #nubes .nube{position:absolute;translate:-50% -50%;opacity:0;color:#e3ebf8;
      transition:left 9s ease-in-out,top 9s ease-in-out,opacity 7s ease,color 9s ease-in-out}
    #nubes .nube svg{display:block;width:100%;height:auto;fill:currentColor;animation:deriva 12s ease-in-out infinite alternate}
    #nubes .n2 svg{animation-duration:15s;animation-delay:-5s}
    #nubes .n3 svg{animation-duration:17s;animation-delay:-9s}
    @keyframes deriva{from{transform:translate(0,0)}to{transform:translate(2.2vmin,1vmin)}}

    #nubes .n1{width:56vmin;left:calc(100% - 100vmin);top:12vmin}    /* llega por la izquierda del sol */
    #nubes .n2{width:64vmin;left:50%;top:15vmin}                      /* aparece en el centro (lluvioso) */
    #nubes .n3{width:52vmin;left:calc(100% + 30vmin);top:5vmin}       /* llega por la derecha del sol */

    #face[data-c=nublado] ~ #nubes .n1{opacity:1;left:calc(100% - 42vmin);top:12vmin}
    #face[data-c=nublado] ~ #nubes .n3{opacity:1;left:calc(100% - 8vmin);top:5vmin}

    #face[data-c=lluvioso] ~ #nubes .nube{opacity:1;color:#8693ab}
    #face[data-c=lluvioso] ~ #nubes .n1{left:17%;top:15vmin}
    #face[data-c=lluvioso] ~ #nubes .n2{color:#76839b}
    #face[data-c=lluvioso] ~ #nubes .n3{left:83%;top:14vmin}

    /* LLUVIA (por debajo de las nubes, por encima de los ojos) */
    #lluvia{position:fixed;inset:0;width:100%;height:100%;z-index:3;pointer-events:none}
  `;
  document.head.appendChild(estilo);

  // ---------- Nubes ----------
  const FORMA = '<circle cx="55" cy="68" r="28"/><circle cx="95" cy="50" r="38"/><circle cx="140" cy="62" r="30"/>' +
                '<circle cx="170" cy="75" r="20"/><rect x="45" y="70" width="135" height="30" rx="15"/>';
  const nubeSVG = '<svg viewBox="0 0 200 110"><g fill="#000" opacity=".16" transform="translate(0 7)">' + FORMA +
                  '</g><g>' + FORMA + '</g></svg>';
  const nubes = document.createElement('div');
  nubes.id = 'nubes';
  nubes.innerHTML = ['n1', 'n2', 'n3'].map(c => '<div class="nube ' + c + '">' + nubeSVG + '</div>').join('');
  document.body.appendChild(nubes);

  // ---------- Lluvia (dibujada en un lienzo; sube y baja de intensidad poco a poco) ----------
  const lienzo = document.createElement('canvas');
  lienzo.id = 'lluvia';
  document.body.appendChild(lienzo);
  const g = lienzo.getContext('2d');

  const ajustar = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = Math.round(innerWidth * dpr);
    lienzo.height = Math.round(innerHeight * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  ajustar();

  const reiniciar = (p, inicial) => {
    const W = innerWidth, H = innerHeight, vm = Math.min(W, H) / 100;
    const arriba = 18 * vm;                                  // las gotas nacen detrás de las nubes
    p.x = Math.random() * (W + 20 * vm);
    p.y = inicial ? arriba + Math.random() * (H - arriba) : arriba - Math.random() * 10 * vm;
    p.v = (55 + Math.random() * 35) * vm;                    // velocidad de caída
    p.l = (3 + Math.random() * 3.5) * vm;                    // largo de la gota
    return p;
  };
  const gotas = Array.from({ length: MAX_GOTAS }, () => reiniciar({}, true));

  let raf = null, ultimo = 0, intensidad = 0;

  const bucleLluvia = ts => {
    const dt = Math.max(0, Math.min(0.05, (ts - ultimo) / 1000));
    ultimo = ts;
    const llueve = face.dataset.c === 'lluvioso';
    intensidad = limitar(intensidad + (llueve ? dt / 6 : -dt / 3), 0, 1);   // sube en 6 s, baja en 3 s
    const W = innerWidth, H = innerHeight, vm = Math.min(W, H) / 100;
    g.clearRect(0, 0, W, H);
    const n = Math.floor(MAX_GOTAS * intensidad);
    if (n > 0) {
      g.strokeStyle = 'rgba(190,225,255,.7)';
      g.lineWidth = Math.max(1, vm * 0.32);
      g.lineCap = 'round';
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const p = gotas[i];
        p.y += p.v * dt;
        p.x -= p.v * 0.12 * dt;                              // cae un poco inclinada
        if (p.y - p.l > H) reiniciar(p, false);
        g.moveTo(p.x, p.y);
        g.lineTo(p.x + p.l * 0.12, p.y - p.l);
      }
      g.stroke();
    }
    if (!llueve && intensidad <= 0) { raf = null; return; }
    raf = requestAnimationFrame(bucleLluvia);
  };

  const iniciarLluvia = () => {
    ultimo = performance.now();
    if (!raf) raf = requestAnimationFrame(bucleLluvia);
  };

  // ---------- Rayos del sol (igual que en acalorado) ----------
  const calcularRayos = () => {
    const r = ojos.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const dx = innerWidth - cx, dy = cy;
    sol.style.setProperty('--ang', (-Math.atan2(dy, dx) * 180 / Math.PI) + 'deg');
    sol.style.setProperty('--largo', Math.hypot(dx, dy) + 'px');
  };

  addEventListener('resize', () => {
    ajustar();
    if (CLIMAS.includes(emo)) calcularRayos();
  });

  // ---------- Qué pasa al cambiar de emoción ----------
  let timerClima = null;
  const setSinClimas = set;
  set = function(e){
    const antes = emo;
    setSinClimas(e);
    if (e === antes) return;

    // Reacción a un gesto: el clima de fondo se queda; solo los ojos se mueven rápido y luego vuelven con calma
    if (window.enReaccion) {
      if (CLIMAS.includes(antes) && !CLIMAS.includes(e)) face.classList.remove('clima');
      if (CLIMAS.includes(e)) face.classList.add('clima');
      return;
    }

    // La clase "clima" hace que las transiciones sean lentas; se quita con calma al salir
    if (CLIMAS.includes(e)) {
      clearTimeout(timerClima);
      face.classList.add('clima');
    } else if (CLIMAS.includes(antes)) {
      clearTimeout(timerClima);
      timerClima = setTimeout(() => face.classList.remove('clima'), 10000);
    }

    if (e === 'nublado' || e === 'lluvioso') calcularRayos();

    // De nublado o lluvioso a acalorado: el sol vuelve sin reiniciar la escena
    if (e === 'acalorado' && (antes === 'nublado' || antes === 'lluvioso')) {
      face.classList.add('ac-sol', 'ac-rayos');
    }

    if (e === 'lluvioso') iniciarLluvia();
  };

  // ---------- Botones nuevos en la barra ----------
  [['☁️', 'nublado'], ['🌧️', 'lluvioso']].forEach(([ico, e]) => {
    const b = document.createElement('button');
    b.textContent = ico + ' ' + e;
    b.onclick = ev => { ev.stopPropagation(); choose(e); showBar(); };
    bar.appendChild(b);
  });
}


// ──────────────────────────────────────────────────────────────────────────
// 3) Noche estrellada: luna, estrellas que titilan y estrellas fugaces
// ──────────────────────────────────────────────────────────────────────────
{
  const estilo = document.createElement('style');
  estilo.textContent = `
    [data-e=estrellada]{--eye:#dbe8ff;--tt:-60%}
    [data-e=estrellada] #gafas{transition:opacity 2.6s ease-in,transform 2.8s ease-in-out}
    #face[data-c=estrellada] ~ #sol .disco{transform:scale(0);transition:transform 5s ease-in-out}
    #face[data-c=estrellada] ~ #sol .calor{opacity:0;transition:opacity 4s ease}
    #face[data-c=estrellada] ~ #sol .rayo{opacity:0;transition:opacity 3s ease}

    #noche{position:fixed;inset:0;z-index:2;pointer-events:none;overflow:hidden;opacity:0;visibility:hidden;
      transition:opacity 4s ease,visibility 4s}
    #face[data-c=estrellada] ~ #noche{opacity:1;visibility:visible}
    #noche i{position:absolute;border-radius:50%;background:#fff;box-shadow:0 0 6px #bcd6ff;
      animation:titilar var(--t) ease-in-out infinite alternate}
    @keyframes titilar{from{opacity:.15;transform:scale(.6)}to{opacity:1;transform:scale(1.2)}}
    #noche i,#noche b{animation-play-state:paused}
    #face[data-c=estrellada] ~ #noche i,#face[data-c=estrellada] ~ #noche b{animation-play-state:running}
    #noche svg{position:absolute;top:4vmin;right:4vmin;width:26vmin;height:26vmin;
      filter:drop-shadow(0 0 4vmin rgba(255,240,180,.7));translate:12vmin -30vmin;transition:translate 5s ease-out}
    #face[data-c=estrellada] ~ #noche svg{translate:0 0}
    #noche b{position:absolute;top:8%;left:10%;width:18vmin;height:2px;opacity:0;
      background:linear-gradient(to right,transparent,#fff);animation:fugaz 9s linear infinite}
    @keyframes fugaz{0%{opacity:0;transform:rotate(22deg) translateX(0)}3%{opacity:1}
      12%,100%{opacity:0;transform:rotate(22deg) translateX(60vmax)}}
  `;
  document.head.appendChild(estilo);

  const noche = document.createElement('div');
  noche.id = 'noche';
  let estrellas = '';
  for (let i = 0; i < 120; i++) {
    const tam = (1 + Math.random() * 2.5).toFixed(1);
    estrellas += `<i style="left:${Math.random() * 100}%;top:${Math.random() * 100}%;width:${tam}px;height:${tam}px;` +
                 `--t:${(1 + Math.random() * 3).toFixed(1)}s;animation-delay:-${(Math.random() * 4).toFixed(1)}s"></i>`;
  }
  noche.innerHTML = estrellas + '<b></b><svg viewBox="0 0 100 100"><path fill="#fff1b8" d="M62 6A46 46 0 1 0 94 70A38 38 0 0 1 62 6Z"/></svg>';
  document.body.appendChild(noche);

  // El fondo del clima (data-c) se mantiene aunque la cara reaccione a un gesto
  const CLIMAS_FONDO = ['acalorado', 'nublado', 'lluvioso', 'estrellada'];
  const setSinFondo = set;
  set = function (e) {
    setSinFondo(e);
    if (CLIMAS_FONDO.includes(e)) face.dataset.c = e;
    else if (!window.enReaccion) delete face.dataset.c;
  };

  const b = document.createElement('button');
  b.textContent = '🌙 noche estrellada';
  b.onclick = ev => { ev.stopPropagation(); choose('estrellada'); showBar(); };
  bar.appendChild(b);
}
