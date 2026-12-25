import { THREE, V, PI, mal, M, gSil, Topla } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { kucukPertinaks, diyotYatik, bantYazi, gHortum, gLehimAz } from './blokB-ortak.js';

export const bilgi = { kimlik: 'kafa-giris-karti', ad: 'Kafa giriş kartı', gorev: '12 V’u kafada ikiye böler, sıçramayı keser.', guven: 'tahmin', kaynaklar: ['kablaj/kaynak/yuzler.json (Kafa giriş klemensi, öneri)', 'referans/blokB-gercekler.md § 2.2'], notlar: ['Hazır durur, bu derste yapılmaz. 35 × 25 mm ve yerleşim tahmin.', 'P6KE18A’nın bantı +12 V tarafında.'] };
const T = 1.6, y0 = -5.8, U = y0 + T, A = 2.54;
// Giriş klemensi solda (−X), iki çıkış klemensi sağda (+X); her birinde +12V arkada (−Z), GND önde
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.kalay(); kucukPertinaks(t, 'kafa', 38, 26, 14, 9, { y: y0, T, ustYaz: (c) => { bantYazi(c, '+12V', 19, 1.6, 11, 2.6, 2.3, { renk: '#b3171c' }); bantYazi(c, 'GND', 19, 23.9, 12, 3, 2.6); bantYazi(c, 'KAFA', 15.6, 13, 9, 3.2, 2.5); } });
  klemensKur(grup, uclar, oynar, { adlar: ['giriş +12V', 'giriş GND'], yer: { x: -14.6, y: U, z: 0, ry: -PI / 2 } }); klemensKur(grup, uclar, oynar, { adlar: ['çıkış 1 GND', 'çıkış 1 +12V'], yer: { x: 14.6, y: U, z: -6.4, ry: PI / 2 } }); klemensKur(grup, uclar, oynar, { adlar: ['çıkış 2 GND', 'çıkış 2 +12V'], yer: { x: 14.6, y: U, z: 6.4, ry: PI / 2 } });
  for (const [k, u] of Object.entries(uclar)) if (!k.startsWith('vida')) u.yazi = k.replace(/^\S+( \d)? /, ''); diyotYatik(t, 'P6KE18A', 5, U, -1.6, PI / 2, -2.4); for (const [z, r] of [[-7, 'kirmizi'], [8.4, 'siyah']]) t.e(gHortum([V(-9, U + 1, z * 0.4), V(-7, U + 1.2, z * 0.8), V(0, U + 1.2, z), V(9.6, U + 1.2, z)], 1, 14, 8), mal(r === 'kirmizi' ? '#c8242b' : '#1a1a1a', { roughness: 0.5 }));
  for (const [x, z] of [[-14.6, -A], [-14.6, A], [14.6, -8.94], [14.6, -3.86], [14.6, 3.86], [14.6, 8.94]]) t.e(gLehimAz(1.1, 1.1), M.lehim(), x, y0, z, PI); t.bitir(grup, 'kafa-giris-karti'); return { grup, uclar, oynar, altY: y0 };
}
