// ===== Emociones 3: sorprendido, aburrido, avergonzado, enfermo y emocionado =====
// Se carga después de emociones2.js (por ejemplo, justo debajo de esa línea). No llevan sonido.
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
