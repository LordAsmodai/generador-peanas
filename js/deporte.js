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

// Pelota: balón de puntas afiladas, con gajos, dos franjas claras, cordones y pinchos con su arandela
function pelota(c) {
  const { M, CS, mm } = c;
  const R = Math.max(2.8, 0.185 * mm);                              // medio largo; se dibuja con medio largo 1
  const radio = (x) => 0.6 * (1 - x * x) ** 0.72;                   // lo gordo que es a cada altura
  const balon = (g) => {
    const pts = [[0, -1 - g]];
    for (let i = 0; i <= 28; i++) { const x = -Math.cos(i / 28 * Math.PI) * 0.985; pts.push([radio(x) + g, x]); }
    pts.push([0, 1 + g]);
    return M.revolve(new CS([c.areaFirmada(pts) < 0 ? pts.reverse() : pts]), 56).rotate([0, 90, 0]);
  };
  const rodaja = (x, ancho) => M.cube([ancho, 3, 3], true).translate([x, 0, 0]);
  // los gajos: cuatro costuras hundidas de punta a punta
  const surcos = [45, 135].map(g => M.cube([3, 0.075, 3], true).rotate([g, 0, 0]));
  let cuero = balon(0).subtract(M.union(surcos).subtract(balon(-0.07)));
  // la tira de los cordones, arriba, con cinco puntadas gordas
  cuero = cuero.add(balon(0.045).intersect(M.cube([0.95, 0.2, 2], true).translate([0, 0, 1])));
  const claro = [-0.62, 0.62].map(x => balon(0.035).intersect(rodaja(x, 0.13)));
  for (let i = -2; i <= 2; i++) claro.push(balon(0.1).intersect(M.cube([0.095, 0.36, 2], true).translate([i * 0.19, 0, 1])));
  const pinchos = [];
  for (const x of [-0.36, 0.36, 0]) for (const v of x ? [20, 160, 215, 325, 270] : [0, 180, 238, 302]) {
    const a = v * Math.PI / 180, r = radio(x), n = [x * 0.7, Math.cos(a), Math.sin(a)], p = [x, Math.cos(a) * r, Math.sin(a) * r];
    pinchos.push(pincho(c, p, n, 0.3, 0.11), M.sphere(0.15, 14).scale([1, 1, 1]).translate(p.map((q, j) => q - n[j] * 0.08)));
  }
  // apoyada un poco de lado y con una punta algo levantada
  const g = [entre(-40, 40), entre(-12, 12), 0];
  return [['cuero', cuero], ['hueso', M.union(claro)], ['metal', M.union(pinchos)]].map(([t, m]) => [t, m.rotate(g).scale([R, R, R])]);
}

// Guante: boca abajo y con los dedos medio cerrados, con placa en el dorso, nudillos con pinchos,
// correa con hebilla y el puño abierto (se ve el hueco)
function guante(c) {
  const { M, mm } = c;
  const u = Math.max(7, 0.44 * mm) / 26;                            // el diseño mide unas 26 unidades de largo
  const s = (x, y, z, r) => M.sphere(r, 16).translate([x, y, z]);
  const cuero = [M.hull([s(-3.2, 0, 2.2, 2.1), s(3.2, 0, 2.2, 2.1), s(-4, 8, 2.3, 1.9), s(4, 8, 2.3, 1.9), s(0, 5, 3.2, 2)])];
  const metal = [], zurdo = azar() < 0.5;
  // dedos: tres tramos que suben un poco en el nudillo y bajan hasta tocar el suelo
  for (const [x, largo, abre] of [[-4.3, 6.6, -13], [-1.45, 8, -4], [1.45, 8.2, 4], [4.3, 7, 12]]) {
    const a = abre * Math.PI / 180, en = (d, z) => [x + Math.sin(a) * d, 8.2 + Math.cos(a) * d, z];
    const pts = [en(0, 2.6), en(largo * 0.42, 3.3), en(largo * 0.78, 2.5), en(largo, 1)];
    cuero.push(tuboPor(c, pts, 1.45, 1.2));
    metal.push(pincho(c, [pts[0][0], 8.4, 3.7], [abre * 0.02, 0.25, 1], 1.7, 0.95));          // nudillo
    for (const i of [1, 2]) metal.push(s(pts[i][0], pts[i][1], pts[i][2] + 0.75, 1.05));       // plaquitas de los dedos
  }
  cuero.push(tuboPor(c, [[3.6, 1.6, 2.2], [6.6, 3.6, 2.2], [8.1, 6.4, 1.8], [8, 8.4, 1.3]], 1.75, 1.25));   // pulgar
  // placa del dorso, siguiendo la forma de la mano
  metal.push(M.hull([s(-2.2, 1.6, 3.6, 1.2), s(2.2, 1.6, 3.6, 1.2), s(-2.7, 6, 3.7, 1.1), s(2.7, 6, 3.7, 1.1), s(0, 4, 4.5, 1.1)]));
  // puño abierto, más ancho hacia el final, con reborde
  const cono = (l, r0, r1) => M.cylinder(l, r0, r1, 36).rotate([90, 0, 0]).scale([1, 1, 0.62]);
  const fuera = cono(7.5, 4.3, 6.2).add(cono(1.2, 6.7, 6.9).translate([0, -6.6, 0]));
  cuero.push(fuera.subtract(cono(6, 3, 5.1).translate([0, -2.4, 0])).translate([0, 0.6, 2.6]));
  // correa con hebilla
  metal.push(cono(1.5, 4.95, 5.25).subtract(cono(9, 3.4, 5.2).translate([0, 2, 0])).translate([0, -1.4, 2.6]), M.cube([2.4, 2.4, 1.1], true).subtract(M.cube([1.1, 1.1, 3], true)).translate([0, -2.1, 5.9]));
  const suelo = M.cube([60, 60, 20], true).translate([0, 0, 10.2]);  // plano por debajo: apoya bien
  const res = [['cuero', M.union(cuero)], ['metal', M.union(metal)]].map(([t, m]) => { m = m.intersect(suelo).scale([u, u, u]); return [t, zurdo ? m.mirror([1, 0, 0]) : m]; });
  res.vacio = true;
  return res;
}

// Paso del generador: cada objeto en un hueco del borde, en el suelo
// (los cascos y las hombreras, con un modelo por equipo, están en cascos.js y hombreras.js; las trampas,
// en trampas.js, y las cosas del partido, en partido.js). Lo que devuelven puede llevar: vacio = se sujeta por su borde, sin pie en el centro;
// mira = la cara (-y) hacia fuera de la peana; asta = se coloca por su palo, que está en el 0,0
const OBJETOS_DEPORTE = { pelota, casco, guante, hombrera, bomba, motosierra, puno, cepo,
  bota, jarra, botiquin, silbato, banderin, trofeo };
function pasoDeporte(c) {
  const { N, H, Rt, op } = c;
  c.sitiosOcupados ??= [];
  const maximo = op.tamano <= 32 ? 1 : op.tamano <= 40 ? 2 : 3;   // son grandes: pocos en peanas pequeñas
  for (const [nombre, hacer] of Object.entries(OBJETOS_DEPORTE)) {
    for (let i = 0, n = Math.min(N[nombre], maximo); i < n; i++) {
      let giro = entre(0, 360);
      const hechas = hacer(c), girar = () => hechas.map(([tipo, m]) => [tipo, m.rotate([0, 0, giro])]);
      let piezas = girar();
      // todas las piezas del objeto se bajan juntas hasta apoyarlo en el suelo
      let b = c.M.union(piezas.map(([, m]) => m)).boundingBox();
      const radio = hechas.asta || Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1]) / 2;
      const dist = Math.max(0, Rt - radio - (hechas.asta ? 0.8 : 0.3));
      const ang = c.tomarHueco(c.gradosDe(radio * 2, dist), 0, 360, i === 0);
      if (ang === null) break;
      const [x, y] = c.enBorde(ang, dist);
      if (hechas.mira) {                                               // que se le vea la cara desde fuera
        giro = ang + 90 + entre(-40, 40); piezas = girar();
        b = c.M.union(piezas.map(([, m]) => m)).boundingBox();
      }
      if (hechas.asta) { giro = ang + (azar() < 0.5 ? 125 : -125); piezas = girar(); }   // la tela, siguiendo el borde hacia dentro
      // la base, un poco por debajo de lo alto del suelo (así queda pegado sin enterrarse)
      const mover = hechas.asta ? [x, y, c.nivelApoyo - b.min[2]]
        : [x - (b.min[0] + b.max[0]) / 2, y - (b.min[1] + b.max[1]) / 2, c.nivelApoyo - b.min[2]];
      c.sitiosOcupados.push([x, y, radio]);
      const colocadas = piezas.map(([tipo, m]) => [tipo, m.translate(mover)]);
      // un "pie" escondido debajo, del centro del objeto hasta dentro de la peana: así queda
      // pegado aunque caiga sobre una junta entre losas y solo la toque de refilón
      // si cae a caballo de un desnivel, el apoyo baja además lo que suba el objeto: llega siempre a la peana
      const baja = c.alt && !c.alturaPareja(x, y, radio) ? c.alt(x, y) || 0 : 0;
      if (hechas.vacio) {
        // está vacío o tiene agujeros: lo que toca el suelo baja recto hasta dentro de la peana
        const z = c.nivelApoyo + 0.35, huella = c.M.union(colocadas.map(([, m]) => m)).slice(z);
        colocadas.push([colocadas[colocadas.length > 1 && hechas.mira ? 1 : 0][0], c.M.extrude(huella, z - H + 0.3 + baja).translate([0, 0, H - 0.3 - baja])]);
        // y las matas del césped que quedarían debajo, fuera: se verían dentro
        c.grupos.hierba = (c.grupos.hierba || []).filter(m => {
          const q = m.boundingBox();
          return Math.hypot((q.min[0] + q.max[0]) / 2 - x, (q.min[1] + q.max[1]) / 2 - y) > radio * 0.8;
        });
      } else {
        const zTope = c.nivelApoyo + (hechas.asta ? 0.5 : (b.max[2] - b.min[2]) * 0.45), rp = Math.min(0.7, radio * 0.3);   // (el del banderín queda dentro del asta y su pie)
        colocadas.push([colocadas[0][0], c.M.cylinder(zTope - H + 0.3 + baja, rp, rp, 16).translate([x, y, H - 0.3 - baja])]);
      }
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
  if (c.destrozos?.borraLinea) cs = cs.subtract(c.destrozos.borraLinea);   // el cráter se lleva la pintura
  if (cs.isEmpty()) return;
  c.distLinea = dist; c.anchoLinea = gruesa; c.altoLinea = zTop;
  c.ponerFijo('linea', M.extrude(cs, zTop + E).translate([0, 0, H - E]));
}
