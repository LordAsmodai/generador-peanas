// =====================================================================
//  Peanas de templo: segunda zona de suelo con una franja de piedra
//  (con texto si se quiere), aro alrededor del borde con inscripción
//  y medallón central con la flor de lis (florDeLis está en imperial.js).
//  Las inscripciones usan siempre la letra romana (Cinzel).
// =====================================================================
const LETRA_INSCRIPCION = 'cinzel';

// ------------------------------------------------------------------
//  Segunda zona: el suelo de siempre en un lado y otro suelo en el otro,
//  con una franja de piedra recta entre los dos. Se hace llamando dos
//  veces a pasoSuelo, cada vez con la otra mitad tapada (como un hueco).
// ------------------------------------------------------------------
function sueloConZona(c) {
  const { M, CS, op, H, E, Rt, mm } = c;
  const az = entre(0, 360), ca = Math.cos(az * Math.PI / 180), sa = Math.sin(az * Math.PI / 180);
  const d = op.zona === 'mitad' ? 0 : c.radioEn(az) * 0.3;          // dónde va la franja (a lo ancho de la peana)
  const wf = Math.max(2.2, 0.13 * mm), L = Rt * 4;       // franja de unos 13 cm
  const normal = (x, y) => x * ca + y * sa;               // cuánto se aleja un punto hacia el lado de la zona
  const ladoA = CS.square([L, L]).translate([d - wf / 2 - L, -L / 2]).rotate(az);
  const ladoB = CS.square([L, L]).translate([d + wf / 2, -L / 2]).rotate(az);
  const franja = CS.square([wf, L]).translate([d - wf / 2, -L / 2]).rotate(az);
  const h0 = c.hueco;
  const pasada = (suelo, propia, otra, fuera) => {
    const c2 = { ...c, op: { ...op, suelo }, tipoSuelo: 'suelo_' + suelo, enZona: true, zonaCS: propia, fueraZona: fuera };
    c2.hueco = h0 ? h0.add(otra).add(franja) : otra.add(franja);
    c2.anadirHueco = (cs) => { c2.hueco = c2.hueco.add(cs); };
    pasoSuelo(c2);
  };
  pasada(op.suelo, ladoA, ladoB, (x, y) => normal(x, y) > d - wf / 2);
  pasada(op.suelo2 || 'ladrillos', ladoB, ladoA, (x, y) => normal(x, y) < d + wf / 2);

  // la franja: un poco más alta que los dos suelos, con las aristas de arriba biseladas
  const alto = Math.max(0.9, c.altoDe(op.suelo), c.altoDe(op.suelo2)) + 0.1;
  let cs = franja.intersect(c.contorno(0.5, 96));
  if (h0) cs = cs.subtract(h0);
  if (cs.isEmpty()) return;
  const piezas = [['lapida', M.extrude(cs, alto + E - 0.2).translate([0, 0, H - E])
                    .add(M.extrude(cs.offset(-0.2, 'Round'), 0.25).translate([0, 0, H + alto - 0.25]))]];
  if (op.franjaTexto) {
    const Rc = c.radioEn(az + 90), cuerda = 2 * Math.sqrt(Math.max(0, Rc * Rc - d * d));
    const t = textoPlano(c, op.franjaTexto, wf * 0.58, LETRA_INSCRIPCION, cuerda * 0.8);
    if (t) {
      let letras = t.cs.translate([0, -t.alto / 2]).rotate(90).translate([d, 0]).rotate(az);
      if (h0) letras = letras.subtract(h0);
      piezas.push(['letras', M.extrude(letras, 0.45).translate([0, 0, H + alto - 0.15])]);
    }
  }
  if (!c.alt) { c.ponerJuntas(piezas, [d * ca, d * sa]); return; }
  // con escalones la franja cruza varios niveles: se pone a trozos de 1,5 mm, cada uno a la altura de su sitio
  // (como las baldosas); si no, la parte que pasa por encima del nivel de abajo quedaría flotando
  const paso = 1.5, lim = Math.max(c.tx, c.ty) + 1;
  for (let s = -lim; s < lim; s += paso) {
    const tira = M.extrude(CS.square([wf + 2, paso]).translate([d - wf / 2 - 1, s]).rotate(az), 60).translate([0, 0, -20]);
    const trozos = piezas.map(([t, m]) => [t, m.intersect(tira)]).filter(([, m]) => !m.isEmpty());
    const sm = s + paso / 2;
    if (trozos.length) c.ponerJuntas(trozos, [d * ca - sm * sa, d * sa + sm * ca]);
  }
}

// ------------------------------------------------------------------
//  Aro alrededor del borde: un anillo de metal más alto que el suelo,
//  liso o con una inscripción que da la vuelta (repetida hasta llenarlo)
// ------------------------------------------------------------------
// Un camino por una elipse de semiejes a, b (en las redondas, a = b): en(s) da el punto que está
// a s mm de arco desde arriba (0, b), yendo en el sentido de las agujas del reloj, y su normal hacia fuera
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
