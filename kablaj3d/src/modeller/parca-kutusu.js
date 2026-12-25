import { THREE, V, PI, mal, gKutu, Topla } from './ortak.js';
import { bantYazi, levha } from './blokB-ortak.js';

export const bilgi = { kimlik: 'parca-kutusu', ad: 'Parça kutusu', gorev: 'Aynı görünen parçalar karışmasın diye her türe ayrı göz.', guven: 'yaygın düzen', kaynaklar: ['referans/blokB-gercekler.md § 6 (ayrı torba)'], notlar: ['Kutunun kendisi öneri; ayrı torba da olur. Etiketi sen yazarsın.'] };
// Tabanı y = 0. etiketler: her göz için bir yazı (göz sayısı = etiket sayısı). göz ağzı +Y'de.
export function yap(_T, _y, { etiketler = ['1N4007', '1N5819'], goz = 46, derin = 40, yuk = 16 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), m = mal('#5d7f9e', { roughness: 0.5 }), n = etiketler.length, d = 2, W = n * goz + (n + 1) * d, uclar = {}, x = (i) => -W / 2 + d + goz / 2 + i * (goz + d);
  t.e(gKutu(W, 2, derin + 2 * d, 0.6, 1), m, 0, 1, 0); for (const s of [-1, 1]) t.e(gKutu(W, s > 0 ? yuk - 1 : yuk, d, 0.5, 1), m, 0, (s > 0 ? yuk - 1 : yuk) / 2, s * (derin + d) / 2); for (let i = 0; i <= n; i++) t.e(gKutu(d, yuk - 0.4, derin + d, 0.5, 1), m, -W / 2 + d / 2 + i * (goz + d), (yuk - 0.4) / 2, 0); t.bitir(grup, 'parca-kutusu');
  etiketler.forEach((s, i) => { const w = goz - 6, h = 10.5, e = Math.min(7, w / (s.length * 0.72)), l = levha('kutu' + s + goz, w, h, (c) => bantYazi(c, s, w / 2, h / 2, w, h, e), 20); l.position.set(x(i), yuk / 2 - 0.2, derin / 2 + d + 0.04); grup.add(l); const u = l.clone(); u.name = 'yazi'; u.rotation.x = -PI / 2; u.position.set(x(i), 2.05, derin / 2 - h / 2 - 1.5); grup.add(u); uclar['goz:' + (i + 1)] = { konum: V(x(i), 2, -4), yon: V(0, -1, 0), tur: 'yer', yazi: s }; });
  return { grup, uclar, oynar: {} };
}
