// =====================================================================
//  Cosas del partido: bota perdida, jarra de cerveza, botiquín, silbato,
//  banderín del equipo y trofeo. Diseños propios. Las coloca pasoDeporte
//  (deporte.js). Cada una se dibuja en sus unidades y al final se escala.
// =====================================================================

// El equipo elegido (el mismo del casco y las hombreras)
function equipoDe(c) {
  const nombres = Object.keys(CASCOS), e = c.op.cascoModelo;
  return e === 'azar' ? nombres[entero(0, nombres.length - 1)] : (CASCOS[e] ? e : 'humanos');
}
const escalar = (lista, u) => lista.map(([t, m]) => [t, m.scale([u, u, u])]);

// Bota tumbada de lado: se ven la suela con los tacos y el hueco de la caña
function bota(c) {
  const { M, CS, mm } = c, u = Math.max(6.8, 0.44 * mm) / 11;
  const s = (x, y, z, r) => M.sphere(r, 24).translate([x, y, z]);
  const pie = M.hull([s(-2.2, 0, 1.9, 1.75), s(-2.2, 0, 3.4, 1.7), s(1.5, 0, 1.9, 1.85), s(1.0, 0, 3.2, 1.5)])
    .add(M.hull([s(1.5, 0, 1.9, 1.85), s(1.0, 0, 3.2, 1.5), s(5.2, 0, 1.6, 1.6)]));
  const cana = M.cylinder(4.6, 1.75, 2.15, 32).add(M.cylinder(0.9, 2.45, 2.45, 32).translate([0, 0, 3.9]));
  const hueco = M.cylinder(6, 1.05, 1.5, 28).translate([0, 0, 0.6]);
  const cuero = pie.add(cana.translate([-2.1, 0, 3.4])).subtract(hueco.translate([-2.1, 0, 3.4]))
    .subtract(M.cube([20, 20, 5], true).translate([0, 0, -2.3]));
  const planta = CS.hull([CS.circle(1.9, 28).translate([-2.2, 0]), CS.circle(1.75, 28).translate([0.5, 0])])
    .add(CS.hull([CS.circle(1.75, 28).translate([0.5, 0]), CS.circle(1.95, 28).translate([4.9, 0])]));
  const suela = [M.extrude(planta, 0.8).translate([0, 0, -0.4])];
  const metal = [s(5.2, 0, 1.6, 1.78).intersect(M.cube([4, 6, 6]).translate([5, -3, 0.2]))];   // puntera
  for (const [x, y] of [[-3, -0.9], [-3, 0.9], [-1.3, 0], [2.4, -1], [2.4, 1], [4, -1.1], [4, 1.1], [5.7, 0]])
    metal.push(M.cylinder(1.3, 0.55, 0.3, 12).rotate([180, 0, 0]).translate([x, y, -0.2]));
  const cordones = [];
  for (const [x, z] of [[0.05, 6.4], [0.1, 5.4], [0.9, 4.6], [2.1, 3.95], [3.2, 3.4]])
    cordones.push(tuboPor(c, [[x - 0.35, -1.0, z - 0.35], [x, 0, z + 0.05], [x - 0.35, 1.0, z - 0.35]], 0.3));
  const giro = azar() < 0.5 ? 90 : -90;
  const res = escalar([['cuero', cuero], ['hierro', M.union(suela)], ['metal', M.union(metal)], ['hueso', M.union(cordones)]]
    .map(([t, m]) => [t, m.rotate([giro, 0, 0])]), u);
  res.vacio = true;
  return res;
}

// Jarra de madera con aros de metal y la espuma rebosando
function jarra(c) {
  const { M, mm } = c, u = Math.max(4.8, 0.3 * mm) / 6.4;
  let cuerpo = M.cylinder(5.2, 2.35, 2.05, 48);
  for (let i = 0; i < 10; i++) { const a = i / 10 * 360; cuerpo = cuerpo.subtract(M.cube([0.5, 0.2, 12], true).translate([2.35, 0, 0]).rotate([0, 0, a])); }
  const aro = (z) => { const r = 2.35 - 0.3 * z / 5.2; return M.cylinder(0.75, r + 0.2, r + 0.17, 48).translate([0, 0, z]); };
  const asa = tuboPor(c, [[1.9, 0, 4.4], [3.3, 0, 4.5], [3.9, 0, 3.6], [3.8, 0, 2.1], [3.1, 0, 1.2], [1.9, 0, 1.2]], 0.45);
  const espuma = [M.cylinder(0.5, 2, 2.1, 32).translate([0, 0, 5])];
  for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2; espuma.push(M.sphere(entre(0.65, 0.95), 16).translate([Math.cos(a) * 1.6, Math.sin(a) * 1.6, entre(5.2, 5.5)])); }
  espuma.push(M.sphere(1.3, 20).translate([0.1, 0, 5.5]));
  for (const [a, z] of [[-1.9, 3.3], [-1.55, 4], [2.4, 3.7]])          // chorretones
    espuma.push(tuboPor(c, [[Math.cos(a) * 1.95, Math.sin(a) * 1.95, 5.2], [Math.cos(a) * 2.15, Math.sin(a) * 2.15, z]], 0.4, 0.5));
  return escalar([['madera', cuerpo.add(asa)], ['metal', aro(0.4).add(aro(3.5))], ['hueso', M.union(espuma)]], u);
}

// Botiquín: maletín con cruz verde, cierres y asa, y un rollo de venda al lado
function botiquin(c) {
  const { M, CS, mm } = c, u = Math.max(5.6, 0.36 * mm) / 7;
  const caja = M.extrude(CS.square([5.8, 3.6], true).offset(0.6, 'Round'), 2.9, 0, 0, 1, true).rotate([90, 0, 0]).translate([0, 0, 2.4]);
  const ranura = M.extrude(CS.square([5.8, 3.6], true).offset(0.8, 'Round').subtract(CS.square([5.8, 3.6], true).offset(0.35, 'Round')), 0.3, 0, 0, 1, true).rotate([90, 0, 0]).translate([0, 0, 2.4]);
  const cruz = M.extrude(CS.square([2.9, 1.05], true).add(CS.square([1.05, 2.9], true)), 3.6, 0, 0, 1, true).rotate([90, 0, 0]).translate([0, 0, 2.4]);
  const metal = [tuboPor(c, [[-1.3, 0, 4.6], [-1.3, 0, 5.5], [-0.8, 0, 5.9], [0.8, 0, 5.9], [1.3, 0, 5.5], [1.3, 0, 4.6]], 0.42)];
  for (const x of [-2.3, 2.3]) metal.push(M.cube([0.8, 1.5, 0.7], true).translate([x, 0, 4.7]));
  const venda = M.cylinder(1.7, 1.15, 1.15, 28).subtract(M.cylinder(1, 0.4, 0.4, 16).translate([0, 0, 1.2]))
    .subtract(M.cylinder(1, 0.9, 0.9, 24).subtract(M.cylinder(1, 0.65, 0.65, 24)).translate([0, 0, 1.45])).translate([1.6, -2.45, 0])
    .add(M.cube([2.6, 0.45, 1.7]).translate([-1, -3.55, 0]));
  return escalar([['blanco', caja.subtract(ranura)], ['cruz', cruz], ['metal', M.union(metal)], ['hueso', venda]], u);
}

// Silbato del árbitro, tumbado, con su argolla y el cordón
function silbato(c) {
  const { M, CS, mm } = c, u = Math.max(6.4, 0.4 * mm) / 10;
  let f = CS.circle(2.3, 44).add(CS.square([5.6, 1.75]).translate([0, 0.55])).offset(-0.15, 'Round').offset(0.15, 'Round');
  let cuerpo = M.extrude(f.offset(-0.3, 'Round'), 2.9).add(M.extrude(f, 2.3).translate([0, 0, 0.3]));
  cuerpo = cuerpo.subtract(M.cylinder(3, 1.35, 1.35, 32).translate([0, 0, 2.3]))       // tapa rehundida
    .subtract(M.cube([1.1, 1.6, 1.9]).translate([1.7, 1.35, 0.5]))                    // la ventana del aire
    .subtract(M.cube([1.5, 0.7, 1.5]).translate([4.6, 1.1, 0.7]));                     // la boquilla
  const bola = M.sphere(0.85, 20).translate([0, 0, 2.3]);
  const anilla = []; for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2; anilla.push([-3 + Math.cos(a) * 0.95, 0.3 + Math.sin(a) * 0.95, 0.75]); }
  const cordon = []; for (let i = 0; i <= 16; i++) { const t = i / 16; cordon.push([-3.7 + 0.4 * Math.sin(t * 7) + t * 6.6, 0.2 - 3.9 * Math.sin(t * 2.4), 0.5]); }
  const res = escalar([['laton', cuerpo], ['metal', bola.add(tuboPor(c, anilla, 0.42))], ['cuero', tuboPor(c, cordon, 0.45)]], u);
  res.vacio = true;
  return res;
}

// Banderín de la afición: asta clavada, algo torcida, con la tela del color del equipo ondeando
function banderin(c) {
  const { M, CS, mm } = c, u = Math.max(10, 0.62 * mm) / 12, eq = equipoDe(c);
  const asta = M.cylinder(12, 0.48, 0.42, 16), pie = M.cylinder(0.9, 1.2, 0.7, 20);
  const onda = (v) => { const t = Math.max(0, v[0]) / 7.5; v[1] += 0.65 * t ** 0.6 * Math.sin(v[0] * 0.95); v[2] -= 0.9 * t * t; };
  const tela = (pts, g) => M.extrude(new CS([pts]), g, 0, 0, 1, true).rotate([90, 0, 0]).refineToLength(0.4).warp(onda);
  // con un bocado en la punta y una franja clara en medio
  const paño = tela([[0, 6.3], [7.6, 7.9], [6.3, 8.7], [7.6, 9.5], [0, 11.1]], 0.75);
  const franja = tela([[1.5, 6.62], [2.6, 6.86], [2.6, 10.54], [1.5, 10.78]], 1.1);
  const punta = pincho(c, [0, 0, 11.9], [0, 0, 1], 1.5, 0.75);
  const g = [entre(-7, 7), entre(-7, 7), 0];
  const res = escalar([['madera', asta.add(pie)], ['casco_' + eq, paño], ['hueso', franja], ['metal', punta]].map(([t, m]) => [t, m.rotate(g)]), u);
  res.asta = 1.3 * u;                                                // se coloca por el asta (radio de su pie), no por la tela
  return res;
}

// Trofeo: copa con dos asas sobre una peana de madera, y un balón de pinchos dentro
function trofeo(c) {
  const { M, CS, mm } = c, u = Math.max(7.4, 0.46 * mm) / 10;
  const perfil = [[0, 1.5], [1.75, 1.5], [1.6, 2], [0.75, 2.5], [0.6, 3.1], [1, 3.4], [0.6, 3.75], [0.9, 4.3], [2.1, 5], [2.65, 6.1], [2.75, 7.5], [3, 7.9], [2.35, 7.9], [2.1, 6.4], [1.5, 5.6], [0, 5.4]];
  const copa = M.revolve(new CS([perfil]), 48);
  const asas = [-1, 1].map(s => tuboPor(c, [[2.6, 7.2], [3.6, 7.5], [4.2, 6.9], [4, 5.9], [3.1, 5.2], [2, 5.1]].map(([x, z]) => [s * x, 0, z]), 0.42));
  const chapa = M.cube([1.9, 0.5, 0.75], true).translate([0, -1.95, 0.75]);
  const base = M.extrude(CS.square([3.5, 3.5], true).offset(0.25, 'Round'), 1.1).add(M.extrude(CS.square([2.9, 2.9], true).offset(0.25, 'Round'), 1.6));
  const balon = M.hull([M.sphere(1.75, 28), M.sphere(0.3, 12).translate([2.5, 0, 0]), M.sphere(0.3, 12).translate([-2.5, 0, 0])]);
  const franjas = balon.scale([1.03, 1.06, 1.06]).intersect(M.cube([0.4, 6, 6], true).translate([1.15, 0, 0]).add(M.cube([0.4, 6, 6], true).translate([-1.15, 0, 0])));
  const enCopa = (m) => m.rotate([0, -58, 0]).translate([0, 0, 7.6]);
  const pinchos = [[0.9, 0.2, 0.9], [-0.6, -0.8, 0.6], [-0.7, 0.8, 0.5]].map(n => { const l = Math.hypot(...n); return pincho(c, [n[0] / l * 1.65, n[1] / l * 1.65, 7.6 + n[2] / l * 1.65], n, 0.9, 0.4); });
  return escalar([['madera', base], ['laton', M.union([copa, ...asas, chapa])], ['cuero', enCopa(balon)], ['hueso', enCopa(franjas)], ['metal', M.union(pinchos)]], u);
}
