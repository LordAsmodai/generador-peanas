// =====================================================================
//  Base del generador: medidas, herramientas comunes, formas básicas
//  y el montaje final. Los suelos y los elementos están en otros archivos
//  (suelo.js, naturaleza.js, objetos.js, desnivel.js).
// =====================================================================

// Tipos que nunca se suben a un desnivel (son grandes o forman el propio desnivel)
const FIJOS = new Set(['pared', 'lava', 'escalon', 'peana']);

function crearContexto(op, wasm) {
  const { Manifold: M, CrossSection: CS } = wasm;
  nuevaSemilla(op.semilla * 7919 + 13);
  const c = { op, M, CS, Mesh: wasm.Mesh };
  c.semR = op.semilla * 31;                      // semilla para el ruido
  // Forma: redonda (op.tamano = diámetro) u ovalada (op.ovalo = "60x35": largo × ancho; lo
  // largo va de izquierda a derecha). ax, ay: semiejes de abajo; tx, ty: los de arriba.
  c.ovalo = !!op.ovalo;
  if (c.ovalo) [c.ax, c.ay] = op.ovalo.split('x').map(n => Number(n) / 2);
  else c.ax = c.ay = op.tamano / 2;
  c.Rb = c.ax;                                   // radio de abajo (en las ovaladas, el semieje largo)
  c.Rt = c.Rb - 1.5;                             // radio de arriba
  c.tx = c.ax - 1.5; c.ty = c.ay - 1.5;
  c.Req = Math.sqrt(c.tx * c.ty);                // radio "equivalente" (para cuántas cosas caben)
  [c.imD, c.imG] = op.iman && !op.tapa ? op.iman.split('x').map(Number) : [0, 0];
  c.H = Math.max(3, c.imG + 1.5);                // alto del cuerpo de la peana
  c.E = 0.3;                                     // cuánto se hunde cada cosa para quedar soldada
  c.S = 0.55;                                    // alto medio del suelo (losas) sobre la peana
  c.k = c.Req / 14.5;                            // escala respecto a una peana de 32 mm
  c.ks = Math.sqrt(c.k);                         // escala para rocas, cristales y cosas naturales
  // Objetos con tamaño real (barriles, cajas, ladrillos...): cuántos mm mide 1 metro.
  // Una figura de 32 mm representa a alguien de 1,80 m → 1 m ≈ 17,8 mm
  c.mm = op.escala / 1.8;
  c.fino = op.detalle === 'alto' ? 0.28 : 0.45;
  // con textura hacen falta triángulos más pequeños para que el relieve se note
  // (en las ovaladas de 90 mm o más, un pelín más grandes: si no, tardan mucho y el archivo pesa el doble)
  c.finoTex = op.textura === 'lisa' ? c.fino : (op.detalle === 'alto' ? 0.15 : c.Req > 30 ? 0.28 : 0.22);
  c.N = new Proxy(op.elementos || {}, { get: (o, k) => o[k] | 0 });   // lo que no está, vale 0
  c.avisos = [];                                 // cosas que no han cabido, para decírselo al usuario
  // Barriles, cajas y cofres a escala real ocupan mucho: cuántos caben sin quitarle sitio a la figura
  c.cupo = op.tamano <= 32 ? 2 : op.tamano <= 40 ? 3 : 5;
  // Sitio para la figura: un círculo delante del centro donde no se pone nada que estorbe (op.sitio;
  // los diseños de antes no lo llevan y salen como salían). Lo alto se va al fondo y a los lados
  const rs = Math.min(0.5 * c.Req, 0.6 * c.ty);
  // (con ranura, justo en el centro, como en las peanas antiguas)
  c.sitio = op.sitio ? { x: 0, y: op.ranura ? 0 : -(c.ty - rs) * (op.tamano <= 34 ? 0.85 : op.tamano <= 42 ? 0.6 : 0.4), r: rs } : null;
  c.alt = null;                                  // altura extra del terreno (desniveles)
  c.elevarSuelo = true;
  c.hueco = null;                                // huecos del suelo (charco, rejilla...)
  c.fuera = [];                                  // piezas por fuera del borde (placa con nombre): no se recortan
  c.tipoSuelo = 'suelo_' + op.suelo;
  const { Rt, semR, finoTex, H } = c;

  // ¿cuántos mm quedan entre la figura y algo de radio "radio" puesto en (x, y)? (negativo: estorba)
  c.libreEn = (x, y, radio) => Math.min(Math.hypot(x - c.sitio.x, y - c.sitio.y) - radio - c.sitio.r, ranuraDe(c) ? lejosDeRanura(ranuraDe(c), x, y) - radio - 1 : 1e9);
  // lo mismo según el ángulo, para tomarHueco (sin sitio reservado no hace falta)
  c.lejos = (dist, radio) => c.sitio && ((ang) => c.libreEn(...c.enBorde(ang, dist), radio));
  // cosas menudas (piedras, matas, huesos...) que han caído donde va la figura y levantan más de 1 mm: no se ponen
  c.estorba = (m) => {
    if (!c.sitio) return false;
    const b = m.boundingBox(), { x, y, r } = c.sitio;
    if (b.max[2] < H + c.altoSuelo + 1 || Math.hypot(b.max[0] - b.min[0], b.max[1] - b.min[1]) > 5.5) return false;
    if (ranuraDe(c) && lejosDeRanura(ranuraDe(c), (b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2) < 2) return true;
    return Math.hypot(Math.max(b.min[0] - x, 0, x - b.max[0]), Math.max(b.min[1] - y, 0, y - b.max[1])) < r;
  };
  // Cada pieza se guarda con su "tipo" para poder pintarla en la vista pintada.
  // Si hay desnivel, la pieza sube a la altura del terreno donde cae su centro.
  c.grupos = {};
  c.poner = (tipo, m) => {
    const esSuelo = tipo.startsWith('suelo_') || tipo === 'metal';
    if (!esSuelo && !FIJOS.has(tipo) && c.estorba(m)) return;
    if (c.alt && !FIJOS.has(tipo) && (c.elevarSuelo || !esSuelo)) {
      // una losa partida en dos por un hueco: cada trozo sube según su sitio (pueden caer en escalones distintos)
      if (esSuelo) {
        // lo que se sale del borde se recorta antes (si no, su centro, fuera de la peana, diría mal la altura)
        const b0 = m.boundingBox();
        if ([[b0.min[0], b0.min[1]], [b0.max[0], b0.min[1]], [b0.min[0], b0.max[1]], [b0.max[0], b0.max[1]]].some(([x, y]) => c.fueraDe(x, y, 0.3))) {
          c.recorteBorde ??= M.extrude(c.contorno(0.3, 96), 200).translate([0, 0, -100]);
          m = m.intersect(c.recorteBorde);
          if (m.isEmpty()) return;
        }
        const partes = m.decompose(); if (partes.length > 1) { for (const p of partes) c.poner(tipo, p); return; }
      }
      const b = m.boundingBox();
      if (b.max[0] - b.min[0] < Rt * 1.2 && b.max[1] - b.min[1] < Rt * 1.2) {
        const h = c.alt((b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2);
        if (h) m = m.translate([0, 0, h]);
      }
    }
    (c.grupos[tipo] ??= []).push(m);
  };
  // Varias piezas de un mismo objeto (hoja y empuñadura...): suben juntas, según el centro de
  // todas o según "punto" (donde se apoya: un arma inclinada sube según donde está clavada)
  c.ponerJuntas = (piezas, punto) => {
    let h = 0;
    if (c.alt) {
      if (!punto) {
        const b = M.union(piezas.map(([, m]) => m)).boundingBox();
        punto = [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2];
      }
      h = c.alt(punto[0], punto[1]) || 0;
    }
    for (const [tipo, m] of piezas) (c.grupos[tipo] ??= []).push(h ? m.translate([0, 0, h]) : m);
  };
  // Igual, pero sin subir nunca al desnivel (la vía de mina va siempre por el suelo)
  c.ponerFijo = (tipo, m) => { (c.grupos[tipo] ??= []).push(m); };
  // Altura de arriba del suelo, más o menos (las capas continuas abultan más que las losas)
  c.altoDe = (s) => ({ roca: 1.4, nieve: 1.6, cesped: 1.0, liso: 0, chapas: 0.75, rejilla: 0.95 }[s] ?? c.S + 0.3);
  c.altoSuelo = c.altoDe(op.suelo);
  // a qué altura se apoyan los objetos sueltos: en los suelos planos de metal, encima; en los
  // demás, un poco hundidos en el suelo (que sube y baja)
  c.nivelApoyo = c.H + (op.suelo === 'chapas' || op.suelo === 'rejilla' ? c.altoSuelo - 0.12 : c.altoSuelo * 0.4 - 0.2);
  // ¿el terreno está a la misma altura en todo un círculo? (para no dejar un objeto medio en el aire)
  c.alturaPareja = (x, y, r) => {
    if (!c.alt) return true;
    const h = c.alt(x, y);
    for (let i = 0; i < 8; i++) {
      const t = i / 8 * Math.PI * 2;
      if ((c.alt(x + Math.cos(t) * r, y + Math.sin(t) * r) || 0) !== (h || 0)) return false;
    }
    return true;
  };
  c.anadirHueco =(cs) => { c.hueco = c.hueco ? c.hueco.add(cs) : cs; };

  // ------------------------------------------------------------------
  //  Texturas en relieve: devuelven cuánto sube (+) o baja (-) la superficie, en mm
  // ------------------------------------------------------------------
  function hoyos(x, y, z) {               // agujeritos al azar (como piedra porosa)
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    let d = 9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let cc = -1; cc <= 1; cc++) {
      const s = semR + 91;
      if (hash(xi + a, yi + b, zi + cc, s) > 0.55) continue;       // no todas las celdas tienen agujero
      const px = xi + a + hash(xi + a, yi + b, zi + cc, s + 1), py = yi + b + hash(xi + a, yi + b, zi + cc, s + 2),
            pz = zi + cc + hash(xi + a, yi + b, zi + cc, s + 3);
      d = Math.min(d, Math.hypot(x - px, y - py, z - pz));
    }
    return Math.max(0, 1 - d / 0.33) ** 2;
  }
  c.textura = (x, y, z) => {
    switch (op.textura) {
      case 'rugosa':
        return 0.07 * fbm(x * 2.2, y * 2.2, z * 2.2, semR + 71);
      case 'picada':
        return 0.03 * fbm(x * 3, y * 3, z * 3, semR + 72, 2) - 0.2 * hoyos(x * 1.1, y * 1.1, z * 1.1);
      case 'estratos': {
        const banda = (x * 0.8 + y * 0.35 + z * 1.1 + 0.6 * fbm(x * 0.5, y * 0.5, z * 0.5, semR + 73)) * 2.4;
        return 0.075 * Math.sin(banda * Math.PI) + 0.025 * fbm(x * 3, y * 3, z * 3, semR + 74, 2);
      }
      case 'erosionada': {
        const n = 1 - Math.abs(fbm(x * 0.9, y * 0.9, z * 0.9, semR + 75, 4)) * 2.2;
        return 0.15 * (n * n - 0.4) + 0.03 * fbm(x * 3.5, y * 3.5, z * 3.5, semR + 76, 2);
      }
      default: return 0;
    }
  };
  // distancia de un punto (x, y) al borde de un polígono
  c.distBorde = (x, y, polis) => {
    let d = 1e9;
    for (const poli of polis) for (let i = 0; i < poli.length; i++) {
      const a = poli[i], b = poli[(i + 1) % poli.length];
      const ex = b[0] - a[0], ey = b[1] - a[1], l2 = ex * ex + ey * ey || 1;
      const t = Math.max(0, Math.min(1, ((x - a[0]) * ex + (y - a[1]) * ey) / l2));
      d = Math.min(d, Math.hypot(x - a[0] - ex * t, y - a[1] - ey * t));
    }
    return d;
  };

  // --- Reparto de huecos alrededor del borde (en grados, 90 = fondo) ---
  c.ocupado = [];
  // "lejos(ang)" (con sitio para la figura): mm libres hasta ella; no vale un hueco que la pise
  c.tomarHueco = (ancho, desde = 0, hasta = 360, forzar = false, lejos = null) => {
    if (lejos) {
      const aire = (a) => Math.min(99, ...c.ocupado.map(([b, w]) => Math.abs(((a - b + 540) % 360) - 180) - (ancho + w) / 2));
      const prueba = [];
      for (let i = 0; i < 40; i++) prueba.push(entre(desde, hasta));
      const giro = entre(0, 4);
      for (let a = 0; a < 360; a += 4) prueba.push(a + giro);            // y si no, en toda la vuelta
      let bien = prueba.find(a => aire(a) > 0 && lejos(a) >= 0);
      if (bien === undefined && forzar)                                   // obligado: donde menos moleste
        bien = prueba.reduce((m, a) => { const v = Math.min(0, lejos(a)) + Math.min(0, aire(a)) * 0.12; return v > m[1] + 1e-6 ? [a, v] : m; }, [90, -1e9])[0];
      if (bien === undefined) return null;
      c.ocupado.push([bien, ancho]);
      return bien;
    }
    for (let intento = 0; intento < 60; intento++) {
      const a = entre(desde, hasta);
      const libre = c.ocupado.every(([b, w]) => {
        const d = Math.abs(((a - b + 540) % 360) - 180);
        return d > (ancho + w) / 2;
      });
      if (libre) { c.ocupado.push([a, ancho]); return a; }
    }
    return forzar ? entre(desde, hasta) : null;   // si no queda sitio, las cosas pequeñas se ponen igual
  };
  // Radio de arriba en una dirección (en las ovaladas cambia con el ángulo)
  c.radioEn = (ang) => {
    if (!c.ovalo) return c.Rt;
    const t = ang * Math.PI / 180;
    return c.tx * c.ty / Math.hypot(c.ty * Math.cos(t), c.tx * Math.sin(t));
  };
  // El contorno de arriba, agrandado (o encogido, si "off" es negativo) en "off" mm
  c.contorno = (off = 0, seg = 180) => c.ovalo ? CS.circle(1, seg).scale([c.tx + off, c.ty + off]) : CS.circle(c.Rt + off, seg);
  c.fueraDe = (x, y, off = 0) => (x / (c.tx + off)) ** 2 + (y / (c.ty + off)) ** 2 > 1;
  // Un punto en dirección "ang" a "dist" del centro. "dist" se cuenta como en una peana redonda de
  // radio Rt: en las ovaladas, lo que está a X mm del borde sigue a X mm del borde (y lo de cerca
  // del centro se encoge en proporción)
  c.enBorde = (ang, dist) => {
    const t = ang * Math.PI / 180;
    let d = dist;
    if (c.ovalo) {
      const rE = c.radioEn(ang), m = c.Rt - dist;
      d = m <= rE * 0.5 ? rE - m : dist * rE * 0.5 / (c.Rt - rE * 0.5);
    }
    return [Math.cos(t) * d, Math.sin(t) * d];
  };
  // ángulo (en grados) que ocupa en el borde algo de "ancho" mm a "dist" mm del centro
  c.gradosDe = (ancho, dist) => Math.min(170, ancho / Math.max(dist, 1) * 180 / Math.PI);
  c.areaFirmada = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;

  // ------------------------------------------------------------------
  //  Formas básicas
  // ------------------------------------------------------------------
  // Baja la pieza para que se apoye en el suelo, hundida "hundir" mm
  c.apoyar = (m, hundir) => m.translate([0, 0, -m.boundingBox().min[2] - hundir]);
  // Roca: la "envoltura" de unos cuantos puntos al azar (como un papel tensado sobre ellos):
  // salen caras planas y aristas, como piedra partida. Tres tipos: bloque, laja (plana) y
  // piedra alargada (de pie). Luego se abolla un poco para que las caras no sean perfectas.
  c.roca = (tam) => {
    const s = entero(1, 1e6), tipo = entre(0, 1);
    const [ax, ay, az] = tipo < 0.5 ? [1, entre(0.7, 1), entre(0.6, 0.85)]       // bloque
                       : tipo < 0.8 ? [1, entre(0.6, 0.9), entre(0.3, 0.45)]     // laja
                       : [entre(0.7, 0.85), entre(0.55, 0.7), entre(1, 1.3)];  // alargada
    const pts = [];
    for (let i = 0, n = entero(10, 18); i < n; i++) {
      // dirección al azar, empujada hacia las esquinas de una caja (así quedan aristas)
      let d = [entre(-1, 1), entre(-1, 1), entre(-1, 1)];
      const l = Math.hypot(...d) || 1;
      d = d.map(x => Math.sign(x) * Math.abs(x / l) ** 0.65 * entre(0.8, 1));
      pts.push([d[0] * ax * tam / 2, d[1] * ay * tam / 2, d[2] * az * tam / 2]);
    }
    let m = M.hull(pts).refineToLength(tam / 6).warp(v => {
      const f = 1 + 0.07 * fbm(v[0] / tam * 2, v[1] / tam * 2, v[2] / tam * 2, s);
      v[0] *= f; v[1] *= f; v[2] *= f;
    });
    m = m.rotate([entre(-12, 12), entre(-12, 12), 0]);       // algo ladeada, no siempre recta
    if (op.textura !== 'lisa') {
      // relieve hacia fuera desde el centro de la roca; cada roca con su trozo de textura
      const ox = entre(-50, 50), oy = entre(-50, 50), oz = entre(-50, 50);
      m = m.refineToLength(finoTex).warp(v => {
        const r = Math.hypot(v[0], v[1], v[2]) || 1, d = c.textura(v[0] + ox, v[1] + oy, v[2] + oz) * 1.3;
        v[0] *= (r + d) / r; v[1] *= (r + d) / r; v[2] *= (r + d) / r;
      });
    }
    return c.apoyar(m.rotate([0, 0, entre(0, 360)]), 0.3);
  };
  c.guijarro = (tam) => {
    const s = entero(1, 1e6);
    return c.apoyar(M.sphere(tam / 2, 12).scale([1, entre(0.6, 1), 0.7]).warp(v => {
      const f = 1 + 0.3 * ruido(v[0] * 3, v[1] * 3, v[2] * 3, s); v[0] *= f; v[1] *= f; v[2] *= f;
    }), 0.15);
  };
  c.cristal = (largo, grosor) =>
    M.cylinder(largo, grosor, grosor, 6).add(M.cylinder(largo * 0.3, grosor, 0, 6).translate([0, 0, largo]));
  c.seta = (alto, rc) => {
    const s = entero(1, 1e6);
    const pie = M.cylinder(alto, rc * 0.3, rc * 0.2, 16);
    const sombrero = M.sphere(rc, 24).scale([1, 1, 0.55])
      .intersect(M.cube([rc * 3, rc * 3, rc * 2]).translate([-rc * 1.5, -rc * 1.5, 0]))
      .warp(v => { if (v[2] > rc * 0.05) v[2] += 0.08 * rc * ruido(v[0] * 2, v[1] * 2, 0, s); });   // la cara de abajo, sin tocar
    return pie.add(sombrero.translate([0, 0, alto - rc * 0.12]));        // (y el pie entra en el sombrero: no se separan)
  };
  // Una mata de hierba: hojas en punta que salen del mismo sitio.
  // Pensadas para resina: cuanto más larga, más gruesa (de 0,65 a 0,85 mm abajo y 0,4 mm casi arriba), con la
  // puntita afilada y poco inclinadas. Se comprueba con pruebas/grosor.js
  c.mata = (largo) => {
    const hojas = [];
    const r = Math.min(0.43, 0.27 + largo * 0.04);
    for (let i = 0, n = entero(4, 7); i < n; i++) {
      const l = largo * entre(0.65, 1.1) + 0.4;
      hojas.push(M.cylinder(l, r, 0.2, 6).add(M.cylinder(0.45, 0.2, 0.03, 6).translate([0, 0, l]))
        .rotate([entre(4, 26), 0, entre(0, 360)]).translate([entre(-0.45, 0.45), entre(-0.45, 0.45), -0.4]));
    }
    return M.union(hojas);
  };
  // Un ladrillo con las aristas biseladas: pegado a sus vecinos, deja la junta marcada por fuera
  c.ladrillo = (L, W, A) => M.hull([M.cube([L, W - 0.3, A], true), M.cube([L - 0.3, W, A - 0.3], true)]);
  return c;
}

// Ranura para las figuras antiguas de metal, que llevan una barra de pie a pie (op.ranura = "20x2": largo × grueso
// de la barra, en mm; op.ranuraGiro, en grados). Va donde se marque o, si no, en el centro (en un desnivel, donde va la
// figura); si no cabe ahí, se acerca al centro lo justo. Con 0,3 mm de holgura a lo largo y 0,25 a lo ancho.
function ranuraDe(c) {
  const { op } = c;
  if (!op.ranura) return null;
  const marca = (op.marcas || []).find(m => m.tipo === 'ranura'), en = marca || c.sitio || { x: 0, y: 0 }, llave = en.x + ' ' + en.y;
  if (c.ranuraLista?.llave === llave) return c.ranuraLista;
  const [pide, grueso] = op.ranura.split('x').map(Number), giro = Number(op.ranuraGiro) || 0, t = giro * Math.PI / 180, W = grueso + 0.25;
  const cabe = (f, L) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([a, b]) => { const u = a * L / 2, v = b * W / 2; return !c.fueraDe(en.x * f + u * Math.cos(t) - v * Math.sin(t), en.y * f + u * Math.sin(t) + v * Math.cos(t), -0.6); });
  let L = pide + 0.3, f = 1;
  for (; L > 4; L -= 0.5) { f = 1; while (f > 0 && !cabe(f, L)) f = Math.max(0, f - 0.05); if (cabe(f, L)) break; }
  if (L < pide) c.avisos.push('ranura-larga');
  return c.ranuraLista = { llave, x: en.x * f, y: en.y * f, L, W, giro, t };
}
// distancia de un punto a la línea de la ranura (contada desde su borde)
function lejosDeRanura({ x, y, L, W, t }, px, py) {
  const dx = px - x, dy = py - y, u = dx * Math.cos(t) + dy * Math.sin(t), v = dy * Math.cos(t) - dx * Math.sin(t);
  return Math.hypot(Math.max(0, Math.abs(u) - L / 2), Math.max(0, Math.abs(v) - W / 2));
}
// El imán va en el centro; si la ranura lo pisa, se aparta de lado lo justo (y si no cabe, no se pone)
function sitioIman(c, ra) {
  if (!c.imD) return null;
  if (!ra) return [0, 0];
  const falta = c.imD / 2 + 0.15 + 1.2 - lejosDeRanura(ra, 0, 0), n = [-Math.sin(ra.t), Math.cos(ra.t)], lado = -(ra.x * n[0] + ra.y * n[1]) >= 0 ? 1 : -1;
  if (falta <= 0) return [0, 0];
  for (let d = 0; d < c.Rb; d += 0.1) { const p = [n[0] * d * lado, n[1] * d * lado]; if (lejosDeRanura(ra, ...p) >= c.imD / 2 + 1.35) { if (!c.fueraDe(...p, -c.imD / 2 - 0.6)) return p; break; } }
  c.avisos.push('ranura-iman'); return null;
}

// =====================================================================
//  Generar: prepara todo, llama a cada paso en orden y monta la pieza
// =====================================================================
// El orden importa: cada paso reserva su sitio en el borde y los siguientes
// se colocan en lo que queda.
const PASOS = [];   // se rellena al final (cuando ya están cargados todos los archivos)
function generar(op, wasm) {
  if (esFicha(op)) return generarFicha(op, wasm);    // monedas, marcadores y mascotas (fichas.js)
  const c = crearContexto(conDorsal(op), wasm);      // con dorsal en la placa, el número va delante del nombre
  if (op.placa === 'suelta') return generarPlacaSuelta(c);   // solo la placa con nombre (placa.js)
  for (const paso of PASOS) paso(c);
  return montar(c);
}

// Generar y dejarla lista para enseñar y guardar (lo usan la página y el trabajador de segundo plano)
function generarLista(op, wasm) {
  let { peana, tipoDe, avisos } = generar(op, wasm);
  // Si algún adorno ha quedado flotando sin tocar la peana, se quita (solo se queda la pieza grande)
  const trozos = peana.decompose();
  const sueltos = trozos.length - 1;
  let volSuelto = 0;
  if (sueltos > 0) {
    const grande = trozos.reduce((a, b) => (b.volume() > a.volume() ? b : a));
    volSuelto = peana.volume() - grande.volume();
    peana = grande;
  }
  const m = peana.getMesh();
  // copias de los datos (los originales viven dentro del motor, que se tira al acabar)
  const mesh = { numProp: m.numProp, vertProperties: m.vertProperties.slice(), triVerts: m.triVerts.slice(),
                 runIndex: m.runIndex.slice(), runOriginalID: m.runOriginalID.slice() };
  const b = peana.boundingBox();
  return { mesh, tipoDe, avisos, sueltos, volSuelto, vol: peana.volume(), numTri: peana.numTri(),
           caja: { min: [...b.min], max: [...b.max] } };
}

function montar(c) {
  const { M, CS, op, H, Rb, Rt, imD, imG } = c, ra = ranuraDe(c), im = sitioIman(c, ra);
  // un bloque recto con la forma de la ranura, "g" mm más grande por cada lado
  const enRanura = (g, z0, alto) => M.cube([ra.L + 2 * g, ra.W + 2 * g, alto], true).rotate([0, 0, ra.giro]).translate([ra.x, ra.y, z0 + alto / 2]);
  // Cada tipo se marca con un número interno; así luego se sabe de qué color pintar cada triángulo
  const tipoDe = {};
  const marcar = (m, tipo) => { const o = m.asOriginal(); tipoDe[o.originalID()] = tipo; return o; };
  const recorte = M.extrude(c.contorno(0), 80).translate([0, 0, H - 1]);   // nada sobresale del borde

  let cuerpo;
  const grosorTapa = 1.2;
  if (op.tapa) {
    // Solo tapa: una lámina fina con la decoración, para pegarla encima de otra peana
    cuerpo = M.extrude(c.contorno(0), grosorTapa).translate([0, 0, H - grosorTapa]);
  } else {
    // de abajo (ax, ay) a arriba (tx, ty): un poco más estrecha arriba
    const elipse = (rx, ry, seg) => CS.circle(1, seg).scale([rx, ry]);
    cuerpo = M.extrude(elipse(c.ax, c.ay, 180), H, 0, 0, [c.tx / c.ax, c.ty / c.ay]);
    if (op.hueca) {
      // Hueca por debajo: paredes de 1,6 mm y techo de 1,2 mm, sin agujeros en los lados
      // (por eso hay que imprimirla inclinada o con soportes: apoyada boca abajo haría ventosa)
      const techo = 1.2, pared = 1.6, hi = H - techo;
      const bx = c.ax - pared, by = c.ay - pared, baja = 1.5 * hi / H;   // a la altura hi, el lateral ya ha entrado "baja"
      let dentro = M.extrude(elipse(bx, by, 120), hi + 0.01, 0, 0, [(bx - baja) / bx, (by - baja) / by]).translate([0, 0, -0.01]);
      if (im) dentro = dentro.subtract(M.cylinder(H, imD / 2 + 1.3, imD / 2 + 1.3, 48).translate([...im, 0]));      // soporte del imán
      if (ra) dentro = dentro.subtract(enRanura(1.2, -1, H + 2));                              // paredes de la ranura: sujetan la barra
      if (Rb > 22) for (const a of [0, 60, 120])                                               // nervios en las grandes
        dentro = dentro.subtract(M.cube([Rb * 2, 1.2, H * 2], true).rotate([0, 0, a]));
      cuerpo = cuerpo.subtract(dentro);
    }
  }
  const partes = [marcar(cuerpo, 'peana')];
  for (const [tipo, lista] of Object.entries(c.grupos)) partes.push(marcar(M.union(lista), tipo).intersect(recorte));
  for (const [tipo, m] of c.fuera) partes.push(marcar(m, tipo));
  let peana = M.union(partes);
  if (im) peana = peana.subtract(M.cylinder(imG + 0.3, imD / 2 + 0.15, imD / 2 + 0.15, 48).translate([...im, -0.01]));
  if (ra) peana = peana.subtract(marcar(enRanura(0, -1, 90), 'peana'));      // de lado a lado, como en las peanas de entonces
  // Agujero para fijar la figura con un alambre: en el centro o donde se haya marcado.
  // Atraviesa lo que haya encima y baja hasta 0,8 mm del fondo (si hay imán, llega hasta él)
  if (op.agujero) {
    const r = (Number(op.agujero) + 0.15) / 2;               // un poco de holgura para el alambre
    const sitios = (op.marcas || []).filter(m => m.tipo === 'agujero');
    for (const m of sitios.length ? sitios : [{ x: 0, y: 0 }]) {
      const d = Math.hypot(m.x, m.y), lim = c.radioEn(Math.atan2(m.y, m.x) * 180 / Math.PI) - r - 0.8, f = d > lim ? lim / d : 1;
      peana = peana.subtract(marcar(M.cylinder(80, r, r, 24), 'peana').translate([m.x * f, m.y * f, op.tapa ? -1 : 0.8]));
    }
  }
  if (op.tapa) peana = peana.translate([0, 0, -(H - grosorTapa)]);
  return { peana, tipoDe, avisos: [...new Set(c.avisos)] };
}
