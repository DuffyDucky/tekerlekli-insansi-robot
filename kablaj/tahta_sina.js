/* tahta_sina.js: kablo tahtası çizim ve sayfa kurallarını tarayıcısız sınar (denetim.py T9 çağırır; rehberin parçası değil).
   sablon/*.js node vm içinde küçük bir DOM taklidiyle yüklenir, model veri/model.json'dan okunur. Çıktı: JSON (stdout).
   Bütün hazır bölgeler sırayla sınanır (bölge başına sayı, çakışma ve kesik ad ayrı); --bolge <kimlik> yalnız o bölgeyi sınar.
   Bütün modele ait kurallar (R9 boş depo, ilk kapı sayıları) bir kez sınanır.
   Kullanım: node tahta_sina.js [--ayrinti] [--bolge <kimlik>]   (Node 14+) */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var KOK = __dirname, AYRINTI = process.argv.indexOf("--ayrinti") >= 0, BI = process.argv.indexOf("--bolge"), TEK = BI >= 0 ? process.argv[BI + 1] : null;
var model = fs.readFileSync(path.join(KOK, "veri", "model.json"), "utf8");

function bosEl() {
  return {textContent: "", innerHTML: "", style: {}, hidden: true, classList: {toggle: function () {}, add: function () {}, remove: function () {}, contains: function () { return false; }},
    setAttribute: function () {}, getAttribute: function () { return null; }, addEventListener: function () {}, querySelector: function () { return null; },
    querySelectorAll: function () { return []; }, closest: function () { return null; }, getBoundingClientRect: function () { return {top: 0, bottom: 0, left: 0, right: 0}; }};
}
var depo = {}, dinleyici = {};
var sb = {
  console: console, JSON: JSON, Math: Math, Date: Date, RegExp: RegExp, String: String, Object: Object, Array: Array, Number: Number, Error: Error,
  setTimeout: function () { return 0; }, clearTimeout: function () {}, Event: function (t) { this.type = t; },
  location: {hash: ""}, history: {replaceState: function () {}}, navigator: {userAgent: "node"},
  localStorage: {getItem: function () { return null; }, setItem: function () {}, removeItem: function () {}},
  matchMedia: function () { return {matches: false, addEventListener: function () {}, addListener: function () {}}; },
  requestAnimationFrame: null, innerWidth: 390, innerHeight: 844, scrollY: 0, scrollTo: function () {},
  addEventListener: function (t, f) { (dinleyici[t] = dinleyici[t] || []).push(f); },   // "change" (30-kablo.js uç kutusu uyarısı) elle tetiklenir
  getComputedStyle: function () { return {}; }
};
sb.document = {
  readyState: "complete", documentElement: bosEl(), body: bosEl(), addEventListener: function () {},
  getElementById: function (id) { if (id === "lale-model") { var x = bosEl(); x.textContent = model; return x; } return null; },
  querySelector: function () { return null; }, querySelectorAll: function () { return []; }, createElement: function () { return bosEl(); }
};
sb.window = sb;
vm.createContext(sb);
var SAB = path.join(KOK, "sablon");
fs.readdirSync(SAB).filter(function (f) { return /\.js$/.test(f) && f !== "99-acilis.js"; }).sort().forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(SAB, f), "utf8"), sb, {filename: f});
});
var L = sb.L;
L.hazirla();
L.depo.veri = depo; L.depo.kalici = false;
L.depo.koy = function (k, v) { if (v === "" || v === false || v == null) delete depo[k]; else depo[k] = v; };

var hatalar = [], olcum = {telefon: {}, genis: {}}, sayac = 0, adKesik = {}, ONEK = "";
function hata(s) { hatalar.push(ONEK + s); }
function ortus(a, b) { return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); }
function icinde(k, g) { return k.x >= g.x - 0.5 && k.y >= g.y - 0.5 && k.x + k.w <= g.x + g.w + 0.5 && k.y + k.h <= g.y + g.h + 0.5; }
var YAZI = {ucyazi: 1, ad: 1, buraya: 1, telhap: 1, kaynak: 1, gecit: 1, ok: 1, ara: 1, sigyazi: 1, kat: 1, yazi: 1, gecitno: 1, rozet: 1};
/* Görünen alandaki çakışmalar: yazı × yazı, yazı × halka (hedef / öbür uç), parça adı × parlak tel. Eşik 6 birim² (kenar teması sayılmaz). */
function cakismalar(s) {
  var g = s.gorunum, K = s.kutular.filter(function (k) { return ortus(k, g) > 0 && !k.cizilmedi; }), l = [];   // çizilmeyen (kenarda yarım kalacak) işaret çakışma sayılmaz
  for (var i = 0; i < K.length; i++) for (var j = i + 1; j < K.length; j++) {
    var a = K[i], b = K[j], ay = YAZI[a.tur], by = YAZI[b.tur];
    if (!(ay || by)) continue;
    if ((a.tur === "sigyazi" && b.tur === "sigyazi") || (a.tur === "kat" && b.tur === "kat")) continue;
    var o = ortus(a, b);
    if (o > 6 && (ay && by || /^(halka|engel)/.test(a.tur) || /^(halka|engel)/.test(b.tur))) l.push(a.tur + ":" + a.metin + " × " + b.tur + ":" + b.metin);
  }
  K.forEach(function (k) {
    if (k.tur !== "ad") return;
    s.tel.forEach(function (t) { if (ortus(k, t) > 6) l.push("ad:" + k.metin + " × parlak tel"); });
  });
  var tek = {}; return l.filter(function (x) { if (tek[x]) return false; tek[x] = 1; return true; });
}
function nabizlar(svg) {
  var r = [], re = /<circle class="th-nabiz[^"]*" cx="([-\d.]+)" cy="([-\d.]+)"/g, m;
  while ((m = re.exec(svg))) r.push({x: +m[1], y: +m[2]});
  return r;
}

var HAZIR = L.M.tahta.bolgeler.filter(function (x) { return x.hazir && (!TEK || x.kimlik === TEK); }), b = null;
if (TEK && !HAZIR.length) hata("--bolge " + TEK + ": hazır bölge değil ya da yok");
var M = L.M.tahta.metinler.gorunen || L.M.tahta.metinler;
/* 3) R9: "aşama geldi mi" bütün bölgelerdeki 350 uçtan, uç başına takılacağı aşamayla (yeni depo anahtarı yok; karar bekleyen sayılmaz).
   Boş depoda hiçbir aşama gelmiş sayılmaz (altında uç olmayan en küçük aşama da); akü ucu için ilk kapının tamamı (bütün modele ait, bir kez).
   Yalnız bir tahtanın uçları yetmez: bölge başına (aşağıda, bolgeSina içinde). */
sb.location.hash = "#tahta";
var el = {closest: function (s) { return s === ".th-sayfa" ? {} : null; }};
var U = L.M.tahta.uclar || {}, IE = L.M.tahta.ilk_enerji;
function temizle() { Object.keys(depo).forEach(function (k) { delete depo[k]; }); }
function isaretle(f) { Object.keys(U).forEach(function (k) { if (f(U[k], k)) depo[k] = true; }); }
function kumede(v, k) { return !v.karar && (v.asama < IE.asama || (v.asama === IE.asama && IE.sonra.indexOf(k) < 0)); }
/* Enerji kapısı tamam mı (bu sınamanın kendi sayımı; 65-tahta.js'e dayanmaz): akü öncesi bütün uçlar (karar bekleyen hariç) işaretli ve N'den önceki
   bütün kapılar işaretli (N ilk enerji kapısı ya da öncesiyse ilk_enerji.kapilar). Motor kapanışı m1 A1 / A3. */
/* Kapanış düzeltmesi 1: aküden enerjili sonraki kapı (kapı N > ilk enerji kapısı, enerji_var) kendi aşamasından önceki bütün aşamaların uçlarını da sayar
   (akü pabucu dahil; kapı 13 için kollar ve göğüs). Kapının kendi aşamasının uçları sayılmaz (aşama 11 notu: ekran kapı 11 ölçümünden sonra takılır).
   Enerjisiz kapıda ve ilk enerji kapısında küme akü öncesi uçlar. */
/* Kapanış düzeltmesi 2 (doğrulama 2, Ö1): kapının kendi aşamasının uçları da sayılır, kapı ölçümünden SONRA takılanlar hariç. Hangi ucun kapıdan sonra
   takıldığını bu sınama kayıttan kendisi çıkarır (motorun kapi_sonra listesine ve tahta.json'a dayanmaz): aşamanın sira_gerekcesi'nde ilk ölçüm sözünden
   ("ölçül…") SONRA adı geçen ve aşamanın tamamlanacak_uclar listesinde olan (kablo, taraf) uçlar. Aşama 11: "… regülatör çıkışı ölçülür; enerji kesilip
   H02 ve G21 ekrana takılır" → G21 B, H02 B; AU3 önce. Aşama 13: ölçüm sözü yok → hub uçları kapıdan önce. */
function kapiSonraS(N) {
  var g = L.kapi[+N]; if (!g) return [];
  var A = L.asama[g.asama_no], sg = String((A && A.sira_gerekcesi) || ""), i = sg.search(/ölçül/);
  if (i < 0) return [];
  var son = sg.slice(i), tl = ((A && A.tamamlanacak_uclar) || []).filter(function (t) { return new RegExp("(^|[^A-Z0-9])" + t.kablo + "([^0-9]|$)").test(son); });
  return Object.keys(U).filter(function (k) { var v = U[k]; return v.asama === g.asama_no && tl.some(function (t) { return t.kablo === v.kablo && t.taraf === v.taraf; }); }).sort();
}
function kumeS(N) {
  var g = L.kapi[+N], kendi = g && g.enerji_var && +N > IE.kapi_no ? g.asama_no : null, ks = kendi != null ? kapiSonraS(N) : [];
  return function (v, k) { return kumede(v, k) || (kendi != null && !v.karar && (v.asama < kendi || (v.asama === kendi && ks.indexOf(k) < 0))); };
}
function enerjiTamamS(N) {
  var km = kumeS(N);
  if (!Object.keys(U).every(function (k) { return !km(U[k], k) || !!depo[k]; })) return false;
  var kl = +N <= IE.kapi_no ? IE.kapilar : L.M.kapilar.filter(function (g) { return g.no < +N; }).map(function (g) { return g.no; });
  return kl.every(function (no) { return !!depo["kapi:" + no]; });
}
function kapiTam() {
  IE.kapilar.forEach(function (no) { depo["kapi:" + no] = true; });
  L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); });
}
if (Object.keys(U).length !== 350) hata("R9: uç haritası 350 uç değil (" + Object.keys(U).length + ")");
if (!IE || IE.kume_sayisi !== 315 || IE.karar_sayisi !== 6) hata("ilk kapı kümesi 315 / karar 6 değil: " + JSON.stringify(IE && [IE.kume_sayisi, IE.karar_sayisi]));
temizle();
var asamalar = {}; Object.keys(U).forEach(function (k) { asamalar[U[k].asama] = 1; });
Object.keys(asamalar).forEach(function (n) { sayac++; if (L.tahtaAsamaGeldi(el, +n)) hata("R9: boş depoda aşama " + n + " gelmiş sayıldı"); });
IE.sonra.forEach(function (an) { sayac++; if (L.tahtaAsamaGeldi(el, IE.asama, an)) hata("R9: boş depoda akü ucu " + an + " için aşama gelmiş sayıldı"); });
var enAz = Math.min.apply(null, Object.keys(asamalar).map(Number));
isaretle(function (v) { return !v.karar && v.asama < enAz + 3; });
if (L.tahtaAsamaGeldi(el, enAz)) hata("R9: altında uç olmayan aşama " + enAz + " gelmiş sayıldı");
if (!L.tahtaAsamaGeldi(el, enAz + 3)) hata("R9: aşama " + (enAz + 3) + " öncesi bütün uçlar işaretliyken aşama gelmemiş sayıldı");
if (L.tahtaAsamaGeldi({closest: function () { return null; }}, enAz + 3)) hata("R9: tahta dışında tahta kuralı çalıştı");
temizle(); isaretle(kumede);
if (L.tahtaAsamaGeldi(el, IE.asama, IE.sonra[0])) hata("R9: kapı 1–9 geçmeden akü ucu için aşama gelmiş sayıldı");
kapiTam();
if (!L.tahtaAsamaGeldi(el, IE.asama, IE.sonra[0])) hata("R9: ilk kapı tamamken akü ucu için aşama gelmemiş sayıldı");
delete depo["kapi:" + IE.kapilar[IE.kapilar.length - 1]];
if (L.tahtaAsamaGeldi(el, IE.asama, IE.sonra[0])) hata("R9: son kapı geçmemişken akü ucu için aşama gelmiş sayıldı");
temizle();
sayac += 8;
/* R9, akü ucunun "Taktım"ı (30-kablo.js uç kutusu dinleyicisi): tahtada kartların "k:" bayrağı ilk kapıyı aşmaz.
   Bütün kartlar 'bitti' ya da yalnız aşama 11 kartı (U05) / G01 'bitti' işaretliyken akü kutusu uyarıyla geri alınır;
   ilk kapı ve ölçümleri tamamken uyarısız işaretlenir. Kart sayfasında (tahta dışı) kartın kendi kuralı değişmez. */
function akuTik(an, tahtada) {
  var lab = {parentNode: {querySelector: function () { return null; }, insertBefore: function () {}}, nextSibling: null};
  var cb = {type: "checkbox", checked: true, getAttribute: function (n) { return n === "data-depo" ? an : null; },
    closest: function (s) { return s === ".th-sayfa" ? (tahtada ? {} : null) : s === "label" ? lab : null; }};
  (dinleyici.change || []).forEach(function (f) { f({target: cb, stopImmediatePropagation: function () {}}); });
  return cb.checked;
}
var akuUc = (function () { var m = /^u:(.+)([ab])$/.exec(IE.sonra[0]), x = m && L.damar[m[1]], u = x && x.d.uclar[m[2]]; return u && u.kart_ek; })();
if (!(dinleyici.change || []).length) hata("R9: uç kutusu dinleyicisi yüklenmedi");
else if (!(akuUc && akuUc.bu_asamada === "bosta" && akuUc.takilacagi_asama === IE.asama)) hata("R9: akü ucu " + IE.sonra[0] + " 'şimdi takma' ucu değil");
else {
  var kTum = function () { L.M.kablolar.forEach(function (k) { depo["k:" + k.kimlik] = true; }); };
  /* Akü ucunun uyarısı tahtada ve kartta aynı ölçüt (ilk enerji kapısı): enerji kapısı cümlesi (eksik uç / kapı sayısı, ilk eksiğe bağ)
     ve iki ayrı onay ("Yine de takıldı" tek dokunuşta işaretlemez). L.uyariGoster yakalanır. */
  var UYG = [], eskiUyari = L.uyariGoster;
  L.uyariGoster = function (yer, metin, dugmeler, tur, html) { UYG.push({metin: metin, dugmeler: dugmeler, tur: tur, html: !!html}); };
  var akuUyariSina = function (an, tahtada, yer) {
    UYG = [];
    if (akuTik(an, tahtada)) { hata("R9: " + yer + " " + an + " uyarısız takıldı"); return; }
    var u0 = UYG[0], d = L.tahtaEnerjiDurumu ? L.tahtaEnerjiDurumu() : null;
    if (!u0 || !d) { hata("R9: " + yer + " " + an + ": enerji kapısı uyarısı yok (L.uyariGoster / L.tahtaEnerjiDurumu)"); return; }
    if (!u0.html || u0.metin.indexOf("ENERJİ KAPISI") < 0 || u0.metin.indexOf(d.eksik + " uç") < 0 || u0.metin.indexOf(d.kapiEksik + " kapı") < 0 || !/<a href="#(tahta|kablo|kapi)/.test(u0.metin))
      hata("R9: " + yer + " " + an + ": uyarı enerji kapısı cümlesi değil (eksik sayıları / ilk eksiğe bağ): " + u0.metin.slice(0, 160));
    // K4: akü pabucu ilk enerji değildir; ilk enerji kapının tezgâh kaynağı alt adımı (enerji kutusuyla aynı söz, L.kart.ilkEnerjiCumle)
    var ic = L.kart.ilkEnerjiCumle ? L.kart.ilkEnerjiCumle(d) : "";
    if (!ic || u0.metin.indexOf(ic.slice(1)) < 0 || /ilk enerjidir/i.test(u0.metin) || !/ilk enerji değildir/.test(u0.metin))
      hata("R9: " + yer + " " + an + ": akü uyarısı ilk enerjiyi tezgâh kaynağı alt adımı olarak söylemiyor: " + u0.metin.slice(0, 160));
    // küçültme Türkçe (toLowerCase "İ"yi "i̇" yapar: görünmeyen birleşik nokta U+0307 kopyada ve aramada bozar)
    if (/̇/.test(u0.metin) || /̇/.test(L.kart.tersKapiListe ? L.kart.tersKapiListe() : "")) hata("R9: " + yer + " " + an + ": akü uyarısında birleşik nokta (U+0307): küçültme Türkçe değil");
    var yd = (u0.dugmeler || []).filter(function (x) { return /Yine de/.test(x.yazi); })[0];
    if (!yd || !yd.f) { hata("R9: " + yer + " " + an + ": 'Yine de takıldı' yok"); return; }
    yd.f();
    if (depo[an]) hata("R9: " + yer + " " + an + ": 'Yine de takıldı' tek dokunuşta işaretledi (ayrı onay yok)");
    var u1 = UYG[1], ev = u1 && (u1.dugmeler || []).filter(function (x) { return x.f; })[0];
    if (!ev) { hata("R9: " + yer + " " + an + ": ikinci onay kutusu yok"); return; }
    ev.f();
    if (!depo[an]) hata("R9: " + yer + " " + an + ": ikinci onaydan sonra işaretlenmedi");
    delete depo[an];
  };
  IE.sonra.forEach(function (an) {
    [true, false].forEach(function (tahtada) {
      var yer = tahtada ? "tahtada" : "kart sayfasında";
      temizle(); kTum(); akuUyariSina(an, tahtada, yer + " bütün kartlar 'bitti' (ilk kapı eksik)");
      ["U05", "G01"].forEach(function (kid) { temizle(); depo["k:" + kid] = true; akuUyariSina(an, tahtada, yer + " yalnız " + kid + " 'bitti'"); });
      temizle(); isaretle(kumede); kapiTam();
      UYG = [];
      if (!akuTik(an, tahtada)) hata("R9: " + yer + " ilk kapı ve ölçümleri tamamken akü ucu " + an + " uyarı verdi");
      // ölçüm adımı boşsa kapı tamam sayılmaz (tahtada ve kartta)
      var ol = []; L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum" && a.kapi_no === IE.kapi_no) ol = ol.concat(a.olcumler); }); });
      if (ol.length) {
        delete depo["ko:" + ol[0]]; delete depo["kv:" + ol[0]];
        akuUyariSina(an, tahtada, yer + " ilk kapı tamam ama ölçüm boş");
      }
      sayac += 6;
    });
  });
  // öbür uçlarda kart kuralı değişmedi: "şimdi takma" ucu kartlar 'bitti' iken uyarısız, boş depoda uyarılı (tek onay)
  var obur = Object.keys(U).filter(function (k) {
    if (IE.sonra.indexOf(k) >= 0 || U[k].karar) return false;
    if (L.tahtaKapiSonra && L.tahtaKapiSonra(k) != null) return false;   // kapı sırası eki: kapıdan sonra takılan uç kartta da durak uyarısı alır (13o Y4)
    var m = /^u:(.+)([ab])$/.exec(k), x = m && L.damar[m[1]], u = x && x.d.uclar[m[2]], ke = u && u.kart_ek;
    return ke && ke.bu_asamada === "bosta" && ke.takilacagi_asama && !L.kart.damarKarar(x.d) && !L.kart.ucKarar(x.d, u);
  })[0];
  if (!obur) hata("R9: 'şimdi takma' öbür uç bulunamadı");
  else {
    temizle(); kTum(); UYG = [];
    if (!akuTik(obur, false)) hata("R9: kart sayfasında bütün kartlar 'bitti' iken öbür uç " + obur + " uyarı verdi (kart kuralı değişmemeli)");
    if (UYG.length) hata("R9: öbür uç " + obur + " enerji kapısı uyarısı aldı");
    temizle();
    if (akuTik(obur, false)) hata("R9: kart sayfasında boş depoda öbür uç " + obur + " uyarısız takıldı");
    sayac += 3;
  }
  L.uyariGoster = eskiUyari;
}
temizle();
/* Bakış cümleleri (ortak kaynak, bütün bölgeler): sağ / sol her yerde "robota önden bakanın sağı"; ekranı ters gösteren bakışta
   (yatay −1) cümle bunu söyler ve "robotun sağı" gibi bakana göre değişen söz kullanmaz. */
(function () {
  var BK = (JSON.parse(fs.readFileSync(path.join(KOK, "kaynak", "tahta.json"), "utf8")).bakislar) || {};
  Object.keys(BK).forEach(function (k) {
    sayac++;
    var c = String(BK[k].cumle || "");
    if (BK[k].yatay < 0 && (!/robota önden bakan/i.test(c) || /robotun sağı/i.test(c))) hata("bakış " + k + ": cümle sağı 'robota önden bakanın sağı' diye tanımlamıyor: " + c);
  });
})();


function hedefNoktalar(a) { return a.hedef.noktalar.map(function (i) { return L.ciz.tahtaNokta(b, a.hedef.parca, i); }).filter(Boolean); }
function yakinMi(p, l) { return l.some(function (q) { return Math.abs(q.x - p.x) < 1 && Math.abs(q.y - p.y) < 1; }); }
/* Çok pinli fiş (dördüncü düzeltme F1): görünen her pinin adı var; adın en yakın pini (parçanın bütün pinleri arasında) kendi pini;
   ad pine değer ya da çizgiyle bağlı; pin halkaları birbirine binmez. Ters kutuplu takmaya yol açan kayık etiket kalır. */
/* Fişin pin sırası resimde: pinler parçanın sol / sağ kenarındaysa (döndürülmüş parça) yukarıdan aşağıya, değilse soldan sağa. */
function pinSirasi(pt, a) {
  var l = a.fis.map(function (f) { return {f: f, n: pt.noktalar.filter(function (q) { return (q.kullanan || []).indexOf(f.damar) >= 0; })[0] || {x: 0, y: 0, kenar: ""}}; });
  var dik = l.every(function (x) { return x.n.kenar === "sol" || x.n.kenar === "sag"; });
  return l.sort(function (p, q) { return dik ? p.n.y - q.n.y : p.n.x - q.n.x; }).map(function (x) { return x.f; });
}
function kutuUzak(k, p) { var dx = Math.max(k.x - p.x, 0, p.x - k.x - k.w), dy = Math.max(k.y - p.y, 0, p.y - k.y - k.h); return Math.sqrt(dx * dx + dy * dy); }
function fisSina(a, s, svg, yer) {
  var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0], g = s.gorunum;
  if (!pt) return;
  a.hedef.noktalar.forEach(function (i) {
    var n = pt.noktalar.filter(function (m) { return m.i === i; })[0]; if (!n) return;
    if (!(n.x - 13 >= g.x && n.x + 13 <= g.x + g.w && n.y - 13 >= g.y && n.y + 13 <= g.y + g.h)) return;   // pin bu görünümde yok
    sayac++;
    var ad = L.ciz.tahtaUcYazi(pt, n), k = s.kutular.filter(function (q) { return q.tur === "ucyazi" && q.sahip === pt.ad && q.metin === ad; })[0];
    if (!k) { hata(yer + ": fiş pini '" + ad + "' görünüyor ama adı yok"); return; }
    var kendi = kutuUzak(k, n);
    pt.noktalar.forEach(function (m) {
      if (m.i !== i && kutuUzak(k, m) <= kendi + 1) hata(yer + ": '" + ad + "' adının en yakın pini kendi pini değil (" + L.ciz.tahtaUcYazi(pt, m) + " pinine " + kutuUzak(k, m).toFixed(1) + ", kendi pinine " + kendi.toFixed(1) + ")");
    });
    if (kendi > 25 && !k.bag) hata(yer + ": '" + ad + "' adı pininden kopuk, bağ çizgisi yok");
  });
  // fişin takıldığı parçanın öbür pinlerinin adları da kendi pinlerinin yanında (komşu fişin adı bu fişin pinine kaymaz)
  var adPin = {};
  pt.noktalar.forEach(function (n) { var s0 = L.ciz.tahtaUcYazi(pt, n); (adPin[s0] = adPin[s0] || []).push(n); });
  s.kutular.forEach(function (k) {
    if (k.tur !== "ucyazi" || k.sahip !== pt.ad || ortus(k, g) <= 0 || (adPin[k.metin] || []).length !== 1) return;
    var n = adPin[k.metin][0]; if (a.hedef.noktalar.indexOf(n.i) >= 0) return;
    sayac++;
    var kendi = kutuUzak(k, n);
    pt.noktalar.forEach(function (m) {
      if (m.i !== n.i && kutuUzak(k, m) <= kendi + 1) hata(yer + ": komşu pin adı '" + k.metin + "' başka pine (" + L.ciz.tahtaUcYazi(pt, m) + ") kendi pininden yakın");
    });
  });
  var re = /<circle class="th-hedef-halka[^"]*" cx="([-\d.]+)" cy="([-\d.]+)" r="([\d.]+)"/g, m, hl = [];
  while ((m = re.exec(svg))) hl.push({x: +m[1], y: +m[2], r: +m[3]});
  for (var x = 0; x < hl.length; x++) for (var y = x + 1; y < hl.length; y++) {
    var p = hl[x], q = hl[y];
    if (Math.sqrt((p.x - q.x) * (p.x - q.x) + (p.y - q.y) * (p.y - q.y)) < p.r + q.r + 2) hata(yer + ": fiş pin halkaları birbirine biniyor");
  }
}

/* Çizilen uç yazıları (SVG'deki <text class="th-yazi th-ucyazi …">, tahtanın kendi kutu kaydı değil): yazının kutusu çizildiği yerden,
   yazı -90° dönükse dönük kutusuyla kurulur (JGB37'nin dik yazıları). Aynı adlı pinlerin en yakını yazının kendi pinidir; adı farklı başka bir
   pin (aynı ya da başka parçanın) kendi pininden yakın ya da 1 birimden az farkla uzaksa hata: ad komşu pine kaymış (ters bağlatır). */
var UCYAZI_RE = /<text class="th-yazi th-ucyazi([^"]*)" x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)"( transform="rotate\(-90 [-\d.]+ [-\d.]+\)")? style="font-size:([\d.]+)px">([^<]*)<\/text>/g;
function acKacis(s) { return s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&"); }
function cizilenKutu(x, y, an, rot, fs, s) {
  var w = L.ciz.tahtaYaziGenis(s, fs), ust = fs * 0.8, alt = fs * 0.26;
  if (!rot) { var x0 = an === "middle" ? x - w / 2 : an === "end" ? x - w : x; return {x: x0, y: y - ust, w: w, h: ust + alt}; }
  var y0 = an === "end" ? y : an === "middle" ? y - w / 2 : y - w;   // rotate(-90 x y): yazı yukarı akar, harf üstü sola
  return {x: x - ust, y: y0, w: ust + alt, h: w};
}
var PINLER_B = null;
function bolgePinleri() {
  if (PINLER_B && PINLER_B.b === b) return PINLER_B.l;
  var l = []; b.parcalar.forEach(function (pt) { pt.noktalar.forEach(function (n) { l.push({x: n.x, y: n.y, i: n.i, parca: pt.ad, s: L.ciz.tahtaUcYazi(pt, n)}); }); });
  PINLER_B = {b: b, l: l}; return l;
}
var PIN_YAZI = {bakilan: 0};
function pinYaziSina(svg, yer) {
  var re = new RegExp(UCYAZI_RE.source, "g"), m, pins = bolgePinleri();
  while ((m = re.exec(svg))) {
    if (/th-sig-yazi|kucuk/.test(m[1])) continue;   // sigorta kutusunun yuva / akım yazısı pin adı değil
    var s = acKacis(m[7]), k = cizilenKutu(+m[2], +m[3], m[4], !!m[5], +m[6], s);
    var ayni = pins.filter(function (p) { return p.s === s; });
    sayac++; PIN_YAZI.bakilan++;
    if (!ayni.length) { hata(yer + ": uç yazısı '" + s + "' hiçbir pinin adı değil"); continue; }
    var sahip = ayni.slice().sort(function (p, q) { return kutuUzak(k, p) - kutuUzak(k, q); })[0], kendi = kutuUzak(k, sahip);
    pins.forEach(function (q) {
      if (q.s !== s && kutuUzak(k, q) <= kendi + 1) hata(yer + ": çizilen '" + s + "' yazısı (" + sahip.parca + ") başka pine yakın: " + q.parca + " · " + q.s +
        " (" + kutuUzak(k, q).toFixed(1) + ", kendi pinine " + kendi.toFixed(1) + ")");
    });
  }
}

function bolgeSina() {
  /* 1) Çizim: BURAYA ve nabız yalnız adımın hedefinde, hap görünür alanda ve hedefe bağlı, hedef halkası görünür; çakışma sayısı. */
  var EKRAN = {telefon: [382, 400], genis: [860, 640]};
  b.adimlar.forEach(function (a) {
    Object.keys(EKRAN).forEach(function (ek) {
      var W = EKRAN[ek][0], H = EKRAN[ek][1];
      [["", null], ["yakin", "a"], ["yakin", "b"]].forEach(function (kv) {
        if (kv[0] === "yakin" && a.tur !== "uc") return;
        var plan = L.tahtaPlan(b, a, W, H, kv[0], kv[1], false), hn = a.tur === "uc" ? hedefNoktalar(a) : [], hap = 0, gorunen = false;
        plan.paneller.forEach(function (p) {
          sayac++;
          var so = L.tahtaPanelSecenek(p); so.adim = a; so.gorunum = p.gorunum; so.durum = function () { return "takili"; }; so.ok = [];
          var svg = L.ciz.tahta(b, so), s = L.ciz._son, yer = "adım " + a.no + (kv[1] ? "/" + kv[1] : "") + " " + ek + (p.ad ? " " + p.ad : "");
          var gk = s.kutular.filter(function (k) { return ortus(k, s.gorunum) > 0; });
          pinYaziSina(svg, yer);
          if (a.tur === "uc" && a.hedef.noktalar.length > 1 && p.ad !== "obur" && kv[1] !== "b") fisSina(a, s, svg, yer);
          // F6: kat bandı katın adını yazıyorsa plaka adı aynı yazıyı yinelemez
          b.katlar.forEach(function (kt, ki) {
            if (!ki || !kt.gorunen || !kt.gorunen.ad) return;
            var ad = kt.gorunen.ad, pl = gk.some(function (k) { return k.tur === "kat" && k.metin === ad; });
            var bt = gk.some(function (k) { return k.tur === "kat" && k.metin.indexOf("▼ ") === 0 && ad.indexOf(k.metin.slice(2).replace(/:$/, "")) === 0; });
            if (pl && bt) hata(yer + ": kat adı iki kez (bant ve plaka): " + ad);
          });
          // F5: öbür uç panelinde öbür ucun parçasının adı görünür
          if (kv[0] === "" && a.tur === "uc" && p.ad === "obur" && !p.gecit) a.obur.forEach(function (o) {
            if (!o.bolgede) return;
            var n = L.ciz.tahtaNokta(b, o.parca, o.nokta_i), g2 = s.gorunum;
            if (!n || !(n.x >= g2.x && n.x <= g2.x + g2.w && n.y >= g2.y && n.y <= g2.y + g2.h)) return;
            sayac++;
            if (!s.kutular.some(function (k) { return k.tur === "ad" && k.sahip === o.parca && icinde(k, g2); })) hata(yer + ": öbür uç panelinde '" + o.parca + "' adı yok");
          });
          // kenarda kesik parça adı, kat yazısı ya da uç yazısı (yarısı görünür)
          gk.forEach(function (k) { if (((k.tur === "ad" || k.tur === "kat") && !icinde(k, s.gorunum)) || (k.tur === "ucyazi" && !icinde({x: k.x + 3, y: k.y + 3, w: k.w - 6, h: k.h - 6}, s.gorunum))) { adKesik[ek] = (adKesik[ek] || 0) + 1; if (AYRINTI) hata(yer + ": kenarda kesik " + k.tur + " '" + k.metin + "'"); } });
          // parça adı kendi parçasının yanında (görünür alana kaydırılırken komşu parçanın üstüne düşmez)
          gk.forEach(function (k) {
            if (k.tur !== "ad" || k.bag) return;   // köşedeki ad parçasına çizgiyle bağlı
            var pt = b.parcalar.filter(function (x) { return x.ad === k.sahip; })[0]; if (!pt) return;
            if (k.x + k.w < pt.x - 14 || k.x > pt.x + pt.w + 14 || k.y + k.h < pt.y - 36 || k.y > pt.y + pt.h + 36) hata(yer + ": '" + k.metin + "' adı parçasından uzakta");
          });
          if (kv[0] === "" && a.tur === "uc") {
            // geçit paneli: bu tahtanın öbür parçalarının adı / uç yazısı yok (yanlış modül yazısı görünmez); kimlik hapı yalnız bu uç panelinde
            if (p.gecit) gk.forEach(function (k) { if ((k.tur === "ad" || k.tur === "ucyazi") && k.sahip !== a.hedef.parca) hata(yer + ": geçit panelinde başka parçanın yazısı (" + k.metin + ")"); });
            if (p.ad === "obur" && gk.some(function (k) { return k.tur === "telhap"; })) hata(yer + ": öbür panelde tel kimliği ikinci kez");
            // hedef parçanın adı görünür alanda (komşu parçanın adı tek görünen ad olmasın)
            if (p.ad !== "obur" && hn.length === 1) hn.forEach(function (n) {   // fişte pin adları ve "BURAYA · kablo" hapı (ad tahtanın altındaki tam cümlede)
              if (!(n.x >= s.gorunum.x && n.x <= s.gorunum.x + s.gorunum.w && n.y >= s.gorunum.y && n.y <= s.gorunum.y + s.gorunum.h)) return;
              if (!s.kutular.some(function (k) { return k.tur === "ad" && k.sahip === a.hedef.parca && icinde(k, s.gorunum); })) hata(yer + ": hedef parçanın adı görünür alanda yok");
            });
          }
          if (kv[0] === "" && p.kucuk && gk.some(function (k) { return k.tur === "ad" || k.tur === "ucyazi"; })) hata(yer + ": küçük önizlemede okunmaz yazı");
          if (kv[0] === "" && a.tur === "dur" && ek === "telefon") {   // DUR: panel kablonun bu tahtadaki bir ucunu gösterir (boş bant değil)
            var du = []; b.teller.forEach(function (t) { if (t.kablo === a.kablo) t.uclar.forEach(function (u) { if (u.bolgede) { var n = L.ciz.tahtaNokta(b, u.parca, u.nokta_i); if (n) du.push(n); } }); });
            if (du.length && !du.some(function (n) { return n.x >= p.gorunum.x && n.x <= p.gorunum.x + p.gorunum.w && n.y >= p.gorunum.y && n.y <= p.gorunum.y + p.gorunum.h; })) hata(yer + ": DUR görünümünde kablonun ucu yok");
          }
          nabizlar(svg).forEach(function (n) { if (!yakinMi(n, hn)) hata(yer + ": nabız halkası hedef olmayan noktada (" + n.x + ", " + n.y + ")"); });
          s.kutular.forEach(function (k) {
            if (k.tur !== "buraya") return;
            hap++;
            if (!k.hedef || !yakinMi(k.hedef, hn)) hata(yer + ": BURAYA hapı hedef olmayan uçta");
            if (!icinde(k, s.gorunum)) hata(yer + ": BURAYA hapı kenarda kesik");
            var dx = Math.max(k.x - k.hedef.x, 0, k.hedef.x - k.x - k.w), dy = Math.max(k.y - k.hedef.y, 0, k.hedef.y - k.y - k.h);
            if (Math.sqrt(dx * dx + dy * dy) > 33 && !k.bag) hata(yer + ": BURAYA hapı hedefinden kopuk, bağ çizgisi yok");
            if (k.bindi > 6) hata(yer + ": BURAYA hapı başka yazıya biniyor (" + s.kutular.filter(function (q) { return q !== k && ortus(q, k) > 6; }).map(function (q) { return q.tur + ":" + q.metin; }).join(", ") + ")");
          });
          if (a.tur === "uc" && p.ad !== "obur" && kv[0] === "") hn.forEach(function (n) {
            if (n.x - 23 >= s.gorunum.x && n.x + 23 <= s.gorunum.x + s.gorunum.w && n.y - 23 >= s.gorunum.y && n.y + 23 <= s.gorunum.y + s.gorunum.h) gorunen = true;
          });
          if (kv[0] === "") {
            var c = cakismalar(s), o = olcum[ek];
            if (c.length) o[a.no + (p.ad ? "-" + p.ad : "")] = c;
          }
        });
        if (a.tur === "uc" && kv[0] === "" && !gorunen) hata("adım " + a.no + " " + ek + ": hedef halkası görünür alanda değil");
        if (a.tur === "uc" && kv[0] === "" && hap !== 1) hata("adım " + a.no + " " + ek + ": BURAYA hapı sayısı " + hap + " (1 olmalı)");
        if (a.tur === "uc" && kv[0] === "" && plan.bolunmus === false) {
          var od = L.ciz.tahtaOdak(b, a), g = plan.paneller[0].gorunum;
          od.obur.forEach(function (n) { if (n.o && n.o.bolgede && !(n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h)) hata("adım " + a.no + " " + ek + ": öbür uç görünmüyor ve tahta bölünmedi"); });
        }
      });
    });
  });

  /* 2) Sayfalar: /b'de "Bu ucu taktım" yok; tarif o aşamada "şimdi takma" demiyor; şerit; uç yeri notu; DC / DC. */
  function sayfa(arg) { return L.sayfalar.tahta(arg); }
  /* Fiş: /a sayfasının büyük parça resmi de aynı kural (pin adı kendi pininde); kartın renk çipleri resimdeki pin sırasıyla. */
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc" || a.hedef.noktalar.length < 2) return;
    var sa = sayfa(b.kimlik + "/" + a.no + "/a"), i0 = sa.html.indexOf("th-parca-buyuk"), svg = i0 >= 0 ? sa.html.slice(i0, sa.html.indexOf("</svg>", i0)) : "";
    if (svg) fisSina(a, L.ciz._son, svg, "adım " + a.no + "/a parça resmi");
    if (!a.fis) return;
    sayac++;
    var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0], s = sayfa(b.kimlik + "/" + a.no).html, cip = s.slice(s.indexOf('class="th-fis-cip"'));
    cip = cip.slice(0, cip.indexOf("</div>"));
    var gorulen = [], re = /<b>([^<]*)<\/b>/g, m; while ((m = re.exec(cip))) gorulen.push(m[1]);
    var resim = pinSirasi(pt, a).map(function (f) { return L.e(L.eksi(f.uc)); });
    if (gorulen.join("|") !== resim.join("|")) hata("adım " + a.no + ": renk çiplerinin sırası resimdeki pin sırası değil (" + gorulen.join(", ") + " ≠ " + resim.join(", ") + ")");
  });
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    sayac += 3;
    var s = sayfa(b.kimlik + "/" + a.no), sa = sayfa(b.kimlik + "/" + a.no + "/a"), sb2 = sayfa(b.kimlik + "/" + a.no + "/b");
    [["/a", sa], ["/b", sb2]].forEach(function (x) { x[1].html.split('<svg class="th-svg').slice(1).forEach(function (sv) { pinYaziSina(sv.slice(0, sv.indexOf("</svg>")), "adım " + a.no + x[0] + " parça resmi"); }); });
    if (/data-th-tak/.test(sb2.altCubuk) || sb2.altCubuk.indexOf(M.bu_ucu_taktim) >= 0) hata("adım " + a.no + "/b: alt çubukta takma düğmesi");
    var i = s.html.indexOf('class="th-tarif"'), j = s.html.indexOf('class="th-not"', i), tarif = i >= 0 ? s.html.slice(i, j > i ? j : undefined) : "";
    if (/class="simdi-takma"/.test(tarif)) hata("adım " + a.no + ": tarif bu aşamada takılan uca 'şimdi takma' diyor");
    var oz = s.html.slice(s.html.indexOf('class="th-ozet'), s.html.indexOf('class="th-sol"'));
    if (/th-sc simdi/.test(oz)) hata("adım " + a.no + ": şeritte bu uca 'şimdi takma'");
    var k = L.kablo[a.kablo];
    // not doğruysa (adım kartın aşamasında, öbür uç sonraki aşamada boşta) görünür; uç kendi (sonraki) aşamasındayken görünmez
    var notYeri = k && k.asama && +a.asama === +k.asama.no && (a.obur || []).some(function (o) { return o.sonra; });
    if (/bu aşamada boşta kalır: o ucu şimdi yapma/.test(s.html) && !notYeri) hata("adım " + a.no + ": 'o ucu şimdi yapma' notu uç kendi aşamasındayken");
    a.uclar.forEach(function (u) {
      var d = L.damar[u.damar].d, uc = d.uclar[u.yan];
      if (uc.uc_dur && uc.uc_dur.metin && !/th-sc dur/.test(oz)) hata("adım " + a.no + ": uç DUR şeritte yok");
    });
    if (k && L.kart.durBos(k) && !/th-sc dur/.test(oz)) hata("adım " + a.no + ": kablonun doğrulanmamış DUR maddesi şeritte yok");
    if (a.guvenlik.g01 && !/th-sc tehlike/.test(oz)) hata("adım " + a.no + ": G01 uyarısı şeritte yok");
    // K5.4 / DERS 7: hattın sigortası kablolarken takılmaz: "TAKMA" çipi ilk ekranda (şerit özeti; telefonda kapalı şeritte de görünür),
    // takılacağı aşama çipte; tam cümle sayfada bir kez (geniş ekranda açık şeritte). /a sayfasında da aynı çip.
    var sgt = k && k.sigorta_takma;
    if (sgt && sgt.metin) {
      sayac += 2;
      [["", oz], ["/a", sa.html.slice(sa.html.indexOf('class="th-ozet'), sa.html.indexOf('class="th-sol"'))]].forEach(function (x) {
        var sm2 = x[1].slice(x[1].indexOf("<summary>"), x[1].indexOf("</summary>")), i2 = sm2.indexOf('class="th-sc sigorta"'), cip2 = i2 >= 0 ? sm2.slice(i2, sm2.indexOf('class="th-sc', i2 + 10) > 0 ? sm2.indexOf('class="th-sc', i2 + 10) : undefined) : "";
        if (!cip2) hata("adım " + a.no + x[0] + ": kablonun sigortası var, 'takma' çipi ilk ekranda (şerit özeti) yok");
        else if (!/takma/i.test(cip2) || (sgt.asama != null && cip2.indexOf("aşama " + sgt.asama) < 0)) hata("adım " + a.no + x[0] + ": sigorta çipi 'takma' ya da aşamayı söylemiyor: " + cip2.replace(/<[^>]+>/g, "").slice(0, 80));
      });
      if (s.html.split(L.e(sgt.metin)).length - 1 !== 1) hata("adım " + a.no + ": sigorta cümlesi sayfada " + (s.html.split(L.e(sgt.metin)).length - 1) + " kez (1 olmalı)");
    } else if (/th-sc sigorta/.test(oz)) hata("adım " + a.no + ": sigortası olmayan kabloda sigorta çipi");
    // dördüncü düzeltme F2: G01 enerji kesme sözü ilk ekranda (akü adımında açık satır, öbür G01 adımlarında çip; metin L.kart'tan)
    if (a.guvenlik.g01) {
      sayac++;
      var g01s = L.kart.g01KesSatiri(k), ds = oz.indexOf("</details>"), sm = oz.slice(oz.indexOf("<summary>"), oz.indexOf("</summary>"));
      if (/^Akü$/.test(a.hedef.parca)) { if (!g01s || oz.indexOf(g01s) < ds) hata("adım " + a.no + ": akü adımında enerji kesme satırı ilk ekranda açık değil"); }
      else if (!/kesmez/.test(sm)) hata("adım " + a.no + ": G01 'kesmez' çipi şeritte yok");
      if ((s.html.split(g01s).length - 1) > 1) hata("adım " + a.no + ": enerji kesme satırı sayfada iki kez");
    }
    // F3: yığın rozetli adımda sıranın önemi ve adımın yığın uyarısı ilk ekranda (tahtanın üstünde)
    if (((a.gorunen && a.gorunen.rozet) || a.rozet || []).length) {
      sayac++;
      if (oz.indexOf('class="th-yigin-kisa"') < 0) hata("adım " + a.no + ": yığın rozeti var, sıra uyarısı ilk ekranda yok");
      var yu = a.yigin_uyari && (a.yigin_uyari.gorunen || a.yigin_uyari).metin;
      if (yu && oz.indexOf(L.e(yu)) < 0) hata("adım " + a.no + ": yığın uyarısı ilk ekranda yok");
    }
    if (/th-not-uc/.test(s.html) && /^(Röle|Sigorta kutusu)/.test(a.hedef.parca)) hata("adım " + a.no + ": kutupsuz uçta '+ / − yazısına bak' notu");
    if (/DC \/ DC/.test(sb2.html + sa.html)) hata("adım " + a.no + ": 'DC / DC' ayırt edilemeyen uç yazısı");
    // uç şeridinde aynı grupta aynı yazılı iki çip (göğüs ekranı "DC" ×2)
    (sb2.html + sa.html).split('class="sg-uclar"').slice(1).forEach(function (g) {
      var l = [], re = /<span class="su[^"]*"[^>]*><b>([^<]*)<\/b>/g, m, son = g.indexOf('class="sg"'); g = son > 0 ? g.slice(0, son) : g;
      while ((m = re.exec(g))) { if (l.indexOf(m[1]) >= 0 && m[1]) hata("adım " + a.no + ": uç şeridinde iki '" + m[1] + "' çipi"); l.push(m[1]); }
    });
    if (/th-buraya-hap|th-nabiz/.test(sb2.html)) hata("adım " + a.no + "/b: parça resminde BURAYA / nabız");
    if (/class="th-yuz"/.test(sb2.html)) hata("adım " + a.no + "/b: öbür uç yüz çiziminde pembe vurgu (th-yuz obur olmalı)");
    // kısa talimat: iki kısa cümle (telefonda bir iki satır); tam cümle tahtanın altında
    var kc = (a.gorunen && a.gorunen.kisa) || [];
    if (kc.length !== 2) hata("adım " + a.no + ": kısa talimat iki cümle değil");
    kc.forEach(function (c) { if (c.length > 52) hata("adım " + a.no + ": kısa talimat uzun (" + c.length + "): " + c); });
    // kapanış düzeltmesi 1 (kol sağ 7, ders 3): fiş adımında kısa talimat fişin takılacağı parçanın adını söyler (telefonda tahta adı çizmeyebilir);
    // yalnız ad sığmıyorsa (52 harf) adsız kalıp
    if (a.fiil === "konnektor-fis" && kc[1]) {
      var fpa = L.parcaAd(a.hedef.parca);
      if (kc[1].indexOf(fpa) < 0 && kc[1].length + fpa.length + 2 <= 52) hata("adım " + a.no + ": fiş adımında kısa talimat fişin takılacağı parçayı (" + fpa + ") söylemiyor: " + kc[1]);
    }
    var ozT = oz.slice(oz.indexOf('class="th-talimat'));   // "th-talimat" ya da "th-talimat sira-temsili"
    kc.forEach(function (c) { if (ozT.indexOf(L.e(c)) < 0) hata("adım " + a.no + ": kısa talimat tahtanın üstünde yok"); });
  });

    /* 3b) R9 bölge başına: yalnız bu tahtanın uçları yetmez. Aşama A: bu tahtada uç adımı olan, altında hem bu tahtanın hem öbür bölgelerin uçları bulunan en küçük aşama. */
    temizle();
    var buA = {}; b.adimlar.forEach(function (a) { if (a.tur === "uc") buA[a.asama] = 1; });
    var A = Object.keys(buA).map(Number).sort(function (p, q) { return p - q; }).filter(function (n) {
      var bu = false, obur = false;
      Object.keys(U).forEach(function (k) { var v = U[k]; if (v.karar || v.asama >= n) return; if (v.bolge === b.kimlik) bu = true; else obur = true; });
      return bu && obur;
    })[0];
    if (A != null) {
      b.adimlar.forEach(function (a) { if (a.tur === "uc" && a.asama < A) a.uclar.forEach(function (u) { depo[u.anahtar] = true; }); });
      if (L.tahtaAsamaGeldi(el, A)) hata("R9: yalnız bu tahtanın uçlarıyla aşama " + A + " gelmiş sayıldı (öbür bölgelerin daha önceki uçları eksik)");
      isaretle(function (v) { return !v.karar && v.asama < A; });
      if (!L.tahtaAsamaGeldi(el, A)) hata("R9: bütün bölgelerin aşama " + A + " öncesi uçları işaretliyken aşama " + A + " gelmemiş sayıldı");
      sayac += 2;
    }
    temizle();

  /* 4) Son adım: bu tahtadaki uçlar ile bölge dışı uçlar ayrı; "bütün uçlar takıldı" ancak ikisi de tamamsa. */
  // dördüncü düzeltme F4: hiç işaret yokken bitiş cümlesi yok, eksik sayısı ve ilk eksik adımın bağı var, sayaç neyi saydığını söyler;
  // "önce" adımında liste işaretsizken "Sıradaki" düğmesinin yanında uyarı
  Object.keys(depo).forEach(function (k) { delete depo[k]; });
  var ilkUc = b.adimlar.filter(function (a) { return a.tur === "uc"; })[0], s0 = L.sayaclar["tahta-son"](b.kimlik), ucT = b.adimlar.reduce(function (t, a) { return t + (a.tur === "uc" ? a.uclar.length : 0); }, 0);
  if (s0.indexOf(M.son_hepsi) >= 0 || s0.indexOf(M.son_tahta_hepsi) >= 0) hata("son: hiç uç işaretli değilken bitiş cümlesi");
  if (s0.indexOf('href="#tahta/' + b.kimlik + "/" + ilkUc.no + '"') < 0) hata("son: ilk eksik adıma bağ yok");
  if (s0.indexOf(L.e(M.son_sayac_tahta.replace("{n}", 0).replace("{t}", ucT))) < 0) hata("son: bu tahtanın sayacı neyi saydığını yazmıyor");
  b.adimlar.forEach(function (a) {
    if (a.tur !== "once") return;
    var arg = b.kimlik + "|" + a.no, u0 = L.sayaclar["tahta-once-uyari"](arg), sp = sayfa(b.kimlik + "/" + a.no), al = sp.altCubuk;
    if (al.indexOf('data-say="tahta-once-uyari"') < 0) hata("adım " + a.no + ": alt çubukta 'önce' uyarısı yok");
    // K6.5: listenin kaç madde olduğu ve kaçı işaretli ilk ekranda (listenin üstünde); ölçüm adımlarının numarası yazılı
    var oz = sp.html.slice(sp.html.indexOf('class="th-ozet'), sp.html.indexOf('class="th-sol"'));
    if (a.bolge_disi.length && (oz.indexOf("th-once-say") < 0 || oz.indexOf("th-once-say") > oz.indexOf("th-disari"))) hata("adım " + a.no + ": liste sayısı listenin üstünde değil");
    if (!a.bolge_disi.length && (oz.indexOf("th-once-say") >= 0 || oz.indexOf("th-disari") >= 0)) hata("adım " + a.no + ": bölge dışı uç yokken boş liste ya da sayacı var");
    (a.olcum_adimlari || []).forEach(function (x) { if (oz.indexOf("adım " + x.no + ":") < 0) hata("adım " + a.no + ": ölçüm adımı " + x.no + " yazılı değil"); });
    if (a.enerji_kapisi) {   // ilk kapı: bütün bölgeler (akü öncesi uçlar) ve kapı 1..N−1 sayılır; eksik varken onaylı durak
      var bek = Object.keys(U).filter(function (k) { return kumede(U[k], k); }).length;
      if (bek !== 309) hata("ilk kapı: bağlanacak uç " + bek + " (309 olmalı)");
      if (!u0 || u0.indexOf(String(bek)) < 0 || u0.indexOf(String(IE.kapilar.length)) < 0) hata("adım " + a.no + ": boşken uyarıda eksik uç / kapı sayısı yok: " + u0);
      if (sp.html.indexOf('data-say="tahta-durak"') < 0) hata("adım " + a.no + ": ilk kapı sayacı sayfada yok");
      var dk = L.sayaclar["tahta-durak"](arg), bols = {};
      Object.keys(U).forEach(function (k) { if (kumede(U[k], k)) bols[U[k].bolge] = 1; });
      L.M.tahta.bolgeler.forEach(function (x) {
        if (!bols[x.kimlik]) return;
        sayac++;
        if (dk.indexOf(L.e(x.gorunen.ad)) < 0) hata("ilk kapı: " + x.kimlik + " bölgesinin sayacı yok");
      });
      var ilkUcK1 = b.adimlar.filter(function (y) { return y.tur === "uc" && y.uclar.some(function (u) { return kumede(U[u.anahtar], u.anahtar); }); })[0];
      if (dk.indexOf('href="#tahta/' + b.kimlik + "/" + ilkUcK1.no + '"') < 0) hata("ilk kapı: hazır bölgenin ilk eksik adım bağı yok");
      if (L.M.tahta.bolgeler.some(function (x) { return bols[x.kimlik] && !x.hazir; }) && !/href="#kablo\//.test(dk)) hata("ilk kapı: tahtası olmayan bölgenin ilk eksik bağı kablo kartına değil");
      if (dk.indexOf('href="#kapi/1"') < 0) hata("ilk kapı: ilk geçmemiş kapı bağı yok");
      if ((dk.match(/<li /g) || []).length !== Object.keys(bols).length + 1) hata("ilk kapı: satır sayısı bölge sayısı + 1 değil");
      a.bolge_disi.forEach(function (x) { depo[x.anahtar] = true; });
      if (!L.sayaclar["tahta-once-uyari"](arg)) hata("adım " + a.no + ": yalnız liste tamamken ilk kapı uyarısı kalkıyor (öbür bölgeler eksik)");
      temizle(); isaretle(kumede); kapiTam();
      if (L.sayaclar["tahta-once-uyari"](arg)) hata("adım " + a.no + ": hepsi tamamken uyarı kalıyor");
      if (L.sayaclar["tahta-durak"](arg).indexOf("enerji-kapi tamam") < 0) hata("adım " + a.no + ": hepsi tamamken ilk kapı 'tamam' değil");
      temizle();
      sayac += 9;
      return;
    }
    if (a.bolge_disi.length) { if (!u0 || u0.indexOf(String(a.bolge_disi.length)) < 0) hata("adım " + a.no + ": liste işaretsizken 'Sıradaki' yanında uyarı yok"); }
    else if (u0) hata("adım " + a.no + ": bölge dışı uç yokken 'Sıradaki' yanında uyarı var: " + u0);   // kapı sırası eki: iki yönlü
    a.bolge_disi.forEach(function (x) { depo[x.anahtar] = true; });
    if (L.sayaclar["tahta-once-uyari"](arg)) hata("adım " + a.no + ": liste tamamken uyarı kalıyor");
    a.bolge_disi.forEach(function (x) { delete depo[x.anahtar]; });
    sayac += 3;
  });
  sayac += 3;
  b.adimlar.forEach(function (a) { if (a.tur === "uc") a.uclar.forEach(function (u) { depo[u.anahtar] = true; }); });
  var sn = L.sayaclar["tahta-son"](b.kimlik), disSay = b.adimlar.reduce(function (t, a) { return t + (a.bolge_disi || []).length; }, 0);
  if (disSay) {   // bölge dışı listesi olan tahtada: bu tahta tamam, bölge dışı eksik → "bu tahtadaki uçlar tamam", "bütün uçlar" değil
    if (sn.indexOf(M.son_hepsi) >= 0) hata("son: bölge dışı uçlar işaretsizken 'bütün uçlar takıldı'");
    if (sn.indexOf(M.son_tahta_hepsi) < 0) hata("son: bu tahtadaki uçlar tamam yazısı yok");
  } else if (sn.indexOf(M.son_hepsi) < 0) hata("son: bölge dışı listesi yokken bütün uçlar işaretliyken 'bütün uçlar takıldı' yok");
  b.adimlar.forEach(function (a) { (a.bolge_disi || []).forEach(function (x) { depo[x.anahtar] = true; }); });
  var sH = L.sayaclar["tahta-son"](b.kimlik);
  if (sH.indexOf(M.son_hepsi) < 0) hata("son: hepsi işaretliyken 'bütün uçlar takıldı' yok");
  if (sH.split(M.son_hepsi).length > 2 || sH.indexOf(M.son_tahta_hepsi) >= 0) hata("son: bitiş cümlesi birden çok kez");
  b.adimlar.forEach(function (a) {
    if (a.tur !== "once" && a.tur !== "kapi") return;
    var t = L.sayaclar["tahta-disari"](b.kimlik + "|" + a.no), n = (a.bolge_disi || []).length;
    if (t !== n + " / " + n + " işaretli") hata("adım " + a.no + ": bölge dışı sayacı " + t);
    sayac++;
  });
  var ss = sayfa(b.kimlik + "/" + b.adimlar.length);
  if ((ss.html.match(/data-th-tum/g) || []).length) hata("son adım: 'Bütün tahta' düğmesi sayfada iki kez");
  if (ss.html.indexOf("/tum\"") >= 0 && /data-th-tak/.test(ss.altCubuk)) hata("son adım: 'Bütün tahta' hem özette hem alt düğmede");
  sayac += 5;
  /* Kapı adımı: aşamanın bu tahtadaki tel listesi (aşama adımındaki gibi) */
  b.adimlar.forEach(function (a) {
    if (a.tur !== "kapi") return;
    sayac++;
    var var_ = b.adimlar.some(function (x) { return x.tur === "uc" && x.asama === a.asama; });
    if (var_ && sayfa(b.kimlik + "/" + a.no).html.indexOf('class="th-asama-tel"') < 0) hata("adım " + a.no + ": kapı adımında aşamanın tel listesi yok");
  });

  /* 5) Köprü ve aşama adımları: köprü parlıyor, aşama telleri önizlemede. */
  b.adimlar.forEach(function (a) {
    if (a.tur === "kopru") {
      var g = L.ciz.tahtaKamera(b, a, 382, 430, ""), svg = L.ciz.tahta(b, {adim: a, gorunum: g, durum: function () { return "gizli"; }});
      if (svg.indexOf("th-kopru-parilti") < 0) hata("adım " + a.no + ": köprüler parlamıyor");
      sayac++;
    }
  });

  /* 6) Motor 1. iş: ölçüm adımı, ters sıra, DUR çipi, yığın rozeti, öbür uç sırası, son fark (metinler L.kart / kapı işlevlerinden). */
  temizle();
  b.adimlar.forEach(function (a) {
    if (a.tur !== "olcum") return;
    sayac += 3;
    var s = sayfa(b.kimlik + "/" + a.no), g = L.kapi[a.kapi_no];
    a.olcumler.forEach(function (id) { if (s.html.indexOf('data-olc="' + id + '"') < 0) hata("adım " + a.no + ": ölçüm " + id + " yok"); });
    g.olcumler.forEach(function (o) { if (a.olcumler.indexOf(o.id) < 0 && s.html.indexOf('data-olc="' + o.id + '"') >= 0) hata("adım " + a.no + ": başka alt adımın ölçümü " + o.id + " var"); });
    if (!L.sayaclar["tahta-once-uyari"](b.kimlik + "|" + a.no)) hata("adım " + a.no + ": ölçümler boşken 'Sıradaki' yanında uyarı yok");
    if (s.altCubuk.indexOf('data-say="tahta-once-uyari"') < 0) hata("adım " + a.no + ": alt çubukta ölçüm uyarısı yok");
  });
  var tk = L.kart.tersKapi(), tkK = L.kart.tersKapiListe ? L.kart.tersKapiListe() : "(tersKapiListe yok)", ilkK = b.adimlar.filter(function (a) { return a.tur === "uc" && a.uclar.some(function (u) { return kumede(U[u.anahtar], u.anahtar); }); })[0];
  var akuAd = b.adimlar.filter(function (a) { return a.tur === "uc" && a.uclar.some(function (u) { return IE.sonra.indexOf(u.anahtar) >= 0; }); });
  if (ilkK && akuAd.length) {   // ters sıra uyarısı: akü uçlarını taşıyan bölgede (akü öncesi bir uç adımı da olmalı)
  if (sayfa(b.kimlik + "/" + ilkK.no).html.indexOf(tk) >= 0) hata("ters sıra: akü işaretsizken uyarı var");
  depo[IE.sonra[0]] = true;
  if (sayfa(b.kimlik + "/" + ilkK.no).html.indexOf(tk) < 0) hata("ters sıra: akü ucu işaretliyken akü öncesi adımda uyarı yok");
  b.adimlar.forEach(function (a) { if ((a.tur === "olcum" || a.tur === "once") && a.asama === IE.asama && sayfa(b.kimlik + "/" + a.no).html.indexOf(tk) < 0) hata("ters sıra: adım " + a.no + " uyarısız"); });
  b.adimlar.forEach(function (a) {   // kapı adımı: listesinde işaretsiz akü öncesi uç varken uyarı; liste işaretlenince uyarı kalkar
    if (a.tur !== "kapi") return;
    var l = (a.bolge_disi || []).filter(function (x) { return U[x.anahtar] && kumede(U[x.anahtar], x.anahtar); });
    // kapı adımının metni kapı adımına uygun (L.kart.tersKapiListe; uç / ölçüm adımının "bu adım" metni değil)
    if (!l.length) { var h0 = sayfa(b.kimlik + "/" + a.no).html; if (h0.indexOf(tkK) >= 0 || h0.indexOf(tk) >= 0) hata("ters sıra: kapı adımı " + a.no + " listesinde akü öncesi uç yokken uyarı var"); sayac++; return; }
    var h1 = sayfa(b.kimlik + "/" + a.no).html;
    if (h1.indexOf(tkK) < 0) hata("ters sıra: kapı adımı " + a.no + " (listede işaretsiz akü öncesi uç) uyarısız");
    if (h1.indexOf(tk) >= 0) hata("ters sıra: kapı adımı " + a.no + " uç adımının 'bu adım' metnini taşıyor");
    l.forEach(function (x) { depo[x.anahtar] = true; });
    if (sayfa(b.kimlik + "/" + a.no).html.indexOf(tkK) >= 0) hata("ters sıra: kapı adımı " + a.no + " listesi işaretliyken uyarı kalıyor");
    l.forEach(function (x) { delete depo[x.anahtar]; });
    sayac += 2;
  });
  akuAd.forEach(function (a) { if (sayfa(b.kimlik + "/" + a.no).html.indexOf(tk) >= 0) hata("ters sıra: akü adımı " + a.no + " kendine uyarı veriyor"); });
  ilkK.uclar.forEach(function (u) { depo[u.anahtar] = true; });
  if (sayfa(b.kimlik + "/" + ilkK.no).html.indexOf(tk) >= 0) hata("ters sıra: takılmış adımda uyarı kalıyor");
  sayac += 5;
  }
  temizle();
  var VID = ["modul-vidali", "klemens-508", "bts-guc", "sigorta-kutusu"], OKG = {};
  b.adimlar.forEach(function (a) { if (a.tur === "uc" && a.uclar.length === 1 && VID.indexOf(a.fiil) >= 0) (OKG[a.hedef.parca + "|" + a.hedef.noktalar[0]] = OKG[a.hedef.parca + "|" + a.hedef.noktalar[0]] || []).push(a); });
  Object.keys(OKG).forEach(function (g) {
    var x = OKG[g]; if (x.length < 2) return;
    sayac++;
    x.forEach(function (a, i) {
      if (!a.ortak_klemens) { hata("adım " + a.no + ": aynı klemense " + x.length + " tel giriyor (" + g + "), adımda ortak klemens bilgisi yok"); return; }
      if (a.ortak_klemens.son !== (i === x.length - 1)) hata("adım " + a.no + ": aynı klemensin son teli yanlış işaretli");
    });
  });
  // bara dışı tek saplamaya birden çok pabuç (fiil pabuc): ilk pabuç sıkılmaz, sıra kaydın "alttan üste" sırası (kablonun ortak_uc dağıtım notu)
  var SPG = {};
  b.adimlar.forEach(function (a) { if (a.tur === "uc" && a.uclar.length === 1 && a.fiil === "pabuc") (SPG[a.hedef.parca + "|" + a.hedef.noktalar[0]] = SPG[a.hedef.parca + "|" + a.hedef.noktalar[0]] || []).push(a); });
  Object.keys(SPG).forEach(function (g) {
    var x = SPG[g]; if (x.length < 2) return;
    sayac++;
    x.forEach(function (a, i) {
      if (!a.ortak_klemens || a.ortak_klemens.tur !== "saplama") { hata("adım " + a.no + ": aynı saplamaya " + x.length + " pabuç giriyor (" + g + "), adımda ortak saplama bilgisi yok"); return; }
      if (a.ortak_klemens.son !== (i === x.length - 1)) hata("adım " + a.no + ": aynı saplamanın son pabucu yanlış işaretli");
    });
    var ou = (L.kablo[x[0].kablo].ortak_uc || []).filter(function (o) { return o.parca === x[0].hedef.parca && o.uc_no === x[0].hedef.noktalar[0]; })[0];
    var dm = ((ou || {}).dagitim || {}).metin || "";
    if (/alttan üste/.test(dm)) {
      var yer = x.map(function (a) { return dm.indexOf(a.kablo); });
      for (var i = 1; i < yer.length; i++) if (yer[i - 1] < 0 || yer[i] <= yer[i - 1]) hata("adım " + x[i].no + ": saplamadaki pabuç sırası kayıttaki alttan üste sırasıyla aynı değil: " + dm);
    }
  });
  b.adimlar.forEach(function (a) { if (a.ortak_klemens && a.ortak_klemens.tur === "saplama" && a.fiil !== "pabuc") hata("adım " + a.no + ": saplama ortaklığı pabuç olmayan uçta"); });
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    var s = sayfa(b.kimlik + "/" + a.no), oz = s.html.slice(s.html.indexOf('class="th-ozet'), s.html.indexOf('class="th-sol"')), k = L.kablo[a.kablo];
    if (k && L.kart.durBos(k)) {   // K6.1: DUR çipinde madde sayısı ve ilk maddenin kısa adı
      sayac++;
      var du = (k.kart_ek || {}).dur || [];
      if (oz.indexOf(du.length + " madde doğrula") < 0) hata("adım " + a.no + ": DUR çipinde madde sayısı yok");
    }
    if (a.yigin && a.yigin.alta_sonra) {   // K6.2: şimdiki yer ve sonra altına girecek pabuç
      sayac++;
      var rz = ((a.gorunen && a.gorunen.rozet) || a.rozet || []).join(" ");
      if (rz.indexOf("alttan " + a.yigin.simdi + ".") < 0 || rz.indexOf(String(a.yigin.alta_sonra)) < 0) hata("adım " + a.no + ": yığın rozeti şimdiki yeri yazmıyor: " + rz);
      if (oz.indexOf("sonra altına " + a.yigin.alta_sonra) < 0) hata("adım " + a.no + ": yığın satırı sonra altına girecek pabucu yazmıyor");
    }
    if (a.fis && a.obur.some(function (o) { return !o.bolgede && o.ad; })) {   // K6.4: öbür uç adları bu uçtaki fiş sırasıyla
      sayac++;
      var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0];
      var sr = pinSirasi(pt, a).map(function (f) { return f.damar; });
      var adl = []; a.obur.slice().sort(function (p, q) { return sr.indexOf(p.damar) - sr.indexOf(q.damar); }).forEach(function (o) { var x = L.eksi(o.ad); if (o.ad && adl.indexOf(x) < 0) adl.push(x); });
      var sb3 = sayfa(b.kimlik + "/" + a.no + "/b").html;
      if (s.html.indexOf(L.e(adl.join(" / "))) < 0 || sb3.indexOf(L.e(adl.join(" / "))) < 0) hata("adım " + a.no + ": öbür uç adları fiş sırasıyla değil (" + adl.join(" / ") + ")");
    }
    // K6.3: ara eleman (sigorta yuvası / ara parça / direnç / diyot) bu uçtaysa kısa cümlede adıyla; ilk ekranda ne olduğu ve bu uca ne girdiği (L.kart)
    var k0 = ((a.gorunen && a.gorunen.kisa) || [""])[0], k1b = ((a.gorunen && a.gorunen.kisa) || ["", ""])[1];
    var aeK = a.uclar.length === 1 ? (L.damar[a.uclar[0].damar].d.ara_elemanlar || []).filter(function (x) { return x.uc === a.uclar[0].yan; }) : [];
    if (aeK.length && !a.ara_uc && !a.pabuc_baska) hata("adım " + a.no + ": kayıtta bu uçta ara eleman var (" + aeK.map(function (x) { return x.deger || x.tur; }).join(", ") + "), adımda yok");
    if ((a.pabuc_baska || a.ara_uc || aeK.length) && !/Aynı telin/.test(k0)) {
      sayac++;
      if (!/sigorta yuvası|ara parça|direnç|diyot/.test(k0)) hata("adım " + a.no + ": kısa talimat ara elemanın adını düşürüyor");
      if (a.ara_uc && a.ara_uc.deger && k0.indexOf(a.ara_uc.deger) < 0) hata("adım " + a.no + ": kısa talimatta ara elemanın değeri (" + a.ara_uc.deger + ") yok");
    }
    // ilk ekran satırları (köprü, ara eleman, aynı klemens, ucun kart uyarısı) L.kart.tahtaUcSatirlari'dan, tahtanın üstünde ve sayfada bir kez
    var us = L.kart.tahtaUcSatirlari ? L.kart.tahtaUcSatirlari(k, a) : null;
    if (us === null) hata("adım " + a.no + ": L.kart.tahtaUcSatirlari yok");
    else if (us) {
      sayac++;
      if (oz.indexOf(us) < 0) hata("adım " + a.no + ": uç satırları ilk ekranda yok");
      if (s.html.split(us).length - 1 !== 1) hata("adım " + a.no + ": uç satırları sayfada bir kez değil");
    }
    if (a.ara_uc && us !== null) {
      sayac++;
      var ae0 = (L.damar[a.uclar[0].damar].d.ara_elemanlar || []).filter(function (x) { return x.uc === a.uclar[0].yan; })[0];
      if (!/th-uc-satir ara/.test(us || "") || (ae0 && ae0.deger && us.indexOf(L.e(ae0.deger)) < 0)) hata("adım " + a.no + ": ara eleman satırı ilk ekranda yok");
      if (a.ara_uc.kuyruk_bu_uca && !/kuyru/.test(k1b + " " + us)) hata("adım " + a.no + ": klemense / saplamaya yuvanın kuyruğunun girdiği yazmıyor");
    }
    // köprü (aynı düğümün iki pini): iki pin de hedef; yapılış Y ek ise "biri … pinine, öbürü … pinine"; kayıt "kart üstünde köprü" diyorsa o söz
    a.uclar.forEach(function (u) {
      var uc = L.damar[u.damar].d.uclar[u.yan], kp = uc.kopru;
      if (!kp || (kp.fiziksel_uclar || []).length < 2) return;
      sayac += 2;
      var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0];
      var adl = a.hedef.noktalar.map(function (i) { var n = pt.noktalar.filter(function (m) { return m.i === i; })[0]; return n ? L.ciz.tahtaUcYazi(pt, n) : ""; });
      kp.fiziksel_uclar.forEach(function (f) { if (adl.indexOf(L.eksi(f)) < 0) hata("adım " + a.no + ": köprü pini " + f + " tahtada hedef değil"); });
      if (a.uclar.length !== 1) hata("adım " + a.no + ": köprülü uç tek uç adımı değil");
      var y = /\bY ek\b/.test(((uc.uc_isi || {}).yapilis || {}).metin || ""), ku = /kart üstünde/.test(kp.metin || "");
      if (!a.kopru) { hata("adım " + a.no + ": köprülü uçta adımın köprü bilgisi yok"); return; }
      if (ku && (us || "").indexOf(L.e(kp.metin)) < 0) hata("adım " + a.no + ": kayıttaki 'kart üstünde köprü' sözü ilk ekranda yok");
      if (!ku && y && (us || "").indexOf("biri " + L.e(kp.fiziksel_uclar[0]) + " pinine, öbürü " + L.e(kp.fiziksel_uclar[1]) + " pinine") < 0) hata("adım " + a.no + ": Y ek satırı (biri / öbürü pinine) ilk ekranda yok");
    });
    // hazır fiş: damar sayısı kayıttaki yüz grubundan (bu adımda takılan damar sayısı değil); motorun kendi kablosunda ad ve "fişe dokunma" kayıttan
    if (a.uclar.length > 1 && a.uclar.every(function (u) { var uc = L.damar[u.damar].d.uclar[u.yan]; return (uc.uc_isi || {}).tur === "hazir-fis"; })) {
      sayac++;
      var u0 = L.damar[a.uclar[0].damar].d.uclar[a.uclar[0].yan], p0 = L.parca[a.hedef.parca] || {yuz_uclari: []}, yg = (u0.yuz_uc || {}).grup;
      var nd = p0.yuz_uclari.filter(function (z) { return yg && z.grup === yg; }).length || a.uclar.length, kk = L.kablo[a.kablo] || {};
      if (k0.indexOf(nd + " damar") < 0) hata("adım " + a.no + ": hazır fişin damar sayısı kayıttaki " + nd + " değil: " + k0);
      if ((kk.kesit || {}).istisna === "motor-fabrika-kablosu") {
        if (!/kendi kablosu/.test(k0)) hata("adım " + a.no + ": motorun kendi kablosu kısa talimatta adıyla yok: " + k0);
        if ((kk.kes || {}).mod === "motor-kesilmez" && !/dokunma/.test(k1b)) hata("adım " + a.no + ": 'fişe dokunma' kısa talimatta yok (kayıt: motor fişine dokunulmaz)");
      }
    }
    // aynı vidalı klemense birden çok tel: ilk tel(ler)de "sıkma", son telde "sık"; ilk ekranda öbür tel ve adımı (L.kart)
    if (a.ortak_klemens) {
      sayac++;
      var ok0 = a.ortak_klemens;
      if (!ok0.son && !/sıkma/.test(k1b)) hata("adım " + a.no + ": aynı klemensin ilk teli vidayı sıkıyor: " + k1b);
      if (ok0.son && (/sıkma/.test(k1b) || !/sık/.test(k1b))) hata("adım " + a.no + ": aynı klemensin son teli vidayı sıkmıyor: " + k1b);
      ok0.digerleri.forEach(function (z) { if ((us || "").indexOf(L.e(z.damar) + " (adım " + z.adim + ")") < 0) hata("adım " + a.no + ": aynı klemensin öbür teli " + z.damar + " ilk ekranda yok"); });
      if (ok0.tur === "saplama" && ((us || "").indexOf("AYNI SAPLAMA") < 0 || /AYNI KLEMENS|vida/.test(us || ""))) hata("adım " + a.no + ": aynı saplamadaki pabuç satırı ilk ekranda saplama diliyle yok");
    }
    // ucun kart uyarısı (ör. uzatma telinin rengi motor damarından farklı) ilk ekranda
    a.uclar.forEach(function (u) {
      var ke = L.damar[u.damar].d.uclar[u.yan].kart_ek || {};
      if (!ke.uyari || a.kopru) return;
      sayac++;
      if (oz.indexOf(L.e(ke.uyari)) < 0) hata("adım " + a.no + ": ucun kart uyarısı ilk ekranda yok: " + ke.uyari);
    });
    // K6.8: kısa ve tam cümle ayrıysa ikisi de sayfada, biri dar biri geniş ekran sınıfıyla (geniş ekranda tek)
    if (cumleFarkli(a)) {
      sayac++;
      if (oz.indexOf("th-cumle th-dar") < 0 || oz.indexOf("th-cumle th-genis") < 0 || s.html.indexOf("th-cumle-tam th-dar") < 0) hata("adım " + a.no + ": geniş ekranda talimat iki kez görünebilir");
    }
  });
  function cumleFarkli(a) { return ((a.gorunen && a.gorunen.kisa) || []).join("|") !== ((a.gorunen && a.gorunen.cumleler) || a.cumleler || []).join("|"); }
  var sF = L.sayaclar["tahta-son"](b.kimlik), uaS = b.adimlar.filter(function (a) { return a.tur === "uc"; }).length;
  if (uaS !== ucT && sF.indexOf(L.e(M.son_fark.replace("{u}", ucT).replace("{a}", uaS))) < 0) hata("son: uç / adım farkı açıklanmıyor");
  sayac++;

  /* 7) Motor 2. iş: görünüş kitaplığı (bilinmeyen görünüş yok), bakış sözü uç sayfasında adımın katının bakışından,
     "ekranı ters çevir" yalnız üstten bakışta, yönü kayıtta olmayan parçada "uçların yeri temsilî" notu. */
  var MB = (function () { var o = {}, k; for (k in M) o[k] = M[k]; var r = b.metinler ? (b.metinler.gorunen || b.metinler) : {}; for (k in r) o[k] = r[k]; return o; })();
  b.parcalar.forEach(function (pt) { sayac++; if (!L.ciz.tahtaGorunusVar(pt.gorunus)) hata("parça " + pt.ad + ": görünüş '" + pt.gorunus + "' çizim kitaplığında yok"); });
  var TERS = []; L.M.tahta.bolgeler.forEach(function (x) { (x.katlar || []).forEach(function (k) { var kb = k.bakis && (k.bakis.gorunen || k.bakis); if (kb && kb.ters_cevir && TERS.indexOf(kb.ters_cevir) < 0) TERS.push(kb.ters_cevir); }); });
  function adimKati(a) {
    var kim = a.kat;
    if (!kim) { var i = b.adimlar.indexOf(a); for (var j = i + 1; j < b.adimlar.length && !kim; j++) if (b.adimlar[j].asama === a.asama && b.adimlar[j].kat) kim = b.adimlar[j].kat; }
    return b.katlar.filter(function (k) { return k.kimlik === kim; })[0] || b.katlar[0];
  }
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    sayac += 2;
    var kt = adimKati(a), kb = kt.bakis.gorunen || kt.bakis, h = sayfa(b.kimlik + "/" + a.no).html;
    if (h.indexOf(L.e(kb.cumle)) < 0) hata("adım " + a.no + ": bakış sözü katın bakışından değil (" + kt.kimlik + ": " + kt.bakis.tur + ")");
    if (kt.bakis.tur !== "ustten" && TERS.some(function (t) { return h.indexOf(L.e(t)) >= 0; })) hata("adım " + a.no + ": " + kt.bakis.tur + " bakışta 'ekranı ters çevir' sözü");
    // uç sırası kayıtta olmayan parçada (akü, XT60 klonu) "uç yeri" notu (th-not-uc) zaten temsilî der; öbür yönsüz parçalarda th-not-yon
    if (a.port_temsili && MB.uc_yon_yok && h.indexOf('class="th-not-yon"') < 0 && h.indexOf('class="th-not-uc"') < 0) hata("adım " + a.no + ": yönü kayıtta olmayan parçada 'uçların yeri temsilî' notu yok");
    if (!a.port_temsili && h.indexOf('class="th-not-yon"') >= 0) hata("adım " + a.no + ": yönü kayıtlı parçada 'temsilî' notu");
    // çerçeve yazıları (üst / alt / sol / sağ) adımın katının bakışından; katlar ayrı bakışta ise çerçeveyi çizim kurar (bakisSina)
    var yon = h.slice(h.indexOf('class="th-cerceve"'));
    if (!karisikMi(b)) [kb.ust, kb.alt, kb.sol, kb.sag].forEach(function (y) { if (y && yon.indexOf(L.e(y)) < 0) hata("adım " + a.no + ": çerçevede '" + y + "' yazısı yok (" + kt.bakis.tur + ")"); });
  });
  if (karisikMi(b)) bakisSina(b, "");

  /* 8) Motor düzeltme 2: pin adı uydurulmaz (yüz → kayıttaki damar adı → "kayıtta yok"), sırası kayıtta olmayan pinde "sıra temsilî"
     damgası ve renk vurgusu, kısaltılmış kısa talimat fiilli, tel yolu cümlesi geçit sınıfına göre. */
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0], p = L.parca[a.hedef.parca] || {yuz_uclari: []}, ks = [];
    if (!pt || !L.ciz.tahtaUcAdKaynak) { hata("adım " + a.no + ": pin adı kaynağı (L.ciz.tahtaUcAdKaynak) yok"); return; }
    a.hedef.noktalar.forEach(function (i) {
      var n = pt.noktalar.filter(function (m) { return m.i === i; })[0]; if (!n) return;
      sayac++;
      var k = L.ciz.tahtaUcAdKaynak(pt, n), ad = L.ciz.tahtaUcYazi(pt, n), u = p.yuz_uclari[i];
      ks.push(k);
      var kayitAd = []; (n.kullanan || []).forEach(function (et) { var x = L.damar[et]; if (x && x.d.ad && kayitAd.indexOf(x.d.ad) < 0) kayitAd.push(x.d.ad); });
      if (k === "yuz" && !(u && L.ciz.ucEtiketiYuzden(u, p))) hata("adım " + a.no + ": pin " + i + " adı '" + ad + "' yüzden sayıldı ama yüzde pin adı yok");
      if (k === "kayit" && (kayitAd.length !== 1 || ad !== L.eksi(String(kayitAd[0]).replace(/\s*\([^()]*\)\s*$/, "") || kayitAd[0]))) hata("adım " + a.no + ": pin " + i + " adı '" + ad + "' kayıttaki damar adı değil (" + kayitAd.join(", ") + ")");
      if (k === "yok" && (kayitAd.length === 1 || ad !== M.pin_ad_yok_kisa)) hata("adım " + a.no + ": pin " + i + " adı yokken '" + ad + "' yazıyor");
      // aynı parçada başka pinle paylaşılan grup adı pin adı sayılmaz (ad uydurulmaz, en yakın pin kuralı adla çalışır)
      pt.noktalar.forEach(function (m) {
        if (m.i === i || k === "yuz") return;
        if (L.ciz.tahtaUcYazi(pt, m) === ad && L.ciz.tahtaUcAdKaynak(pt, m) !== "yuz" && ad !== M.pin_ad_yok_kisa) hata("adım " + a.no + ": pin adı '" + ad + "' iki pinde (" + i + ", " + m.i + ")");
      });
    });
    var sr = ks.some(function (k) { return k !== "yuz"; }) || (/^(yaygin-duzen|bilinmiyor)$/.test(p.guven || "") && a.hedef.noktalar.some(function (i) {
      var u = p.yuz_uclari[i]; if (u && u.izgara) return true;   // m2 B3: 2 sıralı başlık: iki sıranın soldan sağa yeri kayıtta yok
      return u && /^konnekt/i.test(u.tur || "") && p.yuz_uclari.filter(function (x) { return x.grup === u.grup && /^konnekt/i.test(x.tur || ""); }).length > 1;
    }));
    var s = sayfa(b.kimlik + "/" + a.no), h = s.html, ust = h.slice(h.indexOf('class="th-cerceve"'), h.indexOf('data-ciz="tahta"'));
    sayac += 2;
    if (sr) {
      if (ust.indexOf(L.e(M.sira_temsili_damga || "?")) < 0) hata("adım " + a.no + ": pin sırası kayıtta yok ama çizimde 'sıra temsilî' damgası yok");
      if (h.indexOf('class="th-not-sira"') < 0 || h.indexOf('class="th-talimat sira-temsili"') < 0) hata("adım " + a.no + ": sıra temsilî notu ya da renk vurgusu yok");
      if (ks.indexOf("kayit") >= 0 && h.indexOf(L.e(M.pin_ad_kayit || "?")) < 0) hata("adım " + a.no + ": pin adı kayıttan ama not yok");
    } else if (h.indexOf('class="th-not-sira"') >= 0 || ust.indexOf(L.e(M.sira_temsili_damga || "?")) >= 0) hata("adım " + a.no + ": pin sırası belliyken 'sıra temsilî' damgası");
    // kısa talimatın ilk cümlesi fiilli: "… teli al", "fişi al", "aynı telin öbür ucunu al" (fiilsiz "öbür ucu: X" önceki adımın teli sanılır)
    var k1 = ((a.gorunen && a.gorunen.kisa) || a.kisa || [""])[0], c1 = ((a.gorunen && a.gorunen.cumleler) || a.cumleler || [""])[0];
    [k1, c1].forEach(function (y, i) { if ((i === 0 || y !== k1) && !/\b(al|tak|geçir|sok|lehimle|bağla)\b/.test(y)) hata("adım " + a.no + ": " + (i ? "tam" : "kısa") + " talimatın ilk cümlesi fiilsiz: " + y); });
    // tel yolu cümlesi: adımın tellerinin geçit sınıfından
    var gs = {}; a.teller.forEach(function (tk) { var t = L.ciz.tahtaTelBul(b, tk); if (t) { t.uclar.forEach(function (u) { if (u.gecit) gs[u.gecit] = 1; }); t.yol.forEach(function (y) { if (y.gecit) gs[y.gecit] = 1; }); } });
    var sn = Object.keys(gs).map(function (g) { var x = b.gecitler.filter(function (y) { return y.kimlik === g; })[0]; return x ? x.sinif : "bilinmiyor"; });
    var bek = !sn.length ? M.tel_yolu_ici : sn.indexOf("bilinmiyor") >= 0 ? M.tel_yolu : M.tel_yolu_kayitli;
    sayac++;
    if (!bek || h.indexOf(L.e(bek)) < 0) hata("adım " + a.no + ": tel yolu cümlesi geçit sınıfına göre değil (beklenen: " + bek + ")");
    if (sn.length && sn.indexOf("bilinmiyor") < 0 && h.indexOf(L.e(M.tel_yolu)) >= 0) hata("adım " + a.no + ": bütün geçitleri kayıtlı telde 'gerçek geçiş yeri kayıtta yok'");
  });
  // uç olmayan sayfa (bütün tahtanın telleri): geçitler kayıtlı ve kayıtta yok karışıksa "gerçek geçiş yeri kayıtta yok" tek başına yanlış; karışık cümle
  (function () {
    var gs = {}; b.teller.forEach(function (t) { (t.uclar || []).forEach(function (u) { if (u.gecit) gs[u.gecit] = 1; }); (t.yol || []).forEach(function (y) { if (y.gecit) gs[y.gecit] = 1; }); });
    var sn = Object.keys(gs).map(function (g) { var x = b.gecitler.filter(function (y) { return y.kimlik === g; })[0]; return x ? x.sinif : "bilinmiyor"; });
    var bil = sn.filter(function (x) { return x === "bilinmiyor"; }).length;
    var bek = !sn.length ? M.tel_yolu_ici : !bil ? M.tel_yolu_kayitli : bil === sn.length ? M.tel_yolu : M.tel_yolu_karisik;
    b.adimlar.forEach(function (a) {
      if (a.tur === "uc") return;
      sayac++;
      var h = sayfa(b.kimlik + "/" + a.no).html, i = h.indexOf('class="th-not"'), not = i >= 0 ? h.slice(i, h.indexOf("</p>", i)) : "";
      if (!bek || not.indexOf(L.e(bek)) < 0) hata("adım " + a.no + ": uç olmayan sayfada tel yolu cümlesi bütün tahtanın geçit sınıfına göre değil (beklenen: " + bek + ")");
    });
  })();
  // ölçüm adımı (ilk kapı): enerji kapısı eksikse ("Yine de geç" ile gelinse de) alt çubuk eksikleri yine yazar
  temizle();
  b.adimlar.forEach(function (a) {
    if (a.tur !== "olcum" || a.kapi_no !== IE.kapi_no) return;
    sayac += 2;
    var ek = L.kart.enerjiEksikKisa(L.tahtaEnerjiDurumu ? L.tahtaEnerjiDurumu() : null).replace(/^⚠ /, "").split(",")[0];
    var y = L.sayaclar["tahta-once-uyari"](b.kimlik + "|" + a.no);
    if (!ek || y.indexOf(L.e(ek)) < 0) hata("adım " + a.no + ": enerji kapısı eksikken ölçüm adımının alt çubuğunda enerji kapısı yazmıyor: " + y);
    isaretle(kumede); kapiTam();
    if (L.sayaclar["tahta-once-uyari"](b.kimlik + "|" + a.no)) hata("adım " + a.no + ": kapı ve ölçümler tamamken alt çubukta uyarı kalıyor");
    temizle();
  });
}
/* Katlar ayrı bakışla çiziliyorsa (bakış türü ya da sağ / sol yönü farklı): her panel kendi bakışının sağ / sol ve adını taşır.
   Sayfadaki çizim işlevi (L.cizimler.tahta) sahte bir öğeye çizdirilir: bölünmüş tahtada panel satırları, tek panelde çerçeve, birden çok
   bakış görünen panelde çizimdeki kat başına yön satırı; tek çerçeve yazısı bütün panellerin adına konuşmaz. */
function karisikMi(bx) { var s = {}; bx.katlar.forEach(function (k) { s[k.bakis.tur + "|" + k.bakis.yatay] = 1; }); return Object.keys(s).length > 1; }
function katYazi(k) { var x = k.bakis.gorunen || k.bakis; return {sol: x.sol, sag: x.sag, ust: x.ust, alt: x.alt, ad: x.ad}; }
function sahteCiz(bx, a, W, H, kip) {
  var yonlar = {}; ["sol", "sag", "ust", "alt"].forEach(function (y) { yonlar[y] = {textContent: "ESKİ"}; });
  var cer = {querySelector: function (s) { var m = /data-th-yon="(\w+)"/.exec(s); return m ? yonlar[m[1]] : null; }, getBoundingClientRect: function () { return {top: 0, bottom: 0}; }};
  var at = {"data-bolge": bx.kimlik, "data-adim": String(a ? a.no : 0), "data-kip": kip, "data-harf": null};
  var el = {getAttribute: function (n) { return at[n]; }, clientWidth: W, clientHeight: H, style: {}, innerHTML: "", classList: {toggle: function () {}},
    closest: function (s) { return s === ".th-cerceve" ? cer : null; }, querySelector: function () { return null; }, getBoundingClientRect: function () { return {top: 0, bottom: 0}; }};
  L.cizimler.tahta(el);
  return {el: el, yon: yonlar};
}
/* Çizimdeki kat yön yazıları (SVG <text class="th-yazi th-kat-yon …">): yazı, x, y, hiza (L.ciz'in kaydı değil, çizilen yazı) */
function cizilenYon(html) {
  var r = [], re = /<text class="th-yazi th-kat-yon[^"]*" x="([-\d.]+)" y="([-\d.]+)" text-anchor="(\w+)"[^>]*>([^<]*)<\/text>/g, m;
  while ((m = re.exec(html || ""))) r.push({x: +m[1], y: +m[2], an: m[3], s: acKacis(m[4])});
  return r;
}
function bakisSina(bx, onek) {
  var EK = [[382, 400], [860, 640]];
  var adimlar = bx.adimlar.filter(function (a) { return a.tur === "uc"; }).map(function (a) { return {a: a, kip: ""}; }).concat([{a: null, kip: "genel"}]);
  adimlar.forEach(function (x) {
    EK.forEach(function (wh) {
      var a = x.a, yer = onek + (a ? "adım " + a.no : "bütün tahta") + " " + wh[0] + "x" + wh[1];
      var plan = L.tahtaPlan(bx, a, wh[0], wh[1], x.kip, null, x.kip === "genel"), c = sahteCiz(bx, a, wh[0], wh[1], x.kip);
      var parca = c.el.innerHTML.split('<div class="th-panel ').slice(1);
      sayac++;
      if (!plan.cerceve) { hata(yer + ": ayrı bakışlı katlarda plan.cerceve yok"); return; }
      plan.paneller.forEach(function (p, i) {
        var g = p.gorunum, gk = bx.katlar.filter(function (k) { return k.alt > g.y && k.ust < g.y + g.h; }), an = {};
        gk.forEach(function (k) { an[k.bakis.tur + "|" + k.bakis.yatay] = 1; });
        var olc = (c.el.__olcum || [])[i] || {katYon: []}, ph = parca[i] || (plan.paneller.length === 1 ? c.el.innerHTML : ""), cz = cizilenYon(ph);
        sayac++;
        if (Object.keys(an).length > 1) {   // iki bakış aynı panelde: çizimde her kat kendi yön satırıyla
          gk.forEach(function (k) {
            var gor = Math.min(k.alt, g.y + g.h) - Math.max(k.ust, g.y), r = (olc.katYon || []).filter(function (q) { return q.kat === k.kimlik; })[0], ky = katYazi(k);
            if (!r) { if (gor >= 60) hata(yer + " panel " + (p.ad || i) + ": " + k.kimlik + " katının yön satırı yok"); return; }
            if (r.sol !== ky.sol || r.sag !== ky.sag || (r.ad && r.ad !== ky.ad)) hata(yer + ": " + k.kimlik + " katının yön satırı kendi bakışından değil (" + r.sol + " / " + r.sag + ")");
            if (r.y < k.ust || r.y > k.alt) hata(yer + ": " + k.kimlik + " yön satırı kendi katında değil");
            // kayıt değil çizilen yazı: katın satırında soldaki (başa hizalı) yazı katın sol sözü, sağdaki (sona hizalı) sağ sözü
            var cs = cz.filter(function (q) { return q.y >= k.ust && q.y <= k.alt; }), sl = cs.filter(function (q) { return q.an === "start"; }), sg = cs.filter(function (q) { return q.an === "end"; });
            sayac++;
            if (sl.length !== 1 || sg.length !== 1 || sl[0].s !== ky.sol || sg[0].s !== ky.sag || !(sl[0].x < sg[0].x))
              hata(yer + ": " + k.kimlik + " katının çizilen yön yazıları kendi bakışından değil (sol: " + sl.map(function (q) { return q.s; }).join("|") + ", sağ: " + sg.map(function (q) { return q.s; }).join("|") + "; beklenen " + ky.sol + " / " + ky.sag + ")");
          });
          if (plan.bolunmus && parca[i] && parca[i].indexOf("data-th-panel-yon") >= 0) hata(yer + ": iki bakışlı panelde tek panel satırı");
          return;
        }
        var k0 = gk[0], ky0 = katYazi(k0);
        if ((olc.katYon || []).some(function (q) { return q.kat !== k0.kimlik; })) hata(yer + ": panelde görünmeyen katın yön satırı");
        if (plan.bolunmus) {   // panelin kendi satırı: o panelde görünen katın bakışı
          var bek = '<div class="th-panel-yon" data-th-panel-yon="' + L.e(k0.kimlik) + '"><span>' + L.e(ky0.sol) + "</span><b>" + L.e(ky0.ad) + "</b><span>" + L.e(ky0.sag) + "</span></div>";
          if (!parca[i] || parca[i].indexOf(bek) < 0) hata(yer + " panel " + (p.ad || i) + ": panel satırı kendi bakışından değil (beklenen " + k0.kimlik + ": " + ky0.sol + " / " + ky0.ad + " / " + ky0.sag + ")");
          if (p.ad === "bu" && a) {   // "Bu uç" paneli hedefin katının bakışını yazar
            var hn = L.ciz.tahtaNokta(bx, a.hedef.parca, a.hedef.noktalar[0]);
            if (hn && !(hn.y >= k0.ust && hn.y <= k0.alt)) hata(yer + ": 'Bu uç' paneli hedefin katının bakışını yazmıyor");
          }
        }
      });
      // çerçeve: tek panel tek bakış → o katın yazıları; öbür durumlarda boş (bütün panellerin adına konuşmaz)
      var tekK = !plan.bolunmus && plan.paneller.length === 1 ? (function () { var g = plan.paneller[0].gorunum, gk = bx.katlar.filter(function (k) { return k.alt > g.y && k.ust < g.y + g.h; }), an = {};
        gk.forEach(function (k) { an[k.bakis.tur + "|" + k.bakis.yatay] = 1; }); return Object.keys(an).length === 1 ? gk[0] : null; })() : null;
      ["sol", "sag", "ust", "alt"].forEach(function (y) {
        var bek = tekK ? katYazi(tekK)[y] || "" : "";
        if (c.yon[y].textContent !== bek) hata(yer + ": çerçevede " + y + " '" + c.yon[y].textContent + "' (beklenen '" + bek + "')");
      });
    });
  });
}

/* m2) Motor kapanışı: gerçek ekran boylarında (390 genişlikte tahta 352 × 230 ve 352 × 420, 1280 genişlikte 828 × 651; bölünmüş tahtada
   paneller planın verdiği boyda). Her adım, her görünüm (tahta, /a, /b yakından), her panel:
   A2 kenarda kesik yazı ya da işaret yok (yarısı görünen pin yazısı, parça adı, geçit dairesi, ≈ rozeti, hap, ok yazısı);
   A1 görünen her geçit yerinde numaralı daire; sıralı geçitli telin bütün geçitleri bölünmüş tahtada görünür (ya da kenarda "geçit N" oku);
      öbür uç kutusu ve satırı geçitleri bu uçtan öbür uca sırayla yazar; sıralı listesi olmayan telde öbür ucun yalnız çıkış geçidi;
   A3 hedef pinin komşu pinleri (aynı parça, 120 birimden yakın) görünür alandaysa adları da tam görünür;
   B2 yazı × yazı, yazı × halka, parça adı × parlak tel (cakismalar), hap × başka parçanın gövdesi, BURAYA hapının satırı hapa sığar,
      parlak tel × kendi yolunda olmayan geçidin dairesi: hepsi 0. */
var GERCEK = {t230: [352, 230], t420: [352, 420], g651: [828, 651]};
var KESIK_PAY = {ucyazi: 3, gecitno: 1};
function m2Gorunur(p, g, pay) { pay = pay || 0; return p.x >= g.x + pay && p.x <= g.x + g.w - pay && p.y >= g.y + pay && p.y <= g.y + g.h - pay; }
function m2SegUzak(p, a, c) {   // p noktasının [a, c] doğru parçasına uzaklığı
  var dx = c[0] - a[0], dy = c[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p.x - a[0]) * dx + (p.y - a[1]) * dy) / l)) : 0;
  return Math.hypot(p.x - (a[0] + t * dx), p.y - (a[1] + t * dy));
}
function m2TelGecitleri(t) {   // telin yolundaki ve bölge dışı uçlarındaki geçitler
  var l = {}; (t.yol || []).forEach(function (y) { if (y.gecit) l[y.gecit] = 1; }); t.uclar.forEach(function (u) { if (!u.bolgede && u.gecit) l[u.gecit] = 1; });
  return l;
}
var M2 = {kesik: 0, cakisma: 0, hapGovde: 0, hapSatir: 0, telGecit: 0, komsu: 0, gecitZincir: 0};
function m2Sina() {
  var GC = {}; b.gecitler.forEach(function (g) { GC[g.kimlik] = g; });
  b.adimlar.forEach(function (a) {
    Object.keys(GERCEK).forEach(function (ek) {
      var W = GERCEK[ek][0], H = GERCEK[ek][1];
      [["", null], ["yakin", "a"], ["yakin", "b"]].forEach(function (kv) {
        if (kv[0] === "yakin" && a.tur !== "uc") return;
        var plan = L.tahtaPlan(b, a, W, H, kv[0], kv[1], false), yer0 = "adım " + a.no + (kv[1] ? "/" + kv[1] : "") + " " + W + "×" + H;
        var hn = a.tur === "uc" ? hedefNoktalar(a) : [], gorGecit = {}, oklar = [];
        plan.paneller.forEach(function (p) {
          sayac++;
          var so = L.tahtaPanelSecenek(p); so.adim = a; so.gorunum = p.gorunum; so.durum = function () { return "takili"; }; so.ok = [];
          var svg = L.ciz.tahta(b, so), s = L.ciz._son, g = s.gorunum, yer = yer0 + (p.ad ? " " + p.ad : "");
          (p.gecitOk || []).forEach(function (x) { oklar.push(x.metin); });
          // A2: kenarda kesik
          s.kutular.forEach(function (k) {
            if (!YAZI[k.tur] || !(ortus(k, g) > 0)) return;
            if (k.cizilmedi) { if (icinde(k, g)) { M2.kesik++; hata(yer + ": tam görünen " + k.tur + " '" + k.metin + "' çizilmemiş"); } return; }   // kenarda yarım kalacağı için çizilmeyen işaret
            var q = KESIK_PAY[k.tur] || 0;
            if (!icinde({x: k.x + q, y: k.y + q, w: k.w - 2 * q, h: k.h - 2 * q}, g)) { M2.kesik++; hata(yer + ": kenarda kesik " + k.tur + " '" + k.metin + "'"); }
          });
          // A2: aşama / kapı / durak / ölçüm önizlemesinde kenarda az (görünür alanın %40'ından az) kesilen plaka yok
          if (/^(asama|kapi|once|olcum)$/.test(a.tur)) b.katlar.forEach(function (k) {
            if (!(ortus(k, g) > 0) || icinde(k, g)) return;
            sayac++;
            if (g.x - k.x <= g.w * 0.4 && k.x + k.w - g.x - g.w <= g.w * 0.4 && g.y - k.y <= g.h * 0.4 && k.y + k.h - g.y - g.h <= g.h * 0.4) { M2.kesik++; hata(yer + ": " + k.kimlik + " plakası kenarda kesik"); }
          });
          // A1: görünen her geçit yerinde numaralı daire
          b.gecitler.forEach(function (gc) {
            gc.yerler.forEach(function (y) {
              if (!m2Gorunur(y, g, 16)) return;
              sayac++;
              gorGecit[gc.kimlik] = 1;
              if (svg.indexOf('<circle cx="' + y.x + '" cy="' + y.y + '" r="15"/><text class="th-yazi th-gecit-no" x="' + y.x + '" y="' + (y.y + 5) + '" text-anchor="middle">' + String(gc.no) + "</text>") < 0)
                hata(yer + ": geçit " + gc.no + " (" + y.x + ", " + y.y + ") görünür alanda, işareti yok");
            });
          });
          // B2: yazı × yazı, yazı × halka, ad × parlak tel (önceki ölçüt gerçek boyda hata)
          if (kv[0] === "") cakismalar(s).forEach(function (c) { M2.cakisma++; hata(yer + ": çakışma " + c); });
          // B2: hap (BURAYA, tel kimliği) başka parçanın gövdesine binmez; BURAYA hapının en uzun satırı hapa sığar
          s.kutular.forEach(function (k) {
            if ((k.tur !== "buraya" && k.tur !== "telhap") || !(ortus(k, g) > 0)) return;
            sayac++;
            var kendi = {}; if (a.hedef) kendi[a.hedef.parca] = 1;
            if (k.tur === "telhap") a.teller.forEach(function (tk) { var t = b.teller.filter(function (x) { return x.kimlik === tk; })[0]; if (t) t.uclar.forEach(function (u) { if (u.bolgede) kendi[u.parca] = 1; }); });
            b.parcalar.forEach(function (pt) {
              if (kendi[pt.ad]) return;
              var o = ortus(k, {x: pt.x, y: pt.y, w: pt.w, h: pt.h});
              if (o > 6) { M2.hapGovde++; hata(yer + ": " + k.tur + " hapı '" + k.metin + "' " + pt.ad + " gövdesine biniyor (" + Math.round(o) + ")"); }
            });
          });
          var rh = /<g class="th-buraya-hap"><rect x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)" rx="13"\/>(.*?)<\/g>/g, mh;
          while ((mh = rh.exec(svg))) {
            var hx = +mh[3], hy = +mh[2] + +mh[4], rt = /<text class="th-yazi th-buraya" x="[-\d.]+" y="([-\d.]+)" text-anchor="middle" style="font-size:(\d+)px">([^<]*)<\/text>/g, mt;
            while ((mt = rt.exec(mh[5]))) {
              sayac++;
              var st = acKacis(mt[3]), sw = L.ciz.tahtaYaziGenis(st, +mt[2]);
              if (sw > hx - 6 || +mt[1] + +mt[2] * 0.26 > hy + 1) { M2.hapSatir++; hata(yer + ": BURAYA hapında '" + st + "' satırı hapa sığmıyor (" + Math.round(sw) + " / " + hx + ")"); }
            }
          }
          // A3: hedef pinin komşu pin adları (bölünmüş tahtanın "bu uç" panelinde de)
          if (a.tur === "uc" && kv[0] === "" && p.ad !== "obur") {
            var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0];
            if (pt) pt.noktalar.forEach(function (m) {
              if (a.hedef.noktalar.indexOf(m.i) >= 0 || !hn.some(function (n) { return Math.hypot(n.x - m.x, n.y - m.y) < 120; }) || !m2Gorunur(m, g, 10)) return;
              sayac++;
              var ad = L.ciz.tahtaUcYazi(pt, m);
              // sigorta kutusunun alt kenarındaki çıkış pinlerinde pin adı yerine yuva yazısı (F1 … F6) çizilir (tasarım): o yazı pinin hizasında tam görünmeli
              var sigP = pt.gorunus === "sigorta-kutusu" && m.kenar === "alt";
              if (!s.kutular.some(function (k) { return (sigP ? k.tur === "sigyazi" && /^F\d/.test(k.metin) && Math.abs(k.x + k.w / 2 - m.x) < 16 : k.tur === "ucyazi" && k.sahip === pt.ad && k.metin === ad) && icinde({x: k.x + 3, y: k.y + 3, w: k.w - 6, h: k.h - 6}, g); })) {
                M2.komsu++; hata(yer + ": hedefin komşu pini '" + ad + "' görünür alanda, adı yok");
              }
            });
          }
        });
        // A1: sıralı geçitli telin bütün geçitleri bölünmüş tahtada (bir panelde görünür ya da "geçit N" oku)
        if (a.tur === "uc" && kv[0] === "" && plan.bolunmus) a.obur.forEach(function (o) {
          if (!o.gecitler || o.gecitler.length < 2) return;
          o.gecitler.forEach(function (k) {
            var gc = GC[k]; if (!gc) return;
            sayac++;
            if (!gorGecit[k] && oklar.indexOf((M.gecit_kisa || "") + " " + gc.no) < 0) { M2.gecitZincir++; hata(yer0 + ": bölünmüş tahtada geçit " + gc.no + " ne görünüyor ne oku var"); }
          });
        });
      });
    });
  });
  // B2: hiçbir tel (parlak ya da soluk, bütün görünümlerde aynı yol) yolunda olmayan geçidin dairesinin (r 15) üstünden geçmez
  b.teller.forEach(function (t) {
    var kendi = m2TelGecitleri(t);
    b.gecitler.forEach(function (gc) {
      if (kendi[gc.kimlik]) return;
      gc.yerler.forEach(function (y) {
        sayac++;
        var deg = (t.yol || []).some(function (yy) { return yy.kat === y.kat && (yy.noktalar || []).some(function (q, i, nk) { return i && m2SegUzak(y, nk[i - 1], q) < 18; }); });
        if (deg) { M2.telGecit++; hata(t.kimlik + " teli geçit " + gc.no + " dairesinin üstünden geçiyor (yolunda değil)"); }
      });
    });
  });
  // A1: öbür uç kutusu ve satırı geçitleri sırayla yazar; sıralı listesi olmayan tel önceki biçimde (yalnız çıkış geçidi)
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    a.obur.forEach(function (o) {
      sayac++;
      if (!o.gecitler) { hata("adım " + a.no + ": öbür uçta geçit listesi yok"); return; }
      if (!o.bolgede && o.gecit && o.gecitler[o.gecitler.length - 1] !== o.gecit) hata("adım " + a.no + ": öbür ucun geçit listesi çıkış geçidiyle bitmiyor (" + o.gecitler.join(", ") + ")");
      if (o.gecitler.length > 1) {
        var s = L.sayfalar.tahta(b.kimlik + "/" + a.no).html, nos = o.gecitler.map(function (k) { return GC[k] ? GC[k].no : "?"; });
        var kutu = (M.gecit_kisa || "") + " " + nos.join(" → ");
        if (s.indexOf(L.e(kutu)) < 0) hata("adım " + a.no + ": öbür uç kutusunda geçit sırası '" + kutu + "' yok");
        var satir = o.gecitler.map(function (k) { return L.e(GC[k].no + " · " + GC[k].gorunen.ad); }), j = -1;
        satir.forEach(function (x) { var i = s.indexOf(x, j + 1); if (i < 0 || i < j) hata("adım " + a.no + ": öbür uç satırında geçit '" + x + "' sırasında yok"); j = Math.max(j, i); });
      } else if (o.gecitler.length === 1 && o.gecitler[0] !== o.gecit) hata("adım " + a.no + ": sıralı listesi olmayan telde öbür uç geçidi çıkış geçidi değil");
    });
  });
  // B3: kayıtta 2 sıralı (2x4) başlık iki sırada çizilir: 1. sıra içte, 2. sıra kenarda; kenar boyunca sıra pin numarasıyla aynı (çip, tel, ad
  // sırası değişmez); bu pinlere takılan adımda "sıra temsilî" damgası (iki sıranın soldan sağa yeri kayıtta yok)
  b.parcalar.forEach(function (pt) {
    var yu = (L.parca[pt.ad] || {}).yuz_uclari || [], gr = {};
    pt.noktalar.forEach(function (n) { var z = yu[n.i] && yu[n.i].izgara; if (z && z.satir_sayisi === 2) (gr[n.kenar] = gr[n.kenar] || []).push({n: n, z: z, s: yu[n.i].sira}); });
    Object.keys(gr).forEach(function (kn) {
      var l = gr[kn], yat = kn === "ust" || kn === "alt", ic = {ust: 1, alt: -1, sol: 1, sag: -1}[kn] || 1;
      sayac++;
      var d = function (x) { return yat ? x.n.y : x.n.x; }, bo = function (x) { return yat ? x.n.x : x.n.y; };
      var s1 = l.filter(function (x) { return x.z.satir === 1; }), s2 = l.filter(function (x) { return x.z.satir === 2; });
      if (!s1.length || !s2.length) { hata(pt.ad + ": 2 sıralı başlık tek sırada çizili"); return; }
      if (s1.some(function (x) { return d(x) !== d(s1[0]); }) || s2.some(function (x) { return d(x) !== d(s2[0]); })) hata(pt.ad + ": başlığın bir sırası düz değil");
      if ((d(s1[0]) - d(s2[0])) * ic <= 0) hata(pt.ad + ": başlığın 1. sırası içte değil");
      var so = l.slice().sort(function (p, q) { return bo(p) - bo(q); }).map(function (x) { return x.s; }), ps = l.map(function (x) { return x.s; }).sort(function (p, q) { return p - q; });
      if (so.join(",") !== ps.join(",")) hata(pt.ad + ": başlıkta kenar boyunca sıra pin numarası sırası değil (" + so.join(", ") + ")");
    });
  });
  b.adimlar.forEach(function (a) {
    if (a.tur !== "uc") return;
    var yu = (L.parca[a.hedef.parca] || {}).yuz_uclari || [];
    if (!a.hedef.noktalar.some(function (i) { return yu[i] && yu[i].izgara; })) return;
    sayac++;
    if (!/th-talimat sira-temsili/.test(L.sayfalar.tahta(b.kimlik + "/" + a.no).html)) hata("adım " + a.no + ": 2 sıralı başlığa takılıyor, 'sıra temsilî' damgası yok");
  });
  // B4: kapının ölçüm alt adımları başka hazır tahtadaysa durak ve kapı adımı o adımlara bağ verir (metin L.kart.kapiAltBaglari; kapı adımında
  // ilk enerji kapısı eksikse eksik sayısı bağın yanında, K4)
  temizle();
  b.adimlar.forEach(function (a) {
    if (!((a.tur === "once" && !(a.olcum_adimlari || []).length) || a.tur === "kapi") || a.kapi_no == null) return;
    var l = [];
    L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir && x.kimlik !== b.kimlik) x.adimlar.forEach(function (y) { if (y.tur === "olcum" && y.kapi_no === a.kapi_no) l.push(y); }); });
    if (!l.length) return;
    sayac++;
    var s = L.sayfalar.tahta(b.kimlik + "/" + a.no).html;
    l.forEach(function (y) { if (!new RegExp('href="#tahta/[^/"]+/' + y.no + '"').test(s)) hata("adım " + a.no + ": kapı " + a.kapi_no + " alt adım " + y.alt_adim + " ölçüm adımına (" + y.no + ") bağ yok"); });
    if (!L.kart.kapiAltBaglari || s.indexOf(L.tahtaKapiAltBag(b, a)) < 0) hata("adım " + a.no + ": ölçüm adımı bağları L.kart metni değil");
    if (a.tur === "kapi" && a.kapi_no === IE.kapi_no && s.indexOf(L.e(L.kart.enerjiEksikKisa(L.tahtaKapiDurumu(IE.kapi_no)))) < 0) hata("adım " + a.no + ": ölçüm adımı bağının yanında enerji kapısı eksik sayısı yok");
  });
}

/* m2 B1: telefonda (390 × 844) en az boydaki tahta ya da altındaki "öbür ucu" kutusu ilk ekranın altına taşıyorsa tahta kısalır (en az 190);
   yakından sayfasında az (≤ 40 px) taşan tahta kısalır. Taklit DOM: tahtanın üstü, öbür kutusunun boyu, alt çubuk. */
(function () {
  function dene(ust, ob, kalanYer) {
    var stil = {}, alt = {hidden: false, offsetHeight: 73}, kutu = {getBoundingClientRect: function () { return {height: ob}; }};
    var cer = {getBoundingClientRect: function () { return {bottom: ust + 230 + ob + 44}; }, querySelectorAll: function (q) { return q === ".th-obur-kutu" && ob ? [kutu] : []; }};
    var el = {style: stil, closest: function (q) { return q === ".th-adim-sayfa" ? {} : q === ".th-cerceve" ? cer : null; },
      getBoundingClientRect: function () { var h = parseFloat(stil.height) || 230; return {top: ust, bottom: ust + h, height: h}; }};
    var eski = sb.document.getElementById;
    sb.document.getElementById = function (id) { return id === "alt-cubuk" ? alt : eski(id); };
    try { if (L.tahtaYukseklik) L.tahtaYukseklik(el); } finally { sb.document.getElementById = eski; }
    return parseFloat(stil.height) || 0;
  }
  // [tahtanın üstü, öbür kutusu (+ pay), beklenen: tahta + kutu ilk ekranda (alt çubuğa kadar)]
  [[459, 87], [536, 65], [557, 0], [384, 88]].forEach(function (x) {
    sayac++;
    var h = dene(x[0], x[1]), sinir = 844 - 73 - 4;
    if (!h) { hata("B1: tahta boyu ayarlanmadı (üst " + x[0] + ")"); return; }
    if (x[0] + h + x[1] > sinir && h > 190) hata("B1: tahta (üst " + x[0] + ", boy " + h + ") ve öbür kutusu (" + x[1] + ") ilk ekrana sığmıyor, tahta kısalmadı");
    if (x[0] + 230 + x[1] <= sinir && h < 230) hata("B1: taşma yokken tahta kısaldı (üst " + x[0] + ", boy " + h + ")");
  });
  sayac++;
  var st = {}, alt2 = {hidden: false, offsetHeight: 73}, el2 = {style: st, getBoundingClientRect: function () { var h = parseFloat(st.height) || 321; return {top: 451, bottom: 451 + h, height: h}; }};
  var e2 = sb.document.getElementById; sb.document.getElementById = function (id) { return id === "alt-cubuk" ? alt2 : e2(id); };
  try { if (L.tahtaYakinSigdir) L.tahtaYakinSigdir(el2); } finally { sb.document.getElementById = e2; }
  if (!(451 + (parseFloat(st.height) || 321) <= 844 - 73)) hata("B1: yakından sayfasında 2 px taşan tahta kısalmadı");
})();

/* m2 B2: parça adı soluk / önizleme telinin üstüne düşmez. Kol sağ 2 ve 8'de servonun adı pinlerden inen tellerin üstündeydi
   (telefon tahtası 352 × 196, geniş 828 × 651). Modelde bölgenin tahtası (teller, adımlar) varsa sınanır: hazır olmayan bölge modelde
   çizimsiz durur, sınama atlanır (gerçek ağaçta kol-sag hazır değil); tel şeridi kayıttaki yoldan (8 birim). */
(function () {
  var kb = L.M.tahta.bolgeler.filter(function (x) { return x.kimlik === "kol-sag"; })[0];
  if (!kb || !kb.teller || !kb.adimlar) return;
  var serit = [];
  kb.teller.forEach(function (t) {
    (t.yol || []).forEach(function (y) {
      (y.noktalar || []).forEach(function (p, i, nk) {
        if (!i) return;
        var q = nk[i - 1];
        serit.push({x: Math.min(q[0], p[0]) - 4, y: Math.min(q[1], p[1]) - 4, w: Math.abs(q[0] - p[0]) + 8, h: Math.abs(q[1] - p[1]) + 8});
      });
    });
  });
  [2, 8].forEach(function (no) {
    var a = kb.adimlar.filter(function (x) { return x.no === no; })[0];
    if (!a) { hata("B2: kol-sag adım " + no + " yok"); return; }
    [[352, 196], [828, 651]].forEach(function (s) {
      L.tahtaPlan(kb, a, s[0], s[1], "", null, false).paneller.forEach(function (p) {
        sayac++;
        var so = L.tahtaPanelSecenek(p); so.adim = a; so.gorunum = p.gorunum; so.durum = function () { return "onizleme"; }; so.ok = [];
        L.ciz.tahta(kb, so);
        var son = L.ciz._son, g = son.gorunum;
        son.kutular.forEach(function (k) {
          if (k.tur !== "ad" || !(ortus(k, g) > 0)) return;
          var o = 0; serit.forEach(function (t) { o += ortus(k, t); });
          if (o > 6) { M2.cakisma++; hata("B2: kol-sag adım " + no + " " + s.join("×") + (p.ad ? " " + p.ad : "") + ": parça adı '" + k.metin + "' telin üstünde (" + Math.round(o) + ")"); }
          // tarayıcıda yazı kutusu tahminden yüksek: kenara 3 birimden yakın ad harf üstünden kesilir (Edge ölçümü, kol-sag 2 telefon)
          if (!icinde({x: k.x - 3, y: k.y - 3, w: k.w + 6, h: k.h + 6}, g)) { M2.kesik++; hata("B2: kol-sag adım " + no + " " + s.join("×") + (p.ad ? " " + p.ad : "") + ": parça adı '" + k.metin + "' kenara 3 birimden yakın"); }
        });
      });
    });
  });
})();

var BOLGE_CIKTI = [];
HAZIR.forEach(function (x) {
  b = x; ONEK = HAZIR.length > 1 || TEK ? x.kimlik + ": " : "";
  var s0 = sayac, h0 = hatalar.length; olcum = {telefon: {}, genis: {}}; adKesik = {};
  bolgeSina();
  m2Sina();
  function top(e) { return Object.keys(olcum[e]).reduce(function (t, n) { return t + olcum[e][n].length; }, 0); }
  BOLGE_CIKTI.push({kimlik: x.kimlik, sinama: sayac - s0, hata: hatalar.length - h0, cakisma: {telefon: top("telefon"), genis: top("genis")}, adKesik: adKesik, ayrinti: AYRINTI ? olcum : undefined});
});
ONEK = "";

/* 9) Ayrı bakışlı katlar, gerçek bölgeden bağımsız: ilk hazır bölgenin kopyasında ikinci kat arkadan bakışla (sağ / sol yer değiştirmiş)
   sayılır; her panelin ve her katın yazısı kendi bakışından (bölünmüş adım, tek panel, bütün tahta). Kopya sınamadan sonra çıkarılır. */
(function () {
  var kay = L.M.tahta.bolgeler.filter(function (x) { return x.hazir && x.katlar && x.katlar.length > 1; })[0];
  if (!kay) return;
  var kx = JSON.parse(JSON.stringify(kay)), k1 = kx.katlar[1], ad = function (s) { return String(s).replace("{yan}", ""); };
  kx.kimlik = "sinama-karisik"; kx.hazir = false;
  var sol = String(M.yan_sol).replace("{yan}", M.yan_ad_sag), sag = String(M.yan_sag).replace("{yan}", M.yan_ad_sol);
  k1.bakis = {tur: "arkadan", yatay: -1, ad: "arkadan bakış", cumle: "", ust: "ÜST", alt: "ALT · robotun arkasındasın", sol: sol, sag: sag};
  k1.bakis.gorunen = {ad: k1.bakis.ad, cumle: "", ust: k1.bakis.ust, alt: k1.bakis.alt, sol: sol, sag: sag};
  L.M.tahta.bolgeler.push(kx);
  var h0 = hatalar.length;
  if (!karisikMi(kx)) hata("sentetik karışık bölge karışık sayılmadı");
  else bakisSina(kx, "sentetik karışık bölge: ");
  if (hatalar.length === h0 && sayac) sayac++;
  L.M.tahta.bolgeler.pop();
})();

/* 8) Bölge listesi (bütün modele ait): 11 bölge ilk aşamaya göre sıralı (eşitse konum sırası), her satırda hazır / hazır değil;
   "sıradaki iş" satırı; hazır olmayan bölgenin rotası açılmaz (adım yok, yalnız "hazır değil"). */
(function () {
  var TB = L.M.tahta.bolgeler, ls = L.sayfalar.tahta(""), h = ls.html;
  sayac += 3;
  if (TB.length !== 11) hata("liste: bölge sayısı " + TB.length + " (11 olmalı)");
  if (h.indexOf('data-say="tahta-siradaki"') < 0) hata("liste: 'sıradaki iş' satırı yok");
  var bek = TB.map(function (x, i) { return {x: x, i: i}; }).sort(function (p, q) {
    var a = (p.x.asamalar || [])[0], c = (q.x.asamalar || [])[0]; return (a == null ? 99 : a) - (c == null ? 99 : c) || p.i - q.i;
  }).map(function (o) { return o.x; });
  var yer = bek.map(function (x) { return h.indexOf('<span class="ad">' + L.e(x.gorunen.ad) + "</span>"); });
  // görünen ad ayırt edici: bir bölgenin adı başka bölgenin adının baştaki sözcükleri olmaz ("taban" ile "taban alt kat" karışır); liste ve enerji kutusu bu adı yazar
  TB.forEach(function (x) { sayac++; TB.forEach(function (y) {
    if (x !== y && (y.gorunen.ad === x.gorunen.ad || y.gorunen.ad.indexOf(x.gorunen.ad + " ") === 0)) hata("liste: '" + x.gorunen.ad + "' adı '" + y.gorunen.ad + "' ile karışır (ayırt edici ad değil)");
  }); });
  if (yer.some(function (y) { return y < 0; })) hata("liste: bölge adı eksik");
  else if (yer.some(function (y, i) { return i && y < yer[i - 1]; })) hata("liste: bölgeler aşama sırasında değil");
  TB.forEach(function (x) {
    sayac++;
    var i = h.indexOf('<span class="ad">' + L.e(x.gorunen.ad) + "</span>"), sat = i >= 0 ? h.slice(i, h.indexOf("</span></span></span>", i) + 21) : "";
    if (sat.indexOf("<span>" + L.e(x.hazir ? M.hazir : M.hazir_degil) + "</span>") < 0) hata("liste: " + x.kimlik + " satırında hazır / hazır değil yazısı yok");
    if (x.hazir) return;
    var r = L.sayfalar.tahta(x.kimlik + "/1"), r0 = L.sayfalar.tahta(x.kimlik);
    if (r.html.indexOf(L.e(M.hazir_degil)) < 0 || r0.html.indexOf(L.e(M.hazir_degil)) < 0 || /data-ciz="tahta"/.test(r.html + r0.html)) hata("liste: hazır olmayan " + x.kimlik + " rotası açılıyor");
  });
  temizle();
  var sr = L.sayaclar["tahta-siradaki"] ? L.sayaclar["tahta-siradaki"]("") : "";
  if (!sr || !/href="#(tahta|kablo)\//.test(sr)) hata("liste: boş depoda 'sıradaki iş' bağı yok: " + sr);
})();

/* 10) Listedeki "Sıradaki iş" ilk enerji aşamasında akü pabucuna erken göndermez (K4; kayıt: "G01'in akü pabuçları en son").
   a) Aşama < N bütün uçlar ve kapı 1..N−1 işaretli, aşama N'in akü öncesi uçları boş: bağ akü adımına ya da akü kablosunun kartına değil,
      aşama N'in akü öncesi bir ucuna (hazır tahtada o adım, değilse o ucun kablo kartı).
   b) Akü öncesi bütün uçlar işaretli, kapılar boş: onaylı durak (ilk kapının "önce" adımı).
   c) Uçlar ve kapılar tamam, ölçüm boş: ilk boş ölçüm adımı. d) Hepsi tamam: akü adımı (artık sırası geldi).
   Akü adımının alt çubuğunda Taktım'dan önce enerji kapısı eksik satırı (L.kart.enerjiEksikKisa); kapı tamamken boş. */
(function () {
  var TB = L.M.tahta.bolgeler, f = L.sayaclar["tahta-siradaki"], tk = function (x) { return x.b.kimlik + "/" + x.a.no; };
  var akuAdim = [], durak = null, olcAdim = [];
  TB.forEach(function (x) { if (!x.hazir) return; x.adimlar.forEach(function (a) {
    if (a.tur === "uc" && a.uclar.some(function (u) { return IE.sonra.indexOf(u.anahtar) >= 0; })) akuAdim.push({b: x, a: a});
    if (a.tur === "once" && a.enerji_kapisi && !durak) durak = {b: x, a: a};
    if (a.tur === "olcum" && a.kapi_no === IE.kapi_no) olcAdim.push({b: x, a: a});
  }); });
  var akuKablo = {}; IE.sonra.forEach(function (an) { akuKablo[U[an].kablo] = 1; });
  function bag(s) { var m = /href="#(tahta|kablo)\/([^"]+)"/.exec(s || ""); return m ? {tur: m[1], yol: m[2]} : null; }
  function akuMu(g) { return !!g && (g.tur === "tahta" ? akuAdim.some(function (x) { return tk(x) === g.yol; }) : !!akuKablo[g.yol.split("/")[0]]); }
  sayac += 4;
  if (!akuAdim.length) { hata("sıradaki iş: hazır tahtada akü ucu adımı yok"); return; }
  // a) etek gibi akü öncesi uçlar boş
  temizle(); isaretle(function (v) { return !v.karar && v.asama < IE.asama; }); IE.kapilar.forEach(function (no) { depo["kapi:" + no] = true; });
  var s = f(""), g = bag(s);
  sayac++;   // görünen yazıda "·" iki yanında boşlukla (etek-duzelt-2: "etek ·adım 2")
  if (/·\S|\S·/.test(s.replace(/<[^>]+>/g, ""))) hata("sıradaki iş: '·' yanında boşluk yok: " + s.replace(/<[^>]+>/g, ""));
  if (!g || akuMu(g)) hata("sıradaki iş: aşama " + IE.asama + " akü öncesi uçlar boşken akü pabucuna gönderiyor: " + s.replace(/<[^>]+>/g, ""));
  else {
    var bek = Object.keys(U).filter(function (k) { return kumede(U[k], k) && U[k].asama === IE.asama; });
    var ok = g.tur === "tahta" ? TB.some(function (x) { return x.hazir && x.adimlar.some(function (a) { return x.kimlik + "/" + a.no === g.yol && a.tur === "uc" && a.uclar.some(function (u) { return bek.indexOf(u.anahtar) >= 0; }); }); }) :
      bek.some(function (k) { return U[k].kablo === g.yol.split("/")[0]; });
    if (!ok) hata("sıradaki iş: aşama " + IE.asama + " akü öncesi uçlar boşken bağ o uçlardan birine değil: " + g.yol);
  }
  // b) uçlar tamam, kapılar boş: onaylı durak
  temizle(); isaretle(kumede); s = f(""); g = bag(s);
  if (durak && (!g || g.yol !== tk(durak))) hata("sıradaki iş: akü öncesi uçlar tamam, kapılar boşken onaylı durağa (" + tk(durak) + ") değil: " + (g ? g.yol : s));
  // c) uçlar ve kapılar tamam, ölçüm boş: ilk boş ölçüm adımı
  IE.kapilar.forEach(function (no) { depo["kapi:" + no] = true; }); s = f(""); g = bag(s);
  if (olcAdim.length && (!g || g.yol !== tk(olcAdim[0]))) hata("sıradaki iş: ölçümler boşken ilk ölçüm adımına (" + tk(olcAdim[0]) + ") değil: " + (g ? g.yol : s));
  // akü adımı: Taktım'dan önce enerji kapısı eksik satırı (alt çubuk), kapı tamamken boş
  akuAdim.forEach(function (x) {
    sayac += 2;
    var al = L.sayfalar.tahta(tk(x)).altCubuk || "", u0 = L.sayaclar["tahta-once-uyari"](x.b.kimlik + "|" + x.a.no);
    if (al.indexOf('data-say="tahta-once-uyari"') < 0) hata("akü adımı " + tk(x) + ": alt çubukta enerji kapısı satırı yok");
    if (!/Enerji kapısı/.test(u0) || !/ölçüm boş/.test(u0)) hata("akü adımı " + tk(x) + ": kapı eksikken Taktım'dan önce enerji kapısı satırı yok: " + u0);
  });
  // d) hepsi tamam: akü adımı; akü adımının satırı boş
  kapiTam(); s = f(""); g = bag(s);
  // m1 B1: akü adımının hemen önünde aynı kablonun DUR adımı varsa, DUR doğrulanmamışken sıradaki iş o DUR adımı; doğrulanınca akü adımı
  var akuDur = akuAdim[0].b.adimlar[akuAdim[0].a.no - 2], akuK = akuDur && akuDur.tur === "dur" && akuDur.kablo === akuAdim[0].a.kablo ? L.kablo[akuDur.kablo] : null;
  if (akuK) {
    sayac++;
    if (!g || g.yol !== akuAdim[0].b.kimlik + "/" + akuDur.no) hata("sıradaki iş: ilk kapı tamam, akü adımının DUR'u doğrulanmamışken DUR adımına (" + akuAdim[0].b.kimlik + "/" + akuDur.no + ") değil: " + (g ? g.yol : s));
    (akuK.kart_ek.dur || []).forEach(function (x, i) { depo["dur:" + akuK.kimlik + ":" + i] = true; });
    s = f(""); g = bag(s);
  }
  if (!g || g.yol !== tk(akuAdim[0])) hata("sıradaki iş: ilk kapı tamamken akü adımına (" + tk(akuAdim[0]) + ") değil: " + (g ? g.yol : s));
  akuAdim.forEach(function (x) { if (L.sayaclar["tahta-once-uyari"](x.b.kimlik + "|" + x.a.no)) hata("akü adımı " + tk(x) + ": ilk kapı tamamken enerji kapısı satırı dolu"); });
  // ikinci akü ucu: ilki işaretliyken sıra ikinciye (aynı tahtada sonraki akü adımı)
  if (akuAdim.length > 1) { sayac++; depo[akuAdim[0].a.uclar[0].anahtar] = true; g = bag(f("")); if (!g || g.yol !== tk(akuAdim[1])) hata("sıradaki iş: ilk akü ucu takılıyken ikinci akü adımına değil: " + (g ? g.yol : "")); }
  temizle();
})();

/* 11) Kablosuz aşamanın iş notları (kayıttaki adim_notlari, DUR dışı) tahtada: aşama adımında bütün notlar, işaret kutusuz "Aşama notları"
   listesi (notların bir kısmı enerji verir: kapı 10'un alt adımları; etek-duzelt-2 Ö-1). Aynı aşamanın durak ve kapı adımında aşama adımına
   nötr bağ: sayaç yok, ⚠ yok, "işaretli" sözü yok (kişi enerji kapısından geri, enerjili maddeleri "tamamlamaya" gönderilmez).
   Aşama sayfası (#asama/N) kutularını korur. Kablolu aşamada eklenmez. */
(function () {
  function metin(h) { return h.replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " "); }
  HAZIR.forEach(function (x) {
    x.adimlar.forEach(function (a) {
      var A = L.asama[a.asama]; if (!A || ["asama", "once", "kapi"].indexOf(a.tur) < 0) return;
      var notlar = (L.gor(A, "adim_notlari") || []), dd = [];
      notlar.forEach(function (n) { if (!/^DUR\b/.test(n)) dd.push(n); });
      var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html, oz = h.slice(h.indexOf('class="th-ozet'), h.indexOf('class="th-sol"')), as = x.adimlar.filter(function (y) { return y.tur === "asama" && y.asama === a.asama; })[0];
      sayac++;
      if (/data-say="tahta-asama-not"/.test(h)) hata(x.kimlik + " adım " + a.no + ": aşama notu sayacı var (sayaç ve ⚠ kalktı)");
      if (A.kablolar.length || !dd.length) {
        if (a.tur === "asama" && /data-depo="an:/.test(oz)) hata(x.kimlik + " adım " + a.no + ": kablolu aşamada iş notu kutuları");
        if (/class="th-asama-not"/.test(oz)) hata(x.kimlik + " adım " + a.no + ": kablolu aşamada aşama notu satırı");
        return;
      }
      if (a.tur === "asama") {
        var mt = metin(oz), yok = dd.filter(function (n) { return mt.indexOf(metin(L.metinS(n)).trim().slice(0, 40)) < 0; });
        if (yok.length) hata(x.kimlik + " adım " + a.no + ": aşama " + A.no + " iş notları tahtada yok (" + yok.length + " / " + dd.length + ")");
        if (/data-depo="an:/.test(h)) hata(x.kimlik + " adım " + a.no + ": aşama " + A.no + " notları tahtada işaret kutulu (enerji veren maddeler de içinde)");
        if (/>Yapılacaklar</.test(oz)) hata(x.kimlik + " adım " + a.no + ": aşama " + A.no + " notları 'Yapılacaklar' başlığıyla");
        return;
      }
      var m = /<p class="th-asama-not">([\s\S]*?)<\/p>/.exec(oz);
      if (!m || !as || m[1].indexOf('href="#tahta/' + x.kimlik + "/" + as.no + '"') < 0) { hata(x.kimlik + " adım " + a.no + ": aşama " + A.no + " notlarına bağ yok"); return; }
      [{}, (function () { var v = {}; notlar.forEach(function (n, i) { v["an:" + A.no + "." + (i + 1)] = true; }); return v; })()].forEach(function (dv) {
        temizle(); Object.keys(dv).forEach(function (k) { depo[k] = true; });
        var y = metin(L.sayfalar.tahta(x.kimlik + "/" + a.no).html.split('class="th-asama-not">')[1].split("</p>")[0]);
        if (/⚠|işaretli|\d+ \/ \d+|✓/.test(y)) hata(x.kimlik + " adım " + a.no + ": aşama notu satırı sayaç ya da uyarı taşıyor: " + y.trim());
        if (y.indexOf("Aşama " + A.no + " notları") < 0) hata(x.kimlik + " adım " + a.no + ": aşama notu bağı neyi gösterdiğini söylemiyor: " + y.trim());
      });
      temizle();
    });
  });
  // aşama sayfası kutularını korur (kablosuz aşama)
  L.M.asamalar.forEach(function (A) {
    if (A.kablolar.length || !(L.gor(A, "adim_notlari") || []).some(function (n) { return !/^DUR\b/.test(n); })) return;
    sayac++;
    if (!/data-depo="an:/.test(L.sayfalar.asama(String(A.no)).html)) hata("aşama " + A.no + " sayfası: iş notu kutuları yok");
  });
})();

/* 12) Ara eleman yalnız kart ekinde kayıtlı (ara_elemanlar boş, kart_ek.ara_eleman var; ör. A02.1 el acil stopu köprülü klemensi):
   telin her uç adımında kısa ve tam talimatta adıyla, ilk ekranda ara eleman satırında (ne ve yer) ve tahtanın altındaki ara eleman kutusunda.
   Hangi uca yakın olduğu kayıtta yok: "bu ucun dibinde" denmez. (etek-duzelt-2 veri önemli) */
(function () {
  HAZIR.forEach(function (x) {
    x.adimlar.forEach(function (a) {
      if (a.tur !== "uc" || a.uclar.length !== 1) return;
      var dd = L.damar[a.uclar[0].damar], d = dd && dd.d, ke = d && !(d.ara_elemanlar || []).length && d.kart_ek && d.kart_ek.ara_eleman;
      if (!ke || ke.karar_bekliyor) return;
      sayac++;
      var ad = String(ke.ne || "").split(":")[0].trim(), k = L.kablo[a.kablo];
      var k0 = ((a.gorunen && a.gorunen.kisa) || a.kisa || [""])[0], c0 = ((a.gorunen && a.gorunen.cumleler) || a.cumleler || [""])[0];
      var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html, oz = h.slice(h.indexOf('class="th-ozet'), h.indexOf('class="th-sol"'));
      var us = L.kart.tahtaUcSatirlari(k, a) || "";
      if (/Aynı telin/.test(k0)) return;
      if (k0.indexOf(ad) < 0) hata(x.kimlik + " adım " + a.no + ": kısa talimatta kart ekindeki ara eleman (" + ad + ") yok: " + k0);
      if (k0.length > 52) hata(x.kimlik + " adım " + a.no + ": kısa talimat 52 harften uzun: " + k0);
      if (c0.indexOf(ad) < 0) hata(x.kimlik + " adım " + a.no + ": tam talimatta kart ekindeki ara eleman (" + ad + ") yok: " + c0);
      if (!/th-uc-satir ara/.test(us) || us.indexOf(L.e(ad.toLocaleUpperCase("tr-TR"))) < 0 || us.indexOf(L.e(ke.yer || "")) < 0) hata(x.kimlik + " adım " + a.no + ": ilk ekranda kart ekindeki ara eleman satırı (ad ve yer) yok");
      else if (oz.indexOf(us) < 0) hata(x.kimlik + " adım " + a.no + ": ara eleman satırı ilk ekranda değil");
      if (/dibinde/.test(us)) hata(x.kimlik + " adım " + a.no + ": kart ekindeki ara eleman 'bu ucun dibinde' diyor (hangi uçta olduğu kayıtta yok)");
      if (!/th-ara-kutu/.test(h) || h.indexOf(L.e(ke.ne)) < 0) hata(x.kimlik + " adım " + a.no + ": tahtanın altında ara eleman kutusu yok");
      if (/sarı kutu/.test(h)) hata(x.kimlik + " adım " + a.no + ": kart ekindeki ara eleman tahtada çizilmiyor ama kutu başlığı 'sarı kutu' diyor");
    });
  });
})();

/* 13) Kapı şeridi (L.kapiSeridi: kablo kartı, aşama sayfası, tahta adımı) robotta enerjili kapıya erken göndermez (K4; kol-duzelt-2 Ö1:
   kol sağın aşama 12 sayfaları kapılar boşken "Kapı 11" (aküden enerjili) gösteriyordu, kapı 10'un kaynaksız ölçümleri ve tezgâh kaynağı atlanıyordu).
   Bağdaki kapı işaretsiz önceki kapılardan biridir; ilk enerji kapısı ya da sonrasıysa ondan önceki bütün kapılar işaretlidir; sonuncu işaretsiz kapı
   ilk enerji kapısından önceyse bağ ona gider (hazır bölgelerin şeridi değişmez). Durumlar: ilk k kapı işaretli (k = 0..N), tek kapı dışında hepsi,
   bütün uçlar işaretli ve kapılar boş, akü ucu erken işaretli ve kapılar boş; her durumda aşama 1..son+1. Hazır tahtaların adım sayfasında şerit aynen. */
(function () {
  var K = L.M.kapilar, son = Math.max.apply(null, L.M.asamalar.map(function (A) { return A.no; })) + 1, D = [];
  function nolar(l) { return l.map(function (g) { return g.no; }); }
  for (var k = 0; k <= K.length; k++) D.push({ad: "ilk " + k + " kapı işaretli", kapi: nolar(K.slice(0, k))});
  K.forEach(function (g) { D.push({ad: "kapı " + g.no + " dışında bütün kapılar işaretli", kapi: nolar(K.filter(function (x) { return x !== g; }))}); });
  D.push({ad: "bütün uçlar işaretli, kapılar boş", kapi: [], uc: true});
  D.push({ad: "akü ucu erken işaretli, kapılar boş", kapi: [], aku: true});
  D.forEach(function (d) {
    temizle();
    if (d.uc) isaretle(function () { return true; });
    if (d.aku) IE.sonra.forEach(function (an) { depo[an] = true; });
    d.kapi.forEach(function (no) { depo["kapi:" + no] = true; });
    for (var A = 1; A <= son; A++) {
      sayac++;
      var s = L.kapiSeridi(A), m = /href="#kapi\/(\d+)"/.exec(s), yer = "kapı şeridi (" + d.ad + ", aşama " + A + "): ";
      var eksik = K.filter(function (g) { return g.asama_no < A && !depo["kapi:" + g.no]; });
      if (!eksik.length) { if (s) hata(yer + "işaretsiz önceki kapı yokken şerit var"); continue; }
      // m1 A1: sırası gelen kapı robotta enerjili ve enerji kapısı eksik (bu sınamanın kendi sayımı): kapı bağı yok, onaylı durağa / ilk eksik uca bağ
      var sk = eksik[eksik.length - 1].no >= IE.kapi_no ? eksik[0] : eksik[eksik.length - 1];
      if (sk.no >= IE.kapi_no && !enerjiTamamS(sk.no)) {
        if (m) hata(yer + "enerji kapısı eksikken kapı " + m[1] + " bağı (ilk enerji kapısı ya da sonrası)");
        else if (!/href="#(tahta|kablo|kapi)\//.test(s)) hata(yer + "enerji kapısı eksik, şeritte gidilecek yer (onaylı durak / ilk eksik) yok");
        continue;
      }
      if (!m) { hata(yer + "işaretsiz önceki kapı var, şeritte kapı bağı yok"); continue; }
      var no = +m[1], sonEksik = eksik[eksik.length - 1];
      if (!eksik.some(function (g) { return g.no === no; })) hata(yer + "bağ (kapı " + no + ") işaretsiz önceki kapılardan biri değil");
      if (no >= IE.kapi_no && K.some(function (g) { return g.no < no && !depo["kapi:" + g.no]; }))
        hata(yer + "bağ: kapı " + no + " (ilk enerji kapısı " + IE.kapi_no + " ya da sonrası, robotta enerjili); önünde işaretsiz kapı var");
      if (sonEksik.no < IE.kapi_no && no !== sonEksik.no) hata(yer + "ilk enerji kapısından önce bağ işaretsizlerin sonuncusuna (kapı " + sonEksik.no + ") değil: kapı " + no);
    }
  });
  temizle(); isaretle(function () { return true; });
  HAZIR.forEach(function (x) {
    x.adimlar.forEach(function (a) {
      if (!a.asama || a.tur === "asama") return;
      sayac++;
      var bek = L.kapiSeridi(a.asama), h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html;
      if (bek && h.indexOf(bek) < 0) hata(x.kimlik + ": adım " + a.no + ": aşama " + a.asama + " kapı şeridi sayfada yok ya da farklı");
    });
  });
  temizle();
})();

/* 13b) Enerji kapısı durum uzayı (K4; motor kapanışı m1 A1, A3: kapı 1–9 işaretli, akü öncesi uçlar eksikken şerit "Kapı 10" gösteriyordu, kapı 10
   sayfasında sayaç / durak yoktu). Durumlar: {uçlar: boş / bölge bölge yarım (bir bölgenin akü öncesi uçları eksik) / her bölgede yarısı / tam}
   × {kapı 1–9: boş / tam} × {ölçümler: boş / tam} × {akü ucu: işaretsiz / işaretli}. Her durumda kapı şeridi (aşama 1..son+1), "Sıradaki iş",
   hazır tahtaların "Kaldığın yerden devam" ve "İlk eksik" bağı robotta enerjili adıma (aküden enerjili kapı, akü ucu adımı, tezgâh kaynaklı ölçüm
   adımı) enerji kapısı eksikken götürmez; kapı şeridi eksik varken boş kalmaz ve gidilecek yeri gösterir. Aküden enerjili kapıların sayfası (kapı 10,
   11, 13; doğrudan bağ, Kontrol kapıları listesi, aşama sayfası, yazdırma) enerji kapısı kutusunu ölçümlerden önce gösterir; eksik varken ölçümler,
   "geçti" kutusu ve sonraki aşama bağı onaylı perdenin arkasında. Beklenen bu sınamada sayılır (65-tahta.js'e dayanmaz). */
(function () {
  var K = L.M.kapilar, son = Math.max.apply(null, L.M.asamalar.map(function (A) { return A.no; })) + 1;
  var once9 = IE.kapilar, aku = {}, olcE = {}, olcHepsi = [], enerjiTamam = enerjiTamamS;
  function olcumTam() { return olcHepsi.every(function (id) { return depo["ko:" + id] && depo["kv:" + id]; }); }
  L.M.tahta.bolgeler.forEach(function (x) {
    if (!x.hazir) return;
    x.adimlar.forEach(function (a) {
      if (a.tur === "uc" && a.uclar.some(function (u) { return IE.sonra.indexOf(u.anahtar) >= 0; })) aku[x.kimlik + "/" + a.no] = 1;
      if (a.tur === "olcum") {
        olcHepsi = olcHepsi.concat(a.olcumler);
        var g = L.kapi[a.kapi_no], KK = g && L.kapiKaynaklari(g);
        if (KK && g.olcumler.some(function (o, i) { return a.olcumler.indexOf(o.id) >= 0 && KK.satirlar[i].kaynak !== "enerjisiz"; })) olcE[x.kimlik + "/" + a.no] = 1;
      }
    });
  });
  function yasak(h) {
    var m = /^#kapi\/(\d+)$/.exec(h);
    if (m && +m[1] >= IE.kapi_no && !enerjiTamam(+m[1])) return "enerji kapısı eksikken kapı " + m[1] + " (ilk enerji kapısı ya da sonrası)";
    var t = /^#tahta\/([^/]+)\/(\d+)$/.exec(h), key = t && t[1] + "/" + t[2];
    if (key && aku[key] && !(enerjiTamam(IE.kapi_no) && olcumTam())) return "enerji kapısı / ölçümler eksikken akü ucu adımı " + key;
    if (key && olcE[key] && !enerjiTamam(IE.kapi_no)) return "enerji kapısı eksikken enerjili ölçüm adımı " + key;
    return "";
  }
  function baglar(s) { var r = [], re = /href="([^"]+)"/g, m; while ((m = re.exec(s || ""))) r.push(m[1]); return r; }
  function bak(yer, s) { baglar(s).forEach(function (h) { sayac++; var y = yasak(h); if (y) hata(yer + ": " + y + " (" + h + ")"); }); }
  function parca(h, re) { var m = re.exec(h || ""); return m ? m[0] : ""; }
  var bolgeler = {}; Object.keys(U).forEach(function (k) { if (kumede(U[k], k)) (bolgeler[U[k].bolge] = bolgeler[U[k].bolge] || []).push(k); });
  var UC = [{ad: "uçlar boş", f: function () { return false; }}];
  Object.keys(bolgeler).forEach(function (bk) { UC.push({ad: "uçlar yarım (" + bk + " eksik)", f: function (v, k) { return !v.karar && IE.sonra.indexOf(k) < 0 && !(kumede(v, k) && v.bolge === bk); }}); });
  UC.push({ad: "uçlar her bölgede yarım", f: function (v, k) { return kumede(v, k) && bolgeler[v.bolge].indexOf(k) % 2 === 0; }});
  UC.push({ad: "uçlar tam", f: function (v, k) { return !v.karar && IE.sonra.indexOf(k) < 0; }});
  var kapiSay = 0;
  UC.forEach(function (uc) { [false, true].forEach(function (k9) { [false, true].forEach(function (ol) { [false, true].forEach(function (ak) {
    temizle(); isaretle(uc.f);
    if (k9) once9.forEach(function (no) { depo["kapi:" + no] = true; });
    if (ol) olcHepsi.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; });
    if (ak) IE.sonra.forEach(function (an) { depo[an] = true; });
    var ad = uc.ad + ", kapı 1–" + once9[once9.length - 1] + (k9 ? " tam" : " boş") + ", ölçümler " + (ol ? "tam" : "boş") + ", akü ucu " + (ak ? "işaretli" : "işaretsiz");
    for (var A = 1; A <= son; A++) {
      var s = L.kapiSeridi(A), eksik = K.filter(function (g) { return g.asama_no < A && !depo["kapi:" + g.no]; }), yer = "kapı şeridi (" + ad + ", aşama " + A + ")";
      sayac++;
      if (!eksik.length) { if (s) hata(yer + ": işaretsiz önceki kapı yokken şerit var"); continue; }
      if (!baglar(s).length) hata(yer + ": işaretsiz önceki kapı var, şeritte gidilecek yer yok");
      bak(yer, s);
    }
    bak("sıradaki iş (" + ad + ")", L.sayaclar["tahta-siradaki"](""));
    HAZIR.forEach(function (x) {
      bak("devam bağı " + x.kimlik + " (" + ad + ")", parca(L.sayfalar.tahta(x.kimlik).html, /<p class="th-basla">[\s\S]*?<\/p>/));
      bak("ilk eksik " + x.kimlik + " (" + ad + ")", parca(L.sayaclar["tahta-son"](x.kimlik), /<p class="th-son-eksik">[\s\S]*?<\/p>/));
    });
    if (ol || ak) return;   // kapı sayfaları: ölçüm / akü ekseni sayfayı değiştirmez
    K.forEach(function (g) {
      if (!g.enerji_var || g.no < IE.kapi_no) return;
      kapiSay++;
      var tm = enerjiTamam(g.no), yerler = [["kapı " + g.no + " sayfası", L.sayfalar.kapi(String(g.no)).html],
        ["Kontrol kapıları listesi, kapı " + g.no, parca(L.sayfalar.kapilar().html, new RegExp('<section class="kart kapi-kart" id="kapi-' + g.no + '">[\\s\\S]*?</section>'))],
        ["yazdırma, kapı " + g.no, L.sayfalar.yazdir("kapi/" + g.no).html]];
      yerler.forEach(function (y) {
        var h = y[1], kutu = h.indexOf("data-ek-kutu"), olc = h.indexOf("data-olc="), perde = h.indexOf('<div class="ek-perde-ic" hidden>'), yer = y[0] + " (" + ad + ")";
        sayac += 2;
        if (kutu < 0 || (olc >= 0 && kutu > olc)) { hata(yer + ": enerji kapısı kutusu ölçümlerden önce yok"); return; }
        if (/^yazdırma/.test(y[0])) { if (perde >= 0) hata(yer + ": yazdırmada perde var (kâğıtta ölçümler görünmeli)"); return; }
        if (tm && perde >= 0) hata(yer + ": enerji kapısı tamamken ölçümler perdenin arkasında");
        if (!tm) {
          var gec = h.indexOf('data-depo="kapi:' + g.no + '"'), snr = h.indexOf('>Sonraki: aşama');
          if (perde < 0 || olc < perde || gec < perde || (snr >= 0 && snr < perde)) hata(yer + ": enerji kapısı eksikken ölçümler / geçti kutusu / sonraki aşama bağı onaylı perdenin arkasında değil");
          if (!/data-ek-gec="/.test(h)) hata(yer + ": perdede onaylı geçiş düğmesi yok");
        }
      });
    });
    var ah = L.sayfalar.asama(String(IE.asama)).html, ak0 = ah.indexOf("data-ek-kutu"), nt = ah.search(/<div class="bolum-baslik">(Aşama notları|Yapılacaklar)<\/div>/);
    sayac++;
    if (ak0 < 0 || (nt >= 0 && ak0 > nt)) hata("aşama " + IE.asama + " sayfası (" + ad + "): enerji veren notlardan önce enerji kapısı kutusu yok");
  }); }); }); });
  if (!kapiSay) hata("enerji kapısı: aküden enerjili kapı sayfası sınanmadı");
  temizle();
})();

/* 13d) Küçükler (motor kapanışı m1 B1–B3, B5, B7). B1: bir uç adımının hemen önünde aynı kablonun DUR adımı varsa, DUR doğrulanmamışken
   "İlk eksik" ve "Kaldığın yerden devam" DUR adımına gider. B2: kapı adımının başlığı "bitti" der yalnız bu tahtada o aşamanın bütün uçları takılıyken.
   B3: yeri temsilî çizilen bölge (giriş ya da kat adı "yer temsilî") çerçeve notunda "yer doğru" demez. B5: hazır fişli uçta yapılış lehim seçeneği
   söylemez. B7: ucu bir aşamada takılan (önceki aşamada boşta bırakılan) kablonun DUR maddesi o aşamanın DUR kutusunda. */
(function () {
  function olcumDoluD() { L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); }); }
  HAZIR.forEach(function (x) {
    // önünde aynı kablonun DUR adımı olan her uç adımı: öncesindeki bütün uç adımları takılı, DUR doğrulanmamış → "İlk eksik" DUR adımı
    x.adimlar.forEach(function (ua) {
      var od = x.adimlar[ua.no - 2];
      if (ua.tur !== "uc" || !od || od.tur !== "dur" || od.kablo !== ua.kablo) return;
      if (ua.uclar.some(function (u) { return IE.sonra.indexOf(u.anahtar) >= 0; })) return;   // akü ucu: önce enerji kapısı (13b, sıradaki iş d)
      // kapı sırası eki: kapı ölçümünden sonra takılacak uç (kapi_sonra). Kapı geçmeden "İlk eksik" ne DUR'a ne uca (enerji kapısı eksikse ilk eksik, K4;
      // tamamsa kapıya); kapı ve ölçümleri tamamken DUR adımına. Üç durum ayrı ayrı sınanır.
      var dN = null; ua.uclar.some(function (u) { dN = L.tahtaKapiSonra ? L.tahtaKapiSonra(u.anahtar) : null; return dN != null; });
      var onceki = function () { x.adimlar.forEach(function (y) { if (y.tur === "uc" && y.no < ua.no) y.uclar.forEach(function (u) { depo[u.anahtar] = true; }); }); };
      var ilkHref = function () { return (/<p class="th-son-eksik">[\s\S]*?href="([^"]+)"/.exec(L.sayaclar["tahta-son"](x.kimlik)) || [])[1] || ""; };
      temizle();
      onceki();
      if (!L.kart.durBos(L.kablo[od.kablo])) return;
      sayac++;
      var sx = /<p class="th-son-eksik">[\s\S]*?href="#tahta\/[^/]+\/(\d+)"/.exec(L.sayaclar["tahta-son"](x.kimlik));
      if (dN == null) {
        if (!sx || +sx[1] !== od.no) hata(x.kimlik + ": uç adımı " + ua.no + " önünde doğrulanmamış DUR (adım " + od.no + ") varken 'İlk eksik' DUR'a gitmiyor: " + (sx ? sx[1] : "-"));
        return;
      }
      var hr = ilkHref(), buAdim = function (no) { return hr === "#tahta/" + x.kimlik + "/" + no; };
      if (!hr || buAdim(od.no) || buAdim(ua.no)) hata(x.kimlik + ": kapı " + dN + " geçmeden uç adımı " + ua.no + " için 'İlk eksik' DUR'a ya da uca gidiyor: " + (hr || "-"));
      temizle(); isaretle(kumeS(dN)); L.M.kapilar.forEach(function (g) { if (g.no < dN) depo["kapi:" + g.no] = true; }); olcumDoluD(); onceki();
      sayac += 2;
      if (!enerjiTamamS(dN)) hata(x.kimlik + ": kapı " + dN + " enerji kapısı sınamada tamamlanamadı");
      hr = ilkHref();
      var kapiya = hr === "#kapi/" + dN || L.M.tahta.bolgeler.some(function (y) {
        return y.hazir && y.adimlar.some(function (a) { return (a.tur === "olcum" || (a.tur === "kapi" && a.durak)) && +a.kapi_no === dN && hr === "#tahta/" + y.kimlik + "/" + a.no; });
      });
      if (!kapiya) hata(x.kimlik + ": enerji kapısı tamam, kapı " + dN + " işaretsizken uç adımı " + ua.no + " için 'İlk eksik' kapıya göndermiyor: " + (hr || "-"));
      depo["kapi:" + dN] = true;
      sayac++;
      sx = /<p class="th-son-eksik">[\s\S]*?href="#tahta\/[^/]+\/(\d+)"/.exec(L.sayaclar["tahta-son"](x.kimlik));
      if (!sx || +sx[1] !== od.no) hata(x.kimlik + ": kapı " + dN + " geçtikten sonra uç adımı " + ua.no + " önünde doğrulanmamış DUR (adım " + od.no + ") varken 'İlk eksik' DUR'a gitmiyor: " + (sx ? sx[1] : "-"));
    });
    var ilk = x.adimlar.filter(function (a) { return a.tur === "uc"; })[0], on = ilk && x.adimlar[ilk.no - 2];
    temizle();
    if (on && on.tur === "dur" && on.kablo === ilk.kablo && L.kart.durBos(L.kablo[on.kablo])) {
      sayac += 2;
      var son = L.sayaclar["tahta-son"](x.kimlik), sh = /<p class="th-son-eksik">[\s\S]*?href="#tahta\/[^/]+\/(\d+)"/.exec(son);
      if (!sh || +sh[1] !== on.no) hata(x.kimlik + ": ilk uç adımının (" + ilk.no + ") önünde doğrulanmamış DUR (adım " + on.no + ") varken 'İlk eksik' DUR'a gitmiyor: " + (sh ? sh[1] : "-"));
      depo[ilk.uclar[0].anahtar] = true;   // devam bağı yalnız en az bir uç takılıyken
      var gh = /<p class="th-basla">[\s\S]*?href="#tahta\/[^/]+\/(\d+)"/.exec(L.sayfalar.tahta(x.kimlik).html);
      var ik = x.adimlar.filter(function (a) { return a.tur === "uc" && !a.uclar.every(function (u) { return depo[u.anahtar]; }); })[0], on2 = ik && x.adimlar[ik.no - 2];
      var bekl = on2 && on2.tur === "dur" && on2.kablo === ik.kablo && L.kart.durBos(L.kablo[on2.kablo]) ? on2.no : ik && ik.no;
      if (!gh || +gh[1] !== bekl) hata(x.kimlik + ": 'Kaldığın yerden devam' adım " + bekl + " değil: " + (gh ? gh[1] : "-"));
      temizle();
    }
    var xm = (x.metinler && (x.metinler.gorunen || x.metinler)) || {};   // bölgenin giriş ve kat adı sözleri (tek parçanın notu değil: akü notu)
    var temsili = Object.keys(xm).some(function (k) { return (k === "giris" || /^kat_/.test(k)) && /yer temsilî/.test(xm[k]); });
    x.adimlar.forEach(function (a) {
      if (a.tur === "kapi") {
        sayac += 2;
        var kt = 0; x.adimlar.forEach(function (y) { if (y.tur === "uc" && y.asama === a.asama) kt += y.uclar.length; });
        temizle();
        var h0 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(L.sayfalar.tahta(x.kimlik + "/" + a.no).html) || [])[1] || "";
        if (kt && /bitti\./.test(h0)) hata(x.kimlik + " adım " + a.no + ": uçlar takılmamışken kapı adımı 'bitti' diyor: " + h0);
        // kapanış düzeltmesi 1: "bitmedi" başlığının altında "Şimdi kapı N ölçümlerini yap" denmez
        var p0 = (/<p class="th-kapi">([\s\S]*?)<\/p>/.exec(L.sayfalar.tahta(x.kimlik + "/" + a.no).html) || [])[1] || "";
        if (kt && /Şimdi kapı/.test(p0)) hata(x.kimlik + " adım " + a.no + ": uçlar takılmamışken kapı adımı 'Şimdi kapı … ölçümlerini yap' diyor");
        isaretle(function () { return true; });
        var h1 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(L.sayfalar.tahta(x.kimlik + "/" + a.no).html) || [])[1] || "";
        if (!/bitti\./.test(h1) || /bitmedi/.test(h1)) hata(x.kimlik + " adım " + a.no + ": bütün uçlar takılıyken kapı adımı 'bitti' demiyor: " + h1);
        temizle();
      }
      if (a.tur === "uc" && a === x.adimlar.filter(function (y) { return y.tur === "uc"; })[0]) {
        sayac++;
        var tn = (/<p class="th-not">([\s\S]*?)<\/p>/.exec(L.sayfalar.tahta(x.kimlik + "/" + a.no).html) || [])[1] || "";
        if (temsili && /yer doğru/.test(tn)) hata(x.kimlik + ": yeri temsilî çizilen bölgede çerçeve notu 'yer doğru' diyor");
        if (!/Ölçekli değil/.test(tn)) hata(x.kimlik + ": çerçeve notunda ölçek sözü yok");
      }
    });
  });
  L.M.kablolar.forEach(function (k) {
    k.damarlar.forEach(function (d) {
      ["a", "b"].forEach(function (y) {
        var isi = d.uclar[y].uc_isi || {}, yp = isi.yapilis || {};
        if (isi.tur !== "hazir-fis" || yp.kaynak !== "kablolar.json sonlandirma") return;
        sayac++;
        if (/lehim/i.test(yp.gorunen || yp.metin || "")) hata(d.etiket + " " + y + ": hazır fişli uçta yapılış lehim seçeneği söylüyor: " + (yp.gorunen || yp.metin));
      });
    });
  });
  L.M.asamalar.forEach(function (A) {
    var dk = L.asamaDurKutusu(A);
    L.bostaUclar().forEach(function (x) {
      var k = L.kablo[x.kablo];
      if (x.takilacagi_asama !== A.no || !k || !k.kart_ek || !(k.kart_ek.dur || []).length) return;
      sayac++;
      if (dk.indexOf('href="' + L.href.kablo(x.kablo)) < 0) hata("aşama " + A.no + ": ucu bu aşamada takılan " + x.kablo + " kablosunun DUR maddesi aşamanın DUR kutusunda yok");
    });
    // B4: kartın DUR maddesi aşamanın DUR kutusunda metniyle yoksa üretici bunu uyarmış olmalı. Aşama notundaki DUR'a katılan madde (not, maddenin
    // temsilcisi) bunun dışında: notla benzerlik 64-sira.js kuralıyla (kök kümesi; kablo kimliğini anan notta eşik 3, yoksa 4) burada ayrıca sayılır.
    function kok(s) { var r = {}; String(s || "").split(/\s+/).map(L.sade).forEach(function (w) { if (w.length >= 4 && !/^\d+$/.test(w)) r[w.slice(0, 4)] = 1; }); return r; }
    function benz(k1, k2, es) { var o = 0; Object.keys(k1).forEach(function (w) { if (k2[w]) o++; }); return o >= es && o >= 0.4 * Math.min(Object.keys(k1).length, Object.keys(k2).length); }
    function dm(s) { s = String(s || "").replace(/^DUR:?\s*/, ""); return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
    var notlar = ((A.gorunen || {}).adim_notlari || A.adim_notlari || []).filter(function (n) { return /^DUR\b/.test(n); });
    var kl = A.kablolar.map(function (x) { return x.kimlik; });
    L.bostaUclar().forEach(function (x) { if (x.takilacagi_asama === A.no && kl.indexOf(x.kablo) < 0) kl.push(x.kablo); });
    var uy = (L.M.meta.uyarilar || []).join("\n");
    kl.forEach(function (kid) {
      var k = L.kablo[kid]; if (!k || !k.kart_ek || !k.kart_ek.dur) return;
      k.kart_ek.dur.forEach(function (d) {
        var t = dm(L.gor(d, "metin")), kk = kok(t); if (!t) return;
        sayac++;
        if (dk.indexOf(L.metinS(t)) >= 0) return;
        if (notlar.some(function (n) { return L.sade(dm(n)).slice(0, 48) === L.sade(t).slice(0, 48) || benz(kk, kok(dm(n)), new RegExp("\\b" + kid + "\\b").test(n) ? 3 : 4); })) return;
        if (uy.indexOf("aşama " + A.no + " sayfası: " + kid + " kartının DUR maddesi") < 0) hata("aşama " + A.no + ": " + kid + " kartının DUR maddesi sayfada yok ve üretici uyarmadı: " + t.slice(0, 80));
      });
    });
  });
  temizle();
})();

/* 13c) Kapı 13: servo fişleri (motor kapanışı m1 A2). Aşama notu servo fişlerini çıkık istiyorsa fişleri çıkarma eylemi kapının başında, enerji
   verilmeden önce (ilk ölçümden ve ilk "enerji ver" adımından önce); "enerjiyi kes, … servolarını tak, … yükte ölç" sözü yükte ölçümünün hemen önünde,
   kayıttaki gibi. Kart ekinin S01–S10 notu kapı 13'te nerede yazdığını söyler. Enerji varken fiş takmaya / çıkarmaya iten cümle yok. */
(function () {
  L.M.kapilar.forEach(function (g) {
    var A = L.asama[g.asama_no], N = (A && (A.gorunen || {}).adim_notlari) || (A && A.adim_notlari) || [];
    var cik = N.some(function (n) { return /servo fişleri dağıtım kartlarından çıkık/.test(n); });
    var yuk = null; N.forEach(function (n) { var m = /enerjiyi kes,[^;.]*servolarını tak[^;.]*yükte ölç/.exec(n); if (m && !yuk) yuk = m[0]; });
    if (!cik && !yuk) return;
    var h = L.kapiKart(g, {baski: true}), ilkOlc = h.indexOf("data-olc="), yo = g.olcumler.filter(function (o) { return /yükte/.test(L.gor(o, "ne")); })[0];
    sayac += 3;
    if (cik) {
      var fi = h.search(/servo uzatmalarının fişlerini dağıtım kartlarından çıkar/);
      if (fi < 0 || fi > ilkOlc) hata("kapı " + g.no + ": servo fişlerini çıkarma eylemi kapının başında, ilk ölçümden önce yok");
      else if (!/enerji yokken/.test(h.slice(Math.max(0, fi - 200), fi + 200))) hata("kapı " + g.no + ": fiş çıkarma eylemi 'enerji yokken' demiyor");
    }
    if (yuk && yo) {
      var yi = h.indexOf('data-olc="' + yo.id + '"'), on = h.lastIndexOf("olc-on-not", yi), cumle = L.e(yuk.charAt(0).toLocaleUpperCase("tr") + yuk.slice(1));
      if (on < 0 || h.slice(on, yi).indexOf(cumle) < 0 || /data-olc="/.test(h.slice(on, yi))) hata("kapı " + g.no + ": '" + yuk + "' sözü yükte ölçümünün (" + yo.id + ") hemen önünde yok");
    }
    var duz = h.replace(/<[^>]+>/g, " ");
    if (/enerji(?:li)?\s+(?:var|verili)(?:ken)?[^.]*fiş[^.]*(?:tak|çıkar)(?![^.]*(?:ma|me)\b)/i.test(duz)) hata("kapı " + g.no + ": enerji varken fiş takmaya / çıkarmaya iten cümle");
  });
  sayac++;
  ["S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09", "S10"].forEach(function (kid) {
    var k = L.kablo[kid]; if (!k) return;
    var t = JSON.stringify((k.kart_ek || {}).uyarilar || []);
    if (/kapı 13'te yazar/.test(t) && !/kapı 13'te, servo hattı yükte ölçümünün önünde yazar/.test(t)) hata(kid + ": kart ekinin kapı 13 göndermesi yeri söylemiyor (servo hattı yükte ölçümünün önü)");
    if (/fişini çıkar/.test(t) && !/enerji yokken[^"]*fişini çıkar/.test(t)) hata(kid + ": kart ekindeki fiş çıkarma 'enerji yokken' demiyor");
  });
})();

/* 13e) Kapanış düzeltmesi 1 (doğrulama 1, önemli 2): aküden enerjili sonraki kapının (kapı 11, 13) enerji kutusu kapının aşamasından önceki bütün
   aşamaların uçlarını da sayar (akü pabucu dahil). Doğrulamada kapı 13 kol sağ 0 / 12 iken "Hepsi tamam" diyordu. Kapanış düzeltmesi 2: kapının kendi
   aşamasının kapıdan önce takılan uçları da sayılır (AU3, hub uçları); kapıdan sonra takılanlar (kayıttan kapiSonraS: göğüs ekranı) sayılmaz: "küme tam"
   durumunda onlar işaretsizken kutu "Hepsi tamam" der. Akü pabucu eksikken kutunun ilk eksik bağı akü adımını değil durağı / ölçümü söyler ("Önce …").
   Durumlar (kapı başına): küme tam ve önceki kapılar işaretli; kümenin bir bölgesi eksik (bölge bölge); akü pabucu eksik; önceki bir kapı
   eksik. Beklenen bu sınamanın kendi sayımı (kumeS). Kapı sayfasında kutu ve perde, kutudaki eksik sayısı ve bölge satırı, şeritte kapı bağı yok,
   "Sıradaki iş" de eksik varken enerjili adıma götürmez. */
(function () {
  var K = L.M.kapilar, son = Math.max.apply(null, L.M.asamalar.map(function (A) { return A.no; })) + 1, say = 0;
  function bag(s) { var r = [], re = /href="([^"]+)"/g, m; while ((m = re.exec(s || ""))) r.push(m[1]); return r; }
  K.forEach(function (g) {
    if (!g.enerji_var || g.no <= IE.kapi_no) return;
    var km = kumeS(g.no), kume = Object.keys(U).filter(function (k) { return km(U[k], k); }), onceki = K.filter(function (x) { return x.no < g.no; });
    var bol = {}; kume.forEach(function (k) { (bol[U[k].bolge] = bol[U[k].bolge] || []).push(k); });
    var D = [{ad: "küme tam, önceki kapılar işaretli", eksik: [], kapi: null}];
    Object.keys(bol).forEach(function (bk) { D.push({ad: bk + " uçları eksik", eksik: bol[bk], kapi: null, bolge: bk}); });
    D.push({ad: "akü pabucu eksik", eksik: IE.sonra.slice(), kapi: null});
    D.push({ad: "kapı " + onceki[onceki.length - 1].no + " işaretsiz", eksik: [], kapi: onceki[onceki.length - 1].no});
    D.forEach(function (d) {
      temizle();
      kume.forEach(function (k) { if (d.eksik.indexOf(k) < 0) depo[k] = true; });
      onceki.forEach(function (x) { if (x.no !== d.kapi) depo["kapi:" + x.no] = true; });
      L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); });
      var yer = "kapı " + g.no + " (" + d.ad + ")", tm = enerjiTamamS(g.no), h = L.sayfalar.kapi(String(g.no)).html, kd = L.tahtaKapiDurumu(g.no);
      say += 5;
      if (tm !== (!d.eksik.length && !d.kapi)) hata(yer + ": sınamanın kendi sayımı beklenenle uyuşmuyor");
      if (!kd || kd.tamam !== tm) hata(yer + ": enerji kapısı durumu " + (kd && kd.tamam ? "tamam" : "eksik") + ", beklenen " + (tm ? "tamam" : "eksik"));
      if (kd && !tm && kd.eksik !== d.eksik.length) hata(yer + ": kutudaki eksik uç sayısı " + kd.eksik + ", beklenen " + d.eksik.length);
      var kutu = h.slice(h.indexOf("data-ek-kutu"), h.indexOf("</ul>", h.indexOf("data-ek-kutu")));
      if (!tm && /Hepsi tamam/.test(kutu)) hata(yer + ": eksik varken kutu 'Hepsi tamam' diyor");
      if (tm && !/Hepsi tamam/.test(kutu)) hata(yer + ": eksik yokken kutu 'Hepsi tamam' demiyor");
      if (d.bolge) {
        var bx = L.M.tahta.bolgeler.filter(function (x) { return x.kimlik === d.bolge; })[0];
        if (!bx || kutu.indexOf('<li class="eksik"><span class="ek-ad">' + L.e(bx.gorunen.ad) + "</span>") < 0) hata(yer + ": kutuda eksik bölgenin satırı yok");
      }
      if (/akü pabucu/.test(d.ad)) {   // kapanış düzeltmesi 2 (küçük): bağ akü adımına gitmiyorsa (durak / ölçüm adımı) yazısı "adım 82 · G01.1 A" değil, gidilen yeri söyler
        [false, true].forEach(function (olcBos) {
          if (olcBos) L.kapi[IE.kapi_no].olcumler.forEach(function (o) { delete depo["ko:" + o.id]; delete depo["kv:" + o.id]; });
          var hh = L.sayfalar.kapi(String(g.no)).html, ku = hh.slice(hh.indexOf("data-ek-kutu"), hh.indexOf("</ul>", hh.indexOf("data-ek-kutu"))), re = /href="#tahta\/([^/"]+)\/(\d+)">([^<]*)</g, m;
          while ((m = re.exec(ku))) {
            var ad = L.M.tahta.bolgeler.filter(function (x) { return x.kimlik === m[1]; })[0], st = ad && ad.adimlar[+m[2] - 1];
            var akuAd = !!(st && st.tur === "uc" && st.uclar.some(function (u) { return IE.sonra.indexOf(u.anahtar) >= 0; }));
            say++;
            if (!akuAd && IE.sonra.some(function (an) { return m[3].indexOf(U[an].damar + " ") >= 0; })) hata(yer + (olcBos ? ", ölçüm boş" : "") + ": ilk eksik bağı " + m[1] + "/" + m[2] + "'ye gidiyor ama yazısı akü ucunu söylüyor: " + m[3]);
          }
        });
        L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); });
      }
      var perde = h.indexOf('<div class="ek-perde-ic" hidden>'), olc = h.indexOf("data-olc=");
      if (!tm && (perde < 0 || olc < perde)) hata(yer + ": eksik varken ölçümler perdenin arkasında değil");
      if (tm && perde >= 0) hata(yer + ": eksik yokken ölçümler perdenin arkasında");
      if (!tm) {
        for (var A = g.asama_no + 1; A <= son; A++) {
          say++;
          bag(L.kapiSeridi(A)).forEach(function (hr) {
            var m = /^#kapi\/(\d+)$/.exec(hr);
            if (m && +m[1] === g.no) hata(yer + ": aşama " + A + " kapı şeridi eksik varken kapı " + g.no + " bağı veriyor");
          });
        }
        var sr = L.sayaclar["tahta-siradaki"]("");
        bag(sr).forEach(function (hr) { if (hr === "#kapi/" + g.no) hata(yer + ": 'Sıradaki iş' eksik varken kapı " + g.no + " bağı veriyor"); });
      }
    });
  });
  if (!say) hata("13e: aküden enerjili sonraki kapı sınanmadı");
  sayac += say;
  temizle();
})();

/* 13f) Kapanış düzeltmesi 1 (doğrulama 1, önemli 1; doğrulama 1 veri Ö1): hazır tahtadaki kapı ölçüm adımı (taban güç paneli 82, 83) enerji kapısı eksikken
   kapı sayfasındaki gibi kutu ve onaylı perdeyle açılır: bu adıma durağı atlayan bağlarla da gelinir (etek 14 / 15 ölçüm adımı bağı, arama, geçmiş).
   Bütün hazır adım sayfalarındaki bağlar taranır: ölçüm adımına giden her bağın hedefi eksik varken perdeli. Durakta (enerji kapısı adımı) ölçüm
   adımı bağı eksik kutusundan sonra. Durumlar: uçlar boş; akü öncesi uçlar tam ve kapılar boş; bir bölge eksik; hepsi tam. */
(function () {
  var olc = {}, say = 0;
  L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") olc[x.kimlik + "/" + a.no] = {b: x, a: a}; }); });
  var bk = null; Object.keys(U).some(function (k) { if (kumede(U[k], k)) { bk = U[k].bolge; return true; } return false; });
  var D = [{ad: "uçlar boş", f: function () { return false; }, k: false},
    {ad: "akü öncesi uçlar tam, kapılar boş", f: kumede, k: false},
    {ad: bk + " eksik, kapılar tam", f: function (v, k) { return kumede(v, k) && v.bolge !== bk; }, k: true},
    {ad: "akü öncesi uçlar ve kapılar tam", f: kumede, k: true}];
  D.forEach(function (d) {
    temizle(); isaretle(d.f);
    if (d.k) IE.kapilar.forEach(function (no) { depo["kapi:" + no] = true; });
    var tm = enerjiTamamS(IE.kapi_no);
    Object.keys(olc).forEach(function (key) {
      var g = L.kapi[olc[key].a.kapi_no]; if (!g || !g.enerji_var) return;
      var h = L.sayfalar.tahta(key).html, yer = key + " (" + d.ad + ")", perde = h.indexOf('<div class="ek-perde-ic" hidden>'), o = h.indexOf("data-olc="), kt = h.indexOf("data-ek-kutu");
      say++;
      var tmg = enerjiTamamS(g.no);
      if (!tmg && (perde < 0 || o < perde || !/data-ek-gec="/.test(h))) hata(yer + ": enerji kapısı eksikken ölçüm adımı onaylı perdesiz açılıyor");
      if (!tmg && (kt < 0 || kt > perde)) hata(yer + ": enerji kapısı eksikken ölçüm adımında kutu perdeden önce yok");
      if (tmg && perde >= 0) hata(yer + ": enerji kapısı tamamken ölçüm adımı perdeli");
    });
    if (tm) return;
    L.M.tahta.bolgeler.forEach(function (x) {
      if (!x.hazir) return;
      x.adimlar.forEach(function (a) {
        var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html, re = /href="#tahta\/([^/"]+)\/(\d+)"/g, m, ilkB = -1;
        while ((m = re.exec(h))) {
          var key = m[1] + "/" + m[2]; if (!olc[key] || key === x.kimlik + "/" + a.no) continue;
          say++;
          if (ilkB < 0) ilkB = m.index;
          var hh = L.sayfalar.tahta(key).html;
          if (hh.indexOf('<div class="ek-perde-ic" hidden>') < 0) hata(x.kimlik + " adım " + a.no + " (" + d.ad + "): bağ enerji kapısı eksikken perdesiz ölçüm adımına (" + key + ")");
        }
        if (a.enerji_kapisi && ilkB >= 0) {
          var dk = h.indexOf('data-say="tahta-durak"');
          if (dk < 0 || dk > ilkB) hata(x.kimlik + " adım " + a.no + " (" + d.ad + "): durakta ölçüm adımı bağı enerji kapısı kutusundan önce");
        }
      });
    });
  });
  if (!say) hata("13f: ölçüm adımı sınanmadı");
  sayac += say;
  temizle();
})();

/* 13g) Kapanış düzeltmesi 1 (küçükler): öbür uçta birden çok geçit sırayla yazılıyorsa sıra rehberin çıkarımıdır: öneri damgası (kutuda ve satırda).
   BENIOKU hazır bölgeleri tek bölge diye anmaz. */
(function () {
  var dm = L.isaret("oneri");
  L.M.tahta.bolgeler.forEach(function (x) {
    if (!x.hazir) return;
    x.adimlar.forEach(function (a) {
      if (a.tur !== "uc") return;
      var cok = (a.obur || []).some(function (o) { return !o.bolgede && L.tahtaOburGecitleri(x, o).length > 1; });
      if (!cok) return;
      sayac++;
      var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html;
      var kutu = (/<div class="th-obur-kutu[^"]*">[\s\S]*?<\/div>/.exec(h) || [""])[0], sat = (/<ul class="th-obur">[\s\S]*?<\/ul>/.exec(h) || [""])[0];
      if (/ → /.test(kutu) && kutu.indexOf(dm) < 0) hata(x.kimlik + " adım " + a.no + ": öbür uç kutusunda geçit sırası öneri damgasız");
      if (/ → /.test(sat) && sat.indexOf(dm) < 0) hata(x.kimlik + " adım " + a.no + ": öbür uç satırında geçit sırası öneri damgasız");
    });
  });
  var bn = ""; try { bn = fs.readFileSync(path.join(KOK, "BENIOKU.md"), "utf8"); } catch (x) { hata("BENIOKU.md okunamadı"); }
  sayac++;
  if (L.M.tahta.bolgeler.filter(function (x) { return x.hazir; }).length > 1 && /yalnız taban/.test(bn)) hata("BENIOKU: birden çok hazır bölge varken 'yalnız taban' diyor");
})();

/* 13h) Kapanış düzeltmesi 2 (doğrulama 2, Ö1; doğrulama 2 veri Ö1): aküden enerjili sonraki kapıda kapı ölçümünden SONRA takılan uçlar (kayıttan, kapiSonraS).
   "Sıradaki iş" ve kutudaki "ilk eksik" bu uçlara kapı geçmeden göndermez; önce kapının kendi aşamasının kapıdan önceki uçları (AU3), sonra kapı. Durumlar:
   A) kapı öncesi küme ve önceki kapılar tam, kapı işaretsiz, sonraki uçlar boş: Sıradaki kapıya (kapı sayfası ya da o kapının ölçüm adımı), uca değil; kutu
      "Hepsi tamam" ve kapıdan sonraki parçayı "sayılmaz" diye anar. B) A + kendi aşamanın kapıdan önceki bir ucu boş: Sıradaki o uca (kart ya da adım).
   C) A + önceki kapı işaretsiz: Sıradaki ne bu kapıya ne sonraki uca. D) A + kapı işaretli: Sıradaki sonraki uçlardan birine. E) sonraki kapı (13) kutusu:
   yalnız bu uçlar eksik ve kapı işaretsizken kutunun ilk eksik bağı uca değil. Motorun kapi_sonra listesi kayıttan çıkan listeyle aynı. */
(function () {
  var K = L.M.kapilar, say = 0, KS = L.M.tahta.kapi_sonra || {};
  function baglar(s) { var r = [], re = /href="([^"]+)"/g, m; while ((m = re.exec(s || ""))) r.push(m[1]); return r; }
  function ucBagi(hr, l) {   // bağ bu uçlardan birinin kartına ya da hazır tahtadaki adımına mı
    return l.some(function (k) { var v = U[k]; return hr.indexOf("#kablo/" + v.kablo + "/") === 0 || hr === "#kablo/" + v.kablo || (v.hazir && v.adim && hr === "#tahta/" + v.bolge + "/" + v.adim); });
  }
  function kapiBagi(hr, no) {
    return hr === "#kapi/" + no || L.M.tahta.bolgeler.some(function (x) { return x.hazir && x.adimlar.some(function (a) { return a.tur === "olcum" && a.kapi_no === no && hr === "#tahta/" + x.kimlik + "/" + a.no; }); });
  }
  function olcumDolu() { L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); }); }
  K.forEach(function (g) {
    if (!g.enerji_var || g.no <= IE.kapi_no) return;
    var ks = kapiSonraS(g.no), mk = ((KS[String(g.no)] || {}).sonra || []).slice().sort();
    say++;
    if (JSON.stringify(ks) !== JSON.stringify(mk)) hata("kapı " + g.no + ": motorun kapıdan sonraki uç listesi " + JSON.stringify(mk) + ", kayıttan " + JSON.stringify(ks));
    if (!ks.length) return;
    var km = kumeS(g.no), onceki = K.filter(function (x) { return x.no < g.no; }), kendiOnce = Object.keys(U).filter(function (k) { return U[k].asama === g.asama_no && km(U[k], k) && !U[k].karar; });
    function kur(eksik, kapiYok, kapiVar) {
      temizle();
      Object.keys(U).forEach(function (k) { if (km(U[k], k) && eksik.indexOf(k) < 0) depo[k] = true; });
      onceki.forEach(function (x) { if (x.no !== kapiYok) depo["kapi:" + x.no] = true; });
      if (kapiVar) depo["kapi:" + g.no] = true;
      olcumDolu();
    }
    var yer = "kapı " + g.no, sr, bl;
    // A
    kur([], null, false); sr = L.sayaclar["tahta-siradaki"](""); bl = baglar(sr); say += 3;
    if (!bl.length || !kapiBagi(bl[0], g.no)) hata(yer + " (A: kapı öncesi tam, kapı işaretsiz): 'Sıradaki iş' kapıya göndermiyor: " + sr.replace(/<[^>]+>/g, ""));
    if (bl.some(function (hr) { return ucBagi(hr, ks); })) hata(yer + " (A): 'Sıradaki iş' kapıdan sonra takılan uca gönderiyor: " + bl.join(" "));
    var h = L.sayfalar.kapi(String(g.no)).html, kutu = h.slice(h.indexOf("data-ek-kutu"), h.indexOf("</ul>", h.indexOf("data-ek-kutu")));
    if (!/Hepsi tamam/.test(kutu)) hata(yer + " (A): kutu 'Hepsi tamam' demiyor");
    if (!/sayılmaz/.test(kutu) || ks.some(function (k) { return kutu.indexOf(L.e(L.parcaAd(U[k].parca))) < 0; })) hata(yer + " (A): kutu kapıdan sonra takılan parçayı 'sayılmaz' diye anmıyor");
    // B
    if (kendiOnce.length) {
      kur([kendiOnce[0]], null, false); sr = L.sayaclar["tahta-siradaki"](""); bl = baglar(sr); say += 2;
      if (!bl.length || !ucBagi(bl[0], kendiOnce)) hata(yer + " (B: kendi aşamanın kapıdan önceki ucu boş): 'Sıradaki iş' o uca değil: " + sr.replace(/<[^>]+>/g, ""));
      var kd = L.tahtaKapiDurumu(g.no);
      if (!kd || kd.tamam || kd.eksik !== 1) hata(yer + " (B): kutu kendi aşamanın kapıdan önceki ucunu saymıyor (" + (kd && kd.eksik) + ")");
    } else hata(yer + ": kendi aşamada kapıdan önce takılan uç yok (kayıtta AU3 var)");
    // C
    kur([], onceki[onceki.length - 1].no, false); sr = L.sayaclar["tahta-siradaki"](""); bl = baglar(sr); say += 2;
    if (bl.some(function (hr) { return hr === "#kapi/" + g.no || ucBagi(hr, ks); })) hata(yer + " (C: önceki kapı işaretsiz): 'Sıradaki iş' kapıya ya da kapıdan sonraki uca gönderiyor: " + bl.join(" "));
    if (!bl.length) hata(yer + " (C): 'Sıradaki iş' bağı yok");
    // D
    kur([], null, true); sr = L.sayaclar["tahta-siradaki"](""); bl = baglar(sr); say++;
    if (!bl.length || !ucBagi(bl[0], ks)) hata(yer + " (D: kapı işaretli): 'Sıradaki iş' kapıdan sonra takılan uca değil: " + sr.replace(/<[^>]+>/g, ""));
    // E: sonraki enerjili kapının kutusu
    K.forEach(function (g2) {
      if (!g2.enerji_var || g2.no <= g.no) return;
      var km2 = kumeS(g2.no), on2 = K.filter(function (x) { return x.no < g2.no; });
      temizle();
      Object.keys(U).forEach(function (k) { if (km2(U[k], k) && ks.indexOf(k) < 0) depo[k] = true; });
      on2.forEach(function (x) { if (x.no !== g.no) depo["kapi:" + x.no] = true; });
      olcumDolu();
      var h2 = L.sayfalar.kapi(String(g2.no)).html, k2 = h2.slice(h2.indexOf("data-ek-kutu"), h2.indexOf("</ul>", h2.indexOf("data-ek-kutu")));
      say++;
      if (baglar(k2).some(function (hr) { return ucBagi(hr, ks); })) hata("kapı " + g2.no + " (E: yalnız kapı " + g.no + " sonrası uçlar eksik, kapı " + g.no + " işaretsiz): kutunun ilk eksik bağı uca gidiyor");
    });
  });
  if (!say) hata("13h: aküden enerjili sonraki kapı sınanmadı");
  sayac += say;
  temizle();
})();

/* 13i) Kapanış düzeltmesi 2 (küçükler): a) "önce" adımının başlığı (bölgenin "Bu tahtanın uçları bitti") bu aşamanın önceki uçları takılı değilken çıkmaz;
   b) enerjili kapının kapı adımında uçlar bitmiş ama enerji kapısı eksikken "Şimdi kapı N" denmez; c) kapı sayfasında enerji kapısı eksikken alt çubukta
   sonraki aşama ve yazdır bağı yok. */
(function () {
  var say = 0;
  L.M.tahta.bolgeler.forEach(function (x) {
    if (!x.hazir) return;
    var MBx = {}; [L.M.tahta.metinler.gorunen || L.M.tahta.metinler, x.metinler ? (x.metinler.gorunen || x.metinler) : {}].forEach(function (m) { Object.keys(m).forEach(function (k) { MBx[k] = m[k]; }); });
    x.adimlar.forEach(function (a) {
      var onc = x.adimlar.filter(function (y) { return y.tur === "uc" && y.no < a.no && y.asama === a.asama; }), onl = [];
      onc.forEach(function (y) { y.uclar.forEach(function (u) { onl.push(u.anahtar); }); });
      if (a.tur === "once" && onl.length) {
        temizle(); say += 2;
        var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html, h2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(h) || [])[1] || "";
        if (h2 === L.e(MBx.once_baslik) && /bitti/.test(MBx.once_baslik)) hata(x.kimlik + " adım " + a.no + ": uçlar takılmamışken başlık '" + MBx.once_baslik + "'");
        if (h2.indexOf("bitmedi") < 0) hata(x.kimlik + " adım " + a.no + ": uçlar takılmamışken başlık kaç ucun takılı olduğunu söylemiyor: " + h2);
        onl.forEach(function (k) { depo[k] = true; });
        h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html; h2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(h) || [])[1] || "";
        if (h2 !== L.e(MBx.once_baslik)) hata(x.kimlik + " adım " + a.no + ": uçlar takılıyken başlık bölgenin başlığı değil: " + h2);
      }
      var g = a.tur === "kapi" ? L.kapi[a.kapi_no] : null;
      if (g && g.enerji_var) {
        temizle(); x.adimlar.forEach(function (y) { if (y.tur === "uc" && y.asama === a.asama) y.uclar.forEach(function (u) { depo[u.anahtar] = true; }); });
        var ed = L.tahtaKapiDurumu(g.no);
        if (ed && !ed.tamam) {
          say++;
          var hk = L.sayfalar.tahta(x.kimlik + "/" + a.no).html, p = (/<p class="th-kapi">[\s\S]*?<\/p>/.exec(hk) || [""])[0];
          if (/Şimdi kapı/.test(p)) hata(x.kimlik + " adım " + a.no + ": enerji kapısı eksikken 'Şimdi kapı " + g.no + "' diyor");
          if (p.indexOf("Enerji kapısı") < 0) hata(x.kimlik + " adım " + a.no + ": enerji kapısı eksikken kapı adımında eksik sayısı yok");
        }
      }
    });
  });
  temizle();
  L.M.kapilar.forEach(function (g) {
    if (!g.enerji_var || !L.tahtaKapiDurumu(g.no)) return;
    var r = L.sayfalar.kapi(String(g.no)), snr = L.asama[g.asama_no + 1];
    say++;
    if (r.html.indexOf("#yazdir/kapi/" + g.no) >= 0) hata("kapı " + g.no + ": enerji kapısı eksikken yazdır bağı açıkta");
    if (snr && (r.altCubuk || "").indexOf(L.href.asama(snr.no)) >= 0) hata("kapı " + g.no + ": enerji kapısı eksikken alt çubukta 'Aşama " + snr.no + " ▶'");
  });
  sayac += say;
  temizle();
})();

/* 13k) K3 (üçlü bölge düzeltmesi 1, doğrulama kritik 1): kol servo uçları S02, S04, S06, S08'de kayıt uç türü "konnektör", aşama 12 notu
   "lehimle eklenir". Kararlar K3: bu dört kablonun kart ekinde kayıt sınıfı DUR maddesi vardır, madde aşama 12 notunu aynen anar ve kablonun
   servo (B) ucu hangi hazır tahtadaysa orada o kablonun ilk uç adımının hemen önünde aynı kablonun DUR adımı durur. Sol kolda S06 / S08'in
   maddesi kart ekinde yoktu; öbür sınamalar DUR'u kart ekinden aldığı için eksikliği görmüyordu. Liste kararın kendisidir (kayıttan türetilmez). */
(function () {
  var A12 = (L.M.asamalar.filter(function (A) { return A.no === 12; })[0] || {}).sira_gerekcesi || "";
  ["S02", "S04", "S06", "S08"].forEach(function (kid) {
    var k = L.kablo[kid];
    sayac++;
    if (!k) { hata("K3: " + kid + " kablosu modelde yok"); return; }
    var dm = ((k.kart_ek || {}).dur || []).filter(function (x) { return x && x.sinif === "kayit" && /aşama 12 notu "([^"]+)"/.test(x.metin || ""); });
    if (!dm.length) hata("K3: " + kid + " kart ekinde aşama 12 notunu anan kayıt DUR maddesi yok");
    dm.forEach(function (x) {
      var alinti = /aşama 12 notu "([^"]+)"/.exec(x.metin)[1];
      if (A12.indexOf(alinti) < 0) hata("K3: " + kid + " DUR maddesindeki aşama 12 notu kayıttakiyle aynı değil: " + alinti);
    });
    HAZIR.forEach(function (x) {
      var ua = x.adimlar.filter(function (a) { return a.tur === "uc" && a.kablo === kid && a.uclar.some(function (u) { return u.yan === "b"; }); });
      if (!ua.length) return;
      sayac++;
      var on = x.adimlar[ua[0].no - 2];
      if (!on || on.tur !== "dur" || on.kablo !== kid) hata(x.kimlik + ": K3 " + kid + " servo ucunun ilk adımı (" + ua[0].no + ") önünde aynı kablonun DUR adımı yok");
    });
  });
})();

/* 13l) Karar etiketi uç düzeyinde (üçlü bölge düzeltmesi 1, doğrulama önemli 1; motor isteği M2). Kayıtta karar bir uca aitse (R5, ör. U05
   dokunmatik ucu) tahtadaki telin "karar bekliyor: bağlama" etiketi yalnız o uç bu tahtadaysa çizilir; damar düzeyi kararda iki uç da bekler.
   Gövde tahtasında hub ucu "Fişi buraya tak" derken telin üstünde "bağlama" yazıyordu. Sınama: tel bayrağı kayıttaki uç kararıyla aynı; şimdi
   takılan (tak) uç adımının çiziminde karar yazısı yok; karar bekleyen uç adımının çiziminde var. */
(function () {
  HAZIR.forEach(function (x) {
    x.teller.forEach(function (t) {
      var k = L.kablo[t.kablo], d = k && k.damarlar.filter(function (dd) { return dd.etiket === t.damar; })[0];
      sayac++;
      if (!d) { hata(x.kimlik + ": tel " + t.kimlik + " kayıtta yok"); return; }
      var bek = !!(d.karar_bekliyor && d.karar_bekliyor.deger) && t.uclar.some(function (u) { return u.bolgede && d.uclar[u.yan] && d.uclar[u.yan].karar_bekliyor; });
      if (!!t.karar !== bek) hata(x.kimlik + ": tel " + t.kimlik + " karar etiketi " + !!t.karar + ", kayıttaki uç kararına göre " + bek);
    });
    x.adimlar.forEach(function (a) {
      if (a.tur !== "uc") return;
      var plan = L.tahtaPlan(x, a, 382, 400, "", null, false), var_ = false;
      plan.paneller.forEach(function (p) {
        var so = L.tahtaPanelSecenek(p); so.adim = a; so.gorunum = p.gorunum; so.durum = function () { return "takili"; }; so.ok = [];
        if (/th-karar-yazi/.test(L.ciz.tahta(x, so))) var_ = true;
      });
      sayac++;
      if (a.tak && var_) hata(x.kimlik + " adım " + a.no + ": şimdi takılan uçta telin üstünde 'karar bekliyor: bağlama' yazıyor");
      if (a.karar && !var_) hata(x.kimlik + " adım " + a.no + ": karar bekleyen uçta karar yazısı yok");
    });
  });
})();

/* 13m) Ders 4 (üçlü bölge düzeltmesi 1, doğrulama önemli; U06): hazır fişli uçta ("hazır fiş: yalnız takılır") tahtadaki uç tarifinin
   yapılış / takılış / nasıl satırları lehim ya da jumper seçeneği söylemez. U06'nın hub ucunda genel tarif "Senin yaptığın uçta dişi-dişi
   jumper'ı ortadan kes … lehimle" diyordu (B5 yalnız kayıttaki yapılışı sınıyordu). */
(function () {
  HAZIR.forEach(function (x) {
    x.adimlar.forEach(function (a) {
      if (a.tur !== "uc") return;
      var k = L.kablo[a.kablo];
      var hazir = a.uclar.every(function (u) {
        var d = k && k.damarlar.filter(function (dd) { return dd.etiket === u.damar; })[0];
        return d && ((d.uclar[u.yan] || {}).uc_isi || {}).tur === "hazir-fis";
      });
      if (!hazir) return;
      sayac++;
      var h = a.uclar.map(function (u) { var dd = L.damar[u.damar]; return dd ? L.kart.ucYakin(k, dd.d, u.yan, {asama: a.asama}) : ""; }).join("");
      var re = /<div class="uc-yapilis[^"]*">([\s\S]*?)<\/div>/g, m;
      while ((m = re.exec(h))) {
        var t = m[1].replace(/<[^>]+>/g, " ");
        if (/lehim|jumper/i.test(t)) hata(x.kimlik + " adım " + a.no + ": hazır fişli uçta tarif lehim / jumper seçeneği söylüyor: " + t.replace(/\s+/g, " ").trim().slice(0, 120));
      }
    });
  });
})();

/* 13n) Kapı adımının "başka bölgede kalan uçlar" listesi (üçlü bölge düzeltmesi 1, doğrulama önemli; boyun kapı 9): liste yalnız bu bölgeden
   geçen kabloları (tahtadaki teller ve bölgenin demeti) sayar. Aşamanın başka bölgedeki bütün uçlarını saymıyorsa başlık kapsamı söyler
   ("kablo" sözü); "Bu aşamada başka bölgede kalan uçlar" deyip 0 / 15 sayan liste aşamanın bittiğini sanmaya iter. */
(function () {
  var MT = L.M.tahta.metinler || {}, bas = String((MT.gorunen || {}).kapi_baska || MT.kapi_baska || ""), U = L.M.tahta.uclar;
  HAZIR.forEach(function (x) {
    x.adimlar.forEach(function (a) {
      if (a.tur !== "kapi" || !(a.bolge_disi || []).length) return;
      var tum = Object.keys(U).filter(function (k) { return U[k].asama === a.asama && U[k].bolge !== x.kimlik; });
      var lis = a.bolge_disi.map(function (u) { return u.anahtar; });
      sayac++;
      if (lis.length < tum.length && !/kablo/.test(bas)) hata(x.kimlik + " adım " + a.no + ": kapı listesi aşamanın başka bölgedeki " + tum.length + " ucundan " + lis.length + " tanesini sayıyor, başlık kapsamı söylemiyor: " + bas);
      var h = L.sayfalar.tahta(x.kimlik + "/" + a.no).html;
      if (h.indexOf(L.e(bas)) < 0) hata(x.kimlik + " adım " + a.no + ": kapı listesi başlığı sayfada yok");
    });
  });
})();

/* 13o) Kapı sırası eki (kapı ölçümünden SONRA takılacak uçlar; model.tahta.kapi_sonra; göğüs kapı 11, sınama örneği sinama/gogus-ornek.json).
   Y1 sıra: hazır tahtada bu uçlar varsa kapının tek bir durak kapı adımı var; ölçüm adımları ve aşamanın öbür uçları ondan önce, bu uçlar sonra.
   Y2 kapı adımı: başlık yalnız kapıdan önceki uçları sayar (karar bekleyen uç sayılmaz), kayıt alıntısı, geçmezse notu, "kapı geçti" kutusu (enerji
   kapısı eksikse perdeli), kesme tarifi (66-kapi.js tek kopya), sonraki uçlar adım bağlarıyla. Y3 alt çubuk: gizli ▶ yok, uyarı satırı var,
   "Sıradaki" kapı geçmeden ayrı onay (L.tahtaDurakGec). Y4 R9: bu uç kapı geçmeden işaretlenirken tahtada ve kartta iki ayrı onay; kapı geçince
   uyarı yok. Y5 ters durak: uç takılı, kapı geçmemiş → ölçüm ve kapı adımında uyarı. Y6 sözler: "alt adım 1 ve 2" yalnız ilk enerji kapısında,
   alt adımsız ölçümde madde no'ları, sayfada null / undefined yok. Y8 kayıt notu: sıra gerekçesinde tam bir kez, ilk ölçüm sözünden sonra,
   sonraki kabloların adlarını taşıyan tek cümle. Hazır tahtada bu uçlar yoksa Y1–Y5 sınanmaz (yalnız Y6 ve Y8). */
(function () {
  var KS = L.M.tahta.kapi_sonra || {}, MT = L.M.tahta.metinler || {}, MG2 = MT.gorunen || MT, say = 0;
  function yz(t, o) { return String(t || "").replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? String(o[k]) : m; }); }
  function duz(h) { return String(h || "").replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"); }
  function cumleler(t) { var p = String(t || "").split(/([.!?])\s+/), c = []; for (var i = 0; i < p.length; i += 2) c.push(p[i] + (p[i + 1] || "")); return c; }
  function olcumDoluO() { L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); }); }
  function kapiOnce(no) { temizle(); isaretle(kumeS(no)); L.M.kapilar.forEach(function (g) { if (g.no < no) depo["kapi:" + g.no] = true; }); olcumDoluO(); }
  var UYO = [], eskiU = L.uyariGoster;
  L.uyariGoster = function (yer, metin, dugmeler, tur, html) { UYO.push({metin: metin, dugmeler: dugmeler || [], tur: tur, html: !!html}); };
  try {
    Object.keys(KS).forEach(function (nos) {
      var ks = KS[nos], no = +nos, g = L.kapi[no], kn = ks.kayit_not, A = L.asama[ks.asama], sg = String((A && A.sira_gerekcesi) || "");
      var kablolar = []; ks.sonra.forEach(function (an) { var k = U[an] && U[an].kablo; if (k && kablolar.indexOf(k) < 0) kablolar.push(k); });
      // Y8
      say += 3;
      if (!kn || kn.alan !== "sira_gerekcesi" || !kn.icerir) hata("13o kapı " + no + ": kayıt notu (sira_gerekcesi) yok");
      else {
        var i0 = sg.indexOf(kn.icerir), cl = cumleler(sg).filter(function (c) { return c.indexOf(kn.icerir) >= 0; }), iol = sg.search(/ölçül/);
        if (i0 < 0 || sg.indexOf(kn.icerir, i0 + 1) >= 0 || cl.length !== 1) hata("13o kapı " + no + ": kayıt notu sıra gerekçesinde tek cümleyi seçmiyor: " + kn.icerir);
        else {
          if (kablolar.some(function (k) { return cl[0].indexOf(k) < 0; })) hata("13o kapı " + no + ": kayıt cümlesi sonraki kabloların adını taşımıyor: " + cl[0]);
          if (iol < 0 || kablolar.some(function (k) { return sg.indexOf(k, iol) < 0; })) hata("13o kapı " + no + ": sonraki kablolar ilk ölçüm sözünden sonra geçmiyor");
          var al = L.kart.durakAlinti(ks);
          if (duz(al).indexOf(cl[0]) < 0 || !/th-durak-alinti/.test(al)) hata("13o kapı " + no + ": kayıt alıntısı kaydın cümlesi değil: " + duz(al).slice(0, 160));
        }
      }
      // Y1
      HAZIR.forEach(function (x) {
        var ucAd = {}; x.adimlar.forEach(function (a) { if (a.tur === "uc") a.uclar.forEach(function (u) { ucAd[u.anahtar] = a; }); });
        var burada = ks.sonra.filter(function (an) { return ucAd[an]; });
        if (!burada.length) return;
        var kd = x.adimlar.filter(function (a) { return a.tur === "kapi" && +a.kapi_no === no; });
        say += 4;
        if (kd.length !== 1 || !kd[0].durak) { hata("13o " + x.kimlik + ": kapıdan sonra takılan uç var, kapı " + no + " durak kapı adımı " + kd.length + " tane (1 olmalı)"); return; }
        var ka = kd[0], ol = x.adimlar.filter(function (a) { return a.tur === "olcum" && +a.kapi_no === no; });
        if (JSON.stringify((ka.sonra || []).slice().sort()) !== JSON.stringify(burada.slice().sort())) hata("13o " + x.kimlik + ": kapı adımının sonraki uç listesi " + JSON.stringify(ka.sonra) + ", tahtada " + JSON.stringify(burada));
        if (JSON.stringify((ka.olcum_adimlari || []).map(function (o) { return o.no; })) !== JSON.stringify(ol.map(function (a) { return a.no; }))) hata("13o " + x.kimlik + ": kapı adımının ölçüm adımı listesi tahtadakiyle aynı değil");
        x.adimlar.forEach(function (a) {
          if (a.tur === "olcum" && +a.kapi_no === no && a.no > ka.no) hata("13o " + x.kimlik + ": ölçüm adımı " + a.no + " kapı adımından (" + ka.no + ") sonra");
          if (a.tur !== "uc" || a.asama !== ka.asama) return;
          var sonraMi = a.uclar.some(function (u) { return ks.sonra.indexOf(u.anahtar) >= 0; });
          if (sonraMi && (a.no < ka.no || ol.some(function (o) { return a.no < o.no; }))) hata("13o " + x.kimlik + ": kapıdan sonra takılacak uç adımı " + a.no + " kapı / ölçüm adımından önce");
          if (!sonraMi && !a.karar && a.no > ka.no) hata("13o " + x.kimlik + ": kapıdan önce takılacak uç adımı " + a.no + " kapı adımından (" + ka.no + ") sonra");
          if (!sonraMi && !a.karar && ol.some(function (o) { return a.no > o.no; })) hata("13o " + x.kimlik + ": kapıdan önce takılacak uç adımı " + a.no + " ölçüm adımından sonra");
        });
        // Y2
        var arg = x.kimlik + "/" + ka.no, onceT = 0;
        x.adimlar.forEach(function (a) { if (a.tur === "uc" && a.asama === ka.asama && !a.karar && a.no < ka.no) onceT += a.uclar.length; });
        temizle();
        var h = L.sayfalar.tahta(arg).html, h2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(h) || [])[1] || "";
        say += 8;
        if (h2 !== L.e(yz(MG2.kapi_once_eksik, {kapi: no, n: 0, t: onceT}))) hata("13o " + arg + ": boşken başlık kapı öncesi uçları saymıyor (" + onceT + "): " + h2);
        if (h.indexOf(L.kart.durakAlinti(ks)) < 0) hata("13o " + arg + ": kayıt alıntısı yok");
        if (L.gor(g, "gecmezse") && h.indexOf(L.kapiGecmezse(g)) < 0) hata("13o " + arg + ": kapının geçmezse notu yok");
        if (h.indexOf(L.kapiGectiKutu(g, {perde: true})) < 0 || h.indexOf('data-ek-perde="' + no + '"') < 0) hata("13o " + arg + ": enerji kapısı eksikken 'kapı geçti' kutusu perdeli değil");
        if (h.indexOf(L.kart.durakKes(ks, g)) < 0 || h.indexOf(L.kapiKesCumle(/tezg/.test(g.enerji_yeri || "") ? "tezgah" : "robot")) < 0) hata("13o " + arg + ": kesme tarifi (66-kapi.js tek kopya) yok");
        var ds = (/<p class="th-durak-sonra">([\s\S]*?)<\/p>/.exec(h) || [])[1] || "";
        if (ds.indexOf(L.e(yz(MG2.kapi_durak_sonra, {kapi: no}))) < 0 || burada.some(function (an) { return ds.indexOf('href="#tahta/' + x.kimlik + "/" + ucAd[an].no + '"') < 0; })) hata("13o " + arg + ": sonraki uçlar adım bağlarıyla yazılı değil");
        if (h.indexOf(L.kart.durakTers(ks, g)) >= 0) hata("13o " + arg + ": boşken ters durak uyarısı");
        if (/alt adım 1 ve 2|alt adım (null|undefined)|undefined|>null</.test(h)) hata("13o " + arg + ": sayfada 'alt adım 1 ve 2' ya da null / undefined");
        // önce uçlar takılı, enerji kapısı tamam, kapı işaretsiz
        kapiOnce(no); x.adimlar.forEach(function (a) { if (a.tur === "uc" && a.no < ka.no) a.uclar.forEach(function (u) { depo[u.anahtar] = true; }); });
        h = L.sayfalar.tahta(arg).html; h2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(h) || [])[1] || "";
        var pk = (/<p class="th-kapi">([\s\S]*?)<\/p>/.exec(h) || [])[1] || "";
        say += 4;
        if (!enerjiTamamS(no)) hata("13o " + arg + ": enerji kapısı sınamada tamamlanamadı");
        if (h2 !== L.e(yz(MG2.kapi_once_bitti, {kapi: no}))) hata("13o " + arg + ": kapı öncesi uçlar tamamken başlık 'öncesi tamam' değil: " + h2);
        if (pk.indexOf(L.e(yz(MG2.kapi_isaretle, {kapi: no}))) !== 0) hata("13o " + arg + ": kapı işaretsizken 'ölçümler bitince işaretle' demiyor: " + duz(pk).slice(0, 120));
        if (h.indexOf(L.kapiGectiKutu(g, {perde: false})) < 0 || h.indexOf('data-ek-perde="' + no + '"') >= 0) hata("13o " + arg + ": enerji kapısı tamamken 'kapı geçti' kutusu perdeli ya da yok");
        // Y3
        var sp = L.sayfalar.tahta(arg), alt = sp.altCubuk || "", ua = x.kimlik + "|" + ka.no;
        say += 6;
        if (/th-gizli-ok/.test(alt)) hata("13o " + arg + ": durak kapı adımında gizli ▶ var");
        if (alt.indexOf('data-say="tahta-once-uyari"') < 0) hata("13o " + arg + ": alt çubukta uyarı satırı yok");
        if (L.sayaclar["tahta-once-uyari"](ua) !== L.e(L.kart.durakEksikKisa(no))) hata("13o " + arg + ": kapı işaretsizken alt çubuk uyarısı yok: " + L.sayaclar["tahta-once-uyari"](ua));
        UYO = []; var gitti = 0, gec = L.tahtaDurakGec ? L.tahtaDurakGec(ka, {}, function () { gitti++; }) : true;
        var od = (UYO[0] && UYO[0].dugmeler || []).filter(function (d) { return d.f; })[0];
        if (gec || UYO.length !== 1 || UYO[0].metin !== L.kart.durakOnay(ks) || !od) hata("13o " + arg + ": kapı işaretsizken 'Sıradaki' ayrı onay istemiyor");
        else { od.f(); if (gitti !== 1) hata("13o " + arg + ": onaydan sonra sıradaki adıma geçilmiyor"); }
        if (L.tahtaDurakGec && !L.tahtaDurakGec(x.adimlar[0], {}, function () {})) hata("13o " + arg + ": durak olmayan adımda onay istendi");
        depo["kapi:" + no] = true; UYO = [];
        h = L.sayfalar.tahta(arg).html; pk = (/<p class="th-kapi">([\s\S]*?)<\/p>/.exec(h) || [])[1] || "";
        say += 3;
        if (L.sayaclar["tahta-once-uyari"](ua)) hata("13o " + arg + ": kapı işaretliyken alt çubuk uyarısı kalıyor");
        if (!L.tahtaDurakGec || !L.tahtaDurakGec(ka, {}, function () {}) || UYO.length) hata("13o " + arg + ": kapı işaretliyken 'Sıradaki' onay istiyor");
        if (pk.indexOf(L.e(yz(MG2.kapi_durak_gecti, {kapi: no}))) !== 0) hata("13o " + arg + ": kapı işaretliyken 'sıradaki uca geç' demiyor: " + duz(pk).slice(0, 120));
        // hepsi takılı: "bitti"
        burada.forEach(function (an) { depo[an] = true; });
        h2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(L.sayfalar.tahta(arg).html) || [])[1] || "";
        say++;
        if (h2 !== L.e(yz(MG2.kapi_bitti, {asama: ka.asama}))) hata("13o " + arg + ": bütün uçlar takılıyken başlık 'bitti' değil: " + h2);
        // Y5 ters durak
        temizle(); depo[burada[0]] = true;
        var ters = L.kart.durakTers(ks, g);
        say += 2 + ol.length;
        if (L.sayfalar.tahta(arg).html.indexOf(ters) < 0) hata("13o " + arg + ": uç takılı, kapı geçmemişken kapı adımında ters durak yok");
        ol.forEach(function (o) { if (L.sayfalar.tahta(x.kimlik + "/" + o.no).html.indexOf(ters) < 0) hata("13o " + x.kimlik + "/" + o.no + ": uç takılı, kapı geçmemişken ölçüm adımında ters durak yok"); });
        depo["kapi:" + no] = true;
        if (L.sayfalar.tahta(arg).html.indexOf(ters) >= 0) hata("13o " + arg + ": kapı geçmişken ters durak");
        // Y6 ölçüm adımı başlığı ve sözler
        ol.forEach(function (o) {
          var oh = L.sayfalar.tahta(x.kimlik + "/" + o.no).html, oh2 = (/<h2 class="th-h">([\s\S]*?)<\/h2>/.exec(oh) || [])[1] || "";
          say += 2;
          if (o.alt_adim == null && oh2 !== L.e(yz(MG2.olcum_baslik_madde, {kapi: no, madde: L.kart.maddeYazi(o.madde)}))) hata("13o " + x.kimlik + "/" + o.no + ": alt adımsız ölçüm başlığı madde no'larını söylemiyor: " + oh2);
          if (/alt adım (null|undefined)|undefined|>null</.test(oh)) hata("13o " + x.kimlik + "/" + o.no + ": sayfada null / undefined");
        });
        temizle();
        // Y4 R9: tahtada ve kartta, kapı geçmeden iki ayrı onay; kapı geçince uyarı yok
        burada.forEach(function (an) {
          [true, false].forEach(function (tahtada) {
            var yer = "13o R9 " + (tahtada ? "tahtada " : "kartta ") + an;
            temizle(); UYO = [];
            say += 4;
            if (akuTik(an, tahtada)) { hata(yer + ": kapı " + no + " geçmeden uyarısız takıldı"); return; }
            var u0 = UYO[0];
            if (!u0 || !u0.html || u0.metin.indexOf("KAPI " + no + " GEÇMEDİ") < 0 || u0.metin.indexOf(L.kart.durakAlinti(ks).replace(/^<p[^>]*>|<\/p>$/g, "")) < 0 || !/<a href="#(tahta|kablo|kapi)/.test(u0.metin)) {
              hata(yer + ": uyarı kapı ve kayıt alıntısını söylemiyor: " + (u0 ? duz(u0.metin).slice(0, 160) : "-")); return;
            }
            var yd = u0.dugmeler.filter(function (d) { return /Yine de/.test(d.yazi); })[0];
            if (!yd || !yd.f) { hata(yer + ": 'Yine de takıldı' yok"); return; }
            yd.f();
            if (depo[an]) hata(yer + ": tek dokunuşta işaretlendi (ayrı onay yok)");
            var ev = UYO[1] && UYO[1].dugmeler.filter(function (d) { return d.f; })[0];
            if (!ev) { hata(yer + ": ikinci onay yok"); return; }
            ev.f();
            if (!depo[an]) hata(yer + ": ikinci onaydan sonra işaretlenmedi");
          });
          // kapı geçince: kartta (bütün kartlar 'bitti') ve tahtada (kapı öncesi küme ve kapılar tam) uyarısız
          temizle(); L.M.kablolar.forEach(function (k) { depo["k:" + k.kimlik] = true; }); depo["kapi:" + no] = true; UYO = [];
          say += 2;
          if (!akuTik(an, false) || UYO.length) hata("13o R9 kartta " + an + ": kapı geçmişken uyarı verdi");
          kapiOnce(no); depo["kapi:" + no] = true; UYO = [];
          if (!akuTik(an, true) || UYO.length) hata("13o R9 tahtada " + an + ": kapı ve öncesi tamamken uyarı verdi");
          temizle();
        });
      });
    });
    // Y6 sözler (tahtadan bağımsız)
    var ie = IE.kapi_no, d1 = L.tahtaOnceOlcumYazi ? L.tahtaOnceOlcumYazi({kapi_no: ie, olcum_adimlari: []}) : "";
    say += 4;
    if (d1 !== yz(MG2.once_olcum_yok, {kapi: ie})) hata("13o: ilk enerji kapısının 'önce' sözü değişti: " + d1);
    Object.keys(KS).forEach(function (nos) {
      var d2 = L.tahtaOnceOlcumYazi ? L.tahtaOnceOlcumYazi({kapi_no: +nos, olcum_adimlari: []}) : "alt adım 1 ve 2";
      if (/alt adım 1 ve 2/.test(d2)) hata("13o kapı " + nos + ": 'önce' sözü 'alt adım 1 ve 2' diyor");
      var d3 = L.tahtaOnceOlcumYazi ? L.tahtaOnceOlcumYazi({kapi_no: +nos, olcum_adimlari: [{no: 5, alt_adim: null, madde: [1, 2, 3, 4]}]}) : "";
      if (d3.indexOf("madde 1–4") < 0 || /null|undefined/.test(d3)) hata("13o kapı " + nos + ": alt adımsız ölçüm adımı sözü madde no'larını söylemiyor: " + d3);
    });
    var d4 = L.kart.kapiAltBaglari(11, [{href: "#x", bolge: "B", no: 5, alt: null, madde: [1, 2, 3, 4]}], null);
    if (duz(d4).indexOf("adım 5 · madde 1–4") < 0 || /null|undefined/.test(d4)) hata("13o: ölçüm adımı bağı madde no'larını söylemiyor: " + duz(d4));
  } finally { L.uyariGoster = eskiU; temizle(); }
  sayac += say;
})();

/* 13p) se-duzelt-1 (kapı sırası ekinin bağımsız doğrulamasında açık kalan önemli 1–4; eski motorla düşer).
   P1 kapıdan sonra takılacak uç adımı ve /a: kapı geçmeden, uç takılı değilken özetin başında (talimattan önce) L.kart.durakOnUyari, alt çubukta
      Taktım'dan önce L.kart.durakEksikKisa; kapı geçince ya da uç takılıyken ikisi de yok. Bu tahtanın başka hiçbir uç adımında ön uyarı yok.
   P2 kapı sayfası (kapı sırası girdisi olan kapı; tahtadan bağımsız): enerji kapısı tamamken bu uçlar işaretsizse alt çubukta ve sayfada aşama N+1 bağı
      yok; kapı geçmeden "Sonraki" satırı boş; kapı geçince satırda önce kesme tarifi (L.kart.durakKes), sonra bu uçlara bağ (hazır tahtada durak kapı
      adımı, yoksa ilk ucun kablo kartı); "geçti" iletisi "sonraki aşamaya geçebilirsin" demez, aşama düğmesi vermez. Uçlar işaretliyse aşama N+1 bağı geri.
   P3 R9 ikinci onayı "kayıtta yok" demez (sıra kayıtta), "kilit değil" der.
   P4 karar bekleyen uç adımı: girişin "kaldığın yerden" bağı ve son adımın "ilk eksik"i ona gitmez, eksik listesinde yok; karar beklemeyen uçlar
      takılıyken son adım "karar beklemeyen bütün uçlar takıldı" ve karar satırı (adım bağıyla) der, "bütün uçlar takıldı" demez; "Sıradaki iş"
      karar bekleyen uç kaldığını söyler. */
(function () {
  var KS = L.M.tahta.kapi_sonra || {}, MT = L.M.tahta.metinler || {}, MG2 = MT.gorunen || MT, say = 0;
  function yz(t, o) { return String(t || "").replace(/\{(\w+)\}/g, function (m, k) { return o[k] != null ? String(o[k]) : m; }); }
  function duz(h) { return String(h || "").replace(/<[^>]+>/g, "").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&"); }
  function olcumDolu() { L.M.tahta.bolgeler.forEach(function (x) { if (x.hazir) x.adimlar.forEach(function (a) { if (a.tur === "olcum") a.olcumler.forEach(function (id) { depo["ko:" + id] = "1"; depo["kv:" + id] = true; }); }); }); }
  function kapiOnce(no) { temizle(); isaretle(kumeS(no)); L.M.kapilar.forEach(function (g) { if (g.no < no) depo["kapi:" + g.no] = true; }); olcumDolu(); }
  function ozet(h) { var i = h.indexOf('class="th-ozet'); return i < 0 ? "" : h.slice(i, h.indexOf('class="th-sol"', i)); }
  var UYO = [], eskiU = L.uyariGoster;
  L.uyariGoster = function (yer, metin, dugmeler, tur, html) { UYO.push({metin: String(metin), dugmeler: dugmeler || [], tur: tur, html: !!html}); };
  try {
    Object.keys(KS).forEach(function (nos) {
      var ks = KS[nos], no = +nos, g = L.kapi[no], snr = L.asama[g.asama_no + 1], on = L.kart.durakOnUyari ? L.kart.durakOnUyari(no) : null;
      // P1
      HAZIR.forEach(function (x) {
        x.adimlar.forEach(function (a) {
          if (a.tur !== "uc") return;
          var sonraMi = !a.karar && a.uclar.some(function (u) { return ks.sonra.indexOf(u.anahtar) >= 0; }), arg = x.kimlik + "/" + a.no, ua = x.kimlik + "|" + a.no;
          temizle(); on = L.kart.durakOnUyari ? L.kart.durakOnUyari(no) : null;
          var sp = L.sayfalar.tahta(arg), oz = ozet(sp.html), al = sp.altCubuk || "";
          say += 2;
          if (!sonraMi) { if (/th-durak-on/.test(sp.html)) hata("13p " + arg + ": kapıdan sonra takılmayan uçta kapı ön uyarısı"); return; }
          if (!on || oz.indexOf(on) < 0 || oz.indexOf(on) > oz.indexOf('class="th-cumle')) hata("13p " + arg + ": kapı " + no + " geçmeden ilk ekranda (talimattan önce) ön uyarı yok");
          if (al.indexOf('data-say="tahta-once-uyari"') < 0 || L.sayaclar["tahta-once-uyari"](ua) !== L.e(L.kart.durakEksikKisa(no))) hata("13p " + arg + ": kapı geçmeden alt çubukta Taktım'dan önce uyarı yok");
          var ya = L.sayfalar.tahta(arg + "/a");
          say += 3;
          if (!on || ozet(ya.html).indexOf(on) < 0) hata("13p " + arg + "/a: kapı geçmeden ön uyarı yok");
          kapiOnce(no); on = L.kart.durakOnUyari ? L.kart.durakOnUyari(no) : null;
          if (!on || ozet(L.sayfalar.tahta(arg).html).indexOf(on) < 0) hata("13p " + arg + ": enerji kapısı tamam, kapı işaretsizken ön uyarı yok");
          depo["kapi:" + no] = true;
          sp = L.sayfalar.tahta(arg);
          if (/th-durak-on/.test(sp.html) || L.sayaclar["tahta-once-uyari"](ua)) hata("13p " + arg + ": kapı geçince ön uyarı ya da alt çubuk uyarısı kalıyor");
          temizle(); a.uclar.forEach(function (u) { depo[u.anahtar] = true; });
          say++;
          if (/th-durak-on/.test(L.sayfalar.tahta(arg).html)) hata("13p " + arg + ": uç takılıyken ön uyarı");
        });
      });
      // P2
      var eksikSonra = ks.sonra.filter(function (an) { return !(U[an] || {}).karar; });
      function aBag(h) { return snr ? h.indexOf('href="' + L.href.asama(snr.no) + '"') >= 0 : false; }
      function satir() { return L.sayaclar["kapi-sonraki"] ? L.sayaclar["kapi-sonraki"](String(no)) : null; }
      kapiOnce(no);
      var kp = L.sayfalar.kapi(String(no)), sat = satir();
      say += 3;
      if (!enerjiTamamS(no)) hata("13p kapı " + no + ": enerji kapısı sınamada tamamlanamadı");
      if (aBag(kp.altCubuk || "") || /Sonraki: aşama/.test(kp.html)) hata("13p kapı " + no + ": uçlar işaretsiz, kapı geçmemişken aşama " + (snr && snr.no) + " bağı var");
      if (sat !== "") hata("13p kapı " + no + ": kapı geçmeden 'Sonraki' satırı boş değil: " + duz(sat).slice(0, 120));
      depo["kapi:" + no] = true;
      kp = L.sayfalar.kapi(String(no)); sat = satir() || "";
      var kes = L.kart.durakKes(ks, g), dh = null;
      L.M.tahta.bolgeler.some(function (x) { return x.hazir && x.adimlar.some(function (a) { if (a.tur === "kapi" && a.durak && +a.kapi_no === no) dh = "#tahta/" + x.kimlik + "/" + a.no; return !!dh; }); });
      var ilk = eksikSonra.slice().sort(function (p, q) {
        var x = U[p], y = U[q], ix = (L.kablo[x.kablo] || {}).is_sirasi || 0, iy = (L.kablo[y.kablo] || {}).is_sirasi || 0;
        return ix !== iy ? ix - iy : x.kablo !== y.kablo ? (x.kablo < y.kablo ? -1 : 1) : String(x.damar) < String(y.damar) ? -1 : 1;
      })[0], hedef = dh || L.href.kablo(U[ilk].kablo, U[ilk].damar);
      say += 4;
      if (aBag(kp.altCubuk || "") || /Sonraki: aşama/.test(kp.html + sat)) hata("13p kapı " + no + ": kapı geçti, uçlar işaretsizken aşama " + (snr && snr.no) + " öneriliyor");
      if (sat.indexOf(kes) !== 0) hata("13p kapı " + no + ": kapı geçince 'Sonraki' satırı kesme tarifiyle başlamıyor: " + duz(sat).slice(0, 120));
      if (sat.indexOf('href="' + hedef + '"') <= sat.indexOf(kes)) hata("13p kapı " + no + ": 'Sonraki' bağı kapıdan sonraki uçlara (" + hedef + ") değil: " + duz(sat).slice(-120));
      if (kp.html.indexOf('data-say="kapi-sonraki"') < 0) hata("13p kapı " + no + ": sayfada 'Sonraki' sayacı yok");
      // "geçti" iletisi: boş ölçümle işaretlenir ("Yine de geçti"), ardından ileti
      kapiOnce(no); g.olcumler.forEach(function (o) { delete depo["ko:" + o.id]; delete depo["kv:" + o.id]; }); UYO = [];
      var cb = {type: "checkbox", checked: true, getAttribute: function (n) { return n === "data-depo" ? "kapi:" + no : null; }, closest: function () { return null; }};
      (dinleyici.change || []).forEach(function (f) { f({target: cb, stopImmediatePropagation: function () {}}); });
      var yd = UYO[0] && UYO[0].dugmeler.filter(function (d) { return /Yine de/.test(d.yazi); })[0];
      say += 2;
      if (!yd) hata("13p kapı " + no + ": boş ölçümle 'geçti' sorusu yok");
      else {
        yd.f(); var gi = UYO[1];
        if (!gi || /Sonraki aşamaya geçebilirsin/.test(gi.metin) || gi.dugmeler.some(function (d) { return /Aşama \d+/.test(d.yazi); })) hata("13p kapı " + no + ": 'geçti' iletisi uçlar işaretsizken sonraki aşamaya gönderiyor: " + (gi ? gi.metin : "-"));
      }
      // uçlar işaretli: eski bağ geri
      kapiOnce(no); depo["kapi:" + no] = true; eksikSonra.forEach(function (an) { depo[an] = true; });
      kp = L.sayfalar.kapi(String(no)); sat = satir() || "";
      say += 2;
      if (snr && (!aBag(kp.altCubuk || "") || sat.indexOf('href="' + L.href.asama(snr.no) + '"') < 0)) hata("13p kapı " + no + ": uçlar işaretli, kapı geçmişken aşama " + snr.no + " bağı yok");
      if (sat.indexOf(kes) >= 0) hata("13p kapı " + no + ": uçlar işaretliyken kesme satırı kalıyor");
      // P3
      temizle(); UYO = [];
      var an = eksikSonra[0];
      say += 2;
      if (akuTik(an, false)) hata("13p R9 " + an + ": kapı geçmeden uyarısız takıldı");
      else {
        var y1 = UYO[0] && UYO[0].dugmeler.filter(function (d) { return /Yine de/.test(d.yazi); })[0];
        if (!y1) hata("13p R9 " + an + ": 'Yine de takıldı' yok");
        else {
          y1.f(); var u2 = UYO[1];
          if (!u2 || /kayıtta yok/.test(u2.metin) || !/kilit değil/.test(u2.metin) || !/Sıra kayıtta/.test(u2.metin)) hata("13p R9 " + an + ": ikinci onay 'kayıtta yok' diyor ya da 'sıra kayıtta, kilit değil' demiyor: " + (u2 ? u2.metin : "-"));
        }
      }
    });
    // P4
    HAZIR.forEach(function (x) {
      var ka = x.adimlar.filter(function (a) { return a.tur === "uc" && a.karar; });
      if (!ka.length) return;
      var kno = ka.map(function (a) { return a.no; }), nk = x.adimlar.filter(function (a) { return a.tur === "uc" && !a.karar; });
      function kararaGider(h) { return kno.some(function (n) { return h.indexOf('href="#tahta/' + x.kimlik + "/" + n + '"') >= 0; }); }
      function parca(h, re) { return (re.exec(h) || [""])[0]; }
      // karar adımından önceki karar beklemeyen uçlar takılı: "kaldığın yerden" ve ilk eksik karar adımı değil
      temizle(); nk.forEach(function (a) { if (a.no < kno[0]) a.uclar.forEach(function (u) { depo[u.anahtar] = true; }); });
      var gb = parca(L.sayfalar.tahta(x.kimlik).html, /<p class="th-basla">[\s\S]*?<\/p>/), sn = L.sayaclar["tahta-son"](x.kimlik);
      say += 4;
      if (kararaGider(gb)) hata("13p " + x.kimlik + ": 'kaldığın yerden' karar bekleyen uç adımına gidiyor");
      if (kararaGider(parca(sn, /<p class="th-son-eksik">[\s\S]*?<\/p>/))) hata("13p " + x.kimlik + ": son adımın 'ilk eksik'i karar bekleyen uç adımına gidiyor");
      if (kararaGider(parca(sn, /<details class="th-son-liste">[\s\S]*?<\/details>/))) hata("13p " + x.kimlik + ": eksik listesinde karar bekleyen uç adımı var");
      if (!kararaGider(parca(sn, /<p class="th-son-karar">[\s\S]*?<\/p>/))) hata("13p " + x.kimlik + ": son adımda karar satırı (adım bağıyla) yok");
      // karar beklemeyen bütün uçlar işaretli (bütün bölgelerde), kapılar geçti
      temizle(); isaretle(function (v) { return !v.karar; }); L.M.kapilar.forEach(function (g) { depo["kapi:" + g.no] = true; });
      sn = L.sayaclar["tahta-son"](x.kimlik);
      var kn = Object.keys(U).filter(function (k) { return U[k].karar; }).length, sr = L.sayaclar["tahta-siradaki"]();
      say += 4;
      if (/th-son-eksik/.test(sn)) hata("13p " + x.kimlik + ": karar beklemeyen uçlar takılıyken 'ilk eksik' bağı var");
      if (sn.indexOf(L.e(MG2.son_karar_bitti || "?")) < 0 || sn.indexOf(L.e(M.son_hepsi)) >= 0 || sn.indexOf(L.e(M.son_tahta_hepsi)) >= 0) hata("13p " + x.kimlik + ": karar bekleyen uç varken bitiş cümlesi yanlış: " + duz(sn).slice(0, 200));
      if (sr.indexOf(L.e(yz(MG2.siradaki_yok_karar || "?", {n: kn}))) < 0) hata("13p " + x.kimlik + ": 'Sıradaki iş' karar bekleyen uçları söylemiyor: " + duz(sr));
      if (kararaGider(parca(L.sayfalar.tahta(x.kimlik).html, /<p class="th-basla">[\s\S]*?<\/p>/))) hata("13p " + x.kimlik + ": karar beklemeyenler takılıyken 'kaldığın yerden' karar adımına gidiyor");
      isaretle(function () { return true; });
      sn = L.sayaclar["tahta-son"](x.kimlik);
      say++;
      if (/th-son-karar/.test(sn)) hata("13p " + x.kimlik + ": karar bekleyen uç da takılıyken karar satırı kalıyor");
    });
  } finally { L.uyariGoster = eskiU; temizle(); }
  sayac += say;
})();

/* m2 bilinen kalıntı (cırcır): en küçük telefon boyunda (352 × 230, bir de 352 × 420) güç panelinde yer kalmayan beş çakışma. Her biri burada
   tek tek yazılı ve m2-gunluk.md'de nedeniyle; bu liste dışında her çakışma hata. Listedeki biri artık oluşmuyorsa da hata (listeden çıkarılır),
   yani liste yalnız kısalır. Sayaç (m2.cakisma) bunları sayar. */
var M2_KALAN = [
  "taban-k1: adım 5 352×230 bu: çakışma halka: × ucyazi:PAN S",
  "taban-k1: adım 24 352×230 obur: çakışma kaynak:Öbür ucu × ucyazi:30",
  "taban-k1: adım 60 352×230 bu: çakışma rozet:≈ × buraya:BURAYA · klemens 1 (giriş) · ek noktası (+)",
  "taban-k1: adım 61 352×420: çakışma buraya:BURAYA · klemens 1 (çıkış) · ek noktası (+) × ucyazi:+",
  "taban-k1: adım 61 352×420: çakışma ad:Acil stop düğümü (mantar NC çıkışı) × ucyazi:+"];
var m2Kalan = [];
if (HAZIR.some(function (x) { return x.kimlik === "taban-k1"; })) M2_KALAN.forEach(function (s) {
  var i = hatalar.indexOf(s);
  if (i >= 0) { hatalar.splice(i, 1); m2Kalan.push(s); } else hatalar.push("m2 bilinen kalıntı artık oluşmuyor (listeden çıkar): " + s);
});
var cikti ={sinama: sayac, hatalar: hatalar, m2Kalan: m2Kalan, cakisma: {telefon: 0, genis: 0}, adKesik: {}, m2: M2, bolgeler: BOLGE_CIKTI};
BOLGE_CIKTI.forEach(function (x) {
  cikti.cakisma.telefon += x.cakisma.telefon; cikti.cakisma.genis += x.cakisma.genis;
  Object.keys(x.adKesik).forEach(function (e) { cikti.adKesik[e] = (cikti.adKesik[e] || 0) + x.adKesik[e]; });
});
process.stdout.write(JSON.stringify(cikti, null, AYRINTI ? 1 : 0) + "\n");
process.exitCode = hatalar.length ? 1 : 0;   // kapanış düzeltmesi 1: hata listesi doluyken çıkış kodu 0 değil
