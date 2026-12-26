// Hazırlık bölümünün parçaları: omuz göbeği (CAD ağı) ve desteği, tolerans kuponu, ısıl gömme somun, bara tutucusu, havya altlığı ve ısı ayarlı istasyon, düz metal, vida poşeti, adım kutusu.
import * as THREE from 'three';
import { V, mal, ag, kutu, torna, silindir, doku } from '../yardim.js';
import { SOMUN, KUPON, BARA, BARA_EN, BARA_H, BARA_CEP, BARA_AF, GOBEK, ALTLIK } from '../bolumler/hazirlik-olcu.js';
import { civata } from './baglanti.js';
import { saplama } from './alt-kat-parca.js';
import { M3, M4 } from '../duzeltme.js';
import { M6 } from '../duzeltme-iskelet.js';
const PI = Math.PI, CF = () => mal('#4a5056', { roughness: 0.78 }), petg = () => mal('#e9e4d8', { roughness: 0.55 }), pirinc = () => mal('#cfa84e', { metalness: 0.85, roughness: 0.36 }), oyuk = () => mal('#2a2723', { roughness: 0.95 });
const altigen = (af, x = 0, y = 0) => { const p = new THREE.Path(), r = af / Math.sqrt(3); for (let i = 0; i < 6; i++) { const a = i * PI / 3; p[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } p.closePath(); return p; }, daire = (r, x = 0, y = 0) => new THREE.Path().absarc(x, y, r, 0, 2 * PI, true);
const plaka = (en, boy, delik) => { const s = new THREE.Shape(); s.moveTo(-en / 2, -boy / 2); s.lineTo(en / 2, -boy / 2); s.lineTo(en / 2, boy / 2); s.lineTo(-en / 2, boy / 2); s.closePath(); s.holes.push(...delik); return s; };
/** Yatay katman: y0 … y0 + h */
const katman = (s, y0, h, m) => ag(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 24 }).rotateX(-PI / 2).translate(0, y0, 0), m);
export const yaziMal = (w, h, yazi, o = {}) => new THREE.MeshStandardMaterial({ roughness: 0.75, transparent: !o.zemin, map: doku(w, h, (c) => { if (o.zemin) { c.fillStyle = o.zemin; c.fillRect(0, 0, w, h); } c.fillStyle = o.renk || '#1e2327'; c.font = `700 ${o.e || h * 0.7}px "Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, w / 2, h * 0.54); }, o.px || 14) });
const coz64 = (s, T) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new T(u.buffer); };
/** Omuz göbeği: a: { v, i } (0,01 mm, tezgâh duruşunda, taban y = 0). ayna: sol parça */
export function gobek(a, ayna) {
  const v = coz64(a.v, Int16Array), ix = coz64(a.i, Uint16Array), p = new Float32Array(ix.length * 3), s = ayna ? -1 : 1; for (let t = 0; t < ix.length; t += 3) for (let k = 0; k < 3; k++) { const j = ix[t + (ayna ? 2 - k : k)] * 3; p[(t + k) * 3] = s * v[j] / 100; p[(t + k) * 3 + 1] = v[j + 1] / 100; p[(t + k) * 3 + 2] = v[j + 2] / 100; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.computeVertexNormals(); const G = new THREE.Group(); G.add(ag(g, CF()));
  const y = ag(new THREE.PlaneGeometry(34, 13).rotateX(-PI / 2).rotateY(PI / 2), new THREE.MeshStandardMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, map: doku(34, 13, (c) => { c.fillStyle = '#ffffff'; c.font = '700 12.5px "Segoe Print","Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SOL', 17, 6.8); }, 14) }), s * GOBEK.yazi.a, GOBEK.flans + 0.12, GOBEK.yazi.b); y.castShadow = false; y.visible = false; G.add(y); return { grup: G, yazi: y };
}
/** Destek: göbeğin çevresinde ince duvarlar. Orijin: göbeğin merkezi ile aynı */
export function destek(ayna) {
  const g = new THREE.Group(), { a: [a0, a1], b: [b0, b1], o: [x0, z0], r } = GOBEK.destek, s = ayna ? -1 : 1, h = GOBEK.h - GOBEK.flans, m = mal('#7b858d', { roughness: 0.85 }), y = GOBEK.flans + h / 2, d = (x, z1, z2) => { if (z2 - z1 > 1.5) g.add(kutu(0.7, h - 0.4, z2 - z1, m, s * x, y, (z1 + z2) / 2)); };
  for (let x = a0; x <= a1 + 0.01; x += 4) { const u = x - x0; if (Math.abs(u) >= r) d(x, b0, b1); else { const q = Math.sqrt(r * r - u * u); d(x, b0, z0 - q); d(x, z0 + q, b1); } }
  for (const z of [b0, b1]) { const u = z - z0; if (Math.abs(u) >= r) g.add(kutu(a1 - a0, h - 0.4, 0.7, m, s * (a0 + a1) / 2, y, z)); else { const q = Math.sqrt(r * r - u * u); for (const [p, w] of [[a0, x0 - q], [x0 + q, a1]]) if (w - p > 2) g.add(kutu(w - p, h - 0.4, 0.7, m, s * (p + w) / 2, y, z)); } } return g;
}
/** Kupon: üstten üç delik, yanında ölçüsü. Orijin tabanın ortası */
export function kupon() {
  const g = new THREE.Group(), k = KUPON, derin = SOMUN.boy + SOMUN.pay, z = -4, d = k.delik.map(([x, c]) => daire(c / 2, x, -z)); g.add(kutu(k.en, k.h - derin, k.boy, petg(), 0, (k.h - derin) / 2, 0), katman(plaka(k.en, k.boy, d), k.h - derin, derin, petg()));
  for (const [x, c] of k.delik) { g.add(ag(new THREE.CircleGeometry(c / 2, 24).rotateX(-PI / 2), oyuk(), x, k.h - derin + 0.05, z)); const y = ag(new THREE.PlaneGeometry(15, 7).rotateX(-PI / 2), yaziMal(15, 7, c.toFixed(1).replace('.', ','), { e: 5.6 }), x, k.h + 0.05, 7.5); y.castShadow = false; g.add(y); } return g;
}
/** Isıl gömme somun: +X dışa (vidanın girdiği yüz orijinde), ince ucu −X'te */
export function gomme() { const b = SOMUN.boy, R = SOMUN.dis / 2, k = SOMUN.kilavuz, r = 1.32, g = new THREE.Group(); g.add(torna([[r, -b], [1.86, -b], [1.94, -b + 0.2], [1.94, -b + k], [R, -b + k + 0.25], [R, -b + 2.7], [R - 0.35, -b + 2.85], [R - 0.35, -b + 3.35], [R, -b + 3.5], [R, -0.15], [R - 0.15, 0], [r, 0], [r, -b]], pirinc(), 'x', 28)); for (const [x0, x1] of [[-b + k + 0.3, -b + 2.7], [-b + 3.5, -0.2]]) for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, c = kutu(x1 - x0, 0.34, 0.26, pirinc(), (x0 + x1) / 2, Math.cos(a) * R, Math.sin(a) * R); c.rotation.x = a; g.add(c); } g.add(ag(new THREE.CircleGeometry(r, 20).rotateY(PI / 2), oyuk(), -b + 0.6, 0, 0)); return g; }
/** Bara tutucusu (CAD yönünde): panele oturan yüz y = 0, altıgen cepler ve somun delikleri o yüzde. Üstünde yalnız yuvarlak delikler */
export function tutucu(kod) {
  const B = BARA[kod], g = new THREE.Group(), m = petg(), en = 2 * B.x, sap = (r) => B.sap.map((x) => daire(r, x)), s = [-1, 1].map((q) => daire(SOMUN.delik / 2, q * B.vida)), derin = SOMUN.boy + SOMUN.pay; g.add(katman(plaka(en, BARA_EN, [...B.sap.map((x) => altigen(BARA_AF + 0.2, x)), ...s]), 0, BARA_CEP, m), katman(plaka(en, BARA_EN, [...sap(2.65), ...s]), BARA_CEP, derin - BARA_CEP, m), katman(plaka(en, BARA_EN, sap(2.65)), derin, BARA_H - derin, m));
  const e = kod === 'yildiz' ? 'TOPRAK' : 'ARTI', y = ag(new THREE.PlaneGeometry(26, 6), yaziMal(26, 6, e, { e: 4.6 }), 0, BARA_H / 2, BARA_EN / 2 + 0.06); y.castShadow = false; g.add(y); return g;
}
export const duzMetal = () => { const g = new THREE.Group(); g.add(kutu(84, 5, 16, mal('#b4bac0', { metalness: 0.8, roughness: 0.4 }), 0, 2.5, 0, 0.6)); return g; };
export const altlik = () => { const g = new THREE.Group(); g.add(kutu(ALTLIK.en, ALTLIK.h, ALTLIK.boy, mal('#c39a64', { roughness: 0.85 }), 0, ALTLIK.h / 2, 0, 1.5)); return g; };
/** Havyanın durduğu sarmal yuva: ekseni yon, ağzı yukarıda; uç p noktasında durur */
export function ucluk(p, yon) { const g = new THREE.Group(), m = mal('#9aa3aa', { metalness: 0.8, roughness: 0.4 }), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), yon), s = new THREE.Group(); g.add(kutu(74, 8, 62, mal('#3a4147', { roughness: 0.6 }), p.x, 4, p.z, 3)); for (let i = 0; i < 9; i++) s.add(ag(new THREE.TorusGeometry(10 + i * 0.7, 1.1, 8, 32).rotateX(PI / 2), m, 0, i * 6.2 - 2, 0)); for (const a of [0, 2.1, 4.2]) { const c = silindir(0.9, 0.9, 52, m, Math.cos(a) * 12.8, 24, Math.sin(a) * 12.8); s.add(c); } s.quaternion.copy(q); s.position.copy(p); g.add(s, kutu(5, p.y + 14, 5, m, p.x + yon.x * 10, (p.y + 14) / 2, p.z + yon.z * 10 - 11)); return g; }
/** İstasyon: açma düğmesi önde, göstergesi. goster(k): 0 kapalı, 1 açık */
export function istasyon(yaziAcik) {
  const g = new THREE.Group(), w = 84, h = 46, d = 58; g.add(kutu(w, h, d, mal('#2d6a80', { roughness: 0.6 }), 0, h / 2, 0, 4), kutu(w - 8, h - 10, 1.5, mal('#1c2226', { roughness: 0.6 }), 0, h / 2, d / 2 + 0.2, 0.7)); const ek = [yaziMal(38, 15, '– – –', { zemin: '#10181a', renk: '#55636a', e: 9 }), yaziMal(38, 15, yaziAcik, { zemin: '#10181a', renk: '#ff7a3a', e: 11 })]; for (const m of ek) { m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.5; } const e = ag(new THREE.PlaneGeometry(38, 15), ek[0], -14, h / 2 + 3, d / 2 + 1.1); e.castShadow = false; g.add(e);
  const b = kutu(13, 19, 5, mal('#d7dcdf', { roughness: 0.5 }), 24, h / 2, d / 2 + 2, 1.2); g.add(b); return { grup: g, dugme: b, goster(k) { e.material = ek[k ? 1 : 0]; b.rotation.x = k ? 0.16 : -0.16; } };
}
const VIDA = { 6: M6, 4: M4, 3: M3 };
/** Poşet: içinde birkaç vida, üstünde etiketi. Orijin tabanın ortası */
export function poset(d, boy, yazi) { const g = new THREE.Group(), o = VIDA[d]; for (let i = 0; i < 4; i++) { const c = o ? civata(o, boy) : { grup: ((q) => q.grup || q)(saplama()) }; if (c.pul) c.pul.visible = false; c.grup.position.set((i % 2 ? 6 : -4) + boy / 4, (o?.basR || 2.5) + 0.8, -11 + i * (d === 6 ? 11 : 9)); c.grup.rotation.y = i % 2 ? 0.25 : PI - 0.2; g.add(c.grup); } const p = kutu(34, 13, 50, new THREE.MeshStandardMaterial({ color: '#dfeef2', transparent: true, opacity: 0.28, roughness: 0.2, depthWrite: false }), 0, 6.7, 0, 5); p.castShadow = false; g.add(p, kutu(34, 1.2, 9, mal('#d9e4e8', { roughness: 0.5 }), 0, 9, -28)); const e = ag(new THREE.PlaneGeometry(30, 13).rotateX(-PI / 2), yaziMal(30, 13, yazi, { zemin: '#fffdf4', e: 8.6 }), 0, 13.6, 14); e.castShadow = false; g.add(e); return g; }
/** Adım kutusu: önü etiketli, üstü açık. Orijin tabanın ortası */
export function binKutu(yazi) { const g = new THREE.Group(), m = mal('#b8763f', { roughness: 0.75 }), w = 64, d = 50, h = 24; g.add(kutu(w, 2, d, m, 0, 1, 0), kutu(2, h, d, m, -w / 2, h / 2, 0), kutu(2, h, d, m, w / 2, h / 2, 0), kutu(w, h, 2, m, 0, h / 2, -d / 2), kutu(w, h - 5, 2, m, 0, (h - 5) / 2, d / 2)); const e = ag(new THREE.PlaneGeometry(56, 13).rotateX(-0.35), yaziMal(56, 13, yazi, { zemin: '#fffdf4', e: 9.6 }), 0, 10.5, d / 2 + 4); g.add(e); return g; }
