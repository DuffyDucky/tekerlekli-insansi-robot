import { THREE, V, PI, bir, mal, M, doku, yaz, gCek, gSil, gTorna, gKutu, gBoru, Topla } from './ortak.js';

export const bilgi = { kimlik: 'isitabancasi', ad: 'Isı tabancası', gorev: 'Sıcak havayla makaronu büzer.', guven: 'tahmin', kaynaklar: ['referans/parcalar.md § 6'], notlar: ['Kayıtta alet ürünü yok; yaygın sıcak hava tabancası. Renk ve düğme yeri örnek.'] };
// Uç (0,0,0) = hava ağzının `ara` mm önü, hava −Y'ye üfler; gövde +Y'ye uzar, sap +X'te. isi(k): ağız içi kızarır.
// secenek: olcek 1 = gerçek boy (260 x 210), ara = ağzın önünde bırakılan boşluk.
export function yap(_T, _y, { olcek = 1, ara = 0 } = {}) {
  const kok = new THREE.Group(), grup = new THREE.Group(), t = new Topla(), g = mal('#0f8f93', { roughness: 0.42 }), s = mal('#1c1d1f', { roughness: 0.75 }), c = mal('#c3c6c8', { metalness: 1, roughness: 0.32 });
  const kor = new THREE.MeshStandardMaterial({ color: '#5a4a40', roughness: 0.8, metalness: 0.4, emissive: '#ff5a18', emissiveIntensity: 0 });
  // çelik ağız: dış ve iç yüzü ayrı; ısıyla hafif sararmış uç
  t.e(gTorna([[16.2, 60], [16.2, 0.6], [16.9, 0], [17.5, 0.6], [17.5, 46], [21, 52], [21, 66]], 'y', 56, { kes: 30 }), c); t.e(gTorna([[17.53, 0.8], [17.53, 9]], 'y', 56), mal('#a08a6a', { metalness: 1, roughness: 0.36 }));
  const iz = new Topla(); iz.e(gSil(16, 16, 0.6, 'y', 32), kor, 0, 30, 0); for (const r of [5, 10, 14.6]) iz.e(new THREE.TorusGeometry(r, 0.7, 8, 40).rotateX(PI / 2), kor, 0, 24, 0); for (let i = 0; i < 6; i++) iz.e(gKutu(0.8, 3, 30), kor, 0, 24, 0, 0, i * PI / 6); iz.bitir(grup, 'isi');
  t.e(gTorna([[21, 62], [27, 62], [29, 63], [30, 66], [30, 82], [29, 84], [27, 84]], 'y', 56), s); for (let i = 0; i < 24; i++) t.e(gKutu(1.6, 12, 1.4, 0.3, 1).translate(0, 74, 30).rotateY(i * PI / 12), s);
  // motor gövdesi (yandan hafif basık) + arka havalandırma
  t.e(gTorna([[29, 83], [32, 88], [36.5, 100], [38, 118], [38, 176], [36, 190], [31, 199], [26, 202], [25, 200]], 'y', 64, { kes: 40 }).scale(1, 1, 0.92), g); t.e(gTorna([[25.2, 200.6], [0, 200.6]], 'y', 48).scale(1, 1, 0.92), s); for (let i = -4; i <= 4; i++) t.e(gKutu(2 * Math.sqrt(24 * 24 - i * i * 27), 2, 2.6, 0.5, 1), g, 0, 201, i * 4.8);
  t.e(gTorna([[38.05, 126], [38.5, 127], [38.5, 131], [38.05, 132]], 'y', 64).scale(1, 1, 0.92), s);
  for (const u of [-1, 1]) for (let i = 0; i < 6; i++) t.e(gKutu(16, 2.2, 1, 0.5, 1), M.ic(), -15, 146 + i * 5, u * 32.6, 0, u * -0.4, 0, 1);
  // sap: gövdeden +X'e, hafif geriye yatık
  const p = new THREE.Shape(); p.moveTo(24, 118); p.bezierCurveTo(42, 119, 50, 126, 62, 130); p.bezierCurveTo(90, 136, 120, 137, 150, 141); p.bezierCurveTo(158, 142, 162, 146, 161.5, 152); p.lineTo(158.5, 176); p.bezierCurveTo(157.5, 183, 152, 186, 145, 185); p.bezierCurveTo(118, 181, 90, 183, 66, 180); p.bezierCurveTo(48, 180, 40, 188, 22, 190); p.closePath(); t.e(gCek(p, 38, 9, 6, 16), g, 0, 0, -19);
  const q = new THREE.Shape(); q.moveTo(80, 176); q.bezierCurveTo(102, 177, 126, 177, 142, 179.6); q.lineTo(141, 187); q.bezierCurveTo(118, 184, 96, 185.4, 80, 184); q.closePath(); t.e(gCek(q, 26, 2.5, 3, 12), s, 0, 0, -13);
  // tetik ve kademe düğmesi
  const r = new THREE.Shape(); r.moveTo(60, 134); r.bezierCurveTo(63, 122, 70, 121, 75, 124); r.bezierCurveTo(82, 128, 86, 130, 88, 138); r.closePath(); t.e(gCek(r, 15, 2, 3, 12), s, 0, 0, -7.5); t.e(gKutu(12, 7, 1.6, 0.6, 2), s, 112, 160, 19); for (const x of [109, 115]) t.e(gKutu(1.1, 5, 0.6), mal('#d8dadb'), x, 160, 19.8);
  t.e(new THREE.PlaneGeometry(52, 17, 1, 14).rotateZ(PI / 2), bir('tabancaYazi', () => new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.5, map: doku(52, 17, (x) => { yaz(x, '2000 W', 26, 6, 9, { renk: '#f2f5f5', kalin: 700 }); yaz(x, 'I 350 °C   II 550 °C', 26, 13.4, 4, { renk: '#f2f5f5' }); }, 14) })), 9, 154, 0);
  const son = [...t.k.values()].at(-1)[0], P = son.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.sqrt(1 - (P.getX(i) / 38) ** 2) * 34.96 + 0.12); // yazı silindire yatsın
  t.e(gTorna([[8, 0], [8, 4], [6, 6], [5.4, 12], [4.6, 20], [3.6, 21]], 'x', 24), s, 158, 160, 0); t.e(gBoru([[176, 160, 0], [186, 160, 0], [198, 156, 2], [208, 146, 4]], 3.4, 30, 14), s); t.bitir(grup, 'isitabancasi'); grup.scale.setScalar(olcek); grup.position.y = ara; kok.add(grup);
  return { grup: kok, oynar: {}, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'alet' }, kablo: { konum: V(208 * olcek, 146 * olcek + ara, 4 * olcek), yon: V(0.7, -0.7, 0), tur: 'tel' } }, isi: (k) => { kor.emissiveIntensity = k * 1.4; } };
}
