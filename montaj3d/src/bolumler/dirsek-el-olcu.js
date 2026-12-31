// "Dirsek ve el" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynak: referans/kol.md § 3 (montaj 15).
// Yerler sağ kolun CAD'inde, dirsek düz; sol kol x'te aynası (üretim karşılaştırır). İki çerçeve: ön kol ('fk') ve dirsek çatalı ('dc', dirsek ekseninde döner).
import { M3, M4 } from '../duzeltme.js';
import { M5, BOMBE } from '../duzeltme-iskelet.js';
export { M3, M4, M5 };
export const M3B = BOMBE[3], YANLAR = ['sag', 'sol'], yanS = (k) => (k === 'sag' ? 1 : -1);
/** Dirsek ekseni (x yönünde) ve bilek ekseni (y yönünde): ön kol ve çatal çerçevelerinin orijini */
export const O = [185, 1067, -1.25];
const D = 6.01, zi = [3.75, -6.25];
/** Vida öbekleri: olc, boy, cer, d: başın baktığı yön, p: başın altı. pul: başın altındaki pul sayısı (CAD: iki pul üst üste) */
export const OBEK = {
  dv: { olc: M4, boy: 16, cer: 'fk', d: [1, 0, 0], p: [[206.1, 1081.6, zi[0]], [206.1, 1032.1, zi[1]], [206.1, 1081.6, zi[1]], [206.1, 1032.1, zi[0]]], alyan: 3, somun: { x: 198.6 } },
  bv: { olc: M4, boy: 16, cer: 'fk', d: [0, -1, 0], p: [[219.9, 962, zi[1]], [170.4, 962, zi[0]], [219.9, 962, zi[0]], [170.4, 962, zi[1]]], alyan: 3, somun: { y: 969.5 } },
  cv: { olc: M3, boy: 12, cer: 'dc', d: [1, 0, 0], p: [[228.9, O[1] + D, O[2] - D], [228.9, O[1] - D, O[2] + D], [228.9, O[1] + D, O[2] + D], [228.9, O[1] - D, O[2] - D]], alyan: 2.5, pul: 2 },
  pv: { olc: M5, boy: 12, cer: 'fk', d: [-1, 0, 0], p: [[161, O[1], O[2]]], alyan: 4, pul: 1 },
  fv: { olc: M3, boy: 8, cer: 'fk', d: [0, -1, 0], p: [[O[0] + D, 944.2, O[2] + D], [O[0] - D, 944.2, O[2] - D], [O[0] - D, 944.2, O[2] + D], [O[0] + D, 944.2, O[2] - D]], alyan: 2.5 },
  ev: { olc: M3B, boy: 6, cer: 'fk', d: [1, 0, 0], p: [[202, 944.2, O[2]], [168, 944.2, O[2]]], yonler: [[1, 0, 0], [-1, 0, 0]], alyan: 2, bombe: true },
};
export const yonu = (t, i) => OBEK[t].yonler?.[i] || OBEK[t].d;
/** Hornlar: iç ve dış yüz. Merkez vidasının başı dış yüzden HVBAS kadar çıkar */
export const DHORN = [216.6, 219.9], BHORN = [951.5, 948.2], HVBAS = 3, HORN_VIDA = 5, RUL = [162, 167];
/** Dirsek açısı (derece): servo ortada, çalışma aralığı */
export const ORTA = 52.5, ARALIK = [0, 105];
/** Kablo yolları (rehber şemaları 27–29): bilek servosu → çentik → tırnak, dirsek servosu → tırnak; lop, çatalın oluğu, Ø10 delik */
export const KABLO = { bilek: [[174.3, 987.1, -1.2], [168, 987.1, -1.2], [168, 987.1, -12.8], [179.5, 988.1, -12.8], [179.5, 1026.5, -12.8], [179.5, 1076, -12.8]], dirsek: [[181, 1077.7, -1.2], [180, 1084.2, -1.2]], tirnak: [179.3, 1082, -17.8], centik: [179.5, 1026.5, -12.8], oluk: [184.8, 1095.2, -36.7], olukOrta: [185, 1095.1, -20], delik: [185, 1095.1, -1.2], ust: [185, 1118, -1.2] };
export const LOP = 120, DELIK = 10, KANCA = 8;
/** Masada: ön kolun arkası yukarı. Dirsek ucu masanın kenarından taşar; tahta gövdenin altında */
export const TAHTA = 22, KENAR = 326, YUK = TAHTA + 12.75 - O[2] + 0.05, TEPSI = { x: 300, z: [-110, 180] };
/** Yanlış yerleştirmelerin ve dar yerlerin ölçüleri (kol.md § 3, § 7; üretim CAD'den yeniden ölçer) */
export const OLCUM = { milKacik: 20, uzunGirer: 1.7, kisaEksik: 1, hvCikik: HVBAS, somunAra: 0.9, uc: 0.8, hornFlans: 0.2, vidaEl: 0.9 };
export const hesap = () => ({ ...OLCUM, orta: ORTA, enCok: ARALIK[1], lop: LOP, delik: DELIK, kanca: KANCA, tahta: 20, disAci: +(360 / 25).toFixed(1) });
/** Dirsek açılınca CAD noktasının yeri (çatal çerçevesi): eksen çevresinde +a derece (çatal öne, +z'ye yatar) */
export const donmus = ([x, y, z], a) => { const r = a * Math.PI / 180, b = y - O[1], c = z - O[2]; return [x, O[1] + b * Math.cos(r) - c * Math.sin(r), O[2] + b * Math.sin(r) + c * Math.cos(r)]; };
/** Dirsek lopu: tırnaktan çatalın oluğuna, boyu hep LOP. [x, y, z] dizisi, CAD çerçevesinde */
export function lopYolu(a, n = 22) {
  const A = KABLO.tirnak, E = donmus(KABLO.oluk, a), w = donmus([O[0], O[1] + 0.1, O[2] - 1], a), d1 = [0, -0.15, -1], d2 = [0, w[1] - O[1], w[2] - O[2]], ek = (p, d, h) => p.map((v, i) => v + d[i] * h), yol = (h) => { const B = ek(A, d1, h), C = ek(E, d2, h), o = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([0, 1, 2].map((c) => u * u * u * A[c] + 3 * u * u * t * B[c] + 3 * u * t * t * C[c] + t * t * t * E[c])); } return o; };
  let lo = 0, hi = 160; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (boyu(yol(m)) < LOP) lo = m; else hi = m; } return yol((lo + hi) / 2);
}
export const boyu = (l) => l.slice(1).reduce((t, p, i) => t + Math.hypot(...p.map((v, c) => v - l[i][c])), 0);
