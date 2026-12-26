/* 62-hazirlik.js: Hazırlık (#hazirlik[/bolum]). Şartname §3.2: teslimde bakılacaklar, tezgâh ayarları, kesim listesi,
   uç malzemesi, makaron sayımı, etiket yazma listesi. Baskı (düzeltme turu K15): L.kesimBaski (sıkı kesim listesi; Hazırlık'ın
   baskısında ekran listesinin yerine geçer), L.etiketListesi (ekran ve baskı ortak), L.hazirlikBolum (70-yazdir.js kullanır). Alt bölüm adresi: #hazirlik/teslim|tezgah|kesim|uc|makaron|etiket */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Teyit grupları: sayaç anahtarı -> teyit kimlikleri (sayfa her çizildiğinde yeniden kurulur). */
  L.teyitGrup = L.teyitGrup || {};
  L.sayaclar["teyit-say"] = function (anahtar) {
    var ids = L.teyitGrup[anahtar] || [], n = 0;
    ids.forEach(function (id) { if (L.depo.al("t:" + id)) n++; });
    return (n === ids.length && n ? '<span class="ok">' : "<span>") + n + "/" + ids.length + "</span>";
  };
  L.teyitMadde = function (x, bag) {
    return '<div class="teyit">' + L.onay("t:" + x.id, (bag ? '<span class="teyit-bag">' + bag + "</span> " : "") + L.metinS(L.gor(x, "metin")) + L.isaretTeyit(x.sinif)) +
      L.yazma("tc:" + x.id, "cevap:", "____") + "</div>";
  };
  /* Teyit listesini gruplu (details) yazar. gruplar: [{anahtar, baslik(html), maddeler[], acik}] */
  L.teyitGruplari = function (gruplar) {
    return gruplar.map(function (g) {
      L.teyitGrup[g.anahtar] = g.maddeler.map(function (x) { return x.id; });
      return '<details class="tg"' + (g.acik ? " open" : "") + '><summary><span class="tg-ad">' + g.baslik + '</span><span class="tg-say" data-say="teyit-say" data-arg="' +
        e(g.anahtar) + '"></span></summary>' + g.maddeler.map(function (x) { return L.teyitMadde(x, g.bag ? g.bag(x) : ""); }).join("") + "</details>";
    }).join("");
  };

  var BOLUMLER = [["teslim", "Teslimde bak"], ["tezgah", "Tezgâh ayarları"], ["kesim", "Kesim listesi"], ["uc", "Uç malzemesi"],
    ["makaron", "Makaron"], ["etiket", "Etiket yazma listesi"]];
  /* Bölümün kendi baskı yolu (#yazdir/...): yalnız gerekeni basmak için. */
  var BASKI = {kesim: "kesim", uc: "uc", makaron: "uc", etiket: "etiket"};

  function teslim(hz) {
    var kablo = hz.teslimde.filter(function (x) { return x.kablo; }), parca = {}, sira = [];
    hz.teslimde.forEach(function (x) {
      if (!x.parca) return;
      if (!parca[x.parca]) { parca[x.parca] = []; sira.push(x.parca); }
      parca[x.parca].push(x);
    });
    L.teyitGrup["teslim-hepsi"] = hz.teslimde.map(function (x) { return x.id; });
    var gruplar = [];
    if (kablo.length) gruplar.push({anahtar: "teslim-kablo", baslik: "Kablolar ve hazır kablolar (" + kablo.length + ")", maddeler: kablo, acik: true,
      bag: function (x) { return L.kabloBag(x.kablo); }});
    sira.forEach(function (p) {
      gruplar.push({anahtar: "teslim-p-" + p, maddeler: parca[p],
        baslik: e(L.parcaAd(p)) + " <small>(" + parca[p].length + ")</small>" + (L.parca[p] ? ' <a class="kucuk" href="' + L.href.parca(p) + '">parça ›</a>' : "")});
    });
    var dur = (hz.teslimde_dur || []).map(function (x) {
      return '<div class="dur-satir"><p><b>DUR:</b> ' + L.metinS(L.gor(x, "metin").replace(/^DUR:?\s*/, "")) + L.isaretGenel(x.sinif) + "</p></div>";
    }).join("");
    return dur + '<p>Malzeme gelince, takmadan önce bak. Bulduğunu “cevap” alanına yaz. Aynı madde kablo kartında ve parça sayfasında da aynı işaretle görünür.</p>' +
      '<p class="sayac-satir">Bakılan: <b data-say="teyit-say" data-arg="teslim-hepsi"></b>&nbsp;madde&nbsp;· ' +
      '<button class="btn ince ekran-yalniz" type="button" data-hepsini="ac">hepsini aç</button> <button class="btn ince ekran-yalniz" type="button" data-hepsini="kapa">hepsini kapa</button></p>' +
      L.teyitGruplari(gruplar);
  }

  function tezgah(hz) {
    var a = L.asama[hz.tezgah_asamasi || 1]; if (!a) return L.kayitYok(null, "tezgâh aşaması");
    var g = L.kapiAsama[a.no];
    var notlar = L.gor(a, "adim_notlari") || [];
    return "<p>" + L.metin(a, "amac") + '</p><p class="kucuk">' + L.metin(a, "nerede") + "</p>" +
      '<div class="not-liste">' + notlar.map(function (n, i) {
        var dur = /^DUR\b/.test(n);
        return (dur ? '<div class="dur-satir">' : "") + L.onay("an:" + a.no + "." + (i + 1), dur ? "<b>DUR:</b> " + L.metinS(n.replace(/^DUR:?\s*/, "")) : L.metinS(n)) + (dur ? "</div>" : "");
      }).join("") + "</div>" +
      (L.gor(a, "sira_gerekcesi") ? "<p>" + L.metin(a, "sira_gerekcesi") + "</p>" : "") +
      (g ? '<p><a class="btn" href="' + L.href.kapi(g.no) + '">' + L.metin(g, "ad", {bagsiz: true}) + " · " + g.olcumler.length + ' ölçüm</a> <span class="dr" data-say="kapi-durum" data-arg="' + g.no + '"></span></p>' : "") +
      L.kaynakDetay([a.gorunen_kaynak || []]);
  }

  /* "Kesmeden önce" kutusu (ekran, Hazırlık baskısı ve #yazdir/kesim ortak). */
  function kesimOnce(hz) {
    var ok = L.maddele(L.sadele(hz.olcum_kurali && L.gor(hz.olcum_kurali, "metin")));   // U10: görünen metin (S1 yok)
    ok.giris = ok.giris.replace(/\s*Kablocuya$/, "");
    return '<div class="sari-kutu kesim-once"><h3>Kesmeden önce</h3>' + (ok.maddeler.length ? "<p>" + L.metinS(ok.giris) + '</p><ol class="kural-liste">' +
      ok.maddeler.map(function (m) { return "<li>" + L.metinS(m) + "</li>"; }).join("") + "</ol>" : "<p>" + L.metinS(ok.giris) + "</p>") +
      '<p class="kucuk">Ölçüm yöntemi' + L.isaret(hz.olcum_kurali && hz.olcum_kurali.sinif) + "</p></div>";
  }
  /* Boy etiketinin sade metni: kablonun görünen boy etiketi (kod yok), yoksa temizlenmiş kayıt metni. */
  function boyEtiketi(s, kk) {
    var g = kk && kk.boy ? L.gor(kk.boy, "etiket") : null;
    return s.tahmin && g ? g : L.temiz(s.boy_etiket || "");
  }
  function kisaMalzeme(ad) {
    if (/servo/i.test(ad)) return "servo uzatması";
    var m = /^(\d+)\s*AWG/.exec(ad || "");
    return m ? m[1] + " AWG" : (ad || "");
  }
  /* Sıkı kesim listesi (baskı): malzeme + renk başlığı, her damar bir satır: damar · ad · tel · kes / ölç boyu · ölçülen ____ · kesildi ☐.
     o.kablolar: {kimlik: true} verilirse yalnız o kablolar (aşama föyü). Satırlar CSS sütunlarına akar (yazdir.css .yzk). */
  L.kesimBaski = function (o) {
    o = o || {};
    var hz = L.M.hazirlik, sec = o.kablolar || null, h = [], say = 0;
    hz.kesim_listesi.forEach(function (m) {
      m.renkler.forEach(function (r) {
        var sat = r.satirlar.filter(function (s) { return !sec || sec[s.kablo]; });
        if (!sat.length) return;
        var cad = sat.filter(function (s) { return !s.tahmin; }), olc = sat.filter(function (s) { return s.tahmin; });
        h.push('<div class="yzk-bas"><b>' + e(m.ad) + " · " + e(r.renk) + "</b>" + L.isaret(r.sinif) + " <span>" + sat.length + " parça" +
          (sec ? "" : " · toplam " + L.sayi(r.toplam_mm) + " mm · sipariş " + L.sayi(r.siparis_mm) + " mm") + "</span></div>");
        cad.concat(olc).forEach(function (s) {
          var kk = L.kablo[s.kablo];
          say++;
          h.push('<div class="yzk-s' + (s.tahmin ? " yzk-olc" : "") + '"><span class="yzk-d kod">' + e(s.damar || s.kablo) + '</span><span class="yzk-ad">' + e(L.eksi(/^ara parça/.test(s.damar_ad || "") ? s.damar_ad : L.damarAdEt(s.damar, s.damar_ad))) + "</span>" +
            '<span class="yzk-t">' + e(kisaMalzeme(m.ad)) + " " + e(r.renk) + "</span>" +
            '<span class="yzk-b">' + (s.tahmin ? "ölç ≈ " + L.sayi(s.boy_mm) : "<b>kes " + L.sayi(s.boy_mm) + "</b>") + " mm</span>" +
            // köprü satırında da (kablosu olmayan kısa tel) ölçülen boy yazılır: anahtar boy:<satırın kimliği>
            '<span class="yzk-o">' + (s.tahmin ? L.yazma("boy:" + (kk ? s.kablo : (s.damar || s.kablo)), "", "ölçülen mm", "number") : "") + "</span>" +
            // U10: ara parça satırının kutusu ayrı (kesildi:<damar>:ara); öbür satırlar eski anahtarla
            '<label class="yzk-k" title="kesildi"><input type="checkbox" data-depo="' + e(s.kesildi_anahtari || "kesildi:" + (s.damar || s.kablo)) + '"><span>kesildi</span></label></div>');
        });
      });
    });
    var kz = (hz.kesilmeyenler || []).filter(function (x) { return !sec || sec[x.kablo]; });
    if (kz.length) {
      h.push('<div class="yzk-bas"><b>Kesilmez: hazır kablo ya da motorun kendi kablosu</b> <span>' + kz.length + " kablo</span></div>");
      kz.forEach(function (x) {
        h.push('<div class="yzk-s yzk-hazir"><span class="yzk-d kod">' + e(x.kablo) + '</span><span class="yzk-ad">' + e(x.malzeme) + "</span>" +
          '<span class="yzk-b">' + (x.boy_tur === "cad" ? "" : "≈ ") + L.sayi(x.boy_mm) + " mm</span>" +
          '<span class="yzk-n">' + e(x.not || L.temiz(x.ad)) + "</span></div>");
      });
    }
    if (!say && !kz.length) return "";
    return '<div class="yzk' + (o.sinif ? " " + o.sinif : "") + '">' + (o.baslik ? '<div class="yzk-baslik">' + o.baslik + "</div>" : "") +
      '<p class="yzk-not">Satır = bir damar. <b>kes N mm</b>: CAD boyu, onu kes. <b>ölç ≈ N mm</b>: tahmin; önce yerinde iple ölç, ölçtüğünü yaz, ' +
      "kesme boyu = ölçülen + her uç için 20 mm. Aynı kablonun damarları aynı boyda kesilir.</p>" + h.join("") + "</div>";
  };

  function kesim(hz) {
    var h = [];
    h.push(kesimOnce(hz));
    h.push('<div class="baski-yok">');   // ekran listesi; baskıda yerine sıkı liste (L.kesimBaski) basılır
    h.push('<p>Malzemeye ve renge göre. <b>kes</b>: CAD boyu var, onu kes (yine de yerinde dene). <b>ölç</b>: boy tahmin; önce yerinde iple ölç, ölçtüğünü yaz. Ölçtüğün boy kablo kartındaki “ölçülen” ile aynı kutudur.</p>');
    hz.kesim_listesi.forEach(function (m) {
      h.push('<div class="kesim-mal"><h3>' + e(m.ad) + "</h3>");
      m.renkler.forEach(function (r) {
        var cadlar = r.satirlar.filter(function (s) { return !s.tahmin; }), olc = r.satirlar.filter(function (s) { return s.tahmin; });
        h.push('<div class="kesim-renk"><div class="kesim-bas">' + L.renkKutu(r.renk + " tel", r.hex) + L.isaret(r.sinif) + '<span class="kucuk">' + r.adet + " parça · toplam " +
          L.sayi(r.toplam_mm) + " mm" + (r.tahminli_mm ? " (tahminli " + L.sayi(r.tahminli_mm) + " mm)" : "") + " · sipariş için " + L.sayi(r.siparis_mm) + ' mm</span></div>');
        h.push('<div class="ktab">');
        cadlar.concat(olc).forEach(function (s) {
          var kk = s.damar ? L.kablo[s.kablo] : null;
          h.push('<div class="ktab-s' + (s.tahmin ? " k-olc" : " k-cad") + '"><span class="ktab-k">' + (kk ? L.kabloBag(s.kablo, s.damar) : '<span class="kod">' + e(s.kablo) + "</span>") +
            '</span><span class="ktab-ad">' + e(L.damarAdEt(s.damar, s.damar_ad)) + (kk ? ' <small>' + L.metin(kk, "ad", {bagsiz: true}) + "</small>" : "") + "</span>" +
            '<span class="ktab-boy">' + (s.tahmin ? '<span class="ktag ktag-olc">ölç</span> ≈ ' + L.sayi(s.boy_mm) + " mm" : '<span class="ktag ktag-cad">kes</span> <b>' + L.sayi(s.boy_mm) + " mm</b>") +
            '<small>' + e(boyEtiketi(s, kk || L.kablo[s.kablo])) + "</small></span>" +
            '<span class="ktab-o">' + (kk && s.tahmin ? L.yazma("boy:" + s.kablo, "", "ölçülen mm", "number") : "") + "</span></div>");
        });
        h.push("</div></div>");
      });
      h.push("</div>");
    });
    if (hz.kesilmeyenler && hz.kesilmeyenler.length) {
      h.push('<h3>Kesilmeyenler (hazır kablo ya da motorun kendi kablosu)</h3><p class="kucuk">' + L.metin(hz, "kesilmeyenler_aciklama") + '</p><div class="ktab">' +
        hz.kesilmeyenler.map(function (x) {
          return '<div class="ktab-s"><span class="ktab-k">' + L.kabloBag(x.kablo) + '</span><span class="ktab-ad">' + e(x.ad) + " <small>" + e(x.malzeme) + "</small></span>" +
            '<span class="ktab-boy">' + (x.boy_tur === "cad" ? "" : "≈ ") + L.sayi(x.boy_mm) + " mm" + (x.not ? "<small>" + e(x.not) + "</small>" : "") + '</span><span class="ktab-o"></span></div>';
        }).join("") + "</div>");
    }
    h.push("</div>");
    h.push('<div class="ekran-yok">' + L.kesimBaski({}) + "</div>");
    h.push('<p class="kucuk">Sipariş = toplam × 1,3 (malzeme payı). Tahminli boylar kesme ölçüsü değil, sipariş için üst sınırdır.</p>');
    return h.join("");
  }

  function ucMalzeme(hz) {
    var u = hz.uc_malzemesi, h = [];
    /* R4: her uç "damar · parça nokta" (kartla aynı kaynak: uclar_ayrinti); A / B harfi yazılmaz. Ayrıntısı olmayan satır (bara köprüleri) düz yazı. */
    h.push('<h3>Halka pabuç (rengine göre)</h3><p class="kucuk">Her satır bir pabuç: damar etiketi · parça · saplama ya da vida. Damara dokununca kartı açılır.</p><div class="ktab">' +
      (u.pabuc || []).map(function (p) {
        var ay = p.uclar_ayrinti || [], ayMetin = ay.map(function (x) { return x.metin; });
        var ek = (p.uclar || []).filter(function (s) { return ayMetin.indexOf(s) < 0; });
        var lis = ay.map(function (x) {
          return '<li data-pabuc="' + e(x.damar + "|" + x.parca + "|" + x.nokta + "|" + p.renk) + '">' + L.kabloBag(x.kablo, x.damar) + " · " + e(L.parcaAd(x.parca)) + " " + e(L.eksi(x.nokta || "")) +
            (x.iletken_notu ? ' <small>(' + e(x.iletken_notu) + ")</small>" : "") + "</li>";   // U10: pabuç tele değil başka iletkene
        }).concat(ek.map(function (s) { return "<li>" + L.metinS(s) + "</li>"; }));
        return '<div class="ktab-s pabuc-s"><span class="ktab-k">' + L.renkKutu(p.renk, L.PABUC_HEX[p.renk]) + '</span><span class="ktab-ad"><b>' + e(p.tip) + "</b>" +
          '<ul class="pabuc-uclar">' + lis.join("") + '</ul></span><span class="ktab-boy"><b>' + p.adet + ' adet</b></span><span class="ktab-o"></span></div>';
      }).join("") + '</div><p class="kucuk">Pabuç rengi, pabucun sıkıldığı iletkenin kesitine göre: sarı 12 AWG, mavi 16 AWG, kırmızı 18 AWG.</p>' +
      L.kaynakDetay([u.pabuc_hesap], "Hesap ayrıntısı (proje kaydı)"));
    if (u.uc_turu_sayimi) h.push('<h3>Uç türüne göre</h3><ul class="duz uc-say">' + u.uc_turu_sayimi.map(function (t) {
      return "<li>" + L.ucSimge(t.anahtar, 22) + " <b>" + t.uc + " uç</b> · " + e(L.KISA_TUR[t.anahtar] || t.ad) + ' <small>' + e(t.ad) + "</small></li>";
    }).join("") + "</ul>");
    if (u.klemens_508) {
      var k = u.klemens_508;
      h.push('<h3>2 pinli 5,08 mm vidalı klemens: ' + k.klemens_adet_kayit + " adet (" + k.uc + ' uç)</h3><ul class="uyari-liste">' + (k.yerler || []).map(function (y) {
        return "<li><b>" + (y.parca ? L.parcaBag(y.parca) : "yeri kayıtta yok") + "</b> × " + y.adet + ' <small>' + e(y.not || "") + "</small></li>";
      }).join("") + "</ul>");
    }
    if (u.hat_sigortasi_yuvasi) h.push('<h3>Hat sigortası yuvası (' + u.hat_sigortasi_yuvasi.length + ')</h3><ul class="uyari-liste">' +
      u.hat_sigortasi_yuvasi.map(function (s) { return "<li>" + L.metinS(s.ad) + "</li>"; }).join("") + "</ul>");
    var ae = hz.ara_eleman_sayimi || [];
    if (ae.length) {
      var toplam = ae.reduce(function (t, x) { return t + (x.adet || 0); }, 0);
      h.push('<h3 id="ara-eleman">Ara elemanlar: ' + toplam + " adet (seri sigorta, direnç, diyot)</h3>" +
        '<p class="kucuk">Telin ortasına ya da ucuna seri giren parçalar; hangi damarda olduğu yanında. Kablo kartında çizimin ortasında kutu olarak görünür.</p><div class="ktab">' +
        ae.map(function (x) {
          return '<div class="ktab-s"><span class="ktab-k"><b>' + e(x.deger) + '</b> <small>' + e(x.tur) + '</small></span><span class="ktab-ad">' + L.metinS(x.ad) + L.isaret(x.sinif) +
            ' <small class="ae-damar">' + (x.damarlar || []).map(function (d) { var k = d.split(".")[0]; return L.kablo[k] ? L.kabloBag(k, d) : e(d); }).join(" ") + "</small></span>" +
            '<span class="ktab-boy"><b>' + x.adet + ' adet</b></span><span class="ktab-o"></span></div>';
        }).join("") + "</div>" +
        (hz.ara_eleman_notu ? '<p class="kucuk">' + L.metin(hz.ara_eleman_notu, "metin") + L.isaret(hz.ara_eleman_notu.sinif) + "</p>" : ""));
    }
    return h.join("");
  }

  function makaron(hz) {
    var m = hz.makaron, h = [];
    h.push('<div class="ktab">' + (m.siniflar || []).map(function (s) {
      return '<div class="ktab-s"><span class="ktab-k"><i class="sw serit-sw" style="background:' + e(s.cizim) + '"></i> <b>' + e(s.ad) + '</b></span><span class="ktab-ad">' + L.metinS(s.devre) +
        ' <small>' + (s.kablolar || []).map(function (x) { return L.kabloBag(x); }).join(" ") + '</small></span><span class="ktab-boy"><b>' + s.uc_adedi + " uç</b>" +
        (s.sette_var === false ? '<small class="uyar-yazi">sette yok</small>' : s.sette_var ? "<small>sette var</small>" : "") + '</span><span class="ktab-o"></span></div>';
    }).join("") + "</div>");
    h.push("<p><b>Setteki renkler:</b> " + e((m.sette_olan_renkler || []).join(", ")) + L.isaret("arastirma") + '</p><p class="kucuk">' + L.metin(m, "set_kaynak") + "</p>");
    if (m.eksik_renk_onerisi) h.push('<div class="sari-kutu"><h3>Sette olmayan renk</h3><p>' + L.metin(m, "eksik_renk_onerisi") + L.isaret("oneri") + "</p></div>");
    h.push("<p>Her kablonun iki ucuna ≈ 2 cm sınıf makaronu (hazır kablolarda yok). Ayrıca lehimli <b>" + e(m.lehim_makaronu_uc) + " uç</b> için yalıtım makaronu.</p>" +
      L.kaynakDetay([m.hesap], "Hesap ayrıntısı (proje kaydı)"));
    return h.join("");
  }

  function etiket(hz) {
    var b = hz.etiket_bicimi || {}, hepsi = L.tercih.al("ef.hepsi", false), h = [];
    var ok = b.kural ? b.kural.split(/\.\s+(?=[A-ZÇĞİÖŞÜ'"(])/) : [];
    h.push("<div><b>Biçim</b>" + L.isaret(b.sinif) + '<ul class="uyari-liste">' + ok.map(function (c) { return "<li>" + L.metinS(c.replace(/\.$/, "")) + ".</li>"; }).join("") + "</ul>" +
      (b.ornek ? "<details><summary>Örnekler (" + b.ornek.length + ')</summary><ul class="uyari-liste kod-liste">' + b.ornek.map(function (o) { return "<li>" + e(o) + "</li>"; }).join("") + "</ul></details>" : "") + "</div>");
    if (hz.etiket_malzemesi) h.push("<p><b>Malzeme:</b> " + L.metin(hz.etiket_malzemesi, "metin") + L.isaret(hz.etiket_malzemesi.sinif) + "</p>");
    h.push('<p class="ekran-yalniz"><label class="onay"><input type="checkbox" id="ef-hepsi"' + (hepsi ? " checked" : "") + "><span>Zorunlu olmayan damar etiketlerini de göster (" +
      L.etiketSayim().istege + " uç)</span></label></p>");
    h.push(L.etiketListesi({hepsi: hepsi}));
    return h.join("");
  }

  /* Etiket yazma listesi (ekran ve baskı tek biçim, K15): kâğıt kesilmez; her satırdaki metni banda yaz, ucuna bayrak gibi sar, kutuyu işaretle.
     Kablo etiketi: kablo başına bir satır, A ve B ucunun yazısı yan yana. Damar etiketi: damar başına bir satır, aynı yazı iki uca.
     Depo anahtarları eski föyle aynı: et:<kablo>:<A|B>, et:<damar><a|b>. */
  L.etiketSayim = function () {
    var ef = L.M.hazirlik.etiket_foyu || [], z = 0, t = 0, kab = 0, zk = [];
    ef.forEach(function (x) {
      if (x.tur === "kablo") { kab++; return; }
      t++; if (x.zorunlu) { z++; if (zk.indexOf(x.kablo) < 0) zk.push(x.kablo); }
    });
    return {kablo: kab, zorunlu: z, tum: t, istege: t - z, zorunlu_kablolar: zk};
  };
  L.etiketListesi = function (o) {
    o = o || {};
    var ef = L.M.hazirlik.etiket_foyu || [], sy = L.etiketSayim(), h = [];
    function kutu(anahtar, yan, yer) {
      return '<label class="ey-u"><input type="checkbox" data-depo="et:' + e(anahtar) + '"><span><b>' + e(yan) + " ucu</b>" + (yer ? " <small>" + e(yer) + "</small>" : "") + "</span></label>";
    }
    var kab = {}, ksira = [];
    ef.forEach(function (x) {
      if (x.tur !== "kablo") return;
      if (!kab[x.kablo]) { kab[x.kablo] = {}; ksira.push(x.kablo); }
      kab[x.kablo][x.uc] = x;
    });
    h.push('<p class="ey-yontem"><b>Yöntem:</b> her satırdaki yazıyı banda kalemle yaz, telin etrafına sar, iki ucunu birbirine yapıştırıp bayrak bırak; ' +
      "yazınca o ucun kutusunu işaretle. Bayrak uçtan ≈ 5 cm geride durur. Kâğıt kesilmez: bu bir yazma listesidir." + L.isaret("oneri") + "</p>");
    h.push('<h3 class="ey-bas">Kablo etiketleri: ' + ksira.length + " kablo, " + sy.kablo + ' uç</h3><p class="kucuk">Her uca, o kablonun <b>öbür ucunun</b> gittiği yer yazılır. Kutunun yanında etiketin hangi parçanın yanında duracağı.</p>' +
      '<div class="ey-liste ey-kablo">' + ksira.map(function (kid) {
        var u = kab[kid];
        return '<div class="ey-s"><span class="ey-k kod">' + e(kid) + "</span>" + ["A", "B"].map(function (t) {
          var x = u[t]; if (!x) return '<span class="ey-c"></span>';
          return '<div class="ey-c"><b class="ey-m kod">' + e(x.metin) + "</b>" + kutu(kid + ":" + t, t, (x.parcalar || []).join(", ") + " yanında") + "</div>";
        }).join("") + "</div>";
      }).join("") + "</div>");
    var dm = {}, dsira = [];
    ef.forEach(function (x) {
      if (x.tur !== "damar" || !(o.hepsi || x.zorunlu)) return;
      if (!dm[x.damar]) { dm[x.damar] = []; dsira.push(x.damar); }
      dm[x.damar].push(x);
    });
    var nUc = dsira.reduce(function (t, d) { return t + dm[d].length; }, 0);
    h.push('<h3 class="ey-bas">Damar etiketleri: ' + dsira.length + " damar, " + nUc + " uç" + (o.hepsi ? " (bütün damarlar)" : "") + "</h3>" +
      '<p class="kucuk">' + (o.hepsi ? "Bütün damarlar basıldı; zorunlu olanlar " + sy.zorunlu + " uç." :
        "Zorunlu olan " + sy.zorunlu_kablolar.length + " kablo: " + e(sy.zorunlu_kablolar.join(", ")) + " (22 AWG sinyal teli; kural: 3+ damar ya da 2+ sinyal damarı). " +
        "Öbürlerinde kablo etiketi yeter: servo uzatması, motor kablosu ve hazır kablo üretici renginde, güç kablosunda kırmızı / siyah yeter (isteğe bağlı " + sy.istege + " uç).") +
      L.isaret("oneri") + " Aynı yazı damarın iki ucuna.</p>" +
      '<div class="ey-liste ey-damar">' + dsira.map(function (d) {
        var xs = dm[d].slice().sort(function (p, q) { return p.taraf < q.taraf ? -1 : 1; });
        var ayni = xs.every(function (x) { return x.metin === xs[0].metin; });
        return '<div class="ey-s"><span class="ey-k kod">' + e(d) + "</span>" + (ayni ? '<b class="ey-m kod">' + e(xs[0].metin) + "</b>" : "") +
          '<div class="ey-c">' + xs.map(function (x) {
            return (ayni ? "" : '<b class="ey-m kod">' + e(x.metin) + "</b>") + kutu(x.damar + x.yan, x.taraf, (x.parca || "") + (x.nokta ? " · " + L.eksi(x.nokta) : ""));
          }).join("") + "</div></div>";
      }).join("") + "</div>");
    return '<div class="ey">' + h.join("") + "</div>";
  };
  L.hazirlikBolum = {kesimOnce: function () { return kesimOnce(L.M.hazirlik); }, uc: function () { return ucMalzeme(L.M.hazirlik); },
    makaron: function () { return makaron(L.M.hazirlik); }};

  /* #hazirlik: bütün bölümler alt alta (baskı da bunu kullanır: L.sayfalar.hazirlik("")).
     #hazirlik/<bölüm>: yalnız o bölüm, altta ◀ önceki · sonraki ▶ bölüm (yürüyüş#15: alt sayfalar). */
  L.sayfalar.hazirlik = function (arg) {
    var hz = L.M.hazirlik, h = [];
    var tek = -1;
    BOLUMLER.forEach(function (b, i) { if (b[0] === arg) tek = i; });
    h.push('<div class="sayfa"><h1 class="kb-baslik">Hazırlık' + (tek >= 0 ? ": " + e(BOLUMLER[tek][1]) : "") + '</h1><p class="kb-alt">Robota tel girmeden önce: malzemeye bak, modülleri ayarla, telleri kes, etiketleri yaz.</p>');
    h.push('<nav class="ic-icerik ekran-yalniz" aria-label="Hazırlık bölümleri">' + BOLUMLER.map(function (b, i) {
      return '<a href="#hazirlik/' + b[0] + '"' + (i === tek ? ' class="etkin" aria-current="page"' : "") + ">" + (i + 1) + ". " + e(b[1]) + "</a>";
    }).join("") + (tek >= 0 ? '<a href="#hazirlik">hepsi bir sayfada</a>' : "") + "</nav>");
    var icerik = {teslim: teslim, tezgah: tezgah, kesim: kesim, uc: ucMalzeme, makaron: makaron, etiket: etiket};
    BOLUMLER.forEach(function (b, i) {
      if (tek >= 0 && i !== tek) return;
      var yz = BASKI[b[0]] ? '<a class="btn ince ekran-yalniz hz-yazdir" href="#yazdir/' + BASKI[b[0]] + '">Bu bölümü yazdır</a>' : "";
      h.push('<section class="kart hz-bolum" id="bl-' + b[0] + '"><h2>' + (i + 1) + ". " + e(b[1]) + " " + yz + "</h2>" + icerik[b[0]](hz) + "</section>");
    });
    h.push("</div>");
    var alt = null;
    if (tek >= 0 && L.altCubuk) {
      var on = BOLUMLER[tek - 1], so = BOLUMLER[tek + 1];
      alt = L.altCubuk(on ? {href: "#hazirlik/" + on[0], metin: on[1], baslik: on[1]} : null,
        '<a class="btn" href="#hazirlik">Hazırlık</a>',
        so ? {href: "#hazirlik/" + so[0], metin: so[1], baslik: so[1]} : {href: L.href.asama(1), metin: "Aşama 1", baslik: "Aşama 1"});
    }
    return {baslik: tek >= 0 ? "Hazırlık: " + BOLUMLER[tek][1] : "Hazırlık", bolum: "hazirlik", html: h.join(""), altCubuk: alt, kaydirma: tek < 0 && !!arg, sonra: function (kok) {
      kok.querySelectorAll("[data-hepsini]").forEach(function (b) {
        b.addEventListener("click", function () {
          var ac = b.getAttribute("data-hepsini") === "ac";
          kok.querySelectorAll("#bl-teslim details.tg").forEach(function (d) { if (ac) d.setAttribute("open", ""); else d.removeAttribute("open"); });
        });
      });
      var cb = kok.querySelector("#ef-hepsi");
      if (cb) cb.addEventListener("change", function () { L.tercih.koy("ef.hepsi", cb.checked); var y = window.scrollY; L.goster(); window.scrollTo(0, y); });
      if (arg && tek < 0) { var el = kok.querySelector("#bl-" + arg.replace(/[^\w-]/g, "")); if (el) el.scrollIntoView({block: "start"}); else window.scrollTo(0, 0); }
    }};
  };
})();
