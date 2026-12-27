// =====================================================================
//  Trampas y armas prohibidas del fútbol de fantasía: bomba con mecha,
//  motosierra, puño americano y cepo. Diseños propios, algo exagerados de
//  tamaño para que se lean. Las coloca pasoDeporte (deporte.js).
// =====================================================================

// Un tubo que pasa por varios puntos; el grosor va de r0 a r1
function tuboPor(c, pts, r0, r1 = r0, n = 14) {
  const { M } = c, r = (i) => r0 + (r1 - r0) * i / (pts.length - 1), bola = (i) => M.sphere(r(i), n).translate(pts[i]);
  return M.union(pts.slice(1).map((_, i) => M.hull([bola(i), bola(i + 1)])));
}

// Bomba: bola de hierro con aro de latón, una calavera en relieve y la mecha encendida
function bomba(c) {
  const { M, CS, mm } = c, R = Math.max(2.1, 0.135 * mm);
  const bola = M.sphere(1, 64), aro = M.sphere(1.05, 64).intersect(M.cube([3, 3, 0.2], true));
  const laton = [aro.rotate([0, 90, 0])];
  for (let i = 0; i < 10; i++) { const a = (i + 0.5) / 10 * Math.PI * 2; laton.push(M.sphere(0.085, 10).translate([0, Math.cos(a) * 1.05, Math.sin(a) * 1.05])); }
  laton.push(M.cylinder(0.3, 0.4, 0.36, 28).translate([0, 0, 0.9]));
  // la calavera, proyectada sobre los dos costados
  const ojo = (x) => CS.circle(0.12, 20).translate([x, 0.06]);
  const cal = CS.circle(0.42, 36).translate([0, 0.08]).add(CS.square([0.44, 0.34], true).translate([0, -0.38])).offset(-0.04, 'Round').offset(0.04, 'Round')
    .subtract(ojo(0.17)).subtract(ojo(-0.17)).subtract(new CS([[[0, -0.06], [-0.07, -0.2], [0.07, -0.2]]]))
    .subtract(CS.square([0.05, 0.2], true).translate([-0.08, -0.5])).subtract(CS.square([0.05, 0.2], true).translate([0.08, -0.5]));
  const relieve = M.sphere(1.09, 64).intersect(M.extrude(cal, 4, 0, 0, 1, true).rotate([90, 0, 90])).subtract(M.sphere(0.9, 32));
  const mecha = tuboPor(c, [[0, 0, 1.1], [0.02, 0, 1.4], [0.14, 0.03, 1.62], [0.34, 0.05, 1.7], [0.52, 0.04, 1.62]], 0.13, 0.11);
  // chispa: una estrella de puntas
  const p = [0.56, 0.04, 1.6], puntas = [[1, 0, 0], [0.4, 0.9, 0.2], [0.4, -0.9, 0.2], [0.3, 0, 1], [0.7, 0.5, 0.7], [0.7, -0.5, 0.7], [0.6, 0, -0.7]];
  const chispa = M.union([M.sphere(0.2, 14).translate(p), ...puntas.map(n => pincho(c, p, n, 0.38, 0.12))]);
  const g = [entre(-18, 18), entre(-30, -12), 0];
  return [['hierro', bola], ['adorno', M.union(laton)], ['hueso', relieve], ['cuero', mecha], ['llama', chispa]]
    .map(([t, m]) => [t, m.rotate(g).scale([R, R, R])]);
}

// Motosierra, tumbada de lado: motor con aletas, dos asas, espada y cadena de dientes
function motosierra(c) {
  const { M, CS, mm } = c, u = Math.max(7.4, 0.5 * mm) / 29;           // el diseño mide 29 unidades de largo
  const caja = (x0, y0, x1, y1, alto, r) => M.hull([[x0, y0], [x1, y0], [x1, y1], [x0, y1]].flatMap(([x, y]) =>
    [M.cylinder(alto - r * 0.7, r, r, 16).translate([x, y, 0]), M.cylinder(alto, r * 0.45, r * 0.45, 12).translate([x, y, 0])]));
  let motor = caja(-11, -3.2, -4, 3.2, 5.6, 1.3);
  for (let i = 0; i < 4; i++) motor = motor.subtract(M.cube([0.75, 3.4, 3]).translate([-6.6 + i * 1.35 - 1.2, -5.2, 3.6]));   // aletas del motor
  const cuerpo = [motor, caja(-4, -2.2, -2, 2.6, 4.4, 1)];
  const metal = [];
  // espada: una tira de punta redonda, con su ranura, y la cadena alrededor
  const espada = CS.hull([CS.square([1, 4.2], true).translate([-3, 0]), CS.circle(2.1, 32).translate([9, 0])]);
  metal.push(M.extrude(espada, 1.9).subtract(M.extrude(CS.hull([CS.circle(0.5, 16).translate([0.5, 0]), CS.circle(0.5, 16).translate([7, 0])]), 2).translate([0, 0, 1.2])));
  metal.push(M.extrude(espada.offset(0.35, 'Round').subtract(espada.offset(-0.75, 'Round')), 2.5));
  const diente = (x, y, a) => M.extrude(new CS([[[-0.85, -0.3], [0.85, -0.3], [0.75, 0.75], [0.35, 1.25]]]), 1.9).rotate([0, 0, a]).translate([x, y, 0.3]);
  for (let x = -0.4; x < 9; x += 2.2) metal.push(diente(x, 2.35, 0), diente(x + 0.5, -2.35, 180));
  for (const a of [55, 5, -45]) { const r = a * Math.PI / 180; metal.push(diente(9 + Math.cos(r) * 2.4, Math.sin(r) * 2.4, a - 90)); }
  // tubos de escape y tapa del arranque con su tirador
  for (const y of [-1.6, 0.6]) metal.push(M.cylinder(2.6, 0.95, 1.1, 18).subtract(M.cylinder(2, 0.5, 0.6, 14).translate([0, 0, 1.6])).rotate([0, -25, 0]).translate([-3, y, 3.6]));
  metal.push(M.cylinder(0.9, 2, 1.7, 28).translate([-9.4, 1.3, 5.2]), M.cylinder(1.4, 0.6, 0.6, 14).translate([-9.4, 1.3, 5.2]));
  const asas = [tuboPor(c, [[-12, 2.4, 2.2], [-14.6, 2.6, 2], [-16, 1.2, 1.7], [-16, -1.4, 1.7], [-14.6, -2.8, 2], [-12, -2.6, 2.2]], 1),
    tuboPor(c, [[-9.6, 4, 2.6], [-9.2, 6.6, 2.2], [-7.6, 7.4, 2], [-4.6, 7.2, 2], [-3.6, 5.8, 2.2], [-3.4, 3, 2.6]], 0.95)];
  const res = [['naranja', M.union(cuerpo)], ['metal', M.union(metal)], ['cuero', M.union(asas)]].map(([t, m]) => [t, m.scale([u, u, u])]);
  res.vacio = true;
  return res;
}

// Puño americano, tumbado: cuatro anillos, la barra de la palma y un pincho en cada nudillo
function puno(c) {
  const { M, CS, mm } = c, u = Math.max(5.4, 0.36 * mm) / 17;
  const xs = [-5.7, -1.9, 1.9, 5.7], y = (x) => 0.9 - 0.028 * x * x;     // los nudillos hacen un arco
  let f = CS.union(xs.map(x => CS.circle(2.75, 36).translate([x, y(x)])));
  f = f.add(CS.hull([CS.circle(1.15, 24).translate([-5.2, -4.4]), CS.circle(1.15, 24).translate([5.2, -4.4])]));
  for (const x of [-4.2, 4.2]) f = f.add(CS.hull([CS.circle(1, 20).translate([x, -4.2]), CS.circle(1, 20).translate([x * 0.95, -1.2])]));
  f = f.offset(0.5, 'Round').offset(-0.5, 'Round');
  for (const x of xs) f = f.subtract(CS.circle(1.4, 28).translate([x, y(x)]));
  // cantos redondeados: capas que se van metiendo
  const capas = [[0.3, 0, 0.5], [0, 0.4, 2.2], [0.3, 2.1, 2.6]].map(([d, z0, z1]) => M.extrude(f.offset(-d, 'Round'), z1 - z0).translate([0, 0, z0]));
  const pinchos = xs.map(x => pincho(c, [x, y(x) + 2.2, 1.3], [x * 0.04, 1, 0.08], 2.7, 1.15));
  const res = [['adorno', M.union(capas).scale([u, u, u])], ['metal', M.union(pinchos).scale([u, u, u])]];
  res.vacio = true;
  return res;
}

// Cepo abierto: dos mandíbulas con dientes, el plato que lo dispara, los muelles y un trozo de cadena
function cepo(c) {
  const { M, mm } = c, R = Math.max(2.7, 0.17 * mm), t = Math.max(0.3 / R, 0.09);
  const metal = [], hueso = [], ab = entre(26, 40);
  for (const s of [-1, 1]) {
    const arco = [], dientes = [];
    for (let i = 0; i <= 18; i++) { const a = i / 18 * Math.PI; arco.push([Math.cos(a), Math.sin(a) * 0.95, 0]); }
    for (let i = 1; i <= 7; i++) { const a = (i - (s > 0 ? 0 : 0.5) + (s > 0 ? 0 : 0.25)) / 8 * Math.PI; dientes.push(pincho(c, [Math.cos(a), Math.sin(a) * 0.95, 0], [-Math.cos(a) * 0.25, -Math.sin(a) * 0.25, 1], 0.34, 0.12)); }
    const poner = (m) => (s < 0 ? m.mirror([0, 1, 0]) : m).translate([0, 0, 0.13]);
    metal.push(poner(tuboPor(c, arco, t).rotate([ab, 0, 0])));
    hueso.push(poner(M.union(dientes).rotate([ab, 0, 0])));
    // muelle: una lazada plana a cada lado
    metal.push(tuboPor(c, [[s * 0.95, 0.12, 0.1], [s * 1.3, 0.2, 0.1], [s * 1.55, 0.13, 0.1], [s * 1.62, 0, 0.1], [s * 1.55, -0.13, 0.1], [s * 1.3, -0.2, 0.1], [s * 0.95, -0.12, 0.1]], 0.1));
    metal.push(M.cylinder(0.3, 0.17, 0.17, 18).translate([s, 0, 0]));       // bisagra
  }
  metal.push(M.cube([2, 0.26, 0.16], true).translate([0, 0, 0.08]), M.cube([0.22, 1.3, 0.14], true).translate([0, 0, 0.07]));
  metal.push(M.cylinder(0.2, 0.36, 0.33, 32).translate([0, 0, 0.1]).subtract(M.cylinder(0.2, 0.2, 0.2, 24).translate([0, 0, 0.24])));
  // cadena: tres eslabones, uno tumbado y otro de canto
  for (let i = 0; i < 3; i++) {
    const l = []; for (let j = 0; j <= 12; j++) { const a = j / 12 * Math.PI * 2; l.push([Math.cos(a) * 0.22, Math.sin(a) * 0.14, 0]); }
    metal.push(tuboPor(c, l, 0.075, 0.075, 10).rotate([i % 2 ? 90 : 0, 0, 0]).rotate([0, 0, -80 - i * 14]).translate([1.6 - i * i * 0.05, -0.24 - i * 0.29, i % 2 ? 0.15 : 0.09]));
  }
  const res = [['metal', M.union(metal).scale([R, R, R])], ['oxido', M.union(hueso).scale([R, R, R])]];
  res.vacio = true;
  return res;
}
