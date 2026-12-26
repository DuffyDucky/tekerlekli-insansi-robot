// node sinama/vitrin-ders2.mjs: ikinci dersin modelleri. Uç adları ve yönleri, arayüz kartı ↔ yuzler.json, bara ↔ CAD, hareketler gerçekten geometriyi değiştiriyor mu.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = path.dirname(path.dirname(fileURLToPath(import.meta.url))), ROBOT = path.dirname(KOK), NPM = process.env.LALE_NPM || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Araclar/lale-kablaj3d-npm', CAD = process.env.LALE_CAD || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Lale-film/kaynak/model/parts.json';
const esbuild = createRequire(path.join(NPM, 'package.json'))('esbuild'), ctx = () => new Proxy({}, { get: (h, k) => (k in h ? h[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (h, k, v) => ((h[k] = v), true) });
globalThis.document = { createElement: () => { const c = ctx(); return { width: 1, height: 1, getContext: () => c }; } };
const s = (p) => JSON.stringify(path.join(KOK, p)), cikti = path.join(os.tmpdir(), `vitrin-ders2-${process.pid}.mjs`);
await esbuild.build({ stdin: { contents: `export { MODELLER } from ${s('src/modeller/dizin.js')}; export { ucAdi, UCLAR } from ${s('src/modeller/arayuz-karti.js')}; export * as THREE from 'three';`, resolveDir: KOK }, bundle: true, format: 'esm', outfile: cikti, nodePaths: [path.join(NPM, 'node_modules')], logLevel: 'error' });
const { MODELLER, THREE, UCLAR } = await import(pathToFileURL(cikti)); fs.unlinkSync(cikti);
let iyi = 0, kotu = 0; const de = (k, ad) => { if (k) iyi++; else { kotu++; console.log('HATA', ad); } }, yap = (k, o) => MODELLER[k].yap(null, null, o || {}), yakin = (a, b, e = 0.05) => Math.abs(a - b) <= e;
const yon = (m, ad, y) => { const u = m.uclar[ad]; de(u, `${ad} ucu yok`); if (u) de(u.yon.dot(new THREE.Vector3(...y)) > 0.99, `${ad} yönü ${u.yon.toArray()}`); };
const ASAGI = [0, -1, 0], ONE = [0, 0, -1], ARKA = [0, 0, 1];

// sözleşme
const Y = { pabuc: { halka: ASAGI, tel: ARKA }, 'pabuc-pensesi': { 'agiz:sari': ASAGI, 'agiz:mavi': ASAGI, 'agiz:kirmizi': ASAGI }, 'somun-takimi': { alt: ASAGI, somun: ASAGI }, anahtar8: { agiz: ASAGI, halka: ASAGI }, tel12: { uc: ONE, tel: ARKA }, 'y-ek': { 'disi:1': ONE, 'disi:2': ONE, kuyruk: ARKA }, 'makaron-kapak': { uc: ONE, agiz: ARKA }, bts7960: Object.fromEntries(['RPWM', 'LPWM', 'R_EN', 'L_EN', 'R_IS', 'L_IS', 'VCC', 'GND'].map((a) => [a, ASAGI])) };
for (const [k, u] of Object.entries(Y)) { const m = yap(k); for (const [a, y] of Object.entries(u)) yon(m, a, y); }
for (const [k, l] of Object.entries({ 'somun-takimi': ['duzPul', 'yayliPul', 'somun'], bara: ['etiket'] })) for (const a of l) de(yap(k).oynar[a]?.isObject3D, `${k} oynar.${a}`);
for (const [k, f] of [['pabuc', 'sik'], ['pabuc-pensesi', 'cene'], ['tel12', 'soy'], ['makaron-kapak', 'daralt'], ['somun-takimi', 'sik']]) {
  const m = yap(k), iz = () => { m.grup.updateMatrixWorld(true); let t = 0; m.grup.traverse((a) => { if (a.isMesh) { let g = true; for (let p = a; p; p = p.parent) g &&= p.visible; if (g) { const p = a.geometry.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i += 7) { v.fromBufferAttribute(p, i).applyMatrix4(a.matrixWorld); t += v.x * v.x + 2 * v.y * v.y + 3 * v.z; } } } }); return t; };
  de(typeof m[f] === 'function', `${k}.${f} yok`); m[f](0); const a = iz(); m[f](1); const b = iz(); m[f](0); de(Math.abs(a - b) > 1, `${k}.${f} görünümü değiştirmiyor`); de(Math.abs(iz() - a) < 1e-3 * Math.abs(a) + 1e-3, `${k}.${f} geri dönmüyor`);
}
// bara ↔ CAD: saplama ekseni ve sırası (önden bakınca soldan sağa = −X'ten +X'e), köprü yığını
const P = JSON.parse(fs.readFileSync(CAD, 'utf8')), parca = Array.isArray(P) ? P : Object.values(P)[0];
for (const [tur, ad, cad, n] of [['anahtarli', 'anahtarli', /^Bara tutucusu anahtarli/, 4], ['yildiz', 'yildiz', /^Bara tutucusu yildiz/, 5]]) {
  const m = yap('bara', { tur }), t = parca.find((p) => cad.test(p.ad)).bb, o = [0, 1, 2].map((i) => (t[i] + t[i + 3]) / 2); let once = -1e9;
  for (let i = 1; i <= n; i++) { const c = parca.find((p) => p.ad === `Bara civatasi M5x25 DIN 933 (${ad} ${i})`).bb, u = m.uclar['S' + i], k = i === 1 || i === n ? 1 : 2; yon(m, 'S' + i, ASAGI); de(yakin(u.konum.x + o[0], (c[0] + c[3]) / 2) && yakin(u.konum.z + o[2], (c[2] + c[5]) / 2), `${tur} S${i} ekseni CAD'den farklı`); de(yakin(u.tepe.y + o[1], c[4]), `${tur} S${i} tepesi`); de(yakin(u.konum.y + o[1], t[4] + k), `${tur} S${i} yığın yüksekliği`); de(u.konum.x > once, 'sıra'); once = u.konum.x; }
  de(Object.keys(m.uclar).length === n, `${tur} saplama sayısı`);
}
// arayüz kartı ↔ yuzler.json: bütün düğümler ve kart yazıları
{ const y = JSON.parse(fs.readFileSync(path.join(ROBOT, 'kablaj/kaynak/yuzler.json'), 'utf8')).parcalar.find((p) => p.parca === 'Arayüz kartı'), m = yap('arayuz-karti'), say = (l) => l.sort().join('|'); de(Object.keys(m.uclar).length === y.uclar.length, `arayüz uç sayısı ${Object.keys(m.uclar).length} ≠ ${y.uclar.length}`); de(say(UCLAR.map((u) => u[0])) === say(y.uclar.map((u) => u.dugum.split(' · ').slice(1).join(' · '))), 'arayüz düğüm adları');
  const kenar = { sol: [(u) => u.konum.x < -20, 'z'], sag: [(u) => u.konum.x > 25, 'z'], ust: [(u) => u.konum.z < -15, 'x'], alt: [(u) => u.konum.z > 15, 'x'] }; for (const [k, [f, e]] of Object.entries(kenar)) { const a = Object.values(m.uclar).filter((u) => f(u) && (k === 'sol' ? u.tur === 'vidali' : true)).sort((p, q) => p.konum[e] - q.konum[e]).map((u) => u.yazi.replace('+5V', '5V')), b = y.uclar.filter((u) => u.kenar === k).sort((p, q) => p.sira - q.sira).map((u) => u.kart_yazisi.replace('+5V', '5V').replace(/^IS-.*/, 'IS')); de(a.join() === b.join(), `arayüz ${k} kenarı sırası: ${a} ≠ ${b}`); }
  const c = parca.find((p) => /^Arayuz karti/.test(p.ad)).bb, b = new THREE.Box3().setFromObject(m.grup), o = [0, 1, 2].map((i) => (c[i] + c[i + 3]) / 2); de(yakin(b.min.x + o[0], c[0], 0.6) && yakin(b.max.z + o[2], c[5], 0.6) && b.max.y + o[1] <= c[4] + 0.1, 'arayüz kartı CAD kutusuna oturmuyor'); }
// Y ek iki komşu pine aynı anda oturur
{ const u = yap('bts7960').uclar, e = yap('y-ek').uclar, d = e['disi:1'].konum.distanceTo(e['disi:2'].konum); for (const [a, b] of [['R_EN', 'L_EN'], ['R_IS', 'L_IS']]) de(yakin(u[a].konum.distanceTo(u[b].konum), d, 0.02), `${a}–${b} aralığı`); }
// XL4016 CAD zarfının içinde
{ const c = parca.find((p) => /^XL4016 cevre/.test(p.ad)).bb, b = new THREE.Box3().setFromObject(yap('xl4016').grup).getSize(new THREE.Vector3()); de(b.x <= c[3] - c[0] && b.z <= c[5] - c[2] && b.y <= c[4] - c[1] + 0.1, 'xl4016 zarftan taşıyor'); }
console.log(`${iyi} denetim geçti, ${kotu} hata`); process.exit(kotu ? 1 : 0);
