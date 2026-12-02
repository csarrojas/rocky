// ===== Reloj y fecha en la parte superior =====
// Se carga al final, después de los demás archivos
{
  const USAR_24_HORAS = true;   // false = formato de 12 horas (por ejemplo 3:45 PM)

  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto',
                 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  // --- Estilo: verde fosforescente ---
  const estilo = document.createElement('style');
  estilo.textContent = `
    #reloj{position:fixed;top:calc(2vmin + env(safe-area-inset-top,0px));left:0;right:0;z-index:1;
      text-align:center;pointer-events:none;color:#39ff14;font-family:system-ui,sans-serif;
      text-shadow:0 0 1.4vmin rgba(57,255,20,.55)}
    #reloj .hora{font-size:calc(var(--h) * .6);font-weight:700;line-height:1;letter-spacing:.04em;
      font-variant-numeric:tabular-nums}
    #reloj .hora small{font-size:.35em;letter-spacing:0}
    #reloj .fecha{font-size:calc(var(--h) * .13);font-weight:500;letter-spacing:.06em;margin-top:1.2vmin}
  `;
  document.head.appendChild(estilo);

  // --- Elementos ---
  const reloj = document.createElement('div');
  reloj.id = 'reloj';
  reloj.innerHTML = '<div class="hora"></div><div class="fecha"></div>';
  document.body.appendChild(reloj);
  const horaEl = reloj.querySelector('.hora');
  const fechaEl = reloj.querySelector('.fecha');

  // --- Actualizar cada segundo (solo se redibuja si algo cambió) ---
  const dos = n => String(n).padStart(2, '0');
  let ultimo = '';

  const actualizar = () => {
    const d = new Date();
    let h = d.getHours(), sufijo = '';
    if (!USAR_24_HORAS) {
      sufijo = h >= 12 ? ' PM' : ' AM';
      h = h % 12 || 12;
    }
    const hora = (USAR_24_HORAS ? dos(h) : String(h)) + ':' + dos(d.getMinutes());
    const fecha = DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()] + ' ' + d.getFullYear();
    const clave = hora + sufijo + '|' + fecha;
    if (clave === ultimo) return;
    ultimo = clave;
    horaEl.innerHTML = hora + (sufijo ? '<small>' + sufijo + '</small>' : '');
    fechaEl.textContent = fecha;
  };

  actualizar();
  setInterval(actualizar, 1000);
}
