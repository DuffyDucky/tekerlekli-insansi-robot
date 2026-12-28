// Acil stop: mantar baş, somunu, kontak gövdesi, geçici kutusu ve telleri. Baş ile kontağın boyu CAD'den (etek-olcu.js ACIL); somunun, vidaların ve kutunun biçimi temsilî (kayıtta ölçüsü yok).
// Mantar: orijin deliğin ağzı (bandın dış yüzü), +Y dışa. Kontak: aynı orijin. Somun: +X dışa (aşağı) bakar, orijin banda dayanan yüzü. Tel ucu: +X vidaya giren yön, orijin ucun dibi.
import * as THREE from 'three';
import { V, mal, ag, kutu, silindir, torna, doku } from '../yardim.js';
const PI = Math.PI, kirmizi = () => mal('#cf2027', { roughness: 0.35 }), siyah = () => mal('#2c3035', { roughness: 0.65 }), koyu = () => mal('#1b1e21', { roughness: 0.7 }), celik = () => mal('#b9bec3', { metalness: 0.55, roughness: 0.4 });
/** cap: deliğin çapı, bas: { r, h }, boyun: plakanın altında kalan dişli boy */
export function mantar({ cap, bas, boyun = 22 }) {
  const g = new THREE.Group(), r = cap / 2 - 0.2; g.add(silindir(r, r, boyun + 4, siyah(), 0, -(boyun - 4) / 2, 0, 'y', 40)); for (let y = -5; y > -boyun + 1; y -= 2) g.add(silindir(r + 0.12, r + 0.12, 0.8, koyu(), 0, y, 0, 'y', 40));
  g.add(torna([[0, 0], [17, 0], [17, 3], [15, 4.5], [11, 5]], siyah(), 'y', 48), torna([[0, 9], [bas.r - 6, 9], [bas.r, 12], [bas.r, 18], [bas.r - 3, 23.5], [bas.r - 12, bas.h - 0.6], [0, bas.h]], kirmizi(), 'y', 64), silindir(10, 10, 8, celik(), 0, 6, 0, 'y', 32)); return g;
}
/** Altıgen halka somun */
export function halkaSomun({ cap }) { const s = new THREE.Shape(), R = cap / 2 + 6; for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * R, Math.sin(a) * R); } s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, cap / 2 + 0.1, 0, 2 * PI, true)); const g = new THREE.Group(); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: 5, bevelEnabled: true, bevelSize: 0.4, bevelThickness: 0.4, bevelSegments: 1, curveSegments: 24 }).rotateY(PI / 2), mal('#e6e8ea', { roughness: 0.5 }))); return g; }
const yazi = (s, w = 9) => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(w, w, (c) => { c.fillStyle = '#f4f5f6'; c.fillRect(0, 0, w, w); c.fillStyle = '#1b1e21'; c.font = `700 ${w * 0.8}px "Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, w * 0.54); }, 24) });
/** Kontak gövdesi: k kutusu (CAD), o deliğin ağzı, uc vidaların yeri, un baktıkları yön. Üstündeki halka boyna geçer */
export function kontak({ k, o, uc, un }) {
  const g = new THREE.Group(), h = 26, y = k[1] - o[1]; g.add(kutu(k[3] - k[0], h, k[5] - k[2], siyah(), (k[0] + k[3]) / 2 - o[0], y + h / 2, (k[2] + k[5]) / 2 - o[2], 1.6), silindir(13.5, 13.5, k[4] - o[1] - 9 - (y + h), koyu(), 0, (k[4] - o[1] - 9 + y + h) / 2, 0, 'y', 40));
  for (const [ad, p] of Object.entries(uc)) { const q = V(...p).sub(V(...o)), n = V(...un), v = silindir(3.4, 3.4, 1.4, celik(), 0, 0, 0, 'x', 24), y2 = kutu(0.3, 1, 5, koyu(), 0, 0, 0), e = ag(new THREE.PlaneGeometry(6.5, 6.5), yazi(ad)); v.position.copy(q).addScaledVector(n, 0.5); y2.position.copy(q).addScaledVector(n, 1.2); e.position.copy(q).addScaledVector(n, 0.3).add(V(0, 9, 0)); e.quaternion.setFromUnitVectors(V(0, 0, 1), n); g.add(v, y2, e); } return g;
}
/** Geçici kutu (kablaj ders 9'daki sarı kutu): ön yüzü açık, kapağında mantarın deliği. ust: kapağın üst yüzü */
export const KUTU_UST = 64;
export function geciciKutu() { const g = new THREE.Group(), s = mal('#e3b51e', { roughness: 0.55 }), t = 3; g.add(kutu(76, t, 66, s, 0, t / 2, 0, 1), kutu(76, t, 66, s, 0, KUTU_UST - t / 2, 0, 1), kutu(t, KUTU_UST, 66, s, -36.5, KUTU_UST / 2, 0, 1), kutu(t, KUTU_UST, 66, s, 36.5, KUTU_UST / 2, 0, 1), kutu(76, KUTU_UST, t, s, 0, KUTU_UST / 2, -31.5, 1)); return g; }
/** Telin ucu: yüksük, kılıf ve etiketi (A01 / A02) */
export function telUcu(ad) {
  const g = new THREE.Group(), m = mal('#c8242b', { roughness: 0.5 }), e = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(13, 7, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 13, 7); c.fillStyle = '#1b1e21'; c.font = '700 5.4px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(ad, 6.5, 3.8); }, 24) });
  g.add(silindir(0.7, 0.7, 6, celik(), 1, 0, 0, 'x', 12), silindir(1.5, 1.5, 4, m, -3, 0, 0, 'x', 16), silindir(1.1, 1.1, 14, m, -11, 0, 0, 'x', 16)); for (const s of [1, -1]) { const p = ag(new THREE.PlaneGeometry(13, 7), e, -13, 4.6 * 1, s * 0.3); if (s < 0) p.rotation.y = PI; g.add(p); } return g;
}
/** Telin orta çizgisi: bas, cik sabit uç; son ucun dibi, yon ucun girdiği yön. Yol temsilî: arada sigorta kutusunun üstünden geçer (tepe) */
export function telYolu(bas, cik, son, yon, tepe) { const d = son.clone().addScaledVector(yon, -18), o = cik.clone().lerp(d, 0.5); o.y = Math.max(tepe, o.y, (cik.y + d.y) / 2); return new THREE.CatmullRomCurve3([bas, cik, o, d, son.clone().addScaledVector(yon, -4)], false, 'centripetal'); }
/** Tel: uçlar değişince yeniden çizilir */
export function telAg(r = 1.1) { const m = ag(new THREE.BufferGeometry(), mal('#c8242b', { roughness: 0.5 })); let eski = ''; m.frustumCulled = false; return { ag: m, ciz(y) { const k = y.points.map((p) => p.toArray().map((v) => v.toFixed(1)).join()).join('|'); if (k === eski) return; eski = k; m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(y, 48, r, 10); } }; }
