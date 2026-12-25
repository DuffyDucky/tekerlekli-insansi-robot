import { THREE, V, PI, bir, mal, M, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gCek, yuvarlakDik, gYuzey, gBoru, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'multimetre', ad: 'Ölçü aleti (multimetre)', gorev: 'İki uç arasında yol var mı söyler, direnci yazar.', guven: 'satıcı', kaynaklar: ['https://argerobo.com/dt-830d-dijital-multimetre-avometre-olcu-aleti'],
  notlar: ['DT-830D varsayıldı; kendi ölçerin farklıysa kadran farklıdır.', 'Bu ekranda birim ve ses simgesi yoktur, yalnız sayı çıkar; açık devrede solda tek 1 durur (OL yazmaz). yaz("OL") bu yüzden 1 gösterir.', 'Fişlerin açısı ve boyu fotoğraftan orantı.'],
};
export const KADRAN = [['OFF', 0], ['ACV750', 18], ['ACV200', 36], ['DCA2000u', 54], ['DCA20m', 72], ['DCA200m', 90], ['DCA10A', 108], ['hFE', 126], ['kare', 144], ['ses', 162], ['ohm200', 180], ['ohm2000', 198], ['ohm20k', 216], ['ohm200k', 234], ['ohm2000k', 252], ['DCV200m', 270], ['DCV2000m', 288], ['DCV20', 306], ['DCV200', 324], ['DCV1000', 342]];
/** Yüzdeki iki simgenin yeri (mm, sol üst köşeden) ve düğmenin merkezi: çizim de, “simge hangi kademede” denetimi de buradan */
export const MERKEZ = [33, 64.3], SIMGE = { diyot: [25.3, 92.7], ses: [40.2, 91.6] };
const W = 70, B = 126, DX = 33 - W / 2, DY = B / 2 - 64.3, yx = (x) => x - W / 2, yy = (y) => B / 2 - y;    // çizim (sol üst köşe) → yerel

function onYuz(c) {
  const b = '#eef0f0', kr = '#c23035', ye = '#2f9a55'; c.fillStyle = '#232528'; c.fillRect(0, 0, W, B);
  // ekran çevresi: ince yatay oluklar
  c.fillStyle = '#1a1b1e'; c.beginPath(); c.roundRect(3.2, 4.6, 62.6, 29.6, 2); c.fill(); for (let i = 0; i < 21; i++) { c.fillStyle = i % 2 ? '#2c2e32' : '#121315'; c.fillRect(4, 5.6 + i * 1.32, 61, 0.66); }
  c.fillStyle = '#1b1c1f'; c.beginPath(); c.roundRect(2.6, 36, 64.6, 87, 1.6); c.fill();
  const [cx, cy] = MERKEZ, P = (a, r) => { const t = a * PI / 180; return [cx + Math.sin(t) * r, cy - Math.cos(t) * r]; }, G = (n, renk) => cizgi(c, n, 0.42, renk, true); c.lineJoin = 'round';
  const kol = (a, r = 21) => P(a, r);
  G([[4.4, 37.8], [29.4, 37.8], kol(-9), ...[-20, -35, -50, -65, -80, -97].map((a) => kol(a)), [4.4, 68.6]], b); G([[30.4, 37.8], [37.4, 37.8], kol(7.5), kol(0), kol(-7.5)], kr); G([[38.6, 37.8], [64.4, 37.8], kol(45), kol(35), kol(20), kol(9.5)], b);
  G([[64.8, 39.6], [64.8, 78.4], kol(116), ...[108, 95, 80, 65, 48].map((a) => kol(a))], ye); G([kol(119), [64.8, 80], [64.8, 84.4], [58.4, 87.4], [53.4, 87.4], [53.4, 82.8], kol(133), kol(126)], b); G([kol(136), [52, 83.6], [52, 89.4], [50, 91.2], kol(152.5), kol(144)], ye); G([kol(155), [48, 95.4], [40.4, 98.6], [36.4, 98.6], kol(169), kol(162)], kr);
  G([[4.4, 70], kol(262), ...[250, 235, 220, 205, 190].map((a) => kol(a)), kol(171.5), [34.6, 98.6], [19.6, 98.6], [19.6, 83.8], [11, 80.4], [4.4, 80.4]], ye); G([[4.4, 81.8], [10.8, 81.8], [18.4, 84.8], [18.4, 104], [4.4, 104]], b);
  const y = (s, a, r, e, o) => yaz(c, s, ...P(a, r), e, { renk: b, kalin: 600, ...o });
  KADRAN.forEach(([, a]) => daire(c, ...P(a, 22.1), 0.42, b));
  yaz(c, 'DCV', 6, 40.6, 3.4, { renk: b, kalin: 700, hiza: 'left' }); yaz(c, 'ACV', 59.4, 40, 3.2, { renk: b, kalin: 700, hiza: 'right' }); yaz(c, 'DCA', 63.8, 47.6, 3.2, { renk: b, kalin: 700, hiza: 'right' }); yaz(c, 'OFF', 33.9, 40.5, 3, { renk: b, kalin: 600 });
  yaz(c, '1000', 24.6, 41.6, 2.9, { renk: b }); yaz(c, '750', 43.4, 41.6, 2.9, { renk: b }); yaz(c, '200', 50.2, 45.2, 2.8, { renk: b }); yaz(c, '200', 17.4, 45.4, 2.9, { renk: b }); yaz(c, '20', 12.4, 50.8, 2.9, { renk: b }); yaz(c, '2000', 7.8, 57.2, 2.7, { renk: b }); yaz(c, 'm', 7.8, 59.7, 2.3, { renk: b }); yaz(c, '200', 7.8, 63.8, 2.7, { renk: b }); yaz(c, 'm', 7.8, 66.3, 2.3, { renk: b });
  yaz(c, '2000µ', 60, 52.4, 2.8, { renk: b }); yaz(c, '20m', 61.2, 58.6, 2.8, { renk: b }); yaz(c, '200', 61, 64.6, 2.8, { renk: b }); yaz(c, 'm', 61, 67.2, 2.3, { renk: b }); yaz(c, '10A', 60.6, 71.8, 2.8, { renk: b }); yaz(c, 'hFE', 57.4, 81.2, 2.9, { renk: b });
  yaz(c, '2000k', 8.4, 72.4, 2.7, { renk: b }); yaz(c, '200k', 10.8, 77.6, 2.7, { renk: b }); yaz(c, '20k', 21.4, 85.4, 2.7, { renk: b, hiza: 'left', dar: 0.9 }); yaz(c, '2000', 26.2, 89.4, 2.7, { renk: b }); yaz(c, '200', 33.6, 90.8, 2.7, { renk: b }); yaz(c, 'Ω', 29.8, 92.6, 3, { renk: b });
  { const [q, r] = SIMGE.diyot; c.fillStyle = b; c.beginPath(); c.moveTo(q - 1.3, r - 1.3); c.lineTo(q - 1.3, r + 1.3); c.lineTo(q + 0.9, r); c.fill(); cizgi(c, [[q + 1, r - 1.3], [q + 1, r + 1.3]], 0.35, b); cizgi(c, [[q - 2.3, r], [q + 2.3, r]], 0.3, b); }
  cizgi(c, [[45.4, 86.6], [46.4, 86.6], [46.4, 84.4], [47.8, 84.4], [47.8, 86.6], [48.8, 86.6]], 0.42, b); // kare dalga
  { const [q, r] = SIMGE.ses; daire(c, q - 1.2, r, 0.55, b); c.strokeStyle = b; c.lineWidth = 0.42; for (const k of [1.3, 2.4, 3.5]) { c.beginPath(); c.arc(q - 1.4, r, k, -0.85, 0.85); c.stroke(); } }
  // transistör soketi yazıları, CE, model
  for (const [s, x, z] of [['E', 8.4, 85], ['E', 14.4, 86], ['B', 5.8, 89.2], ['B', 16.8, 89.2], ['C', 5.8, 95.4], ['C', 16.8, 95.4], ['E', 8.4, 98.4], ['E', 14, 98.4], ['NPN', 8, 101.8], ['PNP', 14.8, 101.8]]) yaz(c, s, x, z, 2.2, { renk: b }); cizgi(c, [[11.4, 97.8], [11.4, 104]], 0.35, b);
  c.strokeStyle = b; c.lineWidth = 0.7; c.beginPath(); c.arc(26, 102.4, 2.1, 0.7, 5.6); c.stroke(); c.beginPath(); c.arc(31, 102.4, 2.1, 0.7, 5.6); c.stroke(); cizgi(c, [[29, 102.4], [31.6, 102.4]], 0.7, b);
  yaz(c, 'DT-830D', 5.4, 109, 4.1, { renk: b, kalin: 600, hiza: 'left' }); yaz(c, 'DIGITAL', 5.4, 114, 3.1, { renk: b, kalin: 600, hiza: 'left' }); yaz(c, 'MULTIMETER', 5.4, 117.8, 3.1, { renk: b, kalin: 600, hiza: 'left' });
  yaz(c, '10ADC', 52.4, 100, 2.6, { renk: b, hiza: 'right' }); yaz(c, 'VΩmA', 52.4, 105.4, 2.8, { renk: b, hiza: 'right' }); yaz(c, 'COM', 52.4, 116.2, 3, { renk: b, hiza: 'right', kalin: 700 }); cizgi(c, [[52.8, 100], [54, 98.8], [55, 96.4]], 0.35, b); cizgi(c, [[52.9, 105.3], [53.6, 105.1]], 0.4, b); cizgi(c, [[53, 116.2], [53.7, 116.2]], 0.4, b);
  yaz(c, '750VAC', 51.6, 108.4, 1.9, { renk: kr, hiza: 'right' }); yaz(c, '1000VDC', 51.6, 110.6, 1.9, { renk: b, hiza: 'right' }); yaz(c, '200mA max', 51.6, 112.9, 1.9, { renk: b, hiza: 'right' }); yaz(c, '10A max', 40.2, 100, 1.8, { renk: b, hiza: 'right' }); yaz(c, 'unfused', 40.2, 102, 1.8, { renk: b, hiza: 'right' }); yaz(c, '500V max', 44, 118.6, 1.8, { renk: b, hiza: 'right' }); cizgi(c, [[36.4, 104], [36.4, 115.4], [44.6, 115.4]], 0.32, b); cizgi(c, [[33.4, 117], [36.6, 117]], 0.35, b); cizgi(c, [[34, 117.9], [36, 117.9]], 0.35, b); cizgi(c, [[34.6, 118.8], [35.4, 118.8]], 0.35, b);
  for (const [q, r] of [[36.4, 105.6], [38.9, 112.6]]) { c.fillStyle = '#1b1c1f'; c.strokeStyle = kr; c.lineWidth = 0.3; c.beginPath(); c.moveTo(q, r - 1.7); c.lineTo(q + 1.8, r + 1.3); c.lineTo(q - 1.8, r + 1.3); c.closePath(); c.fill(); c.stroke(); yaz(c, '!', q, r + 0.3, 2, { renk: kr, kalin: 700 }); }
}

// 7 parçalı ekran: 48,7 x 15,2 mm, sağa yaslı 4 hane
const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg', '-': 'g', b: 'cdefg', E: 'adefg', h: 'cefg', F: 'aefg' };
function hane(c, k, x, y, w, h) {
  const t = 1.45, g = 0.12, e = -0.09, Q = (a, b) => [x + a - (b - h) * -e, y + b], H = (b, i) => [[t * 0.5 + g + i, b], [t + i * 0.3, b - t / 2], [w - t - i * 0.3, b - t / 2], [w - t * 0.5 - g - i, b], [w - t - i * 0.3, b + t / 2], [t + i * 0.3, b + t / 2]], D = (a, p, q) => [[a, p + g], [a + t / 2, p + t * 0.55], [a + t / 2, q - t * 0.55], [a, q - g], [a - t / 2, q - t * 0.55], [a - t / 2, p + t * 0.55]], o = t / 2;
  const S = { a: H(o, 0), g: H(h / 2, 0), d: H(h - o, 0), f: D(o, o, h / 2), b: D(w - o, o, h / 2), e: D(o, h / 2, h - o), c: D(w - o, h / 2, h - o) };
  for (const s of SEG[k] || '') { c.beginPath(); S[s].forEach(([a, b], i) => { const [q, r] = Q(a, b); i ? c.lineTo(q, r) : c.moveTo(q, r); }); c.fill(); }
}

// Yüzü +Z'ye bakar, üstü +Y. yaz(metin): ekran. kadranAyar('ses') ya da oynar.kadran.rotation.z = −açı.
export function yap(_T, _y, { fisler = true } = {}) {
  const grup = new THREE.Group(), t = new Topla(), g = mal('#232528', { roughness: 0.6 }), k = mal('#1f2023', { roughness: 0.5 }), D = 24, ZU = D / 2;
  const arka = yuvarlakDik(W, B, 6), on = yuvarlakDik(W, B, 6); t.e(gCek(arka, 11, 1.8, 3, 8), mal('#1b1c1f', { roughness: 0.7 }), 0, 0, -ZU); t.e(gCek(on, D - 11.4, 1.6, 4, 8), g, 0, 0, -ZU + 11.4);
  const yz = new THREE.ShapeGeometry(yuvarlakDik(W - 3.4, B - 3.4, 4.6), 8), u = yz.attributes.uv, p = yz.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, (p.getX(i) + W / 2) / W, (p.getY(i) + B / 2) / B);
  t.e(yz, bir('dmmYuz', () => new THREE.MeshStandardMaterial({ roughness: 0.55, map: doku(W, B, onYuz, 16.2) })), 0, 0, ZU + 0.02);
  // ekran çerçevesi (içe eğimli) ve cam
  const LX = yx(34.3), LY = yy(19.4), ce = new THREE.Shape(yuvarlakDik(54, 19.4, 1).getPoints(6)); ce.holes.push(yuvarlakDik(48.7, 15.2, 0.4, THREE.Path)); t.e(gCek(ce, 1.3, 0.35, 2), k, LX, LY, ZU - 0.1);
  const ek = doku(48.7, 15.2, () => {}, 20), em = new THREE.MeshStandardMaterial({ map: ek, roughness: 0.62, envMapIntensity: 0.8 }), eg = new THREE.Mesh(new THREE.PlaneGeometry(48.7, 15.2), em); eg.position.set(LX, LY, ZU + 0.12); eg.receiveShadow = true; eg.name = 'ekran'; grup.add(eg);
  // girişler: halka + kuyu
  const J = [92.8, 104.3, 115.5].map((y) => [yx(58), yy(y)]); for (const [x, y] of J) { t.e(gTorna([[2.3, 0.2], [2.3, 1.5], [2.7, 1.9], [3.9, 1.9], [4.4, 1.4], [4.4, 0]].reverse(), 'z', 32), k, x, y, ZU); t.e(gSil(2.4, 2.4, 0.05, 'z', 24), M.ic(), x, y, ZU + 0.06); t.e(gTorna([[1.9, 0.15], [1.9, 0.9], [1.55, 0.9], [1.55, 0.1]].reverse(), 'z', 20), M.kalay(), x, y, ZU); }
  // transistör soketi
  const TX = yx(11.4), TY = yy(91.8), mv = mal('#2a6fd0', { roughness: 0.4 }); t.e(gTorna([[4.7, 0], [4.7, 0.8], [4.4, 1.1], [0, 1.1]], 'z', 32), mv, TX, TY, ZU); for (let i = 0; i < 8; i++) t.e(gKutu(1.7, 0.75, 0.1), M.ic(), TX + Math.cos(i * PI / 4) * 2.7, TY + Math.sin(i * PI / 4) * 2.7, ZU + 1.12, 0, 0, i * PI / 4);
  t.bitir(grup, 'multimetre');

  // kadran: disk + boydan boya tutamak, ucunda ok
  const kd = new THREE.Group(), q = new Topla(), sy = mal('#1a1b1d', { roughness: 0.46 }); kd.position.set(DX, DY, ZU);
  q.e(gTorna([[20.2, 0], [20.2, 1.2], [19.4, 2], [17.6, 2.2], [16.8, 3.6], [16.2, 4], [0, 4]], 'z', 72, { kes: 28 }), sy); const kol = new THREE.Shape(); kol.absarc(0, 14.6, 4.1, 0, PI, false); kol.absarc(0, -14.6, 4.1, PI, 2 * PI, false); q.e(gCek(kol, 7.2, 1, 3, 14), sy, 0, 0, 3); const ok = new THREE.Shape(); ok.moveTo(0, 17.4); ok.lineTo(-1.9, 13.6); ok.lineTo(1.9, 13.6); ok.closePath(); q.e(gCek(ok, 0.12), mal('#e9ebeb', { roughness: 0.5 }), 0, 0, 10.16); q.bitir(kd, 'kadran'); grup.add(kd);

  // 90° muz fişler: kırmızı VΩmA'da, siyah COM'da; kablo sağa çıkar
  const cik = 20; if (fisler) { const f = new Topla(); for (const [i, renk] of [[1, '#d3202a'], [2, '#1a1a1a']]) { const m = mal(renk, { roughness: 0.42 }), [x, y] = J[i]; f.e(gTorna([[4.1, 1.9], [4.1, 6], [4.6, 6.4], [4.6, 14.2], [4.1, 15], [0, 15]], 'z', 32), m, x, y, ZU); f.e(gKutu(12, 7.6, 7.6, 1.6, 3), m, x + 5.6, y, ZU + 10.4); for (let a = 0; a < 4; a++) f.e(gTorna([[3.0 - a * 0.22, 0], [3.1 - a * 0.22, 0.3], [3.1 - a * 0.22, 1.2], [2.9 - a * 0.22, 1.5], [1.9, 1.5], [1.9, 2]], 'x', 24), m, x + 11.4 + a * 2, y, ZU + 10.4); f.e(gSil(1.65, 1.65, 4, 'x', 16), m, x + cik - 1, y, ZU + 10.4); } f.bitir(grup, 'fis'); }

  function yazEkran(metin) {
    const c = ek.canvas.getContext('2d'); c.setTransform(...[ek.olcek[0], 0, 0, ek.olcek[1], 0, 0]); const acik = !!metin; c.fillStyle = acik ? '#aab3a6' : '#99a196'; c.fillRect(0, 0, 48.7, 15.2); const gr = c.createLinearGradient(0, 0, 0, 3); gr.addColorStop(0, 'rgba(20,30,20,.35)'); gr.addColorStop(1, 'rgba(20,30,20,0)'); c.fillStyle = gr; c.fillRect(0, 0, 48.7, 3);
    if (acik) { let s = String(metin).trim().replace(',', '.'); const acikDevre = /^(OL|O\.L|1\s*\.?)$/i.test(s), w = 6.6, h = 10.8, ad = 8.3, y = 2.4, sag = 45; c.fillStyle = '#14180f'; if (acikDevre) hane(c, '1', sag - 4 * ad + ad - w, y, w, h); else { const H = [], N = []; for (const k of s) k === '.' ? N.push(H.length - 1) : H.push(k); const n = H.length; H.forEach((k, i) => hane(c, k, sag - (n - i) * ad + ad - w, y, w, h)); for (const i of N) { c.beginPath(); c.rect(sag - (n - i) * ad + ad + 0.1, y + h - 1.25, 1.2, 1.25); c.fill(); } } }
    ek.needsUpdate = true;
  }
  yazEkran('');
  const aci = Object.fromEntries(KADRAN.map(([a, d]) => [a, -d * PI / 180])); aci.kapali = 0; const kademe = { ...Object.fromEntries(KADRAN), kapali: 0 };                                                              // saat yönünde derece (motor bunu okur)
  const telYeri = (i) => (fisler ? V(J[i][0] + cik + 0.8, J[i][1], ZU + 10.4) : V(J[i][0], J[i][1], ZU + 1.9)), telYon = () => (fisler ? V(1, 0, 0) : V(0, 0, 1));
  return { grup, oynar: { kadran: kd }, yaz: yazEkran, kademe, kadranAci: aci, kadranAyar: (a) => { kd.rotation.z = aci[a] ?? 0; }, uclar: { com: { konum: telYeri(2), yon: telYon(), tur: 'tel', renk: '#1a1a1a', cap: 3.3 }, v: { konum: telYeri(1), yon: telYon(), tur: 'tel', renk: '#d3202a', cap: 3.3 }, kadran: { konum: V(DX, DY, ZU + 10), yon: V(0, 0, -1), tur: 'kadran' }, ekran: { konum: V(LX, LY, ZU), yon: V(0, 0, -1), tur: 'bilgi' } } };
}
