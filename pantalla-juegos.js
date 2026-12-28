// Agranda los juegos a pantalla completa (solo cambia la apariencia, no las reglas)
(() => {
  const estilo = document.createElement('style');
  estilo.textContent = `
  /* Los juegos quedan por encima de los botones flotantes (post-it, agenda...) */
  body #bj,body #ah,body #sd{z-index:99990}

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
  }

  /* ===== AHORCADO: pizarra con marco de madera ===== */
  body #ah .ah-panel{top:0;bottom:0;width:100%;max-height:none;display:flex;flex-direction:column;justify-content:space-evenly;
    border:10px solid #7a4e28;border-radius:0;box-shadow:inset 0 0 0 2px #d9b45a,inset 0 0 70px rgba(0,0,0,.6);
    padding:calc(8px + env(safe-area-inset-top,0px)) 10px calc(8px + env(safe-area-inset-bottom,0px));
    background:radial-gradient(ellipse at 50% 35%,#2f5d46,#122a1f 85%)}
  body #ah .ah-tit{font-size:22px}
  body #ah .ah-top button{width:42px;height:42px;font-size:19px}
  body #ah .ah-dib{width:clamp(120px,min(42vw,24vh),240px)}
  body #ah .ah-dib .base{stroke:#f1efe2}
  body #ah .ah-cat{font-size:16px}
  body #ah .ah-vidas{font-size:25px}
  body #ah .ah-pista{font-size:16px;padding:9px 15px}
  body #ah .ah-msg{text-align:center;font-size:clamp(18px,5vw,25px)}
  body #ah .ah-c{--cl:clamp(18px,calc((var(--ah-w,360px) - 60px) / var(--n,8) - 4px),46px);color:#fff;border-color:#f1efe2}
  body #ah .ah-teclas{grid-template-columns:repeat(7,1fr);gap:6px}
  body #ah .ah-teclas button{height:clamp(40px,7vh,60px);font-size:22px}

  /* ===== SUDOKU: tablero grande ===== */
  body #sd{--g:min(calc(100vw - 30px),640px,calc(100vh - 290px))}
  @supports (height:100dvh){body #sd{--g:min(calc(100vw - 30px),640px,calc(100dvh - 290px))}}
  body #sd .sd-panel{top:0;bottom:0;width:100%;max-height:none;border:0;border-radius:0;display:flex;flex-direction:column;justify-content:center;
    padding:calc(8px + env(safe-area-inset-top,0px)) 10px calc(8px + env(safe-area-inset-bottom,0px));
    background:radial-gradient(ellipse at 50% 40%,#12314b,#040a12 80%)}
  body #sd .sd-tit{font-size:20px}
  body #sd .sd-top button{width:40px;height:40px;font-size:18px}
  body #sd .sd-grid{border:3px solid #6af4ff;box-shadow:0 0 24px rgba(106,244,255,.25)}
  body #sd .sd-pad button{height:58px;font-size:26px}
  body #sd .sd-tools button{height:52px;font-size:15px}

  @media (orientation:landscape){
    body #ah .ah-panel{left:0;display:grid;grid-template-columns:2fr 3fr;grid-template-rows:auto 1fr auto auto;column-gap:14px;border-width:6px}
    body #ah .ah-top{grid-column:1 / -1}
    body #ah .ah-juego{grid-column:1;grid-row:2 / span 2;flex-direction:column;justify-content:center}
    body #ah .ah-info{flex:none;align-items:center}
    body #ah .ah-dib{width:clamp(90px,34vh,200px)}
    body #ah .ah-msg{grid-column:1;grid-row:4;font-size:18px}
    body #ah .ah-pal{grid-column:2;grid-row:2;align-content:center}
    body #ah .ah-zona{grid-column:2;grid-row:3 / span 2}
    body #ah .ah-c{--cl:clamp(16px,calc(var(--ah-w,700px) * .5 / var(--n,8) - 4px),38px)}
    body #ah .ah-teclas{grid-template-columns:repeat(9,1fr)}
    body #ah .ah-teclas button{height:clamp(32px,13vh,56px);font-size:19px}

    body #sd{--g:min(calc(100vh - 24px),calc(100vw - 340px))}
    @supports (height:100dvh){body #sd{--g:min(calc(100dvh - 24px),calc(100vw - 340px))}}
    body #sd .sd-panel{left:0;display:grid;grid-template-columns:var(--g) minmax(0,340px);justify-content:center}
    body #sd .sd-pad button{height:clamp(36px,calc((100vh - 230px) / 3),70px)}
    body #sd .sd-tools button{height:40px}
  }`;
  document.head.appendChild(estilo);
})();
