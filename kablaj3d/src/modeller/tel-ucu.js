import { THREE, V, PI, TEL, mal, M, gSil, gTorna, gBoru, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'tel-ucu', ad: 'Soyulmuş tel ucu', gorev: 'Kılıfı alınmış, ince tellerden oluşan metal uç.', guven: 'satıcı', kaynaklar: ['https://nem.gr/22AWG-Silicone-Wires-Cables-Strands', 'referans/parcalar.md § 5'],
  notlar: ['22 AWG telin damarı kalaylı bakırdır, bu yüzden gümüş renkli çizildi; çıplak bakır için secenek.metal = "bakir".', 'Damar sayısı temsili (gerçekte 17–60 ince tel).'],
};
export const AWG = { 20: [0.92, 1.8], 22: [0.76, 1.65], 24: [0.6, 1.35], 12: [2.4, 4.4] };                // [damar demeti çapı, dış çap]
/** Demeti Topla'ya ekler: z a → b, burulmuş damarlar. dag: uçta dağılma */
export function demet(t, a, b, cap, metal, { x = 0, y = 0, tur, dag = 0, say = 9 } = {}) {
  const m = metal === 'bakir' ? M.bakir() : M.kalay(), L = b - a, r = cap / 2, rk = r * 0.4, R = r - rk; tur ??= L / (cap * 7);
  t.e(gSil(R * 0.95, R * 0.95, L, 'z', 10), m, x, y, (a + b) / 2);
  for (let i = 0; i < say; i++) { const n = [], f = i / say * 2 * PI, s = 18; for (let j = 0; j <= s; j++) { const u = j / s, g = f + u * tur * 2 * PI, q = R * (1 + dag * Math.max(0, 0.5 - u) * (1 + (i % 3) * 0.7)); n.push([x + Math.cos(g) * q, y + Math.sin(g) * q, a + (dag ? (i % 4) * 0.12 : 0) + (L - (dag ? (i % 4) * 0.12 : 0)) * u]); } t.e(gBoru(n, rk, 26, 6), m); t.e(gSil(rk, rk, 0.02, 'z', 6), m, ...n[0]); }
}
/** Yalıtım: z a → b; a ucu kesik yüzlü. */
export function kilif(t, a, b, cap, ic, renk, { x = 0, y = 0, puruz = 0.5 } = {}) { const R = cap / 2, m = mal(TEL[renk] || renk, { roughness: puruz }); t.e(gTorna([[ic / 2 * 0.96, a + 0.5], [ic / 2 * 0.98, a], [R - 0.05, a], [R, a + 0.06], [R, b], [0, b]], 'z', 24), m, x, y, 0); }
// Çıplak uç −Z'ye bakar, ucu z = 0; tel +Z'ye gider. secenek: renk, awg, soyma (mm; 0 = soyulmamış), boy, metal, daginik
export function yap(_T, _y, { renk = 'kirmizi', awg = 22, soyma = 7, boy = 22, metal = 'kalay', daginik = false } = {}) {
  const grup = new THREE.Group(), t = new Topla(), [d, D] = AWG[awg] || AWG[22];
  demet(t, soyma ? 0 : 0.02, soyma + 1, d, metal, { dag: daginik ? 1.4 : 0, tur: daginik ? 0.15 : undefined }); kilif(t, soyma, soyma + boy, D, d, renk); t.bitir(grup, 'tel-ucu');
  return { grup, oynar: {}, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, 0, -1), tur: 'telucu' }, tel: { konum: V(0, 0, soyma + boy), yon: V(0, 0, 1), tur: 'tel', cap: D, renk: TEL[renk] || renk } } };
}
