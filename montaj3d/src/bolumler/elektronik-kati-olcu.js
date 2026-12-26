// "Elektronik katı ve sonarlar" bölümünün ölçüleri ve yerleri (mm). three'siz: durum, sınama ve üretim de okur. Kaynaklar: referans/elektronik-kati.md.
// Kat yereli: x sağ, z ileri (robotun CAD'i), y = 0 katın ALT yüzü. CAD'de alt yüz 174,5; geniş pulla 1,2 mm yukarıda (KATALT).
import { M5, M25, BOMBE, TSOMUN, PROFIL, disPayi, onTakili } from '../duzeltme-iskelet.js';
import { M3 } from '../duzeltme.js';
import { BURC } from './alt-plaka-olcu.js';
import { KATALT, KBURC, KBURCLAR, KART_T, UZAT, KART as ALTKART, yanS } from './alt-kat-olcu.js';
export { BURC, KART_T, KATALT, KBURC, KBURCLAR, yanS, M5, M25, M3, BOMBE, TSOMUN };
export const KAT = { x: 135, z: [24.25, 250], t: 5, cad: 174.5, merkez: 137.125, gecit: { x: 60, z: [150, 175] }, centik: { x: [-135, -60.75], z: 25.75 } };
export const KVIDA = 6, BVIDA = 8, KVIDA25 = 5, BVIDA25 = 8, M5BOY = 12, M6BOY = 14;
/** M2,5 pirinç burç: dişi-dişi, altıgen; anahtar ağzı CAD'den (taban, 5) */
export const PIRINC = { boy: 8, af: 5, d: 2.5 };
const dort = (x, z, a, b) => [[1, 1], [-1, -1], [-1, 1], [1, -1]].map(([p, q]) => [x + p * a, z + q * b]);
/** Kartlar, takma sırasıyla. c: ortası, d: burç delikleri, v: kartı tutan vidaların burç numarası, m: 3 | 2.5. alt: modelin merkezinden kartın alt yüzüne */
export const KART = {
  ar: { ad: 'arayüz kartı', c: [-90.5, 80], d: dort(-90.5, 80, 32.5, 22.5), v: [0, 1, 2, 3], m: 3, alt: -8.3, t: 1.6, cad: 'Arayuz karti (E2/E3)', bc: 'arayuz karti' },
  esp: { ad: 'ESP32 taşıyıcısı', c: [80, 75], d: dort(80, 75, 32.5, 22.5), v: [0, 1, 2, 3], m: 3, alt: -7.5, t: 1.6, cad: 'ESP32 tasiyici kart (pertinaks)' },
  A: { ad: 'A dağıtım kartı', c: [72, 205], d: dort(72, 205, 32.5, 22.5), v: [0, 1, 2, 3], m: 3, alt: -5.8, t: 1.6, cad: 'Servo dagitim karti A (sag kol)' },
  B: { ad: 'B dağıtım kartı', c: [-72, 205], d: dort(-72, 205, 32.5, 22.5), v: [0, 1, 2, 3], m: 3, alt: -5.8, t: 1.6, cad: 'Servo dagitim karti B (sol kol)' },
  pca: { ad: 'servo sürücü', c: [83, 125], d: dort(83, 125, 27.95, 9.53), v: [0, 1, 2, 3], m: 2.5, alt: -6.3, t: 1.6, cad: 'PCA9685 servo surucu' },
  bno: { ad: 'yön sensörü', c: [0, 60], d: dort(0, 60, 10, 6), v: [0, 2], m: 2.5, alt: -4, t: 1.6, cad: 'BNO055 IMU' },
};
export const KODLAR = Object.keys(KART), BUYUK = ['ar', 'esp', 'A', 'B'];
const burclar = (m) => KODLAR.filter((k) => KART[k].m === m).flatMap((k) => KART[k].d.map(([x, z], i) => ({ k, i, x, z })));
/** İlk iki burç katın ön kenarına yakın: kat dikken altta, tepsiye yakın */
const basa = (l, ...k) => [...k.map((i) => l[i]), ...l.filter((_, i) => !k.includes(i))];
export const BURC3 = basa(burclar(3), 12, 14), BURC25 = basa(burclar(2.5), 0, 2);
/** Kartı üstten tutan vidalar */
export const VIDALAR = KODLAR.flatMap((k) => KART[k].v.map((i, j) => ({ k, j, m: KART[k].m, x: KART[k].d[i][0], z: KART[k].d[i][1] })));
export const M5LER = [[1, 40], [-1, 230], [-1, 40], [1, 230]].map(([s, z]) => ({ x: s * KBURC.x, z }));
/** Sonarlar: x ortaları, y; tutucunun arka yüzü rayın ön yüzünde (z 250). kulak: vida deliğinin tutucunun ortasından uzaklığı */
const SX = 79.36;
export const SONAR = { x: { orta: 0, sag: SX, sol: -SX }, y: 110, z: 250, l: 45, w: 20, t: 1.6, goz: 13, gozR: 8, gozH: 12, delikY: 114.5, delikR: 3.3, kalin: 3, on: 7.6, kanal: [4.3, 6.1], kulak: { orta: [31, -31], sag: [-31], sol: [31] }, kesik: 6.5 };
export const SKOD = ['orta', 'sag', 'sol'];
/** Dört M6: 0, 1 orta (sağ, sol), 2 sağ, 3 sol */
export const M6LER = SKOD.flatMap((k) => SONAR.kulak[k].map((o) => ({ k, o, x: SONAR.x[k] + o })));
/** maliyet.json'daki M2,5 distansın boyu: listede bu yazıyor, burçta vidalar çarpışır */
export const KISABURC = 6;
/** Alt kattaki sürücünün en yüksek yeri: 28 mm yükselince (alt-kat-olcu.js), kartın üstündeki parçalar 18,8 mm (kablaj3d modeli) */
export const SURUCU_UST = +(ALTKART.sag.alt + KART_T + 18.8).toFixed(1);
/** Kat burçların üstünden bu kadar yukarıdan düz iner */
export const INIS = 90;
/** Tezgâh: tepsinin üstü 0. Kat üç yerde durur: dik (ön kenarı takozlarda), yatık (iki latanın üstünde), robotta */
export const TEPSI = { x: 334, z: [14, 402] }, LATA = { h: 24, d: 18, l: [[110, 200], [233, 200]] }, DIK = { y: 10, z: 36 }, YATIK_Z = 28, BLOK = { w: 40, h: 24, d: 22 };
export function hesap() {
  const m6 = disPayi(M6BOY, SONAR.kalin), on = onTakili(M6BOY, SONAR.kalin), surucu = SURUCU_UST;
  return {
    burc: BURC.boy, alt: BVIDA - KAT.t, ust: +(KVIDA - KART_T).toFixed(1), uzunUst: +(BVIDA - KART_T).toFixed(1), kisaAlt: KVIDA - KAT.t, alt25: BVIDA25 - KAT.t, ust25: +(KVIDA25 - KART_T).toFixed(1), dolu25: +(BVIDA25 - KAT.t + KVIDA25 - KART_T).toFixed(1), dis25: +(PIRINC.boy - (BVIDA25 - KAT.t + KVIDA25 - KART_T)).toFixed(1),
    m5: M5BOY - M5.pulH - KAT.t, kat: KATALT, altBos: Math.floor(KATALT - M3.basH - surucu), centik: KAT.centik.z - KAT.z[0], kacik: 4, m6, m6acik: +((on.enAz + on.enCok) / 2).toFixed(1), m6on: on, kanal: +(SONAR.kanal[1] - SONAR.kanal[0]).toFixed(1), gorus: 15, dudak: PROFIL.dudak, uzat: UZAT.boy, yanlisUc: Math.round(SX + 31), ray: 95, ara: Math.round(SX), katAra: 0.5, m6boyu: M6BOY - SONAR.kalin, m6dip: Math.round(m6.tabanaKalan),
  };
}
