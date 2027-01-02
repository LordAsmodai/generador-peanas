// =====================================================================
//  Más dibujos para las fichas: los de las acciones y sucesos del partido
//  (soborno, blitz, placaje, pase, entrega, aturdido, magia, clima...).
//  Diseños propios. Se añaden a MOTIVOS (fichas.js). Los planos miden
//  más o menos 1 de radio; luego se ajustan solos al tamaño de la ficha.
// =====================================================================
const poligono = (c, p) => new c.CS([c.areaFirmada(p) < 0 ? p.slice().reverse() : p]);
// Una línea gorda con las puntas redondas que pasa por varios puntos
const trazo = (c, pts, g) => c.CS.union(pts.slice(1).map((p, i) => c.CS.hull([pts[i], p].map((q) => c.CS.circle(g / 2, 20).translate(q)))));
// Estrella de n puntas: de fuera (1) a dentro (q)
const puntas = (c, n, q, r = 1, gira = 90) => poligono(c, Array.from({ length: n * 2 }, (_, i) => { const a = gira * Math.PI / 180 + i * Math.PI / n, k = i % 2 ? q * r : r; return [Math.cos(a) * k, Math.sin(a) * k]; }));

// Rayo delante de un estallido
function dibujoRayo(c) {
  const rayo = poligono(c, [[0.24, 1.02], [-0.5, -0.12], [-0.06, -0.12], [-0.3, -1.02], [0.52, 0.2], [0.06, 0.2], [0.46, 1.02]]);
  return puntas(c, 12, 0.66).subtract(rayo.offset(0.1, 'Miter')).add(rayo);
}
// Balón de perfil, con sus rayas y la costura
function balonPlano(c) {
  const { CS } = c, lado = CS.circle(1.0, 90).translate([0, -0.62]).intersect(CS.circle(1.0, 90).translate([0, 0.62]));
  let b = lado.scale([0.9, 1.1]);
  for (const s of [-1, 1]) b = b.subtract(CS.circle(0.62, 60).subtract(CS.circle(0.54, 60)).translate([s * 0.98, 0]));
  b = b.subtract(CS.square([0.46, 0.07], true));
  for (const x of [-0.16, 0, 0.16]) b = b.subtract(CS.square([0.065, 0.26], true).translate([x, 0]));
  return b;
}
// Balón volando con su estela
function dibujoPase(c) {
  const { CS } = c;
  let f = balonPlano(c).translate([0.3, 0]);
  for (const [y, x0, x1] of [[0.34, -1.02, -0.26], [0.0, -1.3, -0.56], [-0.34, -1.02, -0.26]]) f = f.add(CS.hull([CS.circle(0.075, 20).translate([x1, y]), CS.circle(0.03, 12).translate([x0, y])]));
  return f.rotate(28);
}
// Mano abierta que ofrece el balón (de perfil)
function dibujoEntrega(c) {
  const { CS } = c, hueco = 0.07;
  const mano = trazo(c, [[-0.5, -0.5], [0.1, -0.56], [0.5, -0.5]], 0.3).add(trazo(c, [[0.45, -0.49], [0.78, -0.36], [0.98, -0.12]], 0.2)).add(trazo(c, [[-0.5, -0.46], [-0.66, -0.16], [-0.62, 0.12]], 0.2));
  const manga = poligono(c, [[-1.22, -0.92], [-0.94, -0.98], [-0.72, -0.38], [-1.0, -0.26]]), brazo = trazo(c, [[-0.86, -0.6], [-0.5, -0.5]], 0.34);
  return balonPlano(c).rotate(14).scale([0.82, 0.82]).translate([0.16, 0.06]).add(mano.add(brazo).subtract(manga.offset(hueco, 'Miter'))).add(manga);
}
// Espiral de mareo con estrellas
function dibujoMareo(c) {
  const pts = Array.from({ length: 76 }, (_, i) => { const a = i / 75 * Math.PI * 4.6, r = 0.03 + 0.64 * i / 75; return [Math.cos(a) * r, Math.sin(a) * r]; });
  let f = trazo(c, pts, 0.15);
  for (const g of [20, 92, 164, 236, 308]) f = f.add(puntas(c, 5, 0.45, 0.19, g).translate([Math.cos(g * Math.PI / 180) * 0.93, Math.sin(g * Math.PI / 180) * 0.93]));
  return f;
}
// Cara fuera de combate: ojos en cruz y la lengua fuera
function dibujoNoqueado(c) {
  const { CS } = c;
  let f = CS.circle(0.95, 90);
  for (const s of [-1, 1]) f = f.subtract(trazo(c, [[s * 0.38 - 0.17, 0.42], [s * 0.38 + 0.17, 0.08]], 0.12)).subtract(trazo(c, [[s * 0.38 - 0.17, 0.08], [s * 0.38 + 0.17, 0.42]], 0.12));
  const lengua = CS.hull([CS.square([0.3, 0.1], true).translate([0.2, -0.34]), CS.circle(0.15, 28).translate([0.2, -0.56])]);
  return f.subtract(trazo(c, [[-0.5, -0.3], [-0.2, -0.24], [0.2, -0.24], [0.5, -0.3]], 0.12)).subtract(lengua.offset(0.07, 'Round')).add(lengua).subtract(CS.square([0.05, 0.2], true).translate([0.2, -0.46]));
}
const dibujoHecho = (c) => poligono(c, [[-0.95, 0.02], [-0.66, 0.3], [-0.28, -0.1], [0.66, 0.84], [0.95, 0.56], [-0.28, -0.68]]);
function dibujoFuego(c) {
  const curva = (p) => new THREE.CatmullRomCurve3(p.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, 'centripetal').getPoints(50).map((v) => [v.x, v.y]);
  const llama = (k, y) => poligono(c, [...curva([[0.02, 1.0], [-0.06, 0.6], [-0.4, 0.2], [-0.66, -0.2], [-0.56, -0.68], [-0.2, -0.94], [0.1, -0.96]]), ...curva([[0.1, -0.96], [0.48, -0.78], [0.66, -0.34], [0.6, 0.08], [0.46, 0.4]]), ...curva([[0.46, 0.4], [0.36, 0.12], [0.24, 0.06], [0.28, 0.5], [0.02, 1.0]])].map(([x, z]) => [x * k, z * k + y]));
  return llama(1, 0).subtract(llama(0.56, -0.36)).add(llama(0.36, -0.53));
}
function dibujoSol(c) {
  const { CS } = c, rayos = [];
  for (let i = 0; i < 12; i++) rayos.push(poligono(c, [[0.62, -0.13], [0.62, 0.13], [i % 2 ? 0.84 : 1, 0]]).rotate(i * 30));
  return CS.union([CS.circle(0.5, 72), ...rayos]);
}
function dibujoLluvia(c) {
  const { CS } = c, gota = (x, y) => CS.hull([CS.circle(0.095, 24), CS.circle(0.012, 8).translate([0.09, 0.3])]).translate([x, y]);
  return CS.union([CS.circle(0.34, 48).translate([-0.48, 0.2]), CS.circle(0.46, 60).translate([-0.02, 0.4]), CS.circle(0.32, 48).translate([0.5, 0.22]), CS.square([1, 0.4], true).translate([0, 0.07]),
    gota(-0.55, -0.48), gota(-0.18, -0.72), gota(0.18, -0.48), gota(0.53, -0.72)]);
}

// ------- Los que son objetos (sirven también de pie en un marcador) -------
const torno = (c, perfil, n = 64) => c.M.revolve(poligono(c, perfil), n);
// Bolsa de dinero atada, con una moneda por delante y más al pie
function bolsaDinero(c) {
  const { M } = c, r = (z) => 2.5 * Math.sqrt(Math.max(0, 1 - ((z - 2.1) / (z < 2.1 ? 2.5 : 2.75)) ** 2)), perfil = [[0, 0]];
  for (let i = 0; i <= 24; i++) perfil.push([r(i / 24 * 4.6), i / 24 * 4.6]);
  let tela = torno(c, [...perfil, [0.85, 4.75], [0.85, 5.05], [1.15, 5.5], [1.6, 6.05], [1.3, 6.2], [0, 5.6]], 96);
  for (let i = 0; i < 9; i++) {                            // los pliegues, por encima y por debajo de la cuerda
    const a = (i + 0.5) / 9 * 360;
    tela = tela.subtract(M.hull([M.sphere(0.1, 10).translate([0.95, 0, 5.0]), M.sphere(0.24, 10).translate([1.65, 0, 6.15])]).rotate([0, 0, a])).subtract(M.hull([M.sphere(0.05, 8).translate([r(3.5) + 0.02, 0, 3.5]), M.sphere(0.14, 8).translate([r(4.4), 0, 4.4])]).rotate([0, 0, a]));
  }
  const cuerda = torno(c, [[0.5, 4.6], [1.15, 4.6], [1.28, 4.85], [1.15, 5.1], [0.5, 5.1]]);
  const cabos = [[-0.95, 3.75], [1.05, 3.6]].map(([x, z]) => tuboPor(c, [[0, -1.2, 4.85], [x * 0.7, -1.75, 4.5], [x, -2.15, z]], 0.19));
  const moneda = (r, g) => M.cylinder(g, r, r, 48).subtract(M.cylinder(0.3, r * 0.78, r * 0.78, 48).translate([0, 0, g - 0.2])).add(M.extrude(puntas(c, 5, 0.45, r * 0.62), g));
  const oro = [moneda(1.3, 0.6).rotate([90, 0, 0]).translate([0, -2.2, 2.05])];
  for (const [x, g] of [[-2.15, -12], [2.2, 14]]) oro.push(moneda(0.9, 0.5).rotate([82, 0, g]).translate([x, -1.9, 0.9]));
  return [['tela', tela], ['cuero', M.union([cuerda, ...cabos])], ['letras', M.union(oro)]];
}
// Puño cerrado con muñequera de tachuelas
function puno(c) {
  const { M } = c, s = (x, y, z, r) => M.sphere(r, 24).translate([x, y, z]), piel = [], dedos = [-1.35, -0.45, 0.45, 1.3];
  piel.push(M.hull([s(-1.2, 0.2, 2.6, 0.75), s(1.2, 0.2, 2.6, 0.75), s(-1.1, 0.2, 4.2, 0.7), s(1.1, 0.2, 4.1, 0.7), s(-0.8, 0.2, 1.7, 0.7), s(0.8, 0.2, 1.7, 0.7)]));
  dedos.forEach((x, i) => { const z = [4.3, 4.5, 4.4, 4.1][i]; piel.push(M.hull([s(x, -0.3, z, 0.47), s(x, -0.95, z - 0.2, 0.46)]), M.hull([s(x, -0.95, z - 0.2, 0.46), s(x, -0.95, z - 1.25, 0.43)])); });
  const pulgar = M.hull([s(-1.5, -0.6, 2.1, 0.55), s(-0.9, -1.15, 2.45, 0.5)]).add(M.hull([s(-0.9, -1.15, 2.45, 0.5), s(0.55, -1.3, 2.6, 0.45)]));
  const banda = torno(c, [[0, 0], [1.45, 0], [1.5, 0.15], [1.42, 1.25], [1.3, 1.4], [0, 1.4]]).scale([1, 0.75, 1]), tacha = [];
  for (const a of [-50, -25, 0, 25, 50]) tacha.push(M.cylinder(0.55, 0.3, 0.05, 4).rotate([90, 0, 0]).translate([0, -1.35, 0.7]).rotate([0, 0, a]).scale([1, 0.78, 1]));
  return [['cuero', M.union(piel).add(pulgar)], ['hierro', banda], ['metal', M.union(tacha)]];
}
// Sombrero de mago, con la punta caída
function sombreroMago(c) {
  const { M } = c, s = (x, z, r) => M.cylinder(0.05, r, r, 40).translate([x, 0, z]);
  const ala = torno(c, [[0, 0], [3.3, 0.1], [3.45, 0.3], [3.2, 0.5], [2, 0.75], [0, 0.8]]).scale([1, 0.7, 1]);
  const p = [[0, 0.5, 2.05], [0, 1.6, 1.7], [0.1, 2.7, 1.3], [0.4, 3.7, 0.95], [0.95, 4.5, 0.66], [1.75, 4.95, 0.42]], copa = p.slice(1).map((q, i) => M.hull([s(...p[i]), s(...q)]));
  copa.push(M.hull([s(...p[5]), M.sphere(0.2, 16).translate([2.6, 0, 4.6])]));
  const cinta = M.cylinder(0.75, 2.12, 1.9, 48).translate([0, 0, 0.68]);
  const marco = (a, h) => M.cube([a, 0.5, h], true), hebilla = marco(1.25, 1.1).subtract(marco(0.75, 0.6).scale([1, 3, 1])).translate([0, -2.05, 1.05]);
  const estrella = (x, z, r, g, y) => M.extrude(puntas(c, 5, 0.45, r, 90 + g), 0.5).rotate([72, 0, 0]).translate([x, y, z]);
  return [['tela', ala.add(M.union(copa))], ['cuero', cinta], ['letras', M.union([hebilla, estrella(-0.55, 2.3, 0.45, 10, -1.05), estrella(0.5, 3.1, 0.38, -14, -0.75), M.sphere(0.36, 20).translate([2.65, 0, 4.5])])]];
}

// Barril de pie con su grifo
function barrilGrifo(c) {
  const { M } = c, b = barril(c, 15, 5.4), cil = (r, l) => M.cylinder(l, r, r, 28);
  const grifo = [cil(1.1, 3).rotate([90, 0, 0]).translate([0, -5, 4.9]), cil(0.75, 2.2).translate([0, -7.2, 2.9]), cil(0.5, 2).translate([0, -7.2, 5.2]), M.hull([M.sphere(0.6, 16).translate([-1.5, -7.2, 7.2]), M.sphere(0.6, 16).translate([1.5, -7.2, 7.2])])];
  return [['madera', b], ['metal', M.union(grifo)]];
}

// Se añaden antes de «Nada», que se queda la última de la lista
{
  const nada = MOTIVOS.nada; delete MOTIVOS.nada;
  Object.assign(MOTIVOS, {
    bolsa: ['Bolsa de dinero', 'frente', bolsaDinero],
    rayo: ['Rayo', 'plano', dibujoRayo],
    puno: ['Puño', 'frente', puno],
    pase: ['Balón volando', 'plano', dibujoPase],
    entrega: ['Balón en la mano', 'plano', dibujoEntrega],
    mareo: ['Mareo', 'plano', dibujoMareo],
    noqueado: ['Fuera de combate', 'plano', dibujoNoqueado],
    mago: ['Sombrero de mago', 'frente', sombreroMago],
    fuego: ['Llama', 'plano', dibujoFuego],
    barril: ['Barril', 'frente', barrilGrifo],
    sol: ['Sol', 'plano', dibujoSol],
    lluvia: ['Lluvia', 'plano', dibujoLluvia],
    hecho: ['Marca de «hecho»', 'plano', dibujoHecho],
    nada,
  });
}
