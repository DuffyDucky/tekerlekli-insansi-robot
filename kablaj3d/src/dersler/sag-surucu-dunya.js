// İkinci dersin sahnesi: birinci dersin robotu (Dunya) + ön motor kablosu, kalın 12 V telleri, ince sinyal telleri, baralar, arayüz kartı ve yeni aletler.
// Yollar ÖNERİ (kayıtta çizilmiş yol yok); gerçek delik ve açıklıklardan geçer. Birimler mm, CAD eksenleri: önden bakınca sağ = +X, ön = +Z.
import * as THREE from 'three';
import { Dunya, Parca, donus, MASA, SATIR } from '../dunya.js';
import { PARCALAR } from '../parca-kayit.js';
import { V, kutu, torna, doku } from '../yardim.js';
import { Tel, yolKur, yolYon, yolEnYakin } from '../tel.js';
import { yama } from '../sahne.js';
import { EK_AD, TEL_RENK } from '../adlar.js';
import { K, YALITILAN } from './sag-surucu.js';

const GUC = ['kirmizi', 'beyaz'], ALTI = [...GUC, ...YALITILAN], ASAGI = V(0, -1, 0), YUKARI = V(0, 1, 0), Z = V(0, 0, 1), yumusa = (dt, t) => 1 - Math.exp(-dt / t);
const RENKLER = { kirmizi: 'kırmızı', beyaz: 'beyaz', sari: 'sarı', yesil: 'yeşil', mavi: 'mavi', siyah: 'siyah' };
/** İnce sinyal telleri: renk, ad, görev */
const SIN = { gnd: ['siyah', 'İnce siyah tel', 'Sürücünün sinyal toprağı.'], vcc: ['kirmizi', 'İnce kırmızı tel', 'Sürücünün küçük çipine 5 V taşır.'], in1: ['sari', 'Sarı komut teli', 'İleri komut: ESP32’den RPWM’ye.'], in2: ['mavi', 'Mavi komut teli', 'Geri komut: ESP32’den LPWM’ye.'], en: ['sari', 'Çatallı sarı tel', 'Sürücüyü açan hat, iki pini birden besler.'], is: ['mavi', 'Çatallı mavi tel (akım)', 'Direnç onaylanana kadar boşta duracak.'] };
const ARA_AD = { '5V': 'çevre 5 V.bts-sağ', GND: 'GND.bts-sağ', EN: 'BTS EN düğümü (10 kΩ → GND).bts-sağ', IS: 'sağ IS bölücü girişi', '5V.sol': 'çevre 5 V.bts-sol', 'GND.sol': 'GND.bts-sol', 'EN.sol': 'BTS EN düğümü (10 kΩ → GND).bts-sol', 'IS.sol': 'sol IS bölücü girişi' };
const PB = 1, KUTU_BTS = [43, 102, 140, 92, 127, 190], ON_RAY = [-95, 94.5, 210, 95, 134.5, 250, 1], YEK = 38;
const V3 = (a) => V(...a), birim = (x, y, z) => V(x, y, z).normalize();

PARCALAR['is-etiketi'] = { bilgi: { kimlik: 'is-etiketi', ad: 'Etiket: IS · bekle', gorev: 'Bu telin daha takılmayacağını herkese söyler.' }, yap() {
  const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ roughness: 0.75, side: THREE.DoubleSide, map: doku(26, 11, (c) => { c.fillStyle = '#ffe27a'; c.fillRect(0, 0, 26, 11); c.strokeStyle = '#b8860b'; c.lineWidth = 0.4; c.strokeRect(0.6, 0.6, 24.8, 9.8); c.fillStyle = '#1c1c1e'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 5.4px system-ui, sans-serif'; c.fillText('IS · bekle', 13.6, 5.8); }, 24) });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(26, 11), m); a.position.set(15.6, 0, 0); a.castShadow = true; g.add(a, kutu(3.4, 11, 2.6, new THREE.MeshStandardMaterial({ color: '#ffe27a', roughness: 0.75 }), 0, 0, 0, 0.8)); return { grup: g, uclar: {}, oynar: {} };
} };

/** Burulan iki uç: k 0 yan yana … 1 burulmuş. Ekseni +Z, boyu 7 */
function burguYap() {
  const n = 22, r = 8, g = new THREE.BufferGeometry(), p = new Float32Array(2 * n * r * 3), ix = []; for (let s = 0; s < 2; s++) for (let i = 0; i < n - 1; i++) for (let j = 0; j < r; j++) { const o = s * n * r, a = o + i * r + j, b = o + i * r + (j + 1) % r; ix.push(a, b, a + r, b, b + r, a + r); }
  g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setIndex(ix); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#d58a55', metalness: 0.95, roughness: 0.34 })); m.castShadow = true; m.frustumCulled = false; let eski = -1;
  m.userData.yaz = (k) => { if (Math.abs(k - eski) < 1e-3) return; eski = k; const R = 1.05 - 0.42 * k; for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) { const t = i / (n - 1), a = s * Math.PI + k * t * Math.PI * 5, cx = Math.cos(a) * R, cy = Math.sin(a) * R; for (let j = 0; j < r; j++) { const b = j / r * Math.PI * 2, o = ((s * n + i) * r + j) * 3; p[o] = cx + Math.cos(b) * 0.6; p[o + 1] = cy + Math.sin(b) * 0.6; p[o + 2] = t * 7; } } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); };
  m.userData.yaz(0); m.visible = false; m.userData.ad = ['Burulan iki uç', 'İki motorun aynı renkteki teli, tek uç gibi.']; return m;
}
/** Ortak yolun çevresinde i. tel: demet içinde kendi yeri */
function yanla(taban, i, n, r) { const y = yolKur(taban, 3), N = V(0.3, 1, 0.1), l = []; for (let k = 0; k <= y.n; k++) { const T = yolYon(y, k / y.n * y.L); N.addScaledVector(T, -N.dot(T)).normalize(); if (k % 4 && k !== y.n) continue; const B = V().crossVectors(T, N), a = i / n * Math.PI * 2; l.push(y.p[k].clone().addScaledVector(N, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r)); } return l; }
/** Fiş geri çekilince yolun fiş tarafı da onunla gider, gerisi yerinde kalır */
function kaymis(y, d, boy = 46) { let s = 0; const p = y.p.map((q, i) => { if (i) s += q.distanceTo(y.p[i - 1]); const k = Math.max(0, 1 - s / boy), w = k * k * (3 - 2 * k); return q.clone().addScaledVector(d, w); }); return { p, L: y.L, n: y.n }; }

export class DunyaSurucu extends Dunya {
  constructor(...o) {
    super(...o); const y = this.sahne.yer, U = (this.U = { on: { solgun: { value: 0 }, gor: { value: 1 } }, g13: { solgun: { value: 0 }, gor: { value: 1 } }, sinyal: { solgun: { value: 0 }, gor: { value: 1 } } }); this.Uh = { on: 0, g13: 0, sinyal: 0 };
    const yeni = (kimlik, renk, r, r2, u, ad) => { const t = this.telEkle(new Tel({ kimlik: 'd2:' + kimlik, renk, r, r2, malzeme: yama(new THREE.MeshStandardMaterial({ color: renk, roughness: 0.42 }), u) })); t.engelOz = []; t.grup.userData.ad = ad; t.grup.visible = false; return t; };
    this.on = {}; for (const t of ALTI) { this.on[t] = yeni('on:' + t, TEL_RENK[t], 0.68, GUC.includes(t) ? 1 : 0.68, U.on, [`Ön motorun ${RENKLER[t]} teli`, GUC.includes(t) ? 'Motora giden iki telden biri.' : 'Enkoder teli, ön motorda kullanılmıyor.']); this.on[t].fisli = t; }
    this.uz2 = {}; this.ekO = {}; this.burgu = {}; for (const t of GUC) {
      this.uz2[t] = yeni('uz2:' + t, TEL_RENK[t], 1, 1, U.on, [`${RENKLER[t][0].toLocaleUpperCase('tr') + RENKLER[t].slice(1)} uzatma teli`, 'Motorun kısa telini sürücüye yetiştirir.']);
      const b = this.ekO[t] = torna([[0.9, -10], [1.05, -9.6], [1.12, -6], [1.5, -3.5], [1.55, 3.5], [1.12, 6], [1.05, 9.6], [0.9, 10]], yama(new THREE.MeshStandardMaterial({ color: TEL_RENK[t], roughness: 0.62 }), U.on), 'z', 20); b.visible = false; b.userData.ad = ['Lehimli ek', 'İki teli birleştirir, üstü makaronla örtülü.']; this.s.add(b); this.s.add(this.burgu[t] = burguYap());
    }
    this.g = { arti: yeni('g13-arti', '#c4242b', 2.2, 2.2, U.g13, ['Kalın kırmızı tel', '12 V’u A barasından sürücüye taşır.']), eksi: yeni('g13-eksi', '#1b1c1e', 2.2, 2.2, U.g13, ['Kalın siyah tel', 'Motorun dönüş akımını toprak barasına taşır.']) };
    this.sin = {}; this.ucA = {}; this.ucB = {}; for (const [k, [r, ad, gorev]] of Object.entries(SIN)) { U['s_' + k] = { solgun: { value: 0 }, gor: { value: 1 } }; this.Uh['s_' + k] = 0; this.sin[k] = yeni(k, TEL_RENK[r], 0.66, 0.66, U['s_' + k], [ad, gorev]); this.ucA[k] = k === 'en' || k === 'is' ? new Parca(this, 'y-ek', { renk: r, kol: 8, kuyruk: 1 }) : new Parca(this, 'jumper-ucu', { renk: r }, { ad: ad + ', dişi uç', gorev }); this.ucB[k] = new Parca(this, 'jumper-ucu', { renk: r }, { ad: ad + ', dişi uç', gorev }); }
    // büyük parçalar
    this.baraA = new Parca(this, 'bara', {}, { ad: 'A barası (12 V)', gorev: 'Anahtarlı 12 V’u kablolara dağıtır.' }); this.baraY = new Parca(this, 'bara', { tur: 'yildiz' }, { ad: 'Y barası (toprak)', gorev: 'Bütün toprak telleri burada buluşur.' }); this.ara = new Parca(this, 'arayuz-karti'); this.ARA0 = V((y.araKart[0] + y.araKart[3]) / 2, 195.8, (y.araKart[2] + y.araKart[5]) / 2);
    this.baraA.git(V(0, 184.5, -115), new THREE.Quaternion(), true); this.baraY.git(V(0, 184.5, -55), new THREE.Quaternion(), true); this.ara.git(this.ARA0, new THREE.Quaternion(), true);
    this.kapak = Object.fromEntries(YALITILAN.map((t) => [t, new Parca(this, 'makaron-kapak', { renk: '#7f8790' })])); this.kapakK = {};
    this.onbagP = new Parca(this, 'kablo-bagi', { r: 6 }); this.pabuc = { arti: new Parca(this, 'pabuc'), eksi: new Parca(this, 'pabuc') }; this.pense = new Parca(this, 'pabuc-pensesi'); this.takA = new Parca(this, 'somun-takimi'); this.takY = new Parca(this, 'somun-takimi'); this.takY.m.sik(1); this.etiketP = new Parca(this, 'is-etiketi');
    this.alet.anahtar8 = new Parca(this, 'anahtar8'); this.alet.anahtar8.uclar.uc = this.alet.anahtar8.uclar.agiz; for (const p of [this.alet.anahtar8, this.pense, this.takA, this.takY, this.etiketP, this.onbagP, ...Object.values(this.kapak), ...Object.values(this.pabuc), ...Object.values(this.ucA), ...Object.values(this.ucB)]) { p.hG = 0; p.u.gor.value = 0; p.grup.visible = false; }
    this.pul = {}; for (const [k, n] of [['duz', 'duzPul'], ['yayli', 'yayliPul'], ['somun', 'somun']]) this.pul[k] = { n, p: V(), hp: V() }; { const a = this.takA.oynar; this.pulY = Object.fromEntries(Object.entries(this.pul).map(([k, q]) => [k, a[q.n].position.y])); }
    const ek = { duz: ['Düz pul', 'Somunun baskısını yayar.'], yayli: ['Yaylı pul', 'Somunun gevşemesini zorlaştırır.'], somun: ['Somun (M5)', 'Pabucu saplamaya sıkar.'] }; for (const [k, q] of Object.entries(this.pul)) this.takA.oynar[q.n].traverse((m) => { m.userData.ad = ek[k]; delete m.userData.parca; });
    this.yuzeyler = [this.baraA, this.baraY, this.ara, this.pense]; for (const k of ['surucu', 'esp32']) this.kelepce[k].grup.traverse((m) => { if (m.isMesh) m.userData.ad = ['Tel tutucusu', 'Çalışırken telleri yerinde tutar.']; });
    // halkalar 7-13
    for (const h of [[80, 88.6, 200, 0, 1, 0, 11], [76, 143, 212, -0.1, 0.35, 0.93, 13], [-23, 180, 161.5, 0, 1, 0, 14], [-31, 192, 20, 0, 0, -1, 14], [-37, 214, -50, 0, 0, -1, 14], [42, 180, 159, -0.1, 1, 0, 11], [30, 199, 147, -0.5, 0.5, -0.6, 12]]) { const a = new THREE.Mesh(new THREE.TorusGeometry(h[6], 1.15, 14, 56), new THREE.MeshStandardMaterial({ color: '#4db4ff', emissive: '#1f8ff0', emissiveIntensity: 0.5, roughness: 0.4, transparent: true })), d = birim(h[3], h[4], h[5]); a.position.set(h[0], h[1], h[2]); a.quaternion.setFromUnitVectors(Z, d); a.visible = false; this.s.add(a); this.halka.push({ ag: a, p: V(h[0], h[1], h[2]), d }); }
    { const d0 = this.daralt; this.daralt = (k) => { if (this.S?.kapak?.siyah === 'telde') this.kapakYaz('siyah', k); else if (!this.S) d0(k); }; }
    Object.assign(EK_AD, { xtuzak: 'akü fişinin robot tarafı', dortlu: 'dört ince telin ucu', onbag: 'kablo bağı', onkuyruk: 'bağın kuyruğu', ondemet: 'kırmızı ile beyazın ucu', gdemet: 'iki kalın telin ucu', sindemet: 'beş ince telin ucu', arkafis: 'arka motorun fişi', onfis: 'ön motorun fişi', pensesap: 'pensenin oynayan sapı', etiket: 'etiket', 'alet:anahtar8': '8 mm anahtar', 'pabuc:arti': 'sarı pabuç', 'pul:duz': 'düz pul', 'pul:yayli': 'yaylı pul', 'pul:somun': 'somun', 'd:g13-arti': 'kalın kırmızı tel', 'd:g13-eksi': 'kalın siyah tel' });
    for (const t of GUC) Object.assign(EK_AD, { ['uz2:' + t]: RENKLER[t] + ' uzatma', ['on2:' + t]: `ön motorun ${RENKLER[t]} teli`, ['uz:' + t]: `arka motorun ${RENKLER[t]} teli`, ['bur:' + t]: `iki ${RENKLER[t]} uç`, ['d:cift-' + t]: `burulmuş iki ${RENKLER[t]}` }); for (const t of YALITILAN) EK_AD['kapak:' + t] = 'makaron'; for (const [k, a] of Object.entries(SIN)) EK_AD['d:' + k] = a[1].toLocaleLowerCase('tr');
    this.araUc = (a) => { const u = this.ara.uclar[ARA_AD[a]]; return { konum: u.konum.clone().add(this.ara.grup.position), yon: u.yon.clone() }; }; this.isik.children.forEach((m) => { if (m.material) { m.material.depthTest = false; m.material.transparent = true; m.renderOrder = 6; } }); this.yolKurulu = false; this.hazir = true;
  }
  kapakYaz(t, k) { if (Math.abs((this.kapakK[t] ?? -1) - k) < 1e-3) return; this.kapakK[t] = k; this.kapak[t].m.daralt(k); }
  btsUc(u) { const x = this.bts.uclar[u]; return { konum: x.konum.clone().add(this.YER.bts), yon: x.yon.clone() }; }
  // ---------------------------------------------------------------------------------------------- yollar
  yollariKur() {
    if (this.yolKurulu) return; this.yolKurulu = true; const F = this.onF.uclar, dunyaya = (q, p) => (v) => V3(v).applyQuaternion(q).add(p);
    // tezgâhtaki duruş: fişin ağzı sola bakar, teller sağa
    this.TEZ = this.onF.durus('agiz', V(-132, MASA + 9, 527), V(-1, 0, 0), V(0, -1, 0)); const T = dunyaya(this.TEZ.q, this.TEZ.p); this.tezYol = {};
    for (const t of ALTI) { const p0 = T(F['tel:' + t].konum.toArray()), z = SATIR[t]; this.tezYol[t] = yolKur([p0, p0.clone().add(V(9, 0, 0)), V(-66, MASA + 10, p0.z + (z - p0.z) * 0.8), V(-46, MASA + 11.4, z), V(-34, MASA + 11.4, z), V(-20, MASA + 11.4, z)], 2); }
    // katlanan dört tel, fişe göre (yerel): çıkar, geniş döner, geri gelir
    this.katYerel = {}; const zb = F['tel:siyah'].konum.z; YALITILAN.forEach((t) => { const h = F['tel:' + t].konum.y, x = F['tel:' + t].konum.x; this.katYerel[t] = [[x, h, zb], [x, h, zb + 8], [0, h * 0.92, zb + 24], [-0.4, h * 0.9, zb + 42], [-3.4, h * 0.9, zb + 53], [-8.4, h * 0.9, zb + 56], [-12.6, h * 0.9, zb + 51], [-12, h * 0.88, zb + 40], [-8, h * 0.85, zb + 27], [-7.2, h * 0.85, zb + 14]]; }); this.bagYerel = V(-3.6, 0, zb + 27);
    // M03: fiş → plakadaki delik → sürücünün önü
    this.hatO = {}; GUC.forEach((t, i) => { const u = F['tel:' + t], b = u.konum.clone().applyQuaternion(this.onQ).add(this.onEv), d = u.yon.clone().applyQuaternion(this.onQ), y = yolKur([b, b.clone().addScaledVector(d, 7), ...yanla([V(103, 69, 146), V(91, 73, 143), V(83, 78, 156), V(80, 82, 178), V(80, 85.5, 193), V(80, 93, 200), V(79, 108, 203), V(77, 127, 204), V(76, 140, 209), V(74, 144, 218), V(70, 145.5, 225)], i, 2, 1.6)], 2); this.hatO[t] = { y, S: [0, yolEnYakin(y, V(80, 88.6, 200)), yolEnYakin(y, V(76, 143, 212))] }; });
    // G13: klemens → öndeki açıklık → direğin solu → baralar
    const s = (u) => this.btsUc(u).konum, C = this.baraA.uclar.S2.cikis, son = (b, ad) => { const u = this[b].uclar.S2, k = u.konum.clone().add(this[b].p); return { k, c: u.cikis, p: k.clone().addScaledVector(u.cikis, 22).add(V(0, 3.15, 0)) }; }; this.SAP = { arti: son('baraA'), eksi: son('baraY') }; void C; this.baraKutu = Object.fromEntries([['A', this.baraA], ['Y', this.baraY]].map(([h, P]) => [h, [-90, 180, P.p.z - 11, 90, P.uclar.S1.konum.y + P.p.y + 1, P.p.z + 11, 1]]));
    const yap = (u, ara, S2) => { const b = s(u), y = yolKur([b, b.clone().add(V(0, 0.2, 7)), ...ara.map(V3), S2.p.clone().addScaledVector(S2.c, 9).add(V(0, 1.4, 0)), S2.p], 2); return { y, S: [0, yolEnYakin(y, V(-23, 180, 161.5)), yolEnYakin(y, V(-31, 192, 20)), yolEnYakin(y, V(-37, 214, -50))] }; };
    this.hatG = { arti: yap('B+', [[63, 135, 203], [59, 139.5, 211], [44, 142, 217], [22, 146.5, 214], [2, 155, 199], [-14, 166.5, 173], [-21, 180, 161], [-24, 187.5, 149], [-26, 188.5, 128], [-26, 187.5, 60], [-28, 190, 14], [-31, 204, -10], [-34, 215, -34], [-35, 217, -58], [-36, 210, -80]], this.SAP.arti), eksi: yap('B-', [[68, 135.5, 204], [65, 140.5, 214], [50, 142.5, 222.5], [26, 147, 220.5], [4, 154, 207], [-17, 167, 179], [-27, 181.5, 163.5], [-31, 187.5, 151], [-33, 188.5, 128], [-33, 187.5, 60], [-36, 189.5, 12], [-43, 193, -4], [-50.5, 197, -18]], this.SAP.eksi) };
    this.hatR = Object.fromEntries(Object.entries(this.hatG).map(([k, { y }]) => [k, { p: [...y.p].reverse(), L: y.L, n: y.n }]));
    // baralara gitmeden önce: önden gelir, ön rayın ÜSTÜNDEN geçip klemense iner
    this.hatA = {}; for (const [k, u, x] of [['arti', 'B+', 57], ['eksi', 'B-', 80]]) { const b = s(u); this.hatA[k] = yolKur([V(x, 40, 342), V(x, 100, 316), V(x, 136, 286), V((x + b.x) / 2, 142, 256), V(b.x, 141.5, 226), V(b.x, 136.5, 208), V(b.x, b.y + 0.4, 198.4), b], 2); }
    // B02: başlık → açıklık → ESP32 / arayüz kartı
    const ortak = [V(49, 164, 151), V(44, 172.5, 157), V(42, 180, 159), V(38, 190, 155.5), V(30, 199, 147)], esp = [V(33, 210, 134), V(50, 215, 122), V(68, 216, 111)], ara = [V(16, 206, 138), V(-8, 209, 126), V(-30, 210, 112), V(-46, 211, 96), V(-55, 213, 80), V(-66, 215, 69)]; this.hatS = {};
    ['gnd', 'vcc', 'in1', 'in2', 'en'].forEach((k, i) => { const p = this.pinYeri(k), kisa = k === 'en', e = k === 'in1' ? this.espUc('D27') : k === 'in2' ? this.espUc('D14') : this.araUc({ gnd: 'GND', vcc: '5V', en: 'EN' }[k]), g = this.boyA(k), q = e.konum.clone().addScaledVector(e.yon, -13.2), y = yolKur([p.clone().addScaledVector(YUKARI, g), p.clone().add(V(0, g + (kisa ? 2 : 5), 0.6)), ...yanla([...(kisa ? ortak.slice(1) : ortak), ...(k.startsWith('in') ? esp : ara)], i, 5, 1.9), q.clone().add(V(0, 7, k.startsWith('in') ? 1.5 : 1)), q], 2); this.hatS[k] = { y, S: [0, yolEnYakin(y, V(42, 180, 159)), yolEnYakin(y, V(30, 199, 147))] }; });
    // akım teli: plakanın üstünde gevşek kangal, iki ucu boşta
    { const p = [], o = V(6, 97.2, 116); p.push(V(24, 98, 133), V(18, 97.4, 131)); for (let i = 0; i <= 34; i++) { const a = 0.9 + i / 34 * Math.PI * 4.6, r = 14 - 1.4 * Math.sin(i * 0.6); p.push(V(o.x + Math.cos(a) * r, o.y + (i / 34) * 1.6, o.z + Math.sin(a) * r)); } p.push(V(-12, 100.4, 121), V(-20, 100.8, 134)); this.isYol = yolKur(p, 2); }
    // pabuç basma yeri: tel öne doğru gelir, pensenin sapları ekranda sağa uzanır
    { const e = this.ekranda(0, 0, 1, K.basma), d = e.f.clone().multiplyScalar(0.8).addScaledVector(e.t, 0.6).normalize(), up = V().crossVectors(e.r, d).negate().normalize(); if (up.y < 0) up.negate(); this.BAS = { d, up, r: e.r, W: V3(K.basma.bak).addScaledVector(e.r, -88).addScaledVector(e.t, -8), J: V3(K.basma.bak).addScaledVector(e.r, -52).addScaledVector(e.t, 8) }; this.BAS.q = donus(Z, YUKARI, d.clone().negate(), e.r); }
  }
  espUc(a) { const u = this.esp.uclar[a]; return { konum: u.konum.clone().add(this.YER.esp), yon: u.yon.clone() }; }
  boyA(k) { return k === 'en' || k === 'is' ? YEK - 7 : 13.2; }
  /** Dişi ucun sürücüde oturduğu yer (çatallıda iki pinin ortası) */
  pinYeri(k) { const h = { gnd: 'GND', vcc: 'VCC', in1: 'RPWM', in2: 'LPWM', en: 'R_EN' }[k], p = this.btsUc(h).konum; return k === 'en' ? p.add(this.btsUc('L_EN').konum).multiplyScalar(0.5) : p; }
  /** Fişle birlikte giden katlı dört tel */
  katYolu(t) { const F = this.onF; return yolKur(this.katYerel[t].map((v) => V3(v).applyQuaternion(F.q).add(F.p)), 2); }
  // ---------------------------------------------------------------------------------------------- durum → sahne
  telKoy(T, o, hemen) {
    T.grup.visible = !!o.gor; if (!o.gor) { T.evre = null; return; } const yeni = hemen || T.evre !== o.evre; T.evre = o.evre; T.yolVer(o.yol || null); T.Sh = o.yol ? o.S || 0 : 0; T.boyT = o.boy || 0; T.sarkma = o.sarkma ?? 8; T.gevsek = o.gevsek ?? 1.06; T.soyuk = o.soyuk || 0; T.ekS = o.ekS || 0; T.engelOz = o.engel || []; T.sakin = !!(this.demet2?.includes(T) || this.tasinan === T);
    T.hUc = { p: o.uc[0].clone(), d: o.uc[1].clone().normalize() }; T.hBas = o.bas ? { p: o.bas[0].clone(), d: o.bas[1].clone().normalize() } : null; if (o.up) { T.hUp = o.up.clone(); T.up ||= o.up.clone(); }
    if (yeni) { T.S = T.Sh; T.uc.p.copy(T.hUc.p); T.uc.d.copy(T.hUc.d); if (T.hBas) { T.bas.p.copy(T.hBas.p); T.bas.d.copy(T.hBas.d); } if (T.hUp) T.up.copy(T.hUp); this.telUclari(T, 1); T.engeller = T.engelOz; T.kur(); }
  }
  telUclari(t, f) { if (t.fisli && !t.yol) { const u = this.onF.uc('tel:' + t.fisli); t.bas.p.copy(u.konum); t.bas.d.copy(u.yon); } super.telUclari(t, f); if (t.hUp) t.up.lerp(t.hUp, f).normalize(); }
  /** İki telin klemens önünde yan yana durduğu yer */
  ciftYeri(t) { const p = this.btsUc(t === 'kirmizi' ? 'M+' : 'M-').konum; return p.add(V(t === 'kirmizi' ? 0 : -2, 16, 38)); }
  kur(S, hemen = false) {
    const a = this.adimTut || this.motor.gorunum, eski = this.adimTut; this.tutulan = this.tasinan || this.demet2 ? this.tutulan : null; this.adimTut = a ? { ...a, asama: 6 } : null; super.kur(S, hemen); this.adimTut = eski; this.yollariKur(); this.kur2(S, a, hemen);
  }
  kur2(S, a, hemen) {
    const rob = S.onyer === 'robot', kat = S.kat === 'var', gz = a?.gizle || [], cn = a?.canli || [], ust = kat && !gz.includes('katOn'), arka = kat && !gz.includes('katArka'), id = a?.id, as = a ? a.asama : 9, sol = (p, ...ad) => { p.hS = !a || ad.some((x) => cn.includes(x)) ? 0 : 1; }, I = new THREE.Quaternion(), bos = (p) => this.tasinan !== p;
    this.Uh.on = !a || cn.includes('teller') || cn.includes('ontezgah') ? 0 : 1; this.Uh.g13 = !a || cn.includes('g13') ? 0 : 1; this.Uh.sinyal = !a || cn.includes('sinyal') ? 0 : 1;
    // üst kat kaldırılınca birinci dersin dört ince teli de onunla kalkar
    if (!kat || (a && !ust && !cn.includes('fis'))) for (const t of YALITILAN) { this.tel[t].grup.visible = false; this.ekB[t].visible = false; if (this.jumper[t]) { this.jumper[t].hG = 0; if (hemen) this.jumper[t].grup.visible = false; } }
    if (S.xtUzak && this.tasinan !== this.xtR) this.xtR.git(V(-116, 146, -240), donus(V(0, 0, -1), YUKARI, birim(0.9, -0.1, 0.42), YUKARI), hemen);
    // motor fişleri
    const FC = V(0, 0, 17), OC = V(0, 0, -17); if (S.fis === 'cikik') { if (this.tasinan !== this.fis) this.fis.git(this.fisRobot.p.clone().add(FC), this.fisRobot.q, hemen); this.hatC ||= Object.fromEntries(ALTI.map((t) => [t, kaymis(this.hat[t].y, FC)])); for (const t of ALTI) { const T = this.tel[t]; T.yolVer(this.hatC[t]); T.kirli = true; } } else for (const t of ALTI) this.tel[t].kirli = true;
    if (this.tasinan !== this.onF) { if (!rob) this.onF.git(this.TEZ.p, this.TEZ.q, hemen || this.onF.p.y > 0); else if (S.onfis === 'cikik' && S.onyol) this.onF.git(this.onEv.clone().add(OC), this.onQ, hemen); else if (this.onF.p.y < 0) this.onF.git(this.onF.hp.clone(), this.onF.hq.clone(), true); }
    this.onM.hG = gz.includes('tahrikOn') ? 0 : 1; this.onF.hG = gz.includes('tahrikOn') ? 0 : 1; sol(this.onM, 'onmotor'); sol(this.onF, 'onmotor', 'ontezgah'); for (const t of this.onTel) t.grup.visible = false; for (const [k, v] of [['surucu', !rob], ['esp32', !rob && !S.katli]]) this.kelepce[k].grup.visible = v;
    const zemin = [[-900, -200, -700, 900, MASA, 1200, 1], ...(rob ? [] : Object.values(this.kelepce).filter((k) => k.grup.visible).map((k) => k.kutu))];
    // ---- ön motorun altı teli
    for (const t of ALTI) {
      const O = this.on[t], guc = GUC.includes(t), z = SATIR[t], y0 = this.tezYol[t]; let o;
      if (!guc && S.katli) { const y = this.katYolu(t), e = y.p.at(-1), d = yolYon(y, y.L); this.katIz = null; o = { gor: this.onF.hG > 0, evre: rob ? 'katR' : 'kat', yol: y, S: y.L - 1.5, uc: [e, d], sarkma: 0.5 }; }
      else if (!rob) o = { gor: true, evre: 'tez', yol: y0, S: y0.L - 1, uc: [V(guc && S.onek[t] ? 4 : 8, MASA + 11.2, z), V(1, 0, 0)], sarkma: 2, boy: y0.L + 34, soyuk: guc ? (S.onek[t] ? 0 : id === 'esle-on' ? 8 : 2.2) : 2.2, engel: zemin };
      else {
        const H = this.hatO[t], s = guc ? (t === 'kirmizi' ? 1 : -1) : 0, y = S.onfis === 'cikik' && S.onyol ? (H.c ||= kaymis(H.y, OC)) : H.y; let uc, sark = 8, soy = 7;
        if (S.a['on-' + t]) { const u = this.btsUc(S.a['on-' + t].split(':')[1]); uc = [u.konum.add(V(0.95, 0.2, 0)), u.yon]; soy = 0; sark = 5; }
        else if (S.onyol === 0) { uc = [V(82 + s * 2, 62, 112), birim(-0.25, 0.1, -1)]; sark = 12; } else if (S.onyol === 1) uc = [V(108 + s * 2.4, 168, 196 + s), birim(0.5, 0.75, -0.3)];
        else if (!S.uc[t] && as >= 2) { const c = this.ciftYeri(t); uc = [c.add(V(1.05, 0, 0)), birim(0, 0.12, -1)]; soy = 0; } else uc = t === 'kirmizi' ? [V(34, 158, 230), birim(-1, 0.12, 0)] : [V(26, 152, 242), birim(-1, 0.12, 0)];
        o = { gor: true, evre: S.onyol ? 'robY' : 'rob0', yol: S.onyol ? y : null, S: H.S[S.onyol], uc, boy: (S.onyol ? H.y.L : 0) + 190, sarkma: sark, soyuk: soy, ekS: 150, engel: S.onyol > 1 ? [ON_RAY, KUTU_BTS] : [] };
      }
      this.telKoy(O, o, hemen); O.bakir.material = this.bakirMal(rob || (guc && id === 'esle-on') ? 0 : 1);
    }
    for (const t of GUC) { // uzatmalar (tezgâhta ayrı tel), ek, burulan uç, arka motorun aynı renkteki teli
      const z = SATIR[t], zU = t === 'kirmizi' ? 467 : 512, ek = S.onek[t] === 'bitti'; this.telKoy(this.uz2[t], { gor: !rob && (ek || id === 'esle-on'), evre: 'tez', uc: ek ? [V(13.2, MASA + 11.2, z), V(-1, 0, 0)] : [V(38, MASA + 1.4, zU), V(-1, 0, 0)], bas: [V(ek ? 146 : 168, MASA + 1.4, ek ? z : zU), V(-1, 0, 0)], soyuk: ek ? 0 : 8, gevsek: 1.01, engel: zemin }, hemen); this.ekO[t].visible = ek;
      const bosta = !S.uc[t] && S.onyol > 1 && as >= 2, T = this.tel[t]; this.burgu[t].visible = bosta; if (bosta) { this.burK = S.bur[t] ? 1 : 0; const c = this.ciftYeri(t); T.soyuk = 0; T.hUc = { p: c.add(V(-1.05, 0, 0)), d: birim(0, 0.12, -1) }; T.sakin = this.demet2?.includes(T) || false; if (hemen) { T.uc.p.copy(T.hUc.p); T.uc.d.copy(T.hUc.d); T.S = T.Sh; T.engeller = this.engel; T.kur(); } } else if (S.a['on-' + t] && S.uc[t]) T.hUc.p.x -= 0.95;
    }
    for (const t of YALITILAN) { const P = this.kapak[t], d = S.kapak[t], sirada = !d && (id === 'kapak-siyah' ? t === 'siyah' : id === 'kapak-uc'); P.hG = (d || sirada) && this.onF.hG ? 1 : 0; sol(P, 'onmotor', 'ontezgah'); this.kapakYaz(t, d === 'buzuk' ? 1 : 0); if (!d && bos(P)) { const e = P.durus('agiz', V(46, MASA + 2.4, SATIR[t]), V(-1, 0, 0), YUKARI, YUKARI); P.git(e.p, e.q, hemen || P.u.gor.value < 0.05); } }
    { const P = this.onbagP; P.hG = this.onF.hG && (S.onbag || (id === 'katla' && S.katli)) ? 1 : 0; sol(P, 'onmotor', 'ontezgah'); P.hOlcek = 1; if (S.onbagSik) this.onbagK = 1; else if (!S.onbag) this.onbagK = 0; P.m.sik(this.onbagK || 0); P.m.kes(!!S.onbagSik); if (!S.onbag && bos(P)) P.git(V(2, MASA + 12, 560), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.9, 0)), hemen || P.u.gor.value < 0.05); }
    // ---- kalın 12 V telleri
    const B = !!S.cek2?.eksi, gGor = !a || as >= 3; for (const [k, u, x, ri] of [['arti', 'B+', 57, 0], ['eksi', 'B-', 80, 1]]) {
      const T = this.g[k], H = this.hatG[k], SP = this.SAP[k], cik = SP.c.clone().negate(); let o; if (id === 'dene-son') { const v = this.btsUc(u), y = this.hatR[k]; o = { gor: true, evre: 'R', yol: y, S: y.L - 46, boy: y.L + 60, sarkma: 0.6, uc: [v.konum, v.yon], soyuk: 0 }; } else if (!B) { const v = this.btsUc(u), tk = S.a['g13-' + k]; o = { gor: gGor, evre: 'A', yol: this.hatA[k], S: this.hatA[k].L - (tk ? 9 : 88), boy: this.hatA[k].L + 60, sarkma: tk ? 0.6 : 4, uc: tk ? [v.konum, v.yon] : [V(x, 160, 240), birim(0, -0.22, -1)], soyuk: tk ? 0 : S.soyuk2[k] || 0, engel: [ON_RAY, KUTU_BTS] }; }
      else { let s, uc, sark = 5, up = YUKARI;
        if (!kat) { s = 30; uc = [V(-86, 141.5, 226 + ri * 7), birim(-1, 0, 0)]; sark = 6; } else if (S.b['g13-' + k]) { s = H.y.L - 16; uc = [SP.p, cik]; sark = 0.6; }
        else if (S.gyol === 0) { s = H.S[1] - 62; uc = [V(26 - ri * 8, 178, 163 + ri * 3), birim(0.1, 1, -0.05)]; sark = 3; } else if (S.gyol === 1) { s = H.S[1]; uc = [V(-28 - ri * 8, 216, 142), birim(-0.05, 0.5, -1)]; } else if (S.gyol === 2) { s = H.S[2]; uc = [V(-33 - ri * 9, 224 - ri * 6, -12), birim(0, 0.35, -1)]; }
        else if (k === 'arti' && !S.cek2.pabuc) { const b = this.BAS, yv = S.pabuc.arti === 'yuvada' || (id === 'pabuc-bas' && S.pabuc.arti === 'basili'); s = H.S[2]; up = b.up; uc = [yv ? b.J.clone().addScaledVector(b.d, -7.8) : b.W, b.d]; } else { s = H.S[2]; uc = k === 'arti' ? [V(-50, 222, -72), cik] : as === 4 && S.b['g13-arti'] ? [V(-66, 222, -14), cik] : [V(-72, 200, -8), birim(-0.5, -0.1, -1)]; }
        o = { gor: gGor, evre: 'B' + (kat ? 1 : 0), yol: H.y, S: s, uc, sarkma: sark, boy: H.y.L + 60, soyuk: k === 'arti' && S.soyuk3?.arti && !S.pabuc.arti ? 8 : 0, up, engel: S.b['g13-' + k] || !/-bara$/.test(id || '') ? [] : [this.baraKutu.Y, ...(k === 'arti' ? [this.baraKutu.A] : [])] }; }
      this.telKoy(T, o, hemen); const P = this.pabuc[k], d = S.pabuc[k]; P.hG = gGor && arka && (d || (k === 'arti' && id === 'pabuc-tak')) ? 1 : 0; sol(P, 'g13'); P.m.sik(d === 'basili' ? 1 : 0);
      if (k === 'arti' && !d && bos(P)) { const b = this.BAS, e = P.durus('tel', b.J.clone().addScaledVector(b.r, 16), b.d.clone().negate(), b.up, YUKARI); P.git(e.p, e.q, hemen || P.u.gor.value < 0.05); }
    }
    { const P = this.alet.anahtar8; if (id === 'arti-somun' && this.motor.acik[0]?.tur === 'pul') { P.hG = 0; if (hemen) P.u.gor.value = 0; } } // anahtar, sırası gelince çıkar: pulların üstünü örtmesin
    { const P = this.pense, b = this.BAS; P.hG = id === 'pabuc-bas' ? 1 : 0; P.hS = 0; this.penK = 0; P.m.cene(1); const o = P.uclar['agiz:sari'].konum.clone().applyQuaternion(b.q); P.git(b.J.clone().sub(o), b.q, hemen || P.u.gor.value < 0.05); }
    // ---- baralar, somun yığını, arayüz kartı
    for (const p of [this.baraA, this.baraY]) { p.hG = arka ? 1 : 0; sol(p, 'bara'); } this.ara.hG = ust ? 1 : 0; sol(this.ara, 'ara'); const yA = S.yigin.A2 || 0, sirada = id === 'arti-somun'; this.takA.hG = arka && (yA || sirada) ? 1 : 0; this.takY.hG = arka && S.yigin.Y2 === 4 ? 1 : 0; sol(this.takA, 'bara'); sol(this.takY, 'bara');
    this.yigA = this.SAP.arti.k.clone().add(V(0, PB, 0)); this.takA.git(this.yigA, I, true); this.takY.git(this.SAP.eksi.k.clone().add(V(0, PB, 0)), I, true); this.somunK = yA === 4 ? 1 : 0;
    ['duz', 'yayli', 'somun'].forEach((k, i) => { const q = this.pul[k], var_ = yA > i; this.takA.oynar[q.n].visible = var_ || sirada; q.yerde = var_; q.hp = var_ ? this.yigA.clone().add(V(0, this.pulY[k], 0)) : this.ekranda(-0.6 + i * 0.12, -0.02, 0.86).p; if (hemen || this.takA.u.gor.value < 0.05) q.p.copy(q.hp); });
    // ---- ince sinyal telleri
    const sB = !!S.a.en && (kat || S.syol > 0); this.sB = sB; ['gnd', 'vcc', 'in1', 'in2', 'en'].forEach((k, i) => {
      const T = this.sin[k], H = this.hatS[k], g = this.boyA(k), gor = !!S.sinyal; let o; if (!sB) { const x = 26 + i * 15 + (i > 1 ? 6 : 0), p = S.a[k] && this.pinYeri(k); o = { gor, evre: 'A', bas: [V(x, 236, 34), birim(0, -0.5, 1)], uc: p ? [p.addScaledVector(YUKARI, g), ASAGI] : [V(x, 156, 116), birim(0, -0.3, 1)], gevsek: 1.05 }; }
      else { let s = H.S[S.syol], uc, sark = 5; const e = k.startsWith('in'); if (!kat) { s = H.S[1]; uc = [V(20 - i * 4, 196, 168), birim(-1, 0.3, 0.1)]; } else if (S.b[k]) { const c = S.b[k].split(':'), u = c[0] === 'esp' ? this.espUc(c[1]) : this.araUc(c[1]); uc = [u.konum.addScaledVector(u.yon, -13.2), u.yon]; s = H.y.L - 14; sark = 1; } else if (S.syol === 0) { s = Math.max(4, H.S[1] - 30); uc = [V(20 + Math.cos(i * 1.26) * 3.4, 176, 160 + Math.sin(i * 1.26) * 3.4), birim(-0.1, 1, 0.05)]; sark = 3; }
        else if (S.syol === 1) uc = [V(36 + Math.cos(i * 1.26) * 4, 208, 154 + Math.sin(i * 1.26) * 4), birim(-0.2, 1, -0.2)]; else if (e) uc = [V(k === 'in1' ? 62 : 76, 218, 122), birim(0.2, -0.35, -1)]; else { const j = ['gnd', 'vcc', 'en'].indexOf(k); uc = [V(-52 + j * 11, 214, 40 + j * 3), birim(-0.5, -0.4, 0.75)]; }
        o = { gor, evre: 'B' + (kat ? 1 : 0), yol: H.y, S: s, uc, boy: H.y.L + 70, sarkma: sark }; }
      this.telKoy(T, o, hemen); this.ucA[k].hG = gor ? 1 : 0; this.ucB[k].hG = gor && sB ? 1 : 0; sol(this.ucA[k], 'sinyal'); sol(this.ucB[k], 'sinyal'); const ar = this.arkada(k, a, S); this.Uh['s_' + k] = Math.max(this.Uh.sinyal, ar ? 0.8 : 0); if (ar) this.ucA[k].hS = 0.8;
    });
    { const y = this.isYol, gor = !!S.istel; this.telKoy(this.sin.is, { gor, evre: 'is', yol: y, S: y.L - 8, uc: [y.p.at(-1), yolYon(y, y.L)], sarkma: 0.5, boy: y.L }, hemen); for (const p of [this.ucA.is, this.ucB.is]) { p.hG = gor ? 1 : 0; sol(p, 'sinyal'); } const P = this.etiketP; P.hG = gor && (S.etiket || id === 'etiketle') ? 1 : 0; sol(P, 'sinyal'); if (bos(P)) { if (S.etiket) P.git(this.etiketYeri(), this.etiketQ(), hemen); else P.git(this.ekranda(0.34, -0.2, 0.86).p, this.etiketQ(), hemen || P.u.gor.value < 0.05); } }
    // ---- ölçü uçları
    { const pr = S.prob || {}; const nes = this.motor.acik[0]?.nesne; this.uzakUc = (a && this.prob.siyah.hG > 0 && ['siyah', 'kirmizi'].find((r) => pr[r] && nes !== 'prob:' + r && this.bolge(pr[r]) !== 'prob' && this.bolge(pr[r]) !== this.kamBolge(a.kamera))) || null; this.kose = this.uzakUc && pr[this.uzakUc]; for (const [r, p] of this.probSira()) if (p.hG && this.tasinan !== p) this.probKoy(r, pr[r], hemen || p.u.gor.value < 0.05); this.ekranYaz(); }
    if (hemen) { for (const p of this.parcalar) { p.u.gor.value = p.hG; p.u.solgun.value = p.hS; p.grup.visible = p.hG > 0; } for (const k of Object.keys(this.U)) this.U[k].solgun.value = this.Uh[k]; this.baglar(0, true); this.probKablo(1); for (const t of this.teller) if (t.grup.visible) t.ciz(); }
  }
  /** Bu tel, sıradaki boş pinin önünü kapatıyor mu: takılı ince teller takma ve pin ölçümü sırasında solar */
  arkada(k, a, S) {
    const is = this.motor.acik[0]; if (!a || !S.a[k] || k === 'is') return false; if (/^surucu-/.test(a.id)) return is?.nesne !== 'd:' + k; if (a.kamera !== K.olcPin && a.kamera !== K.olcBts && a.kamera !== K.olcGnd) return false; const PIN = { gnd: ['GND'], vcc: ['VCC'], in1: ['RPWM'], in2: ['LPWM'], en: ['R_EN', 'L_EN'] }[k], h = [is?.hedef, S.prob?.siyah, S.prob?.kirmizi].filter(Boolean).map((x) => x.replace('olc:bts:', '')); return !h.some((x) => PIN.includes(x));
  }
  etiketYeri() { return V(-18.5, 101, 131); }
  etiketQ() { const e = this.ekranda(0, 0, 0.86, K.is); return donus(Z, YUKARI, e.f.clone().negate(), e.t); }
  // ---------------------------------------------------------------------------------------------- her kare
  guncelle(dt) {
    super.guncelle(dt); if (!this.yolKurulu || !this.S) return; for (const k of Object.keys(this.U)) this.U[k].solgun.value += (this.Uh[k] - this.U[k].solgun.value) * yumusa(dt, 0.13); this.baglar(dt);
    if (this.isik.visible) { const T = this.g.arti; T.noktada(this.isikS * T.uzunluk, this.isik.position); this.isik.scale.setScalar(1.15); }
  }
  /** Tele, fişe ya da saplamaya bağlı parçalar onlarla gider */
  baglar(dt, hemen) {
    const S = this.S, F = this.onF, koy = (P, p, q) => { P.p.copy(p); P.q.copy(q); P.hp.copy(p); P.hq.copy(q); P.olcek = P.hOlcek; P.yaz(); };
    if (S.katli) { const iz = [F.p.x, F.p.y, F.p.z, F.q.x, F.q.y].map((x) => x.toFixed(2)).join(); if (iz !== this.katIz) { this.katIz = iz; for (const t of YALITILAN) { const T = this.on[t]; if (!T.grup.visible || T.sakin) continue; const y = this.katYolu(t); T.yolVer(y); T.hUc.p.copy(y.p.at(-1)); yolYon(y, y.L, T.hUc.d); T.uc.p.copy(T.hUc.p); T.uc.d.copy(T.hUc.d); T.uyku = 0; T.kirli = true; } } }
    for (const t of YALITILAN) if (S.kapak[t] && this.kapak[t].hG) { const T = this.on[t], P = this.kapak[t], g = T.uc.d.clone().negate(), e = P.durus('agiz', T.uc.p.clone().addScaledVector(g, 11 - T.soyuk), g, YUKARI, YUKARI); koy(P, e.p, e.q); }
    if (S.onbag && this.tasinan !== this.onbagP) koy(this.onbagP, this.bagYerel.clone().applyQuaternion(F.q).add(F.p), F.q);
    for (const t of GUC) { const b = this.ekO[t], T = this.on[t]; b.visible = S.onek[t] === 'bitti' && F.hG > 0; if (b.visible) { if (S.onyer !== 'robot') { b.position.set(8.6, MASA + 11.2, SATIR[t]); b.quaternion.setFromUnitVectors(Z, _a.set(1, 0, 0)); } else { const s = Math.min(T.ekS, T.uzunluk * 0.55); T.noktada(s, b.position); T.noktada(s + 3, _a); T.noktada(s - 3, _b); b.quaternion.setFromUnitVectors(Z, _a.sub(_b).normalize()); } }
      const g = this.burgu[t]; if (g.visible) { const A = this.tel[t]; g.position.addVectors(A.uc.p, T.uc.p).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(Z, _a.addVectors(A.uc.d, T.uc.d).normalize()); g.userData.yaz(this.burK || 0); } }
    for (const k of ['arti', 'eksi']) { const P = this.pabuc[k], T = this.g[k]; if (!P.hG || !S.pabuc[k]) continue; const up = _u.copy(T.up || YUKARI).addScaledVector(T.uc.d, -T.uc.d.dot(T.up || YUKARI)).normalize(); koy(P, T.uc.p.clone().addScaledVector(T.uc.d, 22).addScaledVector(up, -3.15), donus(Z, YUKARI, T.uc.d.clone().negate(), up)); }
    for (const [k, T] of Object.entries(this.sin)) { if (!T.grup.visible) continue; const A = this.ucA[k], C = this.ucB[k], bas = k === 'is' || this.sB, cat = k === 'en' || k === 'is', yan = cat ? (k === 'is' ? YUKARI : V(0, 0, 1)) : V(1, 0, 0); let p, d; if (bas) { if (T.yol) { p = T.yol.p[0]; d = yolYon(T.yol, 0.5).negate(); } else { p = T.bas.p; d = T.bas.d.clone().negate(); } if (k !== 'is') d = ASAGI; } else { p = T.uc.p; d = T.uc.d; }
      const e = A.durus(cat ? 'kuyruk' : 'tel', p, d.clone().negate(), cat && k === 'is' ? V(0, 0, 1) : yan, cat ? V(1, 0, 0) : V(1, 0, 0)); koy(A, e.p, e.q); if (bas) { const f = C.durus('tel', T.uc.p, T.uc.d.clone().negate(), V(1, 0, 0)); koy(C, f.p, f.q); } }
    { const f = hemen ? 1 : yumusa(dt || 0, 0.07), g = this.takA; if (g.hG) { for (const [k, q] of Object.entries(this.pul)) { q.p.lerp(q.hp, f); if (q.p.distanceToSquared(q.hp) < 1e-6) q.p.copy(q.hp); }
      const iz = [this.somunK || 0, this.S.yigin.A2 || 0, ...Object.values(this.pul).flatMap((q) => q.p.toArray())].map((x) => x.toFixed(3)).join(); if (iz !== this.takIz) { this.takIz = iz;   // değişmeyen yığın yeniden yazılmaz: boşta çizim olmasın
      for (const q of Object.values(this.pul)) g.oynar[q.n].position.copy(q.p).sub(this.yigA); if (this.S.yigin.A2 >= 3 && this.pul.somun.p.distanceTo(this.pul.somun.hp) < 0.4) g.m.sik(this.somunK || 0, 1.2); } } }
    if (this.ara.hG) { const y = this.ARA0.y + (this.sahne.katman.katOn?.grup.position.y || 0); if (this.ara.hp.y !== y) { this.ara.hp.y = this.ara.p.y = y; this.ara.yaz(); } }
  }
  kayiyor() { return super.kayiyor() || [...Object.values(this.on), ...Object.values(this.g), ...Object.values(this.sin)].some((t) => t.grup.visible && Math.abs(t.S - t.Sh) > 1.5); }
  gezYonu(p) { return p.z > 168 && p.y < 172 ? V(-44, 40, 238) : p.z > 40 ? V(-96, 165, 150) : V(-84, 190, 128); }
  // ---------------------------------------------------------------------------------------------- tutulan şeyler
  telOf(id) { const [k, t] = id.split(':'); if (k === 'on2') return this.on[t]; if (k === 'uz2') return this.uz2[t]; if (k === 'd') return t.startsWith('cift-') ? this.on[t.slice(5)] : t.startsWith('g13-') ? this.g[t.slice(4)] : this.sin[t]; return super.telOf(id); }
  ekParcasi(t) { return this.ekO[t]; }
  adaylar(b, a, S) { const kendi = [...new Set(b.map((x) => x.nesne))]; if (b[0].tur === 'esle') return GUC.filter((t) => !S.onek[t]).map((t) => 'uz2:' + t); if (b[0].tur !== 'bagla') return kendi; if (/^surucu-/.test(a.id)) return ['gnd', 'vcc', 'in1', 'in2', 'en'].filter((k) => !S.a[k]).map((k) => 'd:' + k); if (/^ust-/.test(a.id)) return (/^d:in/.test(b[0].nesne) ? ['in1', 'in2'] : ['gnd', 'vcc', 'en']).filter((k) => !S.b[k]).map((k) => 'd:' + k); return kendi; }
  cekilen(id) {
    if (id === 'xtuzak') return { p: this.xtR, ev: V(-66, 139.1, -236), yon: V(-1, 0, 0) }; if (id === 'arkafis') return { p: this.fis, ev: this.fisRobot.p, yon: V(0, 0, 1) };
    const b = this.motor.acik.find((x) => x.nesne === id); if (id.startsWith('d:g13-') && b?.tur === 'cek' && /^(pabuc|bara)/.test(b.hedef)) { const k = id.slice(6), P = this.pabuc[k], T = this.g[k]; return { p: P, ev: P.p.clone(), yon: /^bara/.test(b.hedef) ? this.SAP[k].c : T.uc.d.clone() }; } return super.cekilen(id);
  }
  disli(id) { if (id === 'onkuyruk') return { k: this.onbagK || 0, boy: 105, yaz: (k) => { this.onbagK = k; this.onbagP.m.sik(k); } }; if (id === 'pensesap') return { k: this.penK || 0, boy: 120, yaz: (k) => { this.penK = k; this.pense.m.cene(1 - k); this.pabuc.arti.m.sik(k); } }; return null; }
  cekYonu(id) { if (id === 'onkuyruk') { const u = this.onbagP.uc('kuyruk'); return { p: u.konum, yon: u.yon }; } if (id === 'pensesap') return { p: this.tutma('pensesap'), yon: V(-1, 0, 0).applyQuaternion(this.pense.q) }; const b = this.motor.acik.find((x) => x.nesne === id); if (b?.tur === 'cek' && /^(uz|on2|d):/.test(id)) { const T = this.telOf(id); return { p: T.uc.p, yon: V(0, 0.55, 1).normalize() }; } return null; }
  donen(id) { if (!id.startsWith('bur:')) return super.donen(id); const t = id.slice(4), c = this.burgu[t].localToWorld(V(0, 0, 3.5)); return { orta: c, tut: c.clone(), hedef: Math.PI * 3, yon: 1 }; }
  donenYaz(id, a) { if (id.startsWith('bur:')) this.burK = Math.min(1, Math.max(0, a / (Math.PI * 3))); else super.donenYaz(id, a); }
  agac(id) { const [k, t] = id.split(':'); return { kapak: () => this.kapak[t]?.grup, onbag: () => this.onbagP.grup, onkuyruk: () => this.onbagP.grup, pabuc: () => this.pabuc[t].grup, pensesap: () => this.pense.oynar.kol, pul: () => this.takA.oynar[this.pul[t].n], etiket: () => this.etiketP.grup, bur: () => this.burgu[t] }[k]?.() || null; }
  /** Pabuçlu telde "uç" pabucun deliğidir */
  pabuclu(id) { return id.startsWith('d:g13-') && !!this.S.pabuc[id.slice(6)]; }
  tutma(id) {
    const [k, t] = id.split(':'), ort = (l) => { const h = V(); for (const T of l) h.add(T.uc.p); return h.multiplyScalar(1 / l.length); };
    if (k === 'kapak') return this.kapak[t].grup.localToWorld(V(0, 0, 3)); if (id === 'dortlu') return ort(YALITILAN.map((x) => this.on[x])); if (id === 'onbag') return this.onbagP.grup.position.clone(); if (id === 'onkuyruk') return this.onbagP.uc('kuyruk').konum; if (id === 'ondemet') return ort(GUC.map((x) => this.on[x])); if (id === 'gdemet') return ort(Object.values(this.g)); if (id === 'sindemet') return ort(['gnd', 'vcc', 'in1', 'in2', 'en'].map((x) => this.sin[x]));
    if (k === 'pabuc') return this.pabuc[t].grup.localToWorld(V(0, 4, 14)); if (id === 'pensesap') return this.pense.oynar.kol.localToWorld(V(3, 78, 0)); if (k === 'pul') return this.pul[t].p.clone(); if (id === 'etiket') return this.etiketP.grup.localToWorld(V(12, 0, 0)); if (k === 'bur') return this.donen(id).tut; if (id === 'alet:anahtar8') return this.alet.anahtar8.grup.localToWorld(V(0, 0, 78));
    if (k === 'uz2') { const T = this.uz2[t]; return T.uc.p.clone(); } if (k === 'd' && t.startsWith('cift-')) { const r = t.slice(5); return ort([this.on[r], this.tel[r]]); } if (k === 'on2') return this.on[t].x[15].clone();
    if (k === 'd') { const ck = this.cekilen(id), T = this.telOf(id), g = t.startsWith('g13-') ? t.slice(4) : null; if (ck) return ck.p.grup.localToWorld(V(0, 3, 14)); if (g && this.motor.adim?.id === 'dene-son') return T.x[13].clone(); if (g && this.pabuclu(id)) return this.pabuc[g].grup.localToWorld(V(0, 3, 14)); if (g && !this.S.cek2?.eksi && this.S.a['g13-' + g]) return T.x[15].clone(); return T.uc.p.clone().addScaledVector(T.uc.d, g ? -3 : 7); }
    return super.tutma(id);
  }
  ucu(id) { const [k, t] = id.split(':'); if (k === 'kapak') return this.kapak[t].uc('agiz').konum; if (k === 'pabuc') return this.pabuc[t].uc('tel').konum; if (this.pabuclu(id)) return this.pabuc[id.slice(6)].grup.position.clone(); if (k === 'pul') return this.pul[t].p.clone(); if (id === 'etiket') return this.etiketP.grup.position.clone(); if (['onbag', 'dortlu', 'ondemet', 'gdemet', 'sindemet'].includes(id)) return this.tutma(id); if (id === 'arkafis') return this.fis.grup.position.clone(); if (k === 'd' || k === 'uz2') { const T = this.telOf(id); return (t.startsWith('cift-') ? this.tutma(id) : T.uc.p.clone()).addScaledVector(T.uc.d, this.pay(id)); } return null; }
  /** Telin uç noktasından iş gören uca uzaklık */
  pay(id) { const t = id.split(':')[1]; return id.startsWith('uz2') ? 8 : t.startsWith('cift-') ? 7 : t.startsWith('g13-') ? this.telOf(id).soyuk : this.sB ? 13.2 : this.boyA(t); }
  tasi(id, konum, yon) {
    const [k, t] = id.split(':'), el = (P, p, q) => { this.tasinan = P; P.tau = 0.045; P.git(p, q); }, tut = (T, p, d) => { T.sakin = true; T.hedefEl = { p, d: d.clone() }; };
    if (k === 'kapak') { const P = this.kapak[t], e = P.durus('agiz', konum, yon, YUKARI, YUKARI); return el(P, e.p, e.q); } if (id === 'onbag') return el(this.onbagP, konum, this.onF.q.clone()); if (id === 'etiket') { const g = this.sahne.kam.position; return el(this.etiketP, konum.clone().lerp(g, Math.min(0.35, 0.35 * konum.distanceTo(this.etiketYeri()) / 40)), null); /* kartın önünden geçer, altına girmez */ }
    if (k === 'pabuc') { const P = this.pabuc[t], e = P.durus('tel', konum, this.BAS.d.clone().negate(), this.BAS.up, YUKARI); return el(P, e.p, e.q); } if (k === 'pul') { this.tasinan = 'pul'; this.pul[t].hp.copy(konum); return; }
    if (id === 'dortlu') { this.demet2 = YALITILAN.map((x) => this.on[x]); const uz = Math.min(1, Math.abs(konum.x + 104) / 90), kalk = 16 * Math.sin(uz * Math.PI); /* geniş bir kıvrımla, tezgâhın üstünden döner */ this.demet2.forEach((T, i) => { T.Sh = Math.min(T.Sh, 24); T.boyT = 24 + Math.max(64, 1.18 * konum.distanceTo(this.onF.uc('tel:' + T.fisli).konum)); T.sarkma = 999; tut(T, konum.clone().add(V(0, (i % 2) * 2 - 1 + kalk, (i - 1.5) * 2.4)), V(-1, 0, 0)); }); return; }
    const l = id === 'ondemet' ? GUC.map((x) => this.on[x]) : id === 'gdemet' ? Object.values(this.g) : id === 'sindemet' ? ['gnd', 'vcc', 'in1', 'in2', 'en'].map((x) => this.sin[x]) : null;
    if (l) { this.demet2 = l; const n = V(yon.y, yon.z, yon.x), b = V().crossVectors(yon, n).normalize(); n.crossVectors(b, yon); const r = l === undefined ? 0 : id === 'gdemet' ? 3 : id === 'sindemet' ? 3.2 : 1.8; l.forEach((T, i) => { const a = i / l.length * Math.PI * 2; tut(T, konum.clone().addScaledVector(n, Math.cos(a) * r).addScaledVector(b, Math.sin(a) * r).addScaledVector(yon, id === 'sindemet' ? -8 : 0), yon); }); return; }
    if (k === 'd') {
      if (this.cekilen(id)) return; const T = this.telOf(id); if (t.startsWith('cift-')) { const r = t.slice(5), A = this.tel[r], p = konum.clone().addScaledVector(yon, -7); this.demet2 = [A, T]; tut(A, p.clone().add(V(-1.05, 0, 0)), yon); tut(T, p.add(V(1.05, 0, 0)), yon); return; }
      this.tasinan = T; if (this.pabuclu(id)) { const g = t.slice(4), bas = this.motor.acik[0]?.tur === 'yuva', d = bas ? this.BAS.d : this.SAP[g].c.clone().negate(), up = bas ? this.BAS.up : YUKARI; T.hUp = up.clone(); tut(T, konum.clone().addScaledVector(d, -22).addScaledVector(up, 3.15), d); return; }
      const p = konum.clone().addScaledVector(yon, -this.pay(id)); if (t === 'en' && !this.sB) p.z += -1.27; tut(T, p, yon); return;
    }
    if (k === 'uz2') { const T = this.uz2[t]; this.tasinan = T; tut(T, konum.clone().addScaledVector(yon, -8), yon); return; }
    super.tasi(id, konum, yon);
  }
  birak() { super.birak(); this.demet2 = null; for (const p of [this.onbagP, this.etiketP, ...Object.values(this.kapak), ...Object.values(this.pabuc)]) p.tau = 0.14; }
  // ---------------------------------------------------------------------------------------------- aletler
  aletUc(ad) { return ad === 'soyucu' ? 'yuva:12' : 'uc'; }
  aletYonu(ad) { if (ad !== 'anahtar8') return super.aletYonu(ad); return this.anahtarYon(this.anahtarSap()); }
  anahtarYon(sap) { const yan = V().crossVectors(YUKARI, sap).normalize(); return { yon: V().crossVectors(yan, sap).normalize(), yan }; }
  /** Arayüz kartına bakarken gri direk aletin önüne girer: alet direğin önüne, göze yakın durur */
  aletOran() { return this.sonKamera === K.ara ? 0.45 : 0.8; }
  aletPark(ad, hemen, kam) { if (ad !== 'anahtar8') return super.aletPark(ad, hemen, kam); const y = this.aletYonu(ad), P = this.alet[ad], d = P.durus('uc', this.ekranda(-0.42, 0.42, 0.88, kam).p, y.yon, y.yan); P.git(d.p, d.q, hemen); }
  /** 8 mm anahtarın sapı: iki yanındaki saplamalara çarpmayan yönde */
  anahtarSap() { return birim(-0.35, 0.12, 0.94); }
  cevirYaz(l, k) { if (l.h.id === 'somun:A2') { this.somunK = k; return; } super.cevirYaz(l, k); }
  cevirDurus(l, aci) { if (l.h.id !== 'somun:A2') return false; const p = this.alet.anahtar8, q = ((aci % 0.9) + 0.9) % 0.9, w = this.anahtarYon(this.anahtarSap().applyAxisAngle(YUKARI, 0.2 - q * 0.45)), d = p.durus('uc', this.somunYeri(), w.yon, w.yan); p.tau = 0.04; p.git(d.p, d.q); return true; }
  somunYeri() { return this.pul.somun.p.clone().add(V(0, 2.4, 0)); }
  // ---------------------------------------------------------------------------------------------- ölçü uçları
  bolge(h) { const p = h.split(':')[1]; return /^(on|sase)/.test(p) ? 'on' : p === 'prob' ? 'prob' : p; }
  kamBolge(k) { return k === K.olcBara || k === K.bara || k === K.baraY ? 'bara' : k === K.olcOn || k === K.sase ? 'on' : k === K.arkafis ? 'fis' : k === K.esp ? 'esp' : k === K.ara ? 'ara' : 'bts'; }
  dolu(h) { const l = Object.values(this.S?.a || {}); return l.includes(h) || (/^bts:[LR]_EN$/.test(h) && !!this.S?.a?.en) || Object.values(this.S?.b || {}).includes(h); }
  probHedef(h) {
    const [, p, u] = h.split(':'); if (p === 'prob' || p === 'fis' || (p === 'bts' && /^[MB][+-]$/.test(u))) return super.probHedef(h); if (p === 'on') { const c = this.onF.uc('tel:' + u); return c.konum.addScaledVector(c.yon, -1); }
    if (/^sase/.test(p)) { const b = this.sahne.yer[p === 'sase' ? 'sase1' : 'sase2']; return V((b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2); } if (p === 'bara') return this[u[0] === 'A' ? 'baraA' : 'baraY'].uclar['S' + u.slice(1)].tepe.clone().add(this[u[0] === 'A' ? 'baraA' : 'baraY'].p);
    const c = p === 'bts' ? this.btsUc(u) : p === 'ara' ? this.araUc(u) : this.espUc(u); return c.konum.addScaledVector(c.yon, this.dolu(`${p}:${u}`) || p === 'esp' ? -14.2 : -8.2);
  }
  probYonu(r) {
    const S = this.S?.prob || {}, hd = this.tasinan === this.prob[r] ? (this.motor.acik[0]?.nesne === 'prob:' + r ? this.motor.acik[0].hedef : '') : (!this.havada[r] && S[r]) || '', o = r === 'kirmizi' ? 'siyah' : 'kirmizi', od = S[o] || this.motor.kalan.find((x) => x.nesne === 'prob:' + o)?.hedef, e = this.ekranda(0, 0, 0.86); let sag = r === 'kirmizi' ? 1 : -1; if (hd && od && !/prob/.test(hd + od) && this.bolge(hd) === this.bolge(od)) { const f = this.probHedef(hd).sub(this.probHedef(od)).dot(e.r); if (Math.abs(f) > 0.8) sag = Math.sign(f); }
    const y = V().addScaledVector(e.f, 0.7).addScaledVector(e.t, 0.5).addScaledVector(e.r, -0.3 * sag); if (e.f.y > -0.35) y.copy(e.f).addScaledVector(e.t, 0.35).addScaledVector(e.r, -0.3 * sag); return y.normalize();
  }
  kirmiziSagda() { return true; }
  koseGorunum() {
    const id = this.motor.adim?.id; if (id === 'arti-bara' || id === 'eksi-bara') return { bak: V(0, 190, -86), konum: V(0, 330, -300), goster: [this.baraA, this.baraY, this.sahne.katman.katArka], baslik: 'Arkadan bakınca:', yazi: (id === 'arti-bara' ? 'A2' : 'Y2') + ' sağdan ikinci' };
    if (!this.kose) return null; const h = this.kose, p = this.probHedef(h), b = this.bolge(h), u = h.split(':')[2], ps = this.prob[this.uzakUc], baslik = this.uzakUc === 'kirmizi' ? 'Kırmızı uç' : 'Siyah uç';
    if (b === 'bara') return { bak: p.clone().add(V(0, -4, 0)), konum: p.clone().add(V(-26, 84, 88)), goster: [this.baraA, this.baraY, ps], baslik, yazi: `${u} saplamasında` }; if (b === 'esp' || b === 'ara') return { bak: p.clone().add(V(0, -4, 0)), konum: p.clone().add(b === 'esp' ? V(6, 62, 66) : V(-4, 62, -66)), goster: [this.esp, this.ara, this.sahne.katman.katOn, ps, ...Object.values(this.ucB)], baslik, yazi: `${u.replace(/\..*/, '')} pininde` };
    if (b === 'fis') return { bak: p.clone(), konum: p.clone().add(V(-70, -40, 84)), goster: [this.fis, ps], baslik, yazi: `arka fişte ${RENKLER[u]} telde` };
    if (b === 'on') return { bak: p.clone(), konum: p.clone().add(V(-60, -70, -60)), goster: [this.onM, ps], baslik, yazi: 'şase vidasında' }; return { bak: p.clone().add(V(0, 7, 0)), konum: p.clone().add(V(14, 58, 66)), goster: [this.bts, ps], sakla: [this.sahne.katman.katOn.grup, this.sahne.katman.katArka.grup, this.ara.grup, this.esp.grup, this.espK.grup, this.baraA.grup, this.baraY.grup, this.g.arti.grup, this.g.eksi.grup], baslik, yazi: /^[MB]/.test(u) ? `${u.replace('-', '−')} vidasında` : `${u} pininde` };
  }
  // ---------------------------------------------------------------------------------------------- hedefler
  hedefler(a) {
    const is = this.motor.acik[0], b = is.tur, S = this.S, l = [], id = this.tutulan || is.nesne, uclar = (p) => this.veri.uclar.filter((u) => u.parca === p);
    if (b === 'kapak') { for (const t of ALTI) if (!S.kapak[t]) { const T = this.on[t], g = T.uc.d.clone().negate(); l.push({ id: 'on:' + t, konum: T.uc.p.clone().addScaledVector(g, 11 - T.soyuk), nokta: T.uc.p.clone(), yon: g, yaklas: 15 }); } return l; }
    if (b === 'isit') { const n = this.kapak.siyah.grup.localToWorld(V(0, 0, 1)); return [{ id: 'on:siyah', nokta: n, konum: n.clone().addScaledVector(this.aletYonu('isitabancasi').yon, -17), yon: null, yaklas: 10 }]; }
    if (b === 'katla') return [{ id: 'katyeri', konum: V(-104, MASA + 18, 527), yon: V(-1, 0, 0), yaklas: 0, comert: true }]; if (b === 'onbag') return [{ id: 'bagyeri', konum: this.bagYerel.clone().applyQuaternion(this.onF.q).add(this.onF.p), yon: ASAGI.clone(), yaklas: 0, comert: true }];
    if (b === 'esle') { for (const t of GUC) if (!S.onek[t]) { const T = this.on[t]; l.push({ id: 'on:' + t, konum: T.uc.p.clone().add(V(1, 0.9, 0)), nokta: T.uc.p.clone().add(V(5, 0, 0)), yon: V(-1, 0, 0), yaklas: 9 }); } return l; }
    if (b === 'tak' && is.nesne === 'arkafis') return [{ id: 'arkamotor:soket', konum: this.fisRobot.p.clone(), yon: V(0, 0, -1), yaklas: 14, comert: true }];
    if (b === 'sik' && is.nesne === 'alet:anahtar8') return [{ id: 'somun:A2', konum: this.somunYeri(), yon: ASAGI.clone(), yaklas: 14, uc: 'A2' }];
    if (b === 'soy') { for (const k of ['arti', 'eksi']) if (!S.soyuk2[k]) { const T = this.g[k], u = T.uc; l.push({ id: 'd:g13-' + k, konum: u.p.clone().addScaledVector(u.d, -8), uzan: u.p.clone().addScaledVector(u.d, 5), yon: null, telYon: u.d.clone(), yaklas: 0, tel: k === 'arti' ? 'kirmizi' : 'siyah', boy: 8 }); } return l; }
    if (b === 'bagla') {
      const t = id.split(':')[1]; if (t.startsWith('cift-') || (t.startsWith('g13-') && !S.cek2?.eksi)) { for (const u of uclar('bts')) if (u.tur === 'vidali') l.push({ id: u.id, ...this.btsUc(u.anahtar), yaklas: 13, yazi: u.yazi, tasma: 6.5 }); return l; }
      if (t.startsWith('g13-')) { for (const u of uclar('bara')) { const P = u.anahtar[0] === 'A' ? this.baraA : this.baraY, q = P.uclar['S' + u.anahtar.slice(1)]; l.push({ id: u.id, konum: q.konum.clone().add(P.p), nokta: q.tepe.clone().add(P.p), yon: ASAGI.clone(), yaklas: 22, yazi: u.yazi, dar: false }); } return l; }
      if (!this.sB) { for (const u of uclar('bts')) if (u.tur !== 'vidali' && !(t === 'en' && u.anahtar[0] === 'L') && !this.dolu(u.id)) { const c = this.btsUc(u.anahtar); if (t === 'en' && u.anahtar !== 'R_EN' && u.anahtar[0] !== 'R') c.konum.z += 1.27; l.push({ id: u.id, ...c, kol: c.konum.clone().add(V(0, 9, 0)), im: c.konum.clone().addScaledVector(c.yon, -6), yaklas: 15, yazi: u.yazi, dar: true }); } return l; }
      for (const u of uclar(t.startsWith('in') ? 'esp' : 'ara')) { const ders1 = t.startsWith('in') && Object.values(S.uc).includes(u.id); if (this.dolu(u.id) || ders1) continue; const c = u.parca === 'esp' ? this.espUc(u.anahtar) : this.araUc(u.anahtar); l.push({ id: u.id, ...c, kol: c.konum.clone().addScaledVector(c.yon, -9.4), im: c.konum.clone().addScaledVector(c.yon, -6), yaklas: 15, yazi: u.yazi, dar: true }); } return l;
    }
    if (b === 'pabuc') { const u = this.g.arti.uc; return [{ id: 'd:g13-arti', konum: u.p.clone(), nokta: u.p.clone().addScaledVector(u.d, 4), yon: u.d.clone().negate(), yaklas: 16 }]; }
    if (b === 'yuva') { for (const r of ['sari', 'mavi', 'kirmizi']) { const n = this.pense.uc('agiz:' + r).konum; l.push({ id: 'agiz:' + r, nokta: n, konum: n.clone().addScaledVector(this.BAS.d, 14.2).addScaledVector(this.BAS.up, -3.15), yon: this.BAS.d.clone(), yaklas: 20 }); } return l; }
    if (b === 'pul') { const k = is.nesne.split(':')[1]; for (const [P, h, n] of [[this.baraA, 'A', 4], [this.baraY, 'Y', 5]]) for (let i = 1; i <= n; i++) { const q = P.uclar['S' + i], bizim = h === 'A' && i === 2; l.push({ id: `sap:${h}${i}`, konum: bizim ? this.yigA.clone().add(V(0, this.pulY[k], 0)) : q.tepe.clone().add(P.p), nokta: q.tepe.clone().add(P.p), yon: ASAGI.clone(), yaklas: 20 }); } return l; }
    if (b === 'etiket') return [{ id: 'd:is', konum: this.etiketYeri(), yon: ASAGI.clone(), yaklas: 9, comert: true }];
    if (b === 'olc') { const [, p, u] = is.hedef.split(':'); if (p === 'prob') return super.hedefler(a); const vida = /^[MB][+-]$/.test(u || ''), ad = p === 'on' ? ALTI.map((t) => 'on:' + t) : p === 'fis' ? ALTI.map((t) => 'fis:' + t) : /^sase/.test(p) ? ['sase', 'sase2'] : uclar(p).filter((x) => p !== 'bts' || (x.tur === 'vidali') === vida).map((x) => p + ':' + x.anahtar);
      for (const x of ad) { const h = 'olc:' + x, y = x.split(':')[1]; l.push({ id: h, konum: this.probHedef(h), yon: null, yaklas: 6, dar: !vida && p !== 'bara' && !/^sase/.test(p), yazi: y && p !== 'on' && p !== 'fis' ? y.replace(/\..*/, '').replace('-', '−') : null }); } return l; }
    return super.hedefler(a);
  }
  /** Ekrandaki adlar: yalnız sıradaki yer ve (yer varsa) komşuları */
  etiketle({ a, l, bek, ekle }) {
    const h = bek[0] || '', [p, u, w] = h.split(':'), kisa = (x) => x.replace(/\..*/, '').replace('-', '−'), vidalar = (hd) => { for (const v of ['M-', 'M+', 'B+', 'B-']) { const q = this.btsUc(v).konum; q.y -= 6.5; ekle(kisa(v), q, v === hd ? 'hedef' : '', 0, 8); } };
    if ((p === 'bts' || p === 'vida') && /^[MB]/.test(u)) { if (this.motor.acik[0]?.tur === 'cek') ekle(kisa(u), this.btsUc(u).konum.add(V(0, 4, -8)), 'hedef', 0, -34); else vidalar(u); } else if (p === 'bts' && l?.tur !== 'cek') { const c = this.btsUc(u).konum; ekle(u === 'R_EN' ? 'R_EN + L_EN' : u, c.add(V(0, 1, 0)), 'hedef', /^(VCC|GND)$/.test(u) ? 62 : /PWM$/.test(u) ? -66 : -92, u === 'R_EN' ? 8 : /^(GND|LPWM)$/.test(u) ? -8 : 8); } /* pinin yanında: öndeki sıranın üstüne binmesin */
    if (p === 'bara') ekle(u, this.probHedef('olc:bara:' + u), 'hedef', 0, -34); if (p === 'sap' || p === 'somun') ekle(u, this.probHedef('olc:bara:' + u), 'hedef', 0, -40); if (p === 'esp' || p === 'ara') { const c = p === 'esp' ? this.espUc(u) : this.araUc(u); ekle(kisa(u), c.konum, 'hedef', 0, p === 'ara' ? 74 : 40); }
    if (p === 'agiz') ekle('SARI', this.pense.uc('agiz:sari').konum, 'hedef', -54, 0);
    if (p === 'olc') { const q = u === 'prob' ? null : this.probHedef(h); if (u === 'bts' && /^[MB][+-]$/.test(w)) vidalar(w); else if (u === 'on' || u === 'fis') ekle(RENKLER[w], q, 'hedef', -58, 0); else if (/^sase/.test(u)) ekle('şase vidası', q, 'hedef', 0, 40); else if (q) ekle(kisa(w), q, 'hedef', 0, u === 'bara' ? -34 : 42); }
    if (l?.faz === 'tasi' && l.h && !bek.includes(l.h.id) && l.h.yazi && l.h.d < 40) ekle(l.h.yazi, l.h.nokta || l.h.konum, '', 0, 40);
    if (a.id === 'aku-uzak') { ekle('AKÜ TARAFI', this.xtA.grup.position, '', 40, -44); if (l) ekle('ROBOT TARAFI', this.xtR.grup.position, '', -60, 46); } if (a.id === 'etiketle') ekle('Akım teli (IS)', V(6, 100, 116), 'kucuk', 0, -46);
  }
}
const _a = V(), _b = V(), _u = V();
