import { THREE, V, PI, mal, M, yaz, doku, bir, gKutu, gSil, gTorna, gCek, sekil, yuvDelik, yol, Topla } from './ortak.js';

export const bilgi = {
  kimlik: 'xt60', ad: 'Akü fişi (XT60)', gorev: 'Aküyü robota bağlar; ayrılınca robotta gerilim kalmaz.', guven: 'satıcı',
  kaynaklar: ['https://cdn.eicom.ru/media/PDF/XT60H-M.pdf', 'https://mrsdprojects.ri.cmu.edu/2025teamb/wp-content/uploads/sites/84/2025/05/xt60.pdf', 'https://www.robotistan.com (XT60 erkek / dişi fotoğrafı)'],
  notlar: ['Artı düz uçta, eksi iki köşesi kesik uçta: üretici çiziminden; gövdedeki + kabartmasından doğrula.', 'Erkek adını içindeki pimden alır, dıştan dişi gibi görünür.', 'Tahmin: arka kapağın biçimi, burun derinliği.'],
};
// secenek: cins 'erkek' (içinde iki pim) | 'disi' (burunlu, iki delik); kapak: gri arka kapak; tel: tel güdüğü boyu.
// Takılma yönü −Z, teller +Z'den çıkar. Artı (düz uç) erkekte −X'te, dişide +X'te: gerçek çift gibi, karşı karşıya bakınca artı artıya gelir. 'agiz' iki yarının buluştuğu düzlem: ikisi çakışınca fiş tam oturmuştur.
// Eş yarı grup.rotation.y = π ile karşıya geçer (üst yüz üstte kalır, kutuplar tutar). rotation.x = π kullanma: artı eksiye gelir.
const kont = (a, b, p) => [[-a, -b], [a - p, -b], [a, -b + p], [a, b - p], [a - p, b], [-a, b]];
const AG = -7.9; // motor sahnesi çifti ±7.9 ile yerleştiriyor
export function yap(_T, _y, { cins = 'disi', kapak = true, tel = 5 } = {}) {
  const grup = new THREE.Group(), t = new Topla(), s = mal('#f5b800', { roughness: 0.5 }), gri = mal('#4a505c', { roughness: 0.55 }), au = mal('#d0a03a', { metalness: 1, roughness: 0.26 }), X = 3.6, er = cins === 'erkek';
  const arka = er ? AG + 15.6 : AG + 7.8;
  if (er) {
    const d = sekil(kont(7.75, 4.05, 2.4)), ic = kont(6.95, 3.25, 2.1); d.holes.push(yol(ic.reverse())); t.e(gCek(d, 8.2, 0.2, 2), s, 0, 0, AG); t.e(gCek(sekil(kont(7.75, 4.05, 2.4)), 7.4, 0.2, 2), s, 0, 0, AG + 8.1);
    for (const k of [-1, 1]) {                                                                              // dörde yarık, ucu yuvarlak pim
      for (let i = 0; i < 4; i++) { const p = new THREE.Shape(), a = 0.13; p.moveTo(a, a); p.lineTo(1.74, a); p.absarc(0, 0, 1.75, 0.075, PI / 2 - 0.075, false); p.closePath(); t.e(gCek(p, 6.6, 0.12, 2, 8), au, k * X, 0, AG + 1.4, 0, 0, i * PI / 2); }
      t.e(gSil(1.3, 1.3, 5.6, 'z', 16), mal('#4a3a14', { metalness: 1, roughness: 0.6 }), k * X, 0, AG + 5.2); t.e(gTorna([[2.4, 7.7], [2.4, 8.2]], 'z', 24), au, k * X, 0, AG);
    }
  } else {
    t.e(gCek(sekil(kont(7.75, 4.05, 2.4)), 7.8, 0.2, 2), s, 0, 0, AG);
    // burun: iki delikli, ortasında üst ve altta yarık
    const n = kont(6.8, 3.1, 2.0), b = sekil([n[0], [-0.55, -3.1], [-0.55, -1.7], [0.55, -1.7], [0.55, -3.1], n[1], n[2], n[3], n[4], [0.55, 3.1], [0.55, 1.7], [-0.55, 1.7], [-0.55, 3.1], n[5]]); for (const k of [-1, 1]) b.holes.push(yuvDelik(k * X, 0, 2.2)); t.e(gCek(b, 8, 0.18, 2, 20), s, 0, 0, AG - 7.9);
    for (const k of [-1, 1]) { t.e(gTorna([[2.15, 0.5], [1.8, 0.5], [1.75, 0.8], [1.75, 7.8]], 'z', 28), au, k * X, 0, AG - 7.9); t.e(gSil(1.76, 1.76, 0.1, 'z', 24), M.ic(), k * X, 0, AG - 3.4); }
  }
  // gövde kabartmaları: çizgili alan + yazı, + ve − işaretleri
  const ust = er ? 1 : -1, yz = er ? AG + 11 : AG + 3.9, dz = 5.6; for (const u of [1, -1]) { for (let i = 0; i < 5; i++) t.e(gKutu(u === ust && i > 1 && i < 4 ? 2.4 : 9, 0.35, 0.45), s, u === ust && i > 1 && i < 4 ? -4.4 : -1.1, u * 4.05, yz - dz / 2 + 0.5 + i * 1.15); }
  t.e(new THREE.PlaneGeometry(5.6, 2.1).rotateX(-PI / 2).translate(er ? 0.7 : -0.7, 4.09, yz).rotateZ(er ? 0 : PI), bir('xtYazi', () => new THREE.MeshStandardMaterial({ roughness: 0.5, transparent: true, polygonOffset: true, polygonOffsetFactor: -1, map: doku(5.6, 2.1, (c) => { yaz(c, 'XT60', 2.85, 1.12, 2.3, { renk: '#8f6700', kalin: 700, font: 'Arial' }); yaz(c, 'XT60', 2.75, 1.02, 2.3, { renk: '#ffd44a', kalin: 700, font: 'Arial' }); }, 50) })));
  t.e(gKutu(0.35, 0.55, 2.4), s, -7.75, 0, yz); t.e(gKutu(0.35, 2.4, 0.55), s, -7.75, 0, yz); t.e(gKutu(0.35, 1.8, 0.5), s, 7.75, 0, yz);
  // arka: ya gri kapak ya açık lehim çanakları
  if (kapak) { const k = sekil(kont(8.2, 4.6, 2.6)); t.e(gCek(k, 5.6, 0.45, 3), gri, 0, 0, arka - 1); for (const u of [-1, 1]) t.e(gTorna([[3.55, 4], [3.55, 7.7], [3.35, 8], [2.3, 8], [2.2, 7.6]], 'z', 32), gri, u * X, 0, arka - 1); for (const u of [1, -1]) t.e(gKutu(3, 0.35, 1.6, 0.12, 1), gri, 0, u * 4.55, arka + 1.4); }
  else for (const u of [-1, 1]) t.e(gTorna([[2.9, -0.2], [2.9, 0.4], [2.3, 0.5], [2.3, 5.2], [2.1, 5.4], [1.75, 5.4], [1.75, 2], [0, 2]], 'z', 28), au, u * X, 0, arka);
  const son = arka + (kapak ? 7 : 3.4); if (tel) for (const u of [-1, 1]) t.e(gSil(2.2, 2.2, tel + 1.5, 'z', 24), mal(u < 0 ? '#c8242b' : '#1a1a1a', { roughness: 0.62 }), u * X, 0, son + (tel - 1.5) / 2);
  const govde = new THREE.Group(); if (!er) govde.rotation.z = PI; t.bitir(govde, 'xt60'); grup.add(govde); const AX = er ? -X : X;
  return { grup, oynar: {}, uclar: { agiz: { konum: V(0, 0, AG), yon: V(0, 0, -1), tur: 'soket' }, arti: { konum: V(AX, 0, son + tel - 0.5), yon: V(0, 0, 1), tur: 'tel', renk: '#c8242b', cap: 4.4 }, eksi: { konum: V(-AX, 0, son + tel - 0.5), yon: V(0, 0, 1), tur: 'tel', renk: '#1a1a1a', cap: 4.4 } } };
}
