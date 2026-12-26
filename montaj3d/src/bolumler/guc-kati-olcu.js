// "Güç katı" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/guc-kati.md.
// Panel yereli: x sağ, z ileri (robotun CAD'i), y = 0 panelin ALT yüzü. CAD'de alt yüz 174,5; geniş pulla 1,2 mm yukarıda (KATALT).
import { M5, BOMBE, GOMME } from '../duzeltme-iskelet.js';
import { M3, M4 } from '../duzeltme.js';
import { BURC } from './alt-plaka-olcu.js';
import { BARA, BARA_EN, BARA_H, BARA_CEP, BARA_AF } from './hazirlik-olcu.js';
import { KATALT, KAYIS, AKU, KBURC, KBURCLAR, KART_T, yanS } from './alt-kat-olcu.js';
export { BARA, BARA_EN, BARA_H, BARA_CEP, BARA_AF, KART_T, BURC, KATALT, M5, BOMBE, GOMME };
export const PANEL = { x: 135, z: [-250, 23.75], t: 5, cad: 174.5, cep: { x: 22, z: -22 }, yarik: { x: [40, 80], z: [-37, -23] } };
export const KVIDA = 6, BVIDA = 8, SAP_BOY = 25, TVIDA = 10, UZUNTV = 14, M4BOY = 16, M5BOY = 12;
/** Kartlar, takma sırasıyla. c: ortası [x, z], d: delikler. alt: modelin merkezinden kartın alt yüzüne */
const dort = (x, z, a, b) => [[1, 1], [-1, -1], [-1, 1], [1, -1]].map(([p, q]) => [x + p * a, z + q * b]);
export const KART = {
  xl: { ad: 'C kartı', etiket: 'C 6 V', c: [97.5, 0], d: dort(97.5, 0, 29, 13), alt: -11.75, cad: 'XL4016 servo 6 V C (kafa pan + tilt)' },
  os: { ad: 'ön şarj kartı', c: [-97.5, -1], d: [[-65, 21.5], [-130, -23.5], [-130, 21.5], [-65, -18.5]], alt: -5.8, cad: 'On sarj karti (E9: K2 + 5,6 ohm)' },
  as: { ad: 'acil stop kartı', c: [-118, -90], d: dort(-118, -90, 12.5, 12.5), alt: -5.8, cad: 'Acil stop dugum karti (pertinaks, nominal zarf TAHMIN)' },
  dc: { ad: 'kafa dağıtım kartı', c: [112, -77], d: dort(112, -77, 15.5, 12.5), alt: -5.8, cad: 'Dagitim karti C (kafa pan + tilt; pertinaks, nominal zarf TAHMIN)' },
};
export const KODLAR = Object.keys(KART);
/** 16 kart burcu: önce C kartının sağ öndeki */
export const BURCLAR = KODLAR.flatMap((k) => KART[k].d.map(([x, z], i) => ({ k, i, x, z })));
/** Bara tutucularının panele giren vidaları: 0, 1 uzun; 2, 3 kısa */
export const TUTVIDA = [['y', -1], ['y', 1], ['a', -1], ['a', 1]].map(([t, s]) => ({ t, x: s * BARA[t === 'y' ? 'yildiz' : 'anahtarli'].vida, z: BARA[t === 'y' ? 'yildiz' : 'anahtarli'].z }));
export const TUT = { y: BARA.yildiz, a: BARA.anahtarli };
/** Dokuz saplama: önce uzun tutucu, soldan sağa */
export const SAPLAR = ['y', 'a'].flatMap((t) => TUT[t].sap.map((x) => ({ t, x })));
/** Sigorta kutusu: satıcı ürünü (kablaj3d modeli) 115 × 53 × 41, kulak deliği ±52,3 ve ortada. Delikler CAD'deki z'de kalır: akünün 4 mm arkası */
export const KUTU = { x: 0, z: -213, w: 115, d: 53, h: 41, delik: 52.3, kulak: 5, cadDelik: 47, cadKulak: 3, taban: 20.5 };
export const ROLE = { x: -112, z: -135, w: 30, d: 40, h: 45, delik: [-112, -150], kulak: 3 };
/** M4 cıvatalar: 0, 1 kutu (sağ, sol), 2 röle. k: altındaki kulak */
export const M4LER = [{ x: KUTU.delik, z: KUTU.z, k: KUTU.kulak }, { x: -KUTU.delik, z: KUTU.z, k: KUTU.kulak }, { x: ROLE.delik[0], z: ROLE.delik[1], k: ROLE.kulak }];
/** Paneli burçlara bağlayan dört M5: önce sağ ön, sonra çapraz */
export const M5LER = [[1, -40], [-1, -230], [-1, -40], [1, -230]].map(([s, z]) => ({ x: s * KBURC.x, z }));
/** İtilirken panelin burçlardan yüksekliği ve arkadan başladığı yer */
export const ITIS = { kalk: 12, geri: 70 };
/** Kayışın üstündeki en yüksek yer (iki kat) */
export const KAYIS_TEPE = AKU.y[1] + 2 * KAYIS.t;
/** Tezgâh: tepsinin üstü 0. Panel üç yerde durur: dik (alt kenarı takozlarda), yatık (iki latanın üstünde), robotta */
export const TEPSI = { x: 334, z: [14, 374] }, LATA = { h: 24, d: 22, l: [[88, 190], [273, 112]] }, DIK = { y: 10, z: 36 }, YATIK_Z = 278, ALTLIK_Z = 190, CETVEL = { boy: 350, en: 28, t: 1.2 };
/** Robotun sağındaki alçak sehpa, üstü tepsiyle aynı yükseklikte: son aşamanın aletleri orada bekler, yoksa el tezgâhın ucundan robotun arkasına gider */
export const SEHPA = { x: [290, 440], z: [-466, -94], cetvel: [422, -280], m512: [306, -232], alyan4: [304, -360] };
export function hesap() {
  const g = GOMME.boy, m4 = (k) => M4BOY - k - M4.pulH - PANEL.t, sark = m4(KUTU.cadKulak);
  return {
    burc: BURC.boy, alt: BVIDA - PANEL.t, ust: +(KVIDA - KART_T).toFixed(1), dolu: +(BVIDA - PANEL.t + KVIDA - KART_T).toFixed(1), uzunUst: +(BVIDA - KART_T).toFixed(1), kisaAlt: KVIDA - PANEL.t, tutGir: TVIDA - PANEL.t, gomme: g,
    basBos: +(BARA_CEP - M5.hexH).toFixed(1), sapUst: +(SAP_BOY - (BARA_H - BARA_CEP)).toFixed(1), m4: +m4(KUTU.kulak).toFixed(1), m4ince: +sark.toFixed(1), somun4: M4.somunH, m5: M5BOY - M5.pulH - PANEL.t,
    kayisPay: +(KATALT - KAYIS_TEPE).toFixed(1), aku: +(KATALT - BOMBE[3].basH - AKU.y[1]).toFixed(1), itis: +(KATALT + ITIS.kalk - sark - KAYIS_TEPE).toFixed(1), somunAku: +(AKU.z[0] - (KUTU.z + M4.somunAF / Math.sqrt(3))).toFixed(1), ucAku: +(KATALT - sark - AKU.y[1]).toFixed(1),
    dcKayis: +(112 - 15.5 - M3.basR - (KAYIS.x + KAYIS.t / 2)).toFixed(1), cep: PANEL.cep.x - 20, osKacik: 5, roleTepe: +(KATALT + PANEL.t + ROLE.h).toFixed(1), kat: KATALT, uzun: 2 * BARA.yildiz.x, kisa: 2 * BARA.anahtarli.x,
  };
}
export { KBURCLAR, KBURC, yanS };
