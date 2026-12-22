import { THREE, V, PI, bir, mal, M, doku, yaz, gCek, gSil, gTorna, gKutu, gBoru, Topla } from './ortak.js';

export const bilgi = { kimlik: 'soyucu', ad: 'Kablo soyma pensesi', gorev: 'Bakırı kesmeden kılıfı çıkarır.', guven: 'tahmin', kaynaklar: ['referans/parcalar.md § 6'], notlar: ['Kayıtta alet ürünü yok; yaygın yuvalı el pensesi (10–24 AWG). Yuva sırası ve aralığı temsili, kendi pensendeki yazıya bak.'] };
// Çeneler −Y'de, kavranan tel Z boyunca, saplar +Y'de. cene1 (+X çenesi) +z dönüşle, cene2 −z dönüşle AÇILIR; 0 = kapalı.
export const YUVA = [[24, -3.2, 0.36], [22, 0, 0.44], [20, 3.4, 0.54], [18, 7.1, 0.66], [16, 11.1, 0.8], [14, 15.4, 1.0], [12, 20, 1.22], [10, 25, 1.45]];
const PY = 34, UC = -25;
export function yap() {
  const grup = new THREE.Group(), oynar = {}, uclar = { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tel: V(0, 0, 1), tur: 'alet' } };
  const c = mal('#2a2b2d', { metalness: 0.75, roughness: 0.42 }), kes = mal('#b9bdc0', { metalness: 1, roughness: 0.25 }), sari = mal('#f0b400', { roughness: 0.45 }), siy = mal('#1b1b1d', { roughness: 0.8 });
  for (const s of [-1, 1]) {
    const k = new THREE.Group(), t = new Topla(); k.position.y = PY;
    const p = new THREE.Shape(), n = (x, y) => [x * s, y - PY]; p.moveTo(...n(0, UC)); for (const [, y, r] of YUVA) { p.lineTo(...n(0, y - r)); p.absarc(0, y - PY, r, -PI / 2, PI / 2, s < 0); } p.lineTo(...n(0, 28)); p.bezierCurveTo(...n(-6, 29), ...n(-9.5, 31), ...n(-9.5, 36)); p.bezierCurveTo(...n(-9.6, 41), ...n(-10.5, 45), ...n(-12.5, 52)); p.lineTo(...n(-13.5, 74)); p.lineTo(...n(-7.5, 74)); p.lineTo(...n(-6, 54)); p.bezierCurveTo(...n(-4, 47), ...n(1, 45.5), ...n(5, 43)); p.bezierCurveTo(...n(10.5, 39), ...n(11.5, 32), ...n(11, 24)); p.bezierCurveTo(...n(10.6, 8), ...n(8, -10), ...n(5.2, -23.5)); p.lineTo(...n(4.6, UC)); p.closePath();
    const z = s > 0 ? 0.02 : -2.62, g = gCek(p, 2.6, 0.22, 1, 10); t.e(g, c, 0, 0, z);
    for (let i = 0; i < 9; i++) t.e(gKutu(1.3, 0.35, 2.3), c, s * 0.42, UC - PY + 1.4 + i * 1.1, z + 1.3);                                                            // burun tırtığı
    // bilenmiş yuva kenarları (parlak)
    for (const [, y, r] of YUVA) { const e = new THREE.Shape(); e.absarc(0, 0, r + 0.42, -PI / 2, PI / 2, false); e.absarc(0, 0, r, PI / 2, -PI / 2, true); t.e(gCek(e, 0.5, 0, 1, 10), kes, 0, y - PY, s > 0 ? z - 0.03 : z + 2.14, 0, 0, s > 0 ? 0 : PI); }
    // kaplı sap: ovale yakın kesit, dışa kavisli
    const o = new THREE.CatmullRomCurve3([V(s * -9.2, 50 - PY, 0), V(s * -10.8, 66 - PY, 0), V(s * -15.5, 88 - PY, 0), V(s * -18, 112 - PY, 0), V(s * -16, 134 - PY, 0), V(s * -13.4, 146 - PY, 0)]), G = (r, a, b, u, w, q) => { const m = 40, h = 20, P = [], I = []; for (let i = 0; i <= m; i++) { const f = a + (b - a) * i / m, C = o.getPointAt(f), T = o.getTangentAt(f), N = V(-T.y, T.x, 0), di = Math.min(1, Math.min(i, m - i) / 2.6), ucK = Math.max(0.02, Math.sqrt(1 - (1 - di) ** 2)); for (let j = 0; j < h; j++) { const y = j / h * 2 * PI, cx = Math.cos(y), sx = Math.sin(y), e = 0.72; P.push(C.x + N.x * (Math.sign(cx) * Math.abs(cx) ** e * r * ucK + q), C.y + N.y * (Math.sign(cx) * Math.abs(cx) ** e * r * ucK + q), Math.sign(sx) * Math.abs(sx) ** e * u * (w ? ucK : 1)); } } for (let i = 0; i < m; i++) for (let j = 0; j < h; j++) { const A = i * h + j, B = i * h + (j + 1) % h; I.push(A, B, A + h, B, B + h, A + h); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setIndex(I); ge.computeVertexNormals(); return ge; };
    t.e(G(5.4, 0.02, 1, 5.4, 1, 0), sari); t.e(G(3.6, 0.2, 0.93, 5.75, 1, 0), siy); t.bitir(k, 'soyucu');
    if (s > 0) {                                                                                              // AWG yazıları gerçek pensede olduğu gibi çene yüzünde
      const L = (f) => { f.fillStyle = '#e8eaeb'; for (const [a, y] of YUVA) yaz(f, String(a), 2.6, 27.5 - y, 2.5, { renk: '#e8eaeb', kalin: 600, hiza: 'left' }); yaz(f, 'AWG', 2.6, 34, 1.9, { renk: '#e8eaeb', kalin: 600, hiza: 'left' }); };
      const y = new THREE.Mesh(new THREE.PlaneGeometry(10, 36), bir('awgYazi', () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.6, map: doku(10, 36, L, 32) }))); y.position.set(5 + 0.1, 27.5 - 18 - PY, z + 2.62); y.name = 'soyucu'; k.add(y);
    }
    grup.add(k); oynar[s > 0 ? 'cene1' : 'cene2'] = k;
  }
  const t = new Topla(); t.e(gTorna([[0, -3.9], [3.4, -3.9], [4, -3.4], [4, -2.6]], 'z', 32), M.celik(), 0, PY); t.e(gTorna([[4, 2.6], [4, 3.4], [3.4, 3.9], [0, 3.9]], 'z', 32), M.celik(), 0, PY); t.e(gKutu(5.4, 0.9, 0.3), mal('#2a2d30', { metalness: 0.6, roughness: 0.6 }), 0, PY, 3.85, 0, 0, 0.6);
  // sapları açan sarmal yay
  const yay = []; for (let i = 0; i <= 150; i++) { const u = i / 150; yay.push([-6.8 + u * 13.6, 57 + Math.cos(u * 2 * PI * 7) * 2.3, Math.sin(u * 2 * PI * 7) * 2.3]); } t.e(gBoru(yay, 0.36, 260, 6), M.kalay()); t.bitir(grup, 'soyucu');
  for (const [a, y] of YUVA) uclar['yuva:' + a] = { konum: V(0, y, 0), yon: V(0, -1, 0), tel: V(0, 0, 1), tur: 'alet' };
  const ac = (k) => { oynar.cene1.rotation.z = 0.2 * k; oynar.cene2.rotation.z = -0.2 * k; };
  return { grup, uclar, oynar, ac };
}
