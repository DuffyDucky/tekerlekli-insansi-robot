// Keçeli (silinmez) kalem ve plakaya yazılan "ÖN" işareti.
import { THREE, V, PI, mal, fiz, gTorna, doku, bir } from './ortak.js';
import { kalip, agla } from './ornek.js';

export const bilgi = { kimlik: 'kalem', ad: 'Keçeli kalem', gorev: 'Plakanın önünü işaretlemek için.', guven: 'genel bilgi', kaynaklar: [], notlar: ['Ölçüsü tahmin.'] };
/** Uç orijinde, gövde +Y'ye uzanır. oynar.kapak: kapak grubu (takılı yeri 0; +Y'nin tersine çekilir) */
export function yap({ kapakli = false } = {}) {
  const grup = new THREE.Group(); grup.name = 'kalem'; grup.add(agla(kalip('kalem', (t) => { const s = fiz('#20262b', { roughness: 0.4, clearcoat: 0.5 }); t.e(gTorna([[0, 0], [0.7, 0], [1.2, 2.5], [1.2, 6]], 'y', 20), mal('#0c0d0f', { roughness: 0.95 })); t.e(gTorna([[1.2, 5], [2.6, 6], [3.4, 12], [5.2, 14], [5.2, 30]], 'y', 32), s); t.e(gTorna([[5.2, 30], [5.9, 31], [5.9, 118], [5.4, 121], [0, 121]], 'y', 32), fiz('#f2f3f1', { roughness: 0.42, clearcoat: 0.4 })); t.e(gTorna([[5.95, 60], [5.95, 104]], 'y', 32), mal('#20262b', { roughness: 0.5 })); }), 'kalem'));
  const kapak = agla(kalip('kalemKapak', (t) => { t.e(gTorna([[0, -4], [4.6, -4], [5.9, -2], [5.9, 31], [5.2, 31]], 'y', 32), fiz('#20262b', { roughness: 0.4, clearcoat: 0.5 })); }), 'kapak'); kapak.visible = kapakli; grup.add(kapak);
  return { grup, oynar: { kapak }, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'yazi' } } };
}
/** El yazısı "ÖN" + ok. Yüzeye yatar (+Y'den okunur), ok ve yazının üstü −Z'yi gösterir; robotun önü +Z ise grubu Y'de 180° döndür. oynar.ciz(0…1): soldan sağa belirir */
export function onIsareti({ en = 60, renk = '#15181b' } = {}) {
  const h = en * 0.62, m = bir('onIsaret' + en + renk, () => { const o = { transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false }; if (typeof document !== 'undefined') o.map = doku(100, 62, (c) => { c.strokeStyle = renk; c.lineCap = c.lineJoin = 'round'; c.lineWidth = 5.2; const y = (n) => { c.beginPath(); n.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); };
    c.beginPath(); c.ellipse(23, 36, 14, 18, 0.08, -1.7, 4.7); c.stroke(); for (const a of [17, 29]) y([[a, 9], [a + 0.6, 10]]); y([[46, 54], [47, 18], [66, 53.5], [67.5, 17]]); y([[86, 54], [86, 14]]); y([[78, 23], [86, 12], [94, 23.5]]); }, 12); return new THREE.MeshStandardMaterial(o); });
  const g = new THREE.PlaneGeometry(1, h).translate(0.5, 0, 0).rotateX(-PI / 2), a = new THREE.Mesh(g, m), grup = new THREE.Group(); a.position.set(-en / 2, 0.06, 0); a.receiveShadow = true; grup.name = 'on-isareti'; grup.add(a);
  const ciz = (t) => { t = Math.max(0, Math.min(1, t)); a.visible = t > 0.001; a.scale.x = Math.max(0.001, en * t); const u = g.attributes.uv; for (const j of [1, 3]) u.setX(j, t); u.needsUpdate = true; }; ciz(1);
  return { grup, oynar: { ciz }, uclar: { orta: { konum: V(0, 0, 0), yon: V(0, 1, 0), tur: 'yuzey' } } };
}
