import { THREE, V, Topla } from './ortak.js';
import { bcGovde, bcBacak } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'bc337', ad: 'BC337-40 transistör', gorev: 'ESP32’nin küçük sinyaliyle rölenin bobinini açıp kapatır.', guven: 'satıcı',
  kaynaklar: ['https://www.direnc.net/bc337-40ta-transistor-npn-tht-to92', 'https://www.farnell.com/datasheets/1789499.pdf (onsemi BC337/D, TO-92 stil 17)'],
  notlar: ['Düz yüz sana, bacaklar aşağı: soldan sağa C, B, E.', 'Yazının satırlara bölünüşü tahmin; gövdede “337-40” geçmeli.'],
};
// Düz yüz +Z'ye, bacaklar −Y'ye. Gövde altı y = 0. boy: bacak boyu. Dış bacaklar 2,54 aralığa açılmış ("TA" tipi)
export function yap(_T, _y, { boy = 13 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}; bcGovde(t); bcBacak(t, 0, 0, 0, -boy, 12); t.bitir(grup, 'bc337');
  ['C', 'B', 'E'].forEach((a, i) => { const x = (i - 1) * 2.54; uclar[a] = { konum: V(x, -boy, 0), yon: V(0, -1, 0), tur: 'bacak' }; uclar['olc:' + a] = { konum: V(x, -boy * 0.7, 0.24), yon: V(0, 0, -1), tur: 'olc' }; }); uclar.yazi = { konum: V(0, 2.3, 1.12), yon: V(0, 0, -1), tur: 'bilgi' };
  return { grup, uclar, oynar: {} };
}
