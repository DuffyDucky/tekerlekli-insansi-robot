// Ders 14 ve 15'in üretim denetimi: gucDenetle'nin eşi. Farkı: tel ucu sökülebilir (null), hazır kablonun bir ucu derste hiç takılmayabilir (tel.disarida), tünelden geçen ucun ara durağı vardır (tel.ara), sigorta yalnız izin verilen yerde takılıdır.
import { AdimMotoru } from '../../motor.js';
import { olc } from '../../devre.js';
import { kalipDenetle } from './denetle.js';

const icinde = ([a, b], v) => v >= a && v <= b;
/** Ölçüm sonucu beklentiye uyuyor mu */
export const uyar = (bk, q) => (bk.mv ? icinde(bk.mv, q.mv) : bk.volt ? icinde(bk.volt, q.volt) : bk.ohm ? icinde(bk.ohm, q.ohm) : bk.ekran !== undefined ? q.ekran === bk.ekran : q.bip === bk.bip);
export function govdeDenetle(A, veri, { ilk, sahne, sinir, sigorta = () => false, HER }) {
  const elle = new Map(), hata = [], tel = (k) => veri.teller.find((x) => x.kimlik === k), kay = (t, y) => [...t[y], ...(t.ara || [])]; for (const a of A) for (const b of a.bekle) if (b.tur === 'bagla') { const [y, k] = b.nesne.split(':'); elle.set(k, { ...elle.get(k), [y]: 1 }); }
  hata.push(...kalipDenetle(A, { ...veri, teller: veri.teller.filter((t) => elle.has(t.kimlik)).map((t) => ({ ...t, a: elle.get(t.kimlik).a ? kay(t, 'a') : [], b: elle.get(t.kimlik).b ? kay(t, 'b') : [] })) }, { D: { teller: {}, tasinir: {} } }));
  const mt = new AdimMotoru({ ADIMLAR: A, ILK: ilk, kural: { uc: /^$/ }, surum: 1 }, { teller: [] }); let hareket = 0;
  A.forEach((a, i) => a.bekle.forEach((b, j) => {
    const l = a.bekle.map((_, x) => x).slice(0, j), S = mt.durum(i, [...l, j]), o = a.bekle[j - 1]; if (!(a.gezdir && o && o.nesne === b.nesne && b.tur === 'olc' && !b.gorus && !o.gorus)) hareket++; const yb = {};
    for (const y of ['a', 'b']) for (const [k, h] of Object.entries(S[y])) { if (!h) continue; const t = tel(k); if (!t) { hata.push(`${a.id}: tel yok: ${k}`); continue; } if (!kay(t, y).includes(h)) hata.push(`${a.id}: ${y}:${k} → ${h}, kayıtta ${t[y].join(' / ')}`); const u = veri.uclar.find((x) => x.id === h); if (!u) { hata.push(`${a.id}: uç yok: ${h}`); continue; } if (yb[h] && !['saplama', 'yol'].includes(u.tur)) hata.push(`${a.id}: ${h} ucunda iki tel`); yb[h] = 1; if (S.gor[k] && !sahne.duzenler?.[S.duzen]?.includes(u.parca) && !u.id.startsWith('tn:')) hata.push(`${a.id}: ${k} telinin ucu ${h}, ama ${u.parca} bu düzende görünmüyor`); }
    if (HER) hata.push(...HER(S, a.id)); for (const [k, v] of Object.entries(S.sig || {})) if (v && !sigorta(k, a.id)) hata.push(`${a.id}: ${k} sigortası takılı`);
    for (const bk of [b.beklenen, j === a.bekle.length - 1 && a.beklenen].filter(Boolean)) { const q = olc(S, S.prob.kirmizi, S.prob.siyah); if (!uyar(bk, q)) hata.push(`${a.id}: beklenen ${JSON.stringify(bk)}, model ${q.ekran}`); }
  }));
  const S = mt.durum(A.length, []); for (const t of veri.teller) for (const y of ['a', 'b']) if (!t.disarida?.includes(y) && !S[y][t.kimlik] && !t.gecici) hata.push(`${t.ad}: ${y} ucu ders sonunda boşta`);
  for (const t of veri.teller) { const q = sahne.teller3[t.kimlik]; if (!q || q.renk !== t.renk || q.r !== t.r) hata.push(`${t.kimlik}: sahnedeki tel rengi ya da kalınlığı kayıtla uyuşmuyor`); }
  if (hareket > sinir) hata.push(`el hareketi ${hareket}, sınır ${sinir}`); return { hata, hareket, S };
}
