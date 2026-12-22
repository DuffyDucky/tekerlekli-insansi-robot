import { THREE, V, PI, mal, gKutu, gCek, Topla } from './ortak.js';

export const bilgi = { kimlik: 'kablo-bagi', ad: 'Kablo bağı', gorev: 'Tel demetini plakaya sabitler.', guven: 'öneri', kaynaklar: ['TASARIM.md § 8 ve § 9 (geçirme)'], notlar: ['Yapışkan tabanlı küçük plastik bağ varsayıldı; bağ noktalarının yeri öneridir.'] };
// Halka XY düzleminde, ekseni Z (tellerin yönü); taban +Y'de plakaya yapışır. secenek.r: sıkılınca iç yarıçap
// sik(k): 0 gevşek ilmek, 1 sıkı; kuyruk kafanın içinden uzar. kes(v): artan kuyruk kesik görünür.
const KA = 0.62;                                                     // kuyruğun eğimi (rad)
export function yap(_T, _y, { r = 3.5 } = {}) {
  const grup = new THREE.Group(), b = mal('#f3f1ea', { roughness: 0.42 }), dis = mal('#d9d6cb', { roughness: 0.55 }), t = new Topla(), h = new THREE.Shape(); h.absarc(0, 0, r + 0.8, 0, 2 * PI, false); const d = new THREE.Path(); d.absarc(0, 0, r, 0, 2 * PI, true); h.holes.push(d);
  const ilmek = new THREE.Group(); t.e(gCek(h, 2.6, 0.2, 2, 36), b, 0, 0, -1.3); t.bitir(ilmek, 'kablo-bagi'); grup.add(ilmek);
  const kafa = new THREE.Group(); t.e(gKutu(4.4, 3.4, 4.2, 0.5, 2), b); t.bitir(kafa, 'kablo-bagi'); kafa.rotation.z = KA; grup.add(kafa);
  const kuyruk = new THREE.Group(); t.e(gKutu(1.1, 26, 2.2, 0.3, 2), b, 0, -13, 0); for (let i = 0; i < 20; i++) t.e(gKutu(0.25, 0.5, 1.5), dis, 0.6, -2 - i * 1.15, 0); t.bitir(kuyruk, 'kablo-bagi'); kuyruk.rotation.z = KA; grup.add(kuyruk);
  const kalan = new THREE.Group(); t.e(gKutu(1.1, 1.3, 2.2, 0.15, 1), b, 0, -2.2, 0); t.bitir(kalan, 'kablo-bagi'); kalan.rotation.z = KA; grup.add(kalan);
  const taban = new THREE.Group(); t.e(gKutu(13, 1.2, 13, 0.5, 2), b, 0, r + 1.35, 0); t.bitir(taban, 'kablo-bagi'); grup.add(taban);
  const yon = V(Math.sin(KA), -Math.cos(KA), 0), uclar = { orta: { konum: V(0, 0, 0), yon: V(0, 1, 0), tur: 'bag' }, kuyruk: { konum: V(0, 0, 0), yon, tur: 'bag' } };
  const sik = (k) => { const s = 1.5 - 0.5 * k, R = (r + 0.8) * s; ilmek.scale.set(s, s, 1); ilmek.position.y = r + 0.8 - R; const c = V(R * 0.72, ilmek.position.y - R * 0.82, 0); kafa.position.copy(c); kuyruk.position.copy(c).addScaledVector(yon, -9 + 9 * k); kalan.position.copy(c); uclar.kuyruk.konum.copy(kuyruk.position).addScaledVector(yon, 24); };
  const kes = (v) => { kuyruk.visible = !v; kalan.visible = !!v; }; sik(0); kes(false);
  return { grup, oynar: {}, uclar, sik, kes };
}
