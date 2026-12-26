// "Alt kat" bölümünün ölçüleri ve yerleri (CAD, mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/alt-kat.md.
import { TSOMUN, M6, PROFIL, disPayi, onTakili } from '../duzeltme-iskelet.js';
import { M3, TEKER } from '../duzeltme.js';
import { PLAKA, RAY_DIS, KARTLAR, KART_T, M3BOY, TAKOZ, BURC } from './alt-plaka-olcu.js';
export { PLAKA, RAY_DIS, KART_T, TAKOZ, TSOMUN };
export const KVIDA = 6, UZUNVIDA = 8, RAY_UST = 134.5;
/** Sürücünün soğutucusu kartın altında (kablaj3d/src/modeller/bts7960.js: boy tahmin). UZAT: 8 mm'lik burcun üstüne vidalanan dişi-erkek burç */
export const SOGUTUCU = 22, UZAT = { boy: 20, erkek: 5, af: 5.5 };
/** Kartlar kurma sırasıyla. tur: bts (dört duruş) | xl (iki duruş). x, z: kart ortası; delik: ortadan delik eksenine; alt: kartın alt yüzü */
const K_ = (kod, i, tur, ad, etiket) => { const k = KARTLAR[i], alt = PLAKA.ust + BURC.boy + (tur === 'bts' ? UZAT.boy : 0); return { kod, i, tur, ad, etiket, x: (k.x[0] + k.x[1]) / 2, z: (k.z[0] + k.z[1]) / 2, dx: (k.x[1] - k.x[0]) / 2, dz: (k.z[1] - k.z[0]) / 2, alt, cad: k.cad }; };
export const KART = Object.fromEntries([K_('sag', 0, 'bts', 'sağ sürücü', ''), K_('sol', 1, 'bts', 'sol sürücü', ''), K_('A', 2, 'xl', 'A kartı', 'A 6 V'), K_('B', 3, 'xl', 'B kartı', 'B 6 V'), K_('C', 4, 'xl', 'ÇEVRE kartı', 'ÇEVRE 5 V')].map((k) => [k.kod, k]));
export const KODLAR = Object.keys(KART), BTSLER = ['sag', 'sol'], XLLER = ['A', 'B', 'C'];
/** Dört vidanın sırası: çapraz */
export const KOSELER4 = [[1, 1], [-1, -1], [-1, 1], [1, -1]], delikler = (k) => KOSELER4.map(([a, b]) => ({ x: KART[k].x + a * KART[k].dx, z: KART[k].z + b * KART[k].dz, y: KART[k].alt + KART_T }));
/** Modellerin grup merkezinden kartın alt yüzüne (kablaj3d modelleri) */
export const MODEL_ALT = { bts: 0.5, xl: -11.75 };
export const AKU = { x: 90.5, z: [-205, -38], y: [94.5, 171.5], kutupZ: -29, kutup: [62, 150], kg: 3 };
/** Güç katının alt yüzü: ray üstü + kat burcu + geniş pul (KBURC) */
export const KATALT = 134.5 + 40 + 1.2;
/** Ek yeri sağ yanda, akü ile ray arasında: soldaki uç akünün üstünde x = kisa'ya varır, sağdaki uzun uç onun üstüne biner */
export const KAYIS = { en: 20, boy: 400, t: 1.7, x: 92.5, z: [-140, -80], alt: 90, ust: 173.2, bin: 60, kisa: -29 };
/** Etek braketi: üst yüzey rayın üstünde, ucu dışarıda aşağı dönük. x: iç uçtan dış uca */
export const ETEK = { x: [105, 252], y: [106.5, 136.5], t: 2, en: 30, m6: 115, m6boy: 14, z: [0, 105, -105], somunY: 121 };
export const YANLAR = ['sag', 'sol'], yanS = (y) => (y === 'sag' ? 1 : -1);
/** Altı braket: önce ortadakiler. */
export const BRAKETLER = [['sag', 0], ['sol', 0], ['sag', 105], ['sag', -105], ['sol', 105], ['sol', -105]].map(([yan, z], no) => ({ no, yan, z }));
/** Kat burcu: M5 dişi-dişi. pul: geniş (DIN 9021), yoksa burç kanala batar. disari: saplamanın burçtan dışarıda kalan boyu */
export const KBURC = { boy: 40, af: 8, pulR: 7.5, pulH: 1.2, saplama: 16, disari: 10.5, d: 5, adim: 0.8, x: 115 };
export const KBURCLAR = [['sag', 230], ['sol', 230], ['sag', 40], ['sol', 40], ['sag', -40], ['sol', -40], ['sag', -230], ['sol', -230]].map(([yan, z], no) => ({ no, yan, z }));
/** Tezgâh: tepsinin üstü 0. Robot tekerleri üstünde, önü bize bakar */
export const TABLO = -60, ROBOT = { p: [0, TABLO, -270], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
export function hesap() {
  const kose = KBURC.af / Math.cos(Math.PI / 6), m6on = onTakili(ETEK.m6boy, ETEK.t + M6.pulH), m5on = onTakili(KBURC.disari, KBURC.pulH);
  return {
    burcBos: +(BURC.boy - (M3BOY - PLAKA.t)).toFixed(1), kartDis: +(KVIDA - KART_T).toFixed(1), uzunDis: +(UZUNVIDA - KART_T).toFixed(1), sogBos: +(BURC.boy + UZAT.boy - SOGUTUCU).toFixed(1), burc: BURC.boy, uzat: UZAT.boy, sogutucu: SOGUTUCU,
    kose: +kose.toFixed(1), agiz: PROFIL.agiz, saplamaIc: +(KBURC.saplama - KBURC.disari).toFixed(1), m5: disPayi(KBURC.disari, KBURC.pulH), m5on, m5acik: +((m5on.enAz + m5on.enCok) / 2).toFixed(1), m6: disPayi(ETEK.m6boy, ETEK.t + M6.pulH), m6on, m6acik: +((m6on.enAz + m6on.enCok) / 2).toFixed(1),
    cevre: 2 * (2 * AKU.x + 4) + 2 * (KAYIS.ust - KAYIS.alt), cift: 2 * KAYIS.boy - KAYIS.bin, kayisYer: +(KATALT - AKU.y[1]).toFixed(1), kayisPay: +(KATALT - AKU.y[1] - 2 * KAYIS.t).toFixed(1), akuBos: +(RAY_DIS - 40 - AKU.x).toFixed(1), kapak: 174.5 - (RAY_UST + ETEK.t + M6.pulH + M6.basH), basR: M3.basR, tekerR: TEKER.r,
  };
}
