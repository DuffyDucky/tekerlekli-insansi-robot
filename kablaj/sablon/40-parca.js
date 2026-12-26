/* 40-parca.js: parça sayfası (#parca/<ad>). Şartname §5; düzeltme turu K2, K5, K11, K13.
   Görünen metin L.metin (gorunen + temiz + atıf bağı); kaynaklar en altta katlanır "Proje kaydı (kaynak)".
   Bara: saplama başına tam yığın (köprüler dahil). BTS7960: köprü satırı, 2×4 başlık yeri, yazılım adı rozeti. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Uç yerleşiminin dayanağı, lejanttaki beş sözle (dil#9): veri sayfası / yaygın düzen → "veri sayfası", elde yapılan → "öneri",
     bilinmiyor → "kayıtta yok", proje çizimi → düz yazı (kayıt). Metindeki eski damga sözü ("yaygın düzen:", "proje CAD'i:") ve dosya adı düşer. */
  var DAMGA_SINIF = {"veri-sayfasi": "arastirma", "yaygin-duzen": "arastirma", "elde-yapilan": "oneri", "bilinmiyor": "bilinmiyor"};
  function damgaHtml(p) {
    var yd = p.yer_damga || {}, metin = yd.metin || p.guven_damgasi;
    if (!metin) return "";
    var kod = yd.kod === "proje-cad" ? "proje-cad" : p.guven;
    var m = L.temiz(metin).replace(/^(?:yaygın düzen|proje CAD'i|sıra bilinmiyor|veri sayfasından)\s*:?\s*/i, "").replace(/\s*kablolar\.json\s*/g, " kayıttaki ").replace(/\s+/g, " ").trim();
    var cls = kod === "proje-cad" ? "cad" : ({"veri-sayfasi": "veri", "yaygin-duzen": "", "elde-yapilan": "elde", "bilinmiyor": "yok"}[p.guven] || "");
    var bas = kod === "proje-cad" ? "Uç yerleri proje çiziminden (kayıt)" : "Uç yerleri";
    if (m) m = m.charAt(0).toLocaleUpperCase("tr") + m.slice(1);
    return '<div class="damga ' + cls + '"><b>' + bas + "</b>" + (DAMGA_SINIF[kod] ? L.isaret(DAMGA_SINIF[kod], p.ad) : "") + (m ? ": " + e(m) + (/[.!]$/.test(m) ? "" : ".") : ".") + "</div>";
  }
  function ucOf(damar, yan) { var x = L.damar[damar]; return x ? x.d.uclar[yan] : null; }
  function oburOf(damar, yan) { var x = L.damar[damar]; return x ? x.d.uclar[yan === "a" ? "b" : "a"] : null; }

  /* Bir satırın rozetleri: karar bekliyor, bu aşamada boşta. R1: yazılım adı rozeti basılmaz (yazılım adı yalnız proje kaydında). */
  function satirRozet(uc, d) {
    var r = [];
    var ke = (uc && uc.kart_ek) || {};
    if ((uc && uc.karar_bekliyor) || ke.karar_bekliyor) r.push('<span class="isr karar" title="' + e(L.temiz((d && d.karar_bekliyor && d.karar_bekliyor.metin) || (typeof ke.karar_bekliyor === "string" ? ke.karar_bekliyor : ""))) + '">karar bekliyor: bağlama</span>');
    if (ke.bu_asamada === "bosta" && ke.takilacagi_asama) r.push('<span class="isr simdi">aşama ' + e(L.de(ke.takilacagi_asama)) + " bağlanır</span>");
    return r.length ? '<div class="ut-rozet">' + r.join(" ") + "</div>" : "";
  }

  /* Kart uçlu parçalar: düğüm başına bir kutu (yüzdeki sırayla), içinde gelen her damar. */
  function ucTablosu(p) {
    var sira = {};
    p.yuz_uclari.forEach(function (u, i) { if (u.dugum && sira[u.dugum] == null) sira[u.dugum] = i; });
    var dugumler = p.dugumler.slice().sort(function (a, b) { return (sira[a.dugum] == null ? 999 : sira[a.dugum]) - (sira[b.dugum] == null ? 999 : sira[b.dugum]); });
    var ortak = {}; (p.ortak_uclar || []).forEach(function (o) { ortak[o.uc_no] = o; });
    var bas = '<div class="ut-grup ut-baslik"><div>Uç</div><div class="ut-alt"><div>Damar · tel rengi</div><div>Kesit · uç</div>' +
      "<div>Öbür ucu</div><div>Takıldı</div></div></div>";
    return '<div class="ut">' + bas + dugumler.map(function (dg) {
      var gelen = p.gelen.filter(function (g) { return g.dugum === dg.dugum; });
      var yuzler = p.yuz_uclari.filter(function (u) { return u.dugum === dg.dugum; });
      var yu = yuzler.filter(function (u) { return u.kullanan && u.kullanan.length; })[0] || yuzler[0] || null;
      var uc0 = gelen.length ? ucOf(gelen[0].damar, gelen[0].yan) : null, oz = uc0 ? L.ucOzet(uc0) : null;
      var ky = gelen.length && gelen[0].kart_yazisi;
      var ad = (oz && oz.buyuk) || (ky && ky.metin && L.eksi(ky.metin)) || (yu && (L.eksi(yu.kart_yazisi) || yu.uc_adi || L.yazisizAd(yu))) || null;
      var kopruler = yuzler.filter(function (u) { return u.kopru; });
      var adlar = kopruler.length ? yuzler.map(function (u) { return L.eksi(u.kart_yazisi) || u.uc_adi; }).filter(Boolean) : [];
      var yer = [];
      // PCA düğüm adı "K0" röle K1 / K2 ile karışır (R2): "kanal 0" yazılır, uç adıyla aynıysa hiç yazılmaz
      var dgNokta = dg.nokta && /^PCA/.test(p.ad) ? String(dg.nokta).replace(/^K(\d{1,2})$/, "kanal $1") : dg.nokta;
      if (yu && yu.pin_no) yer.push(yu.pin_no.metin);
      if (yu && yu.izgara) yer.push("2×4 başlık: " + yu.izgara.satir + ". sıra, " + yu.izgara.sutun + ". sütun");
      var ucHucre = '<div class="ut-uc"><b>' + (adlar.length > 1 ? e(adlar.join(" + ")) : ad ? e(ad) : L.kayitYok(null, "yazı")) + "</b>" +
        (oz ? (oz.yazisiz ? '<span class="ut-damga">' + L.yaziIsareti(null, true) + "</span>" : oz.buyukSinif === "oneri" || oz.buyukSinif === "bilinmiyor" ?
          '<span class="ut-damga">' + L.yaziIsareti(oz.buyukSinif, false) + "</span>" : "") : "") +
        (yer.length ? "<small>" + e(yer.join(" · ")) + (yu.pin_no ? L.isaret(yu.pin_no.sinif) : "") + "</small>" : "") +
        (dgNokta && L.sade(dgNokta) !== L.sade(ad || "") ? "<small>düğüm: " + e(L.eksi(dgNokta)) + "</small>" : "") +
        (dg.ortak ? '<small class="ortak">' + e(dg.metin || "burada " + dg.tel_sayisi + " tel birleşir") + "</small>" : "") + "</div>";
      var satirlar = gelen.map(function (g) {
        var uc = ucOf(g.damar, g.yan), ob = oburOf(g.damar, g.yan), x = L.damar[g.damar], d = x && x.d;
        var obAd = ob ? (L.ucOzet(ob).buyuk || ob.nokta) : (g.obur && (g.obur.kart_yazisi || g.obur.nokta));
        var tur = uc ? L.sonlandirmaKisa(uc) : (g.uc_turu ? (L.KISA_TUR[g.uc_turu.anahtar] || g.uc_turu.kisa) : "");
        return '<div class="ut-satir"><div class="ut-d"><a class="kd" href="' + L.href.kablo(g.kablo, g.damar) + '">' + e(g.damar) + "</a> " + e(L.eksi(d ? L.damarAd(d) : g.damar_ad)) +
          " " + L.telKutu(d ? d.tel_rengi : g.tel_rengi) + satirRozet(uc, d) + '</div><div class="ut-t">' + L.ucSimge(g.uc_turu && g.uc_turu.anahtar, 18) + " " +
          e((g.kesit || "").split(" · ")[0]) + " · " + e(tur) + '</div><div class="ut-o">→ ' + L.parcaBag(ob ? ob.parca : g.obur && g.obur.parca) +
          " <b>" + e(obAd || "") + '</b></div><div class="ut-k">' + L.onay("u:" + g.damar + g.yan, '<span class="ut-k-ad">takıldı</span>') + "</div></div>";
      }).join("");
      /* köprü satırı (BTS7960 R_EN ↔ L_EN, R_IS ↔ L_IS): kablo yok, kısa köprü; yöntem öneri */
      var kopruSatir = "";
      kopruler.filter(function (u) { return !(u.kullanan && u.kullanan.length); }).forEach(function (u) {
        var k = u.kopru, ad1 = L.eksi(u.kart_yazisi) || u.uc_adi;
        kopruSatir += '<div class="ut-satir ut-kopru"><div class="ut-d"><span class="kopru-isr">köprü</span> <b>' + e(ad1) + " ↔ " + e(k.ile) + "</b> " +
          '<span class="kucuk">kablo yok: ' + e(ad1) + " pinini " + e(k.ile) + " pinine kısa telle bağla" + "</span>" + L.isaret(k.sinif) + "</div>" +
          '<div class="ut-t ut-kopru-yontem">' + (k.yontem ? e(L.temiz(k.yontem)) + L.isaret(k.yontem_sinif || "oneri") : "") + "</div>" +
          '<div class="ut-o">' + (yu && yu.kullanan && yu.kullanan.length ? "tel " + e(yu.kullanan.join(", ")) + " ikisine birlikte gelir" : "") + "</div><div class=\"ut-k\"></div></div>";
      });
      var ortakNot = "";
      if (yu && ortak[yu.uc_no]) {
        var o = ortak[yu.uc_no];
        ortakNot = '<div class="ut-satir ut-ortak"><div class="ut-d"><b>' + e(o.metin || ("bu uca " + o.tel_sayisi + " tel gelir")) + "</b>: " +
          (o.damarlar || []).map(function (dm) { return L.kabloBag(dm.split(".")[0], dm); }).join(", ") + "</div></div>";
      }
      return '<div class="ut-grup' + (dg.ortak ? " ortak" : "") + (kopruler.length ? " kopru" : "") + '">' + ucHucre + '<div class="ut-alt-liste">' + ortakNot + satirlar + kopruSatir + "</div></div>";
    }).join("") + "</div>";
  }

  /* Bara: saplama başına (Y1…Y5, A1…A4) köprüler dahil tam yığın, alttan üste. Takıldı kutusu kablo kartıyla aynı anahtar. */
  function baraTablosu(p) {
    var b = p.bara, yan = {};
    p.gelen.forEach(function (g) { yan[g.damar] = g.yan; });
    var enCok = b.en_cok_pabuc || 4;
    var gk = L.M.genel_kurallar.filter(function (g) { return /saplama/.test(g.kural) && /pabuç/.test(g.kural); })[0];
    var h = '<div class="ut bara-tablo">' + b.saplamalar.map(function (s) {
      var tam = s.yigin_tam && s.yigin_tam.length ? s.yigin_tam : null;
      var n = tam ? tam.length : (s.pabuc_sayisi || s.pabuc_toplam || 0), tel = (s.iletkenler || []).length;
      var ucHucre = '<div class="ut-uc"><b>' + e(s.kisaltma) + "</b><small>" + s.no + ". saplama" + (s.besleme ? " · besleme" : "") + "</small>" +
        '<small class="' + (n > enCok ? "uyar-yazi" : "ortak") + '">' + n + " / " + enCok + " pabuç" + (tel ? " · " + tel + " tel" : "") + "</small></div>";
      var satirlar = (tam || []).map(function (x) {
        if (x.tur === "kopru") {
          return '<div class="ut-satir ut-kopru"><div class="ut-d"><span class="yg-no">' + x.sira + '.</span> <span class="kopru-isr">köprü</span> <b>' + e(x.kim) + "</b>" + L.isaret(x.sinif) +
            '</div><div class="ut-t">' + e(x.iletken_metni || "") + '</div><div class="ut-o">' + L.renkKutu((x.pabuc_renk || "") + " pabuç", L.PABUC_HEX[x.pabuc_renk], true) +
            '</div><div class="ut-k"></div></div>';
        }
        var dd = L.damar[x.damar], ob = x.damar && yan[x.damar] ? oburOf(x.damar, yan[x.damar]) : null;
        var obAd = ob ? (L.ucOzet(ob).buyuk || ob.nokta) : "";
        return '<div class="ut-satir"><div class="ut-d"><span class="yg-no">' + x.sira + '.</span> <a class="kd" href="' + L.href.kablo(x.kablo, x.damar) + '">' + e(x.damar) + "</a> " +
          e(L.eksi(dd ? L.damarAd(dd.d) : x.damar_ad)) + " " + L.telKutu(dd ? dd.d.tel_rengi : null) + '</div><div class="ut-t">' + e(x.iletken_metni || "") + " · " +
          L.renkKutu((x.pabuc_renk || "") + " pabuç", L.PABUC_HEX[x.pabuc_renk], true) + '</div><div class="ut-o">→ ' + (ob ? L.parcaBag(ob.parca) + " <b>" + e(obAd) + "</b>" : "") +
          '</div><div class="ut-k">' + (yan[x.damar] ? L.onay("u:" + x.damar + yan[x.damar], '<span class="ut-k-ad">takıldı</span>') : "") + "</div></div>";
      }).join("");
      return '<div class="ut-grup' + (s.besleme ? " ortak" : "") + '">' + ucHucre + '<div class="ut-alt-liste">' + (satirlar || '<div class="ut-satir"><div class="bos-not">pabuç yok</div></div>') + "</div></div>";
    }).join("") + "</div>";
    var kural = b.yigin_kurali && b.yigin_kurali.metin ? '<p class="kucuk">' + L.metinS(b.yigin_kurali.metin) + L.isaret(b.yigin_kurali.sinif) + "</p>" : "";
    return '<p class="kucuk">Saplamalar robota önden bakarken soldan sağa; her saplamada numara alttan üste yığın sırasıdır (1 en altta, köprüler dahil). ' +
      L.atifBag("Bir saplamada en çok " + enCok + " pabuç, köprü uçları dahil; 12 AWG pabuçlar altta" + (gk ? " (genel kural " + gk.no + ")." : ".")) + "</p>" + h + kural;
  }

  L.sayfalar.parca = function (ad) {
    var p = L.parca[ad];
    if (!p) return L.sayfalar.bulunamadi(ad, "parca");
    var h = [], kn = p.konum;
    h.push('<div class="sayfa pr-sayfa">');
    h.push('<div class="ust-yol"><a href="#parcalar">Parçalar</a><span>›</span><span>' + e(kn && kn.bolge ? L.bolgeAd(kn.bolge) : "konum kayıtta yok") + "</span></div>");
    h.push('<article class="kart" data-parca="' + e(p.ad) + '">');
    h.push('<h1 class="kb-baslik">' + e(p.ad_gorunen || p.ad) + "</h1>");
    if (p.model) h.push('<div class="kb-alt">' + L.metin(p, "model") + "</div>");
    h.push('<div class="rozetler">' + L.rozet("bu parçaya <b>" + p.tel_sayisi + " tel</b> gelir", "buyuk bilgi") +
      L.rozet(p.kablolar.length + " kablo: " + p.kablolar.map(function (k) { return L.kabloBag(k); }).join(" "), "pr-kablolar") +
      (p.asamalar.length ? L.rozet('<span class="ad">aşama</span>' + p.asamalar.map(function (a) { return '<a href="' + L.href.asama(a) + '">' + a + "</a>"; }).join(" "), "pr-kablolar") : "") +
      L.rozet('<span data-say="parca-durum" data-arg="' + e(p.ad) + '"></span>', "sade") + "</div>");
    h.push("<p>" + (p.konum_durumu === "var" && kn ? "<b>Robotta:</b> " + L.metinS(kn.cumle) : L.kayitYok(null, "konum")) + "</p>");
    // R1: sağ / sol adlı parçada fiziksel yer ve bağlama kuralı
    if (p.fiziksel_yer && p.fiziksel_yer.metin) h.push('<p class="uc-satir belirgin"><b>' + e(p.fiziksel_yer.metin) + ".</b> " +
      e((L.M.sag_sol && L.M.sag_sol.baglama_kurali) || "") + L.isaret(p.fiziksel_yer.sinif) + "</p>");
    // R8: sigorta → aşama tablosu (Sigorta kutusu sayfası)
    var stt = p.sigorta_takma_tablosu;
    if (stt && stt.satirlar && stt.satirlar.length) {
      /* tablo: sigorta · ne zaman (aşama bağı) · koruduğu kablolar (kablocu#3) */
      h.push('<div class="bolum-baslik" id="sigorta-takma">Sigortalar ne zaman takılır</div><p>' + L.metinS(stt.genel) + L.isaret(stt.sinif) + '</p>' +
        '<table class="sg-tablo"><thead><tr><th>Sigorta</th><th>Ne zaman</th><th>Koruduğu kablolar</th></tr></thead><tbody>' +
        stt.satirlar.map(function (r) {
          return "<tr><td><b>" + e(r.ad) + "</b></td><td>" + (r.asama ? '<a class="atif" href="' + L.href.asama(r.asama) + '">' + e(r.metin) + "</a>" : L.metinS(r.metin)) + L.isaret(r.sinif) +
            "</td><td>" + (r.kablolar.length ? r.kablolar.map(function (x) { return L.kabloBag(x); }).join(" ") : "—") + "</td></tr>";
        }).join("") + "</tbody></table>" + (stt.not ? '<p class="kucuk">' + L.metinS(stt.not) + "</p>" : ""));
    }
    if (p.iki_uclu && p.iki_uclu.uyari) h.push('<div class="iki-uclu"><b>' + e(p.iki_uclu.eleman || "iki uçlu eleman") + ":</b> " + L.metinS(p.iki_uclu.uyari) + L.isaret(p.iki_uclu.sinif) + "</div>");

    h.push('<div class="bolum-baslik">' + (p.bara ? "Bara: saplamalar ve pabuç yığınları" : p.sigorta ? "Sigorta yuvaları" : p.cizim === "yuz" ? "Kart yüzü" : "Uç şeridi") + "</div>");
    if (p.bakis) h.push('<p><b>Nasıl tutunca bu çizim geçerli:</b> ' + L.metin(p, "bakis") + "</p>");
    h.push(damgaHtml(p));
    if (p.cizim === "yuz" && !p.bara && !p.sigorta) {
      /* gorsel#5 / K13: dar ekranda (≤ 640 px) uç şeridi, kart yüzü "Çizimi büyüt" arkasında; geniş ekranda kart yüzü */
      var tumu = {}; p.gelen.forEach(function (g) { tumu[g.damar] = true; });   // şeritte bu parçaya tel gelen bütün uçlar
      h.push('<div class="pr-yuz">' + L.ciz.yuz(p, {}) + "</div>" +
        '<div class="pr-serit"><p class="kucuk">Dar ekranda tel gelen uçlar şerit olarak; kartın yüzünü görmek için “Çizimi büyüt”.</p>' + L.ciz.ucSeridi(p, {vurgu: tumu}) + "</div>");
      h.push(L.ciz.yuzLejant(false) + '<p class="kucuk">Uçta asıl kimlik kart üstündeki yazıdır; çizimdeki yer yardımcıdır. ' +
        '<button type="button" class="btn ince" data-buyut="' + e(p.ad) + '">Çizimi büyüt</button></p>');
    } else h.push(L.ciz.yuz(p, {}));

    h.push('<div class="bolum-baslik">' + (p.bara ? "Saplama tablosu (yığın sırasıyla)" : "Uç tablosu") + "</div>" + (p.bara ? baraTablosu(p) : ucTablosu(p)));

    var uy = L.gor(p, "uyarilar");
    if (uy && uy.length) h.push('<div class="bolum-baslik">Uyarılar</div><ul class="uyari-liste">' + uy.map(function (u) { return "<li>" + L.metinS(u) + "</li>"; }).join("") + "</ul>");
    if (p.kutuplu && p.kutuplu.length) {
      h.push('<div class="bolum-baslik">Kutuplu elemanlar</div><ul class="uyari-liste">' + p.kutuplu.map(function (x) {
        return "<li><b>" + e(x.tur + (x.parca_kodu ? " " + x.parca_kodu : x.deger ? " " + x.deger : "") + (x.adet ? " × " + x.adet : "")) + "</b>: " + L.metin(x, "yon") +
          (x.yer ? '<br><small>yer: ' + L.metin(x, "yer") + "</small>" : "") + (x.isaret ? '<br><small>işaret: ' + L.metin(x, "isaret") + "</small>" : "") +
          (x.teyit ? '<br><small>teslimde: ' + L.metin(x, "teyit") + "</small>" : "") + "</li>";
      }).join("") + "</ul>");
    }
    if (p.teslimde_teyit && p.teslimde_teyit.length) {
      h.push('<div class="sari-kutu"><h3>TESLİMDE BAK</h3>' + p.teslimde_teyit.map(function (x) {
        return '<div class="teyit">' + L.onay("t:" + x.id, L.metin(x, "metin") + L.isaretTeyit(x.sinif)) + L.yazma("tc:" + x.id, "cevap:", "____") + "</div>";
      }).join("") + "</div>");
    }
    h.push('<div class="pr-nerede"><div class="bolum-baslik">Robotta nerede</div>' + L.ciz.nerede([p.ad], {demetler: []}) + "</div>");
    var ay = [];
    // U10: ölçü kaynağında parantez varsa iç içe parantez yerine " · "
    var olcuKay = p.govde && p.govde.olcu_kaynak ? L.temiz(p.govde.olcu_kaynak) : "";
    if (p.govde) ay.push("<p><b>Gövde:</b> " + e(L.sayi(p.govde.en_mm)) + " × " + e(L.sayi(p.govde.boy_mm)) + " mm" + (olcuKay ? (/[()]/.test(olcuKay) ? " · " + e(olcuKay) : " (" + e(olcuKay) + ")") : "") + "</p>");
    var dem = p.demetler_ad && p.demetler_ad.length ? p.demetler_ad : (p.demetler || []).map(L.bolgeAd);
    if (dem.length) ay.push("<p><b>Demetler:</b> " + e(dem.join(", ")) + "</p>");
    if (ay.length) h.push('<div class="bolum-baslik">Ölçü</div>' + ay.join(""));
    /* kaynak göndermeleri: katlanır proje kaydı */
    var kay = [p.yuz_kaynak || [], p.gorunen_kaynak || []];
    if (kn && kn.cad_kaynak) kay.push("konum: " + kn.cad_kaynak + (kn.not ? " · " + kn.not : ""));
    if (p.birlesim && p.birlesim.kaynak_dosyalar && p.birlesim.kaynak_dosyalar.length > 1) {
      kay.push("birleştirme: " + p.birlesim.kaynak_dosyalar.join(", ") + " · esas " + p.birlesim.esas + (p.birlesim.gerekce ? " · " + p.birlesim.gerekce : ""));
    }
    (p.kutuplu || []).forEach(function (x) { kay.push(x.gorunen_kaynak || []); });
    (p.teslimde_teyit || []).forEach(function (x) { kay.push(x.gorunen_kaynak || []); });
    if (p.bara && p.bara.gorunen_kaynak) kay.push(p.bara.gorunen_kaynak);
    h.push(L.kaynakDetay(kay));
    h.push("</article></div>");
    return {baslik: L.parcaAd(p.ad), bolum: "parcalar", html: h.join("")};
  };
})();
