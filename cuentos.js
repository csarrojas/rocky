// cuentos.js - Cuentos ilustrados contados por Rocky (archivo independiente)
(function () {
  const CUENTO = {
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
  };

  let caja, escena = 0, leyendo = false, turno = 0;

  const css = `
  #cuentos{position:fixed;inset:0;z-index:99999;background:#14213d;color:#fff;display:flex;flex-direction:column;
    padding:calc(env(safe-area-inset-top,0px) + 12px) 14px calc(env(safe-area-inset-bottom,0px) + 12px);font-family:system-ui,sans-serif;box-sizing:border-box}
  #cuentos header{position:relative;text-align:center;padding:0 40px}
  #cuentos h2{margin:0;font:400 1.6rem/1.2 'Chewy',cursive;color:#ffd166}
  #cuentos #cX{position:absolute;right:0;top:0;padding:4px 10px}
  #cuentos .dibujo{position:relative;flex:0 1 auto;width:100%;aspect-ratio:4/5;max-height:56vh;margin:8px 0;border-radius:18px;overflow:hidden;background:#27406b}
  #cuentos .dibujo img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity 1.2s}
  #cuentos .dibujo img.ver{opacity:1}
  #cuentos .texto{font-size:1.2rem;line-height:1.5;flex:1;min-height:60px;overflow:auto}
  #cuentos .opciones{display:flex;gap:8px;margin:8px 0;flex-wrap:wrap}
  #cuentos button{border:0;border-radius:12px;padding:8px 10px;font-size:.95rem;background:#ffd166;color:#14213d;font-weight:700}
  #cuentos nav{display:flex;gap:8px;margin-top:8px}
  #cuentos nav button{flex:1}`;

  function callar() { turno++; if (window.speechSynthesis) speechSynthesis.cancel(); }

  // Voz de Rocky: la misma función hablar() de voz.js.
  // Con un cuento abierto, lo demás que quiera hablar (datos curiosos, etc.) se ignora.
  const vozRocky = hablar;
  hablar = function (texto, despues) { if (!window.cuentoAbierto) vozRocky(texto, despues); };

  function leer() {
    callar();
    const mio = turno;
       const titulo = escena === 0 ? CUENTO.titulo + ". " : "";
      velocidadVoz = 0.9; 
      vozRocky(titulo + CUENTO.escenas[escena][1].replace(/[«»]/g, ""), () => {
      if (mio !== turno || !caja) return;
      if (CUENTO.escenas[escena][2]) return; // espera la respuesta
      if (escena < CUENTO.escenas.length - 1) { escena++; pintar(); leer(); }
      else { leyendo = false; boton(); }
    });
    velocidadVoz = 1;
  }

  function boton() { caja.querySelector("#cPlay").textContent = leyendo ? "⏸ Pausa" : "▶ Escuchar"; }

  function pintar() {
    const [, texto, preg] = CUENTO.escenas[escena];
    const d = caja.querySelector(".dibujo");
    // Difuminado: todas las imágenes están apiladas y solo se ve una
    d.querySelectorAll("img").forEach((img, i) => img.classList.toggle("ver", i === escena));
    caja.querySelector(".texto").textContent = texto;
    const op = caja.querySelector(".opciones");
    op.replaceChildren();
    if (preg) {
      const q = document.createElement("strong");
      q.style.width = "100%"; q.textContent = preg.p; op.append(q);
      preg.o.forEach((t, i) => {
        const b = document.createElement("button");
        b.textContent = t;
        b.onclick = () => { q.textContent = i === preg.c ? "¡Muy bien! Toca Siguiente." : "Casi. Prueba otra vez."; };
        op.append(b);
      });
    }
    boton();
  }

  function mover(paso) {
    callar();
    escena = Math.min(CUENTO.escenas.length - 1, Math.max(0, escena + paso));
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
    callar(); escena = 0; leyendo = false;
    caja = document.createElement("div");
    caja.id = "cuentos";
    caja.innerHTML = `<header><h2>${CUENTO.titulo}</h2><button id="cX" aria-label="Cerrar">✕</button></header>
      <div class="dibujo"></div><div class="texto"></div><div class="opciones"></div>
      <nav><button id="cAtras">⏮ Atrás</button><button id="cPlay"></button><button id="cSig">Siguiente ⏭</button></nav>`;
    document.body.append(caja);
    CUENTO.escenas.forEach((_, i) => {
      const img = new Image();
      img.alt = "Escena " + (i + 1);
      img.src = "cuentos/lila-" + (i + 1) + ".jpg";
      caja.querySelector(".dibujo").append(img);
    });
    caja.offsetWidth; // para que la primera imagen también aparezca suavemente
    caja.querySelector("#cX").onclick = cerrar;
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
