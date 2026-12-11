// ===== SUSURRO: Rocky habla bajito cuando se lo pides =====
// "Rocky susurra"  ->  Rocky entra en modo susurro y pregunta (susurrando): "¿Por qué tenemos que susurrar? ¿Qué ha pasado?"
// Tú le explicas y él responde (susurrando): "Está bien, lo entiendo."
// Desde ese momento TODO lo que diga Rocky sale en susurro: chistes, camisetas, respuestas de la IA, preguntas del examen...
// (porque el susurro se aplica a la voz en general, no a cada módulo por separado).
//
// ¿CÓMO SE ACTIVA?
//   - Por voz: "susurra", "Rocky susurra", "habla bajito", "habla en voz baja", "baja la voz".
//   - Botón "🤫 susurrar" en el panel (engranaje) > Sistema. Con el modo activo el botón pasa a "🔊 voz normal".
//
// ¿CUÁNDO DEJA DE SUSURRAR?   (ver las constantes de abajo)
//   1) Por voz: "habla normal", "ya puedes hablar normal", "deja de susurrar", "ya no susurres", "ya pasó"...
//   2) Con el botón "🔊 voz normal".
//   3) Por inactividad: si pasan MINUTOS_INACTIVO minutos sin que nadie le hable ni él hable, vuelve a la voz normal (en silencio).
//   4) Al recargar o reabrir la app (el modo no se guarda a propósito, para no quedarse susurrando para siempre).
//   5) Opcional: al quedarse dormido (TERMINA_AL_DORMIR).
//
// En index.html, agrega esta línea AL FINAL (después de chistes.js / camisetas.js):
//     <script src="susurro.js?v=1"></script>
{
  // ===== AJUSTES (edita aquí) =====
  const SUSURRO_VOLUMEN = 0.15;      // 0 a 1. Volumen de la voz mientras susurra
  const SUSURRO_VELOCIDAD = 0.88;   // 1 = normal; menos = más despacio
  const SUSURRO_TONO = 0.85;        // 1 = normal; menos = más grave
  const FACTOR_SONIDOS = 0.25;      // los sonidos de emociones (chillidos, gruñidos, bostezo) suenan a este nivel
  const MINUTOS_INACTIVO = 30;      // minutos sin actividad para volver solo a la voz normal. 0 = nunca (solo si se lo dices)
  const TERMINA_AL_DORMIR = false;  // true = al dormirse deja de susurrar; false = sigue susurrando aunque duerma
  const ESPERA_MOTIVO_SEG = 25;     // cuánto espera tu explicación después de preguntar "¿qué ha pasado?"

  // Frases extra según lo que le expliques (se compara sin tildes). Agrega las que quieras: [palabras, frase]
  const MOTIVOS = [
    [/\b(bebe|nino|nina|hijo|hija|duerme|duermen|durmiendo|dormido|dormida|siesta|despertar|despierte)\b/, 'Hablaré bajito para no despertar a nadie.'],
    [/\b(sorpresa|regalo|cumpleanos|secreto)\b/, 'Seré muy discreto.'],
    [/\b(trabajo|trabajando|reunion|clase|estudiando|estudiar|examen|llamada|videollamada|concentr\w*)\b/, 'No haré ruido para no molestar.'],
    [/\b(miedo|ladron|ladrones|extrano|raro|ruido|peligro)\b/, 'Me quedaré calladito y atento.'],
    [/\b(nada|luego|despues|mas tarde|no importa)\b/, 'Cuando quieras me cuentas.'],
  ];

  // ===== Estado =====
  let susurrando = false;
  let estado = null;                // null | 'preguntando' | 'esperaMotivo' | 'activo'
  let tMotivo = null;
  let ultimaActividad = Date.now();
  let boton = null;

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:]/g, ' ').replace(/\s+/g, ' ').trim();

  // ===== Aspecto: los ojos se ven un poco más tenues mientras susurra =====
  const estilo = document.createElement('style');
  estilo.textContent = 'body.susurro #face:not([data-e=dormir]) .eye{opacity:.72}';
  document.head.appendChild(estilo);

  // ===== La voz: toda frase que diga Rocky pasa por aquí =====
  // El navegador no tiene "voz susurrada", así que se imita: volumen bajo, un poco más lento y más grave.
  if (window.speechSynthesis) {
    const hablarOriginal = speechSynthesis.speak.bind(speechSynthesis);
    speechSynthesis.speak = function (u) {
      if (susurrando) { u.volume = SUSURRO_VOLUMEN; u.rate = SUSURRO_VELOCIDAD; u.pitch = SUSURRO_TONO; }
      ultimaActividad = Date.now();
      return hablarOriginal(u);
    };
  }

  // Los sonidos de emociones (sonidos.js) también bajan
  if (typeof volumen === 'function') {
    const volumenNormal = volumen;
    volumen = v => volumenNormal(susurrando ? v * FACTOR_SONIDOS : v);
  }

  // ===== Utilidades =====
  const textoBoton = () => { if (boton) boton.textContent = susurrando ? '🔊 voz normal' : '🤫 susurrar'; };

  // Si está dormido, primero despierta; si está en pleno despertar, espera a que termine
  const conDespierto = (accion, intentos = 0) => {
    if (busy) { if (intentos < 10) setTimeout(() => conDespierto(accion, intentos + 1), 1500); return; }
    if (emo === 'dormir') despertar().then(accion); else accion();
  };

  // ===== Entrar y salir =====
  function entrar() {
    if (susurrando) { conDespierto(() => hablar('Ya estoy susurrando.')); return; }
    susurrando = true;
    estado = 'preguntando';
    ultimaActividad = Date.now();
    document.body.classList.add('susurro');
    textoBoton();
    conDespierto(() => {
      set('intriga');                                           // cejita levantada: "¿qué pasa?"
      hablar('¿Por qué tenemos que susurrar? ¿Qué ha pasado?', () => {
        if (emo === 'intriga') set('neutral');
        estado = 'esperaMotivo';
        try { atender(); } catch (_) {}
        clearTimeout(tMotivo);
        tMotivo = setTimeout(() => { if (estado === 'esperaMotivo') estado = 'activo'; }, ESPERA_MOTIVO_SEG * 1000);
      });
    });
  }

  function salir(avisar = true) {
    if (!susurrando) return;
    susurrando = false;                                          // se apaga ANTES de hablar: el aviso sale con voz normal
    estado = null;
    clearTimeout(tMotivo);
    document.body.classList.remove('susurro');
    textoBoton();
    if (avisar) conDespierto(() => {
      set('alegria');
      hablar('¡Listo! Ya puedo hablar con voz normal.', () => setTimeout(() => { if (emo === 'alegria') set('neutral'); }, 800));
    });
  }

  function responderMotivo(t) {
    estado = 'activo';
    clearTimeout(tMotivo);
    const extra = (MOTIVOS.find(([re]) => re.test(t)) || [])[1];
    try { atender(); } catch (_) {}
    hablar('Está bien, lo entiendo.' + (extra ? ' ' + extra : ''), () => { try { atender(); } catch (_) {} });
  }

  // ===== Por voz =====
  const palabras = t => t.split(' ').length;
  const esEntrada = t => palabras(t) <= 8 &&
    /\b(susurra|susurrar|susurrame|susurres|susurrando|en voz baja|voz baja|habla bajito|hablame bajito|habla bajo|baja la voz)\b/.test(t) &&
    !/\b(no|deja|dejes|basta|sin)\b/.test(t);
  const esSalida = t => palabras(t) <= 8 &&
    /\b(deja de susurrar|dejes de susurrar|ya no susurres|no susurres|ya no hace falta|ya no tienes que susurrar|ya puedes hablar|habla normal|habla fuerte|habla alto|voz normal|ya paso|ya pueden hablar|sal del modo susurro|termina el susurro)\b/.test(t);

  const oyoSinSusurro = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    if (ocupado) { oyoSinSusurro(texto); return; }
    const t = norm(texto);
    if (susurrando) ultimaActividad = Date.now();
    if (susurrando && esSalida(t)) { salir(); return; }
    if (esEntrada(t)) { entrar(); return; }
    if (susurrando && estado === 'esperaMotivo') { responderMotivo(t); return; }   // tu explicación
    oyoSinSusurro(texto);
  };

  // ===== Salidas automáticas =====
  if (TERMINA_AL_DORMIR) {
    const setSinSusurro = set;
    set = function (e) { setSinSusurro(e); if (e === 'dormir' && susurrando) salir(false); };
  }
  setInterval(() => {
    if (susurrando && MINUTOS_INACTIVO > 0 && Date.now() - ultimaActividad > MINUTOS_INACTIVO * 60000) salir(false);
  }, 15000);

  // ===== Botón en el panel (sección Sistema) =====
  const alternar = () => (susurrando ? salir() : entrar());
  if (window.panel && window.panel.agregar) {
    boton = window.panel.agregar('Sistema', '🤫 susurrar', alternar);
  } else {
    boton = document.createElement('button');
    boton.type = 'button'; boton.textContent = '🤫 susurrar'; boton.dataset.cat = 'Sistema'; boton.onclick = alternar;
    bar.appendChild(boton);
  }

  window.susurro = { entrar, salir, activo: () => susurrando };
}
