// Kabuk bantlarının ortak ölçüleri (mm). three'siz ve bölümsüz: etek (11), gövde, göğüs ve omuz bantları (12, 13) aynı kalıbı kullanır. Bölüme özel sayı buraya girmez.
import { BOMBE, GOMME } from '../duzeltme-iskelet.js';
export const M3 = BOMBE[3];
/** Braket deliği: başın dış yüzden içeride oturduğu derinlik. Braketin somunu bant kaydında: somun { ic dış yüzden flanşa uzaklık, flans yarıçapı, sac kalınlığı } */
export const CEP = 0.3;
/** Kenar delikleri: pirinç somunlu olanın derinliği (dibi kapalı), üstüne binen kenarın kalınlığı */
export const GOMME_DIP = 6, BINEN = 1.5, GOMME_R = GOMME.dis / 2;
/** Elle birkaç tur sonra başın altında kalan açıklık; somun denemesinde girilen boy; yarım tur gevşetince açılan (diş adımının yarısı) */
export const ELLE = 2, DENEME = 3, GEVSEK = M3.adim / 2;
/** Bandın kutusunun ortası */
export const orta = (b) => [0, 1, 2].map((i) => (b.bb[i] + b.bb[i + 3]) / 2);
/** Kayıttaki vidanın adı: { dis: 'M3', boy: 14 } → M3×14 */
export const vidaAd = (v) => `${v.dis}×${v.boy}`;
/** Alyanın ölçüsü adından: alyan25 → '2,5' */
export const alyanAd = (n) => n.replace('alyan', '').replace(/^(\d)(\d)$/, '$1,$2');
/** Vidaların payları, yalnız eksen boyunca: bandın hangi yana baktığından bağımsız. Braketsiz bantta uzun vida yok */
export const vidaHesap = (b) => { const s = b.somun, g = s && s.ic - CEP, y = (v) => +v.toFixed(1); return { kisaKala: s ? y(g - b.kisa.boy) : null, cikar: s ? y(b.vida.boy - (g + 0.8) - s.sac) : null, vidaAcik: s ? y(b.vida.boy - g) : null, kisaAcik: y(b.kisa.boy - BINEN), dip: GOMME_DIP }; };
