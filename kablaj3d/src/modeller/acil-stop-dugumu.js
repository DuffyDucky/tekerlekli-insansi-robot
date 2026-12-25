import { THREE, V, PI, mal, M, Topla } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { kucukPertinaks, bantYazi, gHortum, gLehimAz } from './blokB-ortak.js';

export const bilgi = { kimlik: 'acil-stop-dugumu', ad: 'Acil stop düğüm kartı', gorev: 'Mantar düğmeden gelen 12 V’u üç yere böler. Dört vidası birbirine bağlıdır.', guven: 'tahmin', kaynaklar: ['kablaj/kaynak/yuzler.json (Acil stop düğümü)', 'referans/blokB-gercekler.md § 2.2'], notlar: ['Hazır durur, bu derste yapılmaz. 30 × 30 mm tahmin.', 'Dört vidaya hangi telin girdiği fark etmez.'] };
const T = 1.6, y0 = -5.8, U = y0 + T;
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}; kucukPertinaks(t, 'acil', 30, 30, 11, 11, { y: y0, T, ustYaz: (c) => { bantYazi(c, 'ACİL STOP', 15, 19.4, 22, 4, 3.1, { renk: '#b3171c' }); bantYazi(c, 'hepsi 12 V', 15, 24.2, 22, 3.6, 2.7); } });
  klemensKur(grup, uclar, oynar, { adlar: ['+ 2', '+ 1'], yer: { x: -7.2, y: U, z: -10.4, ry: PI } }); klemensKur(grup, uclar, oynar, { adlar: ['+ 4', '+ 3'], yer: { x: 7.2, y: U, z: -10.4, ry: PI } }); for (const [k, u] of Object.entries(uclar)) if (!k.startsWith('vida')) u.yazi = '+';
  t.e(gHortum([V(-10, U + 1, -5.8), V(-9.4, U + 1.1, -3.6), V(0, U + 1.1, -3.2), V(9.4, U + 1.1, -3.6), V(10, U + 1, -5.8)], 1, 18, 8), mal('#c8242b', { roughness: 0.5 })); for (const x of [-9.74, -4.66, 4.66, 9.74]) t.e(gLehimAz(1.1, 1.1), M.lehim(), x, y0, -10.4, PI);
  t.bitir(grup, 'acil-stop-dugumu'); return { grup, uclar, oynar, altY: y0 };
}
