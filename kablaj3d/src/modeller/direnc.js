import { THREE, V, M, Topla } from './ortak.js';
import { gDirenc, DEGER, DEGER_YAZI, halkalar, renkli, gBacakYat, gHortum } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'direnc', ad: 'Direnç', gorev: 'Akımı azaltır. Değeri renkli halkalarından okunur; yönü yoktur.', guven: 'satıcı',
  kaynaklar: ['https://robocombo.com/300-parca-30-cesit-direnc-seti-14w-3923', 'https://www.direnc.net/6x13-delikli-plaket'],
  notlar: ['Satıcı iki farklı fotoğraf koymuş: bej gövde + 4 halka (%5) ve mavi gövde + 5 halka (%1). Varsayılan 4 halka; mavisi gelirse halka: 5.', '18 kΩ bu sette yok, ayrıca alınır.', 'Gövde 6,3 × 2,3 mm (tahmin, 1/4 W yaygın boy).'],
};
export { DEGER, DEGER_YAZI, halkalar };
// Gövde X ekseninde; ilk halka −X ucunda, son (altın / kahverengi) halka +X ucunda. bacak 'duz' | 'bukuk' (10,16 aralık, −Y)
export function yap(_T, _y, { deger = '10k', halka = 4, bacak = 'duz' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), S = M.kalay(), uclar = {}, dg = DEGER[deger] ? deger : '10k'; t.e(gDirenc(dg, halka, 20), renkli());
  for (const [s, ad] of [[-1, '1'], [1, '2']]) { if (bacak === 'bukuk') { t.e(gBacakYat(s * 3, s * 5.08, 6, -6, 0.28, 9, 8).translate(0, -6, 0), S); uclar[ad] = { konum: V(s * 5.08, -12, 0), yon: V(0, -1, 0), tur: 'bacak' }; } else { t.e(gHortum([V(s * 3, 0, 0), V(s * 16, 0, 0), V(s * 29, 0, 0)], 0.28, 2, 10), S); uclar[ad] = { konum: V(s * 29, 0, 0), yon: V(s, 0, 0), tur: 'bacak' }; } }
  t.bitir(grup, 'direnc'); return { grup, uclar, oynar: {}, deger: DEGER_YAZI[dg], halkalar: halkalar(DEGER[dg], halka) };
}
