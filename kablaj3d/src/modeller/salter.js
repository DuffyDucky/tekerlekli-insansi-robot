import { THREE, V, PI, bir, mal, M, doku, yaz, cizgi, daire, gKutu, gSil, gTorna, Topla } from './ortak.js';

export const bilgi = { kimlik: 'salter', ad: 'Ana anahtar', gorev: 'Aküden robota giden bütün elektriği açar ve kapatır.', guven: 'tahmin', kaynaklar: ['https://www.motorobit.com/asw-a01-100a-on-off-battery-disconnect-switch', 'planlama/adim3/kablolar.json (ASW-A01, G03, G04)'],
  notlar: ['Gövde yeri CAD zarfından (50 x 50 x 40). Kolun biçimi ve yazıların yeri bu tip anahtarların yaygın düzeni; ürün gelince bakılacak.', 'Yanındaki şarj girişinin yeri kayıtta yok ("etek üst plakası arkası"); burada anahtarın yanında gösteriliyor.'] };
// Başlangıç noktası: plakanın üst yüzünde kolun ekseni. Plaka y −3..0. İzleyen −Z tarafında (robotun arkası): yazılar ona göre düz okunur.
// oynar.kol: Y ekseninde döner; 0 = ON (+Z, izleyene göre yukarı), −90° = OFF (−X, izleyene göre sağ)
export const SARJ_X = 66;
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), pl = mal('#f0ede6', { roughness: 0.55 }), s = mal('#26282b', { roughness: 0.55 }), k = mal('#c4242b', { roughness: 0.4 });
  t.e(gKutu(168, 3, 88, 1.2, 2), pl, 36, -1.5, 0); t.e(gKutu(50, 40, 50, 3, 2), s, 0, -23, 0); for (const u of [-1, 1]) { t.e(gSil(3, 3, 12, 'y', 20), M.celik(), u * 13, -48, 0); t.e(gSil(5.4, 5.4, 3.4, 'y', 6), M.celik(), u * 13, -45, 0); }
  t.e(gTorna([[27, 0], [27, 2.4], [25.6, 3.4], [15, 3.4], [15, 0]], 'y', 56), s); for (const u of [-1, 1]) for (const w of [-1, 1]) t.e(gSil(2.4, 2.4, 1.6, 'y', 18), M.celik(), u * 20, 0.7 + 0, w * 34);
  const e = new THREE.CircleGeometry(25.4, 48).rotateX(-PI / 2).rotateY(PI); t.e(e, bir('salterYuz', () => new THREE.MeshStandardMaterial({ roughness: 0.55, map: doku(50.8, 50.8, (c) => {
    c.fillStyle = '#26282b'; c.fillRect(0, 0, 51, 51); const m = 25.4; yaz(c, 'ON', m, 5.4, 6.2, { renk: '#f4f4f0', kalin: 700 }); yaz(c, 'OFF', 45, m, 6.2, { renk: '#ffd34a', kalin: 700, don: PI / 2 }); c.strokeStyle = '#8d9297'; c.lineWidth = 0.6; c.beginPath(); c.arc(m, m, 21.4, -PI / 2 + 0.5, -0.45); c.stroke(); cizgi(c, [[46.2, 13.6], [45.4, 16.4], [42.8, 15.2]], 0.6, '#8d9297'); void daire; }, 20) })), 0, 3.44, 0);
  // şarj girişinin panel çerçevesi
  t.e(gKutu(27, 2.2, 13, 1, 2), mal('#f5b800', { roughness: 0.5 }), SARJ_X, 1, 0); for (const u of [-1, 1]) t.e(gSil(1.7, 1.7, 1, 'y', 16), M.celik(), SARJ_X + u * 11, 2.4, 0);
  t.e(new THREE.PlaneGeometry(26, 6).rotateX(-PI / 2).rotateY(PI), bir('salterSarj', () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(26, 6, (c) => { c.fillStyle = '#f0ede6'; c.fillRect(0, 0, 26, 6); yaz(c, 'ŞARJ', 13, 3.1, 4.6, { renk: '#3a3d41', kalin: 600 }); }, 24) })), SARJ_X, 0.06, 14);
  t.bitir(grup, 'salter');
  const kol = new THREE.Group(), q = new Topla(); q.e(gTorna([[14.4, 0], [14.4, 5], [13.4, 6.4], [0, 6.4]], 'y', 48), k); q.e(gKutu(11, 15, 40, 4, 4), k, 0, 11, 0); q.e(gKutu(2.2, 0.3, 11), mal('#fbfbf7'), 0, 18.6, 13); q.bitir(kol, 'kol'); kol.position.y = 3.4; grup.add(kol);
  return { grup, oynar: { kol }, uclar: { kol: { konum: V(0, 22, 0), yon: V(0, -1, 0), tur: 'kol' }, sarj: { konum: V(SARJ_X, 0, 0), yon: V(0, -1, 0), tur: 'soket' } } };
}
