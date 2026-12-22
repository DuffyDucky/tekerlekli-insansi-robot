import { THREE, V, mal, M, gKutu, gTorna, gSil, Topla } from './ortak.js';

export const bilgi = { kimlik: 'usb-fisi', ad: 'USB kablosu', gorev: 'ESP32’ye bilgisayardan program ve elektrik taşır.', guven: 'yaygın düzen', kaynaklar: ['referans/parcalar.md (ESP32 USB girişi)'], notlar: ['Fişin kılıf biçimi yaygın görünüm.'] };
// Takılma yönü −Z; metal ağız z −5.5..0 kart girişinin içinde kalır, kılıf +Z'ye uzanır.
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), s = mal('#2b2d31', { roughness: 0.6 });
  t.e(gKutu(6.8, 1.8, 6.4, 0.5, 2), M.kalay(), 0, 0, -2.6); t.e(gKutu(10.6, 7, 17, 2, 3), s, 0, 0, 9); for (let i = 0; i < 4; i++) t.e(gKutu(7, 0.5, 0.9), mal('#17181a'), 0, 3.4, 5 + i * 2.2);
  for (let i = 0; i < 5; i++) t.e(gTorna([[2.9 - i * 0.12, 0], [2.9 - i * 0.12, 1.4], [2, 1.5], [2, 2.1]], 'z', 24), s, 0, 0, 17.4 + i * 2.1); t.e(gSil(1.7, 1.7, 14, 'z', 18), s, 0, 0, 24);
  t.bitir(grup, 'usb-fisi'); return { grup, oynar: {}, uclar: { agiz: { konum: V(0, 0, 0), yon: V(0, 0, -1), tur: 'fis' }, tel: { konum: V(0, 0, 30), yon: V(0, 0, 1), tur: 'tel', cap: 3.4 } } };
}
