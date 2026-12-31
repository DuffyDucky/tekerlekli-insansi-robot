// 16. bölümün parçaları: dört servis kapağı (CAD ağı, orijin CAD kutusunun ortası), USB hub, köpük bandı ve üç fişi, sünger takoz, bilek kablosunun eki. Hub'ın kutusu CAD'de; girişlerinin yeri ve biçimi temsilî.
import * as THREE from 'three';
import { mal, ag, kutu, silindir } from '../yardim.js';
import { cadKoy, baski } from './govde-parca.js';
import { pul } from './baglanti.js';
import { orta } from '../bolumler/govde-cad.js';
import { HUB, TAKOZ, ASKI, altYuz } from '../bolumler/kol-takma-olcu.js';
const G = () => new THREE.Group(), siyah = () => mal('#23272b', { roughness: 0.55 }), beyaz = () => mal('#f1f2f3', { roughness: 0.5 }), W = HUB.bb.slice(3).map((v, i) => v - HUB.bb[i]);
/** M3 kontra somun ve pulu (CAD: 4 mm, anahtar ağzı 5,5). +X vidanın başından uzağa, orijin pulun kulağa basan yüzü */
export function pulluSomun(o) { const g = G(), p = pul(o), m = mal('#c3c8cd', { metalness: 0.55, roughness: 0.5 }); p.position.x = o.pulH; g.add(p, silindir(5.5 / Math.sqrt(3), 5.5 / Math.sqrt(3), 2.8, m, o.pulH + 1.4, 0, 0, 'x', 6), silindir(2.55, 2.7, 1.2, m, o.pulH + 3.4, 0, 0, 'x', 24), silindir(2, 2, 0.1, mal('#2f6fc4', { roughness: 0.5 }), o.pulH + 4, 0, 0, 'x', 24), silindir(1.35, 1.35, 0.12, mal('#14161a', { roughness: 0.9 }), o.pulH + 4.01, 0, 0, 'x', 20)); return g; }
export const kapak = (kod, renk = '#c6d3d6') => { const g = G(); cadKoy(g, kod, baski(renk), orta(kod)); return g; };
/** Hub'ın ortası ve köpük bandın ortası, CAD */
export const HUBO = HUB.bb.slice(0, 3).map((v, i) => (v + HUB.bb[i + 3]) / 2);
/** Üç fişin hub'daki yeri (hub'ın ortasına göre) ve çıkış yönü: ESP32'ye giden alt uçta, öbür ikisi yanda */
export const HUBFIS = [{ p: [0, -W[1] / 2, 0], d: [0, -1, 0] }, { p: [-W[0] / 2, 14, 0], d: [-1, 0, 0] }, { p: [-W[0] / 2, -8, 0], d: [-1, 0, 0] }];
/** +Z kapaktan uzağa (içeri) bakar; bandı altında */
export function hub() {
  const g = G(), b = HUB.bant; g.add(kutu(W[0], W[1], W[2], siyah(), 0, 0, 0, 2), kutu(b[3] - b[0], b[4] - b[1], b[5] - b[2] - 0.05, beyaz(), (b[0] + b[3]) / 2 - HUBO[0], (b[1] + b[4]) / 2 - HUBO[1], (b[2] + b[5]) / 2 - HUBO[2]));
  for (let i = 0; i < 4; i++) g.add(kutu(1, 13.5, 6, mal('#8f979e', { metalness: 0.5, roughness: 0.45 }), -W[0] / 2, 25 - i * 16.5, 0)); g.add(kutu(8, 6, 1, mal('#3a4147'), 4, 26, W[2] / 2 + 0.2, 0.4), kutu(3.4, 5, 2.6, mal('#c4242b', { roughness: 0.4 }), 5.6, 26, W[2] / 2 + 1, 0.5), silindir(1.4, 1.4, 0.8, mal('#3ddc68', { emissive: '#1c8a3c', emissiveIntensity: 0.7 }), 5, 14, W[2] / 2 + 0.2, 'z', 16)); return g;
}
/** Hub'ın üç fişi, hub'ın çerçevesinde */
export function hubFisleri() { const g = G(); for (const { p, d } of HUBFIS) { const k = kutu(d[0] ? 24 : 15, d[0] ? 15 : 24, 8, beyaz(), p[0] + d[0] * 12, p[1] + d[1] * 12, p[2], 1.5); g.add(k); } return g; }
/** Modülün altındaki sünger. Orijin: tabla yüzü, modülün x'i, omuz ekseninin z'si. y0: tablanın CAD yüksekliği */
export function takoz(y0) {
  const [a, b] = TAKOZ.z, y = (z) => altYuz(z) - ASKI - TAKOZ.bos - y0, s = new THREE.Shape(); s.moveTo(-a, 0.1); s.lineTo(-b, 0.1); s.lineTo(-b, y(b)); s.lineTo(-a, y(a)); s.closePath();
  const g = G(); g.add(ag(new THREE.ExtrudeGeometry(s, { depth: TAKOZ.en, bevelEnabled: false }).translate(0, 0, -TAKOZ.en / 2).rotateY(Math.PI / 2), mal('#6c7f3f', { roughness: 0.95 }))); return g;
}
/** Bilek kablosunun lehimli eki: üstü makaron. Eksen X, orijin ekin ortası */
export function bilekEki(renkler) { const g = G(); renkler.forEach((r, i) => g.add(silindir(0.8, 0.8, 40, mal(r, { roughness: 0.6 }), 0, 0, (i - 1) * 1.1, 'x', 10))); g.add(silindir(2.25, 2.25, 25, mal('#1d2024', { roughness: 0.7 }), 0, 0, 0, 'x', 22), silindir(1.7, 1.7, 27, mal('#1d2024', { roughness: 0.7 }), 0, 0, 0, 'x', 22)); return g; }
