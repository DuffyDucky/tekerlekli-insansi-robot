// Blok D derslerinin kayıt verisi: ders 10 (panel çıkışları: G16, SV3, P03, G20, G22), ders 11 (sonarlar: Q01–Q03). uret.mjs çağırır; kayıtla uyuşmazsa üretim durur.
import { denetle, uclu, tl } from './uret-blokc.mjs';
const R16 = 1.5, R18 = 1.15, R22 = 0.7, AWG = { G16: 16, SV3: 16, P03: 22, G20: 18, G22: 22, Q01: 22, Q02: 22, Q03: 22 };
/** Kayıttaki damar satırları: [kablo, sıra, a, b, a ucu, b ucu]. Metin aynen kayıttaki gibi */
const BEKLE10 = [
  ['G16', 0, 'Anahtarlı bara · +', 'XL4016 C · IN+', 'bara-pabuc', 'modul-vidali'], ['G16', 1, 'XL4016 C · IN−', 'Yıldız barası · GND', 'modul-vidali', 'bara-pabuc'], ['SV3', 0, 'XL4016 C · OUT+', 'Dağıtım kartı C (kafa) · V+', 'modul-vidali', 'klemens-508'], ['SV3', 1, 'XL4016 C · OUT−', 'Dağıtım kartı C (kafa) · GND', 'modul-vidali', 'klemens-508'],
  ['P03', 0, 'PCA9685 · K4', 'Dağıtım kartı C (kafa) · pan sinyal girişi', 'konnektor', 'konnektor'], ['P03', 1, 'PCA9685 · K9', 'Dağıtım kartı C (kafa) · tilt sinyal girişi', 'konnektor', 'konnektor'], ['G20', 0, 'Sigorta kutusu · F6 çıkışı', 'Göğüs regülatörü · IN+', 'sigorta-kutusu', 'modul-vidali'], ['G20', 1, 'Göğüs regülatörü · IN−', 'Yıldız barası · GND', 'modul-vidali', 'bara-pabuc'],
  ['G22', 0, 'Anahtarlı bara · +', 'PC817 modülü · IN2 +', 'bara-pabuc', 'modul-vidali'], ['G22', 1, 'PC817 modülü · IN2 −', 'Yıldız barası · GND', 'modul-vidali', 'bara-pabuc'],
];
const SONAR = [['Q01', 'sağ', 10, 'S'], ['Q02', 'orta', 11, 'O'], ['Q03', 'sol', 12, 'L']];
const BEKLE11 = SONAR.flatMap(([k, y, n]) => [['VCC', 'Arayüz kartı · çevre 5 V'], ['Trig', 'PCA9685 · K' + n], ['Echo', `Arayüz kartı · sonar ${y} bölücü girişi`], ['GND', 'Arayüz kartı · GND']].map(([u, b], i) => [k, i, `HC-SR04 ${y} · ${u}`, b, 'konnektor', 'konnektor']));
const saplama = (kayit, bara, d, sart) => { const l = Object.entries(kayit.klemens_turleri['bara-pabuc'].kopruler[bara].yerlesim).filter(([, v]) => v.includes(d)).map(([k]) => 'S' + k); sart(l.length === 1, `${d}: ${bara} üstünde tek saplama bekleniyordu, ${l.length} var`); return l[0]; };
export function ders10Kur({ kablo, sart, kayit }) {
  denetle(BEKLE10, kablo, sart, AWG); const { uc, y } = uclu(), A = (d) => 'ab:' + saplama(kayit, 'Anahtarlı bara · +', d, sart), Y = (d) => 'yb:' + saplama(kayit, 'Yıldız barası · GND', d, sart); sart(A('G16/+') === 'ab:S2' && Y('G16/−') === 'yb:S2' && Y('G20/−') === 'yb:S5' && A('G22/+') === 'ab:S4' && Y('G22/−') === 'yb:S5', 'blok D saplamaları kayıtta değişmiş');
  y('rg', 'lehim', [['IN+', 'IN+'], ['IN-', 'IN−'], ['OUT+', 'OUT+'], ['OUT-', 'OUT−']]); y('xc', 'vidali', [['IN+', 'IN+'], ['IN-', 'IN−'], ['OUT+', 'OUT+'], ['OUT-', 'OUT−']]); y('dc', 'vidali', [['V+', 'V+'], ['GND', 'GND']]); y('dc', 'pin', [['PAN', 'PAN'], ['TILT', 'TILT']]); y('sk', 'yassi', [1, 2, 3, 4, 5, 6].map((n) => [`F${n}`, `F${n} çıkış`]));
  y('ab', 'saplama', [1, 2, 3, 4].map((n) => ['S' + n, String(n)])); y('yb', 'saplama', [1, 2, 3, 4, 5].map((n) => ['S' + n, String(n)])); y('y5', 'lehim', [['a', 'bara yanı'], ['b', 'kart yanı']]); y('y2', 'lehim', [['a', 'bara yanı'], ['b', 'modül yanı']]); y('oc', 'vidali', [['IN1', 'IN1'], ['G.IN1', 'G'], ['IN2', 'IN2'], ['G.IN2', 'G']]);
  y('pca', 'pin', Array.from({ length: 16 }, (_, n) => ['K' + n, 'K' + n])); y('pca', 'pin', [['K4V', 'K4 V+']]); y('ua', 'bos', [['g20p', 'boş uç']]); y('ub', 'bos', [['g20n', 'boş uç']]);
  return { uclar: uc, teller: [
    tl('g20p', 'G20', 'Göğüs regülatörünün kırmızı teli', 'kirmizi', R18, 'sk:F6', 'rg:IN+'), tl('g20n', 'G20', 'Göğüs regülatörünün siyah teli', 'siyah', R18, 'rg:IN-', Y('G20/−')), tl('sv3p', 'SV3', 'C kartının 6 V teli', 'kirmizi', R16, 'xc:OUT+', 'dc:V+'), tl('sv3n', 'SV3', 'C kartının eksi teli', 'siyah', R16, 'xc:OUT-', 'dc:GND'),
    tl('g16u', 'G16', 'Baradan yuvaya giden kısa tel', 'kirmizi', R16, A('G16/+'), 'y5:a'), tl('g16p', 'G16', 'Yuvadan XL4016 C’ye giden tel', 'kirmizi', R16, 'y5:b', 'xc:IN+'), tl('g16n', 'G16', 'XL4016 C’nin siyah teli', 'siyah', R16, 'xc:IN-', Y('G16/−')),
    tl('p03p', 'P03', 'Pan sinyal teli', 'sari', R22, 'pca:K4', 'dc:PAN'), tl('p03t', 'P03', 'Tilt sinyal teli', 'mavi', R22, 'pca:K9', 'dc:TILT'), tl('g22u', 'G22', 'Baradan küçük yuvaya giden kısa tel', 'kirmizi', R16, A('G22/+'), 'y2:a'), tl('g22p', 'G22', 'Bara haberi teli', 'kirmizi', R22, 'y2:b', 'oc:IN2'), tl('g22n', 'G22', 'Bara haberinin siyah teli', 'siyah', R22, 'oc:G.IN2', Y('G22/−')),
  ] };
}
export function ders11Kur({ kablo, sart }) {
  denetle(BEKLE11, kablo, sart, AWG); const { uc, y } = uclu(), T = [], SN = [['VCC', 'Vcc'], ['Trig', 'Trig'], ['Echo', 'Echo'], ['GND', 'Gnd']];
  for (const [, , , s] of SONAR) y('sn' + s, 'pin', SN); for (const [, yan, , s] of SONAR) y('ars', 'pin', [['5V' + s, '5V'], ['E' + s, `S-${{ sağ: 'SAĞ', orta: 'ORTA', sol: 'SOL' }[yan]}`], ['G' + s, 'GND']]); y('ars', 'pin', [['P39', '39'], ['P34', '34'], ['P35', '35']]); y('pca', 'pin', Array.from({ length: 16 }, (_, n) => ['K' + n, 'K' + n]));
  for (const [k, yan, n, s] of SONAR) { const q = k.toLowerCase().replace('0', ''), g = (x) => `${yan[0].toLocaleUpperCase('tr') + yan.slice(1)} sonarın ${x} teli`; T.push(tl(q + 'v', k, g('5 V'), 'kirmizi', R22, `sn${s}:VCC`, 'ars:5V' + s), tl(q + 't', k, g('Trig'), 'mavi', R22, `sn${s}:Trig`, 'pca:K' + n), tl(q + 'e', k, g('Echo'), 'sari', R22, `sn${s}:Echo`, 'ars:E' + s), tl(q + 'g', k, g('toprak'), 'siyah', R22, `sn${s}:GND`, 'ars:G' + s)); }
  y('ua', 'bos', T.map((t) => [t.kimlik, 'boş uç'])); return { uclar: uc, teller: T };
}
