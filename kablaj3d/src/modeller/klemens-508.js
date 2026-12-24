import { THREE, V, PI, fiz, M, gKutu, gSil, gCek, gProfil, sekil, dikDelik, yuvDelik, Topla, vidaDuz } from './ortak.js';
import { ucTasi } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'klemens-508', ad: 'Vidalı klemens', gorev: 'Telin çıplak ucunu vidayla sıkıştırıp karta bağlar.', guven: 'satıcı',
  kaynaklar: ['https://robocombo.com/2-pin-1-no-508mm-klemens-2511201001', 'planlama/adim3/kablolar.json klemens_turleri.klemens-508'],
  notlar: ['Göz aralığı 5,08 mm addan; gövde ölçüsü (10,16 x 8 x 10) yaygın görünümden tahmin.', 'Aldığı kesit satıcı sayfasında yok. 12 AWG ve 22 AWG girmez (kayıt).'],
};
export const KL = { en: 5.08, derin: 4, boy: 10, agizY: 3.1, kafes: 1.3 };
const RENK = { yesil: '#3f9a3a', mavi: '#2f7fd0' };
/** Klemensi grup'a kurar. Yerel: ağız +Z, tabanı y = 0, gözler X boyunca ortalı. adlar: soldan (−X) sağa. yer: { x, y, z, ry } */
export function klemensKur(grup, uclar, oynar, { adlar, renk = 'yesil', yer = {} }) {
  const k = new THREE.Group(), t = new Topla(), y = fiz(RENK[renk] || renk, { roughness: 0.36, clearcoat: 0.25 }), S = M.kalay(), n = adlar.length, A = KL.en, W = n * A, w = 3.9, d = (A - w) / 2;
  k.position.set(yer.x || 0, yer.y || 0, yer.z || 0); k.rotation.y = yer.ry || 0; k.name = 'klemens'; grup.add(k);
  const dis = [[-4, 0], [4, 0], [4, 6.6], [2.6, 10], [-2.8, 10], [-2.8, 8.6], [-4, 7.4]];
  for (let i = 0; i <= n; i++) { const e = i === 0 || i === n ? d : 2 * d; t.e(gProfil(dis, e, 0), y, i === 0 ? -W / 2 + d / 2 : i === n ? W / 2 - d / 2 : -W / 2 + i * A, 0, 0); }   // bölme duvarları
  const ayar = {};
  adlar.forEach((ad, i) => {
    const x = -W / 2 + (i + 0.5) * A, e = 0.004 * (i % 2 ? 1 : -1); t.e(gKutu(w, 1, 8), y, x, 0.5, 0); t.e(gProfil([[-4, 1], [-3, 1], [-3, 5.6], [-2.8, 5.6], [-2.8, 8.6], [-4, 7.4]], w), y, x, 0, 0); t.e(gProfil([[2.6, 5.6], [4, 5.6], [4, 6.6], [2.6, 10]], w), y, x, 0, 0);
    const o = sekil([[-w / 2, -2.6], [w / 2, -2.6], [w / 2, 2.8], [-w / 2, 2.8]]); o.holes.push(yuvDelik(0, 0, 1.78)); t.e(gCek(o, 4.4, 0, 1, 14).rotateX(-PI / 2), y, x, 5.6, 0);
    t.e(gKutu(2.9, 0.4, 4.6), S, x, 5.35, 0.4); t.e(gSil(0.55, 0.55, 3.2, 'y', 10), S, x, -1.5, 0);
    const c = sekil([[-1.65, 0], [1.65, 0], [1.65, 3.5], [-1.65, 3.5]]); c.holes.push(dikDelik(0, 1.75, 2.5, 2.7)); const kf = new THREE.Group(), q = new Topla(); q.e(gCek(c, 4.4, 0.06, 1), S, x, 1.05, -1.4); q.bitir(kf, 'kafes:' + ad); kf.position.y = KL.kafes * 0.45;
    const v = vidaDuz(1.62, 2.6); v.position.set(x, 8.7, 0); v.rotation.y = 0.35 + i * 1.1 + e; k.add(kf, v); oynar['vida:' + ad] = v; oynar['kafes:' + ad] = kf; const y0 = 8.7, a0 = v.rotation.y;
    uclar[ad] = ucTasi(k, { konum: V(x, KL.agizY, 4), yon: V(0, 0, -1), tur: 'vidali', ic: V(x, KL.agizY, -2.4), derinlik: 6.4 }); uclar['vida:' + ad] = ucTasi(k, { konum: V(x, y0, 0), yon: V(0, -1, 0), tur: 'vida' });
    // kafes vidayı kendiliğinden izler: vida yükseldikçe ağız açılır (bts7960 ile aynı davranış)
    const izle = () => { kf.position.y = KL.kafes * 0.45 * (1 - 2 * Math.min(1, Math.max(0, (v.position.y - y0) / 0.9))); if (kf.position.y < 0) kf.position.y = 0; }; kf.children[0].onBeforeRender = izle; v.children[0].onBeforeRender = izle;
    ayar[ad] = (q, tur) => { v.position.y = y0 + q * 0.9; v.rotation.y = a0 + q * tur * 2 * PI; izle(); };
  });
  t.bitir(k, 'klemens'); /** k: 0 sıkı … 1 açık */ return (ad, q, tur = 4) => ayar[ad](q, tur);
}
export function yap(_T, _y, { renk = 'yesil', adlar = ['1', '2'] } = {}) { const grup = new THREE.Group(), uclar = {}, oynar = {}, klemensAyar = klemensKur(grup, uclar, oynar, { adlar, renk, yer: { y: -KL.boy / 2 } }); return { grup, uclar, oynar, klemensAyar }; }
