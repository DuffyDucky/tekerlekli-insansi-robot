// "Etek" bölümünün ölçüleri ve kabuk bandı kayıtları (mm, CAD ekseni: x sağ, y yukarı, z öne). three'siz: durum, sınama ve üretim de okur. Dayanak: referans/kabuk-etek.md.
// Bant kaydı (kabuk-kalip.js ve kabuk-dunya.js bunu okur): k kısa ad · kod govde-cad.js'deki ağ · renk eldeki ve saydam bant · it geldiği yön · boy itme yolu · delik numaralı delikler (is: 'braket' | 'dikis', p dış yüzdeki ağız, n dışa) · vida braket vidası · yol denenebilecek yaklaşmalar.
import { BOMBE } from '../duzeltme-iskelet.js';
import { GOVDE } from './govde-cad.js';
export const M3 = BOMBE[3];
const eg = Math.atan2(260 - 188, 262 - 140), EGIK = [Math.cos(eg), Math.sin(eg), 0];
/** Dikiş deliği: dilin dış yüzü, ısıl gömmenin ağzı */
const dikis = (no, z) => [[60, 258.5], [85, 258.5], [200, 223.09]].map(([y, x], i) => ({ no: no + i, is: 'dikis', p: [x, y, z], n: i < 2 ? [1, 0, 0] : EGIK }));
/** Ortadaki sağ etek braketi: ucundaki perçin somunun flanşı bandın iç yüzüne bakar */
export const BRAKET = { ad: 'Etek braketi sag z+0', bb: [105, 106.5, -15, 252, 136.5, 15], somun: 252.8, flans: 3.5, sac: 2 };
export const OS = {
  k: 'os', kod: 'etekOS', ad: 'Etek orta sağ', eklenen: 'Orta sağ', es: 'Etek orta sol', renk: '#9a86d8', it: [1, 0, 0], boy: 150, bb: GOVDE.etekOS.bb,
  delik: [{ no: 1, is: 'braket', p: [260, 121, 0], n: [1, 0, 0] }, ...dikis(2, 93.5), ...dikis(5, -93.5)],
  vida: { nesne: 'm314', boy: 14, bas: 259.7 }, kisa: { nesne: 'm36', boy: 6 },
};
export const orta = (b) => [0, 1, 2].map((i) => (b.bb[i] + b.bb[i + 3]) / 2);
/** CAD ağından ölçülenler: üretim yeniden ölçer, tutmazsa durur (etek-veri.js). om: ağırlık merkezinin yüksekliği, don: tek gevşek vidada yan brakete değene kadar dönme (°), on: önden sokulunca yerine kalan yol, ray: braketin raydaki cıvatasının başı ile güç katının paneli arası */
export const OLCUM = { om: 181, don: 9, on: 114, ray: 30 };
/** Kenar deliklerinin derinliği: dibi kapalı */
export const GOMME_DIP = 6;
/** Alt kenar yerden bu kadar yukarıda: çizilen takozun kalınlığı (öneri; sözde ince tahta + karton: boy kartonla ayarlanır) */
export const TAKOZ = { h: OS.bb[1], x: 70, z: 60, p: [250, 0, 0], cek: 70 };
/** Elle birkaç tur sonra başın altında kalan açıklık */
export const ELLE = 2, DENEME = 3;
/** Tepsi (robotun sağ önünde) ve bandın tezgâhta durduğu yer; tepsinin üstü tezgâhtan 105 yukarıda: küçük vidalar deliklerle aynı bakışta kalsın */
export const TEPSI = { x: 85, z: [0, 150] }, TEPSI_YER = [355, 45, -92], MASA = [385, 0, -520], TAKOZ_MASA = [345, 0, -342];
export function hesap(b = OS) {
  const [, y] = b.delik[0].p; return {
    kisaKala: +(b.vida.bas - b.kisa.boy - BRAKET.somun).toFixed(1), cikar: +(b.vida.boy - (b.vida.bas - (BRAKET.somun - 0.8)) - BRAKET.sac).toFixed(1), kol: OLCUM.om - y, don: OLCUM.don, on: OLCUM.on, ray: OLCUM.ray, dip: GOMME_DIP, takoz: TAKOZ.h, gomme: b.delik.filter((d) => d.is === 'dikis').length, delik: b.delik.length,
    /** Baş aşağı durunca braket deliği somundan bu kadar kaçar */ ters: Math.round(2 * orta(b)[1] - 2 * y), vidaAcik: +(b.vida.boy - (b.vida.bas - BRAKET.somun)).toFixed(1),
  };
}
