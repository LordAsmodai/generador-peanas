// =====================================================================
//  Fichas de juego: monedas (dos caras), marcadores (un disco con un
//  objeto encima) y mascotas de equipo. Van aparte de las peanas:
//  op.pieza dice qué se hace ('peana', 'moneda', 'marcador', 'mascota')
//  y sus opciones empiezan por "f": fTam (diámetro), fEquipo, fCara,
//  fCruz (qué lleva cada cara), fTexto, fTexto2, fNumero, fBorde, fLetra
//  y fPecho. El panel está en fichas-panel.js.
// =====================================================================
const esFicha = (op) => !!op.pieza && op.pieza !== 'peana';

// Lo que puede llevar una ficha: [nombre, cómo se mira para el relieve, qué función lo dibuja]
//  'frente' = de cara, 'arriba' = tumbado, 'plano' = es un dibujo plano (formaPlana)
const MOTIVOS = {
  mascota: ['Mascota del equipo', 'frente', (c) => cabezaMascota(c)],
  casco: ['Casco del equipo', 'frente', (c) => casco(c)],
  escudo: ['Mi escudo', 'plano'],
  numero: ['Número', 'plano'],
  pelota: ['Balón', 'arriba', (c) => pelota({ ...c, sinGiro: true }).map(([t, m]) => [t, m.rotate([0, 0, 35])])],
  trofeo: ['Trofeo', 'frente', (c) => trofeo(c)],
  calavera: ['Calavera', 'plano'],
  estrella: ['Estrella', 'plano'],
  corona: ['Corona', 'plano'],
  flor: ['Flor de lis', 'plano'],
  jarra: ['Jarra de cerveza', 'frente', (c) => jarra(c)],
  bomba: ['Bomba', 'frente', (c) => bomba(c).map(([t, m]) => [t, m.rotate([0, 0, -90])])],
  bota: ['Bota', 'arriba', (c) => bota(c).map(([t, m]) => [t, m.rotate([0, 0, 180])])],
  silbato: ['Silbato', 'arriba', (c) => silbato(c)],
  botiquin: ['Botiquín', 'frente', (c) => botiquin(c)],
  nada: ['Nada', 'plano'],
};
// ¿Sale el escudo del cliente en esta ficha?
const fichaUsaEscudo = (op) => (op.pieza === 'mascota' ? op.fPecho === 'escudo' : op.fCara === 'escudo' || (op.pieza === 'moneda' && op.fCruz === 'escudo'));

// ------------------------------------------------------------------
//  Dibujos planos, centrados en 0,0 y metidos en un círculo de radio r
// ------------------------------------------------------------------
function formaPlana(c, motivo, r) {
  const { CS, op } = c;
  const giraIzq = (p) => (c.areaFirmada(p) < 0 ? p.slice().reverse() : p);
  let f = null;
  if (motivo === 'estrella') {
    const p = [];
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 0.45 : 1; p.push([Math.cos(a) * q, Math.sin(a) * q]); }
    f = new CS([giraIzq(p)]);
  } else if (motivo === 'corona') {
    f = new CS([giraIzq([[-0.8, -0.3], [-0.95, 0.5], [-0.45, 0.12], [0, 0.75], [0.45, 0.12], [0.95, 0.5], [0.8, -0.3]])])
      .add(CS.square([1.6, 0.24], true).translate([0, -0.52]));
    for (const [x, y] of [[-0.95, 0.56], [0, 0.82], [0.95, 0.56]]) f = f.add(CS.circle(0.14, 24).translate([x, y]));
  } else if (motivo === 'calavera') {
    f = CS.circle(0.78, 64).scale([1, 0.88]).translate([0, 0.2]).add(CS.square([0.66, 0.6], true).offset(0.1, 'Round').translate([0, -0.52]));
    for (const s of [-1, 1]) f = f.subtract(CS.circle(0.22, 32).scale([1, 0.9]).translate([s * 0.33, 0.08])).subtract(CS.square([0.07, 0.34], true).translate([s * 0.14, -0.72]));
    f = f.subtract(new CS([giraIzq([[-0.12, -0.32], [0.12, -0.32], [0, -0.08]])]));
  } else if (motivo === 'flor') f = florDeLis(c, 2);
  else if (motivo === 'numero') f = textoPlano(c, String(op.fNumero || '1'), 2, op.fLetra, 2.6)?.cs;
  else if (motivo === 'escudo') { f = formaEscudo(c, 2, 2); if (!f) c.avisos.push('escudo-falta'); }
  else if (MOTIVOS[motivo]?.[2]) f = MOTIVOS[motivo][2](c);      // los de motivos.js
  if (!f || f.isEmpty()) return null;
  const b = f.bounds(), cx = (b.min[0] + b.max[0]) / 2, cy = (b.min[1] + b.max[1]) / 2;
  let lejos = 0.01;
  for (const p of f.toPolygons()) for (const [x, y] of p) lejos = Math.max(lejos, Math.hypot(x - cx, y - cy));
  const e = r / lejos;
  return { cs: f.translate([-cx, -cy]).scale([e, e]), e, cy };
}

// Un objeto en 3D convertido en el dibujo de una medalla: radio r, alto h (la base, en z = 0).
// No basta con aplastarlo (se perderían los rasgos): se mira desde arriba como una foto de alturas,
// y se marcan los contornos y los detalles comparando cada punto con lo que tiene alrededor.
function relieveObjeto(c, motivo, r, h) {
  const { M } = c, [, vista, hacer] = MOTIVOS[motivo];
  let m = M.union(hacer(c).map(([, p]) => p));
  if (vista === 'frente') m = m.rotate([-90, 0, 0]);
  const b = m.boundingBox();
  m = m.translate([-(b.min[0] + b.max[0]) / 2, -(b.min[1] + b.max[1]) / 2, -b.min[2]]);
  let malla = m.getMesh(), lejos = 0.01;
  for (let i = 0; i < malla.vertProperties.length; i += malla.numProp) lejos = Math.max(lejos, Math.hypot(malla.vertProperties[i], malla.vertProperties[i + 1]));
  const e = r / lejos;
  m = m.scale([e, e, e]); malla = m.getMesh();
  const silueta = m.project().simplify(0.02);
  // la foto de alturas: una cuadrícula de n × n puntos cada "paso" mm
  const paso = Math.max(0.13, r / 90), n = Math.ceil(r * 2 / paso) + 5, x0 = -(n - 1) / 2 * paso;
  const { vertProperties: v, triVerts: t, numProp: k } = malla, z = new Float32Array(n * n).fill(-1);
  for (let i = 0; i < t.length; i += 3) {
    const [A, B, C] = [0, 1, 2].map((j) => [(v[t[i + j] * k] - x0) / paso, (v[t[i + j] * k + 1] - x0) / paso, v[t[i + j] * k + 2]]);
    const D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]);
    if (D < 1e-9) continue;                                // de lado o mirando hacia abajo
    for (let y = Math.max(0, Math.ceil(Math.min(A[1], B[1], C[1]))); y <= Math.min(n - 1, Math.max(A[1], B[1], C[1])); y++)
      for (let x = Math.max(0, Math.ceil(Math.min(A[0], B[0], C[0]))); x <= Math.min(n - 1, Math.max(A[0], B[0], C[0])); x++) {
        const u = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / D, w = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / D;
        if (u >= -1e-6 && w >= -1e-6 && u + w <= 1 + 1e-6) z[y * n + x] = Math.max(z[y * n + x], A[2] + u * (B[2] - A[2]) + w * (C[2] - A[2]));
      }
  }
  // media de lo que hay alrededor (solo dentro del dibujo): tres pasadas en cada dirección, que es casi un desenfoque
  const media = (radio) => {
    let val = Float32Array.from(z, (q) => (q < 0 ? 0 : q)), peso = Float32Array.from(z, (q) => (q < 0 ? 0 : 1));
    const pasar = (a, dx, dy) => {
      const s = new Float32Array(n * n);
      for (let f = 0; f < n; f++) {
        let suma = 0; const en = (i) => (i < 0 || i >= n ? 0 : a[dx ? f * n + i : i * n + f]);
        for (let i = -radio; i <= radio; i++) suma += en(i);
        for (let i = 0; i < n; i++) { s[dx ? f * n + i : i * n + f] = suma; suma += en(i + radio + 1) - en(i - radio); }
      }
      return s;
    };
    for (let q = 0; q < 2; q++) { val = pasar(pasar(val, 1, 0), 0, 1); peso = pasar(pasar(peso, 1, 0), 0, 1); }
    return val.map((q, i) => (peso[i] > 0 ? q / peso[i] : 0));
  };
  const alto = z.reduce((q, w) => Math.max(q, w), 0.01), ancho = media(Math.max(2, Math.round(r * 0.11 / paso))), fino = media(Math.max(1, Math.round(r * 0.035 / paso)));
  const tope = new Float32Array(n * n), suave = (q) => q / (1 + Math.abs(q));
  for (let i = 0; i < n * n; i++) {
    if (z[i] < 0) { tope[i] = -1; continue; }
    const q = 0.5 + 0.16 * (z[i] / alto) + 0.42 * suave((z[i] - ancho[i]) / (r * 0.09)) + 0.3 * suave((z[i] - fino[i]) / (r * 0.035));
    tope[i] = h * Math.max(0.16, Math.min(1, q));
  }
  // fuera del dibujo se copia la altura del punto de dentro más cercano (luego se recorta por la silueta)
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const antes = tope.slice();
    for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) if (antes[y * n + x] < 0)
      tope[y * n + x] = Math.max(antes[y * n + x - 1], antes[y * n + x + 1], antes[(y - 1) * n + x], antes[(y + 1) * n + x]);
  }
  // se liman los escaloncitos de la cuadrícula
  const crudo = tope.slice();
  for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) {
    const i = y * n + x;
    if (crudo[i] < 0) continue;
    let suma = 0, peso = 0;
    for (const [d, w] of [[0, 4], [1, 2], [-1, 2], [n, 2], [-n, 2], [n + 1, 1], [n - 1, 1], [-n + 1, 1], [-n - 1, 1]]) if (crudo[i + d] >= 0) { suma += crudo[i + d] * w; peso += w; }
    tope[i] = suma / peso;
  }
  // la cuadrícula hecha pieza: arriba las alturas, abajo un plano y las cuatro paredes
  const pts = new Float32Array(n * n * 2 * 3), tri = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    pts.set([x0 + x * paso, x0 + y * paso, Math.max(h * 0.16, tope[i])], i * 3);
    pts.set([x0 + x * paso, x0 + y * paso, -0.3], (n * n + i) * 3);
  }
  const N = n * n;
  for (let y = 0; y < n - 1; y++) for (let x = 0; x < n - 1; x++) {
    const a = y * n + x, q = a + 1, d = a + n, w = d + 1;
    tri.push(a, q, w, a, w, d, N + a, N + w, N + q, N + a, N + d, N + w);
  }
  for (let i = 0; i < n - 1; i++) for (const [a, q] of [[i, i + 1], [(i + 1) * n - 1, (i + 2) * n - 1], [N - 1 - i, N - 2 - i], [(n - 1 - i) * n, (n - 2 - i) * n]])
    tri.push(a, N + a, N + q, a, N + q, q);
  const bloque = new M(new c.Mesh({ numProp: 3, vertProperties: pts, triVerts: Uint32Array.from(tri) }));
  return bloque.simplify(0.012).intersect(M.extrude(silueta, 10).translate([0, 0, -0.3]));
}
// El dibujo de una cara: plano o aplastado. Con z = 0 en el fondo de la ficha
function motivoRelieve(c, motivo, r, h) {
  const { M } = c;
  if (!MOTIVOS[motivo] || motivo === 'nada') return null;
  if (MOTIVOS[motivo][1] !== 'plano') return relieveObjeto(c, motivo, r, h);
  const f = formaPlana(c, motivo, r);
  if (!f) return null;
  if (motivo === 'escudo') {                               // cada color, a su altura
    const e = relieveEscudo(c, 2 * f.e, 2 * f.e, 0.3, h);
    return e.m.translate([0, -f.cy * f.e, -0.3]);
  }
  return M.extrude(f.cs, h + 0.3).translate([0, 0, -0.3]);
}

// Texto que sigue el borde. "abajo": en la parte de delante (para leerlo de frente, como en una
// peana); si no, arriba, como en las monedas. Devuelve la pieza y los grados que ocupa
function textoCurvo(c, texto, rMedio, alto, h, abajo) {
  const maximo = rMedio * Math.PI * (abajo ? 1.05 : 1.45);
  const t = textoPlano(c, texto, alto, c.op.fLetra, maximo);
  if (!t) return null;
  const m = c.M.extrude(t.cs.offset(0.04, 'Round').translate([0, -t.alto / 2]), h + 0.3).refineToLength(0.35).warp((v) => {
    const a = abajo ? -Math.PI / 2 + v[0] / rMedio : Math.PI / 2 - v[0] / rMedio, r = rMedio + (abajo ? -v[1] : v[1]);
    v[0] = Math.cos(a) * r; v[1] = Math.sin(a) * r;
  }).translate([0, 0, -0.3]);
  return { m, grados: t.ancho / rMedio * 180 / Math.PI };
}

// Una cara: reborde, texto alrededor, un aro fino y el dibujo en medio. z = 0 en el fondo
function caraFicha(c, R, motivo, texto, h, { abajo = false, sinDibujo = false } = {}) {
  const { M, CS, op } = c, borde = 1.3, piezas = { borde: [], letras: [], dibujo: null };
  const anillo = (r0, r1, alto) => M.extrude(CS.circle(r1, 180).subtract(CS.circle(r0, 180)), alto + 0.3).translate([0, 0, -0.3]);
  piezas.borde.push(anillo(R - borde, R, h));
  let dentro = R - borde - 0.35;
  if (op.fBorde === 'cuentas') {                           // collar de bolitas por dentro del reborde
    const rb = 0.42, rr = R - borde - rb * 0.55, n = Math.round(rr * 2 * Math.PI / (rb * 2.7)), l = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; l.push(M.sphere(rb, 14).translate([Math.cos(a) * rr, Math.sin(a) * rr, h * 0.45])); }
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; l.push(M.cylinder(h * 0.45 + 0.3, rb, rb, 14).translate([Math.cos(a) * rr, Math.sin(a) * rr, -0.3])); }
    piezas.borde.push(M.union(l));
    dentro -= rb * 2;
  }
  if (texto) {
    const alto = Math.max(1.9, Math.min(3.6, R * 0.165)), rm = dentro - alto / 2;
    const t = textoCurvo(c, texto, rm, alto, h * 0.8, abajo);
    if (t) {
      piezas.letras.push(t.m);
      // en lo que queda libre del aro, unas estrellas pequeñas
      const libre = 360 - t.grados, cuantas = Math.min(5, Math.floor(libre / 34)), e = formaPlana(c, 'estrella', alto * 0.36);
      for (let i = 0; i < cuantas; i++) {
        const g = (abajo ? 90 : 270) + (i - (cuantas - 1) / 2) * Math.min(26, libre / (cuantas + 0.6)), a = g * Math.PI / 180;
        piezas.letras.push(M.extrude(e.cs.rotate(g + (abajo ? -90 : 90)), h * 0.8 + 0.3).translate([Math.cos(a) * rm, Math.sin(a) * rm, -0.3]));
      }
      dentro -= alto + 0.45;
      if (!abajo) { piezas.borde.push(anillo(dentro - 0.45, dentro, h * 0.5)); dentro -= 0.8; }
    }
  }
  piezas.radio = dentro;
  if (!sinDibujo) piezas.dibujo = motivoRelieve(c, motivo, dentro - 0.1, h);
  return piezas;
}
// El disco, con el canto liso o estriado (como las monedas de verdad)
function discoFicha(c, R, z0, z1) {
  const { M, CS, op } = c;
  let f = CS.circle(R, 180);
  if (op.fBorde === 'estriado') {
    const n = Math.round(R * 2 * Math.PI / 1.25), muescas = [];
    for (let i = 0; i < n; i++) muescas.push(CS.circle(0.36, 14).translate([R + 0.08, 0]).rotate(i / n * 360));
    f = f.subtract(CS.union(muescas));
  }
  return M.extrude(f, z1 - z0).translate([0, 0, z0]);
}

// ------------------------------------------------------------------
//  Montar la ficha entera
// ------------------------------------------------------------------
function generarFicha(op0, wasm) {
  // los objetos con algo al azar salen siempre igual; el casco, el del equipo elegido y de frente
  const op = { ...op0, semilla: 7, cascoModelo: equipoFicha(op0), cascoAdorno: '', cascoRecto: true, textura: 'lisa', iman: '', ovalo: '' };
  const c = crearContexto(op, wasm), { M } = c, R = Number(op.fTam) / 2;
  const tipoDe = {}, partes = [];
  const poner = (tipo, m) => { if (!m || m.isEmpty()) return; const o = m.asOriginal(); tipoDe[o.originalID()] = tipo; partes.push(o); };
  const recorta = (m) => (op.fBorde === 'estriado' ? m.intersect(discoFicha(c, R, -1, 12)) : m);

  if (op.pieza === 'moneda') {
    const h = 1.1, alma = 1.8;                             // 4 mm en total
    poner('ficha', discoFicha(c, R, h, h + alma));
    for (const [motivo, texto, arriba] of [[op.fCara, op.fTexto, true], [op.fCruz, op.fTexto2, false]]) {
      const cara = caraFicha(c, R, motivo, texto, h);
      const colocar = (m) => (arriba ? m.translate([0, 0, h + alma]) : m.rotate([180, 0, 0]).translate([0, 0, h]));
      for (const m of cara.borde) poner('ficha_borde', colocar(recorta(m)));
      for (const m of cara.letras) poner('ficha_borde', colocar(m));
      if (cara.dibujo) poner('ficha_borde', colocar(cara.dibujo));
    }
  } else {
    const alto = 3, h = 0.8;                               // el disco de abajo
    poner('ficha', discoFicha(c, R, 0, alto));
    const mascota = op.pieza === 'mascota';
    const cara = caraFicha(c, R, op.fCara, op.fTexto, h, { abajo: true, sinDibujo: true });
    for (const m of cara.borde) poner('ficha_borde', recorta(m).translate([0, 0, alto]));
    for (const m of cara.letras) poner('letras', m.translate([0, 0, alto]));
    const r = cara.radio - 0.2, motivo = MOTIVOS[op.fCara] ? op.fCara : 'mascota';
    if (mascota) {
      let pecho = null;
      if (op.fPecho === 'numero' && op.fNumero) { const f = formaPlana(c, 'numero', 0.72); pecho = f && [['letras', f.cs, 0.13]]; }
      const f = op.fPecho === 'escudo' && formaPlana(c, 'escudo', 0.72);
      if (f) {                                             // la silueta y, encima, cada color a su altura
        const capas = capasEscudo(c, 2 * f.e, 2 * f.e), bajo = Math.min(...capas.map((k) => k.a));
        pecho = [['escudo' + bajo, f.cs, 0.07]];
        for (const k of capas) if (k.a > bajo) pecho.push(['escudo' + k.a, k.cs.translate([0, -f.cy * f.e]), 0.07 + 0.05 * (k.a - bajo)]);
      }
      const e = r / 1.75;                                  // los pies y la barriga, dentro del aro; los brazos pueden volar
      for (const [t, m] of mascotaEntera(c, pecho)) poner(t, m.scale([e, e, e]).translate([0, 0, alto - 0.35]));
    } else if (MOTIVOS[motivo][1] === 'plano') {
      const m = motivoRelieve(c, motivo, r, 2.2);
      if (m) poner(motivo === 'escudo' ? 'escudo3' : 'letras', m.translate([0, 0, alto]));
    } else {
      const lista = MOTIVOS[motivo][2](c), todo = M.union(lista.map(([, m]) => m)), b = todo.boundingBox();
      const { vertProperties: v, numProp: n } = todo.getMesh(), cx = (b.min[0] + b.max[0]) / 2, cy = (b.min[1] + b.max[1]) / 2;
      let lejos = 0.01;
      for (let i = 0; i < v.length; i += n) lejos = Math.max(lejos, Math.hypot(v[i] - cx, v[i + 1] - cy));
      const e = r / lejos;
      const puesto = lista.map(([t, m]) => [t, m.translate([-cx, -cy, -b.min[2]]).scale([e, e, e]).translate([0, 0, alto - 0.4])]);
      for (const [t, m] of puesto) poner(t, m);
      // lo que casi toca el disco baja recto hasta él: queda bien sujeto aunque sea redondo por debajo
      const z = alto + 0.6, huella = M.union(puesto.map(([, m]) => m)).slice(z);
      if (!huella.isEmpty()) poner(puesto[0][0], M.extrude(huella, z - alto + 0.3).translate([0, 0, alto - 0.3]));
    }
  }
  return { peana: M.union(partes), tipoDe, avisos: [...new Set(c.avisos)] };
}
