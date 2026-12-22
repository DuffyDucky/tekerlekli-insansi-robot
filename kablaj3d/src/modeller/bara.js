import { THREE, V, PI, bir, mal, M, TEL, doku, yaz, yuvarlakDik, gCek, gTorna, gBoru, Topla, zar } from './ortak.js';
import { pabucEkle, PB } from './pabuc.js';
import { takimEkle } from './somun-takimi.js';

export const bilgi = {
  kimlik: 'bara', ad: 'Bara (saplama sırası)', gorev: 'Aynı uca gidecek kalın telleri tek yerde toplar.', guven: 'tahmin',
  kaynaklar: ['Lale-film/kaynak/model/parts.json (Bara tutucusu, Bara civatasi M5x25)', 'tasarim/freecad/taban/taban-analiz.json arayuz.bara_tutucu', 'planlama/adim3/kablolar.json klemens_turleri.bara-pabuc'],
  notlar: ['Tutucu, saplama aralığı (25 mm) ve boylar CAD’den. Tutucuda yazı basılı değil; etiketleri sen yapıştıracaksın.', 'ÖNERİ: köprülerin hangi yana kıvrıldığı ve yığındaki sırası kayıtta yok. Burada köprüler önde ve arkada sırayla, en altta.', 'Baskı rengi tahmin (siyah PETG).'],
};
export const TUR = { anahtarli: { x: [-37.5, -12.5, 12.5, 37.5], vida: 47.5, en: 111, harf: 'A', renk: 'kirmizi', ad: 'Anahtarlı bara (+)' }, yildiz: { x: [-50, -25, 0, 25, 50], vida: 60, en: 136, harf: 'Y', renk: 'siyah', ad: 'Yıldız barası (GND)' } };
const UST = 5, UC = 23.8, EG = 0.17;                                                                       // tutucu üstü, saplama ucu (CAD: 189,5 ve 208,3; merkez 184,5), köprü pabucunun eşine eğimi
/** Köprüler: i → i+1. Tek sıradakiler arkada (−Z), çift sıradakiler önde (+Z). Sonraki köprünün ilk ucu öncekinin üstüne biner. */
const kopruler = (n) => [...Array(n - 1)].map((_, i) => ({ a: i, b: i + 1, yan: i % 2 ? 1 : -1, ka: i ? 1 : 0, kb: 0 }));
export const kopruPabuc = (n, i) => (i === 0 || i === n - 1 ? 1 : 2);
// Orijin: tutucunun CAD kutusunun merkezi (yıldız 0, 184,5, −55; anahtarlı 0, 184,5, −115). Önü +Z: S1 solda (−X).
// secenek: tur, kopru (köprüler), acik: takımı (pul + somun) takılmamış saplamalar, etiket: başta görünsün mü
export function yap(_T, _y, { tur = 'anahtarli', kopru = true, acik = ['S2'], etiket = true } = {}) {
  const B = TUR[tur], n = B.x.length, grup = new THREE.Group(), t = new Topla(), uclar = {}, oynar = {}, S = M.celik();
  const pet = bir('petg', () => new THREE.MeshPhysicalMaterial({ color: '#26282b', roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.45, bumpScale: 0.6, bumpMap: (() => { const d = doku(8, 8, (c) => { for (let i = 0; i < 20; i++) { const g = c.createLinearGradient(0, i * 0.4, 0, i * 0.4 + 0.4); g.addColorStop(0, '#666'); g.addColorStop(0.5, '#ddd'); g.addColorStop(1, '#666'); c.fillStyle = g; c.fillRect(0, i * 0.4, 8, 0.4); } }, 16, { veri: true }); d.wrapS = d.wrapT = THREE.RepeatWrapping; d.repeat.set(0.125, 0.125); return d; })() }));
  t.e(gCek(yuvarlakDik(B.en, 22, 3), 10, 0.5, 2, 8).rotateX(-PI / 2), pet, 0, -5, 0);
  B.x.forEach((x, i) => {
    const y0 = UST - 1, d = [[2.45, y0]]; for (let y = y0 + 0.5; y < UC - 1.2; y += 1.05) d.push([2.5, y], [2.14, y + 0.52]); d.push([2.4, UC - 0.7], [1.85, UC], [0, UC]); t.e(gTorna(d, 'y', 14, { kes: 60 }), S, x, 0, 0);
    t.e(gTorna([[3.3, UST + 0.02], [2.6, UST + 0.02]], 'y', 24), M.ic(), x, 0, 0);
    const k = kopru ? kopruPabuc(n, i) : 0, y = UST + k * PB.T, ad = 'S' + (i + 1), g = new THREE.Group(), q = new Topla(); takimEkle(q, 0, 0, 0, 0.3 + i * 0.9); q.bitir(g, 'takim:' + ad); g.position.set(x, y, 0); g.visible = !acik.includes(ad); grup.add(g); oynar['takim:' + ad] = g;
    const on = kopru && kopruler(n).filter((c) => c.a === i || c.b === i).find((c) => c.yan > 0), a = on ? (on.a === i ? -1 : 1) * 0.86 : 0;
    uclar[ad] = { konum: V(x, y, 0), yon: V(0, -1, 0), tur: 'saplama', tepe: V(x, UC, 0), cikis: V(Math.sin(a), 0, Math.cos(a)), etiket: B.harf + (i + 1), kopruSayisi: k };
  });
  if (kopru) for (const c of kopruler(n)) {
    const s = c.yan, xa = B.x[c.a], xb = B.x[c.b], ya = UST + c.ka * PB.T, yb = UST + c.kb * PB.T, da = s > 0 ? EG : PI - EG, db = s > 0 ? -EG : PI + EG; pabucEkle(t, xa, ya, 0, da); pabucEkle(t, xb, yb, 0, db);
    const L = PB.kilif[1] - 5, p = (x, y, d, r) => V(x + Math.sin(d) * r, y + PB.eks, Math.cos(d) * r), m = (xa + xb) / 2, u = V(m, (ya + yb) / 2 + PB.eks + (s > 0 ? 5 : 1.2), s * (L + 10.4)), yolu = new THREE.CurvePath(), k = 7.4; yolu.add(new THREE.CubicBezierCurve3(p(xa, ya, da, L), p(xa, ya, da, L + 9.5), V(u.x - k, u.y, u.z), u)); yolu.add(new THREE.CubicBezierCurve3(u, V(u.x + k, u.y, u.z), p(xb, yb, db, L + 9.5), p(xb, yb, db, L)));
    t.e(gBoru(yolu, 2.2, 30, 12), mal(TEL[B.renk], { roughness: 0.5 }));
  }
  t.bitir(grup, 'bara');
  // yapıştırma etiket: ayrı nesne, açılıp kapanır
  const e = new THREE.Group(), r = zar(4); e.name = 'etiket'; B.x.forEach((x, i) => {
    const ad = B.harf + (i + 1), m = bir('baraEtiket' + ad, () => new THREE.MeshStandardMaterial({ roughness: 0.6, map: doku(11, 7.4, (c) => { c.fillStyle = '#fbfaf4'; c.fillRect(0, 0, 11, 7.4); yaz(c, ad, 5.5, 3.95, 6.6, { renk: '#16181a', kalin: 700 }); }, 26) }));
    const a = new THREE.Mesh(new THREE.PlaneGeometry(11, 7.4), m); const on = kopru && kopruler(n).find((c) => c.yan > 0 && (c.a === i || c.b === i)); a.position.set(x + (on ? (on.a === i ? -6 : 6) : 0) + (r() - 0.5) * 0.5, 0, 11.06); a.rotation.z = (r() - 0.5) * 0.04; a.receiveShadow = true; e.add(a);
  }); e.visible = etiket; grup.add(e); oynar.etiket = e;
  return { grup, uclar, oynar };
}
