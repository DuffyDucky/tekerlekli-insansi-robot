import { THREE, V, PI, bir, mal, M, doku, daire, gTorna, gYuzey, gSil, gKutu, gBoru, Topla, basYildiz } from './ortak.js';

export const bilgi = { kimlik: 'havya', ad: 'Havya', gorev: 'Bakırı ısıtır, lehimi eritir. Ucu 350 °C, değme.', guven: 'tahmin', kaynaklar: ['https://www.direnc.net/40w-standart-kalem-havya-kalem-havya-direncnet-59471', 'referans/parcalar.md § 6'], notlar: ['Kayıtta alet ürünü yok; yaygın 60 W kalem havya. Kendi havyanın sap rengi farklı olabilir.'] };
// Uç −Y'ye bakar, uç noktası (0,0,0). isi(k): 0 soğuk … 1 sıcak
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), c = mal('#c2c4c4', { metalness: 1, roughness: 0.34 }), mavi = mal('#1f63b5', { roughness: 0.38 }), s = mal('#1c1d1f', { roughness: 0.78 });
  const uc = new THREE.MeshStandardMaterial({ color: '#b7bbbd', metalness: 1, roughness: 0.3, emissive: '#ff4a12', emissiveIntensity: 0 }), g = new THREE.Mesh(gTorna([[0, 0], [0.35, 0.08], [0.55, 0.4], [2.0, 10.5], [2.35, 11.6], [2.35, 19]], 'y', 32, { kes: 25 }), uc); g.castShadow = true; grup.add(g); t.e(gTorna([[0.36, 0.1], [0.57, 0.38], [1.2, 5]], 'y', 32, { kes: 60 }), M.lehim());
  // delikli kovan
  const del = bir('havyaDelik', () => { const d = doku(24, 34, (x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 24, 34); for (let i = 0; i < 7; i++) for (let j = 0; j < 6; j++) daire(x, 2 + j * 4 + (i % 2) * 2, 3.4 + i * 4.5, 1.05, '#000'); }, 16, { veri: true }); d.wrapS = THREE.RepeatWrapping; return new THREE.MeshStandardMaterial({ color: '#c2c4c4', metalness: 1, roughness: 0.34, alphaMap: d, alphaTest: 0.5, side: THREE.DoubleSide }); });
  t.e(gTorna([[2.4, 16.6], [3.9, 16.6], [4.1, 16.9], [4.1, 26.2]], 'y', 40), c); t.e(gSil(4.1, 4.1, 34, 'y', 48, true), del, 0, 43.1, 0); t.e(gSil(2.7, 2.7, 34, 'y', 20, true), mal('#6b5240', { roughness: 0.9 }), 0, 43, 0); t.e(gTorna([[4.1, 60], [4.1, 66]], 'y', 40), c);
  for (const a of [0.3, 0.3 + PI]) { const v = new Topla(); basYildiz(v, 1.7, 1.1, 0, 0, 0); for (const [m, l] of v.k) for (const q of l) t.e(q.rotateX(PI / 2).translate(0, 21.6, 3.95).rotateY(a), m); }
  // ısı kalkanı pulu, tutamak ve sap
  t.e(gTorna([[4.2, 64.5], [10.4, 64.5], [10.9, 65], [10.9, 66.6], [10.4, 67.1], [4.2, 67.1]], 'y', 48), s); for (let i = 0; i < 6; i++) t.e(gKutu(2.2, 6, 2.2, 0.3, 1).translate(0, 69.5, 6.4).rotateY(i * PI / 3), s);
  t.e(gYuzey((a, u) => { const y = 72 + u * 40, b = 8.8 + 1.5 * Math.pow(1 - u, 3) - 0.9 * Math.sin(u * PI), o = u > 0.12 && u < 0.92 ? 0.28 * Math.sin(u * 2 * PI * 13) : 0; return [b + o, y]; }, 40, 110), s); t.e(gTorna([[4, 72], [10.3, 72]], 'y', 40), s);
  t.e(gTorna([[8.6, 111.6], [9.1, 112.2], [9.3, 116], [9.2, 140], [8.2, 176], [7.6, 183], [6.2, 186], [4.4, 186.6]], 'y', 44, { kes: 40 }), mavi); t.e(gKutu(5.2, 14, 0.5, 0.2, 1), mal('#e9e9e4', { roughness: 0.5 }), 0, 146, 8.75, -0.028);
  t.e(gYuzey((a, u) => [(4.3 - u * 1.3) + 0.35 * Math.sign(Math.sin(u * 2 * PI * 5)), 185.6 + u * 20], 24, 60), s); t.e(gBoru([[0, 203, 0], [0, 214, 0], [2, 224, 0.5], [7, 236, 1]], 2.5, 30, 14), s); t.bitir(grup, 'havya');
  return { grup, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' }, kablo: { konum: V(7, 236, 1), yon: V(0.4, 1, 0).normalize(), tur: 'tel' } }, oynar: {}, isi: (k) => { uc.emissiveIntensity = k * 0.55; } };
}
