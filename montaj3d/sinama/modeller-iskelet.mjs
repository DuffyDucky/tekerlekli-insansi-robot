// İskelet modellerinin ölçü sınaması:  node sinama/modeller-iskelet.mjs
// Modellerin gerçek ağı (tepe + kenar örnekleri) profilin kesit poligonuna karşı denetlenir; model dosyasındaki "yerine oturur" iddiasına güvenilmez.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), NPM = process.env.LALE_NPM || process.env.USERPROFILE.replaceAll('\\', '/') + '/Documents/Araclar/lale-kablaj3d-npm', esbuild = createRequire(NPM + '/package.json')('esbuild');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lale-modsin-')), cik = path.join(dir, 'm.mjs'), AD = ['profil', 'gizli-kose', 'setvida', 't-somun', 'genis-kose', 'burc', 'gonye', 'serit-metre', 'su-terazisi', 'kalem'];
await esbuild.build({ stdin: { contents: `export * as THREE from 'three'; export * as D from './src/duzeltme-iskelet.js'; export * as O from './src/modeller/ornek.js';` + AD.map((a) => `export * as ${a.replace(/-/g, '_')} from './src/modeller/${a}.js';`).join(''), resolveDir: process.env.LALE_KAYNAK || KOK }, bundle: true, format: 'esm', platform: 'node', outfile: cik, nodePaths: [NPM + '/node_modules'], logLevel: 'error' });
const M = await import(pathToFileURL(cik).href), { THREE, D, O } = M; fs.rmSync(dir, { recursive: true, force: true });
let gecen = 0; const kalan = [], den = (k, m) => { if (k) gecen++; else kalan.push(m); }, yak = (a, b, e = 0.02) => Math.abs(a - b) <= e, V = (...a) => new THREE.Vector3(...a);

// ---- araçlar: ağdan nokta örnekleri; noktanın profil malzemesine ne kadar battığı
function nokta(grup, adim = 0.6) { grup.updateMatrixWorld(true); const l = []; grup.traverse((m) => { if (!m.isMesh) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, v = [V(), V(), V()]; for (let i = 0; i < n; i += 3) { for (let k = 0; k < 3; k++) v[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(m.matrixWorld); for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3], s = Math.max(1, Math.ceil(a.distanceTo(b) / adim)); for (let j = 0; j < s; j++) l.push(a.clone().lerp(b, j / s)); } } }); return l; }
const K = M.profil.kesit(), icinde = (n, x, y) => { let r = false; for (let i = 0; i < n.length; i++) { const [a, b] = n[i], [c, d] = n[(i + 1) % n.length]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) r = !r; } return r; };
const kenar = (n, x, y) => { let e = 1e9; for (let i = 0; i < n.length; i++) { const [a, b] = n[i], [c, d] = n[(i + 1) % n.length], u = c - a, w = d - b, t = Math.max(0, Math.min(1, ((x - a) * u + (y - b) * w) / (u * u + w * w || 1))); e = Math.min(e, Math.hypot(x - a - t * u, y - b - t * w)); } return e; };
/** en: kanala dik uzaklık, der: yüzden derinlik → malzemeye batma (0: boşlukta) */
const batma = (en, der) => { const y = 20 - der; if (!icinde(K.dis, en, y) || K.delik.some((n) => icinde(n, en, y))) return 0; return kenar(K.dis, en, y); };
const enCok = (l, f) => l.reduce((a, p) => Math.max(a, batma(...f(p))), 0), TOL = 0.03;

// ---- 1. profil: satıcının yazdığı alan ve ölçüler
{
  const a = M.profil.kesitAlani(); den(Math.abs(a - D.PROFIL.alan) / D.PROFIL.alan < 0.03, `kesit alanı ${a.toFixed(1)}, satıcı ${D.PROFIL.alan}`); console.log(`kesit alanı ${a.toFixed(1)} mm² (satıcı 608,9), ağırlık ${(a * 2.7e-3).toFixed(3)} kg/m (satıcı 1,650)`);
  const gec = (y) => { let x = 0; while (batma(x, y) === 0 && x < 20) x += 0.01; return x * 2; }; den(yak(gec(3), 10.2, 0.05), 'ağız 10,2: ' + gec(3)); den(yak(gec(0.7), 12, 0.05), 'ağız üstü 12'); den(yak(gec(7), 20.3, 0.05), 'iç genişlik 20,3: ' + gec(7)); let t = 0; while (batma(1, t) === 0) t += 0.01; den(yak(t, 12.95, 0.05), 'taban 12,95: ' + t); den(batma(6.5, 5.8) > 0 && batma(6.5, 6) === 0, 'dudak altı 5,9');
  const p = M.profil.yap({ boy: 190 }), b = new THREE.Box3().setFromObject(p.grup); den(yak(b.max.z - b.min.z, 190) && yak(b.max.x, 20) && yak(b.min.y, -20), 'profil kutusu'); den(M.profil.yap({ boy: 190 }).grup.children[0].geometry === p.grup.children[0].geometry, 'aynı boy geometriyi paylaşır');
}
// ---- 2. T-somun: kanala girer, saat yönünde döner, kilitlenir
{
  const s = M.t_somun.yap(), S = D.TSOMUN; const f = (d) => (p) => [p.z, d - p.x];                    // +X dışa: derinlik = orijin derinliği − x
  const bak = (aci) => { s.oynar.govde.rotation.x = aci; return nokta(s.grup); }, otur = D.PROFIL.dudak, dip = D.PROFIL.taban - (S.h - S.boyunH), ara = (otur + dip) / 2;
  den(dip - otur > 0.5, `dönerken pay: ${(dip - otur).toFixed(2)}`); const yan = bak(0); for (let d = -4; d <= ara; d += 0.2) den(enCok(yan, f(d)) <= TOL, `yan duruşta ağızdan girer (derinlik ${d.toFixed(1)}: ${enCok(yan, f(d)).toFixed(2)})`);
  for (let a = 0; a <= 90; a += 5) { const e = enCok(bak(-a * Math.PI / 180), f(ara)); den(e <= TOL, `saat yönünde ${a}°: ${e.toFixed(2)} batıyor`); }
  den(enCok(bak(20 * Math.PI / 180), f(ara)) > 0.2, 'ters yöne dönmemeli'); den(enCok(bak(-110 * Math.PI / 180), f(ara)) > 0.2, '90°’yi geçmemeli');
  s.oynar.kilitle(1); const kil = nokta(s.grup); den(enCok(kil, f(otur)) <= TOL, 'kilitli: dudağın altına oturur'); den(enCok(kil, f(otur - 0.4)) > 0.3, 'kilitli: çekince çıkmaz'); s.oynar.kilitle(0); den(enCok(nokta(s.grup), f(otur - 3)) <= TOL, 'kilitlenmeden çekince çıkar');
  const b = new THREE.Box3().setFromObject(s.grup); den(yak(b.max.y - b.min.y, 19) && yak(b.max.z - b.min.z, 10) && yak(b.max.x - b.min.x, 8.7), 'somun 19 × 10 × 8,7'); den(yak(s.uclar.dis.konum.x, 3), 'boyun 3');
}
// ---- 3. set vida + gizli köşe
{
  for (const d of [6, 8]) for (const uc of ['duz', 'cukur']) { const v = M.setvida.yap({ d, boy: 10, uc }), b = new THREE.Box3().setFromObject(v.grup); den(yak(b.min.x, 0) && yak(b.max.x, 10) && yak(b.max.y, d / 2, 0.03), `set vida M${d} ${uc}`); den(v.olcu.alyan === { 6: 3, 8: 4 }[d], 'alyan'); }
  const g = M.gizli_kose.yap({ vidali: false }), l = nokta(g.grup), e1 = enCok(l.filter((p) => p.x > 0.01), (p) => [p.y, -p.z]), e2 = enCok(l.filter((p) => p.x <= 0.01), (p) => [p.y, -p.x]); den(e1 <= TOL, `kısa ayak ara rayın kanalında: ${e1.toFixed(2)} batıyor`); den(e2 <= TOL, `uzun ayak uzun rayın kanalında: ${e2.toFixed(2)} batıyor`);
  den(l.every((p) => p.x <= 14.8 && p.z <= 28.3), 'ayak boyları'); const b = new THREE.Box3().setFromPoints(l); den(yak(b.max.x - b.min.x, 27) && yak(b.max.z - b.min.z, 40.5) && yak(b.max.y - b.min.y, 17), `gizli köşe 27 × 40,5 × 17: ${[b.max.x - b.min.x, b.max.z - b.min.z, b.max.y - b.min.y].map((x) => x.toFixed(1))}`);
  den(enCok(l.filter((p) => p.x <= 0.01), (p) => [p.y, -p.x - 0.3]) > 0.2, 'flanş dudağa dayalı (0,3 dışarı çıkamaz)'); { const y = l.map((p) => p.clone().add(V(4, 0, 0))); den(enCok(y.filter((p) => p.x <= 0.01), (p) => [p.y, -p.x]) > 0.5, 'uzun ayak ağızdan düz çıkamaz'); }
  const v = M.gizli_kose.yap(); v.oynar.sik('vidaKisa', 1); v.oynar.sik('vidaUzun', 1); let a = new THREE.Box3().setFromObject(v.oynar.vidaKisa), c = new THREE.Box3().setFromObject(v.oynar.vidaUzun); den(yak(-a.min.z, D.PROFIL.taban) && yak(-c.min.x, D.PROFIL.taban), `set vida ucu kanal tabanına değer: ${-a.min.z} ${-c.min.x}`); den(a.max.z < 0 && c.max.x < 0, 'set vida profil yüzünden taşmaz'); den(enCok(nokta(v.oynar.vidaKisa), (p) => [p.y, -p.z]) <= TOL && enCok(nokta(v.oynar.vidaUzun), (p) => [p.y, -p.x]) <= TOL, 'set vida kanal duvarına girmez');
  den(a.min.x > 0 && c.min.z > 0, 'iki vida da birleşimin dışında (alyan girer)'); v.oynar.sik('vidaKisa', 0); a = new THREE.Box3().setFromObject(v.oynar.vidaKisa); den(yak(D.PROFIL.taban + a.min.z, M.gizli_kose.GEVSEK), 'gevşek vida tabandan uzak');
}
// ---- 4. geniş köşe
for (const kavis of [false, true]) {
  const g = M.genis_kose.yap({ kavis }), l = nokta(g.grup), G = D.GENIS, b = new THREE.Box3().setFromPoints(l); den(yak(b.max.x, 37) && yak(b.max.y, 37) && yak(b.max.z - b.min.z, kavis ? 37.7 : 37), 'geniş köşe dış ölçü');
  den(enCok(l.filter((p) => p.x > 0.01), (p) => [p.z, -p.y]) <= TOL && enCok(l.filter((p) => p.y > 0.01), (p) => [p.z, -p.x]) <= TOL, 'kama ağza girer, ayak yüzeye oturur'); den(yak(b.min.y, -G.kamaH) && yak(b.min.x, -G.kamaH), 'kama yüzün altında'); const kama = l.filter((p) => p.y < -0.05 && p.x > 0.01); den(kama.length > 20 && Math.max(...kama.map((p) => Math.abs(p.z))) > D.PROFIL.agiz / 2 - 0.4, 'kama ağzı dolduruyor (dönemez)');
  for (const [ad, u, w] of [['A', 'x', 'y'], ['B', 'y', 'x']]) { const c = g.uclar[ad].konum, delik = l.filter((p) => p[w] > -1.3 && p[w] < G.T + 0.01 && Math.hypot(p[u] - c[u], p.z) < D.M6.d / 2); den(!delik.length, `${ad}: M6 gövdesi delikten geçer`); den(yak(c[w], G.T), `${ad}: cıvata ayağın üstüne oturur`); const ust = l.filter((p) => p[w] > G.T + 0.05 && p[w] < G.T + 7.6 && Math.hypot(p[u] - c[u], p.z) < D.M6.pulR); den(!ust.length, `${ad}: pul ve baş yan duvara / öbür ayağa değmez`); }
}
den(D.M6.pulR * 2 > D.GENIS.delikEn + 2 && D.M6.basR * 2 - D.GENIS.delikEn <= 1, 'pul deliği kapatır, baş tek başına ancak kenara basar');
// ---- 5. diş payı (el hesabı: ucu = boy − pul − ayak; ilk diş 5,9 − 3)
{
  const g = D.disPayi(16, D.M6.pulH + D.GENIS.T), h = D.disPayi(20, D.M6.pulH + D.GENIS.T), p = D.disPayi(14, D.PLAKA_T); den(yak(g.dis, 16 - 1.6 - 7 - 2.9), 'M6×16 diş'); den(yak(h.dis, 8.5) && h.tabanaKalan > 1, 'M6×20 diş, tabana değmez'); den(yak(p.dis, 8.1) && p.tabanaKalan > 1, 'plaka M6×14 diş'); console.log('diş payı  geniş köşe M6×16', g, ' M6×20', h, ' plaka M6×14', p); den(yak(D.kosegen(270, 500), 568.24, 0.01), 'köşegen');
}
// ---- 6. sözleşme, burç, metre, örnekleme, üçgen sayısı
{
  const say = {}; for (const a of AD) { const m = M[a.replace(/-/g, '_')], y = m.yap(); den(m.bilgi && m.bilgi.kimlik === a && m.bilgi.ad && m.bilgi.gorev && Array.isArray(m.bilgi.notlar), a + ': bilgi'); den(y.grup.isGroup && y.uclar && y.oynar, a + ': yap() sözleşmesi'); say[a] = Math.round(O.ucgenSay(y.grup)); let nan = 0; y.grup.traverse((q) => { if (q.isMesh) { for (const k of ['position', 'normal']) nan += q.geometry.attributes[k].array.some((x) => !Number.isFinite(x)); } }); den(!nan, a + ': NaN'); }
  console.log('üçgen', JSON.stringify(say)); den(say['t-somun'] <= 600 && say.burc <= 400 && say.profil <= 1600 && say['gizli-kose'] <= 1600 && say['genis-kose'] <= 900, 'üçgen bütçesi ' + JSON.stringify(say));
  const b = new THREE.Box3().setFromObject(M.burc.yap().grup); den(yak(b.min.x, 0) && yak(b.max.x, 8), 'burç 8 mm'); const s = M.serit_metre.yap({ acik: 568.2 }), bx = new THREE.Box3().setFromObject(s.oynar.serit); den(yak(bx.max.x, 568.2), 'metre 568,2’ye açılır: ' + bx.max.x); s.oynar.uzat(190); bx.makeEmpty(); s.oynar.serit.children.forEach((c) => { if (c.visible) bx.expandByObject(c); }); den(yak(bx.max.x, 190) && yak(s.oynar.govde.position.x, 190), 'metre 190’a kısalır');
  const n = O.ornekle(M.t_somun.kalipVer(), Array.from({ length: 22 }, (_, i) => new THREE.Matrix4().makeTranslation(i * 30, 0, 0))); den(n.children.every((c) => c.isInstancedMesh && c.count === 22) && n.children[0].geometry === M.t_somun.yap().grup.children[0].children[0].geometry, '22 somun örneklenir, geometri ortak'); console.log('22 T-somun:', n.children.length, 'çizim çağrısı');
}
// ---- 7. yüz yönü: her kapalı parça dışa bakmalı (ters sarımlı yüz ekranda delik gibi görünür). Kenarı açık parçalar için ışın: dışarıdan bakınca ilk çarpılan yüz hep ön yüz olmalı
{
  const acik = {}; for (const [a, o] of [...AD.map((a) => [a, undefined]), ['genis-kose', { kavis: true }], ['setvida', { uc: 'duz' }]]) M[a.replace(/-/g, '_')].yap(o).grup.traverse((m) => {
    if (!m.isMesh || m.material.side === THREE.DoubleSide) return; const p = m.geometry.attributes.position, ix = m.geometry.index, n = ix ? ix.count : p.count, no = new Map(), T = [], ata = [], bul = (i) => { while (ata[i] !== i) i = ata[i] = ata[ata[i]]; return i; };
    for (let i = 0; i < n; i++) { const j = ix ? ix.getX(i) : i, k = [p.getX(j), p.getY(j), p.getZ(j)].map((x) => Math.round(x * 1e3)).join(); if (!no.has(k)) { no.set(k, no.size); ata.push(ata.length); } T.push([no.get(k), j]); }
    for (let i = 0; i < n; i += 3) { ata[bul(T[i][0])] = bul(T[i + 1][0]); ata[bul(T[i + 1][0])] = bul(T[i + 2][0]); }
    const par = new Map(), v = [V(), V(), V()]; for (let i = 0; i < n; i += 3) { const r = bul(T[i][0]); if (!par.has(r)) par.set(r, { h: 0, k: new Map() }); const q = par.get(r), u = [0, 1, 2].map((k) => T[i + k][0]); if (new Set(u).size < 3) continue; v.forEach((x, k) => x.fromBufferAttribute(p, T[i + k][1])); q.h += v[0].dot(v[1].clone().cross(v[2])) / 6; for (let k = 0; k < 3; k++) { const A = u[k], B = u[(k + 1) % 3], s = A < B ? A + '_' + B : B + '_' + A; q.k.set(s, (q.k.get(s) || 0) + (A < B ? 1 : -1)); } }
    const yon = m.material.side === THREE.BackSide ? -1 : 1; for (const q of par.values()) { if ([...q.k.values()].some((x) => x)) { acik[a] = (acik[a] || 0) + 1; continue; } den(q.h * yon > 0, `${a}: ters yüzlü parça (hacim ${q.h.toFixed(2)})`); }
  }); console.log('kenarı açık parça', JSON.stringify(acik));
  let tohum = 7; const rs = () => (tohum = (tohum * 16807) % 2147483647) / 2147483647, isin = new THREE.Raycaster(), oran = {};
  for (const a of AD) { const g = M[a.replace(/-/g, '_')].yap(a === 'profil' ? { boy: 60 } : undefined).grup; g.updateMatrixWorld(true); const l = nokta(g, 5), kur = new THREE.Box3().setFromPoints(l), c = kur.getCenter(V()), R = kur.getSize(V()).length(), yan = new Map(); g.traverse((m) => { if (m.isMesh) { yan.set(m, m.material.side); m.material = m.material.clone(); m.material.side = THREE.DoubleSide; } });
    let ters = 0, top = 0; for (let i = 0; i < 700; i++) { const z = 2 * rs() - 1, t = 2 * Math.PI * rs(), k = Math.sqrt(1 - z * z), o = c.clone().add(V(k * Math.cos(t), k * Math.sin(t), z).multiplyScalar(R)), h = l[Math.floor(rs() * l.length)].clone().add(V(rs() - 0.5, rs() - 0.5, rs() - 0.5).multiplyScalar(0.7)); isin.set(o, h.sub(o).normalize());
      for (const q of isin.intersectObject(g, true)) { const s = yan.get(q.object), on = q.face.normal.clone().transformDirection(q.object.matrixWorld).dot(isin.ray.direction) < 0; if (s === THREE.BackSide && on) continue; top++; if (s === THREE.FrontSide && !on) ters++; break; } }
    oran[a] = `${ters}/${top}`; den(top > 200 && ters / top < 0.006, `${a}: dışarıdan bakınca arka yüz görünüyor (${ters}/${top})`); }
  console.log('arka yüze çarpan ışın', JSON.stringify(oran));
}
console.log(`geçen ${gecen}, kalan ${kalan.length}`); for (const k of kalan) console.log('  KALDI', k); process.exit(kalan.length ? 1 : 0);
