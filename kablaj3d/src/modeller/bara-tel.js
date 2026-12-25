import { THREE, V, TEL, mal, M, gSil, Topla } from './ortak.js';
import { gDemet, gKilif } from './blokA-ortak.js';
import { baraYolu, BARA } from './dagitim-yapim.js';
import { gHortum } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'bara-tel', ad: 'Bara teli (soyulmuş 16 AWG)', gorev: 'Kartta kalın akım yolu olur. Bakır adalar bu akımı tek başına taşıyamaz.', guven: 'tahmin',
  kaynaklar: ['planlama/adim3/elektrik.md (kalın tel)', 'referans/blokB-gercekler.md § 2.4 (16 AWG önerisi)'], notlar: ['16 AWG seçimi öneri; kayıt yalnız “kalın tel” der. İnce tel demeti kalaylanınca çubuk gibi olur.'],
};
// tur 'duz': 62 mm düz parça, Z ekseninde ortalı, renk verilirse bir ucunda kılıf kalmış; 'V+' | 'GND': dağıtım kartına göre bükülmüş, kartın üst yüzü y = 0, kart ekseninde
export function yap(_T, _y, { tur = 'duz', renk = null, boy = 62 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), S = M.kalay(), b = tur === 'duz' ? null : BARA[tur === 'GND' ? '-' : '+'];
  if (b) { t.e(gHortum(baraYolu(b.j, b.z0, 0.75), 0.7, 40, 10), S); t.bitir(grup, 'bara-tel'); const c = baraYolu(b.j, b.z0, 0.75); return { grup, oynar: {}, uclar: { bas: { konum: c[0], yon: V(0, -1, 0), tur: 'bacak' }, son: { konum: c[c.length - 1], yon: V(1, 0, 0), tur: 'telucu' } } }; }
  t.e(gDemet(-boy / 2, boy / 2, 0.75, 16, 9), S); if (renk) t.e(gKilif(boy / 2 - 12, boy / 2 + 6, 3, 1.5), mal(TEL[renk] || renk, { roughness: 0.5 })); t.bitir(grup, 'bara-tel');
  return { grup, oynar: {}, uclar: { bas: { konum: V(0, 0, -boy / 2), yon: V(0, 0, -1), tur: 'telucu' }, son: { konum: V(0, 0, boy / 2), yon: V(0, 0, 1), tur: 'telucu' }, orta: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'tut' } } };
}
