// ===== HORÓSCOPO: una vez al día, cuando Rocky se aburre =====
// Va al final de index.html (después de voz.js, gestos.js, panel.js y los demás).
// Se responde tocando los botones o hablando ("sí", "no", "leo"...).
// También se puede pedir: "mi horóscopo". Para cambiar de signo: "cambiar signo".
{
  const SIGNOS = [['aries','♈'],['tauro','♉'],['géminis','♊'],['cáncer','♋'],['leo','♌'],['virgo','♍'],
                  ['libra','♎'],['escorpio','♏'],['sagitario','♐'],['capricornio','♑'],['acuario','♒'],['piscis','♓']];
  const ESPERA_RESPUESTA = 30000;        // si nadie contesta, se cierra
  const REINTENTO = 30 * 60 * 1000;      // y no vuelve a preguntar en 30 minutos

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();
  const leer = k => { try { return localStorage.getItem('rocky_' + k); } catch (_) { return null; } };
  const guardar = (k, v) => { try { localStorage.setItem('rocky_' + k, v); } catch (_) {} };
  const hoy = () => new Date().toLocaleDateString('es-PE');

  const estilo = document.createElement('style');
  estilo.textContent = `
    #horoscopo{position:fixed;left:50%;bottom:calc(80px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);
      width:min(92vw,420px);max-height:55vh;overflow:auto;z-index:60;box-sizing:border-box;padding:14px;border-radius:18px;
      background:rgba(10,14,30,.94);border:1px solid #b36bff;color:#fff;text-align:center;font:17px/1.4 system-ui,sans-serif}
    #horoscopo .fila{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
    #horoscopo button{padding:8px 12px;border-radius:12px;border:1px solid #b36bff;background:#1b1438;color:#fff;font:inherit;text-transform:capitalize}
  `;
  document.head.appendChild(estilo);

  let caja = null, paso = null, reloj = null, turno = 0, noAntesDe = 0;

  function cerrar(){
    turno++;                                   // cancela respuestas que lleguen tarde
    clearTimeout(reloj);
    if (caja) caja.remove();
    caja = null; paso = null;
    if (emo !== 'dormir') set('neutral');
  }

  function mostrar(texto, opciones = []){
    if (!caja) { caja = document.createElement('div'); caja.id = 'horoscopo'; document.body.appendChild(caja); }
    caja.textContent = '';
    const p = document.createElement('div'); p.textContent = texto; caja.appendChild(p);
    const fila = document.createElement('div'); fila.className = 'fila';
    opciones.forEach(([nombre, accion]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = nombre;
      b.onclick = ev => { ev.stopPropagation(); accion(); };
      fila.appendChild(b);
    });
    caja.appendChild(fila);
  }

  const esperar = ms => { clearTimeout(reloj); reloj = setTimeout(cerrar, ms); };

  // Enciende el micrófono solo si ya se había dado permiso
  async function abrirMic(){
    try {
      const p = await navigator.permissions.query({ name: 'microphone' });
      if (p.state === 'granted' && paso) iniciarEscucha();
    } catch (_) {}
  }

  function preguntar(){
    paso = 'quiere';
    set('intriga');
    mostrar('🔮 ¿Quieres saber tu horóscopo de hoy?', [['Sí', aceptar], ['No', rechazar]]);
    hablar('Oye, me estaba aburriendo. ¿Quieres saber tu horóscopo de hoy?', abrirMic);
    esperar(ESPERA_RESPUESTA);
  }

  function rechazar(){
    guardar('horoscopo_dia', hoy());
    cerrar();
    hablar('Está bien, otro día.');
  }

  function aceptar(){
    const s = SIGNOS.find(x => x[0] === leer('signo'));
    s ? contar(s) : pedirSigno();
  }

  function pedirSigno(){
    paso = 'signo';
    set('intriga');
    mostrar('¿Cuál es tu signo?', SIGNOS.map(s => [s[1] + ' ' + s[0], () => contar(s)]));
    hablar('¿Cuál es tu signo?', abrirMic);
    esperar(ESPERA_RESPUESTA);
  }

  // Frases de respaldo (si no hay conexión). Cambian según el día y el signo.
  function respaldo(i){
    const a = ['Hoy tu energía está buena para aprender algo nuevo.', 'Es un buen día para terminar lo que dejaste pendiente.',
               'Tu curiosidad te va a llevar a una idea interesante.', 'La paciencia será tu mejor aliada hoy.', 'Hoy tu creatividad está despierta.'];
    const b = ['Comparte una sonrisa con alguien.', 'Pide ayuda si algo se te complica.', 'Tómate un descanso corto entre tareas.',
               'Escucha con atención a un amigo.', 'Empieza por lo más difícil y luego disfruta.', 'Confía en lo que ya sabes.'];
    const d = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
    return a[(d + i) % a.length] + ' ' + b[(d + i * 5) % b.length];
  }

  async function contar(signo){
    const [nombre, icono] = signo;
    guardar('signo', nombre);
    guardar('horoscopo_dia', hoy());
    paso = 'leyendo';
    clearTimeout(reloj);
    const mio = ++turno;
    set('intriga');
    mostrar(icono + ' Consultando las estrellas...', [['Cerrar', cerrar]]);

    let texto = '';
    const corte = new AbortController();
    const limite = setTimeout(() => corte.abort(), 8000);
    try {
      const r = await fetch(URL_IA, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: corte.signal,
        body: JSON.stringify({ mensajes: [{ role: 'user', content:
          `Escribe el horóscopo de hoy (${hoy()}) para ${nombre}. Máximo 3 frases cortas, en español, positivo y apto para niños. Sin saludos.` }] }),
      });
      texto = (await r.json()).respuesta || '';
    } catch (_) {}
    clearTimeout(limite);
    if (mio !== turno) return;                 // lo cerraron mientras cargaba
    if (!texto) texto = respaldo(SIGNOS.indexOf(signo));

    set('alegria');
    mostrar(`${icono} ${nombre.toUpperCase()}: ${texto}`, [['Cambiar signo', pedirSigno], ['Cerrar', cerrar]]);
    esperar(45000);
    hablar(`Horóscopo para ${nombre}. ${texto}`);
  }

  // Voz
  const oyoSinHoroscopo = oyo;
  oyo = function(texto){
    const t = norm(texto), corto = t.split(' ').length <= 5;
    if (corto && /\bcambi\w* (de |mi )?signo\b/.test(t)) return pedirSigno();
    if (corto && /\bhoroscopo\b/.test(t)) return aceptar();
    if (paso && corto) {
      if (/\b(cierra|cerrar)\b/.test(t)) return cerrar();
      if (paso === 'quiere' && /^no\b/.test(t)) return rechazar();
      if (paso === 'quiere' && /^(si|claro|ya|dale|bueno|por favor)\b/.test(t)) return aceptar();
      const s = paso === 'signo' && SIGNOS.find(x => t.split(' ').includes(norm(x[0])));
      if (s) return contar(s);
    }
    oyoSinHoroscopo(texto);
  };

  // Vigila cuándo se aburre
  setInterval(() => {
    let ocupado = false;
    try { ocupado = hablando; } catch (_) {}
    if (window.modoJuego?.activo()) return;   // jugando: nada de horóscopo
    if (emo !== 'aburrido' || paso || ocupado || document.hidden || window.splashActivo ||
        (window.relojNoche && window.relojNoche.activo()) || window.musicaAbierta) return;
    if (leer('horoscopo_dia') === hoy() || Date.now() < noAntesDe) return;
    noAntesDe = Date.now() + REINTENTO;
    preguntar();
  }, 4000);

  if (window.panel) window.panel.agregar('Relax', '🔮 horóscopo', () => { window.panel.cerrar(); aceptar(); });
}
