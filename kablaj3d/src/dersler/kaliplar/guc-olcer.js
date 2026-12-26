// Güç katının enerjisiz ölçümü (ders 8, 9): takılı teller + anahtar, sigorta, röle, mantar, kartlar → ölçü aletinin ekranı. Saf mantık (three yok, DOM yok). Hiçbir ekran değeri elle yazılmaz.
// Ölçüm yeri: 'olc:<parça>:<uç>'. Durum: a / b[tel]   kol: 1 ON   mantar: 1 basılı   sig: { sy: 1 } (takılı sigorta)   p.kopru: girişleri birleştiren köprü takılı   p.diyot: 'dogru' | 'ters'
// S.ariza (yalnız sınama): { kopuk: ['tel:g02'], kisa: [['xr:+', 'sas:vida']], yapisik: 1 (anahtar OFF'ta da iletir), girisOrtak: 1, mantarTers: 1 (NO blok), roleTers: 1 (87 ile 87a yer değişmiş), akuTers: 1 }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { coz, EN } from './enerji.js';
import { kartKur } from './kart-olcer.js';

export const GUC = { aku: 13.2 /* LiFePO4, yarım dolu dolayı: VARSAYIM */, akuIc: 0.02, k1: 85 /* kardeş röle tablosu, tahmin */, k2: 400 /* öneri belgesi § 4 */, m: 0.02, led: EN.opto };
const AK = { 'K1-': 'A03.1', 'K2-': 'A05.1', GND: 'A06.2', AKU: 'G07.1' };
/** Bütün devre: r [a, b, Ω], d [anot, katot, vf, seri Ω], e [+, −, V, r] */
export function gucKur(S) {
  const r = [], d = [], e = [], ar = S.ariza || {}, m = GUC.m, parca = S.duzen === 'role' ? 'role' : 'hat';
  for (const t of new Set([...Object.keys(S.a || {}), ...Object.keys(S.b || {})])) { if (ar.kopuk?.includes('tel:' + t)) continue; const a = S.a[t], b = S.b?.[t]; if (a && b) r.push([a, b, OHM.tel]); }
  if (S.kol || ar.yapisik) r.push(['sw:GIRIS', 'sw:CIKIS', m]); for (const k of ['sy', 'cy']) if (S.sig?.[k]) r.push([k + ':a', k + ':b', 0.01]);
  const F = [1, 2, 3, 4, 5, 6]; if (S.p?.kopru === 'yer:girisler' || S.girisBir || ar.girisOrtak) for (const n of F.slice(1)) r.push(['sk:G.F1', 'sk:G.F' + n, m]); for (const n of F) if (S.sig?.['F' + n]) r.push(['sk:G.F' + n, 'sk:F' + n, 0.01]);
  for (const [k, n] of [['yb', 5], ['ab', 4]]) for (let i = 1; i < n; i++) r.push([`${k}:S${i}`, `${k}:S${i + 1}`, m]);   // baranın köprü telleri
  if (S.duzen === 'aku') e.push(ar.akuTers ? ['aku:-', 'aku:+', GUC.aku, GUC.akuIc] : ['aku:+', 'aku:-', GUC.aku, GUC.akuIc]);
  if (parca === 'role') {
    r.push(['r1:85', 'r1:86', GUC.k1], ['r1:30', ar.roleTers ? 'r1:87' : 'r1:87a', m], ['ks:B+', 'ks:B-', GUC.k2]); for (const n of [2, 3, 4]) r.push(['dm:1', 'dm:' + n, m]); if (!!S.mantar === !!ar.mantarTers) r.push(['mn:1', 'mn:2', m]);
    if (S.p?.diyotD || S.p?.diyotT) d.push(S.p.diyotD ? ['r1:85', 'r1:86', EN.vf['1N4007'], EN.rd] : ['r1:86', 'r1:85', EN.vf['1N4007'], EN.rd]); d.push(['dy:A', 'dy:K', EN.vf['1N4007'], EN.rd]);
    for (const n of [1, 2]) { d.push(['oc:IN' + n, 'oc:G.IN' + n, EN.opto.vf, EN.opto.r]); r.push(['oc:G.IN' + n, 'oc:G.V' + n, m]); } r.push(['oc:G.IN1', 'oc:G.IN2', m]);
    const k = kartKur('ky', {}), f = (x) => 'ak/' + x; for (const x of k.r) r.push([f(x[0]), f(x[1]), x[2]]); for (const x of k.d) d.push([f(x[0]), f(x[1]), x[2], EN.rd]); for (const [u, p] of Object.entries(AK)) r.push(['ak:' + u, f('ky/' + p), m]);
  }
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); return { r, d, e };
}
const dugum = (h) => h.replace(/^olc:/, ''), TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000 };
export function gucOlc(S, p, q, kademe = S.kadran) {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''), tek = !degdi && (!p || !q), a = degdi || tek ? 'x' : dugum(p), b = degdi || tek ? 'x' : dugum(q), ayni = a === b, K = ayni ? { r: [], d: [], e: [] } : gucKur(S);
  const ag = (ek) => { const kom = new Set([a, b]), hep = [...K.r, ...K.d, ...K.e]; for (let s = 0; s !== kom.size;) { s = kom.size; for (const [x, y] of hep) if (kom.has(x) || kom.has(y)) { kom.add(x); kom.add(y); } } const ic = (x) => kom.has(x[0]); return coz([...ek, ...K.r.filter(ic).map((x) => ['R', ...x]), ...K.d.filter(ic).map((x) => ['D', ...x]), ...K.e.filter(ic).map((x) => ['E', ...x])]); };
  if (kademe === 'DCV20') { const c = ayni ? null : ag([['R', a, b, EN.alet]]), v = ayni ? 0 : c.v(a) - c.v(b), t = v.toFixed(2); return { ...bos, volt: v, tek, ekran: Math.abs(v) >= 19.99 ? '1' : /^-0\.?0*$/.test(t) ? '0.00' : t, soz: `${t.replace('.', ',')} V` }; }
  if (!TAVAN[kademe]) return { ...bos, ekran: '0', tek }; if (tek) return { ...bos, ekran: '1', tek, soz: 'ekran 1' };
  if (kademe === 'ohm2000') { const T = EN.diyotTest, c = ayni ? null : ag([['E', a + '~', b, T.v, 1e-3], ['R', a + '~', a, T.r]]), mv = ayni ? 0 : Math.round((c.v(a) - c.v(b)) * 1000), R = (ayni ? 0 : esdeger(K.r, a, b)) + OHM.prob; const dr = K.d.length && R > 1999; return { ...bos, ohm: R, mv, ekran: dr ? (mv >= 1999 ? '1' : String(Math.max(0, mv))) : R >= 1999 ? '1' : String(Math.round(R)), soz: dr || R >= 1999 ? (mv >= 1999 ? 'ekran 1: geçmiyor' : `${mv} mV`) : `${Math.round(R)} Ω` }; }
  const R = (ayni ? 0 : esdeger(K.r, a, b)) + OHM.prob, acik = R >= TAVAN[kademe], bip = kademe === 'ses' && R < BIP_ESIK; return { ...bos, ohm: R, bip, ekran: acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : bip && R < 2 ? '0' : String(Math.round(R)), soz: kademe === 'ses' ? (bip ? 'öttü' : 'ses yok') : acik ? 'ekran 1: yol yok' : `${Math.round(R)} Ω` };
}
const AD = {
  xr: (u) => `robot fişinin ${u === '+' ? 'artı' : 'eksi'} metali`, xa: (u) => `akü fişinin ${u === '+' ? 'artı' : 'eksi'} metali`, sy: (u) => `ana sigorta yuvasının ${u === 'a' ? 'fiş' : 'anahtar'} yanı`, cy: (u) => `şarj sigortası yuvasının ${u === 'a' ? 'anahtar' : 'panel'} yanı`, sw: (u) => `anahtarın ${u === 'GIRIS' ? 'GİRİŞ' : 'ÇIKIŞ'} saplaması`,
  sk: (u) => (u.startsWith('G.') ? `${u.slice(2)}’in giriş dili` : `${u}’in çıkış dili`).replace(/F(3|4)’in/, 'F$1’ün').replace(/F6’in/, 'F6’nın'), yb: (u) => `yıldız barasının ${u.slice(1)} numaralı saplaması`, ab: (u) => `anahtarlı baranın ${u.slice(1)} numaralı saplaması`, pn: (u) => `şarj girişinin ${u === '+' ? 'artı' : 'eksi'} metali`, sas: () => 'şase vidası', aku: (u) => `akünün ${u === '+' ? 'artı' : 'eksi'} kutbu`,
  r1: (u) => `rölenin ${u} ucu`, ks: (u) => ({ GIR: 'ön şarj kartının giriş ucu', CIK: 'ön şarj kartının çıkış ucu', 'B+': 'ön şarj kartının bobin + ucu', 'B-': 'ön şarj kartının bobin − ucu' })[u], mn: (u) => `mantarın ${u} numaralı vidası`, dm: (u) => `düğüm kartının ${u} numaralı ucu`, ak: (u) => ({ 'K1-': 'arayüz kartının K1− ucu', 'K2-': 'arayüz kartının K2− ucu', GND: 'arayüz kartının GND ucu', AKU: 'arayüz kartının akü ölçümü ucu' })[u], oc: (u) => `PC817’nin ${u.replace(/^G\..*/, 'G')} ağzı`, dy: (u) => (u === 'K' ? 'diyodun çizgili bacağı' : 'diyodun çizgisiz bacağı'),
};
let yazildi = false;
export const gucEkle = (kimlik) => { ENERJI[kimlik] = gucOlc; gucAdlari(kimlik); };
/** Güç parçalarının okunur adları; başka ölçerli dersler de (panel-olcer.js) bunu çağırır */
export const gucAdlari = (kimlik) => { if (yazildi) return; yazildi = true; for (const [k, f] of Object.entries(AD)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = f; } };
