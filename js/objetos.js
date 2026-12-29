// =====================================================================
//  Objetos hechos por el hombre, a escala real de la figura:
//  raíles de mina, muro, lápidas, cofres, escombros, barriles, cajas,
//  armas clavadas y hierba alta
// =====================================================================

// ------------------------------------------------------------------
//  Raíles de mina: una vía que cruza la peana (con "medio", una vagoneta)
// ------------------------------------------------------------------
function pasoRailes(c) {
  const { M, N, H, E, Rt, mm } = c;
  const poner = c.ponerFijo;                              // la vía no sube a los desniveles
  if (N.railes <= 0) return;
  // ancho de vía de mina: 60 cm. Con sitio para la figura, una vía más estrecha que pasa por detrás
  const fs = c.sitio, ancho = (fs ? 0.42 : 0.6) * mm, saliente = (fs ? 0.2 : 0.3) * mm;
  const ang = fs ? entre(-22, 22) : c.tomarHueco(c.gradosDe(ancho * 1.6, Rt), 0, 180, true);
  if (fs) c.ocupado.push([90 + ang, 100]);
  c.ocupado.push([ang + 180, c.gradosDe(ancho * 1.6, Rt)]);   // la vía sale por los dos lados
  const desp = fs ? Math.min(c.ty * 0.55, Math.max(c.ty * 0.3, fs.y + fs.r + (ancho + saliente) / 2 + 0.3)) : entre(-0.15, 0.15) * Rt;   // no siempre por el centro exacto
  const largo = Rt * 2 + 2;
  const zTrav = H + c.altoSuelo;                         // arriba de las traviesas, algo por encima del suelo
  const piezas = [];
  for (let s = -largo / 2; s < largo / 2; s += 0.45 * mm) {       // traviesas cada 45 cm
    const t = M.cube([0.15 * mm, ancho + saliente, zTrav - (H - E)], true)
      .translate([s + entre(-0.3, 0.3), 0, (zTrav + H - E) / 2]).rotate([0, 0, entre(-3, 3)]);
    poner('madera', t.translate([0, desp, 0]).rotate([0, 0, ang]));
  }
  const rh = Math.max(0.8, 0.07 * mm), rw = Math.max(0.8, 0.05 * mm);
  for (const lado of [-1, 1])
    piezas.push(M.cube([largo, rw, rh + 0.3], true).translate([0, lado * ancho / 2 + desp, zTrav + rh / 2 - 0.15]));
  poner('metal', M.union(piezas).rotate([0, 0, ang]));
  if (N.railes >= 2) {                                    // vagoneta encima de la vía
    const L = (fs ? 0.72 : 0.9) * mm, W = ancho + 0.15 * mm, A = 0.5 * mm, rr = 0.12 * mm;
    let caja = M.hull([M.cube([L * 0.8, W * 0.85, 0.1], true), M.cube([L, W, 0.1], true).translate([0, 0, A * 0.75])]);
    caja = caja.subtract(M.hull([M.cube([L * 0.8 - 1.4, W * 0.85 - 1.4, 0.1], true), M.cube([L - 1.4, W - 1.4, 0.1], true).translate([0, 0, A * 0.75])])
      .translate([0, 0, 0.8]));
    const carga = M.sphere(L * 0.42, 14).scale([1, 0.62, 0.4]).translate([0, 0, A * 0.62]);     // cargada de piedras
    const zc = zTrav + rh + rr * 1.3;
    const ruedas = [];
    for (const sx of [-1, 1]) for (const sy of [-1, 1])
      ruedas.push(M.cylinder(0.08 * mm, rr, rr, 16, true).rotate([90, 0, 0]).translate([sx * L * 0.3, sy * ancho / 2, zTrav + rh + rr - 0.2]));
    const pos = entre(-0.25, 0.25) * Rt * (fs ? 0.35 : 1);
    const v = caja.translate([0, 0, zc]);
    poner('metal', v.translate([pos, desp, 0]).rotate([0, 0, ang]));
    if (N.railes >= 3) poner('roca', carga.translate([pos, desp, zc]).rotate([0, 0, ang]));
    poner('metal', M.union(ruedas).translate([pos, desp, 0]).rotate([0, 0, ang]));
  }
}

// ------------------------------------------------------------------
//  Muro de ladrillo en ruinas (pegado al borde)
// ------------------------------------------------------------------
function pasoMuro(c) {
  const { M, N, H, E, Rt, ks, mm, poner } = c;
  if (N.muro <= 0) return;
  const ang = c.tomarHueco(60, c.sitio ? 45 : 20, c.sitio ? 135 : 160, true);
  const L = 0.22 * mm, W = 0.105 * mm, A = 0.07 * mm;   // ladrillo de 22 × 10,5 × 7 cm (con junta)
  const largo = Math.min((7 + N.muro * 2.5) * ks, Rt * 1.3);
  const filas = Math.round((0.25 + N.muro * 0.2) * mm / A);   // de 45 cm a 85 cm de alto
  const cols = Math.ceil(largo / L);
  const caida = entre(0.3, 0.8), lado = azar() < 0.5 ? 1 : -1;      // por qué lado está más derruido
  const ls = [];
  // alto de cada columna (una vez, para que ningún ladrillo quede sin otro debajo)
  const altoCol = [];
  for (let col = 0; col < cols; col++) {
    const u = col / Math.max(1, cols - 1), u2 = lado > 0 ? u : 1 - u;
    altoCol.push(filas * (1 - caida * u2) * entre(0.75, 1.1));         // la parte alta va bajando, irregular
  }
  for (let f = 0; f < filas; f++) {
    const off = (f % 2) * L / 2;
    for (let col = 0; col < cols; col++) {
      if (f < Math.max(1, altoCol[col])) ls.push(c.ladrillo(L, W, A).translate([-largo / 2 + col * L + off + L / 2, 0, A / 2 + f * A]));
    }
  }
  const muro = M.union(ls).translate([0, 0, H - E]);
  // el muro es recto: se mete hacia dentro lo justo para que sus puntas no se salgan del borde
  const dist = Math.sqrt(Math.max(0, (Rt - 0.3) ** 2 - (largo / 2 + L / 2) ** 2)) - W / 2;
  const [x, y] = c.enBorde(ang, dist);
  poner('ladrillo', muro.rotate([0, 0, ang + 90]).translate([x, y, 0]));
  for (let i = 0; i < 1 + N.muro; i++) {                              // ladrillos caídos delante
    const [bx, by] = c.enBorde(ang + entre(-25, 25), dist - entre(1.5, 3.5) * W);
    poner('ladrillo', c.ladrillo(L, W, A).rotate([entre(-15, 15), entre(-15, 15), entre(0, 180)]).translate([bx, by, H + A * 0.25]));
  }
}

// ------------------------------------------------------------------
//  Lápidas: redondeadas o en cruz, algo torcidas, con su montoncito de tierra
// ------------------------------------------------------------------
function pasoLapidas(c) {
  const { M, CS, N, H, E, S, Rt, mm, op, poner } = c;
  const n = Math.min(N.lapidas, op.tamano <= 32 ? 2 : 3);
  if (n < N.lapidas) c.avisos.push('lapidas');
  for (let i = 0; i < n; i++) {
    const w = 0.45 * mm, h = entre(0.55, 0.75) * mm, t = Math.max(1.2, 0.1 * mm);
    const dist = Rt - t - 0.8;
    const ang = c.tomarHueco(c.gradosDe(w * 1.4, dist), 30, 150, i === 0, c.lejos(dist, w * 0.6)) ?? c.tomarHueco(c.gradosDe(w * 1.4, dist), 0, 360, false, c.lejos(dist, w * 0.6));
    if (ang === null) { c.avisos.push('lapidas'); break; }
    let lap;
    if (azar() < 0.3) {                                     // cruz
      lap = M.cube([0.12 * mm, t, h], true).translate([0, 0, h / 2])
        .add(M.cube([0.4 * mm, t, 0.12 * mm], true).translate([0, 0, h * 0.7]));
    } else {                                                // losa con la parte de arriba redonda
      const perfil = CS.square([w, h - w / 2]).translate([-w / 2, 0]).add(CS.circle(w / 2, 32).translate([0, h - w / 2]));
      lap = M.extrude(perfil, t).translate([0, 0, -t / 2]).rotate([90, 0, 0]);
      // cruz grabada en la cara de delante
      lap = lap.subtract(M.cube([0.04 * mm, 0.6, h * 0.35], true).translate([0, -t / 2, h * 0.62]))
        .subtract(M.cube([w * 0.4, 0.6, 0.04 * mm], true).translate([0, -t / 2, h * 0.68]));
      if (azar() < 0.4) lap = lap.subtract(M.cube([w * 0.5, t * 2, w * 0.5], true)          // esquina rota
        .rotate([0, entre(30, 60), 0]).translate([w / 2 * (azar() < 0.5 ? 1 : -1), 0, h - w * 0.2]));
    }
    // la cara mira al centro; algo torcida, hundida en la tierra
    const [x, y] = c.enBorde(ang, dist);
    poner('lapida', lap.rotate([entre(-10, 10), entre(-8, 8), 0]).translate([0, 0, -0.15 * mm])
      .rotate([0, 0, ang - 90]).translate([x, y, H + S]));
    poner('roca', M.sphere(w * 0.65, 18).scale([1, 1.3, 0.3]).rotate([0, 0, ang - 90])          // tierra removida
      .translate([...c.enBorde(ang, dist - w * 0.6), H + S * 0.6]));
  }
}

// ------------------------------------------------------------------
//  Cofres del tesoro (cuentan para el "cupo" de objetos grandes)
// ------------------------------------------------------------------
function cofre(c, L, W, A) {
  const { M } = c;
  const banda = Math.max(0.6, 0.04 * L);
  let caja = M.cube([L, W, A], true).translate([0, 0, A / 2]);
  let tapa = M.cylinder(L, W / 2, W / 2, 28, true).rotate([0, 90, 0]).scale([1, 1, 0.6])
    .intersect(M.cube([L, W, W], true).translate([0, 0, W / 2])).translate([0, 0, A]);
  const pieza = caja.add(tapa).subtract(M.cube([L + 1, 0.3, 0.3], true).translate([0, -W / 2, A]));   // ranura de la tapa
  const metal = [];
  for (const f of [-0.3, 0.3]) {                                       // flejes de hierro
    metal.push(M.cube([banda, W + 0.3, A], true).translate([f * L, 0, A / 2]));
    metal.push(M.cylinder(banda, W / 2 + 0.15, W / 2 + 0.15, 28, true).rotate([0, 90, 0]).scale([1, 1, 0.6])
      .intersect(M.cube([banda, W + 1, W], true).translate([0, 0, W / 2])).translate([f * L, 0, A]));
  }
  metal.push(M.cube([L * 0.12, 0.6, A * 0.3], true).translate([0, -W / 2 - 0.15, A * 0.9]));   // cerradura
  return { madera: pieza, metal: M.union(metal) };
}
function pasoCofres(c) {
  const { N, H, E, Rt, mm, poner } = c;
  if (N.cofre <= 0) return;
  const L = 0.6 * mm, W = 0.4 * mm, A = 0.3 * mm;          // cofre de 60 × 40 cm
  const n = Math.min(N.cofre, c.cupo);
  if (n < N.cofre) c.avisos.push('cofres');
  for (let i = 0; i < n; i++) {
    const dist = Math.max(0, Rt - Math.hypot(L, W) / 2 - 0.3);
    const ang = c.tomarHueco(c.gradosDe(L * 1.3, dist), 0, 360, false, c.lejos(dist, L * 0.5));
    if (ang === null) { c.avisos.push('cofres'); break; }
    c.cupo--;
    const { madera, metal } = cofre(c, L * (i ? 0.8 : 1), W * (i ? 0.8 : 1), A * (i ? 0.8 : 1));
    const [x, y] = c.enBorde(ang, dist);
    const giro = ang - 90 + entre(-20, 20);                // la cerradura mira al centro
    c.ponerJuntas([['madera', madera.rotate([0, 0, giro]).translate([x, y, H - E])], ['metal', metal.rotate([0, 0, giro]).translate([x, y, H - E])]]);
  }
}

// ------------------------------------------------------------------
//  Escombros: un montón de cascotes sobre un núcleo que los une
// ------------------------------------------------------------------
function pasoEscombros(c) {
  const { M, N, H, Rt, ks, mm } = c;
  if (N.escombros <= 0) return;
  const R = (2.2 + N.escombros * 0.8) * ks;
  const ang = c.tomarHueco(45, 0, 360, true, c.lejos(Rt - R * 0.75, R * 0.9));
  const Hm = (1.2 + N.escombros * 0.5) * ks;
  const [x, y] = c.enBorde(ang, Rt - R * 0.75);
  // todo el montón sube junto (con escalones, si no, una piedra podía quedarse flotando en el borde)
  const piezas = [['roca', M.sphere(R, 24).scale([1, 0.85, Hm / R]).translate([x, y, H - 0.2])]];
  for (let i = 0; i < [0, 10, 18, 28][N.escombros]; i++) {
    const d = R * Math.sqrt(azar()) * 0.9, t = entre(0, Math.PI * 2);
    const px = x + Math.cos(t) * d, py = y + Math.sin(t) * d * 0.85;
    const z = H - 0.2 + Hm * Math.sqrt(Math.max(0, 1 - (d / R) ** 2));       // sobre la superficie del montón
    const giro = [entre(0, 90), entre(0, 90), entre(0, 360)];
    if (azar() < 0.55) piezas.push(['ladrillo', c.ladrillo(entre(0.5, 1) * 0.22 * mm, 0.105 * mm, 0.065 * mm).rotate(giro).translate([px, py, z - 0.2])]);   // ladrillos (algunos rotos)
    else piezas.push(['roca', c.roca(entre(1, 1.8) * ks).rotate(giro).translate([px, py, z - 0.5])]);
  }
  c.ponerJuntas(piezas, [x, y]);
}

// ------------------------------------------------------------------
//  Barriles (de pie; con "mucho" y peana grande, uno tumbado)
// ------------------------------------------------------------------
function barril(c, alto, r) {
  const { M, CS, mm } = c;
  const perfil = [[0, 0]];
  for (let i = 0; i <= 12; i++) perfil.push([r * (1 + 0.12 * Math.sin(Math.PI * i / 12)), alto * i / 12]);
  perfil.push([0, alto]);
  let b = M.revolve(new CS([c.areaFirmada(perfil) < 0 ? perfil.reverse() : perfil]), 28);
  const aro = 0.04 * mm;
  for (const f of [0.1, 0.33, 0.67, 0.9]) {                                       // aros de hierro
    const rr = r * (1 + 0.12 * Math.sin(Math.PI * f)) + 0.15;
    b = b.add(M.cylinder(aro, rr, rr, 32).translate([0, 0, alto * f - aro / 2]));
  }
  // duelas: ranuras verticales finas alrededor
  for (let i = 0; i < 14; i++) {
    const t = i / 14 * Math.PI * 2;
    b = b.subtract(M.cube([0.2, 0.5, alto * 0.98], true).rotate([0, 0, t * 180 / Math.PI])
      .translate([Math.cos(t) * r * 1.12, Math.sin(t) * r * 1.12, alto / 2]));
  }
  return b.subtract(M.cylinder(0.4, r * 0.82, r * 0.82, 32).translate([0, 0, alto - 0.35]));  // tapa hundida
}
// Lo libre que queda si se ponen "n" cosas iguales seguidas por el borde
const enFila = (c, dist, radio, n, paso) => c.sitio && ((a) => { const l = c.lejos(dist, radio); return Math.min(...Array.from({ length: n }, (_, i) => l(a + (i - (n - 1) / 2) * paso))); });
function pasoBarriles(c) {
  const { N, H, E, Rt, mm, op, poner } = c;
  if (N.barriles <= 0) return;
  const alto = 0.8 * mm, r = 0.28 * mm;                  // barril de 80 cm de alto
  const dist = Math.max(0, Rt - r * 1.12 - 0.4);
  const n = Math.min(N.barriles, 2, c.cupo);
  if (n < Math.min(N.barriles, 2)) c.avisos.push('barriles');
  const paso = c.gradosDe(r * 2.3, dist);
  const ang = n > 0 ? c.tomarHueco(c.gradosDe(r * 2.3 * n, dist), 0, 360, false, enFila(c, dist, r * 1.12, n, paso)) : null;
  if (ang === null) { if (n > 0) c.avisos.push('barriles'); return; }
  c.cupo -= n;
  for (let i = 0; i < n; i++) {
    const [bx, by] = c.enBorde(ang + (i - (n - 1) / 2) * paso, dist);
    poner('madera', barril(c, alto, r).translate([bx, by, H - E]));
  }
  // con "mucho" y peana grande (50 mm o más), uno tumbado; tiene que caber entero
  const distT = Rt - Math.hypot(r * 1.12, alto / 2) - 0.3;
  if (N.barriles === 3 && op.tamano >= 50 && distT > 0) {
    const a = c.sitio ? c.tomarHueco(c.gradosDe(r * 2.3, distT), 0, 360, false, c.lejos(distT, alto * 0.45)) : ang + 180 + entre(-40, 40);
    if (a === null) return;
    const [bx, by] = c.enBorde(a, distT);
    poner('madera', barril(c, alto, r).translate([0, 0, -alto / 2]).rotate([90, 0, 0]).rotate([0, 0, a]).translate([bx, by, H + r * 0.95]));
  }
}

// ------------------------------------------------------------------
//  Cajas de madera (con "mucho", una encima de otra)
// ------------------------------------------------------------------
function caja(c, s) {
  const { M } = c;
  let m = M.cube([s, s, s], true);
  for (const f of [1 / 4, 2 / 4, 3 / 4])                               // ranuras entre tablas
    m = m.subtract(M.cube([s + 1, s + 1, 0.22], true).subtract(M.cube([s - 0.4, s - 0.4, 0.3], true)).translate([0, 0, -s / 2 + s * f]));
  const t = s * 0.12, marco = M.cube(s + 0.3, true)                    // listones en las aristas
    .subtract(M.cube([s - 2 * t, s - 2 * t, s + 1], true)).subtract(M.cube([s - 2 * t, s + 1, s - 2 * t], true))
    .subtract(M.cube([s + 1, s - 2 * t, s - 2 * t], true));
  return m.add(marco).translate([0, 0, s / 2]);
}
function pasoCajas(c) {
  const { N, H, E, Rt, mm, poner } = c;
  if (N.cajas <= 0) return;
  const s = 0.5 * mm;                                    // caja de 50 cm de lado
  const dist = Math.max(0, Rt - s * 0.75 - 0.3);         // que la esquina no se salga del borde
  const n = Math.min(N.cajas, 2, c.cupo);
  if (n < Math.min(N.cajas, 2)) c.avisos.push('cajas');
  const paso = c.gradosDe(s * 1.45, dist);
  const ang = n > 0 ? c.tomarHueco(c.gradosDe(s * 1.5 * n, dist), 0, 360, false, enFila(c, dist, s * 0.6, n, paso)) : null;
  if (ang === null) { if (n > 0) c.avisos.push('cajas'); return; }
  c.cupo -= n;
  for (let i = 0; i < n; i++) {
    const [cx, cy] = c.enBorde(ang + (i - (n - 1) / 2) * paso, dist);
    poner('madera', caja(c, s * (i === 0 ? 1 : 0.85)).rotate([0, 0, entre(0, 90)]).translate([cx, cy, H - E]));
    // con "mucho", una más pequeña encima de la primera (no ocupa más suelo)
    if (i === 0 && N.cajas === 3) poner('madera', caja(c, s * 0.75).rotate([0, 0, entre(0, 90)]).translate([cx, cy, H - E + s - 0.15]));
  }
}

// ------------------------------------------------------------------
//  Armas clavadas en el suelo: espadas, lanzas y algún escudo tirado
//  (con grosores mínimos para que se impriman en resina)
// ------------------------------------------------------------------
function pasoArmas(c) {
  const { M, N, H, E, S, Rt, mm, poner } = c;
  if (N.armas <= 0) return;
  const cuantas = Math.max(1, Math.round([0, 2, 3, 5][N.armas] * Math.min(1.4, c.k)));
  for (let i = 0; i < cuantas; i++) {
    let ang = entre(0, 360), dist = Rt * entre(0.45, 0.82), hacia = ang + 180 + entre(-40, 40);   // se inclinan hacia el centro
    if (c.sitio) {                                         // con la figura en medio: por el borde y siguiéndolo
      dist = Rt * entre(0.7, 0.86);
      ang = c.tomarHueco(20, 0, 360, i === 0, c.lejos(dist, 1.2));
      if (ang === null) break;
      hacia = ang + (Math.cos(ang * Math.PI / 180) > 0 ? 90 : -90) + entre(-20, 20);              // hacia el fondo
    }
    const [x, y] = c.enBorde(ang, dist);
    const tipo = azar();
    if (tipo < 0.5) {                                      // espada
      const L = 0.75 * mm, w = Math.max(1, 0.06 * mm), t = Math.max(0.5, 0.015 * mm), enterrada = 0.18 * mm;
      const hoja = M.hull([M.cube([w, t, L * 0.85], true).translate([0, 0, L * 0.425]), M.cube([0.2, t * 0.6, 0.1], true).translate([0, 0, -0.05])])
        .translate([0, 0, -enterrada]);
      const guarda = M.cube([0.22 * mm, Math.max(0.7, 0.04 * mm), Math.max(0.7, 0.04 * mm)], true).translate([0, 0, L * 0.85 - enterrada]);
      const puno = M.cylinder(0.15 * mm, Math.max(0.45, 0.018 * mm), Math.max(0.45, 0.018 * mm), 10).translate([0, 0, L * 0.85 - enterrada]);
      const pomo = M.sphere(Math.max(0.6, 0.03 * mm), 10).translate([0, 0, L * 0.85 + 0.15 * mm - enterrada]);
      const incl = [entre(8, 22), 0, hacia + 90];
      c.ponerJuntas([['metal', hoja.add(guarda).add(pomo).rotate([0, 0, entre(0, 180)]).rotate(incl).translate([x, y, H + S])],
                     ['madera', puno.rotate(incl).translate([x, y, H + S])]], [x, y]);
    } else if (tipo < 0.8) {                               // lanza
      const L = 1.0 * mm, r = Math.max(0.45, 0.02 * mm), enterrada = 0.12 * mm;   // lanza rota de 1 m
      const asta = M.cylinder(L, r, r, 10).translate([0, 0, -enterrada]);
      const punta = M.cylinder(0.18 * mm, r * 2.2, 0.15, 4).translate([0, 0, L - enterrada]);
      const incl = [entre(20, 35), 0, hacia + 90];
      c.ponerJuntas([['madera', asta.rotate(incl).translate([x, y, H + S])], ['metal', punta.rotate(incl).translate([x, y, H + S])]], [x, y]);
    } else {                                               // escudo redondo tirado, medio enterrado
      const R = 0.3 * mm, g = Math.max(0.8, 0.04 * mm);
      const escudo = M.cylinder(g, R, R * 0.97, 32).add(M.sphere(R * 0.22, 14).scale([1, 1, 0.6]).translate([0, 0, g]));
      c.ponerJuntas([['madera', escudo.rotate([entre(15, 35), 0, entre(0, 360)]).translate([x, y, H + S * 0.5])]], [x, y]);
    }
  }
}

// ------------------------------------------------------------------
//  Hierba alta (matas sueltas, sobre todo hacia el borde)
// ------------------------------------------------------------------
function pasoHierba(c) {
  const { N, H, Rt, k, mm, poner } = c;
  for (let i = 0; i < Math.round([0, 8, 16, 28][N.hierba] * k); i++) {
    const [x, y] = c.enBorde(entre(0, 360), Rt * Math.sqrt(entre(0.2, 0.92)));
    if ((c.sitiosOcupados || []).some(([ox, oy, r]) => Math.hypot(x - ox, y - oy) < r)) continue;   // no a través de un casco...
    if (c.destrozos?.en(x, y)) continue;
    poner('hierba', c.mata(entre(0.13, 0.22) * mm).translate([x, y, H]));
  }
}
