/* caminos.js: rutas de idiomas de Rocky (5 paradas) */
(() => {
  const PARADAS = [["👋","Saludos"],["💬","Frases comunes"],["🎨","Colores"],["🔢","Números"],["🏆","Reto final"]];
  const ES = [
    ["Hola","Buenos días","Buenas noches","Adiós"],
    ["Gracias","Por favor","¿Cómo estás?","Me llamo…"],
    ["Rojo","Azul","Verde","Amarillo"],
    ["Uno","Dos","Tres","Cuatro"]
  ];
  // Cada idioma: 4 paradas separadas por ";" y palabras por "|" (chino: texto~pinyin)
  const IDIOMAS = {
    "Inglés": ["en-US","🇺🇸","Hello|Good morning|Good night|Goodbye;Thank you|Please|How are you?|My name is…;Red|Blue|Green|Yellow;One|Two|Three|Four"],
    "Alemán": ["de-DE","🇩🇪","Hallo|Guten Morgen|Gute Nacht|Auf Wiedersehen;Danke|Bitte|Wie geht's?|Ich heiße…;Rot|Blau|Grün|Gelb;Eins|Zwei|Drei|Vier"],
    "Portugués": ["pt-BR","🇧🇷","Olá|Bom dia|Boa noite|Tchau;Obrigado|Por favor|Como vai?|Meu nome é…;Vermelho|Azul|Verde|Amarelo;Um|Dois|Três|Quatro"],
    "Italiano": ["it-IT","🇮🇹","Ciao|Buongiorno|Buonanotte|Arrivederci;Grazie|Per favore|Come stai?|Mi chiamo…;Rosso|Blu|Verde|Giallo;Uno|Due|Tre|Quattro"],
    "Chino": ["zh-CN","🇨🇳","你好~nǐ hǎo|早上好~zǎoshang hǎo|晚安~wǎn'ān|再见~zàijiàn;谢谢~xièxie|请~qǐng|你好吗？~nǐ hǎo ma?|我叫…~wǒ jiào…;红色~hóngsè|蓝色~lánsè|绿色~lǜsè|黄色~huángsè;一~yī|二~èr|三~sān|四~sì"]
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
    const p = "¿Qué tal si empezamos una nueva ruta de aprendizaje? Dime qué idioma te gustaría aprender.";
    pantalla(p); decir(p);
    for (const n in IDIOMAS) boton(`${IDIOMAS[n][1]} ${n}`, () => ruta(n));
    boton("Ahora no", cerrar);
  }
  function ruta(idioma) {
    pantalla(`Tu camino de ${idioma.toLowerCase()}`);
    const hechas = avance[idioma] || 0;
    const r = document.createElement("div"); r.className = "ruta"; caja.appendChild(r);
    PARADAS.forEach(([icono, nombre], i) => {
      const b = boton(`<b>${i > hechas ? "🔒" : icono}</b>${nombre}${i < hechas ? "<small>completada ✓</small>" : ""}`,
        () => (i < 4 ? leccion(idioma, i) : reto(idioma, 0)), r);
      b.className = "parada"; b.disabled = i > hechas;
    });
    boton("Cambiar idioma", invitar); boton("Cerrar", cerrar);
  }
  const palabras = (idioma, i) => IDIOMAS[idioma][2].split(";")[i].split("|").map(x => x.split("~"));
  function completar(idioma, i) { avance[idioma] = Math.max(avance[idioma] || 0, i + 1); guardar(); ruta(idioma); }

  function leccion(idioma, i) {
    pantalla(`${PARADAS[i][1]}: toca para escuchar y repite`);
    palabras(idioma, i).forEach(([t, pin], k) =>
      boton(`<span style="font-size:1.4rem">${t}</span>${pin ? "<br>" + pin : ""}<small>${ES[i][k]}</small>`,
        () => decir(t, IDIOMAS[idioma][0])));
    boton("✅ Ya las aprendí", () => completar(idioma, i));
    boton("Volver al camino", () => ruta(idioma));
  }
  function reto(idioma, n) {
    if (n === 4) { // una pregunta por cada parada anterior
      completar(idioma, 4);
      decir("¡Excelente! Completaste el camino.");
      return;
    }
    const k = Math.floor(Math.random() * 4), [correcta, pin] = palabras(idioma, n)[k];
    pantalla(`¿Cómo se dice «${ES[n][k]}»?`);
    palabras(idioma, n).sort(() => Math.random() - 0.5).forEach(([t, p]) => {
      const b = boton(p ? `${t}<br>${p}` : t, () => {
        decir(t, IDIOMAS[idioma][0]);
        if (t !== correcta) { b.disabled = true; b.innerHTML += "<small>Vuelve a intentarlo</small>"; return; }
        caja.querySelectorAll("button").forEach(x => (x.disabled = true));
        b.innerHTML += "<small>¡Correcto! ✓</small>";
        setTimeout(() => caja && reto(idioma, n + 1), 1300);
      });
    });
    boton("Salir del reto", () => ruta(idioma));
  }

  // Rocky se aburre: 60 s sin toques (solo después del primer toque, una vez por visita)
  const ESPERA = 60000;
  let reloj, yaInvito = false;
  function reiniciar() {
    clearTimeout(reloj);
    if (yaInvito) return;
    reloj = setTimeout(() => {
      if (document.hidden || window.speechSynthesis?.speaking || caja) return reiniciar();
      yaInvito = true; invitar();
    }, ESPERA);
  }
  ["pointerdown", "keydown"].forEach(e => document.addEventListener(e, reiniciar, true));

  window.RockyCaminos = { abrir: invitar, cerrar };

  // Botón en el panel ⚙, sección 📚 Estudio (junto a examen y cultura general)
  window.panel?.agregar('estudio', '🌍 idiomas', invitar);
})();
