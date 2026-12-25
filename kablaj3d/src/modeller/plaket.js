import { THREE, V, mal, gKart, zar, Topla } from './ortak.js';
import { DELIK, pertinaks } from './blokA-ortak.js';
import { kartMal } from './kart-yapim.js';

export const bilgi = {
  kimlik: 'plaket', ad: 'Delikli plaket (boş)', gorev: 'Elde devre kurulan kart. Altta her deliğin kendi bakır adası var; adalar birbirine bağlı değildir.', guven: 'satıcı',
  kaynaklar: ['https://www.direnc.net/6x13-delikli-plaket', 'planlama/adim3/elektrik.md:306 (70 × 50)'], notlar: ['6 × 13 cm plaketten 70 × 50 kesilir. Izgara dağıtım ve arayüz kartıyla aynı: 27 × 19 delik, 2,54 mm.', 'Köşe vidaları için dört delik; kalınlık 1,6 (tahmin).'],
};
export const N = 27, MM = 19;
/** Köşe boşlukları dışında delik var mı */
export const delikVar = (i, j) => i >= 0 && j >= 0 && i < N && j < MM && !((i < 2 || i > 24) && (j < 2 || j > 16));
// Merkez (0,0,0) kartın orta düzlemi; üst yüz (bakırsız) +Y, bakır adalar −Y
export function yap() {
  const T = 1.6, y = -T / 2, grup = new THREE.Group(), t = new Topla(), k = gKart(70, 50, T, { r: 0.4, delik: [-32.5, 32.5].flatMap((x) => [-22.5, 22.5].map((z) => [x, z, 1.6])) });
  t.e(k.ust, kartMal('plaketUst', (c) => pertinaks(c, zar(3))), 0, y, 0).e(k.alt, kartMal('dagAltY', (c) => pertinaks(c, zar(9), true), 27), 0, y, 0).e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, y, 0); t.bitir(grup, 'plaket');
  const delik = (i, j, yuz = 'ust') => ({ konum: V(DELIK.X(i), yuz === 'ust' ? -y : y, DELIK.Z(j)), yon: V(0, yuz === 'ust' ? -1 : 1, 0), tur: yuz === 'ust' ? 'delik' : 'ada' });
  return { grup, oynar: {}, delik, delikVar, altY: y, ustY: -y, uclar: { ust: { konum: V(0, -y, 0), yon: V(0, -1, 0), tur: 'yuz', yazi: 'Bakırsız yüz' }, alt: { konum: V(0, y, 0), yon: V(0, 1, 0), tur: 'yuz', yazi: 'Bakır yüz' }, 'ada:1': delik(12, 9, 'alt'), 'ada:2': delik(13, 9, 'alt') } };
}
