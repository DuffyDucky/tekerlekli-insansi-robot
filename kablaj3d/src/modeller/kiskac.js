import { THREE, V, PI, mal, fiz, M, gKutu, gSil, gCek, sekil, Topla } from './ortak.js';
import { gHortum } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'kiskac', ad: 'Kıskaçlı uç', gorev: 'Tele ısırıp durur; elin boş kalır.', guven: 'yaygın düzen',
  kaynaklar: ['referans/blokB-gercekler.md § 1.3 (kıskaçlı uç önerisi)'], notlar: ['Alım listesinde yok; yaygın izoleli timsah kıskaç, 50 mm (tahmin).', 'Vidalı klemense takılmaz: klemense kısa tel sıkılır, kıskaç o tele ısırır.'],
};
const PZ = 24, RENK = { kirmizi: '#cf1f28', siyah: '#1b1c1f' }, AC = 0.36;
// Ağız −Z'ye bakar, kablo +Z'den çıkar; çeneler Y'de açılır. Isırılan telin ekseni X, yeri (0, 0, 3).  ac(k): 0 kapalı … 1 tam açık.  tut(cap): o çaptaki tele ısırmış hâl
export function yap(_T, _y, { renk = 'kirmizi', tel = null, k = 0, kablo = 12 } = {}) {
  const grup = new THREE.Group(), oynar = {}, c = RENK[renk] || renk, m = fiz(c, { roughness: 0.42, clearcoat: 0.2 }), S = M.celik();
  for (const s of [1, -1]) {
    const g = new THREE.Group(), t = new Topla(); g.position.z = PZ;
    // metal çene: yandan görünüş (z, y); dişler içte
    const n = [[-PZ, 0.05]]; for (let i = 0; i < 9; i++) n.push([-PZ + 0.6 + i * 1.3, 0.85], [-PZ + 1.3 + i * 1.3, 0.05]); n.push([-9.5, 1.6], [-2, 2.2], [9, 4.6], [9, 5.4], [-3, 5], [-10, 4.4], [-PZ + 3, 2.4], [-PZ, 1.7]); const f = sekil(n.map(([z, y]) => [z, y]));
    const e = gCek(f, 3.6, 0.12, 1).rotateY(-PI / 2).translate(1.8, 0, 0); if (s < 0) e.rotateZ(PI); t.e(e, S);
    // yalıtım kılıfı: sırt ve yanlar; burun ucunda metal görünür
    const y = [[-PZ + 4, 2.3], [-11, 4], [-3, 4.6], [3, 5.2], [15, 7.4], [18, 7], [18.4, 8.6], [15, 9.6], [2, 8], [-4, 7.2], [-12, 6], [-PZ + 5, 3.9]], b = gCek(sekil(y), 7, 0.7, 2).rotateY(-PI / 2).translate(3.5, 0, 0); if (s < 0) b.rotateZ(PI); t.e(b, m);
    for (const u of [-1, 1]) { const q = gCek(sekil([[-PZ + 6, 1.2], [-8, 0.5], [8, 1.2], [14, 5.2], [14, 7.6], [2, 6], [-10, 4.8], [-PZ + 6, 3]]), 1, 0.25, 1).rotateY(-PI / 2).translate(u * 3 + 0.5, 0, 0); if (s < 0) q.rotateZ(PI); t.e(q, m); }
    for (let i = 0; i < 4; i++) t.e(gKutu(5.4, 0.7, 1, 0.3, 1), m, 0, s * (7.6 + i * 0.42), 5 + i * 2.6);
    t.bitir(g, 'kiskac'); grup.add(g); oynar[s > 0 ? 'cene1' : 'cene2'] = g;
  }
  const t = new Topla(); t.e(gSil(1.5, 1.5, 5.4, 'x', 16), S, 0, 0, PZ); t.e(gHortum([V(0, -1.6, PZ + 5), V(0, -1.2, PZ + 12), V(0, 0, PZ + 22), V(0, 0, PZ + 22 + kablo)], 1.5, 12, 10), m); t.bitir(grup, 'kiskac');
  const ac = (q) => { oynar.cene1.rotation.x = q * AC; oynar.cene2.rotation.x = -q * AC; }, tut = (d) => ac(Math.asin(Math.min(0.9, Math.max(0, d / 2 - 0.35) / (PZ - 3))) / AC); tel ? tut(tel) : ac(k);
  return { grup, oynar, ac, tut, uclar: { uc: { konum: V(0, 0, 3), yon: V(0, 0, -1), tel: V(1, 0, 0), tur: 'alet' }, tel: { konum: V(0, 0, PZ + 21.5 + kablo), yon: V(0, 0, 1), tur: 'tel', cap: 3, renk: c } } };
}
