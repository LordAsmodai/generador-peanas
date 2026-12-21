// =====================================================================
//  Objetos sueltos de fútbol de fantasía: pelota con pinchos, casco,
//  guante y hombrera. Diseños propios, a tamaño real según la escala de
//  las figuras (c.mm = mm por metro). Se tiran por el suelo cerca del
//  borde, dejando el centro libre para la figura.
// =====================================================================

// Un pincho (cono) que sale de "p" hacia la dirección "n" (de largo "alto")
function pincho(c, p, n, alto, radio) {
  const l = Math.hypot(...n) || 1, [x, y, z] = n.map(v => v / l);
  const incl = Math.acos(Math.max(-1, Math.min(1, z))) * 180 / Math.PI, giro = Math.atan2(y, x) * 180 / Math.PI;
  return c.M.cylinder(alto + radio, radio, Math.min(0.08, radio * 0.25), 12).translate([0, 0, -radio])
    .rotate([0, incl, giro]).translate(p);
}
// Una "cápsula": barra con las puntas redondas, de a a b
const capsula = (c, a, b, r) => c.M.hull([c.M.sphere(r, 14).translate(a), c.M.sphere(r, 14).translate(b)]);

// Pelota: un balón alargado de unos 32 cm, con costura de cordones arriba y pinchos alrededor
function pelota(c) {
  const { M, mm } = c;
  const a = Math.max(2.6, 0.17 * mm), b = a * 0.62;             // medio largo y medio ancho
  const cuero = [M.sphere(1, 48).scale([a, b, b])], pinchos = [];
  // costura: una tira en lo alto con 4 puntadas cruzadas
  const funda = M.sphere(1, 48).scale([a * 1.05, b * 1.07, b * 1.07]);
  cuero.push(funda.intersect(M.cube([a * 0.9, Math.max(0.35, b * 0.14), b], true).translate([0, 0, b * 0.8])));
  for (let i = -1.5; i <= 1.5; i++)
    cuero.push(funda.intersect(M.cube([Math.max(0.22, a * 0.06), b * 0.55, b], true).translate([i * a * 0.2, 0, b * 0.8])));
  // pinchos: 3 aros a lo largo, sin tocar la costura
  const alto = Math.max(0.6, a * 0.24), radio = Math.max(0.38, a * 0.12);
  [0.7, Math.PI / 2, Math.PI - 0.7].forEach((u, i) => {
    for (let j = 0; j < 5; j++) {
      const v = (j + (i % 2) * 0.5) * Math.PI * 2 / 5;
      if (Math.abs(((v * 180 / Math.PI) - 90 + 540) % 360 - 180) < 40) continue;   // la costura va arriba
      const p = [a * Math.cos(u), b * Math.sin(u) * Math.cos(v), b * Math.sin(u) * Math.sin(v)];
      pinchos.push(pincho(c, p, [p[0] / (a * a), p[1] / (b * b), p[2] / (b * b)], alto, radio));
    }
  });
  // un poco girada sobre sí misma, para que no quede siempre con la costura arriba
  const girar = (m) => m.rotate([entre(-35, 35), 0, 0]);
  return [['cuero', girar(M.union(cuero))], ['metal', girar(M.union(pinchos))]];
}

// Casco: cúpula bajada por detrás y por los lados, con el hueco de la cara delante (hacia -y),
// dos barras de rejilla y una central, y encima una cresta o dos cuernos
function casco(c) {
  const { M, mm } = c;
  const R = Math.max(2.4, 0.155 * mm);
  const forma = (k) => M.sphere(R * k, 48).scale([1, 1.1, 1]);
  const corte = M.cube([R * 4, R * 4, R * 4], true).translate([0, 0, R * 2 - R * 0.55]);   // deja z > -0,55 R
  // hueco de la cara: delante, desde abajo hasta la frente
  const cara = M.cube([R * 1.1, R * 1.2, R * 0.9], true).translate([0, -R * 0.95, -R * 0.1]);
  const cupula = forma(1).intersect(corte).subtract(cara);
  const metal = [], t = Math.max(0.24, R * 0.075);
  const barra = (a, b) => capsula(c, a, b, t);
  for (const z of [-R * 0.05, -R * 0.32]) metal.push(barra([-R * 0.6, -R * 0.84, z], [R * 0.6, -R * 0.84, z]));
  metal.push(barra([0, -R * 0.86, -R * 0.32], [0, -R * 0.9, R * 0.38]));
  const partes = [['casco', cupula]];
  if (azar() < 0.5) {                                                // cresta en lo alto, de delante atrás
    const ancho = Math.max(0.5, R * 0.2);
    partes.push(['casco', forma(1.14).intersect(M.cube([ancho, R * 3, R], true).translate([0, R * 0.1, R * 0.85]))]);
  } else {                                                           // dos cuernos a los lados
    for (const s of [-1, 1]) metal.push(pincho(c, [s * R * 0.7, R * 0.05, R * 0.5], [s, 0, 0.8], R * 0.75, Math.max(0.45, R * 0.2)));
  }
  partes.push(['metal', M.union(metal)]);
  // de pie (apoyado en el borde de abajo) o tumbado de lado
  const tumbado = azar() < 0.35, lado = azar() < 0.5 ? -1 : 1;
  return partes.map(([tipo, m]) => [tipo, tumbado ? m.rotate([0, lado * 75, 0]) : m]);
}

// Guante: tumbado boca abajo, con los dedos un poco abiertos y el puño de cuero
function guante(c) {
  const { M, mm } = c;
  const k = Math.max(5.5, 0.28 * mm) / 24;                         // el diseño mide 24 unidades de largo
  const s = (x, y, z, r) => M.sphere(r, 14).translate([x, y, z]);
  const piezas = [M.hull([s(-3, 0, 0, 1.8), s(3, 0, 0, 1.8), s(-3.4, 8, 0, 1.7), s(3.4, 8, 0, 1.7)]).scale([1, 1, 1.05])];
  const dedos = [[-3.6, 6.2, -8], [-1.2, 7.5, -3], [1.2, 7.8, 2], [3.6, 6.8, 7]];
  for (const [x, largo, abre] of dedos) {
    const a = abre * Math.PI / 180;
    piezas.push(capsula(c, [x, 8, 0], [x + Math.sin(a) * largo, 8 + Math.cos(a) * largo, -0.6], 1.45));
  }
  piezas.push(capsula(c, [3.5, 2.5, 0], [8.2, 6.5, -0.4], 1.4));            // pulgar
  // puño: más ancho y abierto, con un reborde
  const puno = M.cylinder(6, 5.0, 5.8, 32).rotate([90, 0, 0]).scale([1, 1, 0.55]);
  piezas.push(puno.translate([0, 0.5, 0]), M.cylinder(1, 6.1, 6.1, 32).rotate([90, 0, 0]).scale([1, 1, 0.58]).translate([0, -5.3, 0]));
  return [['cuero', M.union(piezas).scale([k, k, k])]];
}

// Hombrera: placas que se solapan, con pinchos encima
function hombrera(c) {
  const { M, mm } = c;
  const R = Math.max(2.3, 0.16 * mm);
  const arriba = M.cube([R * 4, R * 4, R * 2], true).translate([0, 0, R]);
  const placa = (k, dy) => M.sphere(R * k, 40).scale([1.25, 1, 0.62]).intersect(arriba).translate([0, dy, 0]);
  const partes = [['casco', M.union([placa(1, 0), placa(0.9, -R * 0.55), placa(0.8, -R * 1.0)])]];
  const pinchos = [-0.55, 0, 0.55].map(x => pincho(c, [x * R, R * 0.15, R * 0.58 - Math.abs(x) * R * 0.2], [x * 0.5, 0, 1], R * 0.65, Math.max(0.42, R * 0.17)));
  partes.push(['metal', M.union(pinchos)]);
  return partes;
}

// Paso del generador: cada objeto en un hueco del borde, en el suelo
const OBJETOS_DEPORTE = { pelota, casco, guante, hombrera };
function pasoDeporte(c) {
  const { N, H, Rt, op } = c;
  c.sitiosOcupados ??= [];
  const maximo = op.tamano <= 32 ? 1 : op.tamano <= 40 ? 2 : 3;   // son grandes: pocos en peanas pequeñas
  for (const [nombre, hacer] of Object.entries(OBJETOS_DEPORTE)) {
    for (let i = 0, n = Math.min(N[nombre], maximo); i < n; i++) {
      const giro = entre(0, 360);
      const piezas = hacer(c).map(([tipo, m]) => [tipo, m.rotate([0, 0, giro])]);
      // todas las piezas del objeto se bajan juntas hasta apoyarlo en el suelo
      const b = c.M.union(piezas.map(([, m]) => m)).boundingBox();
      const radio = Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1]) / 2;
      const dist = Math.max(0, Rt - radio - 0.3);
      const ang = c.tomarHueco(c.gradosDe(radio * 2, dist), 0, 360, i === 0);
      if (ang === null) break;
      const [x, y] = c.enBorde(ang, dist);
      // la base, un poco por debajo de lo alto del suelo (así queda pegado sin enterrarse)
      const mover = [x - (b.min[0] + b.max[0]) / 2, y - (b.min[1] + b.max[1]) / 2, H + c.altoSuelo * 0.4 - 0.2 - b.min[2]];
      c.sitiosOcupados.push([x, y, radio]);
      const colocadas = piezas.map(([tipo, m]) => [tipo, m.translate(mover)]);
      // un "pie" escondido debajo, del centro del objeto hasta dentro de la peana: así queda
      // pegado aunque caiga sobre una junta entre losas y solo la toque de refilón
      const zTope = H + c.altoSuelo * 0.4 - 0.2 + (b.max[2] - b.min[2]) * 0.45;
      colocadas.push([colocadas[0][0], c.M.cylinder(zTope - H + 0.3, Math.min(0.7, radio * 0.3), Math.min(0.7, radio * 0.3), 16).translate([x, y, H - 0.3])]);
      c.ponerJuntas(colocadas, [x, y]);
    }
  }
}
