import { THREE, V, PI, TEL, mal, M, zar, gTorna, gSil, gYuzey, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'tel12', ad: 'Kalın besleme teli (12 AWG)', gorev: 'Motor sürücüsüne 12 V ve toprağı taşır.', guven: 'satıcı', kaynaklar: ['https://robocombo.com/12awg-kirmizi-silikon-kablo-1m', 'planlama/maliyet.json (Silikon kablo 12 AWG)'],
  notlar: ['Satıcı fotoğrafında damar gümüş renkli, yani kalaylı bakır; çıplak bakır için secenek.metal = "bakir".', 'Dış çap 4,4 mm ve damar 2,4 mm bu sınıfın yaygın ölçüsü.'],
};
export const T12 = { damar: 2.4, dis: 4.4 };
/** Çok ince telli demet: z a → b, burulmuş yüzey + uçta tel tel kesit */
export function damar12(t, a, b, m, r = T12.damar / 2, telSay = 22) {
  const L = b - a, tur = L / 26; t.e(gYuzey((g, u) => [r * (0.93 + 0.09 * Math.abs(Math.cos((g + u * tur * 2 * PI) * telSay / 2))), u * L], telSay * 5, 12).rotateX(PI / 2), m, 0, 0, a);
  const uc = []; let i = 0; for (const [R, n] of [[0, 1], [0.36, 6], [0.72, 12], [1.0, 17]]) for (let j = 0; j < n; j++) uc.push([Math.sin(j / n * 2 * PI + R) * R * r / 1.2, Math.cos(j / n * 2 * PI + R) * R * r / 1.2, i++]); const z = zar(5);
  for (const [x, y] of uc) t.e(gSil(0.16, 0.16, 0.5, 'z', 6), m, x, y, a + 0.12 - z() * 0.16); t.e(gSil(r * 0.93, r * 0.93, 0.05, 'z', 24), mal('#6d7276', { metalness: 1, roughness: 0.5 }), 0, 0, a + 0.05);
}
const boruUc = (a, b, m, t, ters) => { const R = T12.dis / 2, i = T12.damar / 2 + 0.06, P = ters ? [[i, a], [R - 0.06, a], [R, a + 0.07], [R, b - 0.07], [R - 0.06, b], [i, b]] : [[i, a + 0.6], [i, a], [R - 0.06, a], [R, a + 0.07], [R, b], [0, b]]; t.e(gTorna(ters ? [...P, [i, a]] : P, 'z', 32), m); };
// Çıplak uç −Z'ye bakar, bakırın ucu z = 0; tel +Z'ye gider. soy(k): 0 kılıf yerinde … 1 kılıf parçası çıkmış.
export function yap(_T, _y, { renk = 'kirmizi', soyma = 8, boy = 24, k = 1, metal = 'kalay' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), m = mal(TEL[renk] || renk, { roughness: 0.5 }), B = metal === 'kalay' ? M.kalay() : M.bakir(); damar12(t, 0, soyma + 0.6, B); boruUc(soyma, soyma + boy, m, t); t.bitir(grup, 'tel12');
  const p = new THREE.Group(), q = new Topla(); boruUc(-0.15, soyma - 0.03, m, q, true); q.bitir(p, 'kilif-parca'); grup.add(p);
  const soy = (s) => { p.position.z = -s * (soyma + 1.5); p.visible = s < 0.999; }; soy(k);
  return { grup, soy, oynar: { kilif: p }, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, 0, -1), tur: 'telucu' }, tel: { konum: V(0, 0, soyma + boy), yon: V(0, 0, 1), tur: 'tel', cap: T12.dis, renk: TEL[renk] || renk } } };
}
