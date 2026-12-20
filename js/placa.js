// =====================================================================
//  Placas con nombre
//  - "canto":   letras en relieve en el lateral de la peana
//  - "pegada":  placa curva unida al borde de la peana (una sola pieza)
//  - "suelta":  solo la placa, para imprimirla aparte y pegarla
//  Las piezas se hacen planas (x a lo largo, y hacia arriba, z hacia fuera)
//  y luego se doblan sobre el borde de la peana.
// =====================================================================
const fuentesListas = {};
function fuentePlaca(nombre) {
  return fuentesListas[nombre] ??= new FuenteTHREE(FUENTES_PLACA[nombre] || FUENTES_PLACA.sans);
}

// Texto como figura plana: centrado en x, de y = 0 a y = alto (contando tildes y colas).
// Si no cabe en "anchoMax", se estrecha (y como mucho se encoge un poco).
function textoPlano(c, texto, alto, letra, anchoMax) {
  const { CS } = c;
  const formas = fuentePlaca(letra).generateShapes(texto, 10);
  let cs = null;
  // Cada letra: contorno de fuera menos sus agujeros. Se ponen todos en sentido antihorario,
  // porque las fuentes vienen al revés y la librería los daría por vacíos.
  const plano = (p) => { const q = p.map(v => [v.x, v.y]); return THREE.ShapeUtils.isClockWise(p) ? q.reverse() : q; };
  for (const f of formas) {
    const { shape, holes } = f.extractPoints(5);
    let parte = new CS([plano(shape)]);
    for (const h of holes) parte = parte.subtract(new CS([plano(h)]));
    cs = cs ? cs.add(parte) : parte;
  }
  if (!cs || cs.isEmpty()) return null;
  // Se mide el texto (con tildes y colas de g, p...) y se escala para que quepa justo en "alto"
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const p of cs.toPolygons()) for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const e = alto / (y1 - y0);
  let ancho = (x1 - x0) * e, sy = 1, sx = 1;
  if (anchoMax && ancho > anchoMax) {                  // si no cabe a lo ancho: se estrecha, y como mucho baja un 20 % de alto
    sx = anchoMax / ancho;
    sy = Math.max(sx, 0.8);
    ancho = anchoMax;
  }
  cs = cs.translate([-(x0 + x1) / 2, -y0]).scale([e * sx, e * sy]);
  return { cs, ancho, alto: alto * sy };
}

// Dobla una pieza plana sobre el borde: x → ángulo, z → hacia fuera, y → altura
function doblar(m, angC, radioEn, rRef) {
  const a0 = angC * Math.PI / 180;
  return m.warp(v => {
    const th = a0 + v[0] / rRef, r = radioEn(v[1]) + v[2], z = v[1];
    v[0] = r * Math.cos(th); v[1] = r * Math.sin(th); v[2] = z;
  });
}

// Radio del lateral de la peana a una altura z (es un cono: más ancha abajo)
const radioLateral = (c, z) => c.Rb - (c.Rb - c.Rt) * z / c.H;

// Ángulo donde va la placa: delante (hacia quien mira) o detrás
const anguloPlaca = (op) => op.ladoPlaca === 'detras' ? 90 : 270;

// ------------------------------------------------------------------
//  Letras en el canto de la peana
// ------------------------------------------------------------------
function letrasCanto(c) {
  const { M, op, H } = c;
  const alto = Math.min(3.2, H * 0.62), z0 = (H - alto) / 2;
  const rMid = radioLateral(c, z0 + alto / 2);
  const t = textoPlano(c, op.nombre, alto, op.letra, Math.PI * rMid * 0.85);
  if (!t) return;
  const letras = M.extrude(t.cs, 0.6).translate([0, z0 + (alto - t.alto) / 2, -0.15]).refineToLength(0.35);
  c.fuera.push(['letras', doblar(letras, anguloPlaca(op), (z) => radioLateral(c, z), rMid)]);
}

// ------------------------------------------------------------------
//  Placa curva (pegada o suelta)
// ------------------------------------------------------------------
// holgura: distancia al lateral de la peana (negativa = se mete dentro para quedar unida)
function piezasPlaca(c, holgura) {
  const { M, CS, op, H } = c;
  const conTitulo = !!op.titulo;
  const t = 1.6;                                           // grosor de la placa
  const hp = H + (conTitulo ? 3.2 : 2.2);                  // alto: sobresale por encima del borde
  const rIn = (z) => radioLateral(c, Math.min(z, hp)) + holgura;
  const rRef = rIn(hp / 2) + t;
  const anchoMaxPlaca = Math.PI * rRef * 0.72;             // como mucho unos 130° de borde
  const z1 = op.estiloPlaca === 'estandarte' ? 0.8 : 0, medio = (z1 + hp) / 2;
  const dentro = hp - z1 - 2.2, sep = 0.4;                // alto libre dentro del marco
  const aN = conTitulo ? dentro * 0.6 : Math.min(3.8, dentro), aT = dentro * 0.4 - sep;
  const nombre = textoPlano(c, op.nombre, aN, op.letra, anchoMaxPlaca - 5);
  const titulo = conTitulo ? textoPlano(c, op.titulo, aT, op.letra, anchoMaxPlaca - 5) : null;
  const anchoTexto = Math.max(nombre?.ancho ?? 0, titulo?.ancho ?? 0);
  const w = Math.min(anchoMaxPlaca, Math.max(14, anchoTexto + 5));

  // Silueta de la placa
  let silueta;
  if (op.estiloPlaca === 'estandarte') {                   // cinta con colas en forma de V
    const a = w / 2, cola = 3;
    silueta = new CS([[[-a, z1], [a, z1], [a + cola, z1 - 0.7], [a + cola * 0.6, medio - 0.35], [a + cola, hp - 0.7], [a, hp],
                       [-a, hp], [-a - cola, hp - 0.7], [-a - cola * 0.6, medio - 0.35], [-a - cola, z1 - 0.7]]]);
  } else {
    silueta = CS.square([w, hp - z1]).translate([-w / 2, z1]).offset(-0.6, 'Round').offset(0.6, 'Round');   // esquinas suaves
  }
  const piezas = { placa: [M.extrude(silueta, t)], letras: [] };

  // Marco en relieve y remaches
  if (op.estiloPlaca !== 'estandarte') {
    const borde = silueta.subtract(CS.square([w - 1.4, hp - z1 - 1.4]).translate([-w / 2 + 0.7, z1 + 0.7]));
    piezas.placa.push(M.extrude(borde, 0.45).translate([0, 0, t - 0.05]));
    if (op.estiloPlaca === 'remaches')
      for (const sx of [-1, 1]) for (const zz of [z1 + 1.35, hp - 1.35])
        piezas.letras.push(M.sphere(0.55, 12).scale([1, 1, 0.7]).translate([sx * (w / 2 - 1.35), zz, t + 0.2]));
  } else {
    // pliegues de la cinta: una raya hundida en cada extremo
    for (const sx of [-1, 1]) piezas.placa.push(M.cube([0.5, hp - z1 - 0.6, 0.3], true).translate([sx * (w / 2 - 0.2), medio, t + 0.1]));
  }

  // Texto
  const altoTextos = (nombre?.alto ?? 0) + (titulo ? sep + titulo.alto : 0);
  const zN = medio - altoTextos / 2;
  if (nombre) piezas.letras.push(M.extrude(nombre.cs, 0.5).translate([0, zN, t - 0.05]));
  if (titulo) piezas.letras.push(M.extrude(titulo.cs, 0.5).translate([0, zN + nombre.alto + sep, t - 0.05]));

  const angC = anguloPlaca(op);
  const doblada = (lista) => doblar(M.union(lista).refineToLength(0.4), angC, rIn, rRef);
  return { placa: doblada(piezas.placa), letras: piezas.letras.length ? doblada(piezas.letras) : null };
}

// Paso del generador: letras en el canto o placa pegada a la peana
function pasoPlaca(c) {
  const { op, M } = c;
  if (!op.placa || op.placa === 'no' || op.placa === 'suelta' || !op.nombre) return;
  if (op.tapa) { c.avisos.push('placa-tapa'); return; }
  if (op.placa === 'canto') { letrasCanto(c); return; }
  if (esKit(op)) {
    const { placa, letras, adornos } = piezasPlacaKit(c, -0.3);   // se mete 0,3 mm en la peana: quedan unidas
    c.fuera.push(['placa', placa]);
    if (letras) c.fuera.push(['letras', letras]);
    if (adornos) c.fuera.push(['adorno', adornos]);
    // la placa del kit está hecha para la peana de 32 mm de Games Workshop; si la nuestra es algo más baja
    // o recta, rellena la rendija entre las dos (solo en el anillo de fuera, para no tapar el hueco de abajo)
    const anillo = M.cylinder(c.H, c.Rb, c.Rt, 180).subtract(M.cylinder(c.H, c.Rb - 2.2, c.Rt - 2.2, 180));
    c.fuera.push(['peana', placa.hull().intersect(anillo)]);
    return;
  }
  const { placa, letras } = piezasPlaca(c, -0.3);          // se mete 0,3 mm en la peana: quedan unidas
  c.fuera.push(['placa', placa]);
  if (letras) c.fuera.push(['letras', letras]);
}

// Solo la placa (para imprimirla aparte): se deja cerca del centro del visor
function generarPlacaSuelta(c) {
  const { M, op } = c;
  const kit = esKit(op);
  // 0,1 mm de holgura para pegarla en el lateral (las del kit ya vienen a la medida)
  const { placa, letras, adornos } = kit ? piezasPlacaKit(c, 0) : piezasPlaca(c, 0.1);
  const tipoDe = {};
  const marcar = (m, tipo) => { const o = m.asOriginal(); tipoDe[o.originalID()] = tipo; return o; };
  const partes = [marcar(placa, 'placa')];
  if (letras) partes.push(marcar(letras, 'letras'));
  if (adornos) partes.push(marcar(adornos, 'adorno'));
  const desp = op.ladoPlaca === 'detras' ? -c.Rb : c.Rb;
  return { peana: M.union(partes).translate([0, desp, 0]), tipoDe, avisos: op.nombre ? [] : ['sin-nombre'] };
}
