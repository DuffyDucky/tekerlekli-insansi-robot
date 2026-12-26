// "Gövde braketleri ve omuzlar" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/omuz.md.
// Braket yereli: orijin direğin yan yüzünde, braketin altı; x dışa, y yukarı, z öne. Omuz kutusu yereli (K): orijin traversin ekseni ve ortası; sağ kutu CAD'deki gibi, sol kutu yarım tur dönmüşü.
import { M6, M5, BOMBE, TSOMUN, PROFIL, disPayi, onTakili } from '../duzeltme-iskelet.js';
import { M3, M4 } from '../duzeltme.js';
import { GOVDE } from './govde-cad.js';
export { M6, M5, M4, M3, BOMBE, TSOMUN, PROFIL };
export const DIREK = 20, TRAVERS_ALT = 1250, TRAVERS_UST = 1290, EKSEN = 1270, TRAVERS_UC = 100;
/** Dört kat, aşağıdan yukarı. tip: boya göre braket; y: braketin altı */
export const KATLAR = [{ y: 400, tip: 'k' }, { y: 530.25, tip: 'o' }, { y: 687.75, tip: 'o' }, { y: 1095, tip: 'u' }];
export const TIPLER = { k: 'braketK', o: 'braketO', u: 'braketU' }, boyu = (t) => GOVDE[TIPLER[t]].bb[3] - DIREK;
/** Sekiz braket, takma sırasıyla: çift numara sağ, tek numara sol */
export const BRAKETLER = [3, 0, 1, 2].flatMap((kat) => [1, -1].map((s) => ({ kat, s, tip: KATLAR[kat].tip, y: KATLAR[kat].y, ad: `Govde braketi ${s > 0 ? 'sag' : 'sol'} y${Math.round(KATLAR[kat].y)}` })));
export const BR = { t: 3, en: 30, h: 50, disH: 40, m6: [15, 40], percin: 25 }, M6BOY = 14, OMUZ_M6 = 16, M5TEST = 18, M4BOY = 16, M3BOY = 12, HORN_VIDA = 5;
/** Traversin altından braketin üst kenarına */
export const olcu = (kat) => TRAVERS_ALT - KATLAR[kat].y - BR.h;
/** Perçin somun (tahmin: paket gelince ölçülür). sis: sıkılınca şişen yer */
export const PERCIN = { d: 5, delik: 7.1, flR: 5, flT: 1, R: 3.5, boy: 10, sisR: 4.6, kisa: 3 };
/** Omuz kutusu (K): servo kulak delikleri, kapak vidaları, kovan cıvataları [y, z] ya da yön */
export const SV = { bas: 134.5, somun: 127, d: [[14.75, -5], [-34.75, 5], [14.75, 5], [-34.75, -5]] }, KAP = { bas: 152, d: [[6, 33], [-6, -33], [-6, 33], [6, -33]] }, RUL = { x: [153, 160], ic: 40, dis: 52, t: 7 }, HORN = { x: [146.7, 150], r: 8.5 }, KOVAN = { x: 86, r: 25, dis: [70, 103], d: [[0, 0, 1], [0, 1, 0], [0, 0, -1], [0, -1, 0]] };
/** Hornun dış çapı (CAD) */
export const HORNCAP = 25;
export const YANLAR = ['sag', 'sol'], yanS = (y) => (y === 'sag' ? 1 : -1);
/** İşin başındaki kaçıklık: ilk braket bu kadar aşağıda (alıştırma için) */
export const BRBAS = 14, HAFIF = 0.35;
/** Robotun kabuğunun omuz bandı buraya kadar çıkar (CAD: Omuz bandi) */
export const BANT_UST = 1300;
/** Alttaki kovan cıvatasının altındaki boşluk (kayıt D1) */
export const ALT_BOSLUK = 141;
export const TEPSI = { x: 334, z: [14, 402] };
/** Tepsi robotun yanına kalkınca geriye, direğe yaklaşır */
export const RAF_Z = -190, RAF = { ust: 640, orta: 395, alt: 300, sik: 300, omuz: 1060 };
export function hesap() {
  const b = disPayi(M6BOY, BR.t), bo = onTakili(M6BOY, BR.t), k = disPayi(OMUZ_M6, KOVAN.r - 20), ko = onTakili(OMUZ_M6, KOVAN.r - 20), orta_ = (o) => +((o.enAz + o.enCok) / 2).toFixed(1), y = GOVDE.yuva.bb;
  return {
    boy: { k: Math.round(boyu('k')), o: Math.round(boyu('o')), u: Math.round(boyu('u')) }, olc: [0, 1, 2, 3].map((i) => Math.round(olcu(i))), sac: BR.t, brGir: M6BOY - BR.t, brDip: Math.round(b.tabanaKalan), br: b, brOn: bo, brAcik: orta_(bo), kov: k, kovOn: ko, kovAcik: orta_(ko),
    flans: 2 * PERCIN.flR, delik: PERCIN.delik, milKacik: +(Math.abs(SV.d[0][0] + SV.d[1][0])).toFixed(1), kapHava: RUL.x[1] - KAP.bas, tasma: Math.round(EKSEN - (y[1] - EKSEN) - BANT_UST), disAci: +(360 / 25).toFixed(1), bas: BRBAS, altBos: ALT_BOSLUK, basYer: Math.round(boyu('k') - BR.t - BR.t - M6.basH),
  };
}
