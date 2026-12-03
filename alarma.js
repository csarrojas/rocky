// ===== Alarmas por voz (a una hora del día) =====
// Se carga al final, DESPUÉS de temporizador.js (usa sus campanas, su sonido y su vibración).
if (window.temporizador && window.temporizador.sonar) {
  const T = window.temporizador;
  const API = window.relojAPI;
  const CLAVE = 'rostroAlarmas';
  const dos = n => String(n).padStart(2, '0');
  const hablarSi = t => { if (typeof hablar === 'function') hablar(t); };

  const NOMBRES_DIA = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const BONITO_DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  // ---------- Guardado ----------
  let alarmas = [];       // { id, h, m, repetir: 'una' | 'diaria' | 'laborables', proxima, pospuesta }
  let ultimoId = 0;
  let pendiente = null;   // el personaje está esperando una respuesta: { tipo: 'hora' | 'quitar', hasta }

  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(alarmas)); } catch (e) {} };

  const siguiente = a => {                       // la siguiente vez que sonará una alarma que se repite
    const d = new Date(a.proxima);
    d.setDate(d.getDate() + 1);
    d.setHours(a.h, a.m, 0, 0);
    if (a.repetir === 'laborables') while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
    return d.getTime();
  };

  try {
    const g = JSON.parse(localStorage.getItem(CLAVE) || '[]');
    if (Array.isArray(g)) alarmas = g.filter(a => a && typeof a.proxima === 'number' && a.h >= 0 && a.h < 24 && a.m >= 0 && a.m < 60);
    alarmas.forEach(a => {
      ultimoId = Math.max(ultimoId, a.id || 0);
      if (a.repetir !== 'una') { let n = 0; while (a.proxima <= Date.now() - 120000 && n++ < 400) a.proxima = siguiente(a); }
    });
  } catch (e) {}

  // ---------- Entender la hora que se dice ----------
  // Devuelve { cand: [{h, m}], dia, repetir } o null si no hay una hora en la frase
  const interpretar = original => {
    let t = T.normalizar(original);
    t = t.replace(/\bde la manana\b/g, ' per_m ').replace(/\bde la madrugada\b/g, ' per_d ')
         .replace(/\bde la tarde\b/g, ' per_t ').replace(/\b(de la noche|por la noche)\b/g, ' per_n ')
         .replace(/\ba m\b|\bam\b/g, ' per_m ').replace(/\bp m\b|\bpm\b/g, ' per_t ');
    t = T.numerosACifras(t.replace(/\s+/g, ' ').trim());

    let repetir = 'una';
    const laborables = /\b(de lunes a viernes|entre semana|dias laborables|dias de semana|laborables)\b/;
    const diaria = /\b(todos los dias|cada dia|diaria|diariamente|todas las mananas|cada manana)\b/;
    if (laborables.test(t)) { repetir = 'laborables'; t = t.replace(laborables, ' '); }
    else if (diaria.test(t)) { repetir = 'diaria'; t = t.replace(diaria, ' '); }

    let dia = null;
    if (/\bpasado manana\b/.test(t)) dia = { tipo: 'pasado' };
    else if (/\bmanana\b/.test(t)) dia = { tipo: 'manana' };
    else if (/\bhoy\b/.test(t)) dia = { tipo: 'hoy' };
    else {
      const w = t.match(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/);
      if (w) dia = { tipo: 'semana', n: NOMBRES_DIA.indexOf(w[1]) };
    }

    let h = null, m = 0, especial = false;
    if (/\bmediodia\b/.test(t)) { h = 12; especial = true; }
    else if (/\bmedianoche\b/.test(t)) { h = 0; especial = true; }
    else {
      let r = t.match(/\b(\d{1,2}):(\d{2})\b/);
      if (r) { h = +r[1]; m = +r[2]; }
      else {
        r = t.match(/\ba la?s? (\d{1,2})\b/);
        if (r) {
          h = +r[1];
          const resto = t.slice(r.index + r[0].length);
          let x;
          if ((x = resto.match(/^ y (media|cuarto|\d{1,2})\b/))) m = x[1] === 'media' ? 30 : x[1] === 'cuarto' ? 15 : +x[1];
          else if ((x = resto.match(/^ menos (cuarto|\d{1,2})\b/))) {
            const n = x[1] === 'cuarto' ? 15 : +x[1];
            h = h === 1 ? 12 : h === 0 ? 23 : h - 1;
            m = 60 - n;
          } else if ((x = resto.match(/^ (\d{2})\b/)) && +x[1] < 60) m = +x[1];
        }
      }
    }
    if (h === null || h > 24 || m > 59) return null;

    const per = (t.match(/\bper_([mtnd])\b/) || [])[1] || null;
    let cand;
    if (especial) cand = [{ h, m: 0 }];
    else if (h === 0 || h > 12) cand = [{ h: h % 24, m }];
    else if (per === 'm') cand = [{ h: h === 12 ? 12 : h, m }];
    else if (per === 't') cand = [{ h: h === 12 ? 12 : h + 12, m }];
    else if (per === 'n') cand = [{ h: h === 12 ? 0 : h >= 6 ? h + 12 : h, m }];
    else if (per === 'd') cand = [{ h: h === 12 ? 0 : h, m }];
    else cand = [{ h: h % 12, m }, { h: h % 12 + 12, m }];   // sin "de la mañana/tarde": se elige la más próxima
    return { cand, dia, repetir };
  };

  // Calcula cuándo sonará (la próxima vez que llegue esa hora)
  const resolver = (it, ahora) => {
    let cand = it.cand;
    if (cand.length > 1 && (it.repetir !== 'una' || (it.dia && it.dia.tipo !== 'hoy'))) cand = [cand[0]];   // para despertar: por la mañana
    const opciones = cand.map(c => {
      const d = new Date(ahora);
      d.setHours(c.h, c.m, 0, 0);
      if (it.dia && it.dia.tipo === 'manana') d.setDate(d.getDate() + 1);
      else if (it.dia && it.dia.tipo === 'pasado') d.setDate(d.getDate() + 2);
      else if (it.dia && it.dia.tipo === 'semana') d.setDate(d.getDate() + (it.dia.n - d.getDay() + 7) % 7);
      if (d.getTime() <= ahora) {
        if (!it.dia || it.dia.tipo === 'hoy') d.setDate(d.getDate() + 1);
        else if (it.dia.tipo === 'semana') d.setDate(d.getDate() + 7);
      }
      if (it.repetir === 'laborables') while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1);
      return { h: c.h, m: c.m, t: d.getTime() };
    });
    opciones.sort((a, b) => a.t - b.t);
    return opciones[0];
  };

  // ---------- Cómo se dicen y se muestran las horas ----------
  const decirHora = (h, m) => {
    if (h === 0 && m === 0) return 'medianoche';
    if (h === 12 && m === 0) return 'mediodía';
    const periodo = h < 6 ? 'de la madrugada' : h < 12 ? 'de la mañana' : h < 19 ? 'de la tarde' : 'de la noche';
    let h12 = h % 12 || 12, resto;
    if (m === 0) resto = ' en punto';
    else if (m === 15) resto = ' y cuarto';
    else if (m === 30) resto = ' y media';
    else if (m === 45) { h12 = (h + 1) % 12 || 12; resto = ' menos cuarto'; }
    else resto = ' y ' + m;
    return (h12 === 1 ? 'la una' : 'las ' + h12) + resto + ' ' + periodo;
  };

  const textoHora = (h, m) => {
    if (API && !API.ajustes.h24) return (h % 12 || 12) + ':' + dos(m) + (h >= 12 ? ' PM' : ' AM');
    return dos(h) + ':' + dos(m);
  };

  const cuando = a => {
    const d = new Date(a.proxima), hoy = new Date(), man = new Date(hoy);
    man.setDate(man.getDate() + 1);
    let dia = '';
    if (a.repetir === 'diaria') dia = 'todos los días ';
    else if (a.repetir === 'laborables') dia = 'de lunes a viernes ';
    else if (d.toDateString() !== hoy.toDateString()) dia = d.toDateString() === man.toDateString() ? 'mañana ' : 'el ' + BONITO_DIA[d.getDay()] + ' ';
    return dia + 'a ' + decirHora(a.h, a.m);
  };

  // ---------- Indicador debajo de la fecha ----------
  const reloj = document.getElementById('reloj');
  let ind = null;
  if (reloj) {
    ind = document.createElement('div');
    ind.className = 'fecha alarmas';
    reloj.appendChild(ind);
  }
  const ordenadas = () => alarmas.slice().sort((a, b) => a.proxima - b.proxima);
  const pintarIndicador = () => {
    if (!ind) return;
    if (!alarmas.length) { ind.style.display = 'none'; return; }
    ind.style.display = '';
    ind.innerHTML = '<span>⏰ ' + ordenadas().slice(0, 3).map(a => textoHora(a.h, a.m)).join(' · ') + '</span>';
  };

  // ---------- Crear, quitar y consultar ----------
  const crear = it => {
    const r = resolver(it, Date.now());
    const a = { id: ++ultimoId, h: r.h, m: r.m, repetir: it.repetir, proxima: r.t };
    if (alarmas.some(x => x.h === a.h && x.m === a.m && x.repetir === a.repetir && !x.pospuesta)) {
      hablarSi('Ya la tenía programada.');
      return;
    }
    alarmas.push(a);
    guardar();
    pintarIndicador();
    hablarSi('Listo, sonará ' + cuando(a) + '.');
  };
  const quitarLista = lista => {
    alarmas = alarmas.filter(a => lista.indexOf(a) < 0);
    guardar();
    pintarIndicador();
  };
  const quitarTodas = () => {
    if (!alarmas.length) { hablarSi('No tienes nada programado.'); return; }
    quitarLista(alarmas.slice());
    hablarSi('Listo, quité todas.');
  };
  const quitarHora = it => {
    const lista = alarmas.filter(a => !a.pospuesta && it.cand.some(c => c.h === a.h && c.m === a.m));
    if (!lista.length) { hablarSi('No encuentro una a esa hora.'); return; }
    quitarLista(lista);
    hablarSi('Listo, quité la de ' + decirHora(lista[0].h, lista[0].m) + '.');
  };
  const listaTexto = () => ordenadas().map(a => decirHora(a.h, a.m)).join(', ');
  const listar = () => {
    if (!alarmas.length) hablarSi('No tienes nada programado.');
    else hablarSi('Tienes programado: ' + listaTexto() + '.');
  };

  // ---------- Comandos de voz ----------
  const manejar = texto => {
    const t = T.normalizar(texto);
    const ahora = Date.now();
    if (pendiente && ahora > pendiente.hasta) pendiente = null;
    const dicenAlarma = /\balarmas?\b/.test(t);
    const quitar = /\b(cancela|cancelar|cancelala|cancelalas|quita|quitar|quitala|quitalas|elimina|eliminar|eliminala|borra|borrar|borrala|apaga|apagar|apagala|desactiva|desactivar|olvida|olvidala)\b/.test(t);

    // Con la alarma sonando
    if (T.estado() === 'sonando') {
      if (/\b(pospon|posponer|posponla|posponlo|pospone|snooze|mas tarde|otro rato|minutos mas|minuto mas|unos minutos)\b/.test(t)) {
        const dur = T.duracionDe(texto) || 5 * 60000;
        T.detener();
        const d = new Date(ahora + dur);
        alarmas.push({ id: ++ultimoId, h: d.getHours(), m: d.getMinutes(), repetir: 'una', proxima: ahora + dur, pospuesta: true });
        guardar();
        pintarIndicador();
        hablarSi('Está bien, te aviso en ' + T.decir(dur) + '.');
        return true;
      }
      if (dicenAlarma && quitar) { T.detener(); return true; }
      return false;   // "listo", "para", etc. los resuelve el temporizador
    }

    // Respuesta a una pregunta del personaje
    if (pendiente) {
      const p = pendiente;
      pendiente = null;
      if (p.tipo === 'hora') {
        const it = interpretar(texto);
        if (it) { crear(it); return true; }
        return false;
      }
      if (p.tipo === 'quitar') {
        if (/\btodas?\b/.test(t)) { quitarTodas(); return true; }
        const it = interpretar(texto);
        if (it) { quitarHora(it); return true; }
        return false;
      }
    }

    // Consultar
    if (/\b(que alarmas|cuantas alarmas|cuales son mis alarmas|tengo (alguna |una |otra )?alarma|a que hora (es|esta) (mi|la) alarma|alarmas (tengo|hay|programadas|activas))\b/.test(t)) {
      listar();
      return true;
    }

    // Quitar
    if (dicenAlarma && quitar) {
      if (/\btodas\b/.test(t)) { quitarTodas(); return true; }
      const it = interpretar(texto);
      if (it) { quitarHora(it); return true; }
      if (!alarmas.length) { hablarSi('No tienes nada programado.'); return true; }
      if (alarmas.length === 1) { quitarHora({ cand: [{ h: alarmas[0].h, m: alarmas[0].m }] }); return true; }
      hablarSi('Tienes programado: ' + listaTexto() + '. ¿Cuál quito?');
      pendiente = { tipo: 'quitar', hasta: ahora + 15000 };
      return true;
    }

    // Crear
    const it = interpretar(texto);
    const despierta = /\b(despiertame|despertame|avisame a|recuerdame a)\b/.test(t);
    if ((dicenAlarma || despierta) && it) { crear(it); return true; }
    if (dicenAlarma && !it) {
      const dur = T.duracionDe(texto);
      if (dur) { T.iniciar(dur); hablarSi('Listo, ' + T.decir(dur) + '.'); return true; }   // "alarma en 10 minutos" = temporizador
      if (/\b(pon|ponme|poner|programa|programame|crea|configura|configurame|activa|agrega|nueva|otra)\b/.test(t)) {
        hablarSi('¿A qué hora?');
        pendiente = { tipo: 'hora', hasta: ahora + 15000 };
        return true;
      }
    }
    return false;
  };

  const oyoSinAlarma = oyo;
  oyo = function(texto){
    try { if (manejar(texto)) return; } catch (e) { console.error(e); }
    oyoSinAlarma(texto);
  };

  // ---------- Revisar cada segundo si llegó la hora ----------
  const revisar = () => {
    if (!alarmas.length || T.estado() === 'sonando') return;
    const ahora = Date.now();
    const a = ordenadas().filter(x => x.proxima <= ahora)[0];
    if (!a) return;
    const retraso = ahora - a.proxima;
    if (a.repetir === 'una') alarmas = alarmas.filter(x => x !== a);
    else a.proxima = siguiente(a);
    guardar();
    pintarIndicador();
    if (retraso > 120000) return;   // se pasó hace mucho (la página estaba cerrada o el teléfono apagado)
    T.sonar({
      texto: textoHora(a.h, a.m),
      etiqueta: a.pospuesta ? '¡De nuevo!' : '¡Alarma!',
      voz: a.h >= 5 && a.h < 12 ? '¡Buenos días! Ya es la hora.' : '¡Ya es la hora!',
      segundos: 90,
    });
  };
  setInterval(revisar, 1000);
  setInterval(pintarIndicador, 30000);
  pintarIndicador();

  window.alarmas = { crear: texto => manejar(texto), lista: () => alarmas.slice() };
} else {
  console.warn('alarma.js necesita la versión nueva de temporizador.js (cárgalo antes).');
}
