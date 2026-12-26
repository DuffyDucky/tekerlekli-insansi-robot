// Durum makinesi (bütün bölümlerde aynı). Bölüm B şunu verir:
//   SURUM, ilk() → S, ASAMALAR, ISLER, SOKME, yanlis(nesne, hedef, S, V) → sebep, gecerli(S), sokmeOner?(is, S) → iş kimliği | null, takili?(nesne): elle sökülen takılı parça mı
// İş: { id, asama, nesne | nesne(S), hedef, el, bitti(S), engel(S, V) → null | { tur, soz, coz, sayi }, yap(S, ek) }. Talimat adım numarasından değil durumdan türer.
// 22.12.2026'da durum.js içindeydi (Montaj); bölümler çoğalınca buraya alındı, davranış aynı.
export const sayi = (x) => (Math.round(x * 10) / 10).toString().replace('.', ',');
export const sira = (soz, ...coz) => ({ tur: 'sira', soz, coz });
export const nesneOf = (is, S) => (typeof is.nesne === 'function' ? is.nesne(S) : is.nesne);
export const arac = (is, S) => is.arac || (nesneOf(is, S).startsWith('alyan') ? 'alyan' : 'el');
const HARITA = new WeakMap(), harita = (B) => { let h = HARITA.get(B); if (!h) HARITA.set(B, h = new Map([...B.ISLER, ...B.SOKME].map((x) => [x.id, x]))); return h; };

export class Makine {
  constructor(B, V, S = B.ilk()) { this.B = B; this.V = V; this.S = S; this.H = harita(B); this.gecmis = []; this.bas = {}; this.dinle = null; }
  isAl(id) { return this.H.get(id); }
  engel(is, S = this.S) { return is.engel ? is.engel(S, this.V) : null; }
  /** Şimdi yapılacak tek iş: hedef sırasındaki ilk bitmemiş iş; engeli varsa engeli kaldıran iş. Sığmama ilk seferde DENENİR, görülünce sökme önerilir. */
  oneri(S = this.S) { for (const is of this.B.ISLER) { if (is.bitti(S)) continue; const t = this.B.sokmeOner?.(is, S); return { is: this.coz(t ? this.H.get(t) : is, S, 0), asil: is, sokme: !!t }; } return null; }
  coz(is, S, d) { const e = this.engel(is, S); if (!e || d > 12 || e.tur === 'yon' || (e.tur === 'sigmaz' && !S.gordu[e.anahtar])) return is; for (const c of e.coz) { const j = this.H.get(c); if (!j.bitti(S)) return this.coz(j, S, d + 1); } return is; }
  get bitti() { return !this.oneri(); }
  asama() { const o = this.oneri(); return o ? o.asil.asama : this.B.ASAMALAR.length; }
  /** (nesne, hedef) hangi iş? Önce önerilen, sonra yapılmamış herhangi bir iş, sonra gerekli sökme */
  bul(nesne, hedef, S = this.S) {
    const o = this.oneri(S)?.is, uy = (x) => nesneOf(x, S) === nesne && x.hedef === hedef; if (o && uy(o)) return o;
    return this.B.ISLER.find((x) => uy(x) && !x.bitti(S)) || this.B.SOKME.find((x) => uy(x) && x.uygun(S) && (x.el === 'cek' || this.B.takili?.(nesne))) || null;
  }
  /** Bu nesneyle şimdi yapılabilecek her şey (hedef noktaları için) */
  isler(nesne, S = this.S) { return [...this.B.ISLER.filter((x) => nesneOf(x, S) === nesne && !x.bitti(S)), ...this.B.SOKME.filter((x) => nesneOf(x, S) === nesne && x.uygun(S))]; }
  /** Sırası gelmemiş parça neden bekliyor (tek cümle), bekleyecek bir şey yoksa '' */
  erken(nesne, S = this.S) {
    const o = this.oneri(S)?.is, is = this.B.ISLER.find((x) => nesneOf(x, S) === nesne && !x.bitti(S)), e = is && this.engel(is, S); if (!e) return '';
    if (o && is.asama > o.asama && (e.coz || []).some((c) => this.isAl(c)?.asama === is.asama)) return '';   // engel de ileriki bölümün işi: oraya yollama, şimdiki iş söylensin
    return e.soz || '';
  }
  /** Değiştirmeden sorar */
  kontrol(nesne, hedef, S = this.S) {
    const is = this.bul(nesne, hedef, S); if (!is) return { sonuc: 'ret', is: null, soz: this.B.yanlis(nesne, hedef, S, this.V) };
    const e = this.engel(is, S); if (!e) return { sonuc: 'oldu', is }; return { sonuc: e.tur === 'sigmaz' ? 'sigmaz' : e.tur === 'doner' ? 'doner' : 'ret', is, soz: e.soz, engel: e };
  }
  dene(nesne, hedef, ek) {
    const r = this.kontrol(nesne, hedef); if (r.sonuc === 'sigmaz' && !this.S.gordu[r.engel.anahtar]) { this.sakla(); this.S.gordu[r.engel.anahtar] = this.S.gor[r.engel.anahtar] = true; this.dinle?.(); }
    if (r.sonuc !== 'oldu') return r; this.sakla(); r.is.yap(this.S, ek); this.dinle?.(); return r;
  }
  sakla() { const a = this.asama(), m = JSON.stringify(this.S); this.bas[a] ??= m; this.gecmis.push(m); if (this.gecmis.length > 200) this.gecmis.shift(); }
  cevir(yon) { this.S.yon = (this.S.yon + yon + 4) % 4; this.dinle?.(); return this.S.yon; }
  geri() { const m = this.gecmis.pop(); if (!m) return false; this.S = JSON.parse(m); for (const k of Object.keys(this.bas)) if (+k > this.asama()) delete this.bas[k]; this.dinle?.(); return true; }
  /** Bu aşamanın başına döner */
  bastan() { const m = this.bas[this.asama()]; if (!m) return false; this.gecmis.push(JSON.stringify(this.S)); this.S = JSON.parse(m); this.dinle?.(); return true; }
  sifirla() { this.S = this.B.ilk(); this.gecmis = []; this.bas = {}; this.dinle?.(); }
  kaydet() { return { surum: this.B.SURUM, kayit: this.V.kayit, S: this.S, gecmis: this.gecmis.slice(-40), bas: this.bas }; }
  yukle(o) { if (!o || o.surum !== this.B.SURUM || !this.B.gecerli(o.S)) return false; this.S = o.S; this.gecmis = (o.gecmis || []).filter((x) => { try { return this.B.gecerli(JSON.parse(x)); } catch { return false; } }); this.bas = o.bas || {}; return true; }
}
