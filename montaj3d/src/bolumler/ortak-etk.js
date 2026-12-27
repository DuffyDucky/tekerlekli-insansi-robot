// Yeni bölümlerin ortak hareketleri: iş tanımı (kaliplar.js) ne diyorsa onu oynatır, bölüme özel yer ve duruşları dünyadan (ortak-dunya.js) alır.
// Fazlar: tasi, dokun, cevir (../etkilesim.js) + kay (ağzına getirince tek eksende sür), it (iki yöne it, sayı tutunca biter), cek. Aynı hareketin sonrakileri (is.hizli) kendi tamamlanır: l.oto.
import * as THREE from 'three';
import { V } from '../yardim.js';
import { nesneOf } from '../makine.js';
import { donme } from '../cevirme.js';
import { ara } from '../dunya-temel.js';
import { cal } from '../ses.js';
import { Etkilesim } from '../etkilesim.js';

const der = Math.PI / 180, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = (t) => t * t * (3 - 2 * t), X = V(1, 0, 0), Qe = (e, a) => new THREE.Quaternion().setFromAxisAngle(e, a);
const YERINDE = ['it', 'cek', 'tikla'];
/** İtme: imleç bu kadar px gidince başlangıç kaçıklığı kapanır */
const IT_PX = 80;
/** İtme, tam yerin çevresinde ağırlaşır: ham (elin istediği mm) → parçanın mm'si. Baştaki kaçıklığın %30'u kadar iki yanda parça yerinde sayılır, normal hızda da tutunur */
const IT_YAKA = 0.3, itIc = (is) => 0.8 * is.pay / (IT_YAKA * Math.abs(is.bas)), itMm = (h, is) => { const y = IT_YAKA * Math.abs(is.bas); return Math.abs(h) <= y ? h * itIc(is) : h - Math.sign(h) * y * (1 - itIc(is)); }, itHam = (m, is) => { const y = IT_YAKA * Math.abs(is.bas), i = itIc(is); return Math.abs(m) <= y * i ? m / i : m + Math.sign(m) * y * (1 - i); };
/** Sürerken elin gideceği en kısa ve en uzun yol (px); metre çekilen boy kadar gider */
const KAY_AZ = 120, KAY_COK = 300;
export class OrtakEtk extends Etkilesim {
  get UZAK() { return this.dunya.UZAK; } get YAKALA() { return this.dunya.YAKALA; } get BOS() { return this.B.BOS || {}; }
  enAlt() { return this.dunya.zeminY + 6; }
  secimli(l) { return l.H.length > 1; }
  hedefler(n) { return this.B.hedefler(n, this.S); }
  nesneAdi(id) { return this.dunya.adi(id, this.S); }
  dunyaNesnesi() { const r = this.isin(); let en = 1e9, bul = null; for (const o of Object.values(this.dunya.n)) { if (!o.g.visible) continue; const h = r.intersectObject(o.g, true).find((q) => q.object.visible); if (h && h.distance < en) { en = h.distance; bul = this.nesneAdi(o.id); } } return bul; }
  merkez(l) { return l.faz === 'cevir' ? l.bas : this.dunya.tutId(l); }
  tersSoz(l) { return l.ters ? 'Ters yön: bu sıkar. Ok yönünde çevir, saat yönünün tersine.' : l.is.tip === 'kilit' ? 'Ters yön: somun bu yöne dönmez. Ok yönünde çevir.' : 'Ters yön: bu gevşetir. Ok yönünde çevir.'; }
  tutKural(n, S, o, D, soyle) {
    const bu = nesneOf(o, S) === n; if (bu && o.el === 'incele') return this.incele(o);
    if (!bu && this.B.tiklanir?.(n)) { const r = this.montaj.kontrol(n, 'tak'); return r.sonuc === 'oldu' ? this.dogrudan(r.is, n) : soyle(r.soz); }
    if (bu && (YERINDE.includes(o.el) || D.yerinde?.(o, S))) { const r = this.montaj.kontrol(n, o.hedef); return r.sonuc === 'oldu' ? this.dogrudan(o, n) : soyle(r.soz); }
    if (!bu && this.B.geriCek?.(n, S)) { const r = this.montaj.kontrol(n, 'cek'); return r.sonuc === 'oldu' ? this.dogrudan(r.is, n) : soyle(r.soz); }   // yolu kapatan parça, sırası gelmese de geri çekilir
    const t = this.B.takiliSoz(n, S); if (t) return soyle(t); return this.tasi(n);
  }
  tasi(n) {
    const D = this.dunya, id = D.somut(n), m = D.tut(n), e = this.ekran(m), o = D.n[id]; D.elde = id;
    return this.basla({ faz: 'tasi', nesne: n, id, H: this.hedefler(n), m0: m, fark: { x: e.x - this.p.x, y: e.y - this.p.y }, der0: this.derinlik(m), p0: o.p.clone(), q0: o.q.clone(), red: null });
  }
  /** İşi yerinde başlat: it, çek, tıkla, yerindeki somunu çevir */
  dogrudan(is, n) {
    const D = this.dunya, l = { nesne: n, is, hedef: is.hedef, id: D.somut(n) };
    if (is.el === 'tikla') { this.basla({ ...l, faz: 'tikla' }); this.tamam(this.el); return true; }
    if (is.el === 'it') return this.basla({ ...l, faz: 'it', m0: D.itAl(is), mm: D.itAl(is), a: D.tut(n), yon: D.itYon(is), dur: 0 });
    if (is.el === 'cek') { const c = D.cekYol(is, l.id), a = D.tut(n); return this.basla({ ...l, faz: 'cek', yon: c.yon, sonMm: c.son, dayan: c.dayan, pay: c.dayan ? 1 : this.cekPay(a, c), a, mm: 0, p0: D.n[l.id].p.clone(), q0: D.n[l.id].q.clone() }); }
    if (is.el === 'cevir') { D.elde = l.id; this.basla(l); this.cevirBasla(l, is, is.hedef); return true; } return false;
  }
  // ---- inceleme
  incele(is) { const D = this.dunya, id = D.somut(nesneOf(is, this.S)), o = D.n[id], y = D.inceleBas(is.bak), orta = this.nokta(this.sahne.w * 0.47, this.sahne.h * 0.42, y.uzak), ayni = this.sonIncele?.id === id ? this.sonIncele.q : null, q = ayni?.clone() || this.kam.quaternion.clone().multiply(Qe(V(1, 0, 0), y.egim)).multiply(Qe(V(0, 1, 0), y.don)); D.elde = id; return this.basla({ faz: 'incele', nesne: nesneOf(is, this.S), id, is, orta, q, k: 0, gir: 0, p0: o.p.clone(), q0: o.q.clone() }); }
  inceleYon(bak) { return this.dunya.inceleBas(bak).yon; }
  // ---- hedefe varınca
  somutla(l, h) { const D = this.dunya, g = D.hedefNesne(l.nesne, h, this.S); if (g && g !== l.id) { D.takas(l.id, g); D.elde = l.id = g; D.kur(this.S); } }
  vardiEk(l, r, h) {
    if (r.is.el !== 'kaydir') return false; const D = this.dunya, y = D.kayYol(r.is, h, l.id), oto = !!r.is.hizli?.(this.S); cal('klik');
    Object.assign(l, { faz: 'kay', y, a: y.a.p.clone(), yon: y.yon || y.b.p.clone().sub(y.a.p).normalize(), boy: y.boy || y.a.p.distanceTo(y.b.p), k: 0, kB: 0, s1: { ...this.p }, gir: 0, d0: { p: D.n[l.id].p.clone(), q: D.n[l.id].q.clone() }, oto, buldu: oto ? 1 : 0 }); this.kayPay(l); this.ilerledi?.(); return true;
  }
  /** İmlecin önünde, y yönünde kalan ekran (px) */
  onEkran(y) { const kenar = (p, v, w) => (Math.abs(v) < 1e-3 ? 1e9 : v > 0 ? (w - 24 - p) / v : (24 - p) / v); return Math.min(kenar(this.p.x, y.x, this.sahne.w), kenar(this.p.y, y.y, this.sahne.h)); }
  /** Çekmenin yolu ekrandan taşıyorsa el o oranda az çeker (1: parça eli birebir izler) */
  cekPay(a, c) { const y = this.yonPx(a, c.yon); return Math.min(1, Math.max(24, this.onEkran(y)) / (c.son * Math.max(0.12, y.px) + 2)); }
  /** Kalan yol için elin çekeceği px: parça uzunsa kısalır, imlecin önündeki ekrana her zaman sığar */
  kayPay(l) {
    const y = this.yonPx(l.a, l.yon), d = y.px * l.boy, yer = this.onEkran(y);
    l.cekPx = Math.max(60, Math.min(l.is.olc ? Math.max(KAY_AZ, d) : sik(d, KAY_AZ, KAY_COK), yer / Math.max(0.05, 1 - l.kB))); l.s1 = { ...this.p };
  }
  /** Sürme: k 0 ağızda, 1 yerinde */
  faz_kay(l, dt) {
    const D = this.dunya; l.gir = Math.min(1, l.gir + dt * (l.oto ? 3.2 : 5)); if (l.oto) { if (l.gir >= 1) l.k = Math.min(1, l.k + dt / sik(l.boy / 330, 0.35, 0.8)); } else if (l.gir < 1) l.s1 = { ...this.p }; else { const y = this.yonPx(l.a, l.yon), s = (this.p.x - l.s1.x) * y.x + (this.p.y - l.s1.y) * y.y; l.k = sik(l.kB + s / l.cekPx); if (l.k > 0.965) l.k = 1; }   // halka dolu görünüyorsa iş biter
    const adim = Math.floor(l.k * l.boy / 14); if (adim !== l.sA) { if (l.sA !== undefined && adim > l.sA) cal(l.is.olc ? 'tik' : 'kay'); l.sA = adim; }
    D.kayKoy(l, l.k, yum(l.gir)); if (l.k >= 1 && l.gir >= 1) { cal(l.is.olc ? 'klik' : 'otur'); this.tamam(l); }
  }
  faz_it(l, dt) {
    const D = this.dunya, y = this.yonPx(l.a, l.yon), s = (this.p.x - l.s0.x) * y.x + (this.p.y - l.s0.y) * y.y, bas = Math.abs(l.is.bas); l.ham = sik(itHam(l.m0, l.is) + s * bas / IT_PX, -bas * 2, bas * 2); l.mm = itMm(l.ham, l.is); const t = Math.abs(l.mm) <= l.is.pay; D.itKoy(l.is, l.mm); l.k = 1 - Math.min(1, Math.abs(l.mm) / bas);
    const a = Math.round(l.mm / bas * 14); if (a !== l.sA) { if (l.sA !== undefined) cal('kay'); l.sA = a; } l.dur = t && l.yol > 6 ? l.dur + dt : 0; if (l.dur > 0.12) { D.itBirak(l.is); cal('otur'); this.tamam(l); }
  }
  faz_cek(l) {
    const D = this.dunya, y = this.yonPx(l.a, l.yon), s = (this.p.x - l.s0.x) * y.x + (this.p.y - l.s0.y) * y.y;
    if (l.dayan) { const u = Math.hypot(this.p.x - l.s0.x, this.p.y - l.s0.y); l.k = sik(u / 90); if (u > 30 && !l.ses) { l.ses = 1; cal('gergin'); } if (u > 90) { cal('dayandi'); D.sars(l.id, l.yon, 5, 0.2); this.tamam(l); } return; }
    l.mm = Math.max(0, s / (Math.max(0.12, y.px) * l.pay)); l.k = sik(l.mm / l.sonMm); if (!D.cekKoy?.(l)) D.koy(l.id, { p: l.p0.clone().addScaledVector(l.yon, Math.min(l.mm, l.sonMm)), q: l.q0 }); if (l.mm > l.sonMm) { cal('ayril'); this.tamam(l); }
  }
  // ---- daire: vida, kilit (T-somun), alyan, toplu (alyan sıradakine kendi atlar)
  cevirBasla(l, is, h) {
    const D = this.dunya, tp = is.tip === 'toplu' ? D.toplu(is, this.S) : null, y = !tp && is.arac !== 'alyan' && D.vidaYuz(h, l.id), c = tp ? tp[0] : y ? { bas: y.p.clone(), d: y.d.clone() } : D.uc(h), m = is.tip === 'toplu' ? D.topluMerkez(tp) : null, bize = m && this.kam.position.clone().sub(m).normalize(), oto = !!is.hizli?.(this.S); D.serbest.add(l.id); for (const id of D.donen(is, this.S)) D.serbest.add(id);
    Object.assign(l, { faz: 'cevir', is, hedef: h, P: { ...D.vidaYol(is), tur: is.tur }, k: 0, /* gevşetme: el ve alyan saat yönünün tersine */ ters: !!is.ters, arac: is.arac === 'alyan', elA: 0, aci: null, gir: 0, yanlis: 0, tersT: 0, sesA: 0, uc: c, tp, bas: (m || c.bas).clone(), d: (m ? bize : c.d).clone(), /* toplu: vidalar ayrı yönlere bakar, el her birine başından bakar: hep saat yönü */ d0: { p: D.n[l.id].p.clone(), q: D.n[l.id].q.clone() }, oto, buldu: oto ? 1 : 0 }); cal('klik'); this.ilerledi?.();
  }
  cevirDon(l, f) { if (!l.oto) super.cevirDon(l, f); }
  faz_cevir(l, dt) { if (l.oto && l.gir >= 1) { l.k = Math.min(1, l.k + dt / 0.5); l.sesA += dt; if (l.sesA > 0.09) { l.sesA = 0; cal('tik'); } } super.faz_cevir(l, dt); }
  cevirPoz(l, dt) {
    const D = this.dunya, is = l.is, P = l.P; l.gir = Math.min(1, l.gir + dt * 4.5); const koy = (d) => D.koy(l.id, l.gir < 1 ? ara(l.d0, d, yum(l.gir)) : d);
    if (is.tip === 'kilit') { koy(D.vidaDurus(l.hedef, 0, l.id)); D.kilit(l.id, l.k); return; }
    if (is.tip === 'vida') { const d = D.vidaDurus(l.hedef, P.d0 + (P.d1 - P.d0) * l.k, l.id); d.q.multiply(Qe(X, donme(P, l.k, false))); koy(d); return; }
    const alyan = (c, w) => { const y = c.yay, psi = l.ters ? (y ? y[0] + (w % y[1]) : 90 + w) : y ? y[0] + y[1] - (w % y[1]) : 90 - w; return D.alyanDurus(l.id, c.bas, c.d, psi, { uzun: c.uzun, yuva: c.yuva, kalk: 0, u: c.u, v: c.v }); };
    if (is.tip === 'toplu') { // her vida: önce oraya geç, sonra çevir
      const n = l.tp.length, t = Math.min(n - 1e-6, l.k * n), i = Math.floor(t), f = t - i, c = l.tp[i], g = Math.min(1, f / 0.38), w = Math.max(0, f - 0.3) / 0.7; l.sira = l.k >= 1 ? n : i; D.topluKare(is, i, w, l.tp); const poz = (c, w) => (l.arac ? alyan(c, w * 100) : D.vidaDurus(c.h, P.d0 + (P.d1 - P.d0) * w, l.id, c)); let d = poz(c, w); if (g < 1 && i > 0) { d = ara(poz(l.tp[i - 1], 1), d, yum(g)); d.p.addScaledVector(c.d || c.yuz.d, Math.sin(g * Math.PI) * 26); } else if (!l.arac) d.q.multiply(Qe(X, donme(P, w, false))); koy(d); return; }
    const w = l.elA / der; D.vidaKare(is, l.k); koy(alyan(l.uc, w));
  }
  /** Somun dönmeden bırakılıp başka yere gidildi: kanalda uzunlamasına kalır (tuzak, "çek, dene" yakalar) */
  bas() {
    const b = this.bekleyen; if (b && !this.kilit) { const e = this.ekran(this.merkez(b)), u = Math.hypot(e.x - this.p.x, e.y - this.p.y);
      if (b.faz === 'kay') { this.bekleyen = null; if (Math.min(u, Math.hypot(this.p.x - b.sonP.x, this.p.y - b.sonP.y)) < 220) { this.el = b; b.kB = b.k; this.kayPay(b); b.son = { ...this.p }; cal('tut'); return true; } this.bosalt(); }
      else if (b.faz === 'cevir' && b.is.tip === 'kilit' && b.is.duzOlur && u > 110) { this.bekleyen = null; this.dunya.kilit(b.id, 0); this.montaj.dene(b.nesne, b.hedef, { duz: true }); this.bosalt(); this.ilerledi?.(); } }
    return super.bas();
  }
  /** Erken bırakıldıysa parça havada kalmaz: rayın ağzına oturur, orada bekler */
  guncelle(dt) { const b = this.bekleyen; if (!this.el && b?.faz === 'kay') { if (b.gir < 1) { b.gir = Math.min(1, b.gir + dt * 5); this.dunya.kayKoy(b, b.k, yum(b.gir)); } return; } super.guncelle(dt); }
  tamam(l, ek) { l.onceki = this.oneri()?.is.id; super.tamam(l, ek); }
  /** Bitmemiş hareket var mı: elde ya da yarıda bekleyen parça, açıda bırakılan parça, tam yerine gelmeden bırakılan itme. "Geri al" önce bunu bırakır, bitmiş işe dokunmaz */
  yarimBirak() { const D = this.dunya, v = !!(this.el || this.bekleyen || D.acik || Object.keys(D.itMm).length); if (v) { D.itMm = {}; D.canli = {}; } return v; }
  birakEk(l, zorla) {
    if (l.faz === 'cek' && !l.dayan && l.k > 0.35 && !zorla) { this.bosalt(); this.arayuz.mesaj('Az kaldı. Yeniden tut, bırakmadan sonuna kadar çek.', 'ret', 3500); return true; }
    if (l.faz === 'kay') { this.bekleyen = l; l.sonP = { ...this.p }; if (!zorla) this.arayuz.mesaj(l.is.olc ? 'Basılı tut, metreyi öbür uca kadar çek.' : 'Basılı tut ve ok yönünde sonuna kadar sür.', '', 3200); return true; }
    if (l.faz === 'it') { if (Math.abs(l.mm) <= l.is.pay * 1.7 && l.yol > 6) { this.dunya.itBirak(l.is); cal('otur'); this.tamam(l); return true; } this.dunya.itSakla(l.is, l.mm); this.bosalt(true); if (!zorla) this.arayuz.mesaj('Basılı tut ve yavaşça it. Sayı tutunca kendi oturur.', '', 3500); return true; }
    return false;
  }
  /** Ok tuşu sürerken, iterken, çekerken eksen boyunca ilerletir: eğik eksende tek ok yeter, ekran kenarı durdurmaz */
  okla(ok) { const l = this.el; if (!l || !['kay', 'cek', 'it'].includes(l.faz)) return false; const y = this.yonPx(l.a, l.yon), d = ok[0] * y.x + ok[1] * y.y, s = Math.abs(d) < 0.2 ? 0 : (l.faz === 'it' ? 5 : 14) * Math.sign(d); this.p = { x: this.p.x + y.x * s, y: this.p.y + y.y * s }; return true; }
  // ---- "Bana göster", klavye ve sınamanın izlediği yol
  yol(p, dt = 1 / 30) {
    const l = this.el || this.bekleyen; if (!l) return super.yol(p, dt); if (l.buldu && l.oto) return p;
    if (l.faz === 'kay') { if (l.gir < 1) return p; const y = this.yonPx(l.a, l.yon), v = Math.max(170, l.cekPx * 0.8); return { x: p.x + y.x * v * dt, y: p.y + y.y * v * dt }; }
    if (l.faz === 'it') { const y = this.yonPx(l.a, l.yon), s = -(l.ham ?? itHam(l.mm, l.is)) / Math.abs(l.is.bas) * IT_PX, v = sik(s * 3.2, -130, 130) + Math.sign(s) * 6; if (Math.abs(s) < 1.2) return { x: p.x + (l.yol < 8 ? 0.5 : 0), y: p.y }; return { x: p.x + y.x * v * dt, y: p.y + y.y * v * dt }; }
    if (l.faz === 'cek') { const y = this.yonPx(l.a, l.yon); return { x: p.x + y.x * 260 * dt, y: p.y + y.y * 260 * dt }; }
    return super.yol(p, dt);
  }
}
