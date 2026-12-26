// "Öbür üç tahrik" bölümünün ölçüleri ve yerleri (CAD, mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/tahrik-diger.md.
// Köşe yereli: 3. bölümün braket yereli (başlangıç mil ekseni × motor yüzü; x dışa, y plakaya, z). Dört köşede de AYNI: sol köşe sağın aynası değil, Y ekseninde yarım tur dönmüşü.
import { olculer } from '../olcu.js';
import { KAPLIN, M3 } from '../duzeltme.js';
import { PLAKA, RAY_DIS } from './alt-plaka-olcu.js';
export { PLAKA, RAY_DIS };
/** s: +1 sağ, −1 sol. z: mil (CAD) */
export const KOSE = { os: { s: 1, z: 185, ad: 'ön sağ', cad: 'on sag' }, al: { s: -1, z: -185, ad: 'arka sol', cad: 'arka sol' }, ol: { s: -1, z: 185, ad: 'ön sol', cad: 'on sol' }, as: { s: 1, z: -185, ad: 'arka sağ', cad: 'arka sag' } };
export const SIRALI = ['os', 'al', 'ol'], TEK = { os: 'omni0', al: 'lastik', ol: 'omni1' };
/** CAD noktası ↔ köşe yereli (x0 = motor yüzü, milY) */
export const yerele = (k, O, [x, y, z]) => { const { s, z: m } = KOSE[k]; return [s * x - O.x0, y - O.milY, s * (z - m)]; }, cade = (k, O, [x, y, z]) => { const { s, z: m } = KOSE[k]; return [s * (x + O.x0), y + O.milY, m + s * z]; };
/** Köşenin noktası, arka sağ köşenin CAD koordinatında: 3. bölümün sığma hesabı (sigma.js) aynen kullanılsın */
export const arkaSaga = (k, [x, y, z]) => { const { s, z: m } = KOSE[k]; return [s * x, y, s * (z - m) + KOSE.as.z]; };
/** Kablo yuvası köşe yerelinde +z'ye bakar */
export const yuvaYani = (k) => (KOSE[k].s > 0 ? 'ön' : 'arka');
// Omni: Nexus 14075 üretici çizimi (21.12.2026). basR, basH, kendi: tekerin kendi cıvatası (yeri kumpasla bakılacak)
export const OMNI = { cap: 127, en: 39.5, plaka: 27.5, orta: 30, daire: 47.5, delik: 5, makara: 11, mR: 9.5, mBoy: 18.5, mYer: 54, sira: 10.25, govdeR: 45.5, kendi: 105, basR: 4.2, basH: 4, kg: 0.48 };
// Göbek parçası: CAD (arayuz.py TABAN["omni"]). x'ler tekerin ortasından. bas: motor yanı, yuz: tekere dayanan yüz, dip: altıgen yuvanın dibi (kaplin ucu), uc: borunun ucu
export const GOBEK = { bas: -28.25, yuz: -13.75, dip: -2.75, uc: 3.25, flansR: 28, boruR: 14.8, altigen: 12.1, civata: 4.5, somun: 45, cepR: 5, cep: 5, gomme: 5.7 };
export const M3UZUN = { boy: 35, dis: 0 }; M3UZUN.dis = +(M3UZUN.boy - M3.pulH - OMNI.plaka).toFixed(1);   // pirinç somunun yüzünden içeri
/** Tezgâh: tepsinin üstü 0, tezgâh yüzeyi TABLO. Robot iki duruşta da rayının altında TAKOZ kalınlığında takozla yatar; X = 0 ekseni FY'de */
export const TABLO = -336, TAKOZ = 130, FY = TABLO + TAKOZ + RAY_DIS;
/** Robotun üç duruşu: CAD eksenleri dünyada nereye bakar + CAD başlangıcı. Yatarken altı bize bakar */
export const DURUS = {
  sag: { p: [0, FY, 0], x: [0, 1, 0], y: [0, 0, -1], z: [-1, 0, 0] }, sol: { p: [0, FY, 0], x: [0, -1, 0], y: [0, 0, -1], z: [1, 0, 0] }, ayak: { p: [0, TABLO, -300], x: [0, 0, -1], y: [0, 1, 0], z: [1, 0, 0] },
};
/** Plakadaki 16 mm kablo delikleri (CAD x, z): öndekiler ön motorların yanında, arkadakiler uzakta */
export const KABLO_DELIK = { on: [80, 200], arka: [80, 36] }, TEL_BOY = 150;
export function hesap(V) {
  const O = olculer(V), omni = O.kapSon - GOBEK.dip, disari = Math.max(O.tekDis, omni + OMNI.en / 2);
  return { O, omniMerkez: omni, lastikMerkez: O.tekMerkez, disari, tasma: +(disari - RAY_DIS).toFixed(1), gobekPay: +(omni + GOBEK.bas - O.m3ust).toFixed(1), uzunDis: M3UZUN.dis, somunSon: GOBEK.yuz - M3UZUN.dis, setX: KAPLIN.setX };
}
/** Köşe yerelinde telin yolu: sark (motorun yanında), ust (robotun içine alınmış). b: yuvanın ağzı */
export function telYolu(k, b, ust) {
  const [x, y, z] = b; if (!ust) return [[x, y, z], [x, y, z + 10], [x - 14, y + 3, z + 17], [x - 38, y + 8, z + 10], [x - 66, y + 10, z + 1], [x - 92, y + 10, z - 2]];
  if (k === 'as') return [[x, y, z], [x, y, z + 14], [-19, 17.5, 66], [4.5, 24, 78], [4.5, 36, 81], [-21, 45.5, 86]];
  if (k === 'al') return [[x, y, z], [x + 2, y, z + 12], [-34, 13, 38], [3, 21, 45], [5, 30.5, 45], [1.5, 40, 45], [-22, 45.5, 42]];
  const { s, z: m } = KOSE[k], h = [KABLO_DELIK.on[0] - 171, s * (KABLO_DELIK.on[1] - m)]; return [[x, y, z], [x - 4, y + 2, z + 8], [h[0] + 5, 17, h[1] + (z - h[1]) * 0.4], [h[0], 25, h[1]], [h[0], 36, h[1]], [h[0] - 2, 56, h[1] + 1], [h[0] - 6, 82, h[1] + 4]];
}
