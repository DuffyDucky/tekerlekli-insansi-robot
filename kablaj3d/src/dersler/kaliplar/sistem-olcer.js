// Ders 17'nin elektriği: robotun bütün güç yolu → ölçü aletinin, kaynağın ve ping ekranının ÖRNEK değerleri. Saf mantık (three yok, DOM yok).
// Örnek değerlerin hepsi buradan çıkar, adım verisine elle yazılmaz. Robotta ölçülmüş hiçbir şey yoktur: kabuller EN'de ve aşağıda "VARSAYIM / tahmin" diye durur.
// Durum: kol 1 ON   mantar 1 basılı   sig: { ana: 30, F1: 20, F4: 5, F5: 2, G19: 2, G22: 2, A: 7.5, B: 7.5, C: 5 }   kf: 'xr' (kaynağın kablosu robotta) | 'bos'   cikis 1   kay { V, A }   akuT 1 (akü fişi robotta)
//   usb 1   sur1 / sur2: program röle K1 / K2'yi sürüyor   bosal: bara kesileli geçen saniye   k1cikik: röle soketten çekili   a / b[tel]: ders 17'nin bağladığı dört kablo
// S.ariza yalnız sınamadadır (sinama/mantik-ders17.mjs): { kopuk: ['g09'], kisa: [[a, b]], yanlisSig: { F4: 15 }, … }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { coz, EN } from './enerji.js';
import { GUC, gucAdlari } from './guc-olcer.js';

export const SIS = {
  aku: GUC.aku, k1: GUC.k1, k2: GUC.k2, cek: 8 /* rölenin çektiği bobin gerilimi, tahmin */, rOn: 5.6 /* kayıt: taş direnç */, r100: 100000, r18: 18000,
  espA: 0.09 /* ESP32'nin 5 V'tan çektiği, tahmin */, xlBos: 0.01 /* yüksüz kartın çektiği ≈ 10 mA, VARSAYIM */, verim: 0.85 /* tahmin */, vf5819: 0.28, r5819: 0.6, tau: 6.6 /* baranın boşalma süresi, s: 2 mF × 3,3 kΩ, tahmin */, sinirR: 0.02,
};
/** Robotta hazır duran teller: ad → iki uç. Kayıttaki kablo adıyla */
export const HAZIR = {
  g02: ['xr:+', 'sy:a'], g03: ['sy:b', 'sw:GIRIS'], g04: ['sw:CIKIS', 'sk:G.F1'], g05: ['xr:-', 'yb:S3'], g08: ['sk:F1', 'r1:30'], g09: ['r1:87', 'ab:S3'], g10: ['sk:F1', 'ks:GIR'], g11: ['ks:CIK', 'ab:S3'], g12p: ['ab:S1', 'bL:B+'], g12n: ['bL:B-', 'yb:S1'], g13p: ['ab:S2', 'bS:B+'], g13n: ['bS:B-', 'yb:S2'],
  g14p: ['ab:S1', 'hA:a'], g15p: ['ab:S1', 'hB:a'], g16p: ['ab:S2', 'hC:a'], g17p: ['sk:F3', 'kn:+'], g18n: ['cv:IN-', 'yb:S4'], g20p: ['sk:F6', 'gr:IN+'], g22p: ['ab:S4', 'y22:a'], g22m: ['y22:b', 'oc:IN2'], g22n: ['oc:G.IN2', 'yb:S5'],
  a01: ['sk:F5', 'mn:1'], a02m: ['mn:2', 'dm:1'], a02r: ['dm:2', 'r1:86'], a03: ['r1:85', 'ak:K1-'], a04: ['dm:3', 'ks:B+'], a05: ['ks:B-', 'ak:K2-'], a06p: ['dm:4', 'oc:IN1'], a06n: ['oc:G.IN1', 'ak:GND'],
};
const YUVA = { G19: 'y19', G22: 'y22', A: 'hA', B: 'hB', C: 'hC' }, AYAR = { cv: 5, kA: 6, kB: 6, kC: 6 }, m = 0.02;
/** Değişmeyen direnç ağı + diyotlar. Kaynak, dönüştürücü ve yükler sistemCoz'da */
function ag(S) {
  const r = [], d = [], ar = S.ariza || {}, tel = { ...HAZIR }, kop = (t) => ar.kopuk?.includes(t);
  if (ar.takas) [tel.a03, tel.a05] = [[tel.a03[0], tel.a05[1]], [tel.a05[0], tel.a03[1]]]; if (ar.bobinOnce) tel.a02r = ['mn:1', 'r1:86']; if (ar.k2Once) tel.a04 = ['mn:1', 'ks:B+']; if (ar.bara87a) tel.g09 = ['r1:87a', 'ab:S3']; if (ar.g22In1) tel.g22m = ['y22:b', 'oc:IN1']; if (ar.btsTers) { tel.g13p = ['ab:S2', 'bS:B-']; tel.g13n = ['bS:B+', 'yb:S2']; }
  if (ar.g17F4) tel.g17p = ['sk:F4', 'kn:+']; if (ar.g20F5) tel.g20p = ['sk:F5', 'gr:IN+']; if (ar.ikiTel) tel.g04 = ['sw:GIRIS', 'sk:G.F1']; if (tel[ar.giris1?.tel]) tel[ar.giris1.tel] = [`sk:G.${ar.giris1.f}`, tel[ar.giris1.tel][1]];
  for (const [t, [a, b]] of Object.entries(tel)) if (!kop(t)) r.push([a, b, OHM.tel]);
  for (const t of Object.keys(S.b || {})) if (S.a?.[t] && S.b[t] && !kop(t)) r.push([ar.giris1?.tel === t ? 'sk:G.F4' : S.a[t], S.b[t], OHM.tel]);
  r.push(['sw:CIKIS', 'n100', m], ['n100', 'ak:AKU', ar.yok100 ? 0.1 : SIS.r100], ['ak:AKU', 'ak:GND', ar.kopuk18 ? 1e9 : SIS.r18]);
  const sig = S.sig || {}; if (sig.ana) r.push(['sy:a', 'sy:b', 0.01]); if (S.kol || ar.anahtarYapisik) r.push(['sw:GIRIS', 'sw:CIKIS', m]); for (const n of [2, 3, 4, 5, 6]) r.push(['sk:G.F1', 'sk:G.F' + n, m]); for (const f of ['F1', 'F2', 'F3', 'F4', 'F5', 'F6']) if (sig[f]) r.push(['sk:G.' + f, 'sk:' + f, 0.01]); for (const [k, y] of Object.entries(YUVA)) if (sig[k]) r.push([y + ':a', y + ':b', 0.01]);
  for (const [k, n] of [['yb', 5], ['ab', 4]]) for (let i = 1; i < n; i++) r.push([`${k}:S${i}`, `${k}:S${i + 1}`, m]); for (const n of [2, 3, 4]) r.push(['dm:1', 'dm:' + n, m]); if (!S.mantar === !ar.mantarNO) r.push(['mn:1', 'mn:2', m]);
  r.push(['ak:GND', 'ak:5G', m], ['oc:G.IN1', 'oc:G.IN2', m], ['ak:5G', 'esp:GND', m], ['cv:IN-', 'cv:OUT-', m], ['ks:B+', 'ks:B-', SIS.k2], ['kr:kr', 'ks:CIK', ar.direncYok ? 0.05 : SIS.rOn]);
  if (!S.k1cikik) r.push(['r1:85', 'r1:86', SIS.k1]);
  for (const [k, y] of [['A', 'hA'], ['B', 'hB'], ['C', 'hC']]) { const t = ar.sv1Ters && k === 'A'; r.push([`x${k}:IN-`, 'yb:S1', OHM.tel], [`x${k}:IN-`, `x${k}:OUT-`, m], [y + ':b', `x${k}:IN+`, OHM.tel]); if (k === 'C') r.push(['xC:OUT+', 'kC:V+', OHM.tel], ['xC:OUT-', 'kC:GND', OHM.tel]); void t; }
  if (!ar.diyotYok1) d.push(ar.diyotTers1 ? ['r1:86', 'r1:85', EN.vf['1N4007'], 2] : ['r1:85', 'r1:86', EN.vf['1N4007'], 2]); d.push(ar.diyotTers2 ? ['ks:B+', 'ks:B-', EN.vf['1N4007'], 2] : ['ks:B-', 'ks:B+', EN.vf['1N4007'], 2]);
  for (const n of [1, 2]) if (!ar.ledYok?.includes(n)) d.push(['oc:IN' + n, 'oc:G.IN' + n, EN.opto.vf, EN.opto.r]); d.push(ar.ters5819 ? ['esp:VIN', 'ak:5V', SIS.vf5819, SIS.r5819] : ['ak:5V', 'esp:VIN', SIS.vf5819, SIS.r5819]);
  if (ar.saseKisa) r.push([ar.saseKisa, 'sas:vida', 0.1]); if (!ar.saseBoya) r.push(['sas:vida', 'sas:vida2', 0.1]); else r.push(['sas:vida', 'sas:vida2', 5e6]);
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); return { r, d };
}
/** { v(a), I, cc, role1, role2, led1, led2 }: bütün sistemin durağan hâli */
export function sistemCoz(S, ek = []) {
  const ar = S.ariza || {}, { r, d } = ag(S), R = r.map((x) => ['R', ...x]), D = d.map((x) => ['D', ...x]), surucu = (p) => ['D', p, 'ak:GND', 0.15, 0.5], ters = ar.kabloTers, ayar = { ...AYAR, ...ar.ayar }; if (ar.abTers) [ayar.kA, ayar.kB] = [ayar.kB, ayar.kA];
  const g = { '+': ters ? 'kf:-' : 'kf:+', '-': ters ? 'kf:+' : 'kf:-' }, XL = [['cv', 'cv'], ['xA', 'kA'], ['xB', 'kB'], ['xC', 'kC']]; let u = {}, k1 = !!ar.k1Yapisik, k2 = !!ar.k2Nc, akim = null, c, I = 0;
  for (let i = 0; i < 40; i++) {
    const l = [...R, ...D, ...ek]; if (S.kf === 'xr') l.push(['R', 'kf:+', 'xr:+', OHM.tel], ['R', 'kf:-', 'xr:-', OHM.tel]); if (S.cikis) l.push(akim === null ? ['E', g['+'], g['-'], S.kay.V, SIS.sinirR] : ['I', g['-'], g['+'], akim]);
    if (S.akuT) l.push(ar.akuTers ? ['E', 'xr:-', 'xr:+', SIS.aku, 0.02] : ['E', 'xr:+', 'xr:-', SIS.aku, 0.02]); l.push(['R', 'ad:+', 'ad:-', 1e9], ar.akuTers ? ['E', 'ad:-', 'ad:+', ar.akuV ?? SIS.aku, 0.02] : ['E', 'ad:+', 'ad:-', ar.akuV ?? SIS.aku, 0.02]);
    if (S.sur1) l.push(surucu('ak:K1-')); if (S.sur2) l.push(surucu('ak:K2-')); if (!S.k1cikik) l.push(['R', 'r1:30', k1 ? 'r1:87' : 'r1:87a', m]); if (k2) l.push(['R', 'ks:GIR', 'kr:kr', m]);
    if (S.bosal !== undefined && !k1 && !k2) l.push(['E', 'ab:S3', 'yb:S3', 13 * Math.exp(-S.bosal / SIS.tau), 40]);
    for (const [x, y] of XL) { const vi = u[x] || 0, v = vi > EN.xlEnAz ? Math.min(ayar[y], vi - EN.xlFark) : 0, yuk = x === 'cv' ? (u.vin > 3 ? SIS.espA * v : 0) : 0, P = Math.max(0.02, Math.abs(vi) * SIS.xlBos + yuk / SIS.verim); l.push(['R', x + ':IN+', x + ':IN-', vi < -0.5 ? EN.xlTers : vi > 1 ? vi * vi / P : 1300]); if (v) l.push(['E', x + ':OUT+', x + ':OUT-', v, 0.03]); else l.push(['R', x + ':OUT+', x + ':OUT-', 5000]); }
    const vin = u.vin || 0; l.push(['R', 'esp:VIN', 'esp:GND', 52]); if (S.usb) l.push(['E', 'esp:VIN', 'esp:GND', 4.7, 0.3]); if (vin > 4 || i === 0) l.push(['E', 'esp:3V3', 'esp:GND', 3.3, 0.2]); if (ar.kondTers && (u['x' + ar.kondTers] || 0) > EN.xlEnAz) l.push(['R', `k${ar.kondTers}:V+`, `k${ar.kondTers}:GND`, S.beklendi ? 2.5 : 60]);
    c = coz(l); const y = { vin: c.v('esp:VIN') - c.v('esp:GND') }; for (const [x] of XL) y[x] = c.v(x + ':IN+') - c.v(x + ':IN-'); const n1 = !!ar.k1Yapisik || (!S.k1cikik && c.v('r1:86') - c.v('r1:85') > SIS.cek), n2 = ar.k2Nc ? !(c.v('ks:B+') - c.v('ks:B-') > SIS.cek) : !!ar.k2Yapisik || c.v('ks:B+') - c.v('ks:B-') > SIS.cek;
    let a2 = akim; if (S.cikis && akim === null) { I = (S.kay.V - (c.v(g['+']) - c.v(g['-']))) / SIS.sinirR; if (I > S.kay.A) a2 = S.kay.A; }
    const ayni = a2 === akim && n1 === k1 && n2 === k2 && i > 1 && Object.keys(y).every((k) => Math.abs(y[k] - (u[k] ?? 0)) < 2e-3); u = y; k1 = n1; k2 = n2; akim = a2; if (ayni) break;
  }
  const led = (n) => !ar.ledYok?.includes(n) && (c.v('oc:IN' + n) - c.v('oc:G.IN' + n) - EN.opto.vf) / EN.opto.r > EN.opto.iAc; return { v: c.v, I: S.cikis ? (akim ?? Math.max(0, I)) : 0, cc: akim !== null, role1: k1, role2: k2, led1: led(1), led2: led(2) };
}
/** ESP32'nin gördüğü: kod/esp32 guc.cpp ile aynı anlam. acil: mantar basılı ya da F5 yok; bara: gerilim var */
export function ping(S) { if (!S.usb) return null; const c = sistemCoz(S); return { acil: !c.led1, bara: c.led2, aku: +((c.v('ak:AKU') - c.v('ak:GND')) * (SIS.r100 + SIS.r18) / SIS.r18).toFixed(1) }; }
/** arm: K2 çeker, 500 ms sonra bara sorulur, K1 çeker, 100 ms sonra K2 bırakır (guc.cpp onsarj_yurut). → { olay, sur1, tik: hangi röle tıkladı, k2Kaldi } */
export function arm(S) {
  const T = { ...S, sur1: 0, sur2: 0 }, tik = new Set(), bak = (c) => { if (c.role1) tik.add('K1'); if (c.role2) tik.add('K2'); return c; }, son = (olay, sur1 = 0) => { const c = sistemCoz({ ...T, sur1, sur2: 0 }); return { olay, sur1, tik: [...tik].sort(), k2Kaldi: c.role2, I: c.I }; };
  const b = sistemCoz(T), once = { K1: b.role1, K2: b.role2 }; if (!b.led1) return { ...son('acil_stop'), tik: [] }; delete T.bosal; const c1 = sistemCoz({ ...T, sur2: 1 }); bak(c1); for (const k of ['K1', 'K2']) if (once[k]) tik.delete(k); if (!c1.led2) return son('bara_yok'); bak(sistemCoz({ ...T, sur1: 1, sur2: 1 })); const c3 = sistemCoz({ ...T, sur1: 1 }); return c3.led2 ? son('devrede', 1) : son('bara_gitti');
}
const TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000, ohm200k: 200000, ohm2000k: 2000000 }, KISA = { ohm20k: 1000, ohm200k: 1000, ohm2000k: 1000 }, dugum = (h) => h.replace(/^olc:/, '');
/** Aletin göstereceği: { volt | mv | ohm, bip, ekran } (kadran adları modeller/multimetre.js'te) */
export function sistemOlc(S, p, q, kademe = S.kadran) {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (!kademe || kademe === 'kapali' || kademe === 'OFF') return bos; if (!p || !q || /prob:/.test(p + q)) return { ...bos, ekran: kademe === 'DCV20' ? '0.00' : '1', tek: true }; const a = dugum(p), b = dugum(q);
  if (kademe === 'DCV20') { const c = sistemCoz(S, [['R', a, b, EN.alet]]), v = c.v(a) - c.v(b), t = v.toFixed(2); return { ...bos, volt: v, ekran: Math.abs(v) >= 19.99 ? '1' : /^-0\.?0*$/.test(t) ? '0.00' : t }; }
  if (!TAVAN[kademe]) return { ...bos, ekran: '0' }; const { r, d } = ag(S), ar = S.ariza || {}; if (!S.k1cikik) r.push(['r1:30', ar.k1Yapisik ? 'r1:87' : 'r1:87a', m]); if (ar.k2Yapisik || ar.k2Nc) r.push(['ks:GIR', 'kr:kr', m]); /* elektriksiz rölelerin duran kontağı */ const R = esdeger(r, a, b) + OHM.prob;
  if (kademe === 'ohm2000') { const T = EN.diyotTest, kom = new Set([a, b]), hep = [...r, ...d]; for (let s = 0; s !== kom.size;) { s = kom.size; for (const [x, y] of hep) if (kom.has(x) || kom.has(y)) { kom.add(x); kom.add(y); } } const ic = (x) => kom.has(x[0]), c = coz([['E', a + '~', b, T.v, 1e-3], ['R', a + '~', a, T.r], ...r.filter(ic).map((x) => ['R', ...x]), ...d.filter(ic).map((x) => ['D', x[0], x[1], x[2], EN.rd])]), mv = Math.round((c.v(a) - c.v(b)) * 1000); return { ...bos, ohm: R, mv, ekran: mv >= 1999 ? '1' : String(Math.max(0, mv)) }; }
  const acik = R >= TAVAN[kademe], k = KISA[kademe]; return { ...bos, ohm: R, bip: kademe === 'ses' && R < BIP_ESIK, ekran: acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : k ? (R / k).toFixed(kademe === 'ohm2000k' ? 0 : kademe === 'ohm200k' ? 1 : 2) : String(Math.round(R)) };
}
const KART = { A: 'sağ kolun kartı (A)', B: 'sol kolun kartı (B)', C: 'kafanın kartı (C)' };
export const AD = {
  cv: (u) => `ÇEVRE kartının ${u.replace('-', '−')} vidası`, y19: (u) => `G19 yuvasının ${u === 'a' ? 'ÇEVRE' : 'arayüz'} yanı`, y22: (u) => `G22 yuvasının ${u === 'a' ? 'bara' : 'PC817'} yanı`, kf: (u) => `kaynak kablosunun ${u === '+' ? 'artı' : 'eksi'} yuvası`, ad: (u) => `akü fişinin ${u === '+' ? 'artı' : 'eksi'} yuvası`, kn: () => 'kafa klemensinin +12 V vidası', gr: () => 'göğüs regülatörünün IN+ ucu', kr: () => 'ön şarj direncinin K2 yanı',
  ...Object.fromEntries(['A', 'B', 'C'].flatMap((k) => [['x' + k, (u) => `${k} dönüştürücüsünün ${u.replace('-', '−')} vidası`], ['h' + k, (u) => `${k} hattı yuvasının ${u === 'a' ? 'bara' : 'kart'} yanı`], ['k' + k, (u) => `${KART[k]}, ${u.replace('-', '−')} vidası`]])), bS: (u) => `sağ sürücünün ${u.replace('-', '−')} vidası`, bL: (u) => `sol sürücünün ${u.replace('-', '−')} vidası`,
};
export const sistemEkle = (kimlik) => { ENERJI[kimlik] = sistemOlc; gucAdlari(kimlik); for (const [k, f] of Object.entries(AD)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = f; } };
