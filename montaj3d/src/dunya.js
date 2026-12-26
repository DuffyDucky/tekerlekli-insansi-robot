// Dünya: durum → her parçanın üç boyutlu yeri. Kuralları bilmez; durum.js ne derse onu gösterir. Robot yan yatık: CAD x yukarı, robotun altı (−y) bize, önü (z) sola.
import * as THREE from 'three';
import { V, mal, ag } from './yardim.js';
import { DunyaTemel, durus, coz, kat, ara, yumusak } from './dunya-temel.js';
import { olculer } from './olcu.js';
import { dikler } from './sigma.js';
import { M4, M3, KAPLIN, BRAKET, MOTOR } from './duzeltme.js';
import { TEPSI, TEZGAH_Y, yama } from './sahne.js';
import { civata, pul, somun, alyan, anahtar, braket, kaplin, kap, etiket } from './modeller/baglanti.js';
import * as jgb37 from './modeller/jgb37.js';

const PI = Math.PI, der = PI / 180, Q = () => new THREE.Quaternion(), Mt = () => new THREE.Matrix4(), T0 = TEPSI.y;
/** Tepsi üstündeki yerler (x, z) */
const YER = { teker: [292, 92], braket: [62, 78], motor: [136, 62], kaplin: [196, 52], yigin: [46, 168], kapM4: [112, 186], kapM3: [166, 186], hazir: [64, 153], m36: [212, 196], alyan3: [30, 104], alyan25: [98, 104], alyan2: [160, 104], anahtar: [92, 146], somun: [[62, 207], [44, 209]], pul4: [22, 203], pul3: [8, 199], etiket: [4, 139] };

export class Dunya extends DunyaTemel {
  /** Yarım bırakılan parçanın tepsideki yeri */
  acikYer(id) { return { braket: YER.braket, motor: YER.motor, kaplin: YER.kaplin }[id]; }
  constructor(sahne, V_) {
    super(sahne, V_); this.O = olculer(V_); this.tekerAci = 0; this.milAci = 0; this.fi = PI / 2;
    const s = sahne.s, O = this.O; this.robot = new THREE.Group(); this.robot.matrixAutoUpdate = false; for (const k of ['sase', 'plaka', 'uzak']) this.robot.add(sahne.katman[k].grup); s.add(this.robot);
    this.L = (x, y, z) => V(x - O.x0, y - O.milY, z - O.milZ);                                    // CAD → braket yereli
    const ekle = (...a) => this.ekle(...a);
    const yerel = (l) => l.map((q) => ({ y: q.y - O.milY, z: q.z - O.milZ }));
    ekle('braket', braket(yerel(O.m3), O.m4.map((q) => ({ x: q.x - O.x0, z: q.z - O.milZ })), O.plakaAlt - O.milY, V_.boy.braketDelik / 2));
    const m = jgb37.yap(THREE), mg = new THREE.Group(); m.grup.position.set(-18.5, 7, 1.75); mg.add(m.grup); ekle('motor', mg); this.mil = m.oynar.mil; this.soket = m.uclar.soket.konum.clone().add(V(-18.5, 7, 1.75 + 4));
    const k = kaplin(KAPLIN.setX); ekle('kaplin', k.grup); this.setV = k.vida;
    const tk = sahne.katman.teker.grup, tg = new THREE.Group(), b = V_.yer.teker; tk.position.set(-(b[0] + b[3]) / 2, -O.milY, -O.milZ); this.tekerIc = new THREE.Group(); this.tekerIc.add(tk); tg.add(this.tekerIc); this.tekerSus(); ekle('teker', tg);
    for (let i = 0; i < 3; i++) { const c = civata(M4, O.boy4); ekle('m4x' + i, c.grup, { pul: c.pul, govde: c.govde }); } for (let i = 0; i < 4; i++) { const c = civata(M3, O.deney.m35.boy); ekle('m3x' + i, c.grup, { pul: c.pul, govde: c.govde }); } { const c = civata(M3, O.deney.m36.boy, '#2f7dd1'); ekle('m36', c.grup, { pul: c.pul, govde: c.govde }); c.pul.visible = false; }
    for (let i = 0; i < 2; i++) ekle('somun' + i, somun(M4)); { const g = new THREE.Group(); g.add(pul(M4)); ekle('pul4', g); } { const g = new THREE.Group(); g.add(pul(M3)); ekle('pul3', g); }
    ekle('alyan3', alyan(3, '#c2572b').grup); ekle('alyan25', alyan(2.5, '#2f6f9e').grup); ekle('alyan2', alyan(2, '#4d8a4a').grup); ekle('anahtar', anahtar()); ekle('etiket', etiket());
    this.kap = {}; for (const [a, r, y] of [['m4', '#b9c2c7', YER.kapM4], ['m3', '#9fb3bd', YER.kapM3]]) { const g = kap(a.toUpperCase(), r); g.position.set(y[0], T0, y[1]); s.add(g); this.kap[a] = g; }
    // motor telleri
    this.tel = ['#c8242b', '#1a1a1c', '#f0c419', '#2e9e4f', '#2461b8', '#f0f0ec'].map((r) => { const a = ag(new THREE.BufferGeometry(), mal(r, { roughness: 0.42 })); s.add(a); return a; }); this.telUc = V(0, 0, 0); this.telH = null; this.fis = ag(new THREE.BoxGeometry(4.6, 13.8, 7), mal('#f3f2ec', { roughness: 0.5 })); s.add(this.fis);
    this.bizim = new Map();
    // "dene ve gör": takılı olsaydı duracağı yerde yarı saydam parça
    this.hayalMal = new THREE.MeshStandardMaterial({ color: '#9cc3d6', roughness: 0.55, transparent: true, opacity: 0, depthWrite: false, emissive: '#000000' }); this.hayal = { ad: null, k: 0, h: 0, gr: {} };
  }
  /** Tekerin jantına küçük işaret (dönüş görünsün) ve lastiğe tırnaklar: yalnız görünüm, Ø125 dışına taşmaz */
  tekerSus() { const g = this.tekerIc, m = mal('#1f2022', { roughness: 0.9 }), n = 26, geo = new THREE.BoxGeometry(17, 3.4, 7.5), a = new THREE.InstancedMesh(geo, m, n * 2), M = Mt(); for (let i = 0; i < n * 2; i++) { const s = i % 2 ? 1 : -1, w = i * PI / n; M.makeRotationX(w).multiply(Mt().makeTranslation(s * 11, 60.8, 0)).multiply(Mt().makeRotationY(s * 0.35)); a.setMatrixAt(i, M); } a.castShadow = a.receiveShadow = true; this.tirnak = a; g.add(a); g.add(ag(new THREE.BoxGeometry(0.6, 9, 3), mal('#e4572e', { roughness: 0.6 }), 25.2, 39, 0)); }
  // ------------------------------------------------------------ duruşlar
  robotMat(fi) { const s = Math.sin(fi), c = Math.cos(fi), m = Mt().makeBasis(V(0, s, c), V(0, c, -s), V(-1, 0, 0)); m.setPosition(-185, fi >= PI / 2 - 1e-6 ? 0 : TEZGAH_Y + 185 * s - 85 * c, 60 + 32 * s); return m; }
  cad(x, y, z) { return V(x, y, z).applyMatrix4(this.robot.matrix); }
  /** Braket yerelinin dünya duruşu: robotta ya da tepside */
  cerceve(S = this.S) { const O = this.O; if (S.braket === 'yerinde') { const m = this.robotMat(PI / 2); return coz(m.multiply(Mt().makeTranslation(O.x0, O.milY, O.milZ))); } return { p: V(YER.braket[0], T0 + O.plakaAlt - O.milY, YER.braket[1]), q: Q().setFromRotationMatrix(Mt().makeBasis(V(0, 0, 1), V(0, -1, 0), V(1, 0, 0))) }; }
  /** Elde braket: takılma duruşunun yön kadar dönmüşü (flanşın ortası çevresinde, plakaya dik eksende) */
  braketYonlu(yon, uzak = 0) { const f = this.cerceve({ braket: 'yerinde' }), O = this.O, c = V(O.m4[0].x - O.x0, O.plakaAlt - O.milY, 0), q = Q().setFromAxisAngle(V(0, 1, 0), yon * PI / 2), y = { p: c.clone().sub(c.clone().applyQuaternion(q)).add(V(0, -uzak, 0)), q }; return kat(f, y); }
  motorTezgah() { const x = V(0.42, 0, 0.91).normalize(); return durus(V(YER.motor[0], T0 + 18.5 + 7, YER.motor[1]), x, V(0, -1, 0)); }
  /** Motor braketin kenarında: deneme cıvatası sacın köşesinin yanına, bize doğru gelir; gövde sacın önünde kalır */
  motorKenar() { const q = this.O.m3[2], w = Math.atan2(0.72, -0.7) - Math.atan2(q.z - this.O.milZ, q.y - this.O.milY); return kat(this.cerceve(), { p: V(0, -38.5 - 7 * Math.cos(w), -7 * Math.sin(w)), q: Q().setFromAxisAngle(V(1, 0, 0), w) }); }
  yatik(x, z, h, aci = 0) { return durus(V(x, T0 + h, z), V(Math.cos(aci), 0, Math.sin(aci)), V(0, 1, 0)); }
  /** Yerel (braket / motor) noktada, dışa bakan ekseni yerel d olan duruş */
  yerelde(f, p, d, y = Math.abs(d.x) > 0.9 ? V(0, 1, 0) : V(1, 0, 0)) { return kat(f, durus(p, d, y)); }
  m4Durus(i, fark = 0, f = this.cerceve()) { const q = this.O.m4[i]; return this.yerelde(f, this.L(q.x, q.basYuz - fark, q.z), V(0, -1, 0)); }
  somunDurus(i, bos = 0) { const q = this.O.m4[i]; return this.yerelde(this.cerceve(), this.L(q.x, this.O.plakaUst + bos, q.z), V(0, 1, 0)); }
  m3Durus(i, bos = 0) { const q = this.O.m3[i]; return this.yerelde(this.cerceve(), this.L(this.O.m3bas + bos, q.y, q.z), V(1, 0, 0)); }
  tcDurus(bos = 0) { const O = this.O; return this.yerelde(this.cerceve(), this.L(O.tc.yuz + bos, O.milY, O.milZ), V(1, 0, 0)); }
  mdDurus(boy, motor = this.n.motor) { const q = this.O.m3[2]; return this.yerelde({ p: motor.g.position, q: motor.g.quaternion }, V(boy, q.y - this.O.milY, q.z - this.O.milZ), V(1, 0, 0)); }
  tekerDurus(kalk = 0) { const O = this.O; return kat(this.cerceve(), { p: this.L(O.tekMerkez + kalk, O.milY, O.milZ), q: Q() }); }
  kaplinDurus(kalk = 0, aci = 0) { return kat(this.cerceve(), { p: V(KAPLIN.bas + kalk, 0, 0), q: Q().setFromAxisAngle(V(1, 0, 0), aci * der) }); }
  /** Cıvata başı ya da somun: { bas (dünya), d (dünya, dışa), u, v, yuva, yay } */
  uc(hedef) {
    const [h, i] = hedef.split(':'), O = this.O, f = this.cerceve(), k = (this.S.motor === 'brakette' ? 'm' : '') + (this.S.kaplin === 'milde' ? 'k' : '') + (this.S.teker === 'takili' ? 't' : ''), s = this.V.sigma; let l, d, yuva = 2, c;
    if (h === 'bd') { const q = O.m4[i]; l = this.L(q.x, q.basUst, q.z); d = [0, -1, 0]; c = s[`m4:${i}|${k}`]; if (!c?.yay) c = s[`m4:${i}|`]; } else if (h === 'mh') { const q = O.m3[i]; l = this.L(O.m3ust, q.y, q.z); d = [1, 0, 0]; yuva = 1.3; c = s[`m3:${i}|${k}`]; if (!c?.kisa) c = s[`m3:${i}|m`]; } else if (h === 'td') { l = this.L(O.tc.ust, O.milY, O.milZ); d = [1, 0, 0]; c = s['tc|mkt']; } else if (h === 'set') { l = V(KAPLIN.bas + KAPLIN.setX, -O.setUst, 0); d = [0, -1, 0]; yuva = 1.4; c = s['set|mk']; const w = Q().setFromAxisAngle(V(1, 0, 0), this.S.kapAci * der); const [u, v] = dikler(d); return this.ucDunya(f, l.applyQuaternion(w), V(...d).applyQuaternion(w), V(...u).applyQuaternion(w), V(...v).applyQuaternion(w), yuva, c); } else return null;
    const [u, v] = dikler(d); return this.ucDunya(f, l, V(...d), V(...u), V(...v), yuva, c);
  }
  /** Duruma göre parçanın yeri */
  hedefDurus(id, S) {
    if (this.acik?.id === id) return this.acikDurus(id, this.acik.q); if (this.askida?.id === id) return this.askida.d;
    const O = this.O, Y = YER, m = /^(m4x|m3x|somun)(\d)$/.exec(id), i = m ? +m[2] : 0;
    if (m?.[1] === 'm4x') { const v = i < 2 ? S.m4[i] !== 'yok' : S.tc !== 'yok'; if (v) return i < 2 ? this.m4Durus(i) : this.tcDurus(S.tc === 'elle' ? 1.05 : 0); if (i === 0 && this.hazirla === 'pul4') return this.dik(Y.hazir, M4.basH); if (S.ayri.m4) return this.yatik(Y.kapM4[0] - 8 + i * 6, Y.kapM4[1] - 5 + i * 5, 5 + i * 2.2, 0.5 + i * 0.5); return this.yatik(23 + i * 26, 162, 3.5, [0.12, -0.1, 0.06][i]); }
    if (m?.[1] === 'm3x') { if (S.m3[i] !== 'yok') return this.m3Durus(i, S.m3[i] === 'elle' ? 0.75 : 0); if (i === 0 && S.deney === 4 && S.motor !== 'brakette') return this.deneyDurus(O.deney.m35.bosluk); if (i === 0 && this.hazirla === 'pul3') return this.dik(Y.hazir, M3.basH); if (S.ayri.m3) return this.yatik(Y.kapM3[0] - 9 + i * 5, Y.kapM3[1] - 5 + (i % 2) * 8, 4.5, 0.3 + i * 0.9); return this.yatik(14 + i * 18, 184, 2.8, [0.6, 2.6, -0.4, 0.3][i]); }
    if (m?.[1] === 'somun') return ['elle', 'siki'].includes(S.m4[i]) ? this.somunDurus(i, S.m4[i] === 'elle' ? O.somun.elle : 0) : durus(V(Y.somun[i][0], T0, Y.somun[i][1]), V(0, 1, 0), V(1, 0, 0.3));
    switch (id) {
      case 'braket': return this.cerceve(S);
      case 'motor': return S.motor === 'brakette' ? this.cerceve(S) : this.motorTezgah();
      case 'kaplin': return S.kaplin === 'milde' ? kat(this.cerceve(S), { p: V(KAPLIN.bas, 0, 0), q: Q().setFromAxisAngle(V(1, 0, 0), S.kapAci * der) }) : durus(V(Y.kaplin[0], T0 + 6, Y.kaplin[1]), V(0.93, 0, 0.36), V(0, 1, 0));
      case 'teker': return S.teker === 'takili' ? this.tekerDurus() : durus(V(Y.teker[0], T0 + 29, Y.teker[1]), V(0, 1, 0), V(1, 0, 0));
      case 'm36': return S.deney === 1 || S.deney === 2 ? this.deneyDurus(O.deney.m36.bosluk) : this.yatik(...Y.m36, 2.8, -0.5);
      case 'pul4': return durus(V(Y.pul4[0], T0 + 0.8, Y.pul4[1]), V(0, 1, 0), V(1, 0, 0)); case 'pul3': return durus(V(Y.pul3[0], T0 + 0.5, Y.pul3[1]), V(0, 1, 0), V(1, 0, 0));
      case 'alyan3': case 'alyan25': case 'alyan2': return durus(V(Y[id][0], T0 + 1.8, Y[id][1]), V(0, 0, 1), V(1, 0, 0));
      case 'anahtar': return S.anahtar !== null ? this.anahtarDurus(S.anahtar) : durus(V(Y.anahtar[0], T0 + 0.2, Y.anahtar[1]), V(0, 1, 0), V(1, 0, 0));
      case 'etiket': return S.kontrol.etiket ? durus(this.telSon().clone(), V(-0.96, -0.1, 0.25), V(0, 1, 0.2)) : durus(V(Y.etiket[0], T0 + 2.4, Y.etiket[1]), V(1, 0, 0), V(0, 0.25, -0.97));
    }
  }
  /** Set vidası düz yüze değil yuvarlağa basıyorsa bu kadar dışarıda kalır (mm) */
  setEk(aci) { const c = Math.cos(aci * der), d = MOTOR.milDuzKalan - MOTOR.milR; return (c > d / MOTOR.milR ? d / c : MOTOR.milR) - d; }
  dik(y, h) { return durus(V(y[0], T0 + h, y[1]), V(0, -1, 0), V(1, 0, 0)); }                       // baş altta, uç yukarıda
  /** 7 mm anahtar: ağzı somunda, sapı plakanın kenarından yukarı çıkar */
  anahtarDurus(i, uzak = 0, bos = this.S.m4[i] === 'elle' ? this.O.somun.elle : 0) { const d = this.somunDurus(i, bos), x = V(1, 0, 0).applyQuaternion(d.q); return durus(d.p.clone().addScaledVector(x, 0.4 + uzak), x, V(i ? 0.5 : -0.5, 0.87, 0)); }
  /** Tezgâhtaki motorun deneme deliğinde duran cıvata */
  deneyDurus(bos) { const O = this.O; return kat(this.motorTezgah(), durus(V(bos, O.m3[2].y - O.milY, O.m3[2].z - O.milZ), V(1, 0, 0), V(0, 1, 0))); }
  telSon() { return V(-86, 150, -16); }
  // ------------------------------------------------------------ durum kur
  kur(S, hemen = false) {
    this.S = S; for (const id in this.n) { const o = this.n[id]; if (this.elde === id || this.serbest.has(id)) continue; const h = this.hedefDurus(id, S); this.gonder(o, h, hemen); }
    for (let i = 0; i < 3; i++) this.n['m4x' + i].pul.visible = S.pul4 || (i < 2 ? S.m4[i] !== 'yok' : S.tc !== 'yok'); for (let i = 0; i < 4; i++) this.n['m3x' + i].pul.visible = S.pul3 || S.m3[i] !== 'yok'; this.n.pul4.g.visible = !S.pul4; this.n.pul3.g.visible = !S.pul3;
    this.setV.position.y = -this.setEk(S.kaplin === 'milde' ? S.kapAci : 0) - (S.set ? 0 : 1.3); if (S.teker !== 'takili') this.tekerAci = 0; if (this.telElde) return; this.telH = S.kontrol.tel ? 'ust' : S.motor === 'brakette' && S.braket === 'yerinde' ? 'sark' : 'yat'; if (hemen) this.telKur(true);
  }
  /** Genel ad (m4, m3, somun) → taşınacak gerçek parça */
  somut(nesne, S = this.S) {
    if (nesne === 'm4') return 'm4x' + (S.m4[0] === 'yok' ? 0 : S.m4[1] === 'yok' ? 1 : 2); if (nesne === 'm3') { const i = [2, 0, 3, 1].find((j) => S.m3[j] === 'yok'); return S.pul3 ? 'm3x' + (i ?? 0) : 'm3x0'; } if (nesne === 'somun') return 'somun' + (['yok', 'civata'].includes(S.m4[0]) ? 0 : 1); if (nesne === 'm36t') return 'm36'; if (nesne === 'm35t') return 'm3x0'; if (nesne.startsWith('m3t:')) return 'm3x' + nesne[4]; if (nesne === 'yigin:m4') return 'm4x1'; if (nesne === 'yigin:m3') return 'm3x1'; return nesne;
  }
  /** Tutulacak nokta (dünya) */
  tut(nesne) {
    if (nesne === 'sase') return V(0, 1290, 0).applyMatrix4(this.robotMat(this.fi)); if (nesne === 'tel') return this.telUc.clone(); const id = this.somut(nesne), o = this.n[id]; if (!o) return V(0, 0, 0); const l = { braket: V(-14, 24, 0), motor: V(-36, 0, 0), kaplin: V(15, 0, 0), alyan3: V(18, 44, 0), alyan25: V(16, 39, 0), alyan2: V(15, 35, 0), anahtar: V(2, 60, 0), etiket: V(20, 0, 0) }[id];
    if (id === 'braket' && this.S.braket === 'yerinde') return V(1, -20, -12).applyQuaternion(o.q).add(o.p); if (id === 'teker') return (this.S.teker === 'takili' ? V(29, -50, 20) : V(29, -8, 50)).applyQuaternion(o.q).add(o.p); if (id === 'motor' && this.S.motor === 'brakette') return V(-34, -12, 0).applyQuaternion(o.q).add(o.p);
    return (l || V(id.startsWith('m4x') ? -6 : id.startsWith('somun') ? 2.5 : id.startsWith('m3') ? -1 : 0, 0, 0)).clone().applyQuaternion(o.q).add(o.p);
  }
  /** Hedefin ekrandaki noktası (halka) */
  hedefNokta(h, nesne) {
    const [a, i] = h.split(':'), O = this.O, f = this.cerceve(), y = (p, c = f) => p.applyQuaternion(c.q).add(c.p), c = this.uc(h); if (c) return c.bas.clone().addScaledVector(c.d, 0.5);
    switch (a) {
      case 'plaka': return this.cad(O.m4[0].x, O.flansAlt, O.milZ); case 'sy': return this.somunDurus(+i, this.S.m4[i] === 'elle' ? O.somun.elle : 0).p.clone().add(V(0, 0, -2.5)); case 'yuva': return y(V(1.5, 0, 0)); case 'kenar': return y(V(0.75, -30, 0)); case 'mil': return y(V(20, 0, 0)); case 'uc': return y(V(37, 0, 0));
      case 'aci': case 'dene': return y(V(22, 0, 0)); case 'tut': return this.tut('teker'); case 'dondur': return this.tut('teker'); case 'oynat': return this.tut('braket'); case 'md': return this.mdDurus(1).p; case 'm4uc': return this.n.m4x0.p.clone().add(V(0, 15, 0)); case 'm3uc': return this.n.m3x0.p.clone().add(V(0, 5, 0));
      case 'yigin': return this.tut('yigin:' + i); case 'kap': return this.kap[i].position.clone().add(V(0, 9, 0)); case 'ust': return V(-84, 172, -6); case 'telucu': return this.telUc.clone(); case 'geri': return V(YER.m36[0], T0 + 3, YER.m36[1]); case 'cek': return this.tut(nesne);
    }
    return V(0, 0, 0);
  }
  /** Nesne hedefe yaklaşınca aldığı duruş (uzak: eksen boyunca geri çekilme, mm) */
  yaklas(nesne, hedef, uzak, ek = {}) {
    const [h, i] = hedef.split(':'), id = this.somut(nesne), c = this.uc(hedef);
    if (nesne.startsWith('alyan')) { if (h === 'yigin') { const o = this.n[this.somut(hedef)], x = V(1, 0, 0).applyQuaternion(o.q), bas = o.p.clone().addScaledVector(x, i === 'm4' ? 4 : 3), u = V(0, 1, 0).cross(x).normalize(); return this.alyanDurus(id, bas, x, 65, { yuva: ek.girmez ? -0.6 : i === 'm4' ? 2 : 1.3, kalk: uzak, u, v: V(0, 1, 0) }); } if (!c) return null; const y = c.yay ? c.yay[0] + c.yay[1] * 0.5 : 90; return this.alyanDurus(id, c.bas, c.d, ek.psi ?? y, { uzun: ek.uzun, yuva: c.yuva, kalk: uzak, u: c.u, v: c.v }); }
    const kay = (d, k) => { d.p.addScaledVector(V(1, 0, 0).applyQuaternion(d.q), k); return d; };
    if (nesne === 'm4') return h === 'bd' ? this.m4Durus(+i, uzak) : h === 'td' ? this.tcDurus(9.2 + uzak) : null; if (nesne === 'm3' || nesne === 'm36') return h === 'md' ? this.mdDurus((nesne === 'm3' ? 5 : 6) + uzak) : h === 'mh' ? this.m3Durus(+i, 3 + uzak) : null;
    if (nesne === 'somun' && h === 'sy') return this.somunDurus(+i, this.O.somun.bas + uzak); if (nesne === 'anahtar' && h === 'sy') return this.anahtarDurus(+i, uzak); if (nesne === 'braket') return this.braketYonlu(this.S.yon, uzak);
    if (nesne === 'motor') return h === 'yuva' ? kat(this.cerceve(), { p: V(-uzak, 0, 0), q: Q().setFromAxisAngle(V(1, 0, 0), (ek.aci || 0) * der) }) : h === 'kenar' ? this.motorKenar() : null; if (nesne === 'kaplin' && h === 'mil') return this.kaplinDurus(uzak, 120); if (nesne === 'teker' && h === 'uc') return kay(this.tekerDurus(), uzak);
    if (nesne === 'pul4' || nesne === 'pul3') { const o = this.n[nesne === 'pul4' ? 'm4x0' : 'm3x0']; return durus(o.p.clone().add(V(0, (nesne === 'pul4' ? 0.8 : 0.5) + uzak, 0)), V(0, 1, 0), V(1, 0, 0)); } if (nesne === 'etiket') return durus(this.telUc.clone(), V(-0.96, -0.1, 0.25), V(0, 1, 0.2)); if (h === 'kap') return { p: this.kap[i].position.clone().add(V(0, 14 + uzak, 0)), q: this.n[id].q.clone() };
    return null;
  }
  // ------------------------------------------------------------ teller
  telKur(hemen) {
    const m = this.n.motor, bas = this.soket.clone().applyQuaternion(m.q).add(m.p), yon = V(0, 0, 1).applyQuaternion(m.q); let h; if (this.telElde) h = this.telElde; else if (this.telH === 'ust') h = this.telSon(); else if (this.telH === 'sark') h = V(-50, 6, 46); else h = V(bas.x + yon.x * 60 + 18, T0 + 2, Math.max(24, bas.z + yon.z * 60 - 12)); if (this.elde === 'motor' || m.tw) h = bas.clone().addScaledVector(yon, 34).add(V(0, -62, 0)); const u = V(0, 0, 0).copy(h);
    if (u.distanceTo(bas) > 148) u.sub(bas).setLength(148).add(bas); const f = hemen ? 1 : this.telElde ? 0.5 : 0.16; this.telUc.lerp(u, f); const im = [bas, this.telUc, yon].map((v) => v.toArray().map((x) => x.toFixed(1)).join()).join('|'); if (im === this.telIm) return; this.telIm = im;
    this.fis.position.copy(bas).addScaledVector(yon, 0.5); this.fis.quaternion.copy(m.q); const y2 = V(0, 1, 0).applyQuaternion(m.q), uz = bas.distanceTo(this.telUc), sark = Math.max(0, 148 - uz) * 0.45, ust = this.telH === 'ust' || (this.telElde && this.telUc.z < 14 && this.telUc.y > 150);
    this.tel.forEach((a, i) => { const k = (i - 2.5) * 2, b = bas.clone().addScaledVector(y2, k).addScaledVector(yon, 3), s = this.telUc.clone().add(V(Math.sin(i * 2.1) * 2.2, Math.cos(i * 1.7) * 1.6, Math.sin(i * 1.3) * 1.8)), n = [b, b.clone().addScaledVector(yon, 12)]; if (ust) n.push(V(-66, 152, 12 + i * 0.5), V(-78 + i * 0.8, 175.5, 3), V(-82 + i * 0.8, 174.5, -6)); else { const o = b.clone().lerp(s, 0.55); o.y = Math.max(T0 + 2.2 - (o.x < -20 ? 200 : 0), o.y - sark * 0.6); o.x -= sark * 0.12; n.push(o); } n.push(s); const c = new THREE.CatmullRomCurve3(n, false, 'centripetal'); a.geometry.dispose(); a.geometry = new THREE.TubeGeometry(c, 30, 0.7, 6); });
  }
  // ------------------------------------------------------------ her kare
  guncelle(dt) {
    this.zaman += dt; if (this.S) { const h = this.S.yatik ? PI / 2 : 0; if (!this.yatirElde && this.fi !== h) { this.fi += (h - this.fi) * (1 - Math.exp(-dt * 7)); if (Math.abs(this.fi - h) < 0.002) this.fi = h; } } const y = Math.min(PI / 2, this.fi); this.robot.matrix.copy(this.robotMat(y)); this.robot.matrixWorldNeedsUpdate = true;
    this.kareYer(dt);
    if (this.S && (this.S.deney === 1 || this.S.deney === 2) && this.elde !== 'm36' && !this.serbest.has('m36')) { this.koy('m36', this.mdDurus(this.O.deney.m36.bosluk)); const o = this.n.m36; o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } if (this.S?.deney === 4 && this.S.motor !== 'brakette' && this.elde !== 'm3x0' && !this.serbest.has('m3x0')) { this.koy('m3x0', this.mdDurus(this.O.deney.m35.bosluk)); const o = this.n.m3x0; o.g.position.copy(o.p); o.g.quaternion.copy(o.q); } /* motora takılı deneme cıvatası onunla gezer */
    this.kareSars(dt);
    this.tekerIc.rotation.x = this.tekerAci; const tk = this.S?.teker === 'takili'; if (this.milAci && !this.burkElde) { this.milAci *= Math.exp(-dt * 5); if (Math.abs(this.milAci) < 0.003) this.milAci = 0; } this.mil.rotation.x = PI + (tk ? this.tekerAci : this.milAci); if (this.milAci && !tk && this.S?.kaplin === 'milde') this.n.kaplin.g.quaternion.multiply(Q().setFromAxisAngle(V(1, 0, 0), this.milAci)); /* kaplin tutuyorsa mille birlikte döner */ if (this.S?.teker === 'takili' && this.S.kaplin === 'milde' && !this.serbest.has('kaplin')) this.n.kaplin.g.quaternion.multiply(Q().setFromAxisAngle(V(1, 0, 0), this.tekerAci)); if (this.S?.tc !== 'yok' && this.S?.teker === 'takili' && !this.serbest.has('m4x2')) this.n.m4x2.g.quaternion.multiply(Q().setFromAxisAngle(V(1, 0, 0), this.tekerAci));
    this.hayalKare(dt); this.telKur(false); this.kareTuzak();
  }
  /** ad: 'motor' | 'teker' | null (kalkar) */
  hayalGoster(ad) {
    const y = this.hayal; if (!ad) { y.h = 0; return; } if (!y.gr[ad]) { const g = y.gr[ad] = new THREE.Group(); for (const id of ad === 'teker' ? ['teker', 'kaplin'] : [ad]) { const k = this.n[id].g.clone(true); k.traverse((a) => { if (a.isMesh) { a.material = Array.isArray(a.material) ? a.material.map(() => this.hayalMal) : this.hayalMal; a.castShadow = a.receiveShadow = false; a.renderOrder = 2; } }); k.name = id; g.add(k); } this.sahne.s.add(g); }
    const f = this.cerceve(); for (const k of y.gr[ad].children) { const d = k.name === 'motor' ? f : k.name === 'teker' ? this.tekerDurus() : this.kaplinDurus(); k.position.copy(d.p); k.quaternion.copy(d.q); } y.yon = V(ad === 'motor' ? -1 : 1, 0, 0).applyQuaternion(f.q); y.ad = ad; y.h = 1;
  }
  /** Teker altıgene otururken içi görünsün */
  tekerSaydam(v) { if (v === this.tsay) return; this.tsay = v; this.sahne.katman.teker.hG = v ? 0.3 : 1; this.tirnak.material.transparent = v; this.tirnak.material.opacity = v ? 0.16 : 1; this.tirnak.material.depthWrite = !v; this.tirnak.material.needsUpdate = true; this.tirnak.castShadow = !v; }
  hayalKare(dt) { const y = this.hayal; if (y.k !== y.h) y.k = y.h > y.k ? Math.min(1, y.k + dt * 2.2) : Math.max(0, y.k - dt * 1.6); for (const [a, g] of Object.entries(y.gr)) { g.visible = a === y.ad && y.k > 0; if (g.visible) g.position.copy(y.yon).multiplyScalar(70 * (1 - yumusak(y.k))); } this.hayalMal.opacity = 0.44 * yumusak(y.k); }
}
export { yama, BRAKET };
