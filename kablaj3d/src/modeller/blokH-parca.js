// Ders 17'nin parçası: ping programının çalıştığı dizüstü. Ekranında sayı yoktur: okunan değer yalnız kullanıcının kendi ekranındadır. Birim mm.
import { THREE, V, PI, mal, gKutu, doku, yaz, bir, Topla } from './ortak.js';
const l = [], ekle = (kimlik, ad, gorev, yap) => l.push({ bilgi: { kimlik, ad, gorev, guven: 'yaygın düzen', kaynaklar: ['referans/blokH-yazilim-ihtiyaci.md'], notlar: ['Herhangi bir dizüstü. Ölçüleri temsili.'] }, yap });
ekle('dizustu', 'Dizüstü bilgisayar', 'ping, arm ve birak komutlarını USB’den gönderir.', () => {
  const grup = new THREE.Group(), t = new Topla(), g = mal('#8d9297', { metalness: 0.6, roughness: 0.42 }), k = mal('#1d1f22', { roughness: 0.6 });
  t.e(gKutu(300, 14, 208, 4, 2), g, 0, 7, 0); for (let s = 0; s < 5; s++) for (let i = 0; i < 14; i++) if (s < 4 || i < 3 || i > 9) t.e(gKutu(17, 1.6, 15, 1, 1), k, -126 + i * 19.4, 14.5, -76 + s * 18); t.e(gKutu(128, 1.6, 15, 1, 1), k, 0, 14.5, -4); t.e(gKutu(96, 0.8, 58, 2, 1), mal('#7d8287', { metalness: 0.5, roughness: 0.5 }), 0, 14.2, 58);
  const e = new THREE.Group(), q = new Topla(); q.e(gKutu(300, 196, 7, 3, 2), g, 0, 98, 0); q.e(gKutu(288, 182, 0.8), k, 0, 99, 3.6); q.bitir(e, 'dizustu-ekran');
  const p = new THREE.Mesh(new THREE.PlaneGeometry(276, 168), bir('dizustuEkran', () => new THREE.MeshStandardMaterial({ roughness: 0.35, emissive: '#223', emissiveIntensity: 0.4, map: doku(276, 168, (c) => { c.fillStyle = '#10161b'; c.fillRect(0, 0, 276, 168); ['ping', 'arm', 'birak'].forEach((s, i) => yaz(c, s, 52 + i * 86, 46, 24, { renk: '#9fd6b0', kalin: 600 })); yaz(c, 'Okuduğun yer: kendi ekranın', 138, 112, 15, { renk: '#c9d2d8', kalin: 400 }); }, 4) }))); p.position.set(0, 99, 4.2); e.add(p);
  e.position.set(0, 12, -102); e.rotation.x = -0.3; grup.add(e); t.bitir(grup, 'dizustu');
  return { grup, oynar: {}, uclar: { usb: { konum: V(-150, 7, -40), yon: V(1, 0, 0), tur: 'tel' } } };
});
void PI;
export const MODUL = Object.fromEntries(l.map((x) => [x.bilgi.kimlik, x]));
