// Göğüs ve omuz bölümünün parçaları: ekran taşıyıcısı, ekran ve çerçevenin iki yarısı (CAD ağı), ekranın üç fişi, kol kablolarının uçları. Ekranın camı, sol yan girintisi ve üç yuvası, fişlerin ve uçların biçimi temsilî.
import * as THREE from 'three';
import { V, mal, ag, kutu, silindir, doku } from '../yardim.js';
import { cadGrup } from './hoparlor-parca.js';
import { cadParca } from './cad-parca.js';
import { orta } from '../bolumler/govde-cad.js';
import { EKRAN, TAS, CERCEVE, FIS, YARIK, ON } from '../bolumler/gogus-olcu.js';
const N = V(...ON);
const yazi = (s, w, h, e) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(w, h, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1e21'; c.font = `700 ${e}px "Segoe UI",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h / 2 + 0.3); }, 14) }); m.polygonOffset = true; m.polygonOffsetFactor = -1; return m; };
/** Her parçanın orijini kendi CAD kutusunun ortası, eksenler CAD */
export const tasiyici = () => cadGrup([[TAS.kod, '#c98a3c']], orta(TAS.kod));
export const cerceve = (k) => cadGrup([[CERCEVE[k].kod, k === 's' ? '#6f7f8c' : '#8a97a1']], orta(CERCEVE[k].kod));
/** Camın kasanın ortasından uzaklığı: kasa 29,5 mm kalın (kutusundan), cam bir kıl önünde */
export const CAM = 14.95;
/** Kasanın sol ucundaki girinti: sola ve arkaya açık. CAD'deki kasa dolu bir kutudur, girinti orada yok; yeri arayuz.py GOGUS_EKRAN "port" kutusundan (üretici fotoğrafından tahminî). x: yuvaların duvarı, e: eğik düzlemde yarı boy, n: önde kalan duvarın iç yüzü (kasanın ortasından) */
export const GIRINTI = { x: -110, e: 33, n: 6.25 }, KASA = [142.3, 91.05, 14.75];
/** Ağın x > d yanı; ortak ağ değişmez */
function kirp(m, d) {
  const e = m.geometry, P = e.attributes.position, M = e.attributes.normal, I = e.index, p = [], n = [], al = (i) => [P.getX(i), P.getY(i), P.getZ(i), M.getX(i), M.getY(i), M.getZ(i)];
  for (let t = 0; t < I.count; t += 3) { const u = [0, 1, 2].map((k) => al(I.getX(t + k))), c = []; for (let k = 0; k < 3; k++) { const a = u[k], b = u[(k + 1) % 3]; if (a[0] >= d) c.push(a); if (a[0] >= d !== b[0] >= d) { const f = (d - a[0]) / (b[0] - a[0]); c.push(a.map((v, i) => v + (b[i] - v) * f)); } } for (let k = 1; k + 1 < c.length; k++) for (const v of [c[0], c[k], c[k + 1]]) { p.push(v[0], v[1], v[2]); n.push(v[3], v[4], v[5]); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); return ag(g, m.material);
}
/** Kasa: CAD ağı girintinin duvarına kadar, sol uç dört parçayla tamamlanır; dış ölçü CAD ile aynı */
function kasa() {
  const m = mal('#2b3036', { roughness: 0.7 }), [a, b, c] = KASA, { x, e, n } = GIRINTI, s = new THREE.Group(), en = a + x, ox = (x - a) / 2, y = (b + e) / 2, z = (n - c) / 2; s.add(kutu(en, 2 * b, c - n, m, ox, 0, (c + n) / 2), kutu(2, 2 * e, c + n, mal('#1f2327', { roughness: 0.8 }), x + 1, 0, z)); for (const k of [1, -1]) s.add(kutu(en, b - e, c + n, m, ox, k * y, z));
  s.quaternion.setFromUnitVectors(V(0, 0, 1), N); return new THREE.Group().add(kirp(cadParca(EKRAN.kod, m), x), s);
}
/** Ekran: kasa, önünde cam, sol yan girintisinde üç yuva (her biri −X'e bakar) */
export function ekran() {
  const o = orta(EKRAN.kod), g = new THREE.Group().add(kasa()), cam = ag(new THREE.PlaneGeometry(257, 145), new THREE.MeshStandardMaterial({ color: '#0d1b24', emissive: '#12303c', emissiveIntensity: 0.5, roughness: 0.25 })); cam.position.copy(N).multiplyScalar(CAM); cam.quaternion.setFromUnitVectors(V(0, 0, 1), N); cam.castShadow = false; g.add(cam); g.userData.cam = cam;
  for (const [k, w, h] of [['h', 5.5, 14], ['u', 3.4, 9], ['g', 7, 7]]) { const p = EKRAN.port[k].map((v, i) => v - o[i]), y = new THREE.Group().add(k === 'g' ? silindir(3.5, 3.5, 2, mal('#d5dade', { metalness: 0.4, roughness: 0.4 }), 0, 0, 0, 'x', 20) : kutu(2, w, h, mal('#d5dade', { metalness: 0.4, roughness: 0.4 }), 0, 0, 0, 0.6)); if (k === 'g') y.add(silindir(1.2, 1.2, 2.3, mal('#17191c'), 0, 0, 0, 'x', 14)); else y.add(kutu(2.3, w - 2, h - 2.4, mal('#17191c'), 0, 0, 0, 0)); y.position.set(...p); y.quaternion.setFromUnitVectors(V(0, 1, 0), V(0, 1, 0).addScaledVector(N, -N.y).normalize()); g.add(y); } return g;
}
/** Kablonun fişe girdiği nokta (fişin yerelinde): 90° fiş, kablo arkadan (−Z) gelir */
export const FISKOK = V(-8, 0, -7);
/** 90° fiş: +X yuvaya giren yön, orijin yuvanın ağzı. Gövdesinde kablonun kod adı */
export function fis(k) {
  const g = new THREE.Group(), r = FIS[k].renk, m = mal(r, { roughness: 0.6 }), ucu = mal('#c9ced2', { metalness: 0.5, roughness: 0.4 }), [h, d] = { h: [9, 17], u: [7.5, 12], g: [10, 11] }[k]; g.add(kutu(12, h, d, m, -8, 0, 0, 1.6)); g.add(k === 'g' ? silindir(2.6, 2.6, 8, ucu, 2, 0, 0, 'x', 20) : kutu(8, k === 'h' ? 3.8 : 2.2, k === 'h' ? 12 : 7, ucu, 2, 0, 0, 0.5));
  const y = ag(new THREE.PlaneGeometry(10, 6), yazi(FIS[k].kod, 10, 6, 4.4), -8, h / 2 + 0.06, 0); y.rotation.x = -Math.PI / 2; const o = ag(new THREE.PlaneGeometry(10, 6), y.material, -14.06, 0, 0); o.rotation.y = -Math.PI / 2; for (const q of [y, o]) q.castShadow = false; g.add(y, o); return g;
}
/** Bir kolun üç servo ucu: +X yarıktan çıkan yön, orijin uçların önü. Tel i. ucun arkasına (UCKOK) girer */
export const UCKOK = (i) => V(-14, (i - 1) * 11, 0);
export function kolUcu(k) {
  const g = new THREE.Group(); for (const i of [0, 1, 2]) { const y = (i - 1) * 11; g.add(kutu(13, 8, 3.4, mal('#23272b', { roughness: 0.6 }), -6.5, y, 0, 0.5), kutu(3, 8.3, 3.7, mal(YARIK.renk[i]), -11, y, 0, 0.5)); } const e = yazi(k === 's' ? 'SAĞ' : 'SOL', 14, 7, 5); for (const s of [1, -1]) { const p = ag(new THREE.PlaneGeometry(14, 7), e, -8, 21, s * 0.1); if (s < 0) p.rotation.y = Math.PI; p.castShadow = false; g.add(p); } g.add(kutu(0.8, 8, 0.8, mal('#e8e4d8'), -8, 15, 0)); return g;
}

