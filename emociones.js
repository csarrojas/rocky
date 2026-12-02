// ===== Emociones nuevas: enamorado, pensativo, asustado y nerd =====
// Se carga DESPUÉS de index.html (puede ir al final, tras sonidos.js)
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
