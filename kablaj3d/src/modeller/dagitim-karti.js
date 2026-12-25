import { THREE, V, PI, bir, mal, M, doku, yaz, zar, cizgi, gKutu, gSil, gTorna, gPin, gKart, gBaslik, Topla, dizi, YAZI } from './ortak.js';
import { DELIK, pertinaks, gHortum, gLehimK } from './blokA-ortak.js';
import { klemensKur } from './klemens-508.js';
import { dagitimYapim } from './dagitim-yapim.js';

export const bilgi = {
  kimlik: 'dagitim-karti', ad: 'Dağıtım kartı', gorev: '6 V’u kolun servolarına dağıtır, sinyali yanına koyar.', guven: 'tahmin',
  kaynaklar: ['kablaj/kaynak/yuzler.json (Dağıtım kartı A, öneri)', 'planlama/adim3/elektrik.md:225', 'planlama/adim3/kablolar.json kondansatorler, klemens_yerleri', 'https://www.motorobit.com/2200uf-16v-electrolytic-capacitor-10x20mm'],
  notlar: ['ÖNERİ: kart elde yapılacak, yerleşimi kayıtta tanımlı değil. Klemens solda, IN1–IN4 arkada, Ç1–Ç4 önde (yuzler.json).', 'Kondansatörler yatık çizildi: dik dursalar CAD’deki 11,6 mm yüksekliğe sığmaz.', 'Kalem yazıları kart yapılınca senin yazacağın etiketlerdir. 4 çıkış çizildi (kablolar.json); elektrik.md 6 diyor.'],
};
export const { X, Z, A } = DELIK, T = 1.6, ALT = -5.8, U = ALT + T, JB = 12, JG = 14, CI = [6, 11, 16, 21], KALEM = '"Segoe Print", "Ink Free", "Comic Sans MS", cursive';
export const KOL = { A: 'SAĞ KOL', B: 'SOL KOL' };
export const ust = (kart) => (c) => {
  const r = zar(kart === 'A' ? 3 : 5); pertinaks(c, r); const bant = (x, y, w, h) => { c.save(); c.translate(x + 35, y + 25); c.rotate((r() - 0.5) * 0.02); c.fillStyle = '#efe6c8'; c.fillRect(-w / 2, -h / 2, w, h); c.restore(); }, k = (s, x, y, e, renk = '#1a1c22') => yaz(c, s, x + 35 + (r() - 0.5) * 0.2, y + 25 + (r() - 0.5) * 0.2, e, { font: KALEM, kalin: 700, renk, don: (r() - 0.5) * 0.05 });
  bant(X(1) - 0.2, -8.6, 7, 4.2); k('V+', X(1) - 0.2, -8.6, 3.4, '#b3171c'); bant(X(1) - 0.2, 8.6, 7, 4.2); k('GND', X(1) - 0.2, 8.6, 2.8); bant(X(12.6), Z(-0.1), 47, 3.2); CI.forEach((i, q) => k('IN' + (q + 1), X(i) - 3.6, Z(-0.1), 2.5));
  bant(X(14.5), Z(9.65), 42, 4.6); k(`${kart}  ·  ${KOL[kart]}  ·  6 V`, X(14.5), Z(9.65), 3.6); bant(X(14.5), Z(15.55), 46, 3.1); CI.forEach((i, q) => { k(`Ç${q + 1}`, X(i) - 3, Z(15.55), 2.4); k('S', X(i), Z(15.55), 2.2); k('+', X(i + 1), Z(15.55), 2.8, '#b3171c'); k('−', X(i + 2), Z(15.55), 2.8); });
};
/** 2200 µF gövdesi, X ekseninde: bacak ucu −X, eksi şeridi +Z yüzünde */
export function kondGovde(t, x, y, z) {
  const kf = bir('dagKond', () => new THREE.MeshPhysicalMaterial({ roughness: 0.3, clearcoat: 0.6, map: doku(31.4, 17, (c) => { c.fillStyle = '#121317'; c.fillRect(0, 0, 31.4, 17); c.fillStyle = '#b9bec4'; c.fillRect(27, 0, 4.4, 17); c.fillStyle = '#121317'; for (const y of [3, 8.5, 14]) c.fillRect(28.9, y - 1.1, 0.6, 2.2); for (const x of [21.5, 6]) { yaz(c, '2200µF 16V', x, 8.5, 2.9, { renk: '#e6e9ec', don: -PI / 2, font: YAZI }); } }, 24) }));
  const q = (g, m, dx = 0, rz = 0) => t.e(g, m, x + dx, y, z, 0, 0, rz); q(gTorna([[0, -10], [4.5, -10], [5, -9.5], [5, -8.6], [4.7, -8.2], [5, -7.8], [5, 9.2], [4.7, 9.8], [4.1, 10], [3.9, 9.7], [0, 9.7]], 'x', 32, { kes: 60 }), M.siyah()); q(gSil(5.02, 5.02, 16.8, 'x', 32), kf, 0.7); q(gSil(3.9, 3.9, 0.1, 'x', 24), mal('#c9ccd0', { metalness: 1, roughness: 0.36 }), 9.72);
}
// Orijin: CAD kutusunun merkezi (A: 72, 193,3, 205; B: −72, 193,3, 205). Klemens −X kenarında, sinyal girişleri −Z, servo çıkışları +Z. secenek: kart 'A' | 'B'
export function yap(_T, _y, { kart = 'A', yapim = false, ...o } = {}) {
  if (yapim) return dagitimYapim({ kart, ...o });          // yapım aşamalı sürüm (blok B); varsayılan görüntü aşağıda, değişmedi
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.kalay(), bas = [], pin = [], leh = [], k = gKart(70, 50, T, { r: 0.4, delik: [-32.5, 32.5].flatMap((x) => [-22.5, 22.5].map((z) => [x, z, 1.6])) });
  t.e(k.ust, bir('dagUst' + kart, () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(70, 50, ust(kart), 29) })), 0, ALT, 0); t.e(k.alt, bir('dagAlt', () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(70, 50, (c) => { pertinaks(c, zar(9), true); for (const i of CI) cizgi(c, [[35 - X(i), 25 + Z(1)], [35 - X(i), 25 + Z(17)]], 0.9, '#2f6fc0'); }, 14) })), 0, ALT, 0); t.e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, ALT, 0);
  const klemensAyar = klemensKur(grup, uclar, oynar, { adlar: ['V+', 'GND'], renk: 'yesil', yer: { x: X(1) - 0.4, y: U, z: 0, ry: -PI / 2 } });
  const ek = (ad, x, z, o) => { bas.push([x, U, z]); pin.push([x, U - 3, z]); leh.push([x, ALT, z, PI, 0, 0]); uclar[ad] = { konum: V(x, U + 2.5, z), yon: V(0, -1, 0), tur: 'pin', ...o }; };
  CI.forEach((i, q) => { ek(`sinyal girişi ${q + 1}`, X(i), Z(1), { yazi: 'IN' + (q + 1) }); ['sinyal', 'V+', 'GND'].forEach((s, w) => ek(`çıkış ${q + 1} ${s}`, X(i + w), Z(17), { yazi: `Ç${q + 1} ${['S', '+', '−'][w]}` })); });
  // iki bara: kalın kalaylı tel; klemensten başlar, her çıkışa bir bacak iner
  for (const [j, w, z0] of [[JB, 1, 8], [JG, 2, 10]]) { t.e(gHortum([V(X(1) + 3.6, U + 0.75, Z(z0)), V(X(3), U + 0.75, Z(z0) + (Z(j) - Z(z0)) * 0.3), V(X(4.2), U + 0.75, Z(j) - 0.3), V(X(6), U + 0.75, Z(j)), V(X(15), U + 0.75, Z(j)), V(X(24.4), U + 0.75, Z(j))], 0.7, 40, 10), S); for (const i of CI) t.e(gLehimK(1.15, 1.6), M.lehim(), X(i + w), U, Z(j)); }
  // iki 2200 µF yatık; eksi şeridi öne (GND barası yanına) bakar
  for (const x of [-3.5, 21]) { const y = U + 5.03, z = Z(5.6); kondGovde(t, x, y, z);
    for (const s of [-1, 1]) t.e(gHortum([V(x - 9.9, y, z + s * 2.5), V(x - 11, y - 0.2, z + s * 2.5), V(x - 11.8, y - 1.4, z + s * 2.54), V(x - 11.9, U - 0.4, z + s * 2.54)], 0.32, 16, 8), S); }
  t.bitir(grup, 'dagitim-karti'); grup.add(dizi(gBaslik(), mal('#ecebe6', { roughness: 0.5 }), bas, 'baslik'), dizi(gPin(11.4), M.altin(), pin, 'pin'), dizi(gLehimK(0.9, 1), M.lehim(), leh, 'lehim'));
  return { grup, uclar, oynar, klemensAyar, kart };
}
