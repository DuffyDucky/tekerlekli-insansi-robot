// "Etek" bölümünün ölçüleri ve kabuk bandı kayıtları (mm, CAD ekseni: x sağ, y yukarı, z öne). three'siz: durum, sınama ve üretim de okur. Dayanak: referans/kabuk-etek.md, referans/etek-yollar.json (üretim kayıtları ikisiyle de karşılaştırır).
// Bant kaydı (kabuk-*.js bunu okur): k kısa ad · kod govde-cad.js'deki ağ · renk eldeki ve saydam bant, koyu çizgi / halka / yazı, renkAd köşedeki yazıda · duvar düz yerin, kalin braketin dayandığı yerin kalınlığı · it geldiği yön · yolu itişin parçaları [baş, son] (yerine kalan mm)
//   · delik numaralı delikler (is: 'braket' vidası brakete | 'dudak' vidası altındaki komşu banda | 'gomme' pirinç somunlu, komşu gelince; p dış yüzdeki ağız, n dışa, es komşudaki eşi) · kenar ekrandaki kenar adları ve kutudaki yerleri · yan yaklaşma halkalarının yeri (CAD), tut elin tuttuğu yer (bandın kutusunun ortasından: masada, yerinde) · takoz altındaki tahtalar (p yer, cek çekildiği yön) · vida, kisa · yol denenebilecek yaklaşmalar · aday seçerken yanında duran karışan bantlar
import { GOVDE } from './govde-cad.js';
import { M3, SOMUN_ICTE, FLANS, SAC, GOMME_DIP, ELLE, DENEME, orta, vidaHesap } from './kabuk-olcu.js';
export { M3, GOMME_DIP, ELLE, DENEME, orta };
const eg = Math.atan2(260 - 188, 262 - 140), EGIK = [Math.cos(eg), Math.sin(eg), 0], VIDA = { vida: { nesne: 'm314', boy: 14 }, kisa: { nesne: 'm36', boy: 6 }, duvar: 3, kalin: 8 }, yana = (s, [x, y, z]) => [s * x, y, z];
/** Orta bandın bir kenarındaki üç pirinç somunlu delik. s: 1 sağ, −1 sol */
const gommeler = (no, z, s, bant) => [[60, 258.5], [85, 258.5], [200, 223.09]].map(([y, x], i) => ({ no: no + i, is: 'gomme', p: [s * x, y, z], n: yana(s, i < 2 ? [1, 0, 0] : EGIK), es: { bant, no: 2 + i } }));
/** Köşe bandın orta banda binen kenarındaki üç delik */
const dudaklar = (no, z, s, bant) => [[60, 260], [85, 260], [200.66, 224.2]].map(([y, x], i) => ({ no: no + i, is: 'dudak', p: [s * x, y, z], n: yana(s, i < 2 ? [1, 0, 0] : EGIK), es: { bant, no: 2 + i } }));
/** Ortadaki sağ etek braketi: ucundaki perçin somunun flanşı bandın iç yüzüne bakar */
export const BRAKET = { ad: 'Etek braketi sag z+0', bb: [105, 106.5, -15, 252, 136.5, 15], somun: 260 - SOMUN_ICTE, flans: FLANS, sac: SAC };
/** Bandın alt kenarı yerden bu kadar yukarıda: çizilen takozun kalınlığı (öneri; sözde ince tahta + karton: boy kartonla ayarlanır) */
export const TAKOZ = { h: GOVDE.etekOS.bb[1], x: 70, z: 60, p: [250, 0, 0], cek: 70 };
const onArka = (s) => [['ön kenar', [0.95 * s, 0, 1]], ['arka kenar', [0.95 * s, 0, -1]]];
export const OS = {
  k: 'os', kod: 'etekOS', ad: 'Etek orta sağ', eklenen: 'Orta sağ', es: 'Etek orta sol', renk: '#9a86d8', renkAd: 'Mor', koyu: ['#3d2c7d', '#5b45a3', '#2c2160'], ...VIDA, it: [1, 0, 0], yolu: [[150, 0]], bb: GOVDE.etekOS.bb, kenar: onArka(1),
  yan: { it: [350, 0, -70], ust: [110, 330, 0], on: [200, 160, 200], sol: [-420, 150, 0] }, tut: [[69, 62, 0], [108, -92, 0]],
  delik: [{ no: 1, is: 'braket', p: [260, 121, 0], n: [1, 0, 0], es: { parca: BRAKET.ad } }, ...gommeler(2, 93.5, 1, 'ns'), ...gommeler(5, -93.5, 1, 'as')], takoz: [{ p: TAKOZ.p, cek: [1, 0, 0] }],
};
/** Aynı parçanın yarım tur dönmüşü: sağda arkada kalan kenar burada öne gelir, numaralar yine önden başlar */
export const OL = {
  k: 'ol', kod: 'etekOL', ad: 'Etek orta sol', eklenen: 'Orta sol', es: 'Etek orta sağ', renk: '#d583ab', renkAd: 'Pembe', koyu: ['#7a2450', '#a8407a', '#571537'], ...VIDA, it: [-1, 0, 0], yolu: [[150, 0]], bb: GOVDE.etekOL.bb, kenar: onArka(-1),
  yan: { it: [-350, 0, -70], ust: [-110, 330, 0], on: [-200, 160, 200], sag: [420, 150, 0] }, tut: [[-69, 62, 0], [-108, -92, 0]],
  delik: [{ no: 1, is: 'braket', p: [-260, 121, 0], n: [-1, 0, 0], es: { parca: 'Etek braketi sol z+0' } }, ...gommeler(2, 93.5, -1, 'nl'), ...gommeler(5, -93.5, -1, 'al')], takoz: [{ p: [-250, 0, 0], cek: [-1, 0, 0] }], aday: ['ns'],
};
export const NS = {
  k: 'ns', kod: 'etekNS', ad: 'Etek ön sağ', eklenen: 'Ön sağ', renk: '#cba24a', renkAd: 'Sarı', koyu: ['#6b4a08', '#94690f', '#4a3205'], ...VIDA, it: [0, 0, 1], yolu: [[150, 10], [10, 0]], bb: GOVDE.etekNS.bb, kenar: [['yan kenar', [0.95, 0, -1]], ['orta kenar', [-1, 0, 0.95]]],
  yan: { it: [60, 30, 430], ust: [140, 340, 180], yan: [400, 150, 170], sol: [-130, 60, 330] }, tut: [[60, -70, 87], [60, -70, 87]],
  delik: [{ no: 1, is: 'braket', p: [260, 121, 105], n: [1, 0, 0], es: { parca: 'Etek braketi sag z+105' } }, ...dudaklar(2, 93.5, 1, 'os'), { no: 5, is: 'gomme', p: [32, 60, 261], n: [0, 0, 1], es: { bant: 'nd', no: 2 } }, { no: 6, is: 'gomme', p: [32, 200, 252.4], n: [0, 0.142, 0.9899], es: { bant: 'nd', no: 3 } }],
  takoz: [{ p: [285, 0, 180], cek: [1, 0, 0] }, { p: [110, 0, 287], cek: [0, 0, 1] }], aday: ['nl'],
};
/** Daha takılmayan ama seçerken masada duran bant: yalnız biçimi gerekir */
export const NL = { k: 'nl', kod: 'etekNL', ad: 'Etek ön sol', bb: GOVDE.etekNL.bb, renk: '#b9bdc0', koyu: ['#4a5157', '#4a5157', '#2b3035'], tut: [[-60, -70, 87]], delik: [] };
/** Takma sırası (bitmiş bantlar). HEPSI: eteğin bütün bantları; bölüm kartı kaçının yerinde olduğunu söyler */
export const BANTLAR = [OS, OL, NS], ADAYLAR = [NL], HEPSI = ['os', 'ol', 'ns', 'nd', 'nl', 'as', 'ad', 'al'];
export const bant = (k) => BANTLAR.find((b) => b.k === k) || ADAYLAR.find((b) => b.k === k);
/** CAD ağından ölçülenler: üretim yeniden ölçer, tutmazsa durur (etek-veri.js). om: ağırlık merkezinin yüksekliği, don: tek gevşek vidada yan brakete değene kadar dönme (°), on: orta bant önden sokulunca yerine kalan yol, ray: braketin raydaki cıvatasının başı ile güç katının paneli arası.
 *  ns: ön sağ yukarıdan ve yandan gelince yerine kala durduğu yer; tak: önden gelirken braketin somununa değdiği yer; esnet: o somunu geçmek için duvarın açılması gereken */
export const OLCUM = { om: 181, don: 9, on: 114, ray: 30, ns: { ust: 83, yan: 74, tak: 9, esnet: 0.8 } };
/** Tezgâhtaki yerler, bant sırasına göre. masa: elindeki bant · aday: seçerken yanındaki ([x, y, z, dönme °]) · tepsi. Tepsinin üstü tezgâhtan 105 yukarıda: küçük vidalar deliklerle aynı bakışta kalsın. Bant tekerden ve saydam yerinden uzakta durur: numaraları karışmasın, önü kapanmasın */
export const TEPSI = { x: 85, z: [0, 150] }, TEZGAH = {
  os: { masa: [575, 0, -650], tepsi: [355, 45, -92] }, ol: { masa: [-575, 0, -650], tepsi: [-355, 45, -92], aday: [[-600, 0, -280, -90]] }, ns: { masa: [-300, 0, 220], tepsi: [380, 45, 95], aday: [[30, 0, 330, 0]] },
}, TAKOZ_MASA = [345, 0, -342];
export function hesap(b = OS) {
  const d = b.delik.find((x) => x.is === 'braket'), y = d.p[1]; return {
    ...vidaHesap(b), kol: OLCUM.om - y, don: OLCUM.don, on: OLCUM.on, ray: OLCUM.ray, takoz: TAKOZ.h, gomme: b.delik.filter((x) => x.is === 'gomme').length, delik: b.delik.length, /** Baş aşağı durunca braket deliği somundan bu kadar kaçar */ ters: Math.round(2 * orta(b)[1] - 2 * y),
  };
}
