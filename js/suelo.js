// =====================================================================
//  Charco y suelo (losas, adoquines, tierra, roca, lava, césped, calle,
//  tablones y nieve)
// =====================================================================

// Una grieta en zigzag hecha de trocitos rectangulares (polígonos para CrossSection)
function grieta(c, px, py, largo, ancho) {
  const ang = entre(0, Math.PI);
  const dx = Math.cos(ang), dy = Math.sin(ang), n = 5, quads = [];
  let prev = null;
  for (let i = 0; i <= n; i++) {
    const t = (i / n - 0.5) * largo, off = (azar() - 0.5) * largo * 0.25;
    const pt = [px + dx * t - dy * off, py + dy * t + dx * off];
    if (prev) {
      const ex = pt[0] - prev[0], ey = pt[1] - prev[1], l = Math.hypot(ex, ey) || 1;
      const ox = -ey / l * ancho / 2, oy = ex / l * ancho / 2;
      const e2x = ex / l * ancho / 2, e2y = ey / l * ancho / 2;
      quads.push([[prev[0] + ox - e2x, prev[1] + oy - e2y], [prev[0] - ox - e2x, prev[1] - oy - e2y],
                  [pt[0] - ox + e2x, pt[1] - oy + e2y], [pt[0] + ox + e2x, pt[1] + oy + e2y]].reverse());
    }
    prev = pt;
  }
  return quads.map(q => c.areaFirmada(q) < 0 ? q.reverse() : q);
}

// Recorta un cuadrado alrededor de "p" con las mediatrices de sus vecinos (celda de Voronoi)
function poligonoCelda(p, todos, tam) {
  let poli = [[p[0] - tam, p[1] - tam], [p[0] + tam, p[1] - tam], [p[0] + tam, p[1] + tam], [p[0] - tam, p[1] + tam]];
  for (const q of todos) {
    if (q === p) continue;
    const nx = q[0] - p[0], ny = q[1] - p[1];
    if (nx * nx + ny * ny > 4 * tam * tam) continue;
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const lado = (v) => (v[0] - mx) * nx + (v[1] - my) * ny;
    const nuevo = [];
    for (let i = 0; i < poli.length; i++) {
      const a = poli[i], b = poli[(i + 1) % poli.length], la = lado(a), lb = lado(b);
      if (la <= 0) nuevo.push(a);
      if ((la > 0) !== (lb > 0)) { const t = la / (la - lb); nuevo.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    poli = nuevo;
    if (poli.length < 3) return null;
  }
  return poli;
}

// ------------------------------------------------------------------
//  Charco: una mancha sin losas, para pintarla como agua
// ------------------------------------------------------------------
function pasoCharco(c) {
  const { M, CS, N, H, E, Rt, ks, semR, op, poner } = c;
  if (N.charco <= 0) return;
  const esLava = op.suelo === 'lava';
  const ang = c.tomarHueco(40 + N.charco * 15, 200, 340) ?? entre(200, 340);
  const [cx, cy] = c.enBorde(ang, Rt * (0.62 - N.charco * 0.04));
  const rc = Rt * (0.18 + N.charco * 0.07);
  const puntos = [];
  for (let i = 0; i < 28; i++) {
    const t = i / 28 * Math.PI * 2;
    const r = rc * (1 + 0.3 * ruido(Math.cos(t) * 1.5, Math.sin(t) * 1.5, 3.3, semR + 5));
    puntos.push([cx + Math.cos(t) * r * 1.25, cy + Math.sin(t) * r * 0.9]);
  }
  const charco = new CS([puntos]);
  c.anadirHueco(charco);
  // lámina casi plana, solo para pintarla (en la lava el charco es un lago de lava: ya está debajo)
  if (!esLava) poner('agua', M.extrude(charco, E + 0.03).translate([0, 0, H - E]));
  // piedrecitas sueltas en la orilla
  for (let i = 0; i < 3 + N.charco * 2; i++) {
    const t = entre(0, Math.PI * 2);
    poner(esLava ? 'suelo_lava' : 'roca', c.guijarro(entre(0.8, 1.5) * ks).translate([cx + Math.cos(t) * rc * 1.15, cy + Math.sin(t) * rc * 0.85, H]));
  }
}

// ------------------------------------------------------------------
//  Suelo
// ------------------------------------------------------------------
const TIPOS_SUELO = {
  losas:     { lado: 6.0, junta: 0.35, alto: [0.35, 0.8], grieta: 0.5, redondeo: 0.25, rugoso: 0.12, inclina: 0.035 },
  adoquines: { lado: 2.9, junta: 0.3,  alto: [0.4, 0.75], grieta: 0,   redondeo: 0.6,  rugoso: 0.08, inclina: 0.05 },
  tierra:    { lado: 4.2, junta: 0.17, alto: [0.45, 0.6], grieta: 0.25, redondeo: 0.1, rugoso: 0.18, inclina: 0.02 },
  lava:      { lado: 5.5, junta: 0.65, alto: [0.8, 1.3], grieta: 0.3, redondeo: 0.45, rugoso: 0.15, inclina: 0.05 },
  ciudad:    { patron: 'rect',   ancho: 0.21, fondo: 0.14, junta: 0.2, alto: [0.45, 0.6], grieta: 0.15, redondeo: 0.15, rugoso: 0.05, inclina: 0.02 },
  ladrillos: { patron: 'rect',   ancho: 0.24, fondo: 0.12, junta: 0.22, alto: [0.45, 0.55], grieta: 0.06, redondeo: 0.12, rugoso: 0.04, inclina: 0.015 },
  hexagonos: { patron: 'hex', junta: 0.3, alto: [0.5, 0.56], grieta: 0.12, redondeo: 0.15, rugoso: 0.03, inclina: 0.006 },
  madera:    { patron: 'tablas', ancho: 0.18, junta: 0.22, alto: [0.5, 0.6], grieta: 0, redondeo: 0.06, rugoso: 0, inclina: 0.01, veta: true },
};

function pasoSuelo(c) {
  const { M, CS, op, H, E, Rt, k, ks, mm, semR, finoTex, poner, tipoSuelo } = c;
  const esLava = op.suelo === 'lava';
  if (op.zona && op.zona !== 'no' && !c.enZona) { sueloConZona(c); return; }   // dos suelos (templo.js)
  if (op.suelo === 'liso') return;                       // peana lisa: arriba plano, sin suelo
  if (op.suelo === 'chapas' || op.suelo === 'rejilla') { sueloIndustrial(c); return; }   // imperial.js

  // Capa continua (roca, césped, nieve y el fondo de la lava); "relieve" dice cuánto sube cada punto
  function capa(tipo, alto, relieve, conGrietas = false, quitarHueco = true) {
    let cs = c.contorno(1, 96);
    if (c.hueco && quitarHueco) cs = cs.subtract(c.hueco);
    else if (c.zonaCS) cs = cs.intersect(c.zonaCS);       // con dos suelos, solo en su lado
    if (conGrietas) for (let i = 0; i < 5 * k; i++)
      cs = cs.subtract(new CS(grieta(c, entre(-Rt, Rt) * 0.7, entre(-Rt, Rt) * 0.7, entre(4, 8) * ks, 0.3)));
    // con líneas del campo (deporte.js), el suelo se allana junto a la raya para que quede a la vista
    const bajo = c.distLinea ? c.altoLinea - 0.12 - alto : 0;
    const D = tipo === 'lava' ? null : c.destrozos;       // cráteres, surcos y huellas (destrozos.js)
    const hacer = (figura) => M.extrude(figura, alto + E).translate([0, 0, H - E]).refineToLength(finoTex).warp(v => {
      if (v[2] <= H) return;
      let r = relieve(v[0], v[1]);
      if (c.distLinea) {
        const t = Math.min(1, Math.max(0, (c.distLinea(v[0], v[1]) - c.anchoLinea / 2) / 1.2));
        r = Math.min(r, bajo + (r - bajo) * t);
      }
      v[2] = D ? H + D.altura(v[0], v[1], alto + r) : v[2] + r;
    });
    if (D?.barro.length) {                                // donde se ha roto, asoma la tierra: misma altura, otro color
      const barro = CS.union(D.barro).intersect(cs);
      const hondo = D.hondo.length ? CS.union(D.hondo).intersect(barro) : null;
      if (hondo && !hondo.isEmpty()) c.ponerFijo('barro_hondo', hacer(hondo.offset(0.02)));
      if (!barro.isEmpty()) { c.ponerFijo('barro', hacer((hondo ? barro.subtract(hondo) : barro).offset(0.02))); cs = cs.subtract(barro); }
    }
    poner(tipo, hacer(cs));
  }
  // Vetas de la madera: rayas a lo largo de la tabla, algo onduladas
  const veta = (x, y, o) => 0.045 * Math.sin((y * 5 + o + 1.4 * fbm(x * 0.2, y * 1.2, o, semR + 81)) * Math.PI)
                         + 0.02 * fbm(x * 0.5, y * 4, 2, semR + 82);

  if (op.suelo === 'roca') {
    // Una sola capa de roca con bultos y alguna grieta
    capa(tipoSuelo, 0.6, (x, y) => 0.35 * fbm(x * 0.35, y * 0.35, 0, semR) + 0.12 * fbm(x * 1.4, y * 1.4, 1, semR + 3) + 0.25
                                  + c.textura(x, y, 0), true);
    return;
  }
  if (op.suelo === 'cesped') {
    // Tierra ondulada con matas de hierba por todas partes
    // (con césped a cuadros, el terreno es más llano para que se lean las casillas)
    const ond = c.cuadro ? 0.12 : 0.3;
    capa(tipoSuelo, 0.35, (x, y) => ond * fbm(x * 0.3, y * 0.3, 0, semR) + 0.05 * fbm(x * 3, y * 3, 2, semR + 4) + 0.2 + (c.cuadro ? c.cuadro(x, y) : 0));
    for (let i = 0; i < 24 * k; i++) {
      const [x, y] = c.enBorde(entre(0, 360), Rt * Math.sqrt(entre(0.02, 0.92)));
      if (c.fueraZona?.(x, y) || c.destrozos?.en(x, y) || (c.distLinea && c.distLinea(x, y) < 1.5)) continue;
      if (c.zonaEscudo && Math.hypot(x - c.zonaEscudo[0], y - c.zonaEscudo[1]) < c.zonaEscudo[2]) continue;
      poner('hierba', c.mata(entre(0.07, 0.12) * mm).translate([x, y, H]));
    }
    return;
  }
  if (op.suelo === 'nieve') {
    // Nieve: montículos suaves, sin textura de piedra
    capa(tipoSuelo, 0.6, (x, y) => 0.5 * fbm(x * 0.18, y * 0.18, 0, semR) + 0.15 * fbm(x * 0.6, y * 0.6, 1, semR + 5) + 0.35);
    return;
  }

  const T = TIPOS_SUELO[op.suelo];
  // Lava: un río fundido con ondas por debajo de las placas de costra
  if (esLava) capa('lava', 0.15, (x, y) => 0.07 * Math.sin((x * 0.9 + 1.5 * fbm(x * 0.25, y * 0.25, 0, semR + 11)) * Math.PI * 1.3)
                                        + 0.04 * fbm(x * 1.5, y * 1.5, 1, semR + 12) + 0.05, false, false);
  // Calle: una rejilla de alcantarilla
  if (op.suelo === 'ciudad' && !c.zonaCS) {
    const g = 0.25 * mm, giro = entre(0, 90);            // rejilla de 25 cm
    const [gx, gy] = c.enBorde(entre(0, 360), Rt * 0.42);
    c.anadirHueco(CS.square([g, g], true).rotate(giro).translate([gx, gy]));
    let rejilla = M.cube([g - 0.25, g - 0.25, 0.6], true).translate([0, 0, H]);
    for (let i = -2; i <= 2; i++) rejilla = rejilla.subtract(M.cube([g * 0.7, 0.025 * mm, 0.5], true).translate([0, i * g * 0.17, H + 0.3]));
    poner('metal', rejilla.rotate([0, 0, giro]).translate([gx, gy, 0]));
  }
  // Celdas del suelo: cada una con su centro "p" y su contorno "poli"
  const celdas = [];
  if (T.patron === 'rect') {                       // losas rectangulares a matajunta
    const A = T.ancho * mm, F = T.fondo * mm, n = Math.ceil(Rt / F) + 1;
    for (let fy = -n; fy <= n; fy++) {
      const off = (fy % 2) * A / 2 + entre(-0.3, 0.3);
      for (let fx = -n; fx <= n; fx++) {
        const x0 = fx * A + off, y0 = fy * F;
        celdas.push({ p: [x0 + A / 2, y0 + F / 2], poli: [[x0, y0], [x0 + A, y0], [x0 + A, y0 + F], [x0, y0 + F]] });
      }
    }
  } else if (T.patron === 'hex') {                 // baldosas hexagonales de unos 34 cm
    const r = Math.max(2.4, 0.17 * mm), w = Math.sqrt(3) * r, n = Math.ceil(Rt / (1.5 * r)) + 1;
    for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) {
      const x = w * (i + (j & 1) / 2), y = 1.5 * r * j, poli = [];
      for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; poli.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      celdas.push({ p: [x, y], poli, hex: r });
    }
  } else if (T.patron === 'tablas') {              // tablones largos con cortes al azar
    const A = T.ancho * mm, n = Math.ceil(Rt / A) + 1;
    for (let fy = -n; fy <= n; fy++) {
      const y0 = fy * A;
      for (let x0 = -Rt - entre(2, 10); x0 < Rt; ) {
        const largo = entre(0.45, 0.95) * mm;          // tablas de 45 a 95 cm
        celdas.push({ p: [x0 + largo / 2, y0 + A / 2], poli: [[x0, y0], [x0 + largo, y0], [x0 + largo, y0 + A], [x0, y0 + A]],
                      tabla: [x0, y0, largo, A] });
        x0 += largo;
      }
    }
  } else {                                         // formas irregulares (Voronoi)
    const lado = T.lado * (op.suelo === 'adoquines' ? 1 : ks);
    const pts = [];
    const nCel = Math.ceil((Rt + lado) / lado);
    for (let x = -nCel; x <= nCel; x++) for (let y = -nCel; y <= nCel; y++) {
      const desp = op.suelo === 'adoquines' ? (y % 2) * lado / 2 : 0;
      pts.push([x * lado + desp + entre(-0.35, 0.35) * lado, y * lado * (op.suelo === 'adoquines' ? 0.9 : 1) + entre(-0.35, 0.35) * lado]);
    }
    for (const p of pts) {
      if (Math.hypot(p[0], p[1]) > Rt + lado * 0.8) continue;
      const poli = poligonoCelda(p, pts, lado * 1.6);
      if (poli) celdas.push({ p, poli });
    }
  }
  const dentro = c.contorno(1, 96);
  let flor = null;                                  // la flor de lis de las baldosas: se dibuja una vez y se copia
  for (const { p, poli, tabla, hex } of celdas) {
    // ¿la celda toca el círculo de la peana?
    const xs = poli.map(q => q[0]), ys = poli.map(q => q[1]);
    const cx = Math.max(Math.min(...xs), Math.min(0, Math.max(...xs))), cy = Math.max(Math.min(...ys), Math.min(0, Math.max(...ys)));
    if (Math.hypot(cx, cy) > Rt + 0.5) continue;
    let cs = new CS([poli]).offset(-T.junta - T.redondeo, 'Round').offset(T.redondeo, 'Round');
    if (c.hueco) cs = cs.subtract(c.hueco);
    if (T.grieta && azar() < T.grieta) cs = cs.subtract(new CS(grieta(c, p[0], p[1], Math.min(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) * entre(0.6, 1.1), 0.28)));
    if (cs.isEmpty() || cs.area() < 0.4) continue;
    const h = entre(T.alto[0], T.alto[1]);
    const ix = entre(-T.inclina, T.inclina), iy = entre(-T.inclina, T.inclina);
    const vetaO = entre(0, 10);            // cada tabla con sus vetas
    // en las ovaladas, muchas caen enteras fuera: no se hacen (el azar ya está gastado: las demás salen igual)
    if (cs.intersect(dentro).isEmpty()) continue;
    const contorno = op.desgaste ? cs.toPolygons() : null;
    const escalaArriba = op.desgaste ? 0.97 : 0.92;
    const losa = M.extrude(cs.translate([-p[0], -p[1]]), h + E, 0, 0, escalaArriba)
      .translate([p[0], p[1], H - E])
      .refineToLength(finoTex)
      .warp(v => {
        const t = (v[2] - (H - E)) / (h + E);
        if (t > 0.05) {
          v[2] += t * (T.rugoso * fbm(v[0] * 1.2, v[1] * 1.2, 0, semR) + ix * (v[0] - p[0]) + iy * (v[1] - p[1])
                       + (T.veta ? veta(v[0], v[1], vetaO) : c.textura(v[0], v[1], 0)));
          if (contorno && t > 0.6) {
            // bordes gastados: cerca del borde la losa baja, de forma irregular
            const sc = 1 - (1 - escalaArriba) * t;
            const d = c.distBorde(p[0] + (v[0] - p[0]) / sc, p[1] + (v[1] - p[1]) / sc, contorno);
            const ancho = 0.55 + 0.35 * ruido(v[0] * 0.8, v[1] * 0.8, 3, semR + 77);
            if (d < ancho) v[2] -= t * (1 - d / ancho) ** 2 * Math.min(h * 0.6, 0.45) * (0.6 + 0.4 * ruido(v[0] * 2, v[1] * 2, 4, semR));
          }
        }
        if (op.desgaste) {
          // el contorno se ondula un poco (igual para losas vecinas, así no se pisan)
          v[0] += 0.22 * ruido(v[0] * 0.9, v[1] * 0.9, 5, semR + 78);
          v[1] += 0.22 * ruido(v[0] * 0.9, v[1] * 0.9, 6, semR + 79);
        }
      });
    poner(tipoSuelo, losa.trimByPlane([0, 0, 1], H - E / 2));       // (por debajo va dentro de la peana: ahí no hacen falta triángulos)
    // (en una baldosa partida en trozos, no: cada trozo puede subir a un escalón distinto)
    if (hex && op.florBaldosas && cs.area() > hex * hex * 1.4 && cs.decompose().length === 1) {
      // flor de lis en relieve en el centro de la baldosa (imperial.js); sube con ella si hay escalón
      const fl = florDeLis(c, hex * 1.25), b = fl.bounds();
      const yFlor = p[1] - (b.max[1] - b.min[1]) / 2, f = fl.translate([p[0], yFlor]).intersect(cs.offset(-0.4)), entera = f.area() > fl.area() * 0.9999;
      if (!f.isEmpty()) {
        const bb = losa.boundingBox();
        const sube = c.alt && c.elevarSuelo ? c.alt((bb.min[0] + bb.max[0]) / 2, (bb.min[1] + bb.max[1]) / 2) || 0 : 0;
        c.ponerFijo('flor_suelo', (entera ? (flor ??= relieveFlor(c, fl.simplify(0.005), 0.5)).translate([p[0], yFlor, 0]) : relieveFlor(c, f.simplify(0.005), 0.5)).translate([0, 0, H + h - 0.2 + sube]));
      }
    }
    if (tabla) {                            // dos clavos en cada punta de la tabla
      const [x0, y0, largo, A] = tabla;
      for (const nx of [x0 + 0.7, x0 + largo - 0.7]) for (const ny of [y0 + A * 0.3, y0 + A * 0.7])
        if (Math.hypot(nx, ny) < Rt - 0.5) poner('metal', M.cylinder(h + E + 0.12, 0.2, 0.2, 8).translate([nx, ny, H - E]));
    }
  }
}
