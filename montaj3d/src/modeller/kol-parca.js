// Omuz ekleminin parçaları: CAD ağları (sağ kol) ve elle çizilen küçükler (mumlu ip, makaron, kablo ucu, işaret, yapışkan altlıklı bağ). Sol kolun parçaları sağın x'te aynası: ayna().
// Her baskı parçasının orijini kendi çerçevesinin noktası (O), eksenler CAD. Küçüklerin biçimi temsilî, ip ve işaretin yeri omuz-eklemi-olcu.js'den.
import * as THREE from 'three';
import { V, mal, ag, kutu, silindir, torna, doku } from '../yardim.js';
import { cadKoy, BASKI, BASKI2, baski } from './govde-parca.js';
import { KABLO, EKSEN, X2, psiYer } from '../bolumler/omuz-eklemi-olcu.js';
const PI = Math.PI, G = () => new THREE.Group(), celik = () => mal('#b9bec3', { metalness: 0.55, roughness: 0.45 }), ipM = () => mal('#efe3c0', { roughness: 0.7 }), beyaz = () => mal('#f4f5f6', { roughness: 0.6 });
/** Çerçevelerin CAD noktası: göbek (ve tambur), çatal, tüp, kaset */
export const O = { gb: [160, EKSEN, 0], ca: [X2, EKSEN, 0], tu: [X2, 1165, 0], kg: [155, 1261, 42], ru: [X2, EKSEN, -33] };
/** Parçanın sol kol eşi: x'te ayna. Yazılar aynalanmaz (disi grubuna konur) */
export function ayna(ic, sol) { const g = G(); if (sol) ic.scale.x = -1; g.add(ic); return g; }
/** Kalem yazısı: en, boy mm; +Z'ye bakar */
export function yazi(s, w = 22, h = 9, renk = '#ffffff') { const m = new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.8, map: doku(w, h, (c) => { c.font = `700 ${h * 0.8}px "Segoe Print","Comic Sans MS",cursive`; c.fillStyle = renk; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, w / 2, h * 0.53); }, 14) }); m.polygonOffset = true; m.polygonOffsetFactor = -1; const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); a.castShadow = false; return a; }
const RENK = { tb: '#c98a3c', ca: '#54808c', tu: '#7fa9b5', kg: '#d2b48c', kk: '#e2cba8' };
const parca = (kod, renk, o) => { const g = G(); cadKoy(g, kod, baski(renk), o); return g; };
/** Tüp. İç yüzüne koyu astar: aynı renkteki pencere, içi karanlık görününce seçilir (astar pencerenin önünde açık) */
export const tup = () => { const g = parca('kolTU', RENK.tu, O.tu), m = new THREE.Mesh(new THREE.CylinderGeometry(24.2, 24.2, 44, 48, 1, true, PI + 0.27, 2 * PI - 0.54), new THREE.MeshStandardMaterial({ color: '#1d2a30', roughness: 1, side: THREE.DoubleSide })); m.position.set(0, 23, -1.25); m.castShadow = false; g.add(m); return g; };
export const gobek = () => parca('kolGB', BASKI, O.gb), tambur = () => parca('kolTD', RENK.tb, O.gb), catal = () => parca('kolCA', RENK.ca, O.ca), kasetGovde = () => parca('kolKG', RENK.kg, O.kg), kasetKapak = () => parca('kolKK', RENK.kk, O.kg);
/** 625ZZ: orijin arka yüzün ortası, eksen Z */
export function rulman() { const g = G(); cadKoy(g, 'kolRD', celik(), O.ru); cadKoy(g, 'kolRI', celik(), O.ru); for (const z of [0.4, 4.6]) { const r = ag(new THREE.RingGeometry(4.1, 6.9, 40), mal('#8f959a', { metalness: 0.4, roughness: 0.55, side: THREE.DoubleSide })); r.position.z = z; g.add(r); } return g; }
/** Horn, yüzü +X, delikleri çatalın gövdesine göre */
export const TELR = 1.1;
const yol = (n, r, m) => ag(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(n, false, 'centripetal'), 26, r, 8), m);
const psi = (p, r, x) => { const [y, z] = psiYer(p, r); return V(x - O.gb[0], y, z); };
/** Tepside yatan iki ip */
const yatikIp = (m, L = 1) => { const y = G(); [0, 1].forEach((i) => y.add(yol([-60, -30, 0, 30, 60].map((x, j) => V(x * L, 0.6, (i - 0.5) * 16 + (j % 2 ? 4 : -4))), 0.6, m))); return y; };
/** Beyaz işaret bandı rulosu: tabanı y = 0 */
export const bant = () => { const g = G(); g.add(torna([[5.5, 0], [11, 0], [11, 9], [5.5, 9], [5.5, 0]], beyaz(), 'y', 36), torna([[5, 0.4], [5.7, 0.4], [5.7, 8.6], [5, 8.6], [5, 0.4]], mal('#b58a57', { roughness: 0.8 }), 'y', 36)); return g; };
/** Tamburun iki mumlu ipi, göbek çerçevesinde. hal: 0 tepside, 1 uçları serbest, 2 düğümlü; sik(k): 1 → 2 arası */
export function ipler() {
  const g = G(), m = ipM(), yat = yatikIp(m), ser = G(), dug = G();
  for (const p of KABLO.bagT) {
    for (const s of [-1, 1]) { const x = KABLO.x + s * 4.4, a = psi(p, 38, x), b = psi(p, 45, x + s * 0.4), c = b.clone().add(V(s * 5 - 3, -9, -9 - (p - 148) * 0.8)), d = c.clone().add(V(s * 4 - 5, -26, -4)); ser.add(yol([a, b, c, d], 0.55, m)); } ser.add(yol([psi(p, 38, KABLO.x - 4.4), psi(p, 38.2, KABLO.x), psi(p, 38, KABLO.x + 4.4)], 0.5, m));
    const h = [[38, -2.8], [41, -3], [43.6, -2.4], [43.9, 0], [43.6, 2.4], [41, 3], [38, 2.8]].map(([r, x]) => psi(p, r, KABLO.x + x)); dug.add(yol(h, 0.6, m)); const k = ag(new THREE.SphereGeometry(1.25, 14, 10), m); k.position.copy(psi(p, 44.6, KABLO.x)); dug.add(k); for (const s of [-1, 1]) dug.add(yol([psi(p, 44.6, KABLO.x), psi(p + s, 46, KABLO.x + s), psi(p + s * 2, 47.4, KABLO.x + s * 1.6)], 0.5, m));
  }
  g.add(yat, ser, dug); const hal = (h) => { yat.visible = h === 0; ser.visible = h === 1; dug.visible = h === 2; }; hal(0); return { grup: g, oynar: { hal } };
}
/** Duvar bağının iki ipi, kaset çerçevesinde (O.kg). hal: 1 uçları serbest, 2 düğümlü */
export function duvarIpi() {
  const g = G(), m = ipM(), ser = G(), dug = G(), yat = yatikIp(m), q = (p, r, x) => { const [y, z] = psiYer(p, r); return V(x - O.kg[0], EKSEN + y - O.kg[1], z - O.kg[2]); };
  for (const p of KABLO.bagD) { ser.add(yol([q(p, 70, 157.4), q(p, 74, 157.8), q(p, 78.4, 158.4), q(p, 88, 161), q(p + (p > 228 ? 4 : -4), 106, 160)], 0.55, m), yol([q(p, 70, 153.6), q(p, 76, 153.2), q(p, 79, 153.6), q(p, 90, 156), q(p + (p > 228 ? 6 : -6), 104, 154.5)], 0.55, m)); dug.add(yol([[77.6, 153.2], [74, 153], [70.6, 153.2], [70.4, 155.9], [70.6, 158], [74, 158.2], [77.6, 157.8]].map(([r, x]) => q(p, r, x)), 0.6, m)); const k = ag(new THREE.SphereGeometry(1.25, 14, 10), m); k.position.copy(q(p, 78.6, 155.6)); dug.add(k); for (const s of [-1, 1]) dug.add(yol([q(p, 78.6, 155.6), q(p + s * 0.8, 80, 156.4), q(p + s * 1.8, 81.2, 157)], 0.5, m)); }
  g.add(ser, dug, yat); const hal = (h) => { yat.visible = h === 0; ser.visible = h === 1; dug.visible = h === 2; }; hal(1); return { grup: g, oynar: { hal } };
}
/** Lehimli ekin makaronu: boyu 25, eksen X */
export const makaron = () => { const g = G(); g.add(torna([[0, -12.5], [1.5, -12.5], [2.2, -9], [2.25, 0], [2.2, 9], [1.5, 12.5], [0, 12.5]], mal('#1d2024', { roughness: 0.5 }), 'x', 24)); return g; };
/** Kablodaki beyaz işaret bandı: eksen X (kablonun yönü). n: kaç kablo */
export const isaret = (n = 3) => { const g = G(); g.add(kutu(4, 1.55 * n + 0.9, 5, beyaz(), 0, 0, 0, 0.6)); return g; };
/** Kablo uçları: +X ucun ilerisi, orijin öndeki yüz. renk: kabloların renkleri */
export function uclar(renkler) { const g = G(), n = renkler.length; renkler.forEach((r, i) => { const y = (i - (n - 1) / 2) * 5; g.add(kutu(13, 3.4, 8, mal('#23272b', { roughness: 0.6 }), -6.5, y, 0, 0.5), kutu(3, 3.7, 8.3, mal(r), -11, y, 0, 0.5)); }); return g; }
export const UCDIP = (i, n) => V(-13, (i - (n - 1) / 2) * 5, 0);
/** Çatalın arkasındaki yapışkan altlıklı kablo bağı; orijin K noktası (kablonun ortası), çatalın çerçevesi. sik: kablo bağlandı */
export function bagAltlik() { const g = G(), t = kutu(10, 10, 3.2, beyaz(), 0, 0, 3.9, 0.6), h = G(); h.add(ag(new THREE.TorusGeometry(3.1, 0.55, 8, 30).rotateX(PI / 2), beyaz()), kutu(3.4, 3, 2.6, beyaz(), 3.6, 0, 0, 0.4)); const a = ag(new THREE.TorusGeometry(5, 0.55, 8, 30, PI * 1.35).rotateX(PI / 2), beyaz()); a.rotation.y = -0.4; g.add(t, h, a); const sik = (v) => { h.visible = v; a.visible = !v; }; sik(false); return { grup: g, oynar: { sik } }; }
export { BASKI2 };
