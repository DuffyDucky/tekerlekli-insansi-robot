// Etkileşim: fare (ve onu taklit eden sanal imleç: klavye, "Bana göster", sınama) → tutma, taşıma, çevirme, hizalama, çekme.
// Karar vermez: her denemeyi duruma (montaj.kontrol / montaj.dene) sorar. Fare yaklaşımı kablaj3d/src/etkilesim.js'den.
// Bölüm alt sınıf yazar (bolumler/arka-sag-etk.js, bolumler/ortak-etk.js) ve şunları verir: tutKural, tasi, hedefler, nesneAdi, dunyaNesnesi, incele, inceleYon, merkez, cevirBasla, cevirPoz, tersSoz, ek, cevir;
// isteğe bağlı: secimli (birden çok yer varken önerilenin üstünden geçerken takılmasın, orada yavaşlayınca otursun), tasiKoy, somutla, vardiEk, birakEk, bosaltEk, ayniKalir, cevrilir, cevrilmeli, cevirSoz (gösterirken her çevirmenin sözü), uzaklik, daireR, oturmaSesi, enAlt, zemin ve UZAK, YAKALA, BOS, OKLU tabloları. this.B: bölüm.
import * as THREE from 'three';
import { V } from './yardim.js';
import { hizli } from './cevirme.js';
import { nesneOf } from './makine.js';
import { ara } from './dunya-temel.js';
import { cal } from './ses.js';

const PI = Math.PI, der = PI / 180, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = (t) => t * t * (3 - 2 * t), X = V(1, 0, 0);
const Qe = (e, a) => new THREE.Quaternion().setFromAxisAngle(e, a);
export class Etkilesim {
  constructor(o) {
    Object.assign(this, o); this.p = { x: innerWidth / 2, y: innerHeight / 2 }; this.el = null; this.bekleyen = null; this.kilit = false; this.sanal = false; this.klavye = false; this.kam = this.sahne.kam; this.ray = new THREE.Raycaster(); this.hiz = 1;
    const t = this.sahne.tuval, k = (e) => { if (!this.sanal && !(this.klavye && this.el)) this.p = { x: e.clientX, y: e.clientY }; }; t.style.touchAction = 'none'; t.addEventListener('contextmenu', (e) => e.preventDefault());
    t.addEventListener('pointerdown', (e) => { if (this.sanal) return; try { t.setPointerCapture(e.pointerId); } catch {} k(e); this.klavye = false; this.arayuz.dokunuldu(); if (e.button === 0) { if (!this.bas()) { this.yorunge = this.montaj.bitti ? 'cevir' : 'bos'; this.bosBas = { ...this.p }; } } else this.yorunge = e.button === 1 || e.shiftKey ? 'kaydir' : 'cevir'; this.son = { ...this.p }; if (e.button === 1) e.preventDefault(); });
    t.addEventListener('pointermove', (e) => { if (this.klavye && this.el && Math.hypot(e.movementX, e.movementY) < 4) return; const a = this.son; if (!this.sanal) this.klavye = false; if (this.el && !this.sanal && e.buttons === 0) { k(e); this.birak(); return; } k(e); if (!this.sanal && this.el && DAIRE[this.el.faz]) this.daire(this.el); /* dönüş her fare olayında toplanır */ if (this.yorunge && this.yorunge !== 'bos' && a) { this.kamera[this.yorunge](e.clientX - a.x, e.clientY - a.y); this.son = { x: e.clientX, y: e.clientY }; } });
    const up = (e) => { if (this.sanal) return; k(e); if (this.yorunge) { const b = this.yorunge === 'bos'; this.yorunge = null; if (b) this.bosTut(); } else if (this.el) this.birak(); }; t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
    const odak = () => { this.yorunge = null; if (this.el && !this.sanal) this.birak(true); }; addEventListener('blur', odak); document.addEventListener('visibilitychange', () => { if (document.hidden && !window.__sinama?.arkaPlan) odak(); });
    t.addEventListener('wheel', (e) => { e.preventDefault(); if (this.sanal) return; const l = this.el || this.bekleyen; if (l && DAIRE[l.faz]) { this.adimla(Math.sign(e.deltaY), l, 0.5); } else if (l?.faz === 'tasi' && this.cevrilir(l)) this.cevir(Math.sign(e.deltaY)); else this.kamera.yaklas(e.deltaY); }, { passive: false });
  }
  // ---- bölümün değiştirebileceği varsayılanlar
  get UZAK() { return {}; } get YAKALA() { return {}; } get BOS() { return {}; } get OKLU() { return {}; }
  /** Tutulmayan zemin nesnesi mi */
  zemin(n) { return this.B.zemin?.(n) || false; }
  enAlt() { return 72; } daireR() { return 84; } oturmaSesi() { return 'klik'; } cevrilir() { return false; } cevrilmeli() { return false; } tasiKoy() { return false; } somutla() {} vardiEk() { return false; } ek() { return {}; }
  get S() { return this.montaj.S; }
  oneri() { return this.montaj.oneri(); }
  /** Boşa basıldı: sessiz kalma, neyin gerektiğini söyle */
  bosTut(id) {
    if (this.arayuz.bekler) { this.arayuz.devamVurgula(); cal('birak'); return; } if (this.kilit || this.montaj.bitti) return; const o = this.oneri(); if (!o) return; const n = nesneOf(o.is, this.S), ad = this.B.cumleAdi(n), m = this.ekran(this.dunya.tut(n)), q = this.bosBas || this.p, yak = Math.hypot(m.x - q.x, m.y - q.y) < 110, h = id || this.dunyaNesnesi(), ok = this.OKLU[o.is.id], yerSoz = ok ? 'turuncu oktan' : 'turuncu halkadan';
    this.arayuz.mesaj(h ? `${h === 'yer' ? 'Burada tutulacak bir şey yok.' : `Bu: ${this.B.cumleAdi(h)}.`} Şimdi ${ad} gerekiyor, ${yerSoz} tut.` : yak ? `Az kaldı: ${ad} için tam ${yerSoz} tut.` : `${this.B.buyuk(ad)} turuncu ${ok ? 'okun içinde' : 'halkada'}. Oradan tut. Çevreye bakmak için sağ tuş.`, 'ret'); cal('birak');
  }
  // ---- ekran ↔ dünya (kablaj3d)
  ekran(p) { const v = _e.copy(p).project(this.kam); return { x: (v.x + 1) / 2 * this.sahne.w, y: (1 - v.y) / 2 * this.sahne.h, z: v.z }; }
  derinlik(p) { return -_d.copy(p).applyMatrix4(this.kam.matrixWorldInverse).z; }
  nokta(x, y, d) { const h = V(x / this.sahne.w * 2 - 1, 1 - y / this.sahne.h * 2, 0.5).unproject(this.kam).sub(this.kam.position), f = _f.set(0, 0, -1).applyQuaternion(this.kam.quaternion); return h.multiplyScalar(d / h.dot(f)).add(this.kam.position); }
  yonPx(p, d) { const a = this.ekran(p), b = this.ekran(_g.copy(p).addScaledVector(d, 10)), x = b.x - a.x, y = b.y - a.y, u = Math.hypot(x, y) || 1; return { x: x / u, y: y / u, px: u / 10 }; }
  isin() { this.ray.setFromCamera(_2.set(this.p.x / this.sahne.w * 2 - 1, 1 - this.p.y / this.sahne.h * 2), this.kam); return this.ray; }
  bulAday() {
    const o = this.oneri(); if (!o) return this.dunyaNesnesi(); const n = nesneOf(o.is, this.S), e = this.ekran(this.dunya.tut(n)), d = Math.hypot(e.x - this.p.x, e.y - this.p.y); if (d < 30) return n; if (this.OKLU[o.is.id]) { const c = this.ekran(this.merkez({ nesne: n, tur: n, is: o.is })); if (Math.hypot(c.x - this.p.x, c.y - this.p.y) < this.OKLU[o.is.id] + 24) return n; } /* dönme okunun üstünden de tutulur */ const h = this.dunyaNesnesi(); if (h && !this.zemin(h)) return h; if (d < 46) return n;
    let en = 24, bul = null; for (const q of Object.values(this.dunya.n)) { if (!q.g.visible) continue; const a = this.nesneAdi(q.id), t = this.ekran(this.dunya.tut(q.id)), u = Math.hypot(t.x - this.p.x, t.y - this.p.y); if (u < en) { en = u; bul = a; } } return bul;
  }
  // ---- tutma
  bas() {
    if (this.kilit) return false; if (this.el && (this.el.faz === 'dokun' || this.el.buldu)) return true; if (this.bekleyen) { const b = this.bekleyen, e = this.ekran(this.merkez(b)), n = nesneOf(this.oneri()?.is || b.is, this.S); if (Math.hypot(e.x - this.p.x, e.y - this.p.y) < 300) { this.el = b; this.bekleyen = null; b.aci = null; b.tersT = 0; this.daire(b); cal('tut'); return true; } this.bekleyen = null; this.bosalt(); void n; }
    const n = this.bulAday(); if (!n) return false; const S = this.S, o = this.oneri()?.is, D = this.dunya, soyle = (s) => { this.arayuz.mesaj(s, 'ret'); cal('ret'); return true; };
    if (!o) return false; if (this.zemin(n) && nesneOf(o, S) !== n) return false; return this.tutKural(n, S, o, D, soyle);
  }
  basla(l) { l.t = 0; l.son = { ...this.p }; l.s0 = { ...this.p }; l.yol = 0; this.el = l; cal('tut'); this.arayuz.mesajKapat(); return true; }
  /** İncelenen yüzün bize dönmesi için sürüklenecek ekran yönü ve kalan açı (°). Ok, "Bana göster" ve bırakma sözü aynı hesabı kullanır */
  inceleYol(l) { const [y, esik] = this.inceleYon(l.is.bak), n = y.clone().applyQuaternion(l.q), c = this.kam.position.clone().sub(l.orta).normalize(), v = n.clone().cross(c), k = n.dot(c); if (v.length() < 0.05 && k < 0) v.set(0, 1, 0); const dx = v.dot(V(0, 1, 0).applyQuaternion(this.kam.quaternion)), dy = v.dot(V(1, 0, 0).applyQuaternion(this.kam.quaternion)), u = Math.hypot(dx, dy) || 1; return { dx, dy, x: dx / u, y: dy / u, kalan: Math.max(0, (Math.acos(sik(k, -1, 1)) - Math.acos(esik)) / der) }; }
  // ---- her kare
  guncelle(dt) {
    const l = this.el; if (l) { l.t += dt; l.yol += Math.hypot(this.p.x - l.son.x, this.p.y - l.son.y); if (DAIRE[l.faz] && (this.sanal || this.klavye)) this.daire(l); this['faz_' + l.faz]?.(l, dt); if (this.el === l) l.son = { ...this.p }; } else if (this.bekleyen) { const b = this.bekleyen; if (b.faz === 'hizala') this.faz_hizala(b, dt); else this.cevirPoz(b, dt); }
  }
  faz_yatir(l) { const D = this.dunya; D.yatirElde = true; let en = 1e9, f = 0; for (let i = 0; i <= 45; i++) { const a = i / 45 * PI / 2, e = this.ekran(V(0, 1290, 0).applyMatrix4(D.robotMat(a))), d = Math.hypot(e.x - this.p.x, e.y - this.p.y); if (d < en) { en = d; f = a; } } l.k = f / (PI / 2); D.fi += (f - D.fi) * 0.35; if (l.k > 0.93 && D.fi > 1.3) { D.yatirElde = false; cal('otur'); this.tamam(l); } }
  faz_incele(l, dt) {
    const D = this.dunya, dx = this.p.x - l.son.x, dy = this.p.y - l.son.y; l.gir = Math.min(1, l.gir + dt * 3.2); const cu = V(0, 1, 0).applyQuaternion(this.kam.quaternion), cr = V(1, 0, 0).applyQuaternion(this.kam.quaternion); if (!l.buldu) { l.q.premultiply(Qe(cu, dx * 0.011)).premultiply(Qe(cr, dy * 0.011)); }
    D.koy(l.id, ara({ p: l.p0, q: l.q0 }, { p: l.orta, q: l.q }, yum(l.gir))); this.sonIncele = { id: l.id, q: l.q }; const [y, esik] = this.inceleYon(l.is.bak), n = y.clone().applyQuaternion(l.q), c = this.kam.position.clone().sub(l.orta).normalize(), nk = n.dot(c); if (l.is.bak === 'motor') this.gorus = nk; if (nk > esik && l.yol > 12) l.k = Math.min(1, l.k + dt * 1.9); else if (!l.buldu) l.k = Math.max(0, l.k - dt * 2.5);
    if (l.k >= 1 && !l.buldu) { l.buldu = 0.001; cal('halka'); this.arayuz.mesaj(this.oldu(l.is), '', 0); } if (l.buldu) { l.buldu += dt * this.hiz; const T = Qe(V(0, 0, 0), 0).setFromUnitVectors(n, c.clone().add(V(0, -0.3, 0).applyQuaternion(this.kam.quaternion)).normalize()); /* biraz eğik: düz metal yüz ışığı göze vurmasın */ l.q.premultiply(Qe(V(0, 1, 0), 0).slerp(T, Math.min(1, dt * 5))); if (l.buldu > 2.4 && !l.bitti) { l.bitti = true; this.tamam(l); } }
  }
  faz_tasi(l, dt) {
    const D = this.dunya, kk = Math.max(0, 1 - l.yol / 140), m = { x: this.p.x + l.fark.x * kk, y: this.p.y + l.fark.y * kk }; let en = 1e9, h = null; const o = this.montaj.oneri()?.is, on = o && nesneOf(o, this.S) === l.nesne ? o.hedef : null; for (const a of l.H) { let d = this.uzaklik(a, l, m); if (a === on) d -= 14; if (d < en) { en = d; h = a; } } l.h = h; l.d = en;
    const T = h && D.hedefNokta(h, l.nesne), e0 = T && this.ekran(T), u0 = T ? Math.max(120, Math.hypot(e0.x - l.s0.x, e0.y - l.s0.y)) : 1, k = T ? yum(sik(1 - (en - 16) / (u0 * 0.75))) : 0, w = this.nokta(m.x, m.y, l.der0 + ((T ? this.derinlik(T) : l.der0) - l.der0) * k); w.y = Math.max(w.y, this.enAlt());
    if (this.tasiKoy(l, w, dt)) { /* bölüm kendi taşıdı */ } else {
      const yk = h && D.yaklas(l.nesne, h, this.UZAK[l.nesne.split(':')[0]] ?? 22, this.ek(l.nesne, h, l)), a = { p: w.clone().add(l.p0.clone().sub(l.m0)), q: l.q0 }; let d = a; if (yk) { const b = { p: yk.p.clone().add(w.clone().sub(T)), q: yk.q }; d = ara(a, b, k); } d.p.y = Math.max(d.p.y, this.enAlt(l.nesne)); const c = D.n[l.id], f = 1 - Math.exp(-dt * 26); D.koy(l.id, { p: c.p.clone().lerp(d.p, f), q: c.q.clone().slerp(d.q, f) }); }
    if (l.red && (h !== l.red || en > 70)) l.red = null; if (h && en < (this.YAKALA[l.nesne] || this.YAKALA[l.nesne.split(':')[0]] || 30) * (l.genis && h === on ? 1.7 : 1) && !l.red && l.t > 0.12) { let hizP = Math.hypot(this.p.x - l.son.x, this.p.y - l.son.y) / Math.max(dt, 0.004); if (!l.genis && this.secimli?.(l)) { hizP = l.hz = (l.hz ?? 999) * 0.7 + hizP * 0.3; if (hizP >= 130) l.durT = 0; } /* tek karelik duraklama durmak sayılmasın */ /* yanlış yerin üstünden geçerken uyarma, orada durunca uyar */ if ((h === on && !(h.startsWith('kap:') && hizP > 380) && !this.secimli?.(l)) || hizP < 130) l.durT = (l.durT || 0) + dt; if (l.durT > (h === on ? 0.05 : 0.28)) { l.durT = 0; this.vardi(l, h); } } else l.durT = 0;
  }
  /** Taşınan nesnenin (ekrandaki yeri m) hedefe uzaklığı, px. Bölüm değiştirebilir: hedefi nokta değil alan olan parça */
  uzaklik(h, l, m) { const e = this.ekran(this.dunya.hedefNokta(h, l.nesne)); return Math.hypot(e.x - m.x, e.y - m.y); }
  /** Nesne hedefe vardı */
  vardi(l, h) {
    const r = this.montaj.kontrol(l.nesne, h), D = this.dunya; if (r.sonuc === 'ret') { l.red = h; this.arayuz.mesaj(r.soz, 'ret', 6500); cal('ret'); this.ilerledi?.(); return; }
    l.hedef = h; l.is = r.is; this.somutla(l, h);
    if (r.sonuc === 'sigmaz') { this.montaj.dene(l.nesne, h); const d = D.yaklas(l.nesne, h, 0, this.ek(l.nesne, h, l)); this.el = null; D.elde = null; D.serbest.clear(); D.tuzak(l.nesne, d, r.engel.carpan); D.sars(r.engel.carpan, V(0, 0, 1), 5, 0.3); D.kur(this.S); cal('carp'); this.tuzak?.(r, h, l.nesne); return; }
    if (r.is.el === 'gor') { const d = D.yaklas(l.nesne, h, 0, this.ek(l.nesne, h, l)), g = this.B.olsaydi(r.is, this.montaj.V); this.montaj.dene(l.nesne, h); this.el = null; D.elde = null; D.serbest.clear(); D.tuzak(l.nesne, d, g.carpan, true); D.kur(this.S); cal('carp'); this.tuzak?.({ ...r, engel: g }, h, l.nesne); return; }
    const e = r.is.el; if (e === 'cevir') { this.cevirBasla(l, r.is, h, r.sonuc === 'doner' ? r : null); return; } if (this.vardiEk(l, r, h)) return;
    if (e === 'dokun') { Object.assign(l, { faz: 'dokun', dt: 0 }); cal('klik'); return; } cal(this.oturmaSesi(l)); this.tamam(l);
  }
  faz_dokun(l, dt) { l.dt += dt * this.hiz; const d = this.dunya.yaklas(l.nesne, l.hedef, 0), x = X.clone().applyQuaternion(d.q); d.q.premultiply(Qe(x, Math.sin(l.dt * 9) * 0.14 * sik(1.2 - l.dt))); const c = this.dunya.n[l.id], f = 1 - Math.exp(-dt * 18); this.dunya.koy(l.id, { p: c.p.clone().lerp(d.p, f), q: c.q.clone().slerp(d.q, f) }); if (l.dt > 0.9) this.tamam(l); }
  /** Saat yönü (dışarıdan bakınca) ekranda + mı − mi */
  yuzYon(l) { const d = l.faz === 'cevir' ? l.d : X.clone().applyQuaternion(this.dunya.cerceve().q); return d.dot(this.kam.position.clone().sub(this.merkez(l))) > 0 ? 1 : -1; }
  daire(l) { const c = this.ekran(this.merkez(l)), dx = this.p.x - c.x, dy = this.p.y - c.y, R = Math.hypot(dx, dy); if (R < 9) { l.aci = null; return; } const a = Math.atan2(dy, dx); if (l.aci === null || l.aci === undefined) { l.aci = a; return; } let f = a - l.aci; f -= Math.round(f / 2 / PI) * 2 * PI; l.aci = a; if (Math.abs(f) > 1.6) return; this.dondur(f, l); }
  /** Tuş ya da tekerlek adımı. Hizalamada küçük: büyük adım 10°’lik oturma aralığının üstünden atlayıp duruyordu */
  adimla(yon, l, a = 0.35) { this.dondur(yon * (l.faz === 'hizala' ? 0.12 : a), l); }
  /** f: ekranda saat yönü + (radyan) */
  dondur(f, l = this.el) {
    if (!l) return; f *= this.yuzYon(l);                       // artık: dışarıdan bakınca saat yönü +
    if (l.faz === 'cevir') return this.cevirDon(l, f); if (l.faz === 'hizala') { l.a -= f / der; l.a -= Math.round(l.a / 360) * 360; l.sesA = (l.sesA || 0) + Math.abs(f); if (l.sesA > 0.35) { l.sesA = 0; cal('tik'); } return; } if (l.faz === 'don') { l.bir = sik(l.bir - f, -0.5, 0.5); return; } if (l.faz === 'burk') { l.a += f / der; }
  }
  cevirDon(l, f) {
    if (l.gir < 0.6) return; if (l.ters) f = -f; if (f < 0) { l.yanlis -= f; l.tersT = (l.tersT || 0) - f; if (l.yanlis > 0.9) { l.yanlis = -2; this.arayuz.mesaj(this.tersSoz(l), 'ret'); cal('ret'); } return; }
    l.yanlis = Math.max(0, l.yanlis - f); l.tersT = Math.max(0, (l.tersT || 0) - f); if (l.doner) { l.top += f; l.sesA += f; if (l.sesA > 0.7) { l.sesA = 0; cal('disli'); } if (l.top > 5 && !l.dedi) { l.dedi = true; this.arayuz.mesaj(l.doner.soz, 'ret', 0); cal('ret'); l.bitir = 0.9; } return; }
    const h = hizli(l.P, l.k), sert = l.P.tam ? 1 - 0.55 * yum(sik(1 - (1 - l.k) * l.P.tam / 0.7)) : l.arac && !l.ters ? 1 - 0.62 * yum(sik((l.k - 0.55) / 0.45)) : l.is.id.startsWith('m4-somun') ? 1 - 0.5 * yum(sik((l.k - 0.75) / 0.25)) : 1, dk = f / (2 * PI * l.P.tur) * sert * h * (l.P.tam ? 1 : 1.12); l.k = Math.min(1, l.k + dk); l.elA += f * sert; l.sesA += f; if (l.sesA > (l.arac ? 0.42 : 0.6)) { l.sesA = 0; cal(l.arac && !l.ters && (l.k > 0.7 || l.P.tam) ? 'gicir' : l.arac ? 'disli' : 'tik'); }
  }
  faz_cevir(l, dt) { this.cevirPoz(l, dt); if (l.bitir !== undefined) { l.bitir -= dt; if (l.bitir <= 0) { this.el = null; this.bosalt(true); this.ilerledi?.(); } return; } if (l.k >= 1) { cal(l.ters ? 'ayril' : l.arac || l.is.id.startsWith('deney') || l.is.id.startsWith('m4-somun') ? 'dayandi' : 'kucukKlik'); if (!l.ters && l.arac) this.dunya.sars(l.id, V(1, 0, 0), 5, 0.12); this.tamam(l); } }
  // ---- bitir / bırak
  tamam(l, ek) { const D = this.dunya; this.el = this.bekleyen = null; D.elde = null; D.serbest.clear(); D.telElde = null; D.yatirElde = D.burkElde = false; this.sonIncele = l.faz === 'incele' ? this.sonIncele : null; D.acik = l.faz === 'incele' && this.ayniKalir?.(l) ? { id: l.id, q: l.q.clone() } : null; /* sıradaki iş de aynı parçaya bakıyorsa olduğu açıda kalsın */ const r = this.montaj.dene(l.nesne, l.is.el === 'incele' ? undefined : (l.hedef ?? l.is.hedef), ek); if (l.faz === 'cevir') this.eldeKalsin(l.nesne, D.n[l.id], l.d); this.bitti(r.is ? r : { sonuc: 'oldu', is: l.is }, l); }
  /** Sıradaki iş de aynı alyanla: alet tepsiye dönmez, son cıvatanın önünde elde bekler */
  eldeKalsin(n, o, d) { const s = this.montaj.oneri()?.is; this.dunya.askida = n.startsWith('alyan') && s && nesneOf(s, this.S) === n ? { id: n, d: { p: o.p.clone().addScaledVector(d, 15), q: o.q.clone() } } : null; }
  bosalt(mesajKalsin) { const D = this.dunya; D.elde = null; D.serbest.clear(); D.telElde = null; D.yatirElde = D.burkElde = false; if (!mesajKalsin) this.arayuz.mesajKapat(); D.kur(this.S); this.bosaltEk?.(); }
  iptal() { this.dur = true; this.el = this.bekleyen = null; this.sanal = false; this.sonIncele = null; this.gosteri = null; this.dunya.acik = this.dunya.askida = null; this.dunya.tuzakKapat(); this.bosalt(); }
  birak(zorla) {
    const l = this.el; if (!l) return; if (l.bitti || l.buldu || l.faz === 'dokun') return; /* alet yerine değdi: bırakılsa da iş kendi biter */
    if (l.faz === 'incele' && !zorla && l.yol > 12 && this.inceleYol(l).kalan === 0) { l.k = 1; l.yol = 999; return this.faz_incele(l, 0); }
    if (!zorla && ['tasi', 'yatir', 'cek'].includes(l.faz)) { // hızlı bırakıldı: imlecin son yeri de sayılır, varmışsa iş boşa gitmez
      const f = l.faz; l.t = Math.max(l.t, 0.2); l.yol += Math.hypot(this.p.x - l.son.x, this.p.y - l.son.y); l.son = { ...this.p }; l.genis = true; for (let i = 0; i < (f === 'yatir' ? 16 : f === 'cek' ? 1 : 8) && this.el === l && l.faz === f && !l.red; i++) this['faz_' + f](l, 0.05); if (this.el !== l || l.faz === 'dokun' || l.oto) return; /* tam bırakırken değdi: iş kendi biter (l.oto: kendi kayan, kendi dönen) */ }
    this.el = null; cal('birak'); if (l.faz === 'cevir') { if (l.dedi) { this.bosalt(true); this.ilerledi?.(); return; } this.bekleyen = l; if (l.tersT > 0.5 && !zorla) this.arayuz.mesaj(this.tersSoz(l), 'ret'); else if (l.k < 0.05 && !zorla) this.arayuz.mesaj('Bırakma: basılı tut ve halkanın çevresinde daire çiz.', '', 3200); return; }
    if (this.birakEk?.(l, zorla)) return;
    if (l.faz === 'hizala') { this.bekleyen = l; this.arayuz.mesaj('Daha denk gelmedi. Tut ve daire çizerek çevir.', '', 3200); return; }
    if (l.faz === 'tasi') { const o = this.oneri(), hd = l.h && l.d < 130; this.bosalt(!!l.red); if (!l.red && !zorla) { if (!l.H.length) this.arayuz.mesaj(this.BOS[l.nesne.split(':')[0].replace(/\d+$/, '')] || 'Bunun gideceği yer daha hazır değil.', 'ret'); else if (o && nesneOf(o.is, this.S) !== l.nesne && !hd) this.arayuz.mesaj(this.montaj.erken(l.nesne) || `${this.B.buyuk(this.B.cumleAdi(l.nesne))} yerine döndü. Şimdi ${this.B.cumleAdi(nesneOf(o.is, this.S))} gerekiyor.`, 'ret', 6500); else if (l.yol > 20) this.arayuz.mesaj(hd ? this.yakinSoz?.(l) || 'Az kaldı: mavi halkanın tam üstüne getir.' : 'Mavi halkaya kadar götür.', 'ret'); else this.arayuz.mesaj('Basılı tut ve mavi halkaya sürükle.', 'ret'); } this.ilerledi?.(); return; }
    if (l.faz === 'incele') { this.dunya.acik = { id: l.id, q: l.q.clone() }; const w = this.inceleYol(l).kalan; this.bosalt(); if (!zorla) this.arayuz.mesaj(l.yol < 20 ? 'Basılı tut ve sürükle, parça döner.' : w < 30 ? 'Az kaldı. Yeniden tut, ok yönünde biraz daha çevir.' : 'Bıraktığın açıda duruyor. Yeniden tut, ok yönünde çevir.', 'ret', 3500); return; }
    this.bosalt(); if (zorla) return; const s = { yatir: 'Basılı tut, direği ok yönünde yere kadar indir.', cek: 'Basılı tut ve ok yönünde çek.', don: l.k > 0.1 ? 'Turu bitirmedin. Basılı tut, yavaşça tam bir daire çiz.' : 'Basılı tut ve yavaşça daire çiz, tam bir tur.', burk: 'Basılı tut, ok yönünde daire çizer gibi biraz daha burk.' }[l.faz]; if (s) this.arayuz.mesaj(s, 'ret', 3500);
  }
  // ---- sıradaki imleç yeri: "Bana göster", klavye ve tarayıcı sınaması aynı yolu kullanır
  yol(p, dt = 1 / 30) {
    const l = this.el || this.bekleyen, D = this.dunya, git = (h, v = 620) => { const x = h.x - p.x, y = h.y - p.y, u = Math.hypot(x, y), a = Math.min(u, v * dt); return u < 0.5 ? { ...h } : { x: p.x + x / u * a, y: p.y + y / u * a }; };
    if (!l) { const o = this.oneri(); return o ? this.ekran(D.tut(nesneOf(o.is, this.S))) : p; }
    if (l.faz === 'tasi') { const o = this.oneri()?.is, h = o && nesneOf(o, this.S) === l.nesne ? o.hedef : l.H[0], e = this.ekran(D.hedefNokta(h, l.nesne)), k = Math.max(0, 1 - l.yol / 140); return git({ x: e.x - l.fark.x * k, y: e.y - l.fark.y * k }); }
    if (l.faz === 'dokun') return p; if (l.faz === 'yatir') return git(this.ekran(V(0, 1290, 0).applyMatrix4(D.robotMat(Math.min(PI / 2, D.fi + 0.16)))), 420); if (l.faz === 'incele') { if (l.buldu) return p; const w = this.inceleYol(l), g = (x) => sik(x * 34, -8, 8) * dt * 30; return { x: p.x + g(w.dx) + (l.yol < 14 ? 1.5 : 0), y: p.y + g(w.dy) }; }
    if (l.faz === 'cek') { const y = this.yonPx(l.p0, l.yon); return { x: p.x + y.x * 260 * dt, y: p.y + y.y * 260 * dt }; }
    const c = this.ekran(this.merkez(l)), R = l.faz === 'cevir' ? 74 : this.daireR(l), a = Math.atan2(p.y - c.y, p.x - c.x), s = this.yuzYon(l) * (l.faz === 'hizala' ? Math.sign(l.artik ?? l.a) || 1 : l.ters ? -1 : 1), w = a + s * (l.faz === 'hizala' ? 1.9 : 6.2) * dt, r = Math.hypot(p.x - c.x, p.y - c.y), r2 = r + sik(R - r, -300 * dt, 300 * dt); return { x: c.x + Math.cos(w) * r2, y: c.y + Math.sin(w) * r2 };
  }
  async jest() {
    if (this.kilit || this.sanal || !this.oneri()) return; this.sanal = true; this.dur = false; this.bekleyen = null; const bek = (ms) => new Promise((r) => setTimeout(r, ms / this.hiz)), hedef = this.yol(this.p), n0 = this.montaj.gecmis.length; let cv = 0; while (this.cevrilmeli() && !this.dur) { this.cevir(1); const s = this.cevirSoz?.(++cv); if (s) this.arayuz.mesaj(s, 'notr', 0); await bek(s ? 1100 : 260); this.arayuz.mesajKapat(); }
    for (let i = 0; i < 40 && !this.dur; i++) { const e = this.yol(this.p), u = Math.hypot(e.x - this.p.x, e.y - this.p.y); if (u < 2) break; const a = Math.min(1, Math.max(14, u * 0.22) / u); this.p = { x: this.p.x + (e.x - this.p.x) * a, y: this.p.y + (e.y - this.p.y) * a }; await bek(16); } void hedef; await bek(160); if (this.dur || !this.bas()) { this.sanal = false; return; }
    let t = performance.now(); const son = t + 30000; while (!this.dur && (this.el || this.bekleyen) && this.montaj.gecmis.length === n0 && performance.now() < son) { await bek(16); const s = performance.now(), d = Math.min(0.05, (s - t) / 1000) * this.hiz; t = s; if (this.el) this.p = this.yol(this.p, d * 0.85); } if (this.el && !this.el.buldu && this.montaj.gecmis.length === n0) this.birak(true); this.sanal = false;
  }
}
/** Halkanın çevresinde daire çizilen hareketler */
const DAIRE = { cevir: 1, hizala: 1, don: 1, burk: 1 };
const _e = V(0, 0, 0), _d = V(0, 0, 0), _f = V(0, 0, 0), _g = V(0, 0, 0), _2 = new THREE.Vector2();
