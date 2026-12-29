// =====================================================================
//  Sci-fi y trincheras: cables, casquillos, caja de munición, alambre
//  de espino y huesos sueltos. Diseños propios.
// =====================================================================

// Un tubo que sigue una lista de puntos (cápsulas de punto a punto). Si "porTramos", cada
// tramo se pone por separado (así sube con el terreno, como el muro)
function tubo(c, puntos, r, tipo, porTramos) {
  const tramos = [];
  for (let k = 1; k < puntos.length; k++) tramos.push(capsula(c, puntos[k - 1], puntos[k], r));
  if (porTramos) for (const t of tramos) c.poner(tipo, t);
  return tramos;
}
// Curva de Bézier de 4 puntos (en 2D), "n" muestras
function bezier(p0, p1, p2, p3, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, u = 1 - t;
    pts.push([0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]));
  }
  return pts;
}

// Cables gruesos que entran por un lado de la peana y salen por otro, con un empalme
function pasoCables(c) {
  const { M, N, Rt, mm, op } = c;
  const n = Math.min(N.cables, op.tamano <= 32 ? 2 : 3);
  for (let i = 0; i < n; i++) {
    const r = Math.max(0.38, 0.025 * mm);
    const a0 = c.tomarHueco(25, 0, 360, true), giro = entre(70, 140) * (azar() < 0.5 ? -1 : 1), a1 = a0 + giro;
    const p0 = c.enBorde(a0, Rt + 1), p3 = c.enBorde(a1, Rt + 1);
    const p1 = c.enBorde(a0 + giro * 0.2, Rt * entre(0.5, 0.65)), p2 = c.enBorde(a0 + giro * 0.8, Rt * entre(0.5, 0.65));
    const z = c.nivelApoyo + r * 0.75;
    const pts = bezier(p0, p1, p2, p3, 22).map(([x, y]) => [x, y, z]);
    tubo(c, pts, r, 'cable', true);
    // empalme a media curva: un manguito de metal con dos aros
    const k = 11, [x, y] = pts[k], [x2, y2] = pts[k + 1], ang = Math.atan2(y2 - y, x2 - x) * 180 / Math.PI;
    const manguito = M.union([M.cylinder(1.6, r * 1.45, r * 1.45, 16, true), M.cylinder(0.35, r * 1.75, r * 1.75, 16, true).translate([0, 0, 0.55]),
                              M.cylinder(0.35, r * 1.75, r * 1.75, 16, true).translate([0, 0, -0.55])]);
    c.poner('metal', manguito.rotate([0, 90, ang]).translate([x, y, z]));
  }
}

// Casquillos: un puñado de vainas de latón tiradas por el suelo
function pasoCasquillos(c) {
  const { M, N } = c;
  for (let i = 0, n = cuantos(c, N.casquillos); i < n; i++) {
    const piezas = [];
    for (let k = 0, nk = entero(6, 11); k < nk; k++) {
      const r = entre(0.3, 0.38), l = r * entre(3.6, 4.4), a = entre(0, Math.PI * 2), d = entre(0, 2.2);
      let vaina = M.cylinder(l, r, r, 14).add(M.cylinder(0.12, r * 1.15, r * 1.15, 14));      // con su reborde abajo
      vaina = vaina.subtract(M.cylinder(l, r * 0.6, r * 0.6, 12).translate([0, 0, l * 0.4])); // boca hueca
      const dePie = azar() < 0.2;
      vaina = dePie ? vaina.translate([0, 0, -0.1]) : vaina.translate([0, 0, -l / 2]).rotate([0, 90, entre(0, 360)]).translate([0, 0, r * 0.75]);
      // un clavito escondido dentro, para que ninguna quede suelta en una junta del suelo
      piezas.push(vaina.add(M.cylinder(1.3, 0.14, 0.14, 8).translate([0, 0, -1.1])).translate([Math.cos(a) * d, Math.sin(a) * d, 0]));
    }
    if (!ponerJuntoAlBorde(c, [['laton', M.union(piezas)]], i === 0)) break;
  }
}

// Caja de munición: caja metálica con tapa, refuerzos, asas y unas balas encima
function pasoMunicion(c) {
  const { M, N, mm } = c;
  for (let i = 0, n = cuantos(c, N.municion); i < n; i++) {
    const L = Math.max(5, 0.38 * mm), W = L * 0.55, A = L * 0.45;
    const caja = [M.cube([L, W, A], true).translate([0, 0, A / 2 - 0.2]),
                  M.cube([L + 0.3, W + 0.3, 0.45], true).translate([0, 0, A - 0.2]),          // borde de la tapa
                  M.cube([L * 0.5, W * 0.35, 0.3], true).translate([0, 0, A + 0.1])];         // cierre
    for (const s of [-1, 1]) caja.push(M.cube([0.45, W + 0.25, A - 0.6], true).translate([s * L * 0.3, 0, A / 2 - 0.2]));   // refuerzos
    const metal = [];
    for (const s of [-1, 1]) metal.push(capsula(c, [s * (L / 2 + 0.1), -W * 0.22, A * 0.68], [s * (L / 2 + 0.1), W * 0.22, A * 0.68], 0.22));   // asas
    const balas = [];
    for (let k = 0, nk = entero(2, 3); k < nk; k++) {
      const r = 0.33, l = 1.8;
      const bala = M.cylinder(l * 0.6, r, r, 14).add(M.cylinder(l * 0.4, r, 0.06, 14).translate([0, 0, l * 0.6]));
      balas.push(bala.translate([0, 0, -l / 2]).rotate([0, 90, entre(-30, 30) + k * 15]).translate([entre(-L * 0.3, L * 0.3), entre(-W * 0.25, W * 0.25), A + r - 0.1]));   // apoyadas en la tapa
    }
    const giro = entre(0, 360);
    const piezas = [['municion', M.union(caja)], ['metal', M.union(metal)], ['laton', M.union(balas)]];
    if (!ponerJuntoAlBorde(c, piezas.map(([t, m]) => [t, m.rotate([0, 0, giro])]), i === 0)) break;
  }
}

// Alambre de espino: un rollo en espiral tumbado cerca del borde, con púas
function pasoAlambre(c) {
  const { M, N, Rt, mm, op } = c;
  const n = Math.min(N.alambre, op.tamano <= 40 ? 1 : 2);
  for (let i = 0; i < n; i++) {
    const Rc = Math.max(1.6, 0.11 * mm), r = 0.2, paso = Math.max(1.6, Rc * 1.05);
    // sitio: tumbado a lo largo del borde, entero dentro de la peana y (con escalones) todo a la misma altura
    let ang, cx, cy, largo, d;
    for (let intento = 0; intento < 14; intento++) {
      const n0 = c.ocupado.length, nuevo = c.tomarHueco(70, 0, 360, true, c.sitio && ((a) => {
        const t = a * Math.PI / 180, l = c.radioEn(a) * (intento < 6 ? 1.3 : 0.75), e = Math.sqrt(Math.max(0, (c.radioEn(a) - 0.4 - Rc) ** 2 - (l / 2) ** 2));
        return Math.min(...[-0.45, -0.2, 0, 0.2, 0.45].map(s => c.libreEn(Math.cos(t) * e - Math.sin(t) * s * l, Math.sin(t) * e + Math.cos(t) * s * l, Rc)));
      }));
      if (nuevo === null) break;
      ang = nuevo;
      const Ra = c.radioEn(ang);
      largo = Ra * (intento < 6 ? 1.3 : 0.75);                  // si no hay sitio, un rollo más corto
      d = Math.sqrt(Math.max(0, (Ra - 0.4 - Rc) ** 2 - (largo / 2) ** 2));
      cx = Math.cos(ang * Math.PI / 180) * d; cy = Math.sin(ang * Math.PI / 180) * d;
      const ex = -Math.sin(ang * Math.PI / 180) * largo / 2, ey = Math.cos(ang * Math.PI / 180) * largo / 2;
      const cabe = [-1, 1].every(s => !c.fueraDe(cx + ex * s, cy + ey * s, -(Rc + 0.4)));
      const llano = !c.alt || [-1, -0.5, 0.5, 1].every(s => c.alturaPareja(cx + ex * s, cy + ey * s, Rc));
      if (intento === 13 || (cabe && llano)) break;
      if (c.ocupado.length > n0) c.ocupado.pop();
    }
    const tx = -Math.sin(ang * Math.PI / 180), ty = Math.cos(ang * Math.PI / 180);     // a lo largo del borde
    const nx = Math.cos(ang * Math.PI / 180), ny = Math.sin(ang * Math.PI / 180);
    const z0 = c.nivelApoyo + Rc * 0.85 - 0.35, vueltas = largo / paso, pts = [];
    for (let k = 0, nk = Math.ceil(vueltas * 14); k <= nk; k++) {
      const t = k / nk, s = (t - 0.5) * largo, th = t * vueltas * Math.PI * 2;
      // alrededor del eje (que va a lo largo del borde); un poco aplastado por su peso
      const u = Math.cos(th) * Rc, w = Math.sin(th) * Rc * 0.85;
      pts.push([cx + tx * s + nx * u, cy + ty * s + ny * u, z0 + w]);
    }
    const tramos = tubo(c, pts, r, 'metal', false);
    // púas: cada pocas muestras, un pinchito corto hacia fuera
    for (let k = 3; k < pts.length - 1; k += 4) {
      const [x, y, z] = pts[k], [x2, y2, z2] = pts[k + 1];
      const dir = [y2 - y, -(x2 - x), z2 - z];
      tramos.push(pincho(c, [x, y, z], dir, 0.55, 0.16), pincho(c, [x, y, z], dir.map(v => -v), 0.55, 0.16));
    }
    // dos estacas que lo sujetan
    for (const s of [-0.42, 0.42]) {
      const x = cx + tx * s * largo, y = cy + ty * s * largo;
      if (Math.hypot(x, y) < Rt - 0.5) tramos.push(M.cylinder(Rc * 2.4, 0.32, 0.25, 8).translate([x, y, c.H - 0.3]));
    }
    c.ponerJuntas(tramos.map(m => ['metal', m]), [cx, cy]);
  }
}

// Huesos sueltos: tibias y costillas tiradas, como en tierra seca o un campo de batalla viejo
function pasoHuesos(c) {
  const { M, N, mm } = c;
  const hueso = (largo, r) => {
    const cabeza = (x) => M.union([M.sphere(r * 1.5, 12).translate([x, r * 0.8, 0]), M.sphere(r * 1.5, 12).translate([x, -r * 0.8, 0])]);
    return M.union([capsula(c, [-largo / 2, 0, 0], [largo / 2, 0, 0], r), cabeza(-largo / 2), cabeza(largo / 2)]);
  };
  for (let i = 0, n = cuantos(c, N.huesos); i < n; i++) {
    const piezas = [];
    for (let k = 0, nk = entero(3, 5); k < nk; k++) {
      const largo = Math.max(2.4, entre(0.12, 0.22) * mm), r = Math.max(0.3, largo * 0.09);
      const a = entre(0, Math.PI * 2), d = k ? entre(0.8, 2.4) : 0;
      if (azar() < 0.3) {                                   // costilla: un arco
        const pts = [];
        for (let j = 0; j <= 8; j++) { const t = j / 8 * Math.PI * 0.8; pts.push([Math.cos(t) * largo * 0.6, Math.sin(t) * largo * 0.6, r * 0.6]); }
        piezas.push(M.union(tubo(c, pts, r * 0.75, 'hueso', false)).rotate([0, 0, entre(0, 360)]).translate([Math.cos(a) * d, Math.sin(a) * d, 0]));
      } else {
        piezas.push(hueso(largo, r).rotate([0, entre(-8, 8), entre(0, 360)]).translate([Math.cos(a) * d, Math.sin(a) * d, r * 0.7]));
      }
    }
    if (!ponerJuntoAlBorde(c, [['hueso', M.union(piezas)]], i === 0)) break;
  }
}
