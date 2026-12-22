import { THREE, V, PI, mal, bir, doku, yaz, gTorna, gKutu, Topla } from './ortak.js';

export const bilgi = { kimlik: 'kalem', ad: 'İşaret kalemi', gorev: 'Taşıyıcı karta pin adlarını yazar.', guven: 'yaygın düzen', kaynaklar: ['TASARIM.md § 9 (işaretle)'], notlar: ['Beyaz boya kalemi: kahverengi kartta okunur. Marka yok.'] };
// Uç −Y'ye bakar, uç noktası (0,0,0); gövde ekseni Y.
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), g = mal('#eceae3', { roughness: 0.38 }), k = mal('#26292d', { roughness: 0.45 }), u = mal('#fbfbf7', { roughness: 0.8 });
  t.e(gTorna([[0, 0], [0.35, 0.12], [0.62, 0.7], [0.75, 3.2]], 'y', 24, { kes: 50 }), u); t.e(gTorna([[1.0, 3], [1.5, 3.2], [2.9, 9], [3.3, 9.4], [3.6, 15], [4.4, 17]], 'y', 32, { kes: 30 }), k);
  t.e(gTorna([[4.4, 17], [5.0, 17.6], [5.1, 60], [5.1, 96], [4.8, 97]], 'y', 40, { kes: 40 }), g); t.e(gTorna([[4.8, 97], [5.0, 97.4], [4.9, 103], [3.4, 104.6], [0, 104.8]], 'y', 40, { kes: 30 }), k); t.e(gKutu(1.1, 20, 1.6, 0.4, 2), k, 0, 24, 5.0);
  t.e(gTorna([[5.14, 42], [5.14, 74]], 'y', 40), bir('kalemYazi', () => new THREE.MeshStandardMaterial({ roughness: 0.4, map: doku(32, 32, (c) => { c.fillStyle = '#2f6d8f'; c.fillRect(0, 0, 32, 32); for (const x of [8, 24]) yaz(c, 'BEYAZ', x, 16, 5, { renk: '#ffffff', kalin: 700, don: -PI / 2 }); }, 16) })));
  { const a = grup; t.bitir(a, 'kalem'); a.traverse((m) => { if (m.isMesh && m.material.map) { const q = m.geometry.attributes.uv; for (let i = 0; i < q.count; i++) q.setY(i, (q.getY(i) - 42) / 32); } }); }
  return { grup, oynar: {}, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' } } };
}
