// Aynı parçanın çoğu için: geometri + malzeme bir kez üretilir (kalıp), sonra tek tek (agla) ya da InstancedMesh olarak (ornekle) kullanılır.
// Dokular DataTexture ile: tarayıcı olmadan (node sınaması) da çalışır.
import { THREE, PI, Topla, bir } from './ortak.js';

/** f(Topla) bir kez koşar. Dönen: [[geometri, malzeme], ...] */
export const kalip = (ad, f) => bir('kalip:' + ad, () => { const t = new Topla(), g = new THREE.Group(); f(t); t.bitir(g, ad); return g.children.map((m) => [m.geometry, m.material]); });
export function agla(k, ad = '') { const g = new THREE.Group(); g.name = ad; for (const [geo, m] of k) { const a = new THREE.Mesh(geo, m); a.castShadow = !m.transparent; a.receiveShadow = true; a.name = ad; g.add(a); } return g; }
/** matrisler: [Matrix4]. Sonradan oynatmak için: grup.children.forEach((a) => { a.setMatrixAt(i, M); a.instanceMatrix.needsUpdate = true; }) */
export function ornekle(k, matrisler, ad = '') { const g = new THREE.Group(); g.name = ad; for (const [geo, m] of k) { const a = new THREE.InstancedMesh(geo, m, matrisler.length); matrisler.forEach((M, i) => a.setMatrixAt(i, M)); a.instanceMatrix.needsUpdate = true; a.castShadow = a.receiveShadow = true; a.name = ad; a.computeBoundingSphere(); g.add(a); } return g; }
export const ucgenSay = (o) => { let n = 0; o.traverse((a) => { if (a.isMesh) n += (a.geometry.index ? a.geometry.index.count : a.geometry.attributes.position.count) / 3 * (a.count ?? 1); }); return n; };

const serit = (ad, renkler) => bir('serit:' + ad, () => { const n = renkler.length, d = new Uint8Array(n * 4); renkler.forEach((r, i) => { const c = new THREE.Color(r).convertLinearToSRGB(); d.set([c.r * 255, c.g * 255, c.b * 255, 255], i * 4); }); const t = new THREE.DataTexture(d, 1, n); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; });
/** Diş görünüşü: tur başına bir koyu yiv. v koordinatı mm olmalı (gTorna öyle verir). ic: deliğin içi */
export const disMal = (adim, o = {}) => bir('dis' + adim + JSON.stringify(o), () => { const r = o.renk || ['#5f656a', '#a9afb4', '#e4e7e9', '#d0d4d7', '#a2a8ad', '#6a7075'], m = serit((o.ad || 'celik') + adim, r).clone(); m.repeat.set(1, 1 / adim); m.needsUpdate = true; return new THREE.MeshStandardMaterial({ map: m, metalness: o.metal ?? 0.9, roughness: o.puruz ?? 0.38, side: o.ic ? THREE.BackSide : THREE.FrontSide }); });
/** Delik içi silindiri (ekseni Y, iki ucu açık), v koordinatı mm: disMal'in çizgileri gerçek adımda görünür. Gövdedeki delik bundan biraz geniş açılır, yoksa iki duvar birbirine karışır */
export const delikIci = (r, h, n = 24) => { const g = new THREE.CylinderGeometry(r, r, h, n, 1, true), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, u.getY(i) * h); return g; };
/** Altıgen noktaları: af anahtar ağzı */
export const altigen = (af, a0 = 0) => Array.from({ length: 6 }, (_, i) => { const a = a0 + i * PI / 3, r = af / Math.sqrt(3); return [Math.cos(a) * r, Math.sin(a) * r]; });
/** z'ye çekilmiş biçimi +X eksenine çevirir (biçimin y'si y kalır) */
export const xEkseni = (g) => g.rotateY(PI / 2);
/** Poligon alanı (delikler ters işaretli eklenir) */
export const alan = (n) => { let a = 0; for (let i = 0; i < n.length; i++) { const [x, y] = n[i], [p, q] = n[(i + 1) % n.length]; a += x * q - p * y; } return a / 2; };
