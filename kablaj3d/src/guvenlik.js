// Gerçek elektrikli dersin güvenlik katmanı (yalnız ders.guvenlik alanı olan derste kurulur; öbür derslerde hiç çalışmaz).
//   İki mod: "robot" (kullanıcı kendi okuduğunu yazar, sahnedeki hiçbir gösterge sayı göstermez) ve "alistirma" (sayılar modelden gelir, hep ÖRNEK yazar).
//   { tur: 'oku', satir: […] } işi: satırlar sırayla sorulur. Sınır dışı cevapta ders ilerlemez, "tutmazsa" paneli açılır; ileri yolu yoktur. kapi: 1 → aynı iş ortada büyük soru olarak açılır.
//   DUR: her an tek dokunuşla (ya da D tuşuyla) açılan kapatma sırası. O anki kaynağa göre vurgulanır.
// Satır: { k, t, s (soru), band: [en az, en çok] | (okunan) => band, birim, sec: [[değer, yazı]], iyi: değer | [değerler], degil: metin | (v, okunan) => metin, biter: 1 | (v, okunan) => 1 (gün biter), bekle: 1 (sınır dışıysa önce beklenir, kapatma istenmez; biter doğruysa geçmez), p, q, kademe, ek (o satırın durum yaması) }
const el = (ad, sinif, ic, ana) => { const e = document.createElement(ad); if (sinif) e.className = sinif; if (ic !== undefined) e.textContent = ic; ana?.appendChild(e); return e; };
const dug = (yazi, sinif, f, ana) => { const b = el('button', 'dug ' + sinif, undefined, ana); b.type = 'button'; el('span', '', yazi, b); b.onclick = () => { b.blur(); f(); }; return b; };
export const tr = (v) => String(v).replace('.', ',').replace('-', '−');
/** "5,02 V" → 5.02. Anlaşılmazsa null */
export const sayi = (s) => { const m = /^\s*([-−+]?\d+(?:[.,]\d+)?)\s*[a-zA-ZΩµ]*\s*$/u.exec(String(s)); return m ? +m[1].replace('−', '-').replace(',', '.') : null; };
export const SECIMLI = (r) => !!r.sec;
export const bandi = (r, okunan) => (typeof r.band === 'function' ? r.band(okunan) : r.band);
/** Saf karar: satırın cevabı kabul mü */
export const uygun = (r, v, okunan = {}) => { if (r.t === 'tik') return v === 'evet'; if (r.sec) return [].concat(r.iyi).includes(v); const b = bandi(r, okunan); return typeof v === 'number' && Number.isFinite(v) && v >= b[0] - 1e-9 && v <= b[1] + 1e-9; };
export const beklenenYazi = (r, okunan = {}) => { if (r.t === 'tik') return 'yapılmış olmalı'; if (r.sec) return [].concat(r.iyi).map((x) => r.sec.find((y) => y[0] === x)[1]).join(' ya da '); const b = bandi(r, okunan), f = (x) => tr(+x.toFixed(2)), u = r.birim ? ' ' + r.birim : ''; return b[0] === b[1] ? f(b[0]) + u : b[0] <= 0 ? `en çok ${f(b[1])}${u}` : `${f(b[0])} ile ${f(b[1])}${u} arası`; };
/** Satırın adı cümle olarak: soruysa soru işaretiyle, değilse noktayla biter */
export const satirAdi = (r) => { const s = r.kisa || r.s; return /[.?!]$/.test(s) ? s : s + '.'; };
/** “Tutmazsa” ekranının ilk satırı: [satırın adı, kalın söz]. yazi: kullanıcının cevabı, okunur biçimde */
export const farkYazi = (r, yazi) => [satirAdi(r), r.t === 'tik' ? 'Bu yapılmadı.' : `Senin cevabın: ${yazi}.`];
const TIK = [['evet', 'Yaptım, baktım'], ['hayir', 'Yapamadım']];

export class Guvenlik {
  constructor({ ders, motor, dunya, kamera, arayuz, etk, ac }) {
    Object.assign(this, { ders, motor, dunya, kamera, arayuz, etk, acEkran: ac, G: ders.guvenlik }); const g = (this.kayit = motor.secim.guv ||= { mod: null, okunan: {}, sapma: [] });
    const k = (this.kok = el('div', 'guv', undefined, arayuz.kok)); this.panel = el('section', 'oku', undefined, k); this.orta = el('section', 'orta-k', undefined, k); this.orta.setAttribute('role', 'dialog'); this.durK = el('section', 'dur-k', undefined, k); this.durK.setAttribute('role', 'dialog');
    const a = el('div', 'alt', undefined, k); this.bDur = dug('DUR', 'dur', () => this.dur(), a); this.bDur.title = 'Kapatma sırası (D)'; this.serit = el('button', 'serit', '', a); this.serit.type = 'button'; this.serit.onclick = () => this.modSor(); this.seritYaz();
    dunya.guv = this; this.acik = null; this.devamEdiyor = g.mod === 'robot' && motor.no > 0 && !motor.bitti; if (this.devamEdiyor) { const i = this.devamNo(motor.no); this.unut(i); motor.git(i); }
    addEventListener('keydown', (e) => this.tus(e), true); addEventListener('pointerdown', (e) => { if (e.button === 0 && e.target === dunya.sahne.tuval && this.kapali) { e.stopPropagation(); this.vurgula(); } }, true);
  }
  get mod() { return this.kayit.mod; }
  get robot() { return this.kayit.mod === 'robot'; }
  /** Sahneye dokunulmaz: bir güvenlik paneli cevap bekliyor */
  get kapali() { return !!this.acik || this.orta.classList.contains('acik') || this.durK.classList.contains('acik'); }
  kaydet() { this.motor.dinle(); }
  seritYaz() { const m = this.mod; this.serit.className = 'serit ' + (m || ''); this.serit.textContent = m === 'robot' ? 'Robotun başındasın' : m ? 'ALIŞTIRMA · sayılar örnek, robotta ölçülmedi' : 'Mod seçilmedi'; this.serit.title = 'Modu değiştir'; }
  /** Bu adımın ait olduğu işin başladığı adım */
  basNo(no) { const A = this.motor.adimlar, a = A[Math.min(no, A.length - 1)], b = this.G.basla?.[a.id] ?? this.G.basla?.[a.is]; return b ? A.findIndex((x) => x.id === b) : A.findIndex((x) => x.is === a.is); }
  /** Sayfa kapanıp açıldıysa dönülen adım: işin başı; G.devam o iş için daha eski bir adım isteyebilir (ölçümü bayatlayan iş) */
  devamNo(no) { const A = this.motor.adimlar, b = this.G.devam?.[A[Math.min(no, A.length - 1)].is]; return b ? A.findIndex((x) => x.id === b) : this.basNo(no); }
  /** i. adımdan başlayarak girilmiş bütün cevaplar silinir: baştan yapılan işte hiçbir değer hazır gelmez */
  unut(i) { for (const k of Object.keys(this.kayit.okunan)) if (this.motor.adimlar.findIndex((x) => x.id === k) >= i) delete this.kayit.okunan[k]; }
  // ------------------------------------------------------------------------------------------------ akış: ana.js adım ya da iş değişince çağırır
  ac() {
    const m = this.motor, a = m.adim, b = m.acik[0]; this.kapat(); const no = m.no; for (const k of Object.keys(this.kayit.okunan)) { const i = m.adimlar.findIndex((x) => x.id === k); if (i > no || (i === no && (!b || b.tur !== 'oku') && !m.biten.length)) delete this.kayit.okunan[k]; }
    if (!a) { this.arayuz.kart.classList.add('gizli'); return; } if (!this.mod) return this.modSor(); if (this.devamEdiyor) { this.devamEdiyor = false; return this.devamSoyle(); }
    if (b?.tur === 'oku') this.okuAc(a, b);
  }
  kapat() { this.acik = null; this.panel.classList.remove('acik'); this.orta.classList.remove('acik'); this.arayuz.kart.classList.remove('okunuyor'); this.dunya.okuYaz?.(null); }
  modSor() {
    const g = this.kayit, K = this.ortaKur('Hangisini yapıyorsun?', 'mod'); el('p', '', 'Bu derste robota ilk kez elektrik gelir. Ekrandaki sayılar bir modelden hesaplandı, robotunda ölçülmedi.', K);
    const sec = (mod, yazi, alt, c) => { const d = el('div', 'mod-s', undefined, K); dug(yazi, c, () => { const yeni = g.mod !== mod; g.mod = mod; this.kaydet(); this.seritYaz(); this.orta.classList.remove('acik'); if (yeni) { if (mod === 'robot') { g.okunan = {}; g.sapma = []; if (this.motor.no) this.motor.git(0); } this.acEkran(); } else this.ac(); }, d); el('p', '', alt, d); };
    sec('robot', 'Robotun başındayım', this.motor.no && g.mod !== 'robot' ? 'Baştan başlar. Her ölçümde kendi aletinde okuduğunu yazarsın, sınır dışındaysa ders ilerlemez.' : 'Her ölçümde kendi aletinde okuduğunu yazarsın. Değer sınır dışındaysa ders ilerlemez.', 'ana'); sec('alistirma', 'Yalnız alıştırma', 'Robota dokunmazsın. Değerler örnektir, üstünde hep ÖRNEK yazar.', '');
    K.querySelector('button').focus({ preventScroll: true });
  }
  devamSoyle() { const a = this.motor.adim, K = this.ortaKur(`${a.is}. işin başına döndün`, 'uyar'); el('p', '', 'Sayfa kapanıp açıldı. Robotun şu an ne durumda olduğunu sayfa bilemez: iş baştan yapılır, ölçümler yeniden sorulur. Önce robotu kapat:', K); const iki = el('div', 'iki', undefined, K); this.sira(iki, 'aku'); this.sira(iki, 'kaynak'); el('h3', '', 'Sonra robot böyle olmalı', K); this.hazirYaz(K, this.motor.no); const d = el('div', 'dugmeler', undefined, K); el('p', 'sor', 'Kaynağın çıkışı kapalı ya da akü fişi ayrı, ana anahtar OFF. Öyle mi?', K); K.append(d); dug('Evet, baktım: işe baştan başla', 'ana', () => (this.G.yaninda?.includes(a.is) && !a.bekle[0].kapi ? this.kisiSor() : this.ac()), d); }
  /** Baradaki gerilimle çalışan iş yarıda kaldıysa kapı sorusu yeniden sorulur: dünkü “burada” cevabı bugün geçmez */
  kisiSor() { const K = this.ortaKur('Yanında elektrik bilen biri var mı?', 'uyar'), d = el('div', 'dugmeler'); el('p', '', 'Bu iş bara canlıyken yapılır, yalnız yapılmaz. Bir eli mantarda, öbürü ana anahtarda dursun.', K); const h = el('p', 'hata', '', K); K.append(d); dug('Evet, burada', 'ana', () => this.ac(), d); dug('Hayır', '', () => { h.textContent = 'Onsuz başlama. Kaynağın fişini çek, gününü ona göre ayarla.'; }, d); }
  ortaKur(baslik, sinif) { const K = this.orta; K.innerHTML = ''; K.className = `orta-k acik ${sinif}`; el('h2', '', baslik, K); return K; }
  // ------------------------------------------------------------------------------------------------ okuma paneli
  okuAc(a, b) {
    const S = this.motor.durum(); this.acik = { a, b, S, i: 0 }; const o = (this.kayit.okunan[a.id] ||= {}); const j = a.bekle.indexOf(a.bekle[b.i]); this.acik.on = j + ':'; while (this.acik.i < b.satir.length && o[this.acik.on + b.satir[this.acik.i].k] !== undefined) this.acik.i++; if (this.acik.i >= b.satir.length) this.acik.i = 0, b.satir.forEach((r) => delete o[this.acik.on + r.k]);
    this.arayuz.kart.classList.add('okunuyor'); this.ciz();
  }
  /** Dersin o ana kadar okunan bütün değerleri: { 'adım.satır': v } + bu işinkiler kısa adıyla */
  get okunan() { const l = {}; for (const [a, o] of Object.entries(this.kayit.okunan)) for (const [k, v] of Object.entries(o)) { const y = k.slice(k.indexOf(':') + 1); l[a + '.' + y] = v; l[y] = v; } return l; }
  ornek(r) { return this.G.ornek(r, this.acik.S, this.okunan); }
  yaz(r, v) { if (r.t === 'tik') return 'tamam'; if (r.sec) return r.sec.find((x) => x[0] === v)?.[1] ?? String(v); return tr(v) + (r.birim ? ' ' + r.birim : ''); }
  ciz() {
    const { a, b, i, on } = this.acik, r = b.satir[i], o = this.kayit.okunan[a.id], K = b.kapi ? this.ortaKur(b.baslik, 'kapi') : this.panel; if (!b.kapi) { K.innerHTML = ''; K.classList.add('acik'); el('div', 'sira', `İş ${a.is} · ${this.ders.guvenlik.isAd[a.is]}`, K); el('h3', '', b.baslik || a.talimat, K); if (b.giris) el('p', 'giris', b.giris, K); } else { el('div', 'sira', `İş ${a.is}`, K); if (b.giris) el('p', 'giris', b.giris, K); }
    const L = el('ol', 'satirlar', undefined, K); for (let j = 0; j < i; j++) { const x = b.satir[j], li = el('li', 'oldu', undefined, L); el('span', '', x.kisa || x.s, li); el('b', this.robot ? '' : 'ornek', this.yaz(x, o[on + x.k]), li); } L.scrollTop = 1e6;
    const s = el('div', 'simdi', undefined, K); el('p', 'soru-s', r.s, s); if (r.kademe || r.p) { const y = el('p', 'yer', undefined, s); if (r.p) { el('span', 'uc k', 'kırmızı uç', y); y.append(' ' + this.G.yerAdi(r.p) + ' '); el('span', 'uc s', 'siyah uç', y); y.append(' ' + this.G.yerAdi(r.q)); } if (r.kademe) el('span', 'kad', this.G.kademeAdi[r.kademe], y); } if (r.not) el('p', 'not', r.not, s);
    const d = el('div', 'cevap', undefined, s), C = r.t === 'tik' ? TIK : r.sec; this.giris = null;
    if (!this.robot) { const v = this.ornek(r); const p = el('p', 'ornek-s', undefined, d); el('em', '', 'ÖRNEK', p); p.append(r.t === 'tik' ? ' yapıldığını varsay' : ' ' + this.yaz(r, v)); }
    if (C) for (const [v, yazi] of C) dug(yazi, 'sec', () => this.cevap(v), d); else { const f = el('div', 'gir', undefined, d), g = (this.giris = el('input', 'deger', undefined, f)); g.type = 'text'; g.inputMode = 'decimal'; g.maxLength = 12; g.placeholder = this.robot ? 'Senin okuduğun' : 'Bir sayı dene'; g.setAttribute('aria-label', r.s); if (r.birim) el('span', 'birim', r.birim, f); dug('Yaz', 'ana', () => this.gir(), f); g.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter') this.gir(); if (e.key === 'Escape') g.blur(); }; if (r.t === 'ohm') dug('Ekranda yalnız 1 var', 'sec', () => this.cevap(Infinity), d); }
    if (!this.robot) dug('Örnekle geç', 'gecir', () => this.cevap(this.ornek(r)), d); this.hataK = el('p', 'hata', '', s); el('div', 'kacinci', `${i + 1} / ${b.satir.length}`, K); this.dunya.okuYaz?.(r, this.acik.S); if (this.robot && this.giris && !b.kapi) this.giris.focus({ preventScroll: true });
  }
  gir() { const v = sayi(this.giris.value); if (v === null) { this.hataK.textContent = 'Yalnız sayıyı yaz. Örnek biçim: 12,9. Eksi okuyorsan başına − koy.'; this.giris.focus(); return; } this.cevap(v); }
  cevap(v) {
    const A = this.acik; if (!A) return; const { a, b, i, on } = A, r = b.satir[i], o = this.kayit.okunan[a.id]; if (!uygun(r, v, this.okunan)) return this.tutmaz(r, v);
    o[on + r.k] = v; this.kaydet(); if (++A.i < b.satir.length) return this.ciz(); this.kapat(); const s = this.motor.dene({ tur: 'oku', nesne: 'oku', hedef: 'tamam' }); this.etk.bitti(s, null);
  }
  /** Sınır dışı: ileri yol yok. Önce kapat, sonra nedeni ara, sonra işi baştan yap (ya da yalnız yazım hatasını düzelt) */
  tutmaz(r, v) {
    const { a, S } = this.acik, ok = this.okunan, neden = typeof r.degil === 'function' ? r.degil(v, ok) : r.degil, biter = typeof r.biter === 'function' ? r.biter(v, ok) : r.biter, y = v === Infinity ? 'ekranda yalnız 1' : this.yaz(r, v); if (this.robot) { this.kayit.sapma.push({ is: a.is, y: farkYazi(r, y).join(' ') }); this.kaydet(); }
    this.panel.classList.remove('acik'); const K = this.ortaKur(biter ? 'Dur. Bugün burada biter.' : 'Dur. Bu işten ileri gidilmez.', 'tutmaz'); const p = el('p', 'fark', undefined, K), f = farkYazi(r, y); p.append(f[0], ' '); el('b', '', f[1] + ' ', p); if (r.t !== 'tik') p.append(`Olması gereken: ${beklenenYazi(r, ok)}.`);
    const bekler = r.bekle && !biter, g = bekler ? null : this.guc(S), donus = [].concat(neden).map((x) => /(\d+)\. işe dön/.exec(x)?.[1]), nere = +donus.find(Boolean); if (g) { el('h3', '', 'Önce kapat', K); this.sira(K, g); } el('h3', '', bekler ? 'Şimdi ne yapmalı?' : g ? 'Sonra nedenini ara' : 'Nedenini ara', K); for (const s of [].concat(neden)) el('p', '', s, K); const d = el('div', 'dugmeler', undefined, K);
    const bu = [biter ? 'Nedeni bulundu, işi baştan yap' : 'Düzelttim, işi baştan yap', () => this.don(this.basNo(this.motor.no))], o = [`${nere}. işe dön`, () => this.don(this.basNo(this.motor.adimlar.findIndex((x) => x.is === nere)))]; (!nere || nere === a.is ? [bu] : donus[0] ? [o, bu] : [bu, o]).forEach(([y, f], i) => dug(y, i || bekler ? '' : 'ana', f, d)); if (r.t !== 'tik') dug(bekler ? 'Yeniden ölçüp yazacağım' : 'Yanlış yazdım, yeniden ölçüp yazacağım', bekler ? 'ana' : '', () => { this.orta.classList.remove('acik'); this.ciz(); }, d); else dug('Geri dön', '', () => { this.orta.classList.remove('acik'); this.ciz(); }, d); if (!this.robot) el('p', 'not', 'Alıştırmadasın: robotta bu ekran ancak neden bulununca geçilir.', K);
  }
  /** İşin başına dön. Robotta önce robotun o anda nasıl durması gerektiği okunur: sayfa geri döner ama robot kendiliğinden dönmez */
  don(i) {
    const git = () => { this.etk.iptal(); this.unut(i); this.motor.git(i); this.acEkran(); }; if (!this.robot) return git(); const a = this.motor.adimlar[i], K = this.ortaKur(`${a.is}. işin başı`, 'hazirlik'); el('p', '', 'Başlamadan önce robot böyle olmalı. Değilse önce böyle yap:', K); this.hazirYaz(K, i); dug('Robot böyle, başla', 'ana', git, el('div', 'dugmeler', undefined, K));
  }
  hazirYaz(K, i) { const o = el('ul', 'hazir', undefined, K); for (const x of this.G.hazir(this.motor.durum(i, []))) el('li', '', x, o); }
  // ------------------------------------------------------------------------------------------------ DUR kartı
  guc(S = this.motor.durum()) { return S.akuT ? 'aku' : S.cikis || S.kf === 'xr' ? 'kaynak' : S.usb ? 'kaynak' : null; }
  sira(K, g, ek = '') { const D = this.G.dur[g], d = el('div', 'kapat-s ' + ek, undefined, K); el('b', '', D.ad, d); const o = el('ol', '', undefined, d); for (const x of D.sira) el('li', '', x, o); return d; }
  dur() {
    const K = this.durK, D = this.G.dur; if (K.classList.contains('acik')) return this.durKapat(); const g = this.guc(); K.innerHTML = ''; el('h2', '', 'DUR: kapatma sırası', K); const i = el('div', 'iki', undefined, K); for (const k of g === 'aku' ? ['aku', 'kaynak'] : ['kaynak', 'aku']) this.sira(i, k, k === g ? 'simdiki' : ''); for (const x of D.hep) el('p', x.agir ? 'agir' : '', x.s, K); const d = el('div', 'dugmeler', undefined, K); dug('Kapattım, işi baştan yap', '', () => { this.durKapat(); this.don(this.basNo(this.motor.no)); }, d); const b = dug('Derse dön', 'ana', () => this.durKapat(), d); K.classList.add('acik'); b.focus({ preventScroll: true });
  }
  durKapat() { this.durK.classList.remove('acik'); }
  vurgula() { const e = this.durK.classList.contains('acik') ? this.durK : this.orta.classList.contains('acik') ? this.orta : this.panel; e.classList.remove('dikkat'); void e.offsetWidth; e.classList.add('dikkat'); }
  tus(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const ic = e.target?.tagName === 'INPUT'; if ((e.key === 'd' || e.key === 'D') && !ic) { e.preventDefault(); e.stopImmediatePropagation(); return this.dur(); }
    if (e.key === 'Escape' && this.durK.classList.contains('acik')) { e.stopImmediatePropagation(); return this.durKapat(); } if (!this.kapali || this.arayuz.secimde) return; const serbest = !this.orta.classList.contains('acik') && !this.durK.classList.contains('acik') && /^[zZcCsShH?]$/.test(e.key); if (!serbest && !ic) e.stopImmediatePropagation(); else if (!serbest && e.key !== 'Enter') e.stopImmediatePropagation();
  }
  // ------------------------------------------------------------------------------------------------ bitiş ve sınama
  /** Bitiş kartı iki modda aynı şeyi söylemez: alıştırma bitince robotta hiçbir şey denenmemiştir */
  son(e) { const A = this.motor.adimlar, l = [], g = this.kayit; for (const a of A) for (const [j, b] of a.bekle.entries()) for (const r of b.satir || []) { const v = g.okunan[a.id]?.[`${j}:${r.k}`]; if (v !== undefined && r.t !== 'tik' && !b.kapi) l.push(`İş ${a.is} · ${satirAdi(r)} ${this.yaz(r, v)}`); } if (!this.robot) return { ...e, sonBaslik: this.G.alistirmaBaslik, uyari: 'Bu bir alıştırmaydı. Robotta hiçbir şey ölçülmedi, robot hâlâ denenmedi.', giris: 'Sayılar modelden geldi. Gerçek gün “Robotun başındayım” diye baştan başlarsın.' }; return { ...e, sira: [this.G.robotIs, ...e.sira], once: ['Okuduğun değerler', [...l, ...g.sapma.map((x) => `Sınır dışı, iş ${x.is} · ${x.y}`)]] }; }
  /** Sınama ve “Bana göster”: açık panelde doğru cevabı verir */
  async sina() { if (!this.mod) { this.kayit.mod = 'alistirma'; this.seritYaz(); this.orta.classList.remove('acik'); this.ac(); } this.durKapat(); for (let i = 0; i < 60 && this.acik; i++) this.cevap(this.ornek(this.acik.b.satir[this.acik.i])); }
}
