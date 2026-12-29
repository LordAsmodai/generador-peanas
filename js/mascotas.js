// =====================================================================
//  Mascotas de equipo: un animal cabezón por cada tipo de equipo, con
//  hombreras, el balón bajo el brazo y el puño en alto. Diseños propios.
//  La cabeza se dibuja con radio 1, mirando hacia -y; también sirve sola,
//  aplastada, como relieve de las monedas (fichas.js).
// =====================================================================

// Herramientas para dibujar: bolas, óvalos, tubos y ojos
function lapizMascota(c) {
  const { M } = c;
  const k = { c, M, piel: [], hueso: [], oscuro: [], blanco: [], metal: [], pelo: [], quitar: [] };
  k.bola = (r, p, n = 28) => M.sphere(r, n).translate(p);
  k.ovalo = (rx, ry, rz, p, g) => { let m = M.sphere(1, 40).scale([rx, ry, rz]); if (g) m = m.rotate(g); return m.translate(p); };
  k.tubo = (pts, r0, r1 = r0) => tuboPor(c, pts, r0, r1, 18);
  k.dos = (f) => { for (const s of [-1, 1]) f(s); };          // lo mismo a los dos lados
  // ojo saltón con su pupila, y la ceja caída hacia el centro (cara de pocos amigos)
  k.ojos = ({ x = 0.38, y = -0.78, z = 0.2, r = 0.25, ceja = 0.13 } = {}) => k.dos((s) => {
    k.blanco.push(k.ovalo(r, r * 0.75, r, [s * x, y, z]));
    k.oscuro.push(k.bola(r * 0.42, [s * (x - 0.05), y - r * 0.62, z - 0.02], 18));
    if (ceja) k.piel.push(k.tubo([[s * (x - r * 1.05), y - r * 0.62, z + r * 0.55], [s * (x + r * 1.05), y - r * 0.2, z + r * 1.3]], ceja, ceja * 0.85));
  });
  k.nariz = (r, p) => k.oscuro.push(k.ovalo(r, r * 0.7, r * 0.7, p));
  return k;
}

const MASCOTAS = {
  humanos: { nombre: 'bulldog', cabeza(k) {
    k.piel.push(k.ovalo(1, 0.92, 0.9, [0, 0, 0]), k.ovalo(0.5, 0.42, 0.28, [0, -0.74, -0.66]));
    k.dos((s) => {
      k.piel.push(k.ovalo(0.38, 0.4, 0.38, [s * 0.3, -0.86, -0.32]));                          // mofletes
      k.piel.push(k.M.hull([k.bola(0.2, [s * 0.62, 0.05, 0.78]), k.bola(0.17, [s * 0.98, -0.1, 0.86]), k.bola(0.12, [s * 1.2, -0.38, 0.5])]));   // orejas caídas
      k.hueso.push(k.tubo([[s * 0.34, -1.08, -0.62], [s * 0.36, -1.24, -0.3]], 0.12, 0.05));    // dientes de abajo
    });
    k.nariz(0.24, [0, -1.22, -0.08]); k.ojos({ z: 0.22 });
  } },
  orcos: { nombre: 'jabalí', cabeza(k) {
    k.piel.push(k.ovalo(1, 0.95, 0.92, [0, 0, 0]));
    const morro = k.M.cylinder(0.75, 0.56, 0.44, 40).rotate([90, 0, 0]).translate([0, -0.62, -0.26]);
    k.piel.push(morro, k.M.cylinder(0.16, 0.5, 0.5, 40).rotate([90, 0, 0]).translate([0, -1.3, -0.26]), k.ovalo(0.46, 0.4, 0.24, [0, -0.72, -0.68]));
    k.dos((s) => {
      k.quitar.push(k.ovalo(0.12, 0.2, 0.17, [s * 0.2, -1.5, -0.24]));
      k.hueso.push(k.tubo([[s * 0.42, -0.95, -0.66], [s * 0.7, -1.12, -0.52], [s * 0.82, -1.12, -0.2], [s * 0.76, -1.02, 0.12]], 0.15, 0.05));
      k.piel.push(k.M.hull([k.bola(0.2, [s * 0.6, 0.1, 0.66]), k.bola(0.16, [s * 0.86, 0, 0.5]), k.bola(0.06, [s * 1.18, -0.05, 1.12])]));
    });
    for (let i = 0; i < 7; i++) { const a = (-30 + i * 22) * Math.PI / 180, d = [0, Math.sin(a), Math.cos(a)]; k.pelo.push(k.tubo([[0, d[1] * 0.8, d[2] * 0.78], [0, d[1] * 1.3 + 0.12, d[2] * 1.32]], 0.2, 0.06)); }
    k.ojos({ z: 0.3, x: 0.42, r: 0.21 });
  } },
  goblins: { nombre: 'sapo', cabeza(k) {
    k.piel.push(k.ovalo(1.18, 0.95, 0.74, [0, 0, -0.1]));
    // la boca: una raja ancha que da la vuelta
    const boca = [];
    for (let i = 0; i <= 14; i++) { const a = (-72 + i * 144 / 14) * Math.PI / 180; boca.push([Math.sin(a) * 1.18, -Math.cos(a) * 0.96, -0.2 + 0.16 * (Math.abs(i - 7) / 7) ** 2]); }
    k.quitar.push(k.tubo(boca, 0.075));
    k.dos((s) => {
      k.piel.push(k.bola(0.4, [s * 0.56, -0.3, 0.52]));
      k.blanco.push(k.bola(0.3, [s * 0.58, -0.5, 0.58])); k.oscuro.push(k.ovalo(0.17, 0.1, 0.1, [s * 0.57, -0.79, 0.58]));
      k.quitar.push(k.bola(0.06, [s * 0.13, -0.93, 0.12], 14));
      for (const [x, y, z, r] of [[0.95, -0.35, 0.18, 0.13], [0.8, 0.3, 0.42, 0.15], [0.3, 0.45, 0.52, 0.12], [1.08, 0.1, 0.08, 0.11]]) k.piel.push(k.bola(r, [s * x, y, z], 16));
    });
    k.hueso.push(k.tubo([[0.5, -0.82, -0.26], [0.52, -0.98, -0.02]], 0.11, 0.05));
  } },
  elfos: { nombre: 'águila', cabeza(k) {
    k.piel.push(k.ovalo(0.9, 0.95, 0.95, [0, 0, 0]));
    k.metal.push(k.M.hull([k.ovalo(0.36, 0.2, 0.3, [0, -0.78, -0.12]), k.bola(0.2, [0, -1.22, -0.1])]), k.tubo([[0, -1.22, -0.1], [0, -1.42, -0.28], [0, -1.42, -0.6]], 0.2, 0.06));
    k.metal.push(k.M.hull([k.ovalo(0.26, 0.2, 0.12, [0, -0.75, -0.46]), k.bola(0.1, [0, -1.12, -0.48])]));
    for (const [x, z, l] of [[0, 0.85, 0.75], [-0.3, 0.78, 0.6], [0.3, 0.78, 0.6], [-0.56, 0.6, 0.5], [0.56, 0.6, 0.5]])
      k.pelo.push(k.M.hull([k.bola(0.2, [x * 0.8, 0.1, z - 0.15]), k.bola(0.17, [x * 1.25, 0.45, z + l * 0.35]), k.bola(0.06, [x * 1.6, 0.85, z + l * 0.75])]));
    k.dos((s) => { for (const [z, l] of [[-0.35, 0.3], [-0.62, 0.26]]) k.pelo.push(k.M.hull([k.bola(0.2, [s * 0.66, -0.1, z]), k.bola(0.06, [s * (0.9 + l), 0.12, z - 0.24])])); });
    k.ojos({ z: 0.24, r: 0.23, ceja: 0.15 });
  } },
  enanos: { nombre: 'oso con barba', cabeza(k) {
    k.piel.push(k.ovalo(1, 0.92, 0.92, [0, 0, 0]), k.ovalo(0.44, 0.4, 0.34, [0, -0.88, -0.2]));
    k.dos((s) => {
      k.piel.push(k.bola(0.34, [s * 0.74, 0.05, 0.74])); k.quitar.push(k.bola(0.2, [s * 0.77, -0.3, 0.8]));
      k.pelo.push(k.tubo([[0, -1.1, -0.42], [s * 0.36, -1.08, -0.5], [s * 0.72, -0.86, -0.42]], 0.17, 0.08));          // bigotes
      k.pelo.push(k.tubo([[s * 0.42, -0.72, -0.72], [s * 0.44, -0.86, -0.92], [s * 0.42, -0.88, -1.12]], 0.22, 0.15));   // trenzas
      k.metal.push(k.M.cylinder(0.16, 0.25, 0.25, 24, true).translate([s * 0.43, -0.87, -0.98]));
    });
    k.pelo.push(k.M.hull([k.ovalo(0.72, 0.4, 0.2, [0, -0.45, -0.55]), k.ovalo(0.3, 0.2, 0.16, [0, -0.82, -0.86])]));
    k.nariz(0.22, [0, -1.24, -0.06]); k.ojos({ z: 0.24, r: 0.2 });
  } },
  nomuertos: { nombre: 'calavera', cabeza(k) {
    k.hueso.push(k.ovalo(1, 0.98, 0.9, [0, 0, 0.14]), k.M.hull([k.ovalo(0.56, 0.4, 0.2, [0, -0.5, -0.38]), k.ovalo(0.46, 0.34, 0.14, [0, -0.52, -0.84])]));
    k.dos((s) => {
      k.quitar.push(k.ovalo(0.32, 0.4, 0.3, [s * 0.4, -0.94, 0.08], [0, s * 14, 0]), k.tubo([[s * 0.06, -1.1, -0.18], [s * 0.13, -1.05, -0.34]], 0.09));
      k.quitar.push(k.ovalo(0.16, 0.4, 0.22, [s * 0.68, -0.6, -0.52]));
      k.metal.push(k.bola(0.15, [s * 0.38, -0.6, 0.08], 18));                                                       // el brillo del ojo
    });
    for (const x of [-0.3, -0.1, 0.1, 0.3]) k.quitar.push(k.M.cube([0.045, 0.5, 0.42], true).translate([x, -0.98, -0.68]));
    k.quitar.push(k.M.cube([0.86, 0.5, 0.05], true).translate([0, -0.98, -0.66]), k.tubo([[0.2, -0.75, 0.82], [0.36, -0.7, 0.62], [0.28, -0.85, 0.5]], 0.05));
  } },
  ratas: { nombre: 'rata', cabeza(k) {
    k.piel.push(k.ovalo(0.86, 0.9, 0.84, [0, 0, 0]), k.M.hull([k.ovalo(0.56, 0.3, 0.46, [0, -0.6, -0.12]), k.bola(0.2, [0, -1.42, -0.28])]));
    k.nariz(0.2, [0, -1.58, -0.24]);
    k.dos((s) => {
      k.piel.push(k.ovalo(0.52, 0.16, 0.54, [s * 0.84, 0.05, 0.7], [0, 0, s * 18])); k.quitar.push(k.ovalo(0.36, 0.14, 0.38, [s * 0.84, -0.13, 0.7], [0, 0, s * 18]));
      k.hueso.push(k.M.cube([0.15, 0.12, 0.42], true).translate([s * 0.09, -1.34, -0.56]));
      k.pelo.push(k.tubo([[s * 0.62, -0.42, -0.28], [s * 1.0, -0.3, -0.42]], 0.16, 0.05), k.tubo([[s * 0.55, -0.35, -0.52], [s * 0.86, -0.2, -0.72]], 0.15, 0.05));
    });
    k.ojos({ z: 0.24, x: 0.36, y: -0.72, r: 0.2 });
  } },
  caos: { nombre: 'toro', cabeza(k) {
    k.piel.push(k.ovalo(0.92, 0.88, 0.95, [0, 0, 0]), k.ovalo(0.6, 0.52, 0.42, [0, -0.78, -0.42]));
    k.dos((s) => {
      k.quitar.push(k.ovalo(0.13, 0.16, 0.1, [s * 0.24, -1.26, -0.32]));
      k.hueso.push(k.tubo([[s * 0.6, 0, 0.52], [s * 1.15, 0, 0.62], [s * 1.46, -0.1, 0.95], [s * 1.42, -0.25, 1.45]], 0.27, 0.07));
      k.piel.push(k.M.hull([k.bola(0.16, [s * 0.8, 0.05, 0.2]), k.bola(0.2, [s * 1.1, 0, 0.08]), k.bola(0.08, [s * 1.36, -0.02, -0.08])]));
    });
    k.metal.push(k.M.revolve(k.c.CS.circle(0.075, 16).translate([0.23, 0]), 32).rotate([78, 0, 0]).translate([0, -1.27, -0.56]));    // argolla
    for (const x of [-0.26, 0, 0.26]) k.pelo.push(k.tubo([[x, -0.2, 0.82], [x * 1.1, -0.66, 0.78], [x * 0.8, -0.9, 0.52]], 0.2, 0.07));
    k.ojos({ z: 0.16, x: 0.4, y: -0.74, r: 0.2 });
  } },
  lagartos: { nombre: 'lagarto', cabeza(k) {
    k.piel.push(k.ovalo(0.9, 0.92, 0.8, [0, 0, 0]), k.M.hull([k.ovalo(0.62, 0.3, 0.42, [0, -0.55, -0.18]), k.ovalo(0.42, 0.24, 0.26, [0, -1.42, -0.26])]));
    const boca = [[-0.7, -0.5, -0.28], [-0.56, -1.1, -0.34], [-0.4, -1.52, -0.36], [0, -1.68, -0.36], [0.4, -1.52, -0.36], [0.56, -1.1, -0.34], [0.7, -0.5, -0.28]];
    k.quitar.push(k.tubo(boca, 0.055));
    k.dos((s) => {
      k.quitar.push(k.bola(0.07, [s * 0.16, -1.6, -0.1], 14));
      for (const [x, y] of [[0.36, -1.52], [0.5, -1.2]]) k.hueso.push(k.tubo([[s * x, y, -0.3], [s * x, y - 0.03, -0.54]], 0.09, 0.03));
      k.pelo.push(k.M.hull([k.ovalo(0.12, 0.2, 0.4, [s * 0.74, 0.1, 0]), k.bola(0.07, [s * 1.3, 0.35, 0.5]), k.bola(0.07, [s * 1.42, 0.32, -0.02]), k.bola(0.07, [s * 1.2, 0.3, -0.5])]));   // gorguera
    });
    for (let i = 0; i < 5; i++) { const a = (-28 + i * 26) * Math.PI / 180; k.pelo.push(k.tubo([[0, Math.sin(a) * 0.72, Math.cos(a) * 0.66], [0, Math.sin(a) * 1.15 + 0.16, Math.cos(a) * 1.22]], 0.19, 0.05)); }
    k.ojos({ z: 0.38, x: 0.42, y: -0.6, r: 0.23 });
  } },
};
const equipoFicha = (op) => (MASCOTAS[op.fEquipo] ? op.fEquipo : 'humanos');

// Las piezas de la cabeza, por colores: [[tipo, pieza]]
function cabezaMascota(c) {
  const e = equipoFicha(c.op), k = lapizMascota(c);
  MASCOTAS[e].cabeza(k);
  const res = [];
  for (const [tipo, lista] of [['mascota_' + e, k.piel], ['hueso', k.hueso], ['pelo_' + e, k.pelo], ['laton', k.metal], ['blanco', k.blanco], ['hierro', k.oscuro]]) {
    if (!lista.length) continue;
    let m = k.M.union(lista);
    // las rajas y agujeros, solo en la piel y el hueso (no en los dientes que asoman por ellas)
    if (k.quitar.length && (tipo.startsWith('mascota') || (tipo === 'hueso' && e === 'nomuertos'))) m = m.subtract(k.M.union(k.quitar));
    res.push([tipo, m]);
  }
  return res;
}

// La mascota entera, de pie en z = 0 y de unas 5 unidades de alto. "pecho": lo que lleva en la
// barriga, [[tipo, figura plana centrada en 0,0, cuánto sobresale]]
function mascotaEntera(c, pecho) {
  const { M } = c, e = equipoFicha(c.op), k = lapizMascota(c);
  const hueso = e === 'nomuertos', piel = hueso ? 'hueso' : 'mascota_' + e, res = [];
  const barriga = (g) => k.ovalo(1.05 + g, 0.86 + g, 1.12 + g, [0, 0, 1.5]);
  const ropa = [barriga(0)], carne = [], metal = [], calzado = [];
  k.dos((s) => {
    ropa.push(k.tubo([[s * 0.5, 0, 0.9], [s * 0.6, -0.02, 0.35]], 0.46, 0.38));
    calzado.push(M.hull([k.ovalo(0.42, 0.4, 0.34, [s * 0.62, 0.05, 0.28]), k.ovalo(0.42, 0.42, 0.26, [s * 0.68, -0.5, 0.2])]));
    metal.push(k.ovalo(0.6, 0.6, 0.42, [s * 0.98, 0, 2.2], [0, s * 28, 0]));                       // hombreras
    metal.push(k.tubo([[s * 1.05, 0, 2.45], [s * 1.38, 0, 2.95]], 0.19, 0.05));
  });
  // brazo derecho en alto con el puño cerrado; el otro abraza el balón
  carne.push(k.tubo([[1.1, 0, 2.05], [1.75, -0.15, 2.15], [1.98, -0.3, 2.95]], 0.3, 0.27), k.ovalo(0.42, 0.42, 0.4, [2.0, -0.32, 3.2]));
  for (let i = 0; i < 3; i++) carne.push(k.bola(0.16, [1.78 + i * 0.22, -0.66, 3.28], 16));
  carne.push(k.tubo([[-1.1, 0, 2.05], [-1.72, -0.1, 1.55], [-1.5, -0.95, 1.2]], 0.3, 0.26), k.ovalo(0.32, 0.34, 0.3, [-1.36, -1.12, 1.2]));
  if (e === 'ratas') carne.push(k.tubo([[0, 0.6, 0.8], [0.3, 1.35, 0.4], [1.0, 1.6, 0.3], [1.6, 1.25, 0.35], [1.75, 0.75, 0.62]], 0.24, 0.09));
  if (e === 'lagartos') carne.push(k.tubo([[0, 0.5, 0.9], [-0.2, 1.2, 0.45], [-0.9, 1.55, 0.35], [-1.5, 1.2, 0.35]], 0.42, 0.12));
  const cuerpo = M.union(ropa);
  res.push(['casco_' + e, cuerpo], [piel, M.union(carne)], ['metal', M.union(metal)], ['cuero', M.union(calzado)]);
  for (const [t, m] of cabezaMascota(c)) res.push([t, m.scale([1.22, 1.22, 1.22]).translate([0, -0.1, 3.5])]);
  // el balón, al costado
  const balon = pelota({ ...c, sinGiro: true }), b = M.union(balon.map(([, m]) => m)).boundingBox(), esc = 1.75 / (b.max[0] - b.min[0]);
  for (const [t, m] of balon) res.push([t, m.scale([esc, esc, esc]).rotate([0, 0, 62]).translate([-1.3, -0.62, 1.62])]);
  // lo del pecho, siguiendo la curva de la barriga
  for (const [tipo, cs, g] of pecho || []) res.push([tipo, M.extrude(cs, 3).rotate([90, 0, 0]).translate([0, 0, 1.42]).intersect(barriga(g))]);
  return res;
}
