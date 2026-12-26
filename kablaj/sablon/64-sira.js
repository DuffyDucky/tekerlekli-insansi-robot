/* 64-sira.js: İş sırası (#is-sirasi) ve aşama sayfası (#asama/N). Şartname §3.3; düzeltme turu K1, K2, K7, K9.
   Aşama sayfası: DUR kutusu (aşama notlarındaki "DUR:" maddeleri + o aşamanın kartlarındaki DUR maddeleri), bu aşamada tamamlanacak uçlar
   (önceki aşamada boşta bırakılanlar), bu aşamada boşta bırakılacak uçlar; uç listeleri uçların kart_ek alanlarından türetilir. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Boşta bırakılan uçlar: {kablo, taraf, parca, damarlar[], takilacagi_asama, not, sinif}; kablo + taraf + parça başına bir satır. */
  L.bostaUclar = function () {
    if (L._bosta) return L._bosta;
    var r = [], dz = {};
    L.M.kablolar.forEach(function (k) {
      k.damarlar.forEach(function (d) {
        ["a", "b"].forEach(function (s) {
          var u = d.uclar[s], ke = u.kart_ek || {};
          if (ke.bu_asamada !== "bosta" || !ke.takilacagi_asama) return;
          var an = k.kimlik + "|" + u.taraf + "|" + u.parca + "|" + ke.takilacagi_asama;
          if (!dz[an]) { dz[an] = {kablo: k.kimlik, kablo_asama: k.asama.no, taraf: u.taraf, parca: u.parca, damarlar: [], takilacagi_asama: ke.takilacagi_asama,
            not: ke.asama_notu || "", sinif: ke.asama_sinif || "kayit"}; r.push(dz[an]); }
          dz[an].damarlar.push(d.etiket);
        });
      });
    });
    return (L._bosta = r);
  };
  /* Tamamlanacak ucun damar kutuları: anahtar kartla aynı (u:<damar><a|b>). */
  function ucAnahtarlari(x) {
    var k = L.kablo[x.kablo], r = [];
    if (!k) return r;
    k.damarlar.forEach(function (d) {
      if (x.damarlar.indexOf(d.etiket) < 0) return;
      var ta = L.taraflar(d), yan = ta[x.taraf + "yan"];
      if (ta[x.taraf] && ta[x.taraf].parca === x.parca && yan) r.push({damar: d.etiket, anahtar: "u:" + d.etiket + yan});
    });
    return r;
  }
  L.sayaclar["tamam-uc"] = function (no) {
    var t = 0, n = 0;
    L.bostaUclar().filter(function (x) { return x.takilacagi_asama === +no; }).forEach(function (x) {
      ucAnahtarlari(x).forEach(function (u) { t++; if (L.depo.al(u.anahtar)) n++; });
    });
    return (n === t && t ? '<span class="ok">' : "<span>") + n + " / " + t + " damar ucu</span>";
  };
  /* U12: başlık sayısı sayaçla aynı listeden ("8 uç grubu · 10 damar ucu"; ikisi eşitse "8 uç"). */
  function ucSayim(liste) {
    var d = 0; liste.forEach(function (x) { d += ucAnahtarlari(x).length; });
    return d === liste.length ? d + " uç" : liste.length + " uç grubu · " + d + " damar ucu";
  }
  function ucSatiri(x, tamamla) {
    var k = L.kablo[x.kablo];
    if (tamamla) {
      var uk = ucAnahtarlari(x);
      return '<li class="us-tamam"><span class="us-k">' + L.kabloBag(x.kablo) + '</span> <span class="us-ne">' + e(x.taraf) + " ucu → " + L.parcaBag(x.parca) + "</span> " +
        '<span class="kucuk"><a class="atif" href="' + L.href.asama(x.kablo_asama) + '">aşama ' + L.de(x.kablo_asama) + "</a> boşta bırakıldı" +
        (x.not ? ": " + L.metinS(x.not) : "") + "</span>" + L.isaret(x.sinif) +
        // R11 (baskı): kâğıtta bağ çalışmaz; ucun nasıl takılacağı hangi kartta / föyde yazıyor
        (k ? '<span class="yz-yalniz kucuk yz-nerede-yazili">Nasıl takılır: kart ' + e(k.kimlik) + " (aşama " + e(x.kablo_asama) +
          " föyü), " + e((x.damarlar || []).join(", ")) + " damar bloğu, " + e(x.taraf) + " ucu.</span>" : "") +
        (uk.length ? '<div class="us-kutular">' + uk.map(function (u) { return L.onay(u.anahtar, e(u.damar) + " " + e(x.taraf) + " ucu takıldı"); }).join("") + "</div>" : "") + "</li>";
    }
    return '<li><span class="us-k">' + L.kabloBag(x.kablo) + '</span> <span class="us-ne">' + e(x.taraf) + " ucu → " + L.parcaBag(x.parca) +
      ' <small>(' + e(x.damarlar.join(", ")) + ")</small></span> " +
      (tamamla ? '<span class="kucuk"><a class="atif" href="' + L.href.asama(x.kablo_asama) + '">aşama ' + L.de(x.kablo_asama) + "</a> boşta bırakıldı" +
        (x.not ? ": " + L.metinS(x.not) : "") + "</span>" :
        '<span class="isr simdi">şimdi takma</span> <span class="kucuk">etiketle, bantla, boşta bırak; <a class="atif" href="' + L.href.asama(x.takilacagi_asama) + '">aşama ' +
        L.de(x.takilacagi_asama) + "</a> bağlanır" + (x.not ? " (" + L.metinS(x.not, {bagsiz: true}) + ")" : "") + "</span>") +
      L.isaret(x.sinif) + "</li>";
  }

  /* Aşamanın kablo satırları (iş sırasıyla). */
  L.asamaKablolari = function (a) {
    if (!a.kablolar.length) return '<div class="liste"><div class="ls"><span></span><span class="bos-not">Bu aşamada kablo yok: iş notlardaki maddeler ve kapı ölçümleri.</span><span></span></div></div>';
    var bosta = {};
    L.bostaUclar().forEach(function (x) { if (x.kablo_asama === a.no) bosta[x.kablo] = (bosta[x.kablo] || 0) + 1; });
    var ks = a.kablolar.map(function (x) { return L.kablo[x.kimlik]; }).filter(Boolean).sort(function (p, q) { return p.is_sirasi - q.is_sirasi; });
    return '<div class="liste">' + ks.map(function (k) {
      var dur = k.kart_ek && k.kart_ek.dur && k.kart_ek.dur.length;
      return '<a class="ls" href="' + L.href.kablo(k.kimlik) + '"><span class="kd">' + e(k.kimlik) + '</span><span><span class="ad">' + L.metin(k, "ad", {bagsiz: true}) + '</span><span class="meta"><span>' +
        k.damar_sayisi + " damar</span><span>" + e(k.kesit && k.kesit.awg ? k.kesit.awg + " AWG" : (k.malzeme && k.malzeme.ad) || "") + "</span><span>" + e(k.demet_ad || L.bolgeAd(k.demet) || "") +
        '</span><span>kart ' + k.is_sirasi + "</span>" + (dur ? '<span class="ls-tehlike">DUR: ' + dur + " madde</span>" : "") +
        (bosta[k.kimlik] ? '<span class="ls-uyar">' + bosta[k.kimlik] + " uç boşta kalır</span>" : "") + (L.kararEtiket ? L.kararEtiket(k) : "") +
        '</span></span><span class="dr" data-say="kablo-durum" data-arg="' + e(k.kimlik) + '"></span></a>';
    }).join("") + "</div>";
  };

  function asamaOzet(a) {
    var g = L.kapiAsama[a.no];
    return '<a class="asama-kart" href="' + L.href.asama(a.no) + '"><span class="as-no">' + a.no + '</span><span class="as-ic"><span class="as-ad">' + L.metin(a, "ad", {bagsiz: true}) + "</span>" +
      '<span class="meta"><span>' + L.metin(a, "nerede", {bagsiz: true}) + "</span><span>" + (a.kablo_sayisi ? a.kablo_sayisi + " kablo · " + a.damar_sayisi + " damar" : "kablo yok") + "</span>" +
      (g ? '<span>kapı ' + g.no + (g.enerji_var ? " · <b class=\"enerji-yazi\">enerji var</b>" : "") + ': <span data-say="kapi-durum" data-arg="' + g.no + '"></span></span>' : "") + "</span>" +
      '<span data-say="asama-cubuk" data-arg="' + a.no + '"></span></span></a>';
  }

  L.sayfalar["is-sirasi"] = function () {
    var A = L.M.asamalar, h = [];
    h.push('<div class="sayfa"><h1 class="kb-baslik">İş sırası</h1>');
    h.push('<p class="kb-alt">' + A.length + " aşama, " + L.M.is_sirasi.length + " kablo kartı. Her aşamanın sonunda bir kontrol kapısı var; kapıyı geçmeden sonraki aşamaya geçme.</p>");
    h.push('<div class="ekran-yalniz" data-say="devam"></div>');
    h.push('<div data-say="genel-cubuk"></div><p class="kucuk" data-say="kapi-sayac"></p>');
    h.push('<div class="asama-liste">' + A.map(asamaOzet).join("") + "</div>");
    var sn = A[0] && A[0].sinif_notu;
    if (sn) h.push('<p class="kucuk">Aşamalara bölme ' + e(sn.replace(/^aşama yerleşimi /, "").replace(/\s*\(rehber adım sırasına göre\)/, " (montaj rehberinin adım sırasına göre)")) +
      L.isaret("oneri") + ". Kablo kartlarının içeriği kayıttan. Aşama numaraları bu rehberin iş sırasıdır; montaj rehberinin adımları ayrıdır.</p>");
    h.push("</div>");
    return {baslik: "İş sırası", bolum: "is-sirasi", html: h.join("")};
  };

  /* Montaj rehberine bağ: kod gösterilmez (K1), "adım N" yazılır. */
  function rehberBag(r) {
    return '<a class="rbag" href="../rehber/index.html#' + e(r.no) + '" target="_blank" rel="noopener" title="Montaj rehberinde adım ' + e(r.no) + ' (yeni sekme)">adım ' + e(r.no) + "</a>";
  }

  /* DUR maddeleri: aşama notundaki "DUR:" ile başlayanlar + bu aşamanın kablo kartlarındaki DUR maddeleri. */
  function buyukBas(s) { return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
  function durMetni(s) { return buyukBas(String(s || "").replace(/^DUR:?\s*/, "")); }
  function benzerAnahtar(s) { return L.sade(s).slice(0, 48); }
  /* gorsel#13: aynı uyarı aşama notunda ve kartta farklı sözle geçebilir. Kök (ilk 4 harf) kümesi: ortak kök ≥ 4 ve küçük kümenin
     %40'ı ise aynı madde sayılır; aşama notu, kartın kimliğini anıyorsa eşik 3 kök. */
  function kokler(s) {
    var r = {};
    String(s || "").split(/\s+/).map(L.sade).forEach(function (w) { if (w.length >= 4 && !/^\d+$/.test(w)) r[w.slice(0, 4)] = 1; });
    return r;
  }
  function benzer(k1, k2, esik) {
    var o = 0, n1 = Object.keys(k1).length, n2 = Object.keys(k2).length;
    Object.keys(k1).forEach(function (w) { if (k2[w]) o++; });
    return o >= esik && o >= 0.4 * Math.min(n1, n2);
  }
  function durKutusu(a, notlar, siniflar) {
    var m = [], gor = {};
    notlar.forEach(function (n, i) {
      if (!/^DUR\b/.test(n)) return;
      var t = durMetni(n);
      gor[benzerAnahtar(t)] = 1;
      m.push({metin: t, kok: kokler(t), ham: n, sinif: siniflar[i] || "kayit", kablolar: []});
    });
    /* Kartlardaki DUR: aynı metin bir kez (kabloları maddenin başında); aşama notunda zaten olan oraya katılır. */
    var kartlar = [], dz = {};
    // m1 B7: ucu bu aşamada takılan (önceki aşamada boşta bırakılan) kabloların DUR maddeleri de (ucun takıldığı aşamanın sayfasında görünür)
    var kl = a.kablolar.map(function (x) { return x.kimlik; });
    L.bostaUclar().forEach(function (x) { if (x.takilacagi_asama === a.no && kl.indexOf(x.kablo) < 0) kl.push(x.kablo); });
    kl.forEach(function (kid) {
      var k = L.kablo[kid]; if (!k || !k.kart_ek || !k.kart_ek.dur) return;
      k.kart_ek.dur.forEach(function (d) {
        var t = durMetni(L.gor(d, "metin")), an = benzerAnahtar(t), kk = kokler(t);
        var esN = m.filter(function (y) {
          if (gor[an] && benzerAnahtar(y.metin) === an) return true;
          return benzer(kk, y.kok, new RegExp("\\b" + k.kimlik + "\\b").test(y.ham) ? 3 : 4);
        })[0];
        if (esN) { if (esN.kablolar.indexOf(k.kimlik) < 0) esN.kablolar.push(k.kimlik); return; }
        if (!dz[an]) {
          var esK = kartlar.filter(function (y) { return benzer(kk, y.kok, 5); })[0];
          if (esK) { dz[an] = esK; } else { dz[an] = {metin: t, kok: kk, sinif: d.sinif, kablolar: []}; kartlar.push(dz[an]); }
        }
        if (dz[an].kablolar.indexOf(k.kimlik) < 0) dz[an].kablolar.push(k.kimlik);
      });
    });
    function madde(x, notMu) {
      return "<li>" + (x.kablolar.length ? '<span class="us-k">' + x.kablolar.map(function (kid) { return L.kabloBag(kid); }).join(" ") + "</span> " : "") +
        "<span>" + L.metinS(x.metin) + L.isaretGenel(x.sinif) + "</span></li>";
    }
    if (!m.length && !kartlar.length) return "";
    return '<div class="dur-kutu as-dur"><h3>DUR: önce şunu doğrula</h3>' + (m.length ? '<ul class="uyari-liste">' + m.map(function (x) { return madde(x, true); }).join("") + "</ul>" : "") +
      (kartlar.length ? '<p class="kucuk">Bu aşamanın kablo kartlarında (kartın tepesindeki DUR kutusunda da yazılı):</p><ul class="uyari-liste">' +
        kartlar.map(function (x) { return madde(x, false); }).join("") + "</ul>" : "") +
      (m.some(function (x) { return x.kablolar.length; }) ? '<p class="kucuk">Maddenin başındaki kimlikler: aynı uyarı o kartların DUR kutusunda da var.</p>' : "") + "</div>";
  }
  /* Aşamanın DUR kutusu (kablo tahtasının aşama adımı aynı kutuyu gösterir). */
  /* Kapı enerji rozeti (aşama sayfası ve kablo tahtasının kapı / önce adımı aynı rozet). */
  function kapiEnerjiRozet(g) { return g ? L.rozet(g.enerji_var ? "<b>KAPIDA ENERJİ VAR</b>" : "kapıda enerji yok", g.enerji_var ? "tehlike" : "guvenli") : ""; }
  L.kapiEnerjiRozet = kapiEnerjiRozet;
  L.asamaDurKutusu = function (a) { return durKutusu(a, L.gor(a, "adim_notlari") || [], a.adim_notlari_sinif || []); };
  /* "… aynı: 1) … 2) … 3) …" biçimli notu numaralı listeye böler (aşama 10 tek akış, yürüyüş#5). */
  function sirali(n) {
    var p = String(n).split(/\s(\d)\)\s/);
    if (p.length < 5) return null;
    var li = [];
    for (var i = 1; i + 1 < p.length; i += 2) li.push(p[i + 1]);
    return {giris: p[0].replace(/[:\s]+$/, ""), maddeler: li};
  }
  function notHtml(n, sinif) {
    var s = sirali(n);
    if (!s) return L.metinS(n) + L.isaretGenel(sinif);
    return L.metinS(s.giris) + ":" + L.isaretGenel(sinif) + '<ol class="akis-liste">' + s.maddeler.map(function (x) { return "<li>" + L.metinS(x) + "</li>"; }).join("") + "</ol>";
  }

  /* Aşamanın DUR dışı notları: kablosuz aşamada "Yapılacaklar" (her not işaret kutulu, depo an:N.i), kablolu aşamada not listesi.
     Aşama sayfası ve kablo tahtasının aşama adımı aynı notları gösterir (tek kopya; tahta bu sözü yazmaz).
     kutusuz: kablo tahtası notları işaret kutusuz "Aşama notları" listesi olarak gösterir. Aşama 10 notlarında enerji veren maddeler de var
     (kapı 10'un alt adımları); enerji kapısından önce işaretlenecek bir liste gibi görünmez. Hangi notun kapıdan önce yapılacağı kayıtta ayrık değil. */
  L.asamaNotlari = function (a, kutusuz) {
    var notlar = L.gor(a, "adim_notlari") || [], siniflar = a.adim_notlari_sinif || [];
    if (!notlar.some(function (n) { return !/^DUR\b/.test(n); })) return "";
    var isli = !a.kablolar.length && !kutusuz;
    return '<div class="bolum-baslik">' + (isli ? "Yapılacaklar" : "Aşama notları") + "</div>" +
      (isli ? '<div class="not-liste">' + notlar.map(function (n, i) { return /^DUR\b/.test(n) ? "" : L.onay("an:" + a.no + "." + (i + 1), notHtml(n, siniflar[i])); }).join("") + "</div>" :
        '<ul class="uyari-liste">' + notlar.map(function (n, i) { return /^DUR\b/.test(n) ? "" : "<li>" + notHtml(n, siniflar[i]) + "</li>"; }).join("") + "</ul>");
  };
  /* Aşamanın gövdesi (aşama sayfası ve baskı ortak). */
  L.asamaGovde = function (a, baski) {
    var g = L.kapiAsama[a.no], h = [];
    var notlar = L.gor(a, "adim_notlari") || [];
    h.push('<article class="kart asama-sayfa" data-asama="' + a.no + '"><h1 class="kb-baslik"><span class="kimlik">' + a.no + ".</span>" + L.metin(a, "ad", {bagsiz: true}) + "</h1>");
    h.push('<div data-say="asama-cubuk" data-arg="' + a.no + '"></div>');
    h.push('<p class="as-amac">' + L.metin(a, "amac") + "</p>");
    h.push('<div class="rozetler">' + L.rozet('<span class="ad">nerede</span>' + (a.nerede ? L.metin(a, "nerede", {bagsiz: true}) : "kayıtta yok"), "") +
      (a.rehber_adimlari && a.rehber_adimlari.length ? L.rozet('<span class="ad">montaj rehberi</span><span>' + a.rehber_adimlari.map(rehberBag).join(", ") + "</span>", "rehber-rozet",
        "Montaj rehberinin adımları (yeni sekmede açılır)") : "") +
      kapiEnerjiRozet(g) + "</div>");
    var siniflar = a.adim_notlari_sinif || [];
    h.push(durKutusu(a, notlar, siniflar));

    var tamam = L.bostaUclar().filter(function (x) { return x.takilacagi_asama === a.no; });
    // U12: başlık ve sayaç aynı listeden: uç grubu (kablo ucu) ve damar ucu (sayaçtaki kutu) ayrı sayılır
    if (tamam.length) h.push('<div class="bolum-baslik">Bu aşamada tamamlanacak uçlar (' + ucSayim(tamam) + ")</div>" +
      '<div class="uc-liste-kutu tamamla"><p class="kucuk">Önceki aşamada etiketlenip boşta bırakılan uçlar. Bu aşamada bağla, her damar için kutuyu işaretle (kablo kartındaki kutuyla aynı).</p>' +
      '<p class="sayac-satir">Takılan: <b data-say="tamam-uc" data-arg="' + a.no + '"></b></p><ul class="uc-liste">' +
      tamam.map(function (x) { return ucSatiri(x, true); }).join("") + "</ul></div>");

    // U12: kablosuz aşamada boş "Kablolar sırayla (0)" başlığı basılmaz
    if (a.kablolar && a.kablolar.length) h.push('<div class="bolum-baslik">Kablolar sırayla (' + a.kablolar.length + ")</div>" + L.asamaKablolari(a));

    var bosta = L.bostaUclar().filter(function (x) { return x.kablo_asama === a.no; });
    var kb = L.kuralBul(/bağlanmadan bırakılan/);
    if (bosta.length) h.push('<div class="bolum-baslik">Bu aşamada boşta bırakılacak uçlar (' + ucSayim(bosta) + ")</div>" +
      '<div class="uc-liste-kutu bosta"><p class="kucuk">Bu uçları şimdi bağlama: ucu etiketle, bantla, boşta bırak' +
      (kb ? ' (<a class="atif" href="' + L.href.kural(kb) + '">genel kural ' + kb + "</a>)" : "") + '.</p><ul class="uc-liste">' +
      bosta.map(function (x) { return ucSatiri(x, false); }).join("") + "</ul></div>");

    if (L.kapiEnerjiKutusu) h.push(L.kapiEnerjiKutusu(g, {sabit: baski}));   // K4: enerji veren notlardan önce enerji kapısı (66-kapi.js; m1 A1)
    h.push(L.asamaNotlari(a));
    if (a.sira_gerekcesi) h.push("<details><summary>Neden bu sırada?</summary><p>" + L.metin(a, "sira_gerekcesi") + "</p></details>");
    h.push(L.kaynakDetay([a.gorunen_kaynak || []]));
    h.push('<p class="ekran-yalniz kart-alt"><a class="btn ince" href="#yazdir/asama/' + a.no + '">Bu aşamayı kartlarıyla yazdır (A4)</a></p>');
    h.push("</article>");
    return h.join("");
  };

  L.sayfalar.asama = function (arg) {
    var a = L.asama[arg]; if (!a) return L.sayfalar.bulunamadi(arg, "asama");
    var g = L.kapiAsama[a.no], onc = L.asama[a.no - 1], snr = L.asama[a.no + 1], h = [];
    h.push('<div class="sayfa alt-cubuklu"><div class="ust-yol"><a href="#is-sirasi">İş sırası</a><span>›</span><span>Aşama ' + a.no + " / " + L.M.asamalar.length + "</span></div>");
    h.push('<div data-say="kapi-serit" data-arg="' + a.no + '"></div>');
    h.push(L.asamaGovde(a));
    if (g) h.push('<div class="bolum-baslik">Aşama sonu: kontrol kapısı</div>' + L.kapiKart(g, {asamada: true}));
    h.push("</div>");
    /* R9: ◀ önceki aşamanın kapısı (aşama arası kapıdan geçer), ▶ bu aşamanın kapısı. */
    var gOnc = onc && L.kapiAsama[onc.no];
    var alt = L.altCubuk(gOnc ? {href: L.href.kapi(gOnc.no), metin: "Kapı " + gOnc.no, baslik: L.temiz(L.gor(gOnc, "ad"))} :
        onc && {href: L.href.asama(onc.no), metin: "Aşama " + onc.no, baslik: L.temiz(L.gor(onc, "ad"))},
      '<a class="orta" href="#is-sirasi" title="Bütün aşamalar">Aşama ' + a.no + "/" + L.M.asamalar.length + ' <span class="orta-ek">· iş sırası</span></a>',
      g ? {href: L.href.kapi(g.no), metin: "Kapı " + g.no, baslik: "Aşama sonu: " + L.temiz(L.gor(g, "ad"))} :
        snr && {href: L.href.asama(snr.no), metin: "Aşama " + snr.no, baslik: L.temiz(L.gor(snr, "ad"))});
    return {baslik: "Aşama " + a.no, bolum: "is-sirasi", html: h.join(""), altCubuk: alt};
  };
})();
