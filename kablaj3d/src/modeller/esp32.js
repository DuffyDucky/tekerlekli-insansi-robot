import { THREE, V, PI, bir, mal, M, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gCek, yuvarlakDik, yuvDelik, gProfil, gSerit, gPin, gLehim, gPlaka, gKart, gBacak, gBaslik, Topla, dizi, smd } from './ortak.js';

export const bilgi = {
  kimlik: 'esp32', ad: 'ESP32 kartı (30 pin)', gorev: 'Robotun hareket beyni: motorlara komut verir, enkoderleri sayar.', guven: 'yaygın düzen',
  kaynaklar: ['https://robocombo.com/esp32-wi-fi-bluetooth-gelistirme-karti', 'https://mischianti.org/doit-esp32-devkit-v1-high-resolution-pinout-and-specs/'],
  notlar: ['30 pinli DOIT düzeni varsayıldı. Satıcının bir fotoğrafı 36 pinli kart gösteriyor: kart gelince pin say.', 'Kartta GPIO16 yazmaz, RX2 yazar.', 'Küçük parçaların yeri fotoğraftan orantı (± 0,7 mm).'],
};
// Bakış B (parçalı yüz bize, USB üstte), yukarıdan aşağı; y = 9,8 + 2,54 i
export const SOL_B = ['3V3', 'GND', 'D15', 'D2', 'D4', 'RX2', 'TX2', 'D5', 'D18', 'D19', 'D21', 'RX0', 'TX0', 'D22', 'D23'];
export const SAG_B = ['VIN', 'GND', 'D13', 'D12', 'D14', 'D27', 'D26', 'D25', 'D33', 'D32', 'D35', 'D34', 'VN', 'VP', 'EN'];
const W = 28.2, B = 51.8, X = (x) => x - W / 2, Z = (y) => y - B / 2, PY = (i) => 9.8 + i * 2.54;
/** Sözleşme eksenleri (USB +X, 3V3 sütunu −Z): i. pinin yeri, kart merkezine göre. */
export const pinYeri = (i, sol) => [-Z(PY(i)), sol ? -12.7 : 12.7];

function yuz(c) {
  const b = '#eef1f2'; c.fillStyle = '#101113'; c.fillRect(0, 0, W, B);
  c.fillStyle = 'rgba(120,130,140,.10)'; c.fillRect(3, 8, 9, 13); c.fillRect(12.6, 6.4, 12, 14); c.strokeStyle = 'rgba(140,150,160,.22)'; c.lineWidth = 0.2;
  for (let i = 0; i < 15; i++) for (const s of [0, 1]) { const y = PY(i), x = s ? 26.8 : 1.4, u = s ? -1 : 1; c.beginPath(); c.moveTo(x, y); c.lineTo(x + u * 2.6, y + (i < 5 ? 1.2 : 0)); if (y > 26) c.lineTo(x + u * 3.4, y); else c.lineTo(x + u * (4 + (i % 4)), y + 2.4); c.stroke(); }
  for (const [x, y] of [[11.8, 6.8], [16.4, 9.6], [13.2, 13.2], [12.4, 15.4], [4.6, 15.8], [23.4, 15.6], [4.4, 19.4], [14.2, 19.8], [23.6, 24.4], [11.6, 9.4]]) { daire(c, x, y, 0.36, '#55595d'); daire(c, x, y, 0.17, '#000'); }
  SOL_B.forEach((a, i) => { yaz(c, a, 3.35, PY(i), 1.42, { renk: b, don: PI / 2, kalin: 600 }); yaz(c, SAG_B[i], 24.85, PY(i), 1.42, { renk: b, don: PI / 2, kalin: 600 }); });
  for (const x of [1.4, 26.8]) for (let i = 0; i < 15; i++) if (i) daire(c, x, PY(i), 0.92, '#c9a24e'); else { c.fillStyle = '#c9a24e'; c.fillRect(x - 0.92, PY(0) - 0.92, 1.84, 1.84); }
  yaz(c, 'BOOT', 8.75, 3.3, 1.35, { renk: b, don: PI / 2, kalin: 600 }); yaz(c, 'EN', 19.5, 3.3, 1.35, { renk: b, don: PI / 2, kalin: 600 });
  c.strokeStyle = b; c.lineWidth = 0.13; c.strokeRect(5.1, 9.2, 6, 6); daire(c, 4.7, 8.9, 0.22, b); c.strokeRect(16.4, 8.4, 4.5, 7.7); c.strokeRect(18.2, 16.2, 4.9, 3.1); for (const x of [8.2, 14.1]) c.strokeRect(x - 1.9, 16.1, 3.8, 3.2); for (let i = 0; i < 5; i++) c.strokeRect(11.95 + i * 1.35 - 0.6, 20.4, 1.2, 2.8);
  c.strokeRect(5, 26.1, 18.2, 25.6); for (const x of [2.2, 26]) for (const y of [2.2, 49.6]) { c.beginPath(); c.arc(x, y, 1.95, 0, 7); c.stroke(); }
}
function modulYuz(c) {                                                                                     // 18 x 25,5; üst kenar USB tarafı
  c.fillStyle = '#0d0e10'; c.fillRect(0, 0, 18, 25.5); c.strokeStyle = '#8a7340'; c.lineWidth = 0.5; c.lineJoin = 'miter';
  const n = [[3.6, 18.6], [3.6, 24.6], [5.4, 24.6], [5.4, 20.2], [7.2, 20.2], [7.2, 24.6], [9, 24.6], [9, 20.2], [10.8, 20.2], [10.8, 24.6], [12.6, 24.6], [12.6, 20.2], [14.4, 20.2], [14.4, 24.6], [16.6, 24.6], [16.6, 19.6]]; cizgi(c, n, 0.5, '#8a7340'); cizgi(c, [[1.8, 18.6], [1.8, 24.6], [3.6, 24.6]], 0.5, '#8a7340');
}
function kapakYuz(c) {                                                                                     // 16 x 18; USB üstteyken yazı baş aşağı
  c.fillStyle = '#aeaba2'; c.fillRect(0, 0, 16, 18); c.save(); c.translate(16, 18); c.rotate(PI); const k = '#45423c'; c.fillStyle = k; c.strokeStyle = k;
  c.lineWidth = 0.2; c.beginPath(); c.ellipse(2.9, 4.7, 1.75, 1.15, 0, 0, 7); c.stroke(); yaz(c, 'WiFi', 2.9, 4.75, 1.3, { kalin: 700 }); yaz(c, 'ESP-WROOM-32', 10, 4.8, 1.42, { kalin: 600 });
  yaz(c, 'CE', 6.6, 7.8, 2.6, { kalin: 400 }); c.beginPath(); c.arc(11.3, 7.7, 1.45, 0, 7); c.stroke(); c.lineWidth = 0.28; for (const r of [0.45, 0.85, 1.2]) { c.beginPath(); c.arc(10.6, 8.5, r * 1.25, -1.5, 0.05); c.stroke(); } daire(c, 10.7, 8.4, 0.26, k);
  c.lineWidth = 0.18; c.strokeRect(5.5, 9.9, 1.5, 1.2); yaz(c, 'R', 6.25, 10.55, 1); yaz(c, '211-161007', 10.4, 10.55, 1.2); c.beginPath(); c.arc(3.6, 10.4, 1.05, 0, 7); c.stroke(); yaz(c, 'T', 3.6, 10.45, 1.2); yaz(c, 'FCC ID:2AC7Z-ESPWROOM32', 8, 12.6, 1.15, { kalin: 500 });
  daire(c, 1.8, 16, 0.5, '#17171a'); c.restore();
}

/** Kartı "Bakış B" yerelinde kurar; y 0 = kartın alt yüzü. */
function kur(a, pinli) {
  const t = new Topla(), S = M.kalay(), L = M.lehim(), C = M.cip(), T = 1.6, au = M.altin();
  const k = gKart(W, B, T, { r: 2.5, delik: [2.2, 26].flatMap((x) => [2.2, 49.6].map((y) => [X(x), Z(y), 1.5])) }), lak = { roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25 };
  t.e(k.ust, bir('espUst', () => new THREE.MeshPhysicalMaterial({ map: doku(W, B, yuz, 39), ...lak })), 0, 0, 0).e(k.alt, bir('espAlt', () => new THREE.MeshPhysicalMaterial({ map: doku(W, B, (c) => { c.fillStyle = '#101113'; c.fillRect(0, 0, W, B); for (const x of [1.4, 26.8]) for (let i = 0; i < 15; i++) daire(c, x, PY(i), 0.95, '#c9a24e'); }, 16), ...lak })), 0, 0, 0).e(k.yan, mal('#23251f', { roughness: 0.7 }));

  // modül
  const mx = 0, m0 = 26.3, mh = 0.8; t.e(gKutu(18, mh, 25.5), mal('#0d0e10', { roughness: 0.6 }), mx, T + mh / 2, Z(m0 + 12.75)); t.e(gPlaka(18, 25.5), bir('espModul', () => new THREE.MeshPhysicalMaterial({ map: doku(18, 25.5, modulYuz, 40), ...lak })), mx, T + mh + 0.01, Z(m0 + 12.75));
  const pul = []; for (let i = 0; i < 14; i++) for (const s of [-1, 1]) pul.push([s * 8.85, T, Z(m0 + 1.5 + i * 1.27), 0, s > 0 ? 0 : PI, 0]); for (let i = 0; i < 10; i++) pul.push([(i - 4.5) * 1.27, T, Z(m0 + 0.15), 0, PI / 2, 0]);
  a.add(dizi(gKutu(0.95, mh + 0.06, 0.85).translate(-0.28, mh / 2, 0), au, pul, 'modul-pedi'), dizi(gLehim(0.62, 0.55, 8).scale(1.1, 1, 0.75).translate(0.45, 0, 0), L, pul, 'lehim'));
  const kz = Z(35.5), ks = yuvarlakDik(16, 18, 0.9), kg = gCek(ks, 2.3, 0.35, 3).rotateX(-PI / 2), met = mal('#aeaba2', { metalness: 1, roughness: 0.36 });
  t.e(kg, met, mx, T + mh, kz); t.e(gPlaka(15.2, 17.2), bir('espKapak', () => { const m = doku(16, 18, kapakYuz, 56); m.repeat.set(0.95, 0.9556); m.offset.set(0.025, 0.0222); return new THREE.MeshStandardMaterial({ map: m, metalness: 1, roughness: 0.36 }); }), mx, T + mh + 2.305, kz);

  // micro USB: açık ağızlı sac kabuk
  const us = new THREE.Shape(), ui = new THREE.Path(), P = (h, w, u, al) => [[-w + 0.9, al], [w - 0.9, al], [w, al + 0.9], [w, u - 0.25], [w - 0.25, u], [-w + 0.25, u], [-w, u - 0.25], [-w, al + 0.9]]; us.setFromPoints(P(0, 3.75, 2.7, 0).map(([x, y]) => new THREE.Vector2(x, y))); ui.setFromPoints(P(0, 3.45, 2.42, 0.28).map(([x, y]) => new THREE.Vector2(x, y)).reverse()); us.holes.push(ui);
  const uz = Z(-0.8); t.e(gCek(us, 5.6), S, 0, T, uz); t.e(gKutu(7, 2.3, 0.3), S, 0, T + 1.3, uz + 5.4); t.e(gKutu(3.7, 0.6, 3.6), M.siyah(), 0, T + 1.62, uz + 3.2); for (let i = 0; i < 5; i++) t.e(gKutu(0.32, 0.08, 2.6), au, (i - 2) * 0.65, T + 1.3, uz + 2.9);
  t.e(gKutu(6.4, 0.25, 0.8).rotateX(-0.5), S, 0, T + 2.75, uz - 0.18); for (const s of [-1, 1]) { t.e(gKutu(1.3, 0.9, 1.5, 0.2, 1), S, s * 4.1, T + 0.4, uz + 3.6); t.e(gKutu(0.7, 0.03, 1.5), M.ic(), s * 1.9, T + 2.71, uz + 3); } for (let i = 0; i < 5; i++) t.e(gKutu(0.35, 0.2, 1.1), S, (i - 2) * 0.65, T + 0.12, uz + 6);

  // düğmeler
  for (const x of [5.9, 22.3]) { const q = X(x), z = Z(3.3); t.e(gKutu(3.1, 1.3, 4.1, 0.15, 1), M.siyah(), q, T + 0.65, z); t.e(gKutu(3.1, 0.35, 4.1, 0.12, 1), mal('#b9bcbd', { metalness: 0.9, roughness: 0.38 }), q, T + 1.45, z); t.e(gTorna([[0.95, 0], [0.95, 0.5], [0.8, 0.68], [0, 0.68]], 'y', 24), mal('#1c1c1e', { roughness: 0.5 }), q, T + 1.6, z); for (const s of [-1, 1]) for (const u of [-1, 1]) t.e(gKutu(0.7, 0.25, 0.9), S, q + s * 1.1, T + 0.12, z + u * 2.4); }

  // CP2102, regülatör, tantal, SOT-23'ler, LED ve dirençler
  const lazer = (ad, w, h, f) => bir('esp' + ad, () => new THREE.MeshStandardMaterial({ roughness: 0.75, map: doku(w, h, (c) => { c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, w, h); c.fillStyle = '#a4a8ab'; f(c); }, 80) }));
  t.e(gKutu(5, 0.85, 5, 0.06, 1), C, X(8.1), T + 0.45, Z(12.2)); t.e(gPlaka(4.8, 4.8), lazer('cp', 4.8, 4.8, (c) => { yaz(c, 'SILABS', 2.4, 1.3, 0.95, { font: 'Arial' }); yaz(c, 'CP2102', 2.4, 2.45, 1, { font: 'Arial', kalin: 700 }); yaz(c, 'DCL00X', 2.4, 3.6, 0.8, { font: 'Arial' }); daire(c, 0.5, 0.5, 0.22, '#a4a8ab'); }), X(8.1), T + 0.88, Z(12.2));
  const qf = []; for (let i = 0; i < 7; i++) for (let r = 0; r < 4; r++) { const d = (i - 3) * 0.62, an = r * PI / 2; qf.push([X(8.1) + Math.cos(an) * 2.6 + Math.sin(an) * d, T + 0.1, Z(12.2) - Math.sin(an) * 2.6 + Math.cos(an) * d, 0, an, 0]); } a.add(dizi(gKutu(0.5, 0.22, 0.32), L, qf, 'ped'));
  t.e(gKutu(3.5, 1.6, 6.5, 0.15, 2), C, X(18.7), T + 0.9, Z(12.3)); t.e(gPlaka(3.2, 6.2), lazer('reg', 3.2, 6.2, (c) => { yaz(c, 'AMS1117', 1.15, 3.1, 1.15, { font: 'Arial', don: PI / 2, kalin: 600 }); yaz(c, '3.3', 2.4, 3.1, 1, { font: 'Arial', don: PI / 2 }); }), X(18.7), T + 1.71, Z(12.3)); t.e(gBacak(1.9, 1, 3, 0.28), S, X(18.7) + 1.7, T, Z(12.3), 0, PI / 2); for (const i of [-1, 0, 1]) t.e(gBacak(1.9, 1, 0.75, 0.28), S, X(18.7) - 1.7, T, Z(12.3) + i * 2.3, 0, -PI / 2);
  t.e(gKutu(3.5, 1.8, 2.8, 0.12, 1), mal('#d9962e', { roughness: 0.45 }), X(20.6), T + 0.95, Z(17.7)); t.e(gKutu(0.7, 0.03, 2.6), mal('#6d3f12'), X(21.9), T + 1.86, Z(17.7)); for (const s of [-1, 1]) t.e(gKutu(0.7, 0.7, 2.2, 0.08, 1), S, X(20.6) + s * 1.75, T + 0.35, Z(17.7));
  for (const x of [8.2, 14.1]) { t.e(gKutu(2.9, 1, 1.3, 0.1, 1), C, X(x), T + 0.65, Z(17.6)); t.e(gBacak(0.85, 0.6, 0.45, 0.16), S, X(x), T, Z(17.6) - 0.6, 0, PI); for (const i of [-1, 1]) t.e(gBacak(0.85, 0.6, 0.45, 0.16), S, X(x) + i * 0.95, T, Z(17.6) + 0.6); }
  const sk = M.siyah(), kr = mal('#8a5a3c'); for (let i = 0; i < 5; i++) smd(t, X(11.95 + i * 1.35), T, Z(21.8), 0, 0.8, 1.9, 0.45, sk);
  for (const x of [9.2, 18.6]) smd(t, X(x), T, Z(21.8), 0, 0.85, 1.7, 0.65, mal(x < 10 ? '#e9ecd8' : '#f1dcd6', { roughness: 0.2 }));
  for (const [x, y, r, m] of [[21.8, 20.9, 1, kr], [21.8, 22.8, 1, kr], [6.2, 21, 1, sk], [6.2, 22.9, 1, sk], [22, 7.4, 1, sk], [14.4, 7.4, 1, kr], [10.4, 7.4, 1, sk], [6.4, 7.4, 1, sk], [16.6, 17.6, 0, sk], [5.2, 18, 0, sk]]) smd(t, X(x), T, Z(y), r ? PI / 2 : 0, 0.85, 1.9, 0.5, m);

  // pinler
  const ust = [], bas = [], pin = []; for (const x of [1.4, 26.8]) for (let i = 0; i < 15; i++) { const u = Math.sign(X(x)) * 12.7; ust.push([u, T, Z(PY(i))]); bas.push([u, -2.5, Z(PY(i))]); pin.push([u, -8.6, Z(PY(i))]); }
  a.add(dizi(gLehim(0.8, 0.75), L, ust, 'lehim')); if (pinli) a.add(dizi(gBaslik(), M.siyah(), bas, 'baslik'), dizi(gPin(11.2), au, pin, 'pin'));
  t.bitir(a, 'esp32');
}
// Sözleşme: USB +X, 3V3 sütunu −Z. y 0 = kartın alt yüzü; pinler −Y'ye iner.
export function yap(_T, _y, { pinli = true } = {}) {
  const grup = new THREE.Group(), a = new THREE.Group(), uclar = {}; a.rotation.y = -PI / 2; grup.add(a); kur(a, pinli);
  [SOL_B, SAG_B].forEach((s, k) => s.forEach((ad, i) => { const [x, z] = pinYeri(i, !k); uclar[ad === 'GND' ? (k ? 'GND.sol' : 'GND.sag') : ad] = { konum: V(x, -8.6, z), yon: V(0, 1, 0), tur: 'pin' }; }));
  uclar.usb = { konum: V(26.7, 3, 0), yon: V(-1, 0, 0), tur: 'soket' };
  return { grup, uclar, oynar: {} };
}
