// Agranda los juegos a pantalla completa (solo cambia la apariencia, no las reglas)
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
  /* ===== BLACKJACK ===== */
  body #bj{--cw:clamp(60px,min(23vw,13vh),130px)}
  body #bj .bj-panel{top:0;bottom:0;width:100%;max-height:none;border:0;border-radius:0;display:flex;flex-direction:column;
    padding:calc(10px + env(safe-area-inset-top,0px)) 12px calc(12px + env(safe-area-inset-bottom,0px));
    background:radial-gradient(ellipse at 50% 30%,#3a2416,#140b06 80%)}
  body #bj .bj-mesa{flex:1 0 auto;display:flex;flex-direction:column;justify-content:space-evenly;border:8px solid #6b4423;border-radius:40px;
    padding:10px;box-shadow:0 0 0 2px #d9b45a,inset 0 0 0 2px #d9b45a,inset 0 0 50px rgba(0,0,0,.6);
    background:radial-gradient(ellipse at 50% 45%,#14764f,#07321f 80%)}
  body #bj .bj-mesa::before{content:'♠ ♥ BLACKJACK ♣ ♦';text-align:center;color:#d9b45a;opacity:.85;
    font:800 clamp(16px,5vw,26px) Georgia,serif;letter-spacing:.15em}
  body #bj .bj-fila{justify-content:center;gap:12px;font-size:15px}
  body #bj .bj-total{font-size:18px}
  body #bj .bj-fich{font-size:24px}
  body #bj .bj-top button{width:42px;height:42px;font-size:19px}
  body #bj .bj-msg{min-height:52px;font-size:clamp(18px,5.5vw,26px)}
  body #bj .bj-ctl button{padding:17px 8px;font-size:19px}
  body #bj .bj-ctl .ficha{width:clamp(58px,17vw,78px);height:clamp(58px,17vw,78px);padding:0;font-size:20px}

  /* Celular acostado: mesa a la izquierda y botones a la derecha */
  @media (orientation:landscape){
    body #bj{--cw:clamp(44px,17vh,110px)}
    body #bj .bj-panel{left:0;display:grid;grid-template-columns:1fr 250px;grid-template-rows:auto 1fr;column-gap:12px}
    body #bj .bj-top{grid-column:1 / -1}
    body #bj .bj-mesa{min-height:0;border-width:5px;border-radius:28px;padding:4px}
    body #bj .bj-mesa::before{display:none}
    body #bj .bj-msg{min-height:30px;font-size:19px}
    body #bj .bj-ctl{align-self:center;margin:0}
    body #bj .bj-ctl .ficha{width:54px;height:54px;font-size:16px}
    body #bj .bj-ctl button{padding:12px 6px;font-size:16px}
  }`;
  document.head.appendChild(estilo);
})();
