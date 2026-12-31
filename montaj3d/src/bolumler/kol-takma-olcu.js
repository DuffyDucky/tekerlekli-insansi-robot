// "Kolu takma ve kapaklar" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynak: referans/kol.md § 3 (montaj 16).
// Yerler CAD'de. Modülün vidaları sağ kolda, sol kol x'te aynası (üretim karşılaştırır); dört kapağın vidaları robotta.
import { M3 } from '../duzeltme.js';
import { BOMBE } from '../duzeltme-iskelet.js';
import { O as ON, ORTA } from './dirsek-el-olcu.js';
import { EKPAY } from './omuz-eklemi-olcu.js';
export { M3, ON, ORTA };
export const M3B = BOMBE[3], YANLAR = ['sag', 'sol'], yanS = (k) => (k === 'sag' ? 1 : -1);
/** Üst kol tüpünün altı ve modülün halka oluğunun dibi (y), tüpün arka penceresi, kulakların arasındaki yarık (x) */
export const TUP = { alt: 1100, dip: 1099, ust: 1125, pencere: [1181, 1205] }, YARIK = [183, 187], KULAK = [178, 192];
/** Modül tüpün altında beklerken yerinden aşağıda; ekin ve fişlerin modüldeki yüksekliği (CAD) */
export const ASKI = 75, EKY = 1158, DELIKY = 1124;
/** Kolun yana açıklığı (derece): dinlenirken ve bilezik sıkılırken */
export const ACIK = { dinlen: 5, yana: 50 };
/** Bilezik vidaları: baş dışta, somun gövdeye bakan yanda. pul: iki yanda birer; somun: iç yüzün x'i */
export const BILEZIK = { olc: M3, boy: 20, d: [1, 0, 0], p: [[192.5, 1119.05, -37.25], [192.5, 1108.05, -37.25]], alyan: 2.5, somun: 177.5, pulX: 178 };
const eg = (a) => { const l = Math.hypot(1, a); return [0, a / l, -1 / l]; };
/** Kapaklar: kod (govde-cad.js), o: ortası, d: dışa bakan yön, p: vida başlarının altı; ters: baş aşağı takılabilen kapak */
export const KAPAK = {
  us: { kod: 'kapUS', d: eg(0.04), p: [[0, 1036.06, -87.36], [45, 1036.06, -87.36], [-45, 1036.06, -87.36], [69, 1090.06, -85.22], [-69, 1090.06, -85.22], [69, 1155.06, -82.63], [-69, 1155.06, -82.63]] },
  ar: { kod: 'kapAR', d: eg(-0.013), p: [[0, 820.98, -85.46], [45, 820.98, -85.46], [-45, 820.98, -85.46], [74, 884.98, -86.36], [-74, 885.98, -86.38], [74, 964.98, -87.49], [-74, 964.98, -87.49]] },
  h1: { kod: 'kapH1', d: [0, 1, 0], p: [[-50, 265, -218], [50, 265, -188], [50, 265, -218], [-50, 265, -188]] },
  h2: { kod: 'kapH2', d: [0, 1, 0], p: [[89, 265, -145], [135, 265, -115], [135, 265, -145], [89, 265, -115]] },
};
export const KVIDA = 6;
/** Hub: üst kapağın iç yüzünde, köpük bandın üstünde (CAD) */
export const HUB = { bb: [35, 1085, -78.48, 60, 1157, -59.48], bant: [35, 1085, -79.48, 60, 1150, -78.48], pay: 150 };
/** Ana anahtarın kolu: açıkken dönüşü (derece) */
export const SALTER_AC = 90;
/** Çalışma tablası: yerel kenarlar ve dört duruşu (CAD noktası). Kolda yanda, kapaklarda arkada; don: arkaya bakar */
export const TEPSI = { x: 340, z: [-100, 300] }, TEPSIYER = { sag: [507, 846, 0], sol: [-507, 846, 0], ust: [0, 975, -255], alt: [0, 745, -255], etek: [0, 300, -455] };
/** Modülün altındaki sünger takoz: ön kolun alt yüzüne paralel, z yönünde [baş, son] */
export const TAKOZ = { z: [44, 148], en: 58, bos: 3 };
/** kol.md § 3 ve § 7; üretim CAD'den yeniden ölçer */
export const hesap = () => ({ girer: TUP.ust - TUP.dip - 1, yarik: YARIK[1] - YARIK[0], ek: 4.5, ekPay: EKPAY, bilekPay: 0.5, pay: HUB.pay, bant: 1, sentil: [0.3, 0.4], alt: ACIK.dinlen, yana: ACIK.yana, uzun: { ar: 190, us: 168 } });
/** Ön kolun alt yüzü (açık arka yüzü), dirsek yarı bükükken: z'den y'ye, modülün CAD yerinde */
export const altYuz = (z) => { const r = ORTA * Math.PI / 180, b = -20.75 - ON[2], c = Math.cos(r), s = Math.sin(r); /* nokta: O + d·(−c, s) + b·(s, c) (y, z) */ const d = (z - ON[2] - b * c) / s; return ON[1] - d * c + b * s; };
