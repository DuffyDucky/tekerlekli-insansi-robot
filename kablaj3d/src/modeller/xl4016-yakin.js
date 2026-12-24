import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, cizgi, zar, gKutu, gSil, gTorna, gCek, gKart, sekil, yuvDelik, Topla, dizi, smd, vidaDuz } from './ortak.js';
import { yildizBas, etiket } from './blokA-ortak.js';
import { klemensKur } from './klemens-508.js';

export const bilgi = {
  kimlik: 'xl4016-yakin', ad: 'Gerilim düşürücü (XL4016)', gorev: '12 V’u servoların ya da kartların gerilimine düşürür.', guven: 'satıcı',
  kaynaklar: ['https://robocombo.com/xl4016-8a-dc-dc-step-down-voltaj-regulatoru-2991', 'https://cdn.shopify.com/s/files/1/1509/1638/files/XH-M401_Datasheet.pdf', 'kablaj/kaynak/sira.json aşama 1 (etiket ve boya)'],
  notlar: ['Kartta basılı olan: iki “+”, “OUT”, “Radj”. “IN” fotoğrafta klemensin arkasında kalıyor (tahmin). “−” basılı değil: IN+ / IN− / OUT+ / OUT− yazan küçük etiketler bizim önerimizdir.', '+ vidası trimpot tarafında, − vidası soğutucu tarafında (fotoğraf).', 'Kart 61 x 41 mm (veri sayfası); satıcı 60 x 37 yazıyor. Soğutucu boyu CAD zarfına göre.', 'Kart etiketinin yeri öneri.'],
};
const ALT = -11.75, T = 1.6, U = ALT + T, W = 61, D = 41, KZ = 3.2, MAVI = '#14568f';
export const KART = { A: { yazi: 'A   6 V', serit: '#e2b714' }, B: { yazi: 'B   6 V', serit: '#e2b714' }, CEVRE: { yazi: 'ÇEVRE  5 V', serit: '#2f86d4' } };
function yuz(c) {
  const z = zar(8), b = '#eef3f6'; c.fillStyle = MAVI; c.fillRect(0, 0, W, D); c.fillStyle = 'rgba(80,170,220,.13)'; c.fillRect(8, 14, 15, 22); c.fillRect(38, 12, 15, 24); c.fillRect(24, 26, 12, 13); for (let i = 0; i < 26; i++) { const x = 8 + z() * 45, y = 14 + z() * 25; daire(c, x, y, 0.4, '#2c7ab8'); daire(c, x, y, 0.2, '#0a2341'); }
  for (const x of [3.1, 57.9]) for (const y of [3.1, 37.9]) { daire(c, x, y, 2.9, b); daire(c, x, y, 2.3, '#c3c8cc'); }
  for (const [x, p] of [[7.6, 3], [53.4, 58]]) { cizgi(c, [[x - 1.15, 31.9], [x + 1.15, 31.9]], 0.42, b); cizgi(c, [[x, 30.75], [x, 33.05]], 0.42, b); c.strokeStyle = b; c.lineWidth = 0.18; c.strokeRect(p - 1.3, 30.4, 2.6, 2.6); daire(c, p, 31.7, 0.95, '#cfd3d6'); daire(c, p, 31.7, 0.45, '#8d9296'); }
  yaz(c, 'OUT', 56.2, 14.6, 3, { renk: b, kalin: 500 }); yaz(c, 'IN', 4.4, 14.6, 3, { renk: b, kalin: 500 });
  yaz(c, 'Radj', 39.2, 39.3, 1.9, { renk: b }); cizgi(c, [[37, 31], [47.4, 31], [47.4, 37.4], [37, 37.4]], 0.2, b, true); c.strokeStyle = b; c.lineWidth = 0.2; for (const x of [17.4, 43.6]) { c.beginPath(); c.arc(x, 24.4, 5.5, 0, 7); c.stroke(); }
}
// secenek: kart null | 'A' | 'B' | 'CEVRE'; ayarli: tezgâhta ayarlanmış mı (kart etiketi + trimpotta boya); ucEtiket: klemenslerde IN+ … etiketleri
// Yön: soğutucular arkada (−Z), trimpot önde (+Z): IN solda (−X), OUT sağda (+X), + uçları önde.
export function yap(_T, _y, { kart = null, ayarli = true, ucEtiket = true } = {}) {
  const grup = new THREE.Group(), t = new Topla(), S = M.kalay(), a = mal('#1a1b1e', { metalness: 0.55, roughness: 0.4 }), uclar = {}, oynar = {};
  const k = gKart(W, D, T, { r: 0.8, delik: [-27.4, 27.4].flatMap((x) => [-17.4, 17.4].map((z) => [x, z, 1.6])) }); t.e(k.ust, bir('xlYakinUst', () => new THREE.MeshPhysicalMaterial({ roughness: 0.4, clearcoat: 0.5, clearcoatRoughness: 0.25, map: doku(W, D, yuz, 33) })), 0, ALT, 0).e(k.alt, mal(MAVI, { roughness: 0.4 }), 0, ALT, 0).e(k.yan, mal('#8fa38a'), 0, ALT, 0);
  // iki soğutucu: önü düz levha, kanatlar arkada; önünde vidalı TO-220
  const n = [[-10.2, 0], [10.2, 0], [10.2, 1]]; for (let i = 5; i >= 0; i--) { const q = -9.6 + i * 3.84; n.push([q + 0.6, i === 5 ? 1 : 2.2], [q + 0.4, 14.4], [q - 0.4, 14.4], [q - 0.6, i ? 2.2 : 1]); } n.push([-10.2, 1]);
  for (const x of [-10.6, 10.6]) {
    t.e(gCek(sekil(n.filter((p, i) => !i || p[0] !== n[i - 1][0] || p[1] !== n[i - 1][1])), 21, 0).rotateX(-PI / 2), a, x, U + 0.4, -5.4); const o = x + 1, z = -5.4;
    t.e(gKutu(12.6, 15, 0.3), mal('#dfe3e6', { roughness: 0.5 }), o, U + 13, z + 0.16); t.e(gKutu(10, 8.6, 4.4, 0.2, 1), M.cip(), o, U + 8.6, z + 2.6); t.e(gCek((() => { const s = sekil([[-5, 0], [5, 0], [5, 6], [-5, 6]]); s.holes.push(yuvDelik(0, 3.2, 1.8)); return s; })(), 1.25), S, o, U + 12.8, z + 0.4);
    t.e(gTorna([[0, 0], [3.6, 0], [3.6, 0.6], [2.2, 0.8], [2.2, 1.8], [0, 1.8]], 'z', 24, { kes: 40 }), mal('#ecebe4', { roughness: 0.6 }), o, U + 16, z + 1.6); yildizBas(t, 2.4, 1.5, o, U + 16, z + 3.3, PI / 2, 0.5); for (let i = -2; i <= 2; i++) t.e(gKutu(0.7, 4.4, 0.5), S, o + i * 1.7, U + 2.2, z + 2.6 + (i % 2 ? 1.2 : 0));
  }
  { const b = new THREE.Group(), q = new Topla(); q.e(gTorna([[4.6, -3.1], [8.2, -3.1], [8.2, 3.1], [4.6, 3.1], [4.6, -3.1]], 'x', 36), M.siyah()); q.bitir(b, 'xl4016-yakin'); const o = new THREE.CatmullRomCurve3([V(-3.7, 8.4, 0), V(-3.3, 8.8, 0), V(3.3, 8.8, 0), V(3.7, 8.4, 0), V(3.7, 4.4, 0), V(3.3, 4, 0), V(-3.3, 4, 0), V(-3.7, 4.4, 0)], true, 'catmullrom', 0.2); b.add(dizi(new THREE.TubeGeometry(o, 16, 0.5, 5, true), mal('#c47a4a', { metalness: 0.75, roughness: 0.34 }), [...Array(17)].map((_, i) => [0, 0, 0, (i - 8) * 0.31, 0, 0]), 'xl4016-yakin')); b.position.set(-0.6, U + 9.2, 8); b.rotation.y = -0.5; grup.add(b); }
  const kf = bir('xlYakinKond', () => new THREE.MeshPhysicalMaterial({ roughness: 0.32, clearcoat: 0.6, map: doku(31.4, 16, (c) => { c.fillStyle = '#121317'; c.fillRect(0, 0, 31.4, 16); c.fillStyle = '#c4c8cc'; c.fillRect(13, 0, 3.4, 16); for (const x of [5, 24]) { yaz(c, 'VENT  -40+105°C', x, 8, 2, { renk: '#dfe3e6', don: PI / 2 }); yaz(c, 'ZH', x + 3, 8, 2.6, { renk: '#c6cbd0', don: PI / 2 }); } }, 20) }));
  for (const [x, z, d] of [[-13.1, 3.9, 0.4], [13.1, 3.9, 2.6]]) { t.e(gTorna([[0, 0], [4.7, 0], [5, 0.5], [5, 1], [4.75, 1.4], [5, 1.8], [5, 16.6], [4.9, 17.4], [4.3, 17.9], [4, 17.6], [0, 17.6]], 'y', 32, { kes: 70 }), M.siyah(), x, U, z); t.e(gSil(5.02, 5.02, 14.7, 'y', 32), kf, x, U + 9.2, z, 0, d); t.e(gSil(4, 4, 0.1, 'y', 28), mal('#c9ccd0', { metalness: 1, roughness: 0.36 }), x, U + 17.62, z); for (const w of [0, PI / 2]) t.e(gKutu(6, 0.06, 0.3), mal('#777c81', { metalness: 1, roughness: 0.5 }), x, U + 17.69, z, 0, w + d); }
  const ayarI = klemensKur(grup, uclar, oynar, { adlar: ['IN-', 'IN+'], renk: 'mavi', yer: { x: -25.6, y: U, z: KZ, ry: -PI / 2 } }), ayarO = klemensKur(grup, uclar, oynar, { adlar: ['OUT+', 'OUT-'], renk: 'mavi', yer: { x: 25.6, y: U, z: KZ, ry: PI / 2 } });
  // trimpot (Radj): vidası ayrı döner
  t.e(gKutu(9.5, 9.8, 4.8, 0.3, 1), fiz('#2a6cc0', { roughness: 0.4 }), 11.7, U + 5.1, 13.7); const av = vidaDuz(1.2, 1.5), ap = V(8.4, U + 11.2, 13.7); av.position.copy(ap); av.traverse((o) => { if (o.isMesh) o.material = mal('#d9ab4a', { metalness: 1, roughness: 0.34, vertexColors: true }); }); grup.add(av); oynar.ayar = av; const a0 = av.rotation.y = 0.5; uclar.ayar = { konum: ap.clone(), yon: V(0, -1, 0), tur: 'vida' };
  const yz = new THREE.Mesh(new THREE.PlaneGeometry(6.5, 4), bir('xlTrim', () => new THREE.MeshStandardMaterial({ roughness: 0.45, transparent: true, map: doku(6.5, 4, (c) => { yaz(c, 'W103', 3.25, 1.3, 1.6, { renk: '#d8e2ee' }); yaz(c, '3296', 3.25, 3, 1.4, { renk: '#d8e2ee' }); }, 30) }))); yz.position.set(12.4, U + 5.4, 16.13); yz.userData.yaprak = true; yz.name = 'trimpot-yazi'; grup.add(yz);
  t.e(gKutu(4.2, 2.2, 2.6, 0.2, 1), M.cip(), -17.4, U + 1.3, 13.2); for (const s of [-1, 1]) t.e(gKutu(1.2, 0.3, 1.5), S, -17.4 + s * 2.5, U + 0.2, 13.2); for (const [x, z] of [[-11.8, 13], [-19.8, 9.6], [18.6, 11.6], [18.6, 15.4], [-8, 17.6]]) smd(t, x, U, z, 0, 1.25, 2, 0.6, x > 0 ? M.siyah() : mal('#c9a77a', { roughness: 0.5 }));
  t.bitir(grup, 'xl4016-yakin');
  // klemens uç etiketleri: telin geldiği yandan okunur, eğik yüzün üstünde
  const ue = new THREE.Group(); ue.name = 'ucEtiket'; for (const [ad, x, z] of [['IN-', -1, -2.54], ['IN+', -1, 2.54], ['OUT+', 1, 2.54], ['OUT-', 1, -2.54]]) { const w = etiket(ad.replace('-', '−'), 4.6, 2.9, ad.length > 3 ? 2 : 2.3, { renk: ad.endsWith('+') ? '#c0181d' : '#16181a', px: 60 }), g = new THREE.Group(), eg = Math.atan2(1.4, 3.4); w.rotation.x = -eg; w.position.set(0, 8.25, 3.36); g.add(w); g.rotation.y = x * PI / 2; g.position.set(x * 25.6, U, KZ + z); ue.add(g); } ue.visible = ucEtiket; grup.add(ue); oynar.ucEtiket = ue;
  // kart etiketi (kanatların üstünde) ve ayar mührü
  const ke = new THREE.Group(); ke.name = 'kartEtiketi'; if (KART[kart]) { const w = etiket(KART[kart].yazi, 36, 11, kart === 'CEVRE' ? 6 : 7, { serit: KART[kart].serit, px: 22 }); w.rotation.x = -PI / 2; w.position.set(0, U + 21.46, -13); ke.add(w); } grup.add(ke); oynar.etiket = ke;
  const by = new THREE.Group(), bq = new Topla(); bq.e(gTorna([[0, 0], [1.5, 0], [1.6, 0.25], [1.1, 0.6], [0, 0.72]], 'y', 18, { kes: 60 }), fiz('#d33a2c', { roughness: 0.25, clearcoat: 0.8 }), 0.35, 0, 0.2); bq.bitir(by, 'boya'); by.position.copy(ap).y -= 0.35; grup.add(by); oynar.boya = by; ke.visible = by.visible = ayarli;
  return { grup, uclar, oynar, klemensAyar: (ad, q, tur) => (ad.startsWith('IN') ? ayarI : ayarO)(ad, q, tur), /** trimpotu tur kadar döndürür */ ayarCevir: (tur) => { av.rotation.y = a0 - tur * 2 * PI; } };
}
