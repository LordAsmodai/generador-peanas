// =====================================================================
//  Elementos de cueva y naturaleza: pared de cueva, columna rota,
//  cristales, setas, raíces, calaveras, tentáculos y rocas
// =====================================================================

// ------------------------------------------------------------------
//  Pared de cueva con estalactitas (va primero: es la más grande)
// ------------------------------------------------------------------
function pasoPared(c) {
  const { M, CS, N, H, E, Rt, ks, semR, fino, finoTex, op, poner } = c;
  if (N.pared <= 0) return;
  const ancho = 70 + N.pared * 30;
  const centro = entre(80, 100);
  c.ocupado.push([centro, ancho - 20]);
  const a0 = centro - ancho / 2, a1 = centro + ancho / 2;
  const grosor = 3.4 * ks, alto = (5.5 + N.pared) * ks, inclin = 2.2 * ks;
  const ri = Rt - grosor, ro = Rt + 0.6;
  const arco = [];
  for (let i = 0; i <= 40; i++) arco.push(a0 + (a1 - a0) * i / 40);
  const contorno = [...arco.map(a => c.enBorde(a, ro)), ...arco.slice().reverse().map(a => c.enBorde(a, ri))];
  const env = (ang) => Math.pow(Math.max(0, Math.sin(Math.PI * (ang - a0) / (a1 - a0))), 0.6);
  const altoEn = (ang) => alto * (0.25 + 0.75 * env(ang)) * (0.85 + 0.3 * ruido(ang / 12, 0, 7, semR));
  const angDe = (v) => { let a = Math.atan2(v[1], v[0]) * 180 / Math.PI; if (a < a0 - 180) a += 360; return a; };
  const pasoPared = op.textura === 'lisa' ? fino * 1.4 : finoTex * 1.4;
  const pared = M.extrude(new CS([contorno]), 1, Math.ceil(alto / pasoPared)).translate([0, 0, H - E]).refineToLength(pasoPared).warp(v => {
    const ang = angDe(v), t = v[2] - (H - E);           // t va de 0 a 1
    const h = altoEn(ang) + E;
    v[2] = H - E + t * h;
    const r = Math.hypot(v[0], v[1]);
    const nr = r - inclin * t * t * env(ang) + 0.5 * fbm(v[0] * 0.5, v[1] * 0.5, v[2] * 0.5, semR + 9)
             - (t > 0.02 ? c.textura(v[0], v[1], v[2]) * 1.3 : 0);
    v[0] *= nr / r; v[1] *= nr / r;
  });
  poner('pared', pared);
  // estalactitas colgando del techo de la pared
  for (let a = a0 + 15; a < a1 - 12; a += entre(9, 16)) {
    if (env(a) < 0.5) continue;
    const t = 0.72, hz = H + altoEn(a) * t;
    const r = ri - inclin * t * t * env(a) - 0.15;
    const largo = entre(1.2, 2.8) * ks, g = entre(0.35, 0.55) * ks;
    const [x, y] = c.enBorde(a, r);
    poner('pared', M.cylinder(largo + 0.8, 0.02, g, 10).translate([x, y, hz - largo]));
    poner('pared', M.sphere(g * 0.45, 8).translate([x, y, hz - largo + 0.15]));
  }
}

// ------------------------------------------------------------------
//  Columna rota
// ------------------------------------------------------------------
function pasoColumna(c) {
  const { M, N, H, E, Rt, mm, fino, poner } = c;
  if (N.columna <= 0) return;
  const r = 0.17 * mm, lejos = c.lejos(Math.max(0, Rt - r * 2.2), r * 1.6);
  const ang = c.tomarHueco(55, 20, 160, false, lejos) ?? c.tomarHueco(55, 0, 360, false, lejos);
  if (ang === null) return;
  const z1 = 0.05 * mm;               // columna de unos 35 cm de grosor
  const [x, y] = c.enBorde(ang, Math.max(0, Rt - r * 2.2));
  const tramos = 1 + N.columna, altoT = 0.35 * mm;
  const fuste = (alto) => {
    let f = M.cylinder(alto, r, r, 28);
    for (let i = 0; i < 10; i++) {
      const t = i / 10 * Math.PI * 2;
      f = f.subtract(M.cylinder(alto + 2, r * 0.15, r * 0.15, 8).translate([Math.cos(t) * r * 1.03, Math.sin(t) * r * 1.03, -1]));
    }
    return f;
  };
  let col = fuste(tramos * altoT);
  for (let i = 1; i < tramos; i++)
    col = col.subtract(M.cylinder(0.22, r + 1, r + 1, 28).subtract(M.cylinder(0.22, r - 0.15, r - 0.15, 28)).translate([0, 0, i * altoT]));
  const corte = M.cube([20, 20, 20], true).translate([0, 0, 10]).rotate([entre(18, 32), 0, entre(0, 360)]).translate([0, 0, tramos * altoT - r * 0.4]);
  col = col.subtract(corte);
  for (let i = 0; i < 3; i++) {
    const t = entre(0, Math.PI * 2);
    col = col.subtract(M.sphere(r * entre(0.3, 0.5), 10).translate([Math.cos(t) * r, Math.sin(t) * r, tramos * altoT - entre(0.4, 1.2) * r]));
  }
  const zocalo = M.cube([r * 2.9, r * 2.9, z1], true).translate([0, 0, z1 / 2])
    .add(M.cube([r * 2.5, r * 2.5, z1 * 0.67], true).translate([0, 0, z1 * 1.33]));
  poner('columna', zocalo.add(col.translate([0, 0, z1 * 1.55])).rotate([0, 0, entre(0, 90)]).translate([x, y, H - E]));
  if (N.columna >= 2) { // tambor caído
    // con sitio para la figura, el tambor va a un lado, tumbado junto al borde
    const dT = c.sitio ? Rt - Math.hypot(r, altoT * 0.55) - 0.2 : 0, aT = c.sitio && c.tomarHueco(c.gradosDe(altoT * 1.2, dT), 0, 360, false, c.lejos(dT, r * 1.1));
    if (aT !== null) {
      const [fx, fy] = c.sitio ? c.enBorde(aT, dT) : c.enBorde(ang + entre(-30, 30), Math.max(0, Rt - r * 3.2 - altoT * 0.4));
      poner('columna', fuste(altoT * 1.1).translate([0, 0, -altoT * 0.55]).rotate([90, 0, c.sitio ? aT + entre(-15, 15) : entre(0, 180)]).translate([fx, fy, H + r * 0.75]));
    }
  }
  if (N.columna >= 3) { // bloques sueltos
    for (let i = 0; i < 3; i++) {
      const b = 0.2 * mm;                               // sillares de unos 20 cm
      const [bx, by] = c.enBorde(ang + entre(-35, 35), Rt - b * entre(1, 1.6));
      poner('columna', M.cube([b * 1.6, b, b * 0.9], true).refineToLength(fino * 1.5).warp(v => {
        v[0] += 0.12 * ruido(v[0] * 3, v[1] * 3, v[2] * 3, i); v[2] += 0.1 * ruido(v[1] * 3, v[2] * 3, v[0] * 3, i + 4);
      }).rotate([entre(-10, 10), entre(-10, 10), entre(0, 180)]).translate([bx, by, H + b * 0.3]));
    }
  }
}

// ------------------------------------------------------------------
//  Cristales
// ------------------------------------------------------------------
function pasoCristales(c) {
  const { M, N, H, E, Rt, ks, poner } = c;
  const grupos = N.cristales === 3 ? 2 : N.cristales > 0 ? 1 : 0;
  for (let g = 0; g < grupos; g++) {
    const ang = c.tomarHueco(38, 0, 360, g === 0, c.lejos(Rt - 3.4 * ks, 2.6 * ks));
    if (ang === null) break;
    const [x, y] = c.enBorde(ang, Rt - 3.4 * ks);
    const n = 4 + N.cristales + entero(0, 2);
    const grande = (N.cristales >= 2 ? 9.5 : 7) * ks;
    const grupo = [];
    for (let i = 0; i < n; i++) {
      const largo = i === 0 ? grande : grande * entre(0.3, 0.75);
      const grosor = 0.45 + largo / 9;
      const inclin = i === 0 ? entre(0, 8) : entre(18, 45);
      const giro = i === 0 ? 0 : entre(0, 360);
      const dx = i === 0 ? 0 : entre(-1.3, 1.3) * ks, dy = i === 0 ? 0 : entre(-1.3, 1.3) * ks;
      grupo.push(c.cristal(largo, grosor).rotate([inclin, 0, giro]).translate([dx, dy, -0.8]));
    }
    // el grupo se inclina un poco hacia fuera de la peana
    poner('cristal', M.union(grupo).rotate([0, 12, 0]).rotate([0, 0, ang]).translate([x, y, H - E]));
    for (let i = 0; i < 3; i++) poner('roca', c.roca(entre(1.8, 2.8) * ks).translate([x + entre(-2.5, 2.5) * ks, y + entre(-2.5, 2.5) * ks, H]));
  }
}

// ------------------------------------------------------------------
//  Setas
// ------------------------------------------------------------------
function pasoSetas(c) {
  const { N, H, E, Rt, ks, poner } = c;
  const gruposSetas = N.setas === 3 ? 2 : N.setas > 0 ? 1 : 0;
  for (let g = 0; g < gruposSetas; g++) {
    const ang = c.tomarHueco(35, 0, 360, g === 0, c.lejos(Rt - 2.6 * ks, 2.6 * ks));
    if (ang === null) break;
    const [x, y] = c.enBorde(ang, Rt - 2.6 * ks);
    const n = 2 + N.setas + entero(0, 1);
    for (let i = 0; i < n; i++) {
      const rc = (i === 0 ? 1.9 : entre(0.8, 1.5)) * ks * (0.8 + N.setas * 0.1);
      const alto = rc * entre(1.6, 2.6);
      const d = i === 0 ? 0 : entre(1.2, 2.6) * ks, t = entre(0, Math.PI * 2);
      poner('seta', c.seta(alto, rc).rotate([entre(-14, 14), entre(-14, 14), 0]).translate([x + Math.cos(t) * d, y + Math.sin(t) * d, H - E - 0.2]));
    }
    poner('roca', c.roca(2.4 * ks).translate([x, y, H]));
  }
}

// ------------------------------------------------------------------
//  Raíces: tubos que se estrechan y se ramifican
// ------------------------------------------------------------------
function pasoRaices(c) {
  const { M, N, H, S, Rt, ks, poner } = c;
  function raiz(x, y, dir, largo, r0, nivel) {
    const paso = 0.6, n = Math.ceil(largo / paso);
    let prev = M.sphere(r0, 10).translate([x, y, H + S + r0 * 0.05]);
    for (let i = 1; i <= n; i++) {
      dir += entre(-0.35, 0.35);
      if (c.sitio) {                                         // rodea a la figura sin salirse del borde
        const fuera = Math.atan2(y - c.sitio.y, x - c.sitio.x), cerca = c.libreEn(x, y, r0 + 0.4) < 0;
        const lado = Math.sin(dir - fuera) >= 0 ? 1 : -1;
        if (cerca) dir = fuera + lado * 1.2; else if (c.fueraDe(x, y, -1.2)) dir = Math.atan2(y, x) + lado * 1.9;
      } else if (Math.hypot(x, y) > Rt - 0.8) dir = Math.atan2(-y, -x) + entre(-0.6, 0.6);   // vuelve hacia dentro
      x += Math.cos(dir) * paso; y += Math.sin(dir) * paso;
      const r = r0 * (1 - i / n) + 0.18;
      const ondula = Math.max(0, Math.sin(i * 0.7 + r0 * 9)) * r * 0.5;               // asoma y se hunde
      const cur = M.sphere(r, 10).translate([x, y, H + S + r * 0.05 + ondula]);
      poner('raiz', M.hull([prev, cur]));
      prev = cur;
      if (nivel < 2 && i > 2 && azar() < 0.13) raiz(x, y, dir + (azar() < 0.5 ? 1 : -1) * entre(0.5, 1.1), largo * (1 - i / n) * 0.8, r * 0.8, nivel + 1);
    }
  }
  for (let i = 0; i < N.raices; i++) {
    const ang = c.tomarHueco(30, 0, 360, i === 0, c.lejos(Rt - 0.6, 1.4 * ks));
    if (ang === null) break;
    const [x, y] = c.enBorde(ang, Rt - 0.6);
    const r0 = entre(0.8, 1.15) * ks;
    poner('raiz', c.roca(2.4 * ks).translate([x, y, H]));   // nudo donde nace la raíz
    raiz(x, y, (ang + (c.sitio ? (Math.cos(ang * Math.PI / 180) > 0 ? 100 : -100) : 180) + entre(-35, 35)) * Math.PI / 180, Rt * entre(0.7, 1.1), r0, 0);
  }
}

// ------------------------------------------------------------------
//  Tentáculos: salen de una grieta del suelo y se enroscan
// ------------------------------------------------------------------
function pasoTentaculos(c) {
  const { M, N, H, E, Rt, ks, poner } = c;
  for (let g = 0; g < N.tentaculos; g++) {
    const ang = c.tomarHueco(32, 0, 360, g === 0, c.lejos(Rt - 2.4 * ks, 2.6 * ks));
    if (ang === null) break;
    const [x, y] = c.enBorde(ang, Rt - 2.4 * ks);
    const n = g === 0 ? Math.min(3, 1 + N.tentaculos) : entero(1, 2);
    for (let i = 0; i < n; i++) {
      // se dibuja en un plano (u hacia delante, z hacia arriba) y luego se gira
      const largo = (i === 0 ? entre(12, 16) : entre(8, 11)) * ks, r0 = (i === 0 ? 1.6 : 1.15) * ks;
      const giroTotal = entre(3.6, 5.2) * (azar() < 0.5 ? 1 : -1);   // cuánto se enrosca (radianes)
      const pasos = Math.ceil(largo / 0.5);
      let u = 0, z = -0.6, th = Math.PI / 2 - entre(0.05, 0.3), prev = null;
      const bolas = [], ventosas = [];
      for (let j = 0; j <= pasos; j++) {
        const t = j / pasos;
        const r = Math.max(0.35, r0 * (1 - t * 0.85));          // la punta no baja de 0,7 mm de grosor
        const bola = M.sphere(r, 12).translate([u, 0, z]);
        if (prev) bolas.push(M.hull([prev, bola]));
        prev = bola;
        // ventosas en la cara interior de la curva
        if (j % 2 === 1 && r > 0.5) ventosas.push(M.sphere(r * 0.33, 8)
          .translate([u - Math.sin(th) * r * 0.85 * Math.sign(giroTotal), 0, z + Math.cos(th) * r * 0.85 * Math.sign(giroTotal)]));
        th -= giroTotal / pasos * t * 1.6;                       // casi recto abajo, se enrosca arriba
        u += Math.cos(th) * 0.5; z += Math.sin(th) * 0.5;
      }
      const t1 = M.union(bolas).add(M.union(ventosas))
        .rotate([0, 0, ang + (c.sitio ? (i % 2 ? 90 : -90) + entre(-25, 25) : 180 + entre(-50, 50))])   // (con figura, se enroscan a los lados)
        .translate([x + entre(-1, 1) * ks, y + entre(-1, 1) * ks, H - E]);
      poner('tentaculo', t1);
    }
    // la grieta de donde salen: unas piedras levantadas alrededor
    for (let i = 0; i < 5; i++) {
      const t = i / 5 * Math.PI * 2 + entre(-0.3, 0.3);
      poner('roca', c.roca(entre(1.4, 2.2) * ks).translate([x + Math.cos(t) * 2 * ks, y + Math.sin(t) * 2 * ks, H]));
    }
  }
}

// ------------------------------------------------------------------
//  Calaveras
// ------------------------------------------------------------------
function pasoCalaveras(c) {
  const { M, N, H, S, Rt, mm, poner } = c;
  for (let i = 0; i < N.calavera; i++) {
    const tam = 0.2 * mm;
    const ang = c.tomarHueco(25, 180, 360, true, c.lejos(Rt - tam, tam * 0.6));          // delante, donde se vean
    if (ang === null) break;
                                    // un cráneo mide unos 20 cm
    const [x, y] = c.enBorde(ang, Rt - tam * entre(0.8, 1.2));
    const craneo = M.sphere(tam * 0.5, 28).scale([0.82, 1, 0.85]);
    const cara = M.sphere(tam * 0.33, 24).scale([1, 0.8, 1]).translate([0, tam * 0.3, -tam * 0.15]);
    const mandibula = M.cube([tam * 0.42, tam * 0.3, tam * 0.18], true).translate([0, tam * 0.4, -tam * 0.4]);
    let cal = M.union([craneo, cara, mandibula]);
    const ojo = M.sphere(tam * 0.13, 12);
    cal = cal.subtract(ojo.translate([tam * 0.15, tam * 0.52, -tam * 0.06])).subtract(ojo.translate([-tam * 0.15, tam * 0.52, -tam * 0.06]))
      .subtract(M.cube([tam * 0.08, tam * 0.3, tam * 0.13], true).rotate([0, 45, 0]).translate([0, tam * 0.6, -tam * 0.24]))
      .subtract(M.cube([tam * 0.5, tam * 0.3, tam * 0.03], true).translate([0, tam * 0.58, -tam * 0.4]));
    for (let d = -2; d <= 2; d++) cal = cal.subtract(M.cube([tam * 0.025, tam * 0.3, tam * 0.16], true).translate([d * tam * 0.07, tam * 0.58, -tam * 0.4]));
    // la cara mira hacia el centro de la peana (con algo de variación)
    poner('hueso', cal.rotate([entre(-20, 5), entre(-20, 20), ang + 90 + entre(-35, 35)]).translate([x, y, H + S + tam * 0.2]));
    // un par de huesos sueltos
    for (let j = 0; j < 2; j++) {
      const l = entre(0.25, 0.42) * mm, g = 0.025 * mm;   // huesos largos de 25 a 42 cm
      const hueso = M.hull([M.sphere(g, 8).translate([-l / 2, 0, 0]), M.sphere(g, 8).translate([l / 2, 0, 0])])
        .add(M.sphere(g * 1.5, 10).translate([-l / 2, 0, 0])).add(M.sphere(g * 1.5, 10).translate([l / 2, 0, 0]));
      poner('hueso', hueso.rotate([0, 0, entre(0, 180)]).translate([x + entre(-0.7, 0.7) * tam, y + entre(-0.7, 0.7) * tam, H + S * 0.4 + g * 0.3]));
    }
  }
}

// ------------------------------------------------------------------
//  Rocas por el borde (rellenan los huecos que quedan)
// ------------------------------------------------------------------
function pasoRocas(c) {
  const { N, H, Rt, k, ks, poner } = c;
  if (N.rocas <= 0) return;
  const grupos = Math.round([0, 3, 6, 10][N.rocas] * k);
  for (let i = 0; i < grupos; i++) {
    const ang = c.tomarHueco(22, 0, 360, false, c.lejos(Rt - 1.6 * ks, 1.9 * ks));
    if (ang === null) break;
    const n = entero(1, 3);
    for (let j = 0; j < n; j++) {
      const tam = (j === 0 ? entre(3.6, 5.2) : entre(1.8, 3)) * ks * (0.85 + N.rocas * 0.08);
      const [x, y] = c.enBorde(ang + entre(-8, 8), Rt - tam * entre(0.25, 0.5) - j * 1.2);
      poner('roca', c.roca(tam).translate([x, y, H]));
    }
  }
  // gravilla suelta
  for (let i = 0; i < N.rocas * 6 * k; i++) {
    const [x, y] = c.enBorde(entre(0, 360), Rt * entre(0.45, 0.92));
    poner('roca', c.guijarro(entre(0.8, 1.5) * ks).translate([x, y, H]));
  }
}
