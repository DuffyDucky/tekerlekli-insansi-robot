// Arayüz kartının yapım aşamalı hâli: `arayuz-karti` { yapim: true }. Yazılar ve başlık yerleri arayuz-karti.js'ten; gövdeler oradaki yerlerinin en yakın deliğine oturtuldu (en çok 3,3 mm).
// Alt yüz yolları blokB-gercekler § 2.2 düğümlerinden üretildi: çıplak tel aynı düğümün deliklerinden geçer, kesişmesi gereken 12 bağlantı yalıtımlı köprüdür.
import { THREE, V, PI, mal, M, zar, daire, gKutu, gSil, gTorna, gCek, gPin, gBaslik, sekil } from './ortak.js';
import { DELIK, yildizBas } from './blokA-ortak.js';
import { ust, alt, UCLAR, ucAdi } from './arayuz-karti.js';
import { direncYatik, diyotYatik, bcGovde, bcBacak, gLehimAz, DEGER_YAZI } from './blokB-ortak.js';
import { KartYapim, cok, kartMal } from './kart-yapim.js';

const { X, Z, A } = DELIK;
export const ALT = -8.3;
/** kimlik: [değer, yön, sol / arka bacağın deliği]; bacak aralığı 4 delik */
export const DIRENC = { R1: ['18k', 'x', 7, 10], R2: ['4k7', 'x', 8, 13], R3: ['10k', 'x', 8, 14], R4: ['4k7', 'x', 13, 13], R5: ['10k', 'x', 13, 14], R6: ['4k7', 'x', 18, 13], R7: ['10k', 'x', 18, 14], R8: ['6k8', 'x', 6, 7], R9: ['5k1', 'x', 6, 6], R10: ['6k8', 'x', 16, 7], R11: ['5k1', 'x', 16, 6], R12: ['10k', 'x', 11, 6], R13: ['270', 'z', 12, 8], R14: ['2k2', 'z', 13, 8], R15: ['270', 'z', 17, 8], R16: ['2k2', 'z', 18, 8] };
const IS = { R1: 'akü bölücü (alt kol)', R2: 'sağ sonar, girişten', R3: 'sağ sonar, toprağa', R4: 'orta sonar, girişten', R5: 'orta sonar, toprağa', R6: 'sol sonar, girişten', R7: 'sol sonar, toprağa', R8: 'sol IS, girişten', R9: 'sol IS, toprağa', R10: 'sağ IS, girişten', R11: 'sağ IS, toprağa', R12: 'motor kilidi (EN), toprağa', R13: 'Q1 tabanına', R14: 'Q1 tabanından toprağa', R15: 'Q2 tabanına', R16: 'Q2 tabanından toprağa' };
const TERS = new Set(['R1', 'R3', 'R5', 'R7', 'R9', 'R11', 'R13', 'R16']);      // 1. bacağı sağda / önde olanlar (yönsüz parça)
export const YOL = {
  'ECHO_ORTA_5V': [[[13, 13], [14, 13], [14, 17]]],
  'IS_SOL_GIRIS': [[[6, 7], [7, 7], [7, 5], [10, 5], [10, 1]]],
  'IS_SAG_GIRIS': [[[16, 7], [18, 7], [18, 1]]],
  'ECHO_SAG_5V': [[[8, 13], [10, 13], [10, 17]]],
  'GND': [[[6, 6], [5, 6], [5, 7], [1, 7]], [[7, 10], [5, 10], [5, 7]], [[7, 13], [7, 10]], [[8, 14], [7, 14], [7, 13]], [[6, 17], [6, 14], [7, 14]], [[8, 1], [8, 2], [6, 2], [6, 6]], [[13, 12], [13, 11], [7, 11]], [[16, 10], [16, 11], [13, 11]], [[18, 8], [18, 10], [16, 10]], [[21, 10], [21, 9], [18, 9]], [[15, 6], [15, 8], [16, 8], [16, 10]], [[16, 6], [15, 6]], [[25, 11], [24, 11], [24, 10], [21, 10]], [[16, 1], [16, 6]], [[11, 17], [11, 11]], [[13, 14], [13, 15], [11, 15]], [[15, 17], [15, 11]], [[18, 14], [18, 15], [15, 15]], [[19, 17], [19, 15], [18, 15]]],
  'K2_TABAN': [[[18, 12], [20, 12], [20, 10]], [[17, 12], [18, 12]]],
  'IS_SAG': [[[20, 7], [23, 7], [23, 9], [25, 9]], [[20, 6], [20, 7]]],
  'K1_TABAN': [[[13, 8], [13, 9], [15, 9], [15, 10]], [[12, 8], [13, 8]]],
  'ECHO_SOL': [[[22, 14], [22, 15], [26, 15], [26, 7], [25, 7]], [[22, 13], [22, 14]]],
  'EN': [[[11, 6], [11, 0], [9, 0], [9, 1]], [[17, 1], [17, 0], [11, 0]]],
  'ECHO_SAG': [[[12, 14], [12, 13]]],
  'IS_SOL': [[[10, 6], [10, 7]]],
  'ECHO_ORTA': [[[17, 14], [17, 13]]],
  'VIN_HAT': [[[25, 12], [22, 12]]],
  'ECHO_SOL_5V': [[[18, 13], [20, 13], [20, 18], [18, 18], [18, 17]]],
  'AKU': [[[6, 13], [5, 13], [5, 17], [4, 17]]],
  '+5V': [[[7, 1], [5, 1], [5, 5], [1, 5]], [[9, 17], [9, 18], [3, 18], [3, 16], [0, 16], [0, 5], [1, 5]], [[13, 17], [13, 18], [9, 18]], [[17, 17], [17, 18], [13, 18]]],
};
export const YALITIMLI = [
  ['K2_SURUS', [25, 14], [17, 8]],
  ['K1_SURUS', [25, 13], [12, 12]],
  ['EN', [17, 1], [25, 10]],
  ['ECHO_SAG', [25, 5], [12, 13]],
  ['IS_SOL', [25, 8], [10, 7]],
  ['ECHO_ORTA', [25, 6], [17, 13]],
  ['K2_EKSI', [1, 12], [19, 10]],
  ['K1_EKSI', [1, 10], [14, 10]],
  ['AKU', [6, 13], [11, 10]],
  ['AKU', [11, 10], [25, 4]],
  ['+5V', [7, 1], [15, 1]],
  ['+5V', [15, 1], [22, 8]],
];
const RENK = { '+5V': 'kirmizi', ECHO_SAG: 'sari', ECHO_ORTA: 'sari', EN: 'sari', AKU: 'sari', IS_SOL: 'mavi', K1_SURUS: 'mavi', K2_SURUS: 'mavi', K1_EKSI: 'mavi', K2_EKSI: 'mavi' };
/** Köşe listesi → birim adımlı delik listesi */
export const ac = (n) => { const l = [n[0]]; for (let k = 1; k < n.length; k++) { const [a, b] = n[k], s = [Math.sign(a - n[k - 1][0]), Math.sign(b - n[k - 1][1])]; for (let p = n[k - 1]; p[0] !== a || p[1] !== b;) { p = [p[0] + s[0], p[1] + s[1]]; l.push(p); } } return l; };
/** Kablo damarı → kart pini (KJ sırası; X01'in 9, 10, 12, 13. damarları bu karta gelmez) */
const X01 = [1, 2, 3, 4, 5, 6, 11, 15, 14, 7, 8];
const bosYuz = (c) => { const r = zar(3); c.fillStyle = '#b05c26'; c.fillRect(0, 0, 70, 50); for (let i = 0; i < 1300; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,200,150,.07)' : 'rgba(90,35,10,.07)'; c.lineWidth = 0.08 + r() * 0.15; const x = r() * 70, y = r() * 50, l = 1 + r() * 5, d = r() > 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (d ? l : 0), y + (d ? 0 : l)); c.stroke(); } for (let i = 0; i < 27; i++) for (let j = 0; j < 19; j++) { if ((i < 2 || i > 24) && (j < 2 || j > 16)) continue; daire(c, X(i) + 35, Z(j) + 25, 0.62, '#c97d45'); daire(c, X(i) + 35, Z(j) + 25, 0.5, '#2a1206'); } };

/** ayri: 'hepsi' | [kimlik]; takili: ayrı parçalar başta yerinde mi. Kimlikler: R1–R16, C1, Q1, Q2, D1, KL1, KL2, B01, B02, Q01–Q03, X01, G07, A06, yol:<düğüm> */
export function arayuzYapim({ ayri = [], takili = true, altDetay = true } = {}) {
  const K = new KartYapim({ alt: ALT, ayri, takili, altDetay, ad: 'arayuz-karti' }), U = K.U, S = M.kalay(), siyah = M.siyah();
  K.kart({ delik: [-32.2, 32.2].flatMap((x) => [-22.2, 22.2].map((z) => [x, z, 1.6])), ust: kartMal('araUstY', (c, w, h) => ust(c, w, h, (u) => (u[5] === 'x01' && u[1] === '5V' ? '→VIN' : u[1]))), ustBos: kartMal('araBos', bosYuz), alt: kartMal('araAltY', alt, 27) });
  for (const [id, [d, yon, i, j]] of Object.entries(DIRENC)) { const p = [i, j], q = yon === 'x' ? [i + 4, j] : [i, j + 4], [b1, b2] = TERS.has(id) ? [q, p] : [p, q]; K.parca(id, { ad: `${DEGER_YAZI[d]} direnç`, deger: DEGER_YAZI[d], bacak: { 1: b1, 2: b2 }, ciz: (t) => direncYatik(t, d, (X(p[0]) + X(q[0])) / 2, U, (Z(p[1]) + Z(q[1])) / 2, yon === 'x' ? 0 : -PI / 2) }); K.parcalar[id].is = IS[id]; }
  K.parca('D1', { ad: '1N5819 diyot (bant VIN tarafında)', deger: '1N5819', bacak: { A: [22, 8], K: [22, 12] }, ciz: (t) => diyotYatik(t, '1N5819', X(22), U, Z(10), -PI / 2) });
  K.parca('C1', { ad: '100 nF kondansatör', deger: '100 nF', bacak: { 1: [6, 13], 2: [7, 13] }, ciz: (t) => { t.e(gTorna([[0, -1.1], [1.9, -0.9], [2.5, 0], [1.9, 0.9], [0, 1.1]], 'z', 18, { kes: 60 }), mal('#c98434', { roughness: 0.5 }), X(6.5), U + 3.6, Z(13)); for (const s of [-1, 1]) t.e(gSil(0.25, 0.25, 4.6, 'y', 6), S, X(6.5) + s * 1.27, U, Z(13)); } });
  for (const [id, i] of [['Q1', 14], ['Q2', 19]]) K.parca(id, { ad: `${id} transistör (düz yüz öne, C B E)`, deger: 'BC337-40', bacak: { C: [i, 10], B: [i + 1, 10], E: [i + 2, 10] }, ciz: (t) => { bcGovde(t, X(i + 1), U + 2.6, Z(10)); bcBacak(t, X(i + 1), U + 2.6, Z(10), -5.2, 5); } });
  // 5,08 klemensler: ağız −X'e bakar
  const klemens = (t, j) => { const yes = mal('#3f9a3a', { roughness: 0.4 }), z = Z(j), kes = sekil([[-4, 0], [4, 0], [4, 5.6], [2.4, 8.6], [2.4, 10], [-2.8, 10], [-2.8, 8.4], [-4, 7]]); t.e(gCek(kes, 10.16, 0.2, 1), yes, X(1) - 0.4, U, z - 5.08); for (const s of [-1, 1]) { const q = z + s * A; t.e(gKutu(0.3, 3.4, 3.2), M.ic(), X(1) - 4.36, U + 3.1, q).e(gKutu(0.3, 0.8, 2.8), S, X(1) - 4.42, U + 1.7, q).e(gSil(1.9, 1.9, 0.1, 'y', 16), M.ic(), X(1) - 0.6, U + 10, q).e(gSil(0.55, 0.55, 3, 'y', 8), S, X(1), U - 1.3, q); yildizBas(t, 1.6, 0.6, X(1) - 0.6, U + 9.7, q, 0, 0.3 + s); } };
  K.parca('KL1', { ad: 'Güç klemensi (+5V GND)', deger: 'klemens 5,08 (2 vida)', bacak: { 1: [1, 5], 2: [1, 7] }, lehimR: 1.1, ciz: (t) => klemens(t, 6) }); K.parca('KL2', { ad: 'Bobin klemensi (K1− K2−)', deger: 'klemens 5,08 (2 vida)', bacak: { 1: [1, 10], 2: [1, 12] }, lehimR: 1.1, ciz: (t) => klemens(t, 11) });
  Object.assign(K.devre.bacak, { 'G19.1': [1, 5], 'G19.2': [1, 7], 'A03.1': [1, 10], 'A05.1': [1, 12] });
  const pim = (d, l) => { for (const [i, j] of l) { cok(d, 'bas', gBaslik(), siyah, [X(i), U, Z(j)]); cok(d, 'pin', gPin(11.4), M.altin(), [X(i), U - 3, Z(j)]); } }, bas = (id, ad, b) => K.parca(id, { ad, deger: `${Object.keys(b).length} pin erkek başlık`, bacak: Object.fromEntries(Object.entries(b).map(([n, p]) => [`${id}.${n}`, p])), ciz: (t, g, d) => pim(d, Object.values(b)) });
  [['Q01', 'Sağ sonar başlığı', 9], ['Q02', 'Orta sonar başlığı', 13], ['Q03', 'Sol sonar başlığı', 17]].forEach(([id, ad, i]) => bas(id, ad, { 1: [i, 17], 3: [i + 1, 17], 4: [i + 2, 17] })); [['B01', 'Sol sürücü başlığı', 7], ['B02', 'Sağ sürücü başlığı', 15]].forEach(([id, ad, i]) => bas(id, ad, { 5: [i, 1], 6: [i + 1, 1], 3: [i + 2, 1], 4: [i + 3, 1] }));
  bas('X01', 'ESP32 başlığı', Object.fromEntries(X01.map((n, k) => ['_' + n, [25, 4 + k]]))); for (const n of X01) { K.devre.bacak['X01.' + n] = K.devre.bacak['X01._' + n]; delete K.devre.bacak['X01._' + n]; K.uclar['ada:X01.' + n] = K.uclar['ada:X01._' + n]; delete K.uclar['ada:X01._' + n]; }
  for (const [id, ad, i, no] of [['G07', 'Akü ölçüm pedi', 4, 1], ['A06', 'GND pedi', 6, 2]]) K.parca(id, { ad, deger: 'lehim pedi', bacak: { [`${id}.${no}`]: [i, 17] }, ciz: (t) => t.e(gLehimAz(1.1, 1), M.lehim(), X(i), U, Z(17)) });
  for (const [a, yazi, i, j, tur, g] of UCLAR) K.uclar[ucAdi(a, g)] = { konum: tur === 'vidali' ? V(-35.2, U + 3.1, Z(j)) : V(X(i), U + (tur === 'pin' ? 2.5 : 0.8), Z(j)), yon: tur === 'vidali' ? V(1, 0, 0) : V(0, -1, 0), tur, yazi: g === 'x01' && yazi === '5V' ? '→VIN' : yazi, grup: g };
  for (const [d, l] of Object.entries(YOL)) for (const n of l) K.yol(d, ac(n), { r: d === '+5V' || d === 'GND' ? 0.36 : 0.3 }); YALITIMLI.forEach(([d, a, b], k) => K.yol(d, [a, b], { yalitim: RENK[d], sira: k }));
  return K.bitir();
}
