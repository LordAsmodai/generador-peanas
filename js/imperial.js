// =====================================================================
//  Estilo gótico-imperial: la flor de lis (símbolo heráldico clásico,
//  dibujado aquí), suelos industriales (chapas remachadas y rejilla),
//  losa con la flor de lis, sellos de cera con pergamino y velas.
// =====================================================================

// ------------------------------------------------------------------
//  Flor de lis heráldica como figura plana (CrossSection): pétalo central
//  en almendra, dos pétalos que suben, se curvan hacia fuera y caen en punta,
//  la banda en forma de lente y tres pies en punta. Centrada en x, de
//  y = 0 hacia arriba; cabe en "alto" de alto y 0,95 × alto de ancho.
// ------------------------------------------------------------------
function piezasFlorDeLis() {
  const piezas = [];
  // pétalo central: almendra, estrecha abajo, más ancha algo por encima de la mitad y acabada en punta
  const c = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, y = 8.3 + 18.7 * t;
    const h = t < 0.55 ? 1.9 + 1.85 * Math.sin(t / 0.55 * Math.PI / 2) : 3.75 * Math.cos((t - 0.55) / 0.45 * Math.PI / 2) ** 0.75;
    c.push([h, y]);
  }
  piezas.push([...c, ...c.slice(0, -1).reverse().map(([x, y]) => [-x, y])].reverse());   // (a la izquierda: contrario al reloj)
  // pétalos de los lados: suben desde la banda, se curvan hacia fuera y caen en punta por debajo de la banda
  const bez = (p, t) => [0, 1].map(k => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]);
  const P = [[2.4, 8.8], [4.6, 16.2], [11.8, 15.6], [14.3, 6.2]];
  for (const s of [-1, 1]) {
    const fuera = [], dentro = [];
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, [x, y] = bez(P, t), [x2, y2] = bez(P, Math.min(1, t + 0.01)), [x1, y1] = bez(P, Math.max(0, t - 0.01));
      const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l, ny = (x2 - x1) / l;     // normal (hacia arriba-fuera)
      const w = 3.6 * Math.sin(Math.PI * (0.22 + 0.78 * t)) ** 0.7 / 2;
      fuera.push([x + nx * w, y + ny * w]); dentro.push([x - nx * w, y - ny * w]);
    }
    let poli = [...fuera, ...dentro.reverse()];
    poli = poli.map(([x, y]) => [s * x, y]);
    const area = poli.reduce((a, p, i) => { const q = poli[(i + 1) % poli.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
    piezas.push(area < 0 ? poli.reverse() : poli);
  }
  // banda en forma de lente, con las puntas afiladas
  const b = [];
  for (let i = 0; i <= 40; i++) { const x = -7.6 + 15.2 * i / 40, h = 0.95 * (1 - (x / 7.6) ** 2) ** 0.6; b.push([x, 7.8 - h]); }
  for (let i = 39; i > 0; i--) { const x = -7.6 + 15.2 * i / 40, h = 0.95 * (1 - (x / 7.6) ** 2) ** 0.6; b.push([x, 7.8 + h]); }
  piezas.push(b);
  // tres pies en punta bajo la banda (el del medio recto, los de los lados abriéndose un poco)
  piezas.push([[-1.0, 7.2], [-0.45, 2.6], [0, 1.0], [0.45, 2.6], [1.0, 7.2]].reverse());
  for (const s of [-1, 1]) {
    const pie = [[1.25, 7.2], [2.95, 7.2], [3.1, 4.6], [3.6, 0.5], [2.35, 3.7], [1.55, 6.0]].map(([x, y]) => [s * x, y]);
    piezas.push(s > 0 ? pie.reverse() : pie);
  }
  return piezas;
}

function florDeLis(c, alto) {
  const { CS } = c;
  // cada pieza tiene que girar a la izquierda (si no, la librería la toma por un agujero)
  const flor = new CS(piezasFlorDeLis().map(p => (c.areaFirmada(p) < 0 ? p.slice().reverse() : p)));
  const b = flor.bounds(), h = b.max[1] - b.min[1], w = b.max[0] - b.min[0];
  const e = Math.min(alto / h, alto * 0.95 / w);
  return flor.translate([-(b.min[0] + b.max[0]) / 2, -b.min[1]]).scale([e, e]);
}
// La flor (o cualquier figura plana) en relieve de "h" de alto, con los bordes biselados en dos escalones:
// así tiene volumen, como una pieza de metal, y el pincel seco marca los bordes
function relieveFlor(c, cs, h) {
  const { M } = c, b = cs.bounds(), d = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]) * 0.016;
  const capas = [[cs, h * 0.5], [cs.offset(-d, 'Round'), h * 0.78], [cs.offset(-d * 2.2, 'Round'), h]];
  return M.union(capas.filter(([k]) => !k.isEmpty()).map(([k, a]) => M.extrude(k, a)));
}

// ------------------------------------------------------------------
//  Suelos industriales: chapas de 55 cm atornilladas (con dibujo de
//  lágrimas antideslizante, lisas o con franjas de peligro) o paneles
//  de rejilla con tuberías debajo que se ven por los huecos.
// ------------------------------------------------------------------
function sueloIndustrial(c) {
  const { M, CS, op, H, E, Rt, mm, poner, tipoSuelo } = c;
  const rejilla = op.suelo === 'rejilla';
  const lado = Math.max(7, 0.55 * mm), junta = 0.35;
  const g = entre(0, 90), ga = g * Math.PI / 180, cg = Math.cos(ga), sg = Math.sin(ga);
  const girar = (x, y) => [x * cg - y * sg, x * sg + y * cg];            // de la chapa a la peana
  const local = (x, y) => [x * cg + y * sg, -x * sg + y * cg];          // de la peana a la chapa
  const ox = entre(0, lado), oy = entre(0, lado), n = Math.ceil(Rt / lado) + 1;
  const altoChapa = rejilla ? 0.8 : 0.55;
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) {
    const [cx, cy] = girar((i + 0.5) * lado - ox, (j + 0.5) * lado - oy);
    if (Math.hypot(cx, cy) > Rt + lado * 0.72) continue;
    let cs = CS.square([lado - junta, lado - junta], true).offset(-0.3, 'Round').offset(0.3, 'Round');
    let estilo = rejilla ? 'rejilla' : azar() < 0.55 ? 'lagrimas' : azar() < 0.7 ? 'lisa' : 'franjas';
    if (rejilla) {                                       // huecos cuadrados dentro de un marco
      const p = Math.max(1.6, 0.09 * mm), barra = Math.max(0.55, 0.035 * mm), marco = 0.7, dentro = lado - junta - 2 * marco;
      const m = Math.floor(dentro / p), hueco = p - barra, polis = [];
      for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) {
        const x0 = -m * p / 2 + a * p + barra / 2, y0 = -m * p / 2 + b * p + barra / 2;
        polis.push([[x0, y0], [x0 + hueco, y0], [x0 + hueco, y0 + hueco], [x0, y0 + hueco]]);
      }
      if (polis.length) cs = cs.subtract(new CS(polis));
    }
    cs = cs.rotate(g).translate([cx, cy]);
    if (c.hueco) cs = cs.subtract(c.hueco);
    if (cs.isEmpty() || cs.area() < 0.4) continue;
    const h = altoChapa + entre(-0.05, 0.05);
    const ix = estilo === 'lisa' || estilo === 'lagrimas' ? entre(-0.012, 0.012) : 0, iy = ix ? entre(-0.012, 0.012) : 0;
    let chapa = M.extrude(cs, h + E).translate([0, 0, H - E]);
    if (estilo === 'lagrimas') {
      // dibujo de lágrimas: bultitos alargados, en cada casilla girados al revés que en la vecina
      const s = Math.max(1.1, 0.06 * mm), borde = lado / 2 - 0.9;
      chapa = chapa.refineToLength(0.17).warp(v => {
        if (v[2] < H + h - 0.01) return;
        let [u, w] = local(v[0] - cx, v[1] - cy);
        if (Math.abs(u) < borde && Math.abs(w) < borde) {
          const a = Math.floor(u / s), b = Math.floor(w / s), du = u / s - a - 0.5, dw = w / s - b - 0.5;
          const [p, q] = (a + b) & 1 ? [(du + dw) / 1.414, (du - dw) / 1.414] : [(du - dw) / 1.414, (du + dw) / 1.414];
          const bulto = 1 - (p / 0.4) ** 2 - (q / 0.15) ** 2;
          if (bulto > 0) v[2] += 0.13 * Math.sqrt(bulto);
        }
        v[2] += ix * (v[0] - cx) + iy * (v[1] - cy);
      });
    } else if (ix) {
      chapa = chapa.warp(v => { if (v[2] > H) v[2] += ix * (v[0] - cx) + iy * (v[1] - cy); });
    }
    const encima = [];                                 // franjas y remaches: van pegados a su chapa
    if (estilo === 'franjas') {                         // franjas de peligro en relieve
      const fr = [], an = Math.max(0.9, 0.05 * mm);
      for (let k = -8; k <= 8; k++) fr.push(CS.square([an, lado * 2], true).translate([k * an * 2, 0]).rotate(45));
      let franjas = fr.reduce((a, b) => a.add(b)).intersect(CS.square([lado - junta - 1.6, lado - junta - 1.6], true));
      franjas = franjas.rotate(g).translate([cx, cy]);
      if (c.hueco) franjas = franjas.subtract(c.hueco);
      if (!franjas.isEmpty()) encima.push(M.extrude(franjas, 0.18 + E).translate([0, 0, H + h - E]));
    }
    // remaches por el borde de la chapa
    const paso = 1.7, dist = lado / 2 - junta / 2 - 0.55, nr = Math.max(2, Math.round(dist * 2 / paso));
    for (let r = 0; r <= nr; r++) {
      const t = -dist + r * 2 * dist / nr;
      for (const [u, w] of [[t, -dist], [t, dist], [-dist, t], [dist, t]]) {
        if ((u === -dist || u === dist) && (w === -dist || w === dist) && r) continue;   // las esquinas, una vez
        const [rx, ry] = girar(u, w), x = cx + rx, y = cy + ry;
        if (Math.hypot(x, y) > Rt - 0.4) continue;
        encima.push(M.sphere(0.24, 8).scale([1, 1, 0.75]).translate([x, y, H + h + ix * rx + iy * ry - 0.05]));
      }
    }
    // solo lo que cae encima de la chapa (no en el hueco de un charco); así suben juntos en un desnivel
    if (encima.length) chapa = chapa.add(M.union(encima).intersect(M.extrude(cs.offset(-0.05), h + 2).translate([0, 0, H])));
    poner(tipoSuelo, chapa);
  }
  if (rejilla) {                                         // tuberías por debajo de la rejilla
    for (let t = 0, nt = entero(1, 2); t < nt; t++) {
      const r = entre(0.26, 0.32), d = entre(-Rt * 0.5, Rt * 0.5), a = g + (t ? 90 : 0) + entre(-8, 8);
      let tubo = M.cylinder(Rt * 2.2, r, r, 16, true).rotate([0, 90, a]).translate([Math.cos((a + 90) * Math.PI / 180) * d, Math.sin((a + 90) * Math.PI / 180) * d, H + r - 0.15]);
      if (c.zonaCS) tubo = tubo.intersect(M.extrude(c.zonaCS, 20).translate([0, 0, H - 5]));   // con dos suelos, solo en su lado
      if (!tubo.isEmpty()) poner('metal', tubo);
    }
  }
}

// ------------------------------------------------------------------
//  La flor de lis en relieve en el canto de la peana
// ------------------------------------------------------------------
// (con op.simbolo 'escudo', en vez de la flor va tu escudo: escudo.js)
function simboloCanto(c, ang) {
  const { M, H } = c;
  const alto = Math.min(3.4, H * 0.72), rMid = radioLateral(c, H / 2);
  const forma = c.op.simbolo === 'escudo' ? formaEscudo(c, alto, alto * 2.2) : florDeLis(c, alto);
  if (!forma) { c.avisos.push('escudo-falta'); return; }
  const b = forma.bounds(), z0 = (H - (b.max[1] - b.min[1])) / 2 - b.min[1];   // centrada en el canto
  const relieve = c.op.simbolo === 'escudo' ? relieveEscudo(c, alto, alto * 2.2, 0.15, 0.5).m : relieveFlor(c, forma, 0.6);
  const m = relieve.translate([0, z0, -0.15]).refineToLength(0.35);
  c.fuera.push(['letras', doblar(m, ang, (z) => radioLateral(c, z), rMid, c)]);
}

// ------------------------------------------------------------------
//  Elementos sueltos: losa con flor de lis, sello de cera, velas
// ------------------------------------------------------------------
// Pone un grupo de piezas (hechas alrededor de 0,0, con z = 0 a ras de suelo) en un hueco del
// borde, con un pie escondido que lo ancla a la peana. Devuelve false si no queda sitio.
// ("girarHacia", si hace falta: cuántos grados girar las piezas según dónde caigan)
function ponerJuntoAlBorde(c, piezas, forzar, girarHacia) {
  const { M, H, Rt } = c;
  const b = M.union(piezas.map(([, m]) => m)).boundingBox();
  const radio = Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1]) / 2;
  const dist = Math.max(0, Rt - radio - 0.3);
  // lo que levanta poco se puede pisar: puede ir donde la figura
  const lejos = c.nivelApoyo + b.max[2] > H + c.altoSuelo + 1 ? c.lejos(dist, radio * 0.9) : null;
  // si hay escalones, se busca un sitio que no quede a caballo entre dos alturas
  let ang = null, x, y;
  for (let intento = 0; intento < 12; intento++) {
    const n0 = c.ocupado.length, nuevo = c.tomarHueco(c.gradosDe(radio * 2, dist), 0, 360, forzar, lejos);
    if (nuevo === null) { if (ang === null) return false; break; }   // no hay más sitios: vale el último
    ang = nuevo;
    [x, y] = c.enBorde(ang, dist);
    if (!c.alt || intento === 11 || c.alturaPareja(x, y, radio)) break;
    if (c.ocupado.length > n0) c.ocupado.pop();          // ese hueco no vale: se suelta
  }
  [x, y] = c.enBorde(ang, dist);
  const z = c.nivelApoyo;
  if (girarHacia) piezas = piezas.map(([t, m]) => [t, m.rotate([0, 0, girarHacia(ang)])]);
  const colocadas = piezas.map(([tipo, m]) => [tipo, m.translate([x - (b.min[0] + b.max[0]) / 2, y - (b.min[1] + b.max[1]) / 2, z])]);
  // el pie va debajo de la pieza principal (la primera), no del centro del grupo
  const p = colocadas[0][1].boundingBox(), px = (p.min[0] + p.max[0]) / 2, py = (p.min[1] + p.max[1]) / 2;
  const rp = Math.min(0.7, Math.min(p.max[0] - p.min[0], p.max[1] - p.min[1]) * 0.25);
  colocadas.push([colocadas[0][0], M.cylinder(z - H + 0.3 + Math.min(0.6, (p.max[2] - z) * 0.5), rp, rp, 16).translate([px, py, H - 0.3])]);
  (c.sitiosOcupados ??= []).push([x, y, radio]);
  c.ponerJuntas(colocadas, [x, y]);
  return true;
}
const cuantos = (c, nivel) => Math.min(nivel, c.op.tamano <= 32 ? 1 : c.op.tamano <= 40 ? 2 : 3);

// Losa de piedra con la flor de lis en relieve (como las del suelo de un templo)
function pasoEmblema(c) {
  const { M, CS, N, mm } = c;
  for (let i = 0, n = cuantos(c, N.emblema); i < n; i++) {
    const L = Math.max(6, 0.42 * mm), alto = 0.55;
    const losa = M.extrude(CS.square([L, L], true).offset(-0.5, 'Round').offset(0.5, 'Round'), alto + 0.3, 0, 0, 0.93).translate([0, 0, -0.3]);
    const marco = M.extrude(CS.square([L - 0.7, L - 0.7], true).subtract(CS.square([L - 1.7, L - 1.7], true)), 0.25).translate([0, 0, alto - 0.05]);
    const fl = florDeLis(c, L * 0.66);
    const b = fl.bounds();
    const flor = relieveFlor(c, fl.translate([0, -(b.max[1] - b.min[1]) / 2]), 0.4).translate([0, 0, alto - 0.05]);
    const giro = entre(0, 360);
    if (!ponerJuntoAlBorde(c, [['lapida', M.union([losa, marco]).rotate([0, 0, giro])], ['adorno', flor.rotate([0, 0, giro])]], i === 0)) break;
  }
}

// Sello de cera con la flor de lis y dos o tres tiras de pergamino
function pasoSellos(c) {
  const { M, CS, N, mm } = c;
  for (let i = 0, n = cuantos(c, N.sello); i < n; i++) {
    const r = Math.max(1.4, 0.085 * mm), ancho = Math.max(0.9, 0.05 * mm), largo = Math.max(4.5, 0.3 * mm);
    const borde = [];
    for (let k = 0; k < 18; k++) { const a = k / 18 * Math.PI * 2, rr = r * entre(0.88, 1.1); borde.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const cera = M.extrude(new CS([borde]).offset(-0.2, 'Round').offset(0.2, 'Round'), 0.75, 0, 0, 0.85).translate([0, 0, -0.1]);
    const fl = florDeLis(c, r * 1.15), b = fl.bounds();
    const flor = relieveFlor(c, fl.translate([0, -(b.max[1] - b.min[1]) / 2]), 0.25).translate([0, 0, 0.6]);
    const tiras = [];
    for (let t = 0, nt = entero(2, 3); t < nt; t++) {
      const a = 200 + t * 45 + entre(-12, 12), l = largo * entre(0.8, 1.1);
      const cinta = new CS([[[0, -ancho / 2], [l, -ancho / 2], [l - ancho * 0.6, 0], [l, ancho / 2], [0, ancho / 2]]]);   // punta en V
      const fase = entre(0, 6);
      tiras.push(M.extrude(cinta, 0.35).refineToLength(0.4).warp(v => { v[1] += 0.25 * Math.sin(v[0] * 0.9 + fase); v[2] += 0.08 * Math.sin(v[0] * 1.3 + fase); })
        .rotate([0, 0, a]).translate([0, 0, -0.05]));
    }
    const giro = entre(0, 360);
    const piezas = [['sello', M.union([cera, flor]).rotate([0, 0, giro])], ['pergamino', M.union(tiras).rotate([0, 0, giro])]];
    if (!ponerJuntoAlBorde(c, piezas, i === 0)) break;
  }
}

// Velas: un grupo de 2 a 4, con chorretones de cera, sobre un charco de cera derretida
function pasoVelas(c) {
  const { M, CS, N, mm } = c;
  for (let i = 0, n = cuantos(c, N.velas); i < n; i++) {
    const cera = [], llamas = [], nv = entero(2, 4), sitios = [];
    for (let v = 0; v < nv; v++) {
      const r = Math.max(0.55, entre(0.03, 0.05) * mm), h = Math.max(2.5, entre(0.12, 0.38) * mm);
      const a = v / nv * Math.PI * 2 + entre(-0.3, 0.3), d = v ? Math.max(1.3, 0.07 * mm) : 0;
      const x = Math.cos(a) * d, y = Math.sin(a) * d;
      sitios.push([x, y, r]);
      cera.push(M.cylinder(h, r, r * 0.92, 20).translate([x, y, 0.1]));
      for (let k = 0, nk = entero(1, 3); k < nk; k++) {                       // chorretones
        const b = entre(0, Math.PI * 2), rr = entre(0.18, 0.26), baja = h * entre(0.3, 0.8);
        const px = x + Math.cos(b) * (r - rr * 0.4), py = y + Math.sin(b) * (r - rr * 0.4);
        cera.push(capsula(c, [px, py, h + 0.05], [px, py, h + 0.1 - baja], rr));
      }
      cera.push(M.cylinder(0.35, 0.12, 0.12, 6).translate([x, y, h + 0.05]));    // mecha
      llamas.push(M.sphere(0.38, 12).scale([1, 1, 2.1]).translate([x, y, h + 0.35 + 0.75]));
    }
    // charco de cera debajo
    const borde = [];
    for (let k = 0; k < 20; k++) {
      const a = k / 20 * Math.PI * 2;
      const rr = Math.max(...sitios.map(([x, y, r]) => Math.hypot(x, y) + r)) + entre(0.5, 1.1);
      borde.push([Math.cos(a) * rr, Math.sin(a) * rr]);
    }
    cera.push(M.extrude(new CS([borde]).offset(-0.3, 'Round').offset(0.3, 'Round'), 0.55, 0, 0, 0.9).translate([0, 0, -0.35]));
    if (!ponerJuntoAlBorde(c, [['cera', M.union(cera)], ['llama', M.union(llamas)]], i === 0)) break;
  }
}
