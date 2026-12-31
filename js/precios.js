// =====================================================================
//  Precio orientativo del diseño que hay en pantalla.
//  Cada tamaño: [sencilla, decorada, personalizada], en euros.
// =====================================================================
const PRECIOS_INICIALES = {
  tabla: { '25': [0.6, 1, 2.25], '28.5': [0.65, 1.1, 2.35], '32': [0.75, 1.25, 2.5], '40': [1, 1.75, 3], '50': [1.5, 2.5, 3.75], '60': [2.25, 4, 5.25],
           '60x35': [1.5, 2.5, 3.75], '75x42': [2, 3.25, 4.5], '90x52': [2.75, 4.5, 5.75], '105x70': [4, 6.5, 7.75], '120x92': [6.5, 10, 11.25] },
  packs: { prueba: 5.5, cinco40: 7.5, pequenas: 8, diez32: 10, veinte25: 15, veinte32: 19, tres50: 6.5, tres75: 8.5, cinco60: 11, tapas: 12, equipo: 33, equipoEscudo: 37 },
  tapa: 40, placaP: 1.5, placaM: 2, placaG: 3, hueco: 0, escudo: 5, desde: 10, descuento: 15,
};
// Packs: piezas = [cuántas, clase, tamaño, tipo]. Si un pedido lleva justo eso, se le pone el precio del pack
const PACKS = [
  { id: 'prueba', nombre: '5 de 32 mm', lleva: '5 decoradas de 32 mm', piezas: [[5, 'peana', '32', 1]] },
  { id: 'cinco40', nombre: '5 de 40 mm', lleva: '5 decoradas de 40 mm', piezas: [[5, 'peana', '40', 1]] },
  { id: 'pequenas', nombre: '10 de 25 mm', lleva: '10 decoradas de 25 mm', piezas: [[10, 'peana', '25', 1]] },
  { id: 'diez32', nombre: '10 de 32 mm', lleva: '10 decoradas de 32 mm', piezas: [[10, 'peana', '32', 1]] },
  { id: 'veinte25', nombre: '20 de 25 mm', lleva: '20 decoradas de 25 mm', piezas: [[20, 'peana', '25', 1]] },
  { id: 'veinte32', nombre: '20 de 32 mm', lleva: '20 decoradas de 32 mm', piezas: [[20, 'peana', '32', 1]] },
  { id: 'tres50', nombre: '3 de 50 mm', lleva: '3 decoradas de 50 mm', piezas: [[3, 'peana', '50', 1]] },
  { id: 'tres75', nombre: '3 de 75 × 42 mm', lleva: '3 decoradas de 75 × 42 mm', piezas: [[3, 'peana', '75x42', 1]] },
  { id: 'cinco60', nombre: '5 de 60 × 35 mm', lleva: '5 decoradas de 60 × 35 mm', piezas: [[5, 'peana', '60x35', 1]] },
  { id: 'tapas', nombre: 'Tapas', lleva: '20 tapas decoradas de 32 mm', piezas: [[20, 'tapa', '32', 1]] },
  { id: 'equipo', nombre: 'Equipo', lleva: '16 de 32 mm con nombre o dorsal', piezas: [[16, 'peana', '32', 2]] },
  { id: 'equipoEscudo', nombre: 'Equipo con escudo', lleva: '16 de 32 mm con nombre o dorsal, y el escudo del equipo', piezas: [[16, 'peana', '32', 2]], escudo: true },
];
const TIPOS_PRECIO = ['sencilla', 'decorada', 'personalizada'];
let precios = structuredClone(PRECIOS_INICIALES);
const euros = (cent) => (cent / 100).toLocaleString('es', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const cent = (e) => Math.round(e * 100);                       // se suma en céntimos, para no arrastrar decimales
const hayMarca = (op, tipo) => op.marcas.some(m => m.tipo === tipo);
// Solo si el escudo sale de verdad: en la placa suelta no va, y en la tapa solo si está en el suelo
const usaEscudo = (op) => !!op.escudo && op.placa !== 'suelta' && (op.escudoSuelo || hayMarca(op, 'escudo') || (op.simbolo === 'escudo' && !op.tapa));

// 0 sencilla (solo suelo), 1 decorada, 2 personalizada (nombre, dorsal o inscripción propia).
// La tapa no tiene canto: ahí no salen ni el nombre, ni el dorsal, ni el símbolo
function tipoPrecio(op) {
  if (!op.tapa && ((op.placa !== 'no' && op.nombre) || op.dorsal)) return 2;
  if (op.aro !== 'no' && op.aroTexto && op.aroTexto !== INICIALES.aroTexto) return 2;
  const adornos = Object.values(op.elementos).some(v => v > 0) || op.marcas.some(m => !['agujero', 'ranura', 'lineaV', 'lineaH'].includes(m.tipo));
  return adornos || op.desnivel !== 'no' || op.medallon || op.aro !== 'no' || (op.simbolo && !op.tapa) || usaEscudo(op) ? 1 : 0;
}
// Qué se cobra por un diseño: clase 'peana', 'tapa' o 'placa' (la suelta), su tamaño y su tipo
const piezaDe = (op, tam) => ({ clase: op.placa === 'suelta' ? 'placa' : op.tapa ? 'tapa' : 'peana', tam, tipo: tipoPrecio(op) });
function precioPieza({ clase, tam, tipo }) {                    // en céntimos
  if (clase === 'placa') { const mm = parseInt(tam); return cent(precios[mm <= 40 ? 'placaP' : mm < 90 ? 'placaM' : 'placaG']); }
  const c = cent(precios.tabla[tam][tipo]);
  return clase === 'tapa' ? Math.max(0, Math.round(c * (1 - precios.tapa / 100) / 5) * 5) : c;     // de 5 en 5 céntimos
}
function nombrePieza({ clase, tam, tipo }) {
  const t = enMm(tam);
  return clase === 'placa' ? `placa suelta para ${t}` : clase === 'tapa' ? `solo tapa ${TIPOS_PRECIO[tipo]} de ${t}` : `${TIPOS_PRECIO[tipo]} de ${t}`;
}
// Devuelve { lineas: [[texto, céntimos]], total }
// "conEscudo": cuántos escudos distintos lleva (o sí/no). Cada pieza puede decir su hueco de imán (z.iman)
function calcularPedido(piezas, iman, conEscudo) {
  const n = piezas.length, p = precios, lineas = [], grupos = new Map();
  for (const z of piezas) { const k = z.clase === 'placa' ? 'placa|' + z.tam : [z.clase, z.tam, z.tipo].join('|'), g = grupos.get(k); if (g) g.cuantas++; else grupos.set(k, { z, cuantas: 1 }); }
  let total = 0;
  const suma = (texto, c) => { lineas.push([texto, c]); total += c; };
  for (const { z, cuantas } of grupos.values()) { const uno = precioPieza(z); suma(`${cuantas} × ${nombrePieza(z)} (${euros(uno)})`, uno * cuantas); }
  const dto = (c, cuantas) => cuantas >= p.desde && p.descuento > 0 ? Math.round(c * p.descuento / 100) : 0;
  // Packs: cada grupo que lleve justo lo de un pack puede ir a su precio, y el resto con su descuento si
  // le toca; o el descuento a todo. Sale lo más barato para el cliente
  const ahorros = [];
  let resto = total, nResto = n;
  for (const [clave, { z, cuantas }] of grupos) {
    const lleva = PACKS.filter(k => k.piezas.length === 1 && k.piezas[0][0] === cuantas && k.piezas[0].slice(1).join('|') === clave);
    const pack = lleva.find(k => k.escudo && conEscudo && !ahorros.some(a => a[2])) ?? lleva.find(k => !k.escudo);
    if (!pack) continue;
    const suelto = precioPieza(z) * cuantas, ahorro = suelto - (cent(p.packs[pack.id]) - (pack.escudo ? cent(p.escudo) : 0));      // el escudo se suma más abajo
    if (ahorro > dto(suelto, cuantas)) { ahorros.push([`Pack ${pack.nombre}`, ahorro, !!pack.escudo]); resto -= suelto; nResto -= cuantas; }
  }
  const conPacks = ahorros.reduce((s, a) => s + a[1], 0) + dto(resto, nResto), aTodo = dto(total, n);
  if (ahorros.length && conPacks > aTodo) {
    const queda = dto(resto, nResto);
    for (const [nombre, a] of ahorros) suma(nombre, -a);
    if (queda) suma(`Descuento del ${p.descuento} % en el resto`, -queda);
  } else if (aTodo) suma(`Descuento del ${p.descuento} %`, -aTodo);
  const imanes = new Map();
  for (const z of piezas) { const i = z.iman ?? iman; if (i && z.clase === 'peana') imanes.set(i, (imanes.get(i) || 0) + 1); }      // las tapas y las placas no llevan hueco
  for (const [i, cuantas] of imanes) suma(`Hueco para imán de ${i.replace('x', ' × ')} mm (el imán no va incluido)`, cent(p.hueco) * cuantas);
  if (conEscudo) suma(conEscudo > 1 ? `${conEscudo} escudos propios` : 'Escudo propio', cent(p.escudo) * Number(conEscudo));
  return { lineas, total };
}
const PARA_QUIEN = {};           // ejemplos de para quién es cada pack
let precioExtra = null;          // otro bloque de precio: (op, tam) => [título, pedido] o null
function pintarPack() {
  const k = PACKS.find(x => x.id === $('precioPack').value);
  if (!k) { $('packInfo').textContent = ''; return; }
  const suelto = k.piezas.reduce((s, [c, clase, tam, tipo]) => s + c * precioPieza({ clase, tam, tipo }), 0) + (k.escudo ? cent(precios.escudo) : 0);
  const pack = cent(precios.packs[k.id]);
  $('packInfo').textContent = `${k.lleva}${PARA_QUIEN[k.id] ? ` (${PARA_QUIEN[k.id]})` : ''}: ${euros(pack)}. Suelto serían ${euros(suelto)}${suelto > pack ? `: ahorra ${euros(suelto - pack)}` : ''}.`;
}
const cuantasPide = () => Math.max(1, Math.min(500, Math.floor(Number($('precioN').value)) || 1));
const pedidoDe = (op, n) => calcularPedido(Array(n).fill(piezaDe(op, String(medida(op)))), op.iman, usaEscudo(op));
// Lo que se manda con «Pedir por WhatsApp» y «Copiar el pedido»: cuántas, el precio y el enlace
function mensajePedido(op, enlace) {
  const n = cuantasPide();
  if (esFicha(op)) return `Hola, quiero ${n} como esta (${NOMBRE_PIEZA[op.pieza]} de ${enMm(op.fTam)}, precio a consultar):\n${enlace}`;
  return `Hola, quiero ${n} como esta (precio orientativo: ${euros(pedidoDe(op, n).total)}):\n${enlace}`;
}
function pintarPrecio() {
  pintarPack();
  const op = leerOpciones(), tam = String(medida(op)), caja = $('precioInfo');
  caja.textContent = '';
  const bloque = (titulo, { lineas, total }) => {
    const fila = (a, b, clase) => {
      const f = document.createElement('div'), x = document.createElement('span'), y = document.createElement('span');
      f.className = 'precioFila ' + clase; x.textContent = a; y.textContent = b; f.append(x, y); caja.appendChild(f);
    };
    fila(titulo, euros(total), 'total');
    for (const [t, c] of lineas) fila(t, c ? euros(c) : 'gratis', '');
  };
  const n = cuantasPide();
  if (esFicha(op)) {                 // las fichas todavía no tienen precio
    const p = document.createElement('div');
    p.className = 'info'; p.textContent = 'El precio de las monedas, los marcadores y las mascotas te lo digo al hacer el pedido.';
    caja.appendChild(p);
    $('barraTotal').textContent = 'A consultar';
    $('barraCuantas').textContent = `${n} ${{ moneda: 'moneda', marcador: 'marcador', mascota: 'mascota' }[op.pieza]}${n > 1 ? (op.pieza === 'marcador' ? 'es' : 's') : ''} de ${enMm(op.fTam)}`;
    return;
  }
  const pedido = pedidoDe(op, n), clase = piezaDe(op, tam).clase, pack = pedido.lineas.find(([t]) => /^(Pack|Descuento)/.test(t));
  bloque(n === 1 ? 'Este diseño' : `Este diseño × ${n}`, pedido);
  // La barra que está siempre a la vista
  $('barraTotal').textContent = euros(pedido.total);
  $('barraCuantas').textContent = `${n} ${clase}${n > 1 ? 's' : ''} de ${enMm(tam)}${pack ? ' · ' + pack[0].replace('del ', '') : ''}`;
  const extra = precioExtra && precioExtra(op, tam);
  if (extra) bloque(...extra);
}
function iniciarPrecio() {          // la llama app.js cuando ya está todo listo
  for (const k of PACKS) $('precioPack').add(new Option(k.nombre, k.id));
  for (const id of ['precioN', 'precioPack']) $(id).addEventListener('input', pintarPrecio);
  new MutationObserver(pintarPrecio).observe($('info'), { childList: true });   // cada vez que sale una peana nueva
  $('precioBarra').onclick = () => { $('precioTitulo').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('precioN').focus({ preventScroll: true }); };
  pintarPrecio();
}
