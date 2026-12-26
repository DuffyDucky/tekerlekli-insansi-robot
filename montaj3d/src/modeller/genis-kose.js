// Geniş köşe 40x40 K10 (döküm alüminyum). Çerçeve CAD kose_baglanti ile aynı: köşe orijinde, ayak A y = 0'a yatar +X'e uzanır, ayak B x = 0'a dayanır +Y'ye uzanır, en Z'de.
import { THREE, V, PI, mal, gCek, sekil } from './ortak.js';
import { GENIS as K } from '../duzeltme-iskelet.js';
import { kalip, agla } from './ornek.js';

export const bilgi = {
  kimlik: 'genis-kose', ad: 'Geniş köşe', gorev: 'Direği ve omuz kirişini tutar. Altındaki kama kanalın ağzına oturur, köşe dönemez.', guven: 'üretici',
  kaynaklar: ['https://www.doguskalip.com.tr/Urun/7121/40x40-genis-kose-baglanti-parcasi', 'https://www.cnc-marketi.com/urun/genis-kose-baglanti-40x40-k10'],
  notlar: ['Delik 9 mm: M6 cıvatada pul şart.', 'Ayak kalınlığı (7) çizimden ölçüldü, ±1. Kamanın ölçüsü tahmin.', 'Yanları kavisli olanı da satılıyor: yap({ kavis: true }).'],
};
export const kalipVer = (kavis = false) => kalip('genis' + kavis, (t) => {
  const m = mal('#bfc3c6', { metalness: 0.62, roughness: 0.58 }), A = K.A, w = (kavis ? K.wKavis : K.W) / 2, T = K.T, k = K.kamaEn / 2, ic = w - K.duvar, r = K.delikEn / 2;
  const ayna = new THREE.Matrix4().makeBasis(V(0, 1, 0), V(1, 0, 0), V(0, 0, -1));      // ayak A ↔ ayak B (x ile y yer değiştirir, sağ el korunur)
  const iki = (g) => { t.e(g, m); t.e(g.clone().applyMatrix4(ayna), m); };
  // orta şerit: uzun delik + kama. Biçim (x, −z) düzleminde, +Y'ye çekilir. Delik iç köşede düz, dışarıda yuvarlak
  const s = sekil([[T, -k], [A, -k], [A, k], [T, k]]), d = new THREE.Path(); d.moveTo(K.delikBas, -r); d.lineTo(K.delikBas, r); d.lineTo(K.delikSon - r, r); d.absarc(K.delikSon - r, 0, r, PI / 2, -PI / 2, true); d.closePath(); s.holes.push(d);
  iki(gCek(s, T + K.kamaH, 0, 0, 12).rotateX(-PI / 2).translate(0, -K.kamaH, 0));
  // yan bölümler: altı oyuk
  for (const y of [-1, 1]) { const n = [[k, 0], [K.gobek, 0], [K.gobek, K.oyuk], [ic, K.oyuk], [ic, 0], [w, 0], [w, T], [k, T]].map(([z, h]) => [-y * z, h]); if (y > 0) n.reverse(); iki(gCek(sekil(n), A - T).rotateY(PI / 2).translate(T, 0, 0)); }
  // dış köşe bloğu + yan duvarlar
  t.e(gCek(sekil([[0, 0], [T, 0], [T, T], [0, T]]), 2 * w).translate(0, 0, -w), m);
  const du = new THREE.Shape(); du.moveTo(T - 0.5, T - 0.5); du.lineTo(A, T - 0.5); if (kavis) du.quadraticCurveTo(A - 2, A - 2 - T * 0.4, T, A); else du.lineTo(A, T); du.lineTo(T, A); du.lineTo(T - 0.5, A); du.closePath();
  for (const z of [-w, ic]) t.e(gCek(du, K.duvar, 0.25, 1, 14).translate(0, 0, z), m);
});
export function yap({ kavis = false } = {}) {
  const c = K.civata; return { grup: agla(kalipVer(kavis), 'genis-kose'), oynar: {}, uclar: {
    A: { konum: V(c, K.T, 0), yon: V(0, 1, 0), tur: 'civata', profil: V(c, 0, 0), aralik: [K.delikBas + 3, K.delikSon - 3] }, B: { konum: V(K.T, c, 0), yon: V(1, 0, 0), tur: 'civata', profil: V(0, c, 0), aralik: [K.delikBas + 3, K.delikSon - 3] } } };
}
