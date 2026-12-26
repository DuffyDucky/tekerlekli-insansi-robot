// Şapkalı gönye 150 × 100. İÇ köşe orijinde: kalın şapka +X boyunca (iç yüzü y = 0), ince lama +Y boyunca (iç kenarı x = 0). Z'de ortalı.
// Dış köşe: uclar.dis (iç köşesinde bir şey varsa dış kenarla ölçülür).
import { THREE, V, mal, fiz, gKutu, doku, yaz, bir } from './ortak.js';
import { ALET } from '../duzeltme-iskelet.js';
import { kalip, agla } from './ornek.js';

export const bilgi = { kimlik: 'gonye', ad: 'Gönye', gorev: 'İki parçanın 90° olup olmadığını gösterir: arada ışık görünüyorsa dik değildir.', guven: 'genel bilgi', kaynaklar: [], notlar: ['Boyu yaygın bir gönyenin boyu (tahmin).'] };
const G = ALET.gonye;
const cetvelMal = () => bir('gonyeMal', () => new THREE.MeshStandardMaterial({ color: '#ffffff', metalness: 0.75, roughness: 0.34, map: doku(G.uzun, G.lama, (c, w, h) => {
  c.fillStyle = '#cfd4d8'; c.fillRect(0, 0, w, h); c.fillStyle = '#22272b'; for (let i = 0; i <= w; i++) { const b = i % 10 ? (i % 5 ? 3 : 4.6) : 6.5; c.fillRect(i - 0.08, h - b, 0.16, b); } for (let i = 1; i < w / 10; i++) yaz(c, String(i), i * 10, h - 9.2, 4.4, { kalin: 600, renk: '#22272b' }); }, 12) }));
export function yap() {
  const k = kalip('gonye', (t) => {
    const d = mal('#c9ced2', { metalness: 0.9, roughness: 0.3 }); t.e(gKutu(G.kisa + G.lama, G.govde, G.govdeT, 0.8), fiz('#2f3338', { metalness: 0.55, roughness: 0.45, clearcoat: 0.3 }), (G.kisa - G.lama) / 2, -G.govde / 2, 0);
    t.e(gKutu(G.lama, G.uzun + G.govde, G.lamaT), d, -G.lama / 2, (G.uzun - G.govde) / 2, 0);
    if (typeof document !== 'undefined') for (const s of [-1, 1]) { const p = new THREE.PlaneGeometry(G.uzun, G.lama).rotateZ(Math.PI / 2 * s); if (s < 0) p.rotateY(Math.PI).rotateX(Math.PI); if (s < 0) p.rotateY(Math.PI); t.e(p, cetvelMal(), -G.lama / 2, G.uzun / 2, s * (G.lamaT / 2 + 0.03)); }
    for (const x of [12, G.kisa - 22]) t.e(new THREE.CylinderGeometry(2.4, 2.4, G.govdeT + 0.3, 24).rotateX(Math.PI / 2), mal('#b9964a', { metalness: 0.9, roughness: 0.35 }), x - G.lama / 2, -G.govde / 2, 0);
  });
  return { grup: agla(k, 'gonye'), oynar: {}, uclar: { ic: { konum: V(0, 0, 0), yon: V(1, 1, 0).normalize(), tur: 'kose' }, dis: { konum: V(-G.lama, -G.govde, 0), yon: V(-1, -1, 0).normalize(), tur: 'kose' }, lama: { konum: V(0, G.uzun, 0), yon: V(0, 1, 0), tur: 'uc' }, sapka: { konum: V(G.kisa, 0, 0), yon: V(1, 0, 0), tur: 'uc' } } };
}
