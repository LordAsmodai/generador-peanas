// =====================================================================
//  Desniveles: una roca elevada en el centro o uno/dos escalones.
//  Define c.alt(x, y): cuánto sube el terreno en cada punto. Las piezas
//  que se ponen después suben solas a esa altura (ver "poner" en base.js).
// =====================================================================
function pasoDesnivel(c) {
  const { M, CS, op, H, E, Rt, mm, semR, finoTex } = c;
  if (!op.desnivel || op.desnivel === 'no') return;
  const capaContinua = ['roca', 'cesped', 'nieve'].includes(op.suelo);

  if (op.desnivel === 'roca') {
    // Roca elevada: una peña de cima casi plana donde poner la figura
    const hp = 0.25 * mm;                                   // unos 25 cm de alto
    const [cx, cy] = c.enBorde(entre(0, 360), Rt * entre(0.05, 0.18));
    const rp = c.Req * 0.52, s = semR + 201;
    const radio = (t) => rp * (1 + 0.16 * ruido(Math.cos(t) * 1.3, Math.sin(t) * 1.3, 2, s));
    const pts = [];
    for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2, r = radio(t); pts.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
    const arriba = H + hp + 0.45, alto = arriba - (H - E);
    const paso = Math.max(finoTex * 1.6, 0.35);
    const peña = M.extrude(new CS([pts]), alto, Math.ceil(alto / paso)).translate([0, 0, H - E]).refineToLength(paso).warp(v => {
      const t = (v[2] - (H - E)) / alto;                    // 0 abajo, 1 arriba
      const dx = v[0] - cx, dy = v[1] - cy, r = Math.hypot(dx, dy) || 1;
      // más ancha abajo, con bultos; la cima casi plana con la textura de la piedra
      const f = 1 + 0.14 * (1 - t) + 0.07 * fbm(v[0] * 0.45, v[1] * 0.45, v[2] * 0.45, s + 1) - 0.05 * t * t;
      v[0] = cx + dx * f; v[1] = cy + dy * f;
      if (t > 0.999) v[2] += 0.12 * fbm(v[0] * 0.5, v[1] * 0.5, 0, s + 2) + c.textura(v[0], v[1], 0);
      else if (t > 0.02) {                                  // estratos horizontales en los lados
        v[0] += dx / r * 0.12 * Math.sin(v[2] * 4.5 + fbm(v[0], v[1], 0, s + 3) * 2);
        v[1] += dy / r * 0.12 * Math.sin(v[2] * 4.5 + fbm(v[0], v[1], 0, s + 3) * 2);
      }
    });
    c.poner('escalon', peña);
    c.elevarSuelo = false;                                  // el suelo queda debajo; sólo suben los objetos
    c.alt = (x, y) => {
      if (c.margenAro != null && c.fueraDe(x, y, -c.margenAro)) return 0;   // encima del aro no hay escalón
      const dx = x - cx, dy = y - cy;
      return Math.hypot(dx, dy) < radio(Math.atan2(dy, dx)) - 0.8 ? hp : 0;
    };
    return;
  }

  if (op.desnivel === 'arco') {
    // Escalones en arco: tres gradas bajas en curva que suben hacia un lado del fondo,
    // como un trozo de escalinata redonda
    const n = 3, hp = Math.max(0.9, 0.07 * mm);
    const aa = entre(55, 125), Ra = c.radioEn(aa);           // (en las ovaladas, según el radio en esa dirección)
    const px = Math.cos(aa * Math.PI / 180) * Ra * 1.2, py = Math.sin(aa * Math.PI / 180) * Ra * 1.2;   // centro de los arcos, fuera de la peana
    const R = (i) => Ra * (0.82 - 0.2 * i);
    const piedra = Math.max(2.2, 0.3 * mm);
    for (let i = 0; i < n; i++) {
      const arriba = H + (i + 1) * hp + (capaContinua ? 0.5 : 0.3), alto = arriba - (H - E);
      const zona = c.contorno(c.margenAro != null ? -c.margenAro : 1, 96).intersect(CS.circle(R(i), 160).translate([px, py]));
      if (zona.isEmpty()) continue;
      let esc = M.extrude(zona, alto).translate([0, 0, H - E]);
      // juntas en la cara curva: una horizontal por hilada y verticales a matajunta
      const juntas = [];
      for (let fila = 0; fila <= i; fila++) {
        const z0 = H + fila * hp, dA = piedra / R(i), off = (fila % 2) * dA / 2;
        juntas.push(M.extrude(CS.circle(R(i) + 0.3, 160).subtract(CS.circle(R(i) - 0.3, 160)), 0.3).translate([px, py, z0 + hp - 0.15]));
        for (let t = off; t < Math.PI * 2; t += dA) {
          const x = px + Math.cos(t) * R(i), y = py + Math.sin(t) * R(i);
          if (!c.fueraDe(x, y, 1)) juntas.push(M.cube([0.6, 0.3, hp], true).rotate([0, 0, t * 180 / Math.PI]).translate([x, y, z0 + hp / 2]));
        }
      }
      esc = esc.subtract(M.union(juntas));
      if (capaContinua) esc = esc.refineToLength(Math.max(finoTex * 1.6, 0.35)).warp(v => {
        if (v[2] > arriba - 0.01) v[2] += 0.15 * fbm(v[0] * 0.4, v[1] * 0.4, 0, semR + 210) + c.textura(v[0], v[1], 0);
      });
      c.poner('escalon', esc);
    }
    c.elevarSuelo = !capaContinua;
    c.alt = (x, y) => {
      if (c.margenAro != null && c.fueraDe(x, y, -c.margenAro)) return 0;   // encima del aro no hay escalón
      const d = Math.hypot(x - px, y - py);
      let h = 0;
      for (let i = 0; i < n; i++) if (d < R(i) - 0.5) h = (i + 1) * hp;
      return h;
    };
    return;
  }

  // Escalones: la parte de atrás sube 20 cm (o 20 + 20 con dos escalones)
  const n = op.desnivel === 'escalones' ? 2 : 1;
  const hp = 0.2 * mm;
  const a = entre(65, 115);                                 // suben hacia el fondo: se ven de frente
  const ux = Math.cos(a * Math.PI / 180), uy = Math.sin(a * Math.PI / 180);
  const Ra = c.radioEn(a);                                  // radio en la dirección en que suben
  const d0 = Ra * (n === 2 ? entre(-0.42, -0.3) : entre(-0.12, 0.1));
  const fondo = Ra * 0.42;                                  // fondo de cada escalón
  const piedra = 0.4 * mm;                                  // sillares de 40 cm
  for (let i = 0; i < n; i++) {
    const x0 = d0 + i * fondo;
    const arriba = H + (i + 1) * hp + (capaContinua ? 0.5 : 0.3), alto = arriba - (H - E);
    // se construye mirando hacia +x y luego se gira
    const zona = c.contorno(c.margenAro != null ? -c.margenAro : 1, 96).rotate(-a).intersect(CS.square([Rt * 3, Rt * 3]).translate([x0, -Rt * 1.5]));
    if (zona.isEmpty()) continue;
    let esc = M.extrude(zona, alto).translate([0, 0, H - E]);
    // juntas de los sillares en la cara de delante: verticales a matajunta y una horizontal por escalón
    const juntas = [];
    for (let fila = 0; fila < (i + 1); fila++) {
      const z0 = H + fila * hp, off = (fila % 2) * piedra / 2;
      for (let s = -Rt - off; s < Rt; s += piedra)
        juntas.push(M.cube([0.6, 0.3, hp], true).translate([x0, s, z0 + hp / 2]));
      juntas.push(M.cube([0.6, Rt * 3, 0.3], true).translate([x0, 0, z0 + hp]));
    }
    esc = esc.subtract(M.union(juntas));
    if (capaContinua) esc = esc.refineToLength(Math.max(finoTex * 1.6, 0.35)).warp(v => {
      if (v[2] > arriba - 0.01) v[2] += 0.15 * fbm(v[0] * 0.4, v[1] * 0.4, 0, semR + 210) + c.textura(v[0], v[1], 0);
    });
    c.poner('escalon', esc.rotate([0, 0, a]));
  }
  c.elevarSuelo = !capaContinua;                            // las losas suben y forman la terraza
  c.alt = (x, y) => {
    if (c.margenAro != null && c.fueraDe(x, y, -c.margenAro)) return 0;   // encima del aro no hay escalón
    const d = x * ux + y * uy;
    let h = 0;
    for (let i = 0; i < n; i++) if (d > d0 + i * fondo + 0.5) h = (i + 1) * hp;
    return h;
  };
}
