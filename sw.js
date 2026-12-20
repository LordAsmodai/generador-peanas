// =====================================================================
//  Guardado para usar la app sin internet (cuando se instala).
//  - Al instalarse guarda todos los archivos de la app (la lista la
//    escribe publicar-web.ps1 en archivos.json) y las librerías de internet.
//  - Con internet: siempre trae la versión nueva y la guarda.
//  - Sin internet: usa lo guardado.
//  publicar-web.ps1 cambia VERSION en cada subida: así el navegador
//  nota que hay versión nueva y vuelve a guardarlo todo.
// =====================================================================
const VERSION = '8625b7da01cc';
const CAJA = 'peanas-' + VERSION;
const LIBRERIAS = [
  'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js',
  'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.core.js',
  'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/controls/OrbitControls.js',
  'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/loaders/FontLoader.js',
  'https://cdn.jsdelivr.net/npm/manifold-3d@4.0.0/manifold.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const caja = await caches.open(CAJA);
    let propios = ['./'];
    try { propios = propios.concat(await (await fetch('archivos.json', { cache: 'no-store' })).json()); } catch { }
    // uno a uno: si alguno falla, los demás se guardan igual
    await Promise.all([...propios, ...LIBRERIAS].map(u => caja.add(new Request(u, { cache: 'reload' })).catch(() => { })));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('peanas-') && k !== CAJA) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  const propio = url.origin === location.origin;
  if (!propio && !LIBRERIAS.includes(r.url)) return;
  e.respondWith((async () => {
    const caja = await caches.open(CAJA);
    // las librerías no cambian nunca (llevan su versión en la dirección): primero lo guardado
    if (!propio) {
      const guardada = await caja.match(r);
      if (guardada) return guardada;
    }
    try {
      const resp = await fetch(r);
      if (resp.ok) caja.put(r, resp.clone());
      return resp;
    } catch (err) {
      return (await caja.match(r, { ignoreSearch: true })) || (r.mode === 'navigate' && await caja.match('./')) || Response.error();
    }
  })());
});
