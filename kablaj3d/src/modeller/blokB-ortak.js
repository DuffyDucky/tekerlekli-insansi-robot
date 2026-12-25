// Blok B modellerinin (ders 5, 6, 7) ortak parçaları: direnç, diyot, transistör, başlık, yazı, gösterge. Hepsi KAPALI yüzey verir (vitrin-blokB.mjs denetler).
import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, zar, gKutu, gSil, gTorna, gCek, gPin, gBaslik, gKart, boya, sekil, Topla } from './ortak.js';
import { gHortum as gHortumA, gLehimK } from './blokA-ortak.js';
/** blokA'nın kapalı borusu, yüzleri dışa dönük (oradakinin üçgenleri içe bakar; onaylı derslerin görüntüsü değişmesin diye orada bırakıldı) */
export function gHortum(...a) { const g = gHortumA(...a), ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); return g; }

export const KALEM = '"Segoe Print", "Ink Free", "Comic Sans MS", cursive';
/** Köşe renkli mat plastik (tek çizimde çok renk) */
export const renkli = (rough = 0.45) => mal('#ffffff', { vertexColors: true, roughness: rough });
/** gTorna profilinin her dilimine ayrı renk: renk(i) */
export function boyaDilim(g, dilim, n, renk) { const a = new Float32Array(g.attributes.position.count * 3), k = (n + 1) * 2, c = new THREE.Color(); for (let i = 0; i < dilim; i++) { c.set(renk(i)); for (let j = 0; j < k; j++) a.set([c.r, c.g, c.b], (i * k + j) * 3); } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g; }
export const birlestir = (t, g, m, k = {}) => t.e(g, m, k.x, k.y, k.z, k.rx, k.ry, k.rz);

// ---------------------------------------------------------------- direnç
const R = { siyah: '#141414', kahve: '#6b3a1c', kirmizi: '#c02222', turuncu: '#e07a1e', sari: '#e3c21b', yesil: '#2e9e4f', mavi: '#2461b8', mor: '#6a3f9c', gri: '#8a8d90', beyaz: '#eef0ee', altin: '#a87a1c' };
const RAKAM = ['siyah', 'kahve', 'kirmizi', 'turuncu', 'sari', 'yesil', 'mavi', 'mor', 'gri', 'beyaz'];
/** Kayıttaki değerler (Ω) */
export const DEGER = { 270: 270, '2k2': 2200, '4k7': 4700, '5k1': 5100, '6k8': 6800, '10k': 10000, '18k': 18000, '47k': 47000 };
export const DEGER_YAZI = { 270: '270 Ω', '2k2': '2,2 kΩ', '4k7': '4,7 kΩ', '5k1': '5,1 kΩ', '6k8': '6,8 kΩ', '10k': '10 kΩ', '18k': '18 kΩ', '47k': '47 kΩ' };
/** Ω → halka renk adları. 4 halka: iki rakam, çarpan, altın (%5). 5 halka: üç rakam, çarpan, kahverengi (%1). */
export function halkalar(ohm, n = 4) { const b = n - 2; let u = 0, v = ohm; while (v >= 10 ** b) { v /= 10; u++; } while (v < 10 ** (b - 1)) { v *= 10; u--; } const s = String(Math.round(v)).split('').map((r) => RAKAM[+r]); return [...s, u === -1 ? 'altin' : RAKAM[u], n === 4 ? 'altin' : 'kahve']; }
/** Direnç gövdesi, X ekseninde, ilk halka −X ucunda. halka 4: bej (karbon), 5: mavi (metal film) */
export function gDirenc(deger, halka = 4, n = 12) {
  return bir(`gDirenc${deger}|${halka}|${n}`, () => {
    const h = halkalar(DEGER[deger], halka), zemin = halka === 4 ? '#d9be8f' : '#3f9fc4', yer = halka === 4 ? [-2.3, -0.85, 0.3, 2.3] : [-2.3, -1.15, -0.25, 0.65, 2.3], P = [[0, -3.12], [0.62, -3.12], [0.98, -2.95]], renk = [zemin, zemin];
    const r = (x) => { const a = Math.abs(x); return a > 2.9 ? 0.98 : a > 1.8 ? 1.14 : a > 1.5 ? 0.95 + (a - 1.5) / 0.3 * 0.19 : 0.95; }, ek = (x, c) => { P.push([r(x), x]); renk.push(c); };
    let son = -2.95; yer.forEach((x, i) => { const w = halka === 4 ? 0.29 : 0.24, a = x - w, b = x + w; for (const k of [-1.8, -1.5, 1.5, 1.8]) if (k > son + 0.01 && k < a - 0.01) ek(k, zemin); ek(a, zemin); ek(b, R[h[i]]); son = b; }); for (const k of [-1.8, -1.5, 1.5, 1.8]) if (k > son + 0.01) ek(k, zemin);
    P.push([0.98, 2.95], [0.62, 3.12], [0, 3.12]); renk.push(zemin, zemin, zemin); return boyaDilim(gTorna(P, 'x', n, { kes: 75 }), P.length - 1, n, (i) => renk[i]);
  });
}
/** Kart bacağı: gövde ucundan (x0, y) dışa, köşeden aşağı (x1, dip). Sac ucu kapalı. */
export const gBacakYat = (x0, x1, y, dip, r = 0.28, seg = 6, n = 5) => { const s = Math.sign(x1 - x0), b = Math.min(0.7, Math.abs(x1 - x0) * 0.6, y * 0.8); return gHortum([V(x0, y, 0), V((x0 + x1 - s * b) / 2, y, 0), V(x1 - s * b, y, 0), V(x1 - s * b * 0.2, y - b * 0.2, 0), V(x1, y - b, 0), V(x1, (y - b + dip) / 2, 0), V(x1, dip, 0)], r, seg, n); };
/** Karta yatık direnç: merkez (x, z), bacaklar ± 5,08; y0 kart üstü. ry 0: X boyunca, −π/2: Z boyunca (ilk halka −Z'de) */
export function direncYatik(t, deger, x, y0, z, ry = 0, dip = -2.6, n = 10) { t.e(gDirenc(deger, 4, n), renkli(), x, y0 + 1.2, z, 0, ry); for (const s of [-1, 1]) t.e(gBacakYat(s * 3, s * 5.08, 1.2, dip), M.kalay(), x, y0, z, 0, ry); }

// ---------------------------------------------------------------- diyot (DO-41 / DO-15); anot −X, katot (bant) +X
export const DIYOT = { '1N4007': { boy: 5.1, r: 1.33, bacak: 0.4, bant: '#c9cdd0' }, '1N5819': { boy: 5.1, r: 1.33, bacak: 0.4, bant: '#c9cdd0' }, P6KE18A: { boy: 6.8, r: 1.65, bacak: 0.42, bant: '#c9cdd0' } };
export function diyotGovde(t, tur, x = 0, y = 0, z = 0, ry = 0) {
  const d = DIYOT[tur], L = d.boy, C = 2 * PI * d.r, m = bir('diyot' + tur, () => new THREE.MeshPhysicalMaterial({ roughness: 0.34, clearcoat: 0.4, clearcoatRoughness: 0.3, map: doku(C, L, (c) => { c.fillStyle = '#15161a'; c.fillRect(0, 0, C, L); c.fillStyle = d.bant; c.fillRect(0, 0.45, C, 1); const uz = L - 2, e = Math.min(1.45, uz / (tur.length * 0.52)); for (let i = 0; i < 3; i++) yaz(c, tur, (i + 0.5) * C / 3, 1.7 + uz / 2, e, { renk: '#f2f3f1', kalin: 700, don: -PI / 2 }); }, 90) }));
  t.e(gTorna([[0, -L / 2], [d.r - 0.18, -L / 2], [d.r, -L / 2 + 0.18], [d.r, L / 2 - 0.18], [d.r - 0.18, L / 2], [0, L / 2]], 'x', 20, { kes: 60 }), fiz('#15161a', { roughness: 0.34, clearcoat: 0.4 }), x, y, z, 0, ry); t.e(gSil(d.r + 0.012, d.r + 0.012, L - 0.4, 'x', 24), m, x, y, z, 0, ry);
}
/** Karta yatık diyot: bacak aralığı 10,16, katot +X yönünde (ry ile döner) */
export function diyotYatik(t, tur, x, y0, z, ry = 0, dip = -2.6) { const d = DIYOT[tur], y = d.r + 0.05; diyotGovde(t, tur, x, y0 + y, z, ry); for (const s of [-1, 1]) t.e(gBacakYat(s * (d.boy / 2 - 0.1), s * 5.08, y, dip, d.bacak), M.kalay(), x, y0, z, 0, ry); }

// ---------------------------------------------------------------- BC337 (TO-92): düz yüz +Z'ye bakar, soldan sağa C B E; gövde altı y = 0
export function bcGovde(t, x = 0, y = 0, z = 0) {
  const s = new THREE.Shape(); s.absarc(0, 0, 2.3, -0.5, PI + 0.5, false); s.closePath(); t.e(gCek(s, 4.6, 0.15, 1, 14).rotateX(-PI / 2), M.cip(), x, y, z);
  const w = 3.7; t.e(gKutu(w, 3.8, 0.04), bir('bcYazi', () => new THREE.MeshStandardMaterial({ roughness: 0.7, map: doku(w, 3.8, (c) => { c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, w, 3.8); yaz(c, 'BC', w / 2, 0.85, 1.15, { renk: '#d9dcdf', kalin: 700 }); yaz(c, '337-40', w / 2, 2.1, 1.12, { renk: '#d9dcdf', kalin: 700 }); }, 90) })), x, y + 2.3, z + 1.1);
}
/** Üç bacak; dış ikisi yana açılıp 2,54 aralığa iner. dip: bacak ucu (gövde altına göre) */
export function bcBacak(t, x, y, z, dip, seg = 6) { for (const s of [-1, 0, 1]) { const a = s * 1.27, b = s * 2.54, u = Math.min(2.4, -dip * 0.6); t.e(s ? gHortum([V(a, 0.3, 0), V(a, -0.35, 0), V((a + b) / 2, -u * 0.62, 0), V(b, -u, 0), V(b, (dip - u) / 2, 0), V(b, dip, 0)], 0.24, seg, 6) : gSil(0.24, 0.24, 0.3 - dip, 'y', 6).translate(0, (0.3 + dip) / 2, 0), M.kalay(), x, y, z); } }

// ---------------------------------------------------------------- lehim
/** Az üçgenli kapalı lehim tepesi, y 0..h */
export const gLehimAz = (r, h, n = 8) => bir(`gLehimAz${r}|${h}|${n}`, () => gTorna([[0, 0], [r, 0], [r * 0.68, h * 0.55], [r * 0.36, h], [0, h * 1.03]], 'y', n, { kes: 62 }));
export { gLehimK };

// ---------------------------------------------------------------- 7 parçalı gösterge
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g' };
/** Işıklı hane yazısı: metin sağa yaslı; nokta haneyle birlikte yazılır */
export function yedili(c, metin, sag, y, w, h, ara, renk, sonuk) {
  const t = h * 0.13, o = t / 2, H = (b) => [[o, b], [t, b - o], [w - t, b - o], [w - o, b], [w - t, b + o], [t, b + o]], D = (a, p, q) => [[a, p], [a + o, p + o], [a + o, q - o], [a, q], [a - o, q - o], [a - o, p + o]], S = { a: H(o), g: H(h / 2), d: H(h - o), f: D(o, o, h / 2), b: D(w - o, o, h / 2), e: D(o, h / 2, h - o), c: D(w - o, h / 2, h - o) }, L = [], N = new Set();
  for (const k of String(metin).replace(',', '.')) k === '.' ? N.add(L.length - 1) : L.push(k);
  L.forEach((k, i) => { const x = sag - (L.length - i) * ara + ara - w; for (const s of 'abcdefg') { c.fillStyle = (SEG[k] || '').includes(s) ? renk : sonuk; c.beginPath(); S[s].forEach(([a, b], j) => { const q = x + a + (h - b) * 0.09, r = y + b; j ? c.lineTo(q, r) : c.moveTo(q, r); }); c.fill(); } daire(c, x + w + (ara - w) * 0.5, y + h - o, t * 0.62, N.has(i) ? renk : sonuk); });
}
/** Yazılı ince levha (kapalı): boyut w × h, yüzü +Z, merkez 0 */
export const levha = (ad, w, h, ciz, px = 30, o = {}) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(w, h), bir('levha' + ad, () => new THREE.MeshStandardMaterial({ roughness: 0.6, ...o, map: doku(w, h, ciz, px) }))); g.userData.yaprak = true; g.name = 'yazi'; g.receiveShadow = true; return g; };
/** Kâğıt bant üstüne kalem yazısı. Segoe Print'te mürekkebin payı (yazı boyunun katı): büyük harf 0,51, Ö Ü İ noktası 0,73 yukarı; harf 0,28, Ş Ç J kuyruğu 0,51 aşağı.
 *  Mürekkep 0,2 mm payla banda sığmıyorsa bant büyür, yazı ortalanır (yoksa ÖN'ün noktası koyu pertinaksta kaybolup ON okunuyordu). */
export const bantYazi = (c, s, x, y, w, h, e, o = {}) => { const up = e * (/[ÖÜİ]/.test(s) ? 0.73 : 0.51), alt = e * (/[ŞÇJğşçgjpy]/.test(s) ? 0.51 : 0.28), sig = !h || Math.max(up, alt) + 0.2 <= h / 2, H = sig ? h : Math.max(h, up + alt + 0.4), { don, ...yo } = o;
  c.save(); c.translate(x, y); if (don) c.rotate(don); c.fillStyle = '#efe6c8'; c.fillRect(-w / 2, -H / 2, w, H); yaz(c, s, 0, sig ? 0 : (up - alt) / 2, e, { font: KALEM, kalin: 700, renk: '#1a1c22', ...yo }); c.restore(); };

// ---------------------------------------------------------------- küçük pertinaks (her delik ayrı ada); delikler n × m, 2,54 aralık, ortalı
export function kucukPertinaks(t, ad, w, d, n, m, { y = 0, T = 1.6, delik = [], ustYaz, tohum = 4 } = {}) {
  const A = 2.54, yer = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = (i - (n - 1) / 2) * A, z = (j - (m - 1) / 2) * A; if (delik.every(([a, b, r]) => Math.hypot(a - x, b - z) > r + 1.1)) yer.push([x, z]); }
  const ciz = (ters) => (c) => { const r = zar(tohum + (ters ? 6 : 0)); c.fillStyle = '#b05c26'; c.fillRect(0, 0, w, d); for (let i = 0; i < w * d / 3.2; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,200,150,.07)' : 'rgba(90,35,10,.07)'; c.lineWidth = 0.08 + r() * 0.15; const x = r() * w, y = r() * d, l = 1 + r() * 5, e = r() > 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (e ? l : 0), y + (e ? 0 : l)); c.stroke(); } for (const [x, z] of yer) { const q = w / 2 + (ters ? -x : x); daire(c, q, z + d / 2, ters ? 1 : 0.62, ters ? '#d9a08c' : '#c97d45'); daire(c, q, z + d / 2, 0.5, '#2a1206'); } if (!ters && ustYaz) ustYaz(c); };
  const k = gKart(w, d, T, { r: 0.4, delik }); for (const [q, g] of [[0, k.ust], [1, k.alt]]) t.e(g, bir('kucukPer' + ad + q, () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(w, d, ciz(!!q), 29) })), 0, y, 0); t.e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, y, 0); return yer;
}
/** SMD gövde, üstünde yazı (221, 302 …); uzun eksen Z */
export function smdYazi(t, yazi, x, y, z, ry, w, l) { t.e(gKutu(w, 0.5, l * 0.66), M.siyah(), x, y + 0.27, z, 0, ry); const s = Math.sin(ry), c = Math.cos(ry); for (const k of [-1, 1]) t.e(gKutu(w * 1.02, 0.54, l * 0.2), M.kalay(), x + k * l * 0.41 * s, y + 0.28, z + k * l * 0.41 * c, 0, ry); if (yazi) t.e(gKutu(w * 0.9, 0.02, l * 0.56), bir('smdY' + yazi, () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(1.2, 1.2, (q) => { q.fillStyle = '#17181a'; q.fillRect(0, 0, 1.2, 1.2); yaz(q, yazi, 0.6, 0.62, 0.62, { renk: '#eceeee', kalin: 700, don: -PI / 2 }); }, 60) })), x, y + 0.53, z, 0, ry); }
export { gPin, gBaslik };
