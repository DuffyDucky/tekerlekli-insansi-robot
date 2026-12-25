// Adım motoru: saf durum makinesi. Üç boyutlu dünya yalnız "dene" der; izin, ret ve ilerleme burada.
//   adım.bekle: [{ tur, nesne, hedef, sonuc }]  sıra serbestse adım.serbest = true
//   durum(): bütün bitmiş işlerin "sonuc" yamaları katlanmış hali → dünya her an bundan sıfırdan kurulabilir (geri al, baştan yap, atla)

/** '@siyah' → siyah telin takılı olduğu pinin adı (iki GND'den hangisi seçildiyse) */
const coz = (h, S) => (typeof h === 'string' && h.includes('@') ? h.replace(/@(\w+)/, (_, t) => S.uc?.[t]?.split(':')[1] ?? '?') : h);

export class AdimMotoru {
  /** ders: DERS nesnesi (ADIMLAR, ILK, surum, kural). surum, adım kimlikleri ya da iş sıraları değişince artar: eski kayıt tanınmaz, alıştırma baştan başlar */
  constructor(ders, veri) { this.ders = ders; this.adimlar = ders.ADIMLAR; this.veri = veri; this.ilk = ders.ILK; this.no = 0; this.biten = []; this.secim = {}; this.teyit = {}; this.dinle = () => {}; }
  get adim() { return this.adimlar[this.no]; }
  get bitti() { return this.no >= this.adimlar.length; }
  get kalan() { const S = this.adim && this.durum(); return this.adim ? this.adim.bekle.map((b, i) => ({ ...b, hedef: coz(b.hedef, S), i })).filter((b) => !this.biten.includes(b.i)) : []; }
  /** Şu an yapılabilir işler: sırası gelen (ya da serbestse hepsi). */
  get acik() { const k = this.kalan; return this.adim?.serbest ? k : k.slice(0, 1); }
  /** Bulunulan işin görünümü: iş kendi kamerasını getirdiyse o geçerli */
  get gorunum() { const a = this.adim, g = this.acik[0]?.gorus; return a && g ? { ...a, ...g } : a; }
  durum(no = this.no, biten = this.biten) {
    const s = structuredClone(this.ilk);
    const yaz = (y) => { for (const [p, d] of Object.entries(y || {})) { const l = p.split('/'); let o = s; while (l.length > 1) o = o[l.shift()] ??= {}; o[l[0]] = coz(typeof d === 'object' ? structuredClone(d) : d, s); } };
    this.adimlar.forEach((a, i) => { if (i > no) return; yaz(a.basta); a.bekle.forEach((b, j) => { if (i < no || biten.includes(j)) { const x = this.secim[a.id + '/' + j]; yaz(x ? Object.fromEntries(Object.entries(b.sonuc).map(([p, d]) => [p, d === b.hedef ? x : d])) : b.sonuc); const q = b.aralik && this.secim[a.id + '/' + j + '#']; if (q !== undefined && b.aralik) yaz({ [b.degerYer]: q }); /* ayarlanan gerçek değer */ } }); if (i < no) yaz(a.sonuc); });
    return s;
  }
  /** İşlemeden sorar: doğru mu, değilse neden? */
  kontrol(e) { const b = this.acik.find((x) => x.tur === e.tur && x.nesne === e.nesne && (x.hedef === e.hedef || x.esdeger?.includes(e.hedef))); return b ? { dogru: true } : { dogru: false, mesaj: this.retSebebi(e) }; }
  /** Döndürerek ayarlanan iş (is.aralik: [en az, en çok], is.degerYer: durumdaki yeri): bırakılan değer kabul bandında mı. e.deger verilmezse adımın kendi değeri geçerli.
   *  eylem: { tur, nesne, hedef, deger? } → { sonuc: 'oldu' | 'adim' | 'ret', mesaj } */
  dene(e) {
    const a = this.adim; if (!a) return { sonuc: 'ret', mesaj: 'Alıştırma bitti.' };
    const b = this.acik.find((x) => x.tur === e.tur && x.nesne === e.nesne && (x.hedef === e.hedef || x.esdeger?.includes(e.hedef)));
    if (!b) return { sonuc: 'ret', mesaj: this.retSebebi(e) };
    if (b.aralik) { const k = a.id + '/' + b.i + '#'; if (e.deger === undefined) delete this.secim[k]; else { const s = this.aralikDisi(b, e.deger); if (s) return { sonuc: 'ret', mesaj: s }; this.secim[k] = e.deger; } }
    this.biten.push(b.i); if (e.hedef !== b.hedef) this.secim[a.id + '/' + b.i] = e.hedef; else delete this.secim[a.id + '/' + b.i];
    if (this.biten.length === a.bekle.length) { this.no++; this.biten = []; this.dinle(); return { sonuc: 'adim', is: b, adim: a }; }
    this.dinle(); return { sonuc: 'oldu', is: b, adim: a };
  }
  /** Değer kabul bandının dışındaysa söz (kural.deger yazar), içindeyse null */
  aralikDisi(b, v) { return v >= b.aralik[0] - 1e-6 && v <= b.aralik[1] + 1e-6 ? null : this.ders.kural.deger?.(b, v) || (v > b.aralik[1] ? 'Hâlâ yüksek, geri çevir.' : 'Hâlâ düşük, çevirmeye devam et.'); }
  retSebebi(e) {
    const a = this.adim, [, k] = String(e.nesne).split(':'), { uc, sebep, dogruMu, siraDisi } = this.ders.kural;
    if (e.tur === 'bagla' && uc.test(e.hedef) && this.veri.teller.some((t) => t.kimlik === k)) {
      const s = sebep(this.veri, k, e.hedef); if (s) return s;
      if (dogruMu(this.veri, k, e.hedef)) return siraDisi?.(this.veri, k, e.hedef, this.acik[0]) || 'Yer doğru, ama şimdi sırası değil. Önce ekrandaki işi bitir.';
    }
    if (e.tur === 'etiket' && this.kalan.some((x) => x.nesne === e.nesne && x.hedef === e.hedef)) return 'Doğru yer, ama sırası sonra. Önce sıradaki etiketi tak.';
    return a.ret?.[`${e.nesne}>${e.hedef}`] || a.ret?.[`>${e.hedef}`] || a.ret?.[`${e.nesne}>`] || this.acik[0]?.ret?.replace('{bu}', String(e.hedef).split(':').pop().replace('-', '−')) || a.ret?.['*'] || 'Bu buraya uymuyor. Parlayan halkaya götür.';
  }
  git(no) { this.no = Math.max(0, Math.min(this.adimlar.length, no)); this.biten = []; this.dinle(); }
  geri() { if (this.biten.length) { this.biten.pop(); this.dinle(); } else this.git(this.no - 1); }
  bastan() { this.biten = []; this.dinle(); }
  kaydet() { return { surum: this.ders.surum, teyit: { ...this.teyit }, id: this.adim?.id ?? null, no: this.no, biten: [...this.biten], secim: { ...this.secim } }; }
  yukle(k) { if (!k || k.surum !== this.ders.surum || !Array.isArray(k.biten)) return false; const no = k.id === null ? this.adimlar.length : this.adimlar.findIndex((a) => a.id === k.id); if (no < 0) return false;
    this.no = no; this.secim = k.secim || {}; this.teyit = k.teyit || {}; this.biten = (k.biten || []).filter((i) => this.adim && i < this.adim.bekle.length); return true; }
}
