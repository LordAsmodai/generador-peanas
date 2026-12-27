// =====================================================================
//  Cascos de fútbol de fantasía, uno por tipo de equipo (diseños propios).
//  Todos parten del mismo casco vacío (casqueteBase) y cada modelo añade
//  su cara y sus rasgos. Miran hacia -y, se dibujan con radio 1 y al final
//  se escalan a R. op.cascoModelo elige el equipo ('azar' = cualquiera) y
//  op.cascoAdorno lo de encima (vacío = el propio del equipo).
// =====================================================================

// Lo común: calavera redondeada, con su silueta de lado (nuca, orejeras y hueco de la cara),
// vacía por dentro y abierta por la cara y por abajo. Devuelve las piezas y las herramientas
function casqueteBase(c, R) {
  const { M, CS } = c;
  const k = { c, M, CS, R, t: Math.max(0.27 / R, 0.08), casco: [], metal: [], hueso: [] };
  k.bola = (r, p, n = 16) => M.sphere(r, n).translate(p);
  // un tubo que pasa por varios puntos; el grosor va de r0 a r1
  k.tubo = (pts, r0, r1 = r0) => M.union(pts.slice(1).map((p, i) =>
    M.hull([k.bola(r0 + (r1 - r0) * i / (pts.length - 1), pts[i]), k.bola(r0 + (r1 - r0) * (i + 1) / (pts.length - 1), p)])));
  // cuerpo "gordo" en g: calavera más la parte de abajo, un poco más estrecha
  k.cuerpo = (g) => M.hull([
    M.sphere(1, 64).scale([0.93 + g, 1.1 + g, 1 + g]).translate([0, 0.06, 0]),
    M.sphere(1, 48).scale([0.84 + g, 0.92 + g, 0.4 + g]).translate([0, -0.02, -0.5])]);
  k.poli = (pts) => new CS([c.areaFirmada(pts) < 0 ? pts.slice().reverse() : pts]);
  // figura en el plano de lado (y, z) estirada a lo ancho (x)
  k.deLado = (cs, ancho) => M.extrude(cs, ancho).translate([0, 0, -ancho / 2]).rotate([90, 0, 90]);
  // figura vista de frente (x, z) que atraviesa la cara
  k.deFrente = (cs) => M.extrude(cs, 3).rotate([90, 0, 0]);
  k.perfil = k.poli([[-3, 3], [-3, 0.42], [-0.62, 0.3], [-0.42, 0.12], [-0.42, -0.2], [-0.8, -0.36], [-0.86, -0.8],
    [0.3, -0.84], [0.62, -0.62], [3, -0.55], [3, 3]]).offset(-0.09, 'Round').offset(0.18, 'Round').offset(-0.09, 'Round');
  const interior = k.cuerpo(-0.17);
  k.hueco = M.hull([interior, interior.translate([0, 0, -0.6])]);
  k.cupula = k.cuerpo(0).intersect(k.deLado(k.perfil, 4)).subtract(k.hueco);
  for (const s of [-1, 1]) k.cupula = k.cupula.subtract(M.cylinder(0.5, 0.13, 0.13, 20, true).rotate([0, 90, 0]).translate([s * 0.98, 0.2, -0.12]));   // oídos
  // reborde de metal por todo el filo
  k.metal.push(k.cuerpo(0.06).intersect(k.deLado(k.perfil.subtract(k.perfil.offset(-0.13, 'Round')), 4)));
  return k;
}

// --- Trozos que comparten varios modelos ------------------------------
const PIEZAS_CASCO = {
  // banda en relieve de delante atrás
  banda: (k, ancho = 0.34, g = 0.055) => k.cuerpo(g).intersect(k.deLado(k.perfil, ancho)),
  // una barra de la rejilla a la altura z, que sobresale "fuera"; pico: 0 curva, 1 en punta como un hocico
  barra(k, z, fuera, pico = 0, t = k.t) {
    const l = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 8 - 1, a = u * Math.PI / 2;
      l.push([0.86 * (Math.sin(a) * (1 - pico) + u * pico), -0.5 - fuera * (Math.cos(a) * (1 - pico) + (1 - Math.abs(u)) * pico), z]);
    }
    return k.tubo(l, t);
  },
  // la rejilla sujeta a los lados con remaches; columnas = posiciones x
  rejilla(k, { fuera = 0.86, pico = 0, columnas = [-0.28, 0.28], t = k.t } = {}) {
    const P = PIEZAS_CASCO, res = [P.barra(k, -0.22, fuera, pico, t), P.barra(k, -0.62, fuera - 0.06, pico, t)];
    const yDe = (x, f) => { const u = Math.abs(x) / 0.86; return -0.5 - f * (Math.sqrt(1 - u * u) * (1 - pico) + (1 - u) * pico); };
    for (const x of columnas) res.push(k.tubo([[x, yDe(x, fuera), -0.22], [x, yDe(x, fuera - 0.06), -0.62]], t));
    for (const s of [-1, 1]) res.push(k.tubo([[s * 0.86, -0.5, -0.22], [s * 0.9, -0.3, 0.02]], t), k.bola(0.13, [s * 0.92, -0.3, 0.02]), k.tubo([[s * 0.86, -0.5, -0.62], [s * 0.74, -0.24, -0.6]], t), k.bola(0.12, [s * 0.86, -0.5, -0.62]));   // (la de abajo, enganchada a la mandíbula)
    return res;
  },
  // una placa que tapa la cara entre dos alturas, siguiendo la curva del casco; "agujeros": figuras vistas de frente
  visor(k, z0, z1, agujeros) {
    const caja = k.M.cube([4, 2, z1 - z0]).translate([-2, -2.1, z0]);
    return k.cuerpo(0.03).intersect(caja).subtract(k.hueco).subtract(k.deLado(k.perfil.offset(-0.05), 4)).subtract(k.deFrente(agujeros));
  },
  cresta(k) {                                                        // penacho en abanico, con mechones
    const abanico = [], n = 9;
    for (let i = 0; i < n; i++) {
      const a = (-38 + i * 172 / (n - 1)) * Math.PI / 180, largo = 1.62 - Math.abs(i - 3) * 0.035;
      const dir = (g, r) => [Math.sin(a + g) * r * 1.05 + 0.06, Math.cos(a + g) * r];
      abanico.push(k.poli([dir(-0.2, 0.85), dir(0.2, 0.85), dir(0.24, largo * 0.9), dir(0.2, largo), dir(-0.13, largo * 0.95)]));
    }
    k.casco.push(k.deLado(k.CS.union(abanico).intersect(k.perfil), 0.24));
  },
  cuernos(k) {                                                       // cuernos curvos con su aro
    for (const s of [-1, 1]) {
      const l = [];
      for (let i = 0; i <= 12; i++) { const a = i / 12 * 1.75; l.push([s * (0.72 + Math.sin(a) * 0.82), 0.02 - 0.25 * (i / 12) ** 2, 0.42 + (1 - Math.cos(a)) * 0.85]); }
      k.hueso.push(k.tubo(l, 0.25, 0.06));
      k.metal.push(k.M.cylinder(0.16, 0.34, 0.31, 24, true).rotate([0, s * 90, 0]).translate([s * 0.88, 0.02, 0.43]));
    }
  },
  pinchos(k, grados = [-48, -20, 8, 36, 64], alto = 0.5, radio = 0.17) {   // fila de pinchos de delante atrás
    for (const g of grados) {
      const a = g * Math.PI / 180, n = [0, Math.sin(a), Math.cos(a)];
      k.metal.push(pincho(k.c, [0, 0.06 + n[1] * 1.12, n[2] * 1.02], n, alto, radio));
    }
  },
  liso() {},
};

// --- Los modelos: escala [ancho, largo, alto], cara() y adorno() ------
const CASCOS = {
  // Humanos: el clásico, con rejilla y cresta, cuernos o pinchos al azar
  humanos: { escala: [1, 1, 1],
    cara(k) { k.casco.push(PIEZAS_CASCO.banda(k)); k.metal.push(...PIEZAS_CASCO.rejilla(k)); },
    adorno: (k) => PIEZAS_CASCO[['cresta', 'cuernos', 'pinchos'][entero(0, 2)]](k) },

  // Orcos: ancho y tosco, con dos colmillos que suben de la mandíbula y una chapa remachada de parche
  orcos: { escala: [1.14, 1.04, 0.95],
    cara(k) {
      k.metal.push(...PIEZAS_CASCO.rejilla(k, { fuera: 0.8, columnas: [0], t: k.t * 1.5 }));
      for (const s of [-1, 1]) k.hueso.push(k.tubo([[s * 0.5, -1.12, -0.6], [s * 0.6, -1.4, -0.4], [s * 0.66, -1.5, -0.08], [s * 0.62, -1.46, 0.3]], 0.17, 0.05));
      const parche = k.cuerpo(0.08).intersect(k.M.cube([0.85, 0.95, 2]).translate([0.12, -0.45, 0.3]));
      k.metal.push(parche);
      for (const [x, y] of [[0.26, -0.3], [0.26, 0.35], [0.74, -0.25], [0.74, 0.32]]) {
        const z = Math.sqrt(Math.max(0, 1 - (x / 1.01) ** 2 - ((y - 0.06) / 1.18) ** 2)) * 1.08;
        k.metal.push(k.bola(0.1, [x, y, z]));
      }
    },
    adorno(k) { for (const s of [-1, 1]) k.metal.push(pincho(k.c, [s * 0.86, 0.1, 0.36], [s, 0, 0.35], 0.62, 0.24)); } },

  // Goblins: capucha de punta caída, orejas largas y rejilla torcida
  goblins: { escala: [0.95, 0.95, 0.95],
    cara(k) {
      const torcida = PIEZAS_CASCO.rejilla(k, { fuera: 0.8, columnas: [-0.36, 0.12] });
      k.metal.push(...torcida);
      for (const s of [-1, 1]) {                                      // orejas en punta, con su hueco
        const oreja = k.M.hull([k.bola(0.13, [s * 0.86, 0.02, -0.1]), k.bola(0.13, [s * 0.9, 0.2, 0.3]), k.bola(0.12, [s * 1.35, 0.3, 0.36]), k.bola(0.06, [s * 1.95, 0.5, 0.42])]);
        const surco = k.M.hull([k.bola(0.09, [s * 1.12, 0.03, 0.12]), k.bola(0.05, [s * 1.6, 0.26, 0.33])]);
        k.casco.push(oreja.subtract(surco));
      }
      k.hueso.push(k.tubo([[0.32, -1.24, -0.6], [0.36, -1.36, -0.32], [0.35, -1.34, -0.05]], 0.12, 0.04));   // un diente suelto
    },
    adorno(k) {
      const p = [[0, 0.1, 0.42, 0.72], [0, 0.25, 0.98, 0.42], [0, 0.55, 1.4, 0.26], [0, 0.95, 1.52, 0.17], [0, 1.28, 1.34, 0.11]];
      for (let i = 1; i < p.length; i++) k.casco.push(k.M.hull([k.bola(p[i - 1][3], p[i - 1].slice(0, 3), 24), k.bola(p[i][3], p[i].slice(0, 3), 24)]));
      k.metal.push(k.bola(0.19, [0, 1.36, 1.22]));                    // el cascabel de la punta
    } },

  // Elfos: estrecho y alargado, rejilla en pico y alas a los lados
  elfos: { escala: [0.9, 1.08, 1.02],
    cara(k) {
      k.casco.push(PIEZAS_CASCO.banda(k, 0.2, 0.1));
      k.metal.push(...PIEZAS_CASCO.rejilla(k, { fuera: 0.92, pico: 0.65, columnas: [0] }));
      k.metal.push(k.tubo([[0, -0.98, 0.42], [0, -1.22, 0.12], [0, -1.41, -0.22]], k.t * 1.1));   // nasal
    },
    adorno(k) {
      for (const s of [-1, 1]) {
        [[72, 1.5], [54, 1.45], [36, 1.3], [18, 1.1]].forEach(([g, largo], i) => {               // plumas en abanico
          const a = g * Math.PI / 180, x = 0.93 + 0.05 * (3 - i) * 0.6;
          const pluma = k.M.hull([k.bola(0.15, [0, 0, 0]), k.bola(0.17, [0, Math.cos(a) * largo * 0.7, Math.sin(a) * largo * 0.7]), k.bola(0.05, [0, Math.cos(a) * largo, Math.sin(a) * largo])]);
          k.metal.push(pluma.scale([0.75, 1, 1]).rotate([0, s * 9, 0]).translate([s * x, -0.05, 0.12]));
        });
        k.metal.push(k.bola(0.22, [s * 0.94, -0.05, 0.12]));
      }
    } },

  // Enanos: redondo, con aros cruzados remachados y una barba trenzada de metal
  enanos: { escala: [1.1, 1, 0.92],
    cara(k) {
      k.metal.push(PIEZAS_CASCO.banda(k, 0.3, 0.07));
      k.metal.push(k.cuerpo(0.07).intersect(k.M.cube([4, 0.3, 3]).translate([-2, -0.02, 0.05])));   // aro de oreja a oreja
      for (const g of [-55, -28, 28, 55]) { const a = g * Math.PI / 180; k.metal.push(k.bola(0.1, [Math.sin(a) * 1.0, 0.13, Math.cos(a) * 1.06]), k.bola(0.1, [0, 0.06 + Math.sin(a) * 1.16, Math.cos(a) * 1.07])); }
      k.metal.push(k.tubo([[0, -1.0, 0.4], [0, -1.16, 0.1], [0, -1.2, -0.1]], 0.13, 0.17), PIEZAS_CASCO.barra(k, -0.28, 0.66, 0, k.t * 1.3));
      for (let i = -3; i <= 3; i++) {                                 // barba: trenzas gruesas con sus nudos
        const a = i * 0.36, x = Math.sin(a) * 0.84, y = -0.5 - Math.cos(a) * 0.66, baja = -0.62 - 0.1 * (3 - Math.abs(i)) / 3;
        k.hueso.push(k.tubo([[x, y, -0.3], [x * 0.96, y - 0.1, (baja - 0.3) / 2], [x * 0.86, y - 0.06, baja]], 0.16, 0.1), k.bola(0.17, [x * 0.97, y - 0.08, -0.46]));
      }
    },
    adorno(k) { k.metal.push(k.M.cylinder(0.2, 0.26, 0.2, 24).translate([0, 0.08, 1]), k.bola(0.18, [0, 0.08, 1.25])); } },

  // No muertos: cara de calavera, grietas y una fila de vértebras por cresta
  nomuertos: { escala: [0.98, 1, 1.02],
    cara(k) {
      const CS = k.CS;
      const ojos = CS.circle(0.23, 24).scale([1, 1.05]).translate([0.36, 0.1]).add(CS.circle(0.23, 24).scale([1, 1.05]).translate([-0.36, 0.1]))
        .add(k.poli([[0, -0.02], [0.13, -0.26], [-0.13, -0.26]]));
      k.hueso.push(PIEZAS_CASCO.visor(k, -0.36, 0.5, ojos));
      for (const z of [-0.36, -0.7]) k.hueso.push(PIEZAS_CASCO.barra(k, z, 0.42, 0, k.t * 1.1));
      for (let i = -3; i <= 3; i++) { const a = i * 0.34, x = Math.sin(a) * 0.84, y = -0.5 - Math.cos(a) * 0.43; k.hueso.push(k.tubo([[x, y, -0.36], [x, y, -0.7]], 0.115)); }
      const grieta = (pts) => new CS(pts.slice(1).map((p, i) => { const q = pts[i], l = Math.hypot(p[0] - q[0], p[1] - q[1]), n = [-(p[1] - q[1]) / l * 0.05, (p[0] - q[0]) / l * 0.05];
        const r = [[q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]], [p[0] + n[0], p[1] + n[1]]]; return k.c.areaFirmada(r) < 0 ? r.reverse() : r; }));
      // grietas marcadas en lo alto (sin atravesar la pared)
      const rajas = k.M.extrude(grieta([[0.3, -0.75], [0.5, -0.5], [0.38, -0.25], [0.62, 0.02], [0.5, 0.3]]).add(grieta([[0.38, -0.25], [0.2, -0.05], [0.26, 0.2]]))
        .add(grieta([[-0.7, 0.05], [-0.48, 0.25], [-0.55, 0.5], [-0.32, 0.75]])), 3);
      k.cupula = k.cupula.subtract(rajas.subtract(k.cuerpo(-0.09)));
    },
    adorno(k) {
      for (const g of [-34, -10, 14, 38, 62, 86]) {
        const a = g * Math.PI / 180, p = [0, 0.06 + Math.sin(a) * 1.13, Math.cos(a) * 1.03];
        k.hueso.push(k.bola(0.2, p), pincho(k.c, p, [0, Math.sin(a + 0.35), Math.cos(a + 0.35)], 0.42, 0.13));
      }
    } },

  // Hombres rata: hocico en punta, orejas en hoja mordidas y dos paletas
  ratas: { escala: [0.92, 1.04, 0.92],
    cara(k) {
      k.casco.push(PIEZAS_CASCO.banda(k, 0.24));
      k.metal.push(...PIEZAS_CASCO.rejilla(k, { fuera: 1.3, pico: 0.8, columnas: [-0.4, 0.4] }));
      k.metal.push(k.tubo([[0, -0.98, 0.42], [0, -1.4, 0.12], [0, -1.8, -0.2]], k.t * 1.3), k.bola(0.17, [0, -1.84, -0.18]));   // hocico
      for (const s of [-1, 1]) k.hueso.push(k.M.hull([k.bola(0.1, [s * 0.1, -1.76, -0.26]), k.bola(0.07, [s * 0.1, -1.78, -0.66])]));
    },
    adorno(k) {
      for (const s of [-1, 1]) {
        // en hoja, inclinada hacia fuera y atrás, con un mordisco y hundida por delante
        const C = k.CS, hoja = C.hull([C.circle(0.3, 28).translate([0, 0.25]), C.circle(0.2, 20).translate([0.06, 0.6]), C.circle(0.05, 12).translate([0.16, 1.02]), C.circle(0.16, 16)]);
        const mordida = hoja.subtract(k.poli([[0.5, 0.42], [0.12, 0.55], [0.5, 0.66]])).offset(-0.02, 'Round').offset(0.02, 'Round');
        let oreja = k.M.extrude(mordida, 0.22).subtract(k.M.extrude(hoja.offset(-0.12, 'Round').translate([-0.03, 0]), 0.2).translate([0, 0, 0.12])).rotate([90, 0, 0]);
        if (s < 0) oreja = oreja.mirror([1, 0, 0]);
        k.casco.push(oreja.rotate([-22, s * 48, s * 14]).translate([s * 0.7, 0.22, 0.52]));
      }
    } },

  // Guerreros del caos: yelmo cerrado con ranuras y cuernos de carnero
  caos: { escala: [1.06, 1.04, 1.04],
    cara(k) {
      const ojo = k.poli([[0.1, -0.02], [0.62, 0.24], [0.6, 0.03], [0.16, -0.16]]), rendijas = [];
      for (const x of [-0.36, -0.12, 0.12, 0.36]) rendijas.push(k.CS.square([0.11, 0.36], true).translate([x, -0.56]));
      k.metal.push(PIEZAS_CASCO.visor(k, -0.84, 0.5, ojo.add(ojo.mirror([1, 0])).add(k.CS.union(rendijas))));
      k.metal.push(k.tubo([[0, -1.0, 0.42], [0, -1.13, 0.1], [0, -1.12, -0.3]], 0.1, 0.13), PIEZAS_CASCO.banda(k, 0.26, 0.09));
    },
    adorno(k) {
      for (const s of [-1, 1]) {
        const l = [];
        for (let i = 0; i <= 22; i++) { const u = i / 22, a = u * 5.0, r = 0.62 - 0.36 * u; l.push([s * (0.92 + 0.42 * u), 0.2 + Math.sin(a) * r, 0.12 + Math.cos(a) * r]); }
        k.hueso.push(k.tubo(l, 0.24, 0.07));
      }
    } },

  // Hombres lagarto: vela de espinas, colmillos arriba y abajo, y escamas
  lagartos: { escala: [0.96, 1.1, 0.92],
    cara(k) {
      k.metal.push(...PIEZAS_CASCO.rejilla(k, { fuera: 1.0, pico: 0.35, columnas: [] }));
      const f = (u, d) => [0.86 * (Math.sin(u * Math.PI / 2) * 0.65 + u * 0.35), -0.5 - d * (Math.cos(u * Math.PI / 2) * 0.65 + (1 - Math.abs(u)) * 0.35)];
      for (const u of [-0.6, -0.36, -0.12, 0.12, 0.36, 0.6]) {
        const [x, y] = f(u, 1), [x2, y2] = f(u + 0.12, 0.94);
        k.hueso.push(k.tubo([[x, y, -0.22], [x, y + 0.02, -0.48]], 0.11, 0.045));
        if (u < 0.6) k.hueso.push(k.tubo([[x2, y2, -0.62], [x2, y2, -0.36]], 0.11, 0.045));
      }
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {   // escamas en filas
        const a = (28 + j * 19) * Math.PI / 180, b = (-38 + i * 30 + (j % 2) * 15) * Math.PI / 180;
        const n = [s * Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
        k.casco.push(k.bola(0.15, [n[0] * 0.89, 0.06 + n[1] * 1.06, n[2] * 0.96], 12));
      }
    },
    adorno(k) {
      const punta = (g, r) => { const a = g * Math.PI / 180; return [0.06 + Math.sin(a) * r * 1.08, Math.cos(a) * r]; };
      const espinas = [[-30, 1.5], [-2, 1.85], [26, 1.95], [54, 1.85], [82, 1.6]], vela = [punta(-44, 0.9)];
      espinas.forEach(([g, r], i) => { vela.push(punta(g, r - 0.05)); const n = espinas[i + 1]; if (n) vela.push(punta((g + n[0]) / 2, Math.min(r, n[1]) - 0.3)); });
      vela.push(punta(96, 0.9), punta(60, 0.86), punta(26, 0.86), punta(-8, 0.86));
      k.casco.push(k.deLado(k.poli(vela).intersect(k.perfil), 0.17));
      for (const [g, r] of espinas) { const p = punta(g, 0.98), q = punta(g, r); k.hueso.push(k.tubo([[0, p[0], p[1]], [0, q[0], q[1]]], 0.14, 0.06)); }
    } },
};

function casco(c) {
  const { M, mm, op } = c;
  const nombres = Object.keys(CASCOS);
  const nombre = op.cascoModelo === 'azar' ? nombres[entero(0, nombres.length - 1)] : (CASCOS[op.cascoModelo] ? op.cascoModelo : 'humanos');
  const modelo = CASCOS[nombre], R = Math.max(2.5, 0.16 * mm);
  const k = casqueteBase(c, R);
  modelo.cara(k);
  const cuernosAntes = k.hueso.length;
  if (op.cascoAdorno && PIEZAS_CASCO[op.cascoAdorno]) PIEZAS_CASCO[op.cascoAdorno](k); else modelo.adorno(k);
  k.casco.push(k.cupula);
  // de pie, un poco echado hacia atrás, o (solo los de humanos sin cuernos) tumbado de lado
  const tumbado = nombre === 'humanos' && k.hueso.length === cuernosAntes && azar() < 0.25;
  const g = tumbado ? [0, (azar() < 0.5 ? -1 : 1) * 72, 0] : [entre(-8, 0), 0, 0], [ex, ey, ez] = modelo.escala;
  const res = [];
  for (const [tipo, lista] of [['casco_' + nombre, k.casco], ['metal', k.metal], ['hueso', k.hueso]]) {
    if (!lista.length) continue;
    // (se vacía también lo que asome por dentro)
    const m = M.union(lista).subtract(k.hueco).scale([R * ex, R * ey, R * ez]).rotate(g);
    if (!m.isEmpty()) res.push([tipo, m]);
  }
  res.vacio = true;                                                  // sin pie en el centro (se vería por dentro)
  res.mira = true;                                                   // la cara, hacia fuera de la peana
  return res;
}
