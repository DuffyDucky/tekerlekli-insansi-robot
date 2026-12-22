import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gCek, sekil, dikDelik, yuvDelik, gProfil, gSerit, gPin, gLehim, gPlaka, gKart, gBacak, gBaslik, Topla, dizi, vidaDuz, basYildiz, smd } from './ortak.js';

export const bilgi = {
  kimlik: 'bts7960', ad: 'Motor sürücüsü (BTS7960)', gorev: 'ESP32’nin zayıf komutunu motorun istediği 12 V güce çevirir.', guven: 'yaygın düzen',
  kaynaklar: ['https://www.robotistan.com/bts7960b-20-amper-motor-surucu-karti', 'https://www.direnc.net/bts7960b-40-amper-motor-surucu-modulu-1', 'https://www.lcsc.com/datasheet/lcsc_datasheet_2408211511_Cixi-Kefa-Elec-KF128-5-08-2P-AA_C474952.pdf'],
  notlar: ['Klemens sırası [kondansatör] B− B+ M+ M− (parçalı yüz bize, klemens üstte): alt yüz baskısından; kendi kartının altından doğrula.', 'B+ B− M+ M− yazısı kartın yalnız ALT yüzünde var; üst yüzde yok, bu yüzden modele de konmadı.',
    'Tahmin: kart kalınlığı, pah, montaj delikleri, soğutucu boyu, kondansatör çapı, tel ağzının yüksekliği, bakır yolların çizimi.', 'Soğutucu kartın altında, klemens üstte: ikisi karşı yüzlerde. CAD’deki 8 mm ayak bu soğutucuya yetmez (≈ 22 mm).'],
};

const KART = 0.5, UST = KART + 1.6;                 // grup içinde kart altı / üstü (y); toplam boy ≈ 43, merkez 0
const KUTUP = [['B-', 23.4], ['B+', 28.5], ['M+', 33.5], ['M-', 38.5]];
const ALT = [['VCC', 'R_IS', 'R_EN', 'RPWM'], ['GND', 'L_IS', 'L_EN', 'LPWM']];
export const KAFES = 2.1;                            // kafesin sıkılınca yükselme payı

const X = (x) => x - 25, Z = (y) => y - 25;          // Bakış A (parçalı yüz bize, klemens üstte) → yerel

function ustYuz(c) {
  c.fillStyle = '#165a96'; c.fillRect(0, 0, 50, 50);
  // bakır dökümler (lakın altında bir ton açık) ve araları
  c.fillStyle = 'rgba(60,165,215,.13)'; for (const n of [[[21, 1], [25.6, 1], [25.6, 17], [14, 21], [3, 21], [3, 12], [9, 10], [21, 10]], [[26.4, 1], [30.8, 1], [30.8, 21], [15.5, 21.4], [26.4, 17]], [[31.5, 1], [35.8, 1], [35.8, 18], [31.5, 21]], [[36.4, 1], [41, 1], [41, 9], [49, 11], [49, 26], [36.4, 21]], [[1, 23], [13.5, 23], [13.5, 43], [1, 43]]]) { c.beginPath(); n.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.fill(); }
  c.strokeStyle = 'rgba(12,42,86,.75)'; c.lineWidth = 0.16; for (const n of [[[25.9, 9.7], [25.9, 17], [15, 21.2], [13.8, 23.2]], [[31.1, 9.7], [31.1, 21]], [[36.1, 9.7], [36.1, 21], [38, 23]]]) { c.beginPath(); n.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.stroke(); }
  c.strokeStyle = 'rgba(105,175,230,.38)'; c.lineWidth = 0.28; for (let i = 0; i < 7; i++) { c.beginPath(); const x = 20 + i * 2.2; c.moveTo(x, 42.4); c.lineTo(x, 43.3 + i % 2 * 0.4); c.lineTo(31.2 + (i % 4) * 2.54, 43.9 + i % 2 * 0.4); c.stroke(); }
  for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(38 + i * 1.6, 42.4); c.lineTo(38 + i * 1.6 - 0.8, 44); c.stroke(); }
  for (const [x, y] of [[7, 30], [9.5, 34], [5, 38], [16, 39.4], [17.2, 34], [36.4, 33], [38, 42.8], [27, 39.4], [28, 34], [40.2, 24], [47.6, 27], [12, 41.6]]) { daire(c, x, y, 0.42, '#2f78bd'); daire(c, x, y, 0.2, '#0a2341'); }
  const b = '#f2f5f7'; c.lineCap = 'round';
  for (const x of [4.5, 45.5]) for (const y of [4.5, 45.5]) { daire(c, x, y, 2.2, '#c3c8cc'); c.strokeStyle = b; c.lineWidth = 0.75; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x, y, 2.8, k * PI / 2 + 0.22, k * PI / 2 + 1.35); c.stroke(); } }
  // klemens, kondansatör ve başlık dış çizgileri
  c.strokeStyle = b; c.lineWidth = 0.2; c.strokeRect(20.5, 0.4, 21.1, 9.9); c.beginPath(); c.arc(14.6, 4.9, 5.35, 0, 7); c.stroke(); c.strokeRect(29.6, 43.8, 10.8, 5.8);
  yaz(c, 'IBT_2', 43, 13.4, 3.7, { renk: b, kalin: 400 });
  // üstü çizili çöp kutusu + altında dolu dikdörtgen
  c.save(); c.translate(44.2, 18.6); c.strokeStyle = b; c.lineWidth = 0.24; c.strokeRect(-1.25, -1.35, 2.5, 0.35); c.beginPath(); c.moveTo(-1.05, -1); c.lineTo(-0.75, 1.6); c.lineTo(0.75, 1.6); c.lineTo(1.05, -1); c.stroke(); c.strokeRect(-0.4, -1.75, 0.8, 0.4); daire(c, 0.72, 1.75, 0.32, b);
  for (const x of [-0.35, 0.35]) cizgi(c, [[x, -0.6], [x * 0.8, 1.2]], 0.16, b); cizgi(c, [[-2, -2], [2, 2.2]], 0.26, b); cizgi(c, [[2, -2], [-2, 2.2]], 0.26, b); c.restore(); c.fillStyle = b; c.fillRect(42.3, 21.5, 3.8, 1.05);
  // kontrol başlığı tablosu
  c.strokeStyle = b; c.lineWidth = 0.17; const x0 = 8.6, w = 4, y0 = 44.3, h = 2.45; for (let i = 0; i <= 4; i++) cizgi(c, [[x0 + i * w, y0], [x0 + i * w, y0 + 2 * h]], 0.17, b); for (let j = 0; j <= 2; j++) cizgi(c, [[x0, y0 + j * h], [x0 + 4 * w, y0 + j * h]], 0.17, b);
  ALT.forEach((s, j) => s.forEach((a, i) => yaz(c, a, x0 + (i + 0.5) * w, y0 + (j + 0.53) * h, 1.62, { renk: b, dar: a.length > 3 ? 0.86 : 1 })));
  yaz(c, '7', 27.6, 45.6, 2.1, { renk: b }); yaz(c, '8', 27.6, 48.2, 2.1, { renk: b }); yaz(c, '1', 41.5, 45.6, 2.1, { renk: b }); yaz(c, '2', 41.5, 48.2, 2.1, { renk: b });
  for (let i = 0; i < 8; i++) yaz(c, 'R' + (i + 1), 20 + i * 2.2 + 0.02, 39.05, 1.02, { renk: b, don: -PI / 2 });
  for (const [s, x, y] of [['C1', 8.2, 9.6], ['P1', 43, 1.5], ['P2', 18.8, 11.4], ['U2', 13.4, 22.8], ['U3', 37.4, 22.6], ['U1', 38.2, 31.4], ['C2', 48.1, 29], ['P3', 29.6, 42.9]]) yaz(c, s, x, y, 1.35, { renk: b });
}
function altYuz(c) {                                 // alttan bakış, klemens üstte: x = 50 − x(A)
  const b = '#f2f5f7', x = (a) => 50 - a; c.fillStyle = '#165a96'; c.fillRect(0, 0, 50, 50); c.fillStyle = 'rgba(60,165,215,.15)'; c.fillRect(2, 1, 21, 10); c.fillRect(24.5, 1, 23, 10); c.fillRect(1.5, 12, 47, 30);
  cizgi(c, [[23.8, 0], [23.8, 7], [26, 9], [48, 11.6]], 0.2, 'rgba(12,42,86,.8)');
  for (const a of [4.5, 45.5]) for (const y of [4.5, 45.5]) { daire(c, a, y, 2.6, '#c3c8cc'); }
  for (const [a, p] of KUTUP) { daire(c, x(p), 4.3, 1.5, '#c9cdd0'); yaz(c, a.replace('-', '−'), x(p), 1.75, 1.9, { renk: b }); }
  for (const a of [12.1, 17.1]) daire(c, x(a), 4.5, 1.1, '#c9cdd0');
  const w = 4, x0 = 24.4; ALT.forEach((s, j) => s.slice().reverse().forEach((a, i) => { yaz(c, a, x0 + (i + 0.5) * w, 45.55 + j * 2.45, 1.62, { renk: b, dar: a.length > 3 ? 0.86 : 1 }); })); c.strokeStyle = b; c.lineWidth = 0.17; for (let i = 0; i <= 4; i++) cizgi(c, [[x0 + i * w, 44.3], [x0 + i * w, 49.2]], 0.17, b); for (let j = 0; j < 3; j++) cizgi(c, [[x0, 44.3 + j * 2.45], [x0 + 16, 44.3 + j * 2.45]], 0.17, b);
}

/** Yeşil 4'lü klemens; yerel z: dış yüz −26, iç yüz −15,3. */
function klemens(grup, oynar) {
  const t = new Topla(), y = fiz('#4aa83c', { roughness: 0.34, clearcoat: 0.25, clearcoatRoughness: 0.4 }), koyu = mal('#163d17', { roughness: 0.9 }), S = M.kalay();
  const D = -26, I = -15.3, H = 14.1, A = 7.2, kose = [[D, 0], [D, H], [-18, H], [I, 8.7], [I, 0]];
  const ara = [20.9, 21.34, 25.46, 26.44, 30.56, 31.44, 35.56, 36.44, 40.56, 41.2];                          // bölmeler: göz = kutup ± 2,06
  for (let i = 0; i < 10; i += 2) t.e(gProfil(kose, ara[i + 1] - ara[i]), y, X((ara[i] + ara[i + 1]) / 2), UST, 0);
  KUTUP.forEach(([ad, p], i) => {
    const w = 4.12, m = p, o = sekil([[-w / 2, 18], [w / 2, 18], [w / 2, 26], [-w / 2, 26]]); o.holes.push(yuvDelik(p - m, 21.9, 1.95));
    t.e(gCek(o, H - 6.3, 0, 1, 24).rotateX(-PI / 2), y, X(m), UST + 6.3, 0);                              // üst blok + vida kuyusu
    t.e(gKutu(w, 1.6, D * -1 + I), y, X(m), UST + 0.8, (D + I) / 2);
    t.e(gProfil([[-18.01, H], [I, 8.7], [I, A], [-18.01, A]], w), y, X(m), UST, 0);
    const d = sekil([[-w / 2, 1.6], [w / 2, 1.6], [w / 2, A], [-w / 2, A]]); /* iç yüz düz: ağız yalnız kart kenarında */ t.e(gCek(d, 1), y, X(m), UST, I - 1);
    t.e(gKutu(3.3, 0.45, 6.4), S, X(m), UST + 6.1, -22);                                                   // telin bastırıldığı üst dil
    t.e(gSil(1.95, 1.95, 0.1), koyu, X(p), UST + 9.6, -21.9);
    // kafes: önden açık halka; vida sıkılınca yükselip teli üst dile bastırır
    const k = sekil([[-1.8, 0], [1.8, 0], [1.8, 4.3], [-1.8, 4.3]]); k.holes.push(dikDelik(0, 2.15, 2.6, 3.1)); const kg = new THREE.Group(), kt = new Topla(); kt.e(gCek(k, 5.4, 0.08, 1), S); kt.bitir(kg, 'kafes:' + ad); kg.children[0].position.set(X(m), UST + 1.65, -25.2); kg.position.y = KAFES;
    const v = vidaDuz(1.8, 3); v.position.set(X(p), UST + H - 1.3, -21.9); v.rotation.y = 0.5 + i * 0.9; grup.add(kg, v); oynar['vida:' + ad] = v; oynar['kafes:' + ad] = kg;
  });
  for (const z of [-24.6, -17]) t.e(gKutu(0.6, 8.2, 1.1, 0.15, 1), y, X(41.45), UST + 4.2, z);              // yan kilit çıkıntıları
  for (const [a, b] of [[20.9, 41.2]]) t.e(gKutu(b - a, 0.35, 0.5), y, X((a + b) / 2), UST + 13.7, D + 0.02);
  return t.bitir(grup, 'klemens');
}

function kondansator(t) {
  const x = X(14.6), z = Z(4.9), y = UST + 0.3, h = 19.1, parlak = fiz('#15161a', { roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  const kilif = bir('kond', () => new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.6, clearcoatRoughness: 0.2, map: doku(31.4, 16, (c) => {
    c.fillStyle = '#15161a'; c.fillRect(0, 0, 31.4, 16); c.fillStyle = '#b9bec4'; c.fillRect(0, 0, 5.2, 16); c.fillStyle = '#15161a'; for (const a of [3.4, 8, 12.6]) c.fillRect(2.35, a - 1.1, 0.6, 2.2);
    for (const a of [11.6, 23.4]) { yaz(c, '330µF', a - 1.1, 8, 3.1, { renk: '#dfe3e6', don: PI / 2 }); yaz(c, '50V', a - 4.1, 8, 3.1, { renk: '#dfe3e6', don: PI / 2 }); yaz(c, '105°C', a + 1.9, 8, 2, { renk: '#c6cbd0', don: PI / 2 }); }
  }, 40) }));
  t.e(gSil(5, 5, 16, 'y', 48, true), kilif, x, y + 9.6, z, 0, 0.9);
  t.e(gTorna([[4.2, 0], [4.75, 0.15], [5, 0.6], [5, 1.0], [4.72, 1.35], [5, 1.6]], 'y', 48, { kes: 70 }), parlak, x, y, z);
  t.e(gTorna([[5, 17.6], [4.97, 18.3], [4.75, 18.85], [4.35, h], [4.0, h], [3.95, h - 0.35]], 'y', 48, { kes: 70 }), parlak, x, y, z);
  t.e(gTorna([[4.1, h - 0.45], [3.7, h - 0.22], [0, h - 0.22]], 'y', 40, { kes: 60 }), mal('#c9ccd0', { metalness: 1, roughness: 0.36 }), x, y, z);
  for (const a of [0.9, 0.9 + PI / 2]) t.e(gKutu(6.3, 0.05, 0.3), mal('#777c81', { metalness: 1, roughness: 0.5 }), x, y + h - 0.21, z, 0, a);
  for (const k of [-2.5, 2.5]) t.e(gSil(0.3, 0.3, 1), M.kalay(), x + k, UST + 0.2, z);
}
const lazer = (w, h, f, ton = '#8d9194') => new THREE.MeshStandardMaterial({ roughness: 0.75, map: doku(w, h, (c) => { c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, w, h); c.fillStyle = ton; c.strokeStyle = ton; f(c); }, 60) });

export function yap() {
  const grup = new THREE.Group(), a = new THREE.Group(), oynar = {}, uclar = {}, t = new Topla(), S = M.kalay(), L = M.lehim(), C = M.cip();
  a.rotation.y = PI; grup.add(a);                                                                        // Bakış A → sözleşme (klemens +Z)
  const k = gKart(50, 50, 1.6, { pah: 4.3, delik: [4.5, 45.5].flatMap((x) => [4.5, 45.5].map((y) => [X(x), Z(y), 1.6])) }), lak = { roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.22 };
  t.e(k.ust, bir('btsUst', () => new THREE.MeshPhysicalMaterial({ map: doku(50, 50, ustYuz, 41), ...lak })), 0, KART, 0).e(k.alt, bir('btsAlt', () => new THREE.MeshPhysicalMaterial({ map: doku(50, 50, altYuz, 24), ...lak })), 0, KART, 0).e(k.yan, mal('#a9b79a', { roughness: 0.7 }), 0, KART, 0);
  klemens(a, oynar); kondansator(t);

  // iki BTS7960 (TO-263-7)
  const cipUst = bir('btsCip', () => lazer(9.4, 7.2, (c) => { yaz(c, 'BTS7960B', 4.7, 4.3, 1.55, { font: 'Arial, sans-serif' }); yaz(c, 'GAG523', 3.2, 6.2, 1.2, { font: 'Arial, sans-serif' }); c.lineWidth = 0.16; c.beginPath(); c.arc(4.5, 1.65, 1.1, 0.6, 5.4); c.stroke(); yaz(c, 'infineon', 5, 1.65, 1.15, { font: 'Arial, sans-serif', kalin: 400 }); }));
  const bacak = gSerit([[-0.3, 2.5], [1.35, 2.5], [1.75, 2.3], [2.75, 0.55], [3.15, 0.3], [6.3, 0.3]], 0.5, 0.62), ayak = [];
  for (const x of [19.8, 30.7]) {
    t.e(gProfil([[22.3, 0.2], [22.3, 2.6], [23.1, 4.4], [31.3, 4.4], [31.55, 2.7], [31.3, 0.2]].map(([p, q]) => [Z(p), q]), 10, 0.12), C, X(x), UST, 0);
    t.e(gPlaka(9.4, 7.2), cipUst, X(x), UST + 4.41, Z(27.3));
    const s = sekil([[-5, 0], [5, 0], [5, 2], [3.9, 3.1], [-3.9, 3.1], [-5, 2]]); t.e(gCek(s, 1.3, 0.08, 1).rotateX(-PI / 2), S, X(x), UST + 0.1, Z(23)); t.e(gKutu(11, 0.1, 3.3, 0.04, 1), L, X(x), UST + 0.05, Z(20.9));
    for (let i = 0; i < 7; i++) { const b = X(x) + (i - 3) * 1.27; ayak.push([b, UST, Z(31.5)]); t.e(gKutu(0.85, 0.12, 4.2, 0.05, 1), L, b, UST + 0.05, Z(36.1)); }
  }
  a.add(dizi(bacak, S, ayak, 'bacak'));
  for (const x of [11.3, 39.5]) { t.e(gSil(3.1, 3.1, 0.06), L, X(x), UST + 0.03, Z(27.3)); basYildiz(t, 2.65, 1.7, X(x), UST + 0.05, Z(27.3), x / 9); }

  // 74HC244 (SO-20)
  t.e(gProfil([[-3.75, 1.25], [-3.55, 2.5], [3.55, 2.5], [3.75, 1.25], [3.55, 0.15], [-3.55, 0.15]], 12.5, 0.08), C, X(43), UST, Z(37)); const so = []; for (let i = 0; i < 10; i++) for (const y of [0, PI]) so.push([X(43) + (i - 4.5) * 1.2, UST, Z(37) + (y ? -3.7 : 3.7), 0, y, 0]);
  a.add(dizi(gBacak(1.5, 1.25, 0.42, 0.24), S, so, 'bacak')); for (const [x, , z] of so) t.e(gKutu(0.62, 0.1, 1.2, 0.04, 1), L, x, UST + 0.04, z + Math.sign(z - Z(37)) * 1.35);
  t.e(gPlaka(12, 6.9), bir('hc244', () => lazer(12, 6.9, (c) => { yaz(c, '74HC244D', 6.3, 2.5, 1.7, { font: 'Arial, sans-serif' }); yaz(c, 'UnG1918G', 6.3, 4.6, 1.35, { font: 'Arial, sans-serif', kalin: 400 }); c.beginPath(); c.arc(1.2, 5.6, 0.45, 0, 7); c.fill(); })), X(43), UST + 2.51, Z(37));

  smd(t, X(45.8), UST, Z(29), PI / 2, 1.25, 2, 0.95, mal('#8a5a3c', { roughness: 0.5 }));
  const r103 = bir('r103', () => new THREE.MeshStandardMaterial({ roughness: 0.5, map: doku(1.2, 1.2, (c) => { c.fillStyle = '#121314'; c.fillRect(0, 0, 1.2, 1.2); yaz(c, '103', 0.6, 0.62, 0.72, { renk: '#e8eaea', font: 'Arial, sans-serif', don: PI / 2 }); }, 60) }));
  for (let i = 0; i < 8; i++) { const x = X(20 + i * 2.2); smd(t, x, UST, Z(41), 0, 1.25, 2, 0.5, M.siyah()); t.e(gPlaka(1.2, 1.2), r103, x, UST + 0.51, Z(41)); }

  // 2x4 başlık
  const bas = [], pin = [], kon = []; ALT.forEach((s, j) => s.forEach((ad, i) => { const x = X(31.19 + i * 2.54), z = Z(45.48 + j * 2.54); bas.push([x, UST, z]); pin.push([x, UST - 4.4, z]); kon.push([x, KART, z, PI, 0, 0]); uclar[ad] = { konum: V(-x, UST + 2.5, -z), yon: V(0, -1, 0), tur: 'pin' }; }));
  a.add(dizi(gBaslik(), M.siyah(), bas, 'baslik'), dizi(gPin(13), S, pin, 'pin'), dizi(gLehim(0.85, 1.1), L, kon, 'lehim'));
  const buyuk = [...KUTUP.map(([, x]) => [X(x), KART, Z(4.3), PI, 0, 0]), ...[12.1, 17.1].map((x) => [X(x), KART, Z(4.9), PI, 0, 0, [0.75, 1, 0.75]])]; a.add(dizi(gLehim(1.45, 1.7), L, buyuk, 'lehim'));

  // soğutucu (karşı yüz): 9 tırtıklı kanat, klemensten başlığa giden yöne paralel
  const n = [], w = 50.5, tab = 3, boy = 22, disN = 15; n.push([-w / 2, 0], [w / 2, 0]);
  for (let i = 8; i >= 0; i--) { const m = -w / 2 + 1.1 + i * (w - 2.2) / 8, k0 = i % 8 ? 0.95 : 1.1, k1 = i % 8 ? 0.62 : 0.8; for (const s of [1, -1]) for (let q = 0; q <= disN * 2; q++) { const p = s > 0 ? q : disN * 2 - q, y = -tab - (boy - tab) * p / (disN * 2), g = k0 + (k1 - k0) * p / (disN * 2) - (p % 2 ? 0.2 : 0); n.push([m + s * ((i === 8 && s > 0) || (i === 0 && s < 0) ? 1.1 : g), y]); } }
  t.e(gCek(sekil(n.reverse()), 32.6), mal('#2c2d31', { metalness: 0.5, roughness: 0.5 }), 0, KART - 0.02, Z(10.4));

  t.bitir(a, 'bts7960');
  for (const [ad, x] of KUTUP) {
    uclar[ad] = { konum: V(-X(x), UST + 4.2, 26.05), yon: V(0, 0, -1), tur: 'vidali', ic: V(-X(x), UST + 4.2, 19.2), derinlik: 6.8 };
    uclar['vida:' + ad] = { konum: V(-X(x), UST + 12.8, 21.9), yon: V(0, -1, 0), tur: 'vida' };
  }
  const v0 = Object.fromEntries(KUTUP.map(([ad]) => [ad, [oynar['vida:' + ad].position.y, oynar['vida:' + ad].rotation.y]]));
  // Kafes vidayı kendiliğinden izler: vida yükseldikçe iner (motor yalnız vidayı oynatsa da ağız açılır).
  for (const [ad] of KUTUP) { const v = oynar['vida:' + ad], kf = oynar['kafes:' + ad]; const izle = () => { kf.position.y = KAFES * (1 - Math.min(1, Math.max(0, (v.position.y - v0[ad][0]) / 0.9))); }; kf.children[0].onBeforeRender = izle; v.children[0].onBeforeRender = izle; }
  /** k: 0 sıkı … 1 açık. Vidayı döndürür, kafesi indirir. */
  const klemensAyar = (ad, k, tur = 4) => { const v = oynar['vida:' + ad]; v.position.y = v0[ad][0] + k * 0.9; v.rotation.y = v0[ad][1] + k * tur * 2 * PI; oynar['kafes:' + ad].position.y = KAFES * (1 - k); };
  return { grup, uclar, oynar, klemensAyar };
}
