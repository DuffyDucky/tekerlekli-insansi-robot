// İskelet bölümünün kaydı: adet, boy ve yer rehber-veri.json ile CAD'den okunur; bölümün bildiğiyle uyuşmazsa üretim durur (uret.mjs).
import { iskeletSigma } from './iskelet-sigma.js';
import { TABAN, UST, KOSELER, CIVATALAR, ARALAR, ARA_Z, RAY_X, UZUN, ARA, TRAVERS, DIREK_UST, YANLAR, yanS, M6BOY, GC } from './iskelet-olcu.js';
/** a: { sart, sade, rehber, parts } */
export function okuyucu({ sart, sade, rehber, parts }) {
  const ad = new Map(rehber.parcalar.map((p) => [p.id, sade(p.ad)])), adim = (k) => { const x = rehber.adimlar.find((y) => y.kod === k); sart(x, `rehber: ${k} adımı yok`); return x; };
  const kalem = (k, liste, re, n) => { const l = adim(k)[liste].filter((x) => re.test(sade(x.kod))); sart(l.length >= 1, `${k}: ${re} kaydı yok`); const t = l.reduce((s, x) => s + x.adet, 0); sart(t === n, `${k} ${re}: kayıtta ${t}, bölüm ${n} biliyor`); sart(l.every((x) => x.ids.length === x.adet), `${k} ${re}: kimlik sayısı adetle tutmuyor`); return { n: t, kod: l[0].kod, adlar: l.flatMap((x) => x.ids.map((i) => ad.get(i))) }; };
  const cad = (n) => { const l = parts.filter((x) => x.ad === n); sart(l.length === 1, `CAD'de "${n}" ${l.length} tane`); return l[0].bb; }, tane = (k, liste, n) => sart(adim(k)[liste].length === n, `${k}.${liste}: ${adim(k)[liste].length} kalem var, bölüm ${n} biliyor`);
  const ya = (a, b, m, pay = 0.06) => sart(Math.abs(a - b) < pay, `${m}: CAD ${a}, beklenen ${b}`), kutu = (bb, b, m, pay) => b.forEach((v, i) => ya(bb[i], v, m + ' ' + 'xyzXYZ'[i], pay)), orta = (bb) => [0, 1, 2].map((c) => (bb[c] + bb[c + 3]) / 2);
  return { ad, adim, kalem, cad, tane, ya, kutu, orta };
}
export function iskeletVeri(a) {
  const { sart } = a, { adim, kalem, cad, tane, kutu, ya, orta } = okuyucu(a), k = {
    uzun: kalem('A1', 'parcalar', /500 mm$/, 2), ara: kalem('A1', 'parcalar', /190 mm$/, 3), gizli: kalem('A1', 'parcalar', /Ic kose/, 8), set: kalem('A1', 'baglantilar', /set vida$/, 16),
    direk: kalem('A2', 'parcalar', /^Sigma 40x40/, 1), genisA2: kalem('A2', 'parcalar', /genis kose/, 2), pulA2: kalem('A2', 'baglantilar', /pul$/, 4), m6A2: kalem('A2', 'baglantilar', /^M6x\d+ DIN 912/, 4), somunA2: kalem('A2', 'baglantilar', /cekic somun/, 4),
    travers: kalem('A3', 'parcalar', /^Sigma 40x40/, 1), genisA3: kalem('A3', 'parcalar', /genis kose/, 2), pulA3: kalem('A3', 'baglantilar', /pul$/, 4), m6A3: kalem('A3', 'baglantilar', /^M6x\d+ DIN 912/, 4), somunA3: kalem('A3', 'baglantilar', /cekic somun/, 4) };
  tane('A1', 'baglantilar', 1); tane('A2', 'parcalar', 2); tane('A2', 'baglantilar', 3); tane('A3', 'parcalar', 2); tane('A3', 'baglantilar', 3);
  sart(/alyan 3$/.test(adim('A1').alet) && /alyan 5$/.test(adim('A2').alet) && /alyan 5$/.test(adim('A3').alet), 'kayıttaki iskelet alyanları değişmiş (3, 5, 5)');
  sart(k.uzun.kod.includes('500 mm') && k.ara.kod.includes('190 mm') && k.direk.kod.includes('1115.5 mm') && k.travers.kod.includes('200 mm'), 'profil boyları değişmiş'); sart(+/M6x(\d+)/.exec(k.m6A2.kod)[1] === M6BOY && +/M6x(\d+)/.exec(k.m6A3.kod)[1] === M6BOY, 'geniş köşe cıvatası artık M6×16 değil');
  for (const y of YANLAR) { const s = yanS(y); kutu(cad(`Sase uzun rayi ${y}`), [s * RAY_X - 20, TABAN, -UZUN / 2, s * RAY_X + 20, UST, UZUN / 2], `uzun ray ${y}`); } for (const r of ARALAR) kutu(cad(`Sase ara rayi ${r}`), [-ARA / 2, TABAN, ARA_Z[r] - 20, ARA / 2, UST, ARA_Z[r] + 20], `ara ray ${r}`);
  kutu(cad('Govde diregi'), [-20, UST, -20, 20, DIREK_UST, 20], 'direk'); kutu(cad('Omuz traversi'), [-TRAVERS / 2, DIREK_UST, -20, TRAVERS / 2, DIREK_UST + 40, 20], 'travers');
  for (const q of KOSELER) { const n = `Ic kose baglanti kanal 10 (Sase ${q.yan} ${q.ray} ${q.yuz} yuz)`, o = orta(cad(n)); sart(k.gizli.adlar.includes(n), `kayıtta yok: ${n}`); sart(Math.sign(o[0]) === yanS(q.yan) && Math.sign(o[2] - ARA_Z[q.ray]) === (q.yuz === 'on' ? 1 : -1), `gizli köşe yeri: ${n}`); }
  for (const c of CIVATALAR) { const n = `Civata M6x16 (Direk-${c.bol === 'direk' ? 'ray' : 'travers'} ${c.yan}, ayak ${c.ayak})`, o = orta(cad(n)), e = c.ayak === 'A' ? 0 : 1; sart([...k.m6A2.adlar, ...k.m6A3.adlar].includes(n), `kayıtta yok: ${n}`); ya(o[e], c.p[e], n); ya(o[2], 0, n + ' z'); }
  return { kayit: a.rehber.surum || '', adet: Object.fromEntries(Object.entries(k).map(([x, y]) => [x, y.n])), boy: { uzun: 500, ara: 190, direk: DIREK_UST - UST, travers: 200, m6: M6BOY, setKayit: /^M(\d+)x(\d+)/.exec(k.set.kod).slice(1).map(Number) }, sigma: iskeletSigma(), gc: GC };
}
