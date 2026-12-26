// İskelette alyan sığıyor mu: set vidası (alyan 4, kanalın içinden) ve geniş köşe cıvataları (alyan 5). Yöntem ../sigma.js (süpürülen kol ↔ ağ). Saf hesap, üretimde koşar.
import { topla, kutuAg, prizmaX } from '../geo.js';
import { alyanSigar } from '../sigma.js';
import { PROFIL, GENIS, M6, SETVIDA, GIZLI_VIDA, ALYAN_EK } from '../duzeltme-iskelet.js';
import { TABAN, UST, RAY_X, UZUN, ARA, TRAVERS, DIREK_UST, ARALAR, ARA_Z, SETLER, CIVATALAR, YANLAR, genisYer, GC } from './iskelet-olcu.js';
/** Kanallı kesitin dış çizgisi (gerçek ölçülerle, köşe yuvarlağı yok): [a, b] çiftleri, saat yönünün tersine */
export function kesitCizgi() { const h = PROFIL.dis / 2, a = PROFIL.agiz / 2, i = PROFIL.ic / 2, d = PROFIL.dudak, t = PROFIL.taban, k = PROFIL.dikSon, e = i - (t - k), ust = [[h, h], [a, h], [a, h - d], [i, h - d], [i, h - k], [e, h - t], [-e, h - t], [-i, h - k], [-i, h - d], [-a, h - d], [-a, h]]; return [0, 1, 2, 3].flatMap((n) => ust.map(([x, y]) => [[x, y], [-y, x], [-x, -y], [y, -x]][n])); }
/** Profil ağı: eksen 'x' | 'y' | 'z', c: orta nokta */
export function profilAg(eksen, c, boy) {
  const K = kesitCizgi(), o = [], n = (p, w) => (eksen === 'z' ? [c[0] + p[0], c[1] + p[1], c[2] + w] : eksen === 'x' ? [c[0] + w, c[1] + p[1], c[2] + p[0]] : [c[0] + p[0], c[1] + w, c[2] + p[1]]);
  K.forEach((p, i) => { const q = K[(i + 1) % K.length], a = n(p, -boy / 2), b = n(q, -boy / 2), d = n(q, boy / 2), e = n(p, boy / 2); o.push(...a, ...b, ...d, ...a, ...d, ...e); }); return new Float64Array(o);
}
/** Geniş köşe: iki ayak kutu, iki yan duvar üçgen */
function genisAg(bol, yan) {
  const g = genisYer(bol, yan), [x, y] = g.p, s = g.s, k = g.dik, w = GENIS.W / 2, kutu = (a, b, c, d) => kutuAg(Math.min(x + s * a, x + s * b), Math.max(x + s * a, x + s * b), Math.min(y + k * c, y + k * d), Math.max(y + k * c, y + k * d), -w, w), duvar = [];
  for (const z of [-w, -w + GENIS.duvar, w - GENIS.duvar, w]) duvar.push(x, y, z, x + s * GENIS.A, y, z, x, y + k * GENIS.A, z); return topla(kutu(0, GENIS.A, 0, GENIS.T), kutu(0, GENIS.T, 0, GENIS.A), new Float64Array(duvar));
}
const eksen = (d) => (d[0] ? 0 : 1);
/** Cıvata başı: eksen boyunca kutuya yakın silindir (12 kenar) */
function basAg(c) { const r = M6.basR, b = GENIS.T + M6.pulH, h = M6.basH, e = eksen(c.d), t = prizmaX(b, b + h, 0, 0, r, 16), o = new Float64Array(t.length); for (let i = 0; i < t.length; i += 3) { const u = t[i], v = t[i + 1], w = t[i + 2]; o[i] = c.p[0] + (e === 0 ? c.d[0] * u : v); o[i + 1] = c.p[1] + (e === 0 ? v : c.d[1] * u); o[i + 2] = w; } return o; }
/** Set vidasının üstü yüzden bu kadar içeride (sıkılıyken): ucu kanalın dibinde */
export const SET_UST = PROFIL.taban - GIZLI_VIDA.boy;
export function iskeletSigma() {
  const y = TABAN + PROFIL.dis / 2, cer = topla(...YANLAR.map((q, i) => profilAg('z', [i ? -RAY_X : RAY_X, y, 0], UZUN)), ...ARALAR.map((r) => profilAg('x', [0, y, ARA_Z[r]], ARA))), masa = kutuAg(-600, 600, TABAN - 40, TABAN, -600, 600), son = {};
  for (const s of SETLER) son['set:' + s.no] = alyanSigar({ p: s.p.map((v, i) => v - s.d[i] * SET_UST), d: s.d, yuva: SETVIDA[GIZLI_VIDA.d].yuva }, ALYAN_EK[4], topla(cer, masa));
  const direk = profilAg('y', [0, (UST + DIREK_UST) / 2, 0], DIREK_UST - UST), trv = profilAg('x', [0, DIREK_UST + 20, 0], TRAVERS);
  for (const c of CIVATALAR) { const b = GENIS.T + M6.pulH + M6.basH, ag = topla(c.bol === 'direk' ? topla(cer, masa) : trv, direk, ...YANLAR.map((q) => genisAg(c.bol, q)), ...CIVATALAR.filter((q) => q !== c && q.bol === c.bol).map(basAg)); son[c.ad] = alyanSigar({ p: c.p.map((v, i) => v + c.d[i] * b), d: c.d, yuva: M6.yuva }, ALYAN_EK[5], ag); }
  return son;
}
export { GC };
