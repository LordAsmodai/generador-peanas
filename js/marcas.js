// =====================================================================
//  Marcas: elementos que el usuario coloca pinchando en el visor.
//  Cada marca es { tipo, x, y } en mm (x, y sobre la peana; 0,0 = centro).
//  - pasoReservarMarcas (al principio): aparta ese trozo de borde para que
//    los elementos al azar no caigan encima.
//  - pasoMarcas (al final): construye cada elemento con su paso normal y lo
//    lleva a la marca. Va al final para que poner o quitar marcas no cambie
//    el reparto al azar del resto.
// =====================================================================

// Lo que se puede marcar, con su nombre en pantalla
const MARCABLES = [
  ['rocas', 'Rocas'], ['cristales', 'Cristales'], ['setas', 'Setas'], ['hierba', 'Hierba alta'],
  ['raices', 'Raíz'], ['tentaculos', 'Tentáculos'], ['calavera', 'Calavera'], ['columna', 'Columna rota'],
  ['escombros', 'Escombros'], ['lapidas', 'Lápida'], ['armas', 'Arma clavada'], ['barriles', 'Barril'],
  ['cajas', 'Caja'], ['cofre', 'Cofre'], ['muro', 'Muro de ladrillo'],
  ['emblema', 'Losa con flor de lis'], ['sello', 'Sello de cera'], ['velas', 'Velas'],
  ['hoguera', 'Hoguera'], ['cadenas', 'Cadena con grillete'], ['libros', 'Libros'], ['huesos', 'Huesos'],
  ['casquillos', 'Casquillos'], ['municion', 'Caja de munición'], ['poste', 'Poste de anotación'], ['dientes', 'Dientes'],
  ['pelota', 'Pelota con pinchos'], ['casco', 'Casco'], ['guante', 'Guante'], ['hombrera', 'Hombreras'],
  ['bomba', 'Bomba'], ['motosierra', 'Motosierra'], ['puno', 'Puño americano'], ['cepo', 'Cepo'],
  ['bota', 'Bota perdida'], ['jarra', 'Jarra de cerveza'], ['botiquin', 'Botiquín'], ['silbato', 'Silbato'],
  ['tronco', 'Tronco caído'], ['hielo', 'Hielo'], ['pico', 'Pico de minero'], ['bidon', 'Bidón de metal'],
  ['banderin', 'Banderín del equipo'], ['trofeo', 'Trofeo'],
  ['crater', 'Cráter'], ['surcos', 'Surcos de placaje'], ['huellas', 'Huellas de botas'],   // estos tres, en destrozos.js
  ['lineaV', 'Línea del campo ↕ (de delante a atrás)'], ['lineaH', 'Línea del campo ↔ (de lado a lado)'],
  ['escudo', 'Tu escudo (en el suelo)'],
  ['agujero', 'Agujero para el pie'], ['ranura', 'Ranura para la barra'],          // no son elementos: los hace montar() (base.js)
];
// Cuánto de cada cosa sale en una marca (el mismo "nivel" que en los deslizadores)
const NIVEL_MARCA = { cristales: 2, setas: 2 };

// Lleva la marca dentro de la peana y calcula su ángulo (90 = fondo, 270 = delante)
function sitioMarca(c, m) {
  let { x, y } = m;
  const d = Math.hypot(x, y), lim = c.radioEn(d > 0.5 ? Math.atan2(y, x) * 180 / Math.PI : 270) - 1;
  if (d > lim) { x *= lim / d; y *= lim / d; }
  return { x, y, d: Math.min(d, lim), ang: d > 0.5 ? Math.atan2(y, x) * 180 / Math.PI : 270 };
}

function pasoReservarMarcas(c) {
  for (const m of c.op.marcas || []) {
    if (m.tipo === 'agujero' || m.tipo === 'ranura' || m.tipo === 'lineaV' || m.tipo === 'lineaH' || m.tipo === 'surcos' || m.tipo === 'huellas') continue;
    const s = sitioMarca(c, m);
    if (s.d > c.Rt * 0.45) c.ocupado.push([s.ang, 30]);   // solo las de cerca del borde quitan sitio en el borde
  }
}

function pasoMarcas(c) {
  const marcas = c.op.marcas || [];
  if (!marcas.length) return;
  const PASO_DE = {
    cristales: pasoCristales, setas: pasoSetas, raices: pasoRaices, tentaculos: pasoTentaculos,
    calavera: pasoCalaveras, columna: pasoColumna, escombros: pasoEscombros, lapidas: pasoLapidas,
    armas: pasoArmas, barriles: pasoBarriles, cajas: pasoCajas, cofre: pasoCofres, muro: pasoMuro,
    emblema: pasoEmblema, sello: pasoSellos, velas: pasoVelas,
    hoguera: pasoHoguera, cadenas: pasoCadenas, libros: pasoLibros, huesos: pasoHuesos, casquillos: pasoCasquillos,
    tronco: pasoTronco, hielo: pasoHielo, pico: pasoPico, bidon: pasoBidon, municion: pasoMunicion, poste: pasoPoste, dientes: pasoDientes,
    pelota: pasoDeporte, casco: pasoDeporte, guante: pasoDeporte, hombrera: pasoDeporte,
    bomba: pasoDeporte, motosierra: pasoDeporte, puno: pasoDeporte, cepo: pasoDeporte,
    bota: pasoDeporte, jarra: pasoDeporte, botiquin: pasoDeporte, silbato: pasoDeporte, banderin: pasoDeporte, trofeo: pasoDeporte,
  };
  const { H, ks, mm } = c;
  for (const m of marcas) {
    const s = sitioMarca(c, m);
    const piezas = [];
    // Un "contexto prestado": igual que el de verdad, pero lo que se pone se guarda aparte,
    // el hueco del borde es siempre el de la marca y no hay límite de objetos grandes
    const sub = Object.create(c);
    sub.poner = sub.ponerFijo = (tipo, pieza) => piezas.push([tipo, pieza]);
    sub.ponerJuntas = (lista) => piezas.push(...lista);      // (las armas y los cofres se ponen así)
    sub.sitio = null;                                      // donde se marca, ahí va
    sub.ocupado = [];
    sub.avisos = [];
    sub.cupo = 9;
    let dado = false;
    sub.tomarHueco = () => (dado ? null : (dado = true, s.ang));
    if (m.tipo === 'rocas') {
      for (let j = 0, n = entero(2, 3); j < n; j++) {
        const tam = (j === 0 ? entre(3.6, 5.2) : entre(1.8, 3)) * ks;
        piezas.push(['roca', c.roca(tam).translate([j ? entre(-2.2, 2.2) * ks : 0, j ? entre(-2.2, 2.2) * ks : 0, H])]);
      }
    } else if (m.tipo === 'hierba') {
      piezas.push(['hierba', c.mata(entre(0.16, 0.22) * mm).translate([0, 0, H])]);
      for (let j = 0; j < 4; j++) {
        const t = entre(0, Math.PI * 2), r = entre(0.8, 1.8) * ks;
        piezas.push(['hierba', c.mata(entre(0.1, 0.17) * mm).translate([Math.cos(t) * r, Math.sin(t) * r, H])]);
      }
    } else {
      const paso = PASO_DE[m.tipo];
      if (!paso) continue;
      sub.N = new Proxy({ [m.tipo]: NIVEL_MARCA[m.tipo] ?? 1 }, { get: (o, k) => o[k] | 0 });
      if (m.tipo === 'armas') sub.k = 0.5;                   // una sola arma
      paso(sub);
    }
    if (!piezas.length) continue;
    // La primera pieza es la principal (el barril, el cristal grande, la calavera...): va a la marca
    // Si la marca está tan al borde que la pieza se saldría (y se cortaría), se mete lo justo hacia dentro
    const b = piezas[0][1].boundingBox();
    const radioPieza = Math.max(b.max[0] - b.min[0], b.max[1] - b.min[1]) / 2;
    const cabe = Math.max(0, c.radioEn(s.ang) - 0.3 - radioPieza);
    if (radioPieza < c.Rt * 0.5 && s.d > cabe) { s.x *= cabe / s.d; s.y *= cabe / s.d; }   // (un muro largo, no)
    const dx = s.x - (b.min[0] + b.max[0]) / 2, dy = s.y - (b.min[1] + b.max[1]) / 2;
    // todo sube junto según el terreno de la marca (si no, en un desnivel una pieza podría quedarse
    // en el aire); el muro no, que es largo y cada ladrillo sigue el terreno
    const movidas = piezas.map(([tipo, pieza]) => [tipo, pieza.translate([dx, dy, 0])]);
    if (m.tipo === 'muro') for (const [tipo, pieza] of movidas) c.poner(tipo, pieza);
    else c.ponerJuntas(movidas, [s.x, s.y]);
  }
}
