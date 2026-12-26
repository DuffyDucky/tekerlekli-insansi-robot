// Alt katın parçaları: kart (kablaj modeli + deliklerine göre taban), uzatma burcu, akü, cırt kayış, etek braketi, kat burcu, M5 set vida, geniş pul, takoz.
// Vidalı parçalarda +X dışa (alete) bakar. Ölçüler bolumler/alt-kat-olcu.js; "tahmin" yazanlar görünüm içindir.
import * as THREE from 'three';
import { V, mal, ag, kutu, doku } from '../yardim.js';
import * as bts from 'kablaj3d/src/modeller/bts7960.js';
import * as xl from 'kablaj3d/src/modeller/xl4016.js';
import { gKart } from './ortak.js';
import { UZAT, AKU, KAYIS, ETEK, KBURC, KART_T, RAY_UST } from '../bolumler/alt-kat-olcu.js';
const PI = Math.PI, xe = (g) => g.rotateY(PI / 2), alti = (af) => { const s = new THREE.Shape(), r = af / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; }, delik = (s, r) => { s.holes.push(new THREE.Path().absarc(0, 0, r, 0, 2 * PI, true)); return s; };
const cek = (s, x0, x1, pah = 0.15) => xe(new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - 2 * pah, bevelEnabled: true, bevelThickness: pah, bevelSize: pah, bevelOffset: -pah, bevelSegments: 1, curveSegments: 24 }).translate(0, 0, x0 + pah)), sil = (r, x0, x1, m, n = 28) => ag(new THREE.CylinderGeometry(r, r, x1 - x0, n).rotateZ(-PI / 2).translate((x0 + x1) / 2, 0, 0), m);
const celik = () => mal('#b4bac0', { metalness: 0.55, roughness: 0.5 }), pirinc = () => mal('#c79f4a', { metalness: 0.7, roughness: 0.42 }), ic = () => mal('#23262a', { roughness: 0.9 });
/** Etiket: üstten, robotun önünden bakınca düz okunur */
const serit = (yazi, w, d, renk, metin = '#16191c') => { const a = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.7, map: doku(w, d, (c) => { c.fillStyle = renk; c.fillRect(0, 0, w, d); c.fillStyle = metin; c.font = `800 ${d * 0.62}px "Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, w / 2, d * 0.54, w * 0.94); }, 14) })); a.receiveShadow = true; return a; };
function xlYuz(c) {
  c.fillStyle = '#14568f'; c.fillRect(0, 0, 65, 45); c.fillStyle = 'rgba(80,170,220,.13)'; c.fillRect(9, 15, 16, 24); c.fillRect(40, 14, 16, 24); const b = '#eef3f6', y = (t, x, z, h) => { c.fillStyle = b; c.font = `700 ${h}px Arial,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, z); };
  for (const x of [3.5, 61.5]) for (const z of [9.5, 35.5]) { c.fillStyle = b; c.beginPath(); c.arc(x, z, 3, 0, 7); c.fill(); c.fillStyle = '#c3c8cc'; c.beginPath(); c.arc(x, z, 2.4, 0, 7); c.fill(); } y('IN', 9, 41.2, 5.2); y('OUT', 55.2, 41.2, 5.2); y('Radj', 36, 42.6, 2);
}
/** tur: 'bts' | 'xl'. Üç güç kartı aynı model, tabanı plakadaki deliklere göre (65 × 45, delikler 58 × 26) */
export function kart(tur, etiket) {
  if (tur === 'bts') return { grup: bts.yap().grup };
  const g = xl.yap().grup, T = KART_T; for (const a of [...g.children]) { if (!a.isMesh || a.isInstancedMesh) continue; a.geometry.computeBoundingBox(); const b = a.geometry.boundingBox; if (b.max.x - b.min.x > 60.5 && b.max.y < -10) g.remove(a); }   // satıcı fotoğrafındaki taban (delikleri plakaya uymuyor)
  const k = gKart(65, 45, T, { r: 0.8, delik: [-29, 29].flatMap((x) => [-13, 13].map((z) => [x, z, 1.6])) }); g.add(ag(k.ust, new THREE.MeshStandardMaterial({ roughness: 0.42, map: doku(65, 45, xlYuz, 20) }), 0, -11.75, 0), ag(k.alt, mal('#14568f', { roughness: 0.4 }), 0, -11.75, 0), ag(k.yan, mal('#8fa38a', { roughness: 0.7 }), 0, -11.75, 0));
  const s = serit(etiket, 41, 13.4, /5 V/.test(etiket) ? '#5fb0f0' : '#f2cd3d'); s.position.set(0, 11.5, -12.6); g.add(s); return { grup: g };
}
/** Uzatma burcu: orijin alttaki burca basan yüz, +X yukarı; erkek ucu −X'te */
export function uzat() { const g = new THREE.Group(), m = mal('#3a3d42', { roughness: 0.55 }); g.add(ag(cek(delik(alti(UZAT.af), 1.55), 0, UZAT.boy), m), sil(1.45, -UZAT.erkek, 0, mal('#55595f', { roughness: 0.6 })), sil(1.5, 2, UZAT.boy - 5, ic())); return { grup: g }; }
/** Akü: orijin altının ortası (boyuna ortası, kutuplar hariç). Kutuplar +Z yüzünde, bantlı */
export function aku() {
  const g = new THREE.Group(), w = 2 * AKU.x, h = AKU.y[1] - AKU.y[0], d = AKU.z[1] - AKU.z[0], z1 = d / 2, m = mal('#2f5d8c', { roughness: 0.5 }), k = mal('#23272c', { roughness: 0.6 }); g.add(kutu(w, h, d - 16, m, 0, h / 2, -8, 4), kutu(w, h, 18, k, 0, h / 2, z1 - 9, 4));
  const e = serit('AKÜ  12,8 V  20 Ah', 130, 26, '#e9edf0'); e.position.set(0, h + 0.15, 8); const e2 = serit('LiFePO4 · 3 kg', 84, 14, '#2f5d8c', '#e9edf0'); e2.position.set(0, h + 0.15, 34); g.add(e, e2);
  for (const s of [1, -1]) { const x = s * AKU.kutup[0], y = AKU.kutup[1] - AKU.y[0], r = mal(s < 0 ? '#c62f2f' : '#1b1d20', { roughness: 0.7 }); g.add(ag(new THREE.CylinderGeometry(9, 9, 8, 28).rotateX(PI / 2), r, x, y, z1 + 4), ag(new THREE.CylinderGeometry(9.3, 9.3, 1.2, 28).rotateX(PI / 2), mal('#e8c33a', { roughness: 0.7 }), x, y, z1 + 3)); }
  return { grup: g };
}
/** Şerit: orta çizgisi (x, y) düzleminde, eni z'de. Aynı nokta sayısıyla yeniden çizilir */
export function seritGeo(n, en = KAYIS.en, t = KAYIS.t) {
  const p = [], ix = [], N = n.length; for (let i = 0; i < N; i++) { const a = n[Math.max(0, i - 1)], b = n[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ny = (b[0] - a[0]) / l * t / 2, nx = -(b[1] - a[1]) / l * t / 2; for (const [s, z] of [[1, -1], [1, 1], [-1, 1], [-1, -1]]) p.push(n[i][0] + s * nx, n[i][1] + s * ny, z * en / 2); }
  for (let i = 0; i < N - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 4 + k, b = i * 4 + (k + 1) % 4; ix.push(a, b, a + 4, b, b + 4, a + 4); } const e = (N - 1) * 4; ix.push(0, 2, 1, 0, 3, 2, e, e + 1, e + 2, e, e + 2, e + 3); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); const q = g.toNonIndexed(); q.computeVertexNormals(); g.dispose(); return q;
}
const kumas = () => mal('#2a2d32', { roughness: 0.95, side: THREE.DoubleSide });
/** Eşit aralıklı n + 1 nokta */
export function esit(l, n) { const c = new THREE.CatmullRomCurve3(l.map(([x, y]) => V(x, y, 0)), false, 'centripetal'); return c.getSpacedPoints(n).map((q) => [q.x, q.y]); }
/** Tepsideki kayış: ikiye katlı, 200 mm. Orijin ortası */
export function kayis() { const g = new THREE.Group(), L = KAYIS.boy / 4; g.add(ag(seritGeo([[-L, 1], [L - 4, 1], [L - 1, 1.6], [L, 3.2], [L - 1, 4.8], [L - 4, 5.4], [-L, 5.4]]), kumas()), kutu(26, 0.5, KAYIS.en - 1, mal('#8d939a', { roughness: 1 }), -L + 14, 6.5, 0)); return { grup: g }; }
export function kayisSerit() { return ag(new THREE.BufferGeometry(), kumas()); }
/** Etek braketi: orijin M6 deliğinin ekseni × rayın üstü. +X robotun dışına, dış ucu aşağı dönük, ucunda perçin somun */
export function etek() {
  const g = new THREE.Group(), a = ETEK.x[0] - ETEK.m6, b = ETEK.x[1] - ETEK.m6, m = mal('#b3b9bf', { metalness: 0.6, roughness: 0.45 }), s = new THREE.Shape(); s.moveTo(a, -ETEK.en / 2); s.lineTo(b, -ETEK.en / 2); s.lineTo(b, ETEK.en / 2); s.lineTo(a, ETEK.en / 2); s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, 3.3, 0, 2 * PI, true)); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: ETEK.t, bevelEnabled: false, curveSegments: 24 }).rotateX(-PI / 2), m));
  const h = ETEK.y[1] - ETEK.y[0] - ETEK.t, f = new THREE.Shape(); f.moveTo(-ETEK.en / 2, -h); f.lineTo(ETEK.en / 2, -h); f.lineTo(ETEK.en / 2, 0); f.lineTo(-ETEK.en / 2, 0); f.closePath(); const y = ETEK.somunY - RAY_UST; f.holes.push(new THREE.Path().absarc(0, y, 2.4, 0, 2 * PI, true)); g.add(ag(xe(new THREE.ExtrudeGeometry(f, { depth: ETEK.t, bevelEnabled: false, curveSegments: 24 })).translate(b - ETEK.t, 0, 0), m));
  const q = new THREE.Group(), c = celik(); const k = delik(new THREE.Shape().absarc(0, 0, 3.5, 0, 2 * PI), 1.5); q.add(ag(xe(new THREE.ExtrudeGeometry(k, { depth: 0.8, bevelEnabled: false })), c)); q.add(ag(new THREE.CylinderGeometry(2.4, 2.4, 7, 24, 1, true).rotateZ(-PI / 2).translate(-3.5, 0, 0), c)); q.position.set(b, y, 0); g.add(q); return { grup: g };
}
/** Kat burcu: orijin raya basan yüz, +X yukarı */
export function katBurcu() { const g = new THREE.Group(), L = KBURC.boy; g.add(ag(cek(delik(alti(KBURC.af), 2.5), 0, L, 0.35), pirinc()), sil(2.45, 9, L - 9, ic())); return { grup: g }; }
/** M5 set vida: +X burçtan dışarı; 0 burcun yüzü */
export function saplama() { const g = new THREE.Group(), a = -(KBURC.saplama - KBURC.disari), b = KBURC.disari; g.add(sil(2.5, a, b - 0.4, new THREE.MeshStandardMaterial({ metalness: 0.5, roughness: 0.55, map: doku(4, KBURC.saplama, (c) => { c.fillStyle = '#9aa0a6'; c.fillRect(0, 0, 4, 20); c.fillStyle = '#50555b'; for (let i = 0; i < 24; i++) c.fillRect(0, i * KBURC.adim, 4, 0.34); }, 16) })), sil(2.15, b - 0.4, b, celik())); { const s = alti(2.5), q = ag(xe(new THREE.ShapeGeometry(s)).translate(b + 0.02, 0, 0), ic()); g.add(q); } return { grup: g }; }
/** Geniş pul: 0 … pulH, +X */
export function genisPul() { const g = new THREE.Group(); g.add(ag(cek(delik(new THREE.Shape().absarc(0, 0, KBURC.pulR, 0, 2 * PI), 2.65), 0, KBURC.pulH, 0.1), mal('#d3d7da', { metalness: 0.6, roughness: 0.42 }))); return { grup: g }; }
/** Teker takozu: kama. Orijin tabanının ortası, dik yüzü −Z'de (tekerden yana), eğimi yok; üstünde lastiğe değen eğik yüz */
export function takoz() { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(44, 0); s.lineTo(44, 34); s.lineTo(30, 34); s.closePath(); const g = new THREE.Group(); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: 44, bevelEnabled: false }).translate(-22, 0, -22).rotateY(-PI / 2), mal('#d9822b', { roughness: 0.75 }))); return { grup: g }; }
