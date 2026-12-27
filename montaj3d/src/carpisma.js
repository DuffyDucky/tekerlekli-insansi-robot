// İki ağ birbirinin içine giriyor mu (kabuk bantlarının takılma yolu). three'siz: üretim, bölüm verisi ve sınama okur. Ağlar: geo.js üçgen listesi.
// Yöntem: bir ağın her kenarı öbür ağın üçgenlerini deliyor mu, iki yönde de. Yüz yüze değme (aynı düzlem) sayılmaz.
const H = 12, anahtar = (x, y, z) => (x + 512) * 1048576 + (y + 512) * 1024 + (z + 512);
/** Noktanın düştüğü gözün anahtarı */
export const goz = (x, y, z) => anahtar(Math.floor(x / H), Math.floor(y / H), Math.floor(z / H));
/** Ağın kutusu [x0, y0, z0, x1, y1, z1] (parts.json'daki kutu kabuk bantlarında yanlış, ağdan ölçülür) */
export function kutusu(t) { const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < t.length; i++) { const c = i % 3; if (t[i] < m[c]) m[c] = t[i]; if (t[i] > m[c + 3]) m[c + 3] = t[i]; } return m; }
/** Üçgenleri 12 mm'lik gözlere dağıtır */
export function izgara(t) { const g = new Map(), bb = kutusu(t); for (let i = 0; i < t.length; i += 9) { const a = [0, 1, 2].map((c) => [Math.floor(Math.min(t[i + c], t[i + 3 + c], t[i + 6 + c]) / H), Math.floor(Math.max(t[i + c], t[i + 3 + c], t[i + 6 + c]) / H)]); for (let x = a[0][0]; x <= a[0][1]; x++) for (let y = a[1][0]; y <= a[1][1]; y++) for (let z = a[2][0]; z <= a[2][1]; z++) { const k = anahtar(x, y, z), l = g.get(k); if (l) l.push(i); else g.set(k, [i]); } } return { t, g, bb }; }
/** p → p + u doğru parçası üçgeni deliyor mu */
function deler(px, py, pz, ux, uy, uz, t, i) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], ex = t[i + 3] - ax, ey = t[i + 4] - ay, ez = t[i + 5] - az, fx = t[i + 6] - ax, fy = t[i + 7] - ay, fz = t[i + 8] - az, hx = uy * fz - uz * fy, hy = uz * fx - ux * fz, hz = ux * fy - uy * fx, a = ex * hx + ey * hy + ez * hz; if (Math.abs(a) < 1e-9) return false;
  const f = 1 / a, sx = px - ax, sy = py - ay, sz = pz - az, m = f * (sx * hx + sy * hy + sz * hz); if (m < 0 || m > 1) return false; const qx = sy * ez - sz * ey, qy = sz * ex - sx * ez, qz = sx * ey - sy * ex, v = f * (ux * qx + uy * qy + uz * qz); if (v < 0 || m + v > 1) return false; const w = f * (fx * qx + fy * qy + fz * qz); return w > 0 && w < 1;
}
/** a ağının kenarları (d kadar kaydırılmış) b'nin üçgenlerini deliyor mu: delinen üçgenin sırası ya da −1 */
function tara(a, d, b) {
  const { t, g, bb } = b, G = 1e-6; for (let i = 0; i < a.length; i += 9) for (let k = 0; k < 3; k++) {
    const p = i + k * 3, q = i + ((k + 1) % 3) * 3, x = a[p] + d[0], y = a[p + 1] + d[1], z = a[p + 2] + d[2], X = a[q] + d[0], Y = a[q + 1] + d[1], Z = a[q + 2] + d[2]; if ((x < bb[0] && X < bb[0]) || (x > bb[3] && X > bb[3]) || (y < bb[1] && Y < bb[1]) || (y > bb[4] && Y > bb[4]) || (z < bb[2] && Z < bb[2]) || (z > bb[5] && Z > bb[5])) continue; const x0 = Math.floor((Math.min(x, X) - G) / H), x1 = Math.floor((Math.max(x, X) + G) / H), y0 = Math.floor((Math.min(y, Y) - G) / H), y1 = Math.floor((Math.max(y, Y) + G) / H), z0 = Math.floor((Math.min(z, Z) - G) / H), z1 = Math.floor((Math.max(z, Z) + G) / H);
    for (let e = x0; e <= x1; e++) for (let f = y0; f <= y1; f++) for (let h = z0; h <= z1; h++) { const l = g.get(anahtar(e, f, h)); if (l) for (const j of l) if (deler(x, y, z, X - x, Y - y, Z - z, t, j)) return j; }
  } return -1;
}
/** parça ağı (d kadar kaydırılmış) hangi engele giriyor: ad ya da null. engeller: [{ ad, ...izgara(ağ) }], pi: izgara(parça) */
export function carpan(pi, d, engeller) { const e = [-d[0], -d[1], -d[2]]; for (const o of engeller) if ([0, 1, 2].every((c) => pi.bb[c] + d[c] <= o.bb[c + 3] && pi.bb[c + 3] + d[c] >= o.bb[c]) && (tara(pi.t, d, o) >= 0 || tara(o.t, e, pi) >= 0)) return o.ad; return null; }
/** yon yönünden boy mm uzaktan yerine gelirken ilk çarptığı parça ve yerine kalan yol: { ad, kalan } ya da null */
export function yol(pi, yon, boy, engeller, adim = 2) { for (let k = boy; k > 0; k = +(k - adim).toFixed(3)) { const ad = carpan(pi, yon.map((v) => v * k), engeller); if (ad) return { ad, kalan: k }; } return null; }
/** Ağı p noktasından geçen x eksenine göre döndürür (derece) */
export function donX(t, p, a) { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180), o = new Float64Array(t); for (let i = 0; i < o.length; i += 3) { const y = t[i + 1] - p[1], z = t[i + 2] - p[2]; o[i + 1] = p[1] + y * c - z * s; o[i + 2] = p[2] + y * s + z * c; } return o; }
