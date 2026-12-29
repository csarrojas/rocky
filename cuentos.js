// cuentos.js - Cuentos ilustrados contados por Rocky (archivo independiente)
(function () {
  const CUENTOS = [{
    id: "lila",
    preguntas: [
      { p: "¿Dónde creyó Lila que se había caído la luna?", o: ["En el estanque", "En un árbol"], c: 0 },
      { p: "¿Quién les explicó que en el agua había un reflejo?", o: ["Doña Olga, la lechuza", "Tomás, el sapo"], c: 0 },
      { p: "¿Qué aprendió Lila?", o: ["A mirar con calma y preguntar", "A saltar muy alto"], c: 0 }
    ],
    titulo: "Lila y la luna del estanque",
    escenas: [
      ["🐢", "En un bosque muy verde vivía Lila, una tortuguita curiosa. Caminaba despacio, muy despacio, y por eso veía cosas que los demás no veían: una gota en una hoja, una hormiga cargando una miga, una flor que se abría. Pero lo que más le gustaba era la luna."],
      ["🌕", "Una noche, Lila miró el estanque y abrió mucho los ojos. ¡La luna estaba dentro del agua! Era redonda y brillante. «Se ha caído», pensó. «Pobrecita, debe tener frío. Tengo que ayudarla a volver al cielo»."],
      ["🥄", "Lila buscó una cáscara de nuez y trató de sacar la luna. Metió la cáscara en el agua, la levantó con cuidado y miró adentro. Solo había agua. La luna del estanque se movió, se rompió en pedacitos y después volvió a juntarse."],
      ["🐸", "Entonces llegó Tomás, el sapo. «Yo salto muy alto», dijo. «¡La atraparé!». Saltó y ¡splash! El agua salpicó por todas partes. La luna desapareció un momento, pero pronto regresó al mismo lugar. Tomás se rascó la cabeza, muy confundido."],
      ["🦉", "Desde una rama, doña Olga, la lechuza, los miraba. «Uh, uh», dijo con voz suave. «Antes de ayudar a alguien, hay que mirar bien. Levanten la cabeza, pequeños». Lila estiró su cuello todo lo que pudo y miró hacia arriba.", { p: "¿Qué crees que vio Lila en el cielo?", o: ["La luna", "Un pez volador"], c: 0 }],
      ["✨", "¡Allí estaba la luna! Seguía en el cielo, tranquila, rodeada de estrellas. «La que está en el agua es su reflejo», explicó doña Olga. «El estanque es como un espejo». Lila sonrió. Tomás también, aunque todavía estaba empapado."],
      ["🌙", "Desde aquella noche, Lila, Tomás y doña Olga se reunían junto al estanque a mirar las dos lunas: la de arriba y la del agua. Y Lila aprendió que preguntar y mirar con calma ayuda a descubrir la verdad. Colorín colorado, este cuento se ha acabado."]
    ]
  }, {
    id: "nube",
    preguntas: [
      { p: "¿Qué flores tenían mucha sed?", o: ["Los girasoles", "Las rosas"], c: 0 },
      { p: "¿Quién trajo a las otras nubes?", o: ["Silbo, el viento", "La niña Sol"], c: 0 },
      { p: "¿Qué aprendió Nino?", o: ["Que ayudando juntos se logra más", "Que es mejor hacer todo solo"], c: 0 }
    ],
    titulo: "Nino, la nube que aprendió a llover",
    escenas: [
      ["☁️", "Muy arriba, en el cielo azul, vivía Nino, una nube pequeñita y blanca. Le encantaba jugar a cambiar de forma. A veces parecía un conejo, a veces un barco, y otras veces un helado gigante."],
      ["🌬️", "Un día, el viento Silbo lo llevó de paseo. «Sujétate bien», dijo riendo. Volaron sobre montañas, ríos y casitas con techos rojos. Desde arriba, todo se veía chiquito como un juguete."],
      ["🌻", "De pronto, Nino vio un huerto muy seco. Los girasoles tenían la cabeza agachada. Una niña llamada Sol los miraba preocupada, con su regadera vacía. «Mis flores tienen sed», suspiró."],
      ["💧", "Nino quiso ayudar. Apretó sus cachetes, sopló y se sacudió, pero solo cayó una gotita. ¡Plic! Era muy poca agua para tantas flores. Nino se puso triste.", { p: "¿Qué crees que necesita Nino para llover más?", o: ["Más amigas nubes", "Unos zapatos"], c: 0 }],
      ["⛅", "«No tienes que hacerlo solo», le dijo Silbo. Entonces el viento sopló y trajo a otras nubes. Todas se abrazaron muy fuerte, hasta formar una nube grande, grande, de color gris."],
      ["🌧️", "¡Plic, plac, plic, plac! Empezó a llover sobre el huerto. Los girasoles levantaron la cabeza y la tierra bebió el agua. Sol saltaba feliz en los charcos. «¡Gracias, nubecitas!», gritó."],
      ["🌈", "Cuando la lluvia terminó, salió el sol y apareció un arcoíris. Nino volvió a ser una nube pequeña, con una sonrisa enorme. Había aprendido que, cuando ayudamos juntos, podemos lograr cosas grandes. Colorín colorado, este cuento se ha acabado."]
    ]
  }];

  let CUENTO;

  let caja, escena = 0, leyendo = false, turno = 0;

  const css = `
  #cuentos{position:fixed;inset:0;z-index:99999;background:#14213d;color:#fff;display:flex;flex-direction:column;
    overflow-y:auto;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px calc(env(safe-area-inset-bottom,0px) + 12px);font-family:system-ui,sans-serif;box-sizing:border-box}
  #cuentos>button{flex:0 0 auto}
  #cuentos header{position:relative;text-align:center;padding:0 40px}
  #cuentos h2{margin:0;font:400 1.6rem/1.2 'Chewy',cursive;color:#ffd166}
  #cuentos #cX{position:absolute;right:0;top:0;padding:4px 10px}
  #cuentos .dibujo{position:relative;flex:0 1 auto;width:100%;aspect-ratio:4/5;max-height:56vh;margin:8px 0;border-radius:18px;overflow:hidden;background:#27406b}
  #cuentos .dibujo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}
  #cuentos .dibujo img.ver{opacity:1}
  #cuentos .texto{text-align:center;font-size:1.2rem;line-height:1.5;flex:1;min-height:60px;overflow:auto}
  #cuentos .opciones{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap;justify-content:center;text-align:center}
  #cuentos .opciones strong{width:100%}
  #cuentos button{border:0;border-radius:12px;padding:8px 10px;font-size:.95rem;background:#ffd166;color:#14213d;font-weight:700}
  #cuentos nav{display:flex;gap:8px;margin-top:8px}
  #cuentos nav button{flex:1}`;

  function callar() { turno++; if (window.speechSynthesis) speechSynthesis.cancel(); }

  // Voz de Rocky: la misma función hablar() de voz.js.
  // Con un cuento abierto, lo demás que quiera hablar (datos curiosos, etc.) se ignora.
  const vozRocky = hablar;
  hablar = function (texto, despues) { if (!window.cuentoAbierto) vozRocky(texto, despues); };

  const ULTIMA = () => CUENTO.escenas.length - 1;
  const $ = q => caja.querySelector(q);

  // Rocky dice algo y, al terminar, sigue con lo que venga
  function decir(texto, fin) {
    callar();
    const mio = turno;
    velocidadVoz = 0.9; // velocidad del cuento (1 = normal, menor = más lento)
    vozRocky(texto.replace(/[«»]/g, ""), () => { if (mio === turno && caja && fin) fin(); });
    velocidadVoz = 1;
  }

  function leer() {
    const preg = CUENTO.escenas[escena][2];
    const titulo = escena === 0 ? CUENTO.titulo + ". " : "";
    decir(titulo + CUENTO.escenas[escena][1], () => {
      if (preg) decir("Ahora respóndeme algo, si has estado atento. " + preg.p); // espera la respuesta
      else seguir();
    });
  }

  function seguir() {
    if (escena < ULTIMA()) { escena++; pintar(); if (leyendo) leer(); }
    else repaso(0);
  }

  function boton() { $("#cPlay").textContent = leyendo ? "⏸ Pausa" : "▶ Escuchar"; }

  // Alternativas centradas, en orden al azar
  function alternativas(preg, acierto) {
    const orden = preg.o.map((t, i) => [t, i]).sort(() => Math.random() - 0.5);
    let listo = false;
    orden.forEach(([t, i]) => {
      const b = document.createElement("button");
      b.textContent = t;
      b.onclick = () => {
        if (listo) return;
        if (i !== preg.c) { b.style.opacity = 0.4; decir("Casi. Piensa otra vez."); return; }
        listo = true;
        b.style.background = "#80ed99";
        decir("¡Muy bien!", acierto);
      };
      $(".opciones").append(b);
    });
  }

  function mostrarImagen() {
    $(".dibujo").querySelectorAll("img").forEach((img, i) => img.classList.toggle("ver", i === escena));
  }

  function pintar() {
    const [, texto, preg] = CUENTO.escenas[escena];
    mostrarImagen();
    $(".texto").textContent = texto;
    $(".opciones").replaceChildren();
    if (preg) {
      const q = document.createElement("strong");
      q.textContent = preg.p;
      $(".opciones").append(q);
      alternativas(preg, seguir);
    }
    $("nav").style.display = "";
    boton();
  }

  // Preguntas al terminar el cuento
  function repaso(n) {
    $("nav").style.display = "none";
    $(".opciones").replaceChildren();
    const preg = CUENTO.preguntas[n];
    if (!preg) {
      const fin = "¡Excelente! Escuchaste con mucha atención. " + CUENTO.titulo + " ha terminado.";
      $(".texto").textContent = fin;
      [["🔁 Escuchar otra vez", () => abrirCuento(CUENTO)], ["📚 Otro cuento", lista]].forEach(([t, f]) => {
        const b = document.createElement("button");
        b.textContent = t; b.onclick = f;
        $(".opciones").append(b);
      });
      decir(fin);
      return;
    }
    $(".texto").textContent = "Pregunta " + (n + 1) + " de " + CUENTO.preguntas.length + ": " + preg.p;
    alternativas(preg, () => repaso(n + 1));
    decir((n === 0 ? "Ahora veamos si estuviste atento. " : "") + preg.p);
  }

  function mover(paso) {
    callar();
    if (paso > 0 && escena === ULTIMA()) return repaso(0);
    escena = Math.max(0, Math.min(ULTIMA(), escena + paso));
    pintar();
    if (leyendo) leer();
  }

  function cerrar() {
    callar(); leyendo = false;
    caja.remove(); caja = null;
    window.cuentoAbierto = false;
  }

  window.abrirCuentos = function () {
    if (caja) return;
    try { window.musica.detener(); } catch (e) {}
    window.cuentoAbierto = true;
    caja = document.createElement("div");
    caja.id = "cuentos";
    document.body.append(caja);
    lista();
  };

  // Pantalla para elegir el cuento
  function lista() {
    callar(); leyendo = false;
    caja.innerHTML = `<header><h2>Cuentos con Rocky</h2><button id="cX" aria-label="Cerrar">✕</button></header>`;
    caja.querySelector("#cX").onclick = cerrar;
    const portada = new Image();
    portada.src = "cuentos/portada.jpg";
    portada.alt = "Rocky leyendo un cuento";
    portada.onerror = () => portada.remove();
    portada.style.cssText = "width:100%;max-height:52vh;min-height:0;object-fit:cover;border-radius:18px;margin-top:10px";
    caja.append(portada);
    CUENTOS.forEach(c => {
      const b = document.createElement("button");
      b.textContent = c.escenas[0][0] + " " + c.titulo;
      b.style.marginTop = "14px";
      b.onclick = () => abrirCuento(c);
      caja.append(b);
    });
  }

  function abrirCuento(c) {
    CUENTO = c; callar(); escena = 0; leyendo = false;
    caja.innerHTML = `<header><h2>${CUENTO.titulo}</h2><button id="cX" aria-label="Cerrar">✕</button></header>
      <div class="dibujo"></div><div class="texto"></div><div class="opciones"></div>
      <nav><button id="cAtras">⏮ Atrás</button><button id="cPlay"></button><button id="cSig">Siguiente ⏭</button></nav>`;
    CUENTO.escenas.forEach((_, i) => {
      const img = new Image();
      img.alt = "Escena " + (i + 1);
      img.onerror = () => { img.style.display = "none"; };
      img.src = "cuentos/" + CUENTO.id + "-" + (i + 1) + ".jpg";
      caja.querySelector(".dibujo").append(img);
    });
    caja.offsetWidth; // para que la primera imagen también aparezca suavemente
    caja.querySelector("#cX").onclick = lista;
    caja.querySelector("#cAtras").onclick = () => mover(-1);
    caja.querySelector("#cSig").onclick = () => mover(1);
    caja.querySelector("#cPlay").onclick = () => {
      leyendo = !leyendo; boton();
      if (leyendo) leer(); else callar();
    };
    pintar();
  };

  // Con un cuento abierto, Rocky solo atiende "salir" o "cerrar"
  const oyoSinCuentos = oyo;
  oyo = function (texto) {
    if (!window.cuentoAbierto) return oyoSinCuentos(texto);
    if (/^\s*(salir|cerrar)\s*$/i.test(texto)) cerrar();
  };

  // Tampoco ronca, ni se duerme, ni muestra el reloj de noche
  const roncar = empezarRonquido;
  empezarRonquido = function () { if (!window.cuentoAbierto) roncar(); };
  setInterval(() => {
    if (!window.cuentoAbierto) return;
    try { if (["aburrido", "sueno", "dormir"].includes(emo)) set("neutral"); } catch (e) {}
    try { pararRonquido(); } catch (e) {}
    try { if (window.relojNoche.activo()) window.relojNoche.cerrar(); } catch (e) {}
  }, 1000);

  function iniciar() {
    const f = document.createElement("link");
    f.rel = "stylesheet"; f.href = "https://fonts.googleapis.com/css2?family=Chewy&display=swap";
    document.head.append(f);
    const s = document.createElement("style"); s.textContent = css; document.head.append(s);
    if (window.panel && window.panel.agregar) window.panel.agregar("Relax", "📖 cuentos", window.abrirCuentos);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar);
  else iniciar();
})();
