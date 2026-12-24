import { THREE, V, PI, TEL, bir, mal, M, gKutu, gTorna, Topla } from './ortak.js';
import { gKalip, gHortum, gKilif, gDemet, TEL_ORTA } from './blokA-ortak.js';
import { sigortaKur } from './mini-sigorta.js';

export const bilgi = {
  kimlik: 'sigorta-yuvasi', ad: 'Sigorta yuvası (kablolu)', gorev: 'Mini sigortayı telin üstünde taşır; kapağı açılıp sigorta takılır.', guven: 'satıcı',
  kaynaklar: ['https://www.motorobit.com/su-gecirmez-minimicro-bicak-sigorta-yuvasi-16awg', 'planlama/adim3/kablolar.json koruyucular.hat-A, hat-B, hat-cevre'],
  notlar: ['Biçim satıcı fotoğrafından; ölçüler tele (3,0 mm) göre oranlandı. Gövde kalınlığı ve içindeki kontaklar tahmin.', 'Teli tek parça ilmek gelir: önce kesilir, iki kuyruk oluşur (fotoğraf). İlmeğin boyu ≈ 25 cm, tahmin.', 'Yuva yönsüzdür: hangi kuyruk baraya gidecekse etiketle.'],
};
export const YV = { yari: 15.4, dip: -2, L: 26 };
const s01 = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// Eksen Z (tel boyunca), kapak +Y. secenek: sigorta null | '7,5' | '2'; kapak 0 kapalı … 1 açık (kayışta asılı); kuyrukA / kuyrukB: gösterilecek kuyruk boyu (0: motor kendi telini çizer); soyma: kuyruk uçlarında çıplak boy; ilmek: satın alındığı gibi, teli kesilmemiş
export function yap(_T, _y, { sigorta = null, kapak = 0, kuyrukA = 40, kuyrukB = 40, soyma = 0, renk = 'kirmizi', ilmek = false } = {}) {
  const grup = new THREE.Group(), t = new Topla(), K = bir('yuvaPlastik', () => new THREE.MeshPhysicalMaterial({ color: '#1b1c1f', roughness: 0.5, clearcoat: 0.12, clearcoatRoughness: 0.6 })), S = M.kalay(), tm = mal(TEL[renk] || renk, { roughness: 0.5 }), [d, D] = TEL_ORTA[16];
  t.e(gKalip([[0, 0, 0, -5.9], [4.3, 10.2, 1.6, -5.9], [5, 10.9, 2, -5.2], [5, 10.9, 2, 5.3], [4.5, 10.4, 1.8, 5.9], [3.9, 8.2, 1.8, 5.9], [3.9, 8.2, 1.8, 6.9], [4.25, 8.55, 2, 7.1], [4.25, 8.55, 2, 7.6], [3.9, 8.2, 1.8, 7.8], [3.9, 8.2, 1.8, 8.4], [4.25, 8.55, 2, 8.6], [4.25, 8.55, 2, 9.1], [3.9, 8.2, 1.8, 9.3], [3.9, 8.2, 1.8, 10.7], [3.6, 7.9, 1.6, 11.1], [2.5, 6.6, 0.8, 11.1], [2.35, 6.4, 0.7, 10.6], [2.35, 6.4, 0.7, -2.6], [0, 0, 0, -2.6]], 5), K);
  for (const s of [-1, 1]) { for (let i = 0; i < 6; i++) t.e(gKutu(0.7, 0.55, 15.4, 0.2, 1), K, s * 5, 4 - i * 1.15, 0); t.e(gKutu(0.6, 0.9, 15.4, 0.2, 1), K, s * 5, -3.4, 0); t.e(gTorna([[0, 10.3], [3.05, 10.3], [3.05, 15], [2.7, 15.4], [1.55, 15.4], [1.55, 14.6], [0, 14.6]], 'z', 24), K, 0, 0, 0, s < 0 ? PI : 0);
    for (const x of [-1, 1]) t.e(gKutu(0.35, 5.2, 3.1, 0.1, 1), M.altin(), x * 0.66, 0, s * 3.4); }                                                                            // çift dilli kontaklar (temsili)
  const kuy = { a: kuyrukA, b: kuyrukB }, uclar = {};
  if (ilmek) { const R = 40, n = []; for (let i = 1; i < 24; i++) { const a = i / 24 * 2 * PI; n.push(V(0, -R + R * Math.cos(a), -R * Math.sin(a) * 1.0)); } t.e(gHortum([V(0, 0, -14.8), ...n.slice(1, -1).filter((p) => Math.abs(p.z) > 20 || p.y < -20), V(0, 0, 14.8)], D / 2, 90, 12), tm); kuy.a = kuy.b = 0; }
  for (const [ad, s] of [['a', -1], ['b', 1]]) { const L = kuy[ad], u = YV.yari + L; if (L) { const g = gKilif(-L + soyma, 0.8, D, d); t.e(g, tm, 0, 0, s * YV.yari, s > 0 ? PI : 0); if (soyma) t.e(gDemet(-L, -L + soyma + 0.6, d / 2), S, 0, 0, s * YV.yari, s > 0 ? PI : 0); else t.e(gDemet(-L - 0.03, -L + 0.6, d / 2), S, 0, 0, s * YV.yari, s > 0 ? PI : 0); }
    uclar['tel:' + ad] = { konum: V(0, 0, s * u), yon: V(0, 0, s), tur: 'tel', cap: D, renk: TEL[renk] || renk }; uclar['cikis:' + ad] = { konum: V(0, 0, s * YV.yari), yon: V(0, 0, s), tur: 'tel', cap: D, renk: TEL[renk] || renk }; uclar['kontak:' + ad] = { konum: V(0, 2.6, s * 3.4), yon: V(0, -1, 0), tur: 'prob' }; }
  uclar.agiz = { konum: V(0, YV.dip, 0), yon: V(0, -1, 0), tur: 'bicak' }; uclar.kapakTut = { konum: V(0, 16, 0), yon: V(0, 1, 0), tur: 'tut' }; t.bitir(grup, 'sigorta-yuvasi');
  // kapak: ağzı aşağı bakan içi boş kutu; yereli y = 0 ağız kenarı
  const c = new THREE.Group(), q = new Topla(); q.e(gKalip([[0, 0, 0, 12.7], [3.1, 6.7, 1.2, 12.7], [4.1, 8.4, 1.9, 5.6], [4.4, 8.7, 2.1, 0], [5.1, 9.7, 2.5, 0], [5.2, 9.8, 2.5, 0.4], [4.3, 8.2, 2.1, 13.4], [3.8, 7.7, 1.8, 14], [0, 0, 0, 14]], 5), K);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const y = 3 + i * 1.5; q.e(gKutu(0.6, 0.6, 13.4 - i * 0.4, 0.2, 1), K, s * (5.17 - y * 0.069), y, 0); } q.bitir(c, 'kapak'); grup.add(c);
  const kg = gHortum([V(0, 0, 0), V(0, 0, 1)], 0.95, 40, 8), ka = new THREE.Mesh(kg, K); ka.castShadow = ka.receiveShadow = true; ka.name = 'kayis'; grup.add(ka);
  const r = { kapak, sigorta }, KB = 26;   // kayışın boyu hep aynı kalır: sarkması boya göre bulunur
  const kayis = (B, yan) => {   // yan: açılırken kayış telin yanından dolanır, telin içinden geçmez
    const A = V(0, 2.4, -13.6), k = B.clone().sub(A), n = V(0, k.z, -k.y).normalize().multiplyScalar(Math.sqrt(1 - yan * yan)).setX(yan), P = (h) => [A, ...[[0.22, 0.8], [0.5, 1], [0.78, 0.8]].map(([u, q]) => A.clone().addScaledVector(k, u).addScaledVector(n, q * h)), B]; let a = 0, b = 16; for (let i = 0; i < 12; i++) { const h = (a + b) / 2; new THREE.CatmullRomCurve3(P(h)).getLength() < KB ? (a = h) : (b = h); } kg.userData.yaz(P(a)); };
  /** 0 kapalı … 0,35 düz yukarı çıkmış … 1 yana devrilmiş, kayışta asılı */
  const kapakAc = (k) => { r.kapak = k; const a = s01(k / 0.35), b = s01((k - 0.35) / 0.65), y = 5.9 + 14 * a, w = 2.77 * b; c.rotation.x = w; c.position.set(7.4 * b, y + (9.3 - 19.9) * b + 2 * Math.sin(PI * b), -39 * b); c.updateMatrix(); kayis(V(0, 1.1, -9.4).applyMatrix4(c.matrix), 0.85 * b); };
  const sg = new THREE.Group(); sg.position.y = YV.dip; grup.add(sg); const sigortaKoy = (v) => { for (const o of [...sg.children]) { sg.remove(o); o.geometry.dispose(); } r.sigorta = v; if (v) sigortaKur(sg, v); }; sigortaKoy(sigorta); kapakAc(kapak);
  return { grup, uclar, oynar: { kapak: c, sigorta: sg, kayis: ka }, kapakAc, sigortaKoy, durum: r };
}
