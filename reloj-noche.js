// ===== RELOJ NOCHE: cuando Rocky duerme, los ojos se desvanecen y la hora queda grande en el centro =====
// Archivo independiente: no cambia ningún otro archivo. Reutiliza el reloj que ya existe en tiempo.js
// (mismo estilo de números, colores, opacidad, 12/24 h, segundos y fecha que eliges en el panel 🕒 reloj).
// Si quitas la línea <script> de reloj-noche.js en index.html, todo vuelve a ser como antes.
//
// Qué hace:
//   · Al entrar en "dormir" (hora de dormir, botón 😴 o por voz): los ojos y las Z z z se desvanecen
//     y el reloj baja al centro de la pantalla, más grande.
//   · Al despertar (cualquier otro estado, "Hola Rocky", una alarma...): el reloj sube de nuevo
//     arriba y los ojos reaparecen mientras se abren.
//   · Brillo nocturno: botón en el panel (sección Estilo) que recorre  auto · 100% · 60% · 35% · 15%.
//     "auto" atenúa el reloj entre las 10 pm y las 7 am (las mismas horas que ya usa Rocky para dormir).
//   · Cuida la pantalla (AMOLED): cada minuto el reloj se corre unos pocos píxeles.
//
// Va DESPUÉS de tiempo.js y de panel.js (por ejemplo, justo después de ojos.js).
(() => {
  const CLAVE = 'rocky_reloj_noche';
  const NIVELES = ['auto', 1, 0.6, 0.35, 0.15];
  const BRILLO_AUTO_NOCHE = 0.35;           // brillo del modo "auto" entre las 10 pm y las 7 am
  const SEG_DESPLAZAR = 60;                 // cada cuántos segundos se mueve un poquito el reloj
  const K_MAX = 3.2;                        // cuánto se puede agrandar como máximo

  const face = document.getElementById('face');
  const reloj = document.getElementById('reloj');
  if (!face || !reloj) { console.warn('reloj-noche.js: carga este archivo después de tiempo.js'); return; }

  // ---------- Estilos ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #face{transition:opacity 2.4s ease}
    #reloj{transition:top 2s ease,translate 3s ease,scale 2s ease,filter 2s ease}

    body.modo-noche #face{opacity:0}
    body.modo-noche #zz{opacity:0 !important}
    body.modo-noche #reloj{
      top:50%;transform-origin:50% 50%;
      scale:var(--k,1);
      translate:var(--nx,0px) calc(-50% + var(--ny,0px));
      filter:brightness(var(--br,1))}
    /* La fila de números se ajusta a su contenido para poder medirla */
    body.modo-noche #reloj .hora{width:max-content;margin-inline:auto}

    @media (prefers-reduced-motion:reduce){
      #face{transition-duration:.6s}
      #reloj{transition-duration:.6s}
    }
  `;
  document.head.appendChild(estilo);

  // ---------- Brillo ----------
  let nivel = 'auto';
  try {
    const g = localStorage.getItem(CLAVE);
    const n = g === 'auto' ? 'auto' : parseFloat(g);
    if (NIVELES.includes(n)) nivel = n;
  } catch (e) {}

  const esDeNoche = () => {
    const d = new Date(), m = d.getHours() * 60 + d.getMinutes();
    const desde = (typeof DORMIR_DESDE === 'number') ? DORMIR_DESDE : 22 * 60;
    const hasta = (typeof DORMIR_HASTA === 'number') ? DORMIR_HASTA : 7 * 60;
    return m >= desde || m <= hasta;
  };
  const brillo = () => nivel === 'auto' ? (esDeNoche() ? BRILLO_AUTO_NOCHE : 1) : nivel;

  let boton = null;
  function aplicarBrillo() {
    reloj.style.setProperty('--br', String(brillo()));
    if (boton) boton.textContent = '🌙 brillo del reloj: ' + (nivel === 'auto' ? 'auto' : Math.round(nivel * 100) + '%');
  }
  function siguienteBrillo() {
    nivel = NIVELES[(NIVELES.indexOf(nivel) + 1) % NIVELES.length];
    try { localStorage.setItem(CLAVE, String(nivel)); } catch (e) {}
    aplicarBrillo();
  }

  // ---------- Tamaño y posición ----------
  let activo = false, limiteX = 0, limiteY = 0, tMover = null, tAjuste = null;

  // Agranda el reloj hasta que ocupe casi todo el ancho (sin pasarse del alto)
  function ajustarEscala() {
    if (!activo) return;
    let anchoNat = 1;
    reloj.querySelectorAll('.hora').forEach(e => { anchoNat = Math.max(anchoNat, e.offsetWidth); });
    const altoNat = reloj.offsetHeight || 1;               // offsetWidth/Height no cuentan la escala
    const kAncho = innerWidth * 0.94 / anchoNat;
    const kAlto = innerHeight * 0.55 / altoNat;
    const k = Math.max(1, Math.min(kAncho, kAlto, K_MAX));
    reloj.style.setProperty('--k', k.toFixed(3));
    // Cuánto puede desplazarse sin salirse de la pantalla
    limiteX = Math.min(innerWidth * 0.03, Math.max(0, (innerWidth - anchoNat * k) / 2 - 4));
    limiteY = Math.min(innerHeight * 0.03, Math.max(0, (innerHeight - altoNat * k) / 2 - 4));
  }

  // Un pequeño desplazamiento cada minuto, para que ningún píxel quede encendido siempre igual
  function desplazar() {
    if (!activo) return;
    reloj.style.setProperty('--nx', ((Math.random() * 2 - 1) * limiteX).toFixed(1) + 'px');
    reloj.style.setProperty('--ny', ((Math.random() * 2 - 1) * limiteY).toFixed(1) + 'px');
  }

  // ---------- Entrar y salir del modo noche ----------
  function entrar() {
    if (activo) return;
    activo = true;
    document.body.classList.add('modo-noche');
    aplicarBrillo();
    ajustarEscala();
    desplazar();
    tMover = setInterval(desplazar, SEG_DESPLAZAR * 1000);
    tAjuste = setInterval(() => { ajustarEscala(); aplicarBrillo(); }, 5000);   // por si cambias el estilo o llega la hora del brillo "auto"
  }
  function salir() {
    if (!activo) return;
    activo = false;
    clearInterval(tMover); clearInterval(tAjuste);
    document.body.classList.remove('modo-noche');
    reloj.style.removeProperty('--nx');
    reloj.style.removeProperty('--ny');
    reloj.style.removeProperty('--k');
    reloj.style.removeProperty('--br');
  }
  function revisar() { face.dataset.e === 'dormir' ? entrar() : salir(); }

  // Se entera sola cuando Rocky duerme o despierta (sin tocar set() ni los demás archivos)
  new MutationObserver(revisar).observe(face, { attributes: true, attributeFilter: ['data-e'] });
  window.addEventListener('resize', ajustarEscala);
  window.addEventListener('orientationchange', () => setTimeout(ajustarEscala, 300));

  // ---------- Botón en el panel (sección Estilo) ----------
  if (window.panel && window.panel.agregar) {
    boton = window.panel.agregar('Estilo', '🌙 brillo del reloj: auto', siguienteBrillo);
  } else if (typeof bar !== 'undefined') {
    boton = document.createElement('button');
    boton.onclick = ev => { ev.stopPropagation(); siguienteBrillo(); if (typeof showBar === 'function') showBar(); };
    bar.appendChild(boton);
  }
  aplicarBrillo();
  revisar();                                 // por si la app ya arrancó dormida

  window.relojNoche = { entrar, salir, brillo: siguienteBrillo };
})();
