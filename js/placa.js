// =====================================================================
//  Placas con nombre
//  - "canto":   letras en relieve en el lateral de la peana
//  - "pegada":  placa curva unida al borde de la peana (una sola pieza)
//  - "suelta":  solo la placa, para imprimirla aparte y pegarla
//  Las piezas se hacen planas (x a lo largo, y hacia arriba, z hacia fuera)
//  y luego se doblan sobre el borde de la peana.
// =====================================================================
// Letras que se pueden elegir: clave → [nombre en la lista, archivo dentro de fuentes/].
// Las dos primeras vienen cargadas; las demás se cargan solo cuando se eligen.
// (fuentes/privadas/indice.js añade las que no se pueden subir a la web pública)
const LETRAS_PLACA = {
  sans: ['Recta', 'droid-sans-bold'],
  serif: ['Con remates', 'droid-serif-bold'],
  gutcruncher: ['Gutcruncher', 'gutcruncher'],
  gutcruncher_cursiva: ['Gutcruncher cursiva', 'gutcruncher-cursiva'],
  rebuffed: ['Rebuffed', 'rebuffed'],
  // medievales y clásicas (Google Fonts, licencia libre OFL)
  gotica: ['Gótica (UnifrakturMaguntia)', 'unifraktur'],
  pirata: ['Gótica limpia (Pirata One)', 'pirata-one'],
  medieval: ['Medieval (MedievalSharp)', 'medievalsharp'],
  uncial: ['Celta (Uncial Antiqua)', 'uncial-antiqua'],
  almendra: ['Caligrafía (Almendra)', 'almendra'],
  cinzel: ['Romana (Cinzel)', 'cinzel'],
  cinzel_deco: ['Romana decorada (Cinzel Decorative)', 'cinzel-decorativa'],
  im_fell: ['Imprenta antigua (IM Fell English)', 'im-fell'],
};

// Carga un archivo .js con una etiqueta <script> (así funciona también abriendo el index.html con doble clic)
const scriptsCargando = {};
function cargarScript(ruta) {
  return scriptsCargando[ruta] ??= new Promise((ok, mal) => {
    const s = document.createElement('script');
    s.src = ruta;
    s.onload = ok;
    s.onerror = () => { delete scriptsCargando[ruta]; mal(new Error('No se pudo cargar ' + ruta)); };
    document.head.appendChild(s);
  });
}

// Antes de generar: carga la letra elegida si aún no está
async function prepararLetra(op) {
  const cargar = (clave) => { const l = LETRAS_PLACA[clave]; return l && !FUENTES_PLACA[clave] ? cargarScript('fuentes/' + l[1] + '.js') : null; };
  if (op.placa !== 'no' || op.dorsal) await cargar(op.letra);
  // las inscripciones del aro y de la franja van con letra romana (templo.js)
  if ((op.aro === 'texto' && op.aroTexto) || (op.zona && op.zona !== 'no' && op.franjaTexto)) await cargar(LETRA_INSCRIPCION);
}

// Una fuente lista para dibujar: sus datos (con las tildes que falten) y cómo sacar el contorno
// de una letra (lo mismo que hace three.js con sus fuentes, escrito aquí para poder usarlo
// también en el trabajador de segundo plano, que no tiene la parte de fuentes de three.js)
const fuentesListas = {};
function fuentePlaca(nombre) {
  const datos = FUENTES_PLACA[nombre] || FUENTES_PLACA.sans;
  return fuentesListas[nombre] ??= { data: completarAcentos(datos), generateShapes(ch, tam) { return formasLetra(this.data, ch, tam); } };
}
function formasLetra(datos, ch, tam) {
  const glifo = datos.glyphs[ch] || datos.glyphs['?'], e = tam / (datos.resolution || 1000);
  const camino = new THREE.ShapePath(), o = glifo?.o ? glifo.o.split(' ') : [];
  const n = () => Number(o[i++]) * e;
  let i = 0;
  while (i < o.length) {
    const a = o[i++];
    if (a === 'm') camino.moveTo(n(), n());
    else if (a === 'l') camino.lineTo(n(), n());
    else if (a === 'q') { const x = n(), y = n(), x1 = n(), y1 = n(); camino.quadraticCurveTo(x1, y1, x, y); }
    else if (a === 'b') { const x = n(), y = n(), x1 = n(), y1 = n(), x2 = n(), y2 = n(); camino.bezierCurveTo(x1, y1, x2, y2, x, y); }
  }
  return camino.toShapes();
}

// Dorsal (número del jugador): delante del nombre en la placa, o en el canto, enfrente de la placa
const dorsalEnPlaca = (op) => !!op.dorsal && op.dorsalSitio === 'placa' && op.placa !== 'no' && !!op.nombre;
function conDorsal(op) {
  if (!dorsalEnPlaca(op)) return op;
  const datos = FUENTES_PLACA[op.letra] || FUENTES_PLACA.sans;
  const sep = datos.glyphs['·'] ? ' · ' : ' - ';            // el punto del medio, si la letra lo trae
  return { ...op, nombre: op.dorsal + sep + op.nombre };
}

// Muchas fuentes de fantasía no traen tildes ni ñ. Se montan aquí (solo en memoria, el archivo
// de la fuente no se toca): la letra sin acento + el acento de la propia fuente encima.
const ACENTOS = { '\u0301': ['´', "'"], '\u0300': ['`'], '\u0308': ['¨'], '\u0303': ['~'], '\u0302': ['^'] };
const LETRAS_CON_ACENTO = 'áéíóúàèìòùäëïöüâêîôûñÁÉÍÓÚÀÈÌÒÙÄËÏÖÜÂÊÎÔÛÑçÇ';
const NUMEROS_ORDEN = { m: 2, l: 2, q: 4, b: 6 };
// Escala y mueve el dibujo de una letra ("m x y l x y q ...")
function contornoMovido(o, ex, ey, dx, dy) {
  const t = o.trim().split(/\s+/), r = [];
  for (let i = 0; i < t.length;) {
    const orden = t[i++], n = NUMEROS_ORDEN[orden] ?? 0;
    r.push(orden);
    for (let k = 0; k < n; k += 2) r.push(Math.round(+t[i + k] * ex + dx), Math.round(+t[i + k + 1] * ey + dy));
    i += n;
  }
  return r.join(' ');
}
// Caja aproximada del dibujo de una letra
function cajaDe(o) {
  const t = o.trim().split(/\s+/);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < t.length;) {
    const n = NUMEROS_ORDEN[t[i++]] ?? 0;
    for (let k = 0; k < n; k += 2) {
      const x = +t[i + k], y = +t[i + k + 1];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    i += n;
  }
  return { x0, x1, y0, y1 };
}
function completarAcentos(datos) {
  if (datos.completada) return datos;
  datos.completada = true;
  const g = datos.glyphs, em = datos.resolution || 1000;
  for (const ch of LETRAS_CON_ACENTO) {
    if (g[ch]?.o) continue;
    const [base, marca] = [...ch.normalize('NFD')];
    const letra = g[base === 'i' && g['ı']?.o ? 'ı' : base];
    if (!letra?.o) continue;
    const cl = cajaDe(letra.o), ancho = cl.x1 - cl.x0, centro = (cl.x0 + cl.x1) / 2;
    // pone "o" (otro dibujo) a escala "e", centrado sobre la letra, con su parte de abajo en "y"
    const encima = (o, e, y, dx = 0) => { const c = cajaDe(o); return contornoMovido(o, e, e, centro + dx - (c.x0 + c.x1) / 2 * e, y - c.y0 * e); };
    let extra = '';
    if (marca === '\u0327') {                            // ç: una coma debajo
      if (!g[',']?.o) continue;
      const cc = cajaDe(g[','].o), e = Math.min(1, ancho * 0.35 / (cc.x1 - cc.x0));
      extra = encima(g[','].o, e, cl.y0 - (cc.y1 - cc.y0) * e + em * 0.02);
    } else {
      const a = (ACENTOS[marca] || []).map(k => g[k]).find(x => x?.o);
      const arriba = cl.y1 + em * 0.06;
      if (a) {                                          // el acento de la fuente, a escala, encima de la letra
        const ca = cajaDe(a.o), e = Math.min(1, ancho * (marca === '\u0308' ? 0.6 : 0.45) / (ca.x1 - ca.x0));
        extra = encima(a.o, e, arriba);
      } else if (marca === '\u0308' && g['.']?.o) {     // diéresis sin "¨": dos puntos
        const cp = cajaDe(g['.'].o), e = Math.min(1, ancho * 0.22 / (cp.x1 - cp.x0));
        extra = encima(g['.'].o, e, arriba, -ancho * 0.2) + ' ' + encima(g['.'].o, e, arriba, ancho * 0.2);
      } else continue;
    }
    g[ch] = { ...letra, o: letra.o + ' ' + extra };
  }
  for (const [ch, de] of [['¡', '!'], ['¿', '?']]) {    // ¡ ¿: la de cierre dada la vuelta
    if (g[ch]?.o || !g[de]?.o) continue;
    const c = cajaDe(g[de].o);
    g[ch] = { ...g[de], o: contornoMovido(g[de].o, -1, -1, c.x0 + c.x1, c.y1 + c.y0 - (c.y1 - c.y0) * 0.25) };
  }
  return datos;
}

// ¿Está el punto v dentro del contorno poli? (se cuenta cuántas veces lo cruza una raya horizontal)
function dentroDe(v, poli) {
  let dentro = false;
  for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) {
    const a = poli[i], b = poli[j];
    if ((a.y > v.y) !== (b.y > v.y) && v.x < (b.x - a.x) * (v.y - a.y) / (b.y - a.y) + a.x) dentro = !dentro;
  }
  return dentro;
}

// Texto como figura plana: centrado en x, de y = 0 a y = alto (contando tildes y colas).
// Si no cabe en "anchoMax", se estrecha (y como mucho se encoge un poco).
function textoPlano(c, texto, alto, letra, anchoMax) {
  const { CS } = c;
  // Se dibuja letra a letra (cada una con sus agujeros), avanzando lo que mide cada una
  const fuente = fuentePlaca(letra), g = fuente.data.glyphs, escala = 10 / (fuente.data.resolution || 1000);
  const grupos = [];
  let avance = 0;
  for (const ch of texto) {
    const glifo = g[ch] || g['?'];
    if (!glifo) continue;
    const grupo = [];
    for (const f of fuente.generateShapes(ch, 10)) {
      const { shape, holes } = f.extractPoints(5);
      for (const p of [shape, ...holes]) if (p.length > 2) grupo.push(p.map(v => new THREE.Vector2(v.x + avance, v.y)));
    }
    grupos.push(grupo);
    avance += glifo.ha * escala;
  }
  // Letra a letra: el contorno más grande es seguro parte llena, y marca hacia dónde giran
  // las partes llenas en esta fuente (en .ttf y en .otf van al revés); los que giran al
  // contrario son agujeros, pero solo si de verdad están dentro de una parte llena (en
  // algunas fuentes un acento suelto viene girado al revés). Los trazos montados unos sobre
  // otros se suman. La librería solo rellena los que giran a la izquierda.
  const contornos = [];
  for (const grupo of grupos) {
    if (!grupo.length) continue;
    const mayor = grupo.reduce((a, b) => Math.abs(THREE.ShapeUtils.area(b)) > Math.abs(THREE.ShapeUtils.area(a)) ? b : a);
    const llenoHorario = THREE.ShapeUtils.isClockWise(mayor);
    const llenos = grupo.filter(p => THREE.ShapeUtils.isClockWise(p) === llenoHorario);
    for (const p of grupo) {
      const lleno = llenos.includes(p) || !llenos.some(q => dentroDe(p[0], q));
      const izquierda = !THREE.ShapeUtils.isClockWise(p);
      const q = p.map(v => [v.x, v.y]);
      contornos.push(lleno === izquierda ? q : q.reverse());
    }
  }
  let cs = contornos.length ? new CS(contornos) : null;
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
// En las ovaladas (pasando c) se dobla sobre el círculo que mejor se ajusta al lateral en ese punto
// (solo delante, detrás y a los lados, que es donde van las letras y las placas)
function doblar(m, angC, radioEn, rRef, c) {
  const a0 = angC * Math.PI / 180;
  if (!c?.ovalo) return m.warp(v => {
    const th = a0 + v[0] / rRef, r = radioEn(v[1]) + v[2], z = v[1];
    v[0] = r * Math.cos(th); v[1] = r * Math.sin(th); v[2] = z;
  });
  const dx = Math.cos(a0), dy = Math.sin(a0), lado = Math.abs(dx) > 0.7;
  // semieje hacia donde mira (along) y radio de la curva del lateral (rho) a la altura z
  const curva = (z) => {
    const f = z / c.H, rx = c.ax - (c.ax - c.tx) * f, ry = c.ay - (c.ay - c.ty) * f;
    const along = lado ? rx : ry, perp = lado ? ry : rx;
    return [along, perp * perp / along];
  };
  const rhoRef = curva(c.H / 2)[1] + (rRef - radioLateral(c, c.H / 2));
  return m.warp(v => {
    const z = v[1], [along, rho] = curva(z), extra = radioEn(z) - radioLateral(c, z);
    const th = a0 + v[0] / rhoRef, r = rho + extra + v[2];
    const cx = dx * (along - rho), cy = dy * (along - rho);
    v[0] = cx + r * Math.cos(th); v[1] = cy + r * Math.sin(th); v[2] = z;
  });
}

// Radio del lateral de la peana a una altura z (es un cono: más ancha abajo)
const radioLateral = (c, z) => c.Rb - (c.Rb - c.Rt) * z / c.H;

// Ángulo donde va la placa: delante (hacia quien mira) o detrás
const anguloPlaca = (op) => op.ladoPlaca === 'detras' ? 90 : 270;

// ------------------------------------------------------------------
//  Letras en el canto de la peana
// ------------------------------------------------------------------
function letrasCanto(c, texto = c.op.nombre, ang = anguloPlaca(c.op)) {
  const { M, op, H } = c;
  const alto = Math.min(3.2, H * 0.62), z0 = (H - alto) / 2;
  const rMid = radioLateral(c, z0 + alto / 2);
  const t = textoPlano(c, texto, alto, op.letra, c.ovalo ? Math.min(Math.PI * rMid * 0.85, c.tx * 1.4) : Math.PI * rMid * 0.85);
  if (!t) return;
  const letras = M.extrude(t.cs, 0.6).translate([0, z0 + (alto - t.alto) / 2, -0.15]).refineToLength(0.35);
  c.fuera.push(['letras', doblar(letras, ang, (z) => radioLateral(c, z), rMid, c)]);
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
  // como mucho unos 130° de borde (en las ovaladas, que no pase de la parte casi recta del lado largo)
  const anchoMaxPlaca = c.ovalo ? Math.min(Math.PI * rRef * 0.72, c.tx * 1.3) : Math.PI * rRef * 0.72;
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
  const doblada = (lista) => doblar(M.union(lista).refineToLength(0.4), angC, rIn, rRef, c);
  return { placa: doblada(piezas.placa), letras: piezas.letras.length ? doblada(piezas.letras) : null };
}

// Paso del generador: el dorsal en el canto y el nombre (letras en el canto o placa pegada)
function pasoPlaca(c) {
  const { op } = c;
  if (op.dorsal && !dorsalEnPlaca(op) && !op.tapa) {
    const hayNombre = op.placa !== 'no' && !!op.nombre;     // con nombre, el número va al lado contrario
    letrasCanto(c, op.dorsal, hayNombre ? (anguloPlaca(op) + 180) % 360 : 270);
  }
  // flor de lis en el canto (imperial.js): a los lados si delante o detrás ya hay nombre o dorsal
  if ((op.simbolo === 'flor' || op.simbolo === 'escudo') && !op.tapa) {
    const ocupado = (op.placa !== 'no' && op.nombre) || op.dorsal;
    for (const ang of ocupado ? [0, 180] : [270]) simboloCanto(c, ang);
  }
  pasoNombre(c);
}
function pasoNombre(c) {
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
