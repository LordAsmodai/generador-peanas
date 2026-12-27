// =====================================================================
//  Destrozos del campo: cráteres, surcos de placaje y huellas de botas con
//  tacos. No son piezas: cambian la altura del suelo (césped, nieve o roca,
//  que son una capa continua) y dejan a la vista la tierra de debajo.
//  Nunca bajan de la peana: ni tocan el imán ni el hueco de abajo.
//  pasoDestrozos prepara c.destrozos y pasoSuelo lo usa al hacer la capa:
//    altura(x, y, g) = alto que queda donde el suelo tenía alto g
//    barro, hondo = [figuras planas donde asoma la tierra, y lo más hundido, que se pinta más oscuro]; en(x, y) = ¿pisado?
// =====================================================================
const SUELOS_BLANDOS = ['cesped', 'nieve', 'roca'];

function pasoDestrozos(c) {
  const { M, CS, op, N, H, Rt, mm, semR } = c;
  const deMarca = (t) => (op.marcas || []).filter(m => m.tipo === t).map(m => sitioMarca(c, m));
  const pedidos = { crater: deMarca('crater'), surcos: deMarca('surcos'), huellas: deMarca('huellas') };
  if (!N.crater && !N.surcos && !N.huellas && !Object.values(pedidos).some(l => l.length)) return;
  const suelos = [op.suelo, ...(op.zona && op.zona !== 'no' ? [op.suelo2] : [])];
  if (!suelos.some(s => SUELOS_BLANDOS.includes(s))) { c.avisos.push('destrozos-suelo'); return; }

  const D = c.destrozos = { lista: [], barro: [], hondo: [], borraLinea: null };
  const suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const FONDO = 0.1;                                       // lo más hondo queda a 0,1 mm sobre la peana
  const llano = (x, y, r) => !c.alt || (!c.alt(x, y) && c.alturaPareja(x, y, r));   // no encima de un escalón
  const pisado = (x, y) => D.lista.some(d => d.en(x, y));
  const figura = (pts) => new CS([c.areaFirmada(pts) < 0 ? pts.slice().reverse() : pts]);

  // --- Cráter: hoyo irregular con el borde levantado y terrones alrededor
  const crater = (cx, cy, rc) => {
    const s = semR + 401 + D.lista.length * 17;
    const radio = (t) => rc * (1 + 0.2 * ruido(Math.cos(t) * 1.6, Math.sin(t) * 1.6, 1, s) + 0.05 * Math.sin(t * 9 + s));
    const tDe = (x, y) => Math.hypot(x - cx, y - cy) / radio(Math.atan2(y - cy, x - cx));
    D.lista.push({
      en: (x, y) => tDe(x, y) < 1.3,
      altura: (x, y, g) => {
        const t = tDe(x, y);
        if (t >= 1.6) return g;
        const borde = g + 0.65 + 0.12 * ruido(x * 1.6, y * 1.6, 2, s);
        if (t >= 1) return g + (borde - g) * (1 - suave((t - 1) / 0.6));
        return FONDO + (borde - FONDO) * suave((t - 0.3) / 0.7) + 0.08 * (1 - t) * (1 + ruido(x * 2, y * 2, 3, s));
      },
    });
    const contorno = (f) => figura([...Array(48)].map((_, i) => { const t = i / 48 * Math.PI * 2, r = radio(t) * f * (1 + 0.07 * Math.sin(t * 13 + s)); return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; }));
    D.barro.push(contorno(1.17)); D.hondo.push(contorno(0.68));
    D.borraLinea = D.borraLinea ? D.borraLinea.add(contorno(1.05)) : contorno(1.05);
    for (let i = 0; i < 9; i++) {
      const t = entre(0, Math.PI * 2), d = radio(t) * entre(1.15, 1.8), r = entre(0.35, 0.7), x = cx + Math.cos(t) * d, y = cy + Math.sin(t) * d;
      if (c.fueraDe(x, y, -r) || !llano(x, y, r)) continue;
      c.ponerFijo('barro', M.hull([M.sphere(r, 7).rotate([entre(0, 90), entre(0, 90), 0]).translate([x, y, H + 0.75]), M.cylinder(0.3, r * 0.8, r * 0.8, 7).translate([x, y, H - 0.2])]));
    }
    (c.sitiosOcupados ??= []).push([cx, cy, rc * 1.2]);
  };

  // --- Surcos: tres arañazos en paralelo, algo curvos, con la tierra amontonada al final
  const surco = (cx, cy, giro) => {
    const L = 0.6 * mm, sep = 0.085 * mm, w = Math.max(0.5, 0.032 * mm), cg = Math.cos(giro), sg = Math.sin(giro), curva = entre(-1, 1) * 0.09 / mm * 10;
    const rayas = [-1, 0, 1].map(j => ({ v: j * sep, u0: -L / 2 + entre(0, 0.25) * L, u1: L / 2 - (j ? entre(0, 0.12) * L : 0) }));
    const local = (x, y) => { const dx = x - cx, dy = y - cy, u = dx * cg + dy * sg; return [u, -dx * sg + dy * cg - curva * u * u * 0.35]; };
    const mundo = (u, v) => { v += curva * u * u * 0.35; return [cx + u * cg - v * sg, cy + u * sg + v * cg]; };
    const dist = (u, v, r) => Math.hypot(v - r.v, u < r.u0 ? u - r.u0 : u > r.u1 ? u - r.u1 : 0) / w;
    D.lista.push({
      en: (x, y) => { const [u, v] = local(x, y); return Math.abs(u) < L / 2 + 1 && Math.abs(v) < sep + w * 1.8; },
      altura: (x, y, g) => {
        const [u, v] = local(x, y);
        if (Math.abs(u) > L / 2 + 3 || Math.abs(v) > sep + 3) return g;
        const monton = 0.75 * Math.exp(-(((u - L / 2 - 0.5) / 0.8) ** 2) - (v / (sep * 1.15)) ** 2) * (1 + 0.3 * ruido(x * 2, y * 2, 4, semR + 9));
        let z = g + monton;
        const t = Math.min(...rayas.map(r => dist(u, v, r)));
        if (t < 1) return FONDO + (z - FONDO) * suave((t - 0.25) / 0.75);
        return z + 0.2 * Math.exp(-(((t - 1.35) / 0.35) ** 2));      // reborde levantado
      },
    });
    const cinta = (r, a) => figura([...[...Array(13)].map((_, i) => mundo(r.u0 - a * 0.7 + (r.u1 - r.u0 + a * 1.4) * i / 12, r.v - a * (i % 12 ? 1 : 0.4))),
      ...[...Array(13)].map((_, i) => mundo(r.u1 + a * 0.7 - (r.u1 - r.u0 + a * 1.4) * i / 12, r.v + a * (i % 12 ? 1 : 0.4)))]);
    const rayasCS = CS.union(rayas.map(r => cinta(r, w * 1.2)));
    const montonCS = figura([...Array(20)].map((_, i) => { const t = i / 20 * Math.PI * 2; return mundo(L / 2 + 0.5 + Math.cos(t) * 1.1, Math.sin(t) * sep * 1.35 * (1 + 0.1 * Math.sin(t * 7))); }));
    D.barro.push(rayasCS.add(montonCS)); D.hondo.push(...rayas.map(r => cinta(r, w * 0.5)));
    D.borraLinea = D.borraLinea ? D.borraLinea.add(rayasCS) : rayasCS;
  };

  // --- Huellas: suela y tacón hundidos, con los agujeros de los tacos más hondos
  const largo = Math.max(4.6, 0.33 * mm), esc = largo / 9.4;    // la suela se dibuja con 9,4 unidades de largo
  const TACOS = [[-3, -0.75], [-3, 0.75], [0.7, -1], [0.7, 1], [2.5, -1.05], [2.5, 1.05], [3.9, 0]];
  const capsula = (u, v, a, b, r0, r1) => { const t = Math.max(0, Math.min(1, (u - a) / (b - a))); return Math.hypot(u - a - (b - a) * t, v) - (r0 + (r1 - r0) * t); };
  const huella = (cx, cy, giro, lado) => {
    const cg = Math.cos(giro), sg = Math.sin(giro);
    const local = (x, y) => { const dx = (x - cx) / esc, dy = (y - cy) / esc; return [dx * cg + dy * sg, (-dx * sg + dy * cg) * lado]; };
    D.lista.push({
      en: (x, y) => Math.hypot(x - cx, y - cy) < largo * 0.5,
      altura: (x, y, g) => {
        if (Math.hypot(x - cx, y - cy) > largo) return g;
        const [u, v] = local(x, y);
        const d = Math.min(capsula(u, v, -2.9, -2.5, 1.7, 1.7), capsula(u, v, 0.4, 3, 1.75, 2)) * esc;
        const suelaZ = Math.max(0.28, g - 0.4);
        if (d >= 0) return g + 0.16 * Math.exp(-(((d - 0.25) / 0.25) ** 2));
        const z = g + (suelaZ - g) * suave(-d / 0.3);
        const t = Math.min(...TACOS.map(([a, b]) => Math.hypot(u - a, v - b))) * esc;
        return z - (z - Math.max(FONDO, suelaZ - 0.3)) * (1 - suave((t - 0.2) / 0.28));
      },
    });
    if (op.suelo !== 'nieve') {
      const mundo = (cs) => cs.scale([esc, esc * lado]).rotate(giro * 180 / Math.PI).translate([cx, cy]);
      D.barro.push(mundo(CS.circle(1.6, 24).translate([-2.7, 0])), mundo(CS.hull([CS.circle(1.65, 24).translate([0.4, 0]), CS.circle(1.9, 24).translate([3, 0])])));
    }
  };
  // un rastro: pasos en línea, izquierda y derecha; "n" pasos centrados en el punto
  const rastro = (cx, cy, giro, n) => {
    const paso = largo * 1.22, sep = largo * 0.29;
    let lado = azar() < 0.5 ? 1 : -1;
    for (let i = 0; i < n; i++, lado = -lado) {
      const u = (i - (n - 1) / 2) * paso, x = cx + Math.cos(giro) * u - Math.sin(giro) * sep * lado, y = cy + Math.sin(giro) * u + Math.cos(giro) * sep * lado;
      const g = giro + entre(-0.12, 0.12) + lado * 0.1;
      if (c.fueraDe(x, y, -largo * 0.15) || !llano(x, y, largo * 0.5) || pisado(x, y)) continue;
      huella(x, y, g, lado);
    }
  };

  // --- Dónde va cada cosa: primero lo marcado y luego lo que toque al azar
  const rCrater = (n) => Math.min(c.Req * 0.42, Math.max(2.4, 0.15 * mm) * (0.75 + 0.3 * n));
  for (const s of pedidos.crater) crater(s.x, s.y, rCrater(2));
  if (N.crater) {
    const rc = rCrater(N.crater), dist = Math.max(0, Rt - rc * 1.35);
    for (let i = 0; i < 14; i++) {
      const ang = c.tomarHueco(c.gradosDe(rc * 2.2, dist), 0, 360);
      if (ang === null) break;
      const [x, y] = c.enBorde(ang, dist);
      if (llano(x, y, rc * 1.3)) { crater(x, y, rc); break; }
      c.ocupado.pop();                                      // ahí hay un escalón: se suelta el hueco
    }
  }
  for (const s of pedidos.surcos) surco(s.x, s.y, entre(0, Math.PI * 2));
  for (let i = 0; i < N.surcos; i++) for (let j = 0; j < 14; j++) {
    const ang = entre(0, 360), [x, y] = c.enBorde(ang, Rt * entre(0.35, 0.62)), g = ang * Math.PI / 180 + Math.PI / 2 + entre(-0.7, 0.7);
    const puntos = [-0.5, -0.25, 0, 0.25, 0.5].map(t => [x + Math.cos(g) * t * 0.7 * mm, y + Math.sin(g) * t * 0.7 * mm]);
    if (puntos.every(([a, b]) => llano(a, b, 1.6) && !pisado(a, b))) {
      surco(x, y, g);
      if (op.tamano >= 40) c.ocupado.push([ang, 45]);        // que no le caiga un objeto encima (si hay sitio)
      break;
    }
  }
  for (const s of pedidos.huellas) rastro(s.x, s.y, entre(0, Math.PI * 2), 2);
  for (let i = 0; i < (N.huellas > 2 ? 2 : N.huellas ? 1 : 0); i++) {
    const g = entre(0, Math.PI * 2), d = c.Req * entre(0.05, 0.4) * (i ? -1 : 1);
    rastro(-Math.sin(g) * d, Math.cos(g) * d, g, N.huellas === 1 ? 3 : 24);
  }

  if (!D.lista.length) { c.destrozos = null; return; }
  D.en = pisado;
  D.altura = (x, y, g) => { let z = g; for (const d of D.lista) z = d.altura(x, y, z); return Math.max(0.06, z); };
}
