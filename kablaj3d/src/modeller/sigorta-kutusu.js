import { THREE, V, PI, bir, fiz, mal, M, gKutu, gSil, gCek, sekil, yuvDelik, Topla } from './ortak.js';
import { gKalip, gHortum, etiket as etiketYap } from './blokA-ortak.js';

export const bilgi = {
  kimlik: 'sigorta-kutusu', ad: 'Sigorta kutusu (6 yollu)', gorev: 'Her hattı kendi sigortasıyla korur.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/6-channel-auto-blade-fuse-box', 'planlama/adim3/kablolar.json koruyucular F1–F6'],
  notlar: ['Uçlar vida değil, 6,4 mm yassı dildir (satıcı fotoğrafı); dişi faston ister, satın alma listesinde yok.', 'F1–F6 kutuda basılı değil, etiketi sen yapıştırırsın. Hangi uzun kenarın çıkış olduğu kayıtta yok; burada çıkış önde (+Z).', 'Altı giriş dili ayrı görünüyor; ortak bara olup olmadığı süreklilikle ölçülecek.'],
};
export const SK = { x: [-41, -25.5, -9.3, 9.3, 25.5, 41], boy: 41, dil: 6.4 };
export const ATO = { F1: ['20 A', '#d9c21c'], F2: ['15 A', '#2a8fc4'], F3: ['5 A', '#c98a3c'], F4: ['5 A', '#c98a3c'], F5: ['2 A', '#7a7d82'], F6: ['3 A', '#7a4fa3'] };
const O = -SK.boy / 2;
/** ATO bıçak sigorta: uçları y = 0, bıçaklar Z boyunca, üstü 18,7 */
function ato(t, x, y, renk) { const g = fiz(renk, { roughness: 0.2, clearcoat: 0.5, transparent: true, opacity: 0.8 }), k = (n, w) => gCek(sekil(n), w, 0.15, 1).rotateY(-PI / 2).translate(w / 2, 0, 0); t.e(k([[-9.5, 14.6], [9.5, 14.6], [9.5, 18.7], [-9.5, 18.7]], 5.1), g, x, y, 0); t.e(k([[-7.6, 7.6], [7.6, 7.6], [8.2, 14.65], [-8.2, 14.65]], 3.6), g, x, y, 0); for (const s of [-1, 1]) t.e(gKutu(0.65, 13, 5.2, 0.1, 1), M.kalay(), x, y + 6.5, s * 4.7); t.e(gHortum([V(0, 10, -3.4), V(0, 12.4, -2), V(0, 12.9, 0), V(0, 12.4, 2), V(0, 10, 3.4)], 0.35, 18, 6), M.kalay(), x, y, 0); }
// secenek: kapak 0 takılı … 1 kaldırılmış; sigortali: ['F1', …] (ilk enerjiye kadar boş); etiket: F1–F6 etiketleri
export function yap(_T, _y, { kapak = 0, sigortali = [], etiket = true } = {}) {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, K = bir('kutuPlastik', () => new THREE.MeshStandardMaterial({ color: '#242527', roughness: 0.62 })), P = mal('#cfa24a', { metalness: 1, roughness: 0.3 });
  const f = sekil([[-47.5, -26.5], [47.5, -26.5], [47.5, -14], [57.5, -4.5], [57.5, 4.5], [47.5, 14], [47.5, 26.5], [-47.5, 26.5], [-47.5, 14], [-57.5, 4.5], [-57.5, -4.5], [-47.5, -14]]); for (const s of [-1, 1]) f.holes.push(yuvDelik(s * 52.3, 0, 2.3)); t.e(gCek(f, 5, 0.6, 2, 14).rotateX(-PI / 2), K, 0, O, 0);
  t.e(gKalip([[0, 0, 0, 4.9], [46.5, 20.4, 2, 4.9], [46.2, 20, 2, 15.5], [46.2, 20, 2, 19.4], [45.6, 19.2, 2, 20], [0, 0, 0, 20]]), K, 0, O, 0); t.e(gKutu(88, 1.4, 33, 0.5, 1), K, 0, O + 20.4, 0);
  SK.x.forEach((x, i) => {
    const ad = 'F' + (i + 1); for (const s of [-1, 1]) {
      t.e(gKalip([[0, 0, 0, 20.6], [4, 4.2, 0.6, 20.6], [3.6, 3.7, 0.7, 29.4], [3.1, 3.2, 0.7, 30], [0, 0, 0, 30]], 2), K, x, O, s * 14.6); t.e(gKutu(1, 3.6, 5.6, 0.2, 1), K, x + 3.6, O + 22.6, s * 5); t.e(gKutu(1, 3.6, 5.6, 0.2, 1), K, x - 3.6, O + 22.6, s * 5);   // yuvanın yan dudakları
      for (const q of [-1, 1]) t.e(gKutu(0.45, 4.6, 2.2, 0.1, 1), P, x + q * 0.75, O + 23, s * (4.7 + q * 1.4));                                            // sigorta kontağı
      // yassı dil: dik durur, ucu pahlı, ortası delikli
      const d = sekil([[0, 0], [7.2, 0], [8.4, 1.3], [8.4, 5.1], [7.2, 6.4], [0, 6.4]]); d.holes.push(yuvDelik(4.6, 3.2, 0.9)); t.e(gCek(d, 0.8, 0.06, 1, 8).translate(0, 0, -0.4).rotateY(-PI / 2 * s), P, x, O + 6, s * 18.2); t.e(gKutu(3.4, 8.2, 0.5, 0.15, 1), M.ic(), x, O + 9.2, s * 20.2);
      uclar[(s < 0 ? 'giris:' : '') + ad] = { konum: V(x, O + 9.2, s * 20.6), yon: V(0, 0, -s), tur: 'yassi', tepe: V(x, O + 9.2, s * 26.6), en: SK.dil, kalin: 0.8, etiket: ad };
    }
    uclar['yuva:' + ad] = { konum: V(x, O + 21.2, 0), yon: V(0, -1, 0), tur: 'bicak' }; if (sigortali.includes(ad)) ato(t, x, O + 21.2, ATO[ad][1]);
  });
  t.e(gSil(2, 2, 0.3, 'y', 20), M.ic(), 0, O + 21.1, 0); t.bitir(grup, 'sigorta-kutusu');
  const e = new THREE.Group(); e.name = 'etiketler'; SK.x.forEach((x, i) => { for (const s of [1, -1]) { const w = etiketYap('F' + (i + 1), 8, 5, 4.6, { px: 40, ...(s < 0 ? { zemin: '#d9dbdc', renk: '#4a4f55' } : {}) }); w.position.set(x, O + 16.6, s * 20.12); w.rotation.y = s > 0 ? 0 : PI; e.add(w); } }); e.visible = etiket; grup.add(e); oynar.etiket = e;
  const kg = new THREE.Group(), kq = new Topla(), cam = bir('kutuKapak', () => new THREE.MeshPhysicalMaterial({ color: '#e9f1f5', roughness: 0.08, clearcoat: 1, transparent: true, opacity: 0.2, depthWrite: false })); kq.e(gKalip([[0, 0, 0, 38.8], [44, 18, 2, 38.8], [46.6, 20.6, 2.6, 14], [47.9, 21.9, 3.4, 14], [47.9, 21.9, 3.4, 15.4], [47.3, 21.3, 3.2, 15.6], [45.4, 19.4, 3.4, 39.8], [44, 18, 3, 41], [0, 0, 0, 41]], 5), cam, 0, O, 0); kq.bitir(kg, 'kapak'); grup.add(kg); oynar.kapak = kg; uclar.kapakTut = { konum: V(0, O + 41, 0), yon: V(0, 1, 0), tur: 'tut' };
  const kapakAc = (k) => { kg.position.y = 34 * k; }; kapakAc(kapak); return { grup, uclar, oynar, kapakAc };
}
