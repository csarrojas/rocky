// ===== EXTRAS DE LAS SALAS (Damas, Ajedrez y Ludo): quién está en la sala, chat y animación del ganador =====
// Se carga ANTES de damas.js, ajedrez.js y ludo.js. No necesita cambios en Supabase.
(() => {
const P = ":is(#damas-juego,#ajedrez-juego,#ludo)";
const estilo = document.createElement("style");
estilo.textContent = `
  ${P} .sx-gente { margin: 0 0 10px; font-size: 15px; color: #9fe8b8; }
  ${P} .sx-chat { max-width: 420px; margin: 12px auto 0; }
  ${P} .sx-chat button { margin: 0; background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; padding: 10px 16px; font-size: 16px; }
  ${P} .sx-caja { margin-top: 8px; padding: 10px; background: #0a1624; border: 1px solid #1d3a52; border-radius: 14px; }
  ${P} .sx-lista { height: 130px; overflow-y: auto; text-align: left; font-size: 15px; overflow-wrap: anywhere; }
  ${P} .sx-fila { display: flex; gap: 6px; margin-top: 8px; }
  ${P} .sx-chat input { flex: 1; min-width: 0; width: auto; margin: 0; padding: 10px; text-align: left; background: #0f2a3d; color: #e8fbff; border: 1px solid #1d3a52; border-radius: 14px; font-size: 16px; }
  ${P} [hidden] { display: none !important; }
  .sx-toast { position: fixed; top: 12px; left: 50%; transform: translateX(-50%); z-index: 70; width: max-content; max-width: 90vw; padding: 12px 18px; border-radius: 16px; background: #145c38; color: #fff; border: 1px solid #7dffb0; font: 700 17px system-ui, sans-serif; }
  .sx-final { position: fixed; inset: 0; z-index: 80; display: flex; align-items: center; justify-content: center; overflow: hidden; background: rgba(0,0,0,.72); font-family: system-ui, sans-serif; text-align: center; }
  .sx-cartel { position: relative; z-index: 1; margin: 16px; padding: 26px 22px; border-radius: 24px; background: #12314b; border: 3px solid #ffd45c; color: #fff; animation: sx-salta .6s cubic-bezier(.2,1.6,.4,1) both; }
  .sx-cartel div:first-child { font-size: 64px; }
  .sx-cartel h2 { margin: 6px 0; font-size: 30px; color: #ffd45c; }
  .sx-final i { position: absolute; top: -20px; width: 10px; height: 16px; animation: sx-cae 2.8s linear infinite; }
  @keyframes sx-salta { from { transform: scale(.2); opacity: 0; } }
  @keyframes sx-cae { to { transform: translateY(110vh) rotate(720deg); } }
`;
document.head.appendChild(estilo);

const crear = (tag, clase, texto) => {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  if (texto) el.textContent = texto; // textContent: lo que escriban nunca se ejecuta como código
  return el;
};

// Cada juego pide sus propios extras
window.salaExtras = () => {
  let canal = null, yo = "", presentes = null, mensajes = [], sinLeer = 0, abierto = false;
  let final = null, celebrado = null, toast = null, relojToast;

  const gente = crear("p", "sx-gente");
  const chat = crear("div", "sx-chat"), boton = crear("button"), caja = crear("div", "sx-caja");
  const lista = crear("div", "sx-lista"), fila = crear("div", "sx-fila");
  const entrada = crear("input"), enviar = crear("button", "", "Enviar");
  entrada.maxLength = 200; entrada.placeholder = "Escribe un mensaje"; entrada.autocomplete = "off";
  fila.append(entrada, enviar); caja.append(lista, fila); chat.append(boton, caja);

  function pintar() {
    caja.hidden = !abierto;
    boton.textContent = abierto ? "💬 Cerrar chat" : "💬 Chat" + (sinLeer ? " (" + sinLeer + ")" : "");
    lista.textContent = "";
    mensajes.forEach(m => lista.appendChild(crear("div", "", m)));
    lista.scrollTop = lista.scrollHeight;
    const otros = (presentes || []).filter(n => n !== yo);
    gente.textContent = otros.length ? "🟢 En la sala: tú y " + otros.join(", ") : "⏳ Todavía no hay nadie más en la sala";
  }
  function agregar(texto) {
    mensajes.push(texto);
    if (mensajes.length > 50) mensajes.shift();
  }
  function avisar(texto) {
    toast?.remove(); clearTimeout(relojToast);
    toast = crear("div", "sx-toast", texto);
    document.body.appendChild(toast);
    relojToast = setTimeout(() => toast.remove(), 4000);
  }
  async function mandar() {
    const texto = entrada.value.trim();
    if (!texto || !canal) return;
    entrada.value = "";
    const res = await canal.send({ type: "broadcast", event: "chat", payload: { quien: yo, texto } });
    agregar(res === "ok" ? "Tú: " + texto : "No se envió el mensaje, revisa tu internet.");
    pintar();
  }
  boton.onclick = () => { abierto = !abierto; if (abierto) sinLeer = 0; pintar(); };
  enviar.onclick = mandar;
  entrada.addEventListener("keydown", e => { if (e.key === "Enter") mandar(); });

  function salir() {
    canal = null; presentes = null; mensajes = []; sinLeer = 0; abierto = false;
    entrada.value = "";
    toast?.remove();
  }

  return {
    salir,
    // antes de subscribe(): escucha mensajes y quién entra o sale
    escuchar(nuevoCanal, miNombre) {
      salir();
      canal = nuevoCanal; yo = miNombre;
      const este = canal;
      este.on("broadcast", { event: "chat" }, ev => {
        const d = ev.payload;
        if (canal !== este || typeof d?.texto !== "string") return;
        agregar(String(d.quien).slice(0, 20) + ": " + d.texto.slice(0, 200));
        if (!abierto || !chat.isConnected) sinLeer++;
        pintar();
      });
      este.on("presence", { event: "sync" }, () => {
        if (canal !== este) return;
        const ahora = [...new Set(Object.values(este.presenceState()).flat().map(x => x.nombre))];
        if (presentes) {
          ahora.filter(n => n !== yo && !presentes.includes(n)).forEach(n => avisar("👋 " + n + " entró a la sala"));
          presentes.filter(n => n !== yo && !ahora.includes(n)).forEach(n => avisar(n + " salió de la sala"));
        }
        presentes = ahora;
        pintar();
      });
    },
    // cuando subscribe() responde "SUBSCRIBED"
    anunciar() { canal?.track({ nombre: yo }); },
    // pone el indicador y el chat en la pantalla del juego
    montar(arriba, abajo, enSala) {
      if (!arriba || !abajo) return;
      if (gente.parentNode !== arriba) arriba.appendChild(gente);
      if (chat.parentNode !== abajo) abajo.appendChild(chat);
      arriba.hidden = abajo.hidden = !enSala;
      pintar();
    },
    // titulo = null mientras se juega; un texto cuando termina la partida
    fin(panel, titulo, icono = "🏆") {
      if (!titulo) { final?.remove(); celebrado = null; return; }
      if (titulo === celebrado) return;
      celebrado = titulo;
      final?.remove();
      final = crear("div", "sx-final");
      const cartel = crear("div", "sx-cartel");
      cartel.append(crear("div", "", icono), crear("h2", "", titulo), crear("small", "", "Toca para cerrar"));
      if (icono === "🏆") for (let k = 0; k < 60; k++) {
        const papel = crear("i");
        papel.style.cssText = "left:" + Math.random() * 100 + "%;animation-delay:" + Math.random() * 2.5 + "s;background:" +
          ["#e53935", "#2eab4f", "#f9b915", "#1e88e5", "#fff"][k % 5];
        final.appendChild(papel);
      }
      final.appendChild(cartel);
      const este = final;
      este.onclick = () => este.remove();
      setTimeout(() => este.remove(), 8000);
      panel.appendChild(este);
    },
  };
};
})();
