// Gövde bölümünün küçük parçaları: hoparlör ile kabı ve kelepçesi (CAD ağı), kordonun damar ucu, bandın üstündeki sayı etiketi, bandın durduğu ayaklı tabla. Damarın, etiketin ve tablanın biçimi temsilî.
import * as THREE from 'three';
import { mal, ag, kutu, silindir, doku } from '../yardim.js';
import { cadParca } from './cad-parca.js';
import { GOVDE, orta } from '../bolumler/govde-cad.js';
/** CAD ağları tek grupta; orijin o noktası (CAD), eksenler CAD. l: [kod, renk, metal mi] */
export function cadGrup(l, o) { const g = new THREE.Group(); for (const [kod, renk, metal] of l) { const m = cadParca(kod, mal(renk, metal ? { metalness: 0.5, roughness: 0.45 } : { roughness: 0.7 })); if (!GOVDE[kod]) throw new Error('kutusu yok: ' + kod); m.position.set(...orta(kod).map((v, i) => v - o[i])); g.add(m); } return g; }
/** Hoparlör, ön halkası ve flanşlı arka kabıyla: masada hazır birleştirilmiş */
export const hoparlor = (o) => cadGrup([['hopOn', '#4d7f8f'], ['hop', '#4a4f55', true], ['hopArka', '#7fa9b5']], o);
/** Kelepçe ve altındaki köpük ped */
export const kelepce = (o) => cadGrup([['hopKel', '#c98a3c'], ['hopPed', '#d9d4c6']], o);
/** Kordonun bir damarı: +X lehim ucuna giren yön, orijin telin çıplak ucu. isaret: + ya da − */
export function damarUcu(renk, isaret) {
  const g = new THREE.Group(), m = mal(renk, { roughness: 0.55 }), e = new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(9, 7, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 9, 7); c.fillStyle = '#1b1e21'; c.font = '700 6px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(isaret, 4.5, 3.8); }, 24) });
  g.add(silindir(0.5, 0.5, 6, mal('#c98d5a', { metalness: 0.5, roughness: 0.4 }), -3, 0, 0, 'x', 12), silindir(1.2, 1.2, 14, m, -13, 0, 0, 'x', 16)); for (const s of [1, -1]) { const p = ag(new THREE.PlaneGeometry(9, 7), e, -13, 4.8, s * 0.3); if (s < 0) p.rotation.y = Math.PI; g.add(p); } return g;
}
/** Bandın dış yüzüne kalemle yazılmış sayı: beyaz etiket, +Z dışa */
export const sayiEtiketi = (yazi) => ag(new THREE.PlaneGeometry(26, 26), new THREE.MeshStandardMaterial({ roughness: 0.7, map: doku(26, 26, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 26, 26); c.strokeStyle = '#8b9298'; c.strokeRect(1, 1, 24, 24); c.fillStyle = '#1b1e21'; c.font = '700 20px "Segoe UI",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, 13, 14); }, 12) }));
/** Ayaklı tabla: orijin üst yüzün ortası. boyla(L): ayağın boyu, yere değecek kadar */
export function ayakliTabla(en, boy) { const g = new THREE.Group(), a = mal('#d8b27a', { roughness: 0.75 }), d = kutu(46, 1, 46, a, 0, 0, 0, 0), t = kutu(en * 0.8, 10, Math.min(boy, 260), a, 0, 0, 0, 2); g.add(kutu(en, 1.2, boy, mal('#4d6a70'), 0, -0.6, 0), kutu(en + 8, 12, boy + 8, a, 0, -7.2, 0, 3), d, t); g.userData.boyla = (L) => { d.scale.y = Math.max(1, L - 13); d.position.y = -13 - d.scale.y / 2; t.position.y = -L + 5; }; return g; }

