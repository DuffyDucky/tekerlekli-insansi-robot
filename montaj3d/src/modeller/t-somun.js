// Tırtıllı T-somun M6, kanal 10. +X dışa (cıvataya) bakar. Orijin: tırtılın tepesi, yani dudağın altına değen düzlem; boyun +X'te ağza girer.
// Kanal boyunca eksen Y, kanala dik Z. Duruş 'yan': uzun boy kanal boyunca (girer); 'kilitli': dışarıdan bakınca saat yönünde 90° dönmüş.
import { THREE, V, PI, mal, sekil, yuvDelik } from './ortak.js';
import { TSOMUN as S } from '../duzeltme-iskelet.js';
import { kalip, agla, disMal, delikIci, xEkseni } from './ornek.js';

export const bilgi = {
  kimlik: 't-somun', ad: 'T-somun (tırtıllı, M6)', gorev: 'Kanala önden girer, çevrilince içeride kilitlenir. Cıvata ona sıkılır.', guven: 'satıcı',
  kaynaklar: ['https://www.cnc-marketi.com/urun/10-kanal-profil-tirtilli-somunu-m6', 'https://www.doguskalip.com.tr/Urun/2744/tirtilli-somun-m6---kanal-10'],
  notlar: ['Saat yönünde 90° döner ve dayanır: iki çapraz köşesi yuvarlak, öbür ikisi köşeli.', 'Tırtıl diş yüksekliği tahmin.'],
};
/** Plan biçimi: yarı boy L (Y), yarı en w (Z); (+,−) ve (−,+) köşeleri R yayıyla kırık. Nokta sayısı sabit. [y, z], saat yönünün tersine */
export function plan(L, w, R, n = 5) {
  const o = [], kose = (sy, sz) => { if (Math.hypot(L, w) <= R || (sy * sz > 0)) { for (let i = 0; i <= n; i++) o.push([sy * L, sz * w]); return; } const a0 = Math.asin(Math.min(1, w / R)), a1 = Math.acos(Math.min(1, L / R)), y = []; for (let i = 0; i <= n; i++) { const a = a1 + (a0 - a1) * i / n; y.push([sy * R * Math.cos(a), sz * R * Math.sin(a)]); } o.push(...(sy * sz > 0 ? y : y.reverse())); };
  kose(1, 1); kose(-1, 1); kose(-1, -1); kose(1, -1); return o;
}
const KH = S.h - S.boyunH, ustL = S.boy / 2, altL = ustL - (KH - S.ucDik), W = S.en / 2;
/** Dış katmanlar (x, plan): denetim de bunu kullanır */
export const katmanlar = () => [[-KH, plan(altL, W, S.altR)], [-S.ucDik, plan(ustL, W, S.donR)], [0, plan(ustL, W, S.donR)], [0, plan(S.boyunBoy / 2, W, S.boyunR)], [S.boyunH, plan(S.boyunBoy / 2, W, S.boyunR)]];
export const kalipVer = () => kalip('tsomun', (t) => {
  const m = mal('#c9ced2', { metalness: 0.92, roughness: 0.32 }), r = S.d / 2, dip = -S.disH, K = [[-KH, plan(altL, W, S.altR)], [-S.ucDik, plan(ustL, W, S.donR)], [dip, plan(ustL, W, S.donR)]], B = plan(S.boyunBoy / 2, W, S.boyunR);
  const sar = (kat) => { const p = []; for (let k = 0; k < kat.length - 1; k++) { const [x0, a] = kat[k], [x1, b] = kat[k + 1]; for (let i = 0; i < a.length; i++) { const j = (i + 1) % a.length; if (a[i][0] === a[j][0] && a[i][1] === a[j][1]) continue; p.push(x0, ...a[i], x0, ...a[j], x1, ...b[j], x0, ...a[i], x1, ...b[j], x1, ...b[i]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
  const yuz = (n, x, rr, arka) => { const s = sekil(n.filter(([a, b], i) => { const [c, d] = n[(i + 1) % n.length]; return a !== c || b !== d; }).map(([y, z]) => [-z, y])); if (rr) s.holes.push(yuvDelik(0, 0, rr)); const g = xEkseni(new THREE.ShapeGeometry(s, 10)).translate(x, 0, 0); if (arka) { const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } g.computeVertexNormals(); } return g; };
  t.e(sar(K), m); t.e(sar([[dip, B], [S.boyunH, B]]), m); t.e(yuz(K[0][1], -KH, r, true), m); t.e(yuz(K[2][1], dip, r), m); t.e(yuz(B, S.boyunH, r + 0.6), m);
  t.e(new THREE.CylinderGeometry(r + 0.6, r, 0.6, 24, 1, true).rotateZ(-PI / 2).translate(S.boyunH - 0.3, 0, 0), mal('#9ea4a9', { metalness: 0.9, roughness: 0.35, side: THREE.BackSide })); t.e(delikIci(r, S.h - 0.6).rotateZ(-PI / 2).translate((S.boyunH - 0.6 - KH) / 2, 0, 0), disMal(S.adim, { ic: true, ad: 'icdis', renk: ['#3d4246', '#7d8388', '#a4a9ad', '#7d8388', '#474c50'] }));
  // tırtıl: uzun boya koşut dişler, iki kanatta. Tepesi x = 0
  const adim = S.en / S.dis, p = []; for (const sy of [-1, 1]) for (let i = 0; i < S.dis; i++) {
    const z0 = -W + i * adim, z1 = z0 + adim, zt = z0 + adim / 2, uzak = (z) => (sy * z < 0 && Math.hypot(ustL, z) > S.donR ? Math.sqrt(S.donR ** 2 - z * z) : ustL), a = S.boyunBoy / 2 - 0.05, A = (z, x, L) => [x, sy * L, z], q = [A(z0, dip, a), A(zt, 0, a), A(z1, dip, a), A(z0, dip, uzak(z0)), A(zt, 0, uzak(zt)), A(z1, dip, uzak(z1))];
    const uc = (i, j, k) => p.push(...(sy > 0 ? [...q[i], ...q[j], ...q[k]] : [...q[i], ...q[k], ...q[j]])); uc(0, 3, 4); uc(0, 4, 1); uc(1, 4, 5); uc(1, 5, 2); uc(3, 5, 4);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); t.e(g, mal('#d9dde0', { metalness: 0.9, roughness: 0.38 }));
});
/** Duruş açısı (X ekseni çevresinde): 0 yan, −90° kilitli */
export const durusAci = (k) => -k * PI / 2;
export function yap({ kilit = 0 } = {}) {
  const grup = new THREE.Group(), govde = agla(kalipVer(), 't-somun'); govde.rotation.x = durusAci(kilit); grup.add(govde);
  return { grup, oynar: { govde, kilitle: (k) => { govde.rotation.x = durusAci(k); } }, uclar: { dis: { konum: V(S.boyunH, 0, 0), yon: V(1, 0, 0), tur: 'dis', d: S.d }, dudak: { konum: V(0, 0, 0), yon: V(1, 0, 0), tur: 'oturma' } } };
}
