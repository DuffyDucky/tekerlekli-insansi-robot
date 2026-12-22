// Dünya: parça ve tel nesneleri; motorun durumunu (S) sahneye çevirir. Adımın NE olduğunu bilmez, yalnız kimlikleri yerleştirir.
import * as THREE from 'three';
import { PARCALAR } from './parca-kayit.js';
import { yardim, V, mal, kutu, silindir, torna, M } from './yardim.js';
import { Tel, yolKur, yolda, yolYon, yolEnYakin } from './tel.js';
import { yama, TEZGAH_Y } from './sahne.js';
import { TEL_BILGI, TEL_RENK, insanAdi } from './adlar.js';
import { TELLER, K as KAM } from './dersler/arka-sag.js';
import { olc } from './devre.js';
import { isaretYerleri, YAZI } from './isaret.js';
import { SARJ_X } from './modeller/salter.js';

const MASA = TEZGAH_Y + 2, MOTORCU = ['kirmizi', 'beyaz'], ESPCI = ['sari', 'yesil', 'mavi', 'siyah'];
const SATIR = { kirmizi: 482, beyaz: 497, sari: 527, yesil: 542, mavi: 557, siyah: 572 }, UZ_SATIR = { yesil: 474.5, kirmizi: 504.5, siyah: 588, beyaz: 519.5, sari: 549.5, mavi: 534.5 } /* bitmiş eklerin satırları arasında: biten tel sıradaki uzatmayı örtmez */, DAGINIK = { siyah: 512, beyaz: 528, sari: 544, kirmizi: 560, mavi: 576, yesil: 592 };
const KANGAL_X = { yesil: 92, kirmizi: 122, beyaz: 92, sari: 122, mavi: 92, siyah: 122 }, BITEN_X = { kirmizi: 158, beyaz: 184, sari: 158, yesil: 184, mavi: 158, siyah: 126 }, BAG = [V(80, 86.1, -92), V(80, 86.6, -22)], MIL = V(216, 62.5, -185), KAT_Y = 180;
const OLCEK = { tornavida: 0.42, isitabancasi: 0.3, havya: 0.6, soyucu: 0.8, lehimteli: 0.9, kalem: 0.7 };
const UC_X = 0;                                    // motor telinin tutucudan sonra bittiği yer (kılıf ucu)
const yumusa = (dt, tau) => 1 - Math.exp(-dt / tau);
const _m = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion();
/** (yon, yan) çifti yerelden dünyaya oturan dönüş */
export function donus(yonY, yanY, yonD, yanD) {
  const taban = (m, a, s) => { const z = a.clone().normalize(), x = s.clone().addScaledVector(z, -s.dot(z)); if (x.lengthSq() < 1e-6) x.set(z.y, z.z, z.x).addScaledVector(z, -(z.y * z.x + z.z * z.y + z.x * z.z)); x.normalize(); return m.makeBasis(x, new THREE.Vector3().crossVectors(z, x), z); };
  taban(_m, yonY, yanY); taban(_m2, yonD, yanD); return new THREE.Quaternion().setFromRotationMatrix(_m2.multiply(_m.transpose()));
}

export class Parca {
  constructor(dunya, kimlik, secenek, bilgi) {
    const m = PARCALAR[kimlik], o = m.yap(THREE, yardim, secenek); this.m = o; this.grup = o.grup; this.uclar = o.uclar; this.oynar = o.oynar || {}; this.bilgi = bilgi || m.bilgi; this.u = { solgun: { value: 0 }, gor: { value: 1 } }; this.hS = 0; this.hG = 1;
    const es = new Map(), al = (x) => { if (!es.has(x)) es.set(x, yama(x.userData.ortak ? x.clone() : x, this.u)); return es.get(x); };
    this.grup.traverse((a) => { if (a.isMesh) { a.material = Array.isArray(a.material) ? a.material.map(al) : al(a.material); a.userData.parca = this; } });
    this.p = V(); this.q = new THREE.Quaternion(); this.hp = V(); this.hq = new THREE.Quaternion(); this.olcek = this.hOlcek = 1; this.tau = 0.16; dunya.s.add(this.grup); dunya.parcalar.push(this);
  }
  git(p, q, hemen) { this.hp.copy(p); if (q) this.hq.copy(q); if (hemen) { this.p.copy(this.hp); this.q.copy(this.hq); this.olcek = this.hOlcek; this.yaz(); } }
  yaz() { this.grup.position.copy(this.p); this.grup.quaternion.copy(this.q); this.grup.scale.setScalar(this.olcek); this.grup.updateMatrixWorld(true); }
  guncelle(dt) { const f = yumusa(dt, this.tau); this.p.lerp(this.hp, f); this.q.slerp(this.hq, f); this.olcek += (this.hOlcek - this.olcek) * f; const k = yumusa(dt, 0.16); this.u.solgun.value += (this.hS - this.u.solgun.value) * k; this.u.gor.value += (this.hG - this.u.gor.value) * k; this.grup.visible = this.u.gor.value > 0.02; this.yaz(); }
  uc(ad) { const u = this.uclar[ad]; return { konum: u.konum.clone().applyMatrix4(this.grup.matrixWorld), yon: u.yon.clone().applyQuaternion(this.q).normalize() }; }
  /** Ucu verilen noktaya ve yöne getiren duruş */
  durus(ad, konum, yon, yanD, yanY) { const u = this.uclar[ad], y = yanY || (Math.abs(u.yon.x) > 0.7 ? V(0, 0, 1) : V(1, 0, 0)), q = donus(u.yon, y, yon, yanD || V(1, 0, 0)); return { p: konum.clone().sub(u.konum.clone().multiplyScalar(this.hOlcek).applyQuaternion(q)), q }; }
}

export class Dunya {
  constructor(sahne, veri, motor, kamera) {
    this.sahne = sahne; this.s = sahne.s; this.veri = veri; this.motor = motor; this.kamera = kamera; this.parcalar = []; this.teller = []; this.olay = []; this.tasinan = null; this.zaman = 0; this.engel = []; this.fisTers = true;
    const orta = (b) => V((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2), y = sahne.yer; this.YER = { motor: orta(y.motor), bts: orta(y.bts), esp: orta([y.esp[0], y.esp[1], y.esp[2], y.esp[3], y.esp32[4], y.esp[5]]), onMotor: orta(y.onMotor) };
    this.motorP = new Parca(this, 'jgb37'); this.bts = new Parca(this, 'bts7960'); this.esp = new Parca(this, 'esp32-tasiyici', { esp: false }); this.espK = new Parca(this, 'esp32', {}, { ad: 'ESP32 kartı', gorev: 'Robotun hareket beyni: motorlara komut verir, enkoderleri sayar.' }); this.fis = new Parca(this, 'motor-fisi');
    this.xtA = new Parca(this, 'xt60', { cins: 'disi' }, { ad: 'Akü fişi, akü tarafı', gorev: 'Aküden gelir, fiş ayrılsa da canlıdır.' }); this.xtR = new Parca(this, 'xt60', { cins: 'erkek' }, { ad: 'Akü fişi, robot tarafı', gorev: 'Robota giden elektriği buradan ayırırsın.' });
    this.salter = new Parca(this, 'salter'); this.sarjF = new Parca(this, 'xt60', { cins: 'disi', kapak: false, tel: 0 }, { ad: 'Şarj girişi', gorev: 'Akü buradan şarj edilir. Şarj aleti takılıysa robotta elektrik vardır.' }); this.sarjE = new Parca(this, 'xt60', { cins: 'erkek' }, { ad: 'Şarj aletinin fişi', gorev: 'Takılıyken robota elektrik verir, önce bunu çıkar.' }); this.usbF = new Parca(this, 'usb-fisi');
    this.onM = new Parca(this, 'jgb37', {}, { ad: 'Ön sağ motor', gorev: 'Aynı M+ ve M− vidalarına bağlı öbür motor.' }); this.onF = new Parca(this, 'motor-fisi', {}, { ad: 'Ön sağ motorun fişi', gorev: 'Ölçüm yapılırken çıkarılır.' }); this.bag = [0, 1].map(() => new Parca(this, 'kablo-bagi'));
    this.alet = {}; for (const a of ['soyucu', 'tornavida', 'havya', 'lehimteli', 'isitabancasi', 'multimetre', 'kalem']) { this.alet[a] = new Parca(this, a); this.alet[a].hG = 0; this.alet[a].u.gor.value = 0; }
    this.havada = {}; this.parkXY = {}; this.ucHavada = null; this.prob = { kirmizi: new Parca(this, 'prob', { renk: '#c4242b' }, { ad: 'Kırmızı ölçü ucu', gorev: 'Aletin VΩ yuvasından gelir.' }), siyah: new Parca(this, 'prob', { renk: '#1d1f22' }, { ad: 'Siyah ölçü ucu', gorev: 'Aletin COM yuvasından gelir.' }) };
    for (const p of Object.values(this.prob)) { p.hG = 0; p.u.gor.value = 0; }
    // teller
    this.uTel = { solgun: { value: 0 }, gor: { value: 1 } }; this.hTel = 0; const mt = (r) => yama(new THREE.MeshStandardMaterial({ color: r, roughness: 0.4 }), this.uTel);
    this.tel = {}; this.uz = {}; this.jumper = {}; this.ekB = {}; this.ekM = {};
    TELLER.forEach((t) => {
      const guc = MOTORCU.includes(t), r2 = guc ? 1.0 : 0.85; this.tel[t] = this.telEkle(new Tel({ kimlik: 'tel:' + t, renk: TEL_RENK[t], r: 0.68, r2, malzeme: mt(TEL_RENK[t]) }), t); this.uz[t] = this.telEkle(new Tel({ kimlik: 'uz:' + t, renk: TEL_RENK[t], r: r2, r2, gevsek: 1.0, malzeme: mt(TEL_RENK[t]) }), t);
      if (!guc) this.jumper[t] = new Parca(this, 'jumper-ucu', {}, { ad: TEL_BILGI[t][0] + ', dişi uç', gorev: TEL_BILGI[t][1] });
      const b = this.ekB[t] = torna([[0.9, -10], [1.05, -9.6], [1.12, -6], [1.5, -3.5], [1.55, 3.5], [1.12, 6], [1.05, 9.6], [0.9, 10]], yama(new THREE.MeshStandardMaterial({ color: TEL_RENK[t], roughness: 0.62 }), this.uTel), 'z', 20); b.visible = false; this.s.add(b); b.userData.ad = ['Lehimli ek', 'İki teli birleştirir, üstü makaronla örtülü.'];
    });
    this.ekMetalMal = new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 }); this.ekMetal = torna([[0, -4.6], [0.75, -4.4], [1.0, -2], [1.12, 0], [1.0, 2], [0.75, 4.4], [0, 4.6]], this.ekMetalMal, 'z', 18); this.ekMetal.visible = false; this.s.add(this.ekMetal);
    this.makaron = new THREE.Group(); { const m = PARCALAR.makaron.yap(THREE, yardim, { boy: 22, telR: 0.85, renk: 'siyah' }); this.daralt = (k) => { this.daraltK = k; m.daralt(k, this.mkDus ?? 1); }; m.grup.traverse((a) => { if (a.isMesh) a.userData.ad = ['Makaron', 'Isınınca büzülür, lehimi örter.']; }); this.makaron.add(m.grup); this.makaron.visible = false; this.s.add(this.makaron); this.mk = { s: 50, p: V(4, MASA + 3, 594), q: new THREE.Quaternion(), hp: V(4, MASA + 3, 594), hq: new THREE.Quaternion(), r: 1, hr: 1 }; }
    this.kelepceKur(); this.halkaKur(); this.hatKur();
    this.xtTel = [this.telEkle(new Tel({ kimlik: 'xt', renk: '#c4242b', r: 2.1 })), this.telEkle(new Tel({ kimlik: 'xt', renk: '#1b1c1e', r: 2.1 })), this.telEkle(new Tel({ kimlik: 'xt', renk: '#c4242b', r: 2.1 })), this.telEkle(new Tel({ kimlik: 'xt', renk: '#1b1c1e', r: 2.1 }))];
    this.xtTel.forEach((t, i) => { t.grup.userData.ad = i < 2 ? ['Akü kablosu', 'Aküden fişe gelir.'] : ['Robot güç kablosu', 'Fişten ana sigortaya gider.']; });
    this.sarjTel = ['#c4242b', '#1b1c1e'].map((r) => this.telEkle(new Tel({ kimlik: 'sarj', renk: r, r: 1.9 }))); this.usbTel = this.telEkle(new Tel({ kimlik: 'usb', renk: '#2b2d31', r: 1.7, gevsek: 1.05 })); this.sarjTel.forEach((t) => { t.grup.userData.ad = ['Şarj kablosu', 'Şarj aletinden gelir.']; }); this.usbTel.grup.userData.ad = ['USB kablosu', 'Bilgisayardan gelir.'];
    this.onTel = TELLER.map((t) => { const x = this.telEkle(new Tel({ kimlik: 'on', renk: TEL_RENK[t], r: 0.68, gevsek: 1.05 })); x.renkAd = t; x.engelsiz = true; x.grup.userData.ad = ['Ön sağ motorun teli', 'Öbür motorun kablosu.']; return x; }); this.telKangal = {}; for (const t of TELLER) { this.telKangal[t] = this.kangalKur(MOTORCU.includes(t) ? 1.0 : 0.85, MOTORCU.includes(t) ? 7 : 10, this.uz[t].mal); this.telKangal[t].userData.ad = [TEL_BILGI[t][0] + ' (uzatma)', TEL_BILGI[t][1]]; }
    this.probTel = { kirmizi: this.telEkle(new Tel({ kimlik: 'prob', renk: '#c4242b', r: 1.3, gevsek: 1.18 })), siyah: this.telEkle(new Tel({ kimlik: 'prob', renk: '#1d1f22', r: 1.3, gevsek: 1.18 })) }; for (const t of Object.values(this.probTel)) t.engelsiz = t.sabit = true;
    this.isik = new THREE.Group(); this.isik.add(new THREE.Mesh(new THREE.SphereGeometry(4.2, 24, 16), new THREE.MeshBasicMaterial({ color: '#fff3c4', toneMapped: false })), new THREE.Mesh(new THREE.SphereGeometry(7.5, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffb42e', transparent: true, opacity: 0.35, depthWrite: false, toneMapped: false })), new THREE.PointLight('#ffc45a', 1400, 130)); this.isik.visible = false; this.s.add(this.isik); this.isikS = 0;
    this.dusen = []; this.duman = []; this.isaretKur();
  }
  /** Taşıyıcı karta kalemle yazılan adlar: ESP32 çıkınca da kalır. Yazı kendi pininin altında, kısa çizgi pine gider (yerler: isaret.js) */
  isaretKur() {
    const U = this.esp.uclar, F = '"Segoe Print","Bradley Hand","Ink Free","Comic Sans MS",cursive'; this.isaret = {};
    const ekle = (ad, yazi, x, z, w, h, ciz, yz = z) => { const m = yama(new THREE.MeshStandardMaterial({ map: yardim.doku(w, h, (c) => { c.strokeStyle = c.fillStyle = '#fdfcf6'; c.lineCap = 'round'; ciz(c); }, 60), transparent: true, roughness: 0.85, polygonOffset: true, polygonOffsetFactor: -2, opacity: 0 }), this.esp.u), a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); a.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0))); a.position.set(x, U['3V3'].konum.y - 2.5 + 0.05, z); a.receiveShadow = true; a.userData.parca = this.esp; a.userData.ad = ['Kalem işareti: ' + yazi, 'Sen yazdın; ESP32 çıkınca deliği bununla bulursun.']; this.esp.grup.add(a); this.isaret[ad] = { ag: a, p: V(x, a.position.y, yz), w }; };
    const yazi = (c, s, x, y, e) => { c.save(); c.translate(x, y); c.rotate(-0.05); c.scale(e / 100, e / 100); c.font = '700 100px ' + F; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 5; c.strokeText(s, 0, 0); c.fillText(s, 0, 0); c.restore(); };
    for (const m of isaretYerleri(U)) ekle(m.pin, m.yazi, m.x, m.cz + m.i * m.boy / 2, m.en, m.boy, (c) => { const y = (d) => (m.i < 0 ? d : m.boy - d), o = m.en / 2 + (m.x - m.cx); yazi(c, m.yazi, m.en / 2, y(m.orta), YAZI); c.lineWidth = 0.26; c.beginPath(); c.moveTo(o, y(0.05)); c.lineTo(o + 0.08, y(m.cizgi)); c.stroke(); }, m.z);
    ekle('USB', 'USB', 30.8, 0, 7, 5.4, (c) => { yazi(c, 'USB', 3.7, 1.9, 2.6); c.lineWidth = 0.38; c.beginPath(); c.moveTo(6, 4.1); c.lineTo(1, 4.1); c.moveTo(2.2, 3.2); c.lineTo(1, 4.1); c.lineTo(2.2, 5); c.stroke(); });
  }
  isaretYaz(ad, k) { this.isaret[ad].ag.material.opacity = k; this.isaret[ad].ag.visible = k > 0.01; }
  isaretYer(ad) { return this.esp.grup.localToWorld(this.isaret[ad].p.clone()); }
  telEkle(t, renk) { this.teller.push(t); this.s.add(t.grup); t.hUc = { p: t.uc.p.clone(), d: t.uc.d.clone() }; t.hBas = null; t.tau = 0.13; t.renkAd = renk; t.tup.userData.telAd = renk; return t; }
  /** Tezgâhta uzatma telinin fazlası: elde sarılmış gevşek kangal. Başı (0,0,0)'da +X yönünde girer; ucu userData.uc */
  kangalKur(r, tur, malzeme) {
    const R = 7, p = [V(-1, 0, 0)], n = tur * 14; for (let i = 0; i <= n; i++) { const a = i / 14 * Math.PI * 2, k = i / 14, q = R - 1.3 * (0.5 + 0.5 * Math.sin(k * 2.1)), h = i / n; p.push(V(Math.sin(a) * q, 3.2 * (0.5 - 0.5 * Math.cos(k * 1.35)) * Math.min(1, h * 6), R - Math.cos(a) * q)); }
    p.push(V(7, 1.5, 1.2), V(14, 0.2, 2.4), V(20, 0, 2.6)); const e = new THREE.CatmullRomCurve3(p), g = new THREE.Group(), a = new THREE.Mesh(new THREE.TubeGeometry(e, tur * 26, r, 7), malzeme); a.castShadow = a.receiveShadow = true; g.add(a); g.visible = false; g.userData.uc = p.at(-1).clone(); this.s.add(g); return g;
  }
  kelepceKur() {
    this.kelepce = {}; for (const [g, l, r] of [['surucu', MOTORCU, '#c9772e'], ['esp32', ESPCI, '#7a5aa6']]) {
      const z = l.map((t) => SATIR[t]), z0 = Math.min(...z) - 9, z1 = Math.max(...z) + 9, k = new THREE.Group(), m = mal(r, { roughness: 0.6 }), y0 = MASA; k.add(kutu(15, 9, z1 - z0, m, -34, y0 + 4.5, (z0 + z1) / 2, 1.2)); k.add(kutu(22, 2, z1 - z0 + 6, mal('#3b3f45'), -34, y0 + 1, (z0 + z1) / 2, 0.8));
      const say = l.length; for (let i = 0; i <= say; i++) { const zz = i === 0 ? z0 + 1.7 : i === say ? z1 - 1.7 : (z[i - 1] + z[i]) / 2; k.add(kutu(15, 4.6, 3.4, m, -34, y0 + 11, zz, 1)); /* dişler ince ve alçak: teller aralarında görünür */ }
      k.traverse((a) => { if (a.isMesh) a.userData.ad = g === 'surucu' ? ['Sürücü tutucusu', 'Motor sürücüsüne gidecek iki teli tutar.'] : ['ESP32 tutucusu', 'ESP32’ye gidecek dört teli tutar.']; }); k.visible = false; this.s.add(k); this.kelepce[g] = { kutu: [-41.5, y0, z0, -26.5, y0 + 9.2, z1, 1], grup: k, etiket: V(-34, y0 + 15, z0 - 3), orta: V(-34, y0 + 12, (z0 + z1) / 2) };
    }
  }
  halkaKur() {
    this.halka = [[80, 86.5, -75, 0, 0, 1], [80, 93, 36, 0, 1, 0], [97, 139.5, 150, 0, 0, 1], [88, 145, 214, -1, 0, 0], [25, 179, 162.5, 0, 1, 0], [39, 191, 88, 0, 0, -1]].map((h, i) => {
      const a = new THREE.Mesh(new THREE.TorusGeometry(i === 1 ? 11 : 13, 1.15, 14, 56), new THREE.MeshStandardMaterial({ color: '#4db4ff', emissive: '#1f8ff0', emissiveIntensity: 0.5, roughness: 0.4, transparent: true })); a.position.set(h[0], h[1], h[2]); a.quaternion.setFromUnitVectors(V(0, 0, 1), V(h[3], h[4], h[5])); a.visible = false; a.castShadow = false; this.s.add(a); if (i === 1) a.position.y = 88.6; return { ag: a, p: V(h[0], h[1], h[2]), d: V(h[3], h[4], h[5]) }; });
  }
  hatKur() {                                         // CAD yolu: her tel için demet içi kaydırmalı kendi eğrisi
    const y4 = this.veri.yolM04.map((p) => V(...p)), n2 = this.veri.yolN02.map((p) => V(...p)), b = this.YER.motor, q0 = new THREE.Quaternion(), d = this.motorP.durus.call(this.fis, 'agiz', this.motorP.uclar.soket.konum.clone().add(b), V(0, 0, -1), V(1, 0, 0)); this.fisRobot = d;
    const z = (k) => V(80, 85.5 + (k + 150) / 186 * 1.4, k), ortak = [V(108, 74, -138), V(94, 82, -126), z(-104), z(-75), z(-30), z(8), V(80.1, 91.6, 34.2), V(81.6, 103, 37.6), y4[2]];
    const sur = [V(87, 123, 60), V(89.5, 135.5, 90), V(95.5, 139.6, 122), V(97, 139.4, 160), V(96.5, 139.5, 196), V(88, 145, 214), V(82, 148, 219)], es = [V(85, 134, 42), V(83, 150, 52), V(60, 156, 95), V(36, 156, 140), V(26, 164, 160), V(25, 178, 162.5), V(27.5, 188, 150), V(35, 190.5, 122), V(39, 191, 104), V(39, 191, 88), V(39.2, 192, 68), V(40.5, 195, 49), V(45, 201, 38), V(52, 211, 33)]; void n2; void q0;
    this.hat = {}; TELLER.forEach((t, i) => {
      const taban = yolKur([...ortak, ...(MOTORCU.includes(t) ? sur : es)], 3), u = this.fis.uclar['tel:' + t], bas = u.konum.clone().applyQuaternion(d.q).add(d.p), yon = u.yon.clone().applyQuaternion(d.q), a = i * Math.PI / 3, n = V(0.3, 1, 0.1), pts = [bas, bas.clone().addScaledVector(yon, 6), bas.clone().addScaledVector(yon, 13).lerp(taban.p[0], 0.25)];
      const tek = MOTORCU.includes(t) ? 1 : 1; for (let k = 0; k <= taban.n; k++) { const T = yolYon(taban, k / taban.n * taban.L); n.addScaledVector(T, -n.dot(T)).normalize(); const B = V().crossVectors(T, n), w = a + k * 0.03, r = 2.0 * tek; if (k % 5 === 2 || k === taban.n) pts.push(taban.p[k].clone().addScaledVector(n, Math.cos(w) * r).addScaledVector(B, Math.sin(w) * r)); }
      const y = yolKur(pts, 2); this.hat[t] = { y, S: [0, ...this.halka.map((h) => Math.min(y.L, yolEnYakin(y, h.p)))], ayrim: yolEnYakin(y, V(84, 107, 39)) };
    });
  }
  // ---------------------------------------------------------------------------------------------- durum → sahne
  /** Adım kamerasına göre ekran konumunda (−1..1) duran nokta */
  ekranda(x, y, oran = 0.86, kam) { const e = kam || this.sonKamera || this.motor.adim?.kamera, k = V().fromArray(e.konum), b = V().fromArray(e.bak), f = b.clone().sub(k), u = f.length() * oran; f.normalize(); const r = V().crossVectors(f, V(0, 1, 0)).normalize(), t = V().crossVectors(r, f), h = Math.tan(17 * Math.PI / 180) * u; return { p: k.addScaledVector(f, u).addScaledVector(r, x * h * this.sahne.kam.aspect).addScaledVector(t, y * h), f, r, t, u }; }
  kur(S, hemen = false) {
    const a = this.adimTut || this.motor.gorunum, once = this.S; this.S = S; if (a) this.sonKamera = a.kamera; const canli = a?.canli || [], gizle = a?.gizle || ['katArka'], Y = this.YER, robotta = S.yer.motor === 'robot';
    // katmanlar
    for (const [k, v] of Object.entries(this.sahne.katman)) { v.hS = !a || canli.includes(k) ? 0 : 1; v.hG = gizle.includes(k) || ((k === 'katOn' || k === 'katArka') && S.kat !== 'var') ? 0 : 1; v.h0 = v.hG; }
    this.esneH = 0; if (S.bagSik === S.bag) this.bagK = 0;
    if (S.kat === 'var' && once && once.kat !== 'var' && !hemen && !gizle.includes('katOn')) this.katInis = 1; if (S.kat === 'kalkik' && once?.kat === 'var' && !hemen) this.katKalk = 1; if (hemen) this.katInis = this.katKalk = 0; if (this.katKalk > 0) this.sahne.katman.katOn.hG = 1;
    const motorGeldi = robotta && once && once.yer.motor !== 'robot' && !hemen; if (motorGeldi) this.motorInis = 1; else if (hemen || !robotta) this.motorInis = 0;
    const s = (p, ...ad) => { p.hS = !a || ad.some((x) => canli.includes(x)) ? 0 : 1; };
    s(this.motorP, 'motor'); s(this.bts, 'bts'); s(this.esp, 'esp'); s(this.espK, 'esp'); s(this.fis, 'fis', 'motor'); s(this.salter, 'guvenlik'); s(this.sarjF, 'guvenlik'); s(this.sarjE, 'guvenlik'); s(this.usbF, 'guvenlik'); s(this.onM, 'onmotor'); s(this.onF, 'onmotor'); s(this.xtA, 'xt60'); s(this.xtR, 'xt60'); this.hTel = !a || canli.includes('teller') ? 0 : 1;
    // büyük parçalar
    const I = new THREE.Quaternion(), tq = (rx, ry) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0));
    this.bts.git(S.yer.bts === 'robot' ? Y.bts : V(-128, MASA + 21.6, 510), S.yer.bts === 'robot' ? I : tq(0, 2.5), hemen);
    this.esp.git(S.yer.esp === 'robot' ? Y.esp : V(0, MASA + 7.6, 520), S.yer.esp === 'robot' ? I : tq(0, 0.2), hemen); this.esp.hG = S.yer.esp === 'robot' && (S.kat !== 'var' || gizle.includes('katOn')) && !(this.katKalk > 0) ? 0 : 1;
    this.motorP.git(robotta ? Y.motor : S.yer.motor === 'is' ? V(-113, MASA + 18.6, 478) : V(130, MASA + 18.6, 505), S.yer.motor === 'tezgah' ? tq(0, -2.6) : I, hemen);
    this.espK.hG = this.esp.hG; this.kurGuvenlik(S, a, hemen);
    // akü fişi: arka ray üstünde, eksen X
    const xy = 134.5 + 4.6, xq = (yon) => donus(V(0, 0, -1), V(0, 1, 0), V(yon, 0, 0), V(0, 1, 0)); this.xtA.git(V(7.9, xy, -230), xq(-1), hemen); this.xtEv = V(-7.9, xy, -230); if (this.tasinan !== this.xtR) this.xtR.git(S.xt60 === 'ayrik' ? V(-66, xy, -236) : this.xtEv, S.xt60 === 'ayrik' ? donus(V(0, 0, -1), V(0, 1, 0), V(0.92, 0, 0.38), V(0, 1, 0)) : xq(1), hemen);
    this.xtTel[0].hBas = { p: V(48, 158, -204), d: V(0, 0, -1) }; this.xtTel[1].hBas = { p: V(62, 158, -204), d: V(0, 0, -1) }; this.xtTel[2].hBas = { p: V(-92, 236, -224), d: V(0.1, -1, 0).normalize() }; this.xtTel[3].hBas = { p: V(-80, 236, -224), d: V(0.1, -1, 0).normalize() };
    const xtG = !a || a.asama === 0; for (const p of [this.xtA, this.xtR]) p.hG = 1; void xtG;
    // motor fişi
    const kabloVar = S.yer.motor !== 'tezgah'; this.fis.hG = kabloVar ? 1 : 0;
    if (robotta) { this.fisTers = false; this.fis.git(this.fisRobot.p, this.fisRobot.q, hemen); } else if (S.fis === 'takili') { const u = this.motorP.uclar.soket, d = this.fis.durus('agiz', u.konum.clone().add(V(-113, MASA + 18.6, 478)), V(0, 0, -1), V(1, 0, 0)); this.fis.git(d.p, d.q, hemen); this.fisTers = false; }
    else if (this.tasinan !== this.fis) this.fisPark(hemen);
    // teller
    TELLER.forEach((t, i) => {
      const T = this.tel[t], U = this.uz[t], guc = MOTORCU.includes(t), ek = S.ek[t], H = this.hat[t]; T.grup.visible = kabloVar; T.sakin = this.tasinan === T || this.demet?.includes(t); let u, d;
      T.soyuk = robotta ? (guc && !S.uc[t] ? S.soyuk[t] || 0 : 0) : ek ? 0 : S.soyuk[t] || 2.2; if (robotta && guc && S.uc[t]) T.soyuk = 0;
      if (robotta) { T.ara = T.ara2 = null; T.bakir.material = this.bakirMal(0);
        const k = guc ? S.yol : Math.min(2, S.yol); T.yolVer(H.y); T.ekS = 150 + (i * 17) % 60; T.Sh = guc || S.uzYol ? (!guc && S.uzYol === 2 ? H.y.L : H.S[guc ? k : S.uzYol ? 4 + S.uzYol : k]) : k >= 2 ? H.ayrim : H.S[k]; if (hemen) T.S = T.Sh; T.boyT = H.y.L + (guc ? 48 : 95); T.sarkma = S.yol === 0 ? 10 : 14;
        const o = V(Math.cos(i * 1.05) * 3, Math.sin(i * 1.05) * 3, 0);
        if (S.uc[t]) { const [p, uc] = S.uc[t].split(':'), x = (p === 'bts' ? this.bts : this.esp).uclar[uc], y = p === 'bts' ? Y.bts : Y.esp; u = x.konum.clone().add(y); d = x.yon.clone(); if (p === 'esp') u.addScaledVector(d, -this.jumperBoy(t)); T.sarkma = { beyaz: 24, kirmizi: 3, siyah: 18, sari: 8, mavi: 3, yesil: 14 }[t]; if (p === 'esp') T.Sh = H.y.L - { mavi: 0, yesil: 2, sari: 5, siyah: 10 }[t]; } /* mavi üstten kemer yapar, öbürleri önden iner: üst üste binmez */ /* kırmızı ile beyaz iç içe geçmesin */
        else if (S.yol === 0) { u = V(86, 58, -104).add(o.multiplyScalar(0.7)); d = V(-0.1, -0.25, 1).normalize(); } else if (S.yol === 1) { u = V(80, 66, -26).add(V(o.x * 0.7, 0, o.y * 0.7)); d = V(0, 0.3, 1).normalize(); }
        else if (guc) { if (S.yol === 2) { u = V(100, 158, 78).add(o); d = V(0.1, 0.3, 1).normalize(); } else if (S.yol === 3) { u = V(97, 160, 192).add(o); d = V(-0.2, 0.2, 1).normalize(); } else { u = t === 'kirmizi' ? V(41, 154, 229) : V(33, 149, 243); d = V(-1, 0.12, 0).normalize(); } }
        else if (S.uzYol === 0) { if (S.yol === 2 && a?.id !== 'kat') { u = V(58 + o.x * 1.4, 168 + o.y, 62 + i * 2); d = V(-1, 0.25, 0.2).normalize(); } else { u = V(47, 173, 164).add(o); d = V(-0.35, 0.8, 0.1).normalize(); } T.sarkma = 14; }
        else if (S.uzYol === 1) { u = V(27, 214, 176).add(o); d = V(0, 1, 0.1).normalize(); } else { const j = ['sari', 'yesil', 'mavi', 'siyah'].indexOf(t); u = V(54 + j * 9, 183.5, 47 - j * 2); d = V(0.42, -0.04, -0.9).normalize(); T.sarkma = 10; }
        U.grup.visible = false;
      } else {
        T.yolVer(null); T.Sh = T.S = 0; T.ekS = 0; T.boyT = 0; T.gevsek = 1.06; T.bakir.material = S.soyuk[t] || t !== 'siyah' && S.ek.siyah === 'bitti' ? this.bakirMal(0) : this.bakirMal(1); /* fabrika ucu kalaylı: gümüş */ T.soyuk = ek && ek !== 'yok' ? 0 : T.soyuk; const g = S.grup[t];
        if (g) { u = V(UC_X, MASA + 13, SATIR[t]); d = V(1, 0, 0); T.ara = V(-44, MASA + 11.4, SATIR[t]); T.ara2 = V(-25, MASA + 11.4, SATIR[t]); } else { u = V(-64, MASA + 1.4, DAGINIK[t]); d = V(1, 0, 0); T.ara = T.ara2 = null; if (S.fis !== 'takili') u.x -= 10; }
        const uzVar = a && a.asama === 4 || ek; U.grup.visible = !!uzVar && !!g; U.soyuk = guc ? 0 : 0; U.soyukBas = ek ? 0 : 8; U.sakin = this.tasinan === U;
        if (ek) { U.hBas = { p: V(UC_X + 9, MASA + 13, SATIR[t]), d: V(1, 0, 0) }; U.hUc = { p: V(BITEN_X[t], MASA + 1.6, SATIR[t]), d: V(1, 0, 0) }; } else { const z = UZ_SATIR[t]; U.hBas = { p: V(38, MASA + 1.4, z), d: V(1, 0, 0) }; U.hUc = { p: V(KANGAL_X[t], MASA + 1.6, z), d: V(1, 0, 0) }; }
        if (t !== 'siyah' && !ek) T.soyuk = S.ek.siyah === 'bitti' && a?.id === 'esle' ? 8 : 2.2;
      }
      T.hUc = { p: u, d }; if (hemen) { T.uc.p.copy(u); T.uc.d.copy(d); if (U.grup.visible) { U.bas.p.copy(U.hBas.p); U.bas.d.copy(U.hBas.d); U.uc.p.copy(U.hUc.p); U.uc.d.copy(U.hUc.d); } }
      if (this.jumper[t]) this.jumper[t].hG = robotta ? (kabloVar ? 1 : 0) : U.grup.visible ? 1 : 0;
      this.ekB[t].visible = robotta || ek === 'bitti'; if (this.jumper[t]) this.jumper[t].hS = this.hTel;
    });
    const mS = S.makaron, mk = this.mk; this.makaron.visible = !robotta && a?.asama === 4 && mS !== 'buzuk' && a.id !== 'esle'; mk.durum = mS;
    if (this.tasinan !== 'makaron') { if (!mS) { mk.hp.set(-4, MASA + 2, 603); mk.hq.setFromUnitVectors(V(0, 0, 1), V(1, 0, 0.12).normalize()); } else mk.s = mS === 'telde' ? this.mkKal ?? 50 : -4.5; if (mS !== 'telde') this.mkKal = undefined; /* yarıda bırakılan makaron bırakıldığı yerde durur */ const dus = mS === 'telde' || !mS ? 1 : 0; if (dus !== this.mkDus) { this.mkDus = dus; this.daralt(this.daraltK || 0); } if (hemen) { mk.p.copy(mk.hp); mk.q.copy(mk.hq); } }
    const eS = S.ek.siyah; this.ekMetal.visible = !robotta && (eS === 'sarili' || eS === 'lehimli') && mS !== 'buzuk'; this.ekMetal.position.set(4.6, MASA + 13, SATIR.siyah); this.ekMetal.quaternion.setFromUnitVectors(V(0, 0, 1), V(1, 0, 0)); this.lehimle(eS === 'lehimli' || eS === 'bitti' ? 1 : 0);
    for (const k of Object.values(this.kelepce)) k.grup.visible = !robotta && S.fis === 'takili';
    // vidalar
    for (const ad of ['M+', 'M-']) this.vidaYaz(ad, S.vida[ad]);
    // aletler
    const nes = this.motor.acik[0]?.nesne; for (const [ad, p] of Object.entries(this.alet)) { const var_ = a?.alet === ad || a?.alet2 === ad; p.hG = var_ ? 1 : 0; p.hOlcek = OLCEK[ad] || p.hOlcek; if (!var_ || this.tasinan === p || this.oturan) continue; if (ad === 'havya' && S.havya === 'ekte') { const y = this.aletYonu('havya'), d = p.durus('uc', V(4.6, MASA + 14, SATIR.siyah), y.yon, y.yan); p.git(d.p, d.q, hemen); } else this.aletPark(ad, hemen || p.u.gor.value < 0.05); if (a.alet2 && ad !== a.alet2 && nes === 'alet:' + a.alet2) p.hS = 0; }
    const olcum = a?.alet === 'multimetre', prob_ = olcum && (a.tur === 'prob' || a.bekle.some((b) => b.tur === 'olc')); this.uzakUc = prob_ && S.prob?.siyah && a.kamera === KAM.olcFis && nes !== 'prob:siyah' ? 'siyah' : null; this.kose = this.uzakUc && S.prob.siyah; for (const [r, p] of this.probSira()) { p.hG = prob_ ? 1 : 0; this.probTel[r].grup.visible = p.hG === 1; if (p.hG && this.tasinan !== p) this.probKoy(r, S.prob?.[r], hemen || p.u.gor.value < 0.05); }
    if (olcum) { const m = this.alet.multimetre, k = m.m.kademe || {}; if (this.tasinan !== 'kadran') this.kadranHedef = k[S.kadran] || 0; this.ekranYaz(); }
    for (const ad of Object.keys(this.isaret)) this.isaretYaz(ad, Object.values(S.isaret || {}).includes(ad) ? 1 : 0);
    // halkalar
    this.halka.forEach((h, i) => { const ac = a?.bekle.findIndex((b) => b.hedef === 'halka:' + (i + 1)) ?? -1; h.ag.visible = ac >= 0 && !this.motor.biten.includes(ac); h.sirada = this.motor.acik.some((b) => b.hedef === 'halka:' + (i + 1)); });
    this.isik.visible = a?.tur === 'gez'; if (this.isik.visible) this.isikS = 0;
    // çarpışma kutuları
    this.engel = [[-900, -200, -700, 900, MASA + (robotta ? -2 : 0), 1200, 1]]; for (const g of Object.values(this.kelepce)) if (g.grup.visible) this.engel.push(g.kutu); if (S.yer.motor === 'is') this.engel.push([-145, MASA, 456, -71, MASA + 36, 496.5]); if (robotta) { if (S.yol >= 2) this.engel.push([-173, 90, -250, 173, 94.5, 250, 1]); this.engel.push([95, 94.5, -250, 135, 134.5, 250], [-95, 94.5, 210, 95, 134.5, 250], [43, 102, 140, 92, 127, 190], [17, 103, 52, 82, 126, 99]); if (S.uzYol === 2) this.engel.push([-135, 175, 24, 135, 180, 250, 1], [45, 180, 57, 115, 203, 100]); }
    if (motorGeldi) { this.inisUygula(true); for (const t of TELLER) { const T = this.tel[t]; T.uc.p.copy(T.hUc.p).add(this.inisKay); T.uc.d.copy(T.hUc.d); T.engeller = this.engel; this.telUclari(T, 1); T.kur(); } }
    if (hemen) { this.guncelle(1 / 60); for (const p of this.parcalar) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; } for (const k of Object.values(this.sahne.katman)) { k.u.gor.value = k.hG; k.u.solgun.value = k.hS; } this.probKablo(1); for (const t of this.teller) if (t.grup.visible && !t.sabit) { this.telUclari(t, 1); t.engeller = t.engelOz || (t.engelsiz ? [] : this.engel); t.kur(); } }
  }
  /** Motor robota yerleşirken (1,4 sn): motor, fişi ve teller birlikte kayarak oturur */
  inisUygula(hemen) { const k = (this.motorInis || 0) ** 2, o = this.inisKay = V(-74 * k, -30 * k, 0); this.motorP.git(this.YER.motor.clone().add(o), null, hemen); if (this.tasinan !== this.fis) this.fis.git(this.fisRobot.p.clone().add(o), null, hemen); }
  /** Bir şey yerine otururken (motor, üst kat) tutma beklenir */
  get oturuyor() { return this.motorInis > 0.02 || this.katInis > 0.02 || this.katKalk > 0.02; }
  /** Güvenlik nesneleri, ESP32'nin yuvadan çıkışı, ön sağ motor, kablo bağları */
  kurGuvenlik(S, a, hemen) {
    const g = !a || a.asama === 0, son = !a || a.asama >= 5, x0 = V(-117.4, 265, -200), sy = V(x0.x + SARJ_X, x0.y + 2, x0.z), yk = donus(V(0, 0, -1), V(0, 1, 0), V(0, 1, 0), V(0, 0, -1)), as = donus(V(0, 0, -1), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1)), sg = g && a?.kamera.bak[1] > 180;
    this.salter.git(x0, new THREE.Quaternion(), hemen); this.sarjF.git(sy.clone().add(V(0, -7.9, 0)), yk, hemen); this.sarjEv = sy.clone().add(V(0, 7.9, 0)); for (const p of [this.salter, this.sarjF]) p.hG = sg || !a ? 1 : 0;
    this.kolHedef = S.anahtar === 'kapali' ? -Math.PI / 2 : 0; if (hemen) this.salter.oynar.kol.rotation.y = this.kolHedef;
    if (this.tasinan !== this.sarjE) this.sarjE.git(S.sarj === 'cikik' ? this.sarjEv.clone().add(V(34, 30, 24)) : this.sarjEv, S.sarj === 'cikik' ? donus(V(0, 0, -1), V(0, 1, 0), V(-0.55, -1, -0.2).normalize(), V(0, 0, 1)) : as, hemen); this.sarjE.hG = sg ? 1 : 0;
    const sk = a?.asama === 0 && a.id !== 'guc' && (a.id !== 'usb' || S.sarj !== 'cikik'); for (const t of this.sarjTel) { t.grup.visible = sk; t.hBas = { p: V(108, 292, -176), d: V(-1, 0.1, 0).normalize() }; }
    // ESP32: taşıyıcıya oturur; çıkınca katın boş yerinde durur
    this.espYeri = this.YER.esp.clone().add(this.esp.uclar['yuva:esp'].konum); this.espBagli = S.esp32 !== 'cikik' && this.tasinan !== this.espK; if (S.esp32 === 'cikik' && this.tasinan !== this.espK) this.espK.git(V(-34, KAT_Y + 9.8, 128), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.35, 0)), hemen);
    const u = this.espK.uclar.usb.konum.clone().add(this.espYeri); this.usbEv = u.add(V(-1, 0, 0)); const uq = donus(V(0, 0, -1), V(0, 1, 0), V(-1, 0, 0), V(0, 1, 0)); if (this.tasinan !== this.usbF) this.usbF.git(S.usb === 'cikik' ? this.usbEv.clone().add(V(40, -4, 26)) : this.usbEv, S.usb === 'cikik' ? donus(V(0, 0, -1), V(0, 1, 0), V(-1, 0.1, -0.5).normalize(), V(0, 1, 0)) : uq, hemen); this.usbF.hG = a?.asama === 0 && a.id !== 'guc' && S.kat === 'var' ? 1 : 0; this.usbTel.grup.visible = this.usbF.hG === 1; this.usbTel.hBas = { p: V(212, 120, 150), d: V(-0.3, 1, 0).normalize() };
    // ön sağ motor: arka motorun X ekseninde yarım dönmüşü
    const y = this.sahne.yer.onMotor, om = V((y[0] + y[3]) / 2, (y[1] + y[4]) / 2, (y[2] + y[5]) / 2), Q = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI), rel = this.fisRobot.p.clone().sub(this.YER.motor).applyQuaternion(Q).add(om), fq = Q.clone().multiply(this.fisRobot.q); this.onM.git(om, Q, hemen); this.onEv = rel; this.onQ = fq;
    if (this.tasinan !== this.onF) this.onF.git(S.onfis === 'cikik' ? rel.clone().add(V(-16, -16, -26)) : rel, S.onfis === 'cikik' ? new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), 0.45).multiply(fq) : fq, hemen); const ong = a?.asama === 8 || !a; this.onF.hG = ong ? 1 : 0; this.onM.hG = a && a.gizle.includes('tahrik') && !ong ? 0 : 1; this.onTel.forEach((t, i) => { t.grup.visible = ong; t.hBas = { p: V(80 + Math.cos(i * 1.05) * 2.4, 92, 36 + Math.sin(i * 1.05) * 2.4), d: V(0, -1, 0) }; });
    // kablo bağları
    this.bag.forEach((p, i) => { const var_ = S.yer.motor === 'robot' && (S.bag > i || a?.id === 'bag'); p.hG = var_ && (S.bag > i || S.bag === i && S.bagSik === i) ? 1 : 0; p.m.sik(S.bagSik > i ? 1 : S.bag === i + 1 ? this.bagK || 0 : 0); p.m.kes(S.bagSik > i); if (this.tasinan === p) return; if (S.bag > i) { p.hOlcek = 1; p.git(BAG[i], new THREE.Quaternion(), hemen); } else { p.hOlcek = 1.5; p.git(V(34, 58, i ? -30 : -66), new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1, 0.5, 0)), hemen || p.u.gor.value < 0.05); } }); void son;
    this.tekerYaz(0);
  }
  /** Çekilip çıkarılan şeyler: { p: parça, ev: takılı yeri, yon: çıkış yönü } */
  cekilen(id) { return { xt60: () => ({ p: this.xtR, ev: this.xtEv, yon: V(-1, 0, 0) }), sarj: () => ({ p: this.sarjE, ev: this.sarjEv, yon: V(0, 1, 0) }), usb: () => ({ p: this.usbF, ev: this.usbEv, yon: V(1, 0, 0) }), espk: () => ({ p: this.espK, ev: this.espYeri, yon: V(0, 1, 0) }), onfis: () => ({ p: this.onF, ev: this.onEv, yon: V(0, 0, -1) }) }[id]?.(); }
  /** Elle döndürülen şeyler: merkez, izleyene göre yarıçap noktası, tur */
  donen(id) { return id === 'anahtar' ? { orta: this.salter.grup.position.clone().add(V(0, 16, 0)), tut: V(0, 18, 14).applyMatrix4(this.salter.oynar.kol.matrixWorld), hedef: Math.PI / 2, yon: 1 } : { orta: MIL.clone().add(V(-28, 0, 0)), tut: MIL.clone().add(V(-28, 20, 56)), hedef: Math.PI * 2, yon: 0 }; }
  /** Ana anahtar kolunun OFF'taki ucu: ok orada biter */
  kolOff() { const k = this.salter.oynar.kol; return k.parent.localToWorld(k.position.clone().add(V(-19.6, 1, 4))); } /* plakadaki OFF yazısı */
  donenYaz(id, aci) { if (id === 'anahtar') { this.kolHedef = -aci; this.salter.oynar.kol.rotation.y = -aci; } else this.tekerYaz(aci); }
  tekerYaz(aci) { const g = this.sahne.katman.tekerSag?.grup; if (!g) return; const q = g.quaternion.setFromAxisAngle(V(1, 0, 0), aci); g.position.copy(MIL).sub(MIL.clone().applyQuaternion(q)); }
  bakirMal(k) { this._bm ||= [new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 }), new THREE.MeshStandardMaterial({ color: '#d5d9dc', metalness: 1, roughness: 0.26 })]; return this._bm[k]; }
  /** Makaronun siyah uzatma üzerindeki yeri: s mm (ekten uzaklık), eksi = ekin üstü */
  bagSikYaz(k) { this.bagK = k; this.bag[Math.max(0, this.S.bag - 1)].m.sik(k); }
  mkYer(s, p, d) { const U = this.uz.siyah; if (s <= 0) { p.copy(U.bas.p).addScaledVector(U.bas.d, s); d.copy(U.bas.d); } else { U.noktada(s, p); U.noktada(s + 4, d); d.sub(p).normalize(); } return p; }
  fisPark(hemen) { const d = this.fis.durus('agiz', V(-138, MASA + 20, 528), V(0, 0, -1), V(this.fisTers ? -1 : 1, 0, 0)); this.fis.git(d.p, d.q, hemen); }
  jumperBoy(t) { const u = this.jumper[t].uclar; return Math.abs(u.tel.konum.z - u.agiz.konum.z); }
  aletUc(ad) { return ad !== 'soyucu' ? 'uc' : this.S?.yer.motor === 'robot' ? 'yuva:20' : 'yuva:24'; }
  aletYonu(ad) { const e = this.ekranda(0, 0), asagi = V(0, -1, 0); if (ad === 'lehimteli') return { yon: e.t.clone().multiplyScalar(-0.8).addScaledVector(e.f, 0.35).addScaledVector(e.r, 0.6).normalize(), yan: e.r }; if (ad === 'tornavida') return { yon: asagi, yan: e.r }; if (ad === 'soyucu') return { yon: e.t.clone().multiplyScalar(-1).addScaledVector(e.f, 0.45).normalize(), yan: e.r }; if (ad === 'havya') return { yon: e.t.clone().multiplyScalar(-0.5).addScaledVector(e.f, 0.22).addScaledVector(e.r, -0.84).normalize(), yan: e.r }; /* sapı kadrajın içinde kalır */ if (ad === 'isitabancasi') return { yon: e.t.clone().multiplyScalar(-1).addScaledVector(e.f, 0.35).addScaledVector(e.r, -0.12).normalize(), yan: e.r }; return { yon: e.t.clone().multiplyScalar(-0.8).addScaledVector(e.f, 0.4).addScaledVector(e.r, -0.62).normalize(), yan: e.r }; }
  aletPark(ad, hemen, kam) {
    const p = this.alet[ad]; if (ad === 'multimetre') { const e = this.ekranda(-0.68, 0.1, this.aletOran?.() || 0.8, kam); p.hOlcek = e.u * Math.tan(17 * Math.PI / 180) * 2 * 0.5 / 136 * Math.min(1, this.sahne.kam.aspect * 1.12); /* dar ekranda sol kenardan taşmaz */ const f = e.f.clone().multiplyScalar(-1).addScaledVector(e.r, 0.2).normalize(); p.git(e.p, donus(V(0, 0, 1), V(1, 0, 0), f, e.r), hemen); return; }
    const y = this.aletYonu(ad), e = this.ekranda(ad === 'lehimteli' ? -0.34 : ad === 'havya' ? 0.08 : 0.3, ad === 'tornavida' ? -0.05 : ad === 'havya' ? -0.05 : 0.0, 0.92), d = p.durus('uc', e.p, y.yon, y.yan); p.git(d.p, d.q, hemen);
  }
  probYonu(r) { /* sap izleyene ve ekranın altına uzanır: ölçülen yerin önünü kapatmaz */ const hd = this.tasinan === this.prob[r] ? this.motor.acik[0]?.nesne === 'prob:' + r ? this.motor.acik[0].hedef : '' : (!this.havada[r] && this.S?.prob?.[r]) || '';
    if (/^olc:yuva/.test(hd)) return V(r === 'kirmizi' ? -0.2 : 0.2, -1, 0.34).normalize();      // yuva deliğine yukarıdan girer; saplar iki yana ve izleyene açılır
    const e = this.ekranda(0, 0, 0.86, /^olc:bts/.test(hd) ? KAM.olcBts : undefined), sag = (r === 'kirmizi') === (this.motor.adim?.id === 'olc-komsu') ? 1 : -1 /* B+ sağda, */ /* kırmızı hep soldaki noktaya gider: iğneler çaprazlaşıp birbirine değmesin */, y = V().addScaledVector(e.f, 0.7).addScaledVector(e.t, 0.5).addScaledVector(e.r, -0.3 * sag); if (e.f.y > -0.35) y.copy(e.f).addScaledVector(e.t, 0.35).addScaledVector(e.r, -0.25); return y.normalize(); }
  probHedef(h) { const [, p, u] = h.split(':'); if (p === 'prob') return this.prob[u].uc('uc').konum; if (p === 'yuva') return this.esp.uc('yuva:' + u).konum; if (p === 'fis') { const c = this.fis.uc('tel:' + u); return c.konum.addScaledVector(c.yon, -1).add(V(-0.7, 0, 0)); } const P = p === 'bts' ? this.bts : this.esp; if (p === 'bts') return P.uc('vida:' + u).konum; const c = P.uc(u); return c.konum.addScaledVector(c.yon, -14.2); }
  probKoy(r, h, hemen, kam) { const p = this.prob[r]; p.hOlcek = this.uzakUc === r ? 0.7 : Math.min(1, V().fromArray(this.sonKamera.konum).distanceTo(V().fromArray(this.sonKamera.bak)) / 330); const koy = (n) => p.durus('uc', n, this.probYonu(r), V(1, 0, 0)), git = (d, he = hemen) => p.git(d.p, d.q, he);
    if (kam) { /* kamera yolda: seçilen park yerine doğru ekranda süzülür */ const [x, y, x0, y0, o0, t0] = this.parkXY[r], k = Math.min(1, (this.zaman - t0) / 0.45), s = k * k * (3 - 2 * k); return git(koy(this.ekranda(x0 + (x - x0) * s, y0 + (y - y0) * s, o0 + (0.62 - o0) * s, kam).p)); }
    this.havada[r] = false; const is = this.motor.acik[0], sira = is?.nesne === 'prob:' + r; if (h) { const d = koy(this.probHedef(h)); if (!this.bakilan().includes(r) || this.gorunur(r, d)) return git(d); }
    // sıradaki uç (hedef öbür uçsa o da) ekran dışında ya da bir panelin, aletin, sahne parçasının arkasında kalıyorsa görünen, boş bir yere alınır
    this.havada[r] = !!h; const X = (r === 'kirmizi') === this.kirmiziSagda() ? 0.62 : 0.46, hd = sira && /^olc:/.test(is.hedef) && !/^olc:prob/.test(is.hedef) ? this.izdus(this.probHedef(is.hedef)) : null, o = r === 'kirmizi' ? 'siyah' : 'kirmizi', on = this.uzakUc === o ? null : this.S.prob?.[o] && !this.havada[o] ? this.probHedef(this.S.prob[o]) : (!this.bakilan().includes(r) || this.bakilan().includes(o)) && this.parkXY[o] && this.ekranda(this.parkXY[o][0], this.parkXY[o][1], 0.62).p, ob = []; if (on) { const d = this.prob[o].durus('uc', on, this.probYonu(o), V(1, 0, 0)); for (const y of [0, 22, 45, 68, 90]) { const q = this.izdus(V(0, y * this.prob[o].hOlcek, 0).applyQuaternion(d.q).add(d.p)); if (q) ob.push(q); } } let en = null, ep = -1e9;
    for (const [x, y] of [[X, 0.02], ...[0.02, 0.24, -0.2, 0.4, -0.4].flatMap((y) => [0.46, 0.3, 0.62, 0.14, 0.74, 0].map((x) => [x, y]))]) { const d = koy(this.ekranda(x, y, 0.62).p), u = this.izdus(this.ekranda(x, y, 0.62).p), t = this.probTut(r, d), q = this.izdus(t), s = this.izdus(V(0, 90 * p.hOlcek, 0).applyQuaternion(d.q).add(d.p)); if (!u || !q || !s) continue; const uzak = (c) => { let m = 1e9; for (let i = 0; i <= 6; i++) { const k = i / 6; m = Math.min(m, Math.hypot(u.x + (s.x - u.x) * k - c.x, u.y + (s.y - u.y) * k - c.y)); } return m; }; let puan = (this.basilir(t) ? 0 : -9000) + (this.basilir(d.p) ? 0 : -5000) + (hd ? Math.min(0, uzak(hd) - 90) * 6 : 0) + ob.reduce((a, c) => a + Math.min(0, uzak(c) - 46) * 3, 0) - (ob.length > 1 && (u.x - ob[0].x) * (s.x - ob.at(-1).x) < 0 ? 2000 : 0) /* iki sap çaprazlaşmasın */; if (puan > ep && !this.gorunur(r, d, true)) puan -= 5000; if (puan > ep) { ep = puan; en = [x, y, d]; } if (puan >= 0) break; }
    const es = this.izdus(p.p, this.simdiki()), [x, y, d] = en, gor = es && p.u.gor.value > 0.5 && Math.abs(es.x / this.sahne.w - 0.5) < 0.6 && Math.abs(es.y / this.sahne.h - 0.5) < 0.6;
    const e0 = this.parkXY[r]; if (!e0 || e0[0] !== x || e0[1] !== y || this.kamera?.ev !== this.sonKamera) this.parkXY[r] = gor ? [x, y, es.x / this.sahne.w * 2 - 1, 1 - es.y / this.sahne.h * 2, es.o, this.zaman] : [x, y, x, y, 0.62, -9]; if (this.tasinan !== p) p.tau = 0.07; git(d, hemen || !gor); /* görünmeyen yerden gelen uç süzülmez, hemen yerinde durur: halkası kaçmasın */
  }
  kirmiziSagda() { return ['olc-sargi', 'olc-komsu'].includes(this.motor.adim?.id); }
  /** Ölçü ucunun tutma noktası, verilen duruşta */
  probTut(r, d) { return V(0, 40 * this.prob[r].hOlcek, 0).applyQuaternion(d.q).add(d.p); }
  /** Şu an görünmesi şart olan uçlar: sıradaki uç ve hedef öbür uçsa o */
  bakilan() { const is = this.motor.acik[0]; return [is?.nesne, is?.hedef?.replace(/^olc:/, '')].map((x) => x?.match(/^prob:(.*)/)?.[1]).filter(Boolean); }
  /** Uç bu duruşta görünür ve tutulur mu: tutma noktası basılır yerde; ne o ne iğne bir sahne parçasının arkasında ya da içinde. yalnizIsin: yalnız örtülme */
  gorunur(r, d, yalnizIsin) { const n = (y) => V(0, y * this.prob[r].hOlcek, 0).applyQuaternion(d.q).add(d.p); return (yalnizIsin || (this.basilir(n(40)) && this.basilir(n(5)))) && !this.ortulu(n(40)) && [2, 5, 8].filter((y) => this.ortulu(n(y))).length < (yalnizIsin ? 1 : 2); }
  /** Nokta, iş kamerasından bakınca çizilen bir parçanın arkasında ya da içinde mi (ışın; yalnız iş başında ve kamera durunca). Bu görünümde kaldırılan katlar sayılmaz */
  ortulu(p) {
    const k = V().fromArray(this.sonKamera.konum), y = p.clone().sub(k), L = y.length() - 1, R = this.isinR ||= new THREE.Raycaster(); R.set(k, y.normalize()); R.near = 5; R.far = L; const c = this.sahne.parcaBul(R.ray); if (c && c.uzaklik < L) return true;
    return this.parcalar.some((q) => q.hG > 0.5 && q !== this.alet.multimetre && q !== this.prob.kirmizi && q !== this.prob.siyah && R.intersectObject(q.grup, true).length > 0);
  }
  simdiki() { return { konum: this.sahne.kam.position.toArray(), bak: (this.kamera?.bak || V()).toArray() }; }
  /** Nokta, işin kamerasından bakınca ekranın neresinde (px). o: bakış uzaklığına oranı. Arkadaysa null */
  izdus(p, kam) { const k = kam || this.sonKamera, e = this.ekranda(0, 0, 1, k), d = p.clone().sub(V().fromArray(k.konum)), f = d.dot(e.f), h = Math.tan(17 * Math.PI / 180) * f; return f < 5 ? null : { x: (d.dot(e.r) / (h * this.sahne.kam.aspect) + 1) / 2 * this.sahne.w, y: (1 - d.dot(e.t) / h) / 2 * this.sahne.h, o: f / e.u }; }
  /** Nokta, iş kamerasından görünür ve basılır mı: pencerenin içinde, panellerin ve ölçü aletinin dışında */
  basilir(p) { const q = this.izdus(p), { w, h } = this.sahne; if (!q || q.x < 30 || q.y < 30 || q.x > w - 30 || q.y > h - 30 || this.panelde?.(q.x, q.y, 30)) return false; const m = this.alet.multimetre; if (!m.hG) return true; const c = this.izdus(m.hp), y = h * 0.27 * Math.min(1, this.sahne.kam.aspect * 1.12); return !c || Math.abs(q.x - c.x) > y * 0.62 || Math.abs(q.y - c.y) > y; }
  /** Yazı ve kamera yerleştikten sonra: sıradaki ölçü ucu hâlâ görünür yerde mi ("İşe dön" de çağırır) */
  uclariGozet() { if (!this.S) return; for (const r of this.bakilan()) { const p = this.prob[r]; if (!p?.hG || this.tasinan === p || this.gorunur(r, { p: p.hp, q: p.hq })) continue; this.probKoy(r, this.S.prob?.[r]); const o = r === 'kirmizi' ? 'siyah' : 'kirmizi'; if ((this.havada[o] || !this.S.prob?.[o]) && this.tasinan !== this.prob[o]) this.probKoy(o, this.S.prob?.[o]); this.ekranYaz(); } }
  /** Önce sıradaki uç yer seçer, öbürü ondan uzak durur */
  probSira() { const b = this.bakilan(); return Object.entries(this.prob).sort((x, y) => b.includes(y[0]) - b.includes(x[0])); }
  /** Ekrandaki sayı: yalnız iki uç da bir yere değiyorsa ölçüm, biri havadaysa boş ekran (1) */
  ekranYaz() { if (this.ekranTut || !this.S) return; const u = (r) => (this.havada[r] || this.ucHavada === 'prob:' + r ? null : this.S.prob?.[r]); this.alet.multimetre.m.yaz(olc(this.S, u('kirmizi'), u('siyah')).ekran, false); }
  vidaYaz(ad, k) { const v = this.bts.oynar['vida:' + ad]; if (!v) return; v.userData.y0 ??= v.position.y; v.userData.k = k; v.position.y = v.userData.y0 + k * 1.5; v.rotation.y = k * Math.PI * 2.5 + 0.5; }
  /** Dönen alet işi: ders dünyası başka bir şeyi (somun) çeviriyorsa üstüne yazar */
  cevirYaz(l, k) { this.vidaYaz(l.h.uc, l.tur === 'gevset' ? k : 1 - k); }
  cevirDurus() { return false; }
  /** Döşenen tel hâlâ yerine kayıyor mu */
  kayiyor() { return TELLER.some((x) => Math.abs(this.tel[x].S - this.tel[x].Sh) > 1.5); }
  /** Son gezide kameranın ışığa göre yeri */
  gezYonu(p) { return p.y < 90 ? V(-172, -34, 26) : V(-96, 150, 168).multiplyScalar(0.95); }
  /** Uzatma ekinin görünen parçası */
  ekParcasi(t) { return this.ekB[t]; }
  lehimle(k) { this.ekMetalMal.color.set('#d58a55').lerp(new THREE.Color('#dfe3e6'), k); this.ekMetalMal.roughness = 0.34 - 0.16 * k; this.ekMetal.scale.set(1 + 0.18 * k, 1 + 0.18 * k, 1); }
  // ---------------------------------------------------------------------------------------------- olaylar
  /** t saniye süren canlandırma: f(0..1), bitince son() */
  canlandir(t, f, son) { this.olay.push({ t: 0, T: t, f, son }); }
  kilifDustu(p, d, renk, r) { const a = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 7, 12).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: renk, roughness: 0.45 })); a.position.copy(p); a.quaternion.setFromUnitVectors(V(0, 0, 1), d); a.castShadow = true; this.s.add(a); this.dusen.push({ a, v: d.clone().multiplyScalar(90).add(V(0, 60, 0)), w: V(Math.random() * 9, Math.random() * 9, 0), t: 0 }); }
  dumanCik(p) { const a = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.dumanDoku ||= yardim.doku(16, 16, (c) => { const g = c.createRadialGradient(8, 8, 0, 8, 8, 8); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 16, 16); }, 4), transparent: true, depthWrite: false, opacity: 0.4 })); a.position.copy(p); a.scale.setScalar(3); this.s.add(a); this.duman.push({ a, t: 0, x: Math.random() - 0.5 }); }
  telUclari(t, f) {                                   // tel uçlarını hedefine yaklaştır
    if (!t.sakin && t.hUc) { t.uc.p.lerp(t.hUc.p, f); t.uc.d.lerp(t.hUc.d, f); if (t.uc.d.lengthSq() < 1e-4) t.uc.d.copy(t.hUc.d); t.uc.d.normalize(); if (t.hBas) { t.bas.p.lerp(t.hBas.p, f); t.bas.d.lerp(t.hBas.d, f).normalize(); } }
    if (t.kimlik.startsWith('tel:')) { const u = this.fis.uc('tel:' + t.renkAd); t.bas.p.copy(u.konum); t.bas.d.copy(u.yon); if (t.ara && !t.sakin) { const l = (u.konum.distanceTo(t.uc.p) * t.gevsek + 4) / 23; const k2 = Math.max(2, Math.round((t.hUc.p.x - t.ara2.x) / l)), k1 = Math.max(1, Math.round((t.ara2.x - t.ara.x) / l)), x2 = t.hUc.p.x - k2 * l * 0.985; t.el2 = { i: Math.max(5, 23 - k2), p: V(x2, t.ara2.y, t.ara2.z) }; t.el = { i: Math.max(4, 23 - k2 - k1), p: V(x2 - k1 * l * 0.985, t.ara.y, t.ara.z) }; } /* yuvadaki tel gergin durur, fazlası motor tarafında sarkar */ else { if (!t.elle) t.el = null; t.el2 = null; } }
    if (t.sakin && t.hBas && !t.basTut && t.kimlik.startsWith('uz:')) { t.bas.p.lerp(t.hBas.p, f); t.bas.d.lerp(t.hBas.d, f).normalize(); }
  }
  guncelle(dt) {
    this.zaman += dt; const f = yumusa(dt, 0.13); for (const p of this.parcalar) p.guncelle(dt); this.uTel.solgun.value += (this.hTel - this.uTel.solgun.value) * f;
    for (const o of [...this.olay]) { o.t = Math.min(1, o.t + dt / o.T); o.f?.(o.t); if (o.t >= 1) { this.olay.splice(this.olay.indexOf(o), 1); o.son?.(); } }
    if (this.katInis > 0) { this.katInis = Math.max(0, this.katInis - dt / 1.3); } if (this.katKalk > 0) { this.katKalk = Math.max(0, this.katKalk - dt / 1.5); if (!this.katKalk) { this.sahne.katman.katOn.hG = 0; this.esp.hG = this.espK.hG = 0; } } const ky = this.katKalk > 0 ? 230 * (1 - this.katKalk) ** 2 : 260 * (this.katInis || 0) ** 2;
    if (this.motorInis > 0) { this.motorInis = Math.max(0, this.motorInis - dt / 1.4); this.inisUygula(true); for (const t of TELLER) if (!this.tel[t].sakin) this.tel[t].uc.p.copy(this.tel[t].hUc.p).add(this.inisKay); } if (this.sahne.katman.katOn) this.sahne.katman.katOn.grup.position.y = ky; if (this.S?.yer.esp === 'robot') { this.esp.hp.copy(this.YER.esp); this.esp.hp.y += ky; if (ky) this.esp.p.copy(this.esp.hp); }
    if (this.espBagli) { const K = this.espK, E = this.esp; K.p.copy(E.uclar['yuva:esp'].konum).applyQuaternion(E.q).add(E.p); K.q.copy(E.q); K.hp.copy(K.p); K.hq.copy(K.q); K.yaz(); }
    { const k = this.salter.oynar.kol; k.rotation.y += ((this.kolHedef || 0) - k.rotation.y) * yumusa(dt, 0.06); }
    // akü telleri, prob telleri
    const bagla = (t, u) => { t.hUc.p.copy(u.konum); t.hUc.d.copy(u.yon).negate(); t.uc.p.copy(t.hUc.p); t.uc.d.copy(t.hUc.d); }; bagla(this.xtTel[0], this.xtA.uc('arti')); bagla(this.xtTel[1], this.xtA.uc('eksi')); bagla(this.xtTel[2], this.xtR.uc('arti')); bagla(this.xtTel[3], this.xtR.uc('eksi')); if (this.sarjTel[0].grup.visible) { bagla(this.sarjTel[0], this.sarjE.uc('arti')); bagla(this.sarjTel[1], this.sarjE.uc('eksi')); } if (this.usbTel.grup.visible) bagla(this.usbTel, this.usbF.uc('tel')); for (const t of this.onTel) if (t.grup.visible) bagla(t, this.onF.uc('tel:' + t.renkAd));
    this.probKablo(dt);
    const kd = this.alet.multimetre.oynar.kadran; if (kd) kd.rotation.z += ((-(this.kadranHedef || 0) * Math.PI / 180) - kd.rotation.z) * yumusa(dt, 0.05);
    // çekme denemesinde ek 1-2 mm esner
    { const d = (this.esne || 0) - (this.esneH || 0); if (Math.abs(d) > 1e-4 && this.S?.yer.motor !== 'robot' && this.S?.ek.siyah && this.uz.siyah.hBas) { this.tel.siyah.hUc.p.x += d; this.uz.siyah.hBas.p.x += d; this.ekMetal.position.x += d; this.esneH = this.esne || 0; } }
    // tel benzetimi: sabit adım
    this.artik = Math.min(0.034, (this.artik || 0) + dt); let n = 0; while (this.artik >= 1 / 120 && n < 4) { this.artik -= 1 / 120; n++; for (const t of this.teller) if (t.grup.visible && !t.sabit) { this.telUclari(t, yumusa(1 / 120, t.tau)); t.adim(1 / 120, t.engelOz || (t.engelsiz ? [] : this.engel)); } }
    for (const t of this.teller) if (t.grup.visible) t.ciz();
    // jumper, ek, makaron
    for (const [t, j] of Object.entries(this.jumper)) { if (this.S?.yer.motor !== 'robot') { const g = this.telKangal[t], d = j.durus('tel', _v.copy(g.userData.uc).add(this.uz[t].uc.p), V(-1, 0, 0), V(0, 1, 0)); j.p.copy(d.p); j.q.copy(d.q); j.hp.copy(d.p); j.hq.copy(d.q); j.yaz(); continue; } const T = this.tel[t]; const d = j.durus('tel', T.uc.p, T.uc.d.clone().negate(), Math.abs(T.uc.d.y) > 0.6 ? V(1, 0, 0) : V(0, 1, 0)); j.p.copy(d.p); j.q.copy(d.q); j.hp.copy(d.p); j.hq.copy(d.q); j.yaz(); }
    if (this.S?.yer.motor === 'robot') for (const t of TELLER) { const T = this.tel[t], b = this.ekB[t]; const es = Math.min(T.ekS, T.uzunluk * (0.38 + (T.ekS - 150) / 60 * 0.2)); T.noktada(es, b.position); T.noktada(es + 3, _v); T.noktada(es - 3, _w); _v.sub(_w).normalize(); b.quaternion.setFromUnitVectors(_z, _v); } else for (const t of TELLER) { const b = this.ekB[t]; b.position.set(4.6, MASA + 13, SATIR[t]); b.quaternion.setFromUnitVectors(_z, _v.set(1, 0, 0)); }
    for (const t of TELLER) { const g = this.telKangal[t], U = this.uz[t]; g.visible = U.grup.visible; if (g.visible) g.position.copy(U.uc.p); }
    const mk = this.mk; if (mk.durum && this.tasinan !== 'makaron' || mk.kayar) { this.mkYer(mk.s, mk.hp, _w); mk.hq.setFromUnitVectors(_z, _w); } mk.p.lerp(mk.hp, yumusa(dt, this.tasinan === 'makaron' ? 0.035 : 0.09)); mk.q.slerp(mk.hq, f); this.makaron.position.copy(mk.p); this.makaron.quaternion.copy(mk.q);
    // halkalar
    this.halka.forEach((h) => { if (!h.ag.visible) return; const m = h.ag.material, k = h.sirada ? 0.5 + 0.5 * Math.sin(this.zaman * 4.5) : 0; m.opacity = h.sirada ? 1 : 0.35; m.emissiveIntensity = 0.35 + k * 0.7; h.ag.scale.setScalar(h.sirada ? 1 + k * 0.07 : 0.9); });
    if (this.isik.visible) { this.tel.kirmizi.noktada(this.isikS * this.tel.kirmizi.uzunluk, this.isik.position); this.isik.children[1].scale.setScalar(1 + 0.12 * Math.sin(this.zaman * 5)); }
    for (const d of [...this.dusen]) { d.t += dt; d.v.y -= 900 * dt; d.a.position.addScaledVector(d.v, dt); d.a.rotation.x += d.w.x * dt; d.a.rotation.y += d.w.y * dt; if (d.t > 1.2) { this.s.remove(d.a); this.dusen.splice(this.dusen.indexOf(d), 1); } }
    for (const d of [...this.duman]) { d.t += dt; d.a.position.y += 17 * dt; d.a.position.x += d.x * 7 * dt; d.a.scale.setScalar(3 + d.t * 11); d.a.material.opacity = 0.4 * (1 - d.t / 1.4); if (d.t > 1.4) { this.s.remove(d.a); this.duman.splice(this.duman.indexOf(d), 1); } }
  }
  /** Ölçü aletinin kabloları: jaktan prob sapına yumuşak yay. Siyah uç başka yerdeyse kablo kadrajın sol kenarından çıkar ve sabittir (yeri köşe görünümünde) */
  probKablo(dt) {
    const al = this.alet.multimetre, uc = this.kamera?.ucus; if (al.hG && uc && this.tasinan !== 'kadran') { const k = { konum: this.sahne.kam.position.toArray(), bak: this.kamera.bak.toArray() }; this.aletPark('multimetre', true, k); for (const [r, p] of Object.entries(this.prob)) if (p.hG && (this.havada[r] || !this.S.prob?.[r]) && this.tasinan !== p && this.parkXY[r]) this.probKoy(r, null, true, k); }
    for (const [r, ad] of [['kirmizi', 'v'], ['siyah', 'com']]) { const t = this.probTel[r]; if (!t.grup.visible) continue; const b = al.uc(ad), p = this.prob[r], uz = this.uzakUc === r, or = this.aletOran?.() || 0.8, e = this.ekranda(0, 0, or, uc ? { konum: this.sahne.kam.position.toArray(), bak: this.kamera.bak.toArray() } : undefined), h = e.u * Math.tan(17 * Math.PI / 180), as = e.t.clone().negate(); let son, d2;
      if (uz) { son = this.ekranda(-1.12, -0.5, or, uc ? { konum: this.sahne.kam.position.toArray(), bak: this.kamera.bak.toArray() } : undefined).p; d2 = son.clone().addScaledVector(e.r, h * 0.3).addScaledVector(e.t, -h * 0.1); } else { const u = p.uc('tel'); son = u.konum; const L = son.distanceTo(b.konum); d2 = son.clone().addScaledVector(u.yon, L * 0.28).addScaledVector(as, L * 0.18); }
      const L = son.distanceTo(b.konum), d1 = b.konum.clone().addScaledVector(b.yon, Math.min(h * 0.5, L * 0.4)).addScaledVector(as, L * 0.16); t.k1 ||= d1.clone(); t.k2 ||= d2.clone(); const f = uc || t.k1.distanceTo(d1) > h * 2 ? 1 : yumusa(dt, 0.11); t.k1.lerp(d1, f); t.k2.lerp(d2, f); t.r = t.r2 = 1.3 * Math.max(0.5, p.olcek); t.duz(b.konum, t.k1, t.k2, son); }
  }
  /** Köşe görünümü: siyah ucun durduğu yer. Dönen: kamera + yalnız orada görünmesi gerekenler */
  koseGorunum() { if (!this.kose && this.motor.adim?.id === 'olc-rx2' && !this.motor.biten.length) { const p = this.esp.uc('direnc').konum; return { bak: p, konum: p.clone().add(V(-10, 24, -23)), goster: [this.esp], sakla: [...this.teller.map((t) => t.grup), ...Object.values(this.jumper).map((j) => j.grup)] /* fiş ve teller önünü kapatmasın */, baslik: '1000 Ω direnç:', yazi: 'sarı fişin arkasında' }; } if (!this.kose) return null; const p = this.probHedef(this.kose), yuva = /yuva/.test(this.kose); return { bak: p.clone().add(V(0, yuva ? 5 : 7, 0)), konum: p.clone().add(yuva ? V(10, 62, -58) : V(14, 58, 66)), goster: yuva ? [this.esp, this.sahne.katman.katOn, this.prob.siyah] : [this.bts, this.prob.siyah], yazi: yuva ? this.kose.split(':')[2].replace(/\..*/, '') + ' deliğinde' : 'M+ vidasında' }; }
  // ---------------------------------------------------------------------------------------------- tutulan şeyler
  telOf(id) { const [k, t] = id.split(':'); return k === 'uz' ? (this.S.yer.motor === 'robot' ? this.tel[t] : this.uz[t]) : k === 'tel' ? this.tel[t] : null; }
  /** Tutulacak nesnenin tutma noktası (dünya) */
  tutma(id) {
    const [k, t] = id.split(':'); const ck = this.cekilen(id); if (ck) return ck.p.grup.position.clone().add(id === 'espk' ? V(0, 3, 0) : id === 'usb' ? V(9, 2, 0) : V()); if (id === 'anahtar' || id === 'teker') return this.donen(id).tut; if (id === 'bag') return this.bag[Math.min(1, this.S.bag)].grup.position.clone(); if (id === 'kuyruk') return this.bag[Math.max(0, this.S.bag - 1)].uc('kuyruk').konum; if (id === 'fis') return this.fis.grup.position.clone(); if (id === 'makaron') return this.makaron.position.clone(); if (id === 'isik') return this.isik.position.clone(); if (id === 'kadran') return V(0, 9, 8).applyMatrix4(this.alet.multimetre.oynar.kadran.matrixWorld);
    if (id === 'motor' || id === 'bts' || id === 'esp') return (id === 'motor' ? this.motorP : this[id]).grup.position.clone(); if (k === 'alet') { let y = { tornavida: 112, soyucu: 8, havya: 92, isitabancasi: 80, lehimteli: 46, kalem: 58 }[t] || 40; for (;;) { const p = this.alet[t].grup.localToWorld(V(0, y, 0)); _v.copy(p).project(this.sahne.kam); if (y < (t === 'havya' ? 76 : 10) /* havyada halka yalnız siyah lastik sapta (72-112) */ || (Math.abs(_v.x) < 0.9 && Math.abs(_v.y) < 0.84 && !this.panelde?.((_v.x + 1) / 2 * this.sahne.w, (1 - _v.y) / 2 * this.sahne.h, 34))) return p; y -= 4; } } if (k === 'prob') return this.prob[t].grup.localToWorld(V(0, 40, 0));
    if (id === 'demet') { const h = V(), l = this.demetTel(id); l.forEach((x) => h.add(this.tel[x].uc.p)); return h.multiplyScalar(1 / l.length); } if (id === 'uzdemet') { const h = V(); ESPCI.forEach((x) => h.add(this.tel[x].uc.p)); return h.multiplyScalar(0.25); }
    const T = this.telOf(id); if (k === 'uz' && this.S.yer.motor !== 'robot') return this.S.ek[t] ? T.x[this.cekNo(T)].clone() : T.bas.p.clone(); /* kılıf ile bakırın sınırı: iki yanından da tutulur */ if (this.S.uc[t]) return T.x[15].clone(); return T.uc.p.clone().addScaledVector(T.uc.d, this.jumper[t] && this.S.yer.motor === 'robot' ? 7 : -2);
  }
  /** Çekme denemesinde tutulan boğum: makaronun (39-61 mm) hemen ötesi, makaron düz telin üstünde kalır */
  cekNo(T) { return Math.max(3, Math.min(18, Math.round(68 / (T.boylam || 5.5)))); }
  demetTel(id) { return id === 'uzdemet' ? ESPCI : this.S.yol >= 2 ? MOTORCU : TELLER; }
  /** Nesneyi ucu (konum, yön) olacak biçimde tutar */
  tasi(id, konum, yon) {
    const [k, t] = id.split(':');
    if (id === 'fis') { const d = this.fis.durus('agiz', konum, yon, V(this.fisTers ? -1 : 1, 0, 0)); this.tasinan = this.fis; this.fis.tau = 0.04; this.fis.git(d.p, d.q); } else if (this.cekilen(id)) { const p = this.cekilen(id).p; this.tasinan = p; if (p === this.espK) { this.espBagli = false; if (id === 'espk' && yon) p.hq.identity(); } if (id === 'onfis' && yon) p.hq.copy(this.onQ); p.tau = 0.045; p.git(konum); } else if (id === 'bag') { const p = this.bag[Math.min(1, this.S.bag)]; this.tasinan = p; p.tau = 0.045; p.git(konum, new THREE.Quaternion()); }
    else if (id === 'makaron') { this.tasinan = 'makaron'; this.mk.hp.copy(konum).addScaledVector(yon, -11); this.mk.hq.setFromUnitVectors(_z, yon); }
    else if (k === 'alet') { const p = this.alet[t], uc = this.aletUc(t), y = this.aletYonu(t), d = p.durus(uc, konum, yon || y.yon, y.yan, p.uclar.uc.tel && this.telYon ? p.uclar.uc.tel : undefined); if (p.uclar.uc.tel && this.telYon) { const e = p.durus(uc, konum, y.yon.clone().addScaledVector(this.telYon, -y.yon.dot(this.telYon)).normalize(), this.telYon, p.uclar.uc.tel); d.p = e.p; d.q = e.q; } this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); }
    else if (k === 'prob') { const p = this.prob[t], d = p.durus('uc', konum, this.probYonu(t), V(1, 0, 0)); this.tasinan = p; p.tau = 0.045; p.git(d.p, d.q); }
    else if (id === 'demet' || id === 'uzdemet') { this.tasinan = id; this.demet = this.demetTel(id); this.demet.forEach((x, i) => { const T = this.tel[x], a = i * Math.PI / 3; T.sakin = true; const n = V(yon.y, yon.z, yon.x), b = V().crossVectors(yon, n).normalize(); n.crossVectors(b, yon); T.hedefEl = { p: konum.clone().addScaledVector(n, Math.cos(a) * 2.2).addScaledVector(b, Math.sin(a) * 2.2), d: yon.clone() }; }); }
    else { const T = this.telOf(id); T.sakin = true; this.tasinan = T; if (k === 'uz' && this.S.yer.motor !== 'robot') { T.basTut = true; T.hedefEl = { p: konum.clone().addScaledVector(yon, -8), d: yon.clone().negate(), bas: true }; } else { const g = this.S.yer.motor === 'robot' && this.jumper[t] ? this.jumperBoy(t) : T.soyuk; T.hedefEl = { p: konum.clone().addScaledVector(yon, -g), d: yon.clone() }; } }
  }
  elGuncelle(dt) { const f = yumusa(dt, 0.038); for (const T of this.teller) if (T.sakin && T.hedefEl) { const h = T.hedefEl, u = h.bas ? T.bas : T.uc; u.p.lerp(h.p, f); u.d.lerp(h.d, f).normalize(); } }
  birak() { this.ucHavada = null; this.mk.kayar = false; this.esne = 0; for (const p of [this.fis, this.xtR, this.sarjE, this.usbF, this.onF, this.espK, ...this.bag, ...Object.values(this.alet), ...Object.values(this.prob)]) p.tau = 0.14; for (const T of this.teller) { T.sakin = false; T.hedefEl = null; T.basTut = false; T.elle = false; T.el = null; } this.demet = null; this.tasinan = null; this.oturan = null; }
  // ---------------------------------------------------------------------------------------------- hedefler
  hedefler(a) {
    const S = this.S, b = this.motor.acik[0].tur, l = [], R = S.yer.motor === 'robot', ucTel = (t) => { const T = this.tel[t]; return { konum: T.uc.p.clone(), yon: T.uc.d.clone() }; };
    if (b === 'tak' && this.motor.acik[0].nesne === 'espk') { l.push({ id: 'yuva:esp', konum: this.espYeri.clone(), yon: V(0, -1, 0), yaklas: 16, comert: true }); return l; }
    if (b === 'tak' && this.motor.acik[0].nesne === 'onfis') { l.push({ id: 'onmotor:soket', konum: this.onEv.clone(), yon: V(0, 0, 1), yaklas: 14, comert: true }); return l; }
    if (b === 'isaret') { for (const ad of Object.keys(this.isaret)) { if (ad.startsWith('GND') && this.motor.kalan.some((x) => /GND/.test(x.hedef) && x.hedef !== 'isaret:' + ad)) continue; l.push({ id: 'isaret:' + ad, konum: this.isaretYer(ad), yon: null, yaklas: 5, dar: ad !== 'USB', isaret: ad }); } return l; }
    if (b === 'bag') { l.push({ id: 'nokta:' + (S.bag + 1), konum: BAG[S.bag].clone(), yon: null, yaklas: 0, comert: true }); return l; }
    if (b === 'tak') { const u = this.motorP.uc('soket'); l.push({ id: 'motor:soket', ...u, yaklas: 16 }); }
    if (b === 'ayir') for (const g of ['surucu', 'esp32']) l.push({ id: 'grup:' + g, konum: this.kelepce[g].orta.clone(), yon: V(1, 0, 0), genis: 46, satir: true });
    if (b === 'gecirMakaron') for (const t of TELLER) if (!S.ek[t]) l.push({ id: 'uz:' + t, konum: this.uz[t].bas.p.clone().add(V(5, 0, 0)), nokta: this.uz[t].bas.p.clone().add(V(-4, 0, 0)), yon: V(1, 0, 0), yaklas: 12 });
    if (b === 'gecirMakaron') for (const t of TELLER) l.push({ id: 'tel:' + t, konum: this.tel[t].uc.p.clone().add(V(this.tel[t].soyuk - 7, 0, 0)), nokta: this.tel[t].uc.p.clone(), yon: V(-1, 0, 0), yaklas: 9 });
    if (b === 'esle') for (const t of TELLER) if (!S.ek[t]) l.push({ id: 'tel:' + t, konum: V(UC_X + 1, MASA + 13, SATIR[t] + 0.9), nokta: V(UC_X + 5, MASA + 13, SATIR[t]), yon: V(-1, 0, 0), yaklas: 9 });
    if (b === 'soy') for (const t of R ? MOTORCU : TELLER) if (!(S.soyuk[t] > 3) && !S.uc[t] && (R || !S.ek[t])) { const u = ucTel(t), boy = R ? 7 : 8; l.push({ id: (R ? 'uz:' : 'tel:') + t, konum: u.konum.clone().addScaledVector(u.yon, -boy), uzan: u.konum.clone().addScaledVector(u.yon, 5), yon: null, telYon: u.yon, yaklas: 0, tel: t, boy }); }
    if (b === 'gevset' || b === 'sik') for (const v of ['M-', 'M+', 'B+', 'B-']) l.push({ id: 'vida:' + v, ...this.bts.uc('vida:' + v), yaklas: 9, uc: v });
    if (b === 'bagla') { if (a.kamera.bak[1] > 180) for (const u of this.veri.uclar.filter((u) => u.parca === 'esp')) { const c = this.esp.uc(u.anahtar); l.push({ id: u.id, ...c, kol: c.konum.clone().addScaledVector(c.yon, -9.4), yaklas: 15, yazi: u.yazi, dar: true }); } else for (const u of this.veri.uclar.filter((u) => u.parca === 'bts')) l.push({ id: u.id, ...this.bts.uc(u.anahtar), yaklas: 13, yazi: u.yazi, tasma: u.tur === 'vidali' ? 6.5 : 0 }); }
    if (b === 'lehim' || b === 'isitbakir') l.push({ id: 'ek:siyah', konum: V(4.6, MASA + 14, SATIR.siyah), yon: null, yaklas: 8 });
    if (b === 'isit') { const n = V(4.6, MASA + 13, SATIR.siyah); l.push({ id: 'ek:siyah', nokta: n, konum: n.clone().addScaledVector(this.aletYonu('isitabancasi').yon, -17), yon: null, yaklas: 10 }); }
    if (b === 'gecir') this.halka.forEach((h, i) => { if (a.bekle.some((x) => x.hedef === 'halka:' + (i + 1))) l.push({ id: 'halka:' + (i + 1), konum: h.p.clone(), yon: h.d.clone(), yaklas: 0, halka: true }); });
    if (b === 'olc') { const p = this.motor.acik[0].hedef.split(':')[1], ad = p === 'prob' ? ['siyah'] : p === 'fis' ? TELLER : p === 'bts' ? ['M-', 'M+', 'B+', 'B-'] : this.veri.uclar.filter((u) => u.parca === 'esp').map((u) => u.anahtar); for (const u of ad) { const id = `olc:${p}:${u}`; l.push({ id, konum: this.probHedef(id), yon: null, yaklas: p === 'prob' ? 2 : 6, dar: p === 'yuva' || p === 'fis', comert: p === 'prob', yazi: p === 'fis' ? null : u.replace(/\..*/, '').replace('-', '−') }); } }
    return l;
  }
  /** Fare altındaki şeyin adı ve görevi */
  adBul(ray) {
    const r = new THREE.Raycaster(ray.origin, ray.direction); r.params.Line = { threshold: 1 }; const l = []; for (const p of this.parcalar) if (p.grup.visible && p.u.gor.value > 0.5) l.push(p.grup); for (const t of this.teller) if (t.grup.visible) l.push(t.grup); for (const k of Object.values(this.kelepce)) if (k.grup.visible) l.push(k.grup); for (const t of TELLER) { if (this.ekB[t].visible) l.push(this.ekB[t]); if (this.telKangal[t].visible) l.push(this.telKangal[t]); } if (this.makaron.visible) l.push(this.makaron);
    for (const t of this.teller) if (t.grup.visible) { t.geo.computeBoundingSphere(); }
    const h = r.intersectObjects(l, true)[0], c = this.sahne.parcaBul(ray); if (c && (!h || c.uzaklik < h.distance - 1)) return { ...insanAdi(c.parca.ad), cad: true }; if (!h) return null; const o = h.object; if (o.userData.telAd) return { ad: TEL_BILGI[o.userData.telAd][0], gorev: TEL_BILGI[o.userData.telAd][1] }; let q = o; while (q) { if (q.userData.ad) return { ad: q.userData.ad[0], gorev: q.userData.ad[1] }; q = q.parent; } const p = o.userData.parca; return p ? { ad: p.bilgi.ad, gorev: p.bilgi.gorev } : null;
  }
}
const _v = V(), _w = V(), _z = V(0, 0, 1);
export { MASA, SATIR, UC_X, MOTORCU, ESPCI };
