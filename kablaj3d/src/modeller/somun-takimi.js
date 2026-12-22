import { THREE, V, PI, bir, M, mal, gTorna, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'somun-takimi', ad: 'Pul, yaylı pul ve somun (M5)', gorev: 'Pabuçları saplamada sıkı tutar; yaylı pul gevşemeyi önler.', guven: 'yaygın düzen',
  kaynaklar: ['planlama/maliyet.json (Bara saplaması M5)', 'Lale-film/kaynak/model/parts.json (Pul, Yayli pul, Somun M5)'],
  notlar: ['Ölçüler CAD’den: düz pul Ø10 x 1, yaylı pul Ø9,2 x 1,2, somunun anahtar ağzı 8, boyu 4.', 'Yaylı pulun sıkılmamış açıklığı ve kesik ağzı bu tipin (DIN 127) genel biçimi.'],
};
export const ST = { duz: 1, yay: 1.2, somun: 4, acik: 0.75 };                                             // acik: yaylı pul sıkılmadan ucu ne kadar kalkık durur
const topla = (parca) => { const g = new THREE.BufferGeometry(), P = [], N = [], I = []; for (const { p, n, m } of parca) { const t = P.length / 3; p.forEach((q, i) => { P.push(...q); N.push(...n[i]); }); for (const i of m) I.push(t + i); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
/** Altıgen gövde: düz yanaklar, köşeleri 30° konik pahlı (somunun yay biçimli kenar izi) */
const altigen = () => { const H = ST.somun, r0 = 3.98, K = 0.62, m = 8, l = []; for (let f = 0; f < 6; f++) { const fa = f * PI / 3, nx = Math.sin(fa), nz = Math.cos(fa), yan = { p: [], n: [], m: [] }, us = { p: [], n: [], m: [] }, al = { p: [], n: [], m: [] }, q = Math.hypot(1, K);
  for (let i = 0; i <= m; i++) { const a = -PI / 6 + i / m * PI / 3, r = 4 / Math.cos(a), s = Math.sin(fa + a), c = Math.cos(fa + a), d = (r - r0) * K; yan.p.push([s * r, d, c * r], [s * r, H - d, c * r]); yan.n.push([nx, 0, nz], [nx, 0, nz]); us.p.push([s * r, H - d, c * r], [s * r0, H, c * r0]); al.p.push([s * r0, 0, c * r0], [s * r, d, c * r]); for (let k = 0; k < 2; k++) { us.n.push([s * K / q, 1 / q, c * K / q]); al.n.push([s * K / q, -1 / q, c * K / q]); } if (i < m) for (const o of [yan, us, al]) o.m.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3); }
  l.push(yan, us, al); } return topla(l); };
const somunG = () => bir('somunM5', () => { const t = new Topla(), H = ST.somun; t.e(altigen(), M.celik()); t.e(gTorna([[2.5, H - 0.45], [2.95, H], [3.98, H]].reverse(), 'y', 32), M.celik()); t.e(gTorna([[3.98, 0], [2.95, 0], [2.5, 0.45]].reverse(), 'y', 32), M.celik());
  const d = [[2.5, H - 0.45]]; for (let y = H - 0.45; y > 0.6; y -= 0.62) d.push([2.18, y - 0.31], [2.5, y - 0.62]); t.e(gTorna(d, 'y', 20, { kes: 5 }), mal('#8d9297', { metalness: 1, roughness: 0.4 })); return t; });
const pulG = () => bir('duzPulM5', () => gTorna([[2.65, 0.9], [2.65, 0.1], [2.75, 0], [4.88, 0], [5, 0.12], [5, 0.88], [4.88, 1], [2.75, 1], [2.65, 0.9]], 'y', 36, { kes: 20 }));
/** Yaylı pul: kesik halka; k 1 → ucu kalkık (serbest), 0 → yassı */
function yayG(k) {
  const n = 36, ri = 2.6, ro = 4.6, h = ST.yay, bos = 0.1, yer = (i) => { const u = i / n; return [bos + u * (2 * PI - 2 * bos), (u - 0.0) * k * ST.acik]; }, l = [];
  for (const [a, b, no] of [[[ri, h], [ro, h], (s, c) => [0, 1, 0]], [[ro, h], [ro, 0], (s, c) => [s, 0, c]], [[ro, 0], [ri, 0], () => [0, -1, 0]], [[ri, 0], [ri, h], (s, c) => [-s, 0, -c]]]) { const o = { p: [], n: [], m: [] }; for (let i = 0; i <= n; i++) { const [f, y] = yer(i), s = Math.sin(f), c = Math.cos(f); for (const [r, z] of [a, b]) { o.p.push([s * r, y + z, c * r]); o.n.push(no(s, c)); } if (i < n) o.m.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 2, 2 * i + 1, 2 * i + 3); } l.push(o); }
  for (const [i, u] of [[0, -1], [n, 1]]) { const [f, y] = yer(i), s = Math.sin(f), c = Math.cos(f), q = [[ri, 0], [ro, 0], [ro, h], [ri, h]].map(([r, z]) => [s * r, y + z, c * r]); l.push({ p: q, n: q.map(() => [c * u, 0, -s * u]), m: u < 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2] }); }
  return topla(l);
}
const yayMal = () => mal('#a3a7ab', { metalness: 1, roughness: 0.4 });
/** Topla'ya sıkılmış, durağan takım ekler (baradaki öbür saplamalar). don: somunun durduğu açı */
export function takimEkle(t, x, y, z, don = 0) { t.e(pulG(), M.kalay(), x, y, z); t.e(yayG(0), yayMal(), x, y + ST.duz, z, 0, don * 1.7); for (const [m, l] of somunG().k) for (const g of l) t.e(g, m, x, y + ST.duz + ST.yay, z, 0, don); }
// Orijin: düz pulun altı (yığının üstü), eksen Y. Her parça kendi tabanından döner / kayar.
export function yap() {
  const grup = new THREE.Group(), oynar = {}, yeni = (ad, y, f) => { const g = new THREE.Group(), t = new Topla(); f(t); t.bitir(g, ad); g.position.y = y; grup.add(g); oynar[ad] = g; return g; };
  yeni('duzPul', 0, (t) => t.e(pulG(), M.kalay())); const yg = yeni('yayliPul', ST.duz, (t) => t.e(yayG(1), yayMal())), p = yg.children[0].geometry.attributes.position, a0 = p.array.slice(), a1 = yayG(0).attributes.position.array;
  yeni('somun', ST.duz + ST.yay + ST.acik, (t) => { for (const [m, l] of somunG().k) for (const g of l) t.e(g, m); });
  /** k 0 gevşek … 1 sıkı: yaylı pul yassılır, somun iner; tur: bu arada kaç tur döner */
  const sik = (k, tur = 0) => { for (let i = 0; i < a0.length; i++) p.array[i] = a0[i] + (a1[i] - a0[i]) * k; p.needsUpdate = true; oynar.somun.position.y = ST.duz + ST.yay + ST.acik * (1 - k); oynar.somun.rotation.y = -k * tur * 2 * PI; };
  return { grup, oynar, sik, uclar: { alt: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'pul' }, somun: { konum: V(0, ST.duz + ST.yay + ST.somun / 2 + 0.4, 0), yon: V(0, -1, 0), tur: 'somun', agiz: 8 } } };
}
