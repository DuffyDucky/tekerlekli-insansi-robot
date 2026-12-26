/* 65-tahta.js: kablo tahtası kipi (#tahta, #tahta/<bölge>, #tahta/<bölge>/<n>[/a|/b], #tahta/<bölge>/tum, #tahta/<bölge>/<damar><a|b>).
   Yeni başlayana resimli, tek tel adımları: her adımda tek tel parlar, hedef uç nabız halkasıyla gösterilir, büyük "Taktım" düğmesi.
   İlerleme tek depoda: "Taktım" sayfadaki gerçek uç kutusunu (u:<damar><a|b>, kablo kartıyla aynı anahtar) işaretler; R9 uyarısı
   (sonraki aşamada takılacak uç) aynen çalışır. Güvenlik, DUR ve karar metni burada yazılmaz: L.kart (30-kablo.js), L.asamaDurKutusu
   (64-sira.js) ve L.kapiSeridi (15-ek.js) çağrılır. Adımlar ve geometri modelde (model.tahta; uret.py tahta_alanlari).
   İkinci düzeltme: resim önde, yazı arkada. Telefonda uç adımının ilk ekranı: bir iki satır tarif, kısa uyarı şeridi (dokununca kartın
   tam metni), bütün tahta ve hedef halkası, alt çubuk; geri kalan her şey tahtanın altında. İki uç aynı okunur görünüme sığmazsa tahta
   "Bu uç" / "Öbür ucu" diye ikiye bölünür; öbür uç başka bölgedeyse tahtanın altında yeri yazılı mavi kutu. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };
  var durum = {tum: false}, son = null;

  function TM() { return L.M.tahta; }
  function MG() { var m = TM().metinler; return m.gorunen || m; }
  /* Bölgenin sözleri: ortak sözlerin üstüne bölge dosyasındaki sözler (giriş, kat adları, önce adımı, akü notu). */
  function MB(b) {
    var r = {}, m = MG(), bm = b && b.metinler ? (b.metinler.gorunen || b.metinler) : {};
    Object.keys(m).forEach(function (k) { r[k] = m[k]; });
    Object.keys(bm).forEach(function (k) { r[k] = bm[k]; });
    return r;
  }
  /* Adımın katı (çerçevedeki bakış sözleri o katın bakışından): adımda yazılı, yoksa aynı aşamadaki sonraki adımın katı, yoksa ilk kat. */
  function katBul(b, a) {
    var kim = a && a.kat;
    if (!kim && a) for (var i = a.no; i < b.adimlar.length; i++) { var x = b.adimlar[i]; if (x.asama !== a.asama) break; if (x.kat) { kim = x.kat; break; } }
    return b.katlar.filter(function (k) { return k.kimlik === kim; })[0] || b.katlar[0];
  }
  function bakisi(b, a) { var k = katBul(b, a), x = k && k.bakis; return x ? (x.gorunen || x) : {}; }
  /* Katlar ayrı bakışla mı çiziliyor (bakış türü ya da sağ / sol yönü farklı): çerçevedeki tek yazı bütün katlar adına konuşamaz. */
  function bakisAnahtar(k) { var x = k && k.bakis; return x ? x.tur + "|" + x.yatay : ""; }
  function karisik(b) { var s = {}; (b.katlar || []).forEach(function (k) { s[bakisAnahtar(k)] = 1; }); return Object.keys(s).length > 1; }
  function yonYazisi(k) { var x = (k.bakis && (k.bakis.gorunen || k.bakis)) || {}; return {kat: k.kimlik, sol: x.sol || "", sag: x.sag || "", ust: x.ust || "", alt: x.alt || "", ad: x.ad || ""}; }
  function yaz(s, x) { s = String(s || ""); Object.keys(x || {}).forEach(function (k) { s = s.split("{" + k + "}").join(String(x[k])); }); return s; }
  function bolgeBul(kim) { return (TM().bolgeler || []).filter(function (b) { return b.kimlik === kim; })[0] || null; }
  /* Tahtada bölge adı: tahta listesindeki görünen ad (bölge dosyası "ad", ör. "taban güç paneli"), yoksa kodsuz bölge adı. */
  function bolgeAdi(s) {
    var b = (TM().bolgeler || []).filter(function (x) { return x.bolge === s || x.kimlik === s; })[0];
    return b && b.gorunen && b.gorunen.ad ? b.gorunen.ad : L.bolgeAd(s);
  }
  function adimBul(b, n) { var a = b.adimlar[n - 1]; return a && a.no === n ? a : null; }
  function href(b, n, ek) { return "#tahta/" + b.kimlik + (n ? "/" + n : "") + (ek ? "/" + ek : ""); }
  function dizin(b) {
    if (b._ix) return b._ix;
    var telAdim = {}, ucAdim = {};
    b.adimlar.forEach(function (a) {
      if (a.tur !== "uc") return;
      a.teller.forEach(function (t) { (telAdim[t] = telAdim[t] || []).push(a.no); });
      a.uclar.forEach(function (u) { ucAdim[u.anahtar] = a.no; });
    });
    b._ix = {telAdim: telAdim, ucAdim: ucAdim};
    return b._ix;
  }
  function takili(a) { return a.tur === "uc" && a.uclar.every(function (u) { return !!L.depo.al(u.anahtar); }); }
  function ucSay(b) {
    var n = 0, t = 0;
    b.adimlar.forEach(function (a) { if (a.tur === "uc") a.uclar.forEach(function (u) { t++; if (L.depo.al(u.anahtar)) n++; }); });
    return {n: n, t: t};
  }
  // se-duzelt-1: karar bekleyen uç adımı (bağlanmaz) "ilk eksik" / "kaldığın yerden" değildir; son adımda ayrı satırda yazılır
  function ilkEksik(b) { for (var i = 0; i < b.adimlar.length; i++) { var a = b.adimlar[i]; if (a.tur === "uc" && !a.karar && !takili(a)) return a; } return null; }
  /* Eksik uç adımına götüren bağın hedefi (giriş "devam", son adımın "ilk eksik", "Sıradaki iş", enerji kapısı listesi; motor kapanışı m1 A3, B1):
     akü ucu adımıyken ilk enerji kapısı (uç, kapı) eksikse onaylı durak (önce bu tahtanınki), durak tamam ama ölçüm boşsa ilk boş ölçüm adımı;
     adımın hemen önünde aynı kablonun doğrulanmamış DUR adımı varsa DUR adımı. Dönüş {b, a, neden: durak / olcum / dur / yok}. */
  function eksikHedef(b, a) {
    if (!a || a.tur !== "uc") return {b: b, a: a};
    // kapanış düzeltmesi 2: kapı ölçümünden sonra takılan uç (kapi_sonra; göğüs ekranı, kapı 11) kapı geçmeden: önce kapı (boş ölçüm adımı ya da kapı sayfası)
    var kk = null; a.uclar.some(function (u) { kk = kapiOnceHedef(u.anahtar); return !!kk; });
    if (kk) return kk.b ? kk : {b: b, a: null, neden: "kapi", kapi: kk.kapi, href: kk.href, yazi: kk.yazi};
    if (a.uclar.some(function (u) { return L.tahtaAkuUcuMu(u.anahtar); })) {
      var kd = kapiDurumu(), ob = olcumAdimlari().filter(function (x) { return x.bos; })[0], r = null;
      if (kd && !kd.tamam) [b].concat(TM().bolgeler.filter(function (x) { return x !== b && x.hazir; })).some(function (x) {
        var d = x.adimlar.filter(function (y) { return y.tur === "once" && y.enerji_kapisi; })[0]; if (d) r = {b: x, a: d, neden: "durak"}; return !!r;
      });
      if (!r && ob) r = {b: ob.b, a: ob.a, neden: "olcum"};
      if (r) return r;
    }
    var o = adimBul(b, a.no - 1), k = o && o.tur === "dur" && o.kablo === a.kablo ? L.kablo[a.kablo] : null;
    return k && L.kart.durBos(k) ? {b: b, a: o, neden: "dur"} : {b: b, a: a};
  }
  function ihHref(ih) { return ih.href || href(ih.b, ih.a.no); }
  /* Kapanış düzeltmesi 2 (doğrulama 2, Ö1): aküden enerjili sonraki kapıda kapı ölçümünden SONRA takılan uç (model.tahta.kapi_sonra; kayıt: aşama 11
     sıra gerekçesi "regülatör çıkışı ölçülür; enerji kesilip H02 ve G21 ekrana takılır"): uç → kapı no, değilse null. */
  function kapiSonraKapi(an) {
    var ks = TM().kapi_sonra || {}, r = null;
    Object.keys(ks).some(function (k) { if (ks[k].sonra.indexOf(an) >= 0) r = ks[k].kapi_no; return r != null; });
    return r;
  }
  L.tahtaKapiSonra = kapiSonraKapi;
  /* Böyle bir uca gitmeden önce gidilecek yer, kapı geçmediyse: kapının enerji kapısı eksikse ilk eksik (L.tahtaEnerjiHedef; kapıya bağ yok, K4),
     değilse hazır tahtada o kapının boş ölçüm adımı, yoksa kapı sayfası. Kapı geçtiyse null. Dönüş {href, yazi (bağsız; L.kart), kapi, neden, b, a}. */
  function kapiOnceHedef(an) { return kapiOnceHedefNo(kapiSonraKapi(an)); }
  function kapiOnceHedefNo(no) {
    if (no == null || L.kapiGecti(no)) return null;
    var d = kapiDurumu(no), h = d && !d.tamam ? L.tahtaEnerjiHedef(d) : null;
    if (h) return {kapi: no, href: h.href, neden: "onkapi", yazi: L.kart.eksikHedefYazi("onkapi", h.yazi, true)};
    var g = L.kapi[no], r = null;
    TM().bolgeler.some(function (x) {
      return x.hazir && (x.adimlar || []).some(function (y) { if (y.tur === "olcum" && y.kapi_no === no && (!g || L.kapiOlcumBos(g, y.olcumler).length)) r = {b: x, a: y}; return !!r; });
    });
    return r ? {b: r.b, a: r.a, neden: "olcum", kapi: no, href: href(r.b, r.a.no), yazi: L.kart.eksikHedefYazi("olcum", r.a.no, true)} :
      {kapi: no, href: L.href.kapi(no), neden: "kapi", yazi: L.kart.eksikHedefYazi("kapi", no, true)};
  }
  L.tahtaKapiOnceHedef = kapiOnceHedefNo;
  /* Kapı sırası eki: durak kapı adımından "Sıradaki" ile geçiş. Kapı geçti işaretsizken ayrı onay (kilit yok; metin L.kart), hemen geçilmez.
     Dönüş: hemen geçilebilir mi. Sınama (tahta_sina.js 13o) doğrudan çağırır. */
  function durakGec(a, yer, git) {
    if (!(a && a.tur === "kapi" && a.durak) || L.kapiGecti(a.kapi_no)) return true;
    L.uyariGoster(yer, L.kart.durakOnay(durakGirdi(a.kapi_no)), [{yazi: MG().vazgec}, {yazi: MG().once_gec, f: git}], "dur");
    return false;
  }
  L.tahtaDurakGec = durakGec;   // kapı sırası eki: R9 durak uyarısının bağı (30-kablo.js L.kart.durakUyariMetni)
  /* Kapı sırası eki: kapı no → kapıdan sonra takılacak uçların girdisi (model.tahta.kapi_sonra), yoksa null; bu uçlardan biri takılı işaretli mi. */
  function durakGirdi(no) { return no == null ? null : (TM().kapi_sonra || {})[String(no)] || null; }
  function durakTersMi(no) { var ks = durakGirdi(no); return !!(ks && !L.kapiGecti(no) && ks.sonra.some(function (an) { return !!L.depo.al(an); })); }
  /* se-duzelt-1: uç adımı kapıdan sonra takılacak (karar beklemeyen, takılmamış) uçsa ve kapı geçmediyse kapı no; değilse null. Uç adımının ilk ekranında
     ön uyarı (L.kart.durakOnUyari) ve alt çubukta Taktım'dan önce kısa satır (L.kart.durakEksikKisa); kilit değil, işaret R9 iki onayıyla. */
  function durakOnNo(a) {
    if (!a || a.tur !== "uc" || a.karar || takili(a)) return null;
    var no = null; a.uclar.some(function (u) { if (!L.depo.al(u.anahtar)) no = kapiSonraKapi(u.anahtar); return no != null; });
    return no != null && !L.kapiGecti(no) ? no : null;
  }
  /* se-duzelt-1: kapı sayfasının "Sonraki" bağı (66-kapi.js): kapıdan sonra takılacak (karar beklemeyen) uçlardan işaretsiz varsa gidilecek yer
     (hazır tahtada durak kapı adımı: kesme tarifi ve uç bağları orada; yoksa ilk işaretsiz ucun kablo kartı), hepsi işaretliyse ya da girdi yoksa null. */
  function durakSonraHedef(no) {
    var ks = durakGirdi(no), U = TM().uclar || {}; if (!ks) return null;
    var ek = ks.sonra.filter(function (an) { return !L.depo.al(an) && !(U[an] || {}).karar; }), r = null;
    if (!ek.length) return null;
    TM().bolgeler.some(function (x) {
      return x.hazir && (x.adimlar || []).some(function (y) { if (y.tur === "kapi" && y.durak && y.kapi_no === no) r = {href: href(x, y.no)}; return !!r; });
    });
    ek.sort(function (p, q) {   // kaydın iş sırasıyla ilk uç ("Sıradaki iş" gibi: kablo iş sırası, kablo, damar)
      var x = U[p] || {}, y = U[q] || {}, ix = (L.kablo[x.kablo] || {}).is_sirasi || 0, iy = (L.kablo[y.kablo] || {}).is_sirasi || 0;
      return ix !== iy ? ix - iy : x.kablo !== y.kablo ? (x.kablo < y.kablo ? -1 : 1) : String(x.damar) < String(y.damar) ? -1 : String(x.damar) > String(y.damar) ? 1 : 0;
    });
    var v = U[ek[0]] || {};
    return r || {href: L.href.kablo(v.kablo, v.damar)};
  }
  L.tahtaDurakSonraHedef = durakSonraHedef;
  /* Bölge dışında kalan uçlar (önce / kapı adımlarının listesi), anahtar başına bir kez. */
  function disariUclar(b) {
    var gor = {}, l = [];
    b.adimlar.forEach(function (a) { (a.bolge_disi || []).forEach(function (x) { if (!gor[x.anahtar]) { gor[x.anahtar] = 1; l.push(x); } }); });
    return l;
  }
  /* Tel durumu: bu adımdan önce sırası gelmiş tel soluk ("takili"), atlanmış uçlu tel kesikli ("atlandi"), sırası gelmemiş gizli. */
  function telDurum(b, n) {
    var ix = dizin(b);
    return function (t) {
      var ad = ix.telAdim[t.kimlik] || [];
      if (ad.length && ad.every(function (no) { return takili(b.adimlar[no - 1]); })) return "takili";
      var gecmis = ad.filter(function (no) { return no < n; });
      if (!gecmis.length) return "gizli";
      return gecmis.some(function (no) { return !takili(b.adimlar[no - 1]); }) ? "atlandi" : "takili";
    };
  }
  /* Aşama, kapı, önce ve DUR adımında o aşamanın (DUR'da o kablonun) telleri önizleme olarak görünür (D6). */
  function adimDurum(b, a) {
    var temel = telDurum(b, a ? a.no : 0), on = {};
    if (!a || a.tur === "uc" || a.tur === "son") return temel;
    if (a.tur === "asama" || a.tur === "kapi" || a.tur === "once") on = L.ciz.tahtaAsamaTelleri(b, a.asama);   // ölçüm adımında önizleme yok
    else if (a.tur === "dur") b.teller.forEach(function (t) { if (t.kablo === a.kablo) on[t.kimlik] = 1; });
    return function (t) { var s = temel(t); return on[t.kimlik] && (s !== "takili" || a.tur === "kapi") ? "onizleme" : s; };
  }
  function genelDurum(b) {
    var ix = dizin(b);
    return function (t) {
      var ad = ix.telAdim[t.kimlik] || [];
      return ad.length && ad.every(function (no) { return takili(b.adimlar[no - 1]); }) ? "takili" : "atlandi";
    };
  }
  function telBul(b, kim) { return L.ciz.tahtaTelBul(b, kim); }
  function kablo(a) { return a.kablo ? L.kablo[a.kablo] : null; }
  function damar(et) { var x = L.damar[et]; return x ? x.d : null; }
  function ucAdi(u) {   // "Dağıtım kartı C (kafa) · V+"
    var d = damar(u.damar), uc = d && d.uclar[u.yan], o = uc ? L.ucOzet(uc) : null;
    return L.parcaAd(u.parca) + (o && o.buyuk && !o.bilinmiyor ? " · " + o.buyuk : u.ad ? " · " + L.eksi(u.ad) : "");
  }
  function ucListe(a) { return a.uclar.map(function (u) { var d = damar(u.damar); return d ? {d: d, yan: u.yan} : null; }).filter(Boolean); }
  /* Aşama geldi mi (R9; yeni depo anahtarı yok, u: işaretlerinden): bütün bölgelerdeki 350 uçtan, uç başına takılacağı aşamayla.
     Takılacağı aşaması n'den küçük bütün uçlar (karar bekleyen sayılmaz; tahtası olmayan bölgeninkiler de) işaretli olmalı; küme boşsa ya da
     depo boşsa "gelmedi". Kapıdan sonra takılan uç (akü pabucu) için ölçüt kapının tamamı ve kapının ölçüm adımları. */
  L.tahtaAsamaGeldi = function (el, n, an) {
    if (!el || !el.closest || !el.closest(".th-sayfa") || n == null) return false;
    var U = TM().uclar || {}, ie = TM().ilk_enerji;
    if (ie && an && ie.sonra.indexOf(an) >= 0) {
      var d = kapiDurumu();
      return !!(d && d.tamam && olcumAdimlari().every(function (x) { return !x.bos; }));
    }
    var l = Object.keys(U).filter(function (k) { return !U[k].karar && U[k].asama < +n; });
    return l.length > 0 && l.every(function (k) { return !!L.depo.al(k); });
  };
  /* Tahta sayfasındaki akü ucu mu (ilk_enerji.sonra): 30-kablo.js bu uçta kartların "k:" bayrağına (L.asamaGeldi) düşmez. */
  L.tahtaAkuUcu = function (el, an) {
    var ie = TM().ilk_enerji;
    return !!(el && el.closest && el.closest(".th-sayfa") && ie && an && ie.sonra.indexOf(an) >= 0);
  };
  /* ---------- ilk kapı (onaylı durak; sayım burada, bütün yazı L.kart'ta): akü öncesi bütün uçlar ve kapı 1..N−1 ---------- */
  function kumede(an) {
    var ie = TM().ilk_enerji, v = (TM().uclar || {})[an];
    return !!(ie && v && (v.asama < ie.asama || (v.asama === ie.asama && ie.sonra.indexOf(an) < 0)));
  }
  /* hedef: ilk enerji kapısından sonraki, aküden enerjili kapı (66-kapi.js kapı sayfası, 15-ek.js şerit): aynı uç sayımı, kapı listesi o kapıdan
     önceki bütün kapılar (motor kapanışı m1 A1). Verilmezse ya da ilk enerji kapısıysa tahtadaki durakla birebir aynı sayım. */
  function kapiDurumu(hedef) {
    var T = TM(), ie = T.ilk_enerji, U = T.uclar || {}; if (!ie) return null;
    if (hedef != null && +hedef <= ie.kapi_no) hedef = null;
    var kl = hedef == null ? ie.kapilar : L.M.kapilar.filter(function (g) { return g.no < +hedef; }).map(function (g) { return g.no; });
    // kapanış düzeltmesi 1: aküden enerjili sonraki kapı (11, 13) kendi aşamasından ÖNCEKİ bütün aşamaların uçlarını da sayar (akü pabucu dahil;
    // kapı 13 için kollar ve göğüs). Kapının kendi aşamasının uçları sayılmaz: kayıtta bazıları kapı ölçümünden sonra takılır (aşama 11 notu:
    // "ekran bağlı değilken … kapı 11 …, enerjiyi kes, sonra ekranı tak"). Enerjisiz kapı (12) ve ilk enerji kapısı eskisi gibi akü öncesi uçları sayar.
    var gh = hedef != null ? L.kapi[+hedef] : null, asm = gh && gh.enerji_var ? gh.asama_no - 1 : null;
    // kapanış düzeltmesi 2 (doğrulama 2, Ö1): kapının kendi aşamasının uçları da sayılır, kapı ölçümünden SONRA takılanlar (kapi_sonra) hariç
    // (kayıt, aşama 11: "Önce AU3'ün hoparlör ucu … Sonra F6 …, regülatör çıkışı ölçülür; enerji kesilip H02 ve G21 ekrana takılır"; aşama 13: hub uçları
    // takılır, devreye alma hub'a muhtaç)
    var kendi = asm != null ? gh.asama_no : null, ks = kendi != null ? (T.kapi_sonra || {})[String(gh.no)] : null, ksl = ks ? ks.sonra : [];
    var bol = {}, karar = 0, eksik = 0;
    Object.keys(U).forEach(function (an) {
      if (!kumede(an) && !(asm != null && (U[an].asama <= asm || (U[an].asama === kendi && ksl.indexOf(an) < 0)))) return;
      var v = U[an];
      if (v.karar) { karar++; return; }
      var x = bol[v.bolge] || (bol[v.bolge] = {n: 0, t: 0, ilk: null, sira: null});
      x.t++;
      if (L.depo.al(an)) { x.n++; return; }
      eksik++;
      // hazır tahtada adım sırası; tahtasızda aşama, kayıt sırası; kapanış düzeltmesi 2: aşamada kapıdan sonra takılan uç (kapi_sonra) en sonda
      var s = v.asama * 100000 + (kapiSonraKapi(an) != null ? 50000 : 0) + (v.adim != null ? v.adim : x.t);
      if (x.sira === null || s < x.sira) { x.sira = s; x.ilk = {an: an, v: v}; }
    });
    var bolgeler = T.bolgeler.filter(function (b) { return bol[b.kimlik]; }).map(function (b) {
      var x = bol[b.kimlik], ilk = null;
      if (x.ilk) {
        var v = x.ilk.v, yazi = v.damar + " " + v.taraf;
        var ih = b.hazir && v.adim ? eksikHedef(b, adimBul(b, v.adim)) : null, hh = ih && ih.a;   // B1: önünde doğrulanmamış DUR adımı varsa o
        // kapanış düzeltmesi 2: uç adımı yerine durak / ölçüm / DUR adımına ya da kapıya gidiyorsa yazı da onu söyler ("Önce kapı ölçümü: adım 82"; L.kart)
        ilk = ih && /^(durak|olcum|kapi|dur)$/.test(ih.neden || "") ? {href: ihHref(ih), yazi: ih.yazi || L.kart.eksikHedefYazi(ih.neden, hh.no, true), asama: v.asama} :
          b.hazir && v.adim ? {href: href(b, hh ? hh.no : v.adim), yazi: "adım " + (hh ? hh.no : v.adim) + " · " + yazi, asama: v.asama} :
          {href: L.href.kablo(v.kablo, v.damar), yazi: yazi, kart: true, asama: v.asama};
        var kx = ilk.kart ? kapiOnceHedef(x.ilk.an) : null;   // tahtasız bölgede kapıdan sonraki uç: kapı geçmeden önce kapı
        if (kx) ilk = {href: kx.href, yazi: kx.yazi, asama: v.asama};
      }
      return {ad: b.gorunen.ad, kimlik: b.kimlik, n: x.n, t: x.t, ilk: ilk};
    });
    var kn = kl.filter(function (no) { return L.kapiGecti(no); }).length, ki = kl.filter(function (no) { return !L.kapiGecti(no); })[0];
    var g = L.kapi[ie.kapi_no];
    var d = {kapi: ie.kapi_no, alt: ie.alt_adim, tezgah: g && L.kapiTezgahAlt ? L.kapiTezgahAlt(g) : null, bolgeler: bolgeler, karar: karar, eksik: eksik,
      kapilar: {n: kn, t: kl.length, ilk: ki != null ? {no: ki, href: L.href.kapi(ki)} : null}, kapiEksik: kl.length - kn,
      tamam: !eksik && kn === kl.length};
    if (hedef != null) d.hedef = +hedef;
    if (asm != null) { d.asama = asm; d.kendi = kendi; d.sonraParca = ks ? ks.sonra_parca.slice() : []; }
    return d;
  }
  /* Enerji kapısı durumu, kapı numarasına göre (66-kapi.js, 15-ek.js): ilk enerji kapısından önceki kapılarda null (enerji kapısı yok). */
  L.tahtaKapiDurumu = function (no) {
    var ie = TM().ilk_enerji; if (!ie || no == null || +no < ie.kapi_no) return null;
    return kapiDurumu(no);
  };
  /* Enerji kapısı eksikken gidilecek yer: hazır tahtadaki onaylı durak (eksik listesi orada), yoksa ilk eksik uç, yoksa ilk geçmemiş kapı. */
  L.tahtaEnerjiHedef = function (d) {
    if (!d) return null;
    var hz = (TM().bolgeler || []).filter(function (b) { return b.hazir && b.adimlar; }), r = null, ie = TM().ilk_enerji;
    // kapanış düzeltmesi 1: sonraki enerjili kapı (d.asama) ve ilk enerji işi bitmiş (durak, ölçümler, akü pabucu): aşama sırasıyla ilk eksik uç ya da
    // kapı (kapı N, N. aşamanın uçlarından sonra). İlk enerji işi bitmemişse eskisi gibi onaylı durak.
    var ilkD = d.asama != null ? L.tahtaEnerjiDurumu() : null;
    if (ilkD && ilkD.tamam && ie && ie.sonra.every(function (an) { return !!L.depo.al(an); })) {
      var en = null;
      d.bolgeler.forEach(function (x) { if (x.ilk && (!en || x.ilk.asama < en.s)) en = {s: x.ilk.asama, h: {href: x.ilk.href, yazi: x.ad + " · " + x.ilk.yazi}}; });
      var kg = d.kapilar.ilk && L.kapi[d.kapilar.ilk.no];
      if (kg && (!en || kg.asama_no + 0.5 < en.s)) en = {s: 0, h: {href: d.kapilar.ilk.href, yazi: "kapı " + d.kapilar.ilk.no}};
      return en ? en.h : null;
    }
    hz.some(function (b) {
      var a = b.adimlar.filter(function (y) { return y.tur === "once" && y.enerji_kapisi; })[0];
      if (a) r = {href: href(b, a.no), yazi: b.gorunen.ad + " · adım " + a.no, durak: true};
      return !!r;
    });
    if (r) return r;
    var x = d.bolgeler.filter(function (b) { return b.ilk; })[0];
    if (x) return {href: x.ilk.href, yazi: x.ad + " · " + x.ilk.yazi};
    return d.kapilar.ilk ? {href: d.kapilar.ilk.href, yazi: "kapı " + d.kapilar.ilk.no} : null;
  };
  /* Akü ucu mu (ilk_enerji.sonra; sayfadan bağımsız) ve ilk enerji kapısının tam durumu (kapı sayımı + kapı N ölçüm adımları):
     30-kablo.js akü ucu kutusunda tahtada da kartta da bu ölçüt (L.kart.akuUyariMetni). */
  L.tahtaAkuUcuMu = function (an) { var ie = TM().ilk_enerji; return !!(ie && an && ie.sonra.indexOf(an) >= 0); };
  L.tahtaEnerjiDurumu = function () {
    var d = kapiDurumu(); if (!d) return null;
    var ol = olcumAdimlari(), bos = 0, ilk = null;
    ol.forEach(function (x) { if (x.bos) { bos += x.bos; if (!ilk) ilk = {href: href(x.b, x.a.no), yazi: x.b.gorunen.ad + " · adım " + x.a.no}; } });
    d.olcumBos = bos; d.olcumIlk = ilk; d.tamam = d.tamam && !bos;
    return d;
  };
  function akuTakili() { var ie = TM().ilk_enerji; return !!(ie && ie.sonra.some(function (an) { return !!L.depo.al(an); })); }
  /* Ters sıra: akü pabucu işaretliyken akü öncesi adım (uç adımı takılmamışsa, önce ve ölçüm adımı;
     kapı adımı listesinde işaretsiz akü öncesi uç varsa) açık. */
  function tersMi(a) {
    if (!akuTakili() || !a) return false;
    if (a.tur === "uc") return !takili(a) && a.uclar.some(function (u) { return kumede(u.anahtar); });
    if (a.tur === "kapi") return (a.bolge_disi || []).some(function (x) { var v = (TM().uclar || {})[x.anahtar]; return v && !v.karar && kumede(x.anahtar) && !L.depo.al(x.anahtar); });
    var ie = TM().ilk_enerji;
    return (a.tur === "once" || a.tur === "olcum") && !!ie && a.asama === ie.asama;
  }
  function olcumAdimlari() {   // hazır tahtalardaki ilk kapının ölçüm adımları ve boş ölçüm durumu
    var ie = TM().ilk_enerji, l = [];
    if (!ie) return l;
    TM().bolgeler.forEach(function (b) {
      (b.adimlar || []).forEach(function (a) {
        if (a.tur !== "olcum" || a.kapi_no !== ie.kapi_no) return;
        var g = L.kapi[a.kapi_no];
        l.push({b: b, a: a, bos: g ? L.kapiOlcumBos(g, a.olcumler).length : 0});
      });
    });
    return l;
  }

  /* ---------- kart parçaları ---------- */
  function boySatiri(a) {
    var k = kablo(a); return k ? ' <span class="th-boy">' + e(MG().boy || "boy") + " " + e(L.kart.boyKisa(k)) + "</span>" : "";
  }
  /* Fişin renk → pin çiftleri tahtadaki pin sırasıyla (soldan sağa; pinler alt alta ise yukarıdan aşağıya): kart ve resim aynı sırayı gösterir. */
  function fisSirali(b, a) {
    var M = MG(), pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0];
    var l = (a.fis || []).map(function (f) { return {f: f, n: pt && pt.noktalar.filter(function (m) { return (m.kullanan || []).indexOf(f.damar) >= 0; })[0]}; });
    if (!l.length || !l.every(function (x) { return x.n; })) return {liste: a.fis || [], yon: ""};
    var dik = l.every(function (x) { return x.n.kenar === "sol" || x.n.kenar === "sag"; });
    l.sort(function (p, q) { return dik ? p.n.y - q.n.y : p.n.x - q.n.x; });
    return {liste: l.map(function (x) { return x.f; }), yon: (dik ? M.fis_yukaridan : M.fis_soldan) || ""};
  }
  function telOrnek(t) { return '<span class="th-tel-ornek k' + t.kalinlik + '" style="background:' + e(t.renk.hex || "#9e9e9e") + '"></span>'; }
  function telSatiri(b, a) {
    var t = telBul(b, a.teller[0]); if (!t) return "";
    var M = MG(), kal = t.kalinlik_kayit === false ? "" : (TM().metinler.kalinlik || {})[t.kalinlik] || "";   // kesit kayıtta yoksa kalınlık sözü yok
    if (a.teller.length > 1) {
      return '<div class="th-tel-satir"><span class="th-fis-renkler">' + a.teller.map(function (tk) {
        var x = telBul(b, tk); return '<i class="sw" style="background:' + e((x && x.renk.hex) || "#9e9e9e") + '"></i>';
      }).join("") + '</span><b class="kod">' + e(a.kablo) + "</b> · " + a.teller.length + " damar · " + e(t.kesit || "") + boySatiri(a) + "</div>" +
        (a.fis ? '<div class="th-esle"><b>' + e(M.fis_esle) + "</b>" + (fisSirali(b, a).yon ? ' <span class="kucuk">' + e(fisSirali(b, a).yon) + "</span>" : "") + "<ul>" + fisSirali(b, a).liste.map(function (f) {
          return '<li><i class="sw" style="background:' + e(f.hex || "#9e9e9e") + '"></i>' + e(f.renk) + (f.renk_sinif && f.renk_sinif !== "kayit" ? L.isaret(f.renk_sinif) : "") +
            ' → <b>' + e(L.eksi(f.uc)) + '</b> <span class="kod kucuk">' + e(f.damar) + "</span></li>";
        }).join("") + "</ul></div>" : "");
    }
    return '<div class="th-tel-satir">' + telOrnek(t) + "<b>" + e(t.renk.ad || "") +
      "</b>" + (kal ? " · " + e(kal) : "") + ' · <b class="kod">' + e(t.damar) + "</b>" + (t.kesit ? ' <span class="kucuk">' + e(t.kesit) + "</span>" : "") +
      (t.renk.sinif && t.renk.sinif !== "kayit" ? L.isaret(t.renk.sinif) : "") + boySatiri(a) + "</div>";
  }
  /* Öbür uçlar bu uçtaki fiş sırasıyla (fişte resimdeki pin sırası; tek telde kayıt sırası). */
  function oburSirali(b, a) {
    if (!a.fis) return a.obur;
    var sr = fisSirali(b, a).liste.map(function (f) { return f.damar; });
    return a.obur.slice().sort(function (p, q) { return sr.indexOf(p.damar) - sr.indexOf(q.damar); });
  }
  function oburSatiri(b, a) {   // parça (ve geçit) başına bir satır; fişte uç adları "/" ile, bu uçtaki fiş sırasıyla
    var M = MG(), grup = {}, sira = [], h = [];
    oburSirali(b, a).forEach(function (o) {
      var an = o.parca + "|" + (o.gecit || "");
      if (!grup[an]) { grup[an] = {o: o, adlar: []}; sira.push(an); }
      var tam = ucAdi(o), pa = L.parcaAd(o.parca);
      var ad = o.bolgede || o.sonra ? (tam.indexOf(pa) === 0 ? tam.slice(pa.length).replace(/^ · /, "") : tam) : (o.ad ? L.eksi(o.ad) : "");
      if (ad && grup[an].adlar.indexOf(ad) < 0) grup[an].adlar.push(ad);
    });
    sira.forEach(function (an) {
      var x = grup[an], o = x.o, d = damar(o.damar), st = o.sonra && d ? L.kart.simdiTakma(d.uclar[o.yan]) : "";
      var ad = L.parcaAd(o.parca) + (x.adlar.length ? " · " + x.adlar.join(" / ") : "");
      if (o.sonra) h.push('<li class="th-obur-sonra"><b>' + e(yaz(M.sonra_halka, {asama: o.asama})) + "</b> · " + e(M.obur_uc_satir) + ": <b>" + e(ad) + "</b>" +
        (o.bolgede ? "" : ' <span class="kucuk">(' + e(bolgeAdi(o.bolge || "")) + ")</span>") + st + "</li>");
      else if (o.bolgede) h.push("<li>" + e(M.obur_uc_satir) + ": <b>" + e(ad) + "</b></li>");
      else {
        // m2 A1: telin geçitleri bu uçtan öbür uca sırayla ("4 · çentik → 2 · oluk → 1 · yarık"); tek geçitte önceki biçim
        var gl = oburGecitleri(b, o).map(function (g) {
          return e(g.no + " · " + g.gorunen.ad) + (g.sinif === "bilinmiyor" ? "; " + e(M.gecis_yok) : g.sinif === "ayni-plaka" ? "; " + e(M.gecit_ayni_plaka || "") : "");
        });
        h.push("<li>" + e(yaz(M.obur_uc, {bolge: bolgeAdi(o.bolge || ""), parca: L.parcaAd(o.parca)})) + (x.adlar.length ? " · " + e(x.adlar.join(" / ")) : "") +
          (gl.length ? ' <span class="kucuk">(' + gl.join(" → ") + ")" + (gl.length > 1 ? L.isaret("oneri") : "") + "</span>" : "") +   // geçit sırası çıkarım (kapanış düzeltmesi 1)
          oburAdim(o) + "</li>");
      }
    });
    return h.length ? '<ul class="th-obur">' + h.join("") + "</ul>" : "";
  }
  /* Öbür uç başka bölgede: tahtanın hemen altında mavi kutu (bölge · parça · uç; sonra takılacaksa aşaması, geçit) (D3). */
  function oburKutu(b, a) {   // bölge ve parça başına bir kutu (fişte uç adları "/" ile, bu uçtaki fiş sırasıyla); geçit yalnız numarasıyla
    var M = MG(), grup = {}, sira = [];
    oburSirali(b, a).forEach(function (o) {
      if (o.bolgede) return;
      var an = (o.bolge || "") + "|" + o.parca;
      if (!grup[an]) { grup[an] = {o: o, adlar: []}; sira.push(an); }
      if (o.ad && grup[an].adlar.indexOf(L.eksi(o.ad)) < 0) grup[an].adlar.push(L.eksi(o.ad));
    });
    return sira.map(function (an) {
      var x = grup[an], o = x.o, gl = oburGecitleri(b, o);
      return '<div class="th-obur-kutu' + (o.sonra ? " sonra" : "") + '"><b>' + e(yaz(M.obur_uc, {bolge: bolgeAdi(o.bolge || ""), parca: L.parcaAd(o.parca)})) +
        (x.adlar.length ? " · " + e(x.adlar.join(" / ")) : "") + "</b>" + (o.sonra ? ' <span class="th-sonra-rozet">' + e(yaz(M.sonra_halka, {asama: o.asama})) + "</span>" : "") +
        (gl.length ? ' <span class="kucuk">· ' + e(M.gecit_kisa || "") + " " + e(gl.map(function (g) { return String(g.no); }).join(" → ")) + (gl.length > 1 ? L.isaret("oneri") : "") + "</span>" : "") + "</div>";
    }).join("");
  }
  /* m2 A1: öbür ucun geçitleri bu uçtan öbür uca sırayla (model obur[].gecitler; yoksa yalnız çıkış geçidi) */
  function oburGecitleri(b, o) {
    return (o.gecitler || (o.gecit ? [o.gecit] : [])).map(function (k) { return b.gecitler.filter(function (y) { return y.kimlik === k; })[0]; }).filter(Boolean);
  }
  L.tahtaOburGecitleri = oburGecitleri;
  function onaylar(a) {
    return '<div class="th-onaylar" data-th-onay>' + a.uclar.map(function (u) {
      return L.onay(u.anahtar, '<b class="kod">' + e(u.damar) + "</b> " + e(u.taraf) + " ucu takıldı");
    }).join("") + "</div>";
  }
  /* Yakından sayfasının başı: kablo düzeyi bloklar (adım sayfasında bunlar şeridin tam metnidir). */
  /* Akünün bağlandığı adım (G01 akü kutbu): enerji kesme satırı şeridin dışında açık yazılır; öbür G01 adımlarında kısa çip. */
  function g01Acik(a) { return !!(a.guvenlik && a.guvenlik.g01 && /^Akü$/.test(a.hedef.parca)); }
  function guvenlik(a) {
    var k = kablo(a), h = []; if (!k) return "";
    if (a.guvenlik.g01) h.push(L.kart.g01UstBlok(k, g01Acik(a)));   // kesme satırı sayfanın başında açıkken yinelenmez
    if (a.guvenlik.acil || a.guvenlik.canli) h.push('<div class="rozetler th-rozetler">' + L.kart.guvenlikRozetleri(k) + "</div>");
    return h.join("");
  }
  function ucCanli(a) {   // uç düzeyi "OFF iken de canlı" koşulu (kartın uç bloğundaki rozet)
    return a.uclar.map(function (u) { var d = damar(u.damar); return d ? L.kart.ucCanliRozet(d.uclar[u.yan]) : ""; }).join("");
  }
  function kararlar(a) {
    var h = [], gor = {};
    a.uclar.forEach(function (u) {
      var d = damar(u.damar); if (!d || gor[d.etiket]) return;
      var x = L.kart.kararKutu(d, d.uclar[u.yan]); if (x) { gor[d.etiket] = 1; h.push(x); }
    });
    return h.join("");
  }
  /* Kısa uyarı şeridi: etiketler kartın kutu başlıkları, dokununca kutuların tamamı (L.kart.uyariSeridi). */
  /* yigin: adım sayfasında yığın satırı (yiginOzu); şerit varsa çiplerin altında aynı satırda (ilk ekranda ayrı satır yüksekliği yemez) */
  function serit(a, kisaOnly, yigin) {
    var k = kablo(a); if (!k) return yigin ? '<div class="th-yigin-kisa">' + yigin + "</div>" : "";
    var s = L.kart.uyariSeridi(k, ucListe(a), {asama: a.asama, g01Acik: g01Acik(a)});
    if (!s.kisa.length) return yigin ? '<div class="th-yigin-kisa">' + yigin + "</div>" : "";
    return '<details class="th-serit" data-th-serit><summary><span class="th-sc-liste">' + s.kisa.map(function (x) {
      return '<span class="th-sc ' + e(x.sinif) + '">' + x.html + "</span>";
    }).join("") + '</span><span class="th-sc-ac">' + e(MG().serit_ac || "") + "</span>" + (yigin ? '<span class="th-yigin-kisa">' + yigin + "</span>" : "") + "</summary>" +
      (kisaOnly ? "" : '<div class="th-serit-ic">' + s.tam + "</div>") + "</details>" + (s.g01 ? '<div class="th-g01-acik">' + s.g01 + "</div>" : "");
  }
  /* Bara pabucu (yığın rozeti olan adım): sıranın önemi ve adımın yığın uyarısı ilk ekranda (metin L.kart.yiginKisa) */
  function yiginOzu(a) {
    if (!rozetler(a).length) return "";
    var h = "";
    a.uclar.forEach(function (u) { var d = damar(u.damar), mu = d && d.uclar[u.yan]; if (!h && mu && mu.bara) h = L.kart.yiginKisa(mu, a.yigin_uyari, a.yigin); });
    return h;
  }
  function tarif(a, acik) {
    var k = kablo(a); if (!k) return "";
    var bl = a.uclar.map(function (u) { var d = damar(u.damar); return d ? L.kart.ucYakin(k, d, u.yan, {asama: a.asama}) : ""; }).join("");
    return '<details class="th-tarif"' + (acik ? " open" : "") + '><summary>' + e(MG().tarif_baslik || "") + '</summary><div class="damar th-uc-blok">' + bl + "</div></details>";
  }
  function nokta(s) { s = String(s || "").trim(); return s && !/[.!?:…]$/.test(s) ? s + "." : s; }

  /* Adımın özü (telefonda tahtanın üstünde): bir iki satır tarif ve uyarı şeridi. Geri kalanı tahtanın altında (ucKarti). */
  function sirasizParca(a) {   // uçların sırası kayıtta yok (akü, XT60 klonları) ve uç kutuplu: çizimdeki yer temsilî
    var p = L.parca[a.hedef.parca];
    if (!(p && /sıra bilinmiyor|yaygın düzen|klon/i.test(p.guven_damgasi || ""))) return false;
    return /^Akü$|XT60/.test(a.hedef.parca) || /(^|\s)[+−-](\s|$)|[+−-]$/.test(String(a.hedef.ad || ""));
  }
  /* Hedef pinlerin ad kaynağı (26-tahta-ciz.js: "yuz" parça yüzünden, "kayit" kablo kaydındaki damar adından, "yok" kayıtta yok). */
  function pinKaynaklari(b, a) {
    var pt = b.parcalar.filter(function (x) { return x.ad === a.hedef.parca; })[0]; if (!pt || !L.ciz.tahtaUcAdKaynak) return [];
    return a.hedef.noktalar.map(function (i) { var n = pt.noktalar.filter(function (m) { return m.i === i; })[0]; return n ? L.ciz.tahtaUcAdKaynak(pt, n) : "yok"; });
  }
  /* Pin sırası kayıtta yok: çok pinli fişin pini (yerleşimi yaygın düzen ya da bilinmiyor) ya da pin adı parça yüzünde yok.
     Çizimde "sıra temsilî" damgası; güvenilir işaret renk (renk çipi ve tel rengi vurgulu). */
  function siraTemsili(b, a) {
    if (!a || a.tur !== "uc") return false;
    var p = L.parca[a.hedef.parca], yu = (p && p.yuz_uclari) || [];
    if (pinKaynaklari(b, a).some(function (k) { return k !== "yuz"; })) return true;
    if (!p || !/^(yaygin-duzen|bilinmiyor)$/.test(p.guven || "")) return false;
    return a.hedef.noktalar.some(function (i) {
      var u = yu[i]; if (u && u.izgara) return true;   // m2 B3: 2 sıralı başlık (yaygın düzen): iki sıranın soldan sağa yeri kayıtta yok, çizimde temsilî
      if (!u || !/^konnekt/i.test(u.tur || "")) return false;
      return yu.filter(function (x) { return x.grup === u.grup && /^konnekt/i.test(x.tur || ""); }).length > 1;
    });
  }
  function cumleler(a) { return (a.gorunen && a.gorunen.cumleler) || a.cumleler || []; }
  function kisaCumleler(a) { return (a.gorunen && a.gorunen.kisa) || a.kisa || cumleler(a); }
  function rozetler(a) { return (a.gorunen && a.gorunen.rozet) || a.rozet || []; }
  /* Tam cümleler (kısa talimattan farklıysa) tahtanın altında: kısa talimatın bıraktığı ayrıntı (hedefin adı, yığın sırası, ilk ucun adımı) */
  /* Geniş ekranda (≥ 900 px) üst kartta tam cümle, alttaki kartta tam cümle yok; telefonda üstte kısa, altta tam (aynı cümle iki kez görünmez). */
  function tamCumle(a) {
    var c = cumleler(a), k = kisaCumleler(a);
    if (c.join("|") === k.join("|")) return "";
    return '<ol class="th-cumle th-cumle-tam th-dar">' + c.map(function (s) { return "<li>" + e(s) + "</li>"; }).join("") + "</ol>";
  }
  function talimat(b, a, tam) {
    var h = [], t0 = a.teller.length === 1 ? telBul(b, a.teller[0]) : null, rs = t0 && t0.renk.sinif && t0.renk.sinif !== "kayit" ? t0.renk.sinif : "";
    var ol = function (c, sinif) {
      return '<ol class="th-cumle' + (sinif || "") + '">' + c.map(function (s, i) {   // renk kayıtta değilse cümlede de damga
        return "<li>" + (i === 0 && t0 ? telOrnek(t0) + " " : "") + e(s) + (i === 0 && rs ? L.isaret(rs) : "") + "</li>";
      }).join("") + "</ol>";
    };
    var c = tam ? cumleler(a) : kisaCumleler(a), ayri = !tam && c.join("|") !== cumleler(a).join("|");
    h.push(ayri ? ol(c, " th-dar") + ol(cumleler(a), " th-genis") : ol(c));
    if (a.fis) {   // renk → pin, resimdeki pin sırasıyla; renk damgası bir kez (hepsi aynı sınıftaysa)
      var fs = fisSirali(b, a), sn = fs.liste.map(function (f) { return f.renk_sinif && f.renk_sinif !== "kayit" ? f.renk_sinif : ""; }), tekS = sn.every(function (x) { return x === sn[0]; }) ? sn[0] : null;
      h.push('<div class="th-fis-cip">' + (fs.yon ? '<span class="th-fis-yon">' + e(fs.yon) + "</span>" : "") + fs.liste.map(function (f, i) {
        return '<span><i class="sw" style="background:' + e(f.hex || "#9e9e9e") + '"></i><b>' + e(L.eksi(f.uc)) + "</b>" + (tekS === null && sn[i] ? L.isaret(sn[i]) : "") + "</span>";
      }).join("") + (tekS ? L.isaret(tekS) : "") + "</div>");
    }
    return '<div class="th-talimat' + (siraTemsili(b, a) ? " sira-temsili" : "") + '">' + h.join("") + "</div>";
  }
  /* Bu uca özgü ilk ekran satırları (köprü / Y ek, ucun dibindeki ara eleman, aynı klemense ikinci tel, ucun kart uyarısı): metin L.kart'tan */
  function ucSatirlari(a) { var k = kablo(a); return k && L.kart.tahtaUcSatirlari ? L.kart.tahtaUcSatirlari(k, a) : ""; }
  function durakOn(a) { var no = durakOnNo(a); return no != null ? L.kart.durakOnUyari(no) : ""; }   // se-duzelt-1: kapı geçmeden kapıdan sonraki uç
  function ucOzu(b, a) { return (tersMi(a) ? L.kart.tersKapi() : "") + durakOn(a) + talimat(b, a) + ucSatirlari(a) + serit(a, false, yiginOzu(a)); }
  function ucKarti(b, a) {
    var M = MB(b), h = [], k = kablo(a);
    h.push(tamCumle(a));
    h.push(telSatiri(b, a));
    if (siraTemsili(b, a)) h.push('<p class="th-not-sira">' + e(M.sira_temsili || "") + L.isaret("oneri") +
      (pinKaynaklari(b, a).indexOf("kayit") >= 0 && M.pin_ad_kayit ? " " + e(M.pin_ad_kayit) + L.isaret("kayit") : "") + "</p>");
    if (sirasizParca(a)) h.push('<p class="th-not-uc">' + e(/^Akü$/.test(a.hedef.parca) && M.aku_not ? M.aku_not : M.uc_yeri_not) + L.isaret("oneri") + "</p>");
    else if (a.port_temsili && M.uc_yon_yok) h.push('<p class="th-not-yon">' + e(M.uc_yon_yok) + L.isaret("oneri") + "</p>");   // parçanın yönü kayıtta yok: uç yeri temsilî
    if (a.pabuc_baska) h.push('<p class="th-pabuc"><b>' + e(M.pabuc_nereye) + "</b> " + e(nokta(a.pabuc_baska.metin)) + L.isaret(a.pabuc_baska.sinif) + "</p>");
    if (a.yigin_uyari && !rozetler(a).length) h.push('<p class="th-yigin">' + e((a.yigin_uyari.gorunen || a.yigin_uyari).metin) + L.isaret(a.yigin_uyari.sinif) + "</p>");   // rozetli adımda ilk ekranda (yiginOzu)
    a.uclar.forEach(function (u) { var d = damar(u.damar), mu = d && d.uclar[u.yan]; if (mu && mu.bara) h.push('<div class="th-yigin-liste">' + L.kart.yiginMini(mu, d) + "</div>"); });
    h.push(oburSatiri(b, a));
    h.push(onaylar(a));
    h.push('<p class="th-baglar"><a class="btn ince" href="' + href(b, a.no, "a") + '">' + e(M.yakindan) + '</a> <a class="btn ince" href="' + href(b, a.no, "b") + '">' +
      e(M.obur_uca_bak) + ' ›</a> <a class="btn ince" href="' + L.href.kablo(a.kablo, a.teller.length === 1 ? a.teller[0] : null) + '">' + e(a.kablo) + " kartı ›</a></p>");
    if (k) {   // sigorta satırı şeridin tam metninde (ilk ekranda çip; sayfada bir kez)
      var ob = L.kart.onceBakListe(k, null, {asama: a.asama});
      if (ob) h.push('<details class="th-once-bak"><summary>' + e(M.once_bak) + "</summary>" + ob + "</details>");
      var gor = {};
      a.uclar.forEach(function (u) {
        var d = damar(u.damar); if (!d || gor[d.etiket] || !((d.ara_elemanlar || []).length || (d.kart_ek && d.kart_ek.ara_eleman))) return; gor[d.etiket] = 1;   // kart ekindeki ara eleman da (ör. A02.1)
        h.push('<details class="th-ara-kutu"><summary>' + e((d.ara_elemanlar || []).length ? M.ara_baslik : M.ara_baslik_cizimsiz || M.ara_baslik) + "</summary>" + L.kart.araKutu(d) + "</details>");   // kart ekindeki eleman tahtada çizilmez
      });
    }
    h.push(tarif(a, false));
    return h.join("");
  }
  function asamaKarti(b, a) {
    var M = MG(), A = L.asama[a.asama], h = [];
    if (!A) return "";
    h.push('<h2 class="th-h">Aşama ' + e(A.no) + ". " + L.metin(A, "ad", {bagsiz: true}) + "</h2>");
    h.push(L.asamaDurKutusu(A));
    h.push("<p>" + e(yaz(M.asama_say, {n: a.uc_sayisi})) + "</p>");
    h.push(asamaListe(b, a.asama));
    if (!A.kablolar.length) h.push(L.asamaNotlari(A, true));   // kablosuz aşama: iş notları kutusuz liste (enerji veren maddeler de içinde; işaretlenecek liste değil)
    return h.join("");
  }
  /* Durak ve kapı adımı: kablosuz aşamanın notlarına nötr bağ (notlar bu tahtanın aşama adımında). Sayaç ve ⚠ yok: notların bir kısmı enerji
     verildikten sonra yapılır; kapıdan önce "tamamla" denmez, kişi kapıdan geri gönderilmez. */
  function asamaNotSatiri(b, a) {
    var A = L.asama[a.asama], as = b.adimlar.filter(function (x) { return x.tur === "asama" && x.asama === a.asama; })[0];
    var var_ = A && !A.kablolar.length && (L.gor(A, "adim_notlari") || []).some(function (n) { return !/^DUR\b/.test(n); });
    return var_ && as ? '<p class="th-asama-not"><a href="' + href(b, as.no) + '">' + e(yaz(MG().asama_not_bag, {asama: A.no, no: as.no})) + "</a>" + L.isaret("oneri") + "</p>" : "";
  }
  function asamaAlt(b, a) {
    var A = L.asama[a.asama]; if (!A) return "";
    return L.kapiSeridi(A.no) + '<p><a class="btn ince" href="' + L.href.asama(A.no) + '">Aşama ' + e(A.no) + " sayfası ›</a></p>";
  }
  function ucSayisi(b, asama) { var x = b.adimlar.filter(function (y) { return y.tur === "asama" && y.asama === asama; })[0]; return x ? x.uc_sayisi : 0; }
  function asamaListe(b, asama) {   // bu aşamada bu tahtada takılacak teller: renk, kimlik, nereye (kısa liste)
    var gor = {}, l = [];
    b.adimlar.forEach(function (x) {
      if (x.tur !== "uc" || x.asama !== asama) return;
      x.teller.forEach(function (tk) {
        if (gor[tk]) return; gor[tk] = 1;
        var t = telBul(b, tk); if (!t) return;
        l.push('<li><a href="' + href(b, x.no) + '">' + telOrnek(t) + ' <b class="kod">' + e(t.damar) + "</b> → " + e(L.parcaAd(x.hedef.parca)) + "</a></li>");
      });
    });
    return l.length ? '<ul class="th-asama-tel">' + l.join("") + "</ul>" : "";
  }
  function kopruKarti(b, a) {
    var M = MG(), p = L.parca[a.bara], kp = p && p.bara && p.bara.kopruler;
    var kay = kp ? yaz(M.kopru_kayit, {adet: kp.adet, awg: kp.awg, renk: kp.renk, boy: kp.boy_mm, pabuc: L.temiz(kp.pabuc || "")}) : "";
    var sp = (p && p.bara && p.bara.saplamalar) || [], ad = {}, ciftler = [], gor = {};
    sp.forEach(function (s, i) { ad[i + 1] = s.kisaltma; });
    sp.forEach(function (s) { (s.kopru_uclari || []).forEach(function (k) { if (gor[k]) return; gor[k] = 1; var m = /^(\d+)\D+(\d+)$/.exec(k); if (m) ciftler.push((ad[m[1]] || m[1]) + "–" + (ad[m[2]] || m[2])); }); });
    return '<h2 class="th-h">' + e(L.parcaAd(a.bara)) + "</h2><p>" + e(M.kopru) + L.isaret("oneri") + "</p>" +
      (ciftler.length ? '<p class="th-kopru-cift">' + ciftler.map(function (c) { return '<span class="th-cift">' + e(c) + "</span>"; }).join("") + "</p>" : "") +
      (kay ? '<p class="th-kopru-kayit"><b>' + e(kay) + "</b>" + L.isaret((p.bara && p.bara.sinif) || "kayit") + "</p>" : "") + "<p>" + e(M.kopru_tel) + "</p>" +
      '<p><a class="btn ince" href="' + L.href.parca(a.bara) + '">' + e(L.parcaAd(a.bara)) + " sayfası ›</a></p>";
  }
  function durKarti(b, a) {
    var k = kablo(a); if (!k) return "";
    return '<h2 class="th-h"><span class="kod">' + e(k.kimlik) + "</span> " + e(L.gor(k, "ad")) + "</h2>" + L.kart.g01UstBlok(k) + L.kart.durBlok(k) +
      '<p><a class="btn ince" href="' + L.href.kablo(k.kimlik) + '">' + e(k.kimlik) + " kartı ›</a></p>";
  }
  /* Başka bölgedeki uç: o bölgenin tahtası hazırsa o ucun adımına bağ (yoksa boş; kablo kartı bağı ayrıca yazılı). */
  function uzakAdim(an) {
    var v = (TM().uclar || {})[an], ob = v && v.hazir && v.adim ? bolgeBul(v.bolge) : null;
    return ob ? ' <a class="atif th-uzak-adim" href="' + href(ob, v.adim) + '">' + e(ob.gorunen.ad) + " · " + e(yaz(MG().disari_adim || "adım {no} ›", {no: v.adim})) + "</a>" : "";
  }
  function oburAdim(o) { return o && !o.bolgede ? uzakAdim(o.anahtar) : ""; }
  /* Bölge dışı uç listesi: her uç kendi kutusuyla (u: anahtarı, kartla aynı depo); sayaç işaretli / toplam. */
  function disariListe(b, a, sayacsiz) {   // sayacsiz: sayaç listenin üstünde zaten yazılı ("önce" adımı)
    var M = MG();
    return (sayacsiz ? "" : '<p class="th-disari-say"><span data-say="tahta-disari" data-arg="' + e(b.kimlik + "|" + a.no) + '"></span></p>') + '<ul class="th-baska th-disari">' + a.bolge_disi.map(function (x) {
      return "<li>" + L.onay(x.anahtar, '<b class="kod">' + e(x.damar) + "</b> " + e(x.taraf) + " → " + e(L.parcaAd(x.parca)) + ' <span class="kucuk">(' + e(bolgeAdi(x.bolge)) + ")</span>") +
        (x.tahtada === false ? ' <span class="kucuk th-tahtasiz">· ' + e(M.kapi_tahtasiz) + "</span>" : "") + " " + L.kabloBag(x.kablo, x.damar, x.kablo + " kartı ›") + uzakAdim(x.anahtar) + "</li>";
    }).join("") + "</ul>";
  }
  /* "Önce" adımının sonraki ölçüm adımları: "adım 82 (kapı 10 alt adım 1) ve adım 83 (alt adım 2)" (K6.5: hangi adım olduğu yazılı). */
  function onceOlcumYazi(a) {
    var M = MG(), l = a.olcum_adimlari || [];
    // kapı sırası eki: "alt adım 1 ve 2" sözü yalnız ilk enerji kapısının (kapı 10) alt adımları; öbür kapıda genel söz, alt adımsız ölçüm adımında madde no'ları
    var ie = TM().ilk_enerji;
    if (!l.length) return yaz(ie && a.kapi_no !== ie.kapi_no && M.once_olcum_yok_genel ? M.once_olcum_yok_genel : M.once_olcum_yok, {kapi: a.kapi_no || ""});
    return l.map(function (x, i) {
      return x.alt_adim == null && x.madde && M.once_olcum_madde ? yaz(M.once_olcum_madde, {no: x.no, kapi: a.kapi_no || "", madde: L.kart.maddeYazi(x.madde)}) :
        yaz(i ? M.once_olcum_ek : M.once_olcum, {no: x.no, kapi: a.kapi_no || "", alt: x.alt_adim});
    }).join(" ve ");
  }
  L.tahtaOnceOlcumYazi = onceOlcumYazi;   // sınama (tahta_sina.js 13o)
  function onceKarti(b, a) {
    var M = MB(b), g = L.kapi[a.kapi_no], A = L.asama[a.asama], h = [], n = a.bolge_disi.length, kn = 0, kt = 0;
    // kapanış düzeltmesi 2 (küçük): bölgenin başlığı ("Bu tahtanın uçları bitti") yalnız bu aşamanın bu adımdan önceki uçları takılıyken; değilse kaç uç takılı
    b.adimlar.forEach(function (x) { if (x.tur === "uc" && x.no < a.no && x.asama === a.asama) x.uclar.forEach(function (u) { kt++; if (L.depo.al(u.anahtar)) kn++; }); });
    h.push('<h2 class="th-h">' + e(kn < kt && M.kapi_eksik ? yaz(M.kapi_eksik, {asama: a.asama, n: kn, t: kt}) : M.once_baslik) + "</h2>");
    if (tersMi(a)) h.push(L.kart.tersKapi());
    h.push("<p>" + e(yaz(M.once_giris, {kapi: a.kapi_no || "", olcum: onceOlcumYazi(a)})) + L.isaret(a.sinif || "oneri") + "</p>");
    // ilk kapı: bütün bölgelerin sayacı ve ilk eksik bağı (yazı L.kart'ta); depo değişince yenilenir
    if (a.enerji_kapisi) h.push('<div data-say="tahta-durak" data-arg="' + e(b.kimlik + "|" + a.no) + '"></div>');
    // ölçüm adımı bağı kutudan sonra (kapanış düzeltmesi 1: eksik listesi önce okunur; hedef adım eksikken perdeli)
    if (!(a.olcum_adimlari || []).length) h.push(kapiAltBag(b, a));
    if (n) {   // listenin kaç madde olduğu ve kaçı işaretli ilk ekranda; uzunsa kaydırılacağı yazılı
      h.push('<p class="th-once-say"><b>' + e(yaz(M.once_liste_say, {n: n})) + '</b> · <span data-say="tahta-disari" data-arg="' + e(b.kimlik + "|" + a.no) + '"></span>' +
        (n > 3 ? ' <span class="kucuk">' + e(M.once_kaydir) + "</span>" : "") + "</p>");
      h.push(disariListe(b, a, true));
    }
    var notlar = A ? L.gor(A, "adim_notlari") || [] : [];
    if (a.not_i != null && notlar[a.not_i]) h.push('<p class="th-kayit-not">' + L.metinS(notlar[a.not_i]) + L.isaret((A.adim_notlari_sinif || [])[a.not_i] || "kayit") + "</p>");
    h.push(asamaNotSatiri(b, a));
    if (g) h.push('<p><a class="btn ince" href="' + L.href.kapi(g.no) + '">' + e(L.gor(g, "ad")) + ' ›</a> <span data-say="kapi-durum" data-arg="' + g.no + '"></span></p>');
    return h.join("");
  }
  /* Kapı ölçümünün bir alt adımı (tahtada ayrı adım): satırlar kapı sayfasındakinin aynısı (L.kapiOlcumBlok; aynı kutular). */
  function olcumKarti(b, a) {
    var M = MG(), g = L.kapi[a.kapi_no], h = [];
    // kapı sırası eki: alt adımı olmayan kapıda başlık madde no'larıyla ("Kapı 11 · madde 1–4")
    h.push('<h2 class="th-h">' + e(a.alt_adim == null && a.madde && M.olcum_baslik_madde ? yaz(M.olcum_baslik_madde, {kapi: a.kapi_no, madde: L.kart.maddeYazi(a.madde)}) :
      yaz(M.olcum_baslik, {kapi: a.kapi_no, alt: a.alt_adim})) + "</h2>");
    if (tersMi(a)) h.push(L.kart.tersKapi());
    if (durakTersMi(a.kapi_no)) h.push(L.kart.durakTers(durakGirdi(a.kapi_no), L.kapi[a.kapi_no]));
    h.push("<p>" + e(yaz(M.olcum_giris, {kapi: a.kapi_no})) + L.isaret(a.sinif || "oneri") + ' <span data-say="tahta-olcum" data-arg="' + e(b.kimlik + "|" + a.no) + '"></span></p>');
    // kapanış düzeltmesi 1: enerji kapısı eksikken kapı sayfasındaki gibi kutu ve onaylı perde (bu adıma durağı atlayan bağla da gelinir: etek 14 / 15,
    // arama, geçmiş); tehlike yazısı ve aletler perdenin önünde, ölçüm satırları arkasında; kutu, perde ve onay metni 66-kapi.js / L.kart'tan (tek kopya)
    var ed = g && g.enerji_var && L.tahtaKapiDurumu ? L.tahtaKapiDurumu(g.no) : null, ep = !!(ed && !ed.tamam);
    if (g) h.push((ep ? L.kapiEnerjiKutusu(g) : "") + L.kapiOlcumBlok(g, a.olcumler, {perde: ep}));
    if (g) h.push('<p><a class="btn ince" href="' + L.href.kapi(g.no) + '">' + e(L.gor(g, "ad")) + ' ›</a> <span data-say="kapi-durum" data-arg="' + g.no + '"></span></p>');
    return h.join("");
  }
  function kapiKarti(b, a) {
    var M = MG(), g = L.kapi[a.kapi_no], h = [], kn = 0, kt = 0, tn = 0, tt = 0, ks = a.durak ? durakGirdi(a.kapi_no) : null;
    // "bitti" yalnız bu tahtada bu aşamanın bütün uçları takılıyken; değilse kaç ucun takılı olduğu (m1 B2). Kapı sırası eki: durak kapı adımında
    // (kapıdan sonra takılacak uçlar bu tahtada, adımdan sonra) sayım ve "uçlar bitince" sözü yalnız kapı adımından önceki uçlar; karar bekleyen uç (bağlanmaz) sayılmaz
    b.adimlar.forEach(function (x) {
      if (x.tur === "uc" && x.asama === a.asama && !(ks && x.karar)) x.uclar.forEach(function (u) { var t = !!L.depo.al(u.anahtar); tt++; if (t) tn++; if (!ks || x.no < a.no) { kt++; if (t) kn++; } });
    });
    h.push('<h2 class="th-h">' + e(ks && tn < tt ? yaz(kn < kt ? M.kapi_once_eksik : M.kapi_once_bitti, {kapi: a.kapi_no, n: kn, t: kt}) :
      kn < kt && M.kapi_eksik ? yaz(M.kapi_eksik, {asama: a.asama, n: kn, t: kt}) : yaz(M.kapi_bitti, {asama: a.asama})) + "</h2>");
    if (tersMi(a)) h.push(L.kart.tersKapiListe ? L.kart.tersKapiListe() : L.kart.tersKapi());   // kapı adımına uygun metin (L.kart, tek kopya)
    if (ks && durakTersMi(a.kapi_no)) h.push(L.kart.durakTers(ks, g));
    if (g && L.kapiEnerjiRozet) h.push('<div class="rozetler">' + L.kapiEnerjiRozet(g) + "</div>");
    // kapanış düzeltmesi 2 (küçük): uçlar bu tahtada bitmiş ama enerjili kapının enerji kapısı (bütün bölgeler, önceki kapılar) eksikse "Şimdi" denmez; eksik sayısı L.kart'tan
    var ed = g && g.enerji_var && L.tahtaKapiDurumu ? L.tahtaKapiDurumu(g.no) : null, ee = kn >= kt && ed && !ed.tamam;
    var git = ks ? (kn < kt ? M.kapi_git_eksik : L.kapiGecti(a.kapi_no) ? M.kapi_durak_gecti : M.kapi_isaretle) : kn < kt && M.kapi_git_eksik ? M.kapi_git_eksik : M.kapi_git;
    if (g) h.push('<p class="th-kapi">' + e(ee ? L.kart.kapiEnerjiCumle(g.no) : yaz(git, {kapi: g.no})) + (ee ? ' <span class="th-alt-bag-eksik">' + e(L.kart.enerjiEksikKisa(ed)) + "</span>" : "") +
      ' <a class="btn ana" href="' + L.href.kapi(g.no) + '">' + e(L.gor(g, "ad")) + " ›</a> " +
      '<span data-say="kapi-durum" data-arg="' + g.no + '"></span></p>');
    if (ks && g) {   // kapı sırası eki: kayıt alıntısı, geçmezse notu (kayıt), geçti kutusu (kapı sayfasıyla aynı; enerji kapısı eksikse perdeli), kesme tarifi, sonraki uçlar
      h.push(L.kart.durakAlinti(ks) + L.kapiGecmezse(g) + '<div class="kapi-son th-kapi-son">' + L.kapiGectiKutu(g, {perde: !!(ed && !ed.tamam)}) + "</div>" + L.kart.durakKes(ks, g));
      h.push('<p class="th-durak-sonra">' + e(yaz(M.kapi_durak_sonra, {kapi: g.no})) + ": " + (a.sonra || []).map(function (an) {
        var v = (TM().uclar || {})[an] || {}, no = dizin(b).ucAdim[an];
        return no ? '<a href="' + href(b, no) + '">' + e(v.damar + " " + v.taraf) + " · adım " + no + "</a>" : e(v.damar + " " + v.taraf);
      }).join(" · ") + L.isaret("oneri") + "</p>");
    }
    h.push(kapiAltBag(b, a));
    h.push(asamaNotSatiri(b, a));
    if (a.bolge_disi.length) h.push("<p>" + e(M.kapi_baska) + "</p>" + disariListe(b, a));
    return h.join("");
  }
  /* m2 B4: kapının ölçüm alt adımları başka hazır tahtadaysa (etek → güç paneli) o adımlara bağ; metin L.kart.kapiAltBaglari. Durakta (enerji kapısı
     adımı) eksik sayısı aynı sayfadaki kutuda; kapı adımında bağın yanında. */
  function kapiAltBag(b, a) {
    var l = [], ie = TM().ilk_enerji;
    (TM().bolgeler || []).forEach(function (x) {
      if (!x.hazir || x.kimlik === b.kimlik) return;
      x.adimlar.forEach(function (y) { if (y.tur === "olcum" && y.kapi_no === a.kapi_no) l.push({href: href(x, y.no), bolge: x.gorunen.ad, no: y.no, alt: y.alt_adim, madde: y.madde}); });
    });
    var d = l.length && !a.enerji_kapisi && ie && a.kapi_no === ie.kapi_no ? kapiDurumu() : null;
    return L.kart.kapiAltBaglari(a.kapi_no, l, d);
  }
  L.tahtaKapiAltBag = kapiAltBag;
  function kapiAlt(b, a) {
    var M = MG(), A = L.asama[a.asama], ls = asamaListe(b, a.asama);   // bu aşamada bu tahtada takılan teller (aşama adımındaki kısa liste; D6)
    return (ls ? "<p><b>" + e(yaz(M.asama_say, {n: ucSayisi(b, a.asama)})) + "</b></p>" + ls : "") +
      (A ? '<details class="th-kapi-kartlar"><summary>' + e(M.kapi_kartlar) + "</summary>" + L.asamaKablolari(A) + "</details>" : "");
  }
  function sonKarti(b) {
    var M = MG();
    // "Bütün tahta" alt çubuğun büyük düğmesinde (aynı bağ iki kez çıkmaz; D7)
    return '<h2 class="th-h">' + e(M.son) + '</h2><div data-say="tahta-son" data-arg="' + e(b.kimlik) + '"></div>' +
      '<p><a class="btn" href="#tahta">' + e(M.bolge_liste) + " ›</a></p>";
  }

  /* ---------- tahta çerçevesi: üstte yön, altta yön satırı + küçük harita + bütün tahta düğmesi (yazıların üstüne binmez) ---------- */
  /* Çerçeve sözleri katın bakışından (uret.py): üstte / altta nerede durulduğu, yanlarda sağ / sol (arkadan bakışta yer değiştirir). */
  function cerceve(b, n, kip, harf, altEk, rozet) {   // rozet: tahtanın üst satırında tek bilgi (yığın sırası "alttan 2. pabuç")
    var K = bakisi(b, n ? adimBul(b, n) : null);
    if (karisik(b)) K = {sol: "", sag: "", ust: "", alt: ""};   // katlar ayrı bakışta: yazıyı çizim kurar (L.tahtaPlan cerceve; görünen tek kat ya da boş)
    return '<div class="th-cerceve"><div class="th-yon"><span data-th-yon="sol">' + e(K.sol) + "</span>" + (rozet || []).map(function (r) { return '<span class="th-yon-rozet">' + e(r) + "</span>"; }).join("") +
      '<b data-th-yon="ust">' + e(K.ust) + '</b><span data-th-yon="sag">' + e(K.sag) + "</span></div>" +
      '<div class="th-tahta" data-ciz="tahta" data-bolge="' + e(b.kimlik) + '" data-adim="' + (n || 0) + '" data-kip="' + e(kip || "") + '"' +
      (harf ? ' data-harf="' + harf + '"' : "") + '></div>' + (altEk || "") + '<div class="th-yon th-yon-alt"><span class="th-arac-sol"></span><b data-th-yon="alt">' + e(K.alt) + '</b><span class="th-arac-sag"></span></div></div>';
  }
  /* Tel yolu cümlesi geçit sınıfına göre: adımın telleri (uç adımı; öbür adımlarda bütün tahta) kayıtta yeri olmayan bir geçitten
     geçiyorsa "gerçek geçiş yeri kayıtta yok"; bütün geçitleri kayıtlıysa (kayıt / aynı plaka) öyle; geçitsizse yalnız "temsilî". */
  function telYoluCumle(b, a) {
    var M = MG(), gs = {}, tl = a && a.tur === "uc" ? a.teller.map(function (tk) { return telBul(b, tk); }).filter(Boolean) : b.teller;
    tl.forEach(function (t) {
      (t.uclar || []).forEach(function (u) { if (u.gecit) gs[u.gecit] = 1; });
      (t.yol || []).forEach(function (y) { if (y.gecit) gs[y.gecit] = 1; });
    });
    var sn = Object.keys(gs).map(function (k) { var g = b.gecitler.filter(function (x) { return x.kimlik === k; })[0]; return g ? g.sinif : "bilinmiyor"; });
    if (!sn.length) return M.tel_yolu_ici || M.tel_yolu;
    if (sn.indexOf("bilinmiyor") < 0) return M.tel_yolu_kayitli || M.tel_yolu;
    // uç olmayan sayfa (bütün tahta): kayıtlı ve yeri kayıtta olmayan geçit birlikteyse ikisini de söyler
    return !(a && a.tur === "uc") && M.tel_yolu_karisik && sn.some(function (x) { return x !== "bilinmiyor"; }) ? M.tel_yolu_karisik : M.tel_yolu;
  }
  L.tahtaTelYoluCumle = telYoluCumle;   // sınama (tahta_sina.js)
  function cerceveNot(b, a) {   // "ekranı ters çevir" yalnız üstten bakışta (bakış sözünde ters_cevir yalnız orada var)
    // ölçek sözü bölgenin sözünden (MB): yeri temsilî çizilen bölge (çalışılan taraf kayıtta yok) "yer doğru" demez (m1 B3)
    var M = MG(), K = bakisi(b, a), O = MB(b).olcek || M.olcek;
    return '<p class="th-not">' + e(K.cumle) + " " + e(M.sag_sol_kisa) + " " + e(K.ters_cevir || "") + " <b>" + e(O) + "</b> " + e(telYoluCumle(b, a)) + L.isaret("oneri") +
      ' <span class="th-lejant"><span class="th-l-yaklasik">≈</span> ' + e(M.yer_yaklasik) + ' · <span class="th-l-yok"></span> ' + e(M.yer_yok) + "</span></p>";
  }
  function ustYol(b, son) {
    return '<div class="ust-yol"><a href="#tahta">' + e(MG().baslik) + "</a><span>›</span>" + (son ? '<a href="' + href(b) + '">' + e(b.gorunen.ad) + "</a><span>›</span><span>" + son + "</span>" :
      "<span>" + e(b.gorunen.ad) + "</span>") + "</div>";
  }
  function altCubuk(b, a, geriHref, geriMetin, yakinMi) {
    var M = MG(), N = b.adimlar.length, arg = b.kimlik + "|" + a.no + (yakinMi ? "|y" : "");
    var dk = a.tur === "kapi" && !!a.durak;   // kapı sırası eki: durak kapı adımı da onaylı durak (gizli ▶ yok; "Sıradaki" kapı geçmeden ayrı onay ister)
    var ileri = a.tur === "uc" && a.no < N ? '<a class="btn th-ileri" data-ok="sonraki" href="' + href(b, a.no + 1) + '"><span data-say="tahta-ileri" data-arg="' + e(arg) + '"></span></a>' :
      a.no < N && a.tur !== "dur" && a.tur !== "once" && a.tur !== "olcum" && !dk ? '<a class="th-gizli-ok" data-ok="sonraki" href="' + href(b, a.no + 1) + '" hidden></a>' : "";
    // "önce" ve ölçüm adımı (onaylı durak): düğmenin yanında eksik olan yazar (işaretsiz uç, ilk kapının eksikleri, boş ölçüm);
    // akü ucu adımı: ilk kapı eksikse Taktım'dan önce aynı kısa satır (K4; metin L.kart.enerjiEksikKisa)
    var akuAdim = a.tur === "uc" && a.uclar.some(function (u) { return L.tahtaAkuUcuMu(u.anahtar); });
    var durakUc = a.tur === "uc" && a.uclar.some(function (u) { return kapiSonraKapi(u.anahtar) != null; });   // se-duzelt-1: kapıdan sonraki uç adımı
    var onceUy = a.tur === "once" || a.tur === "olcum" || akuAdim || dk || durakUc ? '<span class="th-alt-uyari" data-say="tahta-once-uyari" data-arg="' + e(b.kimlik + "|" + a.no) + '"></span>' : "";
    return '<div class="alt-cubuk-ic th-alt' + (a.tur === "uc" ? "" : " tek") + (onceUy ? " uyarili" : "") + '">' + onceUy + '<a class="btn" data-ok="onceki" href="' + (geriHref || (a.no > 1 ? href(b, a.no - 1) : href(b))) + '">' + e(geriMetin || M.geri) + "</a>" +
      '<button type="button" class="btn ana th-tak" data-th-tak="' + e(arg) + '"><span data-say="tahta-tak" data-arg="' + e(arg) + '"></span></button>' + ileri + "</div>";
  }
  /* Öbür uç sayfası (/b): o uç bu adımda takılmaz; tek düğme "Tahtaya dön" (D1: "Bu ucu taktım" yok). */
  function donCubuk(b, a) {
    return '<div class="alt-cubuk-ic th-alt tek"><a class="btn ana th-tak" data-ok="onceki" href="' + href(b, a.no) + '">' + e(MG().tahtaya_don) + "</a></div>";
  }

  /* ---------- sayfalar ---------- */
  /* Bölgeler ilk uçlarının takılacağı aşamaya göre (model.tahta.bolgeler[].asamalar; eşitse konum sırası). */
  function bolgeSirali() {
    return TM().bolgeler.map(function (b, i) { return {b: b, i: i}; }).sort(function (p, q) {
      var a = (p.b.asamalar || [])[0], c = (q.b.asamalar || [])[0];
      return (a == null ? 99 : a) - (c == null ? 99 : c) || p.i - q.i;
    }).map(function (x) { return x.b; });
  }
  function liste() {
    var M = MG(), h = ['<div class="sayfa th-sayfa">'];
    h.push('<h1 class="kb-baslik">' + e(M.baslik) + "</h1><p>" + e(M.giris) + "</p>");
    h.push('<p class="th-siradaki" data-say="tahta-siradaki"></p>');
    h.push('<div class="bolum-baslik">' + e(M.bolge_liste) + '</div><p class="kucuk">' + e(M.liste_sira || "") + '</p><div class="liste">' + bolgeSirali().map(function (b) {
      var as = b.asamalar || [], at = as.length ? (as[0] === as[1] ? yaz(M.liste_asama, {a: as[0]}) : yaz(M.liste_asamalar, {a: as[0], b: as[1]})) : "";
      var ic = '<span class="kd">' + (b.hazir ? "▶" : "·") + "</span><span><span class=\"ad\">" + e(b.gorunen.ad) + '</span><span class="meta">' + (at ? "<span>" + e(at) + "</span>" : "") +
        "<span>" + e(yaz(M.liste_uc, {n: b.uc_sayisi || 0})) + "</span><span>" + b.parca_sayisi +
        " parça</span><span>" + (b.kablo_sayisi != null ? b.kablo_sayisi : (b.sayimlar && b.sayimlar.kablo) || b.demet_kablo_sayisi) + " kablo</span><span>" + e(b.hazir ? M.hazir : M.hazir_degil) + "</span></span></span>" +
        (b.hazir ? '<span class="dr" data-say="tahta-ilerleme-kisa" data-arg="' + e(b.kimlik) + '"></span>' : "<span></span>");
      return b.hazir ? '<a class="ls th-ls" href="' + href(b) + '">' + ic + "</a>" : '<div class="ls th-ls bos">' + ic + "</div>";
    }).join("") + "</div></div>");
    return {baslik: M.baslik, bolum: "tahta", html: h.join("")};
  }
  function giris(b) {
    var M = MB(b), ilk = ilkEksik(b), s = ucSay(b), h = ['<div class="sayfa th-sayfa">'];
    var bb = b.metinler && (b.metinler.gorunen || b.metinler).baslik;   // bölge dosyası isterse kendi başlığını verir
    h.push(ustYol(b));
    h.push('<h1 class="kb-baslik">' + e(bb || MG().baslik + ": " + b.gorunen.ad) + "</h1><p>" + e(M.giris) + "</p>");
    // katlar ayrı bakışla çiziliyorsa girişte her katın nerede durularak çalışıldığı (tek bakışta çerçeve notu yeter)
    var bk = {}; b.katlar.forEach(function (k) { if (k.bakis) bk[k.bakis.tur] = 1; });
    if (Object.keys(bk).length > 1) h.push('<ul class="th-bakis-giris">' + b.katlar.map(function (k) {
      var x = k.bakis.gorunen || k.bakis; return "<li><b>" + e((k.gorunen && k.gorunen.ad) || k.kimlik) + ":</b> " + e(x.cumle || "") + "</li>";
    }).join("") + "</ul>");
    h.push('<div data-say="tahta-ilerleme" data-arg="' + e(b.kimlik) + '"></div>');
    var ih = eksikHedef(b, ilk);   // akü ucu / önündeki DUR (m1 A3, B1)
    h.push('<p class="th-basla">' + (s.n && ilk ? '<a class="btn ana th-buyuk" href="' + ihHref(ih) + '">' + e(M.devam) + " · " + (ih.neden === "kapi" ? e(ih.yazi) + " ›" :
      (ih.b !== b ? e(ih.b.gorunen.ad) + " · " : "") + "adım " + ih.a.no + " ›") + '</a> <a class="btn" href="' + href(b, 1) + '">' +
      e(M.basla) + "</a>" : '<a class="btn ana th-buyuk" href="' + href(b, 1) + '">' + e(M.basla) + " ›</a>") + "</p>");
    h.push('<div class="th-duzen"><div class="th-sol">' + cerceve(b, 0, "genel") + cerceveNot(b, null) + '</div><div class="th-sag"><div class="kart th-kart">');
    var as = [];
    b.adimlar.forEach(function (a) { if (a.tur === "asama") as.push(a); });
    h.push('<div class="bolum-baslik">Aşamalar</div><ul class="th-asamalar">' + as.map(function (a) {
      var A = L.asama[a.asama], kp = L.kapiAsama[a.asama];
      return '<li><a href="' + href(b, a.no) + '">Aşama ' + a.asama + (A ? ". " + L.metin(A, "ad", {bagsiz: true}) : "") + "</a> <span class=\"kucuk\">" + a.uc_sayisi + " uç</span>" +
        (kp ? ' · <a class="atif" href="' + L.href.kapi(kp.no) + '">kapı ' + kp.no + '</a> <span data-say="kapi-durum" data-arg="' + kp.no + '"></span>' : "") + "</li>";
    }).join("") + "</ul>");
    h.push('<p><a class="btn ince" href="' + href(b, 0, "tum") + '">' + e(M.tum) + " ›</a></p></div></div></div></div>");
    return {baslik: M.baslik + " · " + b.gorunen.ad, bolum: "tahta", html: h.join("")};
  }
  function tum(b) {
    var M = MG(), h = ['<div class="sayfa th-sayfa">'];
    h.push(ustYol(b, e(M.tum)));
    h.push('<div data-say="tahta-ilerleme" data-arg="' + e(b.kimlik) + '"></div>');
    h.push('<div class="th-duzen"><div class="th-sol">' + cerceve(b, 0, "genel") + cerceveNot(b, null) + '</div><div class="th-sag"><div class="kart th-kart">' +
      '<div data-say="tahta-son" data-arg="' + e(b.kimlik) + '"></div></div></div></div></div>');
    return {baslik: M.tum + " · " + b.gorunen.ad, bolum: "tahta", html: h.join("")};
  }
  function adimSayfa(b, a) {
    var M = MG(), N = b.adimlar.length, oz, kart = "", altEk = "", rz = null;
    if (a.tur === "uc") {   // pin sırası kayıtta yoksa çizimin üst satırında "sıra temsilî" damgası
      oz = ucOzu(b, a); kart = ucKarti(b, a); altEk = oburKutu(b, a); rz = rozetler(a).slice();
      if (siraTemsili(b, a) && M.sira_temsili_damga) rz.push(M.sira_temsili_damga);
    }
    else if (a.tur === "asama") { oz = asamaKarti(b, a); kart = asamaAlt(b, a); }
    else if (a.tur === "kopru") oz = kopruKarti(b, a);
    else if (a.tur === "dur") oz = durKarti(b, a);
    else if (a.tur === "kapi") { oz = kapiKarti(b, a); kart = kapiAlt(b, a); }
    else if (a.tur === "once") oz = onceKarti(b, a);
    else if (a.tur === "olcum") oz = olcumKarti(b, a);
    else oz = sonKarti(b);
    if (a.asama && a.tur !== "asama") kart += L.kapiSeridi(a.asama);
    var h = ['<div class="sayfa alt-cubuklu th-sayfa th-adim-sayfa th-adim-' + a.tur + '">'];
    h.push(ustYol(b, "<b>Adım " + a.no + "</b> / " + N + (a.asama ? " · aşama " + a.asama : "") + ' · <span data-say="tahta-ilerleme-kisa" data-arg="' + e(b.kimlik) + '"></span>'));
    h.push('<div class="th-duzen"><div class="th-ozet kart th-kart th-' + a.tur + '">' + oz + '</div><div class="th-sol">' + cerceve(b, a.no, "", null, altEk, rz) + "</div>" +
      '<div class="th-sag">' + (kart ? '<div class="kart th-kart">' + kart + "</div>" : "") + cerceveNot(b, a) + "</div></div></div>");
    return {baslik: "Adım " + a.no + " · " + M.baslik, bolum: "tahta", html: h.join(""), altCubuk: altCubuk(b, a),
      sonra: function (kok) {   // geniş ekranda şerit açık (yer var); telefonda kapalı, dokununca açılır
        if (window.innerWidth >= 900) kok.querySelectorAll("[data-th-serit]").forEach(function (d) { d.open = true; });
      }};
  }
  function yakin(b, a, harf) {
    var M = MG(), h = ['<div class="sayfa alt-cubuklu th-sayfa th-yakin-sayfa">'];
    if (a.tur !== "uc") return adimSayfa(b, a);
    h.push(ustYol(b, "adım " + a.no + " · " + e(harf === "a" ? M.bu_uc : M.obur_uc_satir)));
    var uclar = harf === "a" ? a.uclar.map(function (u, i) { return {damar: u.damar, yan: u.yan, parca: a.hedef.parca, bolgede: true, nokta_i: a.hedef.noktalar[i]}; }) : a.obur;
    var bolgede = uclar.some(function (u) { return u.bolgede; });
    h.push('<div class="th-duzen"><div class="th-ozet kart th-kart">' + (harf === "a" ? durakOn(a) + talimat(b, a, true) + ucSatirlari(a) + serit(a) : oburSatiri(b, a)) + "</div>");
    h.push('<div class="th-sol">' + (bolgede ? cerceve(b, a.no, "yakin", harf) : '<div class="th-baska-not kart"><p><b>' + e(M.baska_tahta) + "</b></p>" + oburKutu(b, a) + "</div>") +
      '</div><div class="th-sag"><div class="kart th-kart">');
    if (harf === "a") h.push(guvenlik(a) + ucCanli(a) + kararlar(a));
    var k = kablo(a), gor = {};
    uclar.forEach(function (u) {
      var p = L.parca[u.parca];
      if (!p || gor[p.ad]) return;
      gor[p.ad] = 1;
      var v = {}; uclar.forEach(function (x) { v[x.damar] = true; });
      var tp = (p.bara || p.sigorta || p.cizim === "yuz") ? null : b.parcalar.filter(function (x) { return x.ad === p.ad; })[0];
      if (tp) h.push('<div class="th-yuz th-yuz-tahta">' + parcaResmi(b, a, tp, uclar.filter(function (x) { return x.parca === p.ad; }), harf) + "</div>");
      else h.push('<div class="th-yuz' + (harf === "b" ? " obur" : "") + '">' + L.ciz.yuz(p, {vurgu: v}) + "</div>");   // /b: öbür uç mavi (pembe yalnız şimdi takılan uç; D3)
    });
    if (k) h.push('<div class="damar th-uc-blok">' + uclar.map(function (u) { var d = damar(u.damar); return d ? L.kart.ucYakin(k, d, u.yan, {asama: a.asama}) : ""; }).join("") + "</div>");
    if (!k && harf === "a") h.push(onaylar(a));   // kart bloğunun kendi "takıldı" kutusu varken ikinci kutu yok
    h.push("</div></div></div></div>");
    return {baslik: "Adım " + a.no + " · " + M.baslik, bolum: "tahta", html: h.join(""),
      altCubuk: harf === "a" ? altCubuk(b, a, href(b, a.no), M.tahtaya_don, true) : donCubuk(b, a),
      sonra: function (kok) {
        if (L.yuzOlcekDenetle) L.yuzOlcekDenetle(kok);
        // bara yüzü yatay kayar: vurgulu saplama ortada görünsün
        kok.querySelectorAll(".th-yuz .sap.vurgu").forEach(function (el, i) { if (!i) try { el.scrollIntoView({inline: "center", block: "nearest"}); } catch (x) { /* eski tarayıcı */ } });
        window.scrollTo(0, 0);
      }};
  }
  /* Kart çizimi olmayan parça (delikli kart, düğüm, akü, XT60): tahtadaki resmi büyük, yazısı tam.
     /a: adımın hedef ucu (BURAYA ve nabız). /b: öbür uç; BURAYA ve nabız yok, öbür uç halkası (sonra takılacaksa SONRA) (D1). */
  function parcaResmi(b, a, tp, uclar, harf) {
    var pay = 70, gw = Math.max(tp.w + 2 * pay, 640), g = {x: tp.x + tp.w / 2 - gw / 2, y: tp.y - pay - 30, w: gw, h: tp.h + 2 * pay + 50};
    var svg;
    if (harf === "a") {
      var nk = a.hedef.parca === tp.ad ? a.hedef.noktalar : [];
      var sahte = {tur: "uc", kablo: a.kablo, teller: a.teller, uclar: a.uclar, obur: [], guvenlik: a.guvenlik, hedef: {parca: tp.ad, noktalar: nk, ad: a.hedef.ad}};
      svg = L.ciz.tahta(b, {adim: sahte, gorunum: g, durum: function () { return "gizli"; }});
    } else {
      var ek = [];
      uclar.forEach(function (u) { if (u.nokta_i == null) return; var n = L.ciz.tahtaNokta(b, tp.ad, u.nokta_i); if (n) ek.push({x: n.x, y: n.y, sonra: !!u.sonra, asama: u.asama, parca: tp.ad, i: u.nokta_i}); });
      svg = L.ciz.tahta(b, {adim: null, gorunum: g, durum: function () { return "gizli"; }, ekHalka: ek});
    }
    return svg.replace('class="th-svg"', 'class="th-svg th-parca-buyuk"');
  }
  function hazirDegil(b) {
    var M = MG();
    return {baslik: M.baslik, bolum: "tahta", html: '<div class="sayfa th-sayfa">' + ustYol(b) + '<div class="kart"><h2>' + e(b.gorunen.ad) + "</h2><p>" + e(M.hazir_degil) +
      '</p><p><a class="btn" href="#tahta">' + e(M.bolge_liste) + " ›</a></p></div></div>"};
  }
  L.sayfalar.tahta = function (arg) {
    var p = String(arg || "").split("/").filter(Boolean);
    if (!TM()) return L.sayfalar.bulunamadi(arg, "tahta");
    if (!p.length) return liste();
    var b = bolgeBul(p[0]);
    if (!b) return L.sayfalar.bulunamadi(arg, "tahta");
    if (!b.hazir) return hazirDegil(b);
    if (!p[1]) return giris(b);
    if (p[1] === "tum") return tum(b);
    var n = /^\d+$/.test(p[1]) ? +p[1] : (b.takma_adlar || {})[p[1]];
    if (n && !/^\d+$/.test(p[1])) { try { history.replaceState(null, "", href(b, n, p[2])); } catch (x) { /* file:// izin vermezse adres eski kalır */ } }
    var a = n ? adimBul(b, n) : null;
    if (!a) return L.sayfalar.bulunamadi(arg, "tahta");
    if (p[2] === "a" || p[2] === "b") return yakin(b, a, p[2]);
    return adimSayfa(b, a);
  };

  /* ---------- sayaçlar ---------- */
  function argCoz(s) { var x = String(s || "").split("|"), b = bolgeBul(x[0]); return {b: b, a: b ? adimBul(b, +x[1]) : null}; }
  L.sayaclar["tahta-ilerleme"] = function (kim) { var b = bolgeBul(kim); if (!b) return ""; var s = ucSay(b); return L.cubukHtml(s.n, s.t, "uç takıldı"); };
  L.sayaclar["tahta-ilerleme-kisa"] = function (kim) { var b = bolgeBul(kim); if (!b) return ""; var s = ucSay(b); return s.n + "/" + s.t + " uç"; };
  L.sayaclar["tahta-uc"] = function (an) { return L.depo.al(an) ? '<span class="ok">takıldı</span>' : '<span class="kucuk">takılmadı</span>'; };
  L.sayaclar["tahta-disari"] = function (s) {
    var x = argCoz(s), l = x.a ? x.a.bolge_disi || [] : [];
    return l.filter(function (u) { return L.depo.al(u.anahtar); }).length + " / " + l.length + " işaretli";
  };
  /* Son adım ve bütün tahta: bu tahtadaki takılmamış uçlar ve bölge dışında işaretlenmemiş uçlar ayrı; "bütün uçlar" ancak ikisi de boşsa. */
  L.sayaclar["tahta-son"] = function (kim) {
    var b = bolgeBul(kim), M = MG(); if (!b) return "";
    // se-duzelt-1: karar bekleyen uç adımı (bağlanmaz) eksik sayılmaz, "ilk eksik" olmaz; ayrı satırda adım bağıyla yazılır, tahta "bitti" demez
    var eksik = b.adimlar.filter(function (a) { return a.tur === "uc" && !a.karar && !takili(a); }), dis = disariUclar(b), disEksik = dis.filter(function (x) { return !L.depo.al(x.anahtar); });
    var karar = b.adimlar.filter(function (a) { return a.tur === "uc" && a.karar && !takili(a); }), kararUc = 0, eksikUc = 0;
    karar.forEach(function (a) { a.uclar.forEach(function (u) { if (!L.depo.al(u.anahtar)) kararUc++; }); });
    eksik.forEach(function (a) { a.uclar.forEach(function (u) { if (!L.depo.al(u.anahtar)) eksikUc++; }); });
    var s = ucSay(b), h = [];
    // sayaçlar neyi saydığını söyler: bu tahtanın uçları (takılan / toplam) ve başka bölgedeki uçlar (işaretli / toplam)
    h.push('<p class="th-son-say"><b>' + e(yaz(M.son_sayac_tahta, {n: s.n, t: s.t})) + "</b>" +
      (dis.length ? "<br><b>" + e(yaz(M.son_sayac_disari, {n: dis.length - disEksik.length, t: dis.length})) + "</b>" : "") + "</p>");
    // uç sayısı ile uç adımı sayısı farkı: çok damarlı fiş tek adımda takılır (K6.7)
    var ua = b.adimlar.filter(function (a) { return a.tur === "uc"; }).length;
    if (ua !== s.t) h.push('<p class="kucuk th-son-fark">' + e(yaz(M.son_fark, {u: s.t, a: ua})) + "</p>");
    // bitiş cümlesi yalnız bir kez ve yalnız tamamsa: hepsi işaretli → "Bütün uçlar takıldı."; yalnız bu tahta tamam → "Bu tahtadaki bütün uçlar takıldı."
    if (!eksik.length && karar.length) h.push('<p class="th-son-bitti th-son-karar-bitti"><b>' + e(M.son_karar_bitti) + "</b></p>");
    else if (!eksik.length) h.push('<p class="th-son-bitti"><b>' + e(disEksik.length ? M.son_tahta_hepsi : M.son_hepsi) + "</b></p>");
    else {
      var ih = eksikHedef(b, eksik[0]);   // akü ucu: eksikse onaylı durak; önünde doğrulanmamış DUR varsa DUR adımı (m1 A3, B1)
      h.push('<p class="th-son-eksik"><b>' + e(yaz(M.son_eksik, {n: eksikUc})) + '</b> <a class="btn ana" href="' + ihHref(ih) + '">' +
        (ih.b !== b && ih.neden !== "kapi" ? e(ih.b.gorunen.ad) + " · " : "") + (ih.neden === "kapi" ? e(ih.yazi) + " ›" : e(ih.neden ? L.kart.eksikHedefYazi(ih.neden, ih.a.no) : yaz(M.son_ilk_eksik, {no: ih.a.no}))) + "</a></p>");
      h.push('<details class="th-son-liste"><summary>' + e(M.son_eksik_liste) + " (" + eksik.length + ' adım)</summary><ul class="th-baska">' + eksik.map(function (a) {
        return '<li><a href="' + href(b, a.no) + '">Adım ' + a.no + "</a>: " + e(a.uclar.map(function (u) { return u.damar + " " + u.taraf; }).join(", ")) + "</li>";
      }).join("") + "</ul></details>");
    }
    if (karar.length) h.push('<p class="th-son-karar"><b>' + e(yaz(M.son_karar, {n: kararUc})) + ":</b> " + karar.map(function (a) {
      return '<a href="' + href(b, a.no) + '">Adım ' + a.no + "</a> (" + e(a.uclar.map(function (u) { return u.damar + " " + u.taraf; }).join(", ")) + ")";
    }).join(", ") + "</p>");
    if (disEksik.length) h.push("<p><b>" + e(M.son_disari) + "</b> (" + disEksik.length + ')</p><ul class="th-baska">' + disEksik.map(function (x) {
      var on = b.adimlar.filter(function (a) { return (a.bolge_disi || []).some(function (y) { return y.anahtar === x.anahtar; }); })[0];
      return "<li>" + L.kabloBag(x.kablo, x.damar, x.damar + " " + x.taraf) + " → " + e(L.parcaAd(x.parca)) + ' <span class="kucuk">(' + e(bolgeAdi(x.bolge)) + ")</span>" +
        (on ? ' · <a href="' + href(b, on.no) + '">adım ' + on.no + "</a>" : "") + "</li>";
    }).join("") + "</ul>");
    return h.join("");
  };
  L.sayaclar["tahta-tak"] = function (s) {
    var x = argCoz(s), M = MG(), a = x.a; if (!a) return "";
    if (a.tur === "son") return e(M.tum) + " ›";
    if (a.tur !== "uc") return e(M.siradaki);
    return takili(a) ? '<span class="th-tamam">' + e(M.takildi) + " · " + e(M.siradaki) + "</span>" : e(String(s).split("|")[2] === "y" ? M.bu_ucu_taktim : M.taktim);
  };
  L.sayaclar["tahta-once-uyari"] = function (s) {
    var x = argCoz(s), a = x.a; if (!a) return "";
    if (a.tur === "olcum") {   // ilk kapının ölçüm adımında enerji kapısı eksikse ("Yine de geç" ile gelinse de) eksik yine yazılı
      var g = L.kapi[a.kapi_no], nb = g ? L.kapiOlcumBos(g, a.olcumler).length : 0, ie = TM().ilk_enerji, ek = "";
      if (ie && a.kapi_no === ie.kapi_no) { var d0 = kapiDurumu(); ek = d0 && !d0.tamam ? e(L.kart.enerjiEksikKisa(d0)) : ""; }
      var ob = nb ? "⚠ " + e(yaz(MG().olcum_bos_kisa, {n: nb})) : "";
      return ek && ob ? ek + " · " + ob.replace(/^⚠ /, "") : ek || ob;
    }
    if (a.tur === "uc") {   // akü ucu adımı: ilk kapı (uç, kapı, ölçüm) eksikse Taktım'dan önce yazılı; tamamsa boş
      var dn = durakOnNo(a); if (dn != null) return e(L.kart.durakEksikKisa(dn));   // se-duzelt-1: kapıdan sonraki uç, kapı geçmedi
      if (!a.uclar.some(function (u) { return L.tahtaAkuUcuMu(u.anahtar); }) || takili(a)) return "";
      return e(L.kart.enerjiEksikKisa(L.tahtaEnerjiDurumu()));
    }
    if (a.tur === "kapi") return a.durak && !L.kapiGecti(a.kapi_no) ? e(L.kart.durakEksikKisa(a.kapi_no)) : "";   // kapı sırası eki: durak kapı adımı
    if (a.tur !== "once") return "";
    if (a.enerji_kapisi) return e(L.kart.enerjiEksikKisa(kapiDurumu()));   // ilk kapı: bütün bölgeler ve kapılar (liste de içinde)
    var bos = (a.bolge_disi || []).filter(function (u) { return !L.depo.al(u.anahtar); }).length;
    return bos ? "⚠ " + e(yaz(MG().once_eksik_kisa, {n: bos})) : "";
  };
  L.sayaclar["tahta-durak"] = function (s) { var x = argCoz(s); return x.a && x.a.enerji_kapisi ? L.kart.enerjiKapisi(kapiDurumu()) : ""; };
  L.sayaclar["tahta-olcum"] = function (s) {
    var x = argCoz(s), a = x.a, g = a && L.kapi[a.kapi_no]; if (!g || a.tur !== "olcum") return "";
    var nb = L.kapiOlcumBos(g, a.olcumler).length;
    return nb ? e(yaz(MG().olcum_say, {n: a.olcumler.length - nb, t: a.olcumler.length})) : '<span class="ok">' + e(MG().olcum_tamam) + "</span>";
  };
  /* Listedeki "Sıradaki iş": işaretsiz (karar beklemeyen) uçların en küçük aşaması; o aşamada kaydın iş sırasıyla ilk uç (kablo iş sırası,
     damar, taraf). Akü ucu (ilk_enerji.sonra) kendi aşamasında en sona kalır (kayıt: "G01'in akü pabuçları en son"); sıra akü ucuna gelince
     ilk enerji kapısı eksikse önce onaylı durak (kapı sayımı eksik) ya da boş ölçüm adımı gösterilir (K4). Bölgesi hazırsa o tahtada o aşamanın
     ilk takılmamış adımı, değilse kablo kartı. Seçim rehberin önerisi. */
  L.sayaclar["tahta-siradaki"] = function () {
    var U = TM().uclar || {}, M = MG(), ie = TM().ilk_enerji, en = null, ek = null;
    function sira(an, v) {
      // kapanış düzeltmesi 2: kapı ölçümünden sonra takılan uç da (kapi_sonra; kayıt: göğüs ekranı uçları kapı 11'den sonra) kendi aşamasında en sona
      var k = L.kablo[v.kablo] || {}, d = +String(v.damar).split(".").pop() || 0, aku = (ie && ie.sonra.indexOf(an) >= 0) || kapiSonraKapi(an) != null ? 1 : 0;
      return [v.asama, aku, k.is_sirasi || 0, v.kablo, d, v.taraf];
    }
    function kucuk(p, q) { for (var i = 0; i < p.length; i++) { if (p[i] < q[i]) return true; if (p[i] > q[i]) return false; } return false; }
    Object.keys(U).forEach(function (an) {
      var v = U[an]; if (v.karar || L.depo.al(an)) return;
      var s = sira(an, v); if (!en || kucuk(s, ek)) { en = {an: an, v: v}; ek = s; }
    });
    // se-duzelt-1: karar bekleyen uç kaldıysa "bütün uçlar işaretli" denmez; kaç uç karar beklediği yazılır
    if (!en) { var kn = Object.keys(U).filter(function (an) { return U[an].karar && !L.depo.al(an); }).length;
      return '<span class="ok">' + e(kn && M.siradaki_yok_karar ? yaz(M.siradaki_yok_karar, {n: kn}) : M.siradaki_yok || "") + "</span>"; }
    var v = en.v, b = bolgeBul(v.bolge), yer = "", kh = kapiOnceHedef(en.an);
    // kapanış düzeltmesi 2 (doğrulama 2, Ö1): sıra kapı ölçümünden sonra takılan uca geldi, kapı geçmedi: önce kapı (enerji kapısı eksikse ilk eksik;
    // değilse hazır tahtada boş ölçüm adımı, yoksa kapı sayfası). Uca bağ yok; yazı L.kart'tan.
    if (kh) return "<b>" + e(yaz(M.siradaki_is, {asama: v.asama, bolge: kh.b ? kh.b.gorunen.ad : b ? b.gorunen.ad : ""})) + '</b> <a href="' + kh.href + '">' +
      e(kh.yazi) + " ›</a>" + L.isaret("oneri");
    if (b && b.hazir) {
      var a = null;
      if (L.tahtaAkuUcuMu(en.an)) {   // akü ucu: ilk kapı eksikse onaylı durak (önce akü ucunun tahtası), ölçüm boşsa ilk boş ölçüm adımı; akü adımı değil
        var kd = kapiDurumu(), ob = olcumAdimlari().filter(function (x) { return x.bos; })[0];
        var hz = [b].concat(TM().bolgeler.filter(function (x) { return x !== b && x.hazir; }));
        if (kd && !kd.tamam) hz.some(function (x) { var d = x.adimlar.filter(function (y) { return y.tur === "once" && y.enerji_kapisi; })[0]; if (d) { b = x; a = d; } return !!d; });
        if (!a && ob) { b = ob.b; a = ob.a; }
      }
      // kapı sırası eki: karar bekleyen uç adımı (bağlanmaz; "en" de karar beklemeyen uçtan seçildi) sıradaki iş değil
      a = a || b.adimlar.filter(function (x) { return x.tur === "uc" && x.asama === v.asama && !takili(x) && !x.karar; })[0] || null;
      if (a && a.tur === "uc") { var ih = eksikHedef(b, a); if (ih.neden === "kapi") yer = '<a href="' + ih.href + '">' + e(ih.yazi) + " ›</a>"; else { b = ih.b; a = ih.a; } }   // önünde doğrulanmamış DUR adımı (m1 B1); kapıdan sonraki uç
      yer = yer || '<a href="' + href(b, a ? a.no : v.adim) + '">' + e(yaz(M.siradaki_adim, {no: a ? a.no : v.adim})) + "</a>";
    } else yer = L.kabloBag(v.kablo, v.damar, yaz(M.siradaki_kart, {kablo: v.kablo}));
    return "<b>" + e(yaz(M.siradaki_is, {asama: v.asama, bolge: b ? b.gorunen.ad : ""})) + "</b> " + yer + L.isaret("oneri");
  };
  L.sayaclar["tahta-ileri"] = function (s) { var x = argCoz(s); return x.a && x.a.tur === "uc" && !takili(x.a) ? e(MG().atla) : "▶"; };

  /* ---------- "Taktım": sayfadaki gerçek uç kutusunu işaretler (R9 uyarısı aynı yoldan) ---------- */
  document.addEventListener("click", function (ev) {
    var bt = ev.target && ev.target.closest && ev.target.closest("[data-th-tak]");
    if (!bt) return;
    ev.preventDefault();
    var x = argCoz(bt.getAttribute("data-th-tak")), a = x.a, b = x.b;
    if (!a) return;
    if (a.tur === "son") { location.hash = href(b, 0, "tum"); return; }
    var kok = document.getElementById("uygulama"), git = function () { if (a.no < b.adimlar.length) location.hash = href(b, a.no + 1); };
    if (a.tur === "dur") {   // DUR maddeleri doğrulanmadan geçiş: kartın uyarı kutusu (metin 30-kablo.js)
      var k = kablo(a), yer = kok.querySelector(".th-ozet .dur-kutu") || kok.querySelector(".th-ozet");
      if (k && yer && L.kart.durUyari(k, yer, git)) { yer.scrollIntoView({block: "center", behavior: "smooth"}); return; }
      git(); return;
    }
    var M = MG();
    if (a.tur === "once" && a.enerji_kapisi) {   // ilk kapı, onaylı durak: eksik varken önce eksik listesi, sonra ayrı onay (kilit yok; metin L.kart)
      var d = kapiDurumu(), yk = kok.querySelector(".th-ozet [data-ek-kutu]") || kok.querySelector(".th-ozet");
      if (d && !d.tamam && yk) {
        yk.scrollIntoView({block: "start", behavior: "smooth"});
        L.uyariGoster(yk, L.kart.enerjiOnay(d), [{yazi: M.vazgec}, {yazi: M.once_gec, f: git}], "dur");
        return;
      }
      git(); return;
    }
    if (a.tur === "olcum") {   // okunan değeri boş ölçüm varken sonraki adıma geçiş: ayrı onay (metin 66-kapi.js)
      var g = L.kapi[a.kapi_no], ob = g ? L.kapiOlcumBos(g, a.olcumler) : [], yl = kok.querySelector(".th-ozet .olcumler") || kok.querySelector(".th-ozet");
      if (ob.length && yl) {
        L.uyariGoster(yl, L.kapiOlcumOnay(g, ob), [{yazi: M.vazgec}, {yazi: M.once_gec, f: git}], "dur");
        yl.scrollIntoView({block: "center", behavior: "smooth"}); return;
      }
      git(); return;
    }
    if (a.tur === "kapi" && a.durak) {   // kapı sırası eki: kapı geçti işaretsizken kapıdan sonraki uçlara geçiş: ayrı onay (kilit yok; metin L.kart)
      var yd = kok.querySelector(".th-ozet .th-kapi-son") || kok.querySelector(".th-ozet");
      if (yd && !durakGec(a, yd, git)) { yd.scrollIntoView({block: "center", behavior: "smooth"}); return; }
      git(); return;
    }
    if (a.tur === "once") {   // bölge dışı uçlar işaretlenmeden akü adımına geçiş
      var bos = a.bolge_disi.filter(function (x) { return !L.depo.al(x.anahtar); }).length, yo = kok.querySelector(".th-ozet .th-baska");
      if (bos && yo) {
        L.uyariGoster(yo, yaz(MB(b).once_eksik, {n: bos}), [{yazi: M.vazgec}, {yazi: M.once_gec, f: git}], "simdi");
        yo.scrollIntoView({block: "center", behavior: "smooth"}); return;
      }
      git(); return;
    }
    if (a.tur !== "uc" || takili(a)) { git(); return; }
    for (var i = 0; i < a.uclar.length; i++) {
      var an = a.uclar[i].anahtar; if (L.depo.al(an)) continue;
      var cb = kok.querySelector('[data-th-onay] input[data-depo="' + an + '"]') || kok.querySelector('input[data-depo="' + an + '"]');
      if (!cb) { location.hash = href(b, a.no); return; }   // kutu bu sayfada yoksa adım sayfasına: R9 uyarısı atlanmaz
      cb.checked = true;
      cb.dispatchEvent(new Event("change", {bubbles: true}));
      if (!L.depo.al(an)) {   // R9: uyarı kutusu açıldı; göster
        var lab = cb.closest("label"), uy = lab && lab.nextElementSibling;
        if (uy && uy.classList.contains("ilr-uyari")) uy.scrollIntoView({block: "center", behavior: "smooth"});
        return;
      }
    }
  });
  /* Tahtada uca dokunmak: adımın ucu → yakından; başka uç → o ucun adımı. ⤢ bütün tahta / bu tel. */
  document.addEventListener("click", function (ev) {
    var t = ev.target && ev.target.closest && ev.target.closest("[data-th-tum],[data-th-nokta],.th-mini");
    if (!t) return;
    var cer = t.closest(".th-cerceve"), el = cer && cer.querySelector(".th-tahta"); if (!el) return;
    if (t.hasAttribute("data-th-tum") || t.classList.contains("th-mini")) { ev.preventDefault(); durum.tum = !durum.tum; L.cizimler.tahta(el); return; }
    var b = bolgeBul(el.getAttribute("data-bolge")), n = +el.getAttribute("data-adim"), a = b && n ? adimBul(b, n) : null;
    if (!b) return;
    var q = t.getAttribute("data-th-nokta").split("|"), parca = q[0], i = +q[1];
    if (a && a.tur === "uc") {
      if (a.hedef.parca === parca && a.hedef.noktalar.indexOf(i) >= 0) { location.hash = href(b, a.no, "a"); return; }
      if (a.obur.some(function (o) { return o.bolgede && o.parca === parca && o.nokta_i === i; })) { location.hash = href(b, a.no, "b"); return; }
    }
    var hedef = b.adimlar.filter(function (x) { return x.tur === "uc" && x.hedef.parca === parca && x.hedef.noktalar.indexOf(i) >= 0; })[0];
    if (hedef) location.hash = href(b, hedef.no);
  });

  /* ---------- çizim planı (sayfa ve denetim aynı işlevi kullanır) ----------
     kip "" (adım): kamera adımın odağını okunur ölçekte alır; uç adımında sığmazsa iki panel: "Bu uç" ve "Öbür ucu" (aynı tel rengiyle bağlı).
     Dönüş: {paneller: [{ad, x, y, w, h, gorunum, hapsiz}], bolunmus, dikey, cizim(d)}. */
  function yakinKamera(b, a, harf, pw, ph) {
    var ps = [];
    if (harf === "a") a.hedef.noktalar.forEach(function (i) { var n = L.ciz.tahtaNokta(b, a.hedef.parca, i); if (n) ps.push(n); });
    else a.obur.forEach(function (o) { var n = o.bolgede ? L.ciz.tahtaNokta(b, o.parca, o.nokta_i) : null; if (n) ps.push(n); });
    if (!ps.length) return L.ciz.tahtaKamera(b, a, pw, ph, "");
    var cx = 0, cy = 0; ps.forEach(function (p) { cx += p.x; cy += p.y; }); cx /= ps.length; cy /= ps.length;
    var olcek = Math.min(2, Math.max(pw / 420, 1)), w = pw / olcek, h = ph / olcek;
    return {x: cx - w / 2, y: cy - h / 2, w: w, h: h, olcek: olcek, sigdi: true};
  }
  function merkez(l) { var x = 0, y = 0; l.forEach(function (p) { x += p.x; y += p.y; }); return {x: x / l.length, y: y / l.length}; }
  function cikisYonu(b, a, n) {   // hedef uçtan çıkan telin ilk doğrultusu
    var t = telBul(b, a.teller[0]); if (!t || !n) return null;
    var r = null;
    t.yol.forEach(function (y) {
      var nk = y.noktalar; if (!nk || nk.length < 2 || r) return;
      if (Math.abs(nk[0][0] - n.x) + Math.abs(nk[0][1] - n.y) < 2) r = [nk[1][0] - n.x, nk[1][1] - n.y];
      else { var z = nk.length - 1; if (Math.abs(nk[z][0] - n.x) + Math.abs(nk[z][1] - n.y) < 2) r = [nk[z - 1][0] - n.x, nk[z - 1][1] - n.y]; }
    });
    return r;
  }
  /* DUR adımında kablonun bu tahtadaki uçları (parça başına bir; bölünmüş tahtanın iki paneli) */
  function durUclari(b, a) {
    var gor = {}, l = [];
    b.teller.forEach(function (t) {
      if (t.kablo !== a.kablo) return;
      t.uclar.forEach(function (u) {
        if (!u.bolgede || gor[u.parca]) return;
        var n = L.ciz.tahtaNokta(b, u.parca, u.nokta_i); if (n) { gor[u.parca] = 1; l.push(n); }
      });
    });
    return l;
  }
  function telRengi(b, a) {
    var t = a.teller ? telBul(b, a.teller[0]) : b.teller.filter(function (x) { return x.kablo === a.kablo; })[0];
    return (t && t.renk.hex) || "#9e9e9e";
  }
  /* Panel başına bakış yazısı (katlar ayrı bakışta çiziliyorsa): panelin görünümündeki katlar tek bakıştaysa o katın sağ / sol ve
     bakış adı (bölünmüş tahtada panelin üst satırı; tek panelde çerçeve), birden çok bakış görünüyorsa çizimde kat başına yön satırı
     (svgKat) ve çerçeve boş. Tek bakışlı bölgede (taban-k1) plan.cerceve null: çerçeve adımın katının bakışından (değişmedi). */
  function panelYon(b, a, plan) {
    plan.cerceve = null;
    if (!karisik(b)) return plan;
    plan.paneller.forEach(function (p) {
      var g = p.gorunum, gk = b.katlar.filter(function (k) { return k.alt > g.y && k.ust < g.y + g.h; }), an = {};
      gk.forEach(function (k) { an[bakisAnahtar(k)] = 1; });
      if (Object.keys(an).length > 1) { p.svgKat = true; p.yon = null; return; }
      p.svgKat = false; p.yon = yonYazisi(gk[0] || katBul(b, a));
    });
    var tek = plan.paneller.length === 1 && !plan.bolunmus ? plan.paneller[0] : null;
    plan.cerceve = tek && tek.yon ? tek.yon : {kat: null, sol: "", sag: "", ust: "", alt: "", ad: ""};
    if (tek) tek.yon = null;   // tek panelde yazı çerçevede (iki kez yazılmaz)
    return plan;
  }
  function tekGorunum(od, g) {   // g: okunur ölçekteki (sığmayan) kamera; yalnız boyu kullanılır
    if (!g || od.hedef.length !== 1 || !od.obur.length || !od.obur.every(function (n) { return n.o && n.o.bolgede; })) return null;
    var h = od.hedef[0], x0 = h.x - 70, y0 = h.y - 60, x1 = h.x + 70, y1 = h.y + 60;
    od.obur.forEach(function (n) { x0 = Math.min(x0, n.x - 30); y0 = Math.min(y0, n.y - 30); x1 = Math.max(x1, n.x + 30); y1 = Math.max(y1, n.y + 30); });
    if (x1 - x0 > g.w || y1 - y0 > g.h) return null;
    var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    return {x: cx - g.w / 2, y: cy - g.h / 2, w: g.w, h: g.h, olcek: g.olcek, sigdi: true};
  }
  L.tahtaPlan = function (b, a, pw, ph, kip, harf, tumMu) { return panelYon(b, a, planKur(b, a, pw, ph, kip, harf, tumMu)); };
  function planKur(b, a, pw, ph, kip, harf, tumMu) {
    var genel = kip === "genel";
    if (kip === "yakin") return {bolunmus: false, paneller: [{gorunum: yakinKamera(b, a, harf, pw, ph), w: pw, h: ph}]};
    var g = L.ciz.tahtaKamera(b, genel ? null : a, pw, ph, tumMu || genel ? "tum" : "");
    // aşama / kapı önizlemesi ekranda çok küçükse (bütün tahta) harita yazısız: renkli teller kalın, okunacak yer karttaki liste (D6)
    var kucuk = !genel && !tumMu && a && a.tur !== "uc" && pw / g.w < 0.45 ? pw / g.w : 0;
    var tek = {bolunmus: false, paneller: [{gorunum: g, w: pw, h: ph, kucuk: kucuk}]};
    if (genel || tumMu || !a || g.sigdi) return tek;
    var dikey = ph >= pw * 0.75, BAG = dikey ? 30 : 22, BAS = dikey ? 0 : 24, w1 = dikey ? pw : Math.floor((pw - BAG) / 2), h1 = dikey ? Math.floor((ph - BAG) / 2) : ph - BAS;
    if (a.tur === "dur") {   // DUR: kablonun iki ucu okunur ölçekte iki panelde (aradaki boş tahta değil); tek uç varsa ona ortalı
      var du = durUclari(b, a);
      if (!du.length) return tek;
      if (du.length < 2) return {bolunmus: false, paneller: [{gorunum: L.ciz.tahtaNoktaKamera(du[0].x, du[0].y, pw, ph, null), w: pw, h: ph}]};
      return {bolunmus: true, dikey: dikey, bag: BAG, bas: BAS, dur: true, paneller: [
        {ad: "dur1", etiket: L.parcaAd(du[0].pt.ad), gorunum: L.ciz.tahtaNoktaKamera(du[0].x, du[0].y, w1, h1, null), w: w1, h: h1},
        {ad: "dur2", etiket: L.parcaAd(du[1].pt.ad), gorunum: L.ciz.tahtaNoktaKamera(du[1].x, du[1].y, w1, h1, null), w: w1, h: h1}]};
    }
    if (a.tur !== "uc") return tek;
    var od = L.ciz.tahtaOdak(b, a), h0 = od.hedef[0], o0 = od.obur[0];
    if (!h0 || !o0) return tek;
    // m2 B2: iki uç okunur ölçekteki tek görünüme birlikte sığıyorsa (hedefin çevresinde hap payı, öbür uçların halkası) tahta bölünmez:
    // iki küçük panel aynı yeri daha dar gösterirdi (uzun BURAYA hapı, komşu pin adları sığmaz)
    var tg = tekGorunum(od, g);
    if (tg) return {bolunmus: false, paneller: [{gorunum: tg, w: pw, h: ph, kucuk: 0}]};
    // panel adları çizimin üstünde değil: altt alta iken aradaki şeritte, yan yana iken üstteki satırda (yazı örtmez)
    // fiş (çok pin): panel pinlerin ortasına bakar, kaydırılmaz (pin adları pinden kartın içine doğru yazılı; o yer de görünür)
    var cok = od.hedef.length > 1, hm = cok ? merkez(od.hedef) : h0, y1 = cok ? null : cikisYonu(b, a, h0), gecit = !!(o0.o && !o0.o.bolgede);
    var g1 = L.ciz.tahtaNoktaKamera(hm.x, hm.y, w1, h1, y1), gz = gecitZinciri(b, a, g1, o0, w1, h1);
    return {bolunmus: true, dikey: dikey, bag: BAG, bas: BAS, paneller: [
      {ad: "bu", gorunum: g1, w: w1, h: h1, gecitOk: gz.ok1},
      // öbür uç başka bölgede: panel geçide bakar; bu tahtanın parçaları soluk ve yazısız (yanlış modülün yazısı görünmez)
      // m2 A1: telin "Bu uç" panelinde görünmeyen geçitleri de bu panelde (sığdığı kadar; sığmayanın yönü kenarda okla)
      {ad: "obur", gorunum: gz.g2 || L.ciz.tahtaNoktaKamera(o0.x, o0.y, w1, h1, null), w: w1, h: h1, hapsiz: true, gecit: gecit, gecitOk: gz.ok2}]};
  }
  /* m2 A1: bölünmüş tahtada telin bütün geçitleri. Adımın sıralı geçitli tellerinin (obur.gecitler) geçit yerlerinden "Bu uç" panelinde görünmeyenler öbür panele
     alınır: öbür ucun (ya da çıkış geçidinin) çevresi, ona en yakın geçitten başlayarak okunur ölçek sınırına (GECIT_OLCEK) kadar genişler.
     Sığmayan geçit, iki panelde de görünmüyorsa öbür panelin kenarında "geçit N" okuyla gösterilir. Geçidi olmayan ya da geçitleri zaten "Bu uç" panelinde
     görünen telde öbür panel önceki gibi tek noktaya ortalı (g2 null). */
  var GECIT_OLCEK = 0.62;
  function gecitZinciri(b, a, g1, o0, w1, h1) {
    var r = {g2: null, ok1: [], ok2: []}, gor = {}, ns = [];
    function icinde(p, g, pay) { return p.x >= g.x + pay && p.x <= g.x + g.w - pay && p.y >= g.y + pay && p.y <= g.y + g.h - pay; }
    (a.obur || []).forEach(function (o) {   // yalnız sıralı geçit listesi yazılmış tel (obur.gecitler birden çok): öbür tellerde panel önceki gibi
      var kim = o.gecitler && o.gecitler.length > 1 ? o.gecitler : [];
      kim.forEach(function (k) {
        var gc = b.gecitler.filter(function (x) { return x.kimlik === k; })[0];
        (gc ? gc.yerler : []).forEach(function (y) { var an = k + "|" + y.x + "|" + y.y; if (!gor[an]) { gor[an] = 1; ns.push({x: y.x, y: y.y, no: gc.no}); } });
      });
    });
    var kalan = ns.filter(function (p) { return !icinde(p, g1, 18) && !(Math.abs(p.x - o0.x) < 1 && Math.abs(p.y - o0.y) < 1); });
    if (!kalan.length) return r;
    kalan.sort(function (p, q) { return Math.hypot(p.x - o0.x, p.y - o0.y) - Math.hypot(q.x - o0.x, q.y - o0.y); });
    var PAY = 44, al = [{x: o0.x, y: o0.y}], en = null;
    function kutu(l) {
      var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      l.forEach(function (p) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); });
      var k = {x: x0 - PAY, y: y0 - PAY, w: x1 - x0 + 2 * PAY, h: y1 - y0 + 2 * PAY}, oran = w1 / h1;
      if (k.w / k.h < oran) { var nw = k.h * oran; k.x -= (nw - k.w) / 2; k.w = nw; } else { var nh = k.w / oran; k.y -= (nh - k.h) / 2; k.h = nh; }
      k.olcek = w1 / k.w;
      if (k.olcek > 1.25) { var cx = k.x + k.w / 2, cy = k.y + k.h / 2; k.w = w1 / 1.25; k.h = h1 / 1.25; k.x = cx - k.w / 2; k.y = cy - k.h / 2; k.olcek = 1.25; }
      k.sigdi = true;
      return k;
    }
    var sigmayan = [];
    kalan.forEach(function (p) { var k = kutu(al.concat([p])); if (k.olcek >= GECIT_OLCEK) { al.push(p); en = k; } else sigmayan.push(p); });
    r.g2 = en;
    var g2 = en || L.ciz.tahtaNoktaKamera(o0.x, o0.y, w1, h1, null), gk = {};
    ns.forEach(function (p) { if (icinde(p, g1, 18) || icinde(p, g2, 18)) gk[p.no] = 1; });   // bir yeri görünen geçide ok yok
    sigmayan.forEach(function (p) {
      if (gk[p.no]) return;
      gk[p.no] = 1;
      r.ok2.push({x: p.x, y: p.y, metin: (MG().gecit_kisa || "") + " " + p.no});   // ok öbür panelde ("Bu uç" panelinin yazılarına binmez)
    });
    return r;
  }
  /* Panelin çizim seçenekleri (sayfa ve denetim aynı) */
  L.tahtaPanelSecenek = function (p) {
    return {nabizsiz: p.ad === "obur", telHapsiz: p.ad === "obur", gecitOdak: !!p.gecit, kucuk: p.kucuk || 0, katYon: !!p.svgKat, gecitOk: p.gecitOk || []};
  };
  function panelYonHtml(p) {   // bölünmüş tahtada panelin kendi bakış satırı (sol / bakış adı / sağ)
    return p.yon ? '<div class="th-panel-yon" data-th-panel-yon="' + e(p.yon.kat) + '"><span>' + e(p.yon.sol) + "</span><b>" + e(p.yon.ad) + "</b><span>" + e(p.yon.sag) + "</span></div>" : "";
  }
  function okListesi(b, a) {   // öbür uç görünen alanın dışındaysa kenarda ok; başka bölgedeyse kısa yazı (yeri tahtanın altındaki kutuda)
    var M = MG(), ok = [];
    L.ciz.tahtaOdak(b, a).obur.forEach(function (n) {
      var o = n.o || {}, on = o.sonra ? yaz(M.sonra_halka, {asama: o.asama}) + " · " : "";
      // başka bölge: ok yalnız geçidi gösterir (yeri tahtanın altındaki kutuda yazılı; aynı yazı iki kez yok)
      var gn = o.bolgede ? null : (n.g ? n.g.no : ""), ad = o.bolgede ? M.obur_uc_satir + ": " + L.parcaAd(o.parca) + (o.ad ? " · " + L.eksi(o.ad) : "") : (M.gecit_kisa || "") + " " + gn;
      ok.push({n: n, metin: (o.bolgede ? on : "") + ad, kisa: o.bolgede ? on + L.parcaAd(o.parca || "") : ad});
    });
    return ok;
  }

  var AZALT = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  function canlandir(svg, g0, g1) {
    if (!svg || !g0 || (AZALT && AZALT.matches) || !window.requestAnimationFrame) return;
    var t0 = null, SURE = 320;
    function kare(t) {
      if (!t0) t0 = t;
      var f = Math.min(1, (t - t0) / SURE), k = 1 - Math.pow(1 - f, 3);
      svg.setAttribute("viewBox", ["x", "y", "w", "h"].map(function (a) { return (g0[a] + (g1[a] - g0[a]) * k).toFixed(1); }).join(" "));
      if (f < 1 && svg.isConnected) window.requestAnimationFrame(kare);
    }
    svg.setAttribute("viewBox", [g0.x, g0.y, g0.w, g0.h].join(" "));
    window.requestAnimationFrame(kare);
  }
  /* Telefonda adım sayfası: tahta, alt çubuğa kadar kalan yüksekliği alır (ilk ekranda bütün tahta ve hedef halkası; D2). */
  function yukseklikAyarla(el) {
    if (!el.closest(".th-adim-sayfa")) { el.style.height = ""; return; }
    var cer = el.closest(".th-cerceve"), alt = document.getElementById("alt-cubuk"), r = el.getBoundingClientRect();
    var ust = r.top + (window.scrollY || 0), sonra = cer ? Math.max(0, cer.getBoundingClientRect().bottom - r.bottom) : 30;
    var altH = alt && !alt.hidden ? alt.offsetHeight : 0, kalan = window.innerHeight - ust - altH - sonra - 10;
    // geniş ekranda da tahtanın altındaki "öbür ucu" kutusu ve yön satırı ilk ekranda kalır (en az 420 px tahta)
    if (window.innerWidth >= 900) { el.style.height = ""; var css = el.getBoundingClientRect().height; el.style.height = Math.round(Math.max(420, Math.min(css, kalan))) + "px"; return; }
    var hh = Math.min(620, Math.max(230, kalan));
    // m2 B1: en az boyda (230) tahta ya da altındaki "öbür ucu" kutusu ilk ekranın altına taşıyorsa tahta kısalır (en az 190): tahta ve kutu
    // ilk ekranda kalır, yön satırı kaydırınca görünür. Taşma yoksa boy değişmez.
    if (hh <= 230) {
      var oh = 0;
      if (cer) Array.prototype.forEach.call(cer.querySelectorAll(".th-obur-kutu"), function (x) { oh += x.getBoundingClientRect().height + 4; });
      var sinir = window.innerHeight - altH - 4;   // görünüm koordinatı (sayfa açılışta en üstte)
      if (r.top + hh + oh > sinir) hh = Math.max(190, Math.min(hh, sinir - r.top - oh));
    }
    el.style.height = Math.round(hh) + "px";
  }
  L.tahtaYukseklik = yukseklikAyarla;   // tahta_sina.js (m2 B1) taklit DOM'la sınar
  /* m2 B1: telefonda yakından (/a) sayfası: tahta ilk ekranın altına az (en çok 40 px) taşıyorsa o kadar kısalır */
  function yakinSigdir(el) {
    if (window.innerWidth >= 900) return;
    el.style.height = "";
    var alt = document.getElementById("alt-cubuk"), r = el.getBoundingClientRect(), altH = alt && !alt.hidden ? alt.offsetHeight : 0;
    var tas = r.bottom - (window.innerHeight - altH);
    if (tas > 0 && tas <= 40 && r.height - tas - 2 >= 200) el.style.height = Math.round(r.height - tas - 2) + "px";
  }
  L.tahtaYakinSigdir = yakinSigdir;
  L.cizimler.tahta = function (el) {
    var b = bolgeBul(el.getAttribute("data-bolge")); if (!b || !b.tuval) return;
    var M = MG(), n = +el.getAttribute("data-adim") || 0, a = n ? adimBul(b, n) : null, kip = el.getAttribute("data-kip") || "";
    var genel = kip === "genel", tumMu = genel || (kip === "" && durum.tum && !(a && a.tur === "son"));
    if (kip === "") yukseklikAyarla(el); else if (kip === "yakin") yakinSigdir(el);
    var pw = el.clientWidth || 360, ph = el.clientHeight || 420;
    var plan = L.tahtaPlan(b, a, pw, ph, kip, el.getAttribute("data-harf"), tumMu);
    var ds = genel ? genelDurum(b) : adimDurum(b, a), olcum = [];
    var ciz = function (p, ekle) {
      var o = L.tahtaPanelSecenek(p);
      o.adim = genel ? null : a; o.gorunum = p.gorunum; o.durum = ds; o.ok = ekle ? okListesi(b, a) : [];
      var s = L.ciz.tahta(b, o);
      olcum.push(L.ciz._son);
      return s;
    };
    var html, g = plan.paneller[0].gorunum;
    if (plan.bolunmus) {   // iki panel; aradaki şerit telin rengi (kimlik yalnız bu uç panelinde hap yoksa: aynı yazı iki kez çıkmaz)
      var renk = telRengi(b, a), od = plan.dur ? null : L.ciz.tahtaOdak(b, a), o0 = od && od.obur[0] && od.obur[0].o;
      var p1ad = plan.dur ? plan.paneller[0].etiket : M.bu_uc, p2ad = plan.dur ? plan.paneller[1].etiket : o0 && !o0.bolgede ? M.gecit_panel : M.obur_uc_satir;
      var s1 = ciz(plan.paneller[0], false), s2 = ciz(plan.paneller[1], false);
      var tk = plan.dur || !/class="th-hap[ "]/.test(s1) ? '<span class="th-bag-tel">' + e(plan.dur || a.teller.length > 1 ? a.kablo : a.teller[0]) + "</span>" : "";
      var pc = function (p, sinif, s) {
        return '<div class="th-panel ' + sinif + (p.yon ? " yonlu" : "") + '" style="height:' + p.h + "px;width:" + p.w + 'px">' + panelYonHtml(p) + s + "</div>";
      };
      var p1 = pc(plan.paneller[0], plan.dur ? "dur" : "bu", s1), p2 = pc(plan.paneller[1], plan.dur ? "dur" : "obur", s2);
      var c1 = plan.dur ? "dur" : "bu", c2 = plan.dur ? "dur" : "obur";
      html = plan.dikey ? '<div class="th-bol dikey">' + p1 + '<div class="th-bag" style="--tel:' + e(renk) + '"><span class="th-panel-ad ' + c1 + '">▲ ' + e(p1ad) + "</span>" + tk +
          '<span class="th-panel-ad ' + c2 + '">' + e(p2ad) + " ▼</span></div>" + p2 + "</div>" :
        '<div class="th-bol yan"><div class="th-bol-bas" style="height:' + plan.bas + 'px"><span class="th-panel-ad ' + c1 + '">' + e(p1ad) + '</span><span class="th-panel-ad ' + c2 + '">' + e(p2ad) + "</span></div>" +
          '<div class="th-bol-ic">' + p1 + '<div class="th-bag" style="--tel:' + e(renk) + '">' + tk + "</div>" + p2 + "</div></div>";
    } else html = ciz(plan.paneller[0], a && a.tur === "uc" && !tumMu && kip !== "yakin");
    el.innerHTML = html;
    el.__olcum = olcum;
    el.classList.toggle("tum", !!tumMu);
    el.classList.toggle("bolunmus", !!plan.bolunmus);
    // küçük harita ve bütün tahta düğmesi tahtanın altındaki yön satırında (tahtadaki yazıların üstüne binmez; D5)
    var cer = el.closest(".th-cerceve"), sol = cer && cer.querySelector(".th-arac-sol"), sag = cer && cer.querySelector(".th-arac-sag");
    if (cer && plan.cerceve) ["sol", "sag", "ust", "alt"].forEach(function (y) {   // ayrı bakışlı katlar: çerçeve yalnız görünen tek katın bakışını yazar, yoksa boş
      var x = cer.querySelector('[data-th-yon="' + y + '"]'); if (x) x.textContent = plan.cerceve[y] || "";
    });
    if (sol && sag) {
      var tamMi = g.x <= 1 && g.y <= 1 && g.w >= b.tuval.w - 2 && g.h >= b.tuval.h - 2;
      var dugmeVar = !genel && kip !== "yakin" && a && a.tur !== "son";
      sol.innerHTML = !tamMi && !genel ? '<button type="button" class="th-mini" title="' + e(M.tum) + '" aria-label="' + e(M.tum) + '">' +
        L.ciz.tahtaMini(b, {adim: a, gorunum: plan.paneller.map(function (p) { return p.gorunum; })}) + "</button>" : "";
      sag.innerHTML = dugmeVar ? '<button type="button" class="th-kamera-dugme" data-th-tum>' + e(tumMu ? M.bu_tel : "⤢ " + M.tum) + "</button>" : "";
    }
    var anahtar = b.kimlik + "|" + kip;
    if (son && son.anahtar === anahtar && !genel && !plan.bolunmus && !son.bolunmus) canlandir(el.querySelector("svg.th-svg"), son.g, g);
    son = {anahtar: anahtar, g: g, bolunmus: plan.bolunmus};
  };
  var eskiDegisti = L.depoDegisti;
  L.depoDegisti = function (k) {
    eskiDegisti(k);
    if (k != null && !/^u:/.test(k)) return;
    document.querySelectorAll('#uygulama [data-ciz="tahta"]').forEach(function (el) {
      try { var s0 = son; son = null; L.cizimler.tahta(el); if (!son) son = s0; } catch (x) { L.hataBildir(x); }
    });
  };
  window.addEventListener("hashchange", function () { if (!/^#tahta\//.test(location.hash)) durum.tum = false; });
})();
