import { THREE, V, PI, mal, M, doku, yaz, bir, gTorna, gBoru, gSil, Topla } from './ortak.js';

export const bilgi = { kimlik: 'lehimteli', ad: 'Lehim teli', gorev: 'Sıcak bakıra değince erir ve iki teli birleştirir.', guven: 'yaygın düzen', kaynaklar: ['referans/yapilis.md § 3'], notlar: ['Küçük makara, 1 mm tel: yaygın görünüm.'] };
// Uç −Y'ye bakar, uç noktası (0,0,0); makara yukarıda, ekseni Z.
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), L = M.lehim(), p = mal('#2f6fb5', { roughness: 0.5 }), R = 13, Y = 46;
  t.e(gBoru([[0, 0, 0], [0, 12, 0], [1.6, 26, 0.6], [6, 38, 1.4], [R - 2.4, Y, 1.4]], 0.5, 48, 10), L); t.e(gSil(0.5, 0.36, 0.8, 'y', 10), L, 0, -0.1, 0);
  for (const u of [-1, 1]) t.e(gTorna([[4, -0.8], [R + 3.4, -0.8], [R + 3.8, -0.3], [R + 3.8, 0.3], [R + 3.4, 0.8], [4, 0.8], [4, -0.8]], 'z', 44), p, 0, Y, u * 6);
  t.e(gSil(5, 5, 11, 'z', 32), p, 0, Y, 0); for (let i = 0; i < 10; i++) for (const r of [R - 3, R - 1.6]) t.e(new THREE.TorusGeometry(r, 0.52, 8, 40), L, 0, Y, -4.7 + i * 1.04);
  t.e(new THREE.RingGeometry(5.4, R + 2.4, 40), bir('lehimYazi', () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(32, 32, (c) => { c.fillStyle = '#f2efe6'; c.fillRect(0, 0, 32, 32); yaz(c, 'LEHİM', 16, 5.6, 4.6, { renk: '#20344d', kalin: 700 }); yaz(c, '1 mm', 16, 26.6, 3.8, { renk: '#20344d', kalin: 600 }); }, 16) })), 0, Y, 6.86);
  void PI; t.bitir(grup, 'lehimteli'); return { grup, oynar: {}, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' } } };
}
