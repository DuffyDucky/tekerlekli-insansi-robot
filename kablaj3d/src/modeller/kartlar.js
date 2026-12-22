// Üst kattaki öbür kartlar (CAD'de düz bloktu): tanınır konektörler, yongalar ve üstünde adı. Yerleri CAD kutusundan gelir, yerleşim yaygın görünümdür.
// Bu alıştırmada tutulmazlar; ad ve görev CAD parça adından okunur (adlar.js).
import { THREE, PI, mal, M, bir, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gPin, gKart, gBaslik, Topla, dizi, direnc, basYildiz, zar } from './ortak.js';
const A = 2.54, T = 1.6;
function kart(t, ad, w, d, renk, ciz, delikler) {
  const k = gKart(w, d, T, { r: 1.2, delik: delikler }), yan = mal(renk, { roughness: 0.6 });
  t.e(k.ust, bir('kartUst' + ad, () => new THREE.MeshStandardMaterial({ roughness: 0.42, map: doku(w, d, (c) => { c.fillStyle = renk; c.fillRect(0, 0, w, d); ciz(c); for (const [x, z] of delikler) { daire(c, x + w / 2, z + d / 2, 2.5, '#c9cdd0'); } }, 18) })), 0, 0, 0); t.e(k.alt, yan, 0, 0, 0); t.e(k.yan, yan, 0, 0, 0);
}
const yollar = (c, w, d, n, renk) => { const z = zar(n); for (let i = 0; i < 26; i++) { const x = z() * w, y = z() * d, u = 3 + z() * 9, e = z() > 0.5 ? 1 : -1; cizgi(c, [[x, y], [x + u * 0.5, y], [x + u, y + e * u * 0.5]], 0.28, renk); } };
/** Vidalı klemens: n göz, ağız +Z'ye (yon = 1) ya da −Z'ye bakar */
function klemens(t, x, z, n, yon, renk = '#3f9a3a') {
  const m = mal(renk, { roughness: 0.4 }), a = 5.08, w = n * a; t.e(gKutu(w, 6.2, 8, 0.3, 2), m, x, T + 3.1, z); t.e(gKutu(w, 3.6, 5.6, 0.3, 2), m, x, T + 7.6, z - yon * 0.9);
  for (let i = 0; i < n; i++) { const q = x + (i - (n - 1) / 2) * a; t.e(gKutu(3.1, 3.2, 0.3), M.ic(), q, T + 2.9, z + yon * 3.95); t.e(gKutu(2.6, 2.2, 0.3), M.kalay(), q, T + 2.4, z + yon * 3.85); basYildiz(t, 1.6, 0.8, q, T + 9.35, z - yon * 0.9); }
}
function yonga(t, x, z, w, d, h, bacak, yan = 0.7) { t.e(gKutu(w, h, d, 0.15, 1), M.cip(), x, T + 0.25 + h / 2, z); t.e(gSil(0.35, 0.35, 0.02, 'y', 12), mal('#55585c'), x - w / 2 + 0.8, T + 0.26 + h, z + d / 2 - 0.8); const n = Math.floor(w / bacak); for (let i = 0; i < n; i++) for (const s of [-1, 1]) t.e(gKutu(bacak * 0.42, 0.16, yan * 2), M.kalay(), x + (i - (n - 1) / 2) * bacak, T + 0.3, z + s * (d / 2 + yan * 0.6)); }
function kondansator(t, x, z, r, h) { t.e(gTorna([[r * 0.94, 0], [r, 0.4], [r, 1.2], [r * 0.94, 1.6], [r, 2], [r, h - 0.5], [r * 0.9, h]], 'y', 36, { kes: 40 }), mal('#20262e', { roughness: 0.4 }), x, T, z); t.e(gSil(r * 0.88, r * 0.88, 0.1, 'y', 32), M.kalay(), x, T + h, z); for (const a of [0, PI / 2]) t.e(gKutu(r * 1.4, 0.06, 0.25), M.cip(), x, T + h + 0.05, z, 0, a); }
/** 3 sıralı servo başlığı: önden arkaya sarı (sinyal), kırmızı (artı), siyah (eksi) */
function servo(bas, pin, x, z, n) { for (let i = 0; i < n; i++) ['#e3b71f', '#c02a2a', '#202225'].forEach((r, j) => { const p = [x + (i - (n - 1) / 2) * A, z + (1 - j) * A]; (bas[r] ||= []).push([p[0], T, p[1]]); pin.push([p[0], T - 2, p[1]]); }); }
function sira(bas, pin, x, z, n, eksen = 'x') { for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * A, p = eksen === 'x' ? [x + o, z] : [x, z + o]; (bas['#17181a'] ||= []).push([p[0], T, p[1]]); pin.push([p[0], T - 2, p[1]]); } }
const YAP = {
  pca(t, b, p) { const w = 62.2, d = 25.4; kart(t, 'pca', w, d, '#1c4f9a', (c) => { yollar(c, w, d, 3, 'rgba(120,175,235,.3)'); yaz(c, 'PCA9685 · 16 SERVO', 22, 3, 2.3, { renk: '#fff', kalin: 600 }); for (let i = 0; i < 16; i++) yaz(c, String(i), 9 + Math.floor(i / 4) * 2.6 + i * A, 14.2, 1.4, { renk: '#fff' }); }, [[-28, -9.5], [28, -9.5], [-28, 9.5], [28, 9.5]]);
    for (let g = 0; g < 4; g++) servo(b, p, 9 - w / 2 + 3.81 + g * (4 * A + 2.6), 6.6, 4); sira(b, p, -w / 2 + 2.2, 0, 6, 'z'); sira(b, p, w / 2 - 2.2, 0, 6, 'z'); yonga(t, -9, -3.2, 9.7, 4.4, 1, 0.65); klemens(t, 16, -7.6, 2, -1); kondansator(t, 4.5, -5.6, 4, 9.5); },
  bno(t, b, p) { const w = 27, d = 20; kart(t, 'bno', w, d, '#1d3f8f', (c) => { yollar(c, w, d, 5, 'rgba(120,165,235,.3)'); yaz(c, 'BNO055', 13.5, 3.2, 2.4, { renk: '#fff', kalin: 700 }); cizgi(c, [[21, 8], [24.5, 8]], 0.3, '#fff'); cizgi(c, [[21, 8], [21, 4.8]], 0.3, '#fff'); yaz(c, 'X', 25.4, 8, 1.6, { renk: '#fff' }); }, [[-11, -7.5], [11, -7.5]]);
    yonga(t, 0, -0.6, 5.2, 3.8, 1.1, 0.5, 0.2); yonga(t, -7.5, 0.4, 3, 1.6, 1, 0.95); yonga(t, 7.6, 1.4, 3, 1.6, 1, 0.95); sira(b, p, 0, 8, 10); },
  dag(t, b, p, ad) { const w = 70, d = 50; kart(t, 'dag' + ad, w, d, '#1f4f9c', (c) => { yollar(c, w, d, 9, 'rgba(120,175,235,.26)'); c.fillStyle = 'rgba(205,150,80,.5)'; c.fillRect(5, 13, 60, 5); c.fillRect(5, 20, 60, 5); yaz(c, 'KOL SERVOLARI', 35, 28.4, 3, { renk: '#fff', kalin: 700 }); yaz(c, '6 V  +', 9, 15.5, 2.4, { renk: '#fff' }); yaz(c, '6 V  −', 9, 22.5, 2.4, { renk: '#fff' }); }, [[-31.5, -21.5], [31.5, -21.5], [-31.5, 21.5], [31.5, 21.5]]);
    for (let g = 0; g < 3; g++) servo(b, p, -20 + g * 20, 14.5, 5); klemens(t, -14, -19, 2, -1); klemens(t, 8, -19, 2, -1); kondansator(t, 23, -17.5, 5, 9.2); },
  ara(t, b, p) { const w = 70, d = 50; const del = [[-31.5, -21.5], [31.5, -21.5], [-31.5, 21.5], [31.5, 21.5]]; kart(t, 'ara', w, d, '#2c7a4b', (c) => { for (let x = 3; x < w - 1; x += A) for (let y = 3; y < d - 1; y += A) { daire(c, x, y, 0.85, '#c79a5b'); daire(c, x, y, 0.45, '#12301f'); } c.fillStyle = '#eef2ee'; c.fillRect(20, 21.5, 30, 6.4); yaz(c, 'ARAYÜZ KARTI', 35, 24.8, 3.2, { renk: '#1d3a2a', kalin: 700 }); }, del);
    for (const x of [-15, 12]) { t.e(gKutu(19.4, 3.4, 6.4, 0.3, 1), M.cip(), x, T + 3, 9.5); for (let i = 0; i < 7; i++) for (const s of [-1, 1]) t.e(gKutu(0.5, 3.2, 0.3), M.kalay(), x + (i - 3) * A, T + 1.4, 9.5 + s * 3.8); t.e(gSil(0.8, 0.8, 0.05, 'y', 14), mal('#3a3d41'), x - 9, T + 4.7, 9.5); }
    klemens(t, -18, -19.5, 3, -1); klemens(t, 2, -19.5, 3, -1); sira(b, p, 22, -18, 8); sira(b, p, 0, 20.5, 14); for (let i = 0; i < 6; i++) direnc(t, -22 + i * 4.4, T + 1.3, -9.4, PI / 2, 0, i % 2 ? undefined : ['#d6952a', '#1a1a1a', '#6b3a1c', '#c79a3a']); },
};
/** ad: CAD parça adı → { grup, alt } (grup merkezi x-z'de ortada, tabanı y = 0) ya da null */
export function kartYap(ad) {
  const k = /^PCA9685/.test(ad) ? 'pca' : /^BNO055/.test(ad) ? 'bno' : /^Servo dagitim/.test(ad) ? 'dag' : /^Arayuz karti/.test(ad) ? 'ara' : null; if (!k) return null;
  const grup = new THREE.Group(), t = new Topla(), bas = {}, pin = []; YAP[k](t, bas, pin, k); t.bitir(grup, 'kart-' + k); for (const [r, l] of Object.entries(bas)) grup.add(dizi(gBaslik(), mal(r, { roughness: 0.55 }), l, 'baslik')); if (pin.length) grup.add(dizi(gPin(10.6), M.altin(), pin, 'pin')); return grup;
}
export const KART_AD = /^(PCA9685|BNO055|Servo dagitim|Arayuz karti)/;
