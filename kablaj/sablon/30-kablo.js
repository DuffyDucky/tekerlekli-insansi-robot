/* 30-kablo.js: kablo kartı (#kablo/G12, #kablo/G12/G12.1 damara kaydırır).
   Okuma sırası (düzeltme turu): başlık → damarların A → B özeti → DUR / karar bekleyen → rozetler → KES → bağlantı çizimi →
   damar blokları (uç, yapılış, ara eleman) → ÖNCE BAK → KONTROL → robotta nerede → parça yüzleri → kablo notları → proje kaydı.
   Görünen metin her yerde modelin sade alanı (L.gor → gorunen.<alan>); kaynak göndermeleri yalnız "Proje kaydı"nda.
   İkinci düzeltme turu (kart ajanı): karar bekleyen damar / uç (R5), tarif grupları + "↩ damara dön" (R7, R10),
   6+ damarlı kartta telefonda katlı damar blokları (R10), "bitti" ve "şimdi takma" uyarıları (R9), ▶ son kartta kapıya (R9). */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); }, gor = function (o, a) { return L.gor(o, a); };
  var KATLA_ESIGI = 6;   // bu kadar ve daha çok damarlı kartta damar blokları telefonda katlı gelir

  var ROZET_TUR = {"siyah-gnd-degil": "tehlike", "3v3": "tehlike", "3v3-mantik": "tehlike", "motor-eksi-beyaz": "uyari",
    "tvs-katot": "uyari", "tvs-anot": "uyari", "uc-turu-celiski": "uyari", "ortak-nokta": "sade"};
  function rozetler(liste, ortakAtla) {
    return (liste || []).filter(function (r) { return !(ortakAtla && r.kod === "ortak-nokta"); }).map(function (r) {
      return L.rozet(e(r.metin) + L.isaret(r.sinif), ROZET_TUR[r.kod] || "");
    }).join("");
  }
  /* Kart içinde bir kez yazılacak satırlar (sayfa kurulurken sıfırlanır): ilk görülüşte false, sonra true. */
  var gorulen = {}, katliKart = false;
  // katlı kartta (telefonda damar blokları ayrı ayrı açılır) her blok kendi içinde tam kalır: yineleme süzülmez
  function birKez(an) { if (katliKart) return false; if (gorulen[an]) return true; gorulen[an] = 1; return false; }
  function bastanDur(s) { return String(s || "").replace(/^DUR:\s*/, ""); }
  function bosta(uc) {
    var x = uc && uc.kart_ek;
    return x && x.bu_asamada === "bosta" ? {asama: x.takilacagi_asama, not: x.asama_notu || null, sinif: x.asama_sinif || "kayit"} : null;
  }
  /* R5: damarın tamamı karar bekliyor (X01.12, X01.13) ya da yalnız bir ucu (U05 B, C01 A, AU2 A). */
  function damarKarar(d) { var x = d && d.karar_bekliyor; return !!(x && x.deger && x.damar_duzeyi !== false && !x.uc); }
  function ucKarar(d, uc) { return !damarKarar(d) && !!(uc && uc.karar_bekliyor); }
  function kararMetni(d) {   // "… kayıtta yok: bu damarı bağlama, proje sorumlusuna sor." başlıkta zaten yazılı: yinelenmez
    var m = (d.karar_bekliyor && d.karar_bekliyor.metin) || (d.kart_ek && d.kart_ek.karar_bekliyor) || "";
    return String(m).replace(/:\s*bu (?:damarı|ucu) bağlama, proje sorumlusuna sor\./, ".").replace(/\s{2,}/g, " ").trim();
  }
  function ilkCumle(s) { var m = /^(.{20,}?[.!?])(?:\s|$)/.exec(String(s || "")); return m ? m[1] : String(s || ""); }
  function renkAdi(k, d) {
    if (k.hazir && (!d.tel_rengi || d.tel_rengi.sinif === "bilinmiyor")) return "hazır kablo";
    return d.tel_rengi && d.tel_rengi.ad ? d.tel_rengi.ad.split(" (")[0] : "renk kayıtta yok";
  }
  /* Özette yalnız kesin olmayan uçlar damga taşır (öneri, kayıtta yok, kartta yazı yok); veri sayfası uç bloğunda. */
  var OZET_DAMGA = {"öneri": 1, "teyitsiz": 1, "kartta yazı yok": 1};
  function ozetDamgasi(uc) {
    var d = uc.ozet_damga;
    return d && OZET_DAMGA[d.metin] ? L.ozetDamga(d) : "";
  }
  function ortakUc(k, uc) {
    return (k.ortak_uc || []).filter(function (x) { return x.parca === uc.parca && x.dugum === uc.dugum; })[0] || null;
  }
  /* Kablonun en az bir ucunda kart üstünde basılı yazı var mı ("yazıya göre tak" ipucu yalnız o zaman basılır). */
  function yaziliUcVar(k) {
    return k.damarlar.some(function (d) {
      return ["a", "b"].some(function (s) { var o = L.ucOzet(d.uclar[s]); return !o.yazisiz && !o.bilinmiyor; });
    });
  }
  /* R7: aşama 2'de bara / sigorta kutusu ucu boşta kalan kablo (G12–G15, G18): o uç aşama N'de yerinde kısaltılır. */
  function bostaBaraAsama(k) {
    var n = null;
    k.damarlar.forEach(function (d) {
      ["a", "b"].forEach(function (s) {
        var u = d.uclar[s], b = bosta(u), p = L.parca[u.parca];
        if (b && b.asama && (u.bara || (p && p.sigorta))) n = n || b.asama;
      });
    });
    return n;
  }

  /* ---------- başlığın altı: damarların A → B özeti ---------- */
  function ozetBlok(k) {
    var li = k.damarlar.map(function (d) {
      var ta = L.taraflar(d), oA = L.ucOzet(ta.A), oB = L.ucOzet(ta.B), dk = damarKarar(d);
      function uc(u, o) {
        var b = bosta(u), uk = ucKarar(d, u);
        return '<span class="oz-uc"><span class="oz-parca">' + e(L.parcaAd(u.parca)) + '</span> <b class="oz-ad">' + e(o.bilinmiyor ? "kart yazısı kayıtta yok" : o.buyuk) + "</b>" +
          ozetDamgasi(u) + (uk ? ' <span class="isr karar">karar bekliyor: bağlama</span>' :
          b && !dk ? ' <span class="isr simdi" title="Bu uç sonraki bir aşamada bağlanır">şimdi takma' + (b.asama ? ": aşama " + e(b.asama) : "") + "</span>" : "") + "</span>";
      }
      var karar = dk ? ' <span class="isr karar">karar bekliyor: bağlama</span>' : "";
      var herhangi = dk || ucKarar(d, ta.A) || ucKarar(d, ta.B);
      return '<li class="oz' + (herhangi ? " oz-karar" : "") + '"><a class="oz-et kod" href="' + L.href.kablo(k.kimlik, d.etiket) + '" title="Damar bloğuna git">' + e(d.etiket) + "</a>" +
        '<span class="oz-renk"><i class="sw" style="background:' + e((d.tel_rengi && d.tel_rengi.hex) || "#9e9e9e") + '"></i>' + e(renkAdi(k, d)) +
        (d.ad ? '<span class="oz-dad">' + e(L.eksi(L.damarAd(d))) + "</span>" : "") + "</span>" +
        '<span class="oz-yol">' + uc(ta.A, oA) + '<span class="oz-ok" aria-label="öbür ucu">→</span>' + uc(ta.B, oB) + karar + "</span></li>";
    }).join("");
    return '<div class="kb-ozet' + (k.damarlar.length >= KATLA_ESIGI ? " katli-ozet" : "") + '"><div class="bolum-baslik">Damarlar: A ucu → B ucu (' + k.damarlar.length + ")</div><ol class=\"ozet-liste\">" + li + "</ol></div>";
  }

  /* ---------- DUR ve karar bekleyen damarlar (kartın tepesi; ayrıntı damar bloğunda) ---------- */
  var DUR_BASLIK = "DUR: önce bunları doğrula", KARAR_BAS = "KARAR BEKLİYOR";
  function durBlok(k) {
    var ke = k.kart_ek || {}, dur = ke.dur || [], karar = ke.karar_bekleyen || [];
    if (!dur.length && !karar.length) return "";
    var h = ['<div class="dur-kutu" id="dur-' + e(k.kimlik) + '">'];
    if (dur.length) {
      h.push("<h3>" + DUR_BASLIK + "</h3>");
      h.push(dur.map(function (x, i) {
        return '<div class="dur-madde">' + L.onay("dur:" + k.kimlik + ":" + i, e(bastanDur(gor(x, "metin"))) + L.isaretGenel(x.sinif)) + "</div>";
      }).join(""));
    }
    if (karar.length) {
      var nD = karar.filter(function (x) { return !x.uc; }).length, nU = karar.length - nD;
      var say = [nD ? nD + " damar" : "", nU ? nU + " uç" : ""].filter(Boolean).join(" + ");
      h.push("<h3>" + KARAR_BAS + " (" + say + "): bunları bağlama</h3><ul class=\"uyari-liste\">" + karar.map(function (x) {
        return "<li>" + L.kabloBag(k.kimlik, x.damar, x.damar + (x.uc ? " " + x.uc + " ucu" : "")) + "<span>" + e(ilkCumle(x.metin)) +
          ' <span class="kucuk">(ayrıntı ve yazma yeri damarda)</span></span></li>';
      }).join("") + "</ul>");
    }
    h.push("</div>");
    return h.join("");
  }

  /* Güvenlik rozetleri (acil stop, ana anahtar OFF iken canlı): kart ve kablo tahtası aynı metni kullanır. */
  function guvenlikRozetleri(k) {
    var r = [], ac = k.acil_stopta_enerjili || {};
    // R8: "kesilir" rozeti yeşil (güvenli) değil nötr; metin modelden (rozet_metin): "acil stopta kesilir; üzerinde çalışmak için …"
    if (ac.deger) r.push(L.rozet("<b>" + e(ac.metin || "ACİL STOPTA ENERJİLİ") + "</b>", "tehlike buyuk"));
    else if (ac.metin || ac.rozet_metin) r.push(L.rozet(e(ac.rozet_metin || ac.metin), "notr buyuk", "Acil stop bu hattı keser; ama akü bağlıyken kablo yine tehlikelidir"));
    else r.push(L.rozet("<b>ACİL STOP DURUMU KAYITTA YOK</b>", "uyari buyuk"));
    var aa = k.ana_anahtar_kapaliyken_canli;
    // G01 (akü tarafı): canlı rozeti ve enerji kesme tarifi kartın en üstünde (g01UstBlok), burada yinelenmez
    if (aa && aa.deger && !aa.aku_tarafi) r.push(L.rozet("<b>" + e(aa.metin || "ANA ANAHTAR OFF İKEN DE CANLI") + "</b>", "tehlike buyuk", aa.neden));
    return r.join("");
  }
  /* Sigorta ne zaman takılır (kart rozet satırı ve kablo tahtası aynı satırı kullanır). */
  function sigortaSatiri(k) {
    return k.sigorta_takma && k.sigorta_takma.metin ? '<div class="kb-satir kb-sigorta"><b>Sigorta:</b> ' + e(k.sigorta_takma.metin) + L.isaret(k.sigorta_takma.sinif) + "</div>" : "";
  }
  /* Kısa boy etiketi (kablo tahtasının tel satırı): KES bölümünün sayısı; tahminse "tahmin". */
  function boyKisa(k) {
    var b = k.boy || {}, ks = k.kes || {};
    if (!b.mm) return "boy kayıtta yok: yerinde ölç";
    var s = (b.tahmin ? "tahmin ≈ " : "") + b.mm + " mm";
    return ks.mod === "hazir-kesilmez" || ks.mod === "motor-kesilmez" ? s + " (kesilmez)" : s;
  }
  /* ---------- rozetler: güvenlik hep görünür, öbürleri katlanır ---------- */
  function rozetSatiri(k) {
    var r = [], dg = [];
    var ks = k.kesit || {}, kt = k.kablo_turu || {};
    r.push(L.rozet(ks.awg ? "<b>" + e(ks.metin) + "</b>" : (kt.kesit_rozeti ? "<b>" + e(kt.kesit_rozeti) + "</b>" : L.kayitYok(null, "kesit")), ks.awg ? "buyuk" : "", "kesit"));
    r.push(guvenlikRozetleri(k));
    var ist = k.istisna;
    if (ist && ist.asiyor) {   // dil#28: "KAYITLI İSTİSNA" jargonu yerine ne olduğu
      r.push(L.rozet("<b>İNCE KABLO, BÜYÜK SİGORTA</b><span class=\"ad\">sigorta " + e(L.sayi(ist.koruma_a)) + " A · kablo ≈ " +
        e(L.sayi(ist.kablo_siniri_a)) + " A: şart ÖNCE BAK'ta (kayıtlı istisna)</span>", "uyari", L.temiz(ist.metin)));
    } else if (ist) r.push(L.rozet("kesit istisnası (kayıtlı)", "sade", L.temiz(ist.metin)));
    var ko = k.koruma || {};
    r.push(ko.kimlik ? L.rozet('<span class="ad">koruma</span><b>' + e(ko.gosterim || gor(ko, "ad")) + "</b>", "bilgi") :
      L.rozet('<span class="ad">koruma</span>' + (ko.sinif === "bilinmiyor" ? "yok / kayıtta yok" : "korumasız"), "sade"));
    r.push(L.rozet(L.makaronKutu(k.makaron), "", "makaron: devre sınıfı"));
    // R8: sigorta ne zaman takılır (tek satır, rozetlerin yanında) ve canlılık ayrıntısı; R1: bağlama kuralı
    var ek = [];
    if (sigortaSatiri(k)) ek.push(sigortaSatiri(k));
    if (k.canli_ayrinti && k.canli_ayrinti.metin) ek.push('<div class="kb-satir kb-canli"><b>Canlı:</b> ' + e(k.canli_ayrinti.metin) + L.isaret(k.canli_ayrinti.sinif) + "</div>");
    if (k.baglama_kurali && k.baglama_kurali.metin) ek.push('<div class="kb-satir"><b>' + e(k.baglama_kurali.metin) + "</b> " + e(k.baglama_kurali.tanim || "") + "</div>");
    dg.push(L.rozet(e(k.malzeme ? k.malzeme.ad : "malzeme kayıtta yok") + L.isaret(k.malzeme && k.malzeme.sinif), "", "tel türü"));
    if (kt.ad) dg.push(L.rozet('<span class="ad">kablo</span>' + e(kt.ad), ""));
    dg.push(L.rozet('<span class="ad">aşama</span><a href="' + L.href.asama(k.asama.no) + '">' + e(k.asama.no + ". " + gor(k.asama, "ad")) + "</a>", ""));
    dg.push(L.rozet('<span class="ad">demet</span>' + e(L.bolgeAd(k.demet_ad || k.demet) || "—"), ""));
    return '<div class="rozetler">' + r.join("") + "</div>" + ek.join("") +
      '<details class="rozet-diger" data-genis-ac><summary>Tel türü, aşama, demet</summary><div class="rozetler">' + dg.join("") + "</div></details>";
  }

  /* kapanış turu (görsel#3): G01 (akü kutbu → XT60 akü tarafı) için kırmızı canlı rozeti ve hemen altında enerji kesme tarifi
     kartın en üstünde: telefonda da ilk ekranda, yalnız fare ipucu değil düz satır. */
  /* Enerji kesme satırı tek yerde: kartın üst bloğu, kablo tahtasının akü adımı (açık satır) ve G01 uç adımının kısa çipi aynı sözü kullanır. */
  var G01_KES_KISA = "XT60’ı ayırmak bu kabloyu kesmez";
  function g01Var(k) { var aa = k && k.ana_anahtar_kapaliyken_canli; return !!(aa && aa.deger && aa.aku_tarafi); }
  function g01KesSatiri(k) {
    if (!g01Var(k)) return "";
    return '<div class="kb-satir kb-g01-kes"><b>Enerjiyi kes:</b> ' + G01_KES_KISA + ": önce − pabucunu, sonra + pabucunu sök." +
      L.isaret(k.ana_anahtar_kapaliyken_canli.neden_sinif || "oneri") + "</div>";
  }
  function g01UstBlok(k, kessiz) {   // kessiz: kesme satırı aynı sayfada zaten açık yazılı (kablo tahtasının akü adımı)
    if (!g01Var(k)) return "";
    var aa = k.ana_anahtar_kapaliyken_canli;
    return '<div class="kb-g01-ust">' + L.rozet("<b>" + e(aa.metin || "ANA ANAHTAR OFF İKEN DE CANLI") + "</b>", "tehlike buyuk", aa.neden) + (kessiz ? "" : g01KesSatiri(k)) + "</div>";
  }

  /* ---------- KES (rozetlerin hemen altında: ilk iş kesmek) ---------- */
  function kesBolumu(k) {
    var b = k.boy || {}, ks = k.kes || {mod: "kes"}, mod = ks.mod || "kes", metin = gor(ks, "metin");
    var isr = L.isaret(ks.sinif);
    var boyYaz = b.mm ? (b.tahmin ? "≈ " : "") + b.mm + " mm" : null;
    if (mod === "hazir-kesilmez") {
      return '<div class="kes kes-yok"><span class="kes-mod">HAZIR KABLO · BOYU KESİLMEZ</span>' + (boyYaz ? "<span>boy " + e(boyYaz) + " (sipariş kontrolü)</span>" : "") + "</div>" +
        (metin ? '<p class="kes-not">' + e(metin) + isr + "</p>" : "");
    }
    if (mod === "motor-kesilmez") {
      return '<div class="kes kes-yok"><span class="kes-mod">MOTORUN KENDİ KABLOSU · KESİLMEZ</span>' + (boyYaz ? "<span>boy " + e(boyYaz) + " (bilgi)</span>" : "") + "</div>" +
        (metin ? '<p class="kes-not">' + e(metin) + isr + "</p>" : "");
    }
    var bostaAs = bostaBaraAsama(k);
    // kes metni ("1030 mm (CAD; yine de yerinde dene)") sayıyı yinelemesin (dil#19)
    var kesMetni = String(gor(b, "kes_metni") || "").replace(/^\s*≈?\s*\d+\s*mm\s*/, "").replace(/^\((.*)\)$/, "$1").trim();
    var olc = b.tahmin && bostaAs ? '<span>tahmin <span class="olcu">≈ ' + e(b.mm) + ' mm</span></span><span><b>tahminden uzun kes</b>: bara / sigorta kutusu ucunu aşama ' +
        L.de(bostaAs) + " yerinde kısaltırsın" + L.isaret("oneri") + "</span>" + L.yazma("boy:" + k.kimlik, "kestiğin:", "____ mm", "number") :
      b.tahmin ? '<span>tahmin <span class="olcu">≈ ' + e(b.mm) + ' mm</span></span><span>önce yerinde iple ölç</span>' +
      L.yazma("boy:" + k.kimlik, "ölçülen:", "____ mm", "number") :
      b.mm ? '<span>kes <span class="olcu">' + e(b.mm) + " mm</span></span>" + (kesMetni ? '<span class="kucuk">' + e(kesMetni) + "</span>" : "") :
      L.kayitYok("boy:" + k.kimlik, "boy: yerinde ölç");
    if (mod === "ek") {
      var x = (k.kart_ek && k.kart_ek.ek) || {};
      var ff = {a: "A ucunda fabrika fişi kalır", b: "B ucunda fabrika fişi kalır", ikisi: "iki uçta da fabrika fişi kalır", "her-iki": "iki uçta da fabrika fişi kalır", yok: "fabrika fişi kalmaz"}[x.fabrika_fisi] || null;
      // dil#7: "KESİLMEZ" rozeti "kes ve kısalt" metniyle çelişiyordu: fişli uçlar kesilmez, iki uzatma ortadan birleştirilir
      return '<div class="kes"><span class="kes-mod ek">EK: İKİ UZATMA BİRLEŞTİRİLİR</span>' + olc + "</div>" + (metin ? '<p class="kes-not">' + e(metin) + isr + "</p>" : "") +
        '<div class="ek-kutu"><h4>EK kutusu' + L.isaret(x.sinif || "oneri") + "</h4><dl>" +
        (x.parca_sayisi ? "<div><dt>kaç parça</dt><dd>" + e(x.parca_sayisi) + " uzatma</dd></div>" : "") +
        (x.yer ? "<div><dt>ek nerede</dt><dd>" + e(x.yer) + "</dd></div>" : "") +
        (x.yontem ? "<div><dt>nasıl</dt><dd>" + e(x.yontem) + "</dd></div>" : "") +
        (ff ? "<div><dt>fiş</dt><dd>" + e(ff) + "</dd></div>" : "") +
        (x.kayitli ? "<div><dt>kayıtta</dt><dd>" + e(x.kayitli) + L.isaret("kayit") + "</dd></div>" : "") + "</dl></div>";
    }
    // kes: tahminli boyda pay ve %30 kuralı (kes metninin ilk bölümü yukarıda sayıyla yazılı); boşta bara ucunda kural yok (uç yerinde kısaltılır)
    var kural = bostaAs ? "" : b.tahmin && metin ? metin.split(/;\s*/).slice(1).join("; ") : (ks.kaynak === "kart-ek.json" ? metin : "");
    return '<div class="kes">' + olc + "</div>" + (kural ? '<p class="kes-not">' + e(kural) + isr + "</p>" : "") +
      (gor(b, "not") ? '<p class="kucuk">' + e(gor(b, "not")) + "</p>" : "");
  }

  /* ---------- ortak uç tarifi ----------
     Model `tarifler` (2+ uçta aynı metin) ve uçta `tarif_no`. Aynı uç kümesine düşen "kayıtta yazılı" ve "yapılış" satırları tek
     tarifte birleşir (uç bloğunda tek "Tarif N ↑"); uçların hepsinde aynı olan genel tarif de tarife taşınır. */
  var tarif = null;
  /* "Kayıtta bu uç" satırı: yapılış zaten kayıttan geliyorsa yinelenmez; yapılış bu damara özel yazılmışsa
     kablonun genel sonlandırma metninden bölünmüş satır o uca yanlış düşebilir, gösterilmez (tam metin "Proje kaydı"nda). */
  function sonUcGoster(uc) {
    var yap = uc.uc_isi && uc.uc_isi.yapilis, sonUc = uc.sonlandirma_uc;
    if (!(sonUc && sonUc.metin)) return false;
    return !(yap && (yap.kaynak === "kablolar.json sonlandirma" || yap.kaynak === "kart-ek.json damar"));
  }
  function tarifKur(k) {
    var t = {liste: [], harita: {}};
    if (!k.tarifler || !k.tarifler.length) return t;
    var grup = {}, sira = [];
    k.tarifler.forEach(function (o) {
      var an = (o.uclar || []).join("|");
      if (!grup[an]) { grup[an] = {uclar: o.uclar || [], n: o.uc_sayisi || (o.uclar || []).length, satir: [], genelSay: {}, anaSay: {}, anaBilgi: {}}; sira.push(an); }
      grup[an].satir.push({tur: o.tur, metin: o.metin, sinif: o.sinif, hazir: o.hazir, mno: o.no});
    });
    sira.forEach(function (an, i) {
      var g = grup[an]; g.no = i + 1; t.liste.push(g);
      g.satir.forEach(function (s) { t.harita[s.tur + "|" + s.mno] = g; });
    });
    // genel tarif: grubun bütün uçlarında aynıysa tarife taşınır
    k.damarlar.forEach(function (d) {
      ["a", "b"].forEach(function (s) {
        var u = d.uclar[s], g = ucGrubu(t, u), tt = u.uc_turu || {};
        if (g) {   // öneri pabuçlu uç ayrı sayılır: tarif başlığı damgasız (kayıt) görünmesin
          var ua = ucAna(u), p = u.sonlandirma && u.sonlandirma.pabuc, an = ua.ana + (p && p.sinif === "oneri" ? "\u0000oneri" : "");
          g.anaSay[an] = (g.anaSay[an] || 0) + 1; g.anaBilgi[an] = ua;
          if (p && !(p.iletken && p.iletken.kablo_teline === false)) g.anaPabuc = (g.anaPabuc || 0) + 1; }
        if (!g || !u.genel_tarif_goster || !tt.tarif) return;
        var m = L.temiz(gor(tt, "tarif"));
        g.genelSay[m] = (g.genelSay[m] || 0) + 1; g.genelSinif = tt.tarif_sinif;
      });
    });
    t.liste.forEach(function (g) {
      Object.keys(g.genelSay).forEach(function (m) { if (g.genelSay[m] >= g.n) g.genel = m; });
      var an = Object.keys(g.anaSay);
      if (an.length === 1 && g.anaSay[an[0]] >= g.n && an[0].indexOf("\u0000") < 0) { g.ana = an[0]; g.anaU = g.anaBilgi[an[0]]; }
    });
    return t;
  }
  function ucTarif(t, uc, tur) { var n = uc.tarif_no && uc.tarif_no[tur]; return n != null && t ? t.harita[tur + "|" + n] || null : null; }
  function ucGrubu(t, uc) { return ucTarif(t, uc, "yapilis") || ucTarif(t, uc, "kayit"); }
  function ucListesi(g, k) {
    if (g.n >= k.damarlar.length * 2 && k.damarlar.length > 1) return "bütün damarların iki ucu";
    var yanlar = {}; g.uclar.forEach(function (x) { yanlar[String(x).split(" ")[1] || ""] = 1; });
    var tekYan = Object.keys(yanlar);
    if (k.damarlar.length > 1 && g.n === k.damarlar.length && tekYan.length === 1 && tekYan[0]) return "bütün " + tekYan[0] + " uçları";
    var dm = {}, sira = [];
    g.uclar.forEach(function (x) { var p = String(x).split(" "), et = p[0], y = p[1] || ""; if (!dm[et]) { dm[et] = []; sira.push(et); } dm[et].push(y); });
    return sira.map(function (et) { return et + " " + (dm[et].length > 1 ? "A, B" : dm[et][0]); }).join(" · ");
  }
  function tarifBlok(k) {
    if (!tarif || !tarif.liste.length) return "";
    return '<div class="ortak-tarif" id="tarif-' + e(k.kimlik) + '"><div class="bolum-baslik">Uç tarifleri (birçok uçta aynı)</div>' +
      tarif.liste.map(function (g) {
        var satir = g.satir.map(function (s) {
          return '<div class="' + (s.tur === "kayit" ? "uc-kayit" : "uc-yapilis") + '"><b>' + (s.tur === "kayit" ? "Kayıtta: " : s.hazir ? "Takılış: " : "Yapılış: ") + "</b>" +
            (s.tur === "kayit" ? "<b>" + e(s.metin) + "</b>" : e(s.metin)) + L.isaret(s.sinif) + "</div>";
        }).join("") + (g.genel ? '<div class="uc-yapilis"><b>Nasıl:</b> ' + e(g.genel) + L.isaret(g.genelSinif) + "</div>" : "");
        var anaH = g.ana ? '<div class="uc-son">' + L.ucSimge(g.anaU.simge) + "<span><b>" + e(g.ana) + "</b>" + g.anaU.turIsr +
          (g.anaPabuc >= g.n ? ' <span class="kucuk">· kablonun teline sıkılır</span>' : "") + "</span></div>" : "";
        return '<div class="ot-madde" id="tarif-' + e(k.kimlik) + "-" + g.no + '"><div class="ot-bas"><b class="ot-no">Tarif ' + g.no + '</b> <span class="kucuk">· ' +
          g.n + " uçta: " + e(ucListesi(g, k)) + "</span></div>" + anaH + satir +
          '<button type="button" class="btn ince ot-don" data-don hidden>↩ damara dön</button></div>';
      }).join("") + "</div>";
  }
  function tarifBag(g, k) {
    return '<a class="ot-bag" href="#tarif-' + e(k.kimlik) + '" data-kaydir="tarif-' + e(k.kimlik) + "-" + g.no + '" title="Tarifi aç; dönmek için ↩">Tarif ' + g.no + " ↑</a>";
  }

  /* ---------- uç bloğu ---------- */
  /* Uç türü satırı (simge + ad): uç bloğu ve tarif başlığı aynı sözcüğü kullanır. */
  function ucAna(uc) {
    var p = uc.sonlandirma && uc.sonlandirma.pabuc, t = uc.uc_turu || {}, isi = uc.uc_isi || null;
    var ana = p ? p.renk + " halka pabuç" + (p.tip ? " " + p.tip : "") + (p.delik ? " (" + p.delik + ")" : "") :
      isi && isi.tur === "hazir-fis" ? "hazır fiş: yalnız takılır" : (L.KISA_TUR[t.anahtar] || t.kisa || "uç türü kayıtta yok");
    var simge = t.anahtar, turIsr = "";
    if (t.anahtar === "konnektor" && isi && isi.tur === "yapilacak") ana = "fiş / başlık ucu: sen yaparsın";
    // R7: kayıtta vidalı klemens yazan ama satıcı fotoğrafında lehim pedi olan uç (G20, G21, K02, K04): tür satırı modelden
    if (uc.tur_satiri) { ana = uc.tur_satiri.metin; simge = uc.tur_satiri.simge || "lehim"; turIsr = L.isaret(uc.tur_satiri.sinif); }
    // damara özel yapılış teli doğrudan başka bir tele / pede lehimliyorsa (JGB37 motor kablosu) uç bir lehim ekidir, fiş değil
    var dy = isi && isi.yapilis;
    if (!p && t.anahtar === "konnektor" && dy && dy.kaynak === "kart-ek.json damar" && /lehiml/i.test(dy.metin) && !/(fiş|jumper|başlı|konnektör|klemens|jak)/i.test(dy.metin)) {
      ana = "lehim eki: sen yaparsın"; simge = "lehim";
    }
    return {ana: ana, simge: simge, turIsr: turIsr};
  }
  function yapilisHtml(uc, k) {
    var h = [], p = uc.sonlandirma && uc.sonlandirma.pabuc, isi = uc.uc_isi || null, t = uc.uc_turu || {};
    var il = p && p.iletken, baskaIletken = il && il.kablo_teline === false;
    var ua = ucAna(uc), ana = ua.ana, simge = ua.simge, turIsr = ua.turIsr;
    var yap = isi && isi.yapilis, sonUc = uc.sonlandirma_uc, sonGoster = sonUcGoster(uc);
    var ym = yap && (yap.gorunen || yap.metin);
    var gK = sonGoster ? ucTarif(tarif, uc, "kayit") : null, gY = ym ? ucTarif(tarif, uc, "yapilis") : null;
    var baglar = [];
    if (gK) baglar.push(gK); if (gY && gY !== gK) baglar.push(gY);
    // R10: tarif başlığı uç türünü zaten söylüyorsa uçta yalnız simge + "Tarif N ↑"
    var tarifte = baglar.length && baglar.every(function (g) { return g.ana === ana; }) && !baskaIletken && !(p && p.sinif === "oneri");
    h.push('<div class="uc-son">' + L.ucSimge(simge) + "<span>" + (tarifte ? '<span class="kucuk">uç: </span>' : "<b>" + e(ana) + "</b>" + turIsr + (p && p.sinif === "oneri" ? L.isaret("oneri") : "") +
      (p && !baskaIletken ? ' <span class="kucuk">· kablonun teline sıkılır</span>' : "")) +
      (baglar.length ? (tarifte ? "" : " · ") + baglar.map(function (g) { return tarifBag(g, k); }).join(" ") : "") + "</span></div>");
    // pabuç başka iletkene (sigorta yuvası kuyruğu, ara parça, direnç bacağı) sıkılıyorsa ayrı, belirgin satır
    if (baskaIletken && il.metin) h.push('<div class="uc-pabuc">' + e(il.metin) + L.isaret(il.sinif) + "</div>");
    if (sonGoster && !gK) h.push('<div class="uc-kayit"><b>Kayıtta bu uç: ' + e(sonUc.metin) + "</b></div>");
    if (ym && !gY) {
      var kayittan = yap.kaynak === "kablolar.json sonlandirma";
      h.push('<div class="uc-yapilis' + (kayittan ? " kayittan" : "") + '"><b>' + (isi.tur === "hazir-fis" ? "Takılış:" : "Yapılış:") + "</b> " +
        (kayittan ? "<b>" + e(ym) + "</b>" : e(ym)) + L.isaret(yap.sinif) + "</div>");
    } else if (!ym && isi && isi.tur === "yapilacak" && !sonGoster) {
      h.push('<div class="uc-yapilis">' + L.kayitYok(null, "bu ucun yapılışı: proje sorumlusuna sor") + "</div>");
    }
    var g = ucGrubu(tarif, uc), gm = uc.genel_tarif_goster && t.tarif ? L.temiz(gor(t, "tarif")) : "";
    // dil#16: yapılış ile aynı cümleyse genel tarif yinelenmez; tarifte yazılıysa uçta basılmaz
    if (gm && !(g && g.genel === gm) && gm !== L.temiz(ym || "")) h.push('<div class="uc-yapilis"><b>Nasıl:</b> ' + e(gm) + L.isaret(t.tarif_sinif) + "</div>");
    // R7: sigorta kutusu ucu: tipi kayıtta yok → DUR + karar tablosu (öneri)
    h.push(ucDurKutu(uc));
    return h.join("");
  }
  /* Uç içi DUR kutusu (sigorta kutusu ucunun tipi kayıtta yok): kart ve kablo tahtası aynı kutuyu kullanır. */
  var UC_DUR_BAS = "DUR:";
  function ucDurKutu(uc) {
    var ud = uc && uc.uc_dur;
    if (!(ud && ud.metin)) return "";
    return '<div class="karar-kutu uc-dur"><b>' + UC_DUR_BAS + "</b> " + e(ud.metin) + L.isaret(ud.sinif) +
      (ud.tablo && ud.tablo.length ? '<ul class="uyari-liste">' + ud.tablo.map(function (r) { return "<li><b>" + e(r.tip) + ":</b> " + e(r.yap) + "</li>"; }).join("") +
        "</ul>" + L.isaret(ud.tablo_sinif) : "") + L.yazma("ucdur:" + (uc.dugum || ""), "uç tipi:", "____") + "</div>";
  }

  /* Uçun "ana anahtar OFF iken de canlı" rozeti ve karar kutuları: kart ve kablo tahtası aynı metni kullanır. */
  var UC_CANLI = "bu uç ana anahtar OFF iken de canlı", SIMDI_TAKMA = "BU UCU ŞİMDİ TAKMA";
  function ucCanliRozet(uc) {
    if (!uc || !uc.kapaliyken_canli) return "";
    return '<div class="uc-rozetler">' + L.rozet("<b>" + UC_CANLI + (uc.canli_kosul && uc.canli_kosul.metin ? ":" : "") + "</b>" +
      (uc.canli_kosul && uc.canli_kosul.metin ? "<span>" + e(uc.canli_kosul.metin) + "</span>" : ""), "tehlike") + "</div>";
  }
  function kararKutuUc(d) {
    return '<div class="karar-kutu"><b>KARAR BEKLİYOR: bu ucu bağlama, proje sorumlusuna sor.</b> ' + e(kararMetni(d)) +
      L.yazma("ky:karar:" + d.etiket, "karar:", "____") + "</div>";
  }
  function kararKutuDamar(d) {
    return '<div class="karar-kutu"><b>KARAR BEKLİYOR: bu damarı bağlama, proje sorumlusuna sor.</b> ' + e(kararMetni(d)) +
      L.yazma("ky:karar:" + d.etiket, "karar:", "____") + "</div>";
  }
  function kararKutu(d, uc) { return damarKarar(d) ? kararKutuDamar(d) : ucKarar(d, uc) ? kararKutuUc(d) : ""; }

  /* "Şimdi takma" kutusu: kart ve kablo tahtası (öbür uç sonra takılırken) aynı metni kullanır. */
  function simdiTakma(uc) {
    var b = bosta(uc); if (!b) return "";
    return '<div class="simdi-takma"><b>' + SIMDI_TAKMA + "</b>: etiketle, boşta bırak" + (b.asama ? "; aşama " + e(L.de(b.asama)) + " bağlanır" : "") +
      (b.not ? " (" + e(b.not) + ")" : "") + "." + L.isaret(b.sinif) + "</div>";
  }
  var simdiAsama = null;   // kablo tahtası: bu aşamada takılan uçta "şimdi takma" basılmaz (ucYakin o.asama)
  function ucBlok(k, harf, uc, d, yan) {
    var o = L.ucOzet(uc), h = [], dk = damarKarar(d), uk = ucKarar(d, uc), karar = dk || uk;
    var b = karar ? null : bosta(uc);
    var simdi = !!(b && simdiAsama != null && b.asama && simdiAsama >= b.asama);
    if (simdi) b = null;
    h.push('<div class="uc' + (b ? " bosta" : "") + (karar ? " karar" : "") + '"><div class="uc-harf" title="' + harf + ' tarafı">' + harf + "</div><div>");
    if (b) h.push(simdiTakma(uc));
    if (simdi && uc.kart_ek && uc.kart_ek.asama_notu) h.push('<div class="uc-satir belirgin">' + e(uc.kart_ek.asama_notu) + L.isaret(uc.kart_ek.asama_sinif || "kayit") + "</div>");
    h.push('<div class="uc-parca">' + L.parcaBag(uc.parca) + "</div>");
    // R1: sağ / sol adlı parçada fiziksel yer (önden bakana göre)
    // R10: aynı parçanın fiziksel yeri ve uç grubu satırı kartta bir kez (ilk damarda); sonrakilerde yinelenmez
    if (uc.fiziksel_yer && uc.fiziksel_yer.metin && !birKez("fy|" + uc.parca + "|" + uc.fiziksel_yer.metin)) h.push('<div class="uc-satir belirgin">' + e(uc.fiziksel_yer.metin) + L.isaret(uc.fiziksel_yer.sinif, uc.parca) + "</div>");
    if (o.bilinmiyor) h.push('<div class="uc-buyuk">' + L.kayitYok("yazi:" + d.etiket + harf, "kart yazısı") + "</div>");
    else h.push('<div class="uc-buyuk' + (o.buyukSinif === "oneri" ? " oneri-ad" : "") + '">' + e(o.buyuk) + L.yaziIsareti(o.buyukSinif, o.yazisiz) +
      (uc.pin_no && uc.pin_no.metin ? ' <span class="uc-pin">' + e(uc.pin_no.metin) + L.isaret(uc.pin_no.sinif, uc.parca) + "</span>" : "") + "</div>");
    if (uk) h.push(kararKutuUc(d));   // R5: yalnız bu uç karar bekliyor: yer, yapılış, zaman basılmaz
    if (!karar) {
      var alt = o.alt.map(function (x) { return String(x).replace(/\s*·\s*düğüm:.*$/, ""); }).filter(function (x) { return x && !birKez("alt|" + uc.parca + "|" + x); });
      if (alt.length) h.push('<div class="uc-satir belirgin">' + alt.map(e).join(" · ") + "</div>");
      if (o.yer) {   // R10: "(parçayı resimdeki gibi tutunca)" yalnız parça yüzleri başlığında; bara yerinde damga yok (proje CAD'i = kayıt)
        var yd = uc.yer_damga || {};
        h.push('<div class="uc-satir uc-yer">yer: ' + e(o.yer) + (yd.kod === "proje-cad" ? "" : L.isaret(yd.sinif || (uc.yuz_uc && uc.yuz_uc.sinif), uc.parca)) + "</div>");
      }
      if (uc.yuz_uc && uc.yuz_uc.adaylar) h.push('<div class="uc-satir">' + L.kayitYok(null, "uç eşleşmesi belirsiz; kart yazısına bak") + "</div>");
    }
    var ou = karar ? null : ortakUc(k, uc);
    if (!karar && uc.ipucu && uc.ipucu.metin && !uc.bara && !(ou && ou.dagitim && ou.dagitim.metin === uc.ipucu.metin)) h.push('<div class="uc-ipucu">' + e(uc.ipucu.metin) + L.isaret(uc.ipucu.sinif, uc.parca) + "</div>");
    if (!karar && uc.iki_uclu) {
      var iu = uc.iki_uclu;
      h.push('<div class="iki-uclu"><b>Bu uç: ' + e(iu.uc_adi) + ".</b> Öbür uç: " + e(iu.obur_uc_adi) + ". " + e(iu.ayni_vida_uyarisi || "") + L.isaret(iu.sinif) + "</div>");
    }
    h.push(ucCanliRozet(uc));
    if (!karar) {
      h.push(yapilisHtml(uc, k));
      if (uc.bara) h.push(yiginMini(uc, d));
      if (ou) h.push('<div class="ortak-uc"><b>' + e(ou.metin) + "</b>. " + (ou.dagitim && ou.dagitim.metin ? "Dağıtım: " + e(ou.dagitim.metin) + L.isaret(ou.dagitim.sinif, uc.parca) : "") +
        " " + L.parcaBag(uc.parca, L.parcaAd(uc.parca) + " sayfası ›") + "</div>");
      if (uc.ara_dugum && uc.ara_dugum.metin) h.push('<div class="uc-satir">' + e(uc.ara_dugum.metin) + L.isaret(uc.ara_dugum.sinif) + "</div>");
      if (uc.kuyruk) h.push('<div class="ara-eleman"><b>Kuyruk:</b> ' + e(L.temiz(uc.kuyruk.ne || "")) + "</div>");
    }
    var rz = rozetler(uc.rozetler, !!ou || karar);
    if (rz) h.push('<div class="uc-rozetler">' + rz + "</div>");
    h.push('<div class="uc-onay">' + L.onay("u:" + d.etiket + yan, harf + " ucu takıldı" + (karar ? " (karar gelince)" : b ? " (aşama " + e(b.asama) + ")" : "")) + "</div>");
    h.push("</div></div>");
    return h.join("");
  }

  /* Bara ucu: saplamanın köprüler dahil tam yığını (alttan üste), bu tel vurgulu. Sıra kayıtta yoksa öneri damgası. */
  function yiginMini(uc, d) {
    var b = uc.bara, tam = b.yigin_tam || [], kur = b.yigin_kurali || null;
    var n = b.yigin_sira_tam || b.yigin_sira, top = b.yigin_toplam || tam.length || b.pabuc_toplam;
    var h = '<div class="uc-yigin"><div class="uy-bas"><b>Yığında alttan ' + e(n) + ". pabuç</b> (saplama " + e(b.kisaltma) + ": toplam " + e(top) + " pabuç)" +
      (kur ? L.isaret(kur.sinif) : "") + "</div>";
    if (tam.length) {
      h += '<ol class="uy-liste" title="alttan üste: 1 en altta">' + tam.slice().reverse().map(function (x) {
        var bu = x.damar === d.etiket, kim = x.tur === "kopru" ? x.kim : x.damar;
        return '<li class="' + (bu ? "bu" : "") + (x.tur === "kopru" ? " kopru" : "") + '"><span class="uy-no">' + e(x.sira) + "</span>" +
          '<i class="sw" style="background:' + e(L.PABUC_HEX[x.pabuc_renk] || "#9e9e9e") + '" title="' + e(x.pabuc_renk || "") + ' pabuç"></i>' +
          '<span class="uy-ad"><b class="kod">' + e(kim) + "</b> " + e(x.pabuc_renk || "") + " pabuç · " + e(x.iletken_metni || "") + (bu ? " <b>← bu tel</b>" : "") + "</span></li>";
      }).join("") + "</ol>";
      h += '<div class="uy-alt">üstte: düz pul + yaylı pul + somun · 1 en altta</div>';
    }
    if (kur && kur.metin && kur.sinif !== "kayit") h += '<details class="uy-neden"><summary>Bu sıra neden böyle?</summary><p class="kucuk">' + e(kur.metin) + "</p></details>";
    return h + "</div>";
  }

  /* Ara eleman kutusu: ne, nereye yakın, nasıl takılır, KONTROL'de ne beklenir. Karar bekleyen damarda "nerede" ve "nasıl" basılmaz (R5). */
  function araKutu(d) {
    var ke = (d.kart_ek && d.kart_ek.ara_eleman) || null, liste = d.ara_elemanlar || [], dk = damarKarar(d);
    if (!liste.length && !ke) return "";
    if (!liste.length) {
      return '<div class="ara-eleman"><b>Ara eleman: ' + e(ke.ne) + "</b>" + L.isaret(ke.sinif) +
        (!dk && ke.yer ? "<div>nerede: " + e(ke.yer) + "</div>" : "") + (!dk && ke.yontem ? "<div>nasıl: " + e(ke.yontem) + "</div>" : "") +
        (dk ? '<div class="karar-kutu"><b>KARAR BEKLİYOR: bu elemanı takma.</b> Yeri kayıtta yok: proje sorumlusuna sor.</div>' : "") + "</div>";
    }
    return liste.map(function (ae, i) {
      var kb = dk || ae.karar_bekliyor;
      var yan = ae.uc ? (d.taraf && d.taraf[ae.uc]) || (ae.uc === "a" ? "A" : "B") : null;
      var uc = ae.uc ? d.uclar[ae.uc] : null, yer = gor(ae, "yer");
      var yakin = yan ? yan + " ucuna yakın (" + (uc ? L.parcaAd(uc.parca) : "") + ")" + (yer ? "; " + yer : "") : (yer || "yeri kayıtta yok");
      var nasil = (i === 0 && ke && ke.yontem) ? ke.yontem : gor(ae, "nasil");
      var nasilSinif = (i === 0 && ke && ke.yontem) ? ke.sinif : ae.nasil_sinif;
      var kon = ae.kontrol || {}, ad = gor(ae, "ad") || ae.ad || "";
      // R10: "1N5819 1N5819 Schottky diyot (seri) seri" yinelemesi: değer adın başındaysa ve bağlantı adda yazılıysa bir kez
      var degerGoster = ae.deger && ad.indexOf(ae.deger) !== 0, bagGoster = ae.baglanti && ad.indexOf(ae.baglanti) < 0;
      return '<div class="ara-eleman"><div class="ae-bas">' + (degerGoster ? '<span class="ae-deger">' + e(ae.deger) + "</span>" : "") +
        "<b>" + (degerGoster ? e(ad) : '<span class="ae-deger">' + e(ae.deger || "") + "</span> " + e(ad.slice((ae.deger || "").length).trim())) + "</b>" +
        (bagGoster ? '<span class="kucuk">' + e(ae.baglanti) + "</span>" : "") + "</div>" +
        (kb ? '<div class="karar-kutu"><b>KARAR BEKLİYOR: bu elemanı takma.</b> Yeri kayıtta yok: proje sorumlusuna sor.</div>' :
          "<div><b>nerede:</b> " + e(yakin) + (ae.yer_sinif === "bilinmiyor" || !(yan || yer) ? L.isaret("bilinmiyor") : "") + "</div>") +
        (!kb && gor(ae, "yon") ? "<div><b>yön:</b> " + e(gor(ae, "yon")) + "</div>" : "") +
        (kb ? "" : nasil ? "<div><b>nasıl:</b> " + e(nasil) + L.isaret(nasilSinif) + "</div>" : "<div>" + L.kayitYok(null, "takılış: proje sorumlusuna sor") + "</div>") +
        (!kb && kon.beklenen ? '<div class="ae-kontrol"><b>KONTROL:</b> ' + e(kon.beklenen) + L.isaret(kon.sinif) + (kon.not ? ' <span class="kucuk">(' + e(kon.not) + ")</span>" : "") + "</div>" : "") +
        "</div>";
    }).join("");
  }

  function surekliBeklenen(k, d) {
    var s = ((k.kontrol && k.kontrol.sureklilik) || []).filter(function (x) { return x.damar === d.etiket; })[0];
    return s || null;
  }
  function hepsiZorunlu(k) { return k.damarlar.every(function (d) { return d.etiket_metni && d.etiket_metni.metin && d.etiket_metni.zorunlu; }); }

  function damarBasHtml(k, d) {
    return '<span class="etiket">' + e(d.etiket) + '</span><span class="dad">' + e(L.eksi(L.damarAd(d))) + "</span>" + L.telKutu(d.tel_rengi) +

      (d.gerilim && !/^\s*[-−—]\s*$/.test(d.gerilim) ? '<span class="kucuk">' + e(d.gerilim) + "</span>" : "");   // boş gerilim ("-") basılmaz
  }
  function damarBlok(k, d, katla) {
    var ta = L.taraflar(d), h = [], ke = d.kart_ek || {}, dk = damarKarar(d);
    if (katla) {   // R10: telefonda katlı; başlık: damar, renk, A → B, durum (sayaç)
      // U12: karar bekleyen damar katlıyken de başlıkta kırmızı rozetle belli
      h.push('<section class="damar katli" id="d-' + e(d.etiket) + '"><details class="damar-kat" open data-katla><summary class="damar-bas">' + damarBasHtml(k, d) +
        (dk ? '<span class="ls-karar dk-karar">KARAR BEKLİYOR: bağlama</span>' :
          ["A", "B"].filter(function (t) { return ucKarar(d, ta[t]); }).map(function (t) { return '<span class="ls-karar dk-karar">KARAR BEKLİYOR: ' + t + " ucu</span>"; }).join("")) +
        '<span class="dk-yol">' + e(L.parcaAd(ta.A.parca)) + " " + e(L.ucOzet(ta.A).buyuk || "?") + " → " + e(L.parcaAd(ta.B.parca)) + " " + e(L.ucOzet(ta.B).buyuk || "?") + "</span>" +
        '<span class="dk-durum" data-say="damar-durum" data-arg="' + e(d.etiket) + '"></span></summary>');
    } else {
      h.push('<section class="damar" id="d-' + e(d.etiket) + '"><div class="damar-bas">' + damarBasHtml(k, d) + "</div>");
    }
    if (d.yazilim_adi && d.yazilim_adi.metin && d.yazilim_adi.goster !== false) {   // R1: goster false → yalnız Proje kaydında
      h.push('<div class="damar-yazilim">' + L.rozet('<span class="ad">yazılım adı</span><b class="kod">' + e(d.yazilim_adi.metin) + "</b>", "uyari") +
        " " + e(d.yazilim_adi.uyari || "bağlarken kart adına bak (önden bakana göre)") + "</div>");
    }
    if (dk) h.push(kararKutuDamar(d));
    if (ke.uyari) h.push('<div class="damar-uyari">' + e(ke.uyari) + "</div>");
    var kt = d.kopru_talimati;
    if (kt && !dk) {
      h.push('<div class="kopru-kutu"><b>KÖPRÜ:</b> ' + e(kt.kayit_kismi || kt.metin) + L.isaret(kt.kayit_sinif) +
        (kt.yontem ? "<div><b>nasıl:</b> " + e(kt.yontem) + L.isaret(kt.yontem_sinif) + "</div>" : "") + "</div>");
    }
    h.push(ucBlok(k, "A", ta.A, d, ta.Ayan));
    h.push(araKutu(d));
    h.push(ucBlok(k, "B", ta.B, d, ta.Byan));
    var alt = [];
    if (gor(d, "not")) alt.push('<span class="kucuk">not: ' + e(gor(d, "not")) + "</span>");
    var em = d.etiket_metni;
    if (dk) {   // R5: karar bekleyen damarda yalnız karar; bayrak ve süreklilik karar gelince (KONTROL listesinde işaretli)
      h.push('<div class="damar-alt"><span class="kucuk">bayrak ve süreklilik: karar gelince (KONTROL).</span></div>' + (katla ? "</details>" : "") + "</section>");
      return h.join("");
    }
    if (em && em.metin && em.goster !== false) alt.push('<span class="kucuk">bayrak etiket: <b class="kod">' + e(em.metin) + "</b>" +
      (em.zorunlu && !hepsiZorunlu(k) ? " (iki uçta zorunlu)" : "") + L.isaret(em.sinif) + "</span>");
    var sb = surekliBeklenen(k, d);
    alt.push(L.onay("s:" + d.etiket, sb && sb.tur === "gozle" ? e(sb.beklenen) : "süreklilik A↔B: " + e(sb ? (sb.beklenen === "≈ 0 Ω (bip)" ? "bip" : sb.beklenen) : "bip")));
    h.push('<div class="damar-alt">' + alt.join("") + "</div>" + (katla ? "</details>" : "") + "</section>");
    return h.join("");
  }
  /* Katlı damar başlığındaki durum: "A ✓ · B ☐", karar / sonra takılacak uçlar ayrı sözcükle. */
  L.sayaclar["damar-durum"] = function (et) {
    var x = L.damar[et]; if (!x) return "";
    var d = x.d, ta = L.taraflar(d), r = [];
    ["A", "B"].forEach(function (t) {
      var u = ta[t], yan = ta[t + "yan"], tak = L.depo.al("u:" + d.etiket + yan);
      var s = tak ? "✓" : (damarKarar(d) || ucKarar(d, u)) ? "karar" : bosta(u) ? "sonra" : "☐";
      r.push('<span class="dk-' + (tak ? "ok" : s === "☐" ? "bos" : "bekle") + '">' + t + " " + s + "</span>");
    });
    return r.join(" ");
  };

  /* ---------- ÖNCE BAK ---------- */
  function onceBak(k) {
    var t = k.teyitler || {kisa: [], tam: []}, ke = k.kart_ek || {}, uy = (ke.uyarilar || []).slice(), h = [];
    var metinler = uy.map(function (x) { return gor(x, "metin"); }).join(" ");
    if ((ke.dur || []).length) {   // R10: DUR metni yalnız DUR kutusunda; burada kısa gönderme ve sayaç
      h.push('<div class="dur-hatirlat"><b>DUR:</b> bu kartta ' + ke.dur.length + ' madde var; <a href="#dur-' + e(k.kimlik) +
        '" data-kaydir="dur-' + e(k.kimlik) + '">kartın başındaki DUR kutusunda</a> doğrula (<span data-say="dur-say" data-arg="' + e(k.kimlik) + '"></span>).</div>');
    }
    var ist = k.istisna;
    if (ist && ist.asiyor && !/Kayıtlı istisna/i.test(metinler)) uy.push({metin: "Kayıtlı istisna: " + L.temiz(ist.metin), sinif: ist.sinif});
    var aa = k.ana_anahtar_kapaliyken_canli;
    if (aa && aa.deger && !/(kapalıyken|OFF iken)/i.test(metinler)) uy.push({metin: (aa.metin || "") + ": " + (aa.neden || ""), sinif: aa.sinif});
    var ir = k.iletken_rengi;
    if (ir && ir.durum === "fabrika-kablosuna-uymaz" && ir.uyari && !/BEYAZ/.test(metinler)) uy.push({metin: ir.uyari, sinif: ir.uyari_sinif});
    var kisa = (t.kisa && t.kisa.length ? t.kisa : t.tam) || [];
    h.push(kisa.map(function (x) {
      return '<div class="teyit">' + L.onay("t:" + x.id, e(gor(x, "metin")) + (x.ne_zaman ? ' <span class="kucuk">(' + e(x.ne_zaman) + ")</span>" : "") + L.isaretTeyit(x.sinif)) +
        L.yazma("tc:" + x.id, "cevap:", "____") + "</div>";
    }).join(""));
    h.push(onceBakListe(k, uy));
    if (!h.join("")) return "";
    return '<div class="sari-kutu"><h3>ÖNCE BAK</h3>' + h.join("") + "</div>";
  }
  /* ÖNCE BAK'ın uyarı maddeleri (kart ve kablo tahtası aynı liste). uy verilmezse kartın uyarıları + istisna + canlılık + renk. */
  function onceBakUyarilari(k) {
    var ke = k.kart_ek || {}, uy = (ke.uyarilar || []).slice(), metinler = uy.map(function (x) { return gor(x, "metin"); }).join(" ");
    var ist = k.istisna;
    if (ist && ist.asiyor && !/Kayıtlı istisna/i.test(metinler)) uy.push({metin: "Kayıtlı istisna: " + L.temiz(ist.metin), sinif: ist.sinif});
    var aa = k.ana_anahtar_kapaliyken_canli;
    if (aa && aa.deger && !/(kapalıyken|OFF iken)/i.test(metinler)) uy.push({metin: (aa.metin || "") + ": " + (aa.neden || ""), sinif: aa.sinif});
    var ir = k.iletken_rengi;
    if (ir && ir.durum === "fabrika-kablosuna-uymaz" && ir.uyari && !/BEYAZ/.test(metinler)) uy.push({metin: ir.uyari, sinif: ir.uyari_sinif});
    return uy;
  }
  /* o.asama (kablo tahtası): uç kartın kendi aşamasından sonra takılıyorsa, kartın "bu aşamada …" notları o aşama için yazılmıştır
     (ör. G12 aşama 2: "bara ucu bu aşamada boşta kalır") ve uçun aşamasında gösterilmez. Kart bu seçeneği vermez: davranışı aynı. */
  function onceBakListe(k, uy, o) {
    if (!uy) uy = onceBakUyarilari(k);
    var yazili = yaziliUcVar(k), baskaAsama = !!(o && o.asama != null && k.asama && +o.asama !== +k.asama.no);
    uy = uy.filter(function (x) {
      var m = gor(x, "metin");
      if (baskaAsama && /\bbu aşamada\b/i.test(m)) return false;
      if (!yazili && /kart üstündeki yazıya göre/.test(m)) return false;   // yazısız parçada "yazıya göre" ipucu yok
      return !(k.baglama_kurali && k.baglama_kurali.metin && /ÖNDEN bakan/.test(m));   // R1 bağlama kuralı rozetlerin altında bir kez
    });
    return uy.length ? '<ul class="uyari-liste once-uyari">' + uy.map(function (x) { return "<li>" + e(gor(x, "metin")) + L.isaretGenel(x.sinif) + "</li>"; }).join("") + "</ul>" : "";
  }
  L.sayaclar["sure-say"] = function (kid) {
    var k = L.kablo[kid]; if (!k) return "";
    var l = ((k.kontrol && k.kontrol.sureklilik) || []).filter(function (s) { return (s.tur === "gozle" || s.beklenen === "≈ 0 Ω (bip)") && !damarKarar((L.damar[s.damar] || {}).d); });
    return l.filter(function (s) { return L.depo.al(s.anahtar); }).length + " / " + l.length + " işaretli";
  };
  L.sayaclar["dur-say"] = function (kid) {
    var k = L.kablo[kid]; if (!k) return "";
    var n = ((k.kart_ek || {}).dur || []).length, t = 0;
    for (var i = 0; i < n; i++) if (L.depo.al("dur:" + kid + ":" + i)) t++;
    return t + " / " + n + " işaretli";
  };

  /* ---------- KONTROL ---------- */
  function kontrol(k) {
    var h = [], kn = k.kontrol, gozle = !!(kn && kn.hazir_gozle);
    if (kn) {
      // R10: düz "A↔B bip" ve "gözle" maddeleri damar bloğunun altında işaretlenir (aynı anahtar); burada tek satır ve sayaç
      var duz = (kn.sureklilik || []).filter(function (s) { return (s.tur === "gozle" || s.beklenen === "≈ 0 Ω (bip)") && !damarKarar((L.damar[s.damar] || {}).d); });
      if (duz.length) h.push('<div class="kontrol-ozet"><b>' + (duz.every(function (s) { return s.tur === "gozle"; }) ? "Her fişe gözle bak" : "Her damarda A↔B bip") +
        ":</b> damar bloğunun altındaki kutuyu işaretle (" + '<span data-say="sure-say" data-arg="' + e(k.kimlik) + '"></span>).</div>');
      (kn.sureklilik || []).forEach(function (s) {
        var d = (L.damar[s.damar] || {}).d || {};
        var bek = s.tur === "gozle" ? s.beklenen : s.beklenen === "≈ 0 Ω (bip)" ? "A↔B bip" : s.beklenen;
        if (s.tur !== "gozle") gozle = false;
        if (duz.indexOf(s) >= 0) return;
        h.push(L.onay(s.anahtar, '<b class="kod">' + e(s.damar) + "</b> " + e(L.eksi(L.damarAd(d))) + ": " + e(bek) + L.isaret(s.sinif) +
          (damarKarar(d) ? ' <span class="isr karar">karar gelince</span>' : "")));
      });
      (kn.bip_yok || []).forEach(function (x) {
        var a = (L.damar[x.a] || {}).d || {}, b = (L.damar[x.b] || {}).d || {};
        h.push(L.onay(x.anahtar, '<b class="kod">' + e(x.a) + "</b> (" + e(L.eksi(L.damarAd(a))) + ") ile <b class=\"kod\">" + e(x.b) + "</b> (" + e(L.eksi(L.damarAd(b))) +
          ") arası <b>bip YOK</b>" + (x.neden && x.neden !== "+ ile −" ? ' <span class="kucuk">' + e(x.neden) + "</span>" : "")));
      });
      if (kn.cekme) h.push(L.onay(kn.cekme.anahtar, e(kn.cekme.metin)));
    } else {
      k.damarlar.forEach(function (d) { h.push(L.onay("s:" + d.etiket, '<b class="kod">' + e(d.etiket) + "</b> " + e(L.damarAd(d)) + ": A↔B bip")); });
      h.push(L.onay("kk:" + k.kimlik + ":cekme", "çekme testi: her uç elle çekince yerinde"));
    }
    // R7: hazır kabloda (FPC, HDMI, USB) ölçü aleti istenmez; "A↔B bip" yalnız kesilip lehimlenen damarda
    var araVar = k.damarlar.some(function (d) { return (d.ara_elemanlar || []).length; });
    var not = gozle ? '<p class="kucuk kontrol-not">Hazır kablo: ölçü aleti gerekmez; her fişe gözle bak.' + L.isaret("oneri") + "</p>" :
      '<p class="kucuk kontrol-not">Enerji yokken, multimetre bip kademesinde ölç' + (araVar ? "; ara elemanlı damarda yazan kademede" : "") + "." + L.isaret("oneri") +
      (kn && kn.kondansator_notu ? " " + e(kn.kondansator_notu.metin) + "." + L.isaret(kn.kondansator_notu.sinif) : "") + "</p>";
    // R10 / yürüyüş#9: micro-B, USB-A, 3,5 mm fişli kartta Başla'daki pin şemasına bağ (sayfa ajanı ekledi)
    return not + '<div class="kontrol-liste">' + h.join("") + "</div>" + (L.pinBaglari ? L.pinBaglari(k.kimlik, null) : "");
  }

  function parcaAdlari(k) {
    var adlar = [];
    ["A", "B"].forEach(function (t) { (k.taraflar[t] || []).forEach(function (x) { if (adlar.indexOf(x.parca) < 0) adlar.push(x.parca); }); });
    return adlar;
  }

  /* Kart içi kaydırma bağları (#dur-G06, Tarif N ↑): adres değişmez, yalnız kaydırılır. Tarif bağından sonra tarifte "↩ damara dön" belirir. */
  var donus = null;
  function ac(el) { for (var p = el; p; p = p.parentElement) if (p.tagName === "DETAILS" && !p.open) p.open = true; }
  document.addEventListener("click", function (ev) {
    var don = ev.target && ev.target.closest && ev.target.closest("[data-don]");
    if (don) {
      ev.preventDefault();
      if (donus && document.body.contains(donus)) {
        ac(donus); donus.scrollIntoView({block: "center"});
        donus.classList.add("donus-vurgu"); var d0 = donus; setTimeout(function () { d0.classList.remove("donus-vurgu"); }, 1600);
      }
      return;
    }
    var a = ev.target && ev.target.closest && ev.target.closest("[data-kaydir]");
    if (!a) return;
    ev.preventDefault();
    var el = document.getElementById(a.getAttribute("data-kaydir"));
    if (!el) return;
    if (a.classList.contains("ot-bag")) {
      donus = a.closest(".uc") || a.closest("section.damar") || a;
      var dm = a.closest("section.damar");
      document.querySelectorAll(".ot-don").forEach(function (b) {
        b.hidden = false; b.textContent = "↩ " + (dm ? dm.id.replace(/^d-/, "") : "damar") + " damarına dön";
      });
    }
    ac(el); el.scrollIntoView({block: "start"});
  });
  /* "Hepsini aç / kapat" (katlı damar blokları) */
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("[data-katla-hepsi]");
    if (!b) return;
    var liste = document.querySelectorAll("details[data-katla]"), acik = b.getAttribute("data-acik") === "1";
    liste.forEach(function (d) { d.open = !acik; });
    b.setAttribute("data-acik", acik ? "0" : "1"); b.textContent = acik ? "Hepsini aç" : "Hepsini kapat";
  });

  /* ---------- R9: "bitti" ve "şimdi takma" uyarıları (kilit yok: kullanıcı yine de işaretleyebilir) ---------- */
  function uyariYaz(sablon, yedek, x) {
    var s = String(sablon || yedek);
    Object.keys(x || {}).forEach(function (a) { s = s.split("{" + a + "}").join(String(x[a])); });
    return s;
  }
  function uyariGoster(yer, metin, dugmeler, tur, html) {   // html: metin hazır HTML (bağlı; L.kart işlevlerinden, içi kaçışlı)
    var eski = yer.parentNode && yer.parentNode.querySelector(".ilr-uyari"); if (eski) eski.parentNode.removeChild(eski);
    var k = document.createElement("div");
    k.className = "ilr-uyari" + (tur ? " " + tur : ""); k.setAttribute("role", "alert");
    k.innerHTML = "<p>" + (html ? metin : e(metin)) + '</p><div class="ilr-dugme">' + dugmeler.map(function (d, i) {
      return '<button type="button" class="btn ince' + (i === 0 && dugmeler.length > 1 ? " ana" : "") + '" data-i="' + i + '">' + e(d.yazi) + "</button>";
    }).join("") + "</div>";
    yer.parentNode.insertBefore(k, yer.nextSibling);
    k.querySelectorAll("button").forEach(function (b) {
      b.addEventListener("click", function () { var d = dugmeler[+b.getAttribute("data-i")]; if (k.parentNode) k.parentNode.removeChild(k); if (d.f) d.f(); });
    });
  }
  L.uyariYaz = uyariYaz; L.uyariGoster = uyariGoster;
  /* Kablo tahtası DUR adımı: doğrulanmamış DUR maddesi varken "Sıradaki" bu uyarıyı açar. */
  function durBos(k) { return ((k.kart_ek || {}).dur || []).filter(function (x, i) { return !L.depo.al("dur:" + k.kimlik + ":" + i); }).length; }
  function durUyari(k, yer, devam) {
    var n = durBos(k);
    if (!n) return false;
    uyariGoster(yer, "Bu kartta doğrulanmamış DUR maddesi var (" + n + " madde). DUR maddelerini doğrulamadan ilerleme. Yine de geç?",
      [{yazi: "Vazgeç"}, {yazi: "Yine de geç", f: devam}], "dur");
    return true;
  }   // kapı "geçti" uyarısı da aynı kutuyu kullanır (66-kapi.js)
  function kalanBildir(yer, k) {
    var U = L.M.uyari_metinleri || {}, kal = L.kalanUclar(k), m = [];
    if (kal.length) m.push(uyariYaz(U.bitti_kalan, "Kart 'bitti ({n} uç sonra takılacak)' olarak işaretlendi. Sonraki aşamalarda takılacak uçlar: {liste}.",
      {n: kal.length, liste: kal.map(function (x) { return x.ad + (x.karar ? " (karar bekliyor)" : x.asama ? " (aşama " + x.asama + ")" : ""); }).join(", ")}));
    if (kal.some(function (x) { return x.karar; })) m.push(uyariYaz(U.bitti_karar, "Bu kartta karar bekleyen damar var: o damarı bağlamadan kartı bitti say; karar gelince kartı yeniden aç."));
    if (m.length) uyariGoster(yer, m.join(" "), [{yazi: "Tamam"}], "bilgi");
  }
  /* U12: kartta işaretlenmemiş uç ("takıldı"), süreklilik ve KONTROL kutuları. Şimdi takılmayacak (soluk) ve karar bekleyen uçlar,
     "karar gelince" satırları sayılmaz; aynı anahtar bir kez sayılır. Kart sayfası dışında (kutular yoksa) 0. */
  function bosKutular(el, k) {
    var art = el.closest("article.kablo-kart") || document.querySelector('article.kablo-kart[data-kimlik="' + k.kimlik + '"]');
    if (!art) return 0;
    var sayilan = {}, n = 0;
    art.querySelectorAll('input[type="checkbox"][data-depo]').forEach(function (x) {
      var a = x.getAttribute("data-depo");
      if (!/^(u:|s:|kk:)/.test(a) || sayilan[a]) return;
      sayilan[a] = 1;
      if (x.closest(".uc.bosta, .uc.karar")) return;
      var lb = x.closest("label");
      if (lb && lb.querySelector(".isr.karar")) return;
      if (!L.depo.al(a)) n++;
    });
    return n;
  }
  window.addEventListener("change", function (ev) {
    var el = ev.target;
    if (!el || el.type !== "checkbox" || !el.checked || !el.getAttribute) return;
    var an = el.getAttribute("data-depo") || "", U = (L.M && L.M.uyari_metinleri) || {}, lab = el.closest("label") || el;
    var mk = /^k:(.+)$/.exec(an);
    if (mk && L.kablo[mk[1]]) {
      var k = L.kablo[mk[1]], dur = ((k.kart_ek || {}).dur || []).filter(function (x, i) { return !L.depo.al("dur:" + k.kimlik + ":" + i); });
      // U12: uç içindeki DUR (sigorta kutusu çıkış ucu: "uç tipi" alanı boşsa açık) ve boş uç / süreklilik / KONTROL kutuları da sayılır
      var ucDur = (k.uc_dur_listesi || []).filter(function (x) { return x.anahtar && !L.depo.al(x.anahtar); });
      var bos = bosKutular(el, k);
      if (dur.length || ucDur.length || bos) {
        el.checked = false; ev.stopImmediatePropagation();
        var m = [];
        if (dur.length || ucDur.length) m.push("Bu kartta doğrulanmamış DUR maddesi var (" + (dur.length + ucDur.length) + " madde" +
          (ucDur.length ? "; " + ucDur.length + " uçta uç tipi yazılmadı" : "") + "). DUR maddelerini doğrulamadan 'bitti' deme.");
        if (bos) m.push(bos + " kutu boş (uç takıldı, süreklilik ya da KONTROL).");
        m.push("Yine de bitti mi?");
        uyariGoster(lab, m.join(" "), [{yazi: "Yine de bitti", f: function () { L.depo.koy(an, true); kalanBildir(lab, k); }}, {yazi: "Vazgeç"}],
          dur.length || ucDur.length ? "dur" : "");
        return;
      }
      setTimeout(function () { kalanBildir(lab, k); }, 0);
      return;
    }
    var mu = /^u:(.+)([ab])$/.exec(an), x = mu && L.damar[mu[1]];
    if (!x) return;
    var u = x.d.uclar[mu[2]], ke = u && u.kart_ek;
    if (!(ke && ke.bu_asamada === "bosta" && ke.takilacagi_asama) || damarKarar(x.d) || ucKarar(x.d, u)) return;
    // kapı sırası eki: kapı ölçümünden sonra takılacak uç (model.tahta.kapi_sonra; kayıt: aşama 11 "regülatör çıkışı ölçülür; enerji kesilip H02 ve G21
    // ekrana takılır") kapı geçmeden işaretlenirken: kapı ve kayıt alıntısıyla uyarı, iki ayrı onay (kilit yok). Tahtada ve kartta aynı; kapı geçtiyse eski kural.
    var dk = L.tahtaKapiSonra ? L.tahtaKapiSonra(an) : null;
    if (dk != null && !L.kapiGecti(dk)) {
      el.checked = false; ev.stopImmediatePropagation();
      durakUyari(lab, an, dk);
      return;
    }
    // akü ucu (ilk enerji; tahtada da kartta da): tek ölçüt ilk enerji kapısı (akü öncesi bütün uçlar, kapı 1..N−1, kapı N ölçümleri);
    // kartların "k:" bayrağı aşmaz. Eksikse enerji kapısı uyarısı ve ayrı onay (kilit yok). Öbür uçlarda kural değişmedi.
    if (L.tahtaAkuUcuMu && L.tahtaAkuUcuMu(an)) {
      var ed = L.tahtaEnerjiDurumu ? L.tahtaEnerjiDurumu() : null;
      if (!ed || ed.tamam) return;
      el.checked = false; ev.stopImmediatePropagation();
      akuUyari(lab, an, ed);
      return;
    }
    var akuTahta = !!(L.tahtaAkuUcu && L.tahtaAkuUcu(el, an));
    if (!akuTahta && L.asamaGeldi(ke.takilacagi_asama)) return;
    // kablo tahtası "k:" bayrağı kullanmaz: aşamanın gelişini kendi u: işaretlerinden türetir (kutu tahta sayfasında değilse false)
    if (L.tahtaAsamaGeldi && L.tahtaAsamaGeldi(el, ke.takilacagi_asama, an)) return;
    el.checked = false; ev.stopImmediatePropagation();
    uyariGoster(lab, uyariYaz(U.simdi_takma, "Bu ucun takılacağı aşama: {asama}. Daha önce takarsan iş sırası bozulur. Yine de 'takıldı' işaretlensin mi?",
      {asama: ke.takilacagi_asama}), [{yazi: "Yine de takıldı", f: function () { L.depo.koy(an, true); }}, {yazi: "Vazgeç"}], "simdi");
  }, true);
  L.sayaclar["kart-kalan"] = function (kid) {
    var k = L.kablo[kid]; if (!k || !L.ilerleme.kabloBitti(kid)) return "";
    var kal = L.kalanUclar(k);
    return kal.length ? '<span class="kart-kalan">bitti (' + kal.length + " uç sonra takılacak: " + e(kal.map(function (x) { return x.ad; }).join(", ")) + ")</span>" : "";
  };

  function kapiUyarisi(k) { return '<div data-say="kapi-serit" data-arg="' + k.asama.no + '"></div>'; }
  L.sayaclar["kapi-serit"] = function (no) { return L.kapiSeridi(Number(no)); };

  /* ---------- parça yüzleri: geniş ekranda çizim, dar ekranda uç şeridi + "çizimi büyüt" ---------- */
  function yuzler(k) {
    var vurgu = {}, liste = [];
    k.damarlar.forEach(function (d) { vurgu[d.etiket] = true; liste.push(d.etiket); });
    var kutular = parcaAdlari(k).map(function (ad) {
      var p = L.parca[ad]; if (!p) return "";
      // geniş ekranda küçük çizim (yalnız bu kablonun uçlarının yazısı görünür); bara ve sigorta kutusunda yalnız değen saplama / yuva
      // bara: yığın uç bloğunda tam yazılı (yiginMini); burada yalnız uç şeridi
      var cizim = p.bara ? "" :
        p.sigorta ? "" :
        p.cizim === "yuz" ? '<div class="yuz-kutu yk-svg">' + L.ciz.yuzSvg(p, {vurgu: vurgu, kucuk: true}) + "</div>" : "";
      // yazısız parçada (hiçbir ucunda kart yazısı yok) "kart üstündeki yazıya göre" ipucu basılmaz
      var yazili = (p.yuz_uclari || []).some(function (u) { return !!u.kart_yazisi; });
      var gd = p.guven_damgasi ? L.temiz(p.guven_damgasi) : "";
      if (gd && !yazili) gd = gd.replace(/[,;:]?\s*kart üstündeki yazıya göre[^.;]*/i, "").trim();
      return '<div class="yk"><div class="yk-ad"><a class="yk-bag" href="' + L.href.parca(ad) + '">' + e(L.parcaAd(ad)) + '</a><span class="yk-dugme">' +
        '<button type="button" class="btn ince" data-buyut="' + e(ad) + '" data-vurgu="' + e(liste.join(",")) + '">Çizimi büyüt</button>' +
        '<a class="yk-sayfa" href="' + L.href.parca(ad) + '">parça sayfası ›</a></span></div>' +
        L.ciz.ucSeridi(p, {vurgu: vurgu}) + (cizim ? '<div class="yk-cizim">' + cizim + "</div>" : "") +
        (gd ? '<p class="kucuk yk-damga">' + e(gd) + "</p>" : "") + "</div>";
    }).join("");
    // R10: uçların yeri damar bloklarında yazılı; parça yüzleri telefonda katlı (masaüstünde açık, baskıda açılır)
    return '<details class="kb-yuzler" open data-dar-kapa><summary class="bolum-baslik">Parça yüzleri (' + parcaAdlari(k).length + ")</summary>" +
      '<p class="kucuk yk-not">Yer (kenar, sıra) parçayı çizimdeki gibi tutunca geçerlidir.</p>' +
      '<div class="yuz-kucuk">' + kutular + "</div>" + L.ciz.yuzLejant(true) + "</details>";
  }

  /* ---------- kablo notları ve proje kaydı (katlanır) ---------- */
  function notlar(k) {
    var n = k.gorunen && k.gorunen.notlar ? k.gorunen.notlar : (k.notlar || []);
    var boyNot = gor(k.boy || {}, "not");
    n = (n || []).map(L.temiz).filter(function (x) { return x && x !== boyNot; });   // KES'te yazılı boy notu yinelenmez
    if (!n.length) return "";
    return '<div class="kb-notlar-kap"><details class="kb-notlar"><summary>Kablo notları (' + n.length + ")</summary><ul class=\"uyari-liste\">" +
      n.map(function (x) { return "<li>" + e(x) + "</li>"; }).join("") + "</ul></details></div>";
  }
  function besleme(x) {
    var g = (L.M.gosterim && L.M.gosterim.sigorta) || {};
    var ad = {"aku-bms": "akü (BMS)", "ana-sigorta": "ana sigorta", "ana-anahtar": "ana anahtar", "K1-kontak": "K1 rölesi kontağı", "K2-kontak": "K2 rölesi kontağı"};
    return (Array.isArray(x) ? x : [x]).map(function (y) { return ad[y] || g[y] || String(y).replace(/-/g, " "); }).join(" / ");
  }
  function projeKaydi(k) {
    var s = [], kaynak = [];
    if (k.rehber && k.rehber.length) s.push("<p><b>Montaj rehberi:</b> " + k.rehber.map(function (r) {
      return '<a class="rbag" href="../rehber/index.html#' + e(r.no) + '" target="_blank" rel="noopener">' + e(r.gosterim || "montaj rehberi adım " + r.no) + "</a>" +
        (r.tur === "öneri" ? L.isaret("oneri") : "");
    }).join(", ") + ' <small class="kref">yeni sekmede açılır</small></p>');
    if (k.durum) s.push("<p><b>Proje durumu:</b> " + e(gor(k.durum, "metin")) + "</p>");
    s.push("<p><b>Devre:</b> " + e(k.devre) + (k.dal ? " · dal " + e(k.dal) : "") + "</p>");
    if (k.kesit && (k.gorunen && k.gorunen.kesit_not || k.kesit.not)) s.push("<p><b>Kesit gerekçesi:</b> " + e((k.gorunen && k.gorunen.kesit_not) || L.temiz(k.kesit.not)) + "</p>");
    // kablonun genel sonlandırması kartta bir kez (damarların üstünde); burada yalnız kayıt metni
    if (k.sonlandirma) s.push("<p><b>Sonlandırma (kayıt):</b> " + e(gor(k.sonlandirma, "metin")) + "</p>");
    var ir = k.iletken_rengi;
    if (ir) s.push("<p><b>İletken rengi (proje kuralı):</b> " + e(ir.metin) + (ir.durum === "fabrika-kablosuna-uymaz" ?
      ' (fabrika kablosuna uymaz)<br><span class="kucuk">' + e(ir.uyari || "") + "</span>" : "") + "</p>");
    if (k.etiket) s.push("<p><b>Kablo ucu bayrakları</b>" + L.isaret(k.etiket.sinif) + ': A ucunda <span class="kod">' + e(k.etiket.A) +
      '</span>, B ucunda <span class="kod">' + e(k.etiket.B) + "</span></p>");
    if (k.besleme_zinciri && k.besleme_zinciri.length) s.push("<p><b>Besleme zinciri:</b> " + k.besleme_zinciri.map(function (x) { return e(besleme(x)); }).join(" → ") + "</p>");
    if (k.hazir) {
      var hz = k.hazir;
      s.push("<p><b>Hazır kablo:</b> " + e(hz.kayit ? L.temiz(gor(hz.kayit, "tur") + (hz.kayit.liste ? " · " + gor(hz.kayit, "liste") : "")) : "kayıtta tür yok") + "</p>");
      if (hz.ek) s.push("<p>" + e(gor(hz.ek, "ne")) + (gor(hz.ek, "eksik") ? '<br><span class="kucuk">' + e(gor(hz.ek, "eksik")) + "</span>" : "") + L.isaret(hz.ek_sinif) + "</p>");
      (hz.uzlasma || []).forEach(function (u) { s.push('<p class="kucuk"><b>Uzlaşma:</b> ' + e(L.temiz(u.metin)) + L.isaret(u.sinif) + "</p>"); });
      if (hz.kayit && hz.kayit.gorunen_kaynak) kaynak = kaynak.concat(hz.kayit.gorunen_kaynak);
      if (hz.ek && hz.ek.gorunen_kaynak) kaynak = kaynak.concat(hz.ek.gorunen_kaynak);
    }
    if (k.istisna) {
      var ist = k.istisna;
      s.push("<p><b>" + e(ist.rozet || "Kayıtlı istisna") + ":</b> " + e(L.temiz(ist.metin)) + (ist.kontrol ? '<br><span class="kucuk">Kontrol: ' + e(L.temiz(ist.kontrol)) + "</span>" : "") +
        (ist.gerekce ? '<br><span class="kucuk">Gerekçe: ' + e(L.temiz(ist.gerekce)) + "</span>" : "") + "</p>");
      kaynak = kaynak.concat(ist.kaynak || []);
    }
    if (k.boy && (gor(k.boy, "yontem"))) s.push('<p class="kucuk"><b>Boy tahmini yöntemi:</b> ' + e(gor(k.boy, "yontem")) + "</p>");
    var t = k.teyitler || {};
    if (t.kisa && t.kisa.length && t.tam && t.tam.length) s.push("<p><b>Teyitlerin tam metni</b></p><ul class=\"uyari-liste\">" +
      t.tam.map(function (x) { return "<li>" + e(gor(x, "metin")) + "</li>"; }).join("") + "</ul>");
    var ek = k.gorunen && k.gorunen.eksik ? k.gorunen.eksik : (k.eksik || []);
    if (ek && ek.length) s.push("<p><b>Kayıtta eksik</b></p><ul class=\"uyari-liste\">" + ek.map(function (n) { return "<li>" + e(typeof n === "string" ? n : JSON.stringify(n)) + "</li>"; }).join("") + "</ul>");
    var ya = k.damarlar.filter(function (d) { return d.yazilim_adi && d.yazilim_adi.metin; });   // R1: yazılım adları yalnız burada
    if (ya.length) s.push('<p><b>Yazılım adları</b> <span class="kucuk">(bağlarken kullanma; kart üstündeki / etiketteki ada bak)</span>: ' +
      ya.map(function (d) { return e(d.etiket) + " = " + '<span class="kod">' + e(d.yazilim_adi.metin) + "</span>"; }).join(", ") + "</p>");
    kaynak = (k.kaynaklar || []).concat(k.gorunen_kaynak || [], kaynak);
    var tek = []; kaynak.forEach(function (x) { if (x && tek.indexOf(x) < 0) tek.push(x); });
    if (tek.length) s.push('<p><b>Kaynak</b></p><ul class="kaynak-liste">' + tek.map(function (n) { return "<li>" + e(n) + "</li>"; }).join("") + "</ul>");
    return '<details class="kb-ayrinti"><summary>Proje kaydı (kaynak): montaj adımı, durum, kayıt metinleri, kaynaklar</summary>' + s.join("") + "</details>";
  }

  /* Tek bir ucun tam bloğu (kablo tahtasının "yakından" görünümü): tarif bağı yok, yapılış uçta tam yazılı. Kart değişkenleri geri yüklenir. */
  function ucYakin(k, d, yan, o) {
    var t0 = tarif, g0 = gorulen, k0 = katliKart, s0 = simdiAsama, ta = L.taraflar(d), harf = ta.Ayan === yan ? "A" : "B";
    tarif = null; gorulen = {}; katliKart = true; simdiAsama = o && o.asama != null ? o.asama : null;
    try { return ucBlok(k, harf, d.uclar[yan], d, yan); } finally { tarif = t0; gorulen = g0; katliKart = k0; simdiAsama = s0; }
  }
  /* Kablo tahtası ilk ekranı: uyarıların kısa şeridi (ikinci düzeltme D2). Kısa etiket buradaki kutuların kendi başlığıdır,
     tam metin aynı kutulardır (yeni söz yok). uclar: [{d, yan}]; o.asama: bu aşamada takılan uçta "şimdi takma" yok.
     Dönüş: {kisa: [{sinif, html}], tam: html}; uyarı yoksa kisa boş. */
  function ilkBolum(s) { var m = /^([^:]{12,}?):\s/.exec(String(s || "")); return m ? m[1] : String(s || ""); }
  /* o.g01Acik: G01'in enerji kesme satırı şeridin dışında açık yazılır (dönüşte g01; şeridin tamamında yinelenmez);
     yoksa G01 kısa çipi ("XT60’ı ayırmak bu kabloyu kesmez") şeritte görünür. */
  function uyariSeridi(k, uclar, o) {
    o = o || {};
    var kisa = [], tam = [], gorK = {}, g01 = "";
    function ekle(sinif, etiket, govde) {
      if (etiket && !gorK[etiket]) { gorK[etiket] = 1; kisa.push({sinif: sinif, html: etiket}); }
      if (govde && tam.indexOf(govde) < 0) tam.push(govde);
    }
    var aa = k.ana_anahtar_kapaliyken_canli || {}, ac = k.acil_stopta_enerjili || {};
    if (aa.deger && aa.aku_tarafi) {
      ekle("tehlike", e(aa.metin || "ANA ANAHTAR OFF İKEN DE CANLI"), g01UstBlok(k, !!o.g01Acik));
      if (o.g01Acik) g01 = g01KesSatiri(k); else ekle("tehlike", e(G01_KES_KISA), "");
    }
    var roz = ac.deger || (aa.deger && !aa.aku_tarafi) ? '<div class="rozetler">' + guvenlikRozetleri(k) + "</div>" : "";
    if (ac.deger) ekle("tehlike", e(ac.metin || "ACİL STOPTA ENERJİLİ"), roz);
    if (aa.deger && !aa.aku_tarafi) ekle("tehlike", e(aa.metin || "ANA ANAHTAR OFF İKEN DE CANLI"), roz);
    // K5.4 / DERS 7: hattın sigortası kablolarken takılmaz; çip ilk ekranda, tam cümle şeridin içinde (sayfada bir kez)
    var st = k.sigorta_takma;
    if (st && st.metin) ekle("sigorta", e(st.kisa || "Sigortayı takma") + L.isaret(st.sinif), sigortaSatiri(k));
    (uclar || []).forEach(function (x) {
      var uc = x.d.uclar[x.yan], dk = damarKarar(x.d), uk = ucKarar(x.d, uc);
      if (uc.kapaliyken_canli) ekle("tehlike", aa.deger ? "" : UC_CANLI, ucCanliRozet(uc));   // kablo düzeyi aynı uyarı varken kısa etiket bir kez
      if (dk || uk) ekle("karar", KARAR_BAS, kararKutu(x.d, uc));
      if (uc.uc_dur && uc.uc_dur.metin) ekle("dur", UC_DUR_BAS + " " + e(ilkBolum(uc.uc_dur.metin)), ucDurKutu(uc));
      var b = dk || uk ? null : bosta(uc);
      if (b && !(o.asama != null && b.asama && +o.asama >= +b.asama)) ekle("simdi", SIMDI_TAKMA, simdiTakma(uc));
    });
    if (durBos(k)) ekle("dur", durCip(k), durBlok(k));
    return {kisa: kisa, tam: tam.join(""), g01: g01};
  }
  /* DUR çipi (kablo tahtası ilk ekranı): doğrulanmamış madde sayısı ve ilk maddenin kısa adı; tam maddeler kutuda (durBlok). */
  function durKisaAd(s) {
    s = bastanDur(s).split(/[.;:(]/)[0].trim();
    if (s.length <= 40) return s;
    var c = s.slice(0, 38), i = c.lastIndexOf(" ");
    return (i > 20 ? c.slice(0, i) : c).replace(/[,\s]+$/, "") + "…";
  }
  function durCip(k) {
    var dur = (k.kart_ek || {}).dur || [], bos = dur.filter(function (x, i) { return !L.depo.al("dur:" + k.kimlik + ":" + i); });
    if (!bos.length) return DUR_BASLIK;
    return "<b>DUR:</b> " + bos.length + " madde doğrula · " + e(durKisaAd(gor(bos[0], "metin")));
  }
  /* ---------- enerji kapısı (kablo tahtası, K4). İlk enerji kapı N'nin tezgâh kaynağıdır (enerjisiz alt adımdan sonra); kapı o alt adımdan önce
     durur. Kilit değil, onaylı durak: eksik varken "Sıradaki" önce eksik listesini gösterir, geçmek için ayrıca onay ister. Sayımı 65-tahta.js yapar
     (d: {kapi, alt, tezgah, bolgeler: [{ad, n, t, ilk: {href, yazi}}], kapilar: {n, t, ilk: {href, no}}, karar, eksik, kapiEksik, tamam}). */
  /* İlk enerji cümlesi (K4; enerji kutusu ve akü ucu uyarısı aynı sözü kullanır): ilk enerji akü değil, kapının tezgâh kaynağı alt adımı. */
  function ilkEnerjiCumle(d) {
    return "İlk enerji kapı " + e(d.kapi) + " alt adım " + e(d.tezgah != null ? d.tezgah : d.alt + 1) + "’deki tezgâh kaynağıdır (alt adım " + e(d.alt) + " enerjisiz)";
  }
  /* kapanış düzeltmesi 2: aküden enerjili sonraki kapı kendi aşamasının kapıdan önce takılan uçlarını da sayar; kapıdan sonra takılanlar (d.sonraParca,
     kayıt: göğüs ekranı uçları kapı 11 ölçümünden sonra) sayılmaz ve bu söylenir. Kapıdan sonra takılan uç yoksa kendi aşaması bütünüyle sayılır. */
  function kapsamYazi(d) {
    var on = d.kendi != null && d.sonraParca && d.sonraParca.length;
    return on ? "aşama 1–" + e(d.asama) + " uçları (akü pabucu dahil) ve aşama " + e(d.kendi) + " içinde kapıdan önce takılan uçlar" :
      "aşama 1–" + e(d.kendi != null ? d.kendi : d.asama) + " uçları (akü pabucu dahil)";
  }
  function sonraYazi(d) {
    if (d.kendi == null || !d.sonraParca || !d.sonraParca.length) return "";
    return "Aşama " + e(d.kendi) + " içinde " + d.sonraParca.map(function (p) { return e(L.parcaAd ? L.parcaAd(p) : p); }).join(", ") + " uçları kayda göre kapı " + e(d.hedef) +
      " ölçümlerinden sonra takılır; burada sayılmaz. ";
  }
  function enerjiKapisi(d) {
    if (!d) return "";
    var bl = d.bolgeler.map(function (x) {
      var tm = x.n >= x.t;
      return '<li class="' + (tm ? "tamam" : "eksik") + '"><span class="ek-ad">' + e(x.ad) + '</span> <b>' + x.n + " / " + x.t + "</b>" +
        (tm ? ' <span class="ok">✓</span>' : x.ilk ? ' · ilk eksik: <a href="' + e(x.ilk.href) + '">' + e(x.ilk.yazi) + " ›</a>" + (x.ilk.kart ? ' <span class="kucuk">(tahtası yok: kablo kartı)</span>' : "") : "") + "</li>";
    });
    var kp = d.kapilar;
    bl.push('<li class="' + (kp.n >= kp.t ? "tamam" : "eksik") + '"><span class="ek-ad">Kapı 1–' + kp.t + "</span> <b>" + kp.n + " / " + kp.t + " geçti</b>" +
      (kp.n >= kp.t ? ' <span class="ok">✓</span>' : kp.ilk ? ' · ilk eksik: <a href="' + e(kp.ilk.href) + '">kapı ' + e(kp.ilk.no) + " ›</a>" : "") + "</li>");
    // d.hedef: aküden enerjili sonraki kapının sayfası (kapı 11, 13; 66-kapi.js): o kapıdan önceki bütün kapılar sayılır (motor kapanışı m1 A1)
    var bas = d.hedef ? "Kapı " + e(d.hedef) + " robotta enerjilidir; " + ilkEnerjiCumle(d).charAt(0).toLocaleLowerCase("tr-TR") + ilkEnerjiCumle(d).slice(1) +
      ". Bu kapıdan önce bütün bölgelerde " + (d.asama != null ? kapsamYazi(d) : "akü öncesi uçlar") +
      " bağlı ve kapı 1–" + kp.t + " geçmiş olmalı. " + sonraYazi(d) :
      ilkEnerjiCumle(d) + ". Ondan önce bütün bölgelerde akü öncesi uçlar bağlı ve kapı 1–" + kp.t + " geçmiş olmalı. ";
    return '<div class="enerji-kapi' + (d.tamam ? " tamam" : "") + '" data-ek-kutu><p class="ek-bas"><b>ENERJİ KAPISI</b> ' + bas +
      "Eksik varken geçmek için ayrıca onay istenir." + L.isaret("oneri") + "</p>" +
      '<p class="ek-say"><b>' + (d.tamam ? (d.hedef ? "Hepsi tamam: kapı " + e(d.hedef) + " ölçümlerine geçebilirsin." :
        "Hepsi tamam: kapı " + e(d.kapi) + " alt adım " + e(d.alt) + "’e geçebilirsin.") :
        "Eksik: " + d.eksik + " uç · " + d.kapiEksik + " kapı") + "</b></p>" +
      '<ul class="ek-liste">' + bl.join("") + "</ul>" +
      (d.karar ? '<p class="kucuk">Karar bekleyen ' + d.karar + " uç bağlanmaz; sayılmaz.</p>" : "") + "</div>";
  }
  function enerjiOnay(d) {
    return "Enerji kapısı: " + d.eksik + " uç bağlı değil, " + d.kapiEksik + " kapı geçmedi. Eksik varken kapı " + (d.hedef || d.kapi) + " ölçümlerine geçme: " +
      "bağlanmamış uç ya da geçmemiş kapı " + (d.hedef ? "enerji verilince" : "ilk enerjide") + " kısa devre ve yanlış ölçüm demektir. Yine de geçilsin mi? (Bu durak rehberin önerisidir; kayıtta yok.)";
  }
  /* Kapı sayfasında (66-kapi.js) eksik varken ölçümler onaylı durağın arkasında: düğme ve yazı (tahtadaki durakla aynı kural; kilit değil). */
  /* Tahtanın "İlk eksik" bağı uç adımı yerine enerji kapısına / ölçüm adımına (akü ucu sırası, m1 A3) ya da önündeki DUR adımına (m1 B1) gidiyorsa
     bağın yazısı (65-tahta.js; tahta bu sözü yazmaz). */
  /* kapanış düzeltmesi 2: neden "kapi" (kapı ölçümünden sonra takılan uç, kapı geçmedi; no = kapı no), "onkapi" (o kapının enerji kapısı eksik; no = ilk eksiğin
     yazısı) ve bagsiz (enerji kutusu satırı, "›" kutuda eklenir). */
  function eksikHedefYazi(neden, no, bagsiz) {
    if (neden === "kapi") return "Önce kapı " + no + " ölçümleri" + (bagsiz ? "" : " ›");
    if (neden === "onkapi") return "Önce enerji kapısı: " + no + (bagsiz ? "" : " ›");   // no: L.tahtaEnerjiHedef yazısı ("kapı 10", "taban güç paneli · adım 81")
    return (neden === "durak" ? "Önce enerji kapısı" : neden === "olcum" ? "Önce kapı ölçümü" : "Önce DUR") + ": adım " + no + (bagsiz ? "" : " ›");
  }
  function enerjiPerde(d) {
    return '<p class="ek-perde-yazi">Kapı ' + e(d.hedef || d.kapi) + " ölçümleri bu perdenin arkasında: önce enerji kapısındaki eksikleri tamamla. Eksik varken görmek için ayrıca onay istenir." +
      L.isaret("oneri") + '</p><button type="button" class="btn ek-perde-dugme" data-ek-gec="' + e(d.hedef || d.kapi) + '">Eksikleri gördüm: ölçümleri göster</button>';
  }
  /* Kapı şeridi (15-ek.js L.kapiSeridi): sırası gelen kapı ilk enerji kapısı ya da sonrası ve enerji kapısı eksikken kapıya bağ verilmez;
     bağ onaylı durağa ya da ilk eksik uca (h: 65-tahta.js L.tahtaEnerjiHedef). g: işaretsiz kapı (adı düz yazı), n: işaretsiz kapı sayısı. */
  function enerjiSerit(d, h, g, n) {
    return '<div class="kapi-serit enerji">Önceki kontrol kapısı işaretlenmedi: ' + e(g.ad) + (n > 1 ? " (işaretsiz toplam " + n + " kapı)" : "") +
      ". Ondan önce enerji kapısı: " + d.eksik + " uç, " + d.kapiEksik + " kapı eksik." +
      (h ? ' <a href="' + e(h.href) + '">' + (h.durak ? "Enerji kapısına git: " : "İlk eksik: ") + e(h.yazi) + " ›</a>" : "") +
      " Kilit yok; ama önce eksikleri tamamla." + L.isaret("oneri") + "</div>";
  }
  /* m2 B4: kapının ölçüm alt adımları başka bir tahtada (ör. etek → güç paneli): o ölçüm adımlarına bağ (tahta bu sözü yazmaz).
     l: [{href, bolge, no, alt}] (65-tahta.js); d: ilk enerji kapısı durumu, eksik varsa bağın yanında eksik sayısı (K4: eksik sayılmadan gönderilmez). */
  function kapiAltBaglari(kapi, l, d) {
    if (!l || !l.length) return "";
    return '<p class="th-alt-bag">Kapı ' + e(kapi) + " ölçüm adımları: " + l.map(function (x, i) {
      return '<a class="atif" href="' + e(x.href) + '">' + (i && x.bolge === l[i - 1].bolge ? "" : e(x.bolge) + " ") + "adım " + e(x.no) + (x.alt != null ? " · alt adım " + e(x.alt) : x.madde ? " · madde " + e(maddeYazi(x.madde)) : "") + " ›</a>";
    }).join(" · ") + (d && !d.tamam ? ' <span class="th-alt-bag-eksik">' + e(enerjiEksikKisa(d)) + "</span>" : "") + L.isaret("oneri") + "</p>";
  }
  /* Kapı adımı: uçlar bitti ama enerjili kapının enerji kapısı eksik ("Şimdi" denmez; tahta bu sözü yazmaz, 65-tahta.js kapiKarti). */
  function kapiEnerjiCumle(kapi) { return "Enerji kapısı tamamlanınca kapı " + kapi + " ölçümlerini yap."; }
  function enerjiEksikKisa(d) {
    return d && !d.tamam ? "⚠ Enerji kapısı: " + d.eksik + " uç, " + d.kapiEksik + " kapı eksik" + (d.olcumBos ? ", " + d.olcumBos + " ölçüm boş" : "") : "";
  }
  /* Akü ucu (ilk enerji) "takıldı" işaretlenirken ilk enerji kapısı eksik: kaç uç / kapı / ölçüm eksik ve ilk eksiğe bağ (HTML).
     Tahtada ve kartta aynı metin; geçmek için iki ayrı onay (kilit yok). d: 65-tahta.js L.tahtaEnerjiDurumu. */
  function akuUyariMetni(d) {
    var ilk = null;
    d.bolgeler.forEach(function (x) { if (!ilk && x.n < x.t && x.ilk) ilk = {href: x.ilk.href, yazi: x.ad + " · " + x.ilk.yazi}; });
    if (!ilk && d.kapilar.ilk) ilk = {href: d.kapilar.ilk.href, yazi: "kapı " + d.kapilar.ilk.no};
    if (!ilk && d.olcumIlk) ilk = d.olcumIlk;
    return "<b>AKÜ UCU · ENERJİ KAPISI EKSİK</b> Akü pabucu ilk enerji değildir: " + ilkEnerjiCumle(d).charAt(0).toLocaleLowerCase("tr-TR") + ilkEnerjiCumle(d).slice(1) +
      "; akü pabucu tezgâh denemesinden sonra takılır. Enerji kapısında eksik: " +
      e(d.eksik) + " uç · " + e(d.kapiEksik) + " kapı" + (d.olcumBos ? " · " + e(d.olcumBos) + " ölçüm boş" : "") + "." +
      (ilk ? ' İlk eksik: <a href="' + e(ilk.href) + '">' + e(ilk.yazi) + " ›</a>." : "") +
      " Eksik varken takarsan bağlanmamış uç ya da geçmemiş kapı ilk enerjide kısa devre ve yanlış ölçüm demektir." + L.isaret("oneri");
  }
  function akuOnay(d) {
    return "Emin misin? Enerji kapısı eksikken (" + d.eksik + " uç, " + d.kapiEksik + " kapı" + (d.olcumBos ? ", " + d.olcumBos + " ölçüm" : "") +
      ") akü pabucu takıldı olarak işaretlenecek. (Bu durak rehberin önerisidir; kayıtta yok.)";
  }
  function akuUyari(yer, an, d) {   // birinci kutu: enerji kapısı; "Yine de takıldı" ikinci onayı açar, işaret ancak ikincide
    L.uyariGoster(yer, akuUyariMetni(d), [{yazi: "Vazgeç"}, {yazi: "Yine de takıldı", f: function () {
      L.uyariGoster(yer, akuOnay(d), [{yazi: "Vazgeç"}, {yazi: "Evet, takıldı", f: function () { L.depo.koy(an, true); }}], "dur");
    }}], "dur", true);
  }
  /* ---------- kapı sırası eki (durak): kapı ölçümünden SONRA takılacak uçlar (model.tahta.kapi_sonra; göğüs: kapı 11 → ekran uçları). Tahta bu
     sözleri yazmaz (65-tahta.js çağırır). ks: kapi_sonra girdisi {kapi_no, asama, sonra, sonra_parca, kayit_not}. */
  /* Kapının madde no'ları: ardışıksa "1–4", değilse "1, 3". */
  function maddeYazi(l) {
    l = (l || []).slice();
    if (l.length > 2 && l.every(function (x, i) { return !i || x === l[i - 1] + 1; })) return l[0] + "–" + l[l.length - 1];
    return l.join(", ");
  }
  /* Kayıt alıntısı: kayit_not'un seçtiği cümle, aşamanın kaydından (sira_gerekcesi) kesilir; tırnak içinde, kaydın damgasıyla. */
  function durakCumle(ks) {
    var kn = ks && ks.kayit_not, A = kn && L.asama[ks.asama], t = A ? String(L.gor(A, kn.alan) || "") : "";
    var p = t.split(/([.!?])\s+/), cl = [];   // cümleler (uret.py _th_kapi_sonra ile aynı bölme; geriye bakan düzenli ifade eski tarayıcıda yok)
    for (var i = 0; i < p.length; i += 2) cl.push(p[i] + (p[i + 1] || ""));
    return kn ? (cl.filter(function (c) { return c.indexOf(kn.icerir) >= 0; })[0] || "") : "";
  }
  function durakAlinti(ks) {
    var c = durakCumle(ks); if (!c) return "";
    return '<p class="th-durak-alinti"><b>Kayıt (aşama ' + e(ks.asama) + " sıra gerekçesi):</b> “" + L.metinS(c) + "”" + L.isaret(ks.kayit_not.sinif || "kayit") + "</p>";
  }
  function durakParcalar(ks) { return (ks.sonra_parca || []).map(function (p) { return L.parcaAd ? L.parcaAd(p) : p; }).join(", "); }
  /* Kapı adımında, kapı geçti kutusundan sonra: sonraki uçlardan önce enerjiyi kesme tarifi (66-kapi.js L.kapiKesCumle, tek kopya). */
  function durakKes(ks, g) {
    var yer = g && /tezg/.test(g.enerji_yeri || "") ? "tezgah" : "robot";
    return '<p class="th-durak-kes"><b>Kapıdan sonraki uçlara geçmeden:</b> ' + L.kapiKesCumle(yer) + ". Bu uçlar enerjisizken takılır." + L.isaret("oneri") + "</p>";
  }
  function durakEksikKisa(no) { return "⚠ Kapı " + no + " geçti işaretli değil"; }
  /* Kapı adımından "Sıradaki" ile geçerken kapı geçti işaretsiz: ayrı onay (kilit değil). */
  function durakOnay(ks) {
    return "Kapı " + ks.kapi_no + " geçti işaretli değil. Kayda göre " + durakParcalar(ks) + " uçları kapı " + ks.kapi_no + " ölçümlerinden sonra, enerji kesilince takılır: " +
      "ölçmeden ve enerjiyi kesmeden bu uçlara geçme. Yine de geçilsin mi? (Bu durak rehberin önerisidir; kilit değil.)";
  }
  /* Kapıdan sonra takılacak uç, kapı geçmedi (HTML; kapı bağı ve kayıt alıntısı). Tek kopya: R9 uyarısı ve uç adımının ön uyarısı. */
  function durakGovde(no) {
    var ks = ((L.M.tahta || {}).kapi_sonra || {})[String(no)] || {kapi_no: no, sonra_parca: []}, g = L.kapi[no];
    var h = L.tahtaKapiOnceHedef ? L.tahtaKapiOnceHedef(no) : null;
    return "Bu uç kayda göre kapı " + e(no) + " ölçümlerinden sonra, enerji kesilince takılır" +
      (g && g.enerji_var ? " (kapı " + e(no) + " robotta enerjili)" : "") + ". " + durakAlinti(ks).replace(/^<p[^>]*>|<\/p>$/g, "") +
      (h ? ' <a href="' + e(h.href) + '">' + e(h.yazi) + " ›</a>" : ' <a href="' + L.href.kapi(no) + '">Kapı ' + e(no) + " ›</a>");
  }
  /* R9: kapıdan sonra takılacak uç, kapı geçmeden "takıldı" işaretlenirken. İkinci onay ayrı. */
  function durakUyariMetni(no) { return "<b>KAPI " + e(no) + " GEÇMEDİ</b> " + durakGovde(no) + " Yine de 'takıldı' işaretlensin mi?" + L.isaret("oneri"); }
  /* Uç adımının ilk ekranı (65-tahta.js; Taktım'dan önce): kapıdan sonra takılacak uç, kapı geçmedi, uç takılı değil. Kilit değil: işaret R9 iki onayıyla. */
  function durakOnUyari(no) { return '<div class="ters-kapi th-durak-on"><b>KAPI ' + e(no) + " GEÇMEDİ · BU UCU ŞİMDİ TAKMA</b> " + durakGovde(no) + L.isaret("oneri") + "</div>"; }
  function durakUyari(yer, an, no) {
    L.uyariGoster(yer, durakUyariMetni(no), [{yazi: "Vazgeç"}, {yazi: "Yine de takıldı", f: function () {
      L.uyariGoster(yer, "Emin misin? Kapı " + no + " geçti işaretli değilken bu uç takıldı olarak işaretlenecek. (Sıra kayıtta; durak rehberin önerisidir, kilit değil.)",
        [{yazi: "Vazgeç"}, {yazi: "Evet, takıldı", f: function () { L.depo.koy(an, true); }}], "dur");
    }}], "dur", true);
  }
  /* Ters durak: kapıdan sonra takılacak uç takılı işaretliyken o kapının ölçüm adımı ya da kapı adımı açıldı (kapı geçmedi). */
  function durakTers(ks, g) {
    var yer = g && /tezg/.test(g.enerji_yeri || "") ? "tezgah" : "robot";
    return '<div class="ters-kapi"><b>' + e(durakParcalar(ks).toLocaleUpperCase("tr-TR")) + " UÇLARI TAKILI İŞARETLİ</b> Bu uçlar kayda göre kapı " + e(ks.kapi_no) +
      " ölçümlerinden sonra takılır. Enerji varsa " + L.kapiKesCumle(yer) + "; sonra bu uçların fişlerini ayır, ölçüme öyle başla." + L.isaret("oneri") + "</div>";
  }
  /* Ters kapı: akü pabuçları takılı işaretliyken akü öncesi bir uç ya da ölçüm adımı açıldı. Enerji kesme cümlesi tek kopya. */
  var TERS_KES = "Önce enerjiyi kes: ana anahtarı OFF yap, aküyü XT60’tan ayır; G01 bununla kesilmez, akü pabuçları takılıysa canlıdır: önce − pabucunu, sonra + pabucunu sök.";
  function tersKapi() {
    return '<div class="ters-kapi"><b>AKÜ PABUÇLARI TAKILI İŞARETLİ</b> Bu adım akü pabuçlarından önce yapılır; şu an robotta akü gerilimi olabilir. ' +
      TERS_KES + L.isaret("oneri") + "</div>";
  }
  /* Kapı adımında: listede akü pabuçlarından önce bağlanacak işaretsiz uç var (adım kendisi bir iş değil, liste). */
  function tersKapiListe() {
    return '<div class="ters-kapi"><b>AKÜ PABUÇLARI TAKILI İŞARETLİ</b> Bu listede akü pabuçlarından önce bağlanması gereken işaretsiz uç var; şu an robotta akü gerilimi olabilir. ' +
      "Listedeki uca dokunmadan " + TERS_KES.charAt(0).toLocaleLowerCase("tr-TR") + TERS_KES.slice(1) + L.isaret("oneri") + "</div>";
  }
  /* Kablo tahtası ilk ekranı, bara ucu: aynı saplamada birden çok pabuç; sıranın önemi ve bu pabucun yeri tek satır,
     adımın yığın uyarısı (uyari: üstteki / alttaki pabuçla iş sırası) aynı kutuda. Tam yığın yiginMini'de. */
  var YIGIN_ONEMLI = "Sıra önemli:";
  function yiginKisa(uc, uyari, simdi) {   // simdi: {simdi, alta_sonra} (tahta adımı): şimdi alttan kaçıncı, sonra altına kaç pabuç girecek
    var b = uc && uc.bara; if (!b) return "";
    var n = b.yigin_sira_tam || b.yigin_sira, top = b.yigin_toplam || (b.yigin_tam || []).length || b.pabuc_toplam, kur = b.yigin_kurali, u = uyari ? uyari.gorunen || uyari : null;
    var yer = simdi && simdi.alta_sonra ? "bu şimdi alttan " + e(simdi.simdi) + ".; sonra altına " + e(simdi.alta_sonra) + " pabuç girecek (en sonda alttan " + e(n) + ".)" :
      "bu alttan " + e(n) + ".";
    return '<span class="uc-yigin-kisa"><b>' + YIGIN_ONEMLI + "</b> " + e(top) + " pabuç üst üste; " + yer +
      (kur ? L.isaret(kur.sinif) : "") + (u && u.metin ? " <b>" + e(u.metin) + "</b>" + L.isaret(uyari.sinif) : "") + "</span>";
  }
  /* Kablo tahtası ilk ekranı: bu uca özgü kısa satırlar (kayıttan; tahta bu sözü kendisi yazmaz, tek kopya). a: tahta uç adımı.
     Köprü (aynı düğümün iki pini): kayıt "kart üstünde köprü" diyorsa o söz; yapılış Y ek diyorsa "biri … pinine, öbürü … pinine".
     Ara eleman bu ucun dibindeyse: ne olduğu ve bu uca ne girdiği (kayıttaki kuyruk satırı). Aynı klemense ikinci tel: ilk telde vida
     sıkılmaz, son telde sıkılır. Ucun kart uyarısı (ör. uzatma teli rengi motor damarının renginden farklı). */
  function tahtaUcSatirlari(k, a) {
    var h = [], gor0 = {};
    function satir(sinif, bas, govde) { return '<p class="th-uc-satir ' + sinif + '"><b>' + bas + "</b> " + govde + "</p>"; }
    function parantezsiz(s) { return String(s || "").replace(/\s*\([^()]*\)/g, "").replace(/\s{2,}/g, " ").trim(); }
    function buyuk(s) { s = String(s || ""); return s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1); }
    (a.uclar || []).forEach(function (x) {
      var dd = L.damar[x.damar], d = dd && dd.d, uc = d && d.uclar[x.yan]; if (!uc) return;
      var kp = uc.kopru, p = (a.kopru && a.kopru.pinler) || (kp && kp.fiziksel_uclar) || [];
      if (a.kopru && kp && p.length > 1) {
        if (a.kopru.kart_ustunde) h.push(satir("kopru", "İKİ PİN · KÖPRÜ", e(kp.metin) + L.isaret(kp.sinif)));
        else if (a.kopru.y_ek) h.push(satir("kopru", "İKİ PİN · Y EK", "biri " + e(p[0]) + " pinine, öbürü " + e(p[1]) + " pinine." + L.isaret("oneri") +
          ' <span class="kucuk">Kayıt: ' + e(kp.metin) + "." + L.isaret(kp.sinif) + "</span>"));
      }
      (d.ara_elemanlar || []).forEach(function (ae) {
        if (ae.uc !== x.yan || gor0[d.etiket + "|" + ae.ad]) return;
        gor0[d.etiket + "|" + ae.ad] = 1;
        var ad = (ae.iki_uclu && ae.iki_uclu.eleman) || ae.tur || "ara eleman", bas = e(ad.toLocaleUpperCase("tr-TR")) + (ae.deger ? " · " + e(ae.deger) : "");
        var pc = String(uc.parca || "").toLocaleLowerCase("tr-TR"), ku = (ae.uclar || []).map(function (q) { return parantezsiz(q.grup); });
        var bu = ku.filter(function (q) { return q.toLocaleLowerCase("tr-TR").indexOf(pc) >= 0; }), ob = ku.filter(function (q) { return bu.indexOf(q) < 0; });
        var g = bu.length ? "bu ucun dibinde. " + e(buyuk(bu[0])) + (ob.length ? "; " + e(ob.join("; ")) : "") + "." :
          e(parantezsiz(gor(ae, "yer")) || parantezsiz(gor(ae, "nasil"))) + (gor(ae, "yon") ? "; yön: " + e(gor(ae, "yon")) : "") + ".";
        h.push(satir("ara", bas, g + L.isaret(ae.nasil_sinif || ae.sinif)));
      });
      // ara eleman yalnız kart ekinde kayıtlı (ör. A02.1 el acil stopu köprüsü): hangi uca yakın olduğu kayıtta yok, telin iki ucunda da yazılı (ne, yer)
      var kae = !(d.ara_elemanlar || []).length && d.kart_ek && d.kart_ek.ara_eleman;
      if (kae && !kae.karar_bekliyor && !gor0[d.etiket + "|kart_ek"]) {
        gor0[d.etiket + "|kart_ek"] = 1;
        var kne = String(kae.ne || ""), ki = kne.indexOf(":");
        h.push(satir("ara", e((ki > 0 ? kne.slice(0, ki) : kne).toLocaleUpperCase("tr-TR")),
          (ki > 0 ? e(kne.slice(ki + 1).trim()) + "; " : "") + e(kae.yer || "yeri kayıtta yok") + "." + L.isaret(kae.sinif)));
      }
      var ke = uc.kart_ek || {};
      if (ke.uyari && !a.kopru) h.push(satir("uyari", "UYARI", e(ke.uyari) + "."));
    });
    var ok = a.ortak_klemens;
    if (ok && ok.digerleri && ok.digerleri.length) {
      var dg = ok.digerleri.map(function (z) { return e(z.damar) + " (adım " + e(z.adim) + ")"; }).join(", ");
      if (ok.tur === "saplama") h.push(satir("ortak", "AYNI SAPLAMA · " + ok.toplam + " PABUÇ", (ok.son ? dg + " altta: bu pabucu üstüne geçir, şimdi sık." :
        "bu pabuç altta; üstüne " + dg + " gelecek: şimdi sıkma.") + L.isaret(ok.sinif)));
      else h.push(satir("ortak", "AYNI KLEMENS · " + ok.toplam + " TEL", (ok.son ? dg + " bu klemenste: iki teli birlikte sok, vidayı şimdi sık, çekerek dene." :
        "bu klemense " + dg + " de girecek: vidayı şimdi sıkma, son telle birlikte sık.") + L.isaret(ok.sinif)));
    }
    return h.length ? '<div class="th-uc-satirlar">' + h.join("") + "</div>" : "";
  }
  /* Kablo tahtası (65-tahta.js) güvenlik, DUR ve karar metnini kendisi yazmaz: buradaki işlevleri çağırır. */
  L.kart = {uyariSeridi: uyariSeridi, ucDurKutu: ucDurKutu, durBlok: durBlok, g01UstBlok: g01UstBlok, g01KesSatiri: g01KesSatiri, yiginKisa: yiginKisa,
    guvenlikRozetleri: guvenlikRozetleri, ucCanliRozet: ucCanliRozet, kararKutu: kararKutu,
    kesBolumu: kesBolumu, araKutu: araKutu, damarKarar: damarKarar, ucKarar: ucKarar, bosta: bosta, ucYakin: ucYakin,
    simdiTakma: simdiTakma, sigortaSatiri: sigortaSatiri, boyKisa: boyKisa, onceBakListe: onceBakListe, yiginMini: yiginMini,
    durBos: durBos, durUyari: durUyari, durCip: durCip, enerjiKapisi: enerjiKapisi, enerjiOnay: enerjiOnay, enerjiEksikKisa: enerjiEksikKisa, kapiEnerjiCumle: kapiEnerjiCumle, tersKapi: tersKapi,
    enerjiPerde: enerjiPerde, enerjiSerit: enerjiSerit, eksikHedefYazi: eksikHedefYazi, kapiAltBaglari: kapiAltBaglari,
    tersKapiListe: tersKapiListe, akuUyariMetni: akuUyariMetni, akuOnay: akuOnay, ilkEnerjiCumle: ilkEnerjiCumle, tahtaUcSatirlari: tahtaUcSatirlari,
    maddeYazi: maddeYazi, durakAlinti: durakAlinti, durakKes: durakKes, durakEksikKisa: durakEksikKisa, durakOnay: durakOnay, durakUyariMetni: durakUyariMetni,
    durakTers: durakTers, durakOnUyari: durakOnUyari};

  L.sayfalar.kablo = function (arg) {
    var parca = arg.split("/"), kid = parca[0], hedef = parca[1] || null, k = L.kablo[kid];
    if (!k) return L.sayfalar.bulunamadi(arg, "kablo");
    var katla = k.damarlar.length >= KATLA_ESIGI;
    var h = [];
    h.push('<div class="sayfa alt-cubuklu kb-sayfa">');
    h.push('<div class="ust-yol"><a href="#kablolar">Kablolar</a><span>›</span><a href="' + L.href.asama(k.asama.no) + '">Aşama ' + e(k.asama.no) +
      "</a><span>›</span><span>iş sırası " + e(k.is_sirasi) + " / " + L.M.kablolar.length + "</span></div>");
    h.push(kapiUyarisi(k));
    h.push('<article class="kart kablo-kart" data-kimlik="' + e(k.kimlik) + '">');
    h.push('<div class="kb-bas"><h1 class="kb-baslik"><span class="kimlik">' + e(k.kimlik) + "</span>" + e(gor(k, "ad")) + "</h1>" +
      '<div class="kb-bitti">' + L.onay("k:" + k.kimlik, "bitti", "buyuk") + '<span data-say="kart-kalan" data-arg="' + e(k.kimlik) + '"></span></div></div>');
    h.push('<div class="kb-alt">' + e(k.damar_sayisi) + " damar · " + e(k.devre) + (k.kablo_turu && k.kablo_turu.ad ? " · " + e(k.kablo_turu.ad) : "") + "</div>");
    h.push(g01UstBlok(k));
    h.push(ozetBlok(k));
    h.push(durBlok(k));
    h.push(rozetSatiri(k));
    h.push('<div class="kb-kes"><div class="bolum-baslik">KES</div>' + kesBolumu(k) + "</div>");

    h.push('<div class="bolum-baslik">Bağlantı</div>');
    h.push('<div class="cizim-kutu" data-ciz="baglanti" data-kablo="' + e(k.kimlik) + '"></div>');
    var karar = k.damarlar.some(damarKarar), ucKararVar = k.damarlar.some(function (d) { return ucKarar(d, d.uclar.a) || ucKarar(d, d.uclar.b); });
    h.push('<div class="cizim-not">' + (yaziliUcVar(k) ? '<span class="cn-onemli"><b>Satır sırası pin sırası değildir:</b> her teli kart üstündeki yazıya göre tak.</span>' : "") +
      (karar ? '<span class="cn-onemli cn-karar"><b>Kesik kırmızı etiketli tel: KARAR BEKLİYOR.</b> O teli bağlama.</span>' : "") +
      (ucKararVar ? '<span class="cn-onemli cn-karar"><b>Altında kırmızı "KARAR BEKLİYOR" yazan uç:</b> o ucu bağlama.</span>' : "") +
      // R10: genel okuma notu her kartta aynı: katlı (bir kez açılıp okunur)
      '<details class="cn-oku"><summary>Çizim nasıl okunur</summary><span>Çizim bağlantıyı gösterir, kablonun yolunu değil.' +
      (k.makaron && k.makaron.sinif_anahtari !== "hazir" ? " Tel uçlarındaki bant: makaron (" + e(k.makaron.ad) + ")." : "") +
      (k.damarlar.some(function (d) { return (d.ara_elemanlar || []).length; }) ? " Tel ortasındaki kutu: ara eleman." : "") +
      " Eğik yazı: öneri ad.</span></details>" +
      (k.damarlar.length > 1 ? '<span class="dar-not">Dar ekranda tel üstündeki ".1" = ' + e(k.damarlar[0].etiket) + " damarı.</span>" : "") + "</div>");

    tarif = tarifKur(k); gorulen = {}; katliKart = katla;
    h.push(tarifBlok(k));
    // R7: hiçbir uca bağlanamayan kayıt sonlandırma cümleleri bir kez, kablonun geneli için
    var sg = (k.sonlandirma && k.sonlandirma.genel) || [];
    if (sg.length) h.push('<div class="uc-satir kb-genel-son"><b>Kablonun genel sonlandırması (kayıt):</b> ' + sg.map(function (x) { return e(L.temiz(x)); }).join("; ") + "</div>");
    h.push('<div class="bolum-baslik">Damarlar (' + k.damarlar.length + ")</div>");
    if (hepsiZorunlu(k)) h.push('<p class="kucuk damar-genel">Her damarın iki ucuna bayrak etiket tak (zorunlu).' + L.isaret(k.damarlar[0].etiket_metni.sinif) + "</p>");
    if (katla) h.push('<div class="katla-dugme"><button type="button" class="btn ince" data-katla-hepsi data-acik="0">Hepsini aç</button>' +
      '<span class="kucuk">Damara dokun: açılır. Başlıkta A / B ucunun durumu.</span></div>');
    h.push('<div class="damarlar' + (k.damarlar.length > 1 ? " iki" : "") + (katla ? " katlanir" : "") + '">' + k.damarlar.map(function (d) { return damarBlok(k, d, katla); }).join("") + "</div>");

    h.push(onceBak(k));
    h.push('<div class="kb-kontrol"><div class="bolum-baslik">KONTROL</div>' + kontrol(k) + "</div>");
    h.push('<div class="kb-nerede"><div class="bolum-baslik">Robotta nerede</div>' + L.ciz.nerede(parcaAdlari(k), {demetler: [k.demet]}) + "</div>");
    h.push(yuzler(k));
    h.push(notlar(k));
    h.push(projeKaydi(k));
    h.push('<p class="ekran-yalniz kart-alt"><a class="btn ince" href="#yazdir/kablo/' + encodeURIComponent(k.kimlik) + '">Bu kartı yazdır (A4)</a> ' +
      '<span class="kucuk klavye-not">Klavyede ← / → önceki ve sonraki kart.</span></p>');
    h.push("</article></div>");

    // R9: aşamanın son kartında ▶ o aşamanın kapısına gider (kapıdan sonra sonraki aşama: kapı sayfası)
    var onc = k.onceki ? L.kablo[k.onceki] : null, snr = k.sonraki ? L.kablo[k.sonraki] : null, kapi = L.kapiAsama[k.asama.no];
    var sonraki = snr && {href: L.href.kablo(snr.kimlik), metin: snr.kimlik, baslik: gor(snr, "ad")};
    if (kapi && (!snr || snr.asama.no !== k.asama.no)) sonraki = {href: L.href.kapi(kapi.no), metin: "Kapı " + kapi.no, baslik: "Aşamanın son kartı: önce " + gor(kapi, "ad")};
    var alt = L.altCubuk(onc && {href: L.href.kablo(onc.kimlik), metin: onc.kimlik, baslik: gor(onc, "ad")},
      '<a class="orta" href="' + L.href.asama(k.asama.no) + '" title="Bu aşamanın kablo listesi">Aşama ' + e(k.asama.no) + " · kart " + e(k.is_sirasi) + "/" +
        L.M.kablolar.length + ' <span class="orta-ek">· liste</span></a>', sonraki);
    return {
      baslik: k.kimlik + " " + gor(k, "ad"), bolum: "kablolar", html: h.join(""), altCubuk: alt, kaydirma: !!hedef,
      sonra: function (kok) {
        var genis = !window.matchMedia || window.matchMedia("(min-width: 641px)").matches;
        if (genis) kok.querySelectorAll("details[data-genis-ac]").forEach(function (d) { d.setAttribute("open", ""); });
        // telefonda katlı (masaüstünde ve baskıda açık: HTML'de open)
        else kok.querySelectorAll("details[data-katla],details[data-dar-kapa]").forEach(function (d) { d.removeAttribute("open"); });
        L.yuzOlcekDenetle(kok);
        if (!hedef) return;
        var el = kok.querySelector("#d-" + hedef.replace(/[^\w.-]/g, "").replace(/\./g, "\\."));
        if (el) { ac(el.querySelector("details") || el); el.classList.add("hedef"); el.scrollIntoView({block: "start"}); } else window.scrollTo(0, 0);
      }
    };
  };
})();
