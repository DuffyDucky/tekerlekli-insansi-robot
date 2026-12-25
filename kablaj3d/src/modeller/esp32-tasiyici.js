import { THREE, V, PI, bir, mal, M, doku, daire, zar, gKutu, gSil, gCek, sekil, dikDelik, gBoru, gPin, gLehim, gKart, gBaslik, Topla, dizi, direnc } from './ortak.js';
import { levha, bantYazi } from './blokB-ortak.js';
import { yap as espYap, SOL_B, SAG_B, pinYeri } from './esp32.js';

export const bilgi = {
  kimlik: 'esp32-tasiyici', ad: 'ESP32 ve taşıyıcı kartı', gorev: 'Robotun hareket beyni: motorlara komut verir, enkoderleri sayar.', guven: 'tahmin',
  kaynaklar: ['https://robocombo.com/esp32-wi-fi-bluetooth-gelistirme-karti', 'https://www.direnc.net/6x13-delikli-plaket', 'planlama/adim3/kablolar.json (N02, 1 kΩ)'],
  notlar: ['ÖNERİ, kayıtta yok: tellerin takıldığı iki erkek pin sırası (başlığa paralel, 3 delik dışarıda) ve alttaki lehim köprüleri.', 'ÖNERİ: 1 kΩ direnç A hattında, RX2 pini ile başlık arasında dik durur. Kayıt yalnız “pine yakın” diyor.', 'Pertinaksta yazı yoktur; pin adı ESP32’nin kendi yazısından okunur.', '3V3 ve GND için birden çok tel gelir; ortak pin sırası burada çizilmedi.', 'Karton rengi satıcı fotoğrafından, 70 x 50 ölçü CAD’den.'],
};
// Adlar motor sözleşmesiyle aynı: "sağ" = 3V3 sütunu (−Z), "sol" = VIN sütunu (+Z).
export const SAG = [...SOL_B].reverse(), SOL = [...SAG_B].reverse();
const ALT = -7.5, T = 1.6, UST = ALT + T, BAS = 8.5, PZ = 20.32, KX = 0.5;                                  // KX: ESP32 CAD'de taşıyıcıya göre 0,5 mm kaçık
const ADIM = 2.54;

export function yap(_T, _y, { esp = true, direncli = true, gnd5 = false, usbYazi = false } = {}) {
  const grup = new THREE.Group(), uclar = {}, t = new Topla(), S = M.kalay(), L = M.lehim(), P = M.siyah();
  const px0 = pinYeri(0, true)[0] + KX, delX = []; for (let x = px0 - 25 * ADIM; x < 32.6; x += ADIM) if (x > -32.6) delX.push(x); const delZ = []; for (let j = -9; j <= 9; j++) delZ.push(j * ADIM);
  const kose = [-32.45, 32.45].flatMap((x) => [-22.45, 22.45].map((z) => [x, z, 1.6])), bos = (x, z) => kose.every(([a, b]) => Math.hypot(a - x, b - z) > 2.9);
  const z0 = zar(5), kon = [[-35, -25], [35, -25]]; for (let i = 0; i <= 26; i++) kon.push([35 - (z0() * 0.22), -25 + i * 50 / 26]); kon.push([-35, 25]);          // +X kenarı testereyle kesik
  const k = gKart(70, 50, T, { kontur: kon, delik: kose }), lif = (c) => { const r = zar(3); c.fillStyle = '#b05c26'; c.fillRect(0, 0, 70, 50); for (let i = 0; i < 1500; i++) { c.strokeStyle = r() > 0.5 ? 'rgba(255,200,150,.07)' : 'rgba(90,35,10,.07)'; c.lineWidth = 0.08 + r() * 0.15; const x = r() * 70, y = r() * 50, l = 1 + r() * 5, d = r() > 0.5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (d ? l : 0), y + (d ? 0 : l)); c.stroke(); } };
  const D = { roughness: 0.62 }; t.e(k.ust, bir('perUst', () => new THREE.MeshStandardMaterial({ ...D, map: doku(70, 50, (c) => { lif(c); for (const x of delX) for (const z of delZ) if (bos(x, z)) { daire(c, x + 35, z + 25, 0.62, '#c97d45'); daire(c, x + 35, z + 25, 0.5, '#2a1206'); } }, 29) })), 0, ALT, 0);
  t.e(k.alt, bir('perAlt', () => new THREE.MeshStandardMaterial({ ...D, map: doku(70, 50, (c) => { lif(c); for (const x of delX) for (const z of delZ) if (bos(x, z)) { daire(c, 35 - x, z + 25, 1.0, '#d9a08c'); daire(c, 35 - x, z + 25, 0.5, '#2a1206'); } }, 29) })), 0, ALT, 0); t.e(k.yan, mal('#e3b98a', { roughness: 0.85 }), 0, ALT, 0);

  const bas = [], pin = [], leh = [], kop = [], ic = [];
  for (const s of [-1, 1]) {
    const b = sekil([[-19.05, -1.25], [19.05, -1.25], [19.05, 1.25], [-19.05, 1.25]]); for (let i = 0; i < 15; i++) b.holes.push(dikDelik((i - 7) * ADIM, 0, 1.1, 1.1));
    t.e(gCek(b, BAS, 0.12, 1).rotateX(-PI / 2), P, pinYeri(7, true)[0] + KX, UST, s * 12.7);
    (s < 0 ? SOL_B : SAG_B).forEach((ad, i) => {
      const x = pinYeri(i, true)[0] + KX, z = s * PZ, dir = direncli && ad === 'RX2'; bas.push([x, UST, z]); pin.push([x, UST - 3.2, z]); leh.push([x, ALT, z, PI, 0, 0], [x, ALT, s * 12.7, PI, 0, 0]); ic.push([x, UST + BAS - 1.6, s * 12.7]);
      if (dir) { kop.push([x, ALT - 0.25, s * 19.05, 0, 0, 0, [1, 1, 0.34]], [x, ALT - 0.25, s * 13.97, 0, 0, 0, [1, 1, 0.34]]); leh.push([x, ALT, s * 17.78, PI, 0, 0], [x, ALT, s * 15.24, PI, 0, 0]); } else kop.push([x, ALT - 0.25, s * 16.51]);
      uclar[ad === 'GND' ? (s < 0 ? 'GND.sag' : 'GND.sol') : ad] = { konum: V(x, UST + 2.5, z), yon: V(0, -1, 0), tur: 'pin' };
      uclar['yuva:' + (ad === 'GND' ? (s < 0 ? 'GND.sag' : 'GND.sol') : ad)] = { konum: V(x, UST + BAS - 0.6, s * 12.7), yon: V(0, -1, 0), tur: 'yuva' };   // ESP32'nin girdiği delik (direncin öbür ucu)
      if (dir) {                                                                                            // dik duran 1 kΩ: gövde dış delikte, üst bacak kıvrılıp iç deliğe iner
        const y = UST + 4.2; direnc(t, x, y, s * 17.78); t.e(gSil(0.3, 0.3, 4, 'y', 10), S, x, UST - 1, s * 17.78);
        t.e(gBoru([[x, y + 3, s * 17.78], [x, y + 3.9, s * 17.78], [x, y + 4.6, s * 17.3], [x, y + 4.75, s * 16.5], [x, y + 4.5, s * 15.7], [x, y + 3.6, s * 15.26], [x, y + 1, s * 15.24], [x, UST - 2.4, s * 15.24]], 0.3, 40, 8), S);
        uclar['direnc'] = { konum: V(x, y, s * 17.78), yon: V(0, -1, 0), tur: 'bilgi' };
      }
    });
  }
  // ders 7 ekleri (varsayılan kapalı). GND.5: ek pinlerin (GND.4, x 27,9) yanında, aynı görünüş ve köprü. usbYazi: ESP32'nin hangi yöne bakacağı
  if (gnd5) { const x = 30.44, z = -PZ; t.e(gKutu(2.4, 2.5, 2.4, 0.2, 1), mal('#1b1c1f', { roughness: 0.55 }), x, UST + 1.25, z).e(gKutu(0.64, 6.2, 0.64), mal('#d9b45a', { metalness: 1, roughness: 0.3 }), x, UST + 2.5 + 1.1, z).e(gKutu(5.1, 0.5, 0.9), L, x - 1.3, ALT - 0.4, z).e(gLehim(0.95, 1), L, x, ALT, z, PI); uclar['GND.5'] = { konum: V(x, UST + 2.5, z), yon: V(0, -1, 0), tur: 'pin', yazi: 'GND' }; const e = levha('gnd5', 7, 3.2, (c) => bantYazi(c, 'GND', 3.5, 1.6, 7, 3.2, 2.4), 40); e.rotation.x = -PI / 2; e.position.set(30.9, UST + 0.03, z + 3.2); grup.add(e); }
  if (usbYazi) { const e = levha('usbYazi', 13, 6, (c) => { bantYazi(c, '', 6.5, 3, 13, 6, 4); bantYazi(c, 'USB', 4.8, 3, 9, 5, 3.9); c.fillStyle = '#b3171c'; c.beginPath(); c.moveTo(9.4, 1.4); c.lineTo(12.2, 3); c.lineTo(9.4, 4.6); c.fill(); }, 40); e.rotation.x = -PI / 2; e.position.set(27.4, UST + 0.03, 0); grup.add(e); uclar['yazi:USB'] = { konum: V(27.4, UST, 0), yon: V(0, -1, 0), tur: 'bilgi', yazi: 'USB' }; }
  t.bitir(grup, 'tasiyici'); grup.add(dizi(gBaslik(), P, bas, 'pin-sirasi'), dizi(gPin(11.7), M.altin(), pin, 'pin'), dizi(gLehim(0.95, 1), L, leh, 'lehim'), dizi(gKutu(1, 0.5, 7.6, 0.2, 1), L, kop, 'kopru'));
  if (!esp) grup.add(dizi(gKutu(0.8, 0.1, 0.25), M.altin(), ic, 'kontak'));
  if (esp) { const e = espYap(); e.grup.position.set(KX, UST + BAS + 2.5, 0); grup.add(e.grup); uclar.usb = { konum: e.uclar.usb.konum.clone().add(e.grup.position), yon: V(-1, 0, 0), tur: 'soket' }; }
  uclar['yuva:esp'] = { konum: V(KX, UST + BAS + 2.5, 0), yon: V(0, -1, 0), tur: 'yuva' };       // ESP32 grubunun oturduğu yer
  return { grup, uclar, oynar: {} };
}
