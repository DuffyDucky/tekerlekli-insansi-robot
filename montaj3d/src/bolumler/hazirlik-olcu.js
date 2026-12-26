// "Hazırlık" bölümünün ölçüleri ve tezgâhtaki yerler (mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/hazirlik.md. Tepsinin üstü y = 0.
import { GOMME } from '../duzeltme-iskelet.js';
export { GOMME };
/** Isıl gömme somun. kilavuz: ince ucun boyu (tahmin), delik: çizimdeki delik, pay: deliğin somundan derin kalan yanı */
export const SOMUN = { ...GOMME, kilavuz: 1.3, delik: 4, pay: 1, kalan: 0.1 }, ISI = 245, BASKI_USTU = [10, 20];
export const KUPON = { en: 70, boy: 26, h: 14, delik: [[-22, 3.9], [0, 4], [22, 4.1]] }, DENEVIDA = 6;
/** Bara tutucuları (CAD; montaj 6'da panele gider). x: yarım boy, vida: ısıl somunların x'i, sap: M5 cıvataların x'i, z: robottaki yeri */
export const BARA = { yildiz: { ad: 'uzun tutucu', x: 68, vida: 60, sap: [-50, -25, 0, 25, 50], z: -55 }, anahtarli: { ad: 'kısa tutucu', x: 55.5, vida: 47.5, sap: [-37.5, -12.5, 12.5, 37.5], z: -115 } }, BARA_EN = 22, BARA_H = 10, BARA_CEP = 3.8, BARA_AF = 8;
/** Omuz göbeği, tezgâhta ters (göbek yukarıda): a = robotun y'si, h = 199 − x. destek halkası: a, b aralığı, h aralığı ve göbeğin yeri */
export const GOBEK = { x: [150, 199], y0: 1274.5, z0: -2.5, h: 49, flans: 36, destek: { a: [-27, 37], b: [-24, 25], o: [-4.5, 2.5], r: 23.6 }, yazi: { a: 30, b: 0 } };
export const PROFIL_BOY = 190, PROFIL_SAY = 7;
/** Poşet → kutu. bolum: montaj bölümünün kimliği */
export const KUTULAR = [{ kod: 'isk', ad: 'İskelet', bolum: 1 }, { kod: 'pla', ad: 'Alt plaka', bolum: 2 }, { kod: 'tek', ad: 'Teker', bolum: 3 }, { kod: 'kat', ad: 'Alt kat', bolum: 5 }];
export const POSETLER = [{ kod: 'm616', yazi: 'M6×16', d: 6, boy: 16, kutu: 'isk' }, { kod: 'm416', yazi: 'M4×16', d: 4, boy: 16, kutu: 'tek' }, { kod: 'm38', yazi: 'M3×8', d: 3, boy: 8, kutu: 'pla' }, { kod: 'm516', yazi: 'M5×16', d: 5, boy: 16, kutu: 'kat' }];
/** Tezgâh: x aralığı, z aralığı ve parçaların yeri [x, z] */
export const TABLO = -60, TEZGAH = { x: [-262, 438], z: [8, 344] };
export const YER = { sol: [-205, 66], sag: [-106, 66], kalem: [-206, 132], kupon: [2, 60], somun: [62, 58], somunlar: [62, 76], vida: [62, 94], duz: [124, 100], altlik: [36, 156], yildiz: [-128, 172], anahtarli: [-128, 206], istasyon: [212, 134], uclik: [176, 60], profil: [-120, 262], gonye: [118, 232], kutu: { isk: [306, 46], pla: [376, 46], tek: [306, 106], kat: [376, 106] }, poset: { m616: [288, 190], m416: [328, 190], m38: [368, 190], m516: [408, 190] }, destek: [-232, 210] };
export const ALTLIK = { en: 176, boy: 78, h: 6 };
export function hesap() {
  return { boy: SOMUN.boy, derin: +(SOMUN.boy + SOMUN.pay).toFixed(1), gevsek: +(SOMUN.boy - SOMUN.kilavuz).toFixed(1), kalan: +(SOMUN.boy * SOMUN.kalan).toFixed(1), disFark: +(SOMUN.dis - SOMUN.delik).toFixed(1), kurallar: BASKI_USTU, isi: ISI, uc: 2 * PROFIL_SAY };
}
