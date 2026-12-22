// =====================================================================
//  La app: panel de opciones, visor 3D, guardar STL, lote y recetas.
//  THREE, OrbitControls y ModuloManifold los deja preparados index.html.
// =====================================================================

const $ = (id) => document.getElementById(id);

// Elementos que se pueden elegir (nombre en pantalla y valor inicial)
const ELEMENTOS = [
  ['rocas',      'Rocas',             2],
  ['cristales',  'Cristales',         1],
  ['setas',      'Setas',             0],
  ['raices',     'Raíces',            0],
  ['tentaculos', 'Tentáculos',        0],
  ['calavera',   'Calaveras',         0],
  ['columna',    'Columna rota',      0],
  ['charco',     'Charco',            1],
  ['pared',      'Pared de cueva',    0],
  ['hierba',     'Hierba alta',       0],
  ['muro',       'Muro de ladrillo',  0],
  ['escombros',  'Escombros',         0],
  ['lapidas',    'Lápidas',           0],
  ['armas',      'Armas clavadas',    0],
  ['railes',     'Raíles de mina',    0],
  ['barriles',   'Barriles',          0],
  ['cajas',      'Cajas',             0],
  ['cofre',      'Cofres',            0],
  ['emblema',    'Losa con flor de lis', 0],
  ['sello',      'Sellos de cera',    0],
  ['velas',      'Velas',             0],
  ['hoguera',    'Hoguera',           0],
  ['cadenas',    'Cadenas',           0],
  ['libros',     'Libros',            0],
  ['huesos',     'Huesos',            0],
  ['cables',     'Cables',            0],
  ['casquillos', 'Casquillos',        0],
  ['municion',   'Caja de munición',  0],
  ['alambre',    'Alambre de espino', 0],
  ['pelota',     'Pelota con pinchos', 0],
  ['casco',      'Casco',             0],
  ['guante',     'Guante',            0],
  ['hombrera',   'Hombrera',          0],
  ['poste',      'Poste de anotación', 0],
  ['dientes',    'Dientes',           0],
];

// Atajos: cada ambiente pone suelo, textura y elementos de golpe
const AMBIENTES = {
  mazmorra:   { suelo: 'losas',  textura: 'rugosa',     e: { rocas: 1, calavera: 2, columna: 1, muro: 1, escombros: 1 } },
  cueva:      { suelo: 'roca',   textura: 'estratos',   e: { rocas: 3, cristales: 2, setas: 1, pared: 2, charco: 1 } },
  volcan:     { suelo: 'lava',   textura: 'erosionada', e: { rocas: 2, calavera: 1, charco: 2 } },
  bosque:     { suelo: 'cesped', textura: 'rugosa',     e: { rocas: 1, setas: 2, raices: 2, hierba: 3 } },
  ciudad:     { suelo: 'ciudad', textura: 'rugosa',     e: { muro: 2, escombros: 2, barriles: 1, cajas: 1, columna: 1 } },
  taberna:    { suelo: 'madera', textura: 'lisa',       e: { barriles: 1, cajas: 3 } },
  tundra:     { suelo: 'nieve',  textura: 'rugosa',     e: { rocas: 2, cristales: 1 } },
  cementerio: { suelo: 'tierra', textura: 'rugosa',     e: { lapidas: 2, hierba: 2, calavera: 1, rocas: 1 } },
  mina:       { suelo: 'roca',   textura: 'estratos',   e: { railes: 2, rocas: 2, cajas: 1, escombros: 1 } },
  batalla:    { suelo: 'tierra', textura: 'erosionada', e: { armas: 3, calavera: 2, escombros: 1, rocas: 1 } },
  abismo:     { suelo: 'roca',   textura: 'erosionada', e: { tentaculos: 2, rocas: 2, cristales: 1, charco: 1 } },
  tesoro:     { suelo: 'losas',  textura: 'picada',     e: { cofre: 2, calavera: 1, columna: 1, rocas: 1 } },
  templo:     { suelo: 'chapas', textura: 'rugosa',     e: { velas: 1, sello: 1, emblema: 1, calavera: 1, escombros: 1 } },
  santuario:  { suelo: 'hexagonos', textura: 'lisa',  e: { velas: 1, sello: 1 },
                o: { florBaldosas: true, zona: 'lado', suelo2: 'ladrillos', franjaTexto: 'PAX', aro: 'no', medallon: false } },
  calabozo:   { suelo: 'losas',  textura: 'picada',     e: { cadenas: 2, calavera: 2, huesos: 1, escombros: 1, charco: 1 } },
  campamento: { suelo: 'tierra', textura: 'rugosa',     e: { hoguera: 1, rocas: 1, hierba: 1, barriles: 1 } },
  biblioteca: { suelo: 'madera', textura: 'lisa',       e: { libros: 2, velas: 1, sello: 1 } },
  secano:     { suelo: 'tierra', textura: 'erosionada', e: { huesos: 2, calavera: 1, rocas: 1 } },
  nave:       { suelo: 'chapas', textura: 'lisa',       e: { cables: 2, municion: 1, casquillos: 1, barriles: 1 } },
  trinchera:  { suelo: 'tierra', textura: 'erosionada', e: { alambre: 1, casquillos: 2, municion: 1, escombros: 1, charco: 1 } },
  colmena:    { suelo: 'ciudad', textura: 'rugosa',     e: { cables: 1, escombros: 2, muro: 1, casquillos: 1, columna: 1 } },
  estadio:    { suelo: 'cesped', textura: 'rugosa',     e: { pelota: 1, casco: 1, guante: 1, hierba: 1 }, o: { lineas: 'cruces' } },
  anotacion:  { suelo: 'cesped', textura: 'rugosa',     e: { poste: 1, pelota: 1, dientes: 1 }, o: { lineas: 'cruces', lineaCampo: 'anotacion' } },
  cruce:      { suelo: 'cesped', textura: 'rugosa',     e: { casco: 1, dientes: 1, hierba: 1 }, o: { lineas: 'cuadricula' } },
  banda:      { suelo: 'cesped', textura: 'rugosa',     e: { casco: 1, guante: 1, hierba: 1 }, o: { lineas: 'cruces', lineaCampo: 'banda' } },
  centro:     { suelo: 'cesped', textura: 'rugosa',     e: { pelota: 1, dientes: 1, hierba: 1 }, o: { lineas: 'cruces', lineaCampo: 'centro' } },
  barrizal:   { suelo: 'tierra', textura: 'erosionada', e: { charco: 2, dientes: 1, casco: 1 }, o: { lineas: 'cruces' } },
  helado:     { suelo: 'nieve',  textura: 'rugosa',     e: { pelota: 1, dientes: 1, rocas: 1 }, o: { lineas: 'cruces', lineaCampo: 'zona' } },
};
const NIVELES = ['no', 'poco', 'medio', 'mucho'];

const cont = $('elementos');
for (const [id, nombre, ini] of ELEMENTOS) {
  const fila = document.createElement('div');
  fila.className = 'elem';
  fila.id = 'fila_' + id;
  fila.innerHTML = `<label for="e_${id}">${nombre}</label><input type="range" min="0" max="3" step="1" value="${ini}" id="e_${id}"><span class="nivel" id="n_${id}">${NIVELES[ini]}</span>`;
  cont.appendChild(fila);
}
// Al abrir, todo como viene de fábrica (al recargar, el navegador a veces recuerda a medias lo de la
// última vez; y el enlace para compartir necesita saber cómo sale la app de fábrica)
for (const el of document.querySelectorAll('#opciones select, #opciones input')) {
  if (el.type === 'checkbox') el.checked = el.defaultChecked;
  else if (el.tagName === 'SELECT') el.value = ([...el.options].find(o => o.defaultSelected) ?? el.options[0])?.value ?? '';
  else el.value = el.defaultValue;
}

// =====================================================================
//  Visor 3D
// =====================================================================
const lienzo = $('lienzo');
const render = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true });
render.setPixelRatio(window.devicePixelRatio);
const escena = new THREE.Scene();
escena.background = new THREE.Color(0x232227);
const camara = new THREE.PerspectiveCamera(35, 1, 0.1, 1000);
const controles = new OrbitControls(camara, lienzo);
controles.enableDamping = true;
escena.add(new THREE.HemisphereLight(0xdcd6ff, 0x2a2430, 1.1));
const sol = new THREE.DirectionalLight(0xffffff, 2.2); sol.position.set(-30, -20, 50); escena.add(sol);
const contra = new THREE.DirectionalLight(0x9fe8ff, 0.7); contra.position.set(30, 40, 20); escena.add(contra);
const material = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0.0, flatShading: true, vertexColors: true });
let malla = null, mallaActual = null, tiposActuales = {}, tamanoVista = 0;

// Colores de la vista pintada (solo para la pantalla)
const COLORES = {
  peana: 0x26242b, roca: 0x535061, pared: 0x4f4b5e, columna: 0x8d8790, escalon: 0x6c6676,
  cristal: 0x3fd9c4, seta: 0x9b5bbf, raiz: 0x6b4a33, hueso: 0xe4d8bc, agua: 0x2b8d99, tentaculo: 0x8a4f9e,
  suelo_losas: 0x6f6680, suelo_adoquines: 0x6f6680, suelo_tierra: 0x7a6650, suelo_roca: 0x67607a,
  suelo_lava: 0x2e2628, lava: 0xff6a1a, suelo_cesped: 0x4d6b2e, hierba: 0x74a33c,
  suelo_ciudad: 0x7f7b77, suelo_madera: 0x7b5534, suelo_nieve: 0xe6edf5,
  metal: 0x3c3f44, ladrillo: 0x9a5a45, madera: 0x8a5f37, lapida: 0x8b8695, placa: 0x4a4458, letras: 0xd9b45a, adorno: 0xb98a52,
  cuero: 0x7a4a2b, casco: 0x9c2f2a, suelo_chapas: 0x5d6068, suelo_rejilla: 0x5d6068,
  suelo_hexagonos: 0xcfc3a4, suelo_ladrillos: 0x9a4f3c, flor_suelo: 0xc9a43a, marco: 0x6e7078,
  brasas: 0x7a2e12, cable: 0x2a2b30, laton: 0xc9a043, municion: 0x56613f, poste: 0xff7a1a, sangre: 0x7d1414, linea: 0xf0f0ea, escudo: 0xd8c27a, escudo1: 0x6e5630, escudo2: 0xa8874c, escudo3: 0xe2cc8e,
  cera: 0xe2d8bd, llama: 0xffb040, sello: 0x9a1f22, pergamino: 0xd8c49a,
};
const BRILLAN = new Set(['lava', 'agua', 'suelo_nieve', 'letras', 'placa', 'llama', 'linea']);   // estos no se oscurecen con el "lavado"
const GRIS_RESINA = 0x8c849a;

function ajustar() {
  const w = lienzo.clientWidth, h = lienzo.clientHeight;
  render.setSize(w, h, false); camara.aspect = w / h; camara.updateProjectionMatrix();
}
window.addEventListener('resize', ajustar);
(function bucle() { requestAnimationFrame(bucle); controles.update(); render.render(escena, camara); })();

// Un color por triángulo según de qué pieza viene; lo más hundido, algo más oscuro (como un lavado)
function colores(mesh, pos) {
  const nTri = mesh.triVerts.length / 3, col = new Float32Array(nTri * 9);
  const pintada = $('pintada').checked;
  const c = new THREE.Color();
  let zMin = Infinity;
  for (let i = 2; i < pos.length; i += 3) zMin = Math.min(zMin, pos[i]);
  for (let r = 0; r < mesh.runOriginalID.length; r++) {
    const tipo = tiposActuales[mesh.runOriginalID[r]] ?? 'roca';
    for (let t = mesh.runIndex[r] / 3; t < mesh.runIndex[r + 1] / 3; t++) {
      c.setHex(pintada ? (COLORES[tipo] ?? COLORES.roca) : GRIS_RESINA);
      if (pintada && tipo !== 'peana' && !BRILLAN.has(tipo)) {
        const z = (pos[t * 9 + 2] + pos[t * 9 + 5] + pos[t * 9 + 8]) / 3 - zMin;
        const luz = Math.max(0.55, Math.min(1.05, 0.6 + (z - 2.8) * 0.45)) * (0.94 + 0.12 * ((t * 2654435761 >>> 0) % 100) / 100);
        c.multiplyScalar(luz);
      }
      for (let j = 0; j < 3; j++) { col[t * 9 + j * 3] = c.r; col[t * 9 + j * 3 + 1] = c.g; col[t * 9 + j * 3 + 2] = c.b; }
    }
  }
  return col;
}

function mostrar(mesh, tamano) {   // tamano: lo más largo de la peana, en mm
  const n = mesh.numProp, vp = mesh.vertProperties, tv = mesh.triVerts;
  const pos = new Float32Array(tv.length * 3);
  for (let i = 0; i < tv.length; i++) {
    pos[i * 3] = vp[tv[i] * n]; pos[i * 3 + 1] = vp[tv[i] * n + 1]; pos[i * 3 + 2] = vp[tv[i] * n + 2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colores(mesh, pos), 3));
  geo.computeVertexNormals();
  if (malla) { escena.remove(malla); malla.geometry.dispose(); }
  malla = new THREE.Mesh(geo, material);
  malla.rotation.x = -Math.PI / 2;   // en la impresora Z es "arriba"; en el visor es Y
  escena.add(malla);
  pintarMarcas();                    // las chinchetas, a la altura de la peana nueva
  if (tamano !== tamanoVista) {      // recolocar la cámara solo si cambia el tamaño
    tamanoVista = tamano;
    const dist = tamano * 1.8 / Math.min(1, camara.aspect);   // más lejos si la ventana es estrecha
    camara.position.set(0, dist * 0.62, dist * 0.78);
    controles.target.set(0, 3, 0);
  }
}

// =====================================================================
//  Crear una peana. Se le encarga al trabajador de segundo plano
//  (trabajador.js) para que la ventana no se congele; si el navegador no
//  lo permite (por ejemplo, abriendo el archivo con doble clic), se hace
//  aquí mismo, como antes. Devuelve la malla y los datos para el panel.
// =====================================================================
let trabajador = null, nPedido = 0, enSegundoPlano = false;
const pedidos = {};
function pedirAlTrabajador(op) {
  return new Promise((ok, mal) => { const id = ++nPedido; pedidos[id] = { ok, mal }; trabajador.postMessage({ id, op }); });
}
const trabajadorListo = (async () => {
  if (location.protocol === 'file:' || !window.Worker) return false;
  try {
    trabajador = new Worker('js/trabajador.js');
    trabajador.onmessage = ({ data }) => {
      const p = pedidos[data.id]; delete pedidos[data.id];
      if (data.ok) p?.ok(data.r); else p?.mal(new Error(data.error));
    };
    trabajador.onerror = (e) => {       // si el trabajador se rompe, los encargos pendientes fallan
      for (const id in pedidos) { pedidos[id].mal(new Error(e.message || 'el trabajador falló')); delete pedidos[id]; }
    };
    await pedirAlTrabajador(null);        // "¿estás listo?" (la primera vez descarga las librerías)
    enSegundoPlano = true;
    return true;
  } catch (e) {
    console.warn('Sin segundo plano, se calcula en la página:', e);
    trabajador?.terminate(); trabajador = null;
    return false;
  }
})();
async function crearPeana(op) {
  // si el trabajador tarda en arrancar (primera visita, internet lento), espera hasta 30 s; si no, se
  // hace aquí esta vez, y en cuanto el trabajador esté listo se le pasan las siguientes
  if (!enSegundoPlano) await Promise.race([trabajadorListo, new Promise((r) => setTimeout(r, 30000))]);
  if (enSegundoPlano) return pedirAlTrabajador(op);
  // Aquí mismo. Motor nuevo cada vez: así se libera la memoria. Abierta desde un servidor (web o
  // pruebas), el motor se carga de manifold.wasm, al lado de la página; con doble clic, de internet.
  const local = location.protocol !== 'file:';
  const wasm = await ModuloManifold(local ? { locateFile: (f) => new URL(f, location.href).href } : {});
  wasm.setup();
  await prepararLetra(op);            // la letra elegida, si aún no estaba cargada
  await prepararKit(op);             // las piezas del kit de placas que hagan falta (se cargan una vez)
  return generarLista(op, wasm);
}

// =====================================================================
//  Guardar: STL binario, ZIP (para el lote) y descarga
// =====================================================================
function stlDe(mesh) {
  const { numProp: n, vertProperties: vp, triVerts: tv } = mesh;
  const nt = tv.length / 3, buf = new ArrayBuffer(84 + nt * 50), dv = new DataView(buf);
  dv.setUint32(80, nt, true);
  let o = 84;
  for (let t = 0; t < nt; t++) {
    const p = [0, 1, 2].map(j => { const v = tv[t * 3 + j] * n; return [vp[v], vp[v + 1], vp[v + 2]]; });
    const ux = p[1][0] - p[0][0], uy = p[1][1] - p[0][1], uz = p[1][2] - p[0][2];
    const wx = p[2][0] - p[0][0], wy = p[2][1] - p[0][1], wz = p[2][2] - p[0][2];
    const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx, l = Math.hypot(nx, ny, nz) || 1;
    for (const c of [nx / l, ny / l, nz / l]) { dv.setFloat32(o, c, true); o += 4; }
    for (const v of p) for (const c of v) { dv.setFloat32(o, c, true); o += 4; }
    o += 2;
  }
  return new Uint8Array(buf);
}

// ZIP sin comprimir (los STL apenas se comprimen y así es sencillo)
const TABLA_CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = TABLA_CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function hacerZip(archivos) {
  const hoy = new Date(), fecha = ((hoy.getFullYear() - 1980) << 9) | ((hoy.getMonth() + 1) << 5) | hoy.getDate();
  const partes = [], central = [];
  let offset = 0;
  for (const { nombre, datos } of archivos) {
    const nb = new TextEncoder().encode(nombre), crc = crc32(datos);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(12, fecha, true);
    h.setUint32(14, crc, true); h.setUint32(18, datos.length, true); h.setUint32(22, datos.length, true); h.setUint16(26, nb.length, true);
    partes.push(h.buffer, nb, datos);
    const cd = new DataView(new ArrayBuffer(46));
    cd.setUint32(0, 0x02014b50, true); cd.setUint16(4, 20, true); cd.setUint16(6, 20, true); cd.setUint16(14, fecha, true);
    cd.setUint32(16, crc, true); cd.setUint32(20, datos.length, true); cd.setUint32(24, datos.length, true);
    cd.setUint16(28, nb.length, true); cd.setUint32(42, offset, true);
    central.push(cd.buffer, nb);
    offset += 30 + nb.length + datos.length;
  }
  const tam = central.reduce((s, b) => s + b.byteLength, 0);
  const fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true);
  fin.setUint32(12, tam, true); fin.setUint32(16, offset, true);
  return new Blob([...partes, ...central, fin.buffer]);
}

// En claude.ai la página no puede descargar por sí misma: se lo pide al sistema de descargas
let descargas = null;
window.claude?.use?.('downloads').then((d) => { descargas = d; }).catch(() => {});
async function guardarArchivo(nombre, datos) {
  if (descargas) {
    try { await descargas.save({ filename: nombre, data: datos instanceof Blob ? datos : new Blob([datos]) }); }
    catch (e) {
      if (e?.code === 'host_unavailable') avisar('Para guardar el archivo abre la página en un navegador o en el ordenador.');
      else if (e?.code !== 'declined') avisar('No se pudo guardar (' + (e?.code || e) + ').');
    }
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(datos instanceof Blob ? datos : new Blob([datos], { type: 'model/stl' }));
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// nombre del archivo; para la placa suelta, con el nombre escrito (sin caracteres raros)
const limpio = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'placa';
// "32" o "60x35" (para nombres de archivo y avisos); con "largo", solo lo más largo, en número
const medida = (op, largo) => op.ovalo ? (largo ? Number(op.ovalo.split('x')[0]) : op.ovalo) : op.tamano;
const nombreDe = (op) => op.placa === 'suelta' ? `placa-${limpio(op.nombre)}-${medida(op)}mm.stl`
  : `${op.tapa ? 'tapa' : 'peana'}-${medida(op)}mm-${op.suelo}-${op.semilla}.stl`;

// =====================================================================
//  Panel de opciones
// =====================================================================
// Formas y adornos del kit de placas (kit/indice.js)
for (const [clave, f] of Object.entries(KIT.formas)) $('formasKit').appendChild(new Option(f.nombre, 'kit:' + clave));
$('estiloPlaca').value = 'kit:clasica';
// Las letras que se pueden elegir (la lista está en placa.js)
$('letra').replaceChildren(...Object.entries(LETRAS_PLACA).map(([clave, [nombre]]) => new Option(nombre, clave)));
for (const n of [1, 2]) for (const [clave, a] of Object.entries(KIT.adornos)) $('adorno' + n).add(new Option(a.nombre, clave));
// Cada versión de un adorno sabe con qué formas encaja (las demás no se ofrecen: quedarían flotando)
const formaElegida = () => $('estiloPlaca').value.slice(4);
function rellenarVersiones(n, elegida) {
  const sel = $('version' + n), a = KIT.adornos[$('adorno' + n).value];
  const antes = elegida ?? Number(sel.value);
  sel.textContent = '';
  (a?.variantes ?? []).forEach(([nombre, , formas], i) => { if (formas.includes(formaElegida())) sel.add(new Option(nombre, i)); });
  if ([...sel.options].some(o => Number(o.value) === antes)) sel.value = antes;
}
// Al cambiar de forma: se apagan los adornos que no tienen ninguna versión para ella
function actualizarAdornos() {
  for (const n of [1, 2]) {
    const sel = $('adorno' + n);
    for (const o of sel.options) if (o.value) o.disabled = !KIT.adornos[o.value].variantes.some(v => v[2].includes(formaElegida()));
    if (sel.selectedOptions[0]?.disabled) sel.value = '';
    rellenarVersiones(n);
  }
}
actualizarAdornos();

// =====================================================================
//  Géneros: Fantasía, Sci-fi y Fantasy football. Solo cambian lo que se
//  ve en el panel (ambientes, suelos, elementos y opciones); lo que ya
//  está elegido se sigue viendo aunque sea de otro género.
// =====================================================================
const GENEROS = {
  fantasia: {
    amb: ['mazmorra', 'calabozo', 'cueva', 'volcan', 'bosque', 'campamento', 'ciudad', 'taberna', 'biblioteca', 'tundra', 'cementerio', 'secano', 'mina', 'batalla', 'abismo', 'tesoro'],
    suelos: ['losas', 'adoquines', 'tierra', 'roca', 'lava', 'cesped', 'ciudad', 'madera', 'nieve', 'hexagonos', 'ladrillos', 'liso'],
    e: ['rocas', 'cristales', 'setas', 'raices', 'tentaculos', 'calavera', 'columna', 'charco', 'pared', 'hierba', 'muro', 'escombros', 'lapidas',
        'armas', 'railes', 'barriles', 'cajas', 'cofre', 'velas', 'sello', 'emblema', 'hoguera', 'cadenas', 'libros', 'huesos'],
  },
  scifi: {
    amb: ['templo', 'santuario', 'nave', 'trinchera', 'colmena'],
    suelos: ['chapas', 'rejilla', 'hexagonos', 'ladrillos', 'losas', 'ciudad', 'tierra', 'roca', 'lava', 'nieve', 'liso'],
    e: ['rocas', 'cristales', 'calavera', 'columna', 'charco', 'muro', 'escombros', 'barriles', 'cajas', 'emblema', 'sello', 'velas',
        'cables', 'casquillos', 'municion', 'alambre', 'cadenas', 'huesos', 'armas'],
  },
  football: {
    amb: ['estadio', 'anotacion', 'cruce', 'banda', 'centro', 'barrizal', 'helado'],
    suelos: ['cesped', 'tierra', 'nieve', 'losas', 'roca', 'liso'],
    e: ['pelota', 'casco', 'guante', 'hombrera', 'poste', 'dientes', 'hierba', 'charco', 'rocas', 'calavera', 'escombros', 'huesos'],
  },
};
let genero = 'todo';
try { genero = localStorage.getItem('peanas-genero') || 'todo'; } catch {}
if (genero !== 'todo' && !GENEROS[genero]) genero = 'todo';
function aplicarGenero() {
  const g = GENEROS[genero];
  for (const b of document.querySelectorAll('#generos button')) b.classList.toggle('activo', b.dataset.g === genero);
  for (const grupo of $('ambiente').querySelectorAll('optgroup')) grupo.hidden = !!g && grupo.dataset.genero !== genero;
  for (const id of ['suelo', 'suelo2'])
    for (const o of $(id).options) o.hidden = !!g && !g.suelos.includes(o.value) && o.value !== $(id).value;
  for (const [id] of ELEMENTOS) $('fila_' + id).hidden = !!g && !g.e.includes(id) && $('e_' + id).value === '0';
  // opciones solo de algunos géneros: se esconden si no se están usando
  for (const fila of document.querySelectorAll('#opciones label[data-genero]')) {
    const el = fila.querySelector('input, select');
    const enUso = !el.disabled && (el.type === 'checkbox' ? el.checked : el.value !== 'no');
    fila.hidden = !!g && !fila.dataset.genero.split(' ').includes(genero) && !enUso;
  }
}
for (const b of document.querySelectorAll('#generos button')) b.onclick = () => {
  genero = b.dataset.g;
  try { localStorage.setItem('peanas-genero', genero); } catch {}
  aplicarGenero();
};

// el suelo de la segunda zona: los mismos que el principal
for (const o of $('suelo').options) $('suelo2').add(new Option(o.text, o.value));
$('suelo2').value = 'ladrillos';

// =====================================================================
//  Mi escudo: la imagen se reduce a unos 120 píxeles y se separa en sus
//  colores principales (hasta 5). Cada color tiene una altura: nada (es
//  el fondo), baja, media o alta; así sale en relieve con volumen.
//  Se guarda como tiras de píxeles por fila (ver escudo.js):
//    { w, h, capas: [{ f, a, color }] }   (a: 0 nada, 1 baja, 2 media, 3 alta)
//  Los escudos subidos se guardan en este navegador con su nombre.
// =====================================================================
const CLAVE_ESCUDO = 'generador-peanas.escudo', CLAVE_ESCUDOS = 'generador-peanas.escudos', CLAVE_NOMBRE_ESCUDO = 'generador-peanas.escudoNombre';
const ALTURAS = ['Nada', 'Baja', 'Media', 'Alta'];
let escudo = null;
// los de antes (una sola capa, sin colores) siguen valiendo
const comoCapas = (e) => (!e ? null : e.capas ? e : { w: e.w, h: e.h, capas: [{ f: e.f, a: 3, color: '#3a3226' }] });
try { escudo = comoCapas(JSON.parse(localStorage.getItem(CLAVE_ESCUDO))); } catch {}
// tiras <-> filas de píxeles (true = es de esa capa)
function aTiras(filas, w) {
  return filas.map(f => {
    const t = [];
    for (let x = 0; x < w; ) {
      if (!f[x]) { x++; continue; }
      const a = x; while (x < w && f[x]) x++;
      t.push(a.toString(36) + '-' + x.toString(36));
    }
    return t.join(',');
  }).join(';');
}
function deTiras(f, w) {
  return f.split(';').map(fila => {
    const r = new Array(w).fill(false);
    if (fila) for (const t of fila.split(',')) { const [a, b] = t.split('-').map(v => parseInt(v, 36)); for (let x = a; x < b; x++) r[x] = true; }
    return r;
  });
}
// La vista: cada color en gris según su altura (cuanto más alto, más oscuro), como saldrá el relieve
function pintarEscudo() {
  const lz = $('escudoVista'), g = lz.getContext('2d'), L = lz.width;
  g.clearRect(0, 0, L, L);
  if (!escudo) { g.fillStyle = '#999'; g.font = '28px sans-serif'; g.textAlign = 'center'; g.fillText('?', L / 2, L * 0.68); }
  else {
    const esc = Math.min(L / escudo.w, L / escudo.h), ox = (L - escudo.w * esc) / 2, oy = (L - escudo.h * esc) / 2;
    for (const capa of escudo.capas) {
      if (!capa.a) continue;
      g.fillStyle = ['', '#b9ae98', '#7d705a', '#3a3226'][capa.a];
      deTiras(capa.f, escudo.w).forEach((fila, j) => fila.forEach((v, i) => { if (v) g.fillRect(ox + i * esc, oy + j * esc, esc + 0.3, esc + 0.3); }));
    }
  }
  // un mando por color: su muestra y la altura
  const caja = $('escudoColores');
  caja.textContent = '';
  if (!escudo) return;
  escudo.capas.forEach((capa, i) => {
    const l = document.createElement('label');
    l.className = 'colorEscudo';
    l.title = 'Altura de este color en el relieve';
    const m = document.createElement('span'); m.className = 'muestra'; m.style.background = capa.color;
    const s = document.createElement('select');
    ALTURAS.forEach((n, k) => s.add(new Option(n, k, false, k === capa.a)));
    s.addEventListener('change', () => { capa.a = Number(s.value); ponerEscudo(escudo); pedirPeana(); });
    l.append(m, s);
    caja.appendChild(l);
  });
}
function ponerEscudo(e) {
  escudo = comoCapas(e);
  // si es uno de la lista, la lista se queda al día (con las alturas que elijas); y se recuerda cuál es
  const n = $('escudoLista').value, todos = leerEscudos();
  try { localStorage.setItem(CLAVE_ESCUDO, JSON.stringify(escudo)); localStorage.setItem(CLAVE_NOMBRE_ESCUDO, n); } catch {}
  if (n && todos[n]) { todos[n] = escudo; guardarEscudos(todos); }
  pintarEscudo();
}
function leerEscudos() { try { return JSON.parse(localStorage.getItem(CLAVE_ESCUDOS)) || {}; } catch { return {}; } }
function guardarEscudos(t) { try { localStorage.setItem(CLAVE_ESCUDOS, JSON.stringify(t)); return true; } catch { return false; } }
function pintarListaEscudos(elegido) {
  const t = leerEscudos(), lista = $('escudoLista'), nombres = Object.keys(t).sort((a, b) => a.localeCompare(b, 'es'));
  lista.textContent = '';
  lista.add(new Option(nombres.length ? '— mis escudos —' : '(ninguno guardado)', ''));
  for (const n of nombres) lista.add(new Option(n, n, false, n === elegido));
  $('escudoBorrar').disabled = !nombres.length;
}

// Lee la imagen y la separa en sus colores principales
async function leerImagenEscudo(archivo) {
  const img = await createImageBitmap(archivo);
  const T = 120, esc = T / Math.max(img.width, img.height);
  const w = Math.max(1, Math.round(img.width * esc)), h = Math.max(1, Math.round(img.height * esc));
  const lz = document.createElement('canvas'); lz.width = w; lz.height = h;
  const g = lz.getContext('2d'); g.drawImage(img, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data;
  // los píxeles que se ven (los transparentes son fondo)
  const px = [];
  for (let i = 0; i < w * h; i++) if (d[i * 4 + 3] >= 128) px.push(i);
  if (!px.length) return null;
  const rgb = (i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];
  const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  // colores de partida: el más repetido y luego, uno a uno, el más distinto a los que ya hay
  const K = 5, centros = [];
  const cuenta = new Map();
  for (const i of px) { const c = rgb(i).map(v => v >> 4), k = c.join(','); cuenta.set(k, (cuenta.get(k) || 0) + 1); }
  const top = [...cuenta.entries()].sort((a, b) => b[1] - a[1]);
  centros.push(top[0][0].split(',').map(v => v * 16 + 8));
  while (centros.length < K) {
    let mejor = null, md = 0;
    for (const [k, n] of top.slice(0, 200)) {
      if (n < px.length * 0.01) continue;
      const c = k.split(',').map(v => v * 16 + 8), m = Math.min(...centros.map(x => dist(c, x)));
      if (m > md) { md = m; mejor = c; }
    }
    if (!mejor || md < 40 * 40) break;                    // ya no hay colores claramente distintos
    centros.push(mejor);
  }
  // unas vueltas de k-medias para ajustar los colores
  const grupo = new Int8Array(w * h).fill(-1);
  for (let vuelta = 0; vuelta < 8; vuelta++) {
    const suma = centros.map(() => [0, 0, 0, 0]);
    for (const i of px) {
      const c = rgb(i);
      let k = 0, md = Infinity;
      centros.forEach((x, j) => { const m = dist(c, x); if (m < md) { md = m; k = j; } });
      grupo[i] = k; suma[k][0] += c[0]; suma[k][1] += c[1]; suma[k][2] += c[2]; suma[k][3]++;
    }
    suma.forEach((s, j) => { if (s[3]) centros[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
  }
  // limpieza: cada píxel toma el color que más hay a su alrededor (quita el ruido de los JPG)
  const limpio = new Int8Array(grupo);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = new Map();
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const xx = x + dx, yy = y + dy;
      if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
      const k = grupo[yy * w + xx]; n.set(k, (n.get(k) || 0) + 1);
    }
    let mk = grupo[y * w + x], mn = 0;
    for (const [k, v] of n) if (v > mn) { mn = v; mk = k; }
    limpio[y * w + x] = mk;
  }
  // altura de cada color: el que llena el borde de la imagen es el fondo (nada); los demás,
  // de más oscuro (bajo) a más claro (alto)
  const enBorde = centros.map(() => 0);
  let nBorde = 0;
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const k = limpio[y * w + x]; if (k >= 0) enBorde[k]++; nBorde++; }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const k = limpio[y * w + x]; if (k >= 0) enBorde[k]++; nBorde++; }
  const fondo = enBorde.findIndex(v => v > nBorde * 0.45);
  const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  const orden = centros.map((c, j) => j).filter(j => j !== fondo).sort((a, b) => lum(centros[a]) - lum(centros[b]));
  const alturaDe = {};
  orden.forEach((j, r) => { alturaDe[j] = orden.length === 1 ? 3 : 1 + Math.round(2 * r / (orden.length - 1)); });
  // recorte a lo que sale en relieve, y una capa por color
  let x0 = w, x1 = 0, y0 = h, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = limpio[y * w + x];
    if (k >= 0 && k !== fondo) { x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  }
  if (x1 <= x0) return null;
  const capas = [];
  centros.forEach((c, j) => {
    const filas = [];
    let hay = false;
    for (let y = y0; y < y1; y++) { const f = []; for (let x = x0; x < x1; x++) { const v = limpio[y * w + x] === j; f.push(v); hay ||= v; } filas.push(f); }
    if (!hay) return;
    const hex = '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    capas.push({ f: aTiras(filas, x1 - x0), a: j === fondo ? 0 : alturaDe[j], color: hex });
  });
  return { w: x1 - x0, h: y1 - y0, capas };
}
$('escudoElegir').onclick = () => $('escudoArchivo').click();
$('escudoArchivo').addEventListener('change', async () => {
  const a = $('escudoArchivo').files[0];
  $('escudoArchivo').value = '';
  if (!a) return;
  try {
    const e = await leerImagenEscudo(a);
    if (!e) { avisar('En esa imagen no hay nada que poner en relieve.'); return; }
    // se guarda en la lista con el nombre del archivo
    const todos = leerEscudos();
    let nombre = a.name.replace(/\.[^.]+$/, '').slice(0, 40) || 'Escudo';
    for (let i = 2; todos[nombre] && JSON.stringify(todos[nombre]) !== JSON.stringify(e); i++) nombre = nombre.replace(/ \(\d+\)$/, '') + ` (${i})`;
    todos[nombre] = e;
    if (!guardarEscudos(todos)) avisar('Este navegador no deja guardar más escudos: se usa, pero no se queda en la lista.');
    pintarListaEscudos(nombre);
    ponerEscudo(e);
    if (!$('simbolo').value && !$('escudoSuelo').checked) $('simbolo').value = 'escudo';
    pedirPeana();
  } catch (err) { console.error(err); avisar('No se pudo leer esa imagen: prueba con un PNG o un JPG.'); }
});
$('escudoLista').addEventListener('change', () => {
  const e = leerEscudos()[$('escudoLista').value];
  if (e) { ponerEscudo(e); pedirPeana(); }
});
$('escudoBorrar').onclick = () => {
  const t = leerEscudos(), n = $('escudoLista').value, b = $('escudoBorrar');
  if (!n || !t[n]) return;
  // se pide confirmar pulsando otra vez
  if (b.dataset.confirmar !== n) { b.dataset.confirmar = n; b.textContent = '¿Seguro?'; setTimeout(() => { b.textContent = 'Borrar'; delete b.dataset.confirmar; }, 3000); return; }
  delete t[n]; guardarEscudos(t); b.textContent = 'Borrar'; delete b.dataset.confirmar;
  pintarListaEscudos();
};
try { pintarListaEscudos(localStorage.getItem(CLAVE_NOMBRE_ESCUDO) || ''); } catch { pintarListaEscudos(); }
pintarEscudo();

function leerOpciones() {
  const elementos = {};
  for (const [id] of ELEMENTOS) elementos[id] = Number($('e_' + id).value);
  // ovaladas: "60x35" va en "ovalo", y "tamano" es el diámetro de una redonda de la misma superficie
  // (lo usan los cálculos de cuántas cosas caben)
  const tam = $('tamano').value, ovalo = tam.includes('x') ? tam : '';
  const tamano = ovalo ? Math.round(Math.sqrt(ovalo.split('x').reduce((a, b) => a * b, 1))) : Number(tam);
  return { tamano, ovalo, escala: Number($('escala').value), suelo: $('suelo').value,
           iman: $('iman').value === '0' ? '' : $('iman').value, detalle: $('detalle').value, textura: $('textura').value,
           desgaste: $('desgaste').checked, desnivel: $('desnivel').value, hueca: $('hueca').checked, tapa: $('tapa').checked,
           placa: $('placa').value, nombre: $('nombre').value.trim(), titulo: $('titulo').value.trim(), estiloPlaca: $('estiloPlaca').value,
           letra: $('letra').value, ladoPlaca: $('ladoPlaca').value, marcas: marcas.map(m => ({ ...m })),
           dorsal: $('dorsal').value.replace(/\D/g, '').slice(0, 3), dorsalSitio: $('dorsalSitio').value, agujero: $('agujero').value, simbolo: $('simbolo').value,
           florBaldosas: $('florBaldosas').checked, zona: $('zona').value, zonaFranja: $('zonaFranja').checked, suelo2: $('suelo2').value, franjaTexto: $('franjaTexto').value.trim(),
           lineas: $('lineas').value, lineaCampo: $('lineaCampo').value, cuadros: $('cuadros').checked,
           escudo, escudoSuelo: $('escudoSuelo').checked, medallon: $('medallon').checked, aro: $('aro').value, aroTexto: $('aroTexto').value.trim(),
           adorno1: $('adorno1').value, version1: Number($('version1').value) || 0,
           adorno2: $('adorno2').value, version2: Number($('version2').value) || 0,
           semilla: Math.max(1, Number($('semilla').value) || 1), elementos };
}
const ponerNivel = (id, v) => { $('e_' + id).value = v; $('n_' + id).textContent = NIVELES[v]; };
function ponerOpciones(o) {
  for (const id of ['tamano', 'escala', 'suelo', 'detalle', 'textura', 'desnivel', 'placa', 'nombre', 'titulo', 'estiloPlaca', 'letra', 'ladoPlaca',
                    'zona', 'suelo2', 'franjaTexto', 'aro', 'aroTexto', 'lineas', 'lineaCampo'])
    if (o[id] !== undefined) $(id).value = o[id];
  $('dorsal').value = o.dorsal || ''; $('dorsalSitio').value = o.dorsalSitio || 'canto'; $('agujero').value = o.agujero || ''; $('simbolo').value = o.simbolo || '';
  if (!LETRAS_PLACA[o.letra]) $('letra').value = 'sans';     // una letra que en esta copia no está
  if (o.ovalo) $('tamano').value = o.ovalo;
  $('iman').value = o.iman || '0';
  $('zonaFranja').checked = o.zonaFranja !== false;
  for (const id of ['desgaste', 'hueca', 'tapa', 'florBaldosas', 'medallon', 'cuadros', 'escudoSuelo']) $(id).checked = !!o[id];
  if (o.escudo?.f || o.escudo?.capas) { $('escudoLista').value = ''; ponerEscudo(o.escudo); }
  $('semilla').value = o.semilla || 1;
  for (const [id] of ELEMENTOS) ponerNivel(id, o.elementos?.[id] ?? 0);
  actualizarAdornos();
  for (const n of [1, 2]) { $('adorno' + n).value = o['adorno' + n] || ''; rellenarVersiones(n, o['version' + n] || 0); }
  marcas = (o.marcas || []).map(m => ({ ...m }));
  pintarMarcas();
  $('ambiente').value = '';
  actualizarBloqueos();
  aplicarGenero();
}
// Con "solo tapa" no hay imán ni hueco debajo
function actualizarBloqueos() {
  $('iman').disabled = $('hueca').disabled = $('tapa').checked;
  const conZona = $('zona').value !== 'no';
  $('suelo2').disabled = !conZona;
  $('zonaFranja').disabled = !conZona || $('zona').value === 'manchas';
  $('franjaTexto').disabled = !conZona || !$('zonaFranja').checked || !['lado', 'mitad'].includes($('zona').value);
  $('florBaldosas').disabled = !($('suelo').value === 'hexagonos' || (conZona && $('suelo2').value === 'hexagonos'));
  $('aroTexto').disabled = $('aro').value !== 'texto';
  const sinPlaca = $('placa').value === 'no', soloLetras = $('placa').value === 'canto';
  for (const id of ['nombre', 'ladoPlaca']) $(id).disabled = sinPlaca;
  const conDorsal = /\d/.test($('dorsal').value);
  $('letra').disabled = sinPlaca && !conDorsal;            // el dorsal también usa la letra elegida
  $('dorsalSitio').disabled = sinPlaca || !conDorsal;       // sin placa, el número va en el canto
  for (const id of ['titulo', 'estiloPlaca']) $(id).disabled = sinPlaca || soloLetras;
  // los adornos solo van con las placas del kit (están hechos a su medida)
  const conKit = ($('placa').value === 'pegada' || $('placa').value === 'suelta') && $('estiloPlaca').value.startsWith('kit:');
  for (const n of [1, 2]) { $('adorno' + n).disabled = !conKit; $('version' + n).disabled = !conKit || !$('adorno' + n).value; }
}

const aviso = $('aviso');
const avisar = (texto) => { const p = document.createElement('div'); p.textContent = 'ℹ️ ' + texto; $('info').appendChild(p); };
const NOMBRES_AVISO = { barriles: 'todos los barriles', cajas: 'todas las cajas', cofres: 'todos los cofres', lapidas: 'todas las lápidas' };
const OTROS_AVISOS = { 'placa-tapa': 'Con "solo tapa" no se pone la placa con nombre: hazla suelta.', 'sin-nombre': 'Escribe un nombre para la placa.',
  'escudo-falta': 'Para poner tu escudo, elige primero una imagen en «Mi escudo».' };
let pendiente = null, ocupadoGen = false;
function pedirPeana() {
  clearTimeout(pendiente);
  pendiente = setTimeout(async () => {
    if (ocupadoGen) { pedirPeana(); return; }
    ocupadoGen = true;
    aviso.style.display = ''; aviso.innerHTML = '<span>Generando…</span>';
    await new Promise(r => setTimeout(r, 30));
    try {
      const op = leerOpciones();
      const t0 = performance.now();
      const { mesh, tipoDe, avisos, sueltos, volSuelto, vol: volumen, caja, numTri } = await crearPeana(op);
      tiposActuales = tipoDe;
      mallaActual = mesh;
      mostrar(mallaActual, medida(op, true));
      const vol = volumen / 1000;
      // lo que queda suelto se quita; si es solo polvo (menos de 0,2 mm³) no merece la pena alarmar
      const lineas = [sueltos === 0 ? '✅ Una sola pieza, lista para imprimir'
        : volSuelto < 0.2 ? '✅ Una sola pieza, lista para imprimir (se limpiaron motitas sueltas)'
        : `✅ Una sola pieza (se quitaron ${sueltos} trocito(s) suelto(s), ${volSuelto.toFixed(1)} mm³)`];
      if (op.tapa) lineas.push('Solo tapa: lámina de 1,2 mm para pegar encima de tu peana');
      else if (op.hueca) lineas.push('Hueca por debajo: imprímela inclinada o con soportes, no apoyada boca abajo en la plataforma (haría ventosa y guardaría resina dentro)');
      const sinSitio = avisos.filter(a => NOMBRES_AVISO[a]);
      if (sinSitio.length) lineas.push(`ℹ️ No caben ${sinSitio.map(a => NOMBRES_AVISO[a]).join(' ni ')} a escala real en una peana de ${medida(op)} mm`);
      for (const a of avisos) if (OTROS_AVISOS[a]) lineas.push('ℹ️ ' + OTROS_AVISOS[a]);
      if (op.placa === 'suelta') lineas.push('Placa suelta: la cara de dentro encaja en el lateral de una peana de ' + medida(op) + ' mm');
      lineas.push(`Resina aprox.: <b>${vol.toFixed(1)} ml</b>`, `Alto total: ${(caja.max[2] - caja.min[2]).toFixed(1)} mm`,
        `Triángulos: ${numTri.toLocaleString('es')}`, `Generada en ${((performance.now() - t0) / 1000).toFixed(1)} s`);
      $('info').innerHTML = lineas.join('<br>');
      aviso.style.display = 'none';
    } catch (e) {
      console.error(e);
      aviso.innerHTML = '<span class="error"></span>';
      aviso.firstChild.textContent = 'Error al generar: ' + (e.message || e);
    }
    ocupadoGen = false;
  }, 120);
}

function aplicarAmbiente(nombre) {
  const a = AMBIENTES[nombre];
  if (!a) return;
  $('suelo').value = a.suelo; $('textura').value = a.textura;
  // las opciones de templo vuelven a como salen de fábrica, salvo las que pida el ambiente
  for (const [id, v] of Object.entries({ florBaldosas: false, zona: 'no', zonaFranja: true, medallon: false, aro: 'no', lineas: 'no', lineaCampo: 'no', cuadros: false, ...a.o })) {
    if ($(id).type === 'checkbox') $(id).checked = v; else $(id).value = v;
  }
  for (const [id] of ELEMENTOS) ponerNivel(id, a.e[id] ?? 0);
}

document.querySelectorAll('#opciones select, #opciones input').forEach(el => el.addEventListener('input', () => {
  if (el.id.startsWith('escudo') && el.id !== 'escudoSuelo' || el.closest('#escudoColores')) return;   // el escudo va aparte
  if (el.id === 'adorno1' || el.id === 'adorno2') rellenarVersiones(el.id.slice(-1), -1);
  if (el.id === 'estiloPlaca') actualizarAdornos();
  if (el.id === 'ambiente') aplicarAmbiente(el.value);
  else if (el.id === 'suelo' && el.value === 'liso') {          // lisa: se quitan los elementos y el desnivel
    for (const [id] of ELEMENTOS) ponerNivel(id, 0);
    $('desnivel').value = 'no';
    $('ambiente').value = '';
  } else if (el.id !== 'semilla') $('ambiente').value = '';     // si tocas algo a mano, ya es "a tu gusto"
  for (const [id] of ELEMENTOS) $('n_' + id).textContent = NIVELES[$('e_' + id).value];
  actualizarBloqueos();
  aplicarGenero();
  pedirPeana();
}));
$('otra').onclick = () => { $('semilla').value = Math.floor(Math.random() * 99999) + 1; pedirPeana(); };
$('sorpresa').onclick = () => {
  const r = Math.random;
  // parte de un ambiente al azar y lo varía un poco, para que quede con sentido
  const nombres = Object.keys(AMBIENTES).filter(n => !GENEROS[genero] || GENEROS[genero].amb.includes(n)), nombre = nombres[Math.floor(r() * nombres.length)];
  aplicarAmbiente(nombre);
  for (const [id] of ELEMENTOS) {
    const v = Number($('e_' + id).value);
    if (r() < 0.25) ponerNivel(id, Math.max(0, Math.min(3, v + (r() < 0.5 ? 1 : -1))));
  }
  if (r() < 0.4) $('textura').value = ['lisa', 'rugosa', 'picada', 'estratos', 'erosionada'][Math.floor(r() * 5)];
  $('desnivel').value = r() < 0.3 ? ['roca', 'escalon', 'escalones'][Math.floor(r() * 3)] : 'no';
  $('ambiente').value = nombre;
  $('semilla').value = Math.floor(r() * 99999) + 1;
  pedirPeana();
};
$('guardar').onclick = () => { if (mallaActual) guardarArchivo(nombreDe(leerOpciones()), stlDe(mallaActual)); };
$('pintada').addEventListener('change', () => {   // cambiar la vista no hace falta volver a generar
  if (malla) malla.geometry.setAttribute('color', new THREE.BufferAttribute(colores(mallaActual, malla.geometry.attributes.position.array), 3));
});

// =====================================================================
//  Marcar sitios: pulsas "Marcar sitio", eliges qué poner y pinchas en la
//  peana. En el visor sale una chincheta (solo en pantalla, no se imprime).
// =====================================================================
let marcas = [], marcando = false, abajo = null;
const rayo = new THREE.Raycaster();
const grupoMarcas = new THREE.Group();
grupoMarcas.rotation.x = -Math.PI / 2;            // como la peana: Z arriba
escena.add(grupoMarcas);
const NOMBRE_MARCA = Object.fromEntries(MARCABLES);
for (const [id, nombre] of MARCABLES) $('marcaTipo').add(new Option(nombre, id));
$('marcaTipo').value = 'barriles';
// La chincheta: una punta hacia abajo y una bola encima; se ve aunque quede detrás de algo
const matChincheta = new THREE.MeshBasicMaterial({ color: 0xff8a3d, depthTest: false, transparent: true, opacity: 0.9 });
const geoPunta = new THREE.ConeGeometry(0.6, 3, 12).rotateX(-Math.PI / 2).translate(0, 0, 1.5);
const geoBola = new THREE.SphereGeometry(1, 14, 10).translate(0, 0, 3.6);

// Altura de la peana en (x, y): un rayo desde arriba
function alturaEn(x, y) {
  if (!malla) return 6;
  malla.updateMatrixWorld();
  rayo.set(malla.localToWorld(new THREE.Vector3(x, y, 200)), new THREE.Vector3(0, -1, 0));
  const tocado = rayo.intersectObject(malla)[0];
  return tocado ? malla.worldToLocal(tocado.point.clone()).z : 6;
}
function pintarMarcas() {
  grupoMarcas.clear();
  grupoMarcas.visible = $('placa').value !== 'suelta';
  for (const m of marcas) {
    const z = alturaEn(m.x, m.y);
    for (const g of [geoPunta, geoBola]) {
      const p = new THREE.Mesh(g, matChincheta);
      p.position.set(m.x, m.y, z); p.renderOrder = 10;
      grupoMarcas.add(p);
    }
  }
  $('marcaBotones').style.display = marcas.length ? 'flex' : 'none';
  const lista = marcas.map(m => NOMBRE_MARCA[m.tipo] || m.tipo).join(', ');
  $('marcaInfo').textContent = marcando ? `Pincha en la peana donde quieras: ${NOMBRE_MARCA[$('marcaTipo').value]}`
    : marcas.length ? `${marcas.length} marca${marcas.length > 1 ? 's' : ''}: ${lista}` : '';
}
function modoMarcar(si) {
  marcando = si;
  $('marcar').classList.toggle('activo', si);
  $('marcar').textContent = si ? '✋ Terminar' : '📍 Marcar sitio';
  lienzo.parentElement.classList.toggle('marcando', si);
  pintarMarcas();
}
$('marcar').onclick = () => modoMarcar(!marcando);
$('marcaTipo').addEventListener('input', () => { if (!marcando) modoMarcar(true); else pintarMarcas(); });
$('marcaDeshacer').onclick = () => { marcas.pop(); pintarMarcas(); pedirPeana(); };
$('marcaBorrar').onclick = () => { marcas = []; pintarMarcas(); pedirPeana(); };
// Un clic (sin arrastrar, que es girar la vista) pone la marca donde se pincha
lienzo.addEventListener('pointerdown', (e) => { abajo = [e.clientX, e.clientY]; });
lienzo.addEventListener('pointerup', (e) => {
  if (!marcando || !abajo || !malla || Math.hypot(e.clientX - abajo[0], e.clientY - abajo[1]) > 6) return;
  const r = lienzo.getBoundingClientRect();
  rayo.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), camara);
  const tocado = rayo.intersectObject(malla)[0];
  if (!tocado) return;
  const p = malla.worldToLocal(tocado.point.clone());
  const [ta, tb] = $('tamano').value.split('x').map(Number), ra = ta / 2 - 1.5, rb = (tb || ta) / 2 - 1.5;
  if ((p.x / ra) ** 2 + (p.y / rb) ** 2 > 1) {
    $('marcaInfo').textContent = 'Pincha encima de la peana, no en el lateral.';
    return;
  }
  marcas.push({ tipo: $('marcaTipo').value, x: +p.x.toFixed(2), y: +p.y.toFixed(2) });
  pintarMarcas();
  pedirPeana();
});

// =====================================================================
//  Lote: varias peanas con la misma receta y distinta semilla, en un ZIP
// =====================================================================
$('lote').onclick = async () => {
  if (ocupadoGen) return;
  ocupadoGen = true;
  const n = Number($('loteN').value), op0 = leerOpciones(), archivos = [];
  try {
    for (let i = 0; i < n; i++) {
      aviso.style.display = ''; aviso.innerHTML = `<span>Generando peana ${i + 1} de ${n}…</span>`;
      await new Promise(r => setTimeout(r, 20));
      const op = { ...op0, semilla: op0.semilla + i };
      const { mesh } = await crearPeana(op);
      archivos.push({ nombre: nombreDe(op), datos: stlDe(mesh) });
    }
    aviso.innerHTML = '<span>Preparando el ZIP…</span>';
    await guardarArchivo(`lote-${n}-peanas-${medida(op0)}mm-${op0.suelo}.zip`, hacerZip(archivos));
  } catch (e) {
    console.error(e); avisar('El lote falló: ' + (e.message || e));
  }
  aviso.style.display = 'none';
  ocupadoGen = false;
};

// =====================================================================
//  Mis recetas: se guardan en este navegador (localStorage)
// =====================================================================
const CLAVE_RECETAS = 'generador-peanas.recetas';
function leerRecetas() { try { return JSON.parse(localStorage.getItem(CLAVE_RECETAS)) || {}; } catch { return {}; } }
function guardarRecetas(r) { try { localStorage.setItem(CLAVE_RECETAS, JSON.stringify(r)); return true; } catch { return false; } }
function pintarRecetas(elegida) {
  const r = leerRecetas(), lista = $('recetaLista');
  lista.textContent = '';
  const nombres = Object.keys(r).sort((a, b) => a.localeCompare(b, 'es'));
  if (!nombres.length) { const o = new Option('(todavía no hay ninguna)', ''); lista.add(o); }
  for (const n of nombres) lista.add(new Option(n, n, false, n === elegida));
  $('recetaCargar').disabled = $('recetaBorrar').disabled = !nombres.length;
}
$('recetaGuardar').onclick = () => {
  const nombre = $('recetaNombre').value.trim() || `Receta ${new Date().toLocaleString('es')}`;
  const r = leerRecetas();
  r[nombre] = leerOpciones();
  if (!guardarRecetas(r)) { avisar('Este navegador no deja guardar recetas.'); return; }
  $('recetaNombre').value = '';
  pintarRecetas(nombre);
};
$('recetaCargar').onclick = () => {
  const o = leerRecetas()[$('recetaLista').value];
  if (o) { ponerOpciones(o); pedirPeana(); }
};
$('recetaBorrar').onclick = () => {
  const r = leerRecetas(), n = $('recetaLista').value;
  if (!n || !r[n]) return;
  // se pide confirmar pulsando otra vez (las ventanas de confirmar no funcionan en todas partes)
  const b = $('recetaBorrar');
  if (b.dataset.confirmar !== n) { b.dataset.confirmar = n; b.textContent = '¿Seguro?'; setTimeout(() => { b.textContent = 'Borrar'; delete b.dataset.confirmar; }, 3000); return; }
  delete r[n]; guardarRecetas(r); b.textContent = 'Borrar'; delete b.dataset.confirmar;
  pintarRecetas();
};
pintarRecetas();

// =====================================================================
//  Equipo entero: una peana por jugador, todas en un ZIP. Cada línea es
//  "dorsal; nombre; posición" (también vale con comas o tabuladores, que
//  es lo que sale al pegar desde una hoja de cálculo). La posición va
//  en el título; si no se pone, se queda el título de arriba. Si en la línea
//  hay un tamaño ("40mm", "60x35mm"), ese jugador va en esa peana (los grandes).
// =====================================================================
const CLAVE_EQUIPO = 'generador-peanas.equipo';
try { $('equipoLista').value = localStorage.getItem(CLAVE_EQUIPO) || ''; } catch {}
$('equipoLista').addEventListener('input', () => { try { localStorage.setItem(CLAVE_EQUIPO, $('equipoLista').value); } catch {} });
function leerEquipo(texto) {
  const jugadores = [];
  for (const linea of texto.split(/\r?\n/)) {
    let partes = linea.split(/\t|;|,/).map(s => s.trim()).filter(Boolean);
    if (!partes.length) continue;
    let tam = '';
    partes = partes.filter(p => { const t = p.match(/^(\d{2,3}(?:\s*[x×]\s*\d{2,3})?)\s*mm$/i); if (t) tam = t[1].replace(/\s|×/g, m => m === '×' ? 'x' : ''); return !t; });
    if (!partes.length) continue;
    const m = partes[0].match(/^#?(\d{1,3})[\s.)-]+(.+)$/);  // "7 Grimgor": número y nombre juntos
    if (m) partes.splice(0, 1, m[1], m[2]);
    const num = partes[0].replace(/^#/, '');
    const dorsal = /^\d{1,3}$/.test(num) ? (partes.shift(), num) : '';
    const [nombre = '', ...resto] = partes;
    if (nombre || dorsal) jugadores.push({ dorsal, nombre: nombre.slice(0, 24), posicion: resto.join(' ').slice(0, 30), tam });
  }
  return jugadores;
}
$('equipo').onclick = async () => {
  if (ocupadoGen) return;
  const jugadores = leerEquipo($('equipoLista').value).slice(0, 60), op0 = leerOpciones();
  $('info').textContent = '';
  if (!jugadores.length) { avisar('Escribe la lista de jugadores: uno por línea, "dorsal; nombre; posición".'); return; }
  if (op0.placa === 'no' && !jugadores.some(j => j.dorsal)) { avisar('En «Placa» elige cómo poner el nombre (letras en el canto o una placa).'); return; }
  ocupadoGen = true;
  const archivos = [], usados = new Set();
  try {
    for (const [i, j] of jugadores.entries()) {
      aviso.style.display = ''; aviso.innerHTML = '<span></span>';
      aviso.firstChild.textContent = `Jugador ${i + 1} de ${jugadores.length}: ${j.nombre || '#' + j.dorsal}…`;
      const tam = j.tam && [...$('tamano').options].some(o => o.value === j.tam) ? j.tam : '';
      const deTam = !tam ? {} : tam.includes('x') ? { ovalo: tam, tamano: Math.round(Math.sqrt(tam.split('x').reduce((a, b) => a * b, 1))) } : { ovalo: '', tamano: Number(tam) };
      if (j.tam && !tam) avisar(`${j.nombre || '#' + j.dorsal}: no hay peana de ${j.tam} mm; va en la de ${medida(op0)} mm.`);
      const op = { ...op0, ...deTam, nombre: j.nombre, dorsal: j.dorsal, titulo: j.posicion || op0.titulo,
                   semilla: $('equipoIgual').checked ? op0.semilla : op0.semilla + i };
      const { mesh } = await crearPeana(op);
      let nombre = (j.dorsal ? j.dorsal.padStart(2, '0') + '-' : '') + limpio(j.nombre || 'jugador');
      while (usados.has(nombre)) nombre += '-b';              // dos jugadores con el mismo nombre
      usados.add(nombre);
      archivos.push({ nombre: nombre + '.stl', datos: stlDe(mesh) });
    }
    aviso.innerHTML = '<span>Preparando el ZIP…</span>';
    await guardarArchivo(`equipo-${jugadores.length}-jugadores-${medida(op0)}mm.zip`, hacerZip(archivos));
    if (op0.placa === 'no') avisar('Sin placa: solo salen los dorsales en el canto.');
  } catch (e) {
    console.error(e); avisar('El equipo falló: ' + (e.message || e));
  }
  aviso.style.display = 'none';
  ocupadoGen = false;
};

// =====================================================================
//  Compartir: un enlace con las opciones metidas en la dirección (detrás
//  de "#d="). Solo lleva lo que cambia respecto a como sale la app al
//  abrirla, para que sea corto. Siempre apunta a la web pública, que es
//  la que puede abrir cualquiera.
// =====================================================================
const WEB_PUBLICA = 'https://lordasmodai.github.io/generador-peanas/';
const INICIALES = leerOpciones();          // como sale la app al abrirla
const aTexto64 = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const deTexto64 = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (ch) => ch.charCodeAt(0)));
function enlaceDe(op) {
  const d = {}, e = {};
  for (const [k, v] of Object.entries(op)) if (k !== 'elementos' && JSON.stringify(v) !== JSON.stringify(INICIALES[k])) d[k] = v;
  for (const [k, v] of Object.entries(op.elementos)) if (v !== INICIALES.elementos[k]) e[k] = v;
  if (Object.keys(e).length) d.elementos = e;
  const aqui = location.hostname.endsWith('github.io') ? location.origin + location.pathname : WEB_PUBLICA;
  return aqui + '#d=' + aTexto64(JSON.stringify(d));
}
function abrirEnlace() {
  const m = location.hash.match(/^#d=([\w-]+)/);
  if (!m) return;
  try {
    const d = JSON.parse(deTexto64(m[1]));
    ponerOpciones({ ...INICIALES, ...d, elementos: { ...INICIALES.elementos, ...d.elementos } });
  } catch (e) {
    console.warn(e); avisar('El enlace del diseño no se pudo leer: sale la peana de siempre.');
  }
  history.replaceState(null, '', location.pathname + location.search);   // quitarlo de la barra: lo que cambies ya es tuyo
}
$('compartir').onclick = async () => {
  const enlace = enlaceDe(leerOpciones());
  $('enlace').value = enlace;
  $('enlace').select();
  try { await navigator.clipboard.writeText(enlace); $('compartir').textContent = '✅ Copiado'; }
  catch { $('compartir').textContent = '👉 Cópialo de al lado'; }
  setTimeout(() => { $('compartir').textContent = '🔗 Copiar enlace'; }, 2500);
};
$('enlace').addEventListener('focus', () => $('enlace').select());

abrirEnlace();
ajustar();
actualizarBloqueos();
aplicarGenero();
pedirPeana();
