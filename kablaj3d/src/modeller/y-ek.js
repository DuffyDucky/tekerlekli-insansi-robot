import { THREE, V, TEL, mal, gBoru, gSil, Topla } from './ortak.js';
import { yap as jumperYap } from './jumper-ucu.js';
import { yap as makaronYap } from './makaron.js';

export const bilgi = {
  kimlik: 'y-ek', ad: 'Y ek', gorev: 'İki pini tek tele bağlar: iki dişi uç, bir kuyruk.', guven: 'tahmin', kaynaklar: ['planlama/adim3/kablolar.json (B02: EN1 + EN2, IS1 + IS2)', 'https://www.motorobit.com/40pin-20cm-female-female-jumper-cable'],
  notlar: ['ÖNERİ: kayıt yalnız iki pinin aynı düğüme gittiğini söyler; ek lehim + makaronla yapılır, yeri ve kol boyu öneri.', 'Uç aralığı 2,54 mm: BTS başlığında R_EN ile L_EN, R_IS ile L_IS yan yana durur.'],
};
// Ağızlar −Z'ye bakar, kuyruk +Z'ye gider; orijin iki dişi ucun gövde ortası arasında. Uçlar X boyunca yan yana (1: −X).
// secenek: renk, aralik (iki ucun arası), kol (ucun arkasından ekin başına), kuyruk (ekten sonra tel boyu)
export function yap(_T, _y, { renk = 'yesil', aralik = 2.54, kol = 20, kuyruk = 14 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), m = mal(TEL[renk] || renk, { roughness: 0.38 }), r = 0.65, z0 = 7, zE = z0 + kol, u = {};
  [-1, 1].forEach((s, i) => { const j = jumperYap(null, null, { renk }), x = s * aralik / 2; j.grup.position.x = x; grup.add(j.grup); u['disi:' + (i + 1)] = { konum: V(x, 0, -7), yon: V(0, 0, -1), tur: 'pin' };
    t.e(gBoru([[x, 0, z0 - 1.5], [x, 0, z0 + 2], [x + s * 0.6, 0.2, z0 + kol * 0.4], [s * 0.72, 0.1, zE - 1.5], [s * 0.66, 0, zE + 4]], r, 28, 12), m); });
  t.e(gSil(r, r, kuyruk + 6, 'z', 16), m, 0, 0, zE + 9 + (kuyruk + 6) / 2); t.bitir(grup, 'y-ek');
  const b = 15, mk = makaronYap(null, null, { renk: '#1c1c1e', k: 1, boy: b, telR: 0.75, ek: 4, sarkma: false }), p = mk.grup.children[0].geometry, q = p.attributes.position; for (let i = 0; i < q.count; i++) { const w = Math.min(1, Math.max(0, (1.5 - q.getZ(i)) / 6)); q.setX(i, q.getX(i) * (1 + 0.62 * w)); } p.computeVertexNormals(); mk.grup.position.z = zE + 6; grup.add(mk.grup);
  u.kuyruk = { konum: V(0, 0, zE + 15 + kuyruk), yon: V(0, 0, 1), tur: 'tel', cap: 1.3, renk: TEL[renk] || renk }; u.ek = { konum: V(0, 0, zE + 6), yon: V(0, 0, 1), tur: 'bilgi' };
  return { grup, uclar: u, oynar: { makaron: mk.grup } };
}
