// Dağıtım kartının yapım aşamalı hâli: `dagitim-karti` { yapim: true }. Parçalar ve yazılar dagitim-karti.js'ten; yalnız bacaklar en yakın deliğe oturtuldu ve alt yüz gerçekten çizildi.
import { THREE, V, PI, mal, M, gSil } from './ortak.js';
import { pertinaks } from './blokA-ortak.js';
import { zar } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { X, Z, ust, kondGovde } from './dagitim-karti.js';
import { gHortum, gLehimK, gPin, gBaslik } from './blokB-ortak.js';
import { KartYapim, cok, kartMal } from './kart-yapim.js';

export const CI = [6, 11, 16, 21], ALT = -5.8;
/** Baranın üst yüzdeki yolu (kart ekseni). j: satır, z0: klemens satırı */
export const baraYolu = (j, z0, y) => [V(X(3), y - 1.6, Z(z0)), V(X(3) + 0.1, y - 0.35, Z(z0)), V(X(3) + 0.7, y, Z(z0) + (Z(j) - Z(z0)) * 0.35), V(X(4.2), y, Z(j) - 0.3), V(X(6), y, Z(j)), V(X(15), y, Z(j)), V(X(24.4), y, Z(j))];
export const BARA = { '+': { j: 12, z0: 8, in: [3, 7, 10, 12, 17, 20, 22] }, '-': { j: 14, z0: 10, in: [3, 8, 13, 18, 23] } };
const dik = (i, a, b) => { const l = []; for (let j = a; j <= b; j++) l.push([i, j]); return l; }, yat = (j, a, b) => { const l = []; for (let i = a; i <= b; i++) l.push([i, j]); return l; };

/** ayri: 'hepsi' | [kimlik] (kendi grubu olanlar); takili: ayrı parçalar başta yerinde mi */
export function dagitimYapim({ kart = 'A', ayri = [], takili = true, altDetay = true } = {}) {
  const Q = new KartYapim({ alt: ALT, ayri, takili, altDetay, ad: 'dagitim-karti' }), U = Q.U, S = M.kalay(), beyaz = mal('#ecebe6', { roughness: 0.5 }), k0 = kart === 'B' ? 4 : 0, d2 = (n) => 'S' + String(n + k0).padStart(2, '0'), SV = kart === 'B' ? 'SV2' : 'SV1', P = kart === 'B' ? 'P02' : 'P01';
  Q.kart({ delik: [-32.5, 32.5].flatMap((x) => [-22.5, 22.5].map((z) => [x, z, 1.6])), ust: kartMal('dagUstY' + kart, ust(kart)), ustBos: kartMal('dagBos', (c) => pertinaks(c, zar(kart === 'A' ? 3 : 5))), alt: kartMal('dagAltY', (c) => pertinaks(c, zar(9), true), 27) });
  const pim = (d, l) => { for (const [i, j] of l) { cok(d, 'bas', gBaslik(), beyaz, [X(i), U, Z(j)]); cok(d, 'pin', gPin(11.4), M.altin(), [X(i), U - 3, Z(j)]); } }, uc = (ad, i, j, yazi) => { Q.uclar[ad] = { konum: V(X(i), U + 2.5, Z(j)), yon: V(0, -1, 0), tur: 'pin', yazi }; };
  // çıkış başlıkları ve sinyal pinleri
  CI.forEach((i, q) => { const n = q + 1, l = [[i, 17], [i + 1, 17], [i + 2, 17]]; Q.parca('BAS' + n, { ad: `Ç${n} başlığı (S + −)`, deger: '3 pin erkek başlık', bacak: { [`${d2(n)}.3`]: l[0], [`${d2(n)}.1`]: l[1], [`${d2(n)}.2`]: l[2] }, ciz: (t, g, d) => pim(d, l) }); ['sinyal', 'V+', 'GND'].forEach((s, w) => uc(`çıkış ${n} ${s}`, i + w, 17, `Ç${n} ${['S', '+', '−'][w]}`)); });
  CI.forEach((i, q) => { const n = q + 1; Q.parca('IN' + n, { ad: `IN${n} pini`, deger: '1 pin erkek başlık', bacak: { [`${P}.${n}`]: [i, 1] }, ciz: (t, g, d) => pim(d, [[i, 1]]) }); uc(`sinyal girişi ${n}`, i, 1, 'IN' + n); });
  let klemensAyar; Q.parca('KL1', { ad: 'Klemens (V+ GND)', deger: 'klemens 5,08 (2 vida)', bacak: { 1: [1, 8], 2: [1, 10] }, lehimR: 1.1, ciz: (t, g) => { klemensAyar = klemensKur(g, Q.uclar, Q.oynar, { adlar: ['V+', 'GND'], renk: 'yesil', yer: { x: X(1) - 0.4, y: U, z: 0, ry: -PI / 2 } }); } }); Q.devre.bacak[SV + '.1'] = [1, 8]; Q.devre.bacak[SV + '.2'] = [1, 10];
  // iki bara: üstte kalaylı 16 AWG, delikten inen kısa ayaklar altta lehimli
  for (const [w, ad] of [['+', 'V+ barası'], ['-', 'GND barası']]) { const b = BARA[w], l = b.in.map((i) => (i === 3 ? [3, b.z0] : [i, b.j])); Q.parca('BARA' + w, { ad, deger: '16 AWG, soyulmuş', merkez: [X(14), Z(b.j)], lehim: l, lehimR: 1.05, ciz: (t) => { t.e(gHortum(baraYolu(b.j, b.z0, U + 0.75), 0.7, 40, 10), S); for (const [i, j] of l) { t.e(gSil(0.42, 0.42, j === b.z0 ? 2.6 : 3.4, 'y', 8), S, X(i), j === b.z0 ? U - 1.4 : U - 1, Z(j)); if (j === b.j) t.e(gLehimK(1.5, 2.05), M.lehim(), X(i), U, Z(j)); } } }); Q.devre.yol.push({ d: w === '+' ? 'V+' : 'GND', n: l, ust: true }); }
  // iki 2200 µF, yatık; eksi şeridi öne (GND barası yanına) bakar
  for (const [id, i] of [['C1', 7], ['C2', 17]]) Q.parca(id, { ad: 'Kondansatör ' + id, deger: '2200 µF 16 V', bacak: { '+': [i, 5], '−': [i, 7] }, ciz: (t) => { const x = X(i) + 11.9, y = U + 5.03, z = Z(6); kondGovde(t, x, y, z); for (const s of [-1, 1]) t.e(gHortum([V(x - 9.9, y, z + s * 2.5), V(x - 11, y - 0.2, z + s * 2.5), V(x - 11.8, y - 1.4, z + s * 2.54), V(x - 11.9, U - 0.4, z + s * 2.54), V(x - 11.9, U - 3, z + s * 2.54)], 0.32, 16, 7), S); } });
  // alt yüz: sinyal köprüleri yalıtımlı mavi; V+ ve GND inişleri kalın çıplak tel
  CI.forEach((i, q) => { Q.yol('SINYAL' + (q + 1), [[i, 1], [i, 17]], { yalitim: 'mavi' }).yol('V+', dik(i + 1, 12, 17), { r: 0.55 }).yol('GND', dik(i + 2, 14, 17), { r: 0.55 }); });
  Q.yol('V+', yat(8, 1, 3), { r: 0.6 }).yol('GND', yat(10, 1, 3), { r: 0.6 }); for (const i of [7, 17]) Q.yol('V+', [...yat(5, i, i + 3), ...dik(i + 3, 6, 12)], { r: 0.45 }).yol('GND', [[i, 7], ...dik(i + 1, 7, 14)], { r: 0.45 });
  return { ...Q.bitir(), klemensAyar, kart };
}
