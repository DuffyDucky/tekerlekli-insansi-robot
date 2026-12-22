import { THREE, V, PI, bir, mal, doku, yaz, gCek, gKutu, Topla } from './ortak.js';

export const bilgi = { kimlik: 'anahtar8', ad: '8 mm anahtar', gorev: 'Saplamanın M5 somununu sıkar.', guven: 'yaygın düzen', kaynaklar: ['https://one.sonic-equipment.com/Product/41508-Combination-wrench-8mm (DIN 3113: ağız eni 19,2, kalınlık 4,6; halka Ø12,8, kalınlık 5,5)', 'https://kramp.com/shop-us/en/p/combination-spanner-8mm-gedore--SL1B8 (boy 125)'], notlar: ['Kayıtta anahtar ürünü yok. M5 somunun anahtar ağzı 8 mm (CAD); biçim yaygın kombine anahtar.'] };
// Yatık durur (X-Z düzlemi, kalınlık Y'de ortalı). Açık ağız orijinde ve somunun ekseni burada; sap +Z'ye gider, öbür uçta yıldız ağız.
export const A8 = { boy: 125, kal: 4.6 };
export function yap() {
  const grup = new THREE.Group(), t = new Topla(), S = bir('anahtarKrom', () => new THREE.MeshPhysicalMaterial({ color: '#c9ccd0', metalness: 1, roughness: 0.22, clearcoat: 0.3 })), mat = mal('#b3b7ba', { metalness: 1, roughness: 0.38 }), H = A8.kal, egim = 15 * PI / 180, zh = A8.boy - 9.6 - 6.4;
  // açık ağız (çizim y'si → −Z); ağzı −Z'ye, 15° yana bakar
  const c = new THREE.Shape(), a = 4.05; c.moveTo(-a, 6.9); c.lineTo(-a, -0.9); c.quadraticCurveTo(-a, -4.3, 0, -4.5); c.quadraticCurveTo(a, -4.3, a, -0.9); c.lineTo(a, 6.3); c.quadraticCurveTo(a + 0.4, 7.9, a + 1.9, 7.0); c.bezierCurveTo(10.4, 3.6, 10.6, -4, 5.4, -8.4); c.quadraticCurveTo(0, -11.2, -5.4, -8.4); c.bezierCurveTo(-10.6, -4, -10.4, 4.4, -a - 2.1, 7.8); c.quadraticCurveTo(-a - 0.5, 8.6, -a, 6.9);
  t.e(gCek(c, H, 0.6, 3, 14).rotateX(-PI / 2), mat, 0, -H / 2, 0, 0, egim, 0);
  const y = new THREE.Shape(); y.absarc(0, 0, 6.4, 0, 2 * PI, false); const d = new THREE.Path(); for (let i = 0; i <= 24; i++) { const r = i % 2 ? 4.12 : 4.6, g = -i / 24 * 2 * PI; i ? d.lineTo(Math.cos(g) * r, Math.sin(g) * r) : d.moveTo(r, 0); } y.holes.push(d); t.e(gCek(y, 5.5, 0.45, 2, 24).rotateX(-PI / 2), mat, 0, -2.1, zh);
  // sap: ortası iki yüzden çukur
  const s = new THREE.Shape(), z0 = 7.8, z1 = zh - 5.6; s.moveTo(-4.4, -z0); s.quadraticCurveTo(-3.3, -z0 - 8, -3.1, -z0 - 17); s.lineTo(-2.7, -z1 + 8); s.quadraticCurveTo(-2.7, -z1 + 2, -3.8, -z1 - 1); s.lineTo(3.8, -z1 - 1); s.quadraticCurveTo(2.7, -z1 + 2, 2.7, -z1 + 8); s.lineTo(3.1, -z0 - 17); s.quadraticCurveTo(3.3, -z0 - 8, 4.4, -z0); s.closePath();
  t.e(gCek(s, 3.4, 0.9, 4, 10).rotateX(-PI / 2), S, 0, -1.7, 0); for (const u of [1, -1]) t.e(gKutu(2.9, 0.2, 60, 0.1, 1), mat, 0, u * 1.64, 57); t.bitir(grup, 'anahtar8');
  const e = new THREE.Mesh(new THREE.PlaneGeometry(40, 2.8).rotateX(-PI / 2).rotateY(PI / 2), bir('anahtarYazi', () => new THREE.MeshStandardMaterial({ transparent: true, metalness: 0.4, roughness: 0.6, map: doku(40, 2.8, (f) => { yaz(f, '8', 3.5, 1.5, 3.1, { renk: '#1f2225', kalin: 700 }); yaz(f, 'CHROME-VANADIUM', 23, 1.5, 2, { renk: '#26292c', kalin: 600 }); }, 26) }))); e.position.set(0, 1.76, 57); e.name = 'anahtar8'; grup.add(e);
  return { grup, oynar: {}, uclar: { agiz: { konum: V(0, 0, 0), yon: V(0, -1, 0), sap: V(0, 0, 1), giris: V(-Math.sin(egim), 0, -Math.cos(egim)), tur: 'alet', agiz: 8 }, halka: { konum: V(0, 0, zh), yon: V(0, -1, 0), sap: V(0, 0, -1), tur: 'alet', agiz: 8 }, sap: { konum: V(0, 0, 62), yon: V(0, 0, 1), tur: 'bilgi' } } };
}
