import { THREE, V, PI, mal, M, gKutu, gTorna, gYuzey, gProfil, gSil, Topla } from './ortak.js';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';

export const bilgi = { kimlik: 'tornavida', ad: 'Düz tornavida', gorev: 'Klemens vidasını gevşetir ve sıkar.', guven: 'tahmin', kaynaklar: ['referans/parcalar.md § 6'], notlar: ['Kayıtta alet ürünü yok; yaygın 3 x 75 düz tornavida.'] };
// Uç −Y'ye bakar, uç noktası (0,0,0). Ağız X boyunca 3,2 geniş, 0,55 kalın. Döndürme: grup Y ekseni.
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), c = mal('#cfd3d6', { metalness: 1, roughness: 0.2 }), k = mal('#c9252c', { roughness: 0.34 }), s = mal('#1d1e20', { roughness: 0.75 });
  // ağız: yuvarlak milin iki yandan kamayla yassıltılmış hâli
  const n = 12, KY = 8, m = 2 * KY + 2, p = [], ix = []; for (let i = 0; i <= n; i++) { const u = i / n, q = Math.asin(Math.min(1, (0.275 + 1.225 * Math.pow(u, 1.5)) / 1.5)), gx = 1 + 0.085 * (1 - u); for (const y0 of [0, PI]) for (let j = 0; j <= KY; j++) { const w = y0 - q + 2 * q * j / KY; p.push(1.5 * Math.cos(w) * gx, u * 10, -1.5 * Math.sin(w)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const e = i * m + j, h = i * m + (j + 1) % m; ix.push(e, h, e + m, h, h + m, e + m); } for (let j = 1; j < m - 1; j++) ix.push(0, j + 1, j);
  const g0 = new THREE.BufferGeometry(); g0.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g0.setIndex(ix); t.e(toCreasedNormals(g0, 0.45), c);
  t.e(gTorna([[1.5, 10], [1.5, 78]], 'y', 28), c);
  const yum = (a, u) => 0.5 + 0.5 * Math.cos(6 * a), R = (u) => (u < 0.08 ? 4.2 + 2.2 * Math.sin(u / 0.08 * PI / 2) : u < 0.3 ? 6.4 + 2.6 * Math.sin((u - 0.08) / 0.22 * PI / 2) : u < 0.86 ? 9 - 0.5 * Math.sin((u - 0.3) / 0.56 * PI) : 9 * Math.sqrt(Math.max(0.0, 1 - Math.pow((u - 0.86) / 0.14, 2.6))));
  t.e(gYuzey((a, u) => { const f = u > 0.22 && u < 0.9 ? Math.min(1, Math.min(u - 0.22, 0.9 - u) / 0.08) : 0; return [R(u) - 1.15 * f * Math.pow(1 - yum(a), 1.6), 75 + u * 75]; }, 72, 60), k);
  // siyah yumuşak tutamak şeritleri: oluklarda
  for (let i = 0; i < 6; i++) t.e(gYuzey((a, u) => { const w = Math.sin(u * PI); return [1.9 * Math.pow(w, 0.35), (u - 0.5) * 40]; }, 14, 16).scale(1, 1, 0.45), s, Math.sin((i + 0.5) * PI / 3) * 7.35, 118, Math.cos((i + 0.5) * PI / 3) * 7.35, 0, (i + 0.5) * PI / 3);
  t.e(gTorna([[1.5, 73.5], [3.7, 73.5], [4.3, 74.1], [4.3, 76.2]], 'y', 32), s); t.bitir(grup, 'tornavida');
  return { grup, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' } }, oynar: {} };
}
