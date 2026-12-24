// Tezgâhta kalın tel eki: sigorta yuvasının ilmeği kesilir, makaron geçirilir, lehimlenir, makaron büzülür. Durum: S.tz4 { ilmek: 'var' | 'kesik', ek: 'ayri' | 'sarili' | 'lehimli', dar: 0 | 1 }
// Adım alanı ekTezgah: true. Her şey masanın üstünde ya da iki tutucuda durur (havada parça yok).
import * as THREE from 'three';
import { Parca, donus, MASA } from '../../dunya.js';
import { PARCALAR } from '../../parca-kayit.js';
import { V, kutu, silindir, torna, mal, M } from '../../yardim.js';

const X = V(1, 0, 0), Y = V(0, 1, 0), Z = V(0, 0, 1), E0 = V(25, MASA + 14, 556), KAY = 16, TEL_BOY = 210;
const QX = new THREE.Quaternion().setFromUnitVectors(Z, X), YATIK = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, -1, 0), V(0, 0, -1), X));   // yuva yan yatar, ilmek izleyene doğru

/** Yan keski: kesen ağız 0'da, ağız +Y'ye, kollar −Y'ye. Biçim: yaygın 150 mm yan keski (temsili) */
PARCALAR.kesici = { bilgi: { kimlik: 'kesici', ad: 'Yan keski', gorev: 'Tel keser.' }, yap() {
  const g = new THREE.Group(), oynar = {}, celik = M.koyuCelik(), kol = mal('#c8342b', { roughness: 0.45 });
  for (const s of [-1, 1]) {
    const c = new THREE.Group(), sek = new THREE.Shape([[0, -20], [7.5, -17], [9, -6], [6.6, 5], [2.6, 10], [0.7, 10.6], [0.05, 9], [0.05, -4], [0, -8]].map(([x, y]) => new THREE.Vector2(x, y))), geo = new THREE.ExtrudeGeometry(sek, { depth: 5, bevelEnabled: true, bevelSize: 0.5, bevelThickness: 0.5, bevelSegments: 2, curveSegments: 4 }); geo.translate(0, 13, -2.5);
    const a = new THREE.Mesh(geo, celik); a.castShadow = a.receiveShadow = true; a.scale.x = s; if (s < 0) { a.material = celik.clone(); a.material.side = THREE.DoubleSide; } c.add(a);
    const e = new THREE.CatmullRomCurve3([V(s * 3, 0, 0), V(s * 8, -14, 0), V(s * 13.5, -36, 0), V(s * 13, -66, 0), V(s * 9.5, -94, 0)]), k = new THREE.Mesh(new THREE.TubeGeometry(e, 40, 4.6, 14), kol); k.castShadow = true; c.add(k); const u = new THREE.Mesh(new THREE.SphereGeometry(4.6, 14, 10), kol); u.position.set(s * 9.5, -94, 0); c.add(u); c.position.y = -13; const q = new THREE.Group(); q.add(c); g.add(q); oynar[s < 0 ? 'sol' : 'sag'] = q;
  }
  g.add(silindir(4.2, 4.2, 8, M.celik(), 0, -13, 0, 'z', 24)); /** 0 kapalı … 1 açık: ağız iki yana açılır */ const ac = (k) => { oynar.sol.rotation.z = 0.2 * k; oynar.sag.rotation.z = -0.2 * k; oynar.sol.position.x = -2.7 * k; oynar.sag.position.x = 2.7 * k; }; ac(1);
  return { grup: g, uclar: {}, oynar, ac };
} };
/** ek16'nın yalnız makaronu: tek başına taşınabilsin */
PARCALAR.makaron16 = { bilgi: { kimlik: 'makaron16', ad: 'Makaron', gorev: 'Isınınca büzülür, lehimi örter.' }, yap(T, y, { renk = 'siyah' } = {}) { const m = PARCALAR.ek16.yap(T, y, { makaron: 'bol', makaronRenk: renk }), g = new THREE.Group(); g.add(m.oynar.makaron); return { grup: g, uclar: {}, oynar: {}, daralt: m.daralt }; } };

export class TezgahEk {
  constructor(D, o = {}) {
    const r = o.renk || 'kirmizi', yeni = (m, s, b) => { const p = new Parca(D, m, s, b); p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; return p; }, by = { ad: 'Sigorta yuvası, boş', gorev: 'Sigortası ilk elektrik gününde takılacak.' }, be = { ad: 'Lehimlenen ek', gorev: 'Yuvanın kuyruğunu hattın teline bağlar.' };
    this.D = D; this.ilmek = yeni('sigorta-yuvasi', { ilmek: true, renk: r }, by); this.yuva = yeni('sigorta-yuvasi', { kuyrukA: 45, kuyrukB: 45, soyma: 7, renk: r }, by); this.tel = yeni('tel16', { awg: 16, renk: r, soyma: 6, boy: TEL_BOY }, { ad: 'G14 kırmızı teli', gorev: 'Öbür ucu A kartının IN+ vidasına gidecek.' });
    this.sar = yeni('ek16', { durum: 'sarili', renk1: r, renk2: r, boy: 19 }, be); this.leh = yeni('ek16', { durum: 'lehimli', renk1: r, renk2: r, boy: 19 }, be); this.hepsi = [this.ilmek, this.yuva, this.tel, this.sar, this.leh];
    this.ayak = new THREE.Group(); const ag = mal('#4a5058', { roughness: 0.6 }), ls = mal('#23262b', { roughness: 0.85 }); for (const x of [E0.x - 42, E0.x + 86]) { const h = 14; this.ayak.add(kutu(16, 3, 22, ag, x, MASA + 1.5, E0.z, 1), kutu(7, h - 4.4, 7, ag, x, MASA + (h - 1.4) / 2 + 0.8, E0.z, 0.8), kutu(8, 2.6, 8, ls, x, E0.y - 2.8, E0.z, 0.6), kutu(8, 2.6, 8, ls, x, E0.y + 2.8, E0.z, 0.6), torna([[0, 0], [2.6, 0], [2.6, 3], [0, 3.4]], M.celik(), 'y', 18).translateX(x).translateY(E0.y + 4).translateZ(E0.z)); } this.ayak.traverse((a) => { a.userData.ad = ['Tel tutucu', 'İki teli lehimlerken yerinde tutar.']; }); this.ayak.visible = false; D.s.add(this.ayak);
  }
  /** Kesik yuvanın ve hat telinin yeri; ek yapılınca iki yana 16 mm açılırlar */
  kur(S, a, hemen) {
    const acik = !!a?.ekTezgah, t = S.tz4 || {}, k = t.ilmek === 'kesik', bag = t.ek !== 'ayri', s = bag ? 0 : KAY, g = (p, v) => { p.hG = acik && v ? 1 : 0; p.hS = 0; if (hemen || !acik) { p.u.gor.value = p.hG; p.grup.visible = p.hG > 0; } }; this.acik = acik; this.ayak.visible = acik && k; if (!acik) { for (const p of this.hepsi) g(p, 0); return; }
    g(this.ilmek, !k); g(this.yuva, k); g(this.tel, k); g(this.sar, k && bag); g(this.leh, k && bag); const d = V(0, MASA + 5.4, 522); this.ilmek.git(V(E0.x - 35, d.y, d.z), YATIK, true); this.yuva.git(V(E0.x - 79.4 + s, E0.y, E0.z), QX.clone(), hemen); this.tel.git(V(E0.x + 19 - s, E0.y, E0.z), QX.clone(), hemen); for (const p of [this.sar, this.leh]) p.git(E0, QX.clone(), true); this.lehim(t.ek === 'lehimli' ? 1 : 0); this.dar(t.dar ? 1 : 0);
  }
  lehim(k) { this.lk = k; this.leh.hG = this.acik && k > 0.02 ? k : 0; this.leh.u.gor.value = this.leh.hG; this.leh.grup.visible = k > 0.02; }
  dar(k) { const m = this.D.tas.makaron; if (m && m.dk !== k) { m.dk = k; m.m.daralt(k); } }
  /** Taşınırların yeri: makaron telde / ekte; keskinin ağzı imleçte */
  yer(k, y) { return { p: y === 'yer:ek' ? E0.clone() : V(E0.x + 60, E0.y, E0.z), q: QX.clone() }; }
  durus(k) { if (k === 'makaron') return QX.clone(); const e = this.D.ekranda(0, 0); return donus(Y, Z, V(0, 0.2, -1).normalize(), e.f.clone().negate()); }
  hedefler(is, S) {
    const d = V(E0.x - 35, MASA + 5.4, 522); if (is.nesne === 'p:kesici') return [{ id: 'yer:ilmek', konum: d.clone().add(V(0, 0, 80)), yon: null, yaklas: 8 }, { id: 'yer:dip', konum: d.clone().add(V(21, 0, 3)), yon: null, yaklas: 8 }];
    if (is.nesne === 'p:makaron') return S.p?.makaron ? [{ id: 'yer:ek', konum: E0.clone(), yon: null, yaklas: 8, comert: true }] : [{ id: 'yer:tel', konum: V(E0.x + 6, E0.y, E0.z), yon: null, yaklas: 8 }];
    if (is.tur === 'lehim') return [{ id: 'ek:g14', konum: E0.clone().add(V(0, 1.6, 0)), yon: null, yaklas: 8 }]; if (is.tur === 'isit') return [{ id: 'ek:g14', nokta: E0.clone(), konum: E0.clone().addScaledVector(this.D.aletYonu('isitabancasi').yon, -17), yon: null, yaklas: 10 }]; return [];
  }
  /** Ekrandaki adlar */
  etiketle(is, ekle) { if (is.nesne === 'p:kesici') { ekle('ortasından', V(E0.x - 35, MASA + 5.4, 602), 'hedef', 0, 40); return; } if (this.yuva.hG) { ekle('sigorta yuvası', this.yuva.p.clone(), '', 0, 44); ekle('karta giden tel', V(E0.x + 78, E0.y, E0.z), '', 0, 44); if (/^(lehim|isit)$/.test(is.tur)) ekle('ek: iki telin sarıldığı yer', E0.clone(), 'hedef', 0, 44); } }
}
