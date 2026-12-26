// Panel çıkışlarının ve sonarların ölçümü (ders 10, 11): takılı teller + kartların iç devresi → ölçü aletinin ekranı. Saf mantık (three yok, DOM yok). Hiçbir ekran değeri elle yazılmaz.
// Ölçüm yeri: 'olc:<parça>:<uç>'   ua:<tel> / ub:<tel>: telin boştaki a / b ucu. Durum: a / b[tel]   duzen   + enerji.js alanları (yalnız göğüs regülatörünün ayarında kaynak açılır)
// S.ust: 1 → üst kat yerinde: PC817'nin G'si arayüz kartının GND'sinden (A06, G19, G18) yıldıza zaten iner
// S.ariza (yalnız sınama): { kopuk: ['tel:g16p'], kisa: [['a', 'b']], yuvaDolu: 1, ustYok: 1, jumperYok: 1, kart: kart-olcer.js arızası }
import { ENERJI, YER_ADI, OHM, BIP_ESIK, esdeger } from '../../devre.js';
import { tezgahCoz } from './enerji.js';
import { kartKur } from './kart-olcer.js';
import { gucAdlari } from './guc-olcer.js';

const m = 0.02, SON = { S: ['Q01', 'P39', 'X01.2'], O: ['Q02', 'P34', 'X01.3'], L: ['Q03', 'P35', 'X01.4'] };
/** Enerjisiz ağ: [a, b, Ω] */
export function panelKur(S) {
  const r = [], ar = S.ariza || {}, uc = (y, t) => S[y]?.[t] || `u${y}:${t}`;
  for (const t of Object.keys(S.gor || {})) if (S.gor[t] && !ar.kopuk?.includes('tel:' + t)) r.push([uc('a', t), uc('b', t), OHM.tel]);
  if (S.ders === 'sonarlar') { const k = kartKur('ky', { ariza: ar.kart }); for (const x of k.r) r.push([x[0], x[1], x[2]]); for (const [s, [q, p, x]] of Object.entries(SON)) r.push(['ars:5V' + s, `ky/${q}.1`, m], ['ars:E' + s, `ky/${q}.3`, m], ['ars:G' + s, `ky/${q}.4`, m], ['ars:' + p, 'ky/' + x, m]); }
  else {
    for (const [k, n] of [['yb', 5], ['ab', 4]]) for (let i = 1; i < n; i++) r.push([`${k}:S${i}`, `${k}:S${i + 1}`, m]);   // baranın köprü telleri
    r.push(['xc:IN-', 'xc:OUT-', m], ['rg:IN-', 'rg:OUT-', m] /* eksiler kartta ortak: VARSAYIM, derste ölçtürülmez */); for (const y of ['y5', 'y2']) if (ar.yuvaDolu) r.push([y + ':a', y + ':b', 0.02]);
    r.push(['oc:G.IN1', 'oc:G.IN2', m]); if (S.ust && !ar.ustYok) r.push(['oc:G.IN1', 'yb:S1', 0.3]);
  }
  for (const [a, b] of ar.kisa || []) r.push([a, b, 0.05]); return r;
}
/** Kaynağın gördüğü devre: ek, ölçü aletinin direnci */
export const panelCoz = (D, S, ek = []) => tezgahCoz(D, S, [...panelKur(S).map((x) => ['R', ...x]), ...ek]);
const dugum = (h) => h.replace(/^olc:/, ''), TAVAN = { ses: 2000, ohm200: 200, ohm2000: 2000, ohm20k: 20000 }, VOLT = { DCV20: [20, 2], DCV200: [200, 1] }, vir = (s) => String(s).replace('.', ',');
export const panelOlc = (D) => (S, p, q, kademe = S.kadran) => {
  const bos = { enerji: true, ohm: Infinity, bip: false, ekran: '' }; if (kademe === 'kapali' || kademe === 'OFF') return bos; const degdi = /^olc:prob:/.test(p || '') || /^olc:prob:/.test(q || ''), tek = !degdi && (!p || !q), a = degdi || tek ? 'x' : dugum(p), b = degdi || tek ? 'x' : dugum(q), ayni = a === b, V = VOLT[kademe];
  if (V) { const c = ayni ? null : panelCoz(D, S, [['R', a, b, 1e6]]), v = ayni ? 0 : c.v(a) - c.v(b), t = v.toFixed(V[1]); return { ...bos, volt: v, tek, ekran: Math.abs(v) >= V[0] * 0.9995 ? '1' : /^-0\.?0*$/.test(t) ? t.slice(1) : t, soz: `${vir(t)} V` }; }
  if (!TAVAN[kademe]) return { ...bos, ekran: '0', tek }; if (tek) return { ...bos, ekran: '1', tek, soz: 'ekran 1' };
  const R = (ayni ? 0 : esdeger(panelKur(S), a, b)) + OHM.prob, acik = R >= TAVAN[kademe], bip = kademe === 'ses' && R < BIP_ESIK, e = acik ? '1' : kademe === 'ohm200' ? R.toFixed(1) : kademe === 'ohm20k' ? (R / 1000).toFixed(2) : bip && R < 2 ? '0' : String(Math.round(R));
  return { ...bos, ohm: R, bip, ekran: e, soz: kademe === 'ses' ? (bip ? 'öttü' : 'ses yok') : acik ? 'ekran 1: yol yok' : kademe === 'ohm20k' ? `${vir(e)} kΩ` : `${vir(e)} Ω` };
};
const eksi = (u) => u.replace('-', '−'), YAN = { S: 'sağ', O: 'orta', L: 'sol' }, TEL = { g20p: 'kırmızı telin boş ucu', g20n: 'siyah telin boş ucu' };
const sonarTel = (u) => `${{ 1: 'sağ', 2: 'orta', 3: 'sol' }[u[1]]} sonarın ${{ v: '5 V', t: 'Trig', e: 'Echo', g: 'toprak' }[u[2]]} ucu`;
const AD = {
  rg: (u) => `regülatörün ${eksi(u)} pedi`, xc: (u) => `XL4016 C’nin ${eksi(u)} vidası`, dc: (u) => (/^(PAN|TILT)$/.test(u) ? `C kartının ${u} pini` : `C kartının ${u} vidası`), y5: (u) => `5 A yuvasının ${u === 'a' ? 'bara' : 'kart'} yanı`, y2: (u) => `2 A yuvasının ${u === 'a' ? 'bara' : 'modül'} yanı`, ua: (u) => TEL[u] || sonarTel(u), ub: (u) => TEL[u] || 'telin boş ucu',
  ars: (u) => (u[0] === 'P' ? `arayüz kartının ${u.slice(1)} pini` : `${YAN[u.at(-1)]} sonar başlığının ${u.startsWith('5V') ? '5V' : u[0] === 'G' ? 'GND' : 'S'} pini`), snS: (u) => `sağ sonarın ${u} pini`, snO: (u) => `orta sonarın ${u} pini`, snL: (u) => `sol sonarın ${u} pini`,
};
let yazildi = false;
export const panelEkle = (kimlik, D) => { const f = (ENERJI[kimlik] = panelOlc(D)); gucAdlari(kimlik); if (!yazildi) { yazildi = true; for (const [k, g] of Object.entries(AD)) { if (YER_ADI[k]) throw new Error(`${kimlik}: parça kimliği “${k}” başka derste kullanılıyor, yer adları karışır`); YER_ADI[k] = g; } } return f; };
