// Kaynak: kablaj3d/src/yardim.js (22.12.2026 kopyası). Değişiklik yok.
// Parça modellerinin ortak yardımcıları ve SÖZLEŞME (TASARIM.md §5, motorun gerçekten okuduğu hali).
//
//   export const bilgi = { kimlik, ad, gorev, guven, kaynaklar }           ad + gorev: üstüne gelince çıkan yazı (görev tek kısa cümle)
//   export function yap(THREE, yardim, secenek) → { grup, uclar, oynar, ...}
//   grup : THREE.Group, mm, merkezi CAD kutusunun merkezi, montaj yüzü −Y. Eksenler CAD ile aynı (dönüşsüz yerine konur):
//          jgb37 mil +X, enkoder −X, soket +Z'ye bakar; bts7960 klemens +Z kenarında; esp32-tasiyici USB +X, sağ başlık −Z.
//   uclar[ad] = { konum, yon, tur }  konum: takılan şey OTURUNCA ucunun geldiği nokta, yon: takılma yönü (telin / fişin gittiği yön).
//          bts7960: 'B+' 'B-' 'M+' 'M-' (vidalı ağız), 'vida:M+' … (vida başının üstü, yon −Y), 'RPWM' … 'GND' (8 pin)
//          esp32-tasiyici: kart yazısı; iki GND 'GND.sol' / 'GND.sag'      jgb37: 'soket'
//          motor-fisi: 'agiz' (fişin ön yüzü), 'tel:kirmizi' … (telin fişten çıktığı yer, yon dışarı)
//          jumper-ucu: 'agiz' (pine geçen yüz), 'tel' (telin çıktığı yer)      xt60: 'agiz', 'arti', 'eksi'
//          aletler: 'uc' (iş gören nokta; yon = aletten işe doğru). soyucu ayrıca uc.tel = çenelerin kavradığı telin yönü.
//          multimetre: 'com', 'v' (prob telinin çıktığı yer)      prob: 'uc', 'tel'
//   oynar: 'vida:M+' (Y ekseninde döner, gevşeyince yükselir), 'cene1' 'cene2' (soyucu, Z ekseninde kapanır), 'kadran' (Z ekseninde döner)
//   ek   : multimetre.yaz(metin, ses) ekranı günceller, multimetre.kademe = { kapali, ses, ohm2000 } (saat yönünde derece); havya.isi(0..1) / isitabancasi.isi(0..1) sıcaklık görünümü
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
const havuz = new Map();
/** Malzeme (aynı tarif aynı nesne; sahne solgunlaştırma için nesne başına kopyalar). */
export function mal(renk, o = {}) {
  const k = renk + JSON.stringify(o); if (havuz.has(k)) return havuz.get(k);
  const m = new THREE.MeshStandardMaterial({ color: renk, roughness: 0.55, metalness: 0, ...o }); m.userData.ortak = true; havuz.set(k, m); return m;
}
export const M = {
  celik: () => mal('#c3c7cb', { metalness: 1, roughness: 0.28 }), koyuCelik: () => mal('#6f757b', { metalness: 1, roughness: 0.38 }), altin: () => mal('#e2bd62', { metalness: 1, roughness: 0.25 }),
  bakir: () => mal('#d98a52', { metalness: 1, roughness: 0.3 }), kalay: () => mal('#d4d8da', { metalness: 1, roughness: 0.24 }), siyahPlastik: () => mal('#1d1f22', { roughness: 0.5 }),
  beyazPlastik: () => mal('#f1eee4', { roughness: 0.42 }), alu: () => mal('#b9bdc2', { metalness: 1, roughness: 0.42 }),
};
export const ag = (g, m, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, m); a.position.set(x, y, z); a.castShadow = a.receiveShadow = true; return a; };
export const kutu = (w, h, d, m, x, y, z, r = 0) => ag(r ? new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new THREE.BoxGeometry(w, h, d), m, x, y, z);
/** eksen: 'x' | 'y' | 'z' */
export const silindir = (r1, r2, h, m, x, y, z, eksen = 'y', n = 32) => { const g = new THREE.CylinderGeometry(r1, r2, h, n); if (eksen === 'x') g.rotateZ(-Math.PI / 2); if (eksen === 'z') g.rotateX(Math.PI / 2); return ag(g, m, x, y, z); };
export const torna = (noktalar, m, eksen = 'y', n = 40) => { const g = new THREE.LatheGeometry(noktalar.map(([r, h]) => new THREE.Vector2(r, h)), n); if (eksen === 'x') g.rotateZ(-Math.PI / 2); if (eksen === 'z') g.rotateX(Math.PI / 2); return ag(g, m); };
export function doku(w, h, ciz, px = 12) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const x = c.getContext('2d'); x.scale(px, px); ciz(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.canvas = c; return t;
}
/** Üst yüzü dokulu kart (PCB). Doku x → +X, y → +Z (yukarıdan, −Z üstte). */
export function kart(w, d, t, renk, ciz, o = {}) {
  const yan = mal(o.yan || renk, { roughness: 0.6 }), alt = mal(renk, { roughness: 0.45 }), ust = new THREE.MeshStandardMaterial({ map: doku(w, d, ciz, o.px || 16), roughness: 0.42 });
  return ag(new THREE.BoxGeometry(w, t, d), [yan, yan, ust, alt, yan, yan]);
}
export function vida(r, h) {      // düz yarıklı vida, başının üstü y = 0
  const g = new THREE.Group(), m = M.celik(), koyu = mal('#2b2e31', { roughness: 0.8 });
  g.add(torna([[0, -h], [r * 0.96, -h], [r, -h * 0.9], [r, -0.25], [r * 0.9, 0], [0, 0]], m));
  g.add(kutu(r * 1.9, 0.12, r * 0.34, koyu, 0, 0.02, 0)); return g;
}
export function pin(m = M.altin(), h = 11.5, e = 0.64) { return kutu(e, h, e, m); }
export const yardim = { V, mal, M, ag, kutu, silindir, torna, doku, kart, vida, pin, RoundedBoxGeometry };
