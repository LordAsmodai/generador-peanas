// =====================================================================
//  El catálogo: qué elementos, ambientes y géneros hay. Lo usan la
//  pantalla (app.js), la galería de fotos (galeria.js) y las pruebas.
// =====================================================================

// Elementos que se pueden elegir (nombre en pantalla y valor inicial)
const ELEMENTOS = [
  ['rocas',      'Rocas',             2],
  ['cristales',  'Cristales',         1],
  ['setas',      'Setas',             0],
  ['raices',     'Raíces',            0],
  ['tentaculos', 'Tentáculos',        0],
  ['calavera',   'Calaveras',         0],
  ['columna',    'Columna rota',      0],
  ['charco',     'Charco',            1],
  ['pared',      'Pared de cueva',    0],
  ['hierba',     'Hierba alta',       0],
  ['muro',       'Muro de ladrillo',  0],
  ['escombros',  'Escombros',         0],
  ['lapidas',    'Lápidas',           0],
  ['armas',      'Armas clavadas',    0],
  ['railes',     'Raíles de mina',    0],
  ['barriles',   'Barriles',          0],
  ['cajas',      'Cajas',             0],
  ['cofre',      'Cofres',            0],
  ['tronco',     'Tronco caído',      0],
  ['hielo',      'Hielo',             0],
  ['pico',       'Pico y pala',       0],
  ['bidon',      'Bidones de metal',  0],
  ['emblema',    'Losa con flor de lis', 0],
  ['sello',      'Sellos de cera',    0],
  ['velas',      'Velas',             0],
  ['hoguera',    'Hoguera',           0],
  ['cadenas',    'Cadenas',           0],
  ['libros',     'Libros',            0],
  ['huesos',     'Huesos',            0],
  ['cables',     'Cables',            0],
  ['casquillos', 'Casquillos',        0],
  ['municion',   'Caja de munición',  0],
  ['alambre',    'Alambre de espino', 0],
  ['pelota',     'Pelota con pinchos', 0],
  ['casco',      'Casco',             0],
  ['guante',     'Guante',            0],
  ['hombrera',   'Hombreras',         0],
  ['bomba',      'Bomba',             0],
  ['motosierra', 'Motosierra',        0],
  ['puno',       'Puño americano',    0],
  ['cepo',       'Cepo',              0],
  ['bota',       'Bota perdida',      0],
  ['jarra',      'Jarra de cerveza',  0],
  ['botiquin',   'Botiquín',          0],
  ['silbato',    'Silbato',           0],
  ['banderin',   'Banderín del equipo', 0],
  ['trofeo',     'Trofeo',            0],
  ['poste',      'Poste de anotación', 0],
  ['dientes',    'Dientes',           0],
  ['crater',     'Cráter',            0],
  ['surcos',     'Surcos de placaje', 0],
  ['huellas',    'Huellas de botas',  0],
];
// Lo que lleva partes finas y conviene tratar con cuidado (sale como aviso debajo del diseño)
const FRAGILES = { hierba: 'la hierba', alambre: 'el alambre', armas: 'las armas', cadenas: 'las cadenas', casco: 'los barrotes del casco', cepo: 'el cepo', banderin: 'el banderín' };
const fragilesDe = (op) => Object.keys(FRAGILES).filter((id) => op.elementos?.[id] > 0 || (op.marcas || []).some((m) => m.tipo === id)
  || (id === 'hierba' && (op.suelo === 'cesped' || (op.zona !== 'no' && op.suelo2 === 'cesped')))).map((id) => FRAGILES[id]);

// Atajos: cada ambiente pone suelo, textura y elementos de golpe
const AMBIENTES = {
  mazmorra:   { suelo: 'losas',  textura: 'rugosa',     e: { rocas: 1, calavera: 2, columna: 1, muro: 1, escombros: 1 } },
  cueva:      { suelo: 'roca',   textura: 'estratos',   e: { rocas: 3, cristales: 2, setas: 1, pared: 2, charco: 1 } },
  volcan:     { suelo: 'lava',   textura: 'erosionada', e: { rocas: 2, calavera: 1, charco: 2 } },
  bosque:     { suelo: 'cesped', textura: 'rugosa',     e: { tronco: 2, setas: 1, raices: 1, hierba: 3, rocas: 1 } },
  ciudad:     { suelo: 'ciudad', textura: 'rugosa',     e: { muro: 2, escombros: 1, barriles: 1, armas: 1 } },
  taberna:    { suelo: 'madera', textura: 'lisa',       e: { barriles: 2, jarra: 1 } },
  tundra:     { suelo: 'nieve',  textura: 'rugosa',     e: { hielo: 2, rocas: 1, huesos: 1, huellas: 1 } },
  cementerio: { suelo: 'tierra', textura: 'rugosa',     e: { lapidas: 2, hierba: 2, calavera: 1, rocas: 1 } },
  mina:       { suelo: 'roca',   textura: 'estratos',   e: { railes: 3, pico: 1, rocas: 1 } },
  batalla:    { suelo: 'tierra', textura: 'erosionada', e: { armas: 3, calavera: 1, huesos: 1, escombros: 1 } },
  abismo:     { suelo: 'roca',   textura: 'erosionada', e: { tentaculos: 2, rocas: 2, cristales: 1, charco: 1 } },
  tesoro:     { suelo: 'losas',  textura: 'picada',     e: { cofre: 1, calavera: 1, velas: 1, rocas: 1 } },
  templo:     { suelo: 'chapas', textura: 'rugosa',     e: { velas: 1, sello: 1, emblema: 1, calavera: 1, escombros: 1 } },
  santuario:  { suelo: 'hexagonos', textura: 'lisa',  e: { velas: 1, sello: 1 },
                o: { florBaldosas: true, zona: 'lado', suelo2: 'ladrillos', franjaTexto: 'PAX', aro: 'no', medallon: false } },
  calabozo:   { suelo: 'losas',  textura: 'picada',     e: { cadenas: 2, calavera: 2, huesos: 1, escombros: 1, charco: 1 } },
  campamento: { suelo: 'tierra', textura: 'rugosa',     e: { hoguera: 1, tronco: 1, hierba: 1, rocas: 1 } },
  biblioteca: { suelo: 'madera', textura: 'lisa',       e: { libros: 2, velas: 1, sello: 1 } },
  secano:     { suelo: 'tierra', textura: 'erosionada', e: { huesos: 2, calavera: 1, rocas: 1 } },
  nave:       { suelo: 'chapas', textura: 'lisa',       e: { bidon: 1, cables: 2, municion: 1, casquillos: 1 } },
  trinchera:  { suelo: 'tierra', textura: 'erosionada', e: { alambre: 1, casquillos: 2, municion: 1, escombros: 1, charco: 1 } },
  colmena:    { suelo: 'ciudad', textura: 'rugosa',     e: { cables: 1, escombros: 2, muro: 1, casquillos: 1, columna: 1 } },
  estadio:    { suelo: 'cesped', textura: 'rugosa',     e: { pelota: 1, casco: 1, hierba: 1 }, o: { lineas: 'cruces' } },
  anotacion:  { suelo: 'cesped', textura: 'rugosa',     e: { poste: 1, pelota: 1, dientes: 1 }, o: { lineas: 'cruces', lineaCampo: 'anotacion' } },
  cruce:      { suelo: 'cesped', textura: 'rugosa',     e: { hombrera: 1, dientes: 1 }, o: { lineas: 'cuadricula', cuadros: true } },
  banda:      { suelo: 'cesped', textura: 'rugosa',     e: { banderin: 1, botiquin: 1, silbato: 1, hierba: 1 }, o: { lineas: 'cruces', lineaCampo: 'banda' } },
  centro:     { suelo: 'cesped', textura: 'rugosa',     e: { pelota: 1, silbato: 1, surcos: 1 }, o: { lineas: 'cruces', lineaCampo: 'centro' } },
  barrizal:   { suelo: 'tierra', textura: 'erosionada', e: { charco: 2, bota: 1, casco: 1 }, o: { lineas: 'cruces' } },
  helado:     { suelo: 'nieve',  textura: 'rugosa',     e: { pelota: 1, hielo: 1, huellas: 1 }, o: { lineas: 'cruces', lineaCampo: 'zona' } },
  sucio:      { suelo: 'cesped', textura: 'rugosa',     e: { motosierra: 1, bomba: 1, dientes: 1, hierba: 1 }, o: { lineas: 'cruces' } },
  destrozado: { suelo: 'cesped', textura: 'rugosa',     e: { crater: 2, surcos: 1, huellas: 1, guante: 1 }, o: { lineas: 'cruces' } },
  campeones:  { suelo: 'cesped', textura: 'rugosa',     e: { trofeo: 1, jarra: 1, huellas: 1, hierba: 1 }, o: { lineas: 'cruces' } },
};
// Géneros: qué ambientes, suelos y elementos se ven en cada uno
const GENEROS = {
  fantasia: {
    amb: ['mazmorra', 'calabozo', 'cueva', 'volcan', 'bosque', 'campamento', 'ciudad', 'taberna', 'biblioteca', 'tundra', 'cementerio', 'secano', 'mina', 'batalla', 'abismo', 'tesoro'],
    suelos: ['losas', 'adoquines', 'tierra', 'roca', 'lava', 'cesped', 'ciudad', 'madera', 'nieve', 'hexagonos', 'ladrillos', 'liso'],
    e: ['rocas', 'cristales', 'setas', 'raices', 'tentaculos', 'calavera', 'columna', 'charco', 'pared', 'hierba', 'muro', 'escombros', 'lapidas',
        'armas', 'railes', 'barriles', 'cajas', 'cofre', 'velas', 'sello', 'emblema', 'hoguera', 'tronco', 'hielo', 'pico', 'cadenas', 'libros', 'huesos', 'bomba', 'cepo', 'jarra', 'crater', 'huellas'],
  },
  scifi: {
    amb: ['templo', 'santuario', 'nave', 'trinchera', 'colmena'],
    suelos: ['chapas', 'rejilla', 'hexagonos', 'ladrillos', 'losas', 'ciudad', 'tierra', 'roca', 'lava', 'nieve', 'liso'],
    e: ['rocas', 'cristales', 'calavera', 'columna', 'charco', 'muro', 'escombros', 'bidon', 'cajas', 'emblema', 'sello', 'velas', 'hielo', 'barriles',
        'cables', 'casquillos', 'municion', 'alambre', 'cadenas', 'libros', 'huesos', 'armas', 'motosierra', 'botiquin', 'crater', 'huellas'],
  },
  football: {
    amb: ['estadio', 'anotacion', 'cruce', 'banda', 'centro', 'barrizal', 'helado', 'sucio', 'destrozado', 'campeones'],
    suelos: ['cesped', 'tierra', 'nieve', 'losas', 'roca', 'liso'],
    e: ['pelota', 'casco', 'guante', 'hombrera', 'bomba', 'motosierra', 'puno', 'cepo', 'bota', 'jarra', 'botiquin', 'silbato', 'banderin', 'trofeo', 'crater', 'surcos', 'huellas', 'poste', 'dientes', 'hierba', 'charco', 'rocas', 'hielo', 'calavera', 'escombros', 'huesos'],
  },
};

// Los que salen primero en la galería cuando se ven todos (los demás van detrás)
const DESTACADOS = ['mazmorra', 'volcan', 'cueva', 'estadio', 'santuario', 'cementerio', 'campeones', 'trinchera', 'bosque'];

// Para «Sorpréndeme»: qué más le pega a cada ambiente y qué desniveles admite (los que no salen, ninguno)
const LE_PEGA = {
  mazmorra: ['cadenas huesos velas charco barriles', 'escalon escalones roca'], calabozo: ['velas columna libros', 'escalon escalones'],
  cueva: ['huesos calavera tentaculos', 'roca'], volcan: ['huesos cristales armas', 'roca'], bosque: ['charco huesos armas columna', 'roca'],
  campamento: ['armas barriles jarra huesos', 'roca'], ciudad: ['cajas columna calavera charco', 'escalon escalones'], taberna: ['cajas velas libros', ''],
  biblioteca: ['cofre calavera jarra', 'escalon'], tundra: ['cristales armas calavera', 'roca'], cementerio: ['raices velas huesos cadenas', 'roca escalon'],
  secano: ['armas hierba raices', 'roca'], mina: ['escombros calavera cristales', ''], batalla: ['charco hierba rocas', 'roca'],
  abismo: ['calavera huesos setas', 'roca'], tesoro: ['columna huesos cadenas armas', 'escalon escalones'], templo: ['columna libros cadenas', 'escalon escalones'],
  santuario: ['calavera columna libros', ''], nave: ['cajas escombros', 'escalon'], trinchera: ['huesos cajas calavera', 'roca'], colmena: ['bidon municion charco', 'escalon escalones'],
  estadio: ['dientes huellas silbato', ''], anotacion: ['huellas casco hierba', ''], cruce: ['casco hierba bota', ''], banda: ['jarra dientes', ''],
  centro: ['dientes casco', ''], barrizal: ['dientes pelota', ''], helado: ['casco dientes', ''], sucio: ['puno cepo', ''], destrozado: ['bota dientes', ''], campeones: ['pelota banderin', ''],
};
// Un diseño al azar que tenga sentido: el ambiente entero, con una cosa suya más o menos abundante
// y, a veces, una más de las que le pegan. "r" es el azar; "tam", el tamaño de la peana
function disenoAlAzar(id, tam, r = Math.random) {
  const a = AMBIENTES[id], uno = (l) => l[Math.floor(r() * l.length)], e = { ...a.e };
  const [extras, desniveles] = (LE_PEGA[id] ?? ['', '']).map(s => s.split(' ').filter(Boolean));
  const cambia = uno(Object.keys(e));
  e[cambia] = Math.max(1, Math.min(3, e[cambia] + uno([-1, 1])));
  if (extras.length && r() < (tam <= 32 ? 0.45 : 0.8)) e[uno(extras)] = 1;
  const textura = ['lisa', 'picada'].includes(a.textura) || r() < 0.6 ? a.textura : uno(['rugosa', 'picada', 'estratos', 'erosionada']);
  const desnivel = desniveles.length && r() < 0.25 ? uno(desniveles) : 'no';
  return { textura, desnivel, e };
}
