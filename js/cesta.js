// =====================================================================
//  La cesta: varios diseños en un solo pedido, y la lista del equipo (una
//  peana por jugador). El pedido entero cabe en un enlace ("#p=...").
//  Cada cosa de la cesta: { t: título, d: el diseño corto (disenoCorto, en
//  app.js), n: cuántas, l: lista de jugadores (o ''), igual: ¿todas
//  iguales?, foto: para la pantalla (no va en el enlace) }.
//  Se carga antes que app.js, que llama a iniciarCesta().
// =====================================================================
const CLAVE_CESTA = 'generador-peanas.cesta', CLAVE_EQUIPO = 'generador-peanas.equipo';
const MAX_CESTA = 30, MAX_JUGADORES = 60, MAX_PIEZAS = 500;
let cesta = [], recibida = null;                // la mía y, si se ha abierto un enlace, el pedido recibido
let mirando = false;                            // se ha cerrado la lista solo para ver un diseño del pedido recibido
let editando = null;                            // la cosa de la cesta que se está cambiando
let enlaceCesta = '';                           // se prepara con antelación: WhatsApp tiene que abrirse nada más pulsar

// ------------------------------------------------------------------
//  La lista del equipo. Cada línea es "número; nombre; posición" (también vale con comas o
//  tabuladores, que es lo que sale al pegar desde una hoja de cálculo, o "7 Brugo"). La posición
//  va en el título. Si hay un tamaño ("40mm", "60x35mm"), ese jugador va en esa peana (los grandes).
// ------------------------------------------------------------------
function leerEquipo(texto) {
  const jugadores = [];
  for (const cruda of texto.split(/\r?\n/)) {
    const linea = cruda.replace(/\b28(?:[.,]5)?\s*mm\b/gi, '28.5mm');      // la coma de «28,5 mm» no separa datos
    let partes = linea.split(/\t|;|,/).map(s => s.trim()).filter(Boolean);
    if (!partes.length) continue;
    let tam = '';
    partes = partes.filter(p => { const t = p.match(/^(\d{2,3}(?:\.5)?(?:\s*[x×]\s*\d{2,3})?)\s*mm$/i); if (t) tam = t[1].replace(/\s|×/g, m => m === '×' ? 'x' : ''); return !t; });
    if (!partes.length) continue;
    const m = partes[0].match(/^#?(\d{1,3})[\s.)-]+(.+)$/);  // "7 Brugo": número y nombre juntos
    if (m) partes.splice(0, 1, m[1], m[2]);
    const num = partes[0].replace(/^#/, '');
    const dorsal = /^\d{1,3}$/.test(num) ? (partes.shift(), num) : '';
    const [nombre = '', ...resto] = partes;
    if (nombre || dorsal) jugadores.push({ dorsal, nombre: nombre.slice(0, 24), posicion: resto.join(' ').slice(0, 30), tam });
  }
  return jugadores.slice(0, MAX_JUGADORES);
}
const deTamano = (tam) => tam.includes('x') ? { ovalo: tam, tamano: Math.round(Math.sqrt(tam.split('x').reduce((a, b) => a * b, 1))) } : { ovalo: '', tamano: Number(tam) };
// Las opciones de la peana de un jugador, a partir del diseño del equipo
const opDeJugador = (op, j, i = 0, igual = true) => ({ ...op, ...(precios.tabla[j.tam] ? deTamano(j.tam) : {}), nombre: j.nombre, dorsal: j.dorsal, titulo: j.posicion || op.titulo,
  semilla: igual ? op.semilla : op.semilla + i });
// Para que se lean los nombres hace falta decir dónde van
const conSitioParaNombre = (op, jugadores) => op.placa === 'no' && jugadores.some(j => j.nombre) ? { ...op, placa: 'canto' } : op;

function pintarEquipo() {
  const jugadores = leerEquipo($('equipoLista').value), caja = $('equipoJugadores');
  caja.replaceChildren(...jugadores.map((j) => {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = [j.dorsal, j.nombre].filter(Boolean).join(' · ') + (precios.tabla[j.tam] ? ` (${enMm(j.tam)})` : '');
    b.title = 'Ver cómo queda su peana';
    b.onclick = () => {
      const op = conSitioParaNombre(leerOpciones(), jugadores);
      $('placa').value = op.placa; $('nombre').value = j.nombre; $('dorsal').value = j.dorsal; if (j.posicion) $('titulo').value = j.posicion;
      if (precios.tabla[j.tam]) $('tamano').value = j.tam;
      $('placa').dispatchEvent(new Event('input'));
    };
    return b;
  }));
  const mal = jugadores.filter(j => j.tam && !precios.tabla[j.tam]);
  $('equipoInfo').textContent = !jugadores.length ? '' : (mal.length ? `No hay peana de ${enMm(mal[0].tam)}: irá en la del tamaño elegido. ` : '') + 'Pulsa un jugador para ver su peana.';
  $('equipoAnadir').disabled = !jugadores.length;
  $('equipoAnadir').textContent = editando?.l ? '✔ Guardar los cambios' : jugadores.length ? `🛒 Añadir las ${jugadores.length} a la cesta` : '🛒 Añadir a la cesta';
}

// ------------------------------------------------------------------
//  Qué hay en cada cosa de la cesta y cuánto cuesta
// ------------------------------------------------------------------
const cuantasDe = (x) => x.l ? leerEquipo(x.l).length : x.n;
// Todas las peanas de una cosa, una a una: [opciones]
function opsDe(x) {
  const op = disenoEntero(x.d), jugadores = x.l ? leerEquipo(x.l) : null;
  if (jugadores) return jugadores.map((j, i) => opDeJugador(op, j, i, x.igual));
  return Array.from({ length: x.n }, (_, i) => x.igual ? op : { ...op, semilla: op.semilla + i });
}
const piezasDe = (x) => esFicha(disenoEntero(x.d)) ? [] : opsDe(x).map(op => ({ ...piezaDe(op, String(medida(op))), iman: op.iman }));
function precioCesta(lista) {
  const escudos = new Set();
  for (const x of lista) { const op = disenoEntero(x.d); if (!esFicha(op) && usaEscudo(op)) escudos.add(JSON.stringify(op.escudo)); }
  const piezas = lista.flatMap(piezasDe);
  return { ...calcularPedido(piezas, '', escudos.size), peanas: piezas.length, fichas: lista.filter(x => esFicha(disenoEntero(x.d))).reduce((s, x) => s + x.n, 0) };
}
const textoTotal = ({ total, peanas, fichas }) => !peanas ? 'A consultar' : euros(total) + (fichas ? ' + fichas a consultar' : '');
function descripcion(x) {
  const op = disenoEntero(x.d);
  if (esFicha(op)) return `${NOMBRE_PIEZA[op.pieza]} de ${enMm(op.fTam)}`;
  if (x.l) return `equipo de ${cuantasDe(x)}, ${enMm(medida(op))}, con nombre y número`;
  const quien = !op.tapa && [op.dorsal, op.placa !== 'no' && op.nombre].filter(Boolean).join(' · ');
  return nombrePieza(piezaDe(op, String(medida(op)))) + (quien ? `, «${quien}»` : '');
}
function mensajeCesta(lista, enlace) {
  const p = precioCesta(lista), nota = $('cestaNota').value.trim();
  return ['Hola, quiero este pedido:', ...lista.map((x) => `• ${cuantasDe(x)} × ${x.t}: ${descripcion(x)}`),
    `Precio orientativo: ${textoTotal(p)}`, ...(nota ? [`Nota: ${nota}`] : []), 'Aquí se ve todo:', enlace].join('\n');
}

// ------------------------------------------------------------------
//  El enlace: todo el pedido, comprimido (si el navegador sabe) para que quepa en WhatsApp
// ------------------------------------------------------------------
const aBase64 = (b) => btoa(Array.from(b, (x) => String.fromCharCode(x)).join('')).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deBase64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0));
const pasarPor = async (datos, transformador) => new Uint8Array(await new Response(new Blob([datos]).stream().pipeThrough(transformador)).arrayBuffer());
async function enlacePedido(lista) {
  const datos = new TextEncoder().encode(JSON.stringify(lista.map(({ t, d, n, l, igual }) => ({ t, d, n, ...(l ? { l } : {}), ...(igual ? { i: 1 } : {}) }))));
  let codigo = '0' + aBase64(datos);
  try { codigo = '1' + aBase64(await pasarPor(datos, new CompressionStream('deflate-raw'))); } catch {}
  return webPropia() + '#p=' + codigo;
}
// Lee un pedido de un enlace o del mensaje entero; null si ahí no hay ninguno. Si está estropeado, da error
async function leerPedido(texto) {
  const m = texto.match(/#p=([01])([\w-]+)/);
  if (!m) return null;
  let datos = deBase64(m[2]);
  if (m[1] === '1') datos = await pasarPor(datos, new DecompressionStream('deflate-raw'));
  const lista = JSON.parse(new TextDecoder().decode(datos)).slice(0, MAX_CESTA).map((x) => ({
    t: String(x.t || 'Diseño').slice(0, 60), d: { ...x.d }, n: Math.max(1, Math.min(MAX_PIEZAS, Math.floor(x.n) || 1)), l: String(x.l || '').slice(0, 4000), igual: !!x.i }));
  if (!lista.length) throw new Error('pedido vacío');
  for (const x of lista) { descripcion(x); piezasDe(x); }        // si algo no cuadra, que falle aquí
  return lista;
}

// ------------------------------------------------------------------
//  Añadir, cambiar y guardar
// ------------------------------------------------------------------
function guardarCesta() {
  try { localStorage.setItem(CLAVE_CESTA, JSON.stringify(cesta)); } catch {}
  enlaceCesta = '';
  const de = cesta;
  if (cesta.length) enlacePedido(cesta).then((e) => { if (de === cesta) enlaceCesta = e; });
  pintarCesta();
}
// La foto: la pieza del visor, de frente y entera (aunque se haya girado o acercado) y sin las chinchetas
function fotoDelVisor() {
  try {
    const cv = document.createElement('canvas'); cv.width = 132; cv.height = 110;
    const antes = grupoMarcas.visible; grupoMarcas.visible = false;
    const w = lienzo.width, h = lienzo.height, f = Math.min(w / 132, h / 110), aw = 132 * f, ah = 110 * f;
    const cam = camara.clone(), bola = new THREE.Box3().setFromObject(malla).getBoundingSphere(new THREE.Sphere());
    const dir = pieza === 'moneda' ? [0, 0.15, 1] : pieza === 'mascota' ? [0.1, 0.4, 0.9] : [0, 0.62, 0.78];
    const lejos = bola.radius * 0.93 / Math.sin(Math.atan(Math.tan(cam.fov * Math.PI / 360) * ah / h));
    cam.position.set(...dir).setLength(lejos).add(bola.center); cam.lookAt(bola.center); cam.updateMatrixWorld();
    render.render(escena, cam);
    cv.getContext('2d').drawImage(lienzo, (w - aw) / 2, (h - ah) / 2, aw, ah, 0, 0, 132, 110);
    grupoMarcas.visible = antes;
    render.render(escena, camara);
    return cv.toDataURL('image/webp', 0.7);
  } catch { return ''; }
}
const tituloDe = (op) => {
  if (op.pieza === 'mascota') return 'Mascota ' + MASCOTAS[op.fEquipo].nombre;
  if (esFicha(op)) return `${op.pieza === 'moneda' ? 'Moneda' : 'Marcador'}${op.fTexto ? ` «${op.fTexto}»` : ''}`;
  const a = $('ambiente');
  return a.value ? a.selectedOptions[0].text.replace(/ \(.*/, '') : op.suelo === 'liso' ? 'Peana lisa' : 'Diseño a medida';
};
function anadir(conEquipo) {
  let op = leerOpciones();
  if (editando) conEquipo = !!editando.l;
  const l = conEquipo ? $('equipoLista').value.trim() : '', jugadores = l ? leerEquipo(l) : [];
  if (conEquipo) {
    if (!jugadores.length) return false;
    op = conSitioParaNombre(op, jugadores);
    if (op.placa !== $('placa').value) { $('placa').value = op.placa; $('placa').dispatchEvent(new Event('input')); }     // que se vea en pantalla
  }
  const ambiente = $('ambiente').value, t = editando && !ambiente && !esFicha(op) ? editando.t : tituloDe(op);
  const x = { t, d: disenoCorto(op), n: cuantasPide(), l, igual: conEquipo ? $('equipoIgual').checked : editando ? editando.igual : true, foto: fotoDelVisor() };
  if (editando) cesta = cesta.map((y) => (y === editando ? x : y));
  else {
    if (cesta.length >= MAX_CESTA) { avisar(`En la cesta caben ${MAX_CESTA} diseños: haz otro pedido con el resto.`); return false; }
    // el mismo diseño otra vez: se suma al que ya está
    const igual = !l && cesta.find((y) => !y.l && JSON.stringify(y.d) === JSON.stringify(x.d));
    cesta = igual ? cesta.map((y) => (y === igual ? { ...y, n: Math.min(MAX_PIEZAS, y.n + x.n) } : y)) : [...cesta, x];
  }
  editando = null;
  guardarCesta();
  return true;
}
function verDiseno(x) {
  ponerOpciones(disenoEntero(x.d)); $('precioN').value = x.l ? 1 : x.n;
  if (x.l) {                               // (de un pedido recibido no se toca la lista propia)
    if (!recibida) { $('equipoLista').value = x.l; $('equipoIgual').checked = x.igual; $('equipoBloque').open = true; guardarLista(); }
    const j = leerEquipo(x.l)[0]; $('nombre').value = j.nombre; $('dorsal').value = j.dorsal;
  }
  mirando = !!recibida;
  $('cesta').close(); pedirPeana(); pintarCesta();
}

// ------------------------------------------------------------------
//  Pantalla
// ------------------------------------------------------------------
function pintarCesta() {
  const cuantos = cesta.reduce((s, x) => s + cuantasDe(x), 0);
  $('cestaVer').hidden = !cesta.length && !recibida;
  $('cestaVer').textContent = recibida ? '📦 Volver al pedido' : `🛒 Cesta (${cuantos})`;
  $('pedir').hidden = !!window.TALLER || !!cesta.length;       // con algo en la cesta, se pide desde ella
  $('anadir').textContent = editando ? '✔ Guardar' : '➕ Añadir';
  pintarEquipo();
  const lista = recibida ?? cesta, mia = !recibida;
  $('cestaTitulo').textContent = mia ? 'Mi cesta' : 'Pedido recibido';
  $('cestaVacia').hidden = !!lista.length;
  $('cestaPie').hidden = !lista.length;
  for (const id of ['cestaNotaFila', 'cestaPedir', 'cestaCopiar', 'cestaVaciar']) $(id).hidden = !mia || (!!window.TALLER && id !== 'cestaVaciar');
  $('cestaPasar').hidden = mia;
  const boton = (texto, titulo, hacer) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = texto; b.title = titulo; b.setAttribute('aria-label', titulo); b.onclick = hacer; return b; };
  const texto = (clase, t) => { const s = document.createElement('div'); s.className = clase; s.textContent = t; return s; };
  $('cestaLista').replaceChildren(...lista.map((x) => {
    const fila = document.createElement('li'), datos = document.createElement('div'), mandos = document.createElement('div'), jugadores = x.l && leerEquipo(x.l);
    const cambiar = (y) => { cesta = cesta.map((z) => (z === x ? { ...x, ...y } : z)); if (editando === x) editando = null; guardarCesta(); };
    if (x.foto) { const i = new Image(88, 73); i.alt = ''; i.src = x.foto; fila.append(i); }
    mandos.className = 'mandos';
    const p = precioCesta([x]);
    datos.append(texto('cestaNombre', x.t + (x === editando ? ' (cambiándolo)' : '')), texto('cestaDe', descripcion(x)));
    if (jugadores) datos.append(texto('cestaDe', jugadores.map((j) => [j.dorsal, j.nombre].filter(Boolean).join(' ')).join(', ')));
    if (mia && !x.l) {
      const n = document.createElement('input');
      n.type = 'number'; n.min = 1; n.max = MAX_PIEZAS; n.value = x.n; n.setAttribute('aria-label', 'Cuántas de ' + x.t);
      n.onchange = () => cambiar({ n: Math.max(1, Math.min(MAX_PIEZAS, Math.floor(Number(n.value)) || 1)) });
      mandos.append(boton('−', 'Una menos', () => cambiar({ n: Math.max(1, x.n - 1) })), n, boton('+', 'Una más', () => cambiar({ n: Math.min(MAX_PIEZAS, x.n + 1) })));
    } else mandos.append(texto('cestaDe', `${cuantasDe(x)} ${cuantasDe(x) === 1 ? 'pieza' : 'piezas'}`));
    mandos.append(texto('cestaPrecio', p.peanas ? euros(p.total) : 'A consultar'));
    datos.append(mandos);
    if (!esFicha(disenoEntero(x.d)) && cuantasDe(x) > 1) {
      if (mia) {
        const e = document.createElement('label'), c = document.createElement('input');
        e.className = 'cestaIgual'; c.type = 'checkbox'; c.checked = !x.igual; c.onchange = () => cambiar({ igual: !c.checked });
        e.append(c, 'Cada una con los objetos en distinto sitio'); datos.append(e);
      } else datos.append(texto('cestaDe', x.igual ? 'Todas iguales' : 'Cada una con los objetos en distinto sitio'));
    }
    const pie = document.createElement('div'); pie.className = 'mandos';
    if (mia) pie.append(x === editando ? boton('↩ Dejarlo como estaba', 'No cambiar este diseño', () => { editando = null; pintarCesta(); }) : boton('✏️ Cambiar', 'Cambiar este diseño', () => { editando = x; verDiseno(x); }), boton('🗑 Quitar', 'Quitar de la cesta', () => { cesta = cesta.filter((z) => z !== x); if (editando === x) editando = null; guardarCesta(); }));
    else pie.append(boton('👁 Ver', 'Ver este diseño', () => verDiseno(x)));
    datos.append(pie); fila.append(datos);
    return fila;
  }));
  if (!lista.length) return;
  const p = precioCesta(lista);
  $('cestaDetalle').replaceChildren(...p.lineas.map(([a, c]) => { const f = document.createElement('div'); f.className = 'precioFila'; f.append(texto('', a), texto('', c ? euros(c) : 'gratis')); return f; }));
  $('cestaTotal').textContent = textoTotal(p);
}
function abrirCesta(pedido = null) { recibida = pedido; pintarCesta(); if (!$('cesta').open) $('cesta').showModal(); $('cesta').scrollTop = 0; }
const guardarLista = () => { try { localStorage.setItem(CLAVE_EQUIPO, $('equipoLista').value); } catch {} pintarEquipo(); };
// Un enlace de pedido en la dirección de la página
async function abrirPedidoDeEnlace(direccion) {
  try { const p = await leerPedido(direccion); if (p) abrirCesta(p); }
  catch (e) { console.warn(e); avisar('El enlace del pedido está incompleto o estropeado: pide que te lo manden otra vez.'); }
}
function iniciarCesta() {
  try { $('equipoLista').value = localStorage.getItem(CLAVE_EQUIPO) || ''; } catch {}
  try { cesta = (JSON.parse(localStorage.getItem(CLAVE_CESTA)) || []).filter((x) => { try { piezasDe(x); return true; } catch { return false; } }); } catch { cesta = []; }
  const hecho = (b) => { const antes = b.textContent; b.textContent = '✅ En la cesta'; setTimeout(() => { if (b.textContent === '✅ En la cesta') { b.textContent = antes; pintarCesta(); } }, 1600); };
  $('equipoLista').addEventListener('input', () => { guardarLista(); pintarPrecio(); });
  $('anadir').onclick = () => { if (ocupadoGen) return; const cambio = !!editando; if (anadir(false)) { if (cambio) abrirCesta(); else hecho($('anadir')); } };
  $('equipoAnadir').onclick = () => { if (!ocupadoGen && anadir(true)) abrirCesta(); };
  $('cestaVer').onclick = () => abrirCesta(recibida);
  $('cestaCerrar').onclick = $('cestaSeguir').onclick = () => $('cesta').close();
  $('cesta').addEventListener('click', (e) => { if (e.target === $('cesta')) $('cesta').close(); });       // pulsar fuera la cierra
  $('cesta').addEventListener('close', () => { if (!mirando) recibida = null; mirando = false; pintarCesta(); });
  $('cestaPasar').onclick = () => { cesta = [...cesta, ...recibida].slice(0, MAX_CESTA); recibida = null; guardarCesta(); };
  $('cestaVaciar').onclick = () => {
    const b = $('cestaVaciar');
    if (!b.dataset.confirmar) { b.dataset.confirmar = 1; b.textContent = '¿Seguro?'; setTimeout(() => { delete b.dataset.confirmar; b.textContent = 'Vaciar'; }, 3000); return; }
    cesta = []; editando = null; guardarCesta();
  };
  const copiar = async (b) => {
    const antes = b.dataset.texto ??= b.textContent, mensaje = mensajeCesta(cesta, enlaceCesta || await enlacePedido(cesta));
    try { await navigator.clipboard.writeText(mensaje); b.textContent = '✅ Copiado: pégalo en WhatsApp o en un correo'; }
    catch { $('cestaTexto').hidden = false; $('cestaTexto').value = mensaje; $('cestaTexto').select(); b.textContent = '👉 Copia el texto de abajo'; }
    setTimeout(() => { b.textContent = antes; }, 6000);
  };
  $('cestaCopiar').onclick = () => copiar($('cestaCopiar'));
  $('cestaPedir').onclick = () => {
    const url = enlaceCesta && 'https://wa.me/?text=' + encodeURIComponent(mensajeCesta(cesta, enlaceCesta));
    if (!url || url.length > LARGO_WHATSAPP) copiar($('cestaPedir')); else window.open(url, '_blank', 'noopener');
  };
  guardarCesta();
}
// Debajo del precio del diseño, el de la lista del equipo
precioExtra = (op, tam) => {
  const jugadores = leerEquipo($('equipoLista').value);
  if (!jugadores.length) return null;
  const base = conSitioParaNombre(op, jugadores);
  return [`La lista del equipo (${jugadores.length})`, calcularPedido(jugadores.map((j) => piezaDe({ ...base, nombre: j.nombre, dorsal: j.dorsal }, precios.tabla[j.tam] ? j.tam : tam)), op.iman, usaEscudo(op))];
};
