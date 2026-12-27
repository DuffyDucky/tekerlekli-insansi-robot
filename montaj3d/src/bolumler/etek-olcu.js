// "Etek" bölümünün ölçüleri ve kabuk bandı kayıtları (mm, CAD ekseni: x sağ, y yukarı, z öne). three'siz: durum, sınama ve üretim de okur. Dayanak: referans/kabuk-etek.md, referans/etek-yollar.json (üretim kayıtları ikisiyle de karşılaştırır).
// Bant kaydı (kabuk-*.js bunu okur): k kısa ad · kod govde-cad.js'deki ağ · renk eldeki ve saydam bant, koyu çizgi / halka / yazı, renkAd köşedeki yazıda · duvar düz yerin, kalin braketin dayandığı yerin kalınlığı · it geldiği yön · yolu itişin parçaları [baş, son] (yerine kalan mm)
//   · delik numaralı delikler (is: 'braket' vidası brakete | 'dudak' vidası altındaki komşu banda | 'gomme' pirinç somunlu, komşu gelince; p dış yüzdeki ağız, n dışa, es komşudaki eşi) · kenar ekrandaki kenar adları ve kutudaki yerleri · yan yaklaşma halkalarının yeri (CAD), tut elin tuttuğu yer (bandın kutusunun ortasından: masada, yerinde) · takoz altındaki tahtalar (p yer, cek çekildiği yön) · vida, kisa (diş, boy, alyan), somun braketinki · yol denenebilecek yaklaşmalar · aday seçerken yanında duran karışan bantlar · toplu kenar vidaları tek harekette takılır (hareketi kullanıcı öğrendi)
import { GOVDE } from './govde-cad.js';
import { M3, GOMME_DIP, ELLE, DENEME, orta, vidaHesap } from './kabuk-olcu.js';
import { KUTU, PANEL, KATALT, KART, BURC } from './guc-kati-olcu.js';
export { M3, GOMME_DIP, ELLE, DENEME, orta };
const eg = Math.atan2(260 - 188, 262 - 140), EGIK = [Math.cos(eg), Math.sin(eg), 0], VIDA = { vida: { nesne: 'm314', dis: 'M3', boy: 14, alyan: 'alyan2' }, kisa: { nesne: 'm36', dis: 'M3', boy: 6, alyan: 'alyan2' }, somun: { ic: 7.2, flans: 3.5, r: 1.5, sac: 2 }, duvar: 3, kalin: 8 }, yana = (s, [x, y, z]) => [s * x, y, z];
/** Orta bandın bir kenarındaki üç pirinç somunlu delik. s: 1 sağ, −1 sol */
const gommeler = (no, z, s, bant) => [[60, 258.5], [85, 258.5], [200, 223.09]].map(([y, x], i) => ({ no: no + i, is: 'gomme', p: [s * x, y, z], n: yana(s, i < 2 ? [1, 0, 0] : EGIK), es: { bant, no: 2 + i } }));
/** Köşe bandın orta banda binen kenarındaki üç delik */
const dudaklar = (no, z, s, bant) => [[60, 260], [85, 260], [200.66, 224.2]].map(([y, x], i) => ({ no: no + i, is: 'dudak', p: [s * x, y, z], n: yana(s, i < 2 ? [1, 0, 0] : EGIK), es: { bant, no: 2 + i } }));
/** Önde ve arkada, dolgunun iki yanındaki delikler. d: [y, z] listesi (z öne, arkada eksi), x: deliğin yanı */
const onDelik = (is, no, x, d, bant, es) => d.map(([y, z], i) => ({ no: no + i, is, p: [x, y, z], n: Math.abs(y - 200) < 1 ? [0, 0.142, 0.9899 * Math.sign(z)] : [0, 0, Math.sign(z)], es: { bant, no: es + i } })), ON_G = [[60, 261], [200, 252.4]], ON_D = [[60, 262.5], [200.21, 253.87]], ARKA_G = [[60, -261], [115, -261], [200, -252.4]];
/** Ortadaki sağ etek braketi: ucundaki perçin somunun flanşı bandın iç yüzüne bakar */
export const BRAKET = { ad: 'Etek braketi sag z+0', bb: [105, 106.5, -15, 252, 136.5, 15], somun: 260 - VIDA.somun.ic, flans: VIDA.somun.flans, sac: VIDA.somun.sac };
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
  delik: [{ no: 1, is: 'braket', p: [260, 121, 105], n: [1, 0, 0], es: { parca: 'Etek braketi sag z+105' } }, ...dudaklar(2, 93.5, 1, 'os'), ...onDelik('gomme', 5, 32, ON_G, 'nd', 2)],
  takoz: [{ p: [285, 0, 180], cek: [1, 0, 0] }, { p: [110, 0, 287], cek: [0, 0, 1] }], aday: ['nl'],
};
/** Ön dolgu: braketi ve 1 numarası yok. Sağ köşenin diline yaslanır, kendi başına durmaz */
export const ND = {
  k: 'nd', kod: 'etekND', ad: 'Etek ön dolgu', cad: GOVDE.etekND.ad, eklenen: 'Ön dolgu', renk: '#c9785c', renkAd: 'Kiremit', koyu: ['#6e2c16', '#97462b', '#4c1c0d'], ...VIDA, toplu: true, it: [0, 0, 1], yolu: [[150, 0]], bb: GOVDE.etekND.bb, kenar: [['sağ kenar', [1, 0, 0.95]], ['sol kenar', [-1, 0, 0.95]]],
  yan: { it: [20, 40, 430], ust: [-6, 350, 170], sol: [-330, 130, 330] }, tut: [[0, -40, 96], [0, -40, 96]],
  delik: [...onDelik('dudak', 2, 32, ON_D, 'ns', 5), ...onDelik('gomme', 4, -44, ON_G, 'nl', 5)], takoz: [{ p: [0, 0, 287], cek: [0, 0, 1] }], aday: ['ad'],
};
export const NL = {
  k: 'nl', kod: 'etekNL', ad: 'Etek ön sol', eklenen: 'Ön sol', renk: '#93a84a', renkAd: 'Yeşil', koyu: ['#3f4c12', '#5d6f1f', '#2b350a'], ...VIDA, toplu: true, it: [0, 0, 1], yolu: [[150, 10], [10, 0]], bb: GOVDE.etekNL.bb, kenar: [['yan kenar', [-0.95, 0, -1]], ['orta kenar', [1, 0, 0.95]]],
  yan: { it: [-60, 30, 430], ust: [-140, 340, 180], yan: [-400, 150, 170] }, tut: [[-60, -70, 87], [-60, -70, 87]],
  delik: [{ no: 1, is: 'braket', p: [-260, 121, 105], n: [-1, 0, 0], es: { parca: 'Etek braketi sol z+105' } }, ...dudaklar(2, 93.5, -1, 'ol'), ...onDelik('dudak', 5, -44, ON_D, 'nd', 4)],
  takoz: [{ p: [-285, 0, 180], cek: [-1, 0, 0] }, { p: [-110, 0, 287], cek: [0, 0, 1] }], aday: ['as'],
};
export const AS = {
  k: 'as', kod: 'etekAS', ad: 'Etek arka sağ', eklenen: 'Arka sağ', renk: '#4fa6a8', renkAd: 'Turkuaz', koyu: ['#0f4f52', '#1d7174', '#083638'], ...VIDA, toplu: true, it: [1, 0, 0], yolu: [[150, 0]], bb: GOVDE.etekAS.bb, kenar: [['yan kenar', [0.95, 0, 1]], ['orta kenar', [-1, 0, -0.95]]],
  yan: { it: [430, 40, -170], ust: [140, 350, -180], arka: [150, 60, -430], sol: [-150, 60, -330] }, tut: [[117, -70, -20], [117, -70, -20]],
  delik: [{ no: 1, is: 'braket', p: [260, 121, -105], n: [1, 0, 0], es: { parca: 'Etek braketi sag z-105' } }, ...[60, 85, 200.66].map((y, i) => ({ ...dudaklar(2, -93.5, 1, 'os')[i], es: { bant: 'os', no: 5 + i } })), ...onDelik('gomme', 5, 32, ARKA_G, 'ad', 2)],
  takoz: [{ p: [285, 0, -180], cek: [1, 0, 0] }, { p: [110, 0, -287], cek: [0, 0, -1] }], aday: ['al'],
};
/** Daha takılmayan ama seçerken masada duran bantlar: yalnız biçimleri gerekir */
const gri = (o) => ({ renk: '#b9bdc0', koyu: ['#4a5157', '#4a5157', '#2b3035'], delik: [], ...o });
export const AD = gri({ k: 'ad', kod: 'etekAD', ad: 'Etek arka dolgu', cad: GOVDE.etekAD.ad, bb: GOVDE.etekAD.bb, tut: [[0, -40, -96]] }), AL = gri({ k: 'al', kod: 'etekAL', ad: 'Etek arka sol', bb: GOVDE.etekAL.bb, tut: [[-60, -70, -87]] });
/** Takma sırası (bitmiş bantlar). HEPSI: eteğin bütün bantları; bölüm kartı kaçının yerinde olduğunu söyler */
export const BANTLAR = [OS, OL, NS, ND, NL, AS], ADAYLAR = [AD, AL], HEPSI = ['os', 'ol', 'ns', 'nd', 'nl', 'as', 'ad', 'al'];
/** Cümlede "…nın" hâli: hangi komşunun somunu */
export const EKLI = { os: 'orta sağın', ol: 'orta solun', ns: 'ön sağın', nd: 'ön dolgunun', nl: 'ön solun', as: 'arka sağın' };
/** Köşe bandı yandaki orta banda bağlanır: gevşetilip sonra yeniden sıkılacak braket vidası onunki */
export const ORTASI = { ns: OS, nl: OL, as: OS };
export const bant = (k) => BANTLAR.find((b) => b.k === k) || ADAYLAR.find((b) => b.k === k);
/** CAD ağından ölçülenler: üretim yeniden ölçer, tutmazsa durur (etek-veri.js). om: ağırlık merkezinin yüksekliği, don: tek gevşek vidada yan brakete değene kadar dönme (°), on: orta bant önden sokulunca yerine kalan yol, bas: baş aşağıyken arka etek braketine çarptığı yer, ray: braketin raydaki cıvatasının başı ile güç katının paneli arası.
 *  ns, nl: ön köşe yukarıdan ve yandan gelince yerine kala durduğu yer; tak: önden gelirken braketin somununa değdiği yer; esnet: o somunu geçmek için duvarın açılması gereken */
export const OLCUM = { om: 181, bas: 24, don: 9, on: 114, ray: 30, ns: { ust: 83, yan: 74, tak: 9, esnet: 0.8 }, nd: { ust: 83, sol: 228, ters: 18, ad: 9 }, nl: { ust: 83, yan: 62, tak: 9, esnet: 0.8, as: 9 }, as: { ust: 9, arka: 9 } };
/** Acil stop: arka sağ bandın üst yüzündeki yuvarlak delik. delik: ağzı (CAD), cap çapı, plaka oradaki kalınlık, bas mantarın başı (yarıçap, yükseklik), kontak alttaki gövdenin kutusu. Somunun ölçüsü kayıtta yok, çizimi temsilî. uc: kontağın iki vidası (yeri temsilî; numara ders 9 ile aynı) */
export const ACIL = { delik: [117.41, 262, -200], cap: 22.4, plaka: 3, bas: { r: 30, h: 28 }, kontak: [96.41, 214, -215, 138.41, 262, -185], bos: 34.5, uc: { 1: [96.41, 224, -207], 2: [96.41, 224, -193] }, un: [-1, 0, 0] };
/** Acil stopun telleri (planlama/adim3/kablolar.json, kablaj ders 9). boy: kesilmiş boy, bas: öbür ucunun bağlı kaldığı yer (F5'in çıkışı, acil stop kartı), cik: telin oradan çıkışı, dinlen: bant iterken ucun yattığı yer (sigorta kutusunun kapağı). Çizilen yol temsilî, boyu aşmaz. acik: bandın A01 bağlıyken en çok ne kadar açık durabildiği */
const UST = KATALT + PANEL.t, KY = UST + BURC.boy - KART.as.alt; export const TEL = {
  1: { kod: 'A01', nereden: 'F5 sigortası', boy: 200, bas: [25.5, UST + 9.2, KUTU.z + 24], cik: [25.5, UST + 14, KUTU.z + 40], dinlen: [38, UST + KUTU.h + 4, -228] },
  2: { kod: 'A02', nereden: 'acil stop kartı', boy: 450, bas: [KART.as.c[0] + 7, KY - 1, KART.as.c[1] - 13], cik: [KART.as.c[0] + 14, KY + 8, KART.as.c[1] - 26], dinlen: [2, UST + KUTU.h + 4, -228] },
}, ACIK = 39;
/** Mantarın geçici kutusu (kablaj 9): robotun arkasında, A01'in yettiği yerde. p tabanı (CAD), don dönme (°) */
export const GECICI = { p: [20, 185, -302], don: 90 };
/** Tezgâhtaki yerler, bant sırasına göre. masa: elindeki bant · aday: seçerken yanındaki ([x, y, z, dönme °]) · tepsi. Tepsinin üstü tezgâhtan 105 yukarıda: küçük vidalar deliklerle aynı bakışta kalsın. Bant tekerden ve saydam yerinden uzakta durur: numaraları karışmasın, önü kapanmasın. yat: tepsideki vidaların boyu [x, z]: o bandın bakışına yan yatar, küçük ekranda da seçilir */
export const TEPSI = { x: 85, z: [0, 150] }, TEZGAH = {
  os: { masa: [575, 0, -650], tepsi: [355, 45, -92] }, ol: { masa: [-575, 0, -650], tepsi: [-355, 45, -92], aday: [[-600, 0, -280, -90]] }, ns: { masa: [-300, 0, 220], tepsi: [380, 45, 95], aday: [[30, 0, 330, 0]] },
  nd: { masa: [-190, 0, 240], tepsi: [260, 45, 130], yat: [0.91, -0.41], aday: [[50, 0, 300, 180]] }, nl: { masa: [300, 0, 220], tepsi: [-380, 45, 95], yat: [0.91, 0.41], aday: [[-30, 0, 330, 180]] }, as: { masa: [-350, 0, -760], tepsi: [380, 45, -785], yat: [0.5, 0.86], aday: [[30, 0, -770, 0]] },
}, TAKOZ_MASA = [345, 0, -342];
/** Sökülen acil stopun parçaları masada, arka sağın yanında: [x, z] */
export const ACIL_MASA = { bas: [-90, -700], somun: [-90, -640], kontak: [-90, -590] };
export function hesap(b = OS) {
  const d = b.delik.find((x) => x.is === 'braket'), y = d.p[1]; return {
    ...vidaHesap(b), kol: OLCUM.om - y, don: OLCUM.don, on: OLCUM.on, ray: OLCUM.ray, takoz: TAKOZ.h, gomme: b.delik.filter((x) => x.is === 'gomme').length, delik: b.delik.length, /** Baş aşağı durunca braket deliği somundan bu kadar kaçar */ ters: Math.round(2 * orta(b)[1] - 2 * y),
  };
}
