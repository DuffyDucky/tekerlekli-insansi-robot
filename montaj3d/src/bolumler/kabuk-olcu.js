// Kabuk bantlarının ortak ölçüleri (mm). three'siz ve bölümsüz: etek (11), gövde, göğüs ve omuz bantları (12, 13) aynı kalıbı kullanır. Bölüme özel sayı buraya girmez.
import { BOMBE } from '../duzeltme-iskelet.js';
export const M3 = BOMBE[3];
/** Braket deliği: başın dış yüzden içeride oturduğu derinlik, dış yüzden perçin somunun flanşına uzaklık, flanşın yarıçapı, braket sacı */
export const CEP = 0.3, SOMUN_ICTE = 7.2, FLANS = 3.5, SAC = 2;
/** Kenar delikleri: pirinç somunlu olanın derinliği (dibi kapalı), üstüne binen kenarın kalınlığı */
export const GOMME_DIP = 6, BINEN = 1.5;
/** Elle birkaç tur sonra başın altında kalan açıklık; somun denemesinde girilen boy; yarım tur gevşetince açılan (diş adımının yarısı) */
export const ELLE = 2, DENEME = 3, GEVSEK = M3.adim / 2;
/** Bandın kutusunun ortası */
export const orta = (b) => [0, 1, 2].map((i) => (b.bb[i] + b.bb[i + 3]) / 2);
/** Vidaların payları, yalnız eksen boyunca: bandın hangi yana baktığından bağımsız */
export const vidaHesap = (b) => ({
  kisaKala: +(SOMUN_ICTE - CEP - b.kisa.boy).toFixed(1), cikar: +(b.vida.boy - (SOMUN_ICTE - CEP + 0.8) - SAC).toFixed(1), vidaAcik: +(b.vida.boy - (SOMUN_ICTE - CEP)).toFixed(1), kisaAcik: +(b.kisa.boy - BINEN).toFixed(1), dip: GOMME_DIP,
});
