// Lale 3B montaj alıştırması üretimi:  node uret.mjs
// Kaydı ve CAD'i okur, adet / boy / ölçüyü denetler, sığma çizelgesini hesaplar, tek dosya index.html yazar. Uyuşmazlıkta DURUR (çıkış kodu 1).
// Üretim yolu kablaj3d/uret.mjs'den uyarlandı.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { MOTOR_CIVATA, KAPLIN, TEKER, BRAKET, M4 } from './src/duzeltme.js';
import { olculer } from './src/olcu.js';
import { engeller, cizelge, delikten } from './src/sigma.js';
import { hazirlikVeri } from './src/bolumler/hazirlik-veri.js';
import { iskeletVeri } from './src/bolumler/iskelet-veri.js';
import { plakaVeri } from './src/bolumler/alt-plaka-veri.js';
import { oburUcVeri } from './src/bolumler/obur-uc-veri.js';
import { altKatVeri } from './src/bolumler/alt-kat-veri.js';
import { gucKatiVeri } from './src/bolumler/guc-kati-veri.js';
import { elektronikKatiVeri } from './src/bolumler/elektronik-kati-veri.js';
import { omuzVeri } from './src/bolumler/omuz-veri.js';
import { boyunVeri } from './src/bolumler/boyun-veri.js';
import { etekVeri } from './src/bolumler/etek-veri.js';
import { govdeVeri } from './src/bolumler/govde-veri.js';
import { gogusVeri } from './src/bolumler/gogus-veri.js';
import { omuzEklemiVeri } from './src/bolumler/omuz-eklemi-veri.js';
import { dirsekElVeri } from './src/bolumler/dirsek-el-veri.js';
import { kolTakmaVeri } from './src/bolumler/kol-takma-veri.js';
import { onceTakilan } from './src/bolumler/parca-esle.js';
import { GOVDE } from './src/bolumler/govde-cad.js';

const KOK = path.dirname(fileURLToPath(import.meta.url)), ROBOT = process.env.LALE_ROBOT || path.dirname(KOK);
const NPM = process.env.LALE_NPM || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Araclar/lale-kablaj3d-npm';
const CAD = process.env.LALE_CAD || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Lale-film/kaynak/model';
const ONBELLEK = path.join(os.tmpdir(), 'lale-montaj3d');
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
export class Uyusmazlik extends Error {}
const sart = (k, m) => { if (!k) throw new Uyusmazlik(m); };
export const sade = (s) => s.replace(/[şŞıİğĞüÜöÖçÇâ]/g, (c) => ({ ş: 's', Ş: 'S', ı: 'i', İ: 'I', ğ: 'g', Ğ: 'G', ü: 'u', Ü: 'U', ö: 'o', Ö: 'O', ç: 'c', Ç: 'C', â: 'a' }[c])).replace(/[–—]/g, '-').trim();
export const kaynaklariOku = () => ({ rehber: json(path.join(ROBOT, 'rehber/veri/rehber-veri.json')), parts: json(path.join(CAD, 'parts.json')), etekYollar: json(path.join(ROBOT, 'montaj3d/referans/etek-yollar.json')) });

// ------------------------------------------------------------------------------------------------ 1. kayıt → adet, boy, yer
export function veriKur({ rehber, parts }) {
  const adim = (k) => { const a = rehber.adimlar.find((x) => x.kod === k); sart(a, `rehber: ${k} adımı yok`); return a; }, B2a = adim('B2a'), B2b = adim('B2b'), B2 = adim('B2');
  const ad = new Map(rehber.parcalar.map((p) => [p.id, sade(p.ad)])), sag = (l) => l.filter((id) => /arka sag/.test(ad.get(id) || '')).length;
  const birim = (a, liste, re) => { const l = a[liste].filter((x) => re.test(sade(x.kod))); sart(l.length === 1, `${a.kod}: ${re} için tek kayıt bekleniyordu (${l.length})`); sart(l[0].adet % 4 === 0 && l[0].adet === l[0].ids.length, `${a.kod} ${l[0].kod}: adet dörde bölünmüyor ya da kimlik sayısı tutmuyor`); const n = sag(l[0].ids); sart(n === l[0].adet / 4, `${a.kod} ${l[0].kod}: arka sağda ${n}, beklenen ${l[0].adet / 4}`); return { n, kod: l[0].kod }; };
  const k = { braket: birim(B2a, 'parcalar', /motor braketi/), m4: birim(B2a, 'baglantilar', /^M4x\d+ DIN 912/), pul: birim(B2a, 'baglantilar', /^M4 DIN 125/), somun: birim(B2a, 'baglantilar', /^M4 DIN 985/),
    motor: birim(B2b, 'parcalar', /^JGB37-520/), m3: birim(B2b, 'baglantilar', /^M3x\d+ DIN 912/), kaplin: birim(B2, 'parcalar', /altigen kaplin/), teker: birim(B2, 'parcalar', /Arazi tekerlegi/), tc: birim(B2, 'baglantilar', /^M4x\d+ DIN 912/), tcPul: birim(B2, 'baglantilar', /^M4 DIN 125/) };
  for (const [a, l, n] of [[B2a, 'baglantilar', 3], [B2b, 'baglantilar', 1], [B2, 'baglantilar', 2], [B2a, 'parcalar', 1], [B2b, 'parcalar', 1], [B2, 'parcalar', 2]]) sart(a[l].length === n, `${a.kod}.${l}: ${a[l].length} kalem var, simülasyon ${n} biliyor`);
  const adet = Object.fromEntries(Object.entries(k).map(([a, x]) => [a, x.n])), beklenen = { braket: 1, m4: 2, pul: 2, somun: 2, motor: 1, m3: 4, kaplin: 1, teker: 1, tc: 1, tcPul: 1 };
  for (const a in beklenen) sart(adet[a] === beklenen[a], `kayıtta ${a} adedi ${adet[a]}, simülasyon ${beklenen[a]} biliyor`);
  const boy = { m4: +/x(\d+)/.exec(k.m4.kod)[1], tc: +/x(\d+)/.exec(k.tc.kod)[1], m3kayit: +/x(\d+)/.exec(k.m3.kod)[1], braketDelik: 13 };
  sart(boy.m4 === boy.tc, 'braket ve teker cıvatası artık aynı boyda değil'); sart(boy.m3kayit === MOTOR_CIVATA.kayitBoy, `kayıttaki motor cıvatası M3x${boy.m3kayit}; duzeltme.js M3x${MOTOR_CIVATA.kayitBoy} biliyor`);
  sart(/alyan 3$/.test(B2a.alet) && /alyan 2,5$/.test(B2b.alet) && /alyan 3$/.test(B2.alet), 'kayıttaki alyan ölçüleri değişmiş');
  // CAD yerleri
  const bul = (n) => { const l = parts.filter((x) => x.ad === n); sart(l.length === 1, `CAD'de "${n}" ${l.length} tane`); return l[0].bb; };
  const yer = { braket: bul('Motor braketi L 37 mm (arka sag)'), motor: bul('Motor JGB37-520 (arka sag)'), kaplin: bul('Kaplin 12 mm altigen (arka sag)'), teker: bul('Teker 125 x 58 (arka sag)'), plaka: bul('Alt plaka'), m4: [-1, 1].map((s) => bul(`Civata M4x16 (braket arka sag ${s < 0 ? '-1' : '+1'})`)) };
  const O = olculer({ yer, boy }), ya = (a, b, m) => sart(Math.abs(a - b) < 0.06, `${m}: CAD ${a}, beklenen ${b}`);
  ya(yer.braket[3], BRAKET.x + BRAKET.t, 'braket dış yüzü'); ya(yer.kaplin[0], BRAKET.x + 3.5, 'kaplin başı (CAD)'); ya(yer.kaplin[3] - yer.kaplin[0], KAPLIN.boy, 'kaplin boyu'); ya(yer.kaplin[4] - yer.kaplin[1], KAPLIN.af, 'kaplin ağzı'); ya(yer.teker[0], yer.kaplin[3] - TEKER.yuva, 'teker iç yüzü (CAD)'); ya(yer.teker[3] - yer.teker[0], TEKER.en, 'teker eni');
  ya(yer.m4[0][4] - yer.m4[0][1], boy.m4 + M4.basH, 'M4 cıvata boyu'); ya(yer.m4[0][1], O.m4[1].basUst, 'M4 başı'); ya(yer.motor[3], BRAKET.x + 15, 'CAD mil ucu');
  return { adet, boy, yer, kayit: rehber.surum || '' };
}
/** Yeni bölümlerin verisi (kayıt ve CAD denetimiyle): { kimlik: veri } */
export function bolumVeri(k = kaynaklariOku()) { const a = { sart, sade, agOku, ...k }; const plaka = plakaVeri(a), obur = oburUcVeri(a, { veri: veriKur(k), plaka, onceki: oncekiler(k).l, ucgenler, onbellek: ONBELLEK }), alt = altKatVeri(a, { plaka, tahrik: obur }), guc = gucKatiVeri(a, { altKat: alt }), elk = elektronikKatiVeri(a, { gucKati: guc }), omuz = omuzVeri(a, { elektronikKati: elk, ucgenler }), boyun = boyunVeri(a, { omuz, ucgenler }), etek = etekVeri(a, { boyun, ucgenler }); let govde, gogus, omek, diel, kota; /* istenince ölçülür: öbür bölümlerin sınaması beklemesin, üretim hepsini ister */ return { hazirlik: hazirlikVeri(a), iskelet: iskeletVeri(a), 'alt-plaka': plaka, 'obur-uc': obur, 'alt-kat': alt, 'guc-kati': guc, 'elektronik-kati': elk, omuz, boyun, etek, get govde() { return (govde ||= govdeVeri(a, { etek, ucgenler })); }, get gogus() { return (gogus ||= gogusVeri(a, { govde: this.govde, ucgenler })); }, get 'omuz-eklemi'() { return (omek ||= omuzEklemiVeri(a, { gogus: this.gogus, ucgenler })); }, get 'dirsek-el'() { return (diel ||= dirsekElVeri(a, { ucgenler })); }, get 'kol-takma'() { return (kota ||= kolTakmaVeri(a, { omuzEklemi: this['omuz-eklemi'], dirsekEl: this['dirsek-el'], ucgenler })); } }; }
/** Bu işten önce takılmış parçalar (kayıttaki 1-5. adımlar) */
export const oncekiler = (k) => ({ l: onceTakilan({ sart, sade, ...k }, 6), eksik: [] });   // eşleşmeyen tek ad bile üretimi durdurur (parca-esle.js)
export function agOku() { const oku = (f, T) => { const b = fs.readFileSync(path.join(CAD, f)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }; return { V: oku('v.bin', Float32Array), N: oku('n.bin', Int16Array), I: oku('i.bin', Uint32Array) }; }
export function ucgenler({ V, I }, l) { const o = new Float64Array(l.reduce((a, q) => a + q.ni, 0) * 3); let k = 0; for (const q of l) for (let i = q.i0; i < q.i0 + q.ni; i++) for (let c = 0; c < 3; c++) o[k++] = V[(q.v0 + I[i]) * 3 + c]; return o; }

// ------------------------------------------------------------------------------------------------ 2. CAD ağı + sığma (önbellekli)
function kumele(vb, nb, ib, h) {      // ızgara kümeleme (kablaj3d/uret.mjs)
  const m = new Map(), es = [], v = [], n = [], say = [];
  for (let i = 0; i < vb.length / 3; i++) { const nx = nb[i * 3], ny = nb[i * 3 + 1], nz = nb[i * 3 + 2], a = [Math.abs(nx), Math.abs(ny), Math.abs(nz)], e = a.indexOf(Math.max(...a)), s = Math.round(vb[i * 3] / h) + ',' + Math.round(vb[i * 3 + 1] / h) + ',' + Math.round(vb[i * 3 + 2] / h) + ',' + e + ([nx, ny, nz][e] > 0); let j = m.get(s); if (j === undefined) { j = say.length; m.set(s, j); v.push(0, 0, 0); n.push(0, 0, 0); say.push(0); } for (let c = 0; c < 3; c++) { v[j * 3 + c] += vb[i * 3 + c]; n[j * 3 + c] += nb[i * 3 + c]; } say[j]++; es.push(j); }
  for (let j = 0; j < say.length; j++) for (let c = 0; c < 3; c++) v[j * 3 + c] /= say[j];
  const hc = new Map(); for (const [s, j] of m) { const k = s.split(',').slice(0, 3).join(); (hc.get(k) || hc.set(k, []).get(k)).push(j); }
  for (const l of hc.values()) for (let c = 0; c < 3; c++) { let t = 0, w = 0; for (const j of l) { t += v[j * 3 + c] * say[j]; w += say[j]; } for (const j of l) v[j * 3 + c] = t / w; }
  const poz = new Map(); let g = 0; for (const l of hc.values()) { for (const j of l) poz.set(j, g); g++; } const o = [], gor = new Set();
  for (let i = 0; i < ib.length; i += 3) { const a = es[ib[i]], b = es[ib[i + 1]], c = es[ib[i + 2]], A = poz.get(a), B = poz.get(b), C = poz.get(c); if (A === B || B === C || A === C) continue; const k = [A, B, C].sort((x, y) => x - y).join(); if (gor.has(k)) continue; gor.add(k); o.push(a, b, c); }
  return { vb: v, nb: n, ib: o };
}
function cadKur(k, veri) {
  const kaynak = ['v.bin', 'n.bin', 'i.bin', 'parts.json'].map((f) => fs.statSync(path.join(CAD, f))).map((s) => s.size + ':' + s.mtimeMs).join('|'), kod = ['src/sigma.js', 'src/geo.js', 'src/olcu.js', 'src/duzeltme.js', 'uret.mjs'].map((f) => zlib.crc32(fs.readFileSync(path.join(KOK, f)))).join(), imza = kaynak + kod + JSON.stringify(veri);
  fs.mkdirSync(ONBELLEK, { recursive: true }); const ob = path.join(ONBELLEK, 'cad.json'); if (fs.existsSync(ob)) { const o = json(ob); if (o.imza === imza) return o; }
  const A = agOku(), { l: once, eksik } = oncekiler(k); sart(!eksik.length, 'CAD’de karşılığı olmayan önceki parça: ' + eksik.slice(0, 4).join(', '));
  const teker = k.parts.find((q) => q.ad === 'Teker 125 x 58 (arka sag)'), O = olculer(veri), E = engeller(O, ucgenler(A, once), ucgenler(A, [teker]), veri.yer.teker[0]);
  console.log('sığma hesaplanıyor…'); const sigma = cizelge(O, E), delik = O.m3.map((_, i) => delikten(O, E, i));
  const parcalar = [], pos = [], nor = [], idx = []; let nv = 0, ni = 0;
  const ekle = (q, ka, h) => { let vb = [], nb = [], ib = []; for (let i = 0; i < q.nv; i++) { const a = (q.v0 + i) * 3; vb.push(A.V[a], A.V[a + 1], A.V[a + 2]); nb.push(A.N[a], A.N[a + 1], A.N[a + 2]); } for (let i = 0; i < q.ni; i++) ib.push(A.I[q.i0 + i]); if (h) ({ vb, nb, ib } = kumele(vb, nb, ib, h)); if (!ib.length) return;
    const bb = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < vb.length; i++) { const c = i % 3; bb[c] = Math.min(bb[c], vb[i]); bb[c + 3] = Math.max(bb[c + 3], vb[i]); } const n = vb.length / 3; sart(n < 65536, q.ad + ' çok büyük');
    parcalar.push({ ad: q.ad, k: ka, r: q.renk, v0: nv, nv: n, i0: ni, ni: ib.length, bb: bb.map((x) => +x.toFixed(1)) }); for (const x of vb) pos.push(Math.max(-32767, Math.min(32767, Math.round(x / (ka === 'mini' || ka === 'uzak' ? 0.05 : 0.02))))); for (let i = 0; i < nb.length; i += 3) { const u = Math.hypot(nb[i], nb[i + 1], nb[i + 2]) || 1; nor.push(...[0, 1, 2].map((c) => Math.round(nb[i + c] / u * 127)), 0); } for (const x of ib) idx.push(x); nv += n; ni += ib.length; };
  for (const q of once) { if (q.ad === 'Alt plaka') { ekle(q, 'plaka', 0); continue; } const uzak = q.bb[4] > 640, yakinda = q.bb[2] < -60 && q.bb[1] < 140; if (/^(Pul|Set vida|Cekic)/.test(q.ad) && !yakinda) continue; ekle(q, uzak || q.bb[4] > 600 ? 'uzak' : 'sase', /^(Civata|Vida|Cekic|Somun|Set vida|Pul)/.test(q.ad) ? 0.9 : /Kose|kose/.test(q.ad) ? 0.7 : uzak ? 1.5 : 0); }
  ekle(teker, 'teker', 0); { const q = k.parts.find((x) => x.ad === 'Aku on takozu'); sart(q, 'CAD’de akü takozu yok'); ekle(q, 'takoz', 0); }   // 2. bölümün parçası
  for (const q of k.parts) { const s = [0, 1, 2].map((c) => q.bb[c + 3] - q.bb[c]); if (Math.max(...s) > 60 && !/[Kk]ablo/.test(q.ad)) ekle(q, 'mini', 13); }
  const al = (T, d) => zlib.deflateRawSync(Buffer.from(new T(d).buffer), { level: 9 }).toString('base64'), o = { imza, olcek: 0.02, olcekMini: 0.05, parcalar, pos: al(Int16Array, pos), nor: al(Int8Array, nor), idx: al(Uint16Array, idx), nv, ni, sigma, delik };
  fs.writeFileSync(ob, JSON.stringify(o)); return o;
}

/** Gövde parçalarının CAD ağı (8. ve 9. bölüm): her parça kendi kutusunun ortasına göre, 0,01 mm adımla. src/modeller/cad-parca.js açar */
export function govdePaket(parts, A = agOku()) {
  const l = [], pos = [], nor = [], idx = []; let v0 = 0, i0 = 0; for (const [kod, g] of Object.entries(GOVDE)) { const q = parts.find((x) => x.ad === g.ad); sart(q, `CAD'de "${g.ad}" yok`); const c = [0, 1, 2].map((i) => (g.bb[i] + g.bb[i + 3]) / 2); sart(q.nv < 65536, g.ad + ' çok büyük');
    for (let i = 0; i < q.nv; i++) { const a = (q.v0 + i) * 3, u = Math.hypot(A.N[a], A.N[a + 1], A.N[a + 2]) || 1; for (let e = 0; e < 3; e++) { pos.push(Math.round((A.V[a + e] - c[e]) / 0.01)); nor.push(Math.round(A.N[a + e] / u * 127)); } nor.push(0); } for (let i = 0; i < q.ni; i++) idx.push(A.I[q.i0 + i]); l.push({ kod, v0, nv: q.nv, i0, ni: q.ni }); v0 += q.nv; i0 += q.ni; }
  sart(pos.every((x) => Math.abs(x) < 32767), 'gövde ağı sığmıyor'); const al = (T, d) => zlib.deflateRawSync(Buffer.from(new T(d).buffer), { level: 9 }).toString('base64'); return { parcalar: l, pos: al(Int16Array, pos), nor: al(Int8Array, nor), idx: al(Uint16Array, idx) };
}

// ------------------------------------------------------------------------------------------------ 3. paket
export function tamVeri() { const k = kaynaklariOku(), veri = veriKur(k), cad = cadKur(k, veri); return { veri: { ...veri, sigma: cad.sigma, delik: cad.delik, bolum: bolumVeri(k) }, cad, kaynak: k }; }
async function uret() {
  const { veri, cad, kaynak } = tamVeri(), { isDenetle } = await import('./src/durum.js'), hata = isDenetle(veri); sart(!hata.length, 'iş tanımı kayıtla uyuşmuyor:\n  ' + hata.join('\n  '));
  const esbuild = createRequire(path.join(NPM, 'package.json'))('esbuild');
  const paket = await esbuild.build({ entryPoints: [path.join(KOK, 'src/ana.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', nodePaths: [path.join(NPM, 'node_modules')], legalComments: 'none',
    plugins: [{ name: 'veri', setup(b) { b.onResolve({ filter: /^veri:/ }, (a) => ({ path: a.path, namespace: 'veri' })); b.onResolve({ filter: /^kablaj3d\// }, (a) => ({ path: path.join(ROBOT, a.path) })); b.onLoad({ filter: /.*/, namespace: 'veri' }, () => ({ contents: JSON.stringify(veri), loader: 'json' })); } }] });
  const js = paket.outputFiles[0].text.replace(/<\/script/g, '<\\/script'), css = (await esbuild.transform(fs.readFileSync(path.join(KOK, 'src/stil.css'), 'utf8'), { loader: 'css', minify: true, charset: 'utf8' })).code, { imza, sigma, delik, ...c } = cad; c.govde = govdePaket(kaynak.parts);
  const html = `<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lale: montaj alıştırması</title>
<link rel="icon" href="data:,"><style>${css}</style></head><body>
<script type="application/json" id="cad">${JSON.stringify(c)}</script>
<script>${js}</script></body></html>`;
  const cikti = process.env.LALE_CIKTI || path.join(KOK, 'index.html'); fs.writeFileSync(cikti, html); const mb = (n) => (n / 1048576).toFixed(2) + ' MB';
  console.log(`index.html ${mb(Buffer.byteLength(html))}  (kod ${mb(js.length)}, CAD ${mb(JSON.stringify(c).length)}: ${cad.parcalar.length} parça, ${cad.ni / 3} üçgen)`); console.log('kayıt: ' + JSON.stringify(veri.adet));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) uret().catch((e) => { console.error(e instanceof Uyusmazlik ? 'ÜRETİM DURDU: ' + e.message : e); process.exit(1); });
