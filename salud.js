// Salud para Rocky: ejercicio guiado, agua y pausas activas.
// Panel ⚙ (Salud) o voz: "abre salud". Por voz: "salir". Los avisos funcionan con Rocky abierto.
(() => {
const RUTINAS = {
  principiante: ["🌱 Principiante", [
    ["Marcha en tu sitio","Levanta las rodillas a tu ritmo."],["Círculos de hombros","Hacia atrás, despacio."],
    ["Sentarse y pararse","Usa una silla firme."],["Flexiones en la pared","Manos a la altura del pecho."],
    ["Elevar talones","Sujétate de algo estable."],["Estirar los brazos","Cruza un brazo frente al pecho, sin forzar; luego el otro."]]],
  intermedio: ["🔥 Intermedio", [
    ["Trote suave en tu sitio","Aterriza con suavidad."],["Sentadillas","Espalda recta, cadera atrás."],
    ["Flexiones inclinadas","Apoya las manos en una mesa firme."],["Zancadas alternadas","Pasos cortos y controlados."],
    ["Puente de cadera","Acostado, sube la cadera."],["Plancha con rodillas","Aprieta el abdomen y respira."]]],
  mayor: ["🌼 Adulto mayor", [
    ["Marcha sentado","En una silla firme, sin ruedas."],["Girar los tobillos","Primero uno y luego el otro."],
    ["Abrir y cerrar las manos","Con calma."],["Extender las rodillas","Sentado, una pierna a la vez."],
    ["Hombros arriba y abajo","Suelta la tensión."],["Respiración profunda","Toma aire por la nariz y suéltalo lento."],["Equilibrio en un pie","Sujétate de una silla firme y cambia de pie."]]],
  pausa: ["🧘 Pausa activa", [
    ["Mira lejos","Descansa la vista mirando un punto distante."],["Estira el cuello","Inclina la cabeza a cada lado, sin forzar."],
    ["Ponte de pie","Estira los brazos hacia arriba."],["Camina un poco","Unos pasos por donde estés."]]]
};
const AVISO = "Si tienes una enfermedad, lesión o embarazo, consulta antes a tu médico. Detente si sientes dolor, mareo o falta de aire.";
const CLAVE = "rockySalud";
const hoy = () => new Date().toDateString();
let datos = { dia: hoy(), vasos: 0, meta: 8, agua: 0, pausa: 0, rutinas: [] };
try { datos = { ...datos, ...JSON.parse(localStorage.getItem(CLAVE)) }; } catch (e) {}
const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) {} };
function diaNuevo() { if (datos.dia !== hoy()) { datos.dia = hoy(); datos.vasos = 0; guardar(); } }

const VASO = '<svg viewBox="0 0 24 30" width="28" height="35" style="vertical-align:middle;margin:2px" aria-label="vaso con agua"><path d="M4 11h16l-2 16H6z" fill="#4fc3f7"/><path d="M2 2h20l-3 26H5z" fill="none" stroke="#e9fff4" stroke-width="2" stroke-linejoin="round"/></svg>';
let panel = null, reloj = null, candado = null;
const slug = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ /g, "-");
// Imagen de la carpeta "salud"; si todavía no existe, no se muestra
function foto(nombre) {
  const img = new Image();
  img.className = "foto"; img.alt = "";
  img.onerror = () => img.remove();
  img.src = "salud/" + slug(nombre) + ".jpg";
  return img;
}
const decir = t => { if (typeof hablar === "function") hablar(t); };

function parar() {
  clearInterval(reloj); reloj = null;
  candado?.release().catch(() => {}); candado = null;
  try { speechSynthesis.cancel(); } catch (e) {}
}

function pantalla(titulo, textos, botones) {
  if (!panel) {
    panel = document.createElement("div");
    panel.id = "salud";
    ["click","pointerdown","pointerup","pointermove","touchstart","touchmove","touchend"]
      .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
    document.body.appendChild(panel);
    document.body.classList.add("salud-on");
  }
  panel.className = "";
  panel.innerHTML = "<h3></h3>";
  panel.firstChild.textContent = titulo;
  const ps = textos.map(t => { const p = document.createElement("p"); p.textContent = t; panel.appendChild(p); return p; });
  botones.forEach(([texto, f]) => {
    const b = document.createElement("button");
    b.textContent = texto; b.onclick = () => f(b); panel.appendChild(b);
  });
  return ps;
}

function inicio() {
  parar(); diaNuevo(); ultimoToque = Date.now();
  const semana = datos.rutinas.filter(t => Date.now() - t < 7 * 86400000).length;
  pantalla("💚 Salud", ["Rutinas en los últimos 7 días: " + semana], [
    ["🏃\nEjercicio", niveles], ["💧\nAgua", agua], ["🧘\nPausa activa", pausas], ["🚪\nSalir", cerrar]]);
  panel.className = "menu";
  panel.querySelectorAll("button")[1].innerHTML = VASO + "\nAgua";
  panel.querySelector("h3").after(foto("salud"));
  const nota = document.createElement("small"); nota.textContent = AVISO; panel.appendChild(nota);
}

function niveles() {
  parar();
  pantalla("Elige tu nivel", ["Cada ejercicio dura 40 segundos, con 20 de descanso."],
    [...["principiante","intermedio","mayor"].map(k => [RUTINAS[k][0], () => entrenar(k)]), ["⬅ Volver", inicio]]);
    panel.querySelector("h3").after(foto("portada"));
}

function entrenar(k) {
  parar();
  const [titulo, pasos] = RUTINAS[k];
  let i = 0, descanso = true, seg = 8, pausado = false;
  const [fase, nombre, como, cuenta] = pantalla(titulo, ["", pasos[0][0], pasos[0][1], ""], [
    ["⏸ Pausar", b => { pausado = !pausado; b.textContent = pausado ? "▶ Seguir" : "⏸ Pausar"; }],
    ["⏹ Terminar", inicio]]);
  cuenta.className = "cuenta"; fase.className = "fase";
  let imagen = null;
  // tipo: "prep", "descanso" o "activo"
  const mostrar = (tipo, paso) => {
    panel.className = tipo;
    fase.textContent = tipo === "activo" ? "💪 ¡HAZLO AHORA!" : tipo === "descanso" ? "😮‍💨 DESCANSA, no te muevas todavía" : "⏳ PREPÁRATE";
    nombre.textContent = (tipo === "activo" ? "" : "Después: ") + paso[0];
    como.textContent = paso[1];
    imagen?.remove(); imagen = foto(paso[0]); nombre.after(imagen);
  };
  mostrar("prep", pasos[0]);
  cuenta.textContent = seg;
  decir("Prepárate. " + pasos[0][0] + ". " + pasos[0][1]);
  navigator.wakeLock?.request("screen").then(c => (candado = c)).catch(() => {});
  reloj = setInterval(() => {
    if (pausado || document.hidden) return;
    cuenta.textContent = --seg;
    if (seg > 0) return;
    if (descanso) {
      descanso = false; seg = 40;
      mostrar("activo", pasos[i]);
      decir("¡Vamos! " + pasos[i][0]);
    } else if (++i < pasos.length) {
      descanso = true; seg = 20;
      mostrar("descanso", pasos[i]);
      decir("Muy bien. Ahora descansa veinte segundos. Después haremos " + pasos[i][0]);
    } else {
      datos.rutinas = [...datos.rutinas, Date.now()].slice(-50); guardar();
      parar();
      pantalla("🎉 ¡Lo lograste!", ["Rutina completada."], [["⬅ Volver", inicio]]);
      return decir("¡Excelente! Completaste tu rutina.");
    }
    cuenta.textContent = seg;
  }, 1000);
}

function agua() {
  parar(); diaNuevo();
  const sumar = n => () => { datos.vasos = Math.max(0, datos.vasos + n); guardar(); agua(); };
  const [cuantos, fila] = pantalla("Agua de hoy", ["Vasos: " + datos.vasos + " de " + datos.meta, ""], [
    ["➕ Tomé un vaso", sumar(1)], ["➖ Quitar uno", sumar(-1)],
    ["Meta: " + datos.meta + " vasos (cambiar)", () => { datos.meta = datos.meta >= 10 ? 4 : datos.meta + 1; guardar(); agua(); }],
    [datos.agua ? "🔔 Recordatorio cada hora: sí" : "🔕 Recordatorio cada hora: no", () => { datos.agua = datos.agua ? 0 : Date.now() + 3600000; guardar(); agua(); }],
    ["⬅ Volver", inicio]]);
  fila.innerHTML = VASO.repeat(Math.min(datos.vasos, 20));
  cuantos.before(foto("agua"));
}

let cadaPausa = 45;
function pausas() {
  parar();
  pantalla("🧘 Pausas activas", ["Rocky puede avisarte cada " + cadaPausa + " minutos para moverte."], [
    ["Hacer una pausa ahora", () => entrenar("pausa")],
    [datos.pausa ? "🔔 Avisos: sí" : "🔕 Avisos: no", () => { datos.pausa = datos.pausa ? 0 : Date.now() + cadaPausa * 60000; guardar(); pausas(); }],
    ["⬅ Volver", inicio]]);
    panel.querySelector("h3").after(foto("pausa"));
}

function cerrar() {
  parar(); panel?.remove(); panel = null; document.body.classList.remove("salud-on");
  try { if (emo === "nerd") cara("neutral"); } catch (e) {}
}

// Avisos: esperan si Rocky está ocupado en un juego o sección
setInterval(() => {
  const ahora = Date.now();
  const tocaPausa = datos.pausa && ahora >= datos.pausa, tocaAgua = datos.agua && ahora >= datos.agua;
  if (!tocaPausa && !tocaAgua) return;
  const enUso = window.modoJuego?.activo() || panel || document.hidden || document.querySelector("#damas-juego,#ludo,#ajedrez-juego,#astro,#mito,#cam") ||
    ["examen-on","bj-on","ah-on","sd-on","ga-on","reto-on"].some(c => document.body.classList.contains(c));
  if (enUso || window.musicaAbierta || window.speechSynthesis?.speaking) return;
  if (tocaPausa) {
    datos.pausa = ahora + cadaPausa * 60000;
    pantalla("⏰ Hora de moverse", ["Llevas un rato. ¿Hacemos una pausa?"], [["Sí, vamos", () => entrenar("pausa")], ["Ahora no", cerrar]]);
    decir("Es hora de una pausa activa. ¿Nos movemos un poco?");
  } else {
    datos.agua = ahora + 3600000;
    pantalla("Un poco de agua", ["¿Tomamos un vaso?"], [["Ya lo tomé", () => { diaNuevo(); datos.vasos++; guardar(); cerrar(); }], ["Ahora no", cerrar]]);
    decir("Te recuerdo tomar un poco de agua.");
  }
  guardar();
}, 30000);

// Mientras Salud está abierta, Rocky no se duerme, no ronca y no sale el reloj de noche
let ultimoToque = Date.now();
document.addEventListener("pointerdown", () => (ultimoToque = Date.now()), true);
setInterval(() => {
  if (!panel) return;
  // sin rutina en marcha y 10 minutos sin tocar: se cierra sola
  if (!reloj && Date.now() - ultimoToque > 600000) return cerrar();
  try { if (["neutral", "aburrido", "sueno", "dormir"].includes(emo)) cara("nerd"); } catch (e) {}
  try { pararRonquido(); } catch (e) {}
  if (window.relojNoche?.activo()) window.relojNoche.cerrar();
}, 1000);

const estilo = document.createElement("style");
estilo.textContent = `
  #salud{position:fixed;inset:0;z-index:40;overflow:auto;padding:16px;box-sizing:border-box;background:linear-gradient(#0b2b22,#06140f);color:#e9fff4;text-align:center;font-family:system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;justify-content:safe center}
  #salud>*{flex-shrink:0}
  #salud h3{margin:4px;font-size:24px}
  #salud button{width:100%;max-width:360px;margin:6px;padding:13px;background:#0f3a2b;color:#e9fff4;border:1px solid #3ecf8e;border-radius:18px;font-size:16px}
  #salud.menu{flex-direction:row;flex-wrap:wrap;align-content:center}
  #salud.menu h3,#salud.menu p,#salud.menu small{width:100%}
  #salud.menu button{width:calc(50% - 16px);max-width:172px;aspect-ratio:1.25;white-space:pre-line;font-size:17px;line-height:1.9}
  #salud small{opacity:.7;max-width:420px;margin-top:8px}
  #salud img.foto{width:100%;max-width:340px;max-height:34vh;object-fit:contain;border-radius:20px;margin:8px auto}
  #salud p{max-width:460px;margin:6px auto;line-height:1.4;font-size:17px}
  #salud p.fase{font-size:22px;font-weight:700}
  #salud.descanso{background:linear-gradient(#15396b,#08172e)}
  #salud.activo{background:linear-gradient(#1c6b3f,#08281a)}
  #salud p.cuenta{font-size:84px;font-weight:700;color:#7dffb0;margin:4px}`;
document.head.appendChild(estilo);

const oyoSinSalud = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (panel) {
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
    if (!ocupado && /\b(salir|cerrar|terminar)\b/.test(t)) cerrar();
    return;
  }
  if (/\b(abre|abrir|vamos a|quiero)\b.*\b(salud|ejercicios?)\b/.test(t)) { diaNuevo(); return inicio(); }
  oyoSinSalud(texto);
};

const btn = document.createElement("button");
btn.textContent = "💚 salud";
btn.dataset.cat = "Salud";
btn.onclick = e => { e.stopPropagation(); inicio(); };
bar.appendChild(btn);
})();
