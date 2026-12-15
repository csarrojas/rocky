// ===== TRADUCTOR: "¿Cómo se dice cuchillo en inglés?", "¿Cómo se dice gracias en portugués?" =====
// Rocky traduce una palabra o frase corta a otro idioma, la muestra en pantalla y la dice con la voz de ese idioma
// (primero normal y luego más despacio, para aprender la pronunciación).
//
// CÓMO PEDIRLO (por voz, en cualquier momento)
//   "¿Cómo se dice cuchillo en inglés?"        "¿Cómo se dice en francés buenos días?"
//   "Traduce gracias al portugués"              "Traduce al italiano te quiero mucho"
//   "¿Qué significa hello en español?"          "Dime hola en alemán"
//
// IDIOMAS: inglés, portugués, francés, italiano, alemán, japonés, chino, coreano, ruso, árabe, holandés, sueco,
//          turco, griego, hindi, catalán, quechua y español. Para agregar otro, añade una línea a la lista IDIOMAS
//          (el nombre sin tilde y en minúscula, igual a como se pronuncia al pedirlo).
//
// CÓMO FUNCIONA: la traducción la hace la misma inteligencia artificial que ya usa Rocky para conversar (el Worker de
// Cloudflare de voz.js), así que necesita internet. La voz extranjera es la que tenga instalada el celular para ese idioma;
// si no tiene ninguna, la dirá con acento español. Con el quechua la voz es aproximada.
//
// En index.html, agrega esta línea AL FINAL (después de foto.js):
//     <script src="traductor.js?v=1"></script>
{
  // ===== AJUSTES =====
  const MAX_PALABRAS = 12;          // no traduce textos más largos que esto
  const REPETIR_LENTO = true;       // true = después de decirlo normal, lo repite más despacio
  const VELOCIDAD_NORMAL = 0.9;     // velocidad de la palabra en el idioma extranjero (1 = normal)
  const VELOCIDAD_LENTA = 0.6;      // velocidad de la repetición lenta
  const SEGUNDOS_TARJETA = 5;       // cuánto queda la palabra escrita en pantalla después de decirla
  const ESPERA_IA = 15000;          // milisegundos máximos de espera a la traducción

  // ===== IDIOMAS: nombre sin tilde -> cómo se llama al hablar y qué voz usar =====
  const IDIOMAS = {
    ingles:     { nombre: 'inglés',      lang: 'en-US' },
    portugues:  { nombre: 'portugués',   lang: 'pt-BR' },
    frances:    { nombre: 'francés',     lang: 'fr-FR' },
    italiano:   { nombre: 'italiano',    lang: 'it-IT' },
    aleman:     { nombre: 'alemán',      lang: 'de-DE' },
    japones:    { nombre: 'japonés',     lang: 'ja-JP' },
    chino:      { nombre: 'chino',       lang: 'zh-CN' },
    mandarin:   { nombre: 'chino',       lang: 'zh-CN' },
    coreano:    { nombre: 'coreano',     lang: 'ko-KR' },
    ruso:       { nombre: 'ruso',        lang: 'ru-RU' },
    arabe:      { nombre: 'árabe',       lang: 'ar-SA' },
    holandes:   { nombre: 'holandés',    lang: 'nl-NL' },
    neerlandes: { nombre: 'holandés',    lang: 'nl-NL' },
    sueco:      { nombre: 'sueco',       lang: 'sv-SE' },
    turco:      { nombre: 'turco',       lang: 'tr-TR' },
    griego:     { nombre: 'griego',      lang: 'el-GR' },
    hindi:      { nombre: 'hindi',       lang: 'hi-IN' },
    catalan:    { nombre: 'catalán',     lang: 'ca-ES' },
    quechua:    { nombre: 'quechua',     lang: 'es-419' },
    espanol:    { nombre: 'español',     lang: 'es-419', esEspanol: true },
    castellano: { nombre: 'español',     lang: 'es-419', esEspanol: true },
  };

  // ===== Voz extranjera: cambia el idioma y la velocidad solo mientras se dice la palabra traducida =====
  let langTemp = null, rateTemp = null;
  const speakAnterior = speechSynthesis.speak.bind(speechSynthesis);
  speechSynthesis.speak = u => {
    if (langTemp) {
      const voces = speechSynthesis.getVoices();
      const fino = langTemp.toLowerCase();
      const v = voces.find(x => x.lang.replace('_', '-').toLowerCase() === fino) ||
                voces.find(x => x.lang.toLowerCase().startsWith(fino.slice(0, 2)));
      u.lang = langTemp;
      u.voice = v || null;
    }
    if (rateTemp) u.rate = rateTemp;
    speakAnterior(u);
  };
  const decirEn = (texto, lang, rate, despues) => {
    langTemp = lang; rateTemp = rate;
    const limpiar = () => { langTemp = null; rateTemp = null; };
    try { hablar(texto, () => { limpiar(); if (despues) despues(); }); }
    catch (e) { limpiar(); if (despues) despues(); }
  };

  // ===== Tarjeta en pantalla con la palabra traducida =====
  const estilo = document.createElement('style');
  estilo.textContent = `
    #tradTarjeta{position:fixed;z-index:25;left:50%;top:26%;transform:translateX(-50%);max-width:88vw;text-align:center;
      pointer-events:none;opacity:0;transition:opacity .4s;padding:12px 20px;border-radius:16px;
      background:rgba(7,14,24,.55);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);border:1px solid rgba(29,58,82,.7)}
    #tradTarjeta.on{opacity:1}
    #tradTarjeta .t1{font:700 clamp(22px,8vmin,56px)/1.15 system-ui,sans-serif;color:var(--eye,#6af4ff);word-break:break-word}
    #tradTarjeta .t2{margin-top:6px;font:500 clamp(12px,3.2vmin,18px) system-ui,sans-serif;color:#9bd7ee;opacity:.8;letter-spacing:.06em}
  `;
  document.head.appendChild(estilo);
  const tarjeta = document.createElement('div');
  tarjeta.id = 'tradTarjeta';
  tarjeta.innerHTML = '<div class="t1"></div><div class="t2"></div>';
  document.body.appendChild(tarjeta);
  let tTarjeta = null;
  const mostrar = (texto, idioma) => {
    tarjeta.querySelector('.t1').textContent = texto;
    tarjeta.querySelector('.t2').textContent = idioma.toUpperCase();
    tarjeta.classList.add('on');
    clearTimeout(tTarjeta);
  };
  const ocultarLuego = () => { clearTimeout(tTarjeta); tTarjeta = setTimeout(() => tarjeta.classList.remove('on'), SEGUNDOS_TARJETA * 1000); };

  // ===== Pedir la traducción a la IA (el mismo Worker de voz.js) =====
  async function pedirTraduccion(palabra, idioma) {
    const destino = idioma.esEspanol ? 'español' : idioma.nombre;
    const prompt = 'Traduce al ' + destino + ' esta palabra o frase: "' + palabra + '". ' +
      'Responde SOLO con este formato, sin explicaciones ni nada más:\nTRADUCCION: <la traducción>';
    const ctl = new AbortController();
    const corte = setTimeout(() => ctl.abort(), ESPERA_IA);
    try {
      const r = await fetch(URL_IA, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensajes: [{ role: 'user', content: prompt }] }),
        signal: ctl.signal,
      });
      const data = await r.json();
      let txt = String(data.respuesta || '').trim();
      const m = txt.match(/TRADUCCI[OÓ]N\s*:\s*(.+)/i);
      txt = (m ? m[1] : txt).split('\n')[0].replace(/[*_`"“”«»]/g, '').trim();
      return (txt && txt.length <= 120) ? txt : null;
    } finally { clearTimeout(corte); }
  }

  // ===== Hacer la traducción =====
  let trabajando = false;
  const conDespierto = accion => {
    if (busy) return;                                   // está en pleno despertar: se ignora
    if (emo === 'dormir') despertar().then(accion);
    else accion();
  };

  function traducir(palabra, idioma) {
    if (trabajando) return;
    trabajando = true;
    const fin = () => {
      trabajando = false;
      ocultarLuego();
      setTimeout(() => { if (emo === 'nerd' || emo === 'pensativo' || emo === 'tristeza') set('neutral'); }, 800);
    };
    conDespierto(async () => {
      set('pensativo');
      let trad = null;
      try { trad = await pedirTraduccion(palabra, idioma); } catch (_) { trad = null; }
      if (!trad) {
        set('tristeza');
        hablar('Perdón, no pude traducirlo. ¿Me lo repites?', fin);
        return;
      }
      set('nerd');
      mostrar(trad, idioma.nombre);
      const intro = idioma.esEspanol ? palabra + ' significa:' : 'En ' + idioma.nombre + ', ' + palabra + ' se dice:';
      hablar(intro, () => {
        decirEn(trad, idioma.lang, VELOCIDAD_NORMAL, () => {
          if (!REPETIR_LENTO) { fin(); return; }
          setTimeout(() => decirEn(trad, idioma.lang, VELOCIDAD_LENTA, fin), 700);
        });
      });
    });
  }

  // ===== Entender la orden por voz =====
  // Se compara con una copia sin tildes (mismo largo que el original, para poder recortar la palabra con sus tildes)
  const sinTildes = s => s.toLowerCase().replace(/[áàä]/g, 'a').replace(/[éèë]/g, 'e').replace(/[íìï]/g, 'i')
    .replace(/[óòö]/g, 'o').replace(/[úùü]/g, 'u').replace(/ñ/g, 'n').replace(/[¿?¡!.,;:"“”]/g, ' ');
  const L = '(?<i>' + Object.keys(IDIOMAS).join('|') + ')';
  const PATRONES = [
    new RegExp('^\\s*(?:(?:oye|rocky|roky)\\s+)?como\\s+se\\s+dice\\s+(?<p>.+?)\\s+en\\s+(?:el\\s+)?' + L + '\\s*$', 'd'),
    new RegExp('^\\s*(?:(?:oye|rocky|roky)\\s+)?como\\s+se\\s+dice\\s+en\\s+(?:el\\s+)?' + L + '\\s+(?<p>.+?)\\s*$', 'd'),
    new RegExp('^\\s*(?:(?:oye|rocky|roky)\\s+)?traduc\\w*\\s+(?:al|a|en)\\s+(?:el\\s+)?' + L + '\\s+(?<p>.+?)\\s*$', 'd'),
    new RegExp('^\\s*(?:(?:oye|rocky|roky)\\s+)?traduc\\w*\\s+(?<p>.+?)\\s+(?:al|a|en|para\\s+el)\\s+(?:idioma\\s+)?' + L + '\\s*$', 'd'),
    new RegExp('^\\s*(?:(?:oye|rocky|roky)\\s+)?que\\s+significa\\s+(?<p>.+?)\\s+en\\s+(?:el\\s+)?' + L + '\\s*$', 'd'),
    new RegExp('^\\s*(?:dime|di)\\s+(?<p>.+?)\\s+en\\s+(?:el\\s+)?' + L + '\\s*$', 'd'),
  ];
  const interpretar = texto => {
    if (texto.split(/\s+/).length > MAX_PALABRAS + 8) return null;
    const m = sinTildes(texto);
    for (const re of PATRONES) {
      const r = re.exec(m);
      if (!r) continue;
      const [a, b] = r.indices.groups.p;
      const palabra = texto.slice(a, b).replace(/^[\s¿¡"“]+|[\s?!.,;:"”]+$/g, '');
      if (!palabra || palabra.split(/\s+/).length > MAX_PALABRAS) return null;
      return { palabra, idioma: IDIOMAS[r.groups.i] };
    }
    return null;
  };

  const oyoSinTraductor = oyo;
  oyo = function (texto) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (_) {}
    const r = (ocupado || trabajando) ? null : interpretar(texto);
    if (!r) { oyoSinTraductor(texto); return; }
    traducir(r.palabra, r.idioma);
  };

  window.traductor = { traducir: (palabra, idioma) => IDIOMAS[idioma] && traducir(palabra, IDIOMAS[idioma]), idiomas: IDIOMAS };
}
