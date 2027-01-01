// Blok H dersinin kayıt verisi: ders 17 (ilk enerji). Yeni kablo yok; ders 4'ün açık bıraktığı uçlar bağlanır: G18'in F4 ucu, G19, SV1 ve SV2'nin kart uçları (taslak karar 4).
// uret.mjs çağırır; kayıtla uyuşmazsa üretim durur. Gerekçe: referans/blokH-taslak.md, referans/blokH-gercekler.md.
import { denetle, uclu, tl } from './uret-blokc.mjs';
const R16 = 1.5, R18 = 1.15;
const BEKLE17 = [
  ['G18', 0, 'Sigorta kutusu · F4 çıkışı', 'XL4016 çevre · IN+', 'sigorta-kutusu', 'modul-vidali'], ['G18', 1, 'XL4016 çevre · IN−', 'Yıldız barası · GND', 'modul-vidali', 'bara-pabuc'],
  ['G19', 0, 'XL4016 çevre · OUT+', 'Arayüz kartı · çevre 5 V', 'modul-vidali', 'klemens-508'], ['G19', 1, 'XL4016 çevre · OUT−', 'Arayüz kartı · GND', 'modul-vidali', 'klemens-508'],
  ...['A', 'B'].flatMap((k, i) => [[`SV${i + 1}`, 0, `XL4016 ${k} · OUT+`, `Dağıtım kartı ${k} · V+`, 'modul-vidali', 'klemens-508'], [`SV${i + 1}`, 1, `XL4016 ${k} · OUT−`, `Dağıtım kartı ${k} · GND`, 'modul-vidali', 'klemens-508']]),
];
const AWG = { G18: 18, G19: 16, SV1: 16, SV2: 16 };
/** Dersin takacağı sigortalar: dersteki yuva → [kayıttaki koruyucu, amper, boy] */
export const SIGORTA17 = { ana: ['ana-sigorta', 30, 'standart'], F1: ['F1', 20, 'standart'], F4: ['F4', 5, 'standart'], F5: ['F5', 2, 'standart'], G19: ['hat-cevre', 2, 'mini'], G22: ['hat-G22', 2, 'mini'], A: ['hat-A', 7.5, 'mini'], B: ['hat-B', 7.5, 'mini'], C: ['hat-C', 5, 'mini'] };
export function ders17Kur({ kablo, sart, kayit }) {
  denetle(BEKLE17, kablo, sart, AWG); for (const [y, [k, a, b]] of Object.entries(SIGORTA17)) { const q = kayit.koruyucular[k]; sart(q?.akim_a === a && q.bicak === b, `${y}: sigorta kayıtta ${q?.akim_a} A ${q?.bicak}, derste ${a} A ${b}`); } const { uc, y } = uclu(), PM = [['IN+', 'IN+'], ['IN-', 'IN−'], ['OUT+', 'OUT+'], ['OUT-', 'OUT−']];
  y('sk', 'yassi', [1, 2, 3, 4, 5, 6].map((n) => [`F${n}`, `F${n} çıkış`])); y('cv', 'vidali', PM); y('xA', 'vidali', PM); y('xB', 'vidali', PM); y('y19', 'lehim', [['a', 'ÇEVRE yanı'], ['b', 'arayüz yanı']]);
  y('ak', 'vidali', [['5V', '5 V'], ['5G', 'GND'], ['K1-', 'K1−'], ['K2-', 'K2−']]); for (const k of ['kA', 'kB']) y(k, 'vidali', [['V+', 'V+'], ['GND', 'GND']]);
  const H = { hazir: 1 };
  return { uclar: uc, sigorta: Object.fromEntries(Object.entries(SIGORTA17).map(([y, [, a]]) => [y, a])), teller: [
    tl('g18p', 'G18', 'ÇEVRE kartının artı teli', 'kirmizi', R18, 'sk:F4', 'cv:IN+'), tl('g19p', 'G19', 'ÇEVRE kartından G19 yuvasına giden tel', 'kirmizi', R16, 'cv:OUT+', 'y19:a', H), tl('g19m', 'G19', 'G19’un kırmızı teli', 'kirmizi', R16, 'y19:b', 'ak:5V'), tl('g19n', 'G19', 'G19’un siyah teli', 'siyah', R16, 'cv:OUT-', 'ak:5G'),
    ...['A', 'B'].flatMap((k, i) => [tl(`sv${i + 1}p`, `SV${i + 1}`, `${k} kartının kırmızı teli`, 'kirmizi', R16, `x${k}:OUT+`, `k${k}:V+`), tl(`sv${i + 1}n`, `SV${i + 1}`, `${k} kartının siyah teli`, 'siyah', R16, `x${k}:OUT-`, `k${k}:GND`)]),
  ] };
}
