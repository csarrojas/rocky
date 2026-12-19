/* caminos.js: rutas de idiomas de Rocky (5 paradas) */
(() => {
  const ICONOS = ["👋","💬","🎨","🔢","🏆"];
  const PARADAS = ["Saludos","Frases comunes","Colores","Números","Reto final"];
  const ES = [
    "Hola|Buenos días|Buenas tardes|Buenas noches|Adiós|Hasta mañana",
    "Gracias|Por favor|¿Cómo estás?|Me llamo…|Lo siento|No entiendo",
    "Rojo|Azul|Verde|Amarillo|Negro|Blanco",
    "Uno|Dos|Tres|Cuatro|Cinco|Seis"
  ];
  // 4 paradas separadas por ";" y palabras por "|" (texto~pronunciación)
  const IDIOMAS = {
    "Inglés": ["en-US","🇺🇸","Hello|Good morning|Good afternoon|Good night|Goodbye|See you tomorrow;Thank you|Please|How are you?|My name is…|I'm sorry|I don't understand;Red|Blue|Green|Yellow|Black|White;One|Two|Three|Four|Five|Six"],
    "Alemán": ["de-DE","🇩🇪","Hallo|Guten Morgen|Guten Tag|Gute Nacht|Auf Wiedersehen|Bis morgen;Danke|Bitte|Wie geht's?|Ich heiße…|Es tut mir leid|Ich verstehe nicht;Rot|Blau|Grün|Gelb|Schwarz|Weiß;Eins|Zwei|Drei|Vier|Fünf|Sechs"],
    "Portugués": ["pt-BR","🇧🇷","Olá|Bom dia|Boa tarde|Boa noite|Tchau|Até amanhã;Obrigado|Por favor|Como vai?|Meu nome é…|Desculpe|Não entendo;Vermelho|Azul|Verde|Amarelo|Preto|Branco;Um|Dois|Três|Quatro|Cinco|Seis"],
    "Italiano": ["it-IT","🇮🇹","Ciao|Buongiorno|Buon pomeriggio|Buonanotte|Arrivederci|A domani;Grazie|Per favore|Come stai?|Mi chiamo…|Mi dispiace|Non capisco;Rosso|Blu|Verde|Giallo|Nero|Bianco;Uno|Due|Tre|Quattro|Cinque|Sei"],
    "Francés": ["fr-FR","🇫🇷","Salut|Bonjour|Bon après-midi|Bonne nuit|Au revoir|À demain;Merci|S'il vous plaît|Comment ça va ?|Je m'appelle…|Désolé|Je ne comprends pas;Rouge|Bleu|Vert|Jaune|Noir|Blanc;Un|Deux|Trois|Quatre|Cinq|Six"],
    "Chino": ["zh-CN","🇨🇳","你好~nǐ hǎo|早上好~zǎoshang hǎo|下午好~xiàwǔ hǎo|晚安~wǎn'ān|再见~zàijiàn|明天见~míngtiān jiàn;谢谢~xièxie|请~qǐng|你好吗？~nǐ hǎo ma?|我叫…~wǒ jiào…|对不起~duìbuqǐ|我不懂~wǒ bù dǒng;红色~hóngsè|蓝色~lánsè|绿色~lǜsè|黄色~huángsè|黑色~hēisè|白色~báisè;一~yī|二~èr|三~sān|四~sì|五~wǔ|六~liù"],
    "Japonés": ["ja-JP","🇯🇵","やあ~yā|おはようございます~ohayō gozaimasu|こんにちは~konnichiwa|おやすみなさい~oyasuminasai|さようなら~sayōnara|また明日~mata ashita;ありがとう~arigatō|お願いします~onegai shimasu|お元気ですか~ogenki desu ka|私の名前は…~watashi no namae wa…|ごめんなさい~gomen nasai|わかりません~wakarimasen;赤~aka|青~ao|緑~midori|黄色~kiiro|黒~kuro|白~shiro;一~ichi|二~ni|三~san|四~yon|五~go|六~roku"],
    "Coreano": ["ko-KR","🇰🇷","안녕~annyeong|좋은 아침이에요~joeun achimieyo|안녕하세요~annyeonghaseyo|안녕히 주무세요~annyeonghi jumuseyo|안녕히 가세요~annyeonghi gaseyo|내일 봐요~naeil bwayo;감사합니다~gamsahamnida|부탁합니다~butakamnida|잘 지내세요?~jal jinaeseyo?|제 이름은…~je ireumeun…|미안합니다~mianhamnida|모르겠어요~moreugesseoyo;빨간색~ppalgansaek|파란색~paransaek|초록색~choroksaek|노란색~noransaek|검은색~geomeunsaek|흰색~huinsaek;하나~hana|둘~dul|셋~set|넷~net|다섯~daseot|여섯~yeoseot"]
  };
  // Habilidades: [nombre de parada, "término=explicación|..."]
  const HABILIDADES = {
    "Programación": ["💻", [
      ["Primeros pasos","Programa=Lista de instrucciones para la computadora|Algoritmo=Pasos ordenados para resolver un problema|Código=Instrucciones escritas en un lenguaje|Error (bug)=Fallo que hace que algo no funcione|Lenguaje=Reglas para escribir instrucciones|Ejecutar=Poner en marcha el programa"],
      ["Datos","Variable=Caja con nombre que guarda un dato|Número=Dato para hacer cálculos|Texto=Letras escritas entre comillas|Booleano=Solo puede ser verdadero o falso|Lista=Varios datos en orden|Constante=Dato que no se vuelve a asignar"],
      ["Decisiones","if=Hace algo solo si se cumple la condición|else=Lo que pasa si no se cumple|Condición=Pregunta de verdadero o falso|for=Repite recorriendo una cuenta|while=Repite mientras algo sea verdadero|Función=Bloque con nombre que se puede reutilizar"],
      ["La web","HTML=Da la estructura a una página|CSS=Da colores y diseño|JavaScript=Da movimiento e interacción|Navegador=Programa que muestra las páginas|Servidor=Computadora que entrega la página|Repositorio=Lugar donde se guarda el proyecto"]
    ]],
    "Finanzas": ["💰", [
      ["Lo básico","Ingreso=Dinero que recibes|Gasto=Dinero que usas|Presupuesto=Plan de cuánto ganar y gastar|Ahorro=Dinero que guardas para después|Necesidad=Algo sin lo que no puedes vivir bien|Deseo=Algo que gusta pero puede esperar"],
      ["Ahorrar","Meta=Para qué y cuánto quieres ahorrar|Fondo de emergencia=Reserva para imprevistos|Gasto hormiga=Compras pequeñas que suman mucho|Gasto fijo=Pago que se repite, como el alquiler|Gasto variable=Cambia cada mes|Comparar precios=Revisar opciones antes de comprar"],
      ["Deudas","Préstamo=Dinero que debes devolver|Interés=Costo de usar dinero prestado|Cuota=Parte que pagas cada cierto tiempo|Tarjeta de crédito=Compras hoy y pagas después|Mora=Atraso en un pago|TCEA=Costo anual total de un crédito"],
      ["Crecer","Inversión=Usar dinero buscando ganancia|Riesgo=Posibilidad de perder|Rentabilidad=Lo que gana una inversión|Inflación=Subida general de precios|Diversificar=No poner todo en un solo lugar|Estafa=Engaño para quitarte dinero"]
    ]]
  };
  const CLAVE = "rocky-caminos";
  let avance = {};
  try { avance = JSON.parse(localStorage.getItem(CLAVE)) || {}; } catch (e) {}
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(avance)); } catch (e) {} };

  const estilo = document.createElement("style");
  estilo.textContent = `
  #cam{position:fixed;inset:0;z-index:9999;background:#14123a;color:#fff;overflow:auto;font-family:'Trebuchet MS',sans-serif;text-align:center;box-sizing:border-box;padding:max(20px,env(safe-area-inset-top)) 16px 30px}
  #cam h2{font-size:1.3rem;margin:8px auto 18px;max-width:340px}
  #cam button{font:inherit;color:#fff;background:#2b2870;border:0;border-radius:16px;padding:13px;margin:6px auto;display:block;width:100%;max-width:340px;cursor:pointer}
  #cam button:disabled{opacity:.4;cursor:default}
  #cam .ruta{max-width:300px;margin:auto;position:relative}
  #cam .ruta:before{content:"";position:absolute;top:30px;bottom:30px;left:50%;border-left:6px dotted #ffd23f}
  #cam .parada{position:relative;width:145px;margin:0 0 14px;background:#2b2870;border:3px solid #ffd23f}
  #cam .parada:nth-child(even){margin-left:auto}
  #cam .parada:disabled{opacity:1;background:#211f55;border-color:#55528f;color:#aaa}
  #cam .parada b{display:block;font-size:1.8rem}
  #cam small{display:block;color:#7dffb0;margin-top:3px}`;
  document.head.appendChild(estilo);

  let caja;
  function decir(texto, lang = "es-PE") {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = lang; u.rate = 0.85;
    speechSynthesis.speak(u);
  }
  function pantalla(titulo) {
    if (!caja) { caja = document.createElement("div"); caja.id = "cam"; document.body.appendChild(caja); }
    caja.innerHTML = ""; caja.scrollTop = 0;
    const h = document.createElement("h2"); h.textContent = titulo; caja.appendChild(h);
    return caja;
  }
  function boton(texto, accion, padre = caja) {
    const b = document.createElement("button");
    b.innerHTML = texto; b.onclick = accion; padre.appendChild(b); return b;
  }
  function cerrar() { if (window.speechSynthesis) speechSynthesis.cancel(); caja?.remove(); caja = null; }

  function invitar() {
    const p = "¿Qué tal si empezamos una nueva ruta de aprendizaje? Dime qué te gustaría aprender.";
    pantalla(p); decir(p);
    for (const n in IDIOMAS) boton(`${IDIOMAS[n][1]} ${n}`, () => ruta(n));
    for (const n in HABILIDADES) boton(`${HABILIDADES[n][0]} ${n}`, () => ruta(n));
    boton("Ahora no", cerrar);
  }
  const nombreParada = (c, i) => i === 4 ? PARADAS[4] : HABILIDADES[c] ? HABILIDADES[c][1][i][0] : PARADAS[i];
  function ruta(curso) {
    pantalla(`Tu camino de ${curso.toLowerCase()}`);
    const hechas = avance[curso] || 0;
    const r = document.createElement("div"); r.className = "ruta"; caja.appendChild(r);
    ICONOS.forEach((icono, i) => {
      const b = boton(`<b>${i > hechas ? "🔒" : HABILIDADES[curso] && i < 4 ? "⭐" : icono}</b>${nombreParada(curso, i)}${i < hechas ? "<small>completada ✓</small>" : ""}`,
        () => (i < 4 ? leccion(curso, i) : reto(curso, 0)), r);
      b.className = "parada"; b.disabled = i > hechas;
    });
    boton("Cambiar de ruta", invitar); boton("Cerrar", cerrar);
  }
  // Cada tarjeta: [lo que se aprende, su significado, pronunciación]
  function tarjetas(curso, i) {
    if (HABILIDADES[curso]) return HABILIDADES[curso][1][i][1].split("|").map(x => x.split("="));
    const es = ES[i].split("|");
    return IDIOMAS[curso][2].split(";")[i].split("|").map((x, k) => { const [t, pin] = x.split("~"); return [t, es[k], pin]; });
  }
  const sonar = (curso, [t, m]) => HABILIDADES[curso] ? decir(`${t}. ${m}`) : decir(t, IDIOMAS[curso][0]);
  const conPin = (t, pin) => pin ? `${t}<br>${pin}` : t;
  function completar(curso, i) { avance[curso] = Math.max(avance[curso] || 0, i + 1); guardar(); ruta(curso); }

  function leccion(curso, i) {
    pantalla(`${nombreParada(curso, i)}: toca para escuchar y repite`);
    tarjetas(curso, i).forEach(c =>
      boton(`<span style="font-size:1.3rem">${conPin(c[0], c[2])}</span><small>${c[1]}</small>`, () => sonar(curso, c)));
    boton("✅ Ya lo aprendí", () => completar(curso, i));
    boton("Volver al camino", () => ruta(curso));
  }
  function reto(curso, n) { // dos preguntas por cada parada
    if (n === 8) { completar(curso, 4); decir("¡Excelente! Completaste el camino."); return; }
    const lista = tarjetas(curso, n % 4);
    const buena = lista[Math.floor(Math.random() * lista.length)];
    pantalla(HABILIDADES[curso] ? `¿Qué es? «${buena[1]}»` : `¿Cómo se dice «${buena[1]}»?`);
    const otras = lista.filter(c => c !== buena).sort(() => Math.random() - 0.5).slice(0, 3);
    [buena, ...otras].sort(() => Math.random() - 0.5).forEach(c => {
      const b = boton(conPin(c[0], c[2]), () => {
        sonar(curso, c);
        if (c !== buena) { b.disabled = true; b.innerHTML += "<small>Vuelve a intentarlo</small>"; return; }
        caja.querySelectorAll("button").forEach(x => (x.disabled = true));
        b.innerHTML += "<small>¡Correcto! ✓</small>";
        const actual = caja;
        setTimeout(() => caja === actual && reto(curso, n + 1), HABILIDADES[curso] ? 3500 : 1300);
      });
    });
    boton("Salir del reto", () => ruta(curso));
  }

  // Rocky se aburre: 60 s sin toques (solo después del primer toque, una vez por visita)
  const ESPERA = 60000;
  // ¿Rocky está en medio de algo? (conversando, pensando, explicando, un juego, el reloj de noche...)
  function ocupadoRocky() {
    try { if (hablando || atento || pensando || busy || window.splashActivo) return true; } catch (e) {}
    try { if (emo !== "neutral" && emo !== "aburrido") return true; } catch (e) {}
    try { if (window.relojNoche?.activo?.()) return true; } catch (e) {}
    return ["examen-on", "bj-on", "millonario-on", "reto-on", "dato-on", "susurro"].some(c => document.body.classList.contains(c));
  }
  let reloj, yaInvito = false;
  function reiniciar() {
    clearTimeout(reloj);
    if (yaInvito) return;
    reloj = setTimeout(() => {
      if (document.hidden || window.speechSynthesis?.speaking || caja || ocupadoRocky()) return reiniciar();
      yaInvito = true; invitar();
    }, ESPERA);
  }
  ["pointerdown", "keydown"].forEach(e => document.addEventListener(e, reiniciar, true));
  // Hablar con Rocky por voz también cuenta como actividad: reinicia la espera
  const oyoSinCaminos = oyo;
  oyo = function (texto) { reiniciar(); oyoSinCaminos(texto); };
  const hablarSinCaminos = hablar;
  hablar = function (texto, despues) { reiniciar(); hablarSinCaminos(texto, despues); };

  window.RockyCaminos = { abrir: invitar, cerrar };

  // Botón en el panel ⚙, sección 📚 Estudio (junto a examen y cultura general)
  window.panel?.agregar('estudio', '🧭 rutas', invitar);
})();
