import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, gTorna, gSil, Topla } from './ortak.js';

export const bilgi = { kimlik: 'boya', ad: 'Mühür boyası', gorev: 'Ayarı bitmiş vidanın üstüne bir damla: oynarsa boya çatlar, görürsün.', guven: 'yaygın düzen', kaynaklar: ['kablaj/kaynak/sira.json aşama 1 (etiket ve boya)'], notlar: ['Kayıtta ürün yok. Fırçalı küçük şişe çizildi; oje ya da boya kalemi de olur.'] };
// parca: 'sise' (tabanı y = 0, fırçalı kapak takılı) | 'firca' (alet gibi: uç −Y'ye bakar, uç noktası (0,0,0))
export function yap(_T, _y, { parca = 'sise', renk = '#d33a2c' } = {}) {
  const grup = new THREE.Group(), t = new Topla(), oynar = {}, uclar = {}, m = fiz(renk, { roughness: 0.25, clearcoat: 0.8 }), k = mal('#1b1c1f', { roughness: 0.4 }), kg = new THREE.Group(), q = new Topla();
  q.e(gTorna([[0, 0], [0.35, 0.3], [1.1, 3], [1.25, 7], [0, 7]], 'y', 14, { kes: 40 }), m).e(gTorna([[0, 6.6], [1.3, 6.6], [1.3, 9], [0, 9]], 'y', 14), M.celik()).e(gTorna([[0, 8], [0.95, 8], [0.95, 29], [0, 29]], 'y', 12), k).e(gTorna([[0, 27], [6.2, 27], [6.4, 27.4], [5.6, 52], [5, 54], [0, 54]], 'y', 28, { kes: 40 }), k); q.bitir(kg, 'firca'); grup.add(kg); oynar.kapak = kg;
  if (parca === 'sise') { kg.position.y = 3; t.e(gTorna([[0, 0], [10.4, 0], [11.2, 0.8], [11.2, 20], [10, 23.4], [6.4, 26], [6, 29.6], [0, 29.6]], 'y', 32, { kes: 40 }), m).e(gSil(11.26, 11.26, 13, 'y', 32), bir('boyaEt' + renk, () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(70.7, 13, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 70.7, 13); for (const x of [17.7, 53]) { yaz(c, 'MÜHÜR', x, 4.6, 5.4, { renk: '#1b1c1f', kalin: 700 }); yaz(c, 'BOYASI', x, 9.6, 4.4, { renk: '#1b1c1f', kalin: 600 }); } }, 14) })), 0, 11, 0, 0, PI / 2); uclar.agiz = { konum: V(0, 29.6, 0), yon: V(0, -1, 0), tur: 'yuva' }; }
  else uclar.uc = { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' };
  uclar.tut = { konum: V(0, 42 + kg.position.y, 0), yon: V(0, 1, 0), tur: 'tut' }; t.bitir(grup, 'boya'); return { grup, uclar, oynar, /** kapağı kaldırır: 0 kapalı … 1 fırça dışarıda (yalnız şişede) */ kapakAc: (v) => { kg.position.y = (parca === 'sise' ? 3 : 0) + v * 34; } };
}
