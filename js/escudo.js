// =====================================================================
//  Tu escudo: una imagen en blanco y negro (el logo de tu equipo) que sale
//  en relieve. La página la convierte en "tiras" de píxeles (op.escudo):
//    { w, h, f: "fila;fila;..." } y cada fila "x0-x1,x0-x1" (en base 36),
//  de arriba abajo. Aquí se vuelve una figura plana (CrossSection).
//  - En el canto: op.simbolo === 'escudo' (placa.js, como la flor de lis)
//  - En el suelo: op.escudoSuelo, o una marca "escudo" (Marcar sitio)
// =====================================================================

// La figura del escudo, centrada a lo ancho y desde y = 0 hacia arriba; cabe en ancho × alto
function formaEscudo(c, alto, ancho) {
  const e = c.op.escudo;
  if (!e?.f || !e.w || !e.h) return null;
  const rects = [];
  e.f.split(';').forEach((fila, j) => {
    if (!fila) return;
    const y0 = e.h - 1 - j;                        // la imagen va de arriba abajo; la peana, al revés
    for (const r of fila.split(',')) {
      const [a, b] = r.split('-').map(v => parseInt(v, 36));
      if (b > a) rects.push([[a, y0], [b, y0], [b, y0 + 1], [a, y0 + 1]]);
    }
  });
  if (!rects.length) return null;
  const esc = Math.min(alto / e.h, ancho / e.w);
  let cs = new c.CS(rects).translate([-e.w / 2, 0]).scale([esc, esc]);
  const s = esc * 0.45;                            // redondea la escalera de los píxeles
  cs = cs.offset(s, 'Round').offset(-s * 2, 'Round').offset(s, 'Round').simplify(esc * 0.1);
  return cs.isEmpty() ? null : cs;
}

// En el suelo: el escudo plano, en relieve sobre el suelo y "incrustado" (el suelo no lo tapa).
// Va antes del suelo, para que este deje su hueco
function pasoEscudo(c) {
  const { M, op, H, E } = c;
  const marca = (op.marcas || []).find(m => m.tipo === 'escudo');
  if (!op.escudoSuelo && !marca) return;
  let lado = Math.min(20, Math.min(c.tx, c.ty) * 0.6);
  const forma0 = formaEscudo(c, lado, lado);
  if (!forma0) { c.avisos.push('escudo-falta'); return; }
  const capa = ['cesped', 'roca', 'nieve'].includes(op.suelo);
  const zTop = capa ? 1.0 : c.altoSuelo + 0.35;     // un poco por encima del suelo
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
    if (esquinas.every(([x, y]) => !c.fueraDe(cx + x, cy + y - h / 2, -0.5))) {
      forma = forma.translate([cx, cy - h / 2]);
      break;
    }
    if (intento === 11) { forma = null; break; }
    lado *= 0.88; forma = formaEscudo(c, lado, lado);
  }
  if (!forma) return;
  c.anadirHueco(forma.offset(0.15, 'Round'));
  c.ocupado.push([s.ang, 50]);                    // los objetos del borde, no encima
  c.zonaEscudo = [cx, cy, lado * 0.75];           // la hierba suelta, tampoco
  c.ponerFijo('escudo', M.extrude(forma, zTop + E).translate([0, 0, H - E]));
}
