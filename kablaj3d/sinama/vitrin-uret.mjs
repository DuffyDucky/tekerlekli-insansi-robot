// node sinama/vitrin-uret.mjs           → sinama/vitrin.html (tek dosya, çift tıkla açılır)
// node sinama/vitrin-uret.mjs --sun 8713 → aynı sayfayı yalnız 127.0.0.1'de sunar (her istekte yeniden üretir)
import fs from 'node:fs'; import path from 'node:path'; import http from 'node:http'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const BU = path.dirname(fileURLToPath(import.meta.url)), NPM = process.env.LALE_NPM || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Araclar/lale-kablaj3d-npm', esbuild = createRequire(path.join(NPM, 'package.json'))('esbuild');
async function uret() {
  const p = await esbuild.build({ entryPoints: [path.join(BU, 'vitrin-kaynak.js')], bundle: true, minify: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', nodePaths: [path.join(NPM, 'node_modules')], legalComments: 'none', logLevel: 'silent' });
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lale: parça vitrini</title><link rel="icon" href="data:,"><style>
body{margin:0;overflow:hidden;font:14px/1.45 "Segoe UI",system-ui,sans-serif;color:#1d2327;background:#dfe3e6}canvas{position:fixed;inset:0;width:100%;height:100%;display:block}
nav{position:fixed;left:12px;top:12px;bottom:12px;width:132px;display:flex;flex-direction:column;gap:3px;overflow:auto}nav button{all:unset;cursor:pointer;padding:5px 9px;border-radius:6px;font-size:12.5px;background:#ffffffb0}nav button:hover{background:#fff}nav button:focus-visible{outline:2px solid #1b5fa8}nav .sec{background:#1b5fa8;color:#fff}
aside{position:fixed;right:12px;top:12px;width:250px;background:#ffffffd0;border-radius:8px;padding:10px 12px;font-size:12px}aside b{font-size:14px}aside p{margin:4px 0}aside ul{margin:6px 0 0;padding-left:16px}#sayi{position:fixed;right:14px;bottom:10px;font-size:12px}body.sade nav,body.sade aside,body.sade #sayi{display:none}</style></head>
<body><canvas id="tuval"></canvas><nav></nav><aside id="bilgi"></aside><div id="sayi"></div><script>${p.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
}
// /motor: motorun kendi sayfası (önce `node uret.mjs` cad önbelleğini kurmuş olmalı)
async function motorlu() {
  const KOK = path.dirname(BU), { veriKur, kaynaklariOku } = await import(new URL('../uret.mjs', import.meta.url)), veri = JSON.stringify(veriKur(kaynaklariOku()));
  const p = await esbuild.build({ entryPoints: [path.join(KOK, 'src/ana.js')], bundle: true, write: false, format: 'iife', target: 'es2022', charset: 'utf8', nodePaths: [path.join(NPM, 'node_modules')], logLevel: 'silent', plugins: [{ name: 'takas', setup(b) {
    b.onResolve({ filter: /^veri:/ }, (a) => ({ path: a.path, namespace: 'veri' })); b.onLoad({ filter: /.*/, namespace: 'veri' }, () => ({ contents: veri, loader: 'json' })); } }] });
  const { imza, ...c } = JSON.parse(fs.readFileSync(path.join(NPM, 'onbellek/cad.json'), 'utf8'));
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Lale: gerçek modellerle deneme</title><link rel="icon" href="data:,"><style>${fs.readFileSync(path.join(KOK, 'src/stil.css'), 'utf8')}</style></head><body><script type="application/json" id="cad">${JSON.stringify(c)}</script><script>${p.outputFiles[0].text.replace(/<\/script/g, '<\\/script')}</script></body></html>`;
}
const i = process.argv.indexOf('--sun');
if (i < 0) { const h = await uret(); fs.writeFileSync(path.join(BU, 'vitrin.html'), h); console.log(`vitrin.html ${(h.length / 1024).toFixed(0)} KB`); }
else http.createServer(async (q, r) => { const y = q.url.split('?')[0]; if (y !== '/' && y !== '/motor') { r.writeHead(404); return r.end(); } try { const h = await (y === '/motor' ? motorlu() : uret()); r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); r.end(h); } catch (e) { r.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }); r.end(String(e.message)); } }).listen(+process.argv[i + 1] || 8713, '127.0.0.1', () => console.log('hazır'));
