import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gCek, yuvarlakDik, Topla } from './ortak.js';
import { yedili, gHortum, levha } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'tezgah-kaynagi', ad: 'Tezgâh kaynağı', gorev: 'Robot yerine tezgâhta elektrik verir. Gerilimi ve akım sınırını sen ayarlarsın.', guven: 'tahmin',
  kaynaklar: ['referans/blokB-gercekler.md § 1.6', 'https://www.manualslib.com/manual/1910250/Peaktech-6225.html (arama özeti)', 'kablaj/kaynak/sira.json basvuru.aletler (0–30 V, ≥ 5 A, akım sınırlı)'],
  notlar: ['Kayıtta marka yok: 0–30 V, 0–5 A sınıfının yaygın ön yüzü çizildi. Seninkinde düğmelerin yeri farklı olabilir.', 'Yeşil soket topraktır, eksi değildir.', 'Bazı kaynaklarda ayrı çıkış düğmesi yoktur; açılınca hemen gerilim verir.'],
};
const W = 118, H = 156, D = 170, ZU = D / 2;
// Çizim (sol üst köşe) → yerel
const px = (x) => x - W / 2, py = (y) => H / 2 - y;
export const YER = { V: [32, 88], A: [86, 88], cikis: [59, 113], '-': [27, 136], toprak: [59, 136], '+': [91, 136], CV: [46, 66.5], CC: [72, 66.5] };
function onYuz(c) {
  const b = '#eef1f2', g = '#aeb6bc'; c.fillStyle = '#2b3036'; c.fillRect(0, 0, W, H); c.fillStyle = '#23272c'; c.beginPath(); c.roundRect(5, 14.5, W - 10, 46, 2); c.fill(); yaz(c, 'DC GÜÇ KAYNAĞI   0–30 V  /  0–5 A', W / 2, 8.6, 4.2, { renk: b, kalin: 600 });
  yaz(c, 'VOLT', 13.4, 27, 3.4, { renk: g, kalin: 600 }); yaz(c, 'AMPER', 13.4, 49, 3.4, { renk: g, kalin: 600 });
  yaz(c, 'CV', 38.6, 66.6, 4, { renk: b, kalin: 700 }); yaz(c, 'CC', 79.6, 66.6, 4, { renk: b, kalin: 700 });
  for (const [ad, s] of [['V', 'VOLTAJ'], ['A', 'AKIM']]) { const [x, y] = YER[ad]; yaz(c, s, x, y - 15.4, 4, { renk: b, kalin: 700 }); for (let i = 0; i <= 10; i++) { const a = (-135 + i * 27) * PI / 180, r = 12.6; cizgi(c, [[x + Math.sin(a) * r, y - Math.cos(a) * r], [x + Math.sin(a) * (r + 1.8), y - Math.cos(a) * (r + 1.8)]], i % 5 ? 0.35 : 0.6, b); } }
  yaz(c, 'ÇIKIŞ', 59, 104, 3.8, { renk: b, kalin: 700 }); yaz(c, 'ON / OFF', 59, 121.6, 3, { renk: g, kalin: 600 }); c.strokeStyle = g; c.lineWidth = 0.4; c.beginPath(); c.roundRect(13, 125, W - 26, 26, 2.4); c.stroke();
  yaz(c, '−', 15.8, 136, 8, { renk: b, kalin: 700 }); yaz(c, '+', 102.4, 136, 8, { renk: '#ff5a55', kalin: 700 }); yaz(c, 'TOPRAK', 59, 148, 2.8, { renk: '#7fd394', kalin: 700 }); yaz(c, 'EKSİ', 27, 148, 2.8, { renk: b, kalin: 700 }); yaz(c, 'ARTI', 91, 148, 2.8, { renk: '#ff8a84', kalin: 700 });
}
const GV = 72, GH = 18;
// Ön yüz +Z'ye, üst +Y'ye bakar; merkez gövdenin ortası. fisler: + ve − soketinde kablolu muz fişi (kıskaç kablosu buradan çıkar)
export function yap(_T, _y, { v = '12.00', a = '0.500', acik = false, isik = null, fisler = true } = {}) {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, k = mal('#3a4046', { roughness: 0.55 }), p = mal('#2b3036', { roughness: 0.55 }), sy = mal('#17191b', { roughness: 0.5 }), S = M.celik();
  t.e(gCek(yuvarlakDik(W, H, 3), D - 8, 0.8, 1, 5), k, 0, 0, -ZU).e(gCek(yuvarlakDik(W + 3, H + 3, 4), 8, 1.4, 2, 5), p, 0, 0, ZU - 8.02); for (const x of [-42, 42]) for (const z of [-60, 60]) t.e(gTorna([[0, -5], [6, -5], [7, 0], [0, 0]], 'y', 18), sy, x, -H / 2 + 0.6, z);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) t.e(gKutu(0.5, 46, 4), M.ic(), s * (W / 2 + 0.02), 12, -52 + i * 9); t.e(gHortum([V(-34, H / 2 - 1, 0), V(-32, H / 2 + 14, 0), V(-24, H / 2 + 17, 0), V(24, H / 2 + 17, 0), V(32, H / 2 + 14, 0), V(34, H / 2 - 1, 0)], 3.4, 28, 10), sy);
  const yz = levha('kaynakOn', W, H, onYuz, 13, { roughness: 0.55 }); yz.position.z = ZU + 0.02; grup.add(yz);
  // iki gösterge
  const gos = {}; for (const [ad, y, renk] of [['V', 27, '#ff3b30'], ['A', 49, '#38e07a']]) { t.e(gKutu(GV + 4, GH + 1.6, 1.6, 0.6, 1), sy, px(62), py(y), ZU + 0.4); const d = doku(GV, GH, () => {}, 12), m = new THREE.MeshStandardMaterial({ map: d, emissiveMap: d, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.3 }), e = new THREE.Mesh(new THREE.PlaneGeometry(GV, GH), m); e.position.set(px(62), py(y), ZU + 1.24); e.name = 'gosterge:' + ad; e.userData.yaprak = true; grup.add(e); gos[ad] = { d, renk }; uclar['gosterge:' + ad] = { konum: V(px(62), py(y), ZU + 1.24), yon: V(0, 0, -1), tur: 'bilgi' }; }
  const goster = (ad, s) => { const { d, renk } = gos[ad], c = d.canvas.getContext('2d'); c.setTransform(...[d.olcek[0], 0, 0, d.olcek[1], 0, 0]); c.fillStyle = '#0b0c0d'; c.fillRect(0, 0, GV, GH); yedili(c, s, 58, 2.6, 8.2, 12.8, 12.6, renk, '#1b1c1d'); yaz(c, ad, 66, 9.4, 8, { renk, kalin: 700 }); d.needsUpdate = true; };
  // ayar düğmeleri
  for (const ad of ['V', 'A']) { const g = new THREE.Group(), q = new Topla(), [x, y] = YER[ad]; const s = new THREE.Shape(); for (let i = 0; i <= 72; i++) { const w = i / 72 * 2 * PI, r = 9.6 + 0.35 * Math.cos(w * 18); i ? s.lineTo(Math.cos(w) * r, Math.sin(w) * r) : s.moveTo(r, 0); } q.e(gCek(s, 13, 0.8, 1), sy).e(gSil(7.8, 7.8, 0.4, 'z', 32), mal('#8f979e', { metalness: 0.8, roughness: 0.35 }), 0, 0, 13.1).e(gKutu(1.4, 7, 0.5), mal('#f4f5f5', { roughness: 0.5 }), 0, 5, 13.3); q.bitir(g, 'dugme'); g.position.set(px(x), py(y), ZU + 0.3); g.rotation.z = ad === 'V' ? 0.42 : 1.9; grup.add(g); oynar['dugme:' + ad] = g; uclar['dugme:' + ad] = { konum: V(px(x), py(y), ZU + 13), yon: V(0, 0, -1), tur: 'dugme' }; }
  // çıkış düğmesi: basınca içeri girer ve yanar
  const cm = new THREE.MeshStandardMaterial({ color: '#c9ced2', roughness: 0.4, emissive: '#35e06c', emissiveIntensity: 0 }), cg = new THREE.Mesh(gCek(yuvarlakDik(18, 9, 1.6), 4.4, 0.6, 2, 5), cm), [cx, cy] = YER.cikis; cg.name = 'dugme:cikis'; cg.position.set(px(cx), py(cy), ZU); cg.castShadow = true; grup.add(cg); oynar['dugme:cikis'] = cg; uclar['dugme:cikis'] = { konum: V(px(cx), py(cy), ZU + 4.4), yon: V(0, 0, -1), tur: 'dugme' }; t.e(gKutu(20.4, 11.4, 1, 0.4, 1), sy, px(cx), py(cy), ZU + 0.3);
  // CV / CC ışıkları
  const led = {}; for (const [ad, r] of [['CV', '#35e06c'], ['CC', '#ff3428']]) { const m = new THREE.MeshStandardMaterial({ color: ad === 'CV' ? '#3f7a52' : '#7d3330', roughness: 0.3, emissive: r, emissiveIntensity: 0 }), l = new THREE.Mesh(gTorna([[0, 0], [2.1, 0], [2.1, 1], [1.5, 2], [0, 2.4]], 'z', 18, { kes: 60 }), m), [x, y] = YER[ad]; l.name = 'isik:' + ad; l.position.set(px(x), py(y), ZU); grup.add(l); led[ad] = m; uclar['isik:' + ad] = { konum: V(px(x), py(y), ZU + 2.4), yon: V(0, 0, -1), tur: 'bilgi' }; }
  // üç soket; + ve −'de muz fişi
  for (const [ad, r] of [['-', '#1b1c1f'], ['toprak', '#1f9a48'], ['+', '#d3202a']]) {
    const [x, y] = YER[ad], X = px(x), Y = py(y), m = fiz(r, { roughness: 0.38, clearcoat: 0.3 }); t.e(gTorna([[2.1, 1], [2.1, 13], [3, 13.4], [6, 13.4], [6.6, 12.8], [6.6, 4.4], [5.4, 3.6], [5.4, 3], [7.4, 2.6], [7.4, 0], [2.1, 0], [2.1, 1]], 'z', 28, { kes: 40 }), m, X, Y, ZU).e(gSil(2.15, 2.15, 0.4, 'z', 16), M.ic(), X, Y, ZU + 2).e(gTorna([[1.95, 2], [2.35, 2], [2.35, 13.2], [1.95, 13.2], [1.95, 2]], 'z', 18), S, X, Y, ZU);
    uclar['soket:' + ad] = { konum: V(X, Y, ZU + 13.4), yon: V(0, 0, -1), tur: 'soket' };
    if (ad !== 'toprak') { if (fisler) t.e(gTorna([[0, 12.8], [4.6, 12.8], [4.9, 13.4], [4.9, 24], [4.2, 31], [2.7, 36], [2.4, 40], [0, 40]], 'z', 24, { kes: 40 }), m, X, Y, ZU).e(gHortum([V(X, Y, ZU + 39), V(X, Y - 0.4, ZU + 44), V(X, Y - 1.6, ZU + 50)], 1.5, 6, 10), m); uclar[ad] = fisler ? { konum: V(X, Y - 1.5, ZU + 49.6), yon: V(0, -0.2, 1).normalize(), tur: 'tel', cap: 3, renk: r } : { ...uclar['soket:' + ad] }; }
  }
  t.bitir(grup, 'tezgah-kaynagi'); let bas = false;
  const yazV = (nv, na) => { if (nv != null) goster('V', nv); if (na != null) goster('A', na); }, isikYak = (s) => { led.CV.emissiveIntensity = s === 'CV' ? 1.6 : 0; led.CC.emissiveIntensity = s === 'CC' ? 1.6 : 0; }, cikis = (x) => { bas = !!x; cg.position.z = ZU - (bas ? 2 : 0); cm.emissiveIntensity = bas ? 0.9 : 0; };
  yazV(v, a); isikYak(isik); cikis(acik); const a0 = { V: oynar['dugme:V'].rotation.z, A: oynar['dugme:A'].rotation.z };
  return { grup, uclar, oynar, /** göstergeler: metin ("12.00", "0.500") */ yaz: yazV, /** 'CV' | 'CC' | null */ isik: isikYak, /** çıkış açık mı */ cikis, get acik() { return bas; }, /** düğmeyi başlangıcından tur kadar saat yönünde çevirir */ dugmeCevir: (ad, tur) => { oynar['dugme:' + ad].rotation.z = a0[ad] - tur * 2 * PI; } };
}
