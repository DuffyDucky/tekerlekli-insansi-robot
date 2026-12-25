// Kart yapımı dünyası: kart mengenede durur ve çevrilir, parça deliğine oturur, lehim gerçekten akıp koni olur. DunyaTezgah'ın üstüne kurulur; dersin SAHNE verisini okur.
// SAHNE'ye ekler: orta: [x, z] (mengenenin yeri)   tut: { düzen: { kart: 'kd', mengene: 'mg', zKay } }   tasinir[…].kart: kart ekseninde taşınır
// Durum: yuz 'ust' | 'alt' | 'yan'   tak[kart]: 'hepsi' | { parça: 1 }   leh[kart]: 'hepsi' | { parça: lehimli bacak sayısı | 'hepsi' }   yol[kart]: 'hepsi' | { 'yol:V+': 1 }   et[kart]: kalem yazıları
//        havya / tel: aletin durduğu birleşim ('bir:kd:BAS1.0')   egri: eğik başlık (radyan)   kopru: köprülenmiş iki ada   buk: yatırılmış bacak   kes: { 'C1.0': 1 }
// Hedefler: 'yer:kd:KL1' (parçanın deliği)   'bir:kd:BAS1.0' (bacak + ada birleşimi, 0'dan)   'ada:…' (yalnız adanın kenarı)   'ucu:…' (yalnız bacağın ucu)   'havya' (havyanın ucu)   'boy:kd:BARA+' (boydan boya lehim)
import * as THREE from 'three';
import { Parca, MASA } from '../../dunya.js';
import { PARCALAR } from '../../parca-kayit.js';
import { V, kutu } from '../../yardim.js';
import { EK_AD } from '../../adlar.js';
import { sur } from '../../ses.js';
import { DunyaTezgah } from './dunya-tezgah.js';
import { YER, kartOlc } from './kart-olcer.js';

const X1 = V(1, 0, 0), PI = Math.PI, DON = (r = [0, 0, 0]) => new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), YUM = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }, KY = 58;
/** Kartın mengenedeki duruşu: yarım tur birimi. alt: bakır yüz yukarı ve izleyene eğik */
export const YUZ = { ust: 0.13, alt: -0.8, yan: -0.5 };
const OLCEK = { havya: 0.34, lehimteli: 0.52, yankeski: 0.36 }, TUT_Y = { havya: [92, 76], lehimteli: [46, 24], yankeski: [98, 70] };

// ------------------------------------------------------------------------------------------------ lehim konisi: k 0 … 1 arasında akar
const NA = 22, NU = 8, DIS = 1.0, BOY = 1.12, BAC = 0.34;
/** Lehim önce telin değdiği yanda boncuk olur, sonra adayı dolanır, en son bacağa tırmanıp içbükey koniye oturur. yon: telin geldiği yan (radyan) */
export function koniYaz(g, k, yon = PI) {
  const p = g.attributes.position, b = 1 - YUM((k - 0.5) / 0.5); let n = 0;
  for (let i = 0; i <= NA; i++) { const a = i / NA * 2 * PI, d = Math.abs(Math.atan2(Math.sin(a - yon), Math.cos(a - yon))) / PI, s = YUM(k * 1.75 - d * 0.75), R = 0.2 + (DIS - 0.2) * s * (1 + 0.12 * b * (1 - d)), H = BOY * s * (0.55 + 0.45 * YUM((k - 0.3) / 0.7)); for (let u = 0; u <= NU; u++) { const t = u / NU, r = R + (Math.min(BAC, R) - R) * t, y = H * ((1 - b) * t ** 2.1 + b * Math.sin(t * PI / 2)); p.setXYZ(n++, Math.cos(a) * r, y, Math.sin(a) * r); } }
  p.needsUpdate = true; g.computeVertexNormals(); { const q = g.attributes.normal; for (let u = 0; u <= NU; u++) { const e = NA * (NU + 1) + u, x = q.getX(u) + q.getX(e), y = q.getY(u) + q.getY(e), z = q.getZ(u) + q.getZ(e), L = Math.hypot(x, y, z) || 1; q.setXYZ(u, x / L, y / L, z / L); q.setXYZ(e, x / L, y / L, z / L); } } return g;
}
export function koniGeo(k = 1, yon) { const g = new THREE.BufferGeometry(), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NA + 1) * (NU + 1) * 3), 3)); for (let i = 0; i < NA; i++) for (let u = 0; u < NU; u++) { const a = i * (NU + 1) + u, b = a + NU + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } g.setIndex(ix); return koniYaz(g, k, yon); }

// ------------------------------------------------------------------------------------------------ küçük modeller
const KOPYA = {}, kopya = (T, y, kart) => (KOPYA[kart] ||= PARCALAR[{ kd: 'dagitim-karti', ky: 'arayuz-karti' }[kart]].yap(T, y, { yapim: true, ayri: 'hepsi', altDetay: false }));
/** Kartın tek parçası, kartın kendi modelinden: yerine oturunca görüntü değişmez. Başlangıç noktası oturduğu yer. ters: yanlış yöne dönük eşi */
PARCALAR['kart-parcasi'] = { bilgi: { kimlik: 'kart-parcasi', ad: 'Kart parçası', gorev: 'Karta lehimlenecek.' }, yap(T, y, { kart = 'kd', id, ters = false } = {}) {
  const a = kopya(T, y, kart).oynar['parca:' + id].clone(), g = new THREE.Group(); a.position.set(0, 0, 0); a.rotation.set(0, ters ? PI : 0, 0); a.visible = true; a.traverse((m) => { if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map((x) => x.clone()) : m.material.clone(); }); g.add(a); return { grup: g, uclar: {}, oynar: {} };
} };
PARCALAR.sunger = { bilgi: { kimlik: 'sunger', ad: 'Parça süngeri', gorev: 'Parçalar bacaklarından saplanır, yuvarlanıp kaybolmaz. Öneri.' }, yap(T, y, { en = 96, derin = 26, boy = 34 } = {}) {
  const g = new THREE.Group(); g.add(kutu(en + 6, boy - 9, derin + 6, new THREE.MeshStandardMaterial({ color: '#8d6a45', roughness: 0.8 }), 0, (boy - 9) / 2, 0, 1.6), kutu(en, 10, derin, new THREE.MeshStandardMaterial({ color: '#3a3f46', roughness: 0.95 }), 0, boy - 5, 0, 1.4)); return { grup: g, uclar: {}, oynar: {} };
} };
/** Dokuz kat büyütülmüş lehim: iki bakır ada, iki bacak */
PARCALAR['lehim-ornek'] = { bilgi: { kimlik: 'lehim-ornek', ad: 'Büyütülmüş lehim', gorev: 'Kartın bakır yüzünden dokuz kat büyük.' }, yap(T, y, { tur = 'iyi' } = {}) {
  const m = PARCALAR['lehim-noktasi'].yap(T, y, { tur }), g = new THREE.Group(); m.grup.scale.setScalar(9); m.grup.position.set(-11.4, 3, 0); g.add(m.grup, kutu(54, 3, 30, new THREE.MeshStandardMaterial({ color: '#b05c26', roughness: 0.62 }), 0, 1.5, 0, 0.8)); return { grup: g, uclar: { tepe: { konum: V(-11.4, 12, 0), yon: V(0, -1, 0) } }, oynar: {} };
} };

export class DunyaKart extends DunyaTezgah {
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); this.D = { ...this.D, parcalar: Object.fromEntries(Object.entries(this.D.parcalar).map(([k, o]) => [k, { ...o }])) }; const D = this.D;
    this.C = V(D.orta[0], MASA + KY, D.orta[1]); this.kY = this.kH = YUZ.ust; this.mengenede = null; this.adaK = 0; this.canliK = 0; this.YER.kd = V(72, 193.3, 205);
    { const p = (this.alet.yankeski = new Parca(this, 'yan-keski', {}, { ad: 'Yan keski', gorev: 'Lehimden sonra uzun kalan bacağı keser.' })); p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; EK_AD['alet:yankeski'] = 'yan keski'; } { const h = this.alet.havya.m, f = h.isi; h.isi = (k) => { f(k); this.isiyor = k; }; } EK_AD.topuz = 'mengenenin topuzu'; for (const [k, s] of Object.entries(D.ornekAd || {})) EK_AD['ornek:' + k] = s;
    // ölçüm yerleri kart modelinin kendi uçlarından
    for (const [k, l] of Object.entries(YER)) for (const [u, [, , model]] of Object.entries(l)) this.P[k].uclar['olc:' + u] = this.P[k].uclar[model];
    { const u = this.P.kp.uclar, l = Object.keys(u).filter((x) => x.startsWith('delik:')).reverse() /* kart ters dönünce V+ üstte kalır: ilk bacak odur */; { const g = this.P.kp.oynar.sagLehim, n = l.length, M = l.map((_, i) => { const m = new THREE.Matrix4(); g.getMatrixAt(i, m); return m; }); M.forEach((m, i) => g.setMatrixAt(n - 1 - i, m)); } this.kpAda = l.map((x) => x.replace('delik', 'ada')); u['yer:sag'] = { konum: u[l[0]].konum.clone().add(u[l[l.length - 1]].konum).multiplyScalar(0.5), yon: V(0, -1, 0) }; this.kbAda = Object.keys(this.P.kb.uclar).filter((x) => x.startsWith('ada:')); }
    // bacakların bakır yüzdeki yerleri (kart ekseninde), sıraları lehim sırasıyla aynı
    this.ada = {}; for (const k of ['kd', 'ky']) { const l = (this.ada[k] = {}); for (const u of Object.values(this.P[k].uclar)) if (u.tur === 'ada' && u.parca) (l[u.parca] ||= []).push(u.konum); } this.ada.kp = { SAG: this.kpAda.map((x) => this.P.kp.uclar[x].konum) }; this.ada.kb = { BAS: this.kbAda.map((x) => this.P.kb.uclar[x].konum) };
    const kg = koniGeo(1); for (const k of ['kd', 'ky']) for (const [ad, a] of Object.entries(this.P[k].oynar)) if (ad.startsWith('lehim:')) this.koniTak(a, kg); this.koniTak(this.P.kp.oynar.sagLehim, kg); this.koniTak(this.P.kb.oynar.lehim, kg);
    // akan lehim, ısınan ada, köprüler, yatırılmış bacak, uzun bacaklar
    const lm = new THREE.MeshStandardMaterial({ color: '#dfe3e6', metalness: 1, roughness: 0.16 }), ad = (m, a, b) => { m.traverse((x) => { if (x.isMesh) { x.userData.ad = [a, b]; x.castShadow = x.receiveShadow = true; } }); m.visible = false; return m; };
    this.koni = ad(new THREE.Mesh(koniGeo(0.01), lm), 'Erimiş lehim', 'Bakıra ve bacağa birlikte tutunur.'); this.koni.frustumCulled = false; this.koniG = ad(new THREE.Group(), '', ''); this.koniG.add(this.koni); this.koni.visible = true;
    this.isiHalka = ad(new THREE.Mesh(new THREE.RingGeometry(0.34, 1.16, 30).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })), 'Isınan ada', 'Havya adayı ve bacağı birlikte ısıtıyor.');
    const kopru = () => PARCALAR['lehim-noktasi'].yap(THREE, null, { tur: 'kopru', ada: false, bacak: false }); this.kopru = kopru(); ad(this.kopru.grup, 'Lehim köprüsü', 'İki komşu adayı birleştirir. Burada istenmiyor.'); this.kopru2 = kopru(); ad(this.kopru2.grup, 'İsteyerek yapılan köprü', 'İki direncin bacağını birleştirir.');
    { const [a, b] = [this.ada.kd.BAS3[0], this.ada.ky.R2[1]]; this.kopru.grup.position.copy(a); this.kopru.grup.rotation.x = PI; this.P.kd.grup.add(this.kopru.grup); this.kopru2.grup.position.copy(b); this.kopru2.grup.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(0, 0, 1), V(0, -1, 0), X1)); this.P.ky.grup.add(this.kopru2.grup); }
    const kal = new THREE.MeshStandardMaterial({ color: '#c3c8cc', metalness: 0.9, roughness: 0.34 }), cubuk = (a, b, r = 0.3) => { const L = a.distanceTo(b), m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L, 10), kal); m.position.copy(a).add(b).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return m; };
    { const a = this.ada.ky.R2[1], b = this.ada.ky.R3[0], g = new THREE.Group(); g.add(cubuk(a.clone().add(V(0, 0.4, 0)), a.clone().add(V(0, -0.45, 0))), cubuk(a.clone().add(V(0, -0.42, 0)), b.clone().add(V(0, -0.42, 0.55)))); this.bukBacak = ad(g, 'Yatırılmış bacak', 'Dirençten çıkan bacak komşu adaya yatırıldı.'); this.P.ky.grup.add(g); }
    this.uzun = {}; this.ada.kd.C1.forEach((p, i) => { const m = (this.uzun['C1.' + i] = ad(cubuk(p.clone().add(V(0, -1, 0)), p.clone().add(V(0, i ? -7 : -8.6, 0)), 0.32), 'Uzun kalan bacak', 'Lehimden sonra kesilir.')); this.P.kd.grup.add(m); });
  }
  koniTak(a, g) { a.geometry = g; a.frustumCulled = false; }
  // ------------------------------------------------------------------------------------------------ duruş
  tutQ(k = this.kH) { return new THREE.Quaternion().setFromAxisAngle(X1, k * PI); }
  tutP(t, k = this.kH) { const m = this.P[t.kart].m; return V(0, -((m.altY ?? -0.8) + 0.8), t.zKay || 0).applyQuaternion(this.tutQ(k)).add(this.C); }
  get oturuyor() { return super.oturuyor || (!!this.mengenede && !this.evirEl && Math.abs(this.kY - this.kH) > 0.012); }
  kur(S, hemen = false) {
    if (this.motor.bitti && !this.adimTut && this.D.son) S = { ...S, ...this.D.son }; const once = this.S, D = this.D, t = (this.mengenede = D.tut[S.duzen] || null); this.kH = YUZ[S.yuz] ?? YUZ.ust; this.evirEl = false; if (hemen || once?.duzen !== S.duzen) this.kY = this.kH;
    if (t) { const o = D.parcalar[t.kart], p = this.tutP(t); o.yer = [p.x, p.y - MASA, p.z]; o.don = [this.kH * PI, 0, 0]; }
    if (!this.adimTut || once?.duzen !== S.duzen) this.sarj = null; this.canliK = 0; this.canliH = null; this.koniG.visible = this.kopru2.grup.visible = false; if (!S.havya) this.isiK = 0; this.kartYaz(S);
    if (once && !hemen) for (const k of Object.keys(S.kes || {})) if (!once.kes?.[k] && once.duzen === S.duzen) this.kesildi(k);
    super.kur(S, hemen); this.durusYaz();
  }
  /** Kart modellerinin hangi parçası, lehimi, teli yerinde */
  kartYaz(S) {
    for (const k of ['kd', 'ky']) { const p = this.P[k], T = S.tak?.[k] || {}, L = S.leh?.[k] || {}, Y = S.yol?.[k] || {}; for (const ad of Object.keys(p.oynar)) { const [tur, ...r] = ad.split(':'), id = r.join(':'); if (tur === 'parca') p.m.tak(id, T === 'hepsi' || !!T[id]); else if (tur === 'yol') p.oynar[ad].visible = Y === 'hepsi' || !!Y[ad]; else if (tur === 'lehim') this.say(p.oynar[ad], !(T === 'hepsi' || T[id]) ? 0 : L === 'hepsi' || L[id] === 'hepsi' ? p.oynar[ad].userData.say : L[id] || 0); } p.m.etiketli(!!S.et?.[k]); }
    const n = (x, h) => (x === 'hepsi' ? h : x || 0); this.P.kp.m.sagTak(!!S.tak?.kp?.SAG, 0); this.say(this.P.kp.oynar.sagLehim, n(S.leh?.kp?.SAG, 6)); this.P.kb.m.baslikTak(!!S.tak?.kb?.BAS, 0); this.say(this.P.kb.oynar.lehim, n(S.leh?.kb?.BAS, 8));
    this.egriYaz(S.egri || 0); this.kopru.grup.visible = !!S.kopru; this.kopru.grup.scale.set(1, 1, 1); this.bukBacak.visible = !!S.buk; if (S.buk === 2) { this.kopru2.grup.visible = true; this.kopru2.erit(1); }
    for (const [k, m] of Object.entries(this.uzun)) m.visible = !!S.tak?.kd?.C1 && S.tak.kd !== 'hepsi' && !S.kes?.[k.replace('.', '_')]; this.P.dB?.m.etiketli?.(!!S.et?.dB);
  }
  /** Tek bacağı lehimli başlık: o bacak yerinde, öbür ucu karttan kalkık */
  egriYaz(e) { const b = this.P.kd.oynar['parca:BAS1'], y = (this.egriY ??= b.position.y); b.rotation.set(0, 0, e); b.position.y = y + 2.54 * Math.sin(e); }
  say(a, n) { if (a.count === n) return; a.count = n; a.instanceMatrix.needsUpdate = true; }
  /** Mengene ve içindeki kart, kY açısında */
  durusYaz() { const t = this.mengenede; if (!t) return; const p = this.P[t.kart], m = this.P[t.mengene]; m.m.cevir(this.kY); p.p.copy(this.tutP(t, this.kY)); p.q.copy(this.tutQ(this.kY)); p.yaz(); m.grup.updateMatrixWorld(true); }
  kesildi(k) { const [id, i] = k.split('_'), h = this.adaYer(`bir:kd:${id}.${i}`); this.kilifDustu(h.konum.clone().addScaledVector(h.n, 5), h.n, '#c3c8cc', 0.32); const y = this.alet.yankeski.m; this.canlandir(0.16, (t) => y.kes(1 - t), () => this.canlandir(0.4, (t) => y.kes(t))); }
  guncelle(dt) {
    if (!this.evirEl) { const f = this.kH - this.kY; this.kY = Math.abs(f) < 0.002 ? this.kH : this.kY + Math.sign(f) * Math.min(Math.abs(f), dt * Math.max(0.05, Math.min(1.1, Math.abs(f) * 5))); }
    super.guncelle(dt); this.durusYaz(); const S = this.S; if (!S) return;
    // ısınan ada: havya değdikçe turuncuya döner, çekilince soğur
    { const b = this.motor.acik[0], el = this.isiyor && b?.tur === 'isitbakir' ? b.hedef : null, h = el || S.havya; if (h) this.isiYer = h; const hedef = el ? this.isiyor : S.havya ? 1 : 0; this.adaK += (hedef - this.adaK) * (1 - Math.exp(-dt / (hedef > this.adaK ? 0.08 : 0.5))); const g = this.isiYer && this.adaK > 0.02 && this.adaYer(this.isiYer); this.isiHalka.visible = !!g; if (g) { if (this.isiHalka.parent !== g.grup) g.grup.add(this.isiHalka); this.isiHalka.position.copy(g.yerel).add(V(0, -0.06, 0)); this.isiHalka.rotation.x = PI; this.isiHalka.material.opacity = 0.62 * this.adaK; }
      const k = el ? this.isiyor : 0; if (S.egri && el) this.egriYaz(S.egri * (1 - YUM((k - 0.45) / 0.5))); if (S.kopru && el) { const q = 1 - YUM((k - 0.4) / 0.55); this.kopru.grup.scale.set(1, Math.max(0.02, q), 0.35 + 0.65 * q); this.kopru.grup.visible = q > 0.04; } this.isiyor = 0; }
    // kondansatör doluyor: ekran ve bip zamanla değişir
    if (this.sarj && this.alet.multimetre.hG) { const s = this.sarj, o = kartOlc(S, s.p, s.q, S.kadran, this.zaman - s.t0); this.alet.multimetre.m.yaz(o.ekran); if (o.bip !== s.bip) { s.bip = o.bip; sur('bip', o.bip); } }
  }
  /** Bakır yüzde çalışırken kartın kendi adı fareyi izlemez: kutu, bakılacak birleşimi örterdi */
  adBul(ray) { const a = super.adBul(ray), t = this.mengenede; return a && t && this.S?.yuz !== 'ust' && [this.D.parcalar[t.kart].ad, 'Erimiş lehim', 'Isınan ada'].includes(a.ad) ? null : a; }
  /** Uçlar değdi (etkilesim.js olcCanli): kondansatör varsa saat başlar */
  olcAnlik(o, S, p, q) { this.sarj = o?.sarj ? { p, q, t0: this.zaman, bip: null } : null; }
  // ------------------------------------------------------------------------------------------------ yerler
  /** 'bir:kd:BAS1.0' → { konum, n (bakırdan dışa), yerel, grup } */
  adaYer(h) { const [, k, r] = h.split(':'), p = this.P[k], q = p.hq, dun = (v) => v.clone().applyQuaternion(q).add(p.hp), n = V(0, -1, 0).applyQuaternion(q); let y; if (r === 'buk') y = this.ada.ky.R2[1].clone().add(this.ada.ky.R3[0]).multiplyScalar(0.5); else if (r === 'kopru') y = this.ada.kd.BAS3[0].clone().add(this.ada.kd.BAS3[1]).multiplyScalar(0.5); else { const i = r.lastIndexOf('.'); y = this.ada[k][r.slice(0, i)][+r.slice(i + 1)]; } return { konum: dun(y), n, yerel: y, grup: p.grup }; }
  /** Aletin ucu birleşimde nereye değer: havya sağdan, tel soldan */
  birKonum(h, ad) { const a = this.adaYer(h), e = this.ekranda(0, 0), g = /buk|kopru/.test(h) ? 0.5 : 0.42; return a.konum.clone().addScaledVector(e.r, ad === 'havya' ? g : ad === 'lehimteli' ? -g - 0.12 : 0).addScaledVector(a.n, ad === 'yankeski' ? 1.7 : 0.35); }
  yerBul(h) {
    if (h === 'men') return { konum: this.C.clone(), yon: V(0, -1, 0) }; const [t, k, r] = h.split(':'); if (t === 'yer') { const p = this.P[k], u = p.uclar['yer:' + r]; return { konum: u.konum.clone().applyQuaternion(p.hq).add(p.hp), yon: V(0, -1, 0).applyQuaternion(p.hq) }; }
    if (t === 'bir') return { konum: this.adaYer(h).konum, yon: this.adaYer(h).n.negate() }; if (t === 'kart') { const p = this.P[k], o = this.D.parcalar[k]; return { konum: p.hp.clone().add(V(...(o.etYer || [0, 8, 0]))), yon: V(0, -1, 0) }; } return super.yerBul(h);
  }
  hedefler(a) {
    const b = this.motor.acik[0], l = [], e = this.ekranda(0, 0); if (b.tur === 'koy') { for (const h of a.yerler) { const y = this.yerBul(h); l.push({ id: h, konum: y.konum, yon: y.yon, yaklas: h.startsWith('yer') ? 9 : 6, dar: a.darYer, genis: !a.darYer && !h.startsWith('yer') }); } return l; }
    if (['isitbakir', 'lehim', 'kes'].includes(b.tur)) {
      const ad = b.nesne.split(':')[1]; if (b.hedef.startsWith('boy:')) { const [, k, id] = b.hedef.split(':'), n = this.ada[k][id].length, h = { id: b.hedef, konum: this.birKonum(`bir:${k}:${id}.0`, ad), nokta: this.adaYer(`bir:${k}:${id}.${n >> 1}`).konum, yon: null, yaklas: 5, comert: true }; this.boyH = { h, k, id, n }; return [h]; }
      for (const h of [...new Set([b.hedef, ...(b.oteki || a.oteki || [])])]) { const [t, k, r] = h.split(':'); if (h === 'havya') { const y = this.aletYonu('havya').yon; l.push({ id: h, konum: this.birKonum(this.S.havya, 'havya').addScaledVector(y, -4.6), yon: null, yaklas: 3, dar: true }); continue; }
        const q = `bir:${k}:${r}`, A = this.adaYer(q), kon = t === 'ada' ? A.konum.clone().addScaledVector(e.r, 0.5).addScaledVector(e.t, -1.15) : t === 'ucu' ? A.konum.clone().addScaledVector(A.n, 3).addScaledVector(e.t, 0.6) : this.birKonum(q, ad); l.push({ id: h, konum: kon, nokta: t === 'bir' ? A.konum.clone().addScaledVector(A.n, 0.4) : undefined, yon: null, yaklas: 4, dar: true }); } return l;
    }
    return super.hedefler(a);
  }
  // ------------------------------------------------------------------------------------------------ aletler
  aletYonu(ad) { const e = this.ekranda(0, 0), y = (r, t, f) => ({ yon: V().addScaledVector(e.r, r).addScaledVector(e.t, t).addScaledVector(e.f, f).normalize(), yan: e.r }); return ad === 'havya' ? y(-0.8, -0.22, 0.42) : ad === 'lehimteli' ? y(0.72, -0.52, 0.34) : ad === 'yankeski' ? y(-0.8, -0.2, 0.45) : super.aletYonu(ad); }
  aletPark(ad, hemen, kam) {
    if (!OLCEK[ad]) return super.aletPark(ad, hemen, kam); const p = this.alet[ad], y = this.aletYonu(ad), dur = { havya: this.S.havya, lehimteli: this.S.tel }[ad], a = this.motor.adim?.aletYer?.[ad] || { havya: [0.06, -0.2], lehimteli: [-0.3, -0.1], yankeski: [0.1, -0.1] }[ad]; p.hOlcek = OLCEK[ad] * (this.motor.gorunum?.kamera?.olcek || 1);
    const d = p.durus('uc', dur ? this.birKonum(dur, ad) : this.ekranda(a[0], a[1], 0.9).p, y.yon, y.yan); p.tau = 0.14; p.git(d.p, d.q, hemen);
  }
  /** Tel basılı: k 0 … 1 (etkilesim.js sicakYaz). Erken bırakınca akan lehim geri çekilmez */
  lehimle(k) {
    const b = this.motor.acik[0]; if (b?.tur !== 'lehim') return; if (this.canliH !== b.hedef) { this.canliH = b.hedef; this.canliK = 0; } this.canliK = k = Math.max(this.canliK, k); if (k < 0.01) return;
    if (b.hedef.startsWith('boy:')) { const { h, k: kart, id, n } = this.boyH, y = k * (n - 1), i = Math.min(n - 1, Math.floor(y + 0.35)), a = this.birKonum(`bir:${kart}:${id}.${Math.floor(y)}`, 'lehimteli'), c = this.birKonum(`bir:${kart}:${id}.${Math.min(n - 1, Math.floor(y) + 1)}`, 'lehimteli'); h.konum.copy(a.lerp(c, YUM(y - Math.floor(y)))); this.say(this.P[kart].oynar['lehim:' + id], k > 0.995 ? n : i); this.koniKoy(`bir:${kart}:${id}.${i}`, YUM((y + 0.35 - i) / 0.7) || 0.02); const H = this.alet.havya, d = H.durus('uc', h.konum.clone().addScaledVector(this.ekranda(0, 0).r, 1.1), this.aletYonu('havya').yon, this.aletYonu('havya').yan); H.tau = 0.05; H.git(d.p, d.q); return; }
    if (/buk$/.test(b.hedef)) { this.kopru2.grup.visible = true; this.kopru2.erit(k); return; } this.koniKoy(b.hedef, k);
  }
  koniKoy(h, k) { const a = this.adaYer(h); if (this.koniG.parent !== a.grup) a.grup.add(this.koniG); this.koniG.position.copy(a.yerel); this.koniG.rotation.x = PI; this.koniG.visible = true; koniYaz(this.koni.geometry, k, PI); this.koni.rotation.y = k * 1e-3; }
  // ------------------------------------------------------------------------------------------------ tutulan şeyler
  faz(b) { return b.tur === 'kes' ? 'tasi' : super.faz(b); }
  /** Mengene topuzu yukarı itilir: kartın ön kenarı kalkar, bakır yüz döner */
  evirYon(id) { return id === 'topuz' ? { x: 0, y: -1 } : null; }
  evirYaz(id, k) { if (id !== 'topuz') return super.evirYaz(id, k); this.evirEl = true; this.kY = YUZ.ust + (YUZ.alt - YUZ.ust) * k; }
  agac(id) { const [k, t] = id.split(':'); return k === 'ornek' ? this.P['ornek' + t].grup : k === 'alet' ? this.alet[t].grup : super.agac(id); }
  tutma(id) {
    const [k, t] = id.split(':'); if (id === 'topuz') return this.P[this.mengenede.mengene].uc('topuz').konum; if (k === 'ornek') return this.P['ornek' + t].uc('tepe').konum;
    if (k === 'alet' && TUT_Y[t]) { const [y1, y0] = TUT_Y[t], v = V(); for (let y = y1; ; y -= 4) { const p = t === 'yankeski' ? this.alet[t].m.oynar.cene2.localToWorld(V(13.4, y - 23, 0)) : this.alet[t].grup.localToWorld(V(0, y, 0)); /* yan keski sapından tutulur, iki sapın arasındaki boşluktan değil */ v.copy(p).project(this.sahne.kam); if (y <= y0 || (Math.abs(v.x) < 0.9 && Math.abs(v.y) < 0.84 && !this.panelde?.((v.x + 1) / 2 * this.sahne.w, (1 - v.y) / 2 * this.sahne.h, 34))) return p; } }
    return super.tutma(id);
  }
  /** Yazısı üstünde olan etikete ad yazılmaz: ad, B harfini örtüyordu */
  yaziliMi(id) { return id === 'p:etB'; }
  /** Birleşimden geri çekilen alet: önce tel, sonra havya */
  cekilen(id) { const [k, t] = id.split(':'), h = k === 'alet' && this.motor.acik?.[0]?.tur === 'cek' && { havya: this.S?.havya, lehimteli: this.S?.tel }[t]; return h ? { p: { grup: { position: this.tutma(id) } }, ev: this.birKonum(h, t), yon: this.aletYonu(t).yon.clone().negate() } : k === 'alet' ? null : super.cekilen(id); }
  tasi(id, konum, yon) {
    const [k, t] = id.split(':'); if (k === 'p') { const p = this.tas[t], o = this.D.tasinir[t]; this.tasinan = p; p.tau = 0.045; p.git(konum, o.kart ? this.tutQ().multiply(DON(o.don)) : DON(o.don)); return; }
    if (k === 'alet' && OLCEK[t]) { const p = this.alet[t], y = this.aletYonu(t), d = p.durus('uc', konum, y.yon, y.yan); this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); return; }
    super.tasi(id, konum, yon);
  }
  // ------------------------------------------------------------------------------------------------ etiketler
  etiketle({ a, ekle }) { for (const [h, s, dx = 0, dy = 0, sinif = 'kucuk'] of a.yazilar || []) { const [t, k] = h.split(':'), p = t === 'P' ? this.P[k]?.grup.position : /^(yer|bir|kart)$/.test(t) ? this.yerBul(h).konum : this.uc3(h).konum; if (p) ekle(s, p, sinif, dx, dy); } }
}
