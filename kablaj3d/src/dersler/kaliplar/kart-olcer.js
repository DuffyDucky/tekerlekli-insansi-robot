// Bitmiş kartın enerjisiz ölçümü: devre listesi → ölçü aletinin ekranı. Saf mantık (three yok, DOM yok). Hiçbir ekran değeri elle yazılmaz.
// Devre listesi referans/blokB-gercekler.md § 2.2 JSON'unun aynısı; uret-kart.mjs üretimde ikisini ve 3B modelin alt yüz yollarını karşılaştırır, uyuşmazsa üretim durur.
// Ölçüm yeri: 'olc:kd:VP' (kd: dağıtım kartı A, ky: arayüz kartı, pl: boş plaket). S.ariza (yalnız sınama): { kisa: [['kd/SV1.1', 'kd/SV1.2']], kopuk: ['kd/P01.2'], deger: { 'ky/R2': 10000 }, ters: ['ky/D1'] }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { coz, EN } from './enerji.js';

export const DEVRE = {
  kd: { ad: 'Dağıtım kartı A', parcalar: { KL1: 'klemens 5,08 (2 vida)', C1: '2200 µF 16 V', C2: '2200 µF 16 V' },
    dugumler: { 'V+': ['SV1.1', 'KL1.1', 'C1.+', 'C2.+', 'S01.1', 'S02.1', 'S03.1', 'S04.1'], GND: ['SV1.2', 'KL1.2', 'C1.−', 'C2.−', 'S01.2', 'S02.2', 'S03.2', 'S04.2'], SINYAL1: ['P01.1', 'S01.3'], SINYAL2: ['P01.2', 'S02.3'], SINYAL3: ['P01.3', 'S03.3'], SINYAL4: ['P01.4', 'S04.3'] } },
  ky: { ad: 'Arayüz kartı', parcalar: { KL1: 'klemens 5,08 (2 vida)', KL2: 'klemens 5,08 (2 vida)', R1: '18 kΩ', C1: '100 nF', R2: '4,7 kΩ', R3: '10 kΩ', R4: '4,7 kΩ', R5: '10 kΩ', R6: '4,7 kΩ', R7: '10 kΩ', R8: '6,8 kΩ', R9: '5,1 kΩ', R10: '6,8 kΩ', R11: '5,1 kΩ', R12: '10 kΩ', R13: '270 Ω', R14: '2,2 kΩ', Q1: 'BC337-40', R15: '270 Ω', R16: '2,2 kΩ', Q2: 'BC337-40', D1: '1N5819' },
    dugumler: { '+5V': ['G19.1', 'KL1.1', 'Q01.1', 'Q02.1', 'Q03.1', 'B01.5', 'B02.5', 'D1.A'], VIN_HAT: ['D1.K', 'X01.14'], GND: ['G19.2', 'KL1.2', 'A06.2', 'Q01.4', 'Q02.4', 'Q03.4', 'B01.6', 'B02.6', 'X01.15', 'R1.2', 'C1.2', 'R3.2', 'R5.2', 'R7.2', 'R9.2', 'R11.2', 'R12.2', 'R14.2', 'Q1.E', 'R16.2', 'Q2.E'], AKU: ['G07.1', 'R1.1', 'C1.1', 'X01.1'], EN: ['B01.3', 'B02.3', 'X01.11', 'R12.1'], K1_EKSI: ['A03.1', 'KL2.1', 'Q1.C'], K2_EKSI: ['A05.1', 'KL2.2', 'Q2.C'], ECHO_SAG_5V: ['Q01.3', 'R2.1'], ECHO_SAG: ['R2.2', 'R3.1', 'X01.2'], ECHO_ORTA_5V: ['Q02.3', 'R4.1'], ECHO_ORTA: ['R4.2', 'R5.1', 'X01.3'], ECHO_SOL_5V: ['Q03.3', 'R6.1'], ECHO_SOL: ['R6.2', 'R7.1', 'X01.4'], IS_SOL_GIRIS: ['B01.4', 'R8.1'], IS_SOL: ['R8.2', 'R9.1', 'X01.5'], IS_SAG_GIRIS: ['B02.4', 'R10.1'], IS_SAG: ['R10.2', 'R11.1', 'X01.6'], K1_SURUS: ['X01.7', 'R13.1'], K1_TABAN: ['R13.2', 'R14.1', 'Q1.B'], K2_SURUS: ['X01.8', 'R15.1'], K2_TABAN: ['R15.2', 'R16.1', 'Q2.B'] } },
};
/** Ölçülen yer → kartın pini ve sözdeki adı. model: 3B modelin uç adı */
export const YER = {
  kd: { VP: ['SV1.1', 'V+ vidası', 'vida:V+'], GND: ['SV1.2', 'GND vidası', 'vida:GND'], ...Object.fromEntries([1, 2, 3, 4].flatMap((n) => [['IN' + n, ['P01.' + n, `IN${n} pini`, 'sinyal girişi ' + n]], [`C${n}S`, [`S0${n}.3`, `Ç${n} başlığının S pini`, `çıkış ${n} sinyal`]]])) },
  ky: { V5: ['G19.1', '+5V vidası', 'çevre 5 V.güç'], GND: ['G19.2', 'GND vidası', 'GND.güç'], SAGG: ['Q01.3', 'sağ sonarın giriş pini', 'sonar sağ bölücü girişi'], ORTG: ['Q02.3', 'orta sonarın giriş pini', 'sonar orta bölücü girişi'], SOLG: ['Q03.3', 'sol sonarın giriş pini', 'sonar sol bölücü girişi'], P39: ['X01.2', '39 pini', 'sonar sağ bölücü çıkışı (4,7k/10k)'], P34: ['X01.3', '34 pini', 'sonar orta bölücü çıkışı'], P35: ['X01.4', '35 pini', 'sonar sol bölücü çıkışı'], P36: ['X01.1', '36 pini', 'akü bölücü çıkışı (100k/18k + 100 nF)'],
    ISG: ['B01.4', 'sol sürücünün IS pini', 'sol IS bölücü girişi'], P32: ['X01.5', '32 pini', 'sol IS bölücü çıkışı (6,8k/5,1k)'], P13: ['X01.11', '13 pini', 'BTS EN düğümü (10 kΩ → GND).x01'], P4: ['X01.7', '4 pini', 'BC337-40 #1 taban girişi (270 Ω; 2,2 kΩ → GND)'], P19: ['X01.8', '19 pini', 'BC337-40 #2 taban girişi (270 Ω; 2,2 kΩ → GND)'], VIN: ['X01.14', 'VIN pini', 'çevre 5 V.x01'] },
  pl: { a: [null, 'soldaki bakır ada', 'ada:1'], b: [null, 'sağdaki bakır ada', 'ada:2'] },
};
export const SARJ = { v: EN.diyotTest.v, r: EN.diyotTest.r /* aletin deneme akımı ≈ 1 mA: BG § 2.5 (H) */ };
const ohm = (s) => { const m = /^([\d,]+) (k?)Ω$/.exec(s); return m ? +m[1].replace(',', '.') * (m[2] ? 1000 : 1) : null; }, farad = (s) => { const m = /^([\d,]+) (µ|n)F/.exec(s); return m ? +m[1].replace(',', '.') * (m[2] === 'n' ? 1e-9 : 1e-6) : null; };
/** Kartın dirençleri [a, b, Ω], yarı iletkenleri [a, b, vf] ve kondansatörleri [a, b, farad]. Her pin düğümüne küçük bir dirençle bağlı: bir pin tek başına kopabilir */
export function kartKur(k, S = {}) {
  const D = DEVRE[k], ar = S.ariza || {}, r = [], d = [], c = []; if (!D) return { r, d, c }; const p = (x) => `${k}/${x}`, var_ = new Set(Object.values(D.dugumler).flat()), ters = (id) => ar.ters?.includes(p(id));
  for (const [n, l] of Object.entries(D.dugumler)) for (const x of l) if (!ar.kopuk?.includes(p(x))) r.push([p(x), p('#' + n), 0.02]);
  for (const [id, tur] of Object.entries(D.parcalar)) { const o = ar.deger?.[p(id)] ?? ohm(tur), f = farad(tur); if (o) r.push([p(id + '.1'), p(id + '.2'), o]); if (f) { const [a, b] = var_.has(id + '.+') ? ['+', '−'] : ['1', '2']; c.push([p(`${id}.${a}`), p(`${id}.${b}`), f]); }
    if (tur === '1N5819') d.push(ters(id) ? [p(id + '.K'), p(id + '.A'), EN.vf['1N5819']] : [p(id + '.A'), p(id + '.K'), EN.vf['1N5819']]); if (/^BC337/.test(tur)) { const [C, E] = ters(id) ? ['E', 'C'] : ['C', 'E']; d.push([p(id + '.B'), p(`${id}.${C}`), EN.vf.BC], [p(id + '.B'), p(`${id}.${E}`), EN.vf.BE]); } }
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); return { r, d, c };
}
/** 'olc:kd:VP' → { k, pin } ; plaketin adaları hiçbir şeye bağlı değil */
export const pin = (h) => { const [, k, u] = h.split(':'), y = YER[k]?.[u]; return y ? { k, n: y[0] ? `${k}/${y[0]}` : `${k}/${u}` } : null; };
const virgul = (s) => String(s).replace('.', ','), TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000, ohm200k: 200000 };
/** t: uçlar değeli kaç saniye oldu (yalnız kondansatör için; verilmezse son durum). Dönen: devre.js olc() sözleşmesi + soz (biz ölçtük satırı) + sarj (kondansatör doluyor) */
export function kartOlc(S, p, q, kademe = S.kadran, t = Infinity) {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; if (!TAVAN[kademe]) return { ...bos, ekran: '0', tek: !p || !q };
  const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''); if (!degdi && (!p || !q)) return { ...bos, ekran: '1', tek: true, soz: 'ekran 1' };
  const a = degdi ? null : pin(p), b = degdi ? null : pin(q), ayni = degdi || a.n === b.n, K = !ayni && a.k === b.k ? kartKur(a.k, S) : { r: [], d: [], c: [] };
  if (kademe === 'ohm2000') {       // yüzde diyot işareti burada: alet küçük bir akım verir, üstünde kalan gerilimi mV yazar
    const T = EN.diyotTest, c = ayni ? null : coz([['E', a.n + '~', b.n, T.v, 1e-3], ['R', a.n + '~', a.n, T.r], ...K.r.map((x) => ['R', ...x]), ...K.d.map((x) => ['D', ...x, EN.rd])]), mv = ayni ? 0 : Math.round((c.v(a.n) - c.v(b.n)) * 1000); return { ...bos, mv, ekran: mv >= 1999 ? '1' : String(Math.max(0, mv)) };
  }
  // direnç ve ses: alet yarı iletkeni açmayacak kadar küçük gerilimle ölçer (varsayım: BG § 2.5 "düşük deneme gerilimi")
  let ohmu = ayni ? 0 : esdeger(K.r, a.n, b.n), sarj = false;
  if (!ayni && kademe === 'ses' && ohmu > 1e5) { const C = K.c.filter(([x, y, f]) => f > 1e-5 && ((esdeger(K.r, a.n, x) < 1 && esdeger(K.r, b.n, y) < 1) || (esdeger(K.r, a.n, y) < 1 && esdeger(K.r, b.n, x) < 1))).reduce((s, x) => s + x[2], 0); if (C) { sarj = true; ohmu = t === Infinity ? Infinity : SARJ.r * (Math.exp(t / (SARJ.r * C)) - 1); } }
  const R = ohmu + OHM.prob, acik = R >= TAVAN[kademe], bip = kademe === 'ses' && R < BIP_ESIK, ekran = acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : kademe === 'ohm20k' ? (R / 1000).toFixed(2) : kademe === 'ohm200k' ? (R / 1000).toFixed(1) : String(Math.round(R));
  return { ...bos, ohm: R, bip, ekran, sarj, soz: kademe === 'ses' ? (bip ? 'öttü' : 'ses yok') : acik ? 'ekran 1: yol yok' : /k$/.test(kademe) ? `${virgul(ekran)} kΩ` : `${virgul(ekran)} Ω` };
}
/** Kondansatör dolarken bipin süresi ve ekranın 1'e varması (saniye): söz bu sayılardan yazılır */
export const sarjSure = (esik, C = 4400e-6) => SARJ.r * C * Math.log(1 + (esik - OHM.prob) / SARJ.r);
export const kartEkle = (kimlik) => { ENERJI[kimlik] = (S, p, q, k) => kartOlc(S, p, q, k); for (const [k, l] of Object.entries(YER)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = (u) => l[u]?.[1] || u; } };
