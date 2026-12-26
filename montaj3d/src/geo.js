// Saf geometri: üçgen listeleri (Float64Array, üçgen başına 9 sayı) ve doğru parçası ↔ üçgen uzaklığı. Sığma hesabının tabanı.
export function topla(...l) { const t = new Float64Array(l.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of l) { t.set(x, i); i += x.length; } return t; }
export function kaydir(t, dx, dy = 0, dz = 0) { const o = new Float64Array(t); for (let i = 0; i < o.length; i += 3) { o[i] += dx; o[i + 1] += dy; o[i + 2] += dz; } return o; }
export function kutuAg(x0, x1, y0, y1, z0, z1) {
  const k = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], o = [];
  for (const [a, b, c, d] of [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]]) o.push(...k[a], ...k[b], ...k[c], ...k[a], ...k[c], ...k[d]);
  return new Float64Array(o);
}
/** x eksenli prizma: n kenar, r köşe yarıçapı, a0 ilk köşenin açısı */
export function prizmaX(x0, x1, y, z, r, n = 48, a0 = 0) {
  const o = [], p = (i) => { const a = a0 + i / n * 2 * Math.PI; return [y + r * Math.sin(a), z + r * Math.cos(a)]; };
  for (let i = 0; i < n; i++) { const [ay, az] = p(i), [by, bz] = p(i + 1); o.push(x0, ay, az, x1, ay, az, x1, by, bz, x0, ay, az, x1, by, bz, x0, by, bz, x0, y, z, x0, ay, az, x0, by, bz, x1, y, z, x1, ay, az, x1, by, bz); }
  return new Float64Array(o);
}
const nok = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Nokta ↔ üçgen uzaklığının karesi (Ericson) */
export function noktaUcgen2(p, t, i) {
  const ax = t[i], ay = t[i + 1], az = t[i + 2], abx = t[i + 3] - ax, aby = t[i + 4] - ay, abz = t[i + 5] - az, acx = t[i + 6] - ax, acy = t[i + 7] - ay, acz = t[i + 8] - az, apx = p[0] - ax, apy = p[1] - ay, apz = p[2] - az;
  const d1 = abx * apx + aby * apy + abz * apz, d2 = acx * apx + acy * apy + acz * apz, k = (v, w) => { const x = apx - v * abx - w * acx, y = apy - v * aby - w * acy, z = apz - v * abz - w * acz; return x * x + y * y + z * z; };
  if (d1 <= 0 && d2 <= 0) return k(0, 0);
  const aa = abx * abx + aby * aby + abz * abz, ac = abx * acx + aby * acy + abz * acz, cc = acx * acx + acy * acy + acz * acz, d3 = d1 - aa, d4 = d2 - ac; if (d3 >= 0 && d4 <= d3) return k(1, 0);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return k(d1 / (d1 - d3), 0);
  const d5 = d1 - ac, d6 = d2 - cc; if (d6 >= 0 && d5 <= d6) return k(0, 1);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return k(0, d2 / (d2 - d6));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / (d4 - d3 + d5 - d6); return k(1 - w, w); }
  const n = 1 / (va + vb + vc); return k(vb * n, vc * n);
}
function kenar2(p, u, uu, t, i, j) {      // parça ↔ üçgen kenarı
  const qx = t[i], qy = t[i + 1], qz = t[i + 2], vx = t[j] - qx, vy = t[j + 1] - qy, vz = t[j + 2] - qz, wx = p[0] - qx, wy = p[1] - qy, wz = p[2] - qz;
  const b = u[0] * vx + u[1] * vy + u[2] * vz, c = vx * vx + vy * vy + vz * vz, d = u[0] * wx + u[1] * wy + u[2] * wz, e = vx * wx + vy * wy + vz * wz, D = uu * c - b * b;
  let s = D > 1e-12 ? Math.max(0, Math.min(1, (b * e - c * d) / D)) : 0, r = c > 1e-12 ? (b * s + e) / c : 0;
  if (r < 0) { r = 0; s = uu > 1e-12 ? Math.max(0, Math.min(1, -d / uu)) : 0; } else if (r > 1) { r = 1; s = uu > 1e-12 ? Math.max(0, Math.min(1, (b - d) / uu)) : 0; }
  const x = wx + s * u[0] - r * vx, y = wy + s * u[1] - r * vy, z = wz + s * u[2] - r * vz; return x * x + y * y + z * z;
}
function deler(p, u, t, i) {              // parça üçgenin içinden geçiyor mu
  const e1 = [t[i + 3] - t[i], t[i + 4] - t[i + 1], t[i + 5] - t[i + 2]], e2 = [t[i + 6] - t[i], t[i + 7] - t[i + 1], t[i + 8] - t[i + 2]], h = [u[1] * e2[2] - u[2] * e2[1], u[2] * e2[0] - u[0] * e2[2], u[0] * e2[1] - u[1] * e2[0]], a = nok(e1, h);
  if (Math.abs(a) < 1e-12) return false; const f = 1 / a, s = [p[0] - t[i], p[1] - t[i + 1], p[2] - t[i + 2]], m = f * nok(s, h); if (m < 0 || m > 1) return false;
  const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = f * nok(u, q); if (v < 0 || m + v > 1) return false; const w = f * nok(e2, q); return w >= 0 && w <= 1;
}
/** Üçgenlerin çevreleyen küreleri (hızlı eleme) */
export function kureler(t) { const k = new Float64Array(t.length / 9 * 4); for (let i = 0, j = 0; i < t.length; i += 9, j += 4) { let r = 0; for (let c = 0; c < 3; c++) k[j + c] = (t[i + c] + t[i + 3 + c] + t[i + 6 + c]) / 3; for (let v = 0; v < 9; v += 3) r = Math.max(r, Math.hypot(t[i + v] - k[j], t[i + v + 1] - k[j + 1], t[i + v + 2] - k[j + 2])); k[j + 3] = r; } return k; }
/** p → q parçası ağa r'den yakın mı (çarpışma) */
export function carpar(p, q, r, t, kure) {
  const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], uu = nok(u, u), r2 = r * r;
  for (let i = 0, j = 0; i < t.length; i += 9, j += 4) {
    const wx = kure[j] - p[0], wy = kure[j + 1] - p[1], wz = kure[j + 2] - p[2], s = uu > 0 ? Math.max(0, Math.min(1, (wx * u[0] + wy * u[1] + wz * u[2]) / uu)) : 0, x = wx - s * u[0], y = wy - s * u[1], z = wz - s * u[2], R = kure[j + 3] + r;
    if (x * x + y * y + z * z > R * R) continue;
    if (noktaUcgen2(p, t, i) < r2 || noktaUcgen2(q, t, i) < r2 || kenar2(p, u, uu, t, i, i + 3) < r2 || kenar2(p, u, uu, t, i + 3, i + 6) < r2 || kenar2(p, u, uu, t, i + 6, i) < r2 || deler(p, u, t, i)) return true;
  }
  return false;
}
/** c çevresinde R içindeki üçgenler */
export function yakin(t, c, R) { const k = kureler(t), l = []; for (let i = 0, j = 0; i < t.length; i += 9, j += 4) if (Math.hypot(k[j] - c[0], k[j + 1] - c[1], k[j + 2] - c[2]) < R + k[j + 3]) l.push(i); const o = new Float64Array(l.length * 9); l.forEach((i, n) => o.set(t.subarray(i, i + 9), n * 9)); return o; }
