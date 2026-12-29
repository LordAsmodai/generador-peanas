// =====================================================================
//  La galería: una foto por ambiente (peanas), por idea (monedas y
//  marcadores) o por equipo (mascotas). Pulsar una foto es lo mismo que
//  elegirla en su desplegable, que sigue ahí pero escondido.
//  Las fotos están en fotos/ y se hacen con pruebas/fotos.js.
// =====================================================================
const CUANTAS_FOTOS = 6;             // las que se ven antes de pulsar «Ver todos»
let galeriaEntera = false, loPintado = '';

// Qué hay en la galería ahora: [id, nombre, archivo de la foto] y el desplegable al que corresponde
function contenidoGaleria() {
  if (pieza === 'mascota') return ['fEquipo', Object.entries(MASCOTAS).map(([id, m]) => [id, m.nombre[0].toUpperCase() + m.nombre.slice(1), 'mascota-' + id])];
  if (pieza !== 'peana') return ['fPlantilla', Object.entries(PLANTILLAS_FICHA).map(([id, [nombre]]) => [id, nombre.replace(/ \(.*/, ''), pieza + '-' + id])];
  const ids = GENEROS[genero]?.amb ?? [...new Set([...DESTACADOS, ...Object.keys(AMBIENTES)])];
  const nombre = (id) => [...$('ambiente').options].find((o) => o.value === id).text.replace(/ \(.*/, '');
  return ['ambiente', ids.map((id) => [id, nombre(id), id])];
}
function pintarGaleria() {
  const [campo, todo] = contenidoGaleria(), elegido = $(campo).value;
  // cerrada: las primeras, y la elegida si no está entre ellas
  let ver = todo;
  if (!galeriaEntera && todo.length > CUANTAS_FOTOS + 3) {
    ver = todo.slice(0, CUANTAS_FOTOS);
    const e = todo.find(([id]) => id === elegido);
    if (e && !ver.includes(e)) ver[CUANTAS_FOTOS - 1] = e;
  }
  const clave = campo + pieza + ver.map(([id]) => id).join();
  if (clave !== loPintado) {
    loPintado = clave;
    $('galeriaTitulo').textContent = { peana: 'Elige un ambiente', moneda: 'Elige una idea', marcador: 'Elige una idea', mascota: 'Elige tu mascota' }[pieza];
    $('galeria').replaceChildren(...ver.map(([id, nombre, foto]) => {
      const b = document.createElement('button'), i = new Image(160, 134), s = document.createElement('span');
      b.type = 'button'; b.dataset.id = id;
      i.alt = ''; i.loading = 'lazy'; i.src = 'fotos/' + foto + '.webp';
      s.textContent = nombre;
      b.append(i, s);
      b.onclick = () => { $(campo).value = id; $(campo).dispatchEvent(new Event('input')); pintarGaleria(); };
      return b;
    }));
  }
  for (const b of $('galeria').children) b.setAttribute('aria-pressed', b.dataset.id === elegido);
  $('verTodos').hidden = todo.length <= CUANTAS_FOTOS + 3;
  $('verTodos').textContent = galeriaEntera ? 'Ver menos' : `Ver los ${todo.length}`;
}
document.getElementById('verTodos').onclick = () => { galeriaEntera = !galeriaEntera; pintarGaleria(); };
