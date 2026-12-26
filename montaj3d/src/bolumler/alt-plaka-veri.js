// Alt plaka bölümünün kaydı: adet, boy, yer rehber-veri.json + CAD'den; delikler CAD ağından sayılır. Uyuşmazsa üretim durur (uret.mjs).
import { topla, kutuAg } from '../geo.js';
import { alyanSigar } from '../sigma.js';
import { okuyucu } from './iskelet-veri.js';
import { ALYAN, M3 } from '../duzeltme.js';
import { PLAKA, KARTLAR, BURCLAR, TAKOZ, M6LAR, M6, M6BOY, M3BOY, M3TAKOZ, RAY_DIS, YUKSEK, tur } from './alt-plaka-olcu.js';

export { YUKSEK };
/** Plakanın alt yüzündeki (y) kapalı kenar çizgileri → delikler. Ortak kenarı olmayan üçgen kenarları çevreyi verir */
export function delikBul({ V, I }, q, y) {
  const e = new Map(), k = (i) => V[(q.v0 + i) * 3].toFixed(2) + ',' + V[(q.v0 + i) * 3 + 2].toFixed(2);
  for (let i = q.i0; i < q.i0 + q.ni; i += 3) { const t = [I[i], I[i + 1], I[i + 2]]; if (!t.every((j) => Math.abs(V[(q.v0 + j) * 3 + 1] - y) < 0.01)) continue; const s = t.map(k); for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const t2 = s[b] + '|' + s[a]; if (e.has(t2)) e.delete(t2); else e.set(s[a] + '|' + s[b], 1); } }
  const n = new Map([...e.keys()].map((x) => x.split('|'))), L = []; while (n.size) { let [a] = n.keys(); const l = []; while (n.has(a)) { l.push(a.split(',').map(Number)); const b = n.get(a); n.delete(a); a = b; } L.push(l); }
  const r = (v) => +v.toFixed(2); return L.map((l) => { const x = l.map((a) => a[0]), z = l.map((a) => a[1]), a = Math.min(...x), b = Math.max(...x), c = Math.min(...z), d = Math.max(...z); return { x: r((a + b) / 2), z: r((c + d) / 2), w: r(b - a), h: r(d - c) }; }).sort((a, b) => b.w - a.w || a.z - b.z || a.x - b.x);
}
export function plakaVeri(a) {
  const { sart } = a, { kalem, cad, tane, kutu, ya, orta } = okuyucu(a), ag = a.agOku(), plaka = a.parts.find((q) => q.ad === 'Alt plaka'); tane('B1a', 'parcalar', 3); tane('B1a', 'baglantilar', 3); tane('B1', 'parcalar', 0); tane('B1', 'baglantilar', 2);
  const k = { plaka: kalem('B1a', 'parcalar', /^Alt plaka 346 x 500 x 3/, 1), takoz: kalem('B1a', 'parcalar', /takozu/, 1), burc: kalem('B1a', 'parcalar', /^M3x8 naylon burc/, 20), gomme: kalem('B1a', 'baglantilar', /gomme somun/, 2), m38: kalem('B1a', 'baglantilar', new RegExp(`^M3x${M3TAKOZ} DIN 912`), 2), m36: kalem('B1a', 'baglantilar', new RegExp(`^M3x${M3BOY} DIN 912`), 20), m6: kalem('B1', 'baglantilar', new RegExp(`^M6x${M6BOY} DIN 912`), 14), somun: kalem('B1', 'baglantilar', /cekic somun/, 14) };
  kutu(cad('Alt plaka'), [-PLAKA.en / 2, PLAKA.alt, -PLAKA.boy / 2, PLAKA.en / 2, PLAKA.ust, PLAKA.boy / 2], 'alt plaka'); kutu(cad('Aku on takozu'), [TAKOZ.kutu[0], TAKOZ.y[0], TAKOZ.kutu[1], TAKOZ.kutu[2], TAKOZ.y[1], TAKOZ.kutu[3]], 'akü takozu');
  const delik = delikBul(ag, plaka, PLAKA.alt), ust = delikBul(ag, plaka, PLAKA.ust); sart(delik.length === ust.length, 'plakanın iki yüzünde delik sayısı farklı'); const cevre = delik.shift(); sart(Math.abs(cevre.w - PLAKA.en) < 0.05 && Math.abs(cevre.h - PLAKA.boy) < 0.05, 'plaka çevresi bulunamadı'); sart(delik.every(tur), 'türü bilinmeyen delik'); const say = (t) => delik.filter((d) => tur(d) === t).length; for (const [t, n] of [['m6', 14], ['on', 4], ['kart', 20], ['takoz', 2], ['braket', 8], ['kayis', 4]]) sart(say(t) === n, `delik ${t}: CAD'de ${say(t)}, bölüm ${n} biliyor`);
  const var_ = (t, x, z, m) => sart(delik.some((d) => tur(d) === t && Math.hypot(d.x - x, d.z - z) < 0.06), `${m}: (${x}, ${z}) yerinde ${t} deliği yok`);
  for (const b of BURCLAR) var_('kart', b.x, b.z, 'burç ' + b.no); for (const x of TAKOZ.x) var_('takoz', x, TAKOZ.z, 'takoz'); for (const c of M6LAR) var_('m6', c.x, c.z, 'M6 ' + c.no);
  for (const b of BURCLAR) { const l = [0, 1, 2, 3].map((i) => orta(cad(`Burc M3x8 naylon burc (${KARTLAR[b.kart].cad} ${i})`))); sart(l.some((o) => Math.hypot(o[0] - b.x, o[2] - b.z) < 0.1), `burç yeri: ${KARTLAR[b.kart].ad}`); }
  const c6 = a.parts.filter((q) => /^Civata M6x14 \(plaka, /.test(q.ad)).map((q) => orta(q.bb)); sart(c6.length === 14 && M6LAR.every((m) => c6.some((o) => Math.hypot(o[0] - m.x, o[2] - m.z) < 0.1)), 'M6×14 yerleri CAD ile tutmuyor'); for (const x of TAKOZ.x) { const o = orta(cad(`Civata M3x8 (takoz x ${x < 0 ? '-60' : '+60'})`)); ya(o[0], x, 'takoz cıvatası'); ya(o[2], TAKOZ.z, 'takoz cıvatası z'); }
  // alyan: plaka altta açık, komşu başlar + masa (robot yan yatık, ray YUKSEK mm havada)
  const bas = (x, z, r, h) => kutuAg(x - r, x + r, PLAKA.alt - h, PLAKA.alt, z - r, z + r), masa = kutuAg(-RAY_DIS - YUKSEK - 40, -RAY_DIS - YUKSEK, -300, 900, -700, 700), sigma = {}, m3 = [...BURCLAR.map((b) => [b.x, b.z]), ...TAKOZ.x.map((x) => [x, TAKOZ.z])];
  for (const m of M6LAR) sigma['m6:' + m.no] = alyanSigar({ p: [m.x, PLAKA.alt - M6.basH, m.z], d: [0, -1, 0], yuva: M6.yuva }, ALYAN[5], topla(masa, ...M6LAR.filter((q) => q !== m).map((q) => bas(q.x, q.z, M6.basR, M6.basH)), ...m3.map(([x, z]) => bas(x, z, M3.basR, M3.basH))));
  TAKOZ.x.forEach((x, i) => { sigma['tv:' + i] = alyanSigar({ p: [x, PLAKA.alt - M3.basH, TAKOZ.z], d: [0, -1, 0], yuva: M3.yuva }, ALYAN[2.5], topla(...m3.filter(([a, b]) => a !== x || b !== TAKOZ.z).map(([a, b]) => bas(a, b, M3.basR, M3.basH)))); });
  return { kayit: a.rehber.surum || '', adet: Object.fromEntries(Object.entries(k).map(([x, y]) => [x, y.n])), delik, sigma, yuksek: YUKSEK };
}
