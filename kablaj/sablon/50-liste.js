/* 50-liste.js: Kablolar listesi (#kablolar[/acil-enerjili|acil-enerjisiz|canli|istisna]) ve Parçalar listesi (#parcalar);
   süzgeçler tercih deposunda. Güvenlik süzgeci (K14): acil stopta enerjili / enerjisiz, ana anahtar kapalıyken de canlı, kayıtlı istisna. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  function secenek(deger, liste, hepsi) {
    return '<option value="">' + e(hepsi) + "</option>" + liste.map(function (x) {
      var v = typeof x === "object" ? x.v : x, t = typeof x === "object" ? x.t : x;
      return '<option value="' + e(v) + '"' + (String(v) === String(deger) ? " selected" : "") + ">" + e(t) + "</option>";
    }).join("");
  }
  function benzersiz(dizi) { var s = {}, r = []; dizi.forEach(function (x) { if (x != null && !s[x]) { s[x] = 1; r.push(x); } }); return r; }

  var GUVENLIK = [
    {v: "acil-enerjili", t: "acil stopta ENERJİLİ", f: function (k) { return k.acil_stopta_enerjili && k.acil_stopta_enerjili.deger; }},
    {v: "acil-enerjisiz", t: "acil stopta enerjisiz", f: function (k) { return k.acil_stopta_enerjili && !k.acil_stopta_enerjili.deger; }},
    {v: "canli", t: "ana anahtar OFF iken de canlı", f: function (k) { return k.ana_anahtar_kapaliyken_canli && k.ana_anahtar_kapaliyken_canli.deger; }},
    {v: "istisna", t: "ince kablo, büyük sigorta (kayıtlı istisna)", f: function (k) { return k.istisna && k.istisna.asiyor; }}
  ];
  L.guvenlikSuzgec = GUVENLIK;

  /* Kablonun tel renkleri (damarlardan, tekrarsız): "kırmızı / siyah". Makaron rengiyle karışmasın diye ayrı yazılır (kablocu#7). */
  L.telRenkleri = function (k) {
    var gor = {}, r = [];
    k.damarlar.forEach(function (d) {
      var t = d.tel_rengi || {}, ad = t.ad || "renk kayıtta yok";
      if (!gor[ad]) { gor[ad] = 1; r.push({ad: ad, hex: t.hex || "#9e9e9e"}); }
    });
    return r;
  };
  L.telRenkHtml = function (k) {
    var r = L.telRenkleri(k);
    return '<span class="ls-renk"><span class="ad">tel</span> ' + r.slice(0, 3).map(function (x) { return '<i class="sw" style="background:' + e(x.hex) + '"></i>'; }).join("") +
      " " + e(r.slice(0, 3).map(function (x) { return x.ad; }).join(" / ") + (r.length > 3 ? " …" : "")) + "</span>";
  };
  L.makaronHtml = function (k) {
    var m = k.makaron || {};
    return '<span class="ls-renk"><span class="ad">makaron</span> ' + (m.sinif_anahtari === "hazir" ? "yok (hazır kablo)" :
      '<i class="sw serit-sw" style="background:' + e(m.cizim) + '"></i> ' + e(m.ad || "")) + "</span>";
  };
  /* R5: karar bekleyen damar etiketi (Kablolar listesi, aşama listesi). */
  L.kararEtiket = function (k) {
    var kb = k.karar_bekliyor;
    return kb && kb.deger ? '<span class="ls-karar" title="Bu damarları bağlama; karar proje sorumlusunda"><b>bağlama</b> · karar bekliyor: ' + e((kb.damarlar || []).join(", ")) + "</span>" : "";
  };

  function kabloSatiri(k) {
    var canli = k.ana_anahtar_kapaliyken_canli && k.ana_anahtar_kapaliyken_canli.deger;
    return '<a class="ls' + (L.ilerleme.kabloBitti(k.kimlik) ? " bitti" : "") + '" href="' + L.href.kablo(k.kimlik) + '"><span class="kd">' + e(k.kimlik) +
      '</span><span><span class="ad">' + L.metin(k, "ad", {bagsiz: true}) + "</span>" + (k.karar_bekliyor && k.karar_bekliyor.deger ? '<span class="meta">' + L.kararEtiket(k) + "</span>" : "") +
      '<span class="meta"><span>' + k.damar_sayisi + " damar</span><span>" +
      e(k.kesit && k.kesit.awg ? k.kesit.awg + " AWG" : (k.malzeme && k.malzeme.ad) || "kesit kayıtta yok") + "</span>" + L.telRenkHtml(k) + L.makaronHtml(k) +
      "<span>aşama " + k.asama.no + "</span><span>" + e(k.demet_ad || L.bolgeAd(k.demet)) + "</span>" +
      (k.acil_stopta_enerjili && k.acil_stopta_enerjili.deger ? '<span class="ls-tehlike">acil stopta enerjili</span>' : "") +
      (canli ? '<span class="ls-tehlike">ana anahtar OFF iken de canlı</span>' : "") + "</span></span>" +
      '<span class="dr" data-say="kablo-durum" data-arg="' + e(k.kimlik) + '"></span></a>';
  }
  /* Süz kutusu: sözcükler ayrı ayrı (VE) aranır. */
  function sozEslesir(metin, q) {
    var t = L.sade(metin), s = L.ara.sozcukler(q);
    return s.every(function (w) { return t.indexOf(w) >= 0; });
  }

  L.sayfalar.kablolar = function (arg) {
    var T = L.tercih, f = {asama: T.al("ks.asama", ""), demet: T.al("ks.demet", ""), devre: T.al("ks.devre", ""), durum: T.al("ks.durum", ""),
      guv: T.al("ks.guv", ""), sira: T.al("ks.sira", "is"), q: ""};
    if (arg && GUVENLIK.some(function (g) { return g.v === arg; })) {   // #kablolar/acil-enerjili: Güvenlik bölümünden gelen bağ öbür süzgeçleri temizler
      f.guv = arg; f.asama = ""; f.demet = ""; f.devre = ""; f.durum = "";
      ["asama", "demet", "devre", "durum"].forEach(function (k) { T.koy("ks." + k, ""); });
      T.koy("ks.guv", arg);
    } else if (arg === "hepsi") {   // üst şeritteki "Kablolar" sekmesi: süzgeç sıfırlanır (gorsel#10), adres #kablolar olur
      ["asama", "demet", "devre", "durum", "guv"].forEach(function (k) { f[k] = ""; T.koy("ks." + k, ""); });
      try { history.replaceState(null, "", "#kablolar"); } catch (x) { /* adres kalır */ }
    }
    var asamalar = L.M.asamalar.filter(function (a) { return a.kablo_sayisi; }).map(function (a) { return {v: a.no, t: a.no + ". " + L.temiz(L.gor(a, "ad"))}; });
    var demetler = benzersiz(L.M.kablolar.map(function (k) { return k.demet; })).map(function (d) { return {v: d, t: L.bolgeAd(d)}; });
    var devreler = benzersiz(L.M.kablolar.map(function (k) { return k.devre; })).sort(function (a, b) { return a.localeCompare(b, "tr"); });
    var h = '<div class="sayfa"><h1 class="kb-baslik">Kablolar</h1><p class="kucuk">' + L.M.kablolar.length + " kablo, " +
      L.M.meta.sayimlar.damar + " damar. Varsayılan sıra iş sırasıdır.</p>" +
      '<div class="suzgec" id="ks-suzgec">' +
      '<label class="suz-guv">Güvenlik<select data-f="guv">' + secenek(f.guv, GUVENLIK.map(function (g) { return {v: g.v, t: g.t + " (" + L.M.kablolar.filter(g.f).length + ")"}; }), "hepsi") + "</select></label>" +
      '<label>Aşama<select data-f="asama">' + secenek(f.asama, asamalar, "hepsi") + "</select></label>" +
      '<label>Bölge (demet)<select data-f="demet">' + secenek(f.demet, demetler, "hepsi") + "</select></label>" +
      '<label>Devre<select data-f="devre">' + secenek(f.devre, devreler, "hepsi") + "</select></label>" +
      '<label>Durum<select data-f="durum">' + secenek(f.durum, [{v: "bitmemis", t: "bitmemiş"}, {v: "bitti", t: "bitti"}], "hepsi") + "</select></label>" +
      '<label>Sıra<select data-f="sira">' + secenek(f.sira, [{v: "is", t: "iş sırası"}, {v: "kimlik", t: "kimlik"}], "iş sırası").replace('<option value="">iş sırası</option>', "") + "</select></label>" +
      '<label>Süz<input type="search" data-f="q" placeholder="kimlik, ad, parça, sigorta"></label></div>' +
      '<p class="suz-durum" id="ks-durum" role="status"></p>' +
      '<div class="guv-aciklama" id="ks-guv"></div>' +
      '<div class="sayac-satir" id="ks-sayac"></div><div class="liste" id="ks-liste"></div></div>';
    return {
      baslik: "Kablolar", bolum: "kablolar", html: h,
      sonra: function (kok) {
        var liste = kok.querySelector("#ks-liste"), sayac = kok.querySelector("#ks-sayac"), guvKutu = kok.querySelector("#ks-guv"), durum = kok.querySelector("#ks-durum");
        var kn = L.kuralBul(/[Ee]nerjiyi kes/);
        function ciz() {
          var q = L.sade(f.q), g = GUVENLIK.filter(function (x) { return x.v === f.guv; })[0];
          var ks = L.M.kablolar.filter(function (k) {
            if (g && !g.f(k)) return false;
            if (f.asama && String(k.asama.no) !== String(f.asama)) return false;
            if (f.demet && k.demet !== f.demet) return false;
            if (f.devre && k.devre !== f.devre) return false;
            var b = L.ilerleme.kabloBitti(k.kimlik);
            if (f.durum === "bitti" && !b) return false;
            if (f.durum === "bitmemis" && b) return false;
            if (q) {
              var parcalar = k.taraflar.A.concat(k.taraflar.B).map(function (x) { return x.parca + " " + L.parcaAd(x.parca); }).join(" ");
              if (!sozEslesir(k.kimlik + " " + L.gor(k, "ad") + " " + parcalar + " " + (k.koruma && k.koruma.kimlik ? k.koruma.kimlik + " " + (k.koruma.gosterim || "") : "") +
                (k.karar_bekliyor && k.karar_bekliyor.deger ? " karar bekliyor" : ""), f.q)) return false;
            }
            return true;
          });
          ks.sort(f.sira === "kimlik" ? function (a, b) { return a.kimlik.localeCompare(b.kimlik, "tr", {numeric: true}); } : function (a, b) { return a.is_sirasi - b.is_sirasi; });
          liste.innerHTML = ks.length ? ks.map(kabloSatiri).join("") : '<div class="ls"><span></span><span class="bos-not">Süzgece uyan kablo yok.</span><span></span></div>';
          sayac.innerHTML = '<span data-say="liste-bitti" data-arg="' + ks.map(function (k) { return k.kimlik; }).join(",") + '"></span>';
          /* kalıcı süzgeç görünür (gorsel#10): "18 / 74 kablo gösteriliyor · Süzgeci temizle" */
          var etkin = ["guv", "asama", "demet", "devre", "durum", "q"].filter(function (x) { return f[x]; });
          durum.className = "suz-durum" + (etkin.length ? " etkin" : "");
          durum.innerHTML = "<b>" + ks.length + " / " + L.M.kablolar.length + "</b> kablo gösteriliyor" +
            (etkin.length ? ' · süzgeç açık <button type="button" class="btn ince" id="ks-temizle">Süzgeci temizle</button>' : "");
          var tb = durum.querySelector("#ks-temizle");
          if (tb) tb.addEventListener("click", function () {
            ["guv", "asama", "demet", "devre", "durum", "q"].forEach(function (x) { f[x] = ""; if (x !== "q") L.tercih.koy("ks." + x, ""); });
            kok.querySelectorAll("#ks-suzgec [data-f]").forEach(function (el) { if (el.getAttribute("data-f") !== "sira") el.value = ""; });
            ciz();
          });
          guvKutu.innerHTML = g ? '<p class="guv-not"><b>' + e(g.t) + ":</b> " + ({
            "acil-enerjili": "mantara basılıyken de gerilim taşır. Mantar bu kabloları kesmez; bunlarda çalışmadan önce enerjiyi kes (ana anahtarı OFF yap, aküyü XT60'tan ayır). G01 bununla da kesilmez: akü pabuçlarını sök (önce −, sonra +).",
            "acil-enerjisiz": "mantara basınca gerilimi kesilir (anahtarlı bara arkası). Yine de bağlantı ve sökme yalnız enerji kesikken yapılır.",
            "canli": "akü takılıyken ana anahtar OFF olsa bile gerilimlidir. G02, G03, G05, G06: çalışmadan önce aküyü XT60'tan ayır. G01: akünün pabuçları takılıyken her zaman canlıdır; XT60'ı ayırmak kesmez, önce − pabucunu, sonra + pabucunu sök.",
            "istisna": "koruyan sigorta kablonun taşıma sınırından büyük; kayıtlı istisna. Kartta rozeti “İNCE KABLO, BÜYÜK SİGORTA”. Şartı kablo kartında yazılı (tezgâh kısa devre denemesi, sıcaklık bakışı)."
          }[g.v] || "") + (kn ? ' <a href="' + L.href.kural(kn) + '">genel kural ' + kn + "</a>" : "") + "</p>" : "";
          L.sayacYenile(kok);
        }
        kok.querySelector("#ks-suzgec").addEventListener("input", function (ev) {
          var k = ev.target.getAttribute("data-f"); if (!k) return;
          f[k] = ev.target.value; if (k !== "q") L.tercih.koy("ks." + k, f[k]);
          ciz();
        });
        ciz();
      }
    };
  };

  L.sayfalar.parcalar = function () {
    var T = L.tercih, f = {asama: T.al("ps.asama", ""), bolge: T.al("ps.bolge", ""), q: ""};
    var bolgeler = ((L.M.konum && L.M.konum.bolgeler) || []).map(function (b) { return b.ad; });
    var asamalar = L.M.asamalar.filter(function (a) { return a.kablo_sayisi; }).map(function (a) { return {v: a.no, t: a.no + ". " + L.temiz(L.gor(a, "ad"))}; });
    var h = '<div class="sayfa"><h1 class="kb-baslik">Parçalar</h1><p class="kucuk">' + L.M.parcalar.length +
      " parça, bölgeye göre gruplu. Her parçada kart yüzü (ya da uç şeridi) ve uç tablosu var.</p>" +
      '<div class="suzgec" id="ps-suzgec">' +
      '<label>Bölge<select data-f="bolge">' + secenek(f.bolge, bolgeler.map(function (b) { return {v: b, t: L.bolgeAd(b)}; }), "hepsi") + "</select></label>" +
      '<label>Aşama<select data-f="asama">' + secenek(f.asama, asamalar, "hepsi") + "</select></label>" +
      '<label>Süz<input type="search" data-f="q" placeholder="ad, model"></label></div>' +
      '<div class="liste" id="ps-liste"></div></div>';
    return {
      baslik: "Parçalar", bolum: "parcalar", html: h,
      sonra: function (kok) {
        var liste = kok.querySelector("#ps-liste");
        function ciz() {
          var q = L.sade(f.q), gruplar = {}, sira = bolgeler.slice();
          L.M.parcalar.forEach(function (p) {
            var b = (p.konum && p.konum.bolge) || "konum kayıtta yok";
            if (f.bolge && b !== f.bolge) return;
            if (f.asama && p.asamalar.indexOf(Number(f.asama)) < 0) return;
            if (q && !sozEslesir(p.ad + " " + L.parcaAd(p.ad) + " " + (p.model || "") + " " + ((p.fiziksel_yer && p.fiziksel_yer.metin) || ""), f.q)) return;
            (gruplar[b] = gruplar[b] || []).push(p);
            if (sira.indexOf(b) < 0) sira.push(b);
          });
          var hh = sira.filter(function (b) { return gruplar[b]; }).map(function (b) {
            var ps = gruplar[b].sort(function (x, y) { return L.parcaAd(x.ad).localeCompare(L.parcaAd(y.ad), "tr"); });
            return '<div class="grup-bas">' + e(L.bolgeAd(b)) + " <small>(" + ps.length + " parça)</small></div>" + ps.map(function (p) {
              /* uç yerleşiminin kaynağı, aynı beş damga sözüyle (gorsel: lejant ile damgalar aynı sözcük) */
              var g = p.yer_damga && p.yer_damga.kod === "proje-cad" ? '<span>uç yeri proje çiziminden</span>' :
                ({"veri-sayfasi": "arastirma", "yaygin-duzen": "arastirma", "elde-yapilan": "oneri", "bilinmiyor": "bilinmiyor"}[p.guven] ?
                  '<span>uç yeri' + L.isaret({"veri-sayfasi": "arastirma", "yaygin-duzen": "arastirma", "elde-yapilan": "oneri", "bilinmiyor": "bilinmiyor"}[p.guven], p.ad) + "</span>" : "");
              var model = L.temiz(L.gor(p, "model"));
              var gad = L.parcaAd(p.ad);
              return '<a class="ls parca-ls" href="' + L.href.parca(p.ad) + '"><span><span class="ad">' + e(gad) + '</span><span class="meta"><span>' +
                p.tel_sayisi + " tel</span><span>" + p.kablolar.length + " kablo</span>" + g +
                (model ? '<span class="ls-model">' + e(model) + "</span>" : "") + '</span></span><span class="dr" data-say="parca-durum" data-arg="' +
                e(p.ad) + '"></span></a>';
            }).join("");
          }).join("");
          liste.innerHTML = hh || '<div class="ls parca-ls"><span class="bos-not">Süzgece uyan parça yok.</span></div>';
          L.sayacYenile(liste);
        }
        kok.querySelector("#ps-suzgec").addEventListener("input", function (ev) {
          var k = ev.target.getAttribute("data-f"); if (!k) return;
          f[k] = ev.target.value; if (k !== "q") L.tercih.koy("ps." + k, f[k]);
          ciz();
        });
        ciz();
      }
    };
  };
})();
