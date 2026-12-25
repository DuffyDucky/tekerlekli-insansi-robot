// Ders 6'nın kart devresi üç yerde yazılı: gerçekler dosyası (referans/blokB-gercekler.md § 2.2 JSON), ölçüm modeli (kart-olcer.js) ve 3B kartın alt yüz yolları. uret.mjs çağırır; üçü tutmazsa üretim durur.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';

const dizi = (d) => Object.values(d).map((l) => [...l].sort().join()).sort(), fark = (a, b) => `fazla ${a.filter((x) => !b.includes(x)).join(' ; ') || 'yok'}\n  eksik ${b.filter((x) => !a.includes(x)).join(' ; ') || 'yok'}`;
export async function kartDenetle({ KOK, NPM, esbuild, sart }) {
  const J = JSON.parse(/```json\n([\s\S]*?)```/.exec(fs.readFileSync(path.join(KOK, 'referans/blokB-gercekler.md'), 'utf8').replace(/\r/g, ''))[1]), s = (p) => JSON.stringify(path.join(KOK, p)), cikti = path.join(os.tmpdir(), `lale-kart-${process.pid}.mjs`);
  await esbuild.build({ bundle: true, format: 'esm', logLevel: 'error', nodePaths: [path.join(NPM, 'node_modules')], outfile: cikti, stdin: { resolveDir: KOK, contents: `export { MODELLER } from ${s('src/modeller/dizin.js')}; export { dugumBul } from ${s('src/modeller/kart-yapim.js')}; export { DEVRE, YER } from ${s('src/dersler/kaliplar/kart-olcer.js')};` } });
  const eski = globalThis.document, ctx = () => new Proxy({}, { get: (h, k) => (k in h ? h[k] : k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => {}), set: (h, k, v) => ((h[k] = v), true) }); globalThis.document = { createElement: () => { const c = ctx(); return { width: 1, height: 1, getContext: () => c }; } };
  try {
    const { MODELLER, dugumBul, DEVRE, YER } = await import(pathToFileURL(cikti)); let uc = 0;
    for (const [k, model, sec] of [['kd', 'dagitim-karti', { kart: 'A' }], ['ky', 'arayuz-karti', {}]]) {
      const D = DEVRE[k], B = J[D.ad], m = MODELLER[model].yap(null, null, { ...sec, yapim: true, ayri: 'hepsi' }), a = dizi(D.dugumler), b = dizi(B.dugumler), c = dugumBul(m.devre).map((l) => [...l].sort().join()).sort();
      sart(a.join('|') === b.join('|'), `${D.ad}: ölçüm modeli gerçekler dosyasıyla tutmuyor\n  ${fark(a, b)}`); sart(c.join('|') === b.join('|'), `${D.ad}: 3B kartın yolları gerçekler dosyasıyla tutmuyor\n  ${fark(c, b)}`);
      sart(JSON.stringify(Object.entries(D.parcalar).sort()) === JSON.stringify(Object.entries(B.parcalar).sort()), `${D.ad}: parça değerleri gerçekler dosyasıyla tutmuyor`);
      const hepsi = new Set(b.flatMap((l) => l.split(','))); uc += hepsi.size;
      for (const [u, [pin, , ad]] of Object.entries(YER[k])) { sart(hepsi.has(pin), `${D.ad}: ${u} ölçüm yerinin pini listede yok: ${pin}`); sart(m.uclar[ad], `${D.ad}: ${u} ölçüm yerinin 3B ucu yok: ${ad}`); }
    }
    return uc;
  } finally { fs.unlinkSync(cikti); if (eski) globalThis.document = eski; else delete globalThis.document; }
}
