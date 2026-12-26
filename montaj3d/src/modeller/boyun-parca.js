// Boyun bölümünün modelleri: CAD ağından gelen parçalar ve MG996R servolar, elle çizilen saplama, pullu kontra somun ve 5,5 mm lokma. Lokmanın boyu yaygın ölçüdür (tahmin).
// CAD parçaları kendi orijinleriyle, eksenleri CAD (x sağ, y yukarı, z öne). Vidalar ve aletler +X dışa bakar.
import * as THREE from 'three';
import { V, mal, ag, silindir, torna, kutu, doku } from '../yardim.js';
import { cadKoy, baski, BASKI2, kabloAg } from './govde-parca.js';
import { pul } from './baglanti.js';
import { M3N, SAPLAMA } from '../bolumler/boyun-olcu.js';
const PI = Math.PI, G = () => new THREE.Group(), celik = () => mal('#b9bec3', { metalness: 0.55, roughness: 0.45 }), siyah = () => mal('#1f2226', { roughness: 0.6 });
const RENK = { plaka: () => mal('#a9afb5', { metalness: 0.45, roughness: 0.5 }), syuva: () => baski(), ryuva: () => baski(BASKI2), mil: () => baski('#c07a3e'), adaptor: () => baski('#8a8f94'), catal: () => baski(BASKI2) };
export function parca(kod, o) { const g = G(); cadKoy(g, kod, RENK[kod](), o); return g; }
/** MG996R. o: orijin (CAD), mil ekseni 'y' (dönme) ya da 'x' (eğme). oynar.mil(a), oynar.uc(v): boştaki kablo ucu */
export function mg(kod, milKod, o, eksen) {
  const g = G(), m = G(), d = eksen === 'x' ? [0, 9.95, -10] : [9.95, -19, 10]; cadKoy(g, kod, mal('#2a2d31', { roughness: 0.55 }), o); cadKoy(m, milKod, mal('#d6b45a', { metalness: 0.5, roughness: 0.45 }), o); m.add(eksen === 'x' ? kutu(0.5, 5, 1.1, mal('#e4572e', { roughness: 0.6 }), 6.35, 3.2, 0) : kutu(1.1, 0.5, 5, mal('#e4572e', { roughness: 0.6 }), 0, 6.35, 3.2)); g.add(m);
  const y = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(30, 11, (c) => { c.fillStyle = '#d9dde0'; c.fillRect(0, 0, 30, 11); c.fillStyle = '#16191c'; c.font = '700 5px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MG996R', 15, 5.8); }, 12) }), e = ag(new THREE.PlaneGeometry(30, 11), y); if (eksen === 'x') { e.rotation.set(-PI / 2, 0, PI / 2); e.position.set(-18, d[1], d[2]); } else { e.rotation.y = PI / 2; e.position.set(...d); } g.add(e);
  const k = G(); k.add(kabloAg(eksen === 'x' ? [V(-26, 2, 16), V(-26, 4, 24), V(-18, 6, 30), V(-10, 4, 34)] : [V(0, -30, -16), V(0, -30, -24), V(6, -32, -30), V(16, -34, -32)])); g.add(k); return { grup: g, oynar: { mil: (a) => { m.rotation[eksen] = a; }, uc: (v) => { k.visible = v; } } };
}
/** Saplama: orijin alt ucu, +X yukarı */
export function saplama() { const g = G(), r = 1.5, k = mal('#8c9298', { metalness: 0.5, roughness: 0.5 }), t = []; g.add(silindir(r - 0.12, r - 0.12, SAPLAMA, celik(), SAPLAMA / 2, 0, 0, 'x', 20)); for (let i = 0; i < 48; i++) { const h = new THREE.TorusGeometry(r - 0.1, 0.14, 5, 16).rotateY(PI / 2).translate(0.8 + i * (SAPLAMA - 1.6) / 47, 0, 0); t.push(h); } const n = t.reduce((a, h) => a + h.index.count, 0), p = new Float32Array(n * 3), q = new Float32Array(n * 3); let o = 0; for (const h of t) { const u = h.toNonIndexed(); p.set(u.attributes.position.array, o); q.set(u.attributes.normal.array, o); o += u.attributes.position.array.length; } const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.BufferAttribute(p, 3)); b.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.add(ag(b, k)); return g; }
/** Pul + M3 kontra somun: orijin pulun altı, +X yukarı */
export function somunPul() {
  const g = G(), r = M3N.somunAF / Math.sqrt(3), alti = (h, ic, x, m) => { const s = new THREE.Shape(); for (let i = 0; i < 6; i++) { const a = i * PI / 3; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); s.holes.push(new THREE.Path().absarc(0, 0, ic, 0, 2 * PI, true)); return ag(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 20 }).rotateY(PI / 2).translate(x, 0, 0), m); };
  const p = pul(M3N); p.position.x = M3N.pulH; g.add(p, alti(2.7, 1.55, M3N.pulH, celik()), torna([[1.55, 0], [2.65, 0], [2.5, 1.2], [2.1, 1.3], [1.55, 1.3], [1.55, 0]], celik(), 'x', 24)); g.children[2].position.x = M3N.pulH + 2.7; const n = torna([[1.45, 0], [2.0, 0], [2.0, 0.5], [1.45, 0.5], [1.45, 0]], mal('#2f6fc4', { roughness: 0.5 }), 'x', 24); n.position.x = M3N.pulH + 3.55; g.add(n); return g;
}
/** 5,5 mm lokma, saplı: orijin somunun üst yüzü, ağzı −X'te somunu sarar */
export function lokma() { const g = G(), k = celik(); g.add(torna([[3.3, -3.6], [4.4, -3.6], [4.5, -3.2], [4.5, 20], [3.6, 22], [3.6, 60], [0, 60]], k, 'x', 28), torna([[2.2, 1.6], [3.3, 1.6], [3.3, -3.6]], siyah(), 'x', 28), torna([[0, 60], [7, 60], [10, 66], [11, 78], [11, 118], [9, 126], [0, 128]], mal('#3f8f6b', { roughness: 0.5 }), 'x', 28)); return g; }
/** İki ince lata: boyun, altındaki T-somunlar değmeden üstünde durur */
export function latalar(h) { const g = G(), m = mal('#d8b27a', { roughness: 0.75 }); for (const x of [-20, 20]) g.add(kutu(12, h, 84, m, x, h / 2, 8, 1)); return g; }
