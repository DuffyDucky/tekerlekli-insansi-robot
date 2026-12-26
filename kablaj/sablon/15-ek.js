/* 15-ek.js: bölüm sayfalarının ortak yardımcıları (kaynak ayırma, ilerleme çubuğu, kaldığın yer, kapı durumu,
   klavye okları, baskı öncesi açılan ayrıntılar). Yalnız tanım yapar. Belge: MIMARI.md */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Metindeki "(dosya/yolu.py:12-14; başka.md)" kaynak parantezlerini küçük gri yazıya ayırır.
     Kablocu için asıl cümle öne çıkar; kaynak yine okunur. */
  var KAYNAK_RE = /\s*\(([^()]*?[\w-]+\.(?:py|md|json|csv)(?:[#:][^()]*?)?(?:;[^()]*?)?)\)/g;
  /* Kaynak metindeki alan adlarını okunur sözcüğe çevirir (anlam değişmez). */
  var SADE = [[/tahmini 'boy_tahmin' değerini/g, "tahmin boyunu"], [/'boy_tahmin'/g, "tahmin boy"], [/damar_renk_onerisi kuralı \((\d)\)/g, "22 AWG renk önerisinin $1. kuralı"],
    [/\bdamar_renk_onerisi\b/g, "22 AWG renk önerisi"], [/Sağ\/sol K65:/g, "Sağ / sol:"], [/\(lehim_makaronu_uc\)/g, ""],
    /* iç çalışma adları: anlam aynı, kablocuya tanıdık sözcük */
    [/orkestratör kararı/g, "proje kararı"], [/orkestratöre/g, "proje sorumlusuna"], [/orkestratör/g, "proje sorumlusu"],
    [/ \(uç türü [\w-]+\)/g, ""], [/, dördüncü bakış §[\d-]+/g, ""], [/P10\.7b'de ölçülecek/g, "yerinde ölçülecek"]];
  L.sadele = function (metin) {
    var s = String(metin == null ? "" : metin);
    SADE.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return s;
  };
  L.kaynakli = function (metin) {
    var s = L.sadele(metin), out = "", son = 0, m;
    KAYNAK_RE.lastIndex = 0;
    while ((m = KAYNAK_RE.exec(s))) {
      out += e(s.slice(son, m.index)) + ' <small class="kref">' + e(m[1]) + "</small>";
      son = m.index + m[0].length;
    }
    return out + e(s.slice(son));
  };
  /* "(1) … (2) …" biçimli uzun paragrafı maddelere böler; bölünmezse tek madde döner. */
  L.maddele = function (metin) {
    var s = String(metin || ""), p = s.split(/\s*\((\d{1,2})\)\s+/);
    if (p.length < 4) return {giris: s, maddeler: []};
    var m = [];
    for (var i = 1; i + 1 < p.length; i += 2) m.push(p[i + 1]);
    return {giris: p[0].replace(/[:\s]+$/, ""), maddeler: m};
  };

  /* İlerleme çubuğu (renk yanında sayı yazılı). */
  L.cubukHtml = function (n, t, etiket) {
    var y = t ? Math.round(100 * n / t) : 0;
    return '<div class="ilerleme"><span class="cubuk genis"><i style="width:' + y + '%"></i></span><span class="ilr-yazi">' +
      (etiket ? e(etiket) + " " : "") + "<b>" + n + "/" + t + "</b>" + (t ? " · %" + y : "") + "</span></div>";
  };
  L.sayaclar["asama-cubuk"] = function (no) {
    var a = L.asama[no]; if (!a) return "";
    var ids = a.kablolar.map(function (x) { return x.kimlik; });
    if (!ids.length) {
      var g = L.kapiAsama[a.no];
      return g ? L.cubukHtml(L.depo.al("kapi:" + g.no) ? 1 : 0, 1, "kapı") : "";
    }
    return L.cubukHtml(L.ilerleme.bittiSayisi(ids), ids.length, "kablo bitti");
  };
  L.sayaclar["genel-cubuk"] = function () {
    return L.cubukHtml(L.ilerleme.bittiSayisi(), L.M.kablolar.length, "kablo bitti");
  };
  L.sayaclar["kapi-durum"] = function (no) {
    var g = L.kapi[no]; if (!g) return "";
    if (L.depo.al("kapi:" + no)) return '<span class="ok">geçti</span>';
    var n = g.olcumler.filter(function (o) { return L.depo.al("kv:" + o.id); }).length;
    return n ? n + "/" + g.olcumler.length + " ölçüm" : '<span class="kucuk">işaretlenmedi</span>';
  };
  L.sayaclar["kapi-sayac"] = function () {
    var n = L.M.kapilar.filter(function (g) { return L.depo.al("kapi:" + g.no); }).length;
    return n + " / " + L.M.kapilar.length + " kapı geçti";
  };

  /* Kaldığın yer: iş sırasında bitti işaretlenmemiş ilk kablo (hepsi bittiyse null). */
  L.devamKablo = function () {
    for (var i = 0; i < L.M.is_sirasi.length; i++) {
      if (!L.ilerleme.kabloBitti(L.M.is_sirasi[i])) return L.kablo[L.M.is_sirasi[i]];
    }
    return null;
  };
  L.sayaclar["devam"] = function () {
    var k = L.devamKablo(), n = L.ilerleme.bittiSayisi(), t = L.M.kablolar.length;
    if (!k) return '<div class="devam bitti"><b>Bütün kablolar bitti işaretli (' + t + "/" + t + ').</b> Son kapıya bak: <a href="' +
      L.href.kapi(L.M.kapilar[L.M.kapilar.length - 1].no) + '">' + e(L.M.kapilar[L.M.kapilar.length - 1].ad) + "</a></div>";
    var ilk = n === 0;
    return '<a class="devam" href="' + L.href.kablo(k.kimlik) + '"><span class="devam-ust">' + (ilk ? "İlk karttan başla" : "Kaldığın yerden devam et") +
      '</span><span class="devam-kart"><span class="kod">' + e(k.kimlik) + "</span> " + e(L.temiz(L.gor(k, "ad"))) + '</span><span class="devam-alt">Aşama ' + k.asama.no + " · iş sırası " +
      k.is_sirasi + " / " + t + (ilk ? "" : " · " + n + " kablo bitti") + "</span></a>";
  };

  /* Kapısı işaretlenmemiş önceki aşamalar (kablo kartı ve aşama sayfası şeridi). Bağ işaretsiz kapıların sonuncusuna gider; ama sonuncusu
     ilk enerji kapısı ya da sonrasıysa (robotta enerjili kapılar) işaretsiz İLK kapıya: kişi kaynaksız ölçümleri ve tezgâh kaynağını
     atlayıp aküden ölçüme gönderilmez (K4; kol-duzelt-2 Ö1). İlk enerji kapısı model.tahta.ilk_enerji'den. */
  L.kapiSeridi = function (asamaNo) {
    var eksik = L.M.kapilar.filter(function (g) { return g.asama_no < asamaNo && !L.depo.al("kapi:" + g.no); });
    if (!eksik.length) return "";
    var ie = L.M.tahta && L.M.tahta.ilk_enerji, g = eksik[eksik.length - 1];
    if (ie && g.no >= ie.kapi_no) g = eksik[0];
    // sırası gelen kapı robotta enerjili (ilk enerji kapısı ya da sonrası) ve enerji kapısı eksik: kapıya bağ yok, onaylı durağa / ilk eksik uca (K4; m1 A1)
    var d = ie && g.no >= ie.kapi_no && L.tahtaKapiDurumu ? L.tahtaKapiDurumu(g.no) : null;
    if (d && !d.tamam) return L.kart.enerjiSerit(d, L.tahtaEnerjiHedef(d), g, eksik.length);
    return '<div class="kapi-serit">Önceki kontrol kapısı işaretlenmedi: <a href="' + L.href.kapi(g.no) + '">' + e(g.ad) + "</a>" +
      (eksik.length > 1 ? " (işaretsiz toplam " + eksik.length + " kapı)" : "") + ". Kilit yok; ama önce o ölçümleri yap.</div>";
  };

  /* Montaj rehberine bağ: ../rehber/index.html#<adım no> (aynı Robot klasöründe; yeni sekmede). */
  L.rehberBag = function (r) {
    return '<a class="rbag" href="../rehber/index.html#' + e(r.no) + '" target="_blank" rel="noopener" title="Montaj rehberinde adım ' + e(r.no) +
      ' (yeni sekme)">' + e(r.kod) + "</a>";
  };

  /* Renk kutusu: ad + hex (renk tek başına bilgi taşımaz). */
  L.renkKutu = function (ad, hex, ince) {
    return '<span class="tel-renk' + (ince ? " ince" : "") + '"><i class="sw" style="background:' + e(hex || "#9e9e9e") + '"></i>' + e(ad) + "</span>";
  };
  L.PABUC_HEX = {"sarı": "#f2c200", "mavi": "#1f6fd1", "kırmızı": "#d0312d"};

  /* Klavye: alt çubuktaki [data-ok=onceki|sonraki] bağlarını ← / → izler (yazı alanında değilken). */
  document.addEventListener("keydown", function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    var t = ev.target, tag = t && t.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (t && t.isContentEditable)) return;
    var a = document.querySelector('#alt-cubuk:not([hidden]) [data-ok="' + (ev.key === "ArrowLeft" ? "onceki" : "sonraki") + '"]');
    if (a && a.getAttribute("href")) { ev.preventDefault(); location.hash = a.getAttribute("href"); }
  });

  /* Baskıdan önce kapalı ayrıntılar açılır, sonra eski haline döner (tarayıcının kendi Yazdır'ı da tam basar). */
  var acilan = [];
  window.addEventListener("beforeprint", function () {
    acilan = [];
    document.querySelectorAll("#uygulama details:not([open])").forEach(function (d) { d.setAttribute("open", ""); acilan.push(d); });
  });
  window.addEventListener("afterprint", function () {
    acilan.forEach(function (d) { d.removeAttribute("open"); }); acilan = [];
  });

  /* Alt çubuk: ◀ önceki · orta · sonraki ▶ (klavye okları data-ok ile). */
  L.altCubuk = function (onceki, orta, sonraki) {
    function dugme(x, yon) {
      if (!x) return '<span class="btn" aria-disabled="true">' + (yon === "onceki" ? "◀" : "▶") + "</span>";
      return '<a class="btn' + (yon === "sonraki" ? " ana" : "") + '" data-ok="' + yon + '" href="' + x.href + '" title="' + e(x.baslik || "") +
        (yon === "onceki" ? " (← tuşu)" : " (→ tuşu)") + '">' + (yon === "onceki" ? "◀ " + e(x.metin) : e(x.metin) + " ▶") + "</a>";
    }
    return '<div class="alt-cubuk-ic">' + dugme(onceki, "onceki") + orta + dugme(sonraki, "sonraki") + "</div>";
  };
})();
