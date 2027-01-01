// Ders 16'nın parçaları: iki hazır uzatma (kesim yerleri), kolun boşta duran üç ucu, boy kartı. Kaynak: referans/blokG-gercekler.md. Birim mm. Kablo boyu sahnede kısaltılmıştır, ölçekli değil.
import { THREE, V, M, TEL, mal, gKutu, gSil, gBoru, Topla } from './ortak.js';
import { YARIM } from './blokF-parca.js';
const l = [], ekle = (kimlik, ad, gorev, yap, guven, kaynaklar = ['referans/blokG-gercekler.md']) => l.push({ bilgi: { kimlik, ad, gorev, guven, kaynaklar, notlar: [] }, yap });
const SIRA = [['G', 'siyah'], ['V', 'kirmizi'], ['S', 'sari']], AR = 2.54, kara = () => mal('#17181a', { roughness: 0.6 }), damar = (r) => mal(TEL[r], { roughness: 0.5 }), z = (i, n = AR) => (i - 1) * n;
/** Üç damarlı yassı kablo: x0'dan x1'e, arada hafif kıvrım */
const yassi = (t, x0, x1, y, Z, k = 0) => SIRA.forEach(([, r], i) => { const n = []; for (let j = 0; j <= 12; j++) { const s = j / 12; n.push(V(x0 + (x1 - x0) * s, y, Z + z(i, 1.5) + Math.sin(s * Math.PI * 2) * k)); } t.e(gBoru(n, 0.75, 40, 8), damar(r)); });
/** Servo fişi: s = +1 ağzı +X'e bakar. erkek: geniş gövde, dişi: metal pencereli dar gövde */
const fis = (t, x, y, Z, s, erkek) => { const W = erkek ? 10.3 : 7.9, H = erkek ? 4 : 2.75; t.e(gKutu(erkek ? 18 : 14, H, W, 0.4, 1), kara(), x, y, Z); for (let i = 0; i < 3; i++) { if (erkek) t.e(gKutu(6, 0.64, 0.64), M.altin(), x + s * 7, y + H / 2 - 0.1, Z + z(i)); else t.e(gKutu(4, 0.3, 1.2), M.altin(), x - s * 1, y + H / 2 + 0.05, Z + z(i)); } };
export const UZ = { x: 62, z: [-15, 15], y: 4 };
ekle('uzatma-iki', 'İki hazır uzatma', 'Birer metrelik iki kablo. Birleşince kola yetişir.', () => {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, { x, y } = UZ, uc = [];
  UZ.z.forEach((Z, q) => { yassi(t, -x + 16, x - 16, y, Z, 3); for (const [s, ad] of [[-1, 'd'], [1, 'e']]) { const g = new THREE.Group(), k = new Topla(); yassi(k, s * (x - 16), s * (x - 4), y, Z); fis(k, s * (x + 5), y, Z, s, ad === 'e'); k.bitir(g, 'uc'); grup.add(g); uc[q * 2 + (ad === 'e' ? 1 : 0)] = g; uclar[`k${q + 1}${ad}`] = { konum: V(s * (x - 15.5), y + 1, Z), yon: V(0, -1, 0), tur: 'olc' }; } });
  t.bitir(grup, 'uzatma-iki'); return { grup, oynar: {}, uclar, kes: (a, b) => { uc[1].visible = !a; uc[2].visible = !b; } };
}, 'yaygın düzen', ['https://www.robotistan.com/60-cekirdek-22awg-servo-kablosu']);
/** Servo kablosunun yarısı: yassı üç damar, soyulmuş uçlar ayrık; öbür yanda fiş ya da kesik uç. Uç yerleri blokF-parca.js'teki kablo-yarim ile aynı. sag: 1 → damarlar +X'e bakar. fis: 'disi' | 'erkek' | null. Uçlar: G, V, S; p<G|V|S> fişteki metal */
ekle('servo-yarim', 'Servo kablosunun yarısı', 'Damarları soyulmuş uç, öbür yarının damarlarıyla renk renge birleşir.', (_T, _y, { sag: s = 1, fis: F = null, uzun = 14 } = {}) => {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, { boy, ara, y } = YARIM, X = -s * (boy + 9);
  SIRA.forEach(([k, renk], i) => { const Z = z(i, ara), d = z(i, 1.5); t.e(gBoru([V(-s * boy, y, d), V(-s * boy / 2, y, d), V(-s * 3, y, d), V(s * 3, y, Z * 0.55), V(s * 8, y, Z), V(s * uzun, y, Z)], 0.85, 40, 10), damar(renk)).e(gSil(0.5, 0.5, 5, 'x', 10), M.bakir(), s * (uzun + 2.4), y, Z); uclar[k] = { konum: V(s * (uzun + 4.6), y, Z), yon: V(-s, 0, 0), tur: 'lehim' }; });
  if (F) { const H = F === 'erkek' ? 4 : 2.75; fis(t, X, y, 0, -s, F === 'erkek'); SIRA.forEach(([k], i) => { uclar['p' + k] = { konum: V(F === 'erkek' ? X - s * 7.4 : X + s * 1, y + H / 2 + 0.25, z(i)), yon: V(0, -1, 0), tur: 'olc' }; }); }
  uclar.kuyruk = { konum: V(-s * boy, y, 0), yon: V(-s, 0, 0), tur: 'tel' }; t.bitir(grup, 'servo-yarim'); return { grup, oynar: {}, uclar };
}, 'yaygın düzen');
/** Kol uçları: soldan gelen üç kablo. 2: çıplak, 3: erkek fişli, 4: çıplak. Uçlar <n><G|V|S> */
export const KU = { z: { 2: -26, 3: 0, 4: 26 }, y: 4 };
ekle('kol-uclari', 'Kolun üç kablo ucu', 'Omuz yana açma, dirsek ve bilek kablolarının kol yanındaki uçları.', (_T, _y, { sade = null, bant = 0 } = {}) => {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, { y } = KU;
  for (const [n, Z] of Object.entries(KU.z).filter(([k]) => !sade || k === sade)) { yassi(t, -60, 0, y, Z, 1.4); if (n === '3') { fis(t, 9, y, Z, 1, true); SIRA.forEach(([u], i) => { uclar[n + u] = { konum: V(17, y + 2.2, Z + z(i)), yon: V(0, -1, 0), tur: 'olc' }; }); } else SIRA.forEach(([u, r], i) => { t.e(gBoru([V(0, y, Z + z(i, 1.5)), V(5, y, Z + z(i, 3.4)), V(14, y, Z + z(i, 5))], 0.75, 14, 8), damar(r)).e(gSil(0.45, 0.45, 5, 'x', 10), M.bakir(), 16.4, y, Z + z(i, 5)); uclar[n + u] = { konum: V(17, y + 0.5, Z + z(i, 5)), yon: V(0, -1, 0), tur: 'olc' }; }); }
  if (bant) for (const Z of Object.values(KU.z)) t.e(gKutu(20, 6.4, Z ? 15 : 12.4, 2, 3), mal('#3a6ea8', { roughness: 0.75 }), 13, y, Z);   // elektrik bandı: çıplak uç ya da fişin pimleri
  t.bitir(grup, 'kol-uclari'); return { grup, oynar: {}, uclar };
}, 'yaygın düzen');
/** Kartta takılı üç fiş (Ç2, Ç3, Ç4), kabloları arkaya yatık: önden fişin metal pencereleri görünür. Orijin dağıtım kartının orijini; pinler modeller/dagitim-karti.js (S, V+, GND yan yana 2,54 mm) */
export const KF = { s: [-17.78, -5.08, 7.62, 20.32], z: 20.32, y: 5.4 };
ekle('kart-fisleri', 'Karttaki fişler', 'Yana açma, dirsek ve bilek uzatmalarının kart yanındaki fişleri.', () => {
  const grup = new THREE.Group(), t = new Topla(); for (const x0 of KF.s.slice(1)) { t.e(gKutu(7.9, 14, 2.75, 0.4, 1), kara(), x0 + AR, KF.y, KF.z); ['sari', 'kirmizi', 'siyah'].forEach((r, i) => { const x = x0 + AR * i; t.e(gKutu(1.2, 4, 0.3), M.altin(), x, KF.y - 2, KF.z + 1.42); t.e(gBoru([V(x, KF.y + 6, KF.z), V(x, KF.y + 13, KF.z), V(x, KF.y + 20, KF.z - 5), V(x, KF.y + 22, KF.z - 16), V(x, KF.y + 21, KF.z - 58)], 0.75, 30, 8), damar(r)); }); }
  t.bitir(grup, 'kart-fisleri'); return { grup, oynar: {}, uclar: {} };
}, 'yaygın düzen');
/** Üst kol tüpünden bir parça, önü açık kesit: kablo içinde katlanır. Orijin tabanın ortası */
ekle('tup-kesit', 'Üst kol tüpü, kesit', 'Kol kablolarının ekleri bunun içinde kalır.', () => { const grup = new THREE.Group(), t = new Topla(), a = mal('#e9ebe8', { roughness: 0.7 }), h = 76, s = new THREE.Shape(); s.absarc(0, 0, 28, 0, Math.PI, false); s.lineTo(-25, 0); s.absarc(0, 0, 25, Math.PI, 0, true); s.closePath(); t.e(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 40 }).rotateX(-Math.PI / 2), a); t.e(gKutu(90, 2, 50, 0.6, 1), mal('#c9ced3', { roughness: 0.8 }), 0, 0, 0); t.bitir(grup, 'tup'); return { grup, oynar: {}, uclar: {} }; }, 'ölçü CAD’den', ['montaj3d/referans/kol.md § 9']);
export const MODUL = Object.fromEntries(l.map((m) => [m.bilgi.kimlik, m]));
