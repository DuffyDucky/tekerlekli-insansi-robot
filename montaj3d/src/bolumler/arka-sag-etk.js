// 3. bölümün (arka sağ tahrik) kendine özel hareketleri: neyin nereye gideceği, inceleme, burkma, teker çevirme, cıvata duruşları.
// Genel olan (tutma, taşıma, daire, klavye yolu, "Bana göster") ../etkilesim.js'de. 23.12.2026'da oradan ayrıldı, davranış aynı.
import * as THREE from 'three';
import { V } from '../yardim.js';
import { KAPLIN } from '../duzeltme.js';
import { cevirme, donme } from '../cevirme.js';
import { nesneOf, isAl, sayi } from '../durum.js';
import { ara } from '../dunya-temel.js';
import { cumleAdi, buyuk } from '../metin.js';
import { cal } from '../ses.js';
import { Etkilesim } from '../etkilesim.js';

const PI = Math.PI, der = PI / 180, sik = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), yum = (t) => t * t * (3 - 2 * t), X = V(1, 0, 0), Qe = (e, a) => new THREE.Quaternion().setFromAxisAngle(e, a);
/** Halka yerine dönme okuyla gösterilen işler: ok yarıçapı (px) */
export const OKLU = { 'kaplin-cevir': 62, 'kaplin-dene': 62, 'kontrol-teker': 118 };
const DAIRE = { cevir: 1, hizala: 1, don: 1, burk: 1 };
const UZAK = { m4: 24, m3: 12, m36: 12, somun: 10, anahtar: 6, braket: 26, motor: 27, kaplin: 24, teker: 26, alyan3: 16, alyan25: 14, alyan2: 14, pul4: 10, pul3: 8 }, YAKALA = { teker: 44, motor: 40, braket: 40, tel: 34, 'yigin:m4': 38, 'yigin:m3': 38 };
const BOS = { alyan: 'Şimdi bu alyanla çevrilecek bir cıvata takılı değil.', anahtar: 'Anahtarın tutacağı somun daha takılmadı.', somun: 'Somun cıvatanın ucuna takılır, önce cıvatayı delikten geçir.', m: 'Bu cıvatanın gireceği delik daha hazır değil. Önce braket.' };
export class EtkArkaSag extends Etkilesim {
  get UZAK() { return UZAK; } get YAKALA() { return YAKALA; } get BOS() { return BOS; } get OKLU() { return OKLU; }
  enAlt(n) { return n ? 70 + (n === 'teker' ? 26 : n === 'motor' ? 14 : 0) : 72; }
  daireR(l) { return l.nesne === 'teker' ? 120 : 84; }
  oturmaSesi(l) { return l.nesne === 'braket' ? 'otur' : 'klik'; }
  cevrilir(l) { return l.nesne === 'braket'; }
  cevrilmeli() { return this.oneri().is.id === 'braket-tak' && this.S.yon; }
  ayniKalir(l) { return l.is.bak === 'motor'; }
  bosaltEk() { if (this.S.teker !== 'takili') this.dunya.tekerAci = 0; }
  tasiKoy(l, w) { if (l.nesne !== 'tel') return false; this.dunya.telElde = w; return true; }
  /** Genel ad (m4, m3, somun) hedefe varınca o hedefin gerçek parçasıyla yer değiştirir */
  somutla(l, h) { const D = this.dunya, m = /^(bd|mh|sy|td)(?::(\d))?$/.exec(h), g = l.nesne === 'm4' ? (h === 'td' ? 'm4x2' : 'm4x' + m[2]) : l.nesne === 'm3' && m ? 'm3x' + m[2] : l.nesne === 'm3' && h === 'md' ? 'm3x0' : l.nesne === 'somun' ? 'somun' + m[2] : null; if (g && g !== l.id) { D.takas(l.id, g); D.elde = l.id = g; const S = this.S; D.kur(S); D.n[g].pul && (D.n[g].pul.visible = l.nesne === 'm4' ? S.pul4 : true); } }
  vardiEk(l, r) { const D = this.dunya, e = r.is.el; if (e !== 'oturt' && e !== 'altigen') return false; cal('kucukKlik'); Object.assign(l, { faz: 'hizala', tur: e === 'oturt' ? 'motor' : 'teker', a: e === 'oturt' ? 100 : 27, aci: null, gir: 0, d0: { p: D.n[l.id].p.clone(), q: D.n[l.id].q.clone() } }); this.ilerledi?.(); return true; }
  birakEk(l) { if (l.faz !== 'hizala' || l.tur !== 'kaplin') return false; this.montaj.dene('kaplin', 'aci', { aci: Math.round(l.a) || 1 }); this.arayuz.mesaj('Set vidası daha düz yüze bakmıyor. Tut ve çevirmeye devam et.', 'ret'); this.bosalt(true); return true; }
  tutKural(n, S, o, D, soyle) {
    if (!o) return false; if (!S.yatik) { if (n !== 'sase' && nesneOf(o, S) !== n) return false; return this.basla({ faz: 'yatir', nesne: 'sase', is: o }); } if (['plaka', 'sase'].includes(n) || n.startsWith('kap:')) return false;
    if (o.el === 'incele') { const is = nesneOf(o, S) === n ? o : ['braket', 'motor', 'mil', 'kaplin'].map((k) => isAl('tanis-' + k)).find((x) => x.nesne === n && !x.bitti(S)); if (!is) return soyle(['braket', 'motor', 'kaplin'].includes(n) ? `${buyuk(cumleAdi(n))} tamam. Şimdi ${cumleAdi(nesneOf(o, S))}.` : `Bu: ${cumleAdi(n)}, sırası gelecek. Şimdi ${cumleAdi(nesneOf(o, S))} gerekiyor.`); return this.incele(is); }
    const hd = (h) => { const r = this.montaj.kontrol(n, h); if (r.sonuc === 'ret') return soyle(r.soz); return this.dogrudan(r.is, n); };
    if (n === 'teker' && S.teker === 'takili') return S.tc === 'yok' ? hd('cek') : S.tc === 'elle' ? (S.tut ? soyle('Lastiği tutuyorsun. Şimdi 3 mm alyan gerekiyor.') : hd('tut')) : hd('dondur');
    if (n === 'kaplin' && S.kaplin === 'milde') return S.teker === 'takili' ? soyle('Kaplin tekerin içinde.') : o.id === 'sok-kaplin' ? hd('cek') : !S.set ? hd('aci') : S.dene !== true && !(S.dene === 'kaydi') ? hd('dene') : soyle(S.dene === 'kaydi' ? 'Set vidası sıkılı, kaplin dönmez. Önce ' + sayi(KAPLIN.setAlyan) + ' mm alyanla gevşet.' : 'Kaplin sıkı, tutuyor.');
    if (n === 'motor' && S.motor === 'brakette') return hd('cek'); if (n === 'braket' && S.braket === 'yerinde') return o.id === 'kontrol-braket' || S.kontrol.braket ? (S.kontrol.braket ? soyle('Braket sağlam, buna baktın.') : hd('oynat')) : soyle(S.m4.every((x) => x === 'siki') ? 'Braket yerinde ve sıkılı.' : 'Braket yerinde, öbür elin tutuyor.');
    if (n.startsWith('m3t:')) { const i = n[4]; return S.m3[i] === 'elle' && o.id === 'sok-m3:' + i ? hd('mh:' + i) : soyle(S.m3[i] === 'siki' ? 'Bu cıvata sıkılı.' : 'Bu cıvata elle tutturuldu. Onu 2,5 mm alyan sıkar.'); } if (n === 'm36t' || n === 'm35t') return hd('geri'); if (n.startsWith('m4t:')) return soyle((n[4] < 2 ? S.m4[n[4]] : S.tc) === 'siki' ? 'Bu cıvata sıkılı.' : `Bu cıvata yerinde. Şimdi ${cumleAdi(nesneOf(o, S))} gerekiyor.`); if (n.startsWith('somunt:')) return soyle('Bu somun yerinde. Onu 7 mm anahtar tutar.');
    if (n === 'anahtar' && S.anahtar !== null) return soyle('Anahtar somunu tutuyor, öbür elinde.'); if (n === 'tel' && o.id !== 'kontrol-tel') return soyle('Teller en sonda toplanacak.'); if (n === 'pul4' || n === 'pul3') { const u = n === 'pul4' ? 'pul4' : 'pul3'; if (o.id !== u) return soyle(`Bu pul ${u === 'pul4' ? 'M4' : 'M3'} cıvata için, sırası gelecek. Şimdi ${cumleAdi(nesneOf(o, S))} gerekiyor.`); }
    return this.tasi(n);
  }

  // ---- neye basıldı
  nesneAdi(id) { const S = this.S, m = /^(m4x|m3x|somun)(\d)$/.exec(id); if (!m) return id === 'm36' && (S.deney === 1 || S.deney === 2) ? 'm36t' : id; if (id === 'm3x0' && S.deney === 4 && S.motor !== 'brakette') return 'm35t'; const i = +m[2]; if (m[1] === 'm4x') return !S.ayri.m4 ? 'yigin:m4' : (i < 2 ? S.m4[i] : S.tc) !== 'yok' ? 'm4t:' + i : 'm4'; if (m[1] === 'm3x') return !S.ayri.m3 ? 'yigin:m3' : S.m3[i] !== 'yok' ? 'm3t:' + i : 'm3'; return ['elle', 'siki'].includes(S.m4[i]) ? 'somunt:' + i : 'somun'; }
  dunyaNesnesi() { const r = this.isin(); let en = 1e9, bul = null; for (const o of Object.values(this.dunya.n)) { if (!o.g.visible) continue; const h = r.intersectObject(o.g, true)[0]; if (h && h.distance < en) { en = h.distance; bul = this.nesneAdi(o.id); } } for (const a of this.dunya.tel) { const h = r.intersectObject(a)[0]; if (h && h.distance < en) { en = h.distance; bul = 'tel'; } } const c = r.intersectObject(this.dunya.robot, true)[0]; if (c && c.distance < en) { bul = c.object.name === 'plaka' ? 'plaka' : 'sase'; } if (!bul) for (const k of ['m4', 'm3']) if (r.intersectObject(this.dunya.kap[k], true)[0]) bul = 'kap:' + k; return bul; }
  tasi(n) {
    const D = this.dunya, id = D.somut(n), H = this.hedefler(n), m = D.tut(n), e = this.ekran(m), o = D.n[id]; if (n !== 'tel') { D.elde = id; } else D.telElde = m.clone();
    return this.basla({ faz: 'tasi', nesne: n, id, H, m0: m, fark: { x: e.x - this.p.x, y: e.y - this.p.y }, der0: this.derinlik(m), p0: o?.p.clone(), q0: o?.q.clone(), red: null });
  }
  /** Bu nesnenin gidebileceği (doğru ya da yanlış) yerler */
  hedefler(n) {
    const S = this.S, l = [], iki = [0, 1], dort = [0, 1, 2, 3], al = n.startsWith('alyan'), mot = S.motor === 'brakette', tk = S.teker === 'takili'; if (n.startsWith('yigin')) return ['kap:m4', 'kap:m3']; if (al && !(S.ayri.m4 && S.ayri.m3)) return ['m4', 'm3'].filter((k) => !S.ayri[k]).map((k) => 'yigin:' + k);
    if (al) { l.push(...iki.filter((i) => S.m4[i] !== 'yok').map((i) => 'bd:' + i), ...dort.filter((i) => S.m3[i] !== 'yok').map((i) => 'mh:' + i)); if (S.tc !== 'yok') l.push('td'); if (S.kaplin === 'milde' && !tk) l.push('set'); return l; }
    if (n === 'm4' || n === 'm3' || n === 'm36') { if (S.braket === 'yerinde' && n !== 'm36') l.push(...iki.filter((i) => S.m4[i] === 'yok').map((i) => 'bd:' + i)); if (mot) l.push(...dort.filter((i) => S.m3[i] === 'yok').map((i) => 'mh:' + i)); else if (n !== 'm4') l.push('md'); if (tk && S.tc === 'yok') l.push('td'); return l; }
    if (n === 'somun') return iki.filter((i) => S.m4[i] !== 'yok').map((i) => 'sy:' + i); if (n === 'anahtar') return iki.filter((i) => S.m4[i] !== 'yok').map((i) => 'sy:' + i); if (n === 'motor') return S.deney === 1 ? ['kenar', 'yuva'] : ['yuva'];
    return { braket: ['plaka'], kaplin: ['mil'], teker: S.kaplin === 'milde' ? ['uc'] : ['mil'], pul4: ['m4uc'], pul3: ['m3uc'], etiket: ['telucu'], tel: ['ust'] }[n] || [];
  }
  cevir(yon = 1) { const l = this.el; if (l && DAIRE[l.faz]) return this.adimla(yon, l); if (this.oneri()?.is.id !== 'braket-tak' && l?.nesne !== 'braket') return; this.montaj.cevir(yon); cal('kucukKlik'); if (this.S.braket === 'tezgah' && this.S.motor === 'tezgah') { /* tezgâhtaki braket de takılacağı yöne döner */ this.dunya.acik = { id: 'braket', q: this.dunya.braketYonlu(this.S.yon).q }; if (!l) this.dunya.kur(this.S); } if (l) l.red = null; this.arayuz.mesajKapat(); if (!l) this.arayuz.mesaj('Çevrildi. Braketi tut, plakaya götür.', '', 1800); }
  /** İşi doğrudan yerinde başlatan hareketler (takılı parça) */
  dogrudan(is, n) {
    const D = this.dunya, S = this.S, l = { nesne: n, is, hedef: is.hedef, id: D.somut(n) }; if (is.el === 'tikla') { this.basla({ ...l, faz: 'tikla' }); this.tamam(this.el); return true; }
    if (is.el === 'hizala') { D.serbest.add('kaplin'); return this.basla({ ...l, faz: 'hizala', a: S.kapAci, tur: 'kaplin', aci: null }); } if (is.el === 'burk') { D.serbest.add('kaplin'); return this.basla({ ...l, faz: 'burk', a: 0, mm: 0, aci: null }); } if (is.el === 'don') return this.basla({ ...l, faz: 'don', top: 0, bir: 0, aci: null });
    if (is.el === 'cek') { const f = D.cerceve(), y = { teker: V(1, 0, 0), kaplin: V(1, 0, 0), motor: V(-1, 0, 0), braket: V(0, -1, 0) }[n].applyQuaternion(f.q); if (n !== 'braket') D.elde = l.id; return this.basla({ ...l, faz: 'cek', yon: y, mm: 0, p0: D.n[l.id].p.clone(), q0: D.n[l.id].q.clone() }); }
    if (is.el === 'cevir') { D.serbest.add(l.id); this.basla(l); this.cevirBasla(l, is, is.hedef); return true; } return false;
  }
  // ---- inceleme
  incele(is) { const D = this.dunya, o = D.n[is.nesne], kose = this.kam.position, orta = this.nokta(this.sahne.w * 0.47, this.sahne.h * 0.42, { braket: 250, motor: 250, mil: 225, kaplin: 150 }[is.bak]), h = kose.clone().sub(orta).normalize(); D.elde = is.nesne; const ayni = this.sonIncele?.id === is.nesne ? this.sonIncele.q : null, bas = { braket: [0.2, -2.2], motor: [0.35, 2.3], mil: null, kaplin: [0.2, 2.6] }[is.bak], q = ayni?.clone() || (bas ? this.kam.quaternion.clone().multiply(Qe(V(1, 0, 0), bas[0])).multiply(Qe(V(0, 1, 0), bas[1])) : o.q.clone()); return this.basla({ faz: 'incele', nesne: is.nesne, id: is.nesne, is, orta, q, k: 0, h, gir: 0, p0: o.p.clone(), q0: o.q.clone() }); }
  inceleYon(bak) { return { braket: [V(0, 1, 0), 0.9], motor: [V(1, 0, 0), 0.95], mil: [V(0, -1, 0), 0.86], kaplin: [V(0, -1, 0), 0.9] }[bak]; }
  ek(n, h, l) { return { aci: n === 'motor' && h === 'yuva' ? 100 : 0, uzun: h === 'td' && n === 'alyan3', girmez: n === 'alyan3' && h === 'yigin:m3' }; }
  // ---- daire hareketleri
  /** Çevresinde dönülen noktanın dünya yeri */
  merkez(l) { const D = this.dunya, f = D.cerceve(); return l.faz === 'cevir' ? l.bas : V({ motor: 20, kaplin: 22, teker: 40 }[l.tur || l.nesne] || 30, 0, 0).applyQuaternion(f.q).add(f.p); }
  tersSoz(l) { return l.ters ? 'Ters yön: bu sıkar. Sökmek için saat yönünün tersine, ok yönünde çevir.' : l.hedef.startsWith('sy') ? 'Ters yön. Somunu arkadan görüyorsun, ok yönünde çevir.' : 'Ters yön: bu gevşetir. Ok yönünde, saat yönünde çevir.'; }
  faz_hizala(l, dt) {
    const D = this.dunya, f = 1 - Math.exp(-dt * 16); l.gir = Math.min(1, (l.gir || 0) + dt * 4); const es = l.tur === 'teker' ? 60 : 360, a = l.a - Math.round(l.a / es) * es; l.artik = a; let d;
    if (l.tur === 'motor') d = D.yaklas('motor', 'yuva', 0.6, { aci: l.a }); else if (l.tur === 'teker') { d = D.tekerDurus(17.5); d.q.multiply(Qe(X, l.a * der)); } else d = D.kaplinDurus(0, l.a); const c = D.n[l.id]; D.koy(l.id, l.tur === 'kaplin' ? d : { p: c.p.clone().lerp(d.p, f), q: l.gir < 1 ? c.q.clone().slerp(d.q, f) : d.q });
    if (Math.abs(a) < (l.tur === 'teker' ? 5 : 7) && (l.gir >= 1 || l.tur === 'kaplin') && l.yol > 14) { cal('otur'); if (l.tur === 'teker') D.koy(l.id, { p: d.p, q: D.tekerDurus().q }); this.tamam(l, { aci: 0 }); }
  }
  /** Tutuyorsa kaplin mille BİRLİKTE (dişli kutusunun ağırlığıyla, geriden) döner; tutmuyorsa mil durur, kaplin üstünde kayar */
  faz_burk(l, dt) {
    const D = this.dunya, S = this.S, u = Math.abs(l.a); D.burkElde = true;
    if (S.kapAci === 0) { const h = -Math.sign(l.a) * Math.min(32, u * 0.6) * der; D.milAci += (h - D.milAci) * (1 - Math.exp(-dt * 7)); D.koy('kaplin', D.kaplinDurus(0, 0)); const m = Math.abs(D.milAci) / der; l.k = sik(m / 26); if (m > (l.ses || 0) + 7) { l.ses = m; cal(l.ses < 9 ? 'gergin' : 'disli'); } if (m > 26) this.tamam(l); return; }
    D.koy('kaplin', D.kaplinDurus(0, S.kapAci - l.a)); if (u > 4 && !l.ses) { l.ses = 1; cal('kay'); } l.k = sik(u / 45); if (u > 45) { const a = S.kapAci - l.a; cal('kay'); this.tamam(l); this.S.kapAci = Math.abs(a % 360) < 12 ? 40 : Math.round(a % 360); D.kur(this.S, true); }
  }
  /** Redüktörlü motor: teker ağır döner, elin gerisinden gelir, bırakınca durur */
  faz_don(l, dt) { l.hizli = Math.abs(l.bir) > 0.45 ? (l.hizli || 0) + dt : Math.max(0, (l.hizli || 0) - dt); if (l.hizli > 0.6 && !l.dedi) { l.dedi = true; this.arayuz.mesaj('Daha yavaş: motor ağır döner, teker elinin gerisinde kalıyor.', 'ret'); } const a = sik(l.bir, -2.4 * dt, 2.4 * dt); l.bir -= a; this.dunya.tekerAci += a; l.top += Math.abs(a); l.sesA = (l.sesA || 0) + Math.abs(a); if (l.sesA > 0.45) { l.sesA = 0; cal('disli'); } l.k = sik(l.top / (2 * PI)); if (l.top >= 2 * PI) this.tamam(l); }
  faz_cek(l) {
    const D = this.dunya, y = this.yonPx(l.p0, l.yon), s = (this.p.x - l.s0.x) * y.x + (this.p.y - l.s0.y) * y.y; if (l.nesne === 'braket') { const u = Math.hypot(this.p.x - l.s0.x, this.p.y - l.s0.y); l.k = sik(u / 90); if (u > 30 && !l.ses) { l.ses = 1; cal('gergin'); } if (u > 90) { cal('dayandi'); this.tamam(l); } return; }
    l.mm = Math.max(0, s / Math.max(0.6, y.px)); const son = { teker: 42, kaplin: 34, motor: 30 }[l.nesne]; l.k = sik(l.mm / son); D.koy(l.id, { p: l.p0.clone().addScaledVector(l.yon, l.mm), q: l.q0 }); if (l.mm > son) { cal('ayril'); this.tamam(l); }
  }
  // ---- cıvata / somun çevirme
  cevirBasla(l, is, h, doner = null) {
    const D = this.dunya, S = this.S, c = D.uc(h), P = cevirme(is, S, D.O), arac = l.nesne.startsWith('alyan'); Object.assign(l, { faz: 'cevir', is, hedef: h, P, k: 0, acc: 0, top: 0, ters: !!is.ters, arac, elA: 0, aci: null, uc: c, doner, uzun: !!is.uzun, gir: 0, yanlis: 0, sesA: 0 });
    if (c) { l.bas = c.bas.clone(); l.d = c.d.clone(); } else { const o = h === 'sy:0' || h === 'sy:1' ? D.somunDurus(+h[3], 3) : D.mdDurus(4); l.bas = o.p.clone(); l.d = X.clone().applyQuaternion(o.q); } l.d0 = D.n[l.id] && { p: D.n[l.id].p.clone(), q: D.n[l.id].q.clone() }; const [a, i] = is.id.split(':'); l.donen = a === 'm4-sik' ? 'm4x' + i : a === 'm3-sik' || a === 'sok-m3' ? 'm3x' + i : a === 'tc-sik' || a === 'sok-tc' ? 'm4x2' : null; if (l.donen) D.serbest.add(l.donen); if (a === 'm4-sik') { D.serbest.add('somun' + i); if (!doner) D.serbest.add('anahtar'); } cal('klik'); this.ilerledi?.();
  }
  /** Çevrilen parçaların ve aletin o anki duruşu */
  cevirPoz(l, dt) {
    const D = this.dunya, P = l.P, acik = P.d0 + (P.d1 - P.d0) * l.k, tur = donme(P, l.k, l.ters), ek = l.doner ? -l.top : 0, [a, i] = l.is.id.split(':'), don = (d, w) => { d.q.multiply(Qe(X, w)); return d; }; l.gir = Math.min(1, l.gir + dt * 4.5);
    const koy = (id, d) => { if (l.gir < 1 && l.d0 && id === l.id) d = ara(l.d0, d, yum(l.gir)); D.koy(id, d); };
    if (a === 'm4-somun') koy(l.id, don(D.somunDurus(+i, acik), tur)); else if (a === 'deney-6' || a === 'deney-5' || a === 'deney-cikar' || a === 'deney-geri') koy(l.id, don(D.mdDurus(acik), tur)); else if (a === 'm3-koy' || (a === 'sok-m3' && !l.arac)) koy(l.id, don(D.m3Durus(+i, acik), tur)); else if (a === 'tc-koy') koy(l.id, don(D.tcDurus(acik), tur));
    else if (a === 'm4-sik') { D.koy('m4x' + i, don(D.m4Durus(+i), tur + ek)); D.koy('somun' + i, don(D.somunDurus(+i, acik), ek ? -ek : 0)); if (!l.doner) D.koy('anahtar', D.anahtarDurus(+i, 0, acik)); /* anahtar somunla birlikte ilerler */ } else if (a === 'm3-sik' || a === 'sok-m3') D.koy('m3x' + i, don(D.m3Durus(+i, acik), tur)); else if (a === 'tc-sik' || a === 'sok-tc') { D.koy('m4x2', don(D.tcDurus(acik), tur + ek)); if (ek) D.tekerAci = ek; } else if (a === 'set-sik' || a === 'sok-set') D.setV.position.y = -acik - D.setEk(this.S.kapAci);
    if (l.arac) { const c = l.uc, w = (P.tam ? l.elA + Math.abs(ek) : Math.abs(tur + ek)) / der, y = c.yay, kal = Math.max(0, l.kalkT || 0), n = y ? Math.floor(w / y[1]) : 0; if (n !== l.tutus && l.tutus !== undefined && y) { l.kalkT = 0.2; l.eskiPsi = l.psi; } l.tutus = n; l.kalkT = Math.max(0, (l.kalkT || 0) - dt); const m = y ? w % y[1] : w; l.psi = y ? (l.ters ? y[0] + m : y[0] + y[1] - m) : 90 + (l.ters ? m : -m); const g = kal > 0.1 && l.eskiPsi !== undefined ? l.eskiPsi : l.psi, kalk = kal > 0 ? Math.sin(kal / 0.2 * PI) * 4 : 0; koy(l.id, D.alyanDurus(l.id, c.bas.clone().addScaledVector(c.d, a === 'm4-sik' ? 0 : a.includes('set') ? acik + D.setEk(this.S.kapAci) : acik - (a === 'tc-sik' || a === 'sok-tc' || a === 'm3-sik' || a === 'sok-m3' ? 0 : acik)), c.d, g, { uzun: l.uzun, yuva: c.yuva, kalk, u: c.u, v: c.v })); }
  }
}
