// =====================================================================
//  Más cosas de fantasía: hoguera, cadenas con grillete y libros.
//  Se ponen cerca del borde con ponerJuntoAlBorde (imperial.js): cada
//  objeto se hace alrededor de (0, 0), con z = 0 a ras de suelo.
// =====================================================================

// Hoguera: troncos en forma de tienda con llamas dentro, brasas y un círculo de piedras
function pasoHoguera(c) {
  const { M, CS, N, mm } = c;
  for (let i = 0, n = cuantos(c, N.hoguera); i < n; i++) {
    const R = Math.max(2.6, 0.2 * mm);                       // radio del círculo de piedras
    const piedras = [], troncos = [], llamas = [];
    const np = Math.max(7, Math.round(R * 2.6));
    for (let k = 0; k < np; k++) {
      const a = (k / np) * Math.PI * 2 + entre(-0.12, 0.12);
      piedras.push(c.guijarro(entre(1.3, 1.7) * Math.max(0.95, 0.065 * mm)).translate([Math.cos(a) * R, Math.sin(a) * R, 0]));
    }
    const rt = Math.max(0.45, 0.034 * mm), alto = R * 1.05;
    for (let k = 0, nt = entero(4, 5); k < nt; k++) {         // troncos apoyados unos en otros
      const a = (k / nt) * Math.PI * 2 + entre(-0.2, 0.2);
      troncos.push(capsula(c, [Math.cos(a) * R * 0.62, Math.sin(a) * R * 0.62, rt * 0.6], [Math.cos(a) * 0.25, Math.sin(a) * 0.25, alto], rt));
    }
    for (let k = 0; k < 2; k++) {                             // dos troncos tumbados, cruzados
      const a = entre(0, Math.PI) + k * Math.PI / 2, l = R * 0.55;
      troncos.push(capsula(c, [Math.cos(a) * l, Math.sin(a) * l, rt * 0.7], [-Math.cos(a) * l, -Math.sin(a) * l, rt * 0.7], rt * 0.9));
    }
    for (let k = 0; k < 5; k++) {                             // llamas: lenguas finas, la del centro más alta
      const a = (k / 4) * Math.PI * 2 + entre(-0.3, 0.3), d = k ? R * 0.16 : 0, r = (k ? 0.15 : 0.2) * R, alto = (k ? 2.6 : 3.4);
      llamas.push(M.sphere(r, 14).scale([1, 1, alto]).translate([Math.cos(a) * d, Math.sin(a) * d, r * alto * 0.8])
        .warp(v => { v[0] += Math.sin(v[2] * 1.3 + k) * 0.12 * v[2]; }));
    }
    // brasas: una torta baja con bultitos
    const brasas = M.extrude(CS.circle(R * 0.78, 32), 0.45).translate([0, 0, -0.2]).refineToLength(0.35)
      .warp(v => { if (v[2] > 0.2) v[2] += 0.18 * ruido(v[0] * 1.6, v[1] * 1.6, 7, c.semR + 300); });
    const giro = entre(0, 360);
    const piezas = [['roca', M.union(piedras)], ['brasas', brasas], ['madera', M.union(troncos)], ['llama', M.union(llamas)]];
    if (!ponerJuntoAlBorde(c, piezas.map(([t, m]) => [t, m.rotate([0, 0, giro])]), i === 0)) break;
  }
}

// Cadena: eslabones que alternan tumbado y de pie, con un grillete abierto en una punta
function pasoCadenas(c) {
  const { M, CS, N, mm } = c;
  // un eslabón: un óvalo alargado (como un estadio) hueco, tumbado, a lo largo de x
  const estadio = (largo, ancho) => CS.square([largo - ancho, ancho], true)
    .add(CS.circle(ancho / 2, 20).translate([-(largo - ancho) / 2, 0])).add(CS.circle(ancho / 2, 20).translate([(largo - ancho) / 2, 0]));
  for (let i = 0, n = cuantos(c, N.cadenas); i < n; i++) {
    const L = Math.max(2.4, 0.13 * mm), W = L * 0.58, t = Math.max(0.32, L * 0.13);
    const eslabon = M.extrude(estadio(L, W).subtract(estadio(L - 2 * t, W - 2 * t)), t * 2, 0, 0, 1).translate([0, 0, -t]);
    const paso = L - 2 * t, piezas = [];
    let x = 0, y = 0, ang = 0;
    for (let k = 0, nk = entero(5, 8); k < nk; k++) {
      let m = k % 2 ? eslabon.rotate([90, 0, 0]).translate([0, 0, W / 2 - 0.15]) : eslabon.translate([0, 0, t * 0.8]);
      piezas.push(m.rotate([0, 0, ang]).translate([x, y, 0]));
      ang += entre(-18, 18);
      x += Math.cos(ang * Math.PI / 180) * paso; y += Math.sin(ang * Math.PI / 180) * paso;
    }
    // grillete: un aro grueso abierto por un lado, tumbado al final de la cadena
    const rg = L * 0.75;
    const aro = CS.circle(rg, 40).subtract(CS.circle(rg - t * 2.2, 40)).subtract(CS.square([rg, rg * 0.7]).translate([rg * 0.35, -rg * 0.35]));
    const d = L * 0.5 + rg - t, ca = Math.cos(ang * Math.PI / 180), sa = Math.sin(ang * Math.PI / 180);
    piezas.push(M.extrude(aro, t * 2.2).rotate([0, 0, ang + 180]).translate([x - ca * paso + ca * d, y - sa * paso + sa * d, 0]));
    if (!ponerJuntoAlBorde(c, [['metal', M.union(piezas).rotate([0, 0, entre(0, 360)])]], i === 0)) break;
  }
}

// Libros: una pila de 2 o 3 tomos algo girados y un pergamino enrollado al lado
function pasoLibros(c) {
  const { M, N, mm } = c;
  // un libro con el lomo en -x: tapas de cuero y las hojas que se ven por los otros tres lados
  const libro = (L, W, T) => {
    const tapa = 0.2, hojas = T - 2 * tapa;
    const cuero = M.cube([L, W, T], true).subtract(M.cube([L * 2, W * 2, hojas], true).translate([L + (-L / 2 + 0.3), 0, 0]));
    const papel = M.cube([L - 0.42, W - 0.24, hojas + 0.02], true).translate([0.09, 0, 0]);
    return [cuero, papel];
  };
  for (let i = 0, n = cuantos(c, N.libros); i < n; i++) {
    const tapas = [], papeles = [];
    let z = 0;
    for (let k = 0, nk = entero(2, 3); k < nk; k++) {
      const e = entre(0.85, 1.25) * (1 - k * 0.1);
      const L = Math.max(3.8, 0.25 * mm) * e, W = L * 0.72, T = Math.max(0.9, 0.06 * mm) * entre(0.8, 1.3);
      const giro = entre(-25, 25) + (k % 2) * 180;
      const [cuero, papel] = libro(L, W, T).map(m => m.rotate([0, 0, giro]).translate([entre(-0.3, 0.3), entre(-0.3, 0.3), z + T / 2 - 0.1]));
      tapas.push(cuero); papeles.push(papel);
      z += T - 0.05;
    }
    // pergamino enrollado, tumbado al lado de la pila
    const rp = Math.max(0.45, 0.03 * mm), lp = Math.max(3, 0.2 * mm), a = entre(0, 360);
    const d = Math.max(3.4, 0.24 * mm);
    papeles.push(M.cylinder(lp, rp, rp, 16, true).rotate([0, 90, a]).translate([Math.cos(a * Math.PI / 180 + 1.4) * d, Math.sin(a * Math.PI / 180 + 1.4) * d, rp * 0.85]));
    if (!ponerJuntoAlBorde(c, [['cuero', M.union(tapas)], ['pergamino', M.union(papeles)]], i === 0)) break;
  }
}
