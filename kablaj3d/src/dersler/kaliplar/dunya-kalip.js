// Kalıp dünyası: üçüncü dersten sonraki bütün derslerin sahnesi. Dersin SAHNE verisini okur (parçalar, teller, halkalar, taşınırlar); ders için ayrı dünya kodu yazılmaz.
// İkinci dersin bitmiş robotu (DunyaSurucu) arkada durur; bu katman üstüne yeni parçaları koyar. Yollar ÖNERİ. Birimler mm, CAD eksenleri.
// Durum alanları: a / b[tel]: telin iki ucu   gor[demet]: görünür   gec[demet]: geçilen halka (yoksa tel önden, elden gelir)   v[parça:uç]: 1 gevşek
//   pab[tel]: 'telde' | 'yuvada' | 'basili'   somun[saplama]: 'kondu' | 'el' | 'sik'   p[taşınır]: konduğu yer   yuva[tel]: 1 (sigorta yuvası eklendi)   yuvaAcik[tel]: 1 kapağı açık   fisK[fiş]: 1 çıkık
//   acik3[saplama]: 1 (fabrika takımı söküldü)   tz4: tezgâhtaki sigorta yuvası (tezgah-ek.js)
import * as THREE from 'three';
import { Parca, donus, MASA } from '../../dunya.js';
import { PARCALAR } from '../../parca-kayit.js';
import { V, kutu, torna, doku, silindir } from '../../yardim.js';
import { Tel, yolKur, yolYon, yolEnYakin } from '../../tel.js';
import { yama } from '../../sahne.js';
import { EK_AD, TEL_RENK } from '../../adlar.js';
import { DunyaSurucu } from '../sag-surucu-dunya.js';
import { TezgahEk } from './tezgah-ek.js';

const ASAGI = V(0, -1, 0), YUKARI = V(0, 1, 0), Z = V(0, 0, 1), V3 = (a) => V(...a), yumusa = (dt, t) => 1 - Math.exp(-dt / t), eksi = (s) => s.replace(/\..*/, '').replace('-', '−');
const ALTI = ['kirmizi', 'beyaz', 'sari', 'yesil', 'mavi', 'siyah'];
const RENKLER = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' };

/** Yazılı bez etiket / kâğıt şerit: yüzü +Z, merkezi 0. sap: tele sarılan ucu olsun */
PARCALAR['k-etiket'] = { bilgi: { kimlik: 'k-etiket', ad: 'Etiket', gorev: 'Neyin ne olduğunu herkese söyler.' }, yap(_T, _y, { yazi = '', w = 26, h = 11, zemin = '#ffe27a', kenar = '#b8860b', punto = 5.4, sap = false } = {}) {
  const g = new THREE.Group(), l = yazi.split('\n'), m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, map: doku(w, h, (c) => { c.fillStyle = zemin; c.fillRect(0, 0, w, h); c.strokeStyle = kenar; c.lineWidth = 0.4; c.strokeRect(0.6, 0.6, w - 1.2, h - 1.2); c.fillStyle = '#1c1c1e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${punto}px system-ui, sans-serif`; l.forEach((s, i) => c.fillText(s, w / 2, h / 2 + 0.3 + (i - (l.length - 1) / 2) * punto * 1.12)); }, 24) });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); a.castShadow = true; g.add(a); if (sap) { a.position.x = w / 2 + 2; g.add(kutu(3.4, h, 2.6, new THREE.MeshStandardMaterial({ color: zemin, roughness: 0.75 }), 0, 0, 0, 0.8)); } return { grup: g, uclar: {}, oynar: {} };
} };
/** ÖNERİ: taşıyıcı kartta 3V3 ve GND için köprülü dört ek pin + TX2'nin 1 kΩ'u. ESP32 taşıyıcısının eksenlerinde. */
PARCALAR['ortak-sira'] = { bilgi: { kimlik: 'ortak-sira', ad: 'Ek pinler: 3V3 ve GND', gorev: 'Bir pine bir uç girer; aynı elektriği dört pine daha dağıtır. Bizim önerimiz.' }, yap() {
  const g = new THREE.Group(), uclar = {}, plastik = new THREE.MeshStandardMaterial({ color: '#1b1c1f', roughness: 0.55 }), altin = new THREE.MeshStandardMaterial({ color: '#d9b45a', metalness: 1, roughness: 0.3 }), kal = new THREE.MeshStandardMaterial({ color: '#c3c8cc', metalness: 0.9, roughness: 0.4 });
  [['3V3.2', 20.3], ['3V3.3', 22.9], ['GND.3', 25.4], ['GND.4', 27.9]].forEach(([a, x]) => { g.add(kutu(2.4, 2.5, 2.4, plastik, x, -8, -20.32, 0.2)); g.add(kutu(0.64, 6.2, 0.64, altin, x, -5.6, -20.32)); uclar[a] = { konum: V(x, -3.4, -20.32), yon: V(0, -1, 0), tur: 'pin' }; });
  g.add(kutu(8.6, 0.5, 0.9, kal, 19.6, -9.1, -17.6), kutu(12, 0.5, 0.9, kal, 21, -9.1, -23)); const r = torna([[0, -3.2], [0.8, -3], [0.95, -2.2], [0.75, -1.6], [0.75, 1.6], [0.95, 2.2], [0.8, 3], [0, 3.2]], new THREE.MeshStandardMaterial({ color: '#d9c19a', roughness: 0.5 }), 'z', 16); r.position.set(1.4, -7.4, -14.6); r.userData.ad = ['1 kΩ direnç', 'TX2 pinini korur, pinin hemen dibinde durur.']; g.add(r);
  const y = new THREE.Mesh(new THREE.PlaneGeometry(12, 4), new THREE.MeshStandardMaterial({ transparent: true, roughness: 0.85, map: doku(12, 4, (c) => { c.fillStyle = '#fdfcf6'; c.font = '700 2.6px "Segoe Print","Comic Sans MS",cursive'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('3V3', 2.8, 2); c.fillText('GND', 8.8, 2); }, 50) })); y.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, 1), V(0, 1, 0))); y.scale.x = 1; y.position.set(24.1, -8.95, -14.5); g.add(y); return { grup: g, uclar, oynar: {} };
} };
/** Bantla kapatılmış tel ucu: ağzı −Z, tele +Z'den geçer */
PARCALAR['bantli-uc'] = { bilgi: { kimlik: 'bantli-uc', ad: 'Bantlı uç', gorev: 'Boşta duran metal bir yere değmesin.' }, yap(_T, _y, { r = 1.5 } = {}) { const g = new THREE.Group(); g.add(torna([[0, -9], [r + 0.7, -8.4], [r + 0.9, -2], [r + 0.95, 6], [r + 0.5, 6.4], [r, 6.5]], new THREE.MeshStandardMaterial({ color: '#23262b', roughness: 0.42 }), 'z', 20)); return { grup: g, uclar: {}, oynar: {} }; } };

/** Ortak yolun çevresinde i. tel: demet içinde kendi yeri */
export function yanla(taban, i, n, r) { const y = yolKur(taban, 3), N = V(0.3, 1, 0.1), l = []; for (let k = 0; k <= y.n; k++) { const T = yolYon(y, k / y.n * y.L); N.addScaledVector(T, -N.dot(T)).normalize(); if (k % 4 && k !== y.n) continue; const B = V().crossVectors(T, N), a = i / n * Math.PI * 2; l.push(y.p[k].clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r)); } return l; }
/** Boşta duran telin gevşek kangalı: merkez [x, y, z] */
function kangal([x, y, z]) { const p = [V(x + 18, y + 0.8, z + 17), V(x + 12, y + 0.2, z + 15)]; for (let i = 0; i <= 34; i++) { const a = 0.9 + i / 34 * Math.PI * 4.6, r = 11.5 - 1.2 * Math.sin(i * 0.6); p.push(V(x + Math.cos(a) * r, y + i / 34 * 1.6, z + Math.sin(a) * r)); } p.push(V(x - 14, y + 3, z + 5), V(x - 18, y + 3.4, z + 12)); return yolKur(p, 2); }
function kaymis(y, d, boy = 46) { let s = 0; const p = y.p.map((q, i) => { if (i) s += q.distanceTo(y.p[i - 1]); const k = Math.max(0, 1 - s / boy), w = k * k * (3 - 2 * k); return q.clone().addScaledVector(d, w); }); return { p, L: y.L, n: y.n }; }

export class DunyaKalip extends DunyaSurucu {
  /** ders.sahne: SAHNE verisi */
  constructor(sahne, veri, motor, kamera) {
    super(sahne, veri, motor, kamera); const D = (this.D = motor.ders.sahne); this.P = {}; this.T = {}; this.Uk = {}; this.UkH = {}; this.uc2 = {}; this.som = {}; this.tas = {}; this.yuv = {}; this.fisler = {}; this.kOrta = {}; this.vk = {};
    const orta = (b) => V((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2), gizli = (p) => { p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; return p; }, don = { Y180: new THREE.Quaternion().setFromAxisAngle(YUKARI, Math.PI) };
    for (const [k, o] of Object.entries(D.parcalar || {})) { const p = (this.P[k] = new Parca(this, PARCALAR[o.model] ? o.model : o.yedek || 'k-etiket', o.sec || {}, { ad: o.ad, gorev: o.gorev })); p.D = o; p.ev = (typeof o.yer === 'string' ? orta(this.sahne.yer[o.yer]) : V3(o.yer)).add(V3(o.kay || [0, 0, 0])); p.evQ = don[o.don] || new THREE.Quaternion(); p.git(p.ev, p.evQ, true); this.yuzeyler.push(p); this.YER[k] ??= p.ev.clone(); }
    this.ortakSira = new Parca(this, 'ortak-sira'); this.ortakSira.git(this.YER.esp, new THREE.Quaternion(), true);
    // motor fişleri: motorun soketinden bulunur
    for (const [k, o] of Object.entries(D.fisler || {})) { const m = this.P[o.motor], u = m.uc('soket'), p = (this.fisler[k] = new Parca(this, 'motor-fisi', {}, { ad: o.ad, gorev: 'Altı telli: ikisi motora, dördü enkodere gider.' })), d = p.durus('agiz', u.konum, u.yon, V(1, 0, 0)); /* soketin yönü fişin girdiği yön */ p.git(d.p, d.q, true); p.ev = d.p.clone(); p.evQ = d.q.clone(); p.cikis = u.yon.clone().negate(); EK_AD['fis:' + k] = o.soz; if (o.katli) this.katliKur(p); }
    // teller
    let ti = 0; for (const [k, o] of Object.entries(D.teller)) {
      const U = (this.Uk[k] = { solgun: { value: 0 }, gor: { value: 1 } }); this.UkH[k] = 0; const r = o.r || 0.66, t = this.telEkle(new Tel({ kimlik: 'k:' + k, renk: TEL_RENK[o.renk], r: o.rBas || r, r2: r, malzeme: yama(new THREE.MeshStandardMaterial({ color: o.kod || TEL_RENK[o.renk], roughness: 0.42 }), U) })); t.engelOz = []; t.grup.userData.ad = [o.ad, o.gorev]; t.grup.visible = false; t.veri = o; t.k = k; t.no = ti++; this.T[k] = t; if (o.r >= 1.1) t.bakir.material = this.bakirMal(o.r > 2 ? 0 : 1);
      const yap = (m, s) => { const p = gizli(new Parca(this, m, s, { ad: o.ad + (m === 'jumper-ucu' ? ', dişi uç' : ''), gorev: o.gorev })); p.u2 = U; return p; }, uc = (tur, taraf) => (tur === 'disi' ? yap('jumper-ucu', { renk: o.renk }) : tur === 'catal' ? yap('y-ek', { renk: o.renk, kol: 8, kuyruk: 1 }) : null);
      this.uc2[k] = { a: uc(o.ucA), b: uc(o.ucB), pab: o.pabuc ? yap(o.pabuc === 'sari' ? 'pabuc' : PARCALAR['pabuc-ince'] ? 'pabuc-ince' : 'pabuc', { renk: o.pabuc }) : null, bant: o.bantli ? yap('bantli-uc', { r }) : null };
      if (o.yuva) { const p = yap(PARCALAR['sigorta-yuvasi'] ? 'sigorta-yuvasi' : 'bantli-uc', { sigorta: null, kuyrukA: 0, kuyrukB: 0 }); p.bilgi = { ad: `Sigorta yuvası, boş (${o.yuva.deger} A)`, gorev: `Sigortası ${o.yuva.gun || 'ilk elektrik gününde'} takılacak.` }; p.grup.add(kutu(4.5, 3.4, 13.2, yama(new THREE.MeshStandardMaterial({ color: '#0c0d0f', roughness: 0.9 }), U), 0, -0.1, 0)); /* yuva boş: içinden geçen tel görünmesin */ this.yuv[k] = p; EK_AD['y:' + k] = 'boş sigorta yuvası'; } if (o.ekli) { const b = (this.uc2[k].ek = torna([[0.9, -10], [1.05, -9.6], [1.12, -6], [1.5, -3.5], [1.55, 3.5], [1.12, 6], [1.05, 9.6], [0.9, 10]], yama(new THREE.MeshStandardMaterial({ color: TEL_RENK[o.renk], roughness: 0.62 }), U), 'z', 16)); b.visible = false; b.userData.ad = ['Lehimli ek', 'İki teli birleştirir, üstü makaronla örtülü.']; this.s.add(b); }
      EK_AD['a:' + k] = EK_AD['b:' + k] = o.soz || o.ad.toLocaleLowerCase('tr');
    }
    for (const [k, l] of Object.entries(D.cift || {})) EK_AD['b:' + k] = `burulmuş iki ${RENKLER[this.T[l[0]].veri.renk]}`; for (const [k, o] of Object.entries(D.demet || {})) EK_AD['demet:' + k] = o.soz;
    for (const [k, o] of Object.entries(D.tasinir || {})) { const p = gizli(new Parca(this, PARCALAR[o.model] ? o.model : 'k-etiket', o.sec || {}, { ad: o.ad, gorev: o.gorev })); p.D = o; this.tas[k] = p; EK_AD['p:' + k] = o.soz || o.ad.toLocaleLowerCase('tr'); }
    for (const s of D.saplamalar || []) { this.som[s] = gizli(new Parca(this, 'somun-takimi', {}, { ad: `${s} somunu ve pulları`, gorev: 'Pabuçları saplamaya bastırır.' })); EK_AD['somun:' + s] = `${s} somunu`; }
    this.H0 = this.halka.length; for (const h of D.halkalar || []) { const a = new THREE.Mesh(new THREE.TorusGeometry(h[6], 1.15, 14, 56), new THREE.MeshStandardMaterial({ color: '#4db4ff', emissive: '#1f8ff0', emissiveIntensity: 0.5, roughness: 0.4, transparent: true })), d = V(h[3], h[4], h[5]).normalize(); a.position.set(h[0], h[1], h[2]); a.quaternion.setFromUnitVectors(Z, d); a.visible = false; this.s.add(a); this.halka.push({ ag: a, p: V(h[0], h[1], h[2]), d }); }
    if (D.ekTezgah) { this.ekT = new TezgahEk(this, D.ekTezgah); const d0 = this.daralt; this.daralt = (k) => (this.ekT.acik ? this.ekT.dar(k) : d0(k)); }
    this.kYol = false;
  }
  lehimle(k) { if (this.ekT?.acik && !this.kuruyor) this.ekT.lehim(k); else super.lehimle(k); }
  /** Fişe geri katlanıp bağlanmış dört kapalı enkoder teli (ikinci derste öğretildi): fişin parçasıdır, onunla gider */
  katliKur(p) {
    const F = p.uclar, zb = F['tel:siyah'].konum.z, m = (r, q = 0.45) => yama(new THREE.MeshStandardMaterial({ color: r, roughness: q }), p.u);
    for (const t of ALTI.slice(2)) { const h = F['tel:' + t].konum.y, x = F['tel:' + t].konum.x, y = yolKur([[x, h, zb], [x, h, zb + 8], [0, h * 0.92, zb + 24], [-0.4, h * 0.9, zb + 42], [-3.4, h * 0.9, zb + 53], [-8.4, h * 0.9, zb + 56], [-12.6, h * 0.9, zb + 51], [-12, h * 0.88, zb + 40], [-8, h * 0.85, zb + 27], [-7.2, h * 0.85, zb + 14]].map(V3), 2), a = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(y.p), 60, 0.68, 8), m(TEL_RENK[t])); a.castShadow = true; p.grup.add(a); const u = y.p.at(-1), d = yolYon(y, y.L), q = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 11, 12), m('#7f8790', 0.6)); q.position.copy(u).addScaledVector(d, -2.5); q.quaternion.setFromUnitVectors(YUKARI, d); p.grup.add(q); a.userData.ad = q.userData.ad = [`Ön motorun ${RENKLER[t]} teli`, 'Kullanılmıyor: ucu kapalı, katlı, bağlı.']; }
    const b = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.7, 8, 28), m('#e9e9e6')); b.position.set(-3.6, 0, zb + 27); b.userData.ad = ['Kablo bağı', 'Katlanan dört teli kabloya bağlar.']; p.grup.add(b);
  }
  // ---------------------------------------------------------------------------------------------- yuvalar (soketler)
  espUc(a) { const u = this.ortakSira?.uclar[a]; return u ? { konum: u.konum.clone().add(this.YER.esp), yon: u.yon.clone() } : super.espUc(a); }
  /** Soketin yeri ve telin giriş yönü. bara'da tepe ve çıkış yönü de var */
  soket(id) {
    const [p, u] = id.split(':'); if (p === 'esp') return this.espUc(u); if (p === 'ara') return this.araUc(u); if (p === 'bts') return this.btsUc(u);
    if (p === 'bara') { const P = u[0] === 'A' ? this.baraA : this.baraY, q = P.uclar['S' + u.slice(1)]; return { konum: q.konum.clone().add(P.p), yon: ASAGI.clone(), tepe: q.tepe.clone().add(P.p), cikis: q.cikis.clone() }; } return this.P[p].uc(u);
  }
  vidaliMi(id) { return this.uclarM?.[id]?.tur === 'vidali'; }
  // ---------------------------------------------------------------------------------------------- yollar
  kYollar() {
    if (this.kYol) return; this.kYol = true; this.uclarM = Object.fromEntries(this.veri.uclar.map((u) => [u.id, u])); const hd = (k, y) => this.veri.teller.find((t) => t.kimlik === k)?.[y] || [];
    for (const [k, t] of Object.entries(this.T)) {
      const o = t.veri, p = []; if (o.kangal) { t.y = kangal(o.kangal); t.hS = [0]; continue; } if (o.bas) { const u = this.fisler[o.bas[0]].uc('tel:' + o.bas[1]); p.push(u.konum, u.konum.clone().addScaledVector(u.yon, 7)); } else { const id = o.a || hd(k, 'a')[0], s = this.soket(id), g = this.boyU(o.ucA); if (o.ucA === 'catal') s.konum.add(this.soket(id.replace('R_', 'L_')).konum).multiplyScalar(0.5); t.sokA = id; p.push(s.konum.clone().addScaledVector(s.yon, -g), s.konum.clone().addScaledVector(s.yon, -g - (g > 20 ? 2 : g ? 5 : 7))); }
      p.push(...(o.n > 1 ? yanla(o.ara.map(V3), o.i, o.n, o.aralik || 1.9) : o.ara.map(V3))); t.sokB = o.b || hd(k, 'b')[0];
      if (t.sokB) { const s = this.soket(t.sokB); if (o.pabuc) { t.SP = this.sapYeri(k); p.push(t.SP.p.clone().addScaledVector(t.SP.c, 9).add(V(0, 1.4, 0)), t.SP.p.clone()); } else if (o.ucB === 'disi') { const q = s.konum.clone().addScaledVector(s.yon, -13.2); p.push(q.clone().addScaledVector(s.yon, -7).add(V3(o.sonKay || [0, 0, 0])), q); } else p.push(s.konum.clone().addScaledVector(s.yon, -9), s.konum.clone()); }
      t.y = yolKur(p, 2); t.hS = [0, ...(o.halka || []).map((n) => yolEnYakin(t.y, this.halka[n - 1].p))]; if (o.yuva?.yer) { const q = yolEnYakin(t.y, V3(o.yuva.yer)); o.yuva.s = o.yuva.uc === 'a' ? q : t.y.L - q; } if (o.once?.yol) { const s = this.soket(t.sokA), q = s.konum; t.yA = o.once.tam ? yolKur([...o.once.yol.map(V3), q.clone()], 2) : yolKur([...o.once.yol.map(V3), q.clone().addScaledVector(s.yon, -17).add(V(0, 6, 0)), q.clone().addScaledVector(s.yon, -7).add(V(0, 0.4, 0)), q.clone()], 2); }
    }
  }
  /** Dişi ucun boyu kadar geride biter */
  boyU(tur) { return tur === 'disi' ? 13.2 : tur === 'catal' ? 31 : 0; }
  /** Pabucun saplamadaki duruşu: o.yig altındaki pabuçların kalınlığı (mm), o.cikis telin çıkış yönü */
  sapYeri(k) { const o = this.T[k].veri, s = this.soket(this.T[k].sokB), c = o.cikis ? V3(o.cikis).normalize() : s.cikis, n = s.konum.clone().add(V(0, o.yig || 0, 0)), L = this.kovanZ(k); return { k: n, c, p: n.clone().addScaledVector(c, L).add(V(0, this.kovanY(k), 0)) }; }
  kovanY(k) { const u = this.uc2[k].pab?.uclar.tel; return u ? u.konum.y : 3.15; }
  kovanZ(k) { const u = this.uc2[k].pab?.uclar.tel; return u ? u.konum.z : 22; }
  // ---------------------------------------------------------------------------------------------- durum → sahne
  kur(S, hemen = false) {
    const a = this.adimTut || this.motor.gorunum, eski = this.adimTut, tut = this.tutulan, eldeki = this.tasinan || this.demet2, tz = a?.tezgah; this.adimTut = a ? { ...a, asama: 9, id: tz || 'k:' + a.id } : null; if (tz) this.onF.bilgi = { ad: 'Ön sol motorun fişi', gorev: 'Tezgâhta hazırlanıyor.' };
    if (tz) S = { ...S, ...S.tez, uc: S.uc }; this.kuruyor = true; super.kur(S, hemen); this.kuruyor = false; this.S = S; this.adimTut = eski; this.tutulan = eldeki ? tut : null; if (a) this.sonKamera = a.kamera; this.kYollar(); this.kur3(S, a, hemen);
  }
  katGor(k, a) { return !k || (!(a?.gizle || []).includes(k)); }
  kur3(S, a, hemen) {
    const cn = a?.canli || [], sol = (g) => (!a || cn.includes(g) ? 0 : 1), id = a?.id, bos = (p) => this.tasinan !== p; if (a?.tezgah) this.tezS = true;
    for (const [k, p] of Object.entries(this.P)) { const o = p.D; p.hG = this.katGor(o.kat, a) && !(a?.sakla || []).includes(k) ? 1 : 0; p.hS = sol(o.grup || k); for (const u of Object.keys(p.oynar)) if (u.startsWith('vida:')) this.vidaKoy(k, u.slice(5), S.v?.[`${k}:${u.slice(5)}`] ?? 0); o.durum?.(p, S); if (hemen) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; p.grup.visible = p.hG > 0; } }
    this.sahne.takoz.children[0].visible = !a?.takozsuz; { const p = this.ortakSira; p.hG = this.esp.hG; p.hS = this.esp.hS; }
    for (const [k, p] of Object.entries(this.fisler)) { const c = S.fisK?.[k]; p.hG = this.P[this.D.fisler[k].motor].hG; p.hS = sol(this.D.fisler[k].grup || k); if (bos(p)) p.git(c ? p.ev.clone().addScaledVector(p.cikis, 17) : p.ev, p.evQ, hemen); }
    for (const [k, t] of Object.entries(this.T)) this.telDurum(k, t, S, a, hemen);
    for (const g of ['g13', 'sinyal']) if ((a?.gizleTel || []).includes(g)) for (const t of Object.values(g === 'g13' ? this.g : this.sin)) t.grup.visible = false; if ((a?.gizleTel || []).includes('g13')) for (const p of Object.values(this.pabuc)) { p.hG = 0; if (hemen) p.u.gor.value = 0; } if ((a?.gizleTel || []).includes('sinyal')) for (const p of [...Object.values(this.ucA), ...Object.values(this.ucB), this.etiketP]) { p.hG = 0; if (hemen) p.u.gor.value = 0; }
    for (const s of this.D.saplamalar || []) { const g = (s[0] === 'A' ? this.baraA : this.baraY).oynar['takim:S' + s.slice(1)]; if (g) { g.userData.ilk ??= g.visible; g.visible = g.userData.ilk && !S.acik3?.[s] && !S.somun?.[s]; } } this.ekT?.kur(S, a, hemen);
    // taşınırlar
    for (const [k, p] of Object.entries(this.tas)) { const o = p.D, yer = S.p?.[k], sirada = !yer && (this.motor.kalan || []).some((b) => b.nesne === 'p:' + k); p.hG = (o.ek ? a?.ekTezgah && (yer || sirada) : (yer && this.katGor(o.kat, a) && !(a?.gizleTas || []).includes(k)) || sirada) ? 1 : 0; p.hS = sirada || !a || cn.includes(o.grup) ? 0 : 1; if (!bos(p)) continue; if (yer) { const d = this.tasYer(k, yer); p.hOlcek = 1; p.git(d.p, d.q, hemen); } else if (sirada) { const [x, y0, z = 0.86] = o.park || [0.34, -0.2], y = y0 - (o.parkAra || 0.17) * (o.park ? (this.motor.kalan || []).filter((b) => b.nesne?.startsWith('p:')).findIndex((b) => b.nesne === 'p:' + k) : 0),  e = this.ekranda(x, y, z); p.git(e.p, o.ek ? this.ekT.durus(k) : donus(Z, YUKARI, e.f.clone().negate(), e.t), hemen || p.u.gor.value < 0.05); } }
    // somunlar
    for (const [s, p] of Object.entries(this.som)) { const d = S.somun?.[s]; p.hG = d && this.katGor('katArka', a) ? 1 : 0; p.hS = sol('bara'); if (d) { const q = this.yiginTepe(s, S); p.git(q, new THREE.Quaternion(), true); this.somK = { ...this.somK, [s]: d === 'sik' ? 1 : d === 'el' ? 0.55 : 0 }; p.m.sik(this.somK[s]); if (d === 'kondu') p.oynar.somun.position.y += 3.4; } }
    // sigorta yuvaları
    for (const [k, p] of Object.entries(this.yuv)) { const var_ = S.yuva?.[k], sirada = !var_ && (this.motor.kalan || []).some((b) => b.nesne === 'y:' + k); { const t = this.T[k], ka = t.veri.yuva.uc === 'a'; p.hG = (var_ && t.grup.visible && (ka || t.faz || t.tez)) || sirada ? 1 : 0; } p.hS = this.UkH[k]; if (sirada && bos(p)) { const o = this.T[k].veri.yuva.park, d = p.durus('tel:a', V3(o.p), V3(o.d || [1, 0, 0]).negate(), YUKARI, V(0, 1, 0)); p.git(d.p, d.q, hemen || p.u.gor.value < 0.05); } const ka = S.yuvaAcik?.[k] ? 1 : 0; if (p.ka !== ka) { p.ka = ka; p.m.kapakAc?.(ka); } }
    { const P = this.pense, b = this.BAS; if (a?.basma) { P.hG = 1; P.hS = 0; this.penK = 0; P.m.cene(1); const o = P.uclar['agiz:sari'].konum.clone().applyQuaternion(b.q); P.git(b.J.clone().sub(o), b.q, hemen || P.u.gor.value < 0.05); } }
    for (const c of Object.values(this.burgu)) c.visible = false; this.burC = {}; for (const [k, l] of Object.entries(this.D.cift || {})) if (!S.b?.[k] && l.every((x) => this.T[x].grup.visible && (S.gec?.[this.T[x].veri.demet] ?? -1) >= this.T[x].hS.length - 1)) { const m = this.burgu[this.T[l[0]].veri.renk]; m.visible = true; this.burC[k] = m; this.burK = 1; m.userData.yaz(1); }
    { const pr = S.prob || {}, nes = this.motor.acik[0]?.nesne; this.uzakUc = (a && this.prob.siyah.hG > 0 && a.koseUc && pr[a.koseUc] && a.koseUc) || (a && this.prob.siyah.hG > 0 && ['siyah', 'kirmizi'].find((r) => pr[r] && nes !== 'prob:' + r && this.bolge(pr[r]) !== 'prob' && this.bolge(pr[r]) !== this.kamBolge(a.kamera))) || null; this.kose = this.uzakUc && pr[this.uzakUc]; for (const [r, p] of this.probSira()) if (p.hG && this.tasinan !== p) this.probKoy(r, pr[r], hemen || p.u.gor.value < 0.05); this.ekranYaz(); }
    if (hemen) { for (const p of this.parcalar) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; p.grup.visible = p.hG > 0; } for (const k of Object.keys(this.Uk)) this.Uk[k].solgun.value = this.UkH[k]; this.baglar2(); this.probKablo(1); for (const t of Object.values(this.T)) if (t.grup.visible) t.ciz(); }
  }
  /** Telin bulunduğu evre: önden gelir → a ucu takılır → halkalardan geçer → b ucu takılır */
  telDurum(k, t, S, a, hemen) {
    const o = t.veri, cn = a?.canli || [], dm = o.demet, g = S.gec?.[dm], gor = (o.bas ? S.gor?.[dm] !== 0 : !!S.gor?.[dm]) && this.katGor(o.kat, a) && !(a?.gizleTel || []).includes(dm), A = S.a?.[k], B = S.b?.[k] || (o.cift && S.b?.[o.cift]); this.UkH[k] = !a || cn.includes(o.grup || dm) ? (this.golge(k, a, S) ? 0.8 : 0) : 1; const kat = S.kat === 'var'; let d;
    const bakA = o.ucA === 'bakir' && !A ? (S.soyA?.[k] ?? (o.soysuz ? 0 : 7)) : 0;
    if (o.kangal) { const y = t.y; d = { evre: 'K', yol: y, S: y.L - 8, uc: [y.p.at(-1), yolYon(y, y.L)], sarkma: 0.5, boy: y.L }; } else if (g === undefined && a?.basma === k) { // tezgâhta pabuç basılıyor: telin yalnız bara ucu görünür
      const b = this.BAS, yv = S.pab?.[k] === 'yuvada', w = yv ? this.agizTel(k, this.agizYeri(a.yuvaRenk || 'sari')) : b.W.clone(); d = { evre: 'T', bas: [b.W.clone().addScaledVector(b.d, -190).add(V(-10, -6, 0)), b.d.clone()], uc: [w, b.d], gevsek: 1.03, soyuk: 0, up: b.up };
    } else if (g === undefined) { // elden gelir
      const s = this.soket(t.sokA), n = this.boyU(o.ucA); if (o.ucA === 'catal') s.konum.copy(t.y.p[0]).addScaledVector(s.yon, n); const uc = A ? [s.konum.clone().addScaledVector(s.yon, -n), s.yon] : [V3(o.once.bos), V3(o.once.d)];
      d = t.yA ? { evre: 'A', yol: t.yA, S: t.yA.L - (A ? 9 : o.once.geri || 88), boy: t.yA.L + 60, sarkma: A ? 0.6 : 4, uc, soyuk: bakA, engel: A ? [] : this.D.raylar || [] } : { evre: 'A', bas: o.once.bas.map(V3), uc, gevsek: 1.05, soyuk: bakA, engel: this.D.kutular || [] };
    } else {
      const y = o.bas && S.fisK?.[o.bas[0]] ? (t.yK ||= kaymis(t.y, this.fisler[o.bas[0]].cikis.clone().multiplyScalar(17))) : t.y, son = Math.min(g, t.hS.length - 1); let uc, s, sark = 8, up = YUKARI, soy = 0; const cift = o.cift && this.D.cift[o.cift].indexOf(k);
      if (B && o.pabuc) { uc = [t.SP.p, t.SP.c.clone().negate()]; s = y.L - 16; sark = 0.6; } else if (B) { const q = this.soket(B), n = this.boyU(o.ucB); uc = [q.konum.clone().addScaledVector(q.yon, -n).add(V(cift === 0 ? -0.95 : cift === 1 ? 0.95 : 0, 0, 0)), q.yon]; s = y.L - (o.sonS || 14); sark = o.sonSark ?? 1; }
      else if (a?.basma === k) { const b = this.BAS, yv = S.pab?.[k] === 'yuvada'; up = b.up; s = t.hS[son]; const r = a.yuvaRenk || 'sari', q = this.agizYeri(r); uc = [yv ? this.agizTel(k, q) : b.W.clone(), b.d]; sark = 6; }
      else { const q = o.durak[Math.min(son, o.durak.length - 1)], cy = o.cift && son === t.hS.length - 1; s = q.s !== undefined ? q.s : Math.max(o.bas ? 1 : 4, t.hS[son]); if (son === 0 && !o.bas && q.geri) s = Math.max(4, t.hS[1] - q.geri); if (q.yer) s = yolEnYakin(y, V3(q.yer)); if (q.bitis) { s = y.L - 5; uc = [y.p.at(-1).clone(), yolYon(y, y.L)]; } else uc = cy ? [this.ciftYeri3(o.cift).add(V(cift ? 1.05 : -1.05, 0, 0)), V(0, 0.12, -1)] : [V3(q.p), V3(q.d)]; sark = q.sark ?? (q.bitis ? 0.6 : 6); soy = o.ucB === 'bakir' && !cy && !S.p?.[o.bantli] && !(o.pabuc && S.pab?.[k]) && !o.pabuc ? 7 : 0; }
      d = { evre: 'B' + (B ? 'b' : ''), yol: y, S: s, uc, sarkma: sark, boy: y.L + 70, soyuk: soy, up, ekS: o.bas ? 150 : 0, engel: o.engel?.[g] || [] };
    }
    this.telKoy(t, { gor, ...d }, hemen); const u = this.uc2[k], faz = g === undefined && !o.kangal ? 0 : 1, var_ = (p, x) => { if (p) { p.hG = gor && x ? 1 : 0; p.hS = this.UkH[k]; } }; var_(u.a, 1); var_(u.b, o.bas || faz); var_(u.pab, !!S.pab?.[k] && (faz || a?.basma === k)); t.tez = !faz && a?.basma === k; if (u.pab) u.pab.m.sik?.(S.pab?.[k] === 'basili' ? 1 : 0); var_(u.bant, !!S.p?.[o.bantli]); if (u.ek) u.ek.visible = gor; t.faz = faz;
  }
  agizYeri(r) { const b = this.BAS, o = this.pense.uclar['agiz:' + r].konum.clone().sub(this.pense.uclar['agiz:sari'].konum); return b.J.clone().add(o.applyQuaternion(b.q)); }
  /** Pabucu yuvada duran telin ucu: kovanın ortası ağzın ortasında */
  agizTel(k, n) { const b = this.BAS, u = this.uc2[k].pab.uclar, kv = u.kovan?.konum.z ?? 14.2; return n.clone().addScaledVector(b.d, -(this.kovanZ(k) - kv)); }
  ciftYeri3(c) { const o = this.D.ciftYer[c]; return V3(o); }
  /** Pin takılırken ve ölçülürken önde duran öbür ince teller solar */
  golge(k, a, S) { if (!a?.golge) return false; const is = this.motor.acik[0], t = this.T[k]; if (!is || /^cek|gecir$/.test(is.tur)) return false; const l = [S.a?.[k], S.b?.[k]].filter(Boolean); if (!l.length) return false; const h = [is.hedef, S.prob?.siyah, S.prob?.kirmizi].filter(Boolean).map((x) => x.replace('olc:', '')); if (is.nesne === 'a:' + k || is.nesne === 'b:' + k) return false; return !l.some((x) => h.includes(x) || h.includes(x.replace('R_', 'L_'))) && l.some((x) => h.some((q) => q.split(':')[0] === x.split(':')[0])) && t.veri.r < 1; }
  yiginTepe(s, S) { let n = 0; for (const t of Object.values(this.T)) if (t.veri.pabuc && S.b?.[t.k] === 'bara:' + s) n = Math.max(n, (t.veri.yig || 0) + (t.veri.pabuc === 'sari' ? 1 : 0.8)); return this.soket('bara:' + s).konum.add(V(0, Math.max(1, n), 0)); }
  tasYer(k, yer) { const o = this.tas[k].D; if (o.ek) return this.ekT.yer(k, yer); const h = o.yerler[yer], p = V3(h.p); if (h.n) return { p, q: donus(Z, YUKARI, V3(h.n), V3(h.up || [0, 1, 0])) }; const e = this.ekranda(0, 0, 0.86, h.kam); return { p, q: donus(Z, YUKARI, e.f.clone().negate(), e.t) }; }
  vidaKoy(pk, u, k) { const p = this.P[pk], v = p.oynar['vida:' + u]; if (!v) return; v.userData.y0 ??= v.position.y; const m = k * 1.5; if (v.userData.k3 === k) return; v.userData.k3 = k; v.position.y = v.userData.y0 + m; v.rotation.y = k * Math.PI * 2.5 + 0.5; }
  // ---------------------------------------------------------------------------------------------- her kare
  guncelle(dt) { super.guncelle(dt); if (!this.kYol || !this.S) return; for (const k of Object.keys(this.Uk)) this.Uk[k].solgun.value += (this.UkH[k] - this.Uk[k].solgun.value) * yumusa(dt, 0.13); this.baglar2(); if (this.isik.visible) { const T = this.T[this.D.gezTel]; if (!(T.uzunluk > 1)) T.ciz(); T.noktada(this.isikS * T.uzunluk, this.isik.position); this.isik.scale.setScalar(1.15); } }
  baglar2() {
    const S = this.S, koy = (P, p, q) => { P.p.copy(p); P.q.copy(q); P.hp.copy(p); P.hq.copy(q); P.olcek = P.hOlcek; P.yaz(); };
    { const y = this.esp.p; if (this.ortakSira.p.distanceToSquared(y) > 1e-6) koy(this.ortakSira, y, this.esp.q); }
    for (const [k, t] of Object.entries(this.T)) {
      if (!t.grup.visible) continue; const u = this.uc2[k], o = t.veri, uca = (P, tur, p, d) => { const c = tur === 'catal', e = P.durus(c ? 'kuyruk' : 'tel', p, d.clone().negate(), c ? V(0, 0, 1) : Math.abs(d.y) > 0.6 ? V(1, 0, 0) : YUKARI, V(1, 0, 0)); koy(P, e.p, e.q); };
      if (u.a) u.a.hG = t.tez ? 0 : u.a.hG; if (u.a) { if (o.kangal) uca(u.a, o.ucA, t.y.p[0], yolYon(t.y, 0.5).negate()); else if (t.faz) uca(u.a, o.ucA, t.y.p[0], this.soket(t.sokA).yon); else uca(u.a, o.ucA, t.uc.p, t.uc.d); } if (u.b && (o.bas || t.faz)) uca(u.b, o.ucB, t.uc.p, t.uc.d);
      if (u.pab?.hG) { const d = t.uc.d, up = _u.copy(t.up || YUKARI).addScaledVector(d, -d.dot(t.up || YUKARI)).normalize(); koy(u.pab, t.uc.p.clone().addScaledVector(d, this.kovanZ(k)).addScaledVector(up, -this.kovanY(k)), donus(Z, YUKARI, d.clone().negate(), up)); }
      if (u.bant?.hG) koy(u.bant, t.uc.p, donus(Z, YUKARI, t.uc.d.clone().negate(), Math.abs(t.uc.d.y) > 0.9 ? V(1, 0, 0) : YUKARI));
      if (u.ek?.visible) { const s = Math.min(o.ekS || 150, t.uzunluk * 0.5); t.noktada(s, u.ek.position); t.noktada(s + 3, _a); t.noktada(s - 3, _b); u.ek.quaternion.setFromUnitVectors(Z, _a.sub(_b).normalize()); }
      const y = this.yuv[k]; if (y && S.yuva?.[k] && y.hG) { const ka = o.yuva.uc === 'a', ters = !ka || !t.faz, s = ka && t.faz ? o.yuva.s : t.uzunluk - (t.tez ? 74 : o.yuva.s); /* 'a' kontağı kaynak yanında */ t.noktada(s, _c); t.noktada(s + 8, _a); t.noktada(s - 8, _b); _a.sub(_b).normalize(); if (ters) _a.negate(); koy(y, _c, donus(Z, YUKARI, _a.clone(), YUKARI)); }
    }
    for (const [k, m] of Object.entries(this.burC || {})) { const [A, B] = this.D.cift[k].map((x) => this.T[x]); m.visible = !this.S.b?.[k]; m.position.addVectors(A.uc.p, B.uc.p).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Z, _a.addVectors(A.uc.d, B.uc.d).normalize()); }
  }
  kayiyor() { return super.kayiyor() || Object.values(this.T).some((t) => t.grup.visible && Math.abs(t.S - t.Sh) > 1.5); }
  gezYonu(p) { return this.D.gezYonu ? V3(this.D.gezYonu(p)) : super.gezYonu(p); }
  // ---------------------------------------------------------------------------------------------- tutulan şeyler
  uclu(id) { const [k, t] = id.split(':'); return (k === 'a' || k === 'b') && (this.T[t] || this.D.cift?.[t]) ? t : null; }
  demetT(id) { const [k, t] = id.split(':'); return k === 'demet' ? this.D.demet[t].teller.map((x) => this.T[x]) : null; }
  telOf(id) { const t = this.uclu(id); return t ? this.T[t] || this.T[this.D.cift[t][0]] : super.telOf(id); }
  ekParcasi(k) { return this.yuv[k]?.grup || super.ekParcasi(k); }
  bagliMi(id) { const [k, t] = id.split(':'); return !!this.S[k]?.[t]; }
  adaylar(b, a) { if (a.aday) { const y = a.aday.filter((x) => !this.bagliMi(x)); if (y.includes(b[0].nesne)) return y; } if (a.tezgah) return super.adaylar(b, { ...a, id: a.tezgah }, this.S); return [...new Set(b.map((x) => x.nesne))]; }
  pabTut(id) { const t = id[0] === 'b' && this.uclu(id); return t && this.uc2[t]?.pab && this.S.pab?.[t] ? t : null; }
  cekilen(id) {
    const [k, t] = id.split(':'); if (k === 'fis' && this.fisler[t]) { const p = this.fisler[t]; return { p, ev: this.S.fisK?.[t] ? p.p.clone() : p.ev, yon: p.cikis }; }
    const b = this.motor.acik.find((x) => x.nesne === id); if (b?.tur === 'cek' && this.pabTut(id)) { const P = this.uc2[t].pab; return { p: P, ev: P.p.clone(), yon: this.bagliMi(id) ? this.T[t].SP.c.clone() : this.T[t].uc.d.clone() }; } return this.uclu(id) ? null : super.cekilen(id);
  }
  disli(id) { if (id !== 'pensesap' || !this.motor.gorunum?.basma) return super.disli(id); const P = this.uc2[this.motor.gorunum.basma].pab; return { k: this.penK || 0, boy: 120, yaz: (k) => { this.penK = k; this.pense.m.cene(1 - k); P.m.sik?.(k); } }; }
  cekYonu(id) { const t = this.uclu(id), b = this.motor.acik.find((x) => x.nesne === id); if (t && b?.tur === 'cek') { const T = this.telOf(id), y = T.uc.d.clone().negate(); return { p: T.uc.p, yon: y.add(V(0, 0.55, 0)).normalize() }; } return super.cekYonu(id); }
  somMerkez(s) { return this.som[s].grup.localToWorld(V(0, 4.6, 0)); }
  donen(id) { const [k, s] = id.split(':'); if (k !== 'somun') return super.donen(id); const c = this.somMerkez(s), e = this.ekranda(0, 0); return { orta: c, tut: c.clone().addScaledVector(e.r, 5).addScaledVector(e.t, -2), hedef: Math.PI * 2.4, yon: 1 }; }
  donenYaz(id, a) { const [k, s] = id.split(':'); if (k !== 'somun') return super.donenYaz(id, a); const p = this.som[s], f = Math.min(1, Math.max(0, a / (Math.PI * 2.4))); p.m.sik(f * 0.55); p.oynar.somun.position.y += 3.4 * (1 - f); p.oynar.somun.rotation.y = -a; }
  agac(id) { const [k, t] = id.split(':'); if (k === 'p' && this.tas[t]) return this.tas[t].grup; if (k === 'y') return this.yuv[t]?.grup; if (k === 'somun') return this.som[t]?.grup; if (k === 'fis' && this.fisler[t]) return this.fisler[t].grup; const u = this.pabTut(id); if (u) return this.uc2[u].pab.grup; return this.uclu(id) || k === 'demet' ? null : super.agac(id); }
  tutma(id) {
    if (id === 'alet:anahtar8') return this.alet.anahtar8.grup.localToWorld(V(0, 0, 32));      // sapın ağza yakın yeri: ucu yazı panelinin altına inebiliyor; bekleyen anahtar somundan en çok 330 px uzaktan tutulur
    const [k, t] = id.split(':'), ort = (l) => { const h = V(); for (const x of l) h.add(x.uc.p); return h.multiplyScalar(1 / l.length); }; if (k === 'p' && this.tas[t]) return this.tas[t].grup.localToWorld(V3(this.tas[t].D.tut || [0, 0, 0])); if (k === 'y') return this.yuv[t].grup.position.clone(); if (k === 'somun') return this.donen(id).tut; if (k === 'fis' && this.fisler[t]) return this.fisler[t].grup.position.clone();
    const d = this.demetT(id); if (d) return ort(d); const u = this.uclu(id); if (u) { if (this.D.cift?.[u]) return ort(this.D.cift[u].map((x) => this.T[x])); const T = this.T[u], b = this.motor.acik.find((x) => x.nesne === id), pab = this.pabTut(id); if (pab) return this.uc2[pab].pab.grup.localToWorld(V(0, 3, 13)); if (k === 'a' && b?.tur === 'cek' && T.veri.r < 1.1 && this.bagliMi(id)) { let i = T.x.length - 2; while (i > 1 && T.x[i].distanceTo(T.uc.p) < 24) i--; return T.x[i].clone(); } if (b?.tur === 'cek' && this.bagliMi(id) || (T.veri.cift && this.S.b?.[T.veri.cift])) return T.x[T.veri.r > 1.1 ? 15 : 14].clone(); return T.uc.p.clone().addScaledVector(T.uc.d, T.veri.r > 1.1 ? -3 : 7); }
    return super.tutma(id);
  }
  pay3(id) { const [k, t] = id.split(':'); if (this.D.cift?.[t]) return 7; const T = this.T[t], tur = k === 'a' ? T.veri.ucA : T.veri.ucB; return tur === 'bakir' ? T.soyuk || 0 : this.boyU(tur); }
  ucu(id) {
    const [k, t] = id.split(':'); if (k === 'p' && this.tas[t]) return this.tas[t].grup.position.clone(); if (k === 'y') return this.yuv[t].uc('tel:a').konum; if (k === 'demet' || (k === 'fis' && this.fisler[t])) return this.tutma(id); const u = this.pabTut(id); if (u) return this.uc2[u].pab.grup.position.clone();
    if (this.uclu(id)) { const T = this.telOf(id); return (this.D.cift?.[t] ? this.tutma(id) : T.uc.p.clone()).addScaledVector(T.uc.d, this.pay3(id)); } return super.ucu(id);
  }
  tasi(id, konum, yon) {
    const [k, t] = id.split(':'), el = (P, p, q) => { this.tasinan = P; P.tau = 0.045; P.git(p, q); }, tut = (T, p, d) => { T.sakin = true; T.hedefEl = { p, d: d.clone() }; };
    if (k === 'p' && this.tas[t]?.D.ek) return el(this.tas[t], konum, this.ekT.durus(t)); if (k === 'p' && this.tas[t]) { const P = this.tas[t], g = this.sahne.kam.position, en = Object.values(P.D.yerler).map((h) => V3(h.p)).sort((a, b) => a.distanceTo(konum) - b.distanceTo(konum))[0], u = konum.distanceTo(en); const h = Object.entries(P.D.yerler).find(([, y]) => V3(y.p).distanceTo(en) < 0.1)[0], q = u < 30 ? this.tasYer(t, h).q : null; return el(P, konum.clone().lerp(g, Math.min(0.3, 0.3 * u / 60)), q); }
    if (k === 'y') { const P = this.yuv[t], d = P.durus('tel:a', konum, yon, YUKARI, YUKARI); return el(P, d.p, d.q); } if (k === 'fis' && this.fisler[t]) return el(this.fisler[t], konum, this.fisler[t].evQ);
    const dm = this.demetT(id); if (dm) { this.demet2 = dm; const n = V(yon.y, yon.z, yon.x), b = V().crossVectors(yon, n).normalize(); n.crossVectors(b, yon); const r = dm[0].veri.r > 2 ? 3 : dm.length > 3 ? 3.2 : 1.9; dm.forEach((T, i) => { const a = i / dm.length * Math.PI * 2; tut(T, konum.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).addScaledVector(yon, T.veri.ucB === 'disi' ? -8 : 0), yon); }); return; }
    const u = this.uclu(id); if (u) {
      if (this.cekilen(id)) return; if (this.D.cift?.[u]) { const l = (this.demet2 = this.D.cift[u].map((x) => this.T[x])), p = konum.clone().addScaledVector(yon, -7); l.forEach((T, i) => tut(T, p.clone().add(V(i ? 1.05 : -1.05, 0, 0)), yon)); return; }
      const T = this.T[u]; this.tasinan = T; if (this.pabTut(id)) { const bas = this.motor.acik[0]?.tur === 'yuva', d = bas ? this.BAS.d : T.SP.c.clone().negate(), up = bas ? this.BAS.up : YUKARI; T.hUp = up.clone(); tut(T, konum.clone().addScaledVector(d, -this.kovanZ(u)).addScaledVector(up, this.kovanY(u)), d); return; }
      const p = konum.clone().addScaledVector(yon, -this.pay3(id)); if (T.veri.ucA === 'catal' && k === 'a') p.z -= 1.27; tut(T, p, yon); return;
    }
    super.tasi(id, konum, yon);
  }
  birak() { super.birak(); for (const p of [...Object.values(this.tas || {}), ...Object.values(this.yuv || {}), ...Object.values(this.fisler || {})]) p.tau = 0.14; }
  // ---------------------------------------------------------------------------------------------- aletler
  cevirYaz(l, k) { const [t, p, u] = l.h.id.split(':'); if (t === 'somun' && this.som[p]) { this.som[p].m.sik(0.55 + 0.45 * k, 1.2); return; } if (t === 'vida' && u) { this.vidaKoy(p, u, l.tur === 'gevset' ? k : 1 - k); return; } super.cevirYaz(l, k); }
  cevirDurus(l, aci) {
    const [t, p, u] = l.h.id.split(':'); if (t === 'somun' && this.som[p]) { const P = this.alet.anahtar8, q = ((aci % 0.9) + 0.9) % 0.9, w = this.anahtarYon(this.anahtarSap().applyAxisAngle(YUKARI, 0.2 - q * 0.45)), d = P.durus('uc', l.h.konum, w.yon, w.yan); P.tau = 0.04; P.git(d.p, d.q); return true; }
    if (t === 'vida' && u) { const P = this.alet.tornavida, v = this.P[p], c = v.uc('vida:' + u), m = v.oynar['vida:' + u], kalk = m ? m.position.y - (m.userData.y0 ?? m.position.y) : 0, y = this.aletYonu('tornavida'), d = P.durus('uc', c.konum.add(V(0, kalk, 0)), c.yon, y.yan.clone().applyAxisAngle(YUKARI, -aci)); P.tau = 0.03; P.git(d.p, d.q); return true; } return super.cevirDurus(l, aci);
  }
  aletOran() { return this.sonKamera?.alet || super.aletOran(); }
  /** Y4'te anahtarın sapı gövde direği ile C kartının arasından öne uzanır (öbür yön direğe çarpar) */
  anahtarSap() { return this.motor.acik[0]?.hedef === 'somun:Y4' ? V(0.3, 0.12, 0.95).normalize() : super.anahtarSap(); }
  /** Aletin bekleme yeri işin KENDİ kamerasına göre (kamera daha yolda olabilir). Adım aletYer [x, y] verirse ekranın orasında bekler: hedefe çok yakın başlayan aletin ucu imlece yetişemiyor */
  aletPark(ad, hemen, kam) { const g = this.motor.gorunum, yer = g?.aletYer; kam ||= g?.kamera; if (ad === 'lehimteli' && this.motor.adim?.ekTezgah) { /* tel yuvanın üstüne inmesin: ek ile karışıyor */ const p = this.alet[ad], y = this.aletYonu(ad), e = this.ekranda(-0.2, 0.14, 0.92, kam), d = p.durus('uc', e.p, y.yon, y.yan); p.git(d.p, d.q, hemen); return; } if (!yer || !['tornavida', 'anahtar8'].includes(ad)) return super.aletPark(ad, hemen, kam); const p = this.alet[ad], y = this.aletYonu(ad), e = this.ekranda(yer[0], yer[1], ad === 'anahtar8' ? 0.88 : 0.92, kam), d = p.durus('uc', e.p, y.yon, y.yan); p.git(d.p, d.q, hemen); }
  aletUc(ad) { return ad === 'soyucu' && this.motor.gorunum?.soyYuva ? 'yuva:' + this.motor.gorunum.soyYuva : super.aletUc(ad); }
  // ---------------------------------------------------------------------------------------------- ölçü uçları
  bolge(h) { const [, p, u] = h.split(':'); if (p === 'espk') return 'esp'; const B = this.D.bolgeler, y = B?.[`${p}:${u}`] ?? B?.[p]; if (y) return y; return this.fisler?.[p] ? p : super.bolge(h); }
  kamBolge(k) { return k?.bolge || super.kamBolge(k); }
  dolu(h) { const S = this.S || {}; return super.dolu(h) || Object.values(S.uc || {}).includes(h) || (/_(EN|IS)$/.test(h) && [...Object.values(S.a || {})].includes(h.replace('L_', 'R_'))); }
  probHedef(h) {
    const [, p, u] = h.split(':'); if (p === 'espk') return this.espK.uc(u).konum.add(V(0, 10.7, 0)); if (p === 'uc') { const T = this.T[u]; return T.uc.p.clone().addScaledVector(T.uc.d, 4); } if (this.fisler[p]) { const c = this.fisler[p].uc('tel:' + u); return c.konum.addScaledVector(c.yon, -1); } if (this.yuv[p]) { const y = this.yuv[p].uclar['kontak:' + u] ? 'kontak:' + u : 'tel:' + u; return this.yuv[p].uc(y).konum; }
    if (this.P[p]) { const v = this.vidaliMi(`${p}:${u}`), c = this.P[p].uc(v ? 'vida:' + u : u); return v ? c.konum : c.konum.addScaledVector(c.yon, this.dolu(`${p}:${u}`) ? -14.2 : -8.2); } if (p === 'esp' && this.ortakSira.uclar[u]) { const c = this.espUc(u); return c.konum.addScaledVector(c.yon, -14.2); } return super.probHedef(h);
  }
  koseGorunum() {
    const k = this.D.kose?.[this.motor.adim?.id]; if (k && !this.kose) return { bak: V3(k.bak), konum: V3(k.konum), goster: [this.baraA, this.baraY, this.sahne.katman.katArka], baslik: k.baslik, yazi: k.yazi };
    if (!this.kose) return null; const h = this.kose, [, b, u] = h.split(':'), ps = this.prob[this.uzakUc], baslik = this.uzakUc === 'kirmizi' ? 'Kırmızı uç' : 'Siyah uç', p = this.probHedef(h), ust = [this.sahne.katman.katOn.grup, this.sahne.katman.katArka.grup, this.ara.grup, this.esp.grup, this.espK.grup, this.ortakSira.grup, this.baraA.grup, this.baraY.grup, ...Object.values(this.T).filter((t) => t.veri.r > 1.1).map((t) => t.grup), this.g.arti.grup, this.g.eksi.grup];
    if (b === 'uc') return { bak: p.clone(), konum: p.clone().add(V(10, 62, 58)), goster: [{ u: this.Uk[u], grup: this.T[u].grup }, this.sahne.katman[this.D.bolgeler?.[`uc:${u}`] ? 'katArka' : 'katOn'], ps], baslik, yazi: `${this.T[u].veri.kisaAd || this.T[u].veri.ad.replace(/ teli$/, '')} ucunda` };
    if (this.fisler[b]) return { bak: p.clone(), konum: p.clone().add(V3(this.D.fisler[b].kose || [70, -40, -84])), goster: [this.fisler[b], ps], baslik, yazi: `${this.D.fisler[b].kisa} fişte ${RENKLER[u]} telde` };
    if (this.yuv[b]) return { bak: p.clone(), konum: p.clone().add(V(-20, 70, 60)), goster: [this.yuv[b], ps], baslik, yazi: 'sigorta yuvasında' }; if (this.P[b]) return { bak: p.clone().add(V(0, 7, 0)), konum: p.clone().add(V(14, 58, 66)), goster: [this.P[b], ps], sakla: ust, baslik, yazi: this.vidaliMi(`${b}:${u}`) ? `${eksi(u)} vidasında` : `${u} pininde` }; return super.koseGorunum();
  }
  // ---------------------------------------------------------------------------------------------- hedefler
  hedefler(a) {
    if (a.tezgah) return super.hedefler(a); const is = this.motor.acik[0], b = is.tur, S = this.S, l = [], id = this.tutulan || is.nesne, [k, t] = id.split(':'), uclar = (p) => this.veri.uclar.filter((u) => u.parca === p), hp = is.hedef.split(':');
    if (a.ekTezgah) return this.ekT.hedefler(is, S);
    if (b === 'etiket' || b === 'koy') { const T = this.tas[t] || this.tas[is.nesne.split(':')[1]]; for (const [y, h] of Object.entries(T.D.yerler)) if (this.motor.adim?.ret?.['>' + y] /* dolu kart da cevap verir: yanlışın nedeni söylenir */ || !Object.entries(S.p || {}).some(([q, v]) => v === y && this.tas[q].D.tur === T.D.tur)) l.push({ id: y, konum: V3(h.p), yon: ASAGI.clone(), yaklas: 9, comert: Object.keys(T.D.yerler).length < 2, retPay: T.D.tur === 'kart' ? 130 : 90, yazi: h.yazi }); return l; }
    if (b === 'esle') { const T = this.T[hp[1]], d = T.uc.d; for (const x of a.eslenen || [hp[1]]) { const q = this.T[x]; l.push({ id: 'b:' + x, konum: q.uc.p.clone().addScaledVector(q.uc.d, 2), nokta: q.uc.p.clone().addScaledVector(q.uc.d, 4), yon: q.uc.d.clone().negate(), yaklas: 9 }); } void d; return l; }
    if (b === 'tak' && k === 'fis' && this.fisler[t]) return [{ id: 'yuva:' + t, konum: this.fisler[t].ev.clone(), yon: this.fisler[t].cikis.clone().negate(), yaklas: 14, comert: true }];
    if (b === 'soy') { const T = this.T[hp[1]], u = T.uc; return [{ id: is.hedef, konum: u.p.clone().addScaledVector(u.d, -7), uzan: u.p.clone().addScaledVector(u.d, 5), yon: null, telYon: u.d.clone(), yaklas: 0, tel: T.veri.renk, boy: 7 }]; }
    if ((b === 'sik' || b === 'gevset') && hp[0] === 'somun') { for (const s of Object.keys(this.som)) if (S.somun?.[s]) l.push({ id: 'somun:' + s, konum: this.somMerkez(s), yon: ASAGI.clone(), yaklas: 14, uc: s, yazi: s }); return l; }
    if ((b === 'sik' || b === 'gevset') && hp.length === 3) { for (const p of a.vidaParca || [hp[1]]) for (const u of uclar(p)) if (u.tur === 'vidali') l.push({ id: `vida:${p}:${u.anahtar}`, ...this.P[p].uc('vida:' + u.anahtar), yaklas: 9, uc: u.anahtar, yazi: u.yazi }); return l; }
    if (b === 'yuva') { for (const r of ['sari', 'mavi', 'kirmizi']) { const n = this.agizYeri(r), T = this.agizTel(t, n), B = this.BAS; l.push({ id: 'agiz:' + r, nokta: n, konum: T.addScaledVector(B.d, this.kovanZ(t)).addScaledVector(B.up, -this.kovanY(t)), yon: B.d.clone(), yaklas: 20 }); } return l; }
    if (b === 'bagla') {
      for (const p of a.hedefParca || [hp[0]]) for (const u of uclar(p)) {
        const s = this.soket(u.id); if (u.tur === 'saplama') { const T = this.T[t]; l.push({ id: u.id, konum: T?.veri.pabuc && u.id === T.sokB ? T.SP.k.clone() : s.konum, nokta: s.tepe, yon: ASAGI.clone(), yaklas: 22, yazi: u.yazi }); continue; }
        if (this.dolu(u.id) && u.tur !== 'vidali') continue; if (u.tur === 'vidali') { l.push({ id: u.id, ...s, yaklas: 13, yazi: u.yazi, tasma: 6.5 }); continue; } const cat = this.T[t]?.veri.ucA === 'catal' && k === 'a'; if (cat && u.anahtar[0] === 'L') continue; if (cat && u.anahtar[0] !== 'R') s.konum.z += 1.27;
        l.push({ id: u.id, ...s, kol: s.konum.clone().addScaledVector(s.yon, -9.4), im: s.konum.clone().addScaledVector(s.yon, -6), yaklas: 15, yazi: u.yazi, dar: true });
      } return l;
    }
    if (b === 'olc') { const [, p, u] = hp; if (p === 'espk') for (const x of ['3V3', 'D15', 'D2', 'D4', 'RX2', 'TX2', 'D5', 'D18']) l.push({ id: 'olc:espk:' + x, konum: this.probHedef('olc:espk:' + x), yon: null, yaklas: 6, dar: true, yazi: x }); else if (p === 'uc') { const bl = this.bolge(is.hedef); for (const [k2, T] of Object.entries(this.T)) if (T.grup.visible && T.faz && !S.b?.[k2] && T.soyuk > 3 && this.bolge('olc:uc:' + k2) === bl) l.push({ id: 'olc:uc:' + k2, konum: this.probHedef('olc:uc:' + k2), yon: null, yaklas: 6, dar: true, yazi: T.veri.kisaAd || T.veri.ad.replace(/ teli$/, '') }); } else if (this.fisler[p]) for (const r of ALTI) l.push({ id: `olc:${p}:${r}`, konum: this.probHedef(`olc:${p}:${r}`), yon: null, yaklas: 6, dar: true }); else if (this.yuv[p]) for (const p of Object.keys(this.yuv).filter((q) => this.yuv[q].hG && this.bolge('olc:' + q + ':a') === this.bolge(is.hedef))) for (const r of ['a', 'b']) l.push({ id: `olc:${p}:${r}`, konum: this.probHedef(`olc:${p}:${r}`), yon: null, yaklas: 6, dar: true }); else if (this.P[p] || p === 'esp' || p === 'ara') { const v = this.vidaliMi(`${p}:${u}`); for (const x of (a.olcParca || [p]).flatMap(uclar)) if ((x.tur === 'vidali') === v) l.push({ id: 'olc:' + x.id, konum: this.probHedef('olc:' + x.id), yon: null, yaklas: 6, dar: !v, yazi: x.yazi }); } else return super.hedefler(a); return l; }
    return super.hedefler(a);
  }
  /** Ekrandaki adlar: sıradaki yer (vidalıda komşuları da) ve sorulan yön yazıları */
  /** Üstündeki yazı zaten adı olan etiket: tutma halkasının yanına aynı ad bir daha yazılmaz */
  yaziliMi(id) { return this.tas[id.split(':')[1]]?.D.tur === 'bos' && id.startsWith('p:'); }
  etiketle({ a, l, bek, ekle, uz, ...o }) {
    const h = bek[0] || '', [p, u, w] = h.split(':'); if (a.ekTezgah && this.motor.acik[0]) return this.ekT.etiketle(this.motor.acik[0], ekle); for (const [yazi, q] of a.yonler || []) ekle(yazi, V3(q), 'kucuk');
    const tepeden = a.tur === 'prob' || a.tur === 'vida' || this.motor.acik[0]?.tur === 'olc', vidalar = (pk, hd) => { for (const x of this.veri.uclar) if (x.parca === pk && x.tur === 'vidali') { if (!tepeden && /^xl/.test(pk) && x.anahtar !== hd && Object.values(this.S?.a || {}).includes(`${pk}:${x.anahtar}`)) continue; /* dolu ağzın adı artık gerekmez, yazısı komşu telin üstüne düşüyordu */ const s = this.P[pk].uc(x.anahtar), v = this.P[pk].uclar['vida:' + x.anahtar] ? this.P[pk].uc('vida:' + x.anahtar).konum : s.konum, dis = s.yon.clone().negate(); const kap = /^xl/.test(pk) && tepeden; /* dönüştürücüde kutup yazısı kartın İÇ yanında durur: dışarıda teller geçiyor, eksinin yazısı artı telin üstüne düşüyordu */ ekle(x.yazi, kap ? v.clone().addScaledVector(dis, -13) : tepeden ? v.clone().addScaledVector(dis, 9) : s.konum.clone().add(V(0, -6.5, 0)), x.anahtar === hd ? 'hedef' : '', 0, kap ? (/-$/.test(x.anahtar) ? -15 : 17) : 8); if (/^xl/.test(pk) && o.et.length && o.et.at(-1).yazi === x.yazi) o.et.at(-1).uc = o.E(kap ? v : s.konum); } }, pin = (q, dy) => ekle(eksi(q.split(':')[1]).replace(/^R_EN$/, a.id.includes('olc') ? 'R_EN' : 'R_EN + L_EN'), this.soket(q).konum, 'hedef', 0, dy);
    if (this.P[p] && this.vidaliMi(`${p}:${u}`)) { if (this.motor.acik[0]?.tur !== 'cek') vidalar(p, u); else ekle(eksi(u), this.P[p].uc(u).konum.add(V(0, 4, 0)), 'hedef', 0, -34); return; } if (p === 'vida' && w) { vidalar(u, w); return; } if (p === 'bts' && !w) return super.etiketle({ a, l, bek, ekle, uz, ...o });
    if (this.P[p]) { const c = this.soket(h).konum, b = a.pinYazi || 'yan'; ekle(u === 'R_EN' ? 'R_EN + L_EN' : u, c.add(V(0, 1, 0)), 'hedef', b === 'yan' ? (/^(VCC|GND)$/.test(u) ? 62 : /PWM$/.test(u) ? -66 : -92) : 0, u === 'R_EN' ? 8 : /^(GND|LPWM)$/.test(u) ? -8 : 8); return; }
    if (p === 'esp' || p === 'ara') { pin(h, p === 'ara' ? 74 : 44); return; } if (p === 'agiz') { ekle({ sari: 'SARI', mavi: 'MAVİ', kirmizi: 'KIRMIZI' }[u], this.agizYeri(u), 'hedef', -58, 0); return; } if (p === 'somun') { ekle(u, this.soket('bara:' + u).tepe, 'hedef', 0, -40); return; }
    if (this.tas[bek[0]] || this.motor.acik[0]?.nesne?.startsWith('p:')) { const T = this.tas[this.motor.acik[0].nesne.split(':')[1]], y = T?.D.yerler[h]; if (y?.yazi) ekle(y.yazi, V3(y.p), 'hedef', 0, 44); return; }
    if (p === 'olc') { const q = u === 'prob' ? null : this.probHedef(h); if (u === 'espk') ekle(w, q, 'hedef', 0, -40); else if (this.fisler[u]) ekle(RENKLER[w], q, 'hedef', -58, 0); else if (this.yuv[u]) ekle(this.T[u].veri.yuva.yan?.[w === 'a' ? 0 : 1] || (w === 'a' ? 'bara tarafı' : 'kart tarafı'), q, 'hedef', 0, -40); else if (u === 'uc') ekle(this.T[w].veri.kisaAd || this.T[w].veri.ad.replace(/ teli$/, ''), q, 'hedef', 0, 42); else if (this.P[u] && this.vidaliMi(`${u}:${w}`)) vidalar(u, w); else if (this.P[u]) ekle(w, q, 'hedef', 0, 42); else if ((u === 'esp' || u === 'ara') && q) ekle(eksi(w), q, 'hedef', 0, 42); else super.etiketle({ a, l, bek, ekle, uz, ...o }); if (l?.faz === 'tasi' && l.h && !bek.includes(l.h.id) && l.h.yazi && l.h.d < 40) ekle(l.h.yazi, l.h.nokta || l.h.konum, '', 0, 40); return; }
    super.etiketle({ a, l, bek, ekle, uz, ...o });
  }
}
const _a = V(), _b = V(), _c = V(), _u = V(); void silindir; void MASA;
