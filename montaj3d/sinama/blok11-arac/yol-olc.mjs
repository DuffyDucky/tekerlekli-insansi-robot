// Göğüs ve omuz bantlarının (montaj 13) yolları CAD ağından:  node sinama/blok11-arac/yol-olc.mjs [gs,gl,…]   Yalnız okur, ekrana yazar.
// Düz yol var mı · yandan gelirken en az kaç mm yukarıda olmalı · inişte neye, hangi aralıkta çarpıyor · çarpmamak için ön ve arka duvarın ne kadar açılması gerekiyor · yerinde sıfır pay
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), al = (p) => import(pathToFileURL(path.join(KOK, p)).href);
const { kaynaklariOku, agOku, ucgenler, sade } = await al('uret.mjs'), { izgara, carpan, kutusu } = await al('src/carpisma.js'), { onceTakilan } = await al('src/bolumler/parca-esle.js');
const k = kaynaklariOku(), A = agOku(), ag = (l) => ucgenler(A, l), bul = (re) => k.parts.filter((p) => re.test(p.ad)), sart = (a, m) => { if (!a) throw new Error(m); };
const no = (f) => +k.rehber.adimlar.find((a) => a.kod === f).no, F2 = onceTakilan({ sart, sade, ...k }, no('F2'));
// Ortadaki dikişin (x −6) vidaları F2, F3 ve F4'e bölünür, aynı ad: F2'nin parçaları addan ve yerden
const once = [...F2, ...k.parts.filter((p) => !F2.includes(p) && (/^(Govde (alt|uzatma|orta) bandi|Hoparlor|Kopuk ped \(hop)/.test(p.ad) || (/^(Isil gomme somun M3|Bindirme civatasi M3x6) \(govde (x0|y)/.test(p.ad) && p.bb[4] < 1000) || /^Isil gomme somun M3 \(govde y1005/.test(p.ad)))];
const ENG = (p) => { const u = ag([p]); return { ad: p.ad, t: u, bb: kutusu(u), get g() { return (this.iz ||= izgara(u)).g; } }; }, E = once.map(ENG);
console.log('önce takılan', E.length, '| gövde bandı', E.filter((e) => /^Govde (alt|uz|orta)/.test(e.ad)).length, '| omuz/boyun', E.filter((e) => /Rulman kapagi|Omuz yuvasi|S1 |Boyun/.test(e.ad)).map((e) => e.ad).join(', '));
export const PARCA = [['gs', /^Gogus bandi sag$/, [1, 0, 0]], ['gl', /^Gogus bandi sol$/, [-1, 0, 0]], ['tas', /^Gogus ekrani VESA tasiyici$/, [0, 0, 1]], ['ek', /^Gogus ekrani 11,6/, [0, 0, 1]], ['cs', /^Gogus ekrani cercevesi sag$/, [0, 0, 1]], ['cl', /^Gogus ekrani cercevesi sol$/, [0, 0, 1]], ['ms', /^Omuz bandi sag$/, [1, 0, 0]], ['ml', /^Omuz bandi sol$/, [-1, 0, 0]]];
const AG = Object.fromEntries(PARCA.map(([a, re]) => { const l = bul(re); sart(l.length === 1, a + ' ' + l.length); return [a, ENG({ ...l[0] })]; })); for (const a in AG) AG[a].ad = a;
const PAY = 0.05, YAN = [0, 1, 2].reduce((l) => l.flatMap((q) => [0, 1, -1].map((v) => [...q, v])), [[]]).slice(1);
const deger = (pi, d, l) => { for (const o of l) if (carpan(pi, d, [o]) && YAN.every((e) => carpan(pi, d.map((v, n) => v + e[n] * PAY), [o]))) return o.ad; return null; };
const hepsi = (pi, d, l) => l.filter((o) => deger(pi, d, [o])).map((o) => o.ad);
const aralik = (l) => l.reduce((r, v) => { const e = r.at(-1); if (e && Math.abs(e[1] - v) === 1) e[1] = v; else r.push([v, v]); return r; }, []).map((x) => x.join('–')).join(' ') || 'boş';
const parca = (t, sec) => { const o = []; for (let i = 0; i < t.length; i += 9) if (sec([(t[i] + t[i + 3] + t[i + 6]) / 3, (t[i + 1] + t[i + 4] + t[i + 7]) / 3, (t[i + 2] + t[i + 5] + t[i + 8]) / 3])) for (let j = 0; j < 9; j++) o.push(t[i + j]); return izgara(Float64Array.from(o)); };
const sec = process.argv[2]?.split(',');
if (process.argv[3] !== 'harita') PARCA.forEach(([a, , yon], n) => {
  if (sec && !sec.includes(a)) return; const l = [...E, ...PARCA.slice(0, n).map(([x]) => AG[x])], t = AG[a].t, pi = izgara(t), b = kutusu(t), yk = l.filter((o) => o.bb[1] < b[4] + 60 && o.bb[4] > b[1] - 5); console.log(`\n== ${a} kutu ${b.map((v) => v.toFixed(1))}, yakındaki engel ${yk.length}`); console.log('  yerinde değen:', hepsi(pi, [0, 0, 0], yk).join(', ') || 'yok', '| yalnız yüz yüze:', yk.filter((o) => carpan(pi, [0, 0, 0], [o])).map((o) => o.ad).join(', '));
  const duz = (ad, v, m) => { const c = {}; for (let q = 1; q <= m; q++) for (const o of hepsi(pi, v.map((x) => x * q), yk)) (c[o] ||= []).push(q); console.log(`  ${ad}:`, Object.entries(c).map(([o, q]) => `${o} ${aralik(q)}`).join(' | ') || 'boş'); };
  if (yon[0]) {
    const s = yon[0]; duz('düz yandan', yon, 60); let en = null; for (let h = 1; h <= 30; h++) { let c = null; for (let q = 200; q >= 0 && !c; q -= 2) c = deger(pi, [s * q, h, 0], yk); if (!c) { en = h; break; } if (h % 2 === 0) console.log(`    ${h} mm yukarıda yandan: ${c}`); } console.log('  yandan boş olan en az yükseklik:', en);
    duz('yukarıdan inerken', [0, 1, 0], en || 30);
    for (const [ad, f, e] of [['ön duvar', (m) => m[2] > 25, 2], ['arka duvar', (m) => m[2] < -25, -2], ['yan duvar', (m) => Math.abs(m[2]) <= 25 && s * m[0] > 60, 0]]) { const y = parca(t, f), r = []; for (let q = 1; q <= (en || 30); q++) { let ac = 0; for (; ac <= 14; ac += 0.25) { const d = [e ? s * 0.05 : s * ac, q + 0.05, e ? Math.sign(e) * ac : 0]; if (!carpan(y, d, yk)) break; } r.push(`${q}:${ac > 14 ? '>14' : ac}`); } console.log(`  inişte ${ad} dışa açılmalı (mm yukarıda:açılma):`, r.join(' ')); }
  } else for (const aci of a === 'ek' || a === 'tas' ? [0, 10, 14, 15, 20] : [0, 15]) { const r = aci * Math.PI / 180; duz(`önden, ${aci}° yukarıdan`, [0, Math.sin(r), Math.cos(r)], 60); }
});
// Harita: bant dışa dx, yukarı dy kadar kaydırılmış dururken boş mu ('.'), neye değiyor (harf). Ön ve arka yarı ayrı ayrı PAY kadar açılır: sıfır paylı yüz yüze değme sayılmaz.  node … gs,gl,ms,ml harita
if (process.argv[3] === 'harita') for (const [a, , yon] of PARCA) { if (!sec.includes(a)) continue; const n = PARCA.findIndex(([x]) => x === a), s = yon[0], l = [...E, ...PARCA.slice(0, n).map(([x]) => AG[x])], t = AG[a].t, b = kutusu(t), yk = l.filter((o) => o.bb[1] < b[4] + 60 && o.bb[4] > b[1] - 5), yy = [1, -1].map((z) => [z, parca(t, (m) => m[2] * z > 0)]), H = {}, harf = {};
  const bak = (dx, dy) => { for (const [z, y] of yy) { const c = carpan(y, [s * dx + (dx ? 0 : s * PAY), dy + PAY, z * PAY], yk); if (c) return c; } return null; }, X = [0, 1, 2, 3, 4, 6, 8, 10, 14, 20, 40, 80, 120, 160];
  console.log(`\n== harita ${a}: satır yukarı mm, sütun dışa ${X.join(' ')}`); for (let y = 28; y >= 0; y -= y > 20 ? 2 : 1) console.log(String(y).padStart(4), X.map((x) => { const c = bak(x, y); if (!c) return '.'; return harf[c] ||= 'ABCDEFGHIJKLMNOP'[Object.keys(harf).length]; }).join(' ')); console.log('  ', Object.entries(harf).map(([o, h]) => `${h}: ${o}`).join(' · ')); }
