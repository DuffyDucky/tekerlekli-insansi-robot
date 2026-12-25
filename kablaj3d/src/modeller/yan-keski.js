import { THREE, V, PI, mal, fiz, M, gSil, gCek, sekil, Topla } from './ortak.js';

export const bilgi = { kimlik: 'yan-keski', ad: 'Yan keski', gorev: 'Lehimden sonra uzun kalan bacağı keser. Kesilen uç fırlar: gözünü koru.', guven: 'yaygın düzen', kaynaklar: ['referans/blokB-gercekler.md § 2.6, § 6'], notlar: ['Alım listesinde yok; yaygın 125 mm elektronik yan keskisi çizildi (ölçü tahmin).'] };
const PY = 23, AC = 0.2;
const egri = (n) => sekil(new THREE.CatmullRomCurve3(n.map(([a, b]) => V(a, b, 0)), true).getPoints(n.length * 3).slice(0, -1).map((p) => [p.x, p.y]));
// Uç −Y'ye bakar, kesme noktası (0,0,0); çeneler mafsalda çaprazlanır; kesilen bacağın ekseni Z. kes(k): 0 kapalı … 1 açık
export function yap(_T, _y, { k = 1 } = {}) {
  const grup = new THREE.Group(), oynar = {}, C = mal('#8b9096', { metalness: 0.95, roughness: 0.36 }), sap = fiz('#c8242b', { roughness: 0.42, clearcoat: 0.2 }), koyu = mal('#1c1d20', { roughness: 0.6 });
  for (const s of [1, -1]) {
    const g = new THREE.Group(), t = new Topla(), a = (n) => (s > 0 ? n : n.map(([x, y]) => [-x, y]).reverse()); g.position.y = PY; const ce = a([[0.03, -PY], [1.3, -PY], [4.4, -PY + 6], [8.6, -8], [8, 0], [4, 7], [-2, 16], [-7, 16], [-7, 7], [-5.5, 3], [-5.5, -3.4], [0.03, -5]]), b = (n) => (s < 0 ? n : n.map(([x, y]) => [-x, y]).reverse());
    // çene: ağızda incelen kesici kenar
    t.e(gCek(sekil(ce), 3.9, 0.35, 1), C, 0, 0, s > 0 ? 0.05 : -3.95); t.e(gCek(sekil(a([[0.03, -PY + 0.2], [1.2, -PY + 0.2], [4.2, -PY + 6], [7.6, -8.6], [0.03, -6]])), 6.6, 0.4, 1), C, 0, 0, -3.3);
    const p = b([[2, 12], [7.4, 12], [12.5, 30], [16.5, 55], [15.5, 80], [12.6, 98], [9.6, 101], [7.6, 97], [10.4, 78], [10.6, 56], [6.6, 34]]); t.e(gCek(egri(p), 9.4, 1.2, 3, 5), sap, 0, 0, -4.7); t.e(gCek(egri(b([[13.6, 38], [16.6, 56], [15.7, 76], [14.6, 76], [15.2, 56], [12.6, 39]])), 9.9, 0.25, 1, 4), koyu, 0, 0, -4.95);
    t.bitir(g, 'yan-keski'); grup.add(g); oynar[s > 0 ? 'cene1' : 'cene2'] = g;
  }
  const t = new Topla(); t.e(gSil(3.7, 3.7, 9, 'z', 28), M.celik(), 0, PY, 0).e(gSil(2.2, 2.2, 9.5, 'z', 20), C, 0, PY, 0); t.bitir(grup, 'yan-keski'); const kes = (q) => { oynar.cene1.rotation.z = q * AC; oynar.cene2.rotation.z = -q * AC; }; kes(k);
  return { grup, oynar, kes, uclar: { uc: { konum: V(0, 0, 0), yon: V(0, -1, 0), tel: V(0, 0, 1), tur: 'alet' }, tut: { konum: V(0, 80, 0), yon: V(0, 1, 0), tur: 'tut' } } };
}
