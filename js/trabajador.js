// =====================================================================
//  El "trabajador": hace las cuentas de la peana en segundo plano, para
//  que la ventana no se quede congelada mientras calcula. Es como un
//  ayudante en la trastienda: la página le pasa las opciones y él le
//  devuelve la peana hecha. Carga los mismos archivos del generador.
// =====================================================================
self.window = self;              // algunos archivos guardan cosas en "window" (la página); aquí es él mismo
importScripts('azar.js', 'base.js', 'suelo.js', 'desnivel.js', 'naturaleza.js', 'objetos.js', 'trampas.js', 'cascos.js', 'hombreras.js', 'partido.js', 'destrozos.js', 'deporte.js', 'imperial.js', 'templo.js', 'fantasia.js', 'exterior.js', 'scifi.js', 'marcas.js', 'escudo.js',
  'placa.js', '../kit/indice.js', 'placa-kit.js', 'mascotas.js', 'fichas.js', 'motivos.js', 'pasos.js', '../fuentes/droid-sans-bold.js', '../fuentes/droid-serif-bold.js');
try { importScripts('../fuentes/privadas/indice.js'); } catch {}      // solo existe en las copias privadas

// Aquí no hay etiquetas <script>: las letras y las piezas del kit se cargan con importScripts
const yaCargados = new Set();
cargarScript = async (ruta) => {
  if (!yaCargados.has(ruta)) { importScripts('../' + ruta); yaCargados.add(ruta); }
};

// Las librerías de internet (las mismas versiones que usa la página)
const arranque = Promise.all([
  import('https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.js').then((m) => { self.THREE = m; }),
  import('https://cdn.jsdelivr.net/npm/manifold-3d@4.0.0/manifold.js').then((m) => { self.ModuloManifold = m.default; }),
]);

// Los encargos se hacen de uno en uno, en orden
let cola = Promise.resolve();
onmessage = ({ data }) => { cola = cola.then(() => hacer(data)); };

async function hacer({ id, op }) {
  try {
    await arranque;
    if (!op) { postMessage({ id, ok: true }); return; }               // "¿estás listo?"
    // un motor nuevo para cada peana: así se libera la memoria de la anterior
    const wasm = await ModuloManifold({ locateFile: (f) => new URL('../' + f, location.href).href });
    wasm.setup();
    await prepararLetra(op);
    await prepararKit(op);
    const r = generarLista(op, wasm);
    const m = r.mesh;
    postMessage({ id, ok: true, r }, [m.vertProperties.buffer, m.triVerts.buffer, m.runIndex.buffer, m.runOriginalID.buffer]);
  } catch (e) {
    postMessage({ id, ok: false, error: String(e?.message || e) });
  }
}
