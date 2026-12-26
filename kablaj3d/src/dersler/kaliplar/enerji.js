// Enerjili tezgâh devresi: kaynak → dönüştürücü (ya da optokuplör) → ölçü aleti. Saf mantık (three yok, DOM yok). Ekrandaki hiçbir gerilim elle yazılmaz.
// Durum alanları: cikis: 1 (kaynağın çıkışı açık)   kay: { V, A }   kis: { arti, eksi } = 'xlA:IN+' … ya da null   ayar[kart]: trimpotun verdiği gerilim   artik[kart]: çıkış kapanınca kondansatörde kalan (yalnız ekran canlandırması)
//   prob: { kirmizi, siyah } = 'olc:<düğüm>'   u33: 'esp:3V3' (47 kΩ'un beslendiği pin; yoksa boşta)   ariza (yalnız sınama): { kisa: [[a, b]], direnc33, ledYok: 1 | [kanal], ayarOlu: { kart: volt }, diyotTers: [parça], diyotKisa: [parça], diyotTur: { parça: tür }, bcSira: 'CBE' (soldan sağa gerçek bacaklar) }
import { ENERJI, YER_ADI } from '../../devre.js';
export const EN = {
  kablo: 0.02, alet: 1e6 /* DT-830 sınıfı ölçerin DCV giriş direnci: 1 MΩ (yaygın değer) */, sizinti: 1e10 /* hiçbir yere bağlı olmayan uç 0 gösterir */,
  xlBos: 1200 /* yüksüz kartın çektiği ≈ 10 mA: VARSAYIM */, xlTers: 0.5 /* ters girişte tek kısıt kaynağın akım sınırı: VARSAYIM */, xlOrtak: 0.02, xlEnAz: 6 /* XL4016 bunun altında çalışmaz sayılır: VARSAYIM */, xlFark: 1.2 /* giriş, çıkıştan en az bu kadar büyük olmalı: VARSAYIM */, xlCikis: 5000,
  opto: { vf: 3.1, r: 3000, iAc: 5e-4, doyma: 0.15, rc: 3000 } /* BG § 1.4: 1,2 + 1,9 V ve 3 kΩ; çıkışta 0,15 V + 3 kΩ */, r33: 47000, u33: 3.3,
  diyotTest: { v: 2.8, r: 2200 } /* DT-830 diyot kademesi: boşta ≈ 2,8 V, ≈ 1 mA (BG § 1.5) */,
  vf: { '1N4007': 0.56, '1N5819': 0.146, BC: 0.638, BE: 0.651 }, rd: 24,       // ≈ 1 mA'de 0,58 / 0,17 / 0,65 / 0,67 V: BG § 1.5 aralıklarının içinde
};
/** Düğüm gerilimleri. öge: ['R', a, b, ohm] | ['E', artı, eksi, volt, iç direnç] | ['I', a, b, amper] (a'dan b'ye) | ['D', anot, katot, vf, r]. Dönen: { v(düğüm), diyotAkim[] } */
export function coz(l) {
  const ad = [...new Set(l.flatMap((x) => [x[1], x[2]]))], no = new Map(ad.map((x, i) => [x, i])), n = ad.length, acik = l.map(() => false); let v = [];
  for (let tur = 0; tur < 40; tur++) {
    const M = Array.from({ length: n }, (_, i) => { const s = new Float64Array(n + 1); s[i] = 1 / EN.sizinti; return s; });
    const g = (a, b, y) => { M[a][a] += y; M[b][b] += y; M[a][b] -= y; M[b][a] -= y; }, akim = (a, b, i) => { M[a][n] -= i; M[b][n] += i; };
    l.forEach((x, k) => { const a = no.get(x[1]), b = no.get(x[2]); if (a === b) return; if (x[0] === 'R') g(a, b, 1 / x[3]); else if (x[0] === 'I') akim(a, b, x[3]); else if (x[0] === 'E') { g(a, b, 1 / x[4]); akim(b, a, x[3] / x[4]); } else if (acik[k]) { g(a, b, 1 / x[4]); akim(b, a, x[3] / x[4]); } });
    for (let c = 0; c < n; c++) { let m = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[m][c])) m = r; [M[c], M[m]] = [M[m], M[c]]; for (let r = 0; r < n; r++) if (r !== c && M[r][c]) { const f = M[r][c] / M[c][c]; for (let q = c; q <= n; q++) M[r][q] -= f * M[c][q]; } }
    v = M.map((s, i) => s[n] / s[i]); let degisti = false; l.forEach((x, k) => { if (x[0] !== 'D') return; const u = v[no.get(x[1])] - v[no.get(x[2])], y = u > x[3]; if (y !== acik[k]) { acik[k] = y; degisti = true; } }); if (!degisti) break;
  }
  return { v: (d) => (no.has(d) ? v[no.get(d)] : 0) };
}
const dugum = (h) => h && h.replace(/^olc:/, '');
/** Tezgâhın ögeleri. D: { parcalar: { xlA: { model }, pc: { model }, d1: { model: 'diyot', tur }, t1: { model: 'bc337' } } } */
function kur(D, S, uGiris, kaynakI, opto) {
  const l = [], ar = S.ariza || {}, K = S.kis || {}, u = (p) => (uGiris[p] ?? 0);
  if (S.cikis && K.arti && K.eksi) l.push(kaynakI !== null ? ['I', K.eksi, K.arti, kaynakI] : ['E', K.arti, K.eksi, S.kay.V, EN.kablo]);
  for (const [p, o] of Object.entries(D.parcalar)) {
    const q = (x) => p + ':' + x;
    if (/^xl4016/.test(o.model)) {
      const v = u(p), ayar = ar.ayarOlu?.[p] ?? S.ayar?.[p] ?? 0; l.push(['R', q('IN-'), q('OUT-'), EN.xlOrtak], ['R', q('IN+'), q('IN-'), v < -0.05 ? EN.xlTers : EN.xlBos], ['R', q('OUT+'), q('OUT-'), EN.xlCikis]);
      if (v > EN.xlEnAz) l.push(['E', q('OUT+'), q('OUT-'), Math.min(ayar, v - EN.xlFark), 0.03]); else if (S.artik?.[p] > 0.004) l.push(['E', q('OUT+'), q('OUT-'), S.artik[p], 1]);
    }
    if (o.model === 'gogus-regulatoru') {      // yükselten + düşüren: çıkış girişten bağımsız. Eksiler ortak (VARSAYIM)
      const v = u(p); l.push(['R', q('IN-'), q('OUT-'), EN.xlOrtak], ['R', q('IN+'), q('IN-'), v < -0.05 ? EN.xlTers : EN.xlBos], ['R', q('OUT+'), q('OUT-'), EN.xlCikis]); if (v > 4) l.push(['E', q('OUT+'), q('OUT-'), ar.ayarOlu?.[p] ?? S.ayar?.[p] ?? 0, 0.03]); else if (S.artik?.[p] > 0.004) l.push(['E', q('OUT+'), q('OUT-'), S.artik[p], 1]);
    }
    if (o.model === 'pc817-modulu') for (const n of [1, 2]) { l.push(['D', q('IN' + n), q('G.IN' + n), EN.opto.vf, EN.opto.r], ['R', q('G.IN' + n), q('G.V' + n), 0.02]); if (opto[p + n]) l.push(['D', q('V' + n), q('G.V' + n), EN.opto.doyma, EN.opto.rc]); }
    if (o.model === 'pc817-modulu' && S.u33) { const e = S.u33Kanal || 1, v33 = { 'esp:3V3': EN.u33, 'esp:VIN': 5 }[S.u33] ?? 0; l.push(['E', p + ':u33', q('G.V' + e), v33, 0.2], ['R', p + ':u33', q('V' + e), ar.direnc33 || EN.r33]); }
    if (o.model === 'diyot') { const t = ar.diyotTers?.includes(p); l.push(ar.diyotKisa?.includes(p) ? ['R', q('A'), q('K'), 0.3] : ['D', q(t ? 'K' : 'A'), q(t ? 'A' : 'K'), EN.vf[ar.diyotTur?.[p] || o.tur], EN.rd]); }
    if (o.model === 'bc337') { const s = ar.bcSira || 'CBE', y = (x) => q('CBE'[s.indexOf(x)]); l.push(['D', y('B'), y('C'), EN.vf.BC, EN.rd], ['D', y('B'), y('E'), EN.vf.BE, EN.rd]); }
  }
  for (const [a, b] of ar.kisa || []) l.push(['R', a, b, 0.05]); return l;
}
/** Çözüm: { v(düğüm), I (kaynağın verdiği akım), kaynak: { V, A, isik }, led: { pc1 … }, giris: { xlA: V } } */
export function tezgahCoz(D, S, ek = []) {
  const K = S.kis || {}, bagli = !!(S.cikis && K.arti && K.eksi); let u = {}, opto = {}, akim = null, c = null, I = 0;
  for (let i = 0; i < 24; i++) {
    c = coz([...kur(D, S, u, akim, opto), ...ek]); const y = {}, o = {}; for (const [p, x] of Object.entries(D.parcalar)) { if (/^xl4016|^gogus-reg/.test(x.model)) y[p] = c.v(p + ':IN+') - c.v(p + ':IN-'); if (x.model === 'pc817-modulu') for (const n of [1, 2]) o[p + n] = !(S.ariza?.ledYok === 1 || S.ariza?.ledYok?.includes?.(n)) && (c.v(`${p}:IN${n}`) - c.v(`${p}:G.IN${n}`) - EN.opto.vf) / EN.opto.r > EN.opto.iAc; }
    let a2 = akim; if (bagli && akim === null) { I = (S.kay.V - (c.v(K.arti) - c.v(K.eksi))) / EN.kablo; if (I > S.kay.A) a2 = S.kay.A; }
    const ayni = a2 === akim && Object.keys(y).every((k) => Math.abs(y[k] - (u[k] ?? 0)) < 1e-6) && Object.keys(o).every((k) => o[k] === !!opto[k]); u = y; opto = o; akim = a2; if (ayni) break;
  }
  const cc = akim !== null; if (cc) I = akim;
  return { v: c.v, I, cc, giris: u, led: opto, kaynak: S.cikis ? { V: bagli ? Math.max(0, cc ? c.v(K.arti) - c.v(K.eksi) : S.kay.V) : S.kay.V, A: bagli ? Math.max(0, I) : 0, isik: cc ? 'CC' : 'CV' } : { V: S.kay.V, A: S.kay.A, isik: null } };
}
const VOLT = { DCV200m: [0.2, (v) => (v * 1000).toFixed(1)], DCV2000m: [2, (v) => String(Math.round(v * 1000))], DCV20: [20, (v) => v.toFixed(2)], DCV200: [200, (v) => v.toFixed(1)], DCV1000: [1000, (v) => String(Math.round(v))] };
/** Aletin göstereceği (devre.js olc() bunu çağırır): { volt | mv, bip, ekran, enerji: true, tek } */
export const enerjiOlc = (D) => (S, p, q, kademe) => {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''), tek = !degdi && (!p || !q), V = VOLT[kademe];
  if (V) { const v = degdi || tek ? 0 : (() => { const a = dugum(p), b = dugum(q), c = tezgahCoz(D, S, [['R', a, b, EN.alet]]); return c.v(a) - c.v(b); })(), e = Math.abs(v) >= V[0] * 0.9995 ? (v < 0 ? '-1' : '1') : V[1](v); return { ...bos, volt: v, ekran: /^-0\.?0*$/.test(e) ? e.slice(1) : e, tek }; }
  if (!/^ohm|^ses$/.test(kademe)) return { ...bos, ekran: '0', tek };
  if (tek) return { ...bos, ekran: '1', tek }; if (kademe !== 'ohm2000') return { ...bos, bilinmiyor: true }; /* diyot simgesi bu alette Ω 2000’de (KADRAN 198°). “ses” ve öbür Ω kademelerinde diyotun ne yazdıracağı bilinmiyor: uydurulmaz, ders oraya götürmez. */ const a = degdi ? 'x' : dugum(p), b = degdi ? 'y' : dugum(q), T = EN.diyotTest, c = tezgahCoz(D, S, [['E', a + '~', b, T.v, 1e-3], ['R', a + '~', a, T.r], ...(degdi ? [['R', a, b, 0.2]] : [])]), v = a === b ? 0 : c.v(a) - c.v(b), mv = Math.round(v * 1000);
  return { ...bos, mv, ekran: mv >= 1999 ? '1' : String(Math.max(0, mv)) };
};
/** Bir ayar (volt) için kartın çıkışında okunacak değer: kabul bandı da ekrandaki sayıyla aynı yerden */
export const enerjiEkle = (kimlik, D) => { ENERJI[kimlik] = enerjiOlc(D); for (const [p, o] of Object.entries(D.parcalar)) if (o.yerde) { if (YER_ADI[p]) throw new Error(`${kimlik}: parça kimliği “${p}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[p] = (u) => `${o.yerde} ${o.ucAd?.[u] || u.replace(/^G\..*/, 'G').replace('-', '−') + ' ucu'}`; } };
