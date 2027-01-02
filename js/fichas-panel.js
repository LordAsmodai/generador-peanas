// =====================================================================
//  El panel de las fichas: elegir qué se hace (peana, moneda, marcador o
//  mascota) y sus opciones. Se carga antes que app.js, que llama a
//  prepararFichas(), leerFicha(), ponerFicha() y aplicarPieza().
//  La pieza en sí se hace en fichas.js y mascotas.js.
// =====================================================================
const CAMPOS_FICHA = ['fTam', 'fEquipo', 'fCara', 'fCruz', 'fBorde', 'fLetra', 'fPecho'];
const NOMBRE_PIEZA = { peana: 'peana', moneda: 'moneda', marcador: 'marcador', mascota: 'mascota' };
let pieza = 'peana';

// Ideas para empezar: rellenan el texto y el dibujo (luego se cambia lo que se quiera)
const PLANTILLAS_FICHA = {
  soborno: ['Soborno', { fCara: 'bolsa', fTexto: 'SOBORNO', fCruz: 'silbato', fTexto2: 'NO HE VISTO NADA' }],
  blitz: ['Blitz', { fCara: 'rayo', fTexto: 'BLITZ', fCruz: 'hecho', fTexto2: 'YA USADO' }],
  sorteo: ['Sorteo (cara o cruz)', { fCara: 'mascota', fTexto: 'CARA', fCruz: 'pelota', fTexto2: 'CRUZ' }],
  repetir: ['Repetir tirada', { fCara: 'estrella', fTexto: 'REPETIR TIRADA', fCruz: 'mascota', fTexto2: 'MI EQUIPO' }],
  turno: ['Turno', { fCara: 'numero', fTexto: 'TURNO', fNumero: '1', fCruz: 'mascota', fTexto2: 'MI EQUIPO' }],
  tanto: ['Tanto', { fCara: 'trofeo', fTexto: 'TOUCHDOWN', fCruz: 'mascota', fTexto2: 'MI EQUIPO' }],
  placaje: ['Placaje', { fCara: 'puno', fTexto: 'PLACAJE', fCruz: 'mareo', fTexto2: 'AL SUELO' }],
  pase: ['Pase', { fCara: 'pase', fTexto: 'PASE', fCruz: 'hecho', fTexto2: 'YA USADO' }],
  entrega: ['Entrega en mano', { fCara: 'entrega', fTexto: 'ENTREGA EN MANO', fCruz: 'hecho', fTexto2: 'YA USADO' }],
  falta: ['Falta', { fCara: 'bota', fTexto: 'FALTA', fCruz: 'hecho', fTexto2: 'YA USADO' }],
  aturdido: ['Aturdido', { fCara: 'mareo', fTexto: 'ATURDIDO', fCruz: 'noqueado', fTexto2: 'INCONSCIENTE' }],
  herido: ['Herido', { fCara: 'calavera', fTexto: 'HERIDO', fCruz: 'botiquin', fTexto2: 'MÉDICO' }],
  expulsado: ['Expulsado', { fCara: 'silbato', fTexto: 'EXPULSADO', fCruz: 'bomba', fTexto2: 'JUEGO SUCIO' }],
  medico: ['Médico', { fCara: 'botiquin', fTexto: 'MÉDICO', fCruz: 'hecho', fTexto2: 'YA USADO' }],
  mago: ['Mago', { fCara: 'mago', fTexto: 'MAGO', fCruz: 'fuego', fTexto2: 'HECHIZO' }],
  cerveza: ['Cerveza', { fCara: 'jarra', fTexto: 'CERVEZA', fCruz: 'barril', fTexto2: 'OTRA RONDA' }],
  clima: ['Clima', { fCara: 'sol', fTexto: 'SOL', fCruz: 'lluvia', fTexto2: 'LLUVIA' }],
  capitan: ['Capitán', { fCara: 'corona', fTexto: 'CAPITÁN', fCruz: 'escudo', fTexto2: 'MI EQUIPO' }],
};

function leerFicha() {
  const f = { pieza };
  for (const id of CAMPOS_FICHA) f[id] = $(id).value;
  f.fTexto = $('fTexto').value.trim(); f.fTexto2 = $('fTexto2').value.trim();
  f.fNumero = $('fNumero').value.replace(/\D/g, '').slice(0, 3);
  return f;
}
function ponerFicha(o) {
  for (const id of [...CAMPOS_FICHA, 'fTexto', 'fTexto2', 'fNumero']) if (o[id] !== undefined) $(id).value = o[id];
  if (!LETRAS_PLACA[$('fLetra').value]) $('fLetra').value = 'sans';      // una letra que en esta copia no está
  $('fPlantilla').value = '';
  pieza = NOMBRE_PIEZA[o.pieza] ? o.pieza : 'peana';
  aplicarPieza();
}
// Enseña solo las opciones de lo que se está haciendo
function aplicarPieza() {
  const ficha = pieza !== 'peana', op = leerFicha();
  for (const b of document.querySelectorAll('#piezas button')) b.classList.toggle('activo', b.dataset.p === pieza);
  $('opciones').hidden = $('mas').hidden = $('generos').hidden = $('otra').hidden = ficha;
  $('opcionesFicha').hidden = !ficha; $('equipoBloque').hidden = ficha;
  if (ficha && marcando) modoMarcar(false);
  for (const el of document.querySelectorAll('#opcionesFicha [data-p]')) el.hidden = !el.dataset.p.split(' ').includes(pieza);
  $('voltear').hidden = pieza !== 'moneda';
  if (pieza !== 'moneda' && volteada) voltear();
  const conNumero = pieza === 'mascota' ? op.fPecho === 'numero' : op.fCara === 'numero' || (pieza === 'moneda' && op.fCruz === 'numero');
  $('filaNumero').hidden = !conNumero;
  // el bloque de «Mi escudo» es el mismo para todo: se lleva al panel que toque
  const conEscudo = fichaUsaEscudo({ ...op, pieza });
  (ficha ? $('escudoFicha') : $('escudoPeana')).appendChild($('escudoBloque'));
  $('escudoFicha').hidden = !conEscudo;
  verMarcar();
  pintarGaleria();
}
function prepararFichas() {
  // al abrir, como vienen de fábrica (el navegador a veces recuerda lo de la última vez)
  for (const el of document.querySelectorAll('#opcionesFicha input:not([type=file])')) el.value = el.defaultValue;
  for (const [clave, [nombre]] of Object.entries(MOTIVOS)) for (const id of ['fCara', 'fCruz']) $(id).add(new Option(nombre, clave));
  $('fCara').value = 'mascota'; $('fCruz').value = 'pelota';
  for (const o of $('cascoModelo').options) if (MASCOTAS[o.value]) $('fEquipo').add(new Option(`${o.value === 'humanos' ? 'Humanos' : o.text} (${MASCOTAS[o.value].nombre})`, o.value));
  for (const o of $('letra').options) $('fLetra').add(new Option(o.text, o.value));
  $('fLetra').value = 'serif'; $('fTam').value = '32'; $('fBorde').value = 'liso'; $('fPecho').value = 'numero'; $('fEquipo').value = 'humanos';
  for (const [clave, [nombre]] of Object.entries(PLANTILLAS_FICHA)) $('fPlantilla').add(new Option(nombre, clave));
  $('fPlantilla').value = '';
  for (const b of document.querySelectorAll('#piezas button')) b.onclick = () => { if (pieza !== b.dataset.p) { pieza = b.dataset.p; aplicarPieza(); pedirPeana(); } };
  for (const el of document.querySelectorAll('#opcionesFicha > label select, #opcionesFicha > label input')) el.addEventListener('input', () => {
    if (el.id === 'fPlantilla') { for (const [k, v] of Object.entries(PLANTILLAS_FICHA[el.value]?.[1] || {})) $(k).value = v; }
    else if (['fCara', 'fCruz', 'fTexto', 'fTexto2'].includes(el.id)) $('fPlantilla').value = '';
    aplicarPieza();
    pedirPeana();
  });
  $('voltear').onclick = voltear;
}
function fichaAlAzar() {
  const uno = (id) => { const o = $(id).options; $(id).value = o[Math.floor(Math.random() * o.length)].value; };
  uno('fEquipo'); uno('fBorde'); uno('fLetra');
  if (pieza !== 'mascota') { const p = Object.keys(PLANTILLAS_FICHA).filter((k) => k !== 'capitan'); $('fPlantilla').value = p[Math.floor(Math.random() * p.length)]; $('fPlantilla').dispatchEvent(new Event('input')); }
  else { aplicarPieza(); pedirPeana(); }
}
// Dar la vuelta a la moneda en el visor (solo en pantalla)
let volteada = false;
function voltear() { volteada = !volteada; colocarMalla(); }
// Lo que se dice debajo de los botones
function notasFicha(op) {
  const mm = enMm(op.fTam);
  const l = [{ moneda: `Moneda de ${mm} con dos caras y 4 mm de grueso`, marcador: `Marcador de ${mm}`, mascota: `Mascota con base de ${mm}` }[op.pieza]];
  if (window.TALLER) l.push(op.pieza === 'moneda' ? 'Imprímela casi de pie, inclinada y con soportes en el canto: así salen limpias las dos caras' : 'Imprímela inclinada y con soportes');
  return l;
}
