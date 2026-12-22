import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { THREE, V, PI, TEL, mal, fiz, M, gCek, gTorna, gSil, yuvDelik, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'pabuc', ad: 'Halka pabuç (sarı, M5)', gorev: 'Kalın telin ucuna basılır, saplamaya geçer.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/rv-55-5-40-60-mm-yellow-round-type-insulated-cable-end-10-pieces', 'https://viox.com/product/rv-rvd-pvc-insulated-ring-terminals/', 'planlama/maliyet.json (Halka pabuç 12 AWG)'],
  notlar: ['RV 5.5-5 ölçüleri satıcı tablosundan: delik 5,3, deliğin merkezinden arkaya 22, kılıf 13 boyunda ve Ø6,3. Halka eni 9,5 ve sac 1,0 mm aynı kodun başka üreticisinden.', 'Sarı pabuç 12-10 AWG (2,6-6,6 mm²) tel içindir; 12 AWG (3,3 mm²) aralığın ince ucunda. Pakette 4-6 mm² yazabilir, aynı pabuçtur: gerçek parçada bir deneme sıkışı yapılacak (kayıt).', 'Basılma izinin biçimi genel uygulama bilgisi.'],
};
/** Ölçüler (mm). Halka y 0..T, delik ekseni Y, orijin deliğin merkezi ve halkanın ALT yüzü; kovan ve tel +Z'ye gider. */
export const PB = { T: 1, R: 4.75, r: 2.65, eks: 3.15, kovan: [8.5, 15.3], kilif: [9, 22], cap: 6.3 };
const pen = (z, a, b, y = 1) => { const s = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); }; return s((z - a) / y + 0.5) * s((b - z) / y + 0.5); };
/** Basılma: kovan bölgesi sert, tel yalıtımını tutan arka bölge hafif yassılır. x, y kovan eksenine göre. */
export function ez(x, y, z, k) {
  if (!k) return [x, y]; const a = pen(z, 9.9, 14.3), b = pen(z, 15, 18.8), w = k * a, q = k * b;
  let X = x * (1 + 0.17 * w + 0.07 * q), Y = y * (1 - 0.36 * w - 0.14 * q); const c = Math.exp(-((x / 1.9) ** 2)) * pen(z, 10.9, 13.3, 1.1) * k; Y -= Math.sign(y) * c * 0.45 * Math.min(1, Math.abs(y) / 2); return [X, Y];
}
// kılıf: dıştan içe dolanan profil [r, z]; öndeki ağız dar, arkadaki telin girdiği ağız hafif açılır
const KILIF = (() => { const [a, b] = PB.kilif, R = PB.cap / 2, p = [[2.7, a], [2.9, a + 0.02], [3.0, a + 0.15]]; for (let z = a + 0.6; z <= 15.01; z += 0.35) p.push([3.02, z]); p.push([3.06, 15.4], [R - 0.01, 15.9]); for (let z = 16.4; z < b - 0.4; z += 0.45) p.push([R, z]); p.push([R, b - 0.3], [R - 0.1, b - 0.06], [R - 0.22, b], [2.78, b], [2.66, b - 0.12], [2.5, b - 1.2], [2.4, 15.6]); return p; })();
function kilifGeo(n, seyrek) {
  const P = seyrek ? KILIF.filter((_, i) => i < 3 || i > KILIF.length - 10 || i % 3 === 0) : KILIF, m = P.length, ix = []; for (let i = 0; i < m - 1; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  const g = new THREE.BufferGeometry(), p = new Float32Array(m * n * 3); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix);
  g.userData.yaz = (k) => { P.forEach(([r, z], i) => { for (let j = 0; j < n; j++) { const a = j / n * 2 * PI, [x, y] = ez(Math.sin(a) * r, Math.cos(a) * r, z, k), o = (i * n + j) * 3; p[o] = x; p[o + 1] = y + PB.eks; p[o + 2] = z; } }); g.attributes.position.needsUpdate = true; g.computeVertexNormals(); g.computeBoundingSphere(); }; return g;
}
const halkaSekil = () => { const s = new THREE.Shape(), a = 0.62; s.moveTo(-2.35, -9.2); s.lineTo(-2.35, -7.2); s.quadraticCurveTo(-2.5, -4.9, -Math.sin(a) * PB.R, -Math.cos(a) * PB.R); s.absarc(0, 0, PB.R, -PI / 2 - a, -PI / 2 + a, true); s.quadraticCurveTo(2.5, -4.9, 2.35, -7.2); s.lineTo(2.35, -9.2); s.closePath(); s.holes.push(yuvDelik(0, 0, PB.r)); return s; };
const RENK = { sari: '#f2bd12', mavi: '#2a62b5', kirmizi: '#c9302f' };
/** Halka + kovan madeni (basılmaz kısım). n: yuvarlaklık */
function maden(t, egri) {
  const S = M.kalay(); t.e(toCreasedNormals(gCek(halkaSekil(), PB.T, 0.12, 1, egri).rotateX(-PI / 2), 0.6), S);
  // boyun: yassı dilden boruya yükselen geçiş + kovanın önden görünen ağzı
  const P = [], I = [], n = egri > 8 ? 14 : 8, m = egri > 8 ? 6 : 4; for (let i = 0; i <= m; i++) { const u = i / m, e = u * u * (3 - 2 * u), z = 6.8 + u * 2.2; for (let j = 0; j <= n; j++) { const v = j / n * 2 - 1, a = v * 2.25, r = 2.6, bx = Math.sin(a) * r, by = PB.eks - Math.cos(a) * r; P.push(v * 2.35 * (1 - e) + bx * e, (PB.T * 0.9) * (1 - e) + by * e, z); } }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); t.e(g, mal('#c6cacd', { metalness: 1, roughness: 0.27, side: THREE.DoubleSide }));
  t.e(gTorna([[1.75, 9.8], [1.75, 8.55], [1.88, 8.4], [2.5, 8.4], [2.62, 8.55], [2.62, 9.8]], 'z', egri > 8 ? 24 : 12), S, 0, PB.eks, 0);
}
/** Durağan pabucu Topla'ya ekler (bara köprüleri). don: Y dönüşü, k: basılma */
export function pabucEkle(t, x, y, z, don, { renk = 'sari', k = 1, n = 14 } = {}) {
  const u = new Topla(); maden(u, 6); const g = kilifGeo(n, true); g.userData.yaz(k); u.e(g, kilifMal(renk)); for (const [m, l] of u.k) for (const q of l) t.e(q, m, x, y, z, 0, don, 0);
}
const kilifMal = (renk) => fiz(RENK[renk] || renk, { roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.35 });
// secenek: renk 'sari' | 'mavi' | 'kirmizi'; k: başlangıç basılması; tel: null | 'kirmizi' | 'siyah' (içinde kısa 12 AWG tel ile gösterir)
export function yap(_T, _y, { renk = 'sari', k = 0, tel = null, telBoy = 14 } = {}) {
  const grup = new THREE.Group(), t = new Topla(); maden(t, 14); const y = PB.eks; if (!tel) t.e(gSil(1.72, 1.72, 0.1, 'z', 18), M.ic(), 0, y, 13.4);
  if (tel) { t.e(gSil(1.2, 1.2, 9, 'z', 14), M.kalay(), 0, y, 12.7); t.e(gSil(2.2, 2.2, telBoy + 5.5, 'z', 22), mal(TEL[tel] || tel, { roughness: 0.5 }), 0, y, 16.4 + (telBoy + 5.5) / 2); }
  t.bitir(grup, 'pabuc'); const g = kilifGeo(36), a = new THREE.Mesh(g, kilifMal(renk)); a.castShadow = a.receiveShadow = true; a.name = 'pabuc'; grup.add(a); const r = { sikilik: k };
  /** k 0 basılmamış … 1 basılmış (iz kalır; geri dönmesi motora kalmış) */
  const sik = (q) => { r.sikilik = q; g.userData.yaz(q); }; sik(k);
  return { grup, oynar: { kilif: a }, sik, uclar: { halka: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'halka', kalinlik: PB.T }, tel: { konum: V(0, y, PB.kilif[1]), yon: V(0, 0, 1), tur: 'kovan', ic: V(0, y, PB.kovan[0] - 0.4), cap: 4.4 }, kovan: { konum: V(0, y, 14.2), yon: V(0, 0, 1), tur: 'kovan' } } };
}
