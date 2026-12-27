// =====================================================================
//  Hombreras de fútbol de fantasía: el par completo (cuello, peto, espalda
//  y dos hombros de placas), vacías por dentro y de pie en el suelo, mirando
//  hacia -y. Un modelo por equipo, el mismo que el casco (op.cascoModelo).
//  Se dibujan con radio 1 y al final se escalan. Diseños propios.
// =====================================================================

// Lo común a todas. Devuelve las piezas y las herramientas para los detalles
function hombrerasBase(c, R) {
  const { M } = c;
  const k = { c, M, R, casco: [], metal: [], hueso: [] };
  const elipse = (sx, sy, sz, x, y, z) => M.sphere(1, 48).scale([sx, sy, sz]).translate([x, y, z]);
  const encima = (z) => M.cube([8, 8, 4], true).translate([0, 0, z + 2]);        // lo que está por encima de z
  k.torso = (g) => elipse(0.86 + g, 0.58 + g, 0.82 + g, 0, 0, -0.1);
  k.cuello = (r) => M.cylinder(3, r, r, 40).scale([1, 0.85, 1]);
  k.interior = k.torso(-0.15).add(k.cuello(0.36));
  let peto = k.torso(0).intersect(encima(-0.62));
  for (const s of [-1, 1]) peto = peto.subtract(M.cube([1, 3, 1.1], true).translate([s * 1.12, 0, -0.57]));   // hueco de los brazos
  k.casco.push(peto.subtract(M.cube([0.09, 1, 0.75], true).translate([0, -0.98, -0.32])));   // raja del pecho
  k.metal.push(k.torso(0.05).intersect(k.cuello(0.48)));                        // reborde del cuello
  k.yPecho = (x, z) => -0.58 * Math.sqrt(Math.max(0, 1 - (x / 0.86) ** 2 - ((z + 0.1) / 0.82) ** 2));
  for (const z of [-0.45, -0.24, -0.03])                                        // cordones
    k.hueso.push(tuboPor(c, [[-0.15, k.yPecho(0.15, z), z - 0.05], [0.15, k.yPecho(0.15, z), z + 0.05]], 0.05));
  // cada hombro: dos placas huecas, la de abajo asomando
  k.hombro = (s, g = 1) => {
    const placa = (sx, sy, sz, x, z, corte) => elipse(sx * g, sy * g, sz * g, s * x, 0, z)
      .subtract(elipse(sx * g - 0.15, sy * g - 0.15, sz * g - 0.14, s * x, 0, z)).intersect(encima(corte));
    k.casco.push(placa(0.54, 0.62, 0.44, 0.84, 0.17, 0.03), placa(0.52, 0.56, 0.44, 1.0, -0.08, -0.24));
  };
  // un punto de lo alto del hombro s: a = grados desde arriba hacia fuera, b = hacia delante/atrás
  k.enHombro = (s, a, b = 0, g = 1) => {
    const p = a * Math.PI / 180, q = b * Math.PI / 180, n = [s * Math.sin(p) * Math.cos(q), Math.sin(q), Math.cos(p) * Math.cos(q)];
    return { p: [s * 0.84 + n[0] * 0.53 * g, n[1] * 0.61 * g, 0.17 + n[2] * 0.43 * g], n };
  };
  k.pincho = (s, a, b, alto, radio, donde = 'metal', g = 1) => { const { p, n } = k.enHombro(s, a, b, g); k[donde].push(pincho(c, p, n, alto, radio)); };
  k.remache = (s, a, b, r = 0.08, donde = 'metal', g = 1) => k[donde].push(M.sphere(r, 12).translate(k.enHombro(s, a, b, g).p));
  return k;
}

const HOMBRERAS = {
  // cada una pone sus hombros y sus detalles
  humanos(k) {                                                       // banda en cada hombro y remaches
    for (const s of [-1, 1]) {
      k.hombro(s);
      k.metal.push(k.M.sphere(1, 48).scale([0.58, 0.66, 0.48]).subtract(k.M.sphere(1, 40).scale([0.42, 0.5, 0.32]))
        .intersect(k.M.cube([0.16, 3, 2], true).translate([0, 0, 1])).translate([s * 0.92, 0, 0.17]));
      for (const b of [-55, 55]) k.remache(s, 62, b, 0.09);
    }
  },
  orcos(k) {                                                         // tres pinchos gordos y una chapa de parche
    for (const s of [-1, 1]) { k.hombro(s, 1.06); for (const [a, b] of [[8, 0], [48, -32], [48, 32]]) k.pincho(s, a, b, 0.46, 0.2, 'metal', 1.06); }
    const chapa = k.torso(0.07).intersect(k.M.cube([0.42, 2, 0.4]).translate([0.18, -2, -0.45]));
    k.metal.push(chapa);
    for (const [x, z] of [[0.26, -0.38], [0.52, -0.38], [0.26, -0.13], [0.52, -0.13]]) k.metal.push(k.M.sphere(0.065, 12).translate([x, k.yPecho(x, z) * 1.12, z]));
  },
  goblins(k) {                                                       // desparejadas: una enorme con pinchos, otra pequeña y remendada
    k.hombro(-1, 1.16); k.hombro(1, 0.92);
    for (const [a, b] of [[-5, 0], [30, -40], [38, 20], [70, -10]]) k.pincho(-1, a, b, 0.4, 0.15, 'hueso', 1.16);
    for (const b of [-30, 0, 30]) {                                  // costurones en la pequeña
      const p = k.enHombro(1, 12, b, 0.92).p, q = k.enHombro(1, 46, b, 0.92).p;
      k.hueso.push(tuboPor(k.c, [p, k.enHombro(1, 29, b, 0.95).p, q], 0.055));
    }
  },
  elfos(k) {                                                         // hombros en punta hacia arriba y nervio en el pecho
    for (const s of [-1, 1]) {
      k.hombro(s, 0.96);
      for (const [b, largo] of [[-24, 0.42], [0, 0.62], [24, 0.42]]) {
        const { p } = k.enHombro(s, 34, b, 0.94);
        k.metal.push(k.M.hull([k.M.sphere(0.15, 14).translate(p), k.M.sphere(0.12, 14).translate([p[0] - s * 0.3, p[1], p[2] + 0.02]), k.M.sphere(0.045, 12).translate([p[0] + s * largo * 0.75, p[1] * 1.15, p[2] + largo])]));
      }
    }
    const z = [-0.5, -0.2, 0.1];
    for (const s of [-1, 1]) k.metal.push(tuboPor(k.c, z.map((v, i) => { const x = 0.24 + i * 0.13; return [s * x, k.yPecho(x, v), v]; }), 0.06));
  },
  enanos(k) {                                                        // reborde grueso y muchos remaches
    for (const s of [-1, 1]) {
      k.hombro(s, 1.03);
      k.metal.push(k.M.sphere(1, 48).scale([0.61, 0.69, 0.5]).subtract(k.M.sphere(1, 40).scale([0.42, 0.5, 0.32]))
        .intersect(k.M.cube([3, 3, 0.17], true)).translate([s * 0.84, 0, 0.13]));
      for (const b of [-60, -30, 0, 30, 60]) k.remache(s, 45, b, 0.1, 'metal', 1.03);
      k.metal.push(k.M.cylinder(0.14, 0.2, 0.16, 6).translate([s * 0.84, 0, 0.58]));   // tuerca en lo alto
    }
    k.metal.push(k.torso(0.05).intersect(k.M.cube([1.24, 3, 0.16], true).translate([0, 0, -0.54])));
  },
  nomuertos(k) {                                                     // costillas en el pecho y una calavera en cada hombro
    const { M } = k;
    for (const s of [-1, 1]) {
      k.hombro(s);
      let cal = M.hull([M.sphere(0.27, 28), M.sphere(0.23, 24).translate([0, 0.1, 0.02])]).add(M.cube([0.26, 0.2, 0.24], true).translate([0, -0.15, -0.22]));
      for (const e of [-1, 1]) cal = cal.subtract(M.sphere(0.085, 14).translate([e * 0.11, -0.25, -0.01]));
      cal = cal.subtract(M.sphere(0.045, 10).translate([0, -0.27, -0.12]));
      for (const x of [-0.045, 0.045]) cal = cal.subtract(M.cube([0.035, 0.12, 0.14], true).translate([x, -0.25, -0.29]));
      k.hueso.push(cal.rotate([0, s * 14, s * 14]).translate([s * 0.88, -0.1, 0.72]));
      for (const z of [-0.5, -0.3, -0.1, 0.1]) {
        const l = [0.12, 0.28, 0.43, 0.55].map((x, i) => [s * x, k.yPecho(x, z + i * 0.03) - 0.01, z + i * 0.03]);
        k.hueso.push(tuboPor(k.c, l, 0.065));
      }
    }
  },
  ratas(k) {                                                         // placas mordidas y pinchos torcidos
    for (const s of [-1, 1]) {
      k.hombro(s, 0.98);
      const [arriba, abajo] = k.casco.splice(-2);
      const muescas = k.M.union([[-0.42, 1], [-0.05, 1.3], [0.34, 1.05]].map(([y, g]) => k.M.cylinder(3, 0.13 * g, 0.13 * g, 3).rotate([0, 90, 0]).translate([s > 0 ? 0.95 : -3.95, y, -0.22])));
      k.casco.push(arriba, abajo.subtract(muescas));
      for (const [a, b, alto] of [[0, -30, 0.36], [24, 12, 0.6], [58, -14, 0.4]]) k.pincho(s, a, b, alto, 0.13);
    }
    k.metal.push(tuboPor(k.c, [[-0.5, k.yPecho(0.5, 0.05), 0.05], [-0.2, k.yPecho(0.2, -0.18) - 0.02, -0.18], [0.14, k.yPecho(0.14, -0.4) - 0.02, -0.4], [0.3, k.yPecho(0.3, -0.52), -0.52]], 0.08));   // correa cruzada
  },
  caos(k) {                                                          // un cuerno curvo en cada hombro y pinchos en el borde
    for (const s of [-1, 1]) {
      k.hombro(s, 1.05);
      const l = [];
      for (let i = 0; i <= 10; i++) { const a = i / 10 * 1.6; l.push([s * (0.98 + Math.sin(a) * 0.52), -0.02 - 0.12 * (i / 10) ** 2, 0.5 + (1 - Math.cos(a)) * 0.62]); }
      k.hueso.push(tuboPor(k.c, l, 0.18, 0.045));
      k.metal.push(k.M.cylinder(0.12, 0.27, 0.24, 24, true).rotate([0, s * 65, 0]).translate([s * 1.0, -0.02, 0.5]));
      for (const b of [-48, 48]) k.pincho(s, 50, b, 0.3, 0.13, 'metal', 1.05);
    }
  },
  lagartos(k) {                                                      // escamas y una fila de púas
    for (const s of [-1, 1]) {
      k.hombro(s);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.remache(s, 28 + i * 24, -54 + j * 33 + (i % 2) * 16, 0.13, 'casco', 0.97);
      for (const b of [-42, -14, 14, 42]) k.pincho(s, 2, b, 0.4 - Math.abs(b) * 0.003, 0.12, 'hueso');
    }
  },
};

function hombrera(c) {
  const { M, mm, op } = c, nombres = Object.keys(HOMBRERAS), R = Math.max(2.8, 0.175 * mm);
  const nombre = op.cascoModelo === 'azar' ? nombres[entero(0, nombres.length - 1)] : (HOMBRERAS[op.cascoModelo] ? op.cascoModelo : 'humanos');
  const k = hombrerasBase(c, R);
  HOMBRERAS[nombre](k);
  const res = [];
  for (const [tipo, lista] of [['casco_' + nombre, k.casco], ['metal', k.metal], ['hueso', k.hueso]])
    if (lista.length) res.push([tipo, M.union(lista).subtract(k.interior).scale([R, R, R])]);
  res.vacio = true;                                                  // sin pie en el centro
  res.mira = true;                                                   // el pecho, hacia fuera de la peana
  return res;
}
