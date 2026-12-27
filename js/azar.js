// =====================================================================
//  Azar con semilla y ruido suave (lo usan todas las partes del generador)
//  La misma semilla da siempre la misma peana.
// =====================================================================
var azar = Math.random;
function nuevaSemilla(s) {
  let a = s >>> 0;
  azar = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function entre(a, b) { return a + (b - a) * azar(); }
function entero(a, b) { return Math.floor(entre(a, b + 1)); }

// Ruido suave (para que las superficies no sean planas)
function hash(i, j, k, s) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177) ^ Math.imul(s, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function ruido(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const fx = x - xi, fy = y - yi, fz = z - zi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++)
    r += (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w) * hash(xi + dx, yi + dy, zi + dz, s);
  return r * 2 - 1;
}
function fbm(x, y, z, s, oct = 3) {
  let a = 1, f = 1, t = 0, n = 0;
  for (let o = 0; o < oct; o++) { t += a * ruido(x * f, y * f, z * f, s + o * 17); n += a; a *= 0.5; f *= 2.03; }
  return t / n;
}
