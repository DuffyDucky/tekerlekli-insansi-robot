import { THREE, V, M, Topla } from './ortak.js';
import { DIYOT, diyotGovde, gBacakYat, gHortum } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'diyot', ad: 'Diyot', gorev: 'Akımı tek yöne geçirir. Gri bant katottur (K).', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/1n4007-1000v-1a-diyot', 'https://www.motorobit.com/1n5819-1a-40v-diyot', 'https://www.vishay.com/docs/88525/1n5817.pdf', 'https://www.motorobit.com/p6ke18a-transil-diyot'],
  notlar: ['1N4007 ile 1N5819 aynı siyah gövdededir; yalnız yazısından ve ölçümden ayrılır.', 'Yazı gövdede üç kez çizildi ki her yandan okunsun; gerçeğinde bir kez yazar.', 'P6KE18A biraz daha kalındır (gövde ölçüsü yaygın DO-15).'],
};
// Gövde X ekseninde, anot (A) −X, katot (K, bant) +X. bacak 'duz': 25,4 mm düz; 'bukuk': 10,16 aralıkla karta girecek gibi −Y'ye kıvrık
export function yap(_T, _y, { tur = '1N4007', bacak = 'duz' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), d = DIYOT[tur] || DIYOT['1N4007'], h = d.boy / 2, S = M.kalay(), uclar = {}; diyotGovde(t, DIYOT[tur] ? tur : '1N4007');
  for (const [s, ad] of [[-1, 'A'], [1, 'K']]) { if (bacak === 'bukuk') { t.e(gBacakYat(s * (h - 0.1), s * 5.08, 6, -6, d.bacak, 22, 8).translate(0, -6, 0), S); uclar[ad] = { konum: V(s * 5.08, -12, 0), yon: V(0, -1, 0), tur: 'bacak' }; } else { t.e(gHortum([V(s * (h - 0.1), 0, 0), V(s * (h + 12), 0, 0), V(s * (h + 25.4), 0, 0)], d.bacak, 2, 12), S); uclar[ad] = { konum: V(s * (h + 25.4), 0, 0), yon: V(s, 0, 0), tur: 'bacak' }; } uclar['olc:' + ad] = { konum: V(s * (h + (bacak === 'bukuk' ? 1.2 : 9)), bacak === 'bukuk' ? 0 : d.bacak, 0), yon: V(0, -1, 0), tur: 'olc' }; }
  uclar.bant = { konum: V(h - 0.95, d.r, 0), yon: V(0, -1, 0), tur: 'bilgi' }; t.bitir(grup, 'diyot'); return { grup, uclar, oynar: {} };
}
