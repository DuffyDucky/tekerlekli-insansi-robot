import { THREE, V, PI, bir, mal, M, doku, yaz, gKutu, gSil, Topla } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { kucukPertinaks, diyotYatik, bantYazi, gHortum, gLehimAz } from './blokB-ortak.js';

export const bilgi = { kimlik: 'on-sarj-karti', ad: 'Ön şarj kartı', gorev: 'Güç hattını yavaş doldurur ki sigorta atmasın.', guven: 'tahmin', kaynaklar: ['referans/blokB-gercekler.md § 2.2', 'https://www.direnc.net/12v-minyonpot-qianji-role--jqc-3ff-12vdc-10a', 'https://www.direnc.net/022r-11w-tas-direnc-11664'], notlar: ['Yalnız tanımak için; röle pimlerini ders 9 öğretir.', 'Yerleşim öneri. Taş direncin ölçüsü bulunamadı (48 × 10 × 10 tahmin); karta yaslanmaz, ısınır.'] };
const T = 1.6, y0 = -5.8, U = y0 + T;
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.kalay(), sr = mal('#e9e8e3', { roughness: 0.75 }); kucukPertinaks(t, 'onsarj', 70, 50, 27, 19, { y: y0, T, delik: [-32.5, 32.5].flatMap((x) => [-22.5, 22.5].map((z) => [x, z, 1.6])), ustYaz: (c) => { bantYazi(c, 'BOBİN + −', 9.6, 38.6, 17, 3.4, 2.5); bantYazi(c, 'GİRİŞ', 50, 4, 13, 3.6, 2.8, { renk: '#b3171c' }); bantYazi(c, 'ÇIKIŞ', 61, 46, 13, 3.6, 2.8, { renk: '#b3171c' }); bantYazi(c, 'ÖN ŞARJ', 34, 46, 20, 4, 3.4); } });
  klemensKur(grup, uclar, oynar, { adlar: ['bobin +', 'bobin −'], yer: { x: -30.4, y: U, z: 4, ry: -PI / 2 } }); diyotYatik(t, '1N4007', -20.5, U, 4, -PI / 2 + PI, -2.4);
  // röle JQC-3FF: 19 × 15,5 × 15,5
  const e = bir('roleYuz', () => new THREE.MeshStandardMaterial({ roughness: 0.55, map: doku(19, 15.5, (c) => { c.fillStyle = '#1e2022'; c.fillRect(0, 0, 19, 15.5); const b = '#e6e8e9'; yaz(c, 'QIANJI', 9.5, 2.6, 2.4, { renk: b, kalin: 700 }); yaz(c, 'JQC-3FF', 9.5, 6.2, 3, { renk: b, kalin: 700 }); yaz(c, '12VDC', 9.5, 9.8, 2.6, { renk: b, kalin: 600 }); yaz(c, '10A 250VAC', 9.5, 13, 1.9, { renk: b, kalin: 500 }); }, 34) })); t.e(gKutu(19, 15.5, 15.5, 0.5, 2), mal('#1e2022', { roughness: 0.55 }), -3, U + 7.95, 6).e(gKutu(18, 0.05, 14.6), e, -3, U + 15.72, 6);
  // taş direnç: karttan ≥ 5 mm yukarıda
  const d = bir('tasYazi', () => new THREE.MeshStandardMaterial({ roughness: 0.75, map: doku(48, 10, (c) => { c.fillStyle = '#e9e8e3'; c.fillRect(0, 0, 48, 10); yaz(c, '11W 5R6 J', 24, 5.2, 5, { renk: '#2b2d30', kalin: 700 }); }, 16) })); t.e(gKutu(48, 9.6, 10, 0.8, 2), sr, 0, U + 10.4, -13).e(gKutu(46, 0.05, 9), d, 0, U + 15.24, -13); for (const s of [-1, 1]) t.e(gHortum([V(s * 23.6, U + 10.4, -13), V(s * 27, U + 10.4, -13), V(s * 28.6, U + 9, -13), V(s * 28.8, U + 4, -13), V(s * 28.8, y0 - 1.4, -13)], 0.45, 12, 8), S);
  // iki güç teli karta lehimli
  for (const [ad, x, z, dz] of [['giriş', 12, 4, -1], ['çıkış', 26, 16, 1]]) { t.e(gHortum([V(x, U - 0.4, z), V(x, U + 3, z), V(x + 3, U + 6, z), V(x + 12, U + 6.4, z), V(x + 22, U + 6.4, z)], 2.2, 18, 12), mal('#c8242b', { roughness: 0.5 })); t.e(gLehimAz(1.8, 1.4), M.lehim(), x, y0, z, PI); uclar[ad] = { konum: V(x + 21.8, U + 6.4, z), yon: V(1, 0, 0), tur: 'tel', cap: 4.4, renk: '#c8242b' }; }
  for (const [x, z] of [[-30.4, 1.46], [-30.4, 6.54], [-28.8, -13], [28.8, -13], [-10.5, 0], [-10.5, 6], [-10.5, 12], [3.5, 0], [3.5, 12]]) t.e(gLehimAz(1.2, 1.2), M.lehim(), x, y0, z, PI); t.bitir(grup, 'on-sarj-karti'); return { grup, uclar, oynar, altY: y0 };
}
