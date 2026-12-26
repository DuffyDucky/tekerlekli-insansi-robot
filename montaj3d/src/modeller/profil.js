// Sigma profil 40x40 ağır, kanal 10: gerçek kesit (satıcı çizimi), boy parametreli. Eksen Z, boy z = −boy/2 … +boy/2 (CAD sigma_z ile aynı).
import { THREE, V, PI, bir, mal, sekil, yol, Topla } from './ortak.js';
import { PROFIL as P } from '../duzeltme-iskelet.js';
import { agla, alan } from './ornek.js';

export const bilgi = {
  kimlik: 'profil', ad: 'Sigma profil 40 × 40 (kanal 10)', gorev: 'Robotun iskeleti. Dört yüzünde de ağzı dar, içi geniş bir kanal var.', guven: 'satıcı',
  kaynaklar: ['https://www.cnc-marketi.com/urun/40x40-sigma-profil-10-kanal-agir-tip'],
  notlar: ['Kanal tabanının derinliği çizimden ölçüldü (±0,1).', 'Doğuş Kalıp’ın aynı adlı profilinde köşe boşlukları kare değil yuvarlak.'],
};
const yay = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const don = (n, k) => n.map(([x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][k]);
/** Bir kanalın sağ yarısı (üst yüz y = 20), ağızdan tabana */
function yarimKanal() {
  const h = P.dis / 2, a = P.agiz / 2, i = P.ic / 2, t = P.dudakTirnak + a, kx = t + P.kancaR, ky = h - 4.86, by = h - P.taban, ex = i - (P.taban - P.dikSon), q = P.tabanR * Math.tan(PI / 8);
  return [[P.agizUst / 2, h], [P.agizUst / 2, h - P.basamak], [a, h - P.basamak], [a, h - P.dudak], [t, h - P.dudak], ...yay(kx, ky, P.kancaR, 180, 0, 6), [i, h - P.dikSon], ...yay(ex - q, by + P.tabanR, P.tabanR, -45, -90, 4), [0.28, by], [0, by - 0.28]];
}
/** Kesit poligonları: { dis, delik: [...] } (mm, dış saat yönünün tersine) */
export function kesit() {
  const h = P.dis / 2, y = yarimKanal(), ust = [...yay(h - P.koseR, h - P.koseR, P.koseR, 0, 90, 4), ...y, ...y.slice(0, -1).reverse().map(([a, b]) => [-a, b])], dis = [0, 1, 2, 3].flatMap((k) => don(ust, k));
  const c0 = h - P.cepBas - P.cep, c1 = h - P.cepBas, cep = [0, 1, 2, 3].map((k) => don([[c0, c0], [c1, c0], [c1, c1], [c0, c1]], k)), R = P.orta / 2, w = P.ortaCentik / 2, orta = [], b = Math.asin(w / R) * 180 / PI;
  for (let k = 0; k < 8; k++) { const f = k * 45, L = k % 2 ? P.caprazUzan : P.ortaUzan, c = Math.cos(f * PI / 180), s = Math.sin(f * PI / 180), n = k % 2 ? [[R, -w], [L - w, -w], [L - 0.2, -w * 0.6], [L, 0], [L - 0.2, w * 0.6], [L - w, w], [R, w]] : [[R, -w], [L, -w], [L, w], [R, w]]; n[0][0] = n[n.length - 1][0] = Math.sqrt(R * R - w * w); orta.push(...n.map(([x, z]) => [x * c - z * s, x * s + z * c]), ...yay(0, 0, R, f + b, f + 45 - b, 3).slice(1, -1)); }
  return { dis, delik: [orta, ...cep] };
}
export const kesitAlani = () => { const k = kesit(); return alan(k.dis) - k.delik.reduce((a, n) => a + alan(n), 0); };
/** Poligonun yan yüzeyi z = 0…1; komşu normaller 35°'ye kadar yumuşak */
function yan(n) {
  if (!n.length) return null; const N = n.length, no = n.map(([x, y], i) => { const [p, q] = n[(i + 1) % N], l = Math.hypot(p - x, q - y) || 1; return [(q - y) / l, -(p - x) / l]; }), p = [], m = [], ix = [], kes = Math.cos(35 * PI / 180);
  const or = (a, b) => { const d = a[0] * b[0] + a[1] * b[1]; if (d < kes) return a; const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y); return [x / l, y / l]; };
  for (let i = 0; i < N; i++) { const a = n[i], b = n[(i + 1) % N], u = or(no[i], no[(i + N - 1) % N]), v = or(no[i], no[(i + 1) % N]), t = p.length / 3; p.push(a[0], a[1], 0, b[0], b[1], 0, b[0], b[1], 1, a[0], a[1], 1); m.push(u[0], u[1], 0, v[0], v[1], 0, v[0], v[1], 0, u[0], u[1], 0); ix.push(t, t + 1, t + 2, t, t + 2, t + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m, 3)); g.setIndex(ix); return g;
}
const eloksal = () => mal('#c3c8cc', { metalness: 0.82, roughness: 0.4 }), kesik = () => mal('#e3e6e8', { metalness: 0.75, roughness: 0.5 }), icYuz = () => mal('#6f757a', { metalness: 0.7, roughness: 0.6 });
/** boy: mm. Her boy kendi ağı (≈ 1.000 üçgen); aynı boy ikinci kez istenirse geometri paylaşılır. */
export function yap({ boy = 500 } = {}) {
  const k = bir('profil' + boy, () => { const t = new Topla(), K = kesit(), uz = (g) => g.scale(1, 1, boy).translate(0, 0, -boy / 2), s = sekil(K.dis); for (const d of K.delik) s.holes.push(yol([...d].reverse())); t.e(uz(yan(K.dis)), eloksal()); for (const d of K.delik) t.e(uz(yan([...d].reverse())), icYuz()); const on = new THREE.ShapeGeometry(s), arka = on.clone().rotateY(PI); t.e(on, kesik(), 0, 0, boy / 2); t.e(arka, kesik(), 0, 0, -boy / 2); const g = new THREE.Group(); t.bitir(g); return g.children.map((m) => [m.geometry, m.material]); });
  const h = P.dis / 2, uclar = { 'uc+': { konum: V(0, 0, boy / 2), yon: V(0, 0, 1), tur: 'uc' }, 'uc-': { konum: V(0, 0, -boy / 2), yon: V(0, 0, -1), tur: 'uc' } };
  for (const [a, x, y] of [['x+', 1, 0], ['x-', -1, 0], ['y+', 0, 1], ['y-', 0, -1]]) uclar['kanal:' + a] = { konum: V(x * h, y * h, 0), yon: V(x, y, 0), boyunca: V(0, 0, 1), tur: 'kanal' };
  return { grup: agla(k, 'profil'), uclar, oynar: {} };
}
