import { THREE, V, PI, bir, mal, M, doku, yaz, daire, zar, gKutu, gSil, gTorna, gCek, gBoru, gPin, gLehim, gKart, gBaslik, sekil, Topla, dizi, basYildiz } from './ortak.js';
import { arayuzYapim } from './arayuz-yapim.js';

export const bilgi = {
  kimlik: 'arayuz-karti', ad: 'Arayüz kartı', gorev: 'Sinyalleri ESP32’ye uygun hâle getirir, 5 V ve toprağı dağıtır.', guven: 'tahmin',
  kaynaklar: ['kablaj/kaynak/yuzler.json (Arayüz kartı, öneri)', 'https://www.direnc.net/6x13-delikli-plaket', 'planlama/adim3/elektrik.md'],
  notlar: ['ÖNERİ: bu kart elde yapılacak, yerleşimi kayıtta tanımlı değil. Çizim yuzler.json’daki öneridir.', 'Parça değerleri kayıttan (18k, 4,7k, 10k, 6,8k, 5,1k, 270, 2,2k); hangi deliğe oturdukları temsili.', 'Kalem yazıları kart yapılınca senin yazacağın etiketlerdir.'],
};
const A = 2.54, T = 1.6, ALT = -8.3, U = ALT + T, X = (i) => (i - 13) * A, Z = (j) => (j - 9) * A;       // 27 x 19 delik; i soldan, j arkadan
/** [uç adı, kart yazısı, sütun, satır, tür, grup]; grup kısa adları: güç, bobin, ped, bts-sol, bts-sağ, sonar-sağ, sonar-orta, sonar-sol, x01 */
const EN = 'BTS EN düğümü (10 kΩ → GND)', C5 = 'çevre 5 V';
export const UCLAR = [
  [C5, '+5V', 1, 5, 'vidali', 'güç'], ['GND', 'GND', 1, 7, 'vidali', 'güç'], ['BC337-40 #1 C', 'K1−', 1, 10, 'vidali', 'bobin'], ['BC337-40 #2 C', 'K2−', 1, 12, 'vidali', 'bobin'],
  ['akü bölücü orta noktası', 'AKÜ', 4, 17, 'ped', 'ped'], ['GND', 'GND', 6, 17, 'ped', 'ped'],
  ...['sağ', 'orta', 'sol'].flatMap((y, k) => [[C5, '5V', 9 + k * 4, 17, 'pin', 'sonar-' + y], [`sonar ${y} bölücü girişi`, ['S-SAĞ', 'S-ORTA', 'S-SOL'][k], 10 + k * 4, 17, 'pin', 'sonar-' + y], ['GND', 'GND', 11 + k * 4, 17, 'pin', 'sonar-' + y]]),
  ...['sol', 'sağ'].flatMap((y, k) => [[C5, '5V'], ['GND', 'GND'], [EN, 'EN'], [y + ' IS bölücü girişi', 'IS']].map(([a, b], i) => [a, b, 7 + k * 8 + i, 1, 'pin', 'bts-' + y])),
  ...[['akü bölücü çıkışı (100k/18k + 100 nF)', '→36'], ['sonar sağ bölücü çıkışı (4,7k/10k)', '→39'], ['sonar orta bölücü çıkışı', '→34'], ['sonar sol bölücü çıkışı', '→35'], ['sol IS bölücü çıkışı (6,8k/5,1k)', '→32'], ['sağ IS bölücü çıkışı (6,8k/5,1k)', '→33'], [EN, '→13'], ['GND', 'GND'], [C5, '5V'], ['BC337-40 #1 taban girişi (270 Ω; 2,2 kΩ → GND)', '→4'], ['BC337-40 #2 taban girişi (270 Ω; 2,2 kΩ → GND)', '→19']].map(([a, b], i) => [a, b, 25, 4 + i, 'pin', 'x01']),
];
const say = UCLAR.reduce((o, [a]) => ((o[a] = (o[a] || 0) + 1), o), {});
export const ucAdi = (a, grup) => (say[a] > 1 ? `${a}.${grup}` : a);
const KALEM = '"Segoe Print", "Ink Free", "Comic Sans MS", cursive';
/** yazi(uç satırı): etiket metni (yapım sürümü VIN pinini kendi adıyla yazar) */
export function ust(c, _w, _h, yazi = (u) => u[1]) {
  const r = zar(3); c.fillStyle = '#b05c26'; c.fillRect(0, 0, 70, 50); for (let i = 0; i < 1300; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,200,150,.07)' : 'rgba(90,35,10,.07)'; c.lineWidth = 0.08 + r() * 0.15; const x = r() * 70, y = r() * 50, l = 1 + r() * 5, d = r() > 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (d ? l : 0), y + (d ? 0 : l)); c.stroke(); }
  for (let i = 0; i < 27; i++) for (let j = 0; j < 19; j++) { if ((i < 2 || i > 24) && (j < 2 || j > 16)) continue; daire(c, X(i) + 35, Z(j) + 25, 0.62, '#c97d45'); daire(c, X(i) + 35, Z(j) + 25, 0.5, '#2a1206'); }
  // kâğıt bant üstüne keçeli kalem
  const bant = (x, y, w, h) => { c.save(); c.translate(x + 35, y + 25); c.rotate((r() - 0.5) * 0.02); c.fillStyle = '#efe6c8'; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = 'rgba(120,100,50,.10)'; for (let i = 0; i < w * 3; i++) c.fillRect(-w / 2 + r() * w, -h / 2, 0.1, h); c.restore(); }, k = (s, x, y, e, don = 0, renk = '#1a1c22') => yaz(c, s, x + 35 + (r() - 0.5) * 0.25, y + 25 + (r() - 0.5) * 0.25, e, { font: KALEM, kalin: 700, renk, don: don + (r() - 0.5) * 0.05 });
  for (const [g, i0, ad] of [['bts-sol', 8.5, 'SOL SÜR.'], ['bts-sağ', 16.5, 'SAĞ SÜR.']]) { bant(X(i0), Z(3.5), 13.4, 9.6); for (const [, y, i, , , q] of UCLAR) if (q === g) k(y, X(i), Z(2.8), 2.4, -PI / 2, y === '5V' ? '#b3171c' : undefined); k(ad, X(i0), Z(5.05), 2.3); }
  bant(X(23.2), Z(9), 5.6, 29); for (const u of UCLAR) if (u[5] === 'x01') k(yazi(u), X(23.2), Z(u[3]), 2.2, 0, u[1] === '5V' ? '#b3171c' : undefined);
  bant(X(4.55), Z(8.6), 6, 24); for (const [, y, , j, tur] of UCLAR) if (tur === 'vidali') k(y, X(4.55), Z(j), 2.4, 0, y === '+5V' ? '#b3171c' : undefined);
  bant(X(5) - 0.5, Z(15.2), 10.6, 3.4); k('AKÜ', X(4) - 0.7, Z(15.2), 2); k('GND', X(6) + 0.6, Z(15.2), 2); bant(X(14), Z(15.2), 30.4, 3.4); ['SAĞ', 'ORTA', 'SOL'].forEach((s, i) => k(s, X(10 + i * 4), Z(15.2), 2.3));
}
export function alt(c) { c.fillStyle = '#b05c26'; c.fillRect(0, 0, 70, 50); for (let i = 0; i < 27; i++) for (let j = 0; j < 19; j++) { if ((i < 2 || i > 24) && (j < 2 || j > 16)) continue; daire(c, 35 - X(i), Z(j) + 25, 1, '#d9a08c'); daire(c, 35 - X(i), Z(j) + 25, 0.5, '#2a1206'); } }
/** Yatık küçük direnç: [i, j] → yön 'x' | 'z', 4 delik aralık */
const BANT = { '18k': ['#6b3a1c', '#8a8d90', '#e07a1e'], '10k': ['#6b3a1c', '#141414', '#e07a1e'], '4k7': ['#e3c21b', '#6a3f9c', '#c02222'], '6k8': ['#2461b8', '#8a8d90', '#c02222'], '5k1': ['#2e9e4f', '#6b3a1c', '#c02222'], '270': ['#c02222', '#6a3f9c', '#6b3a1c'], '2k2': ['#c02222', '#c02222', '#c02222'] };
function direncYat(t, x, z, yon, deger) {
  const ry = yon === 'x' ? 0 : PI / 2, g = gTorna([[0, -3.1], [0.95, -3], [1.12, -2.4], [0.95, -1.5], [0.95, 1.5], [1.12, 2.4], [0.95, 3], [0, 3.1]], 'x', 12, { kes: 60 }), y = U + 1.2; t.e(g, mal('#d9be8f', { roughness: 0.45 }), x, y, z, 0, ry);
  [...BANT[deger], '#c79a3a'].forEach((b, i) => { const o = [-2.3, -0.8, 0.3, 2.3][i], r = i % 3 ? 0.985 : 1.15; t.e(gSil(r, r, 0.55, 'x', 12, true), mal(b, i === 3 ? { metalness: 0.9, roughness: 0.35 } : { roughness: 0.45 }), x + (yon === 'x' ? o : 0), y, z - (yon === 'x' ? 0 : o), 0, ry); });
  t.e(gBoru([[-5.08, -0.6, 0], [-5.08, 0.7, 0], [-4.6, 1.2, 0], [-3, 1.2, 0]], 0.28, 8, 6), M.kalay(), x, U, z, 0, ry); t.e(gBoru([[5.08, -0.6, 0], [5.08, 0.7, 0], [4.6, 1.2, 0], [3, 1.2, 0]], 0.28, 8, 6), M.kalay(), x, U, z, 0, ry);
}
// Orijin: CAD kutusunun merkezi (−90,5, 195,8, 80); kartın altı y = −8,3. Önden bakınca: klemensler solda (−X), ESP32 başlığı sağda (+X), BTS başlıkları arkada (−Z), sonar önde (+Z).
export function yap(_T, _y, { yapim = false, ...o } = {}) {
  if (yapim) return arayuzYapim(o);          // yapım aşamalı sürüm (blok B); varsayılan görüntü aşağıda, değişmedi
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, S = M.kalay(), L = M.lehim(), P = M.siyah(), bas = [], pin = [], leh = [], kose = [-32.2, 32.2].flatMap((x) => [-22.2, 22.2].map((z) => [x, z, 1.6]));
  const k = gKart(70, 50, T, { r: 0.4, delik: kose }); t.e(k.ust, bir('arayuzUst', () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(70, 50, ust, 29) })), 0, ALT, 0); t.e(k.alt, bir('arayuzAlt', () => new THREE.MeshStandardMaterial({ roughness: 0.62, map: doku(70, 50, alt, 14) })), 0, ALT, 0); t.e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, ALT, 0);
  for (const [a, yazi, i, j, tur, g] of UCLAR) {
    const x = X(i), z = Z(j), o = { yazi, grup: g }; leh.push([x, ALT, z, PI, 0, 0]);
    if (tur === 'pin') { bas.push([x, U, z]); pin.push([x, U - 3, z]); uclar[ucAdi(a, g)] = { konum: V(x, U + 2.5, z), yon: V(0, -1, 0), tur: 'pin', ...o }; }
    else if (tur === 'ped') { t.e(gTorna([[1.1, 0], [1.05, 0.12], [0.55, 0.5], [0.45, 0.9], [0, 1]], 'y', 14, { kes: 50 }), L, x, U, z); uclar[ucAdi(a, g)] = { konum: V(x, U + 0.8, z), yon: V(0, -1, 0), tur: 'ped', ...o }; }
    else uclar[ucAdi(a, g)] = { konum: V(-35.2, U + 3.1, z), yon: V(1, 0, 0), tur: 'vidali', ...o };
  }
  // 5,08 klemensler: ağız −X'e bakar
  const yes = mal('#3f9a3a', { roughness: 0.4 }); for (const j of [6, 11]) { const z = Z(j), kes = sekil([[-4, 0], [4, 0], [4, 5.6], [2.4, 8.6], [2.4, 10], [-2.8, 10], [-2.8, 8.4], [-4, 7]]); t.e(gCek(kes, 10.16, 0.2, 1), yes, X(1) - 0.4, U, z - 5.08); for (const s of [-1, 1]) { const q = z + s * A; t.e(gKutu(0.3, 3.4, 3.2), M.ic(), X(1) - 4.36, U + 3.1, q); t.e(gKutu(0.3, 0.8, 2.8), S, X(1) - 4.42, U + 1.7, q); t.e(gSil(1.9, 1.9, 0.1), M.ic(), X(1) - 0.6, U + 10, q); basYildiz(t, 1.6, 0.6, X(1) - 0.6, U + 9.7, q, 0.3 + s); } }
  // dirençler (değerler kayıttan), BC337 çifti, 100 nF
  [['5k1', 8, 7], ['6k8', 8, 8.2], ['10k', 13, 7], ['5k1', 18, 7], ['6k8', 18, 8.2], ['4k7', 10, 12.6], ['10k', 10, 13.8], ['4k7', 14.6, 12.6], ['10k', 14.6, 13.8], ['4k7', 19.2, 12.6], ['10k', 19.2, 13.8]].forEach(([d, i, j]) => direncYat(t, X(i) + 1.2, Z(j), 'x', d)); [['270', 12.4], ['2k2', 13.6], ['270', 17], ['2k2', 18.2]].forEach(([d, i]) => direncYat(t, X(i), Z(10), 'z', d)); direncYat(t, X(9.2), Z(10), 'x', '18k');
  const bc = new THREE.Shape(); bc.absarc(0, 0, 2.3, -0.5, PI + 0.5, false); bc.closePath(); for (const i of [15.3, 20]) { t.e(gCek(bc, 4.6, 0.15, 1, 14).rotateX(-PI / 2), M.cip(), X(i), U + 2.6, Z(10)); for (const s of [-1, 0, 1]) t.e(gKutu(0.45, 3.4, 0.4), S, X(i) + s * 1.27, U + 1.2, Z(10)); }
  t.e(gTorna([[0, -1.1], [1.9, -0.9], [2.5, 0], [1.9, 0.9], [0, 1.1]], 'z', 18, { kes: 60 }), mal('#c98434', { roughness: 0.5 }), X(7), U + 3.6, Z(13.2)); for (const s of [-1, 1]) t.e(gSil(0.25, 0.25, 3, 'y', 6), S, X(7) + s * 1.27, U + 0.9, Z(13.2));
  t.bitir(grup, 'arayuz-karti'); grup.add(dizi(gBaslik(), P, bas, 'baslik'), dizi(gPin(11.4), M.altin(), pin, 'pin'), dizi(gLehim(0.9, 1), L, leh, 'lehim'));
  return { grup, uclar, oynar: {} };
}
