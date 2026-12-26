// Kaynak: kablaj3d/src/modeller/jgb37.js (22.12.2026 kopyası). Değişiklik: mil ayrı grupta (oynar.mil; teker ve kaplinle döner), düz yüzü −Y tarafında.
import { THREE, V, PI, bir, mal, fiz, M, doku, yaz, daire, cizgi, gKutu, gSil, gTorna, gCek, sekil, yuvDelik, gSerit, gLehim, benek, tekrar, Topla, dizi, basYildiz, smd } from './ortak.js';

export const bilgi = {
  kimlik: 'jgb37', ad: 'Tekerlek motoru (JGB37-520)', gorev: 'Arka sağ tekerleği çevirir; arkasındaki kart dönüşü sayar.', guven: 'satıcı',
  kaynaklar: ['https://www.direnc.net/jgb37-520-12v-60rpm-enkoderli-motor', 'https://pdf.direnc.net/upload/jgb37-520-datasheet.pdf', 'https://imaker.vn/dong-co-dc-servo-jgb37-520-12v-333-rpm'],
  notlar: ['Tahmin: mıknatıs diskinin ölçüsü, kart ile motor arası boşluk, karttaki küçük parçaların yeri, yuvanın çentikleri.', 'Kart yazıları (M1 GND C2 C1 VCC M2) başka satıcının aynı tip kartından. Kart rengi satıcıya göre yeşil / siyah / kırmızı olabilir.', 'Gövdede etiket yok: Direnc.net fotoğrafında görünmüyor.', 'Enkoder kartının mile göre açısı CAD yerleşiminden (yuva +Z), gerçekte farklı dönük gelebilir.'],
};
// Mil +X, enkoder −X, yuva +Z'ye açık. Grup merkezi CAD kutusunun merkezi (79 x 37 x 40,5): gövde ekseni y 0, z −1,75; mil 7 mm aşağı kaçık.
const ON = 18.5, RD = ON - 26, MD = RD - 22, KA = MD - 3, KD = KA - 1, DISK = MD - 10;                   // redüktör ön/arka, motor arkası, kart önü/arkası, disk ucu
const PINLER = ['M1', 'GND', 'C2', 'C1', 'VCC', 'M2'];

function kartYuz(c) {                                                                                      // arkadan bakış: x → +Z, y ↓; merkez (16,15; 16,15)
  const R = 16.15, b = '#eef3ef'; c.fillStyle = '#1f7a4d'; c.fillRect(0, 0, 33, 33); c.save(); c.translate(R, R);
  c.fillStyle = 'rgba(90,190,130,.28)'; c.beginPath(); c.arc(0, 0, 15.2, 0.5, 2.4); c.lineTo(-3, 4); c.fill(); c.beginPath(); c.arc(0, 0, 15.2, 3.6, 5.6); c.lineTo(2, -4); c.fill();
  c.strokeStyle = 'rgba(120,205,150,.55)'; c.lineWidth = 0.35; for (const [n] of [[[[9, -5], [5, -9], [0, -13]]], [[[9, 5], [5, 9.5], [0, 13]]], [[[7, -3], [2, -9.2], [-6, -9], [-9, -5]]], [[[7, 3], [3, 9], [-5, 9.5], [-9, 5.5]]], [[[-11, -3], [-12.5, 0], [-11, 3]]]]) { c.beginPath(); n.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); }
  for (const [x, y] of [[-4, -11.5], [-12.7, -4], [-6, 12.4], [4, 11.4], [3.4, -12]]) { daire(c, x, y, 0.45, '#8fbf9f'); daire(c, x, y, 0.2, '#0e2a1c'); }
  PINLER.forEach((a, i) => (i % 5 ? yaz(c, a, 8.2, -5 + i * 2, 1.0, { renk: b, hiza: 'left' }) : yaz(c, a, 6.7, i ? 6.9 : -6.9, 1.5, { renk: b })));   // ortadaki dördü gerçekte de yuvanın altında kalır
  yaz(c, 'D1', -4.6, 14, 1.2, { renk: b }); yaz(c, 'R1', -8.6, -10.9, 1.1, { renk: b }); yaz(c, 'R2', -5.8, -13.1, 1.1, { renk: b }); yaz(c, 'C1', -8.6, 11.2, 1.1, { renk: b }); yaz(c, 'U1', -13.7, -4.4, 1.1, { renk: b, don: -PI / 2 }); yaz(c, 'U2', -13.7, 4.4, 1.1, { renk: b, don: -PI / 2 });
  for (const y of [-13.4, 13.4]) { c.fillStyle = '#c5cac8'; c.beginPath(); c.ellipse(0, y, 2.2, 1.2, 0, 0, 7); c.fill(); }
  c.strokeStyle = b; c.lineWidth = 0.18; c.beginPath(); c.arc(0, 0, 8.1, 0.75, 5.53); c.stroke(); c.restore();
}

export function yap() {
  const grup = new THREE.Group(), g = new THREE.Group(), t = new Topla(), S = M.kalay(), L = M.lehim(); g.position.z = -1.75; grup.add(g);
  const sac = (ad, renk, a, b, ro = 0.36) => bir('sac' + ad, () => new THREE.MeshStandardMaterial({ map: tekrar(benek('sac', '#c6c9c9', 1.6), a, b), color: renk, metalness: 0.88, roughness: ro, roughnessMap: tekrar(benek('sacp', '#f2f2f2', 1.1), a, b) }));
  const red = sac('red', '#d9dcdc', 3, 1), mot = sac('mot', '#e2e5e5', 3, 1, 0.3), yuz = sac('yuz', '#d6d8d9', 0.03, 0.03, 0.4), koyu = mal('#1e1f21', { roughness: 0.7 }), mil = mal('#d0d3d5', { metalness: 1, roughness: 0.24 });

  // redüktör
  t.e(gSil(18.5, 18.5, 24.6, 'x', 72, true), red, ON - 1.4 - 12.3, 0, 0);
  t.e(gTorna([[18.5, ON - 1.42], [18.42, ON - 0.5], [18.1, ON - 0.1], [17.8, ON]], 'x', 72, { kes: 60 }), yuz); t.e(gTorna([[16.4, RD + 0.7], [17.7, RD + 0.7], [17.8, RD], [18.4, RD], [18.62, RD + 0.25], [18.62, RD + 0.9], [18.5, RD + 1.1]], 'x', 72), yuz);
  const o = new THREE.Shape(); o.absarc(0, 0, 17.85, 0, 2 * PI); const Rh = 12.8, rg = 7.6, d = 7, yk = (Rh * Rh - rg * rg + d * d) / (2 * d), xk = Math.sqrt(Rh * Rh - yk * yk);
  for (let i = 0; i < 6; i++) o.holes.push(yuvDelik(Math.cos(i * PI / 3) * 15.5, Math.sin(i * PI / 3) * 15.5, 1.3));
  const on = new THREE.Group(); const M3 = [30, 150, 270].map((a) => [Math.cos(a * PI / 180) * 15.5, Math.sin(a * PI / 180) * 15.5]); M3.forEach(([x, y]) => o.holes.push(yuvDelik(x, y, 2.05)));
  const h = new THREE.Path(); h.absarc(0, 0, Rh, Math.atan2(yk, xk), Math.atan2(yk, -xk), true); h.absarc(0, d, rg, Math.atan2(yk - d, -xk), Math.atan2(yk - d, xk), false); o.holes.push(h);
  // ön yüz yerel: x sağ, y yukarı (mil yukarı kaçık), z dışarı → dünya: z → +X, y → −Y, x → +Z  (mil aşağıda)
  const tasi = (geo) => geo.applyMatrix4(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0)));
  t.e(tasi(gCek(o, 0.9, 0.12, 2, 40).translate(0, 0, ON - 0.9)), yuz); t.e(gSil(17.8, 17.8, 0.2, 'x', 64), yuz, ON - 0.9, 0, 0);
  for (let i = 0; i < 6; i++) t.e(tasi(gTorna([[1.29, 0], [1.05, 0.12], [1.29, 0.24], [1.05, 0.36], [1.29, 0.48]], 'z', 18).scale(1, 1, 1).translate(Math.cos(i * PI / 3) * 15.5, Math.sin(i * PI / 3) * 15.5, ON - 0.7)), koyu), t.e(tasi(new THREE.CircleGeometry(1.28, 20).translate(Math.cos(i * PI / 3) * 15.5, Math.sin(i * PI / 3) * 15.5, ON - 0.78)), M.ic());
  const v = new Topla(); M3.forEach(([x, y], i) => { basYildiz(v, 1.95, 0.85, x, 0, -y, i * 0.7 + 0.3); }); const vg = new THREE.Group(); v.bitir(vg, 'vida'); vg.children[0].geometry.rotateX(PI / 2).translate(0, 0, ON - 0.82); tasi(vg.children[0].geometry); g.add(vg.children[0]);
  t.e(gTorna([[6, ON - 0.9], [6, ON + 5.6], [5.6, ON + 6], [3.6, ON + 6], [3.4, ON + 5.7], [3.0, ON + 5.7]], 'x', 48), mal('#b9bdc0', { metalness: 1, roughness: 0.34 }), 0, -7, 0);

  // mil: son 12 mm D kesit
  const tm = new Topla(), mg = new THREE.Group(); mg.position.y = -7; mg.rotation.x = PI; tm.e(gSil(3, 3, 9.1, 'x', 36), mil, ON + 4.5, 0, 0); const D = new THREE.Shape(), da = Math.acos(2.5 / 3); D.absarc(0, 0, 3, da, 2 * PI - da, false); D.closePath(); tm.e(gCek(D, 12, 0.5, 2, 24).rotateY(PI / 2).rotateX(PI / 2), mil, ON + 9, 0, 0); tm.bitir(mg, 'mil'); { const y = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.12, 2 * Math.sqrt(9 - 6.25) - 0.1), mal('#6fd39a', { roughness: 0.55, metalness: 0.15 })); y.position.set(ON + 15, 2.53, 0); y.name = 'duz'; mg.add(y); } /* düz yüz seçilsin diye yeşil; gerçek milde renk yok */ g.add(mg);

  // motor gövdesi + siyah arka kapak
  t.e(gSil(17.3, 17.3, 0.7, 'x', 64), koyu, RD - 0.3, 0, 0); t.e(gTorna([[16.25, MD + 3], [16.25, RD + 0.5]], 'x', 72), mot); t.e(gTorna([[15.9, MD + 2.7], [16.25, MD + 3]], 'x', 72), yuz);
  t.e(gTorna([[0, MD], [15.6, MD], [16.1, MD + 0.4], [16.1, MD + 1.7], [16.45, MD + 1.8], [16.45, MD + 3], [15.8, MD + 3.2]], 'x', 64), koyu);
  for (const a of [0.5, 2.0, 3.64, 5.14]) { t.e(gKutu(2.2, 0.7, 5.2, 0.12, 1).translate(MD + 4, 16.05, 0).rotateX(a), koyu); t.e(gKutu(1.5, 0.5, 2.4, 0.1, 1).translate(MD + 1, 16.25, 0).rotateX(a + 0.24), yuz); }
  t.e(gTorna([[0, MD - 1.4], [4.6, MD - 1.4], [5, MD - 1], [5, MD]], 'x', 32), koyu); t.e(gSil(1, 1, 10.2, 'x', 20), mil, MD - 5.05, 0, 0);
  for (const s of [-1, 1]) { t.e(gKutu(5.6, 0.5, 3, 0.08, 1), M.altin(), KD + 1.9, s * 13.4, 0); t.e(gLehim(1.9, 1.1).rotateZ(PI / 2), L, KD, s * 13.4, 0, 0, 0, 0, [1, 0.75, 1.1]); }

  // enkoder kartı: dokulu yüz −X'e bakar
  const ks = new THREE.Shape(); ks.absarc(0, 0, 16.15, 0, 2 * PI); ks.holes.push(yuvDelik(0, 0, 2.55)); const yz = new THREE.ShapeGeometry(ks, 48), u = yz.attributes.uv, q = yz.attributes.position; for (let i = 0; i < q.count; i++) u.setXY(i, (q.getX(i) + 16.15) / 33, 1 - (16.15 - q.getY(i)) / 33);
  t.e(yz.rotateY(-PI / 2), bir('enkYuz', () => new THREE.MeshPhysicalMaterial({ map: doku(33, 33, kartYuz, 40), roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.25 })), KD, 0, 0);
  t.e(gTorna([[16.15, KD], [16.15, KA]], 'x', 64), mal('#9fb187', { roughness: 0.7 })); t.e(gTorna([[16.15, KA], [2.5, KA]], 'x', 64), fiz('#1f7a4d', { roughness: 0.42 }));
  // mıknatıs diski
  t.e(gTorna([[2.4, KD - 1.2], [7, DISK + 4.4 - 0.0], [7.4, DISK + 4.1], [7.4, DISK + 0.35], [7.05, DISK], [2.2, DISK], [2.0, DISK + 0.25], [0, DISK + 0.25]].map(([r, x]) => [r, -x]), 'x', 56).rotateY(PI), mal('#242526', { roughness: 0.58, metalness: 0.15 })); t.e(gSil(2.4, 2.4, 3, 'x', 24), koyu, KD - 0.8, 0, 0); t.e(gSil(1, 1, 0.5, 'x', 20), mil, DISK + 0.08, 0, 0);
  // iki Hall sensörü (diskin −Z yanında, hafif eğik, üç bacaklı)
  for (const s of [-1, 1]) {
    const a = s * 0.62, r = 9.4, y = Math.sin(a) * r, z = -Math.cos(a) * r, don = a; const hg = (geo, m, dx, dr, dt) => t.e(geo, m, KD - dx, y + Math.sin(a) * dr + Math.cos(a) * dt, z - Math.cos(a) * dr + Math.sin(a) * dt, don);
    hg(gCek(sekil([[-2, -1.5], [2, -1.5], [2, 1.5], [-2, 1.5]]), 1.6, 0.2, 1).rotateY(0).rotateZ(PI / 2).translate(0, 0, -0.8), koyu, 3.7, 0, 0);
    for (const k of [-1.27, 0, 1.27]) { hg(gKutu(2.4, 0.42, 0.36), S, 1.2, 0, k); hg(gLehim(0.72, 0.6).rotateZ(PI / 2), L, 0, 0, k); }
  }
  // küçük parçalar: Topla'nın yatay SMD'si kart düzlemine çevrilir (yerel x → +Z, z → −Y, y → −X)
  const k = new Topla(), kon = mal('#8a5a3c', { roughness: 0.5 }); smd(k, -6.6, 0, -10.6, 0.5, 1.25, 2, 0.5, M.siyah()); smd(k, -3.6, 0, -12.2, 0.2, 1.25, 2, 0.5, M.siyah()); smd(k, -6.6, 0, 10.9, -0.6, 1.25, 2, 0.9, kon); smd(k, 4.6, 0, 10.4, 0.7, 1.25, 2, 0.5, M.siyah()); smd(k, 4.6, 0, -10.6, -0.7, 1.25, 2, 0.9, kon); smd(k, -2.6, 0, 12.6, PI / 2, 0.8, 1.6, 0.6, mal('#eef0e4', { roughness: 0.25, emissive: '#20241a' }));
  const kb = new THREE.Matrix4().makeBasis(V(0, 0, 1), V(-1, 0, 0), V(0, -1, 0)).setPosition(KD, 0, 0); k.k.forEach((l, m) => l.forEach((geo) => t.e(geo.applyMatrix4(kb), m)));

  // 6'lı PH yuva: ağzı +Z, arka duvar merkeze yakın; dış duvarında (−X) iki yön çentiği
  const f = mal('#e8e0c8', { roughness: 0.55 }), z0 = 8.5, z1 = 16.1, bo = z1 - z0, zm = (z0 + z1) / 2, xi = KD - 0.05, xd = xi - 5.5;
  t.e(gKutu(0.5, 15.9, bo, 0.08, 1), f, xi - 0.25, 0, zm); t.e(gKutu(5.5, 15.9, 2, 0.12, 1), f, xi - 2.75, 0, z0 + 1); for (const s of [-1, 1]) { t.e(gKutu(5.5, 0.9, bo, 0.12, 1), f, xi - 2.75, s * 7.5, zm); t.e(gKutu(0.5, 2.6, bo, 0.08, 1), f, xd + 0.25, s * 6.2, zm); t.e(gSerit([[-1.4, 0.15], [1.4, 0.15]], 0.3, 2).rotateZ(PI / 2).translate(0, 0, 0), S, KD - 0.02, s * 8.6, z1 - 3); }
  t.e(gKutu(0.5, 6.4, bo, 0.08, 1), f, xd + 0.25, 0, zm);
  const pin = [], ay = []; for (let i = 0; i < 6; i++) { pin.push([xi - 2.9, 5 - i * 2, z0 + 1.6]); ay.push([KD, 5 - i * 2, z0 + 0.15]); t.e(gKutu(0.1, 1.05, 1.9, 0.04, 1), L, KD - 0.05, 5 - i * 2, z0 - 1.5); }
  g.add(dizi(gKutu(0.5, 0.5, 5.2, 0.1, 1).translate(0, 0, 2.6), S, pin, 'pin'), dizi(gSerit([[0.2, 1.6], [-0.5, 1.6], [-0.75, 1.4], [-1.0, 0.35], [-1.25, 0.18], [-2.1, 0.18]], 0.24, 0.5).rotateZ(PI / 2), S, ay, 'bacak'));
  t.bitir(g, 'jgb37');
  return { grup, oynar: { mil: mg }, uclar: { soket: { konum: V(xi - 2.7, 0, z0 + 2.05 - 1.75), yon: V(0, 0, -1), tur: 'soket' }, 'mil': { konum: V(ON + 21, -7, -1.75), yon: V(1, 0, 0), tur: 'mil' } } };
}
