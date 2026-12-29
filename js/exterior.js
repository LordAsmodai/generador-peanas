// =====================================================================
//  Cosas propias de cada ambiente: tronco caído con tocón (bosque),
//  hielo (tundra), pico de minero (mina) y bidón de metal (nave).
//  Diseños propios. Las largas se tumban siguiendo el borde.
// =====================================================================

// Pone algo largo tumbado a lo largo del borde. "piezas" está hecho a lo largo de x, centrado en
// (0, 0) y con z = 0 a ras de suelo; "ancho" es lo que ocupa a cada lado del eje
function ponerALoLargo(c, piezas, largo, ancho, forzar) {
  const distEn = (a) => Math.sqrt(Math.max(0, (c.radioEn(a) - 0.4) ** 2 - (largo / 2) ** 2)) - ancho;
  const sitio = (a) => { const t = a * Math.PI / 180, d = Math.max(0, distEn(a)); return [Math.cos(t) * d, Math.sin(t) * d, -Math.sin(t), Math.cos(t)]; };
  // lejos de la figura en toda su longitud
  const lejos = c.sitio && ((a) => {
    const [x, y, tx, ty] = sitio(a);
    return Math.min(...[-0.45, -0.2, 0, 0.2, 0.45].map(s => c.libreEn(x + tx * s * largo, y + ty * s * largo, ancho)));
  });
  // (primero se prueba al fondo, para no tapar la figura)
  const ang = c.tomarHueco(c.gradosDe(largo, distEn(90)), c.sitio ? 25 : 0, c.sitio ? 155 : 360, forzar && !c.sitio, lejos);
  if (ang === null) return false;
  const [x, y] = sitio(ang), giro = ang + (azar() < 0.5 ? 90 : -90);
  const puestas = piezas.map(([t, m]) => [t, m.rotate([0, 0, giro]).translate([x, y, c.nivelApoyo])]);
  // un pie escondido que lo une a la peana aunque caiga sobre una junta
  puestas.push([puestas[0][0], c.M.cylinder(c.nivelApoyo - c.H + 0.7, ancho * 0.35, ancho * 0.35, 12).translate([x, y, c.H - 0.3])]);
  c.ponerJuntas(puestas, [x, y]);
  (c.sitiosOcupados ??= []).push([x, y, largo * 0.45]);
  return true;
}

// Corteza: un cilindro de pie con surcos a lo largo; "pie" lo ensancha por abajo, como un tocón
function corteza(c, alto, r0, r1, pie = 0) {
  const { M } = c, s = entero(1, 1e6), n = entero(9, 12);
  return M.cylinder(alto, r0, r1, 48).refineToLength(0.4).warp(v => {
    const r = Math.hypot(v[0], v[1]);
    if (r < 0.05) return;
    const a = Math.atan2(v[1], v[0]), z = v[2];
    let f = 1 + 0.06 * Math.sin(a * n + 1.6 * ruido(z * 0.5, a, 0, s)) + 0.06 * ruido(Math.cos(a) * 1.5, Math.sin(a) * 1.5, z * 0.35, s + 1);
    if (pie) f += pie * Math.max(0, 1 - z / (alto * 0.7)) ** 2 * (0.55 + 0.45 * Math.sin(a * 5 + s));
    v[0] *= f; v[1] *= f;
  });
}
// Los anillos del corte: surcos redondos en la cara de arriba
function anillos(c, r, z) {
  const l = [];
  for (let q = 0.28; q < 0.9; q += 0.2) l.push(c.M.cylinder(0.5, r * q + 0.13, r * q + 0.13, 32).subtract(c.M.cylinder(0.5, r * q - 0.13, r * q - 0.13, 32)).translate([0, 0, z - 0.22]));
  return c.M.union(l);
}

// Tronco caído, hueco por una punta, con una rama rota y musgo; con "medio" o más, también un tocón
function pasoTronco(c) {
  const { M, N, mm, op } = c;
  if (N.tronco <= 0) return;
  const r = Math.max(1.5, 0.115 * mm), L = Math.min(c.Req * 1.05, 1.1 * mm);
  let t = corteza(c, L, r, r * 0.88).subtract(M.cylinder(L * 0.3, r * 0.5, r * 0.68, 24).translate([0, 0, L * 0.72])).subtract(M.cylinder(0.5, r * 2, r * 2).translate([0, 0, L - 0.2]).rotate([0, 6, 0]));
  t = t.subtract(anillos(c, r, 0).translate([0, 0, 0]));
  t = t.translate([0, 0, -L / 2]).rotate([0, 90, 0]).translate([0, 0, r * 0.82]);
  const x = entre(-0.2, 0.15) * L, rama = M.cylinder(r * 1.5, r * 0.42, r * 0.3, 12).rotate([entre(-35, 35), entre(15, 35), 0]).translate([x, 0, r * 1.4]);
  const musgo = [];
  for (let i = 0; i < 4; i++) musgo.push(M.sphere(r * entre(0.45, 0.7), 14).scale([1.5, 1, 0.4]).rotate([entre(-35, 35), 0, 0]).translate([entre(-0.38, 0.3) * L, entre(-0.35, 0.35) * r, r * 1.62]));
  if (!ponerALoLargo(c, [['raiz', t.add(rama)], ['hierba', M.union(musgo)]], L, r * 1.05, true)) c.avisos.push('tronco');
  if (N.tronco < 2) return;
  for (let i = 0; i < Math.min(N.tronco - 1, op.tamano >= 50 ? 2 : 1); i++) {
    const rt = Math.max(1.7, 0.13 * mm), h = rt * entre(1.1, 1.5);
    const tocon = corteza(c, h, rt, rt * 0.95, 0.5).subtract(anillos(c, rt, h));
    if (!ponerJuntoAlBorde(c, [['raiz', tocon.translate([0, 0, -0.2])]], false)) break;
  }
}

// Hielo: láminas de hielo quebrado que asoman en abanico de un montoncito de nieve
function pasoHielo(c) {
  const { M, N, ks } = c;
  for (let g = 0, n = Math.min(3, N.hielo); g < n; g++) {
    const laminas = [], cuantas = entero(4, 6), alto0 = (g ? 6 : 9.5) * ks;
    for (let i = 0; i < cuantas; i++) {
      const h = alto0 * (i ? entre(0.35, 0.72) : 1), w = h * entre(0.2, 0.27) + 0.45, d = w * entre(0.5, 0.7);
      // un prisma con la punta partida en diagonal
      const pts = [];
      for (let k = 0; k < 5; k++) {
        const a = k / 5 * Math.PI * 2 + entre(-0.25, 0.25), x = Math.cos(a) * w, y = Math.sin(a) * d;
        pts.push([x, y, -0.8], [x * 0.72, y * 0.72, h * (0.72 + 0.13 * Math.cos(a))]);
      }
      pts.push([w * 0.3, 0, h], [w * 0.1, d * 0.2, h * 0.97]);
      laminas.push(M.hull(pts).rotate([0, i ? entre(16, 36) : entre(0, 7), 0]).rotate([0, 0, i * 360 / cuantas + entre(-20, 20)])
        .translate([i ? entre(-0.7, 0.7) * ks : 0, i ? entre(-0.7, 0.7) * ks : 0, 0]));
    }
    const nieve = M.sphere(1, 24).scale([2.6 * ks, 2.4 * ks, 0.9 * ks]).intersect(M.cube([20, 20, 10], true).translate([0, 0, 4.7]));
    if (!ponerJuntoAlBorde(c, [['hielo', M.union(laminas)], ['suelo_nieve', nieve]], g === 0)) break;
  }
}

// Pico de minero clavado en el suelo por una punta; con "medio" o más, también una pala tumbada
function pasoPico(c) {
  const { M, N, mm } = c;
  if (N.pico <= 0) return;
  const L = 0.78 * mm, r = Math.max(0.5, 0.024 * mm), A = 0.27 * mm, g = Math.max(0.6, 0.03 * mm);
  const mango = M.cylinder(L, r * 1.12, r, 14).rotate([0, 90, 0]).translate([-r * 1.6, 0, 0]);
  const cabeza = [M.cube([g * 3, g * 2.6, g * 3.4], true)];
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) {       // dos puntas curvas que se afilan
    const p = (q) => { const f = q / 4; return M.cube([g * (1.9 - 1.3 * f), g * (1.7 - 1.1 * f), 0.15], true).translate([A * 0.3 * f * f, 0, s * A * f]); };
    cabeza.push(M.hull([p(k), p(k + 1)]));
  }
  const inclina = (m) => m.rotate([0, -34, 0]).translate([-L * 0.36, 0, A * 0.72]);
  if (!ponerALoLargo(c, [['hierro', inclina(M.union(cabeza))], ['madera', inclina(mango)]], L * 0.95, 1.2, true)) c.avisos.push('pico');
  if (N.pico < 2) return;
  const l = 0.62 * mm, hoja = M.hull([M.cube([0.02 * mm, 0.17 * mm, 0.5], true), M.cylinder(0.5, 0.075 * mm, 0.075 * mm, 20, true).translate([0.17 * mm, 0, 0])]);
  const pala = [['madera', capsula(c, [-l / 2, 0, 0.5], [l * 0.28, 0, 0.5], r)], ['hierro', hoja.translate([l * 0.26, 0, 0.35])]];
  ponerALoLargo(c, pala, l * 1.1, 1.3, false);
}

// Bidón de metal con sus nervios, reborde, tapón y una abolladura
function pasoBidon(c) {
  const { M, N, mm, op } = c;
  const n = Math.min(N.bidon, c.cupo, op.tamano <= 32 ? 1 : 3), alto = 0.72 * mm, r = 0.23 * mm;
  if (n < N.bidon && op.tamano > 32) c.avisos.push('bidones');
  for (let i = 0; i < n; i++) {
    let b = M.cylinder(alto, r, r, 44);
    for (const f of [0.02, 0.34, 0.67, 0.98]) { const e = 0.045 * mm; b = b.add(M.hull([M.cylinder(e, r, r, 44), M.cylinder(e * 0.3, r + 0.35, r + 0.35, 44).translate([0, 0, e * 0.35])]).translate([0, 0, Math.min(alto - e, alto * f)])); }
    b = b.subtract(M.cylinder(1, r - 0.55, r - 0.55, 44).translate([0, 0, alto - 0.45]));                    // tapa hundida
    b = b.subtract(M.sphere(r * 0.8, 20).translate([r * 1.6, 0, alto * 0.5]));                             // abolladura
    const tapon = M.cylinder(0.7, r * 0.17, r * 0.17, 16).translate([r * 0.5, 0, alto - 0.6]).add(M.cylinder(0.6, r * 0.1, r * 0.1, 12).translate([-r * 0.5, 0, alto - 0.6]));
    // un triángulo de peligro en relieve
    const tri = M.extrude(c.CS.circle(r * 0.62, 3).subtract(c.CS.circle(r * 0.36, 3)).rotate(90), r + 0.3).rotate([90, 0, 0]).translate([0, 0, alto * 0.5])
      .intersect(M.cylinder(alto, r + 0.3, r + 0.3, 44)).subtract(M.cylinder(alto, r - 0.2, r - 0.2, 44));
    if (!ponerJuntoAlBorde(c, [['bidon', b], ['hierro', tapon], ['laton', tri]], i === 0, () => entre(-25, 25))) { c.avisos.push('bidones'); break; }
    c.cupo--;
  }
}
