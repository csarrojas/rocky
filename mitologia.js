// Mitología para Rocky: dioses, héroes, relatos y trivia (versiones para toda la familia).
// Panel ⚙ (Mitología) o voz: "abre mitología". Por voz: "salir".
(() => {
const M = {
griega: { titulo: "🏛️ Griega",
  dioses: [
    ["⚡ Zeus", "Rey de los dioses del Olimpo y señor del cielo. Su arma es el rayo y su ave, el águila."],
    ["🦉 Atenea", "Diosa de la sabiduría y la estrategia. La acompaña una lechuza y protege la ciudad de Atenas."],
    ["🔱 Poseidón", "Dios del mar y de los terremotos. Lleva un tridente y creó el primer caballo."],
    ["☀️ Apolo", "Dios de la música, la poesía y la luz. Toca la lira."],
    ["🏹 Artemisa", "Diosa de la caza y la luna, hermana gemela de Apolo. Protege a los animales."],
    ["🦁 Heracles", "El héroe de la fuerza. Los romanos lo llamaron Hércules. Superó doce trabajos muy difíciles."]
  ],
  relatos: [
    ["Perseo y Medusa", ["El joven Perseo recibió un reto que parecía imposible: vencer a Medusa, que tenía serpientes por cabellos y convertía en piedra a quien la mirara.",
      "Los dioses lo ayudaron. Atenea le dio un escudo brillante como un espejo, y Hermes, unas sandalias para volar.",
      "Perseo no miró a Medusa de frente: se guió por su reflejo en el escudo y así la venció. De regreso, salvó a la princesa Andrómeda de un monstruo marino, y se casaron."]],
    ["Teseo y el laberinto", ["En la isla de Creta había un laberinto del que nadie salía. Dentro vivía el Minotauro, mitad hombre y mitad toro.",
      "El valiente Teseo decidió entrar. La princesa Ariadna le dio un ovillo de hilo y le pidió que atara un extremo en la puerta.",
      "Teseo venció al Minotauro y, siguiendo el hilo, encontró el camino de regreso. A veces una buena idea vale tanto como la fuerza."]],
    ["Ícaro y sus alas", ["Dédalo y su hijo Ícaro estaban atrapados en Creta. Para escapar, Dédalo fabricó dos pares de alas con plumas y cera.",
      "Antes de salir le advirtió: no vueles muy bajo, porque el mar mojará las plumas, ni muy alto, porque el sol derretirá la cera.",
      "Ícaro, feliz de volar, subió demasiado. La cera se derritió y cayó al mar, que desde entonces se llama Icario. El mito invita a disfrutar sin olvidar la prudencia."]]
  ] },
egipcia: { titulo: "𓂀 Egipcia",
  dioses: [
    ["☀️ Ra", "Dios del sol. Cruza el cielo en una barca y suele tener cabeza de halcón."],
    ["👑 Osiris", "Rey del mundo de los muertos y señor de la vida que renace. Su piel se pinta de verde."],
    ["✨ Isis", "Gran maga y madre protectora. Lleva un trono sobre la cabeza."],
    ["🦅 Horus", "Hijo de Isis y Osiris, con cabeza de halcón. Protegía a los faraones."],
    ["🐺 Anubis", "Con cabeza de chacal, cuida las momias y las tumbas."],
    ["🐱 Bastet", "Diosa con cabeza de gata, protectora del hogar y la alegría."]
  ],
  relatos: [
    ["Isis y Osiris", ["Osiris gobernaba Egipto con justicia y enseñó a su pueblo a sembrar. Su hermano Set, lleno de envidia, le tendió una trampa y lo encerró en un cofre que arrojó al Nilo.",
      "La reina Isis no se rindió. Buscó a su esposo por tierras lejanas y, con su magia, logró devolverle la vida.",
      "Osiris pasó a reinar en el mundo de los muertos, e Isis crió en secreto a su hijo Horus, que un día reclamaría el trono."]],
    ["Horus contra Set", ["Cuando Horus creció, decidió recuperar el reino de su padre. Set no quería entregarlo, y lucharon durante muchos años.",
      "En una batalla Horus perdió un ojo, y el dios Thot lo sanó. Desde entonces el Ojo de Horus es un símbolo de protección.",
      "Al final los dioses dieron la razón a Horus, y por eso cada faraón se consideraba su representante en la tierra."]],
    ["El viaje nocturno de Ra", ["Cada día Ra cruzaba el cielo en su barca, llevando luz a Egipto. Al atardecer entraba en el mundo de la noche.",
      "Allí lo esperaba Apofis, una serpiente gigante que quería detener la barca para que el sol no volviera.",
      "Ra y sus compañeros la vencían cada noche, y por la mañana el sol salía de nuevo. Así explicaban los egipcios el amanecer."]]
  ] }
};
// [pregunta, opciones, índice correcto]
const TRIVIA = [
  ["¿Quién lanza el rayo?", ["Zeus", "Apolo", "Osiris"], 0],
  ["¿Qué dios egipcio tiene cabeza de chacal?", ["Horus", "Anubis", "Ra"], 1],
  ["¿Qué usó Teseo para salir del laberinto?", ["Un mapa", "Unas alas", "Un hilo"], 2],
  ["¿Quién buscó a Osiris?", ["Isis", "Bastet", "Atenea"], 0],
  ["¿Qué ave acompaña a Atenea?", ["El águila", "La lechuza", "El halcón"], 1],
  ["¿Qué derritió las alas de Ícaro?", ["El fuego", "El rayo", "El sol"], 2],
  ["¿Qué serpiente atacaba la barca de Ra?", ["Apofis", "Medusa", "Set"], 0],
  ["¿Quién es la diosa gata?", ["Isis", "Bastet", "Artemisa"], 1]
];
const MAS = {
  zeus: "De bebé, su madre Rea lo escondió para salvarlo de su padre Cronos. Ya adulto, liberó a sus hermanos y ganó la guerra contra los titanes. Después se repartieron el mundo: el cielo fue para él. Desde el monte Olimpo cuida las promesas y la hospitalidad. Su árbol es el roble.",
  atenea: "Según el mito, nació de la cabeza de Zeus, ya adulta y con armadura. Compitió con Poseidón por una ciudad: ella regaló un olivo y la gente la eligió. Ayudó a héroes como Perseo y Odiseo, y enseñó el arte de tejer.",
  poseidon: "Es hermano de Zeus y de Hades, y en el reparto del mundo le tocó el mar. Vive en un palacio bajo las aguas y recorre las olas en un carro tirado por caballos marinos. Cuando se enoja desata tormentas; cuando está contento, el mar queda en calma.",
  apolo: "Nació en la isla de Delos. En su santuario de Delfos, una sacerdotisa llamada la Pitia daba respuestas misteriosas a quienes preguntaban por el futuro. También se le relaciona con la medicina. Su árbol es el laurel, con el que se coronaba a los ganadores.",
  artemisa: "Recorre los bosques con su arco de plata, acompañada de ciervos, perros de caza y un grupo de ninfas. Valora mucho su libertad. En la ciudad de Éfeso le levantaron un templo tan grande que fue una de las siete maravillas del mundo antiguo.",
  heracles: "Hijo de Zeus y de Alcmena, ya de bebé atrapó dos serpientes en su cuna. Entre sus doce trabajos venció al león de Nemea, cuya piel usó como capa, y a la Hidra de muchas cabezas, y limpió unos enormes establos desviando dos ríos.",
  ra: "Los egipcios creían que de él dependía la vida. Lleva sobre la cabeza un disco solar rodeado por una cobra. Por la mañana podía aparecer como un escarabajo, Jepri, y al atardecer como un anciano, Atum. Con el tiempo se unió al dios Amón como Amón-Ra.",
  osiris: "Se le representa como una momia con una corona blanca adornada con plumas, y sostiene un cayado y un látigo, símbolos del rey. En el juicio de los muertos se pesaba el corazón contra la pluma de la verdad, y él presidía la sala. También se le asocia con las cosechas.",
  isis: "Su ingenio y su magia eran famosos: según un mito, logró conocer el nombre secreto de Ra, que le daba gran poder. Se la representa a veces con alas extendidas para proteger. Su culto viajó más allá de Egipto y llegó hasta Roma.",
  horus: "Sus ojos se asociaban con el Sol y la Luna. De niño vivió escondido en los pantanos del Nilo mientras su madre lo cuidaba. Ya grande, luchó por el trono. Lleva la doble corona, que representa la unión del Alto y el Bajo Egipto.",
  anubis: "Según los egipcios, enseñó a preparar las momias, y los sacerdotes usaban máscaras con su forma. Acompañaba a los difuntos hasta la sala del juicio y cuidaba la balanza donde se pesaba el corazón. Su color negro recordaba la tierra fértil del Nilo.",
  bastet: "En tiempos antiguos tenía cabeza de leona y era una fiera protectora; luego se volvió la amable diosa gata. Le gustaban la música y la danza, y a veces lleva un sistro, una especie de sonajero. Su ciudad, Bubastis, celebraba una fiesta muy alegre."
};
let panel = null, turno = 0;
const $ = s => panel.querySelector(s);

// Lee párrafo por párrafo; callar() detiene la lectura
function callar() { turno++; try { speechSynthesis.cancel(); } catch (e) {} }
function narrar(partes) {
  callar();
  const mio = turno;
  const seguir = i => {
    if (mio !== turno || i >= partes.length || typeof hablar !== "function") return;
    hablar(partes[i], () => seguir(i + 1));
  };
  seguir(0);
}

function pantalla(titulo, textos, botones) {
  const c = $("#mi-cuerpo");
  c.innerHTML = "<h3></h3>";
  c.firstChild.textContent = titulo;
  textos.forEach(t => { const p = document.createElement("p"); p.textContent = t; c.appendChild(p); });
  botones.forEach(([texto, f]) => {
    const b = document.createElement("button");
    b.textContent = texto; b.onclick = () => f(b); c.appendChild(b);
  });
  panel.scrollTop = 0;
}

function inicio() {
  callar();
  pantalla("📜 Mitología", ["Elige por dónde empezar."], [
    [M.griega.titulo, () => cultura("griega")], [M.egipcia.titulo, () => cultura("egipcia")],
    ["🎯 Trivia: Grecia y Egipto", () => trivia([...TRIVIA].sort(() => Math.random() - .5), 0, 0)], ["Salir", cerrar]]);
}

function cultura(k) {
  callar();
  const m = M[k];
  pantalla(m.titulo, ["Dioses y héroes, y abajo los relatos."], [
    ...m.dioses.map(([n, d]) => [n, () => personaje(k, n, d)]),
    ...m.relatos.map(([n, p]) => ["📖 " + n, () => {
      pantalla(n, p, [["🔊 Escuchar otra vez", () => narrar(p)], ["⏹ Detener", callar], ["⬅ Volver", () => cultura(k)]]);
      narrar(p);
    }]),
    ["⬅ Inicio", inicio]]);
}

// Ficha de un personaje, con su imagen (mito-nombre.jpg) si existe
function personaje(k, n, d) {
  const clave = n.split(" ").pop().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const textos = [d, MAS[clave]];
  pantalla(n, textos, [["🔊 Escuchar otra vez", () => narrar(textos)], ["⏹ Detener", callar], ["⬅ Volver", () => cultura(k)]]);
  const img = new Image();
  img.alt = n;
  img.style.cssText = "display:block;width:100%;max-width:320px;margin:0 auto;border-radius:18px;border:2px solid #c9a227";
  img.onerror = () => img.remove();
  img.src = "mito/" + clave + ".jpg";
  $("#mi-cuerpo h3").after(img);
  narrar(textos);
}

function trivia(lista, i, aciertos) {
  callar();
  if (i >= lista.length) {
    const fin = "Acertaste " + aciertos + " de " + lista.length + ".";
    pantalla("🏆 Fin de la trivia", [fin], [["Jugar otra vez", () => trivia([...TRIVIA].sort(() => Math.random() - .5), 0, 0)], ["⬅ Inicio", inicio]]);
    return narrar([fin]);
  }
  const [preg, ops, ok] = lista[i];
  let listo = false;
  pantalla("Pregunta " + (i + 1) + " de " + lista.length, [preg], ops.map((o, n) => [o, b => {
    if (listo) return;
    listo = true;
    const bien = n === ok;
    b.textContent = (bien ? "✅ " : "❌ ") + o;
    narrar([bien ? "¡Correcto!" : "La respuesta es " + ops[ok] + "."]);
    const s = document.createElement("button");
    s.textContent = "Siguiente ➡";
    s.onclick = () => trivia(lista, i + 1, aciertos + (bien ? 1 : 0));
    const p = document.createElement("p");
    p.textContent = bien ? "¡Correcto!" : "Era: " + ops[ok];
    $("#mi-cuerpo").append(p, s);
  }]));
  narrar([preg]);
}

function abrir() {
  if (panel) return;
  if (["examen-on", "bj-on", "ah-on", "sd-on", "aj-on", "ga-on", "reto-on"].some(x => document.body.classList.contains(x))) return;
  panel = document.createElement("div");
  panel.id = "mito";
  panel.innerHTML = `<style>
    #mito{position:fixed;inset:0;z-index:40;overflow:auto;padding:16px;box-sizing:border-box;background:#0b0a14;color:#f5ead0;text-align:center;font-family:system-ui,sans-serif}
    #mito button{display:block;width:100%;max-width:420px;margin:8px auto;padding:12px;background:#2a1f3d;color:#f5ead0;border:1px solid #c9a227;border-radius:14px;font-size:16px}
    #mito p{max-width:460px;margin:10px auto;line-height:1.55;font-size:17px}
  </style><div id="mi-cuerpo"></div>`;
  ["click","pointerdown","pointerup","pointermove","touchstart","touchmove","touchend"]
    .forEach(ev => panel.addEventListener(ev, e => e.stopPropagation()));
  document.body.appendChild(panel);
  inicio();
}
function cerrar() { callar(); panel?.remove(); panel = null; }

const oyoSinMito = oyo;
oyo = function (texto) {
  const t = texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  if (panel) {
    // mientras Rocky lee, no reacciona a su propia voz
    let ocupado = false;
    try { ocupado = hablando || Date.now() < sonandoHasta; } catch (e) {}
    if (!ocupado && /\b(salir|cerrar|terminar)\b/.test(t)) cerrar();
    return;
  }
  if (/\b(abre|abrir|vamos a|quiero)\b.*\bmitologia\b/.test(t)) return abrir();
  oyoSinMito(texto);
};

const btn = document.createElement("button");
btn.textContent = "📜 mitología";
btn.dataset.cat = "Mitología";
btn.onclick = e => { e.stopPropagation(); abrir(); };
bar.appendChild(btn);
})();
