// Şerit metre. Tırnağın iç yüzü orijinde (0 noktası), şerit +X'e uzanır, gövde ağzı x = açık boyda. Şeridin altı y = 0, yazılar +Y'den okunur.
import { THREE, V, PI, mal, fiz, gKutu, gCek, yuvarlakDik, doku, yaz, bir } from './ortak.js';
import { ALET } from '../duzeltme-iskelet.js';
import { kalip, agla } from './ornek.js';

export const bilgi = { kimlik: 'serit-metre', ad: 'Şerit metre', gorev: 'Boy ve köşegen ölçer. Büyük sayılar santimetre, küçük çizgiler milimetre.', guven: 'genel bilgi', kaynaklar: [], notlar: ['Gövde ve şerit eni yaygın bir metrenin (tahmin).'] };
const A = ALET.metre, D = 100, E = A.en;
/** 100 mm'lik dilimin dokusu (i. dilim), bir kez çizilir */
const dilim = (i) => bir('metre' + i, () => new THREE.MeshStandardMaterial({ roughness: 0.45, map: doku(D, E, (c) => {
  c.fillStyle = '#f7cf2e'; c.fillRect(0, 0, D, E); for (let m = 0; m <= D; m++) { const b = m % 10 ? (m % 5 ? 3.2 : 5) : 7.2; c.fillStyle = '#16191c'; const k = m % 10 ? 0.16 : 0.26; c.fillRect(m - k / 2, 0, k, b); if (m % 10) c.fillRect(m - k / 2, E - b * 0.6, k, b * 0.6); }
  for (let s = 1; s <= 10; s++) { const n = i * 10 + s, on = n % 10 === 0; if (s < 10) yaz(c, String(n), s * 10, 11.4, n > 99 ? 5.2 : 6.4, { kalin: 700, renk: '#16191c' }); else { c.fillStyle = '#c4281f'; c.fillRect(D - 5.4, 7.6, 5.4, 7.8); yaz(c, String(n), D, 11.5, n > 99 ? 5 : 6.2, { kalin: 700, renk: on ? '#ffffff' : '#16191c' }); } }
  if (i) { c.fillStyle = '#c4281f'; c.fillRect(0, 7.6, 5.4, 7.8); yaz(c, String(i * 10), 0, 11.5, i > 9 ? 5 : 6.2, { kalin: 700, renk: '#ffffff' }); }
}, 16) }));
/** Şeridin yazısız altı: üst yüzün çocuğu, boyu onunla ölçeklenir */
const gArka = () => bir('metreArka', () => new THREE.PlaneGeometry(1, E).rotateX(PI / 2).translate(0, -0.02, 0));
export function yap({ acik = 60 } = {}) {
  const grup = new THREE.Group(), serit = new THREE.Group(), govde = new THREE.Group(); grup.add(serit, govde); grup.name = 'serit-metre';
  serit.add(agla(kalip('metreTirnak', (t) => { const s = mal('#c4c9cd', { metalness: 0.95, roughness: 0.3 }); t.e(gKutu(1, 11, E - 3, 0.2), s, -0.5, -3.4, 0); t.e(gKutu(12, 0.8, E - 6, 0.2), s, 5, 1.0, 0); for (const z of [-4, 4]) t.e(new THREE.CylinderGeometry(1.3, 1.3, 0.6, 16), mal('#8f969b', { metalness: 0.9, roughness: 0.4 }), 6, 1.5, z); }), 'tirnak'));
  // gövde: ağzı x = 0'da, +X'e doğru; şerit alt kenarından çıkar
  govde.add(agla(kalip('metreGovde', (t) => { const w = A.govde; t.e(gCek(yuvarlakDik(w, w, 14), A.derin, 2, 3, 12), fiz('#e4572e', { roughness: 0.4, clearcoat: 0.5 }), w / 2, w / 2 - 6, -A.derin / 2); t.e(gCek(yuvarlakDik(w * 0.62, w * 0.62, 10), A.derin + 1, 0.4, 1, 12), mal('#23272b', { roughness: 0.6 }), w / 2, w / 2 - 5, -A.derin / 2 - 0.5); t.e(gKutu(5, 7, E + 3, 0.8), mal('#1b1e21', { roughness: 0.6 }), 1.5, 0.6, 0); t.e(gKutu(12, 6, 12, 2), mal('#23272b', { roughness: 0.6 }), 9, w - 8, 0, 0, 0, 0.6); }), 'govde'));
  const par = [], gorsel = typeof document !== 'undefined';
  /** Şeridi mm kadar aç (dilimler gerektikçe üretilir; son dilim kesilir) */
  const uzat = (mm) => { mm = Math.max(0, Math.min(A.enUzun, mm)); const n = Math.ceil(mm / D); while (par.length < n) { const i = par.length, a = new THREE.Mesh(new THREE.PlaneGeometry(1, E).rotateX(-PI / 2), gorsel ? dilim(i) : mal('#f7cf2e')); a.castShadow = a.receiveShadow = true; a.name = 'serit'; const arka = new THREE.Mesh(gArka(), mal('#e3c55a', { roughness: 0.6 })); arka.name = 'serit'; a.add(arka); serit.add(a); par.push(a); }
    par.forEach((a, i) => { const L = Math.min(D, mm - i * D); a.visible = L > 0.01; if (!a.visible) return; a.scale.x = L; a.position.set(i * D + L / 2, 0.35, 0); const u = a.geometry.attributes.uv; for (const j of [1, 3]) u.setX(j, L / D); u.needsUpdate = true; }); govde.position.x = mm; oynar.acik = mm; uclar.govde.konum.x = mm; };
  const oynar = { serit, govde, uzat, acik }, uclar = { sifir: { konum: V(0, 0, 0), yon: V(-1, 0, 0), tur: 'olcum' }, govde: { konum: V(acik, 0, 0), yon: V(1, 0, 0), tur: 'agiz' } }; uzat(acik); return { grup, oynar, uclar };
}
