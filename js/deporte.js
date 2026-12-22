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
      const mover = [x - (b.min[0] + b.max[0]) / 2, y - (b.min[1] + b.max[1]) / 2, c.nivelApoyo - b.min[2]];
      c.sitiosOcupados.push([x, y, radio]);
      const colocadas = piezas.map(([tipo, m]) => [tipo, m.translate(mover)]);
      // un "pie" escondido debajo, del centro del objeto hasta dentro de la peana: así queda
      // pegado aunque caiga sobre una junta entre losas y solo la toque de refilón
      const zTope = c.nivelApoyo + (b.max[2] - b.min[2]) * 0.45;
      colocadas.push([colocadas[0][0], c.M.cylinder(zTope - H + 0.3, Math.min(0.7, radio * 0.3), Math.min(0.7, radio * 0.3), 16).translate([x, y, H - 0.3])]);
      c.ponerJuntas(colocadas, [x, y]);
    }
  }
}

// Poste de la zona de anotación: una columna naranja de esquinas suaves. Si hay raya de la zona
// de anotación, va de pie sobre ella, cerca del borde
function pasoPoste(c) {
  const { M, CS, N, mm } = c;
  for (let i = 0, n = Math.min(N.poste, 1 + (c.op.tamano >= 50)); i < n; i++) {
    const w = Math.max(1.8, 0.1 * mm), alto = Math.max(5, 0.42 * mm);
    const poste = M.extrude(CS.square([w, w], true).offset(-0.3, 'Round').offset(0.3, 'Round'), alto, 0, 0, 0.94)
      .translate([0, 0, -0.3]).rotate([0, 0, entre(0, 90)]);
    if (i === 0 && c.puntoPoste) {
      const [px, py] = c.puntoPoste, z = c.nivelApoyo;
      const pie = M.cylinder(z - c.H + 0.6, w * 0.4, w * 0.4, 16).translate([px, py, c.H - 0.3]);
      c.ponerJuntas([['poste', poste.translate([px, py, z]).add(pie)]], [px, py]);
      continue;
    }
    if (!ponerJuntoAlBorde(c, [['poste', poste]], i === 0)) break;
  }
}

// Dientes: unos cuantos dientes saltados encima de una mancha de sangre (humor de fútbol de fantasía)
function pasoDientes(c) {
  const { M, CS, N } = c;
  const encima = c.altoSuelo - (c.nivelApoyo - c.H) + 0.1;     // la mancha asoma justo por encima del suelo
  for (let i = 0, n = cuantos(c, N.dientes); i < n; i++) {
    const borde = [];
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, rr = entre(1.3, 2.3); borde.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const sangre = M.extrude(new CS([borde]).offset(-0.4, 'Round').offset(0.4, 'Round'), encima + 0.2).translate([0, 0, -0.2]);
    const dientes = [];
    for (let k = 0, nk = entero(3, 5); k < nk; k++) {
      const s = entre(0.6, 0.85), a = entre(0, Math.PI * 2), d = entre(0, 1.6);
      // muela: la corona redondeada y dos raíces que se estrechan
      const muela = M.hull([M.sphere(s * 0.55, 12).scale([1, 0.85, 0.7]).translate([0, 0, s * 0.35]),
                            M.cube([s * 0.95, s * 0.8, s * 0.3], true).translate([0, 0, s * 0.15])])
        .add(M.cylinder(s * 0.7, s * 0.22, s * 0.08, 8).rotate([180, 0, 0]).translate([-s * 0.22, 0, s * 0.05]))
        .add(M.cylinder(s * 0.7, s * 0.22, s * 0.08, 8).rotate([180, 0, 0]).translate([s * 0.22, 0, s * 0.05]));
      const tumbada = azar() < 0.6;
      dientes.push((tumbada ? muela.rotate([entre(70, 110), 0, 0]).translate([0, 0, s * 0.3]) : muela.translate([0, 0, s * 0.6]))
        .rotate([0, 0, entre(0, 360)]).translate([Math.cos(a) * d, Math.sin(a) * d, encima - 0.1]));
    }
    if (!ponerJuntoAlBorde(c, [['sangre', sangre], ['hueso', M.union(dientes)]], i === 0)) break;
  }
}


// Marcas del campo de Blood Bowl pintadas en el suelo. El campo es como un tablero de ajedrez de
// casillas de 34 × 34 mm, recto respecto a la peana:
//  - op.lineas: 'cruces' (una cruz blanca en cada esquina de casilla) o 'cuadricula' (todas las rayas)
//  - op.lineaCampo: una de las líneas grandes, siempre en el borde de una casilla:
//    'banda' (borde del campo: fuera no hay casillas), 'centro' (centro del campo, la línea de melé),
//    'zona' (la que separa la zona ancha) o 'anotacion' (la de la zona de anotación, con el poste)
//  - una marca "lineaV" / "lineaH" (Marcar sitio) dice por dónde pasa la línea, y de qué lado a cuál
//  - op.cuadros: en el césped, las casillas alternas segadas un poco más altas (c.cuadro, para suelo.js)
// Va antes del suelo: c.distLinea le dice al césped dónde allanarse para que las rayas se vean
function pasoLineas(c) {
  const { M, op, H, E, Rt, mm } = c;
  const marcas = op.lineas === 'cruces' || op.lineas === 'cuadricula' ? op.lineas : '';
  const ml = (op.marcas || []).find(m => m.tipo === 'lineaV' || m.tipo === 'lineaH');
  let linea = ['banda', 'centro', 'zona', 'anotacion'].includes(op.lineaCampo) ? op.lineaCampo : '';
  if (ml && !linea && !marcas) linea = 'centro';        // se marcó una línea: al menos esa sale
  const cuadros = op.cuadros && op.suelo === 'cesped';
  if (!marcas && !linea && !cuadros) return;
  // como en el tablero: líneas finas y cruces de 3 mm de punta a punta; las cruces que caen en una línea
  // asoman a los dos lados (así se ve que todo va en la misma cuadrícula)
  const S = 34, gruesa = 1.2, fina = 0.7, brazo = 1.5, wCruz = 0.6;
  const capa = ['cesped', 'roca', 'nieve'].includes(op.suelo);
  const zTop = capa ? 0.68 : c.altoSuelo + 0.05;               // alto de las rayas sobre la peana
  // una esquina de casilla cae dentro de la peana, a un lado de la figura (o en la marca); las demás, cada 34 mm
  let px, py, vertical;
  if (ml) { const st = sitioMarca(c, ml); px = st.x; py = st.y; vertical = ml.tipo === 'lineaV'; }
  else [px, py] = c.enBorde(entre(0, 360), c.Req * entre(0.35, 0.55));
  // si en la peana cabe una casilla entera, muchas veces se pone entera (se ven sus cuatro cruces formando
  // el cuadrado), movida un poco al azar; si no, la esquina va en cualquier sitio: cada diseño, distinto
  const cabeCasilla = (cx, cy) => [[-1, -1], [1, -1], [-1, 1], [1, 1]].every(([a, b]) => !c.fueraDe(cx + a * S / 2, cy + b * S / 2, -(brazo + 0.6)));
  if (!ml && cabeCasilla(0, 0) && azar() < 0.6) {
    let cx = 0, cy = 0;
    for (let i = 0; i < 12; i++) {
      const jx = entre(-1, 1) * c.tx * 0.3, jy = entre(-1, 1) * c.ty * 0.3;
      if (cabeCasilla(jx, jy)) { cx = jx; cy = jy; break; }
    }
    px = cx - S / 2; py = cy - S / 2;
  }
  const xs = [], ys = [];
  for (let i = -6; i <= 6; i++) {
    if (Math.abs(px + i * S) < c.tx + 3) xs.push(px + i * S);
    if (Math.abs(py + i * S) < c.ty + 3) ys.push(py + i * S);
  }
  // la línea grande va por una de las rayas de la cuadrícula: de arriba abajo (x fija) o de lado a lado
  // (y fija). Con marca, por la de la marca; si no, por cualquiera de las que cruzan la peana
  if (!ml) vertical = azar() < 0.5;
  let pos = vertical ? px : py;
  if (!ml) {
    const lim = (vertical ? c.tx : c.ty) - 3, sirven = (vertical ? xs : ys).filter(v => Math.abs(v) < lim);
    if (sirven.length) pos = sirven[Math.floor(azar() * sirven.length)];
  }
  const fuera = Math.sign(pos) || 1;
  // con línea de banda, más allá de la línea ya no es campo: ahí no hay casillas
  const enCampo = (x, y) => linea !== 'banda' || ((vertical ? x : y) - pos) * fuera < -0.5;
  if (cuadros) c.cuadro = (x, y) => {
    // césped segado a cuadros, como un tablero: las casillas "pares" un poco más altas, y en cada una
    // las franjas del corte van en una dirección (se nota al pincel seco)
    if (!enCampo(x, y)) return 0;
    const u = (x - px) / S, v = (y - py) / S, i = Math.floor(u), j = Math.floor(v);
    const borde = Math.min(u - i, i + 1 - u, v - j, j + 1 - v) * S;   // mm hasta el borde de la casilla
    const par = (i + j) & 1, t = Math.min(1, borde / 0.6);
    return t * (par ? 0.22 : 0) + 0.035 * Math.sin((par ? x : y) * 2.2);
  };
  const tramos = [], L = Rt * 2.2;                              // [x1, y1, x2, y2, ancho]
  if (marcas === 'cuadricula') {
    for (const x of xs) if (linea !== 'banda' || (x - pos) * fuera < -0.5)
      tramos.push([x, -L, x, linea === 'banda' && !vertical ? pos : L, fina]);
    for (const y of ys) if (linea !== 'banda' || (y - pos) * fuera < -0.5)
      tramos.push([-L, y, linea === 'banda' && vertical ? pos : L, y, fina]);
    // con banda, las rayas que la cruzan se cortan en ella
    if (linea === 'banda') for (const t of tramos) {
      if (vertical) { if (fuera > 0) t[2] = Math.min(t[2], pos); else t[0] = Math.max(t[0], pos); }
      else { if (fuera > 0) t[3] = Math.min(t[3], pos); else t[1] = Math.max(t[1], pos); }
    }
  } else if (marcas === 'cruces') {
    for (const x of xs) for (const y of ys) {
      if (c.fueraDe(x, y, -brazo) || !enCampo(x, y)) continue;
      tramos.push([x - brazo, y, x + brazo, y, wCruz], [x, y - brazo, x, y + brazo, wCruz]);
    }
  }
  if (linea) {
    const w = linea === 'zona' ? 0.9 : gruesa;
    tramos.push(vertical ? [pos, -L, pos, L, w] : [-L, pos, L, pos, w]);
    // el poste de la zona de anotación va de pie sobre su línea, cerca del borde
    if (linea === 'anotacion') {
      const s = (vertical ? c.ty : c.tx) * 0.62 * (azar() < 0.5 ? -1 : 1);
      c.puntoPoste = vertical ? [pos, s] : [s, pos];
    }
  }
  if (!tramos.length) return;
  // la figura plana y la distancia a la raya más cercana
  const { CS } = c;
  let cs = null;
  for (const [x1, y1, x2, y2, an] of tramos) {
    const l = Math.hypot(x2 - x1, y2 - y1);
    if (l < 0.01) continue;
    const g = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const r = CS.square([l, an]).translate([0, -an / 2]).rotate(g).translate([x1, y1]);
    cs = cs ? cs.add(r) : r;
  }
  if (!cs) return;
  const dist = (x, y) => {
    let m = 1e9;
    for (const [x1, y1, x2, y2, an] of tramos) {
      const ex = x2 - x1, ey = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * ex + (y - y1) * ey) / ((ex * ex + ey * ey) || 1)));
      m = Math.min(m, Math.hypot(x - x1 - ex * t, y - y1 - ey * t) - an / 2);
    }
    return m + gruesa / 2;                                      // (como si todas fueran de ancho "gruesa")
  };
  cs = cs.intersect(c.contorno(0.5, 128));
  if (c.hueco) cs = cs.subtract(c.hueco);
  if (cs.isEmpty()) return;
  c.distLinea = dist; c.anchoLinea = gruesa; c.altoLinea = zTop;
  c.ponerFijo('linea', M.extrude(cs, zTop + E).translate([0, 0, H - E]));
}
