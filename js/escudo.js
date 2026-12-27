// =====================================================================
//  Tu escudo: una imagen (el logo de tu equipo) que sale en relieve, con
//  cada color a su altura. La página la convierte en capas de "tiras" de
//  píxeles (op.escudo):
//    { w, h, capas: [{ f: "fila;fila;...", a, color }] }
//  cada fila "x0-x1,x0-x1" (en base 36), de arriba abajo; a = altura del
//  color: 0 nada (fondo), 1 baja, 2 media, 3 alta. (Los de antes, sin capas,
//  son { w, h, f }: una sola capa alta.)
//  - En el canto: op.simbolo === 'escudo' (placa.js, como la flor de lis)
//  - En el suelo: op.escudoSuelo, o una marca "escudo" (Marcar sitio)
// =====================================================================
const ALTO_CAPA = [0, 0.35, 0.68, 1];              // qué parte del relieve sube cada altura

// Las capas del escudo como figuras planas, todas con la misma escala: centradas a lo ancho
// y desde y = 0 hacia arriba; caben en ancho × alto. Devuelve [{ cs, a }] (solo las que se ven)
function capasEscudo(c, alto, ancho) {
  const e = c.op.escudo;
  if (!e || !e.w || !e.h) return null;
  const capas = e.capas || (e.f ? [{ f: e.f, a: 3 }] : []);
  const esc = Math.min(alto / e.h, ancho / e.w), s = esc * 0.8;
  const res = [];
  for (const capa of capas) {
    if (!capa.a || !capa.f) continue;
    const rects = [];
    capa.f.split(';').forEach((fila, j) => {
      if (!fila) return;
      const y0 = e.h - 1 - j;                      // la imagen va de arriba abajo; la peana, al revés
      for (const r of fila.split(',')) {
        const [a, b] = r.split('-').map(v => parseInt(v, 36));
        if (b > a) rects.push([[a, y0], [b, y0], [b, y0 + 1], [a, y0 + 1]]);
      }
    });
    if (!rects.length) continue;
    // se redondea la escalera de los píxeles: cerrar (rellena los dientes de dentro) y abrir (redondea los de fuera)
    const cs = new c.CS(rects).translate([-e.w / 2, 0]).scale([esc, esc])
      .offset(s, 'Round').offset(-s, 'Round').offset(-s * 0.6, 'Round').offset(s * 0.6, 'Round').simplify(esc * 0.15);
    if (!cs.isEmpty()) res.push({ cs, a: Math.min(3, capa.a) });
  }
  return res.length ? res : null;
}
// La silueta entera (todas las capas que se ven juntas)
function formaEscudo(c, alto, ancho) {
  const capas = capasEscudo(c, alto, ancho);
  if (!capas) return null;
  return capas.reduce((u, k) => (u ? u.add(k.cs) : k.cs), null);
}
// El relieve: la silueta entera hasta "h0" (así no quedan rendijas entre colores) y cada color
// hasta su altura, de h0 a h0 + h
function relieveEscudo(c, alto, ancho, h0, h) {
  const capas = capasEscudo(c, alto, ancho);
  if (!capas) return null;
  const { M } = c, silueta = capas.reduce((u, k) => (u ? u.add(k.cs) : k.cs), null);
  const minA = Math.min(...capas.map(k => k.a));
  // partes: [altura, pieza] (para pintar cada altura de un tono en la vista)
  const partes = [[minA, M.extrude(silueta, h0 + h * ALTO_CAPA[minA])]];
  for (let a = minA + 1; a <= 3; a++) {
    const de = capas.filter(k => k.a === a);
    if (de.length) partes.push([a, M.union(de.map(k => M.extrude(k.cs, h0 + h * ALTO_CAPA[a])))]);
  }
  return { m: M.union(partes.map(([, m]) => m)), partes, forma: silueta };
}

// En el suelo: el escudo plano, en relieve sobre el suelo y "incrustado" (el suelo no lo tapa).
// Va antes del suelo, para que este deje su hueco
function pasoEscudo(c) {
  const { M, op, H, E } = c;
  const marca = (op.marcas || []).find(m => m.tipo === 'escudo');
  if (!op.escudoSuelo && !marca) return;
  let lado = Math.min(20, Math.min(c.tx, c.ty) * 0.6);
  let forma0 = formaEscudo(c, lado, lado);
  if (!forma0) { c.avisos.push('escudo-falta'); return; }
  const capa = ['cesped', 'roca', 'nieve'].includes(op.suelo);
  const zBase = capa ? 0.75 : c.altoSuelo + 0.1;    // lo más bajo, casi a ras del suelo; lo alto, 0,8 mm más
  // sitio: la marca, o delante, junto al borde; y si no cabe entero, más pequeño o más adentro
  const s = marca ? sitioMarca(c, marca) : { x: 0, y: -c.ty, ang: 270 };
  let forma = forma0, cx = s.x, cy = s.y;
  for (let intento = 0; intento < 12; intento++) {
    const b = forma.bounds(), w = b.max[0] - b.min[0], h = b.max[1] - b.min[1];
    const Ra = c.radioEn(s.ang), d = marca ? Math.min(Math.hypot(s.x, s.y), Ra) : Ra;
    const dd = Math.max(0, d - Math.hypot(w, h) / 2 - 0.6);
    const u = Math.hypot(s.x, s.y) > 0.5 ? [s.x / Math.hypot(s.x, s.y), s.y / Math.hypot(s.x, s.y)] : [0, -1];
    cx = u[0] * dd; cy = u[1] * dd;
    const esquinas = [[b.min[0], b.min[1]], [b.max[0], b.min[1]], [b.min[0], b.max[1]], [b.max[0], b.max[1]]];
    const dentro = esquinas.every(([x, y]) => !c.fueraDe(cx + x, cy + y - h / 2, -0.5));
    // con escalones, todo el escudo en el mismo escalón (si no, cortaría el suelo de dos alturas)
    const llano = !c.alt || c.alturaPareja(cx + (b.min[0] + b.max[0]) / 2, cy, Math.hypot(w, h) / 2 + 0.3);
    if (dentro && llano) { cy -= h / 2; break; }
    if (intento === 11) { forma = null; break; }
    lado *= 0.88; forma = formaEscudo(c, lado, lado);
  }
  if (!forma) return;
  const r = relieveEscudo(c, lado, lado, zBase + E, 1.0);
  forma = r.forma.translate([cx, cy]);
  c.anadirHueco(forma.offset(0.15, 'Round'));
  c.ocupado.push([s.ang, 50]);                    // los objetos del borde, no encima
  const bz = forma.bounds();
  c.zonaEscudo = [(bz.min[0] + bz.max[0]) / 2, (bz.min[1] + bz.max[1]) / 2, lado * 0.75];   // la hierba suelta, tampoco
  const sube = c.alt ? c.alt(c.zonaEscudo[0], c.zonaEscudo[1]) || 0 : 0;   // en lo alto de su escalón
  for (const [a, m] of r.partes) c.ponerFijo('escudo' + a, m.translate([cx, cy, H - E + sube]));
}
