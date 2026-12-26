// Küçük su terazisi (230 mm). Alt (ölçen) yüz y = 0, boy X'te ortalı. Ortadaki tüp yatay, sağdaki dikey ölçüm için.
import { THREE, V, PI, mal, fiz, gKutu, gSil } from './ortak.js';
import { ALET } from '../duzeltme-iskelet.js';
import { kalip, agla } from './ornek.js';

export const bilgi = { kimlik: 'su-terazisi', ad: 'Su terazisi', gorev: 'Kabarcık iki çizginin ortasındaysa yüzey düzdür.', guven: 'genel bilgi', kaynaklar: [], notlar: ['Boyu yaygın bir terazinin (tahmin). Robot düz yerde durmuyorsa kabarcık yanıltır: önce zemini ölç.'] };
const T = ALET.terazi, TB = 34, TR = 5.6, GEZ = 9;      // tüp boyu, yarıçapı, kabarcığın gidebildiği yol
export function yap() {
  const grup = agla(kalip('terazi', (t) => {
    const al = fiz('#d8a21c', { roughness: 0.38, clearcoat: 0.45 }), si = mal('#1f2327', { roughness: 0.62 }), L = T.boy, y1 = T.h; const yan = new THREE.Shape(); yan.moveTo(-L / 2 + 8, 0); yan.lineTo(L / 2 - 8, 0); yan.lineTo(L / 2 - 8, y1); yan.lineTo(-L / 2 + 8, y1); yan.closePath();
    const pen = (x, w, h) => { const p = new THREE.Path(), a = w / 2, b = h / 2, y = T.h / 2; p.moveTo(x - a, y - b); p.lineTo(x - a, y + b); p.lineTo(x + a, y + b); p.lineTo(x + a, y - b); p.closePath(); return p; }; yan.holes.push(pen(0, TB + 10, 18), pen(78, 20, 32));
    t.e(new THREE.ExtrudeGeometry(yan, { depth: T.t, bevelEnabled: false }), al, 0, 0, -T.t / 2); for (const s of [-1, 1]) t.e(gKutu(10, T.h + 0.8, T.t + 1.6, 1.5), si, s * (L / 2 - 4), T.h / 2 + 0.4 - 0.4, 0); t.e(gKutu(L - 16, 0.4, T.t - 4), mal('#eef0f1', { metalness: 0.6, roughness: 0.3 }), 0, 0.2, 0);
    for (const [x, d] of [[0, 0], [78, PI / 2]]) { const s = d ? [TR, TB] : [TB, TR]; for (const k of [-1, 1]) t.e(gKutu(d ? 14 : 5, d ? 4 : 14, T.t - 4, 0.8), si, x + (d ? 0 : k * (s[0] / 2 + 2.4)), T.h / 2 + (d ? k * 14 : 0), 0); }
  }), 'su-terazisi');
  const sivi = fiz('#c8ee3a', { roughness: 0.1, transparent: true, opacity: 0.72, emissive: '#4c6a00', emissiveIntensity: 0.35, clearcoat: 1 }), kab = fiz('#fbfff0', { roughness: 0.05, transparent: true, opacity: 0.92, emissive: '#d9f27a', emissiveIntensity: 0.25 }), ciz = mal('#14181b', { roughness: 0.6 }), oynar = {}, tup = (x, boy, don) => {
    const g = new THREE.Group(); g.position.set(x, T.h / 2, 0); g.rotation.z = don; const s = new THREE.Mesh(gSil(TR, TR, boy, 'x', 28), sivi); s.renderOrder = 1; g.add(s); for (const k of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.05, 0.35, 8, 28).rotateY(PI / 2), ciz); h.position.x = k * 5.4; g.add(h); } const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14).scale(4.6, 2.6, 3.4), kab); b.position.y = TR - 2.4; b.renderOrder = 2; g.add(b); grup.add(g); return b; };
  const yatay = tup(0, TB, 0), dikey = tup(78, 25, PI / 2); oynar.kabarcikYatay = yatay; oynar.kabarcikDikey = dikey;
  /** Eğim (derece, X ekseni yukarı kalkınca +): kabarcık yüksek uca gider. 1,5°'de uca dayanır (öğretici abartı, tahmin) */
  oynar.egim = (der, hangi = 'yatay') => { const k = Math.max(-1, Math.min(1, der / 1.5)); (hangi === 'yatay' ? yatay : dikey).position.x = k * (hangi === 'yatay' ? GEZ : 5); };
  return { grup, oynar, uclar: { taban: { konum: V(0, 0, 0), yon: V(0, -1, 0), tur: 'olcum' }, yatay: { konum: V(0, T.h / 2, 0), yon: V(0, 1, 0), tur: 'tup' }, dikey: { konum: V(78, T.h / 2, 0), yon: V(1, 0, 0), tur: 'tup' } } };
}
