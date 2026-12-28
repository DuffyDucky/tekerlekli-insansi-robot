// Gövde ve göğüs kablolarının ölçümü (ders 14, 15): takılı teller + dersin iç bağlantıları → ölçü aletinin ekranı. Saf mantık (three yok, DOM yok). Hiçbir ekran değeri elle yazılmaz.
// SAHNE.ag(S) → { r: [[a, b, Ω]], d: [[anot, katot, vf, seri Ω]], e: [[+, −, V, iç Ω]] }: parçaların iç yolu. Takılı teller buradan eklenir.
// SAHNE.yuk(S) → true: göğüs regülatörünün çıkışında 24 Ω direnç var. S.ariza (yalnız sınama): { kopuk: ['tel:g21p'], kisa: [[a, b]], + dersin kendi arızaları }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { EN, tezgahCoz } from './enerji.js';
import { gucAdlari } from './guc-olcer.js';
import './panel-olcer.js';

export const YUK = { ohm: 24, verim: 0.8 /* regülatörün verimi: VARSAYIM, yalnız kaynağın akım göstergesini etkiler */ };
/** Bütün ağ: takılı teller + dersin iç bağlantıları */
export function govdeKur(D, S) {
  const ar = S.ariza || {}, o = D.ag?.(S) || {}, r = [...(o.r || [])], uc = (y, t) => S[y]?.[t] || `u${y}:${t}`;
  for (const t of Object.keys(S.gor || {})) if (S.gor[t] && !ar.kopuk?.includes('tel:' + t)) r.push([uc('a', t), uc('b', t), OHM.tel]);
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); if (D.yuk?.(S)) r.push(['rg:OUT+', 'rg:OUT-', YUK.ohm]); return { r, d: o.d || [], e: o.e || [] };
}
export function govdeCoz(D, S, ek = []) {
  const K = govdeKur(D, S), l = [...K.r.map((x) => ['R', ...x]), ...K.d.map((x) => ['D', ...x]), ...K.e.map((x) => ['E', ...x]), ...ek];
  if (D.yuk?.(S) && S.cikis && S.kis?.arti && S.kis?.eksi && S.kay.V > 4) { const v = S.ayar.rg; l.push(['I', 'rg:IN+', 'rg:IN-', v * v / YUK.ohm / (YUK.verim * S.kay.V)]); } return tezgahCoz(D, S, l);
}
const dugum = (h) => h.replace(/^olc:/, ''), TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000 }, VOLT = { DCV20: [20, 2], DCV200: [200, 1] }, vir = (s) => String(s).replace('.', ',');
export const govdeOlc = (D) => (S, p, q, kademe = S.kadran) => {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''), tek = !degdi && (!p || !q), a = degdi || tek ? 'x' : dugum(p), b = degdi || tek ? 'x' : dugum(q), ayni = a === b, V = VOLT[kademe];
  if (V) { const c = ayni ? null : govdeCoz(D, S, [['R', a, b, EN.alet]]), v = ayni ? 0 : c.v(a) - c.v(b), t = v.toFixed(V[1]); return { ...bos, volt: v, tek, ekran: Math.abs(v) >= V[0] * 0.9995 ? '1' : /^-0\.?0*$/.test(t) ? t.slice(1) : t, soz: `${vir(t)} V` }; }
  if (!TAVAN[kademe]) return { ...bos, ekran: '0', tek }; if (tek) return { ...bos, ekran: '1', tek, soz: 'ekran 1' }; const K = govdeKur(D, S);
  if (kademe === 'ohm2000') {      // diyot kademesi: alet küçük bir akım verir, üstünde kalan gerilimi mV yazar. Yalnız iki uca bağlı parçalar çözülür
    const T = EN.diyotTest, mv = ayni ? 0 : Math.round(((c) => c.v(a) - c.v(b))(govdeCoz(D, { ...S, cikis: 0 }, [['E', a + '~', b, T.v, 1e-3], ['R', a + '~', a, T.r]])) * 1000), acik = mv >= 1999; return { ...bos, mv, ekran: acik ? '1' : String(Math.max(0, mv)), soz: acik ? 'ekran 1: geçmiyor' : `${Math.max(0, mv)} mV` };
  }
  const R = (ayni ? 0 : esdeger(K.r, a, b)) + OHM.prob, acik = R >= TAVAN[kademe], bip = kademe === 'ses' && R < BIP_ESIK, e = acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : kademe === 'ohm20k' ? (R / 1000).toFixed(2) : bip && R < 2 ? '0' : String(Math.round(R));
  return { ...bos, ohm: R, bip, ekran: e, soz: kademe === 'ses' ? (bip ? 'öttü' : 'ses yok') : acik ? 'ekran 1: yol yok' : `${vir(e)} Ω` };
};
const YENI = {};      // ua / ub: ders 14 ve 15'in telleri; öbür derslerin adı eski tabloda kalır
let yazildi = false;
/** ad: { parça: (uç) => okunur ad }   telAd: { tel: boş ucunun adı } */
export const govdeEkle = (kimlik, D, ad = {}, telAd = {}) => {
  const f = (ENERJI[kimlik] = govdeOlc(D)); gucAdlari(kimlik); Object.assign(YENI, telAd);
  if (!yazildi) { yazildi = true; for (const y of ['ua', 'ub']) { const eski = YER_ADI[y]; YER_ADI[y] = (u) => YENI[u] || eski?.(u) || 'telin boş ucu'; } }
  for (const [k, g] of Object.entries(ad)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = g; } return f;
};
