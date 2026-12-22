import { THREE, V, PI, TEL, mal, M, gKutu, gSil, gCek, yuvarlakDik, dikDelik, Topla, direnc } from './ortak.js';
import { yap as makaronYap } from './makaron.js';

export const bilgi = {
  kimlik: 'jumper-ucu', ad: 'Dişi jumper ucu', gorev: 'Fabrikada sıkılmış uç; ESP32’nin pinine geçer.', guven: 'satıcı', kaynaklar: ['https://www.motorobit.com/40pin-20cm-female-female-jumper-cable', 'https://protosupplies.com/product/2-54mm-housing-1p/'],
  notlar: ['Tel dış çapı tahmin (≈ 1,3).', 'secenek.direnc: 1 kΩ’u telin üstünde, saydamsız makaron içinde gösterir. Taşıyıcıdaki direnç de açıksa iki direnç görünür; yalnız biri kullanılmalı.'],
};
// Ağzı −Z, tel +Z, gövde 2,54 x 2,54 x 14, ortası 0. Pencere +Y yüzünde.
export function yap(_T, _y, { renk = 'siyah', tel = 0, direnc: dv = false } = {}) {
  const grup = new THREE.Group(), t = new Topla(), s = mal('#1b1b1d', { roughness: 0.55 }), S = M.kalay(), b = 2.5, L = 14, m = mal(TEL[renk] || renk, { roughness: 0.38 }), r = 0.65;
  const on = yuvarlakDik(b, b, 0.14); on.holes.push(dikDelik(0, 0, 1.25, 1.25)); t.e(gCek(on, 3.4, 0.1, 1), s, 0, 0, -L / 2);
  // orta bölüm: üst yüzünde gerçek pencere
  const pz = 3.6, p0 = -L / 2 + 3.3; t.e(gKutu(b, 0.5, pz + 0.2), s, 0, -b / 2 + 0.25, p0 + pz / 2); for (const u of [-1, 1]) t.e(gKutu(0.55, b, pz + 0.2), s, u * (b / 2 - 0.275), 0, p0 + pz / 2); t.e(gKutu(1.5, 0.3, 0.5), s, 0, b / 2 - 0.15, p0 + 0.25);
  t.e(gKutu(1.35, 1.2, 9), S, 0, 0, -1.6 + 0.4); t.e(gKutu(0.8, 0.16, 2.3).rotateX(-0.2), S, 0, 0.82, p0 + 2); t.e(gKutu(1.3, 1.3, 0.1), M.ic(), 0, 0, -L / 2 + 1.1); for (const u of [-1, 1]) t.e(gKutu(0.16, 1.1, 2.6), S, u * 0.52, 0, -L / 2 + 1.75), t.e(gKutu(1.1, 0.16, 2.6), S, 0, u * 0.52, -L / 2 + 1.75);
  const ar = yuvarlakDik(b, b, 0.14); ar.holes.push(dikDelik(0, 0, 1.75, 1.75)); t.e(gCek(ar, L / 2 - (p0 + pz) + 0.0, 0.1, 1), s, 0, 0, p0 + pz); t.e(gKutu(1.7, 1.7, 0.1), M.ic(), 0, 0, 4.2);
  let son = L / 2; if (dv) { son += 22; t.e(gSil(r, r, 4.5, 'z', 16), m, 0, 0, L / 2 + 1); direnc(t, 0, 0, L / 2 + 11.5, PI / 2); t.e(gSil(0.3, 0.3, 14, 'z', 10), S, 0, 0, L / 2 + 11.5); const mk = makaronYap(null, null, { renk: '#1c1c1e', k: 1, telR: 0.95, ek: 6.3, boy: 19 }); mk.grup.scale.set(1.28, 1.28, 1); mk.grup.position.z = L / 2 + 11.5; grup.add(mk.grup); t.e(gSil(r, r, 6, 'z', 16), m, 0, 0, son - 1.5 - 1); }
  if (tel) t.e(gSil(r, r, tel + 3, 'z', 16), m, 0, 0, son + tel / 2 - 1.5);
  t.bitir(grup, 'jumper'); return { grup, oynar: {}, uclar: { agiz: { konum: V(0, 0, -L / 2), yon: V(0, 0, -1), tur: 'pin' }, tel: { konum: V(0, 0, son + (tel ? tel - 0.5 : -0.8)), yon: V(0, 0, 1), tur: 'tel', cap: r * 2, renk: TEL[renk] || renk } } };
}
