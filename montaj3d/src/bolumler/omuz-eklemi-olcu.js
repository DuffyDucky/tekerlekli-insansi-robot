// "Omuz eklemi" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynak: referans/kol.md.
// Yerler sağ kolun CAD'inde; sol kol x'te aynası (üretim karşılaştırır). Üç çerçeve: robot (kaset), göbek (S1 ekseni çevresinde döner, 0 = CAD duruşu), çatal (S2 ekseni çevresinde döner).
import { M5 } from '../duzeltme-iskelet.js';
import { M3, M4 } from '../duzeltme.js';
export { M3, M4, M5 };
export const EKSEN = 1270, X2 = 185, YANLAR = ['sag', 'sol'], yanS = (k) => (k === 'sag' ? 1 : -1);
const D = 6.01;
/** Vida öbekleri: olc, boy, cer: üstünde gittiği çerçeve ('gb' göbek, 'ca' çatal, 'robot'), d: başın baktığı yön, p: başın altı */
export const OBEK = {
  td: { olc: M3, boy: 8, cer: 'gb', d: [-1, 0, 0], p: [[160.5, 1303.75, 0], [160.5, 1299.23, 16.87], [160.5, 1299.23, -16.87]], alyan: 2.5 },
  gv: { olc: M3, boy: 12, cer: 'gb', d: [1, 0, 0], p: [[159, EKSEN + D, D], [159, EKSEN - D, -D], [159, EKSEN + D, -D], [159, EKSEN - D, D]], alyan: 2.5 },
  mv: { olc: M4, boy: 16, cer: 'gb', d: [0, 0, 1], p: [[180, 1304.75, 10], [190, 1255.25, 10], [190, 1304.75, 10], [180, 1255.25, 10]], alyan: 3, somun: 2.5 },
  cv: { olc: M3, boy: 8, cer: 'ca', d: [0, 0, 1], p: [[X2 + D, EKSEN + D, 30.5], [X2 - D, EKSEN - D, 30.5], [X2 - D, EKSEN + D, 30.5], [X2 + D, EKSEN - D, 30.5]], alyan: 2.5 },
  pv: { olc: M5, boy: 12, cer: 'gb', d: [0, 0, -1], p: [[X2, EKSEN, -34]], alyan: 4 },
  tv: { olc: M3, boy: 8, cer: 'ca', d: [0, 0, 1], p: [[X2, 1220, 26.89], [X2, 1220, -29.39]], yonler: [[0, 0, 1], [0, 0, -1]], alyan: 2.5 },
  kv: { olc: M3, boy: 8, cer: 'robot', d: [1, 0, 0], p: [[156.5, 1220.2, 18.13], [156.5, 1232.49, 38.84]], alyan: 2.5 },
};
export const yonu = (t, i) => OBEK[t].yonler?.[i] || OBEK[t].d;
/** M3×8 dört yerde kullanılır: öbek ve o kolun M3×8'leri içindeki ilk sıra numarası */
export const M38 = { td: 0, cv: 3, tv: 7, kv: 9 }, M38ADET = 11;
/** Horn: iç yüzü, dış yüzü (z); merkez vidasının başı dış yüze oturur ve HVBAS kadar çıkar */
export const HORN2 = { z: [22.2, 25.5], cap: 25, delik: 9 }, HVBAS = 3, HORN_VIDA = 5;
export const RUL625 = { ic: 5, dis: 16, t: 5, z: [-33, -28] };
/** Servoların ortasında kol: S1 öne, S2 yana (derece). DIS: çatalın dayandığı açı, ALT ve UST: S2'nin çalışma sınırı */
export const S1ORTA = 45, S2ORTA = 64, DIS = 4.3, ALT = 5, UST = 120, S1ARALIK = [-45, 135];
/** Kolun duruşları [S1, S2] */
export const DURUS = { orta: [S1ORTA, S2ORTA], asagi: [0, ALT], yukari: [0, UST], yana: [0, 90], dinlen: [0, ALT] };
/** Kaset: kapağın havada geldiği x payı, önden gelme yolu, lop boyu (işaretten işarete) */
export const HAVA = 3.3, LOP = 171.4, LOPK = 5, S2LOP = 80, IPUCU = 80;
/** İlk işaretin kablonun kol ucundan uzaklığı: tüpteki ek yeri → pencere → bağ → pay → tambur bağı (rehber şemaları 32–41'in boyları, 5 mm'ye yuvarlı; üretim karşılaştırır). EKPAY: montaj 16'da modül tüpün 75 mm altındayken ekin yapılabilmesi için dirsek ve bilekte bırakılan pay, sonra tüpün içinde katlanır [öneri, denenmedi; referans/kol.md § 1] */
export const EKPAY = 80, ISARET1 = { dirsek: 200 + EKPAY, bilek: 235 + EKPAY, yana: 45 };
/** Kablo (rehber şemaları 37–43): yarık, bağ, göbeğin arkası, K noktası, tüpün penceresi. psi: arkadan aşağı ve öne artan açı (S1 ekseninde) */
export const KABLO = { yarik: [152, 1226.9, 29.1], x: 155.9, tambur: 145, duvar: 228, ric: 41.1, rdis: 73.1, g2: [165.5, 1255, -32.6], k: [193, 1244, -38.6], pencere: [185, 1193, -31], icer: [185, 1165, -1.2], ek: [174, 1281, -31.4], gecis: [[163.5, 1248.9, -31.9], [160.1, 1243.8, -30], [157, 1239.3, -26.9]], s2: [[191.4, 1249, -38.6], [184.7, 1253, -38.6], [174.1, 1253.1, -38.6], [163.5, 1251.9, -38.6], [155.7, 1253.4, -38.6], [150.4, 1259.2, -38.6], [152.7, 1266.3, -38.6], [160.3, 1266.6, -38.4], [164.9, 1260.3, -34.3]], cikis: [[155.9, 1209.8, 40.6]], bagD: [226.5, 230], bagT: [148, 156] };
/** U'nun kendi biçimi: iç koşudan ayrıldığı yere göre [ψ artışı, r]. Elastika, rehber şeması 42; sonu dış duvara değer */
export const U = [[0, 41.1], [4.8, 41.2], [9.5, 41.6], [14.2, 42.4], [18.4, 43.7], [22.7, 45.8], [26.3, 48.7], [28.4, 51.8], [29.3, 55.1], [29.3, 58.5], [28.9, 61.1], [27.8, 64.2], [26.2, 66.9], [24, 69.2], [21.6, 70.9], [18.5, 72.2], [15.3, 72.8], [11.7, 73.1]];
const der = Math.PI / 180;
/** Serbest U'nun boyu (mm) */
export const UBOY = U.slice(1).reduce((a, [p, r], i) => a + Math.hypot(r * Math.cos(p * der) - U[i][1] * Math.cos(U[i][0] * der), r * Math.sin(p * der) - U[i][1] * Math.sin(U[i][0] * der)), 0);
/** Tambur bağından duvar bağına lop, [ψ, r] dizisi. s1: kolun öne açısı. İç koşu tamburda, dış koşu duvarda; toplam boy hep LOP */
export function lop(s1) {
  const bas = KABLO.tambur + s1, son = U.at(-1)[0], k = (LOP - UBOY) / der, ps = (k + KABLO.ric * bas + KABLO.rdis * (KABLO.duvar - son)) / (KABLO.ric + KABLO.rdis), o = [], adim = 8; for (let p = bas; p < ps - 1; p += adim) o.push([p, KABLO.ric]); for (const [a, r] of U) o.push([ps + a, r]); for (let p = ps + son - adim; p > KABLO.duvar + 2; p -= adim) o.push([p, KABLO.rdis]); o.push([KABLO.duvar, KABLO.rdis]); return o;
}
export const lopBoyu = (l) => l.slice(1).reduce((a, [p, r], i) => { const [q, m] = l[i]; return a + (r === m ? Math.abs(p - q) * der * r : Math.hypot(r * Math.cos(p * der) - m * Math.cos(q * der), r * Math.sin(p * der) - m * Math.sin(q * der))); }, 0);
/** ψ, r → [y, z] (S1 ekseninden) */
export const psiYer = (p, r) => [r * Math.cos(p * der), -r * Math.sin(p * der)];
export const TEPSI = { x: 215, z: [0, 240] }, TEPSIYER = { x: 175, y: 1105, z: -125 };
/** Yanlış yerleştirmelerin ölçüleri (kol.md § 3, § 7; üretim CAD'den yeniden ölçer) */
export const OLCUM = { gobekAlyan: 13, uzunGirer: 1.7, milKacik: 20, hvCikik: HVBAS };
export const hesap = () => ({ ...OLCUM, s1: S1ORTA, s2: S2ORTA, ufuk: Math.round(Math.asin(Math.cos(S2ORTA * der) * Math.cos(S1ORTA * der)) / der), ust: UST, ustYatay: UST - 90, is1: ISARET1, ekPay: EKPAY, catalAlt: ALT, dis: DIS, lop: LOP, lopEn: +(LOP - LOPK).toFixed(1), hava: HAVA, s2lop: S2LOP, ipucu: IPUCU, uzunFark: 12 - 8, ipKes: 3, kanal: 4.8, disAci: +(360 / 25).toFixed(1) });
