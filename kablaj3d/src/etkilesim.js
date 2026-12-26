// Etkileşim: fare (ve onu taklit eden sanal imleç: klavye, "Göster", sınama) → tutma, sürükleme, çekilme, oturma, çevirme, soyma, çekme, bekletme.
// Karar vermez: her denemeyi motor.kontrol / motor.dene ile sorar.
import * as THREE from 'three';
import { V, } from './yardim.js';
import { donus, MASA, SATIR, UC_X } from './dunya.js';
import { TEL_RENK, nesneAdi, buyukHarf } from './adlar.js';
import { olc, yanlisSoz } from './devre.js';
import { KADRAN } from './modeller/multimetre.js';
import { cal, sur } from './ses.js';

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const YUMUSAK = (t) => t * t * (3 - 2 * t);
/** Söz alete göre: 8 mm anahtar da ayarlı anahtar da somunla çalışır */
const SOMUNCU = (id) => /^alet:anahtar/.test(id);
export class Etkilesim {
  constructor(o) {
    Object.assign(this, o); this.p = { x: innerWidth / 2, y: innerHeight / 2 }; this.el = null; this.bekleyen = null; this.kilit = false; this.sanal = false; this.kam = this.sahne.kam; this.ray = new THREE.Raycaster(); this.secili = -1; this.hiz = 1; this.uzerinde = null;
    const t = this.sahne.tuval, k = (e) => { if (!this.sanal && !(this.klavye && this.el)) this.p = { x: e.clientX, y: e.clientY }; };
    t.addEventListener('contextmenu', (e) => e.preventDefault());
    t.addEventListener('pointerdown', (e) => { if (this.sanal) return; try { t.setPointerCapture(e.pointerId); } catch {} k(e); this.klavye = false; this.arayuz.dokunuldu(); if (e.button === 0) { if (!this.bas()) { this.yorunge = this.motor.adim ? 'bos' : 'cevir'; /* boşa basan sol tuş kamerayı oynatmaz: iş gözden kaçmasın */ this.bosBas = { x: e.clientX, y: e.clientY, b: this.kilit || !this.motor.adim ? null : this.dunya.adBul(this.isin()) }; } } else this.yorunge = e.button === 1 || e.shiftKey ? 'kaydir' : 'cevir'; this.son = { ...this.p }; if (e.button === 1) e.preventDefault(); });
    t.addEventListener('pointermove', (e) => { if (this.klavye && this.el && Math.hypot(e.movementX, e.movementY) < 4) return; /* klavyeyle tutarken farenin titremesi elden düşürmesin */ const a = this.son; if (!this.sanal) this.klavye = false; if (this.el && !this.sanal && e.buttons === 0) { k(e); this.birak(); return; } /* bırakma olayı kaçmışsa nesne elde kalmaz */ k(e); if (!this.sanal && this.el && (this.el.faz === 'cevir' || this.el.faz === 'kadran' || this.el.faz === 'ayar')) this['faz_' + this.el.faz](this.el, 0); /* dönüş her fare olayında toplanır: düşük kare hızında da açı kaybolmaz */ if (this.yorunge && this.yorunge !== 'bos' && a) { this.kamera[this.yorunge](e.clientX - a.x, e.clientY - a.y); this.son = { x: e.clientX, y: e.clientY }; } });
    const up = (e) => { if (this.sanal) return; k(e); if (this.yorunge) { this.yorunge = null; this.bosTut(e); } else if (this.el) this.birak(); }; t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    const odak = () => { this.yorunge = null; if (this.el && !this.sanal) this.elBosalt(); }; addEventListener('blur', odak); document.addEventListener('visibilitychange', () => { if (document.hidden && !window.__sinama?.arkaPlan) odak(); });
    t.addEventListener('wheel', (e) => { e.preventDefault(); if (this.sanal) return; if (this.el?.faz === 'ayar') this.ayarDondur(Math.sign(e.deltaY) * 0.06); else if (this.bekleyen?.faz === 'cevir' || this.el?.faz === 'cevir') this.dondur(Math.sign(e.deltaY) * 0.5); else this.kamera.yaklas(e.deltaY); }, { passive: false });
  }
  /** Odak gidince: elde ne varsa yerine döner */
  elBosalt() { const l = this.el; if (!l) return; this.el = null; sur('cizirti', false); sur('hava', false); this.olcBitir(l); if (l.faz === 'cevir' || l.faz === 'soy' || l.faz === 'ayar') { this.bekleyen = l; return; } this.dunya.birak(); if (l.faz === 'incele') { l.px = l.py = undefined; this.sonIncele = l; return; } if (l.faz !== 'gez') this.dunya.kur(this.motor.durum()); }
  /** Tutulmayan yere basıldı: sessiz kalma, neyin gerektiğini söyle */
  bosTut(e) { const q = this.bosBas; this.bosBas = null; if (!q || this.el || !this.motor.adim) return; if (this.arayuz.bekler) { this.arayuz.devamVurgula(); cal('birak'); return; } if (this.kilit) return; if (this.dunya.oturuyor) { this.arayuz.mesaj('Bir saniye, yerine oturuyor.', 'ret', 1500); return; }
    const oynadi = Math.hypot(e.clientX - q.x, e.clientY - q.y) > 6, b = q.b, id = this.asil(); if (!id) return; const ad = nesneAdi(id, this.dunya.S?.yer.motor === 'robot'), m = this.ekran(this.dunya.tutma(id)), yakin = Math.hypot(m.x - q.x, m.y - q.y) < 120;
    this.arayuz.mesaj(oynadi && yakin ? `Az kaldı: ${ad} için tam turuncu halkadan tut.` : oynadi && !b ? `${buyukHarf(ad)} turuncu halkada, oradan tut. Çevreye bakmak için sağ tuşu kullan.` : b ? `Bu: ${b.ad}. Şimdi ${ad} gerekiyor, turuncu halkadan tut.` : `${buyukHarf(ad)} turuncu halkada. Oradan tut.`, 'ret'); cal('birak'); }
  /** Aynı anda parlayan TEK nesne: sırası gelen (serbest sırada önerilen) iş */
  asil() { return this.eldeki && this.motor.adim?.incele ? this.eldeki : this.motor.acik[0]?.nesne; }
  // ---- ekran ↔ dünya
  ekran(p) { const v = _e.copy(p).project(this.kam); return { x: (v.x + 1) / 2 * this.sahne.w, y: (1 - v.y) / 2 * this.sahne.h, z: v.z }; }
  derinlik(p) { return _d.copy(p).applyMatrix4(this.kam.matrixWorldInverse).z * -1; }
  nokta(x, y, der, h = V()) { h.set(x / this.sahne.w * 2 - 1, 1 - y / this.sahne.h * 2, 0.5).unproject(this.kam).sub(this.kam.position); const f = _f.set(0, 0, -1).applyQuaternion(this.kam.quaternion); return h.multiplyScalar(der / h.dot(f)).add(this.kam.position); }
  mmPx(p) { return 2 * Math.tan(17 * Math.PI / 180) * this.derinlik(p) / this.sahne.h / this.kam.zoom; }
  yonPx(p, d) { const a = this.ekran(p), b = this.ekran(_g.copy(p).addScaledVector(d, 10)), x = b.x - a.x, y = b.y - a.y, u = Math.hypot(x, y) || 1; return { x: x / u, y: y / u }; }
  isin() { this.ray.setFromCamera(_2.set(this.p.x / this.sahne.w * 2 - 1, 1 - this.p.y / this.sahne.h * 2), this.kam); return this.ray.ray; }
  // ---- adaylar
  adaylar() {
    const a = this.motor.adim, S = this.dunya.S; if (!a || this.kilit || !S || this.dunya.oturuyor) return []; const b = this.motor.acik, t = b[0].tur, o = this.dunya.adaylar?.(b, a, S); if (o) return o;   // dersin dünyası kendi seçeneklerini verebilir
    if (t === 'esle') return ['kirmizi', 'beyaz', 'sari', 'yesil', 'mavi', 'siyah'].filter((x) => !S.ek[x]).map((x) => 'uz:' + x);
    if (t === 'ayir') return ['kirmizi', 'beyaz', 'sari', 'yesil', 'mavi', 'siyah'].filter((x) => !S.grup[x]).map((x) => 'tel:' + x);
    if (t === 'bagla') return (a.kamera.bak[1] > 180 ? ['sari', 'yesil', 'mavi', 'siyah'] : ['kirmizi', 'beyaz', 'sari', 'yesil', 'mavi', 'siyah']).filter((x) => !S.uc[x]).map((x) => 'uz:' + x);
    return [...new Set(b.map((x) => x.nesne))];
  }
  bulAday() {
    if (this.eldeki && this.motor.adim?.incele) return this.eldeki;
    const l = this.adaylar(); let en = 1e9, bul = null; const r = this.isin();
    for (const id of l) {
      const p = this.dunya.tutma(id), e = this.ekran(p); let d = Math.hypot(e.x - this.p.x, e.y - this.p.y) - 10; const T = this.dunya.telOf(id);
      if (T) { const n = T.c.length, bas = id.startsWith('uz:') && this.dunya.S.yer.motor !== 'robot'; for (let i = 0; i < 42; i++) { const q = this.ekran(T.c[bas ? i : n - 1 - i]); d = Math.min(d, Math.hypot(q.x - this.p.x, q.y - this.p.y)); } if (bas && this.dunya.jumper[T.renkAd]) { const q = this.ekran(T.uc.p); d = Math.min(d, Math.hypot(q.x - this.p.x, q.y - this.p.y)); } { const uz = bas ? T.soyukBas : T.soyuk, B = bas ? T.bas : T.uc, y = bas ? -1 : 1; if (uz > 1) for (let i = 1; i <= 4; i++) { const q = this.ekran(_g.copy(B.p).addScaledVector(B.d, y * uz * i / 4)); d = Math.min(d, Math.hypot(q.x - this.p.x, q.y - this.p.y) - 6); } } /* çıplak bakır da tutulur */ if (d < 26 && d < en) { en = d; bul = id; } }
      else { const g = this.agac(id); if (g && this.kutuVur(r, g)) d = Math.min(d, 0); if (d < 48 && d < en) { en = d; bul = id; } }
    }
    return bul;
  }
  agac(id) { const D = this.dunya, [k, t] = id.split(':'), ek = D.agac?.(id); if (ek) return ek; const ck = D.cekilen(id); return ck ? ck.p.grup : id === 'anahtar' ? D.salter.oynar.kol : id === 'teker' ? D.sahne.katman.tekerSag.grup : id === 'bag' ? D.bag[Math.min(1, D.S.bag)].grup : id === 'kuyruk' ? D.bag[Math.max(0, D.S.bag - 1)].grup : id === 'fis' ? D.fis.grup : id === 'motor' ? D.motorP.grup : id === 'bts' ? D.bts.grup : id === 'esp' ? D.esp.grup : id === 'kadran' ? D.alet.multimetre.oynar.kadran : id === 'makaron' ? D.makaron : k === 'alet' ? D.alet[t].grup : k === 'prob' ? D.prob[t].grup : null; }
  kutuVur(r, g) { this.ray.ray.copy(r); return this.ray.intersectObject(g, true).length > 0; }
  // ---- tutma
  bas() {
    if (this.kilit || this.sonIncele?.buldu) return false;
    if (this.bekleyen) { const b = this.bekleyen, e = this.ekran(b.h.konum); if (Math.hypot(e.x - this.p.x, e.y - this.p.y) < 330) { this.el = b; this.bekleyen = null; b.s0 = { ...this.p }; b.aci = null; b.cekildi = 0; this.arayuz.mesajKapat(); /* “bekliyor” sözü iş sürerken kalmasın */ if (b.faz === 'cevir') this.faz_cevir(b, 0); cal('tut'); return true; } }
    const id = this.bulAday(); if (!id) return false;
    if (this.dunya.yanlisTut && !this.motor.acik.some((x) => x.nesne === id)) { this.arayuz.mesaj(this.motor.retSebebi({ tur: 'tut', nesne: id, hedef: '*' }), 'ret'); cal('ret'); return true; }   // dersin dünyası istediyse: yanlış şeyi tutmak hemen, sebebiyle reddedilir
    if (id === 'xt60' && !this.sanal && !this.klavye) { const r = this.isin(), x = (g) => { this.ray.ray.copy(r); return this.ray.intersectObject(g, true)[0]?.distance ?? 1e9; }, A = x(this.dunya.xtA.grup); if (A < 1e9 && A < x(this.dunya.xtR.grup)) { this.arayuz.mesaj('Burası akü tarafı, onu öbür elin tutuyor. Sen robot tarafını turuncu halkadan tut ve çek.', 'ret'); cal('ret'); return true; } }
    const b = this.motor.acik.find((x) => x.nesne === id) || this.motor.acik[0], D = this.dunya, m = D.tutma(id), e = this.ekran(m); cal('tut'); this.arayuz.mesajKapat();
    D.tutulan = id; this.el = { id, tur: b.tur, faz: this.dunya.faz?.(b) || { cek: 'cek', bul: 'incele', don: 'don', kaydir: 'kaydir', cevir: 'kadran', gez: 'gez' }[b.tur] || 'tasi', s0: { ...this.p }, t: 0, m0: m.clone(), fark: { x: e.x - this.p.x, y: e.y - this.p.y }, son: { ...this.p }, yol: 0, red: null };
    const l = this.el; if (l.faz === 'tasi') { l.hedefler = D.hedefler(this.motor.adim); const u = this.ucu(id); const q = this.ekran(u); l.fark = { x: q.x - this.p.x, y: q.y - this.p.y }; l.der0 = this.derinlik(u); l.ek0 = q; if (l.tur === 'olc') l.kabul = (!D.havada[id.split(':')[1]] && D.S.prob?.[id.split(':')[1]]) || null; /* zaten bir deliğin içinde */ } if (l.faz === 'incele') this.eleAl(id); if (l.faz === 'kaydir') { l.x0 = D.mk.s; l.e0 = this.ekran(D.mk.p); D.mk.kayar = true; } if (l.faz === 'don') { l.d = D.donen(id); l.top = this.donulen?.id === id && this.donulen.no === this.motor.no ? this.donulen.top : 0; l.yon = l.top ? this.donulen.yon : 0; l.aci = null; } if (l.faz === 'kadran') { l.aci = null; this.faz_kadran(l); } if (l.faz === 'gez') l.s = D.isikS; if (l.faz === 'ayar') { l.h = D.ayarYeri(l); l.aci = null; l.deger = D.ayarDeger(l); } return true;
  }
  /** Tutulan şeyin iş gören ucu (dünya) */
  ucu(id) { const D = this.dunya, [k, t] = id.split(':'), ek = D.ucu?.(id); if (ek) return ek; if (id === 'fis') return D.fis.uc('agiz').konum; if (id === 'espk' || id === 'bag' || id === 'onfis') return D.cekilen(id)?.p.grup.position.clone() || D.tutma(id).clone(); if (id === 'makaron') return D.makaron.position.clone(); if (k === 'alet') return D.alet[t].uc('uc').konum; if (k === 'prob') return D.prob[t].uc('uc').konum; const T = D.telOf(id); if (T && k === 'uz' && D.S.yer.motor !== 'robot') return T.bas.p.clone(); if (T) return T.uc.p.clone(); return D.tutma(id).clone(); }
  eylem(h) { return { tur: this.el.tur, nesne: this.el.id, hedef: h.id }; }
  // ---- her kare
  guncelle(dt) {
    const l = this.el, D = this.dunya; D.elGuncelle(dt); sur('cizirti', l?.faz === 'tut' && l.tur === 'lehim'); sur('hava', l?.faz === 'tut' && l.tur === 'isit'); this.tornavidaAci = this.tornavidaAci || 0;
    if (l) { l.t += dt; l.yol += Math.hypot(this.p.x - l.son.x, this.p.y - l.son.y); l.son = { ...this.p }; this['faz_' + l.faz](l, dt); } else if (this.bekleyen?.faz === 'cevir') this.vidaDurus(this.bekleyen); else if (this.eldeki && this.sonIncele && this.motor.adim?.incele) this.bakildi(this.sonIncele, this.eldeki === 'motor' ? D.motorP : D[this.eldeki], dt);
    if (!l || l.faz !== 'tut') { if (this.sicaklik > 0) { this.sicaklik = Math.max(0, this.sicaklik - dt * 0.35); this.sicakYaz(); } }
  }
  isaret(l) { const k = Math.max(0, 1 - l.yol / 150); return { x: this.p.x + l.fark.x * k, y: this.p.y + l.fark.y * k }; }
  /** Taşınan şey yüzeye batmaz: imleç ışınının değdiği yüzey + nesnenin payı. p: elin konumu (yerinde düzeltilir) */
  yuzeyde(l, p, q) {
    const o = this.kam.position, d = _y.copy(p).sub(o), u = d.length(); d.multiplyScalar(1 / u); const pay = PAY[l.id.split(':')[0]] ?? PAY[l.id] ?? 4; let t = u; if (d.y < -1e-3) t = Math.min(t, (MASA + pay - o.y) / d.y);
    const y = this.yz; if (!y || Math.hypot(y.x - q.x, y.y - q.y) > 2 || y.k !== this.kam.position.x) { this.ray.setFromCamera(_2.set(q.x / this.sahne.w * 2 - 1, 1 - q.y / this.sahne.h * 2), this.kam); const r = this.ray.ray.clone(), c = this.sahne.parcaBul(r), D = this.dunya; let s = c ? c.uzaklik : 1e9; for (const g of [D.bts, D.esp, D.espK, D.motorP, D.onM, ...(D.yuzeyler || [])]) if (g.grup.visible && g.u.gor.value > 0.5 && g !== D.tasinan && !(l.id === 'espk' && g === D.espK)) { this.ray.ray.copy(r); const h = this.ray.intersectObject(g.grup, true)[0]; if (h) s = Math.min(s, h.distance); } this.yz = { x: q.x, y: q.y, k: this.kam.position.x, s }; }
    t = Math.min(t, this.yz.s - pay * 1.5); if (d.y < -0.1) for (const k of this.dunya.engel) { if (k[6]) continue; const h = (k[4] + pay - o.y) / d.y, x = o.x + d.x * h, z = o.z + d.z * h; if (h > 0 && h < t && x > k[0] && x < k[3] && z > k[2] && z < k[5]) t = h; }   /* profilin kanalına da gömülmez */ if (t < u) p.copy(o).addScaledVector(d, Math.max(20, t)); return p;
  }
  faz_tasi(l) {
    const D = this.dunya, q = this.isaret(l);
    if (l.hedefler[0]?.halka) {                        // hızlı sürükleme: iki kare arasında geçilen halkalar da sayılır
      const a = l.qo || q; l.qo = { x: q.x, y: q.y }; const vx = q.x - a.x, vy = q.y - a.y, u = vx * vx + vy * vy; let t0 = 0;
      while (u > 1) { const h = l.hedefler.find((x) => x.id === this.motor.acik[0]?.hedef); if (!h) break; const e = this.ekran(h.konum), t = Math.max(t0, Math.min(1, ((e.x - a.x) * vx + (e.y - a.y) * vy) / u)); if (Math.hypot(a.x + vx * t - e.x, a.y + vy * t - e.y) > 40) break; t0 = t; l.atla = false; this.gecti(l, h); if (this.el !== l) return; }
    }
    const ac = this.motor.acik; let en = null, ed = 1e9, son = null, sd = 1e9, W = 1 / (Math.hypot(q.x - l.ek0.x, q.y - l.ek0.y) ** 2 + 900), der = l.der0 * W; const say = l.hedefler;
    for (const h of say) {
      if (h.halka && !ac.some((b) => b.hedef === h.id)) { const s = this.ekran(h.konum), u = Math.hypot(s.x - q.x, s.y - q.y); if (u < sd) { sd = u; son = h; } continue; } const p = h.satir ? this.satir(l, h) : h.konum, e = this.ekran(h.nokta || p), d = h.satir ? this.parcaUzak(q, h) : h.kol || h.uzan ? this.kolUzak(q, h) : Math.hypot(e.x - q.x, e.y - q.y), dogru = ac.some((b) => b.nesne === l.id && (b.hedef === h.id || b.esdeger?.includes(h.id))); h.e = e; h.d = d; h.dogru = dogru; const w = 1 / (d * d + 60); W += w; der += this.derinlik(p) * w; const im = h.im && this.ekran(h.im), dd = (d + (im ? 6 + 0.2 * Math.hypot(im.x - q.x, im.y - q.y) : 0)) * (dogru ? 0.72 : 1); /* ekranda üst üste binen iki pinde (VCC ile arkasındaki L_IS) halkası imlece yakın olan seçilir */ if (dd < ed) { ed = dd; en = h; }
    }
    der /= W; const P = this.yuzeyde(l, this.nokta(q.x, q.y, der), q), h = en; l.h = h; if (!h) { D.tasi(l.id, P, l.yon || V(0, -1, 0)); return; }
    const kp = h.satir ? this.satir(l, h) : h.konum, yon = h.yon || (l.id.startsWith('alet') || l.id.startsWith('prob') ? null : V(0, -1, 0)), R = h.dar ? (h.dogru ? 21 : 13) : h.genis ? 40 : h.halka ? 44 : h.comert ? 64 : h.dogru ? 46 : 22, Y = h.dar ? 48 : 130; D.telYon = h.telYon || D.telYon;
    if (l.kabul) { if (h.id === l.kabul && h.d < 30) { D.tasi(l.id, kp.clone(), yon); l.red = null; l.yer = null; return; } l.kabul = null; if (l.tur === 'olc') { D.ucHavada = l.id; D.ekranYaz(); } }   /* kabul edilen ölçümden sonra uç yerinden kalkmadan yeni hedefe göre değerlendirme yok */
    if (h.halka) { l.atlaT = son && sd < 26 && h.d > 60 ? (l.atlaT || 0) + 1 : 0; if (l.atlaT > 40 && !l.atla) { l.atla = true; cal('ret'); this.arayuz.mesaj('Bir halkayı atladın. Önce parlayan halkadan geçir.', 'ret'); } if (h.d < R) l.atla = false; D.tasi(l.id, h.d < 90 ? P.lerp(kp, 0.55 * (1 - h.d / 90)) : P, yon); if (h.d < R) this.gecti(l, h); return; }
    if (h.d < R || (l.yer === h && h.d < R * 1.9)) {
      const c = l.id === 'fis' && D.fisTers ? { dogru: false, mesaj: this.motor.adim.ret['*'] } : this.motor.kontrol(this.eylem(h));
      if (c.dogru) { const arka = this.altYon(l, yon); if (l.yer !== h) { l.yer = h; l.oturT = l.t; l.ses = false; } const g = Math.min(1, Math.max(0, (l.t - l.oturT - 0.07) / 0.11)); D.tasi(l.id, kp.clone().addScaledVector(arka, -(h.yaklas || 0) * (1 - YUMUSAK(g))).addScaledVector(arka, 0), yon); if (g >= 1 && !l.ses) { l.ses = true; this.otur(l, h); if (l.tur === 'olc') this.olcCanli(l, h); } l.red = null; if (l.tur === 'olc' && this.motor.adim.gezdir && l.ses && l.t - l.oturT > 0.6) { const b = this.motor.acik[0]; this.olcBitir(l); this.gecti(l, h); if (this.el === l) { l.yer = null; l.kabul = h.id; l.kabulT = l.t; const y = this.motor.acik[0]; if (y.nesne !== l.id || y.gorus !== b.gorus) { this.el = null; D.birak(); D.kur(this.motor.durum()); } if (b.oldu) this.arayuz.mesaj(b.oldu, '', 3600); } } return; }
      l.yer = null; const arka = this.altYon(l, yon), s = Math.max(0, 0.25 - ((l.redH === h ? l.t - l.redT : 0))) * Math.sin(l.t * 70) * 3; if (l.redH !== h) { l.redH = h; l.redT = l.t; l.soylendi = false; l.olcSoz = null; }
      D.tasi(l.id, kp.clone().addScaledVector(arka, -(h.yaklas || 8) + s * 0.4), yon); l.red = c.mesaj; if (l.tur === 'olc') { if (!l.olcSoz && l.t - l.redT > 0.12) l.olcSoz = this.olcCanli(l, h); l.red = l.olcSoz || c.mesaj; const A = this.motor.adim; if (A.gezdir && this.motor.biten.some((i) => A.bekle[i].hedef === h.id)) l.red = null; /* az önce ölçülen delikte oyalanmak hata değil */ } if (l.t - l.redT > (h.dar ? 0.55 : 0.32) && !l.soylendi) this.redSoyle(l); return;
    }
    if (l.yer) { cal('birak'); l.yer = null; } this.olcBitir(l); l.red = null; if (l.redH && h.d > R * 1.4) l.redH = null;
    if (h.d < Y) { const k = YUMUSAK(1 - (h.d - R) / (Y - R)) * 0.8, y = kp.clone().addScaledVector(this.altYon(l, yon), -(h.yaklas || 0)); P.lerp(y, k); if (h.konum.y > MASA + 3) P.y = Math.max(P.y, MASA + 2); } D.tasi(l.id, P, yon);
  }
  kolUzak(q, h) { const a = this.ekran(h.kol || h.uzan), b = this.ekran(h.konum), x = b.x - a.x, y = b.y - a.y, t = Math.max(0, Math.min(1, ((q.x - a.x) * x + (q.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(a.x + x * t - q.x, a.y + y * t - q.y); }
  /** Uç bir metale değdi: aletin GERÇEKTEN göstereceği devre.js'ten gelir; yanlış yerse sözü de */
  olcCanli(l, h) { const D = this.dunya, S = this.motor.durum(), p = l.id.split(':')[1], o = olc(S, h.id, S.prob?.[p === 'kirmizi' ? 'siyah' : 'kirmizi']); D.ucHavada = null; D.ekranTut = true; D.alet.multimetre.m.yaz(o.ekran); sur('bip', o.bip); D.olcAnlik?.(o, S, h.id, S.prob?.[p === 'kirmizi' ? 'siyah' : 'kirmizi']); l.olcuyor = true; if (o.enerji) return this.motor.kontrol(this.eylem(h)).mesaj || ''; return yanlisSoz(h.id, o, S.kadran, this.motor.adim.iste || ''); }
  olcBitir(l) { if (!l?.olcuyor) return; l.olcuyor = false; sur('bip', false); this.dunya.olcAnlik?.(null); this.dunya.ekranTut = false; if (this.el === l && !l.yer && !l.kabul && l.faz === 'tasi') this.dunya.ucHavada = l.id; this.dunya.ekranYaz(); }
  altYon(l, yon) { return yon || (l.id === 'bag' ? V(0, 1, 0) : l.id.startsWith('prob') ? this.dunya.probYonu(l.id.split(':')[1]) : this.dunya.aletYonu(l.id.split(':')[1]).yon); }
  /** Tutucu: gövdesinin herhangi bir yerine getirmek yeter */
  parcaUzak(q, h) { let en = 1e9; const [z0, z1] = h.id === 'grup:surucu' ? [SATIR.kirmizi, SATIR.beyaz] : [SATIR.sari, SATIR.siyah]; for (const x of [-34, -17, 0]) for (let i = 0; i <= 4; i++) { const e = this.ekran(_s.set(x, MASA + 13, z0 + (z1 - z0) * i / 4)); en = Math.min(en, Math.hypot(e.x - q.x, e.y - q.y)); } return en; }
  satir(l, h) { const t = l.id.split(':')[1], g = t === 'kirmizi' || t === 'beyaz' ? 'grup:surucu' : 'grup:esp32'; return h.id === g ? V(UC_X + this.dunya.tel[t].soyuk, MASA + 13, SATIR[t]) : h.konum; }
  redSoyle(l) { if (!l.red || l.soylendi) return; l.soylendi = true; cal('ret'); this.arayuz.mesaj(l.red, 'ret'); }
  gecti(l, h) { cal('halka'); const r = this.motor.dene(this.eylem(h)); if (r.sonuc === 'adim') { this.el = null; this.dunya.birak(); this.bitti(r); } else if (r.sonuc === 'oldu') { this.dunya.kur(this.motor.durum()); l.hedefler = this.dunya.hedefler(this.motor.adim); this.ilerledi?.(); } }
  otur(l, h) {                                         // uç yerine değdi
    const D = this.dunya; if (l.tur === 'gevset' || l.tur === 'sik') { cal('kucukKlik'); Object.assign(l, { faz: 'cevir', h, aci: null, top: 0, disli: 0 }); D.oturan = l; return; }
    if (l.tur === 'ayarla') { cal('kucukKlik'); Object.assign(l, { faz: 'ayar', h, aci: null, disli: 0, deger: D.ayarDeger(l) }); D.oturan = l; return; }
    if (l.tur === 'soy') { cal('kucukKlik'); Object.assign(l, { faz: 'soy', h, s0: { ...this.p }, tt: l.t }); D.oturan = l; this.cene(1); return; }
    if (l.tur === 'lehim' || l.tur === 'isit' || l.tur === 'isitbakir' || l.tur === 'isaret') { Object.assign(l, { faz: 'tut', h, s0: { ...this.p } }); this.sicaklik ||= 0; return; }
    cal(l.id === 'fis' || l.tur === 'bagla' ? 'klik' : 'kucukKlik');
  }
  cene(k) { const a = this.dunya.alet.soyucu.oynar, b0 = this.ceneK ?? 0; this.dunya.canlandir(0.13, (t) => { const v = b0 + (k - b0) * t; this.ceneK = v; const g = (1 - v) * 0.14; if (a.cene1) a.cene1.rotation.z = g; if (a.cene2) a.cene2.rotation.z = -g; }); }
  // vida
  faz_cevir(l) { const e = this.ekran(l.h.konum), dx = this.p.x - e.x, dy = this.p.y - e.y, r = Math.hypot(dx, dy); if (r > 14) { const a = Math.atan2(dy, dx); if (l.aci !== null) { let d = a - l.aci; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d) this.dondur(d); } l.aci = a; } else l.aci = null; if (this.el === l) this.vidaDurus(l); }
  dondur(d) {                                          // d > 0: saat yönü
    const l = this.el?.faz === 'cevir' ? this.el : this.bekleyen; if (!l || l.faz !== 'cevir') return; const ist = l.tur === 'gevset' ? -1 : 1, T = 7.6; d = Math.max(-1.6, Math.min(1.6, d)); const y = l.top + d * ist;
    if (y < -0.35) { l.top = -0.35; if (!l.ters || this.dunya.zaman - l.ters > 2.5) { l.ters = this.dunya.zaman; this.arayuz.mesaj(ist < 0 ? 'Bu yön sıkar. Gevşetmek için oku izle, sola çevir.' : 'Bu yön gevşetir. Sıkmak için oku izle, sağa çevir.', 'ret'); cal('sinir'); } return; }
    if (l === this.bekleyen) this.arayuz.mesajKapat(); /* fare tekerleğiyle sürdü */ l.top = Math.min(T, y); this.tornavidaAci += d; const n = Math.floor(l.top / 0.42); if (n !== l.disli) { l.disli = n; cal('disli'); } const k = Math.max(0, l.top / T); this.dunya.cevirYaz(l, k); l.k = k; if (l.top >= T) { cal('sinir'); this.isle(l); }
  }
  vidaDurus(l) { if (this.dunya.cevirDurus(l, this.tornavidaAci)) return; const D = this.dunya, p = D.alet.tornavida, u = D.bts.uc('vida:' + l.h.uc), v = D.bts.oynar['vida:' + l.h.uc], kalk = v.position.y - v.userData.y0, y = D.aletYonu('tornavida'), d = p.durus('uc', u.konum.add(V(0, kalk, 0)), u.yon, y.yan.clone().applyAxisAngle(V(0, 1, 0), -this.tornavidaAci)); p.tau = 0.03; p.git(d.p, d.q); }
  // ayar: iki yöne de döner (trimpot, kaynağın düğmesi). Değer dünyada, ekran devre modelinden; kabul bırakınca
  faz_ayar(l) { const e = this.ekran(l.h.konum), dx = this.p.x - e.x, dy = this.p.y - e.y, r = Math.hypot(dx, dy); if (r > 12) { const a = Math.atan2(dy, dx); if (l.aci !== null) { let d = a - l.aci; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; if (d) this.ayarDondur(d); } l.aci = a; } else l.aci = null; }
  /** d > 0: saat yönü (radyan) */
  ayarDondur(d) { const l = this.el; if (l?.faz !== 'ayar') return; d = Math.max(-1.6, Math.min(1.6, d)); const v = this.dunya.ayarDondur(l, d); if (v === l.deger) return; l.deger = v; l.dondu = (l.dondu || 0) + d; const n = Math.floor(l.dondu / 0.42); if (n !== l.disli) { l.disli = n; cal('disli'); } if (this.motor.acik[0]?.aralik) { const i = !this.motor.aralikDisi(this.motor.acik[0], v); if (i && !l.icinde) cal('kucukKlik'); l.icinde = i; } }
  /** Bırakınca: bandın içindeyse iş biter; değilse alet yerinde bekler, ekrandaki sayı ve ne yapılacağı söylenir */
  ayarBirak(l) { const b = this.motor.acik[0], s = this.motor.aralikDisi(b, l.deger); if (!s) { this.isle(l); return; } this.bekleyen = l; this.el = null; l.icinde = false; cal('birak'); if (!l.dondu && !l.uyari) { l.uyari = true; this.arayuz.mesaj('Alet yerinde bekliyor. Turuncu halkadan tut ve çevresinde döndür.', 'ret'); return; } this.arayuz.mesaj(s, 'ret'); }
  // basmalı düğme: değince basılır
  faz_bas(l) { if (l.t > 0.05 || this.birakiliyor) { cal('klik'); this.isle(l); } }
  // kartı kendi ekseninde çevirip altına bakma
  faz_evir(l) { const D = this.dunya, y = D.evirYon?.(l.id) || SAGA; l.k = Math.max(0, Math.min(1, ((this.p.x - l.s0.x) * y.x + (this.p.y - l.s0.y) * y.y) / 150)); D.evirYaz(l.id, l.k); if (l.k >= 0.97) { cal('kucukKlik'); this.isle(l); } }
  /** Dikeyi geçmiş kart bırakılınca öbür yana kendisi devrilir */
  faz_devril(l, dt) { l.k = Math.min(1, l.k + dt * 1.3); this.dunya.evirYaz(l.id, l.k); if (l.k >= 1) { cal('kucukKlik'); this.isle(l); } }
  // soyma: lastik gibi direnir, sonra kopar
  faz_soy(l) { const D = this.dunya, h = l.h, y = this.yonPx(h.konum, h.telYon), dx = this.p.x - l.s0.x, dy = this.p.y - l.s0.y, s = Math.max(dx * y.x + dy * y.y, Math.hypot(dx, dy) * 0.45), T = 64; l.k = Math.min(1, s / T); const mm = this.mmPx(h.konum), uz = s < T ? s * mm * 0.1 : s * mm; D.tasi(l.id, h.konum.clone().addScaledVector(h.telYon, uz), null); if (l.t - l.tt < 0.16) { l.s0 = { ...this.p }; return; } if (s >= T) { cal('kopar'); const t = D.telOf(h.id); D.kilifDustu(h.konum.clone().addScaledVector(h.telYon, h.boy * 0.7), h.telYon, h.renk || TEL_RENK[h.tel], t.r2); this.cene(0); this.isle(l); } }
  // bekletme
  faz_tut(l, dt) { const e = this.ekran(l.h.nokta || l.h.konum); if (Math.hypot(e.x - this.p.x, e.y - this.p.y) > 95) { l.faz = 'tasi'; l.yer = null; l.fark = { x: 0, y: 0 }; return; } this.sicaklik = Math.min(1, (this.sicaklik || 0) + dt * 1000 / (this.motor.adim.sure || 1500)); l.k = this.sicaklik; this.sicakYaz(); if (l.tur === 'isaret') { const D = this.dunya, m = D.isaret[l.h.isaret], w = m.w * 0.36; D.isaretYaz(l.h.isaret, YUMUSAK(l.k)); D.tasi(l.id, l.h.konum.clone().add(V(w - 2 * w * l.k, 0.1, Math.sin(l.k * 34) * 0.75)), null); if (Math.floor(l.k * 7) !== l.ciz) { l.ciz = Math.floor(l.k * 7); cal('kalem'); } } else this.dunya.tasi(l.id, l.h.konum.clone().add(V(Math.sin(l.t * 3) * (l.tur === 'isit' ? 5 : 0.25), 0, 0)), null); if (l.tur === 'lehim' && Math.random() < dt * 7) this.dunya.dumanCik(l.h.konum); if (this.sicaklik >= 1) { this.sicaklik = 0; cal('kucukKlik'); this.isle(l); } }
  sicakYaz() { const k = this.sicaklik, t = this.motor.acik[0]?.tur, D = this.dunya; D.alet.havya.m.isi?.(t === 'isitbakir' ? k : t === 'lehim' ? 1 : 0); D.alet.isitabancasi.m.isi?.(t === 'isit' ? k : 0); if (t === 'lehim') D.lehimle(YUMUSAK(k)); if (t === 'isit') D.daralt(k); }
  // çekme: akü fişi ayrılır, takılı tel yerinde kalır
  faz_cek(l) {
    const D = this.dunya, dx = this.p.x - l.s0.x, dy = this.p.y - l.s0.y, u = Math.hypot(dx, dy);
    if (l.id === 'kuyruk') { const y = this.kuyrukYon(), s = Math.max(0, dx * y.x + dy * y.y); l.b0 ??= D.bagK || 0; const k = Math.max(D.bagK || 0, Math.min(1, l.b0 + s / 105)); D.bagSikYaz(k); l.k = k; const n = Math.floor(k * 11); if (n !== l.disli) { l.disli = n; cal('disli'); } if (k >= 1) { cal('sinir'); D.bagK = 0; this.isle(l); } return; }   // dişli bağ: yalnız sıkılır, geri kaçmaz
    const ds = D.disli?.(l.id); if (ds) { const y = this.cekYon(l.id), s = Math.max(0, dx * y.x + dy * y.y); l.b0 ??= ds.k; const k = Math.max(ds.k, Math.min(1, l.b0 + s / ds.boy)); ds.yaz(k); l.k = k; const n = Math.floor(k * 9); if (n !== l.disli) { l.disli = n; cal('disli'); } if (k >= 1) { cal('sinir'); this.isle(l); } return; }   // cırcırlı alet: geri kaçmaz
    const ck = D.cekilen(l.id); if (ck) { const y = this.yonPx(ck.ev, ck.yon), s = Math.max(0, dx * y.x + dy * y.y), T = 85; l.k = Math.min(1, s / T); D.tasi(l.id, ck.ev.clone().addScaledVector(ck.yon, Math.min(3.2, s * 0.04)).add(V(0, 0, Math.sin(l.t * 40) * 0.12 * l.k))); if (s > T * 0.5 && !l.g) { l.g = 1; cal('gergin'); } if (s >= T) { cal('ayril'); this.isle(l); } return; }
    const T = D.telOf(l.id), mm = this.mmPx(l.m0), r = _r.setFromMatrixColumn(this.kam.matrixWorld, 0), t = _t.setFromMatrixColumn(this.kam.matrixWorld, 1); T.elle = true; l.k = Math.min(1, u / 80); void mm;
    { const R = D.S.yer.motor === 'robot', say = R ? 8 : D.cekNo(T), A = R ? T.uc.p : T.bas.p, cik = R ? T.uc.d.clone().negate() : T.bas.d.clone(), f = V().addScaledVector(r, dx / (u || 1)).addScaledVector(t, -dy / (u || 1)), y = cik.addScaledVector(f, (R ? 0.9 : 0.3) * l.k).normalize(), son = A.clone().addScaledVector(y, say * (T.boylam || 5) * 0.998), k = Math.min(1, l.k * 1.8); if (R) son.y = Math.max(son.y, A.y - 5); T.el = { i: R ? 15 : say, p: l.m0.clone().lerp(son, k), ger: k * k, bas: !R }; if (!R) D.esne = 1.7 * l.k; }   /* tel gerilir ve düz durur; ek 1-2 mm esner */ if (u > 40 && !l.g) { l.g = 1; cal('gergin'); } if (u >= 78) { l.dur = (l.dur || 0) + 1 / 60; if (l.dur > 0.12 || this.birakiliyor) { cal('sinir'); this.isle(l); } }
  }
  kuyrukYon() { const D = this.dunya, u = D.bag[Math.max(0, D.S.bag - 1)].uc('kuyruk'); return this.yonPx(u.konum, u.yon); }
  /** Çekme işinde okun ve jestin ekrandaki yönü */
  cekYon(id) { const D = this.dunya, ck = D.cekilen(id), o = D.cekYonu?.(id); return id === 'kuyruk' ? this.kuyrukYon() : ck ? this.yonPx(ck.ev, ck.yon) : o ? this.yonPx(o.p, o.yon) : D.S.yer.motor === 'robot' ? { x: 0.6, y: 0.8 } : { x: 1, y: 0.1 }; }
  get ekYeri() { return V(4.6, MASA + 13, SATIR.siyah); }
  faz_kaydir(l) { const D = this.dunya, e = this.ekran(this.ekYeri), vx = e.x - l.e0.x, vy = e.y - l.e0.y, t = ((this.p.x - l.s0.x) * vx + (this.p.y - l.s0.y) * vy) / (vx * vx + vy * vy || 1), x = Math.max(-4.5, Math.min(58, l.x0 + (-4.5 - l.x0) * t * 1.06)); /* imleç eke varınca makaron da varır */ D.tasinan = 'makaron'; D.mk.s = x; if (Math.floor(x / 3) !== l.cit) { l.cit = Math.floor(x / 3); cal('disli'); } if (x <= -3.6) { cal('kucukKlik'); this.isle(l, 'ek:siyah'); } }
  // bir merkez çevresinde döndürme: ana anahtar, tekerlek
  faz_don(l) { const D = this.dunya, d = l.d, e = this.ekran(d.orta), dx = this.p.x - e.x, dy = this.p.y - e.y, r = Math.hypot(dx, dy); if (r > 12) { const a = Math.atan2(dy, dx); if (l.aci !== null) { let f = a - l.aci; if (f > Math.PI) f -= 2 * Math.PI; if (f < -Math.PI) f += 2 * Math.PI; if (!d.yon && !l.yon && Math.abs(f) > 0.01) l.yon = Math.sign(f); const y = d.yon || l.yon || 1; l.top = Math.max(-0.06, Math.min(d.hedef, l.top + Math.max(-1.2, Math.min(1.2, f)) * y)); D.donenYaz(l.id, l.top * (d.yon ? 1 : y)); const n = Math.floor(l.top / (d.yon ? 0.26 : 0.5)); if (n !== l.disli) { l.disli = n; cal('disli'); } l.k = Math.max(0, l.top / d.hedef); if (l.top < -0.05 && d.yon && !l.ters) { l.ters = true; cal('sinir'); this.arayuz.mesaj(this.motor.adim.ters || 'Bu yöne dönmez, oku izle.', 'ret'); l.soylendi = true; } if (l.top > 0.1) l.ters = l.soylendi = false; if (l.top >= d.hedef * (d.yon ? 0.94 : 0.97)) { D.donenYaz(l.id, d.yon ? d.hedef : 0); cal(d.yon ? 'klik' : 'kucukKlik'); this.donulen = null; this.isle(l); return; } } l.aci = a; } else l.aci = null; this.donulen = { id: l.id, no: this.motor.no, top: l.top, yon: l.yon }; }
  // eline alıp çevirme
  eleAl(id) { const D = this.dunya, p = id === 'motor' ? D.motorP : D[id], e = D.ekranda(0, 0.06, 1), u = { motor: 235, bts: 185, esp: 195 }[id] / e.u; const o = V().fromArray(this.motor.adim.kamera.konum), n = o.clone().addScaledVector(e.f, e.u * u).addScaledVector(e.t, 6); if (!this.eldeki) { this.eldeki = id; const c = this.icYuz(p); const w = id === 'esp' ? e.t.clone().multiplyScalar(0.9).addScaledVector(e.f, 0.35).normalize() : e.f.clone().applyAxisAngle(e.t, 0.75).addScaledVector(e.t, 0.25).normalize(); p.hq.copy(donus(c, id === 'bts' ? V(1, 0, 0) : V(0, 1, 0), w, id === 'bts' ? e.r.clone().negate() : e.t)); } p.tau = 0.07; p.hp.copy(n); D.tasinan = p; }
  icYuz(p) { return p.uclar[this.motor.adim.incele.uc].yon.clone().negate(); }
  faz_incele(l, dt) {
    const D = this.dunya, p = l.id === 'motor' ? D.motorP : D[l.id], a = this.p.x - (l.px ?? this.p.x), b = this.p.y - (l.py ?? this.p.y); l.px = this.p.x; l.py = this.p.y; if (!l.buldu) this.cevirEl(p, a * 0.0095, b * 0.0095); this.bakildi(l, p, dt);
  }
  cevirEl(p, a, b) { const e = this.dunya.ekranda(0, 0); p.hq.premultiply(_q.setFromAxisAngle(e.t, a)).premultiply(_q.setFromAxisAngle(e.r, b)); }
  bakildi(l, p, dt) { const e = this.dunya.ekranda(0, 0), u = this.motor.adim.incele.uc, k = p.uc(u), g = -k.yon.clone().negate().dot(e.f); const esik = this.motor.adim.incele.esik ?? 0.22; l.k = Math.max(0, Math.min(1, (g + 0.4) / (esik + 0.4))); if (g > esik || l.buldu) { l.gor = (l.gor || 0) + dt; if (l.gor > 0.3 && !l.buldu) { l.buldu = true; cal('klik'); if (this.motor.adim.incele.esik) { const e = this.dunya.ekranda(0, 0.3, 1), o = V().fromArray(this.motor.adim.kamera.konum); p.tau = 0.22; p.hq.copy(donus(this.icYuz(p), V(0, 1, 0), e.f.clone().multiplyScalar(-0.87).addScaledVector(e.t, -0.5), e.t.clone().multiplyScalar(0.87).addScaledVector(e.f, -0.5))); p.hp.copy(o).addScaledVector(e.f, 178).addScaledVector(e.t, 21); }   // soru gelince kart, ağızları ve vidaları görünecek biçimde durur
       this.arayuz.vurgu(() => this.ekran(p.uc(u).konum)); const el = l, no = this.bulNo = (this.bulNo || 0) + 1; el.tur = 'bul'; setTimeout(() => { if (no !== this.bulNo) return; /* bu arada geri alındı */ this.eldeki = null; this.el = this.el === el ? null : this.el; this.arayuz.vurgu(null); this.isleBul(el, u); }, 1500 / this.hiz); } } else l.gor = 0; }
  isleBul(l, u) { this.dunya.tasinan = null; this.sonIncele = null; const r = this.motor.dene({ tur: 'bul', nesne: l.id, hedef: u }); for (const p of [this.dunya.motorP, this.dunya.bts, this.dunya.esp]) p.tau = 0.32; setTimeout(() => { for (const p of [this.dunya.motorP, this.dunya.bts, this.dunya.esp]) p.tau = 0.16; }, 1800); this.bitti(r); }
  // ölçü aletinin düğmesi
  faz_kadran(l) { const D = this.dunya, m = D.alet.multimetre, e = this.ekran(m.oynar.kadran.getWorldPosition(V())), a = Math.atan2(this.p.y - e.y, this.p.x - e.x); D.tasinan = 'kadran'; if (l.aci !== null && Math.hypot(this.p.y - e.y, this.p.x - e.x) > 8) { let d = a - l.aci; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; this.kadranCevir(l, d * 180 / Math.PI); } l.aci = a; }
  /** Düğmenin en yakın kademesi (yalnız gösterim) */
  kademe(aci) { const k = ((aci % 360) + 360) % 360; return KADRAN.reduce((x, y) => (Math.abs(((y[1] - k + 540) % 360) - 180) < Math.abs(((x[1] - k + 540) % 360) - 180) ? y : x))[0]; }
  kadranCevir(l, d) { const D = this.dunya, h = D.alet.multimetre.m.kademe[this.motor.acik[0].hedef]; l.ham = (l.ham ?? D.kadranHedef) + d; const k = Math.round(l.ham / 26); if (k !== l.kk) { l.kk = k; cal('disli'); } { const e = this.kademe(l.ham); D.alet.multimetre.m.yaz(e === 'OFF' ? '' : e === 'ses' || /^ohm/.test(e) ? '1' : '0'); } let f = ((l.ham - h) % 360 + 540) % 360 - 180; D.kadranHedef = l.ham; l.yakin = Math.abs(f) < 14; if (l.yakin) { D.kadranHedef = l.ham - f; l.bek = (l.bek || 0) + 1; if (l.bek > 14 || this.birakiliyor) { D.kadranHedef = ((D.kadranHedef % 360) + 360) % 360; const m = D.alet.multimetre.oynar.kadran; m.rotation.z = -D.kadranHedef * Math.PI / 180; cal('klik'); D.tasinan = null; this.isle(l, this.motor.acik[0].hedef); } } else l.bek = 0; }
  // son gezi
  /** Işık tutulduğu sürece ileri gider: hiç geri kaçmaz, el biraz uzaklaşsa da sönmez. Baştan sona ≈14 sn. */
  faz_gez(l, dt) { const D = this.dunya, v = 0.072; /* basılı tutmak yeter: kamera ışığı ortaya aldığı için imlecin uzaklığına bakılmaz */ l.v = (l.v || 0) + (v - (l.v || 0)) * Math.min(1, dt * 4); l.s = Math.min(1, l.s + l.v * dt); D.isikS = l.s; this.gezi?.(l.s); if (l.s > 0.992) { cal('klik'); this.isle(l, this.motor.acik[0].hedef); } }
  // ---- bırakma ve sonuç
  birak() {
    const l = this.el; if (!l || l.faz === 'devril') return; if (l.faz === 'ayar') return this.ayarBirak(l); if (l.faz === 'evir' && l.k >= 0.55 && l.k < 0.97) { l.faz = 'devril'; return; } this.birakiliyor = true; if (l.faz !== 'incele' && !l.kabul) { l.yol = Math.max(l.yol, 150); for (let i = 0; i < 2 && this.el === l; i++) { l.t += 0.2; this['faz_' + l.faz](l, 0.016); } } this.birakiliyor = false; if (this.el !== l) return;
    if (l.faz === 'cevir' || l.faz === 'soy') { this.bekleyen = l; this.el = null; if (!this.sanal) this.arayuz.mesaj(SOMUNCU(l.id) ? 'Somun anahtarı somunda bekliyor. Halkadan tut, ok yönünde çevirmeye devam et.' : l.faz === 'cevir' ? 'Tornavida vidada bekliyor. Halkadan tut, ok yönünde çevirmeye devam et.' : 'Pense teli kavradı, bekliyor. Tut ve ok yönünde çek.', 'ret'); return; } if (l.faz === 'tasi' && l.yer) return this.isle(l, l.yer.id); if (l.faz === 'incele') { l.px = l.py = undefined; this.sonIncele = l; this.el = null; if (!l.buldu && l.t > 1) this.arayuz.mesaj('Çevirmeye devam et: aradığın yer sana dönsün.', 'ret'); return; } if (l.faz === 'gez') { this.el = null; cal('birak'); this.arayuz.mesaj(this.motor.adim.iska, 'ret'); return; }
    if (l.faz === 'tasi') {                          // yakınına bırakmak: doğruysa oturur, yanlışsa sebebi söylenir
      const h = l.h; if (l.kabul) l.soylendi = true; /* uç yerinden kalkmadı */ else if (l.kabulT !== undefined && l.t - l.kabulT < 4 && !(l.h?.d < 40)) l.soylendi = true; /* başarı sözü kalsın */ else if (h && !h.halka && h.d < (h.dar ? (h.dogru ? 30 : 16) : h.dogru ? 84 : h.retPay || 40) && !(l.id === 'fis' && this.dunya.fisTers)) { const c = this.motor.kontrol(this.eylem(h)); if (!c.dogru) l.red ||= l.tur === 'olc' ? this.olcCanli(l, h) : c.mesaj; else if (!['gevset', 'sik', 'soy', 'lehim', 'isit', 'isitbakir', 'isaret'].includes(l.tur)) { cal('klik'); return this.isle(l, h.id); } }
      this.redSoyle(l);
    }
    if (l.faz === 'kaydir') this.dunya.mkKal = this.dunya.mk.s; if (!l.soylendi && !this.sanal) this.iska(l); this.olcBitir(l);
    this.el = null; this.dunya.birak(); cal('birak'); if (l.faz === 'kadran' || l.faz === 'don') return; /* düğme bırakıldığı yerde kalır */ this.dunya.kur(this.motor.durum());
  }
  /** Boşa bırakıldı: sessiz kalma */
  iska(l) {
    const a = this.motor.adim; let s = this.motor.acik.find((x) => x.nesne === l.id)?.iska || a.iska; if (l.faz === 'cek') s = l.k > 0.15 ? 'Biraz daha çek; ok yönünde, kararlı.' : 'Doğru yeri tuttun. Bırakmadan ok yönünde çek.'; if (l.faz === 'kadran') { const D = this.dunya, en = this.kademe(l.ham ?? D.kadranHedef), ad = /^DCV|^ACV/.test(en) ? 'gerilim (V)' : /^DCA/.test(en) ? 'akım (A)' : en === 'ses' ? 'ses' : en === 'OFF' ? 'kapalı' : /^ohm/.test(en) ? 'Ω ' + en.slice(3).replace('k', ' bin') : 'başka bir ölçüm'; s = `Düğme şu an ${ad} konumunda. Mavi halkadaki yazıya kadar çevir.`; }
    if (l.faz === 'evir' && !D_evir(this, l)) s = 'Kart geri yattı. Kenarından tut, okun ucuna kadar sağa götür: dikeyi geçince kendisi devrilir.';
    if (l.faz === 'tut') s = 'Erken bıraktın. Halka dolana kadar basılı tut.'; if (l.id === 'fis' && this.dunya.fisTers) s = 'Fiş ters duruyor. Önce “Fişi çevir” düğmesine bas, sonra yuvaya götür.'; else if (l.id === 'fis') s = 'Fiş yuvaya denk gelmedi. Ağzını mavi halkaya getir.';
    if (l.tur === 'ayir') s = 'Tel tutucuya denk gelmedi. Telin ucunu tutucunun üstüne bırak.'; if (l.tur === 'bagla' && !a.iska) s = 'Uç ağza girmedi. Bakırın ucunu mavi halkaya getir.'; if (l.tur === 'gevset' || l.tur === 'sik') s = SOMUNCU(l.id) ? 'Somun anahtarı somuna oturmadı. Ağzını mavi halkadaki somuna getir.' : 'Tornavida vidaya oturmadı. Ucunu mavi halkadaki vidanın başına getir.'; if (l.tur === 'soy' && !a.iska) s = 'Pensenin ağzı teli kavramadı. Ağzı, telin ucundaki mavi halkaya getir.';
    this.arayuz.mesaj(s || 'Yerine döndü. Mavi halkaya kadar götür, orada bırak.', 'ret');
  }
  isle(l, hedef) {                                     // işi motora bildir
    if (l.faz === 'kaydir') this.dunya.mkKal = undefined; const h = hedef || l.h?.id || this.motor.acik.find((b) => b.nesne === l.id)?.hedef, r = this.motor.dene({ tur: l.tur, nesne: l.id, hedef: h, ...(l.faz === 'ayar' && { deger: l.deger }) }); this.el = null; this.bekleyen = null; if (r.sonuc !== 'adim' && l.olcuyor) { const b = l; setTimeout(() => this.olcBitir(b), 350); } else l.olcuyor = false; if (r.sonuc === 'ret') { this.dunya.birak(); this.arayuz.mesaj(r.mesaj, 'ret'); this.dunya.kur(this.motor.durum()); return; } if (this.arayuz.sonMesaj?.tur === 'ret') this.arayuz.mesajKapat(); /* iş bitti: eski uyarı ölçümün, hareketin üstünde beklemesin */ this.bitti(r, l);
  }
  iptal() { this.dunya.mkKal = undefined; this.dunya.bagK = 0; this.el = this.bekleyen = this.sonIncele = null; this.eldeki = null; this.bulNo = (this.bulNo || 0) + 1; this.donulen = null; this.sicaklik = 0; this.sicakYaz?.(); sur('bip', false); this.dunya.daralt(0); this.dunya.birak(); this.arayuz.vurgu(null); this.cene(0); }
  fisCevir() { if (this.motor.adim?.id !== 'fis' || this.kilit) return; const D = this.dunya; D.fisTers = !D.fisTers; cal('kucukKlik'); this.arayuz.mesajKapat(); this.arayuz.bCevir.classList.toggle('oldu', !D.fisTers); this.arayuz.talimatYaz(D.fisTers ? this.motor.adim.talimat : 'Fiş şimdi düz duruyor. Motorun yuvasına tak.'); if (this.el) this.el.redH = null; else D.fisPark(); }
  // ---- sanal imleç
  async git(x, y, ms = 420) { ms /= this.hiz; const a = { ...this.p }, t0 = performance.now(); for (;;) { const t = Math.min(1, (performance.now() - t0) / ms), k = YUMUSAK(t); this.p = { x: a.x + (x - a.x) * k, y: a.y + (y - a.y) * k }; if (t >= 1 || this.dur) return; await bekle(8); } }
  /** Ayar jesti: hedefe doğru döndürür, yaklaşınca yavaşlar */
  async ayarJest(l) { const b = this.motor.acik[0], c = this.ekran(l.h.konum), son = this.dunya.ayarHedef(b), oran = this.dunya.ayarOran(l); let a = Math.atan2(this.p.y - c.y, this.p.x - c.x); if (Math.hypot(this.p.x - c.x, this.p.y - c.y) < 40) { a = 0; await this.git(c.x + 78, c.y, 200); } for (let i = 0; this.el === l && i < 900 && !this.dur; i++) { const f = son - l.deger; if (Math.abs(f) < oran * 0.004) break; a += Math.sign(f) * Math.min(0.2 * Math.min(3, this.hiz), Math.abs(f) / oran * 2 * Math.PI); this.p = { x: c.x + Math.cos(a) * 78, y: c.y + Math.sin(a) * 78 }; await bekle(18); } await bekle(250 / this.hiz); }
  /** Vida ve somun jesti: işin kendi yönünde döndürür. Yarıda kalmış vidada da kaldığı açıdan sürer */
  async cevirJest(l) { const c = this.ekran(l.h.konum), y = l.tur === 'gevset' ? -1 : 1; await this.git(c.x + 78, c.y, 200); for (let a = 0; this.el === l && a < 13; a += 0.16 * Math.min(4, this.hiz)) { this.p = { x: c.x + Math.cos(a * y) * 78, y: c.y + Math.sin(a * y) * 78 }; await bekle(18); if (this.dur) break; } }
  async soyJest(l) { await bekle(260); const y = this.yonPx(l.h.konum, l.h.telYon); await this.git(this.p.x + y.x * 130, this.p.y + y.y * 130, 520); await bekle(60); }
  /** Sıradaki işi sanal imleçle yapar: "Göster", klavye ve sınama aynı yolu kullanır. Yarıda kalan iş (elde ya da aleti yerinde bekleyen) kaldığı yerden biter. */
  async jest(hedefId) {
    const b = this.motor.acik[0]; if (!b || this.kilit) return false; this.sanal = true; this.dur = false; const no = this.motor.no, D = this.dunya; try {
      for (let i = 0; i < 250 && (this.kamera.ucus || this.dunya.oturuyor) && !this.dur; i++) await bekle(20); /* kamera daha yoldayken hedef kayar */
      if (b.nesne === 'fis' && D.fisTers && !hedefId) { this.fisCevir(); await bekle(350 / this.hiz); }
      if (this.el?.faz === 'devril') { for (let i = 0; this.el && i < 100; i++) await bekle(20); return true; } /* kart kendisi devriliyor: iş zaten bitiyor */ if (this.el) this.elBosalt(); /* G tuşuna iş eldeyken basıldı */ const Y = this.bekleyen;
      if (Y) { const q = this.ekran(Y.h.konum); await this.git(q.x + (Y.faz === 'soy' ? 0 : 78), q.y, 480); /* bekleyen alet işin başında: tutma yeri değil, işin kendisi */ } else { const e = this.ekran(D.tutma(b.nesne)); await this.git(e.x, e.y, 480); const y = this.ekran(D.tutma(b.nesne)); this.p = { x: y.x, y: y.y }; /* nesne yerine süzülürken kaymış olabilir */ } if (!this.bas()) return false; await bekle(90 / this.hiz); const l = this.el; if (!l) return false;
      if (l.faz === 'tasi') {
        for (let n = 0; n < 8 && this.el === l && l.faz === 'tasi'; n++) { const w = hedefId || this.motor.acik.find((x) => x.nesne === l.id)?.hedef, h = l.hedefler.find((x) => x.id === w); if (!h) break; const q = this.ekran(h.kol || h.nokta || (h.satir ? this.satir(l, h) : h.konum)); await this.git(q.x, q.y, 650); if (!h.halka) { for (let d = 0; d < 3 && !this.dur; d++) { const oldu = () => this.el !== l || l.faz !== 'tasi' || l.yer?.id === w || l.redH?.id === w || (!hedefId && !this.motor.acik.some((x) => x.hedef === w)); await bekle(40); for (let i = 0; i < 6 && !oldu(); i++) await bekle(20); if (oldu()) break; while (l.yol < 150 && this.el === l) { l.yol += 12; await bekle(12); } if (d) { const g = this.ekran(h.im || h.nokta || (h.satir ? this.satir(l, h) : h.konum)); await this.git(g.x, g.y, 200); } } /* kısa yolda ucun imlece göre kayıklığı sönmemiş olabilir, uç yandaki deliğe düşer: oturmadıysa önce kayıklık söner, yetmezse halkanın ortasına gider */ await bekle(Math.max(280, 420 / this.hiz)); if (this.motor.adim?.gezdir && this.el === l) { for (let i = 0; i < 90 && this.el === l && this.motor.acik.some((x) => x.hedef === w); i++) await bekle(20); continue; } break; } await bekle(Math.max(60, 160 / this.hiz)); }
        if (this.el === l && l.faz === 'cevir') await this.cevirJest(l);
        if (this.el === l && l.faz === 'soy') await this.soyJest(l);
        for (let i = 0; this.el === l && l.faz === 'tut' && i < 200; i++) await bekle(25);
        if (this.el === l && l.faz === 'ayar') await this.ayarJest(l);
      } else if (l.faz === 'ayar') await this.ayarJest(l);
      else if (l.faz === 'cevir') await this.cevirJest(l);
      else if (l.faz === 'soy') await this.soyJest(l);
      else if (l.faz === 'bas') { for (let i = 0; this.el === l && i < 60; i++) await bekle(20); }
      else if (l.faz === 'evir') { const y = D.evirYon?.(l.id) || SAGA; await this.git(this.p.x + 165 * y.x, this.p.y + 165 * y.y, 900); await bekle(80); }
      else if (l.faz === 'cek') { const y = this.cekYon(l.id); await this.git(this.p.x + y.x * 130, this.p.y + y.y * 130, 600); await bekle(450); }
      else if (l.faz === 'kaydir') { const q = this.ekran(V(-14, MASA + 13, SATIR.siyah)); await this.git(q.x, q.y, 900); await bekle(80); }
      else if (l.faz === 'don') { const c = this.ekran(l.d.orta), r = Math.max(46, Math.hypot(this.p.x - c.x, this.p.y - c.y)), a0 = Math.atan2(this.p.y - c.y, this.p.x - c.x); for (let t = 0; this.el === l && t < l.d.hedef + 0.6; t += 0.09) { const q = a0 + t * (l.d.yon || l.yon || 1); /* iki yöne de dönebilen tekerlek yarıda kaldıysa başlanan yönde */ this.p = { x: c.x + Math.cos(q) * r, y: c.y + Math.sin(q) * r }; await bekle(20); if (this.dur) break; } }
      else if (l.faz === 'incele') { await bekle(450); const p = l.id === 'motor' ? D.motorP : D[l.id]; for (let i = 0; i < 4 && this.el === l && !l.buldu; i++) { const k = D.ekranda(0, 0), n = p.uc(this.motor.adim.incele.uc).yon.negate(), c = k.f.clone().negate(), x = V().crossVectors(n, c), s = Math.acos(Math.max(-1, Math.min(1, n.dot(c)))); if (x.lengthSq() < 1e-5) x.copy(k.t); x.normalize(); await this.git(this.p.x + x.dot(k.t) * s / 0.0095, this.p.y + x.dot(k.r) * s / 0.0095, 800); await bekle(420); } await bekle(500); }
      else if (l.faz === 'kadran') { const m = D.alet.multimetre, c = this.ekran(m.oynar.kadran.getWorldPosition(V())), r = 60, a0 = Math.atan2(this.p.y - c.y, this.p.x - c.x), f = (m.m.kademe[this.motor.acik[0].hedef] - D.kadranHedef) * Math.PI / 180; for (let t = 0; t <= 1.001 && this.el === l; t += 0.03) { this.p = { x: c.x + Math.cos(a0 + f * t) * r, y: c.y + Math.sin(a0 + f * t) * r }; await bekle(20); } await bekle(400); }
      else if (l.faz === 'gez') { for (let i = 0; i < 1500 && this.el === l; i++) { const q = this.ekran(D.isik.position); this.p = { x: q.x, y: q.y }; await bekle(16); if (this.dur) break; } }
      if (this.el) this.birak(); await bekle(60); return this.motor.no !== no || true;
    } finally { this.sanal = false; }
  }
}
/** Taşınan nesnenin yüzeyle arasındaki en az boşluk (mm) */
const PAY = { makaron: 4, fis: 9, onfis: 9, espk: 12, bag: 9, demet: 5, uzdemet: 5, uz: 3.4, tel: 3.4, prob: 1.6, alet: 3 };
/** Çevirme jestinin varsayılan ekran yönü; dersin dünyası evirYon(id) ile değiştirebilir (o zaman boşa bırakma sözü de işin kendi sözüdür) */
const SAGA = { x: 1, y: 0 }, D_evir = (e, l) => !!e.dunya.evirYon?.(l.id);
const _y = V(), _s = V(), _e = V(), _d = V(), _f = V(), _g = V(), _r = V(), _t = V(), _2 = new THREE.Vector2(), _q = new THREE.Quaternion();
