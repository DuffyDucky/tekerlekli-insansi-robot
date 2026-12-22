import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, gCek, gTorna, gKutu, gSil, basYildiz, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'pabuc-pensesi', ad: 'Pabuç pensesi', gorev: 'Pabucu telin üstüne ezerek sabitler.', guven: 'yaygın düzen',
  kaynaklar: ['https://iwiss.com/products/iws-30j-kit-five-die-terminal-crimping-tool-set/ (HS-30J, üretici fotoğrafları)', 'referans/ders2-parcalar.md § pense'],
  notlar: ['Kayıtta alet ürünü yok. En yaygın izoleli pabuç pensesi (HS-30J tipi, 0,5–6 mm²) örnek alındı; seninki farklı olabilir.', 'Uçtan geriye doğru yuvalar: kırmızı, mavi, sarı. Renk noktası yuvanın yanında.', 'Mandallı: sonuna kadar sıkmadan açılmaz. Ölçüler fotoğraftan oranla çıkarıldı.'],
};
// Çeneler −Y'de, saplar +Y'de, kavranan tel Z boyunca, ezme yönü X. cene2 (−X) sabit gövde, cene1 (+X) oynar çene, kol: oynar sap.
// cene(k): 0 kapalı (tam basılmış) … 1 açık. Yuva noktaları sabit çenededir; pabuç oraya dayanır, oynar çene gelir.
export const YUVA = { kirmizi: [-18.6, 1.4, 2.4], mavi: [-10, 1.6, 2.8], sari: [0, 2.05, 3.75] };           // [y, yarım yükseklik (X), yarım genişlik (Y)]
const PY = 20.6, RENK = { kirmizi: '#dd2a2c', mavi: '#2469c9', sari: '#f5c41a' }, ACIK = 0.3, KP = V(23.6, 49, 0), KOL = 0.62;
const cok = (n, py, r = 1.6) => { const s = new THREE.Shape(), m = n.length, u = (a, b, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.min(d, L / 2.2) / L; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - py]; }; n.forEach((p, i) => { const g = u(p, n[(i + m - 1) % m], p[2] ?? r), c = u(p, n[(i + 1) % m], p[2] ?? r); i ? s.lineTo(...g) : s.moveTo(...g); s.quadraticCurveTo(p[0], p[1] - py, ...c); }); s.closePath(); return s; };
/** Yarım kalıp: s = yön. Yuva iki basamaklı: önü sıkı (kovan), arkası bol (tel yalıtımı) */
function kalip(t, s, m) {
  for (const [z, d, kx, ky] of [[-4.4, 4.9, 1, 1], [0.5, 3.9, 1.32, 1.12]]) {
    const p = new THREE.Shape(), n = (x, y) => [x * s, y - PY]; p.moveTo(...n(0.04, -25.4)); for (const ad of ['kirmizi', 'mavi', 'sari']) { const [y, h, w] = YUVA[ad]; for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; p.lineTo(...n(0.04 + Math.sin(a) ** 0.7 * h * kx, y - Math.cos(a) * w * ky)); } }
    p.lineTo(...n(0.04, 6.2)); p.lineTo(...n(9.5, 6.2)); p.lineTo(...n(9.5, -25.4)); p.closePath(); t.e(gCek(p, d, 0.18, 1, 4), m, 0, 0, z);
  }
}
/** Sap boyunca döşenen kesit; a0..a1: kapladığı açı aralığı (tam tur ya da dış yarı) */
function sapGeo(e, r, u, m, h, { a0 = 0, a1 = 2 * PI, f0 = 0, f1 = 1, bogum = 0, kay = 0 } = {}) {
  const P = [], I = [], tam = a1 - a0 > 6.2, w = tam ? h : h + 1; for (let i = 0; i <= m; i++) { const v = i / m, f = f0 + (f1 - f0) * v, C = e.getPointAt(f), T = e.getTangentAt(f), N = V(-T.y, T.x, 0), d = Math.min(1, Math.min(i, m - i) / 3), q = Math.sqrt(Math.max(0.0004, 1 - (1 - d) ** 2)), k = r(f) * (tam ? q : 0.94 + 0.06 * q) - (bogum ? bogum * Math.max(0, Math.cos(v * 9 * 2 * PI)) ** 6 * (v > 0.06 && v < 0.94) : 0);
    for (let j = 0; j < w; j++) { const y = a0 + (a1 - a0) * j / h, c = Math.cos(y), z = Math.sin(y), x = Math.sign(c) * Math.abs(c) ** 0.75 * k + kay; P.push(C.x + N.x * x, C.y + N.y * x, Math.sign(z) * Math.abs(z) ** 0.75 * u * (tam ? q : 0.94 + 0.06 * q)); } }
  for (let i = 0; i < m; i++) for (let j = 0; j < h; j++) { const A = i * w + j, B = i * w + (tam ? (j + 1) % h : j + 1); I.push(A, B, A + w, B, B + w, A + w); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function sap(t, s, px, py) {                         // s: −1 sabit sap (−X), +1 oynar sap (+X)
  const T = fiz('#ef6d1a', { roughness: 0.42, clearcoat: 0.2 }), G = mal('#4a4f55', { roughness: 0.72 }), p = (x, y) => V(s * x - px, y - py, 0), e = new THREE.CatmullRomCurve3(s < 0 ? [p(20, 72), p(23, 90), p(27, 125), p(30, 160), p(31, 192)] : [p(19.5, 72), p(20, 90), p(20.5, 125), p(19.5, 160), p(18, 192)]), r = (f) => 13.4 - 4.6 * Math.min(1, f * 3) + 1.6 * Math.sin(Math.max(0, f - 0.3) * 3.6), dis = s < 0 ? 0 : PI;
  t.e(sapGeo(e, r, 9.2, 40, 20), T); t.e(sapGeo(e, (f) => r(f) + 0.9, 9.9, 64, 12, { a0: dis - 1.75, a1: dis + 1.75, f0: 0.1, f1: 0.985, bogum: 1.1 }), G);
}
export function yap() {
  const grup = new THREE.Group(), oynar = {}, uclar = {}, kara = fiz('#1d1f24', { metalness: 0.35, roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }), kal = mal('#3b3d41', { metalness: 0.75, roughness: 0.48 }), S = M.celik(), Z = 4.6, PL = 2.4;
  const pim = (t, x, y, r, z = Z + PL) => { for (const u of [-1, 1]) { t.e(gSil(r, r, 1.5, 'z', 26), kara, x, y, u * (z + 0.6)); t.e(gTorna([[r * 1.32, 0], [r * 1.32, 0.45], [r, 0.45], [r, 0]], 'z', 26, { kes: 10 }), S, x, y, u > 0 ? z : -z - 0.45); } };
  // sabit gövde (−X): iki sac yanak + kalıp
  { const k = new THREE.Group(), t = new Topla(); k.position.y = PY; kalip(t, -1, kal);
    const y = cok([[-5.4, -25], [-11.5, -25, 0.8], [-25.5, -11], [-28.6, 14], [-28, 78], [-13, 80], [-8, 52], [7.5, 31, 5], [8.6, 17, 5], [1.5, 9.6, 3], [-5.4, 7.4, 1]], PY); for (const z of [Z, -Z - PL]) t.e(gCek(y, PL, 0.3, 1, 8), kara, 0, 0, z);
    t.e(gKutu(5, 46, 2 * Z, 0.5, 1), kara, -23.5, 40 - PY, 0); for (const u of [0, PI]) { const q = new Topla(); basYildiz(q, 3, 1.5, 0, 0, 0, 0.5); for (const [m, l] of q.k) for (const g of l) { g.rotateX(PI / 2).translate(0, 0, Z + PL - 0.1); if (u) g.rotateY(PI); t.e(g, m, -14.5, -11.4 - PY, 0); } }
    for (const [x, y0] of [[-17, 25], [-20, 40]]) t.e(gSil(2, 2, 2 * (Z + PL) + 0.5, 'z', 18), kara, x, y0 - PY, 0); sap(t, -1, 0, PY); t.bitir(k, 'pabuc-pensesi');
    for (const [ad, [y0]] of Object.entries(YUVA)) for (const u of [1, -1]) { const n = new THREE.Mesh(gSil(1.25, 1.25, 0.1, 'z', 22), mal(RENK[ad], { roughness: 0.4 })); n.position.set(-3.9 - (ad === 'sari' ? 0.35 : 0), y0 - PY, u * 4.43); n.name = 'pabuc-pensesi'; k.add(n); }
    const e = new THREE.Mesh(new THREE.PlaneGeometry(26, 9), bir('penseYazi', () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: doku(26, 9, (f) => { yaz(f, 'HS-30J', 13, 2.8, 4.2, { renk: '#d9dcde', kalin: 600 }); yaz(f, '0,5–6 mm²', 13, 7, 3.4, { renk: '#d9dcde', kalin: 500 }); }, 22) }))); e.rotation.z = PI / 2; e.position.set(-19.5, 56 - PY, Z + PL + 0.03); e.name = 'pabuc-pensesi'; k.add(e); grup.add(k); oynar.cene2 = k; }
  // oynar çene (+X)
  { const k = new THREE.Group(), t = new Topla(); k.position.y = PY; kalip(t, 1, kal); const z0 = 4.45;
    const y = cok([[5.4, -25], [11.5, -25, 0.8], [27, -9.5], [28.5, 14], [28.4, 44], [22, 53, 5], [17.5, 47, 4], [9, 28, 4], [-5, 26, 4], [-6, 16, 4], [2, 9.4, 2], [5.4, 7.4, 1]], PY); for (const z of [z0, -z0 - PL]) t.e(gCek(y, PL, 0.3, 1, 8), kara, 0, 0, z);
    for (const u of [0, PI]) { const q = new Topla(); basYildiz(q, 3, 1.5, 0, 0, 0, 0.9); for (const [m, l] of q.k) for (const g of l) { g.rotateX(PI / 2).translate(0, 0, z0 + PL - 0.1); if (u) g.rotateY(PI); t.e(g, m, 14.5, -11.4 - PY, 0); } }
    t.e(gSil(2, 2, 2 * (z0 + PL) + 0.5, 'z', 18), kara, 20, 16 - PY, 0); t.bitir(k, 'pabuc-pensesi'); grup.add(k); oynar.cene1 = k;
    // oynar sap: çenenin kuyruğuna mafsallı, gövde yanaklarının arasına giren kol + mandal dişlisi
    const g = new THREE.Group(), q = new Topla(), v = (x, y1) => [x - KP.x, y1]; g.position.set(KP.x, KP.y - PY, 0); const kl = cok([[29, 45], [29.5, 84], [10, 84], [2.5, 70, 5], [4, 60, 6], [15, 46, 5]].map(([a, b, r]) => [...v(a, b), r ?? 2]), KP.y); for (const z of [1.7, -4.1]) q.e(gCek(kl, PL, 0.3, 1, 8), kara, 0, 0, z);
    const di = new THREE.Shape(); for (let i = 0; i <= 36; i++) { const a = i / 36 * 2 * PI, r = i % 4 < 2 ? 4.6 : 3.4; i ? di.lineTo(Math.cos(a) * r, Math.sin(a) * r) : di.moveTo(r, 0); } q.e(gCek(di, 9.4, 0.15, 1, 4), kal, 9.5 - KP.x, 62 - KP.y, -4.7); q.e(gSil(2, 2, 11, 'z', 20), S, 9.5 - KP.x, 62 - KP.y, 0); pim(q, 0, 0, 3.1, 4.4); sap(q, 1, KP.x, KP.y); q.bitir(g, 'pabuc-pensesi'); k.add(g); oynar.kol = g; }
  const t = new Topla(); pim(t, 0, PY, 4.2); t.bitir(grup, 'pabuc-pensesi');
  for (const [ad, [y, h, w]] of Object.entries(YUVA)) uclar['agiz:' + ad] = { konum: V(0, y, 0), yon: V(0, -1, 0), tel: V(0, 0, 1), ezme: V(1, 0, 0), tur: 'alet', yukseklik: 2 * h, genislik: 2 * w };
  const cene = (k) => { oynar.cene1.rotation.z = ACIK * k; oynar.kol.rotation.z = -KOL * k; }; cene(1);
  return { grup, uclar, oynar, cene };
}
