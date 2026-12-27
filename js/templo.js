// =====================================================================
//  Peanas de templo: segunda zona de suelo con una franja de piedra
//  (con texto si se quiere), aro alrededor del borde con inscripción
//  y medallón central con la flor de lis (florDeLis está en imperial.js).
//  Las inscripciones usan siempre la letra romana (Cinzel).
// =====================================================================
const LETRA_INSCRIPCION = 'cinzel';

// Dos suelos: la zona (op.zona) es del suelo 2 y el resto del principal. Formas:
//  'lado' (un trozo a un lado), 'mitad', 'curva' (mitad con el borde ondulado), 'circulo' (en el
//  centro), 'anillo' (todo el borde), 'camino' (una banda que cruza) y 'manchas' (dos o tres
//  calvas irregulares, sin franja). Entre los dos suelos, una franja de piedra (op.zonaFranja,
//  salvo que se quite) con texto si la forma es recta.
function sueloConZona(c) {
  const { M, CS, op, H, E, mm } = c;
  const forma = op.zona, R = c.Req, L = Math.max(c.tx, c.ty) * 4;
  const az = entre(0, 360), ca = Math.cos(az * Math.PI / 180), sa = Math.sin(az * Math.PI / 180);
  const conFranja = forma !== 'manchas' && op.zonaFranja !== false;
  const wf = conFranja ? Math.max(2.2, 0.13 * mm) : 0;     // franja de unos 13 cm
  const contorno = c.contorno(0.5, 96);
  const giraFix = (pts) => (c.areaFirmada(pts) < 0 ? pts.reverse() : pts);
  // B0: la zona sin recortar por el borde de la peana (para que la franja no siga también el borde)
  let B0, d = 0, recta = false;
  if (forma === 'lado' || forma === 'mitad') {
    d = forma === 'mitad' ? 0 : c.radioEn(az) * 0.3; recta = true;
    B0 = CS.square([L, L]).translate([d, -L / 2]).rotate(az);
  } else if (forma === 'curva') {
    d = c.radioEn(az) * entre(0, 0.2);
    const amp = R * entre(0.1, 0.16), k = Math.PI * 2 / (R * entre(1.0, 1.5)), f = entre(0, 6.3), pts = [];
    for (let y = -L / 2; y <= L / 2; y += 0.5) pts.push([d + amp * Math.sin(y * k + f), y]);
    pts.push([L, L / 2], [L, -L / 2]);
    B0 = new CS([giraFix(pts)]).rotate(az);
  } else if (forma === 'circulo') {
    B0 = CS.circle(R * 0.42, 96).translate([entre(-1, 1) * R * 0.08, entre(-1, 1) * R * 0.08]);
  } else if (forma === 'anillo') {
    B0 = CS.square([L, L], true).subtract(c.contorno(-R * 0.34, 96));
  } else if (forma === 'camino') {
    const wc = R * 0.42; d = entre(-0.15, 0.15) * R;
    B0 = CS.square([wc, L]).translate([d - wc / 2, -L / 2]).rotate(az);
  } else {                                                // manchas: calvas de borde irregular
    const s = c.semR + 333;
    for (let i = 0, n = entero(2, 3); i < n; i++) {
      const [mx, my] = c.enBorde(entre(0, 360), R * entre(0.15, 0.6)), r = R * entre(0.2, 0.3), pts = [];
      for (let j = 0; j < 40; j++) {
        const t = j / 40 * Math.PI * 2, rr = r * (1 + 0.35 * ruido(Math.cos(t) * 1.4 + i * 7, Math.sin(t) * 1.4, 2, s));
        pts.push([mx + Math.cos(t) * rr, my + Math.sin(t) * rr]);
      }
      const m = new CS([giraFix(pts)]);
      B0 = B0 ? B0.add(m) : m;
    }
  }
  const B = B0.intersect(contorno);
  const franja = wf ? B0.offset(wf / 2, 'Round').subtract(B0.offset(-wf / 2, 'Round')).intersect(contorno) : CS.square([0.001, 0.001]).translate([L * 3, 0]);
  const A = contorno.subtract(B);
  // ¿un punto está dentro de una figura? (para que los objetos sueltos de cada suelo no se pasen al otro)
  const dentroDe = (cs) => { const polis = cs.toPolygons(); return (x, y) => {
    let dentro = false;
    for (const p of polis) for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const [xi, yi] = p[i], [xj, yj] = p[j];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) dentro = !dentro;
    }
    return dentro;
  }; };
  const margen = wf / 2 + 0.2, enBgrande = dentroDe(B0.offset(margen, 'Round')), enBpequena = dentroDe(B0.offset(-margen, 'Round'));
  const h0 = c.hueco;
  const pasada = (suelo, propia, otra, fuera) => {
    const c2 = { ...c, op: { ...op, suelo }, tipoSuelo: 'suelo_' + suelo, enZona: true, zonaCS: propia, fueraZona: fuera };
    c2.hueco = h0 ? h0.add(otra).add(franja) : otra.add(franja);
    c2.anadirHueco = (cs) => { c2.hueco = c2.hueco.add(cs); };
    pasoSuelo(c2);
  };
  pasada(op.suelo, A, B, (x, y) => enBgrande(x, y));
  pasada(op.suelo2 || 'ladrillos', B, A, (x, y) => !enBpequena(x, y));
  if (!wf) return;

  // la franja: un poco más alta que los dos suelos, con las aristas de arriba biseladas
  const alto = Math.max(0.9, c.altoDe(op.suelo), c.altoDe(op.suelo2)) + 0.1;
  let cs = franja;
  if (h0) cs = cs.subtract(h0);
  if (cs.isEmpty()) return;
  const piezas = [['lapida', M.extrude(cs, alto + E - 0.2).translate([0, 0, H - E])
                    .add(M.extrude(cs.offset(-0.2, 'Round'), 0.25).translate([0, 0, H + alto - 0.25]))]];
  if (op.franjaTexto && recta) {
    const Rc = c.radioEn(az + 90), cuerda = 2 * Math.sqrt(Math.max(0, Rc * Rc - d * d));
    const t = textoPlano(c, op.franjaTexto, wf * 0.58, LETRA_INSCRIPCION, cuerda * 0.8);
    if (t) {
      let letras = t.cs.translate([0, -t.alto / 2]).rotate(90).translate([d, 0]).rotate(az);
      if (h0) letras = letras.subtract(h0);
      piezas.push(['letras', M.extrude(letras, 0.45).translate([0, 0, H + alto - 0.15])]);
    }
  }
  const b = cs.bounds();
  if (!c.alt) { c.ponerJuntas(piezas, [(b.min[0] + b.max[0]) / 2, (b.min[1] + b.max[1]) / 2]); return; }
  // con desnivel la franja cruza varios niveles: se parte en cuadraditos de 1,5 mm, se juntan los que caen
  // a la misma altura y cada grupo sube a la suya (si no, lo que pasa sobre el nivel de abajo flotaría)
  const paso = 1.5, grupos = new Map();
  for (let x = b.min[0]; x < b.max[0]; x += paso) for (let y = b.min[1]; y < b.max[1]; y += paso) {
    const celda = CS.square([paso, paso]).translate([x, y]);
    if (cs.intersect(celda).isEmpty()) continue;
    const h = c.alt(x + paso / 2, y + paso / 2) || 0;
    if (!grupos.has(h)) grupos.set(h, { celdas: [], punto: [x + paso / 2, y + paso / 2] });
    grupos.get(h).celdas.push(celda);
  }
  for (const { celdas, punto } of grupos.values()) {
    const caja = M.extrude(CS.union(celdas), 60).translate([0, 0, -20]);
    const trozos = piezas.map(([t, m]) => [t, m.intersect(caja)]).filter(([, m]) => !m.isEmpty());
    if (trozos.length) c.ponerJuntas(trozos, punto);
  }
}

function caminoElipse(a, b) {
  const N = 720, t = [], acum = [0];
  for (let i = 0; i <= N; i++) t.push(Math.PI / 2 - i / N * Math.PI * 2);
  for (let i = 1; i <= N; i++) acum.push(acum[i - 1] + Math.hypot(a * (Math.cos(t[i]) - Math.cos(t[i - 1])), b * (Math.sin(t[i]) - Math.sin(t[i - 1]))));
  const total = acum[N];
  return {
    total,
    en(sArco) {
      const x = ((sArco % total) + total) % total;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (acum[m] <= x) lo = m; else hi = m; }
      const f = (x - acum[lo]) / ((acum[hi] - acum[lo]) || 1), tt = t[lo] + (t[hi] - t[lo]) * f;
      const nx = Math.cos(tt) / a, ny = Math.sin(tt) / b, l = Math.hypot(nx, ny);
      return [a * Math.cos(tt), b * Math.sin(tt), nx / l, ny / l];
    },
  };
}

function pasoAro(c) {
  const { M, CS, op, H, E } = c;
  if (!op.aro || op.aro === 'no') return;
  const w = Math.max(2.6, c.Req * 0.14), labio = 0.35;
  c.margenAro = w - 0.2;                                 // los escalones se quedan dentro del aro
  c.anadirHueco(c.contorno(3, 128).subtract(c.contorno(-w + 0.05, 160)));
  const alto = Math.max(0.9, c.altoSuelo) + 0.35, arriba = H + alto;
  const anillo = (off0, off1) => c.contorno(off1, 180).subtract(c.contorno(off0, 180));   // entre dos contornos
  const piezas = [M.extrude(anillo(-w, 0.5), alto + E).translate([0, 0, H - E])];
  // dos rebordes finos (dentro y fuera) que enmarcan el texto
  for (const [o0, o1] of [[-w, -w + labio], [-labio, 0.5]])
    piezas.push(M.extrude(anillo(o0, o1), 0.3).translate([0, 0, arriba - 0.05]));
  c.ponerFijo('marco', M.union(piezas));
  if (op.aro !== 'texto' || !op.aroTexto) return;
  const camino = caminoElipse(c.tx - w / 2, c.ty - w / 2);
  const vuelta = camino.total * 0.97, hT = (w - 2 * labio) * 0.72;
  const datos = FUENTES_PLACA[LETRA_INSCRIPCION] || FUENTES_PLACA.sans;
  const sep = datos.glyphs['·'] ? ' · ' : ' - ';
  const uno = textoPlano(c, op.aroTexto + sep, hT, LETRA_INSCRIPCION);
  if (!uno) return;
  const veces = Math.max(1, Math.floor(vuelta / uno.ancho));
  const t = textoPlano(c, (op.aroTexto + sep).repeat(veces), hT, LETRA_INSCRIPCION, vuelta);
  if (!t) return;
  // el texto se hace plano y luego se enrolla: x da la vuelta (empieza arriba, en el fondo), y hacia fuera
  const letras = M.extrude(t.cs.translate([0, -t.alto / 2]), 0.4).translate([0, 0, arriba - 0.1]).refineToLength(0.3).warp(v => {
    const [px, py, nx, ny] = camino.en(v[0]);
    v[0] = px + nx * v[1]; v[1] = py + ny * v[1];
  });
  c.ponerFijo('letras', letras);
}

// ------------------------------------------------------------------
//  Medallón central: un disco de piedra metido en el suelo, con un aro
//  y la flor de lis en relieve
// ------------------------------------------------------------------
function pasoMedallon(c) {
  const { M, CS, op, H, E, Rt } = c;
  if (!op.medallon) return;
  const r = Math.max(5, Math.min(c.tx, c.ty) * 0.45);
  c.anadirHueco(CS.circle(r + 0.25, 96));
  const alto = Math.max(0.7, c.altoSuelo);
  const disco = M.extrude(CS.circle(r, 120), alto + E).translate([0, 0, H - E]);
  const aro = M.extrude(CS.circle(r - 0.35, 120).subtract(CS.circle(r - 1.0, 120)), 0.35).translate([0, 0, H + alto - 0.05]);
  const fl = florDeLis(c, r * 1.25), b = fl.bounds();
  const flor = relieveFlor(c, fl.translate([0, -(b.max[1] - b.min[1]) / 2]), 0.5).translate([0, 0, H + alto - 0.05]);
  c.ponerJuntas([['lapida', disco], ['adorno', M.union([aro, flor])]], [0, 0]);
}
