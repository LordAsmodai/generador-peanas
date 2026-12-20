// =====================================================================
//  Placas del kit (las formas y adornos de tu archivo de Blender).
//  Las piezas están en kit/ (una forma o una familia de adornos por
//  archivo) y solo se cargan cuando se eligen. Vienen hechas para una
//  peana de 32 mm con la placa detrás (ángulo 90°); aquí se adaptan al
//  tamaño y al lado elegidos.
// =====================================================================
const KIT_PIEZAS = {};        // pieza → { vp: Float32Array, tv: Uint32Array } ya descodificada
const kitCargando = {};

// Carga un archivo de kit/ (con una etiqueta <script>: así funciona también con doble clic)
function cargarArchivoKit(archivo) {
  return kitCargando[archivo] ??= new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = 'kit/' + archivo + '.js';
    s.onload = ok;
    s.onerror = () => { delete kitCargando[archivo]; mal(new Error('No se pudo cargar kit/' + archivo + '.js')); };
    document.head.appendChild(s);
  });
}

const esKit = (op) => op.estiloPlaca?.startsWith('kit:') && KIT.formas[op.estiloPlaca.slice(4)];
const usaPlaca = (op) => op.placa === 'pegada' || op.placa === 'suelta';
// Adornos elegidos: lista de piezas
function adornosDe(op) {
  const lista = [];
  for (const [fam, ver] of [[op.adorno1, op.version1], [op.adorno2, op.version2]]) {
    const a = KIT.adornos[fam];
    if (a) lista.push({ archivo: a.archivo, piezas: (a.variantes[ver | 0] ?? a.variantes[0])[1] });
  }
  return lista;
}
// Antes de generar: carga lo que haga falta (es lo único que espera; generar() no puede esperar)
async function prepararKit(op) {
  if (!usaPlaca(op) || !esKit(op)) return;
  const forma = esKit(op), archivos = new Set([forma.archivo]);
  for (const a of adornosDe(op)) archivos.add(a.archivo);
  await Promise.all([...archivos].map(cargarArchivoKit));
}

// De base64 a vértices (micras → mm) y triángulos
function piezaKit(nombre) {
  if (KIT_PIEZAS[nombre]) return KIT_PIEZAS[nombre];
  const b = Uint8Array.from(atob(KIT_DATOS[nombre]), (ch) => ch.charCodeAt(0));
  const dv = new DataView(b.buffer), nv = dv.getUint32(0, true), nt = dv.getUint32(4, true);
  const vi = new Int16Array(b.buffer, 8, nv * 3), vp = new Float32Array(nv * 3);
  for (let i = 0; i < vi.length; i++) vp[i] = vi[i] / 1000;
  const pad = (nv * 6) % 4 ? 2 : 0;
  const tv = Uint32Array.from(new Uint16Array(b.buffer, 8 + nv * 6 + pad, nt * 3));
  return KIT_PIEZAS[nombre] = { vp, tv };
}

// Sólido de una pieza, adaptado: dr = cuánto más grande (o pequeña) es la peana que una de 32 mm.
// Se conserva el ancho de la placa en mm (en peanas grandes abarca menos ángulo).
function solidoKit(c, nombre, dr, angC) {
  const { vp, tv } = piezaKit(nombre);
  const mesh = new c.Mesh({ numProp: 3, vertProperties: vp, triVerts: tv });
  mesh.merge();
  const k = 16.6 / (16.6 + dr), giro = (angC - 90) * Math.PI / 180;
  return new c.M(mesh).warp((v) => {
    const r = Math.hypot(v[0], v[1]) + dr;
    const th = Math.PI / 2 + (Math.atan2(v[1], v[0]) - Math.PI / 2) * k + giro;
    v[0] = r * Math.cos(th); v[1] = r * Math.sin(th);
  });
}

// Un texto en relieve sobre una zona de la placa (panel del nombre o pestaña del título).
// La cara está algo inclinada hacia atrás: su radio baja con la altura.
function textoEnZona(c, texto, zona, dr, angC) {
  const { M, op } = c;
  const t = textoPlano(c, texto, zona.z1 - zona.z0, op.letra, zona.ancho);
  if (!t) return null;
  const radio = (z) => zona.r0 - zona.pend * (z - zona.zr) + dr;
  const z0 = zona.z0 + (zona.z1 - zona.z0 - t.alto) / 2;
  const letras = M.extrude(t.cs, 0.55).translate([0, z0, -0.12]).refineToLength(0.3);
  return doblar(letras, angC, radio, radio((zona.z0 + zona.z1) / 2));
}

// Las piezas de una placa del kit: la placa, sus letras y sus adornos
function piezasPlacaKit(c, holgura) {
  const { M, op } = c;
  const forma = esKit(op), angC = anguloPlaca(op);
  const dr = c.Rb - 16 + holgura;
  const placa = solidoKit(c, forma.pieza, dr, angC);
  const letras = [];
  // con título: el nombre va en el panel y el título en la pestaña de arriba;
  // sin pestaña, si hay título se pone en pequeño encima del nombre, dentro del panel
  if (forma.titulo) {
    if (op.nombre) letras.push(textoEnZona(c, op.nombre, forma.panel, dr, angC));
    if (op.titulo) letras.push(textoEnZona(c, op.titulo, forma.titulo, dr, angC));
  } else if (op.titulo && op.nombre) {
    const p = forma.panel, corte = p.z0 + (p.z1 - p.z0) * 0.6;
    letras.push(textoEnZona(c, op.nombre, { ...p, z1: corte - 0.15 }, dr, angC));
    letras.push(textoEnZona(c, op.titulo, { ...p, z0: corte + 0.15 }, dr, angC));
  } else if (op.nombre) letras.push(textoEnZona(c, op.nombre, forma.panel, dr, angC));
  const adornos = [];
  for (const a of adornosDe(op)) for (const p of a.piezas) adornos.push(solidoKit(c, p, dr, angC));
  const unir = (l) => (l = l.filter(Boolean)).length ? M.union(l) : null;
  return { placa, letras: unir(letras), adornos: unir(adornos) };
}
