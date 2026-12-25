import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, cizgi, gKutu, gKart, gBacak, gBaslik, gPin, Topla } from './ortak.js';
import { klemensKur } from './klemens-508.js';
import { smdYazi, gLehimAz } from './blokB-ortak.js';

export const bilgi = {
  kimlik: 'pc817-modulu', ad: 'PC817 modülü (2 kanal)', gorev: '12 V’un var olup olmadığını ESP32’ye güvenle söyler.', guven: 'satıcı',
  kaynaklar: ['https://robotistan.tsoftcdn.com/pc817-2-kanal-optokuplor-izolasyon-modulu-56135-14-B.jpg', 'https://www.direnc.net/pc817-2-kanal-optokuplor-izolasyon-icin-modul', 'https://www.codrey.com/electronics/dual-pc817-optocoupler-module/ (şema)'],
  notlar: ['Çıkışta VCC ucu yok: V1 besleme değil, çıkış sinyalidir.', 'İki sarı jumper takılı kalır: çıkış G ucunu giriş G ucuna bağlar.', 'Gövde yüksekliği ve küçük parçaların yeri fotoğraftan (± 1 mm).'],
};
const W = 38, D = 29, T = 1.6, ALT = -5.8, U = ALT + T, X = (x) => x - W / 2, Z = (z) => z - D / 2, ZK = [9.4, 19.6], ZC = [8.7, 17.6];      // ZK: iki klemensin merkezi, ZC: iki kanalın yonga merkezi (sol üst köşeden)
function yuz(c) {
  const b = '#f1f5f0', y = '#127a3a'; c.fillStyle = y; c.fillRect(0, 0, W, D); c.strokeStyle = 'rgba(30,110,50,.9)'; c.lineWidth = 0.7; for (const z of ZC) for (const [a, q] of [[-1.2, 0], [1.2, 1.2]]) { c.beginPath(); c.moveTo(9, z + a); c.lineTo(30, z + q); c.stroke(); }
  for (const x of [3, 35]) for (const z of [3, 26]) { daire(c, x, z, 2.7, b); daire(c, x, z, 2.05, '#c8ccc6'); }
  yaz(c, '817 Module', 19, 2.6, 2.1, { renk: b, font: 'Consolas, monospace', kalin: 700 }); yaz(c, '2 Channel Isolation', 19, 26.6, 2.1, { renk: b, font: 'Consolas, monospace', kalin: 700 });
  ZK.forEach((z, k) => { for (const [s, x, a] of [['IN' + (k + 1), 1.25, z - 2.54], ['G', 1.25, z + 2.54], ['V' + (k + 1), 36.75, z - 2.54], ['G', 36.75, z + 2.54]]) yaz(c, s, x, a, 1.75, { renk: b, don: x < 9 ? -PI / 2 : PI / 2, kalin: 700 }); });
  c.strokeStyle = b; c.lineWidth = 0.16; for (const z of ZC) { c.strokeRect(13.2, z - 3.2, 4.8, 6.4); for (const [x, a, w, h] of [[20.7, z - 2, 4.8, 2.4], [20.7, z + 1.7, 4.8, 2.4], [25.4, z - 3.4, 2.4, 4.6]]) c.strokeRect(x - w / 2 + 0.6, a - h / 2, w, h); }
}
// Yazılar önden (+Z) düz okunur: girişler solda (−X), çıkışlar sağda (+X); yukarıdan aşağı IN1 G IN2 G ve V1 G V2 G.
export function yap(_T, _y, { jumper = [true, true], led = [false, false] } = {}) {
  const grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.kalay(), ayar = {};
  const k = gKart(W, D, T, { r: 0.5, delik: [3, 35].flatMap((x) => [3, 26].map((z) => [X(x), Z(z), 1.5])) }), lak = { roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25 }; t.e(k.ust, bir('pc817Ust', () => new THREE.MeshPhysicalMaterial({ map: doku(W, D, yuz, 48), ...lak })), 0, ALT, 0).e(k.alt, fiz('#127a3a', lak), 0, ALT, 0).e(k.yan, mal('#9fae93', { roughness: 0.8 }), 0, ALT, 0);
  ZK.forEach((z, q) => { const n = q + 1, a = klemensKur(grup, uclar, oynar, { adlar: ['IN' + n, 'G.IN' + n], renk: '#6f9f5c', yer: { x: X(6.6), y: U, z: Z(z), ry: -PI / 2 } }), b = klemensKur(grup, uclar, oynar, { adlar: ['G.V' + n, 'V' + n], renk: '#6f9f5c', yer: { x: X(31.4), y: U, z: Z(z), ry: PI / 2 } }); for (const [ad, f] of [['IN' + n, a], ['G.IN' + n, a], ['V' + n, b], ['G.V' + n, b]]) { ayar[ad] = f; uclar[ad].yazi = ad.startsWith('G') ? 'G' : ad; uclar[ad].grup = ad.replace('G.', ''); } });
  const cy = bir('pc817Cip', () => new THREE.MeshStandardMaterial({ roughness: 0.7, map: doku(4.6, 6.4, (c) => { c.fillStyle = '#1b1c1e'; c.fillRect(0, 0, 4.6, 6.4); for (const [s, y] of [['PC', 1.7], ['817C', 3.2]]) yaz(c, s, 2.3, y, 1.5, { renk: '#b9bdc0', kalin: 600 }); daire(c, 0.7, 5.7, 0.3, '#b9bdc0'); }, 60) })), sari = fiz('#f2c40f', { roughness: 0.4, clearcoat: 0.2 }), lamba = [];
  ZC.forEach((z, q) => {
    const x = X(15.6), zz = Z(z); t.e(gKutu(4.6, 3.4, 6.4, 0.25, 1), M.cip(), x, U + 2, zz).e(gKutu(4, 0.02, 5.6), cy, x, U + 3.72, zz); for (const s of [-1, 1]) for (const a of [-1.27, 1.27]) t.e(gBacak(2.2, 1.6, 1.1, 0.25), S, x + s * 2.2, U, zz + a, 0, s * PI / 2);
    smdYazi(t, '302', X(21.2), U, Z(z + 1.7), PI / 2, 1.3, 2.4); smdYazi(t, '302', X(21.2), U, Z(z - 2), PI / 2, 1.3, 2.4);
    // giriş ışığı: 12 V gelince kırmızı yanar
    const m = new THREE.MeshStandardMaterial({ color: '#e9e4df', roughness: 0.2, emissive: '#ff2015', emissiveIntensity: 0 }), l = new THREE.Mesh(gKutu(1.7, 0.9, 1.4, 0.2, 1), m), zl = z + 4.2; l.position.set(X(20.9), U + 0.5, Z(zl)); l.name = 'led:' + (q + 1); l.castShadow = true; grup.add(l); lamba.push(m); for (const s of [-1, 1]) t.e(gKutu(0.6, 0.6, 1.5, 0.1, 1), S, X(20.9) + s * 1.15, U + 0.3, Z(zl)); uclar['led:' + (q + 1)] = { konum: V(X(20.9), U + 1, Z(zl)), yon: V(0, -1, 0), tur: 'bilgi' };
    // jumper: iki pinli siyah başlık + sarı kapak
    const jx = X(25.2), jz = [z - 1.27, z + 1.27].map(Z); for (const a of jz) t.e(gBaslik(), M.siyah(), jx, U, a).e(gPin(8), M.altin(), jx, U, a); const j = new THREE.Group(), w = new Topla(); w.e(gKutu(2.5, 5.6, 5, 0.25, 1), sari, 0, 2.8, 0).e(gKutu(1.3, 1.6, 4.2, 0.2, 1), sari, 0, 6.2, 0).e(gKutu(0.5, 1.4, 3.6), M.kalay(), 0, 6.5, 0); w.bitir(j, 'jumper'); j.position.set(jx, U + 2.55, (jz[0] + jz[1]) / 2); j.visible = !!jumper[q]; grup.add(j); oynar['jumper:' + (q + 1)] = j; uclar['jumper:' + (q + 1)] = { konum: V(jx, U + 9, Z(z)), yon: V(0, -1, 0), tur: 'jumper' };
  });
  for (const z of ZK) for (const x of [6.6, 31.4]) for (const s of [-1, 1]) t.e(gLehimAz(1, 1.2), M.lehim(), X(x), ALT, Z(z + s * 2.54), PI);
  t.bitir(grup, 'pc817-modulu'); const ledYak = (n, v) => { lamba[n - 1].emissiveIntensity = v ? 1 : 0; lamba[n - 1].color.set(v ? '#c01008' : '#e9e4df'); }; led.forEach((v, i) => ledYak(i + 1, v));
  return { grup, uclar, oynar, klemensAyar: (ad, q, tur) => ayar[ad](ad, q, tur), /** giriş ışığı: kanal 1 | 2 */ led: ledYak };
}
