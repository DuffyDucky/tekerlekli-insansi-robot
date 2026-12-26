// Alt plaka bölümünün ölçüleri ve yerleri (CAD, mm). three'siz: durum, sınama ve üretim de okur. Delik listesi CAD ağından gelir (alt-plaka-veri.js), buradaki yerler onunla denetlenir.
import { PROFIL, TSOMUN, M6, BURC, GOMME, PLAKA_T, disPayi, onTakili } from '../duzeltme-iskelet.js';
export const PLAKA = { en: 346, boy: 500, t: PLAKA_T, ust: 94.5, alt: 91.5 }, RAY_DIS = 135, M3BOY = 6, M3TAKOZ = 8, M6BOY = 14, KART_T = 1.6, YUKSEK = 60; // YUKSEK: yatan iskeletin rayı masadan bu kadar yukarıda (takozlar), yoksa plaka masaya dayanır
// KART_T: yaygın devre kartı kalınlığı (tahmin)
/** Kartların dört deliği (x × z) */
export const KARTLAR = [
  { ad: 'sağ motor sürücü', x: [46.5, 88.5], z: [144, 186], cad: 'BTS7960 motor surucu sag' }, { ad: 'sol motor sürücü', x: [-88.5, -46.5], z: [144, 186], cad: 'BTS7960 motor surucu sol' }, { ad: 'sağ kol güç kartı', x: [-29, 29], z: [157, 183], cad: 'XL4016 servo 6 V A (sag kol)' },
  { ad: 'sol kol güç kartı', x: [-78.24, -20.23], z: [62, 88], cad: 'XL4016 servo 6 V B (sol kol)' }, { ad: '5 volt güç kartı', x: [20.23, 78.24], z: [62, 88], cad: 'XL4016 cevre 5 V' },
];
/** 20 burç: önce kart, sonra köşe. İlk kart sağ sürücü: plaka sehpada ters yüzken alttaki odur, burç tepsisine yakın, büyük görünür */
export const BURCLAR = KARTLAR.flatMap((k, i) => [[0, 0], [0, 1], [1, 1], [1, 0]].map(([a, b], j) => ({ no: i * 4 + j, kart: i, x: k.x[a], z: k.z[b] })));
export const TAKOZ = { x: [-60, 60], z: -29, y: [94.5, 119.5], kutu: [-80, -37.5, 80, -20.5] };
/** 14 M6: sıkma sırasıyla (ortadan dışa, çapraz) */
export const M6LAR = [[50, 0, 'orta'], [-50, 0, 'orta'], [115, 90, 'sag'], [-115, -90, 'sol'], [115, -90, 'sag'], [-115, 90, 'sol'], [50, 230, 'on'], [-50, -230, 'arka'], [-50, 230, 'on'], [50, -230, 'arka'], [115, 235, 'sag'], [-115, -235, 'sol'], [-115, 235, 'sol'], [115, -235, 'sag']].map(([x, z, ray], no) => ({ no, x, z, ray, boyunca: ray === 'sag' || ray === 'sol' ? 'z' : 'x' }));
export const RAYLAR = ['orta', 'sag', 'sol', 'arka', 'on'], raydaki = (r) => M6LAR.filter((m) => m.ray === r).map((m) => m.no);
/** Yatan iskelette robotun eksenleri dünyada nereye bakar: x (sağ) yukarı, altı bize. Kanalı x boyunca giden ara raylar bu yüzden DİKEYDİR: cıvatasız somun orada durmaz, kayar */
export const YATIK = { x: [0, 1, 0], y: [0, 0, -1], z: [-1, 0, 0] }, dikeyMi = (m) => YATIK[m.boyunca][1] !== 0;
/** Somunu önceden kanala konan raylar (yatay kanal) ve cıvatasının ucunda, plakayla birlikte giren delikler (dikey kanal) */
export const UZUNLAR = RAYLAR.filter((r) => !dikeyMi(M6LAR.find((m) => m.ray === r))), ONCEDEN = M6LAR.filter(dikeyMi).map((m) => m.no), ILK_SOMUN = 4;
/** Önceden takılı cıvatanın başı plakadan bu kadar açıkta: plaka raya dayalıyken somun kanala sığsın ve dönebilsin (hesap: onTakili, 3,9 – 5,1) */
export const ON_ACIK = 4, ON = onTakili(M6BOY, PLAKA.t), ON_OMUZ = ON.omuz(ON_ACIK);
/** Kaçık somun: hangi delikte, kaç mm */
export const KACIK = { no: 2, mm: 3 };
/** Plakanın dört duruşu: yerel eksenlerin işareti (x, y, z). 0 doğru, 1 ters yüz + dönük, 2 ters yüz, 3 dönük. y −: burçlar dışarı bakar; z −: ön uç arkaya gelir. Baştaki 2: plaka sehpadayken önü, yanındaki iskeletin önüyle aynı yana bakar */
export const YONLER = [[1, 1, 1], [1, -1, -1], [-1, -1, 1], [-1, 1, -1]], ILK_YON = 2;
/** Deliklerin türü (CAD listesi: { x, z, w, h }) */
export const TURLER = { m6: 'M6 cıvata', on: 'motor kablosu', kart: 'kart', takoz: 'akü takozu', braket: 'motor braketi', kayis: 'akü kayışı' };
export function tur(d) { const y = (a, b) => Math.abs(a - b) < 0.05; if (y(d.w, 6.6)) return 'm6'; if (y(d.w, 16)) return 'on'; if (y(d.w, 4.5)) return 'braket'; if (y(d.w, 3.5) && d.h > 20) return 'kayis'; if (y(d.w, 3.4)) return Math.abs(d.z - TAKOZ.z) < 0.05 ? 'takoz' : 'kart'; return null; }
const denkMi = (l, x, z) => l.some((q) => Math.hypot(q.x - x, q.z - z) < 0.1);
/** Plaka y duruşunda takılınca, türün kaç deliği yerindeki deliğe denk gelir: { m6: [denk, toplam], … } */
export function denklik(delik, y) { const [sx, , sz] = YONLER[y], o = {}; for (const t of Object.keys(TURLER)) { const l = delik.filter((d) => tur(d) === t); o[t] = [l.filter((d) => denkMi(l, d.x * sx, d.z * sz)).length, l.length]; } return o; }
export const hesap = () => ({
  tasma: PLAKA.en / 2 - RAY_DIS, m6: disPayi(M6BOY, PLAKA.t), m616: disPayi(16, PLAKA.t), burcAlt: M3BOY - PLAKA.t, burcUst: +(M3BOY - KART_T).toFixed(1), burcUzunAlt: M3TAKOZ - PLAKA.t, takozDis: M3TAKOZ - PLAKA.t, takozKisa: M3BOY - PLAKA.t, delik: 6.6, somunEn: TSOMUN.en, kanal: PROFIL.taban, on: ON, kg: +(PLAKA.en * PLAKA.boy * PLAKA.t * 2.7e-6).toFixed(1),
});
export { PROFIL, TSOMUN, M6, BURC, GOMME };
