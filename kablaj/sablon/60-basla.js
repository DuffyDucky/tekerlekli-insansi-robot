/* 60-basla.js: Başla (#basla, açılış sayfası). Şartname §3.1; düzeltme turu K10, K14.
   Üstte bir dakikalık özet (ne yapacaksın, nereden başla, neye dikkat), "ne basılır" kutusu (L.yazdirMenu(true)), sonra güvenlik ve 20 genel kural (her biri #basla/kural-N adresiyle
   açılır), başvuru bölümleri: işaretler, sözlük, örnek kart, sağ / sol, iki renk kuralı, uç türleri, aletler.
   #basla/<id>: o bölüme kayar (kapalıysa açar), ör. #basla/kural-7, #basla/sozluk. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Örnek kart: gerçek kablo kartının HTML'i üretilir, girdileri kilitlenir, bölümlerine numaralı etiket eklenir.
     Seçiciler kart sırasıyla (30-kablo.js): bulunmayan bölüm atlanır. */
  var ORNEK = [
    [".kb-bas", "Başlık: kablo kimliği ve adı. Bütün işler bitince sağdaki “bitti” kutusunu işaretle. DUR maddesi açıksa (uçtaki DUR dahil) ya da uç, süreklilik, KONTROL kutusu boşsa rehber önce sorar; yine de işaretleyebilirsin."],
    [".kb-ozet", "Özet: bu kablo ne işe yarar, iki ucu nereye gider. Tek bakışta okunur."],
    [".dur-kutu", "DUR: bu kabloda işe başlamadan önce doğrulanacak madde. Tutmazsa kesme, bağlama, proje sorumlusuna sor."],
    [".rozetler", "Rozetler: kesit (AWG ve mm²), tel türü, makaron rengi, koruyan sigorta, acil stopta kesilir mi, aşama, demet."],
    [".kb-kes", "KES: CAD boyu varsa onu kes. “tahmin ≈” yazıyorsa kesmeden önce yerinde iple ölç ve ölçtüğünü yaz."],
    [".cizim-kutu", "Bağlantı çizimi: solda A ucunun parçası, sağda B ucunun parçası. Çizgi rengi tel rengidir, kalınlık kesittir; uçtaki renkli bant makarondur. Kablonun yolu çizilmez."],
    [".damarlar", "Damar blokları: telefonda asıl bunu oku. Damar etiketi (G12.1), tel rengi ve tek cümlelik özet."],
    [".damar .uc", "Uç: parça adı, büyük yazı kart üstündeki yazı (ya da bara saplaması), altında nasıl takılacağı. Takınca kutuyu işaretle. “Şimdi takma” yazıyorsa o ucu yazan aşamaya kadar boşta bırak."],
    [".sari-kutu", "ÖNCE BAK: takmadan önce bakılacaklar. Bulduğun cevabı yaz."],
    [".kb-kontrol", "KONTROL: her damarda iki uç arası süreklilik (bip), artı ile eksi arasında bip yok, çekme testi. Hazır kablolarda gözle bakılır."],
    [".kb-nerede", "Robotta nerede: önden bakınca bölge, iki ucun yeri cümleyle. Taban parçaları üstten kat planında."],
    [".kb-yuzler", "Parça yüzleri: bu kablonun değdiği uçlar renkli. Dokununca parça sayfası açılır."],
    [".kb-ayrinti", "Ayrıntı: montaj rehberi adımı, notlar, proje kaydı. Kapalı gelir; iş için gerekmez."]
  ];
  /* Rehberin kendi ekran terimleri (sözlükte olmayanlar). */
  var REHBER_TERIM = [
    ["A ucu, B ucu", "Kablonun iki tarafı. Kartta A solda, B sağda çizilir. Kartta “şimdi takma” yoksa hangisinden başladığın fark etmez; “şimdi takma” yazan uç, yazan aşamada takılır."],
    ["İNCE KABLO, BÜYÜK SİGORTA", "Kart rozeti: koruyan sigorta kablonun taşıyabileceğinden büyük. Kayıtlı istisnadır; şartı kartın ÖNCE BAK kutusunda yazar (tezgâh kısa devre denemesi, sıcaklık bakışı)."],
    ["ACİL STOPTA KESİLİR", "Kart rozeti: mantara basınca bu kablonun gerilimi kesilir (anahtarlı baradan beslenir)."],
    ["karar bekliyor", "Proje sorumlusunun henüz karar vermediği damar ya da uç. Kırmızı “bağlama” yazar: karar gelene kadar o damarı bağlama. Liste Açık sorular sayfasında."],
    ["kontrol kapısı “geçti”", "Kapıdaki bütün ölçümleri yapıp okuduğun değeri yazdıktan sonra işaretlenir. Okunan alanı boşsa rehber önce sorar."],
    ["AWG", "Tel kalınlığı. Sayı küçüldükçe tel kalınlaşır: bu robotta 12 AWG en kalın, 22 AWG en ince."],
    ["kart yazısı", "Kart üstünde ucun yanına basılı ad (B+, GND, D23, OUT+). Çizimdeki yerden önce buna bak."],
    ["teyit", "Takmadan önce yerinde bakılacak madde. Bulduğun cevabı kutuya yaz."],
    ["tahmin boy (≈)", "CAD yolu olmayan kablonun hesaplanmış boyu. Kesme ölçüsü değildir; önce yerinde ölç."]
  ];
  /* Sözlük: yalnız model L.M.sozluk (kaynak sira.json "sozluk"); gömülü yedek kopya kaldırıldı (R2: tek kaynak). */

  function ornekKablo() {
    if (L.kablo.G12) return L.kablo.G12;
    for (var i = 0; i < L.M.kablolar.length; i++) {
      var k = L.M.kablolar[i];
      if (k.damarlar.some(function (d) { return d.uclar.a.bara || d.uclar.b.bara; })) return k;
    }
    return L.M.kablolar[0];
  }
  function ornekKart() {
    var k = ornekKablo(), s = L.sayfalar.kablo(k.kimlik);
    var kap = document.createElement("div");
    kap.innerHTML = s.html;
    var art = kap.querySelector("article") || kap;
    art.querySelectorAll("[data-depo]").forEach(function (el) { el.removeAttribute("data-depo"); el.disabled = true; el.checked = false; el.value = ""; });
    art.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
    // Örnekte id'ler silindi: sayfa içi "Tarif N ↑" bağı boşa gider, düz yazıya çevrilir.
    art.querySelectorAll("a[data-kaydir]").forEach(function (a) {
      var s = document.createElement("span"); s.className = a.className; s.textContent = a.textContent; a.parentNode.replaceChild(s, a);
    });
    art.querySelectorAll(".kart-alt,[data-say]").forEach(function (el) { el.parentNode.removeChild(el); });
    var aciklama = [];
    ORNEK.forEach(function (o) {
      var el = art.querySelector(o[0]); if (!el) return;
      var no = aciklama.length + 1;
      var once = el.previousElementSibling && el.previousElementSibling.classList.contains("bolum-baslik") ? el.previousElementSibling : el;
      var etk = document.createElement("div");
      etk.className = "ornek-etk"; etk.innerHTML = "<b>" + no + "</b><span>" + e(o[1]) + "</span>";
      once.parentNode.insertBefore(etk, once);
      aciklama.push(o[1]);
    });
    art.classList.add("ornek-kart");
    return {kablo: k, html: art.outerHTML, aciklama: aciklama};
  }

  /* Sağ / sol (R1): üstten bakış şeması. Robotun önü aşağıda, önden bakan kişi önünde; onun solu = rehberde "sol".
     Ölçü şematik; yalnız yön anlatır. */
  function ustBakisSvg() {
    return '<svg class="ustten" viewBox="0 0 320 310" role="img" aria-label="Üstten bakış: robotun önünde duran kişinin solu rehberde sol, sağı rehberde sağ">' +
      '<text class="us-ince" x="160" y="16" text-anchor="middle">üstten bakış</text>' +
      '<text class="us-ince" x="160" y="34" text-anchor="middle">robotun arkası</text>' +
      '<rect class="us-govde" x="96" y="44" width="128" height="104" rx="18"/>' +
      '<rect class="us-kol" x="70" y="70" width="24" height="52" rx="8"/>' +
      '<rect class="us-kol" x="226" y="70" width="24" height="52" rx="8"/>' +
      '<circle class="us-bas" cx="160" cy="96" r="24"/>' +
      '<path class="us-on" d="M96 148 H224"/>' +
      '<text class="us-yazi on" x="160" y="174" text-anchor="middle">ÖN</text>' +
      '<path class="us-ok" d="M160 236 V190"/><path class="us-ok" d="M150 202 L160 190 L170 202"/>' +
      '<circle class="us-kisi" cx="160" cy="252" r="11"/><path class="us-kisi" d="M136 282 Q160 258 184 282"/>' +
      '<text class="us-ince" x="160" y="298" text-anchor="middle">önden bakan kişi (sen)</text>' +
      '<text class="us-yazi" x="40" y="104" text-anchor="middle">SOL</text>' +
      '<text class="us-yazi" x="280" y="104" text-anchor="middle">SAĞ</text>' +
      '<text class="us-ince" x="40" y="142" text-anchor="middle">senin solun</text>' +
      '<text class="us-ince" x="280" y="142" text-anchor="middle">senin sağın</text></svg>';
  }
  function sagSolKart(k7) {
    var S = L.M.sag_sol || {};
    return '<div class="kart sagsol-on" id="sag-sol"><h2>Sağ ve sol: önden bakana göre</h2><div class="sagsol-kutu">' + ustBakisSvg() +
      "<div><p><b>" + L.metinS(S.tanim || "Sağ / sol, robota önden bakan kişinin sağı / soludur.") + "</b>" + L.isaret(S.sinif) + "</p>" +
      "<p>Robotun karşısına geç, yüzüne bak: senin solundaki kol, motor ve servo rehberde “sol”dur. Robotun kendi sağ kolu önden bakınca senin solundadır; rehberde ona “sol” denir.</p>" +
      (S.baglama_kurali ? "<p><b>" + L.metinS(S.baglama_kurali) + "</b></p>" : "") +
      '<p class="kucuk">' + (k7 ? '<a class="atif" href="' + L.href.kural(k7) + '">Genel kural ' + k7 + "</a>. " : "") +
      "Parça sayfalarında yer “önden bakınca …” diye yazar.</p></div></div></div>";
  }

  /* Fiş pin şemaları (R10, yürüyüş#9): içerik ajanının pin tarifinden; sıra şemasıdır, fişin görünüşü değil.
     micro B'de hangi ucun 1 olduğu çizimde iddia edilmez (tarif: süreklilikle bul). */
  function pinSira(pinler, not) {
    var w = 300, n = pinler.length, kw = Math.min(56, (w - 20) / n - 6), x0 = (w - n * (kw + 6) + 6) / 2;
    return '<svg class="pin-svg" viewBox="0 0 ' + w + ' 96" role="img" aria-label="' + e(pinler.map(function (p) { return p[0] + " " + p[1]; }).join(", ")) + '">' +
      pinler.map(function (p, i) {
        var x = x0 + i * (kw + 6), cls = p[2] || "";
        return '<rect class="pin-kutu ' + cls + '" x="' + x + '" y="8" width="' + kw + '" height="40" rx="5"/>' +
          '<text class="pin-no" x="' + (x + kw / 2) + '" y="34" text-anchor="middle">' + e(p[0]) + "</text>" +
          '<text class="pin-ad" x="' + (x + kw / 2) + '" y="68" text-anchor="middle">' + e(p[1]) + "</text>";
      }).join("") + '<text class="pin-not" x="' + w / 2 + '" y="90" text-anchor="middle">' + e(not) + "</text></svg>";
  }
  function trsSvg() {
    return '<svg class="pin-svg" viewBox="0 0 300 110" role="img" aria-label="3,5 mm fiş yandan: uç sol kanal, halka sağ kanal, gövde GND">' +
      '<rect class="pin-govde" x="8" y="30" width="70" height="30" rx="6"/>' +
      '<rect class="pin-kutu gnd" x="78" y="36" width="96" height="18"/>' +
      '<rect class="pin-yal" x="174" y="36" width="8" height="18"/>' +
      '<rect class="pin-kutu sinyal" x="182" y="36" width="44" height="18"/>' +
      '<rect class="pin-yal" x="226" y="36" width="8" height="18"/>' +
      '<path class="pin-kutu sinyal2" d="M234 36 H262 Q284 45 262 54 H234 Z"/>' +
      '<text class="pin-ad" x="126" y="80" text-anchor="middle">gövde = GND</text>' +
      '<text class="pin-ad" x="204" y="24" text-anchor="middle">halka = sağ</text>' +
      '<text class="pin-ad" x="262" y="80" text-anchor="middle">uç = sol</text>' +
      '<text class="pin-not" x="150" y="104" text-anchor="middle">sol / sağ ses kanalının adı; robotun sağı / solu değil</text></svg>';
  }
  /* Pin tarifinin Başla'daki adresi: #basla/pin-micro-b, #basla/pin-usb-a, #basla/pin-usb-c, #basla/pin-3-5-mm (kart ve kapılar bağlar). */
  L.pinId = function (ad) {
    var s = String(ad);
    if (/micro/i.test(s)) return "pin-micro-b";
    if (/USB-A/i.test(s)) return "pin-usb-a";
    if (/USB-C/i.test(s)) return "pin-usb-c";
    if (/3,5 mm/.test(s)) return "pin-3-5-mm";
    return "pin-duzeni";
  };
  /* "K04, U04, U05; kapı 8" → ilgili pin tarifleri; kart ve kapı sayfası bağ kurar. */
  L.pinTarifleri = function (kablo, kapiNo) {
    return ((L.M.basvuru || {}).pin_tarifleri || []).filter(function (p) {
      var n = String(p.nerede || "");
      if (kablo && new RegExp("\\b" + kablo + "\\b").test(n)) return true;
      if (kapiNo != null) { var m = /kapı\s+([\d,\s]+(?:ve\s+\d+)?)/.exec(n); if (m && m[1].match(/\d+/g).indexOf(String(kapiNo)) >= 0) return true; }
      return false;
    });
  };
  L.pinBaglari = function (kablo, kapiNo) {
    var P = L.pinTarifleri(kablo, kapiNo);
    // U12: bağ düğmeleri baskıda basılmaz, satır da basılmaz (önce arkası boş "Fiş pin şeması:" basılıyordu)
    return P.length ? '<p class="pin-bag ekran-yalniz">Fiş pin şeması: ' + P.map(function (p) {
      return '<a class="btn ince" href="#basla/' + L.pinId(p.ad) + '">' + e(p.ad.replace(/\s*\(.*?\)/, "").replace(/, \d pin$/, "")) + "</a>";
    }).join(" ") + "</p>" : "";
  };
  function pinCizim(ad) {
    if (/micro/i.test(ad)) return pinSira([["1", "VBUS", "arti"], ["2", "D−"], ["3", "D+"], ["4", "ID"], ["5", "GND", "gnd"]],
      "uç pinler VBUS ve GND (hangisi: süreklilikle bul)");
    if (/USB-A/i.test(ad)) return pinSira([["1", "VBUS", "arti"], ["2", "D−"], ["3", "D+"], ["4", "GND", "gnd"]], "sıra şeması: dıştaki iki pin güç, ortadakiler veri");
    if (/3,5 mm/.test(ad)) return trsSvg();
    return "";
  }

  function ikiRenk() {
    var rk = L.M.renk_kurali, mk = L.M.hazirlik.makaron, tr = rk.tel_renkleri || {};
    var tel = '<div class="renk-sutun"><h3>1. Tel rengi = kutup</h3><ul class="renk-liste">' +
      "<li>" + L.renkKutu("kırmızı", tr["kırmızı"]) + " <b>+</b> (artı besleme)</li>" +
      "<li>" + L.renkKutu("siyah", tr["siyah"]) + " <b>−</b> / GND</li>" +
      '<li><span class="renk-cift">' + L.renkKutu("sarı", tr["sarı"]) + '<span class="ayrac">ya da</span>' + L.renkKutu("mavi", tr["mavi"]) +
      "</span> 22 AWG sinyal damarları, sırayla" + L.isaret("oneri") + "</li></ul>" +
      '<p class="kucuk">' + L.metinS(rk.not_22awg || "") + " Damar etiketi (ör. <span class=\"kod\">X01.3</span>) her zaman esastır; renk ikincil.</p></div>";
    var mak = '<div class="renk-sutun"><h3>2. Uçtaki makaron = devre sınıfı</h3><p class="kucuk">Her kablonun iki ucunda ≈ 2 cm renkli makaron.</p><ul class="renk-liste">' +
      (mk.siniflar || []).map(function (s) {
        return "<li>" + '<i class="sw serit-sw" style="background:' + e(s.cizim) + '"></i> <b>' + e(s.ad) + "</b>: " + e(s.devre) +
          (s.sette_var === false ? ' <span class="isr oneri" title="Satın alınan makaron setinde bu renk yok">sette yok</span>' : "") + "</li>";
      }).join("") + "</ul>" +
      (mk.eksik_renk_onerisi ? '<p class="kucuk">' + L.metinS(mk.eksik_renk_onerisi).replace(/^(Sette olmayan makaron renkleri)/, "<b>$1</b>") + L.isaret("oneri") + "</p>" : "") + "</div>";
    return '<div class="iki-sutun">' + tel + mak + "</div>";
  }

  function ucSozluk() {
    var T = L.M.uc_turleri;
    return '<div class="sozluk">' + Object.keys(T).map(function (k) {
      var t = T[k], kullanilmaz = !t.uc_sayisi, nasil = L.gor(t, "nasil") || [], kisa = L.gor(t, "kisa"), malz = L.gor(t, "malzeme");
      return '<div class="soz' + (kullanilmaz ? " soluk" : "") + '"><div class="soz-bas">' + L.ucSimge(k, 34) + "<div><b>" + e(L.KISA_TUR[k] || kisa) + "</b>" +
        '<div class="kucuk">' + L.metinS(kisa, {bagsiz: true}) + " · " + (kullanilmaz ? "bu robotta kullanılmıyor" : t.uc_sayisi + " uç") + "</div></div></div>" +
        (nasil.length ? '<ol class="soz-nasil">' + nasil.map(function (n) { return "<li>" + L.metinS(n) + "</li>"; }).join("") + "</ol>" : "") +
        (malz && malz !== "YOK" ? '<p class="kucuk"><b>Malzeme:</b> ' + L.metinS(malz) + "</p>" : "") + "</div>";
    }).join("") + "</div>";
  }

  /* Başvuru blokları (ikinci düzeltme turu, İÇERİK): model.basvuru sira.json'dan gelir; yoksa eski türetme kullanılır. */
  function B() { return L.M.basvuru || {}; }
  /* Telefon kutusuna sayfa ajanının eki (gorsel#4): saklamanın çalıştığını dene; montaj rehberi bağları ayrı dosyadadır. */
  var TELEFON_EK = [
    {metin: "İşe başlamadan telefonda dene: bir kartta bir kutuyu işaretle, tarayıcıyı kapat, dosyayı yeniden aç. İşaret duruyorsa saklama çalışıyor; durmuyorsa bilgisayarda çalış.", sinif: "oneri"},
    {metin: "Kartlardaki montaj rehberi adım bağları ayrı bir dosyayı açar. Yalnız bu dosyayı taşırsan o bağlar telefonda açılmaz; kablolama için gerekmez.", sinif: "oneri"}
  ];
  function maddeListe(L2, cls) {
    return '<ul class="' + cls + '">' + L2.map(function (x) { return "<li>" + L.metinS(x.metin) + L.isaret(x.sinif) + "</li>"; }).join("") + "</ul>";
  }
  function kendiniKoru() {
    var K = B().kendini_koru || [];
    return K.length ? '<div class="kart" id="kendini-koru"><h2>Kendini koru</h2>' + maddeListe(K, "bd-dikkat") + "</div>" : "";
  }
  function pinDuzeni() {
    var P = B().pin_tarifleri || [];
    return '<dl class="sozcukler pin-liste">' + P.map(function (p) {
      return '<div id="' + L.pinId(p.ad) + '"><dt>' + e(p.ad) + L.isaret(p.sinif) + "</dt><dd>" + pinCizim(p.ad) + p.satirlar.map(function (s) { return L.metinS(s); }).join("<br>") +
        (p.nerede ? '<br><span class="kucuk">Gerektiği yer: ' + L.metinS(p.nerede) + "</span>" : "") + "</dd></div>";
    }).join("") + "</dl>";
  }
  function aletler() {
    var A = B().aletler || [];
    if (A.length) {
      return '<ul class="alet-liste">' + A.map(function (a) {
        return "<li><b>" + e(a.ad) + ":</b> " + L.metinS(a.ne_icin) + L.isaret(a.sinif) + "</li>";
      }).join("") + "</ul>" + (B().aletler_notu ? '<p class="kucuk">' + L.metinS(B().aletler_notu) + "</p>" : "");
    }
    var T = L.M.uc_turleri, satir = [];
    Object.keys(T).forEach(function (k) {
      var t = T[k], malz = L.gor(t, "malzeme");
      if (t.uc_sayisi && malz && malz !== "YOK") satir.push("<li><b>" + e(L.KISA_TUR[k] || L.gor(t, "kisa")) + ":</b> " + L.metinS(malz) + "</li>");
    });
    var kv = L.kuralBul(/kırmızı ucun V soketinde/);
    satir.push("<li><b>Ölçüm:</b> multimetre (süreklilik bip, gerilim, direnç). Gerilim ölçmeden önce kırmızı uç V soketinde olmalı" +
      (kv ? ' (<a class="atif" href="' + L.href.kural(kv) + '">genel kural ' + kv + "</a>)" : "") + ".</li>");
    var a1 = L.asama[L.M.hazirlik.tezgah_asamasi || 1];
    if (a1 && a1.nerede) satir.push("<li><b>Tezgâh:</b> " + L.metin(a1, "nerede", {bagsiz: true}) + ' (<a class="atif" href="' + L.href.asama(a1.no) + '">aşama ' + a1.no + "</a>).</li>");
    satir.push("<li><b>Boy ölçmek:</b> ip ya da artık tel" + L.isaret("oneri") + ".</li>");
    var em = L.M.hazirlik.etiket_malzemesi;
    if (em) satir.push("<li><b>Etiket:</b> " + L.metin(em, "metin") + L.isaret(em.sinif) + "</li>");
    return '<ul class="alet-liste">' + satir.join("") + '</ul><p class="kucuk">Ayrı bir alet listesi kayıtta yok; bu liste uç türlerinin malzeme satırlarından ve genel kurallardan derlendi.</p>';
  }

  /* Genel kural maddesi: görünür numara, id="kural-N" (atıflar buraya gelir), varsa öneri satırı damgasıyla. */
  function kuralMadde(k, buyuk) {
    return '<li class="kural' + (buyuk ? " kritik" : "") + '" id="kural-' + k.no + '"><span class="kural-no" aria-label="kural ' + k.no + '">' + k.no + "</span>" +
      '<div class="kural-ic"><p>' + L.metin(k, "kural") + "</p>" +
      (k.oneri ? '<p class="kural-oneri">' + L.metinS(k.oneri) + L.isaret(k.oneri_sinif || "oneri") + "</p>" : "") + "</div></li>";
  }

  function sozlukHtml() {
    var S = (L.M.sozluk || []).slice();
    var terim = S.map(function (t) { return {terim: t.terim, tanim: t.tanim, sinif: t.sinif}; })
      .concat(REHBER_TERIM.map(function (t) { return {terim: t[0], tanim: t[1], sinif: "kayit"}; }));
    terim.sort(function (a, b) { return a.terim.localeCompare(b.terim, "tr", {sensitivity: "base"}); });
    var ts = L.M.gosterim && L.M.gosterim.terim_satiri;
    return (ts ? '<p class="soz-terim-satiri"><b>' + L.metinS(ts) + "</b></p>" : "") +
      '<dl class="sozcukler">' + terim.map(function (t) {
        return "<div><dt>" + e(t.terim) + "</dt><dd>" + L.metinS(t.tanim) + L.isaret(t.sinif) + "</dd></div>";
      }).join("") + "</dl>";
  }

  L.sayfalar.basla = function (arg) {
    var m = L.M.meta, GK = L.M.genel_kurallar;
    var kr = GK.filter(function (k) { return k.kritik; }), ob = GK.filter(function (k) { return !k.kritik; });
    var ok = ornekKart();
    var k1 = L.kuralBul(/[Ee]nerjiyi kes/) || 1, k2 = L.kuralBul(/mantarın başında/) || 2;
    var say = function (v) {
      var g = (L.guvenlikSuzgec || []).filter(function (x) { return x.v === v; })[0];
      return g ? L.M.kablolar.filter(g.f).length : 0;
    };
    var nAcil = say("acil-enerjili"), nCanli = say("canli");
    var h = [];
    h.push('<div class="sayfa basla-sayfa">');
    h.push('<h1 class="kb-baslik">Lale kablolama rehberi</h1>');
    h.push('<p class="kb-alt">' + m.sayimlar.kablo + " kablo · " + m.sayimlar.damar + " damar · " + m.sayimlar.parca + " parça · " + m.sayimlar.asama +
      " aşama · " + m.sayimlar.kapi + " kontrol kapısı</p>");
    h.push('<div class="ekran-yalniz" data-say="devam"></div>');
    var TB = L.M.tahta && L.M.tahta.metinler;   // kablo tahtası: yeni başlayana resimli tek tel adımları (65-tahta.js)
    if (TB) h.push('<p class="ekran-yalniz th-basla-bag"><a class="btn" href="#tahta">' + e((TB.gorunen || TB).basla_bag) + " ›</a></p>");
    h.push('<div class="ekran-yalniz" data-say="genel-cubuk"></div>');
    var k7 = L.kuralBul(/önden bakan kişinin/);
    h.push(sagSolKart(k7));   // R1: sağ / sol tanımı sayfanın en görünür yerinde

    /* Bir dakikada: ne, nereden, dikkat. */
    h.push('<div class="kart bir-dakika"><h2>Bir dakikada</h2><div class="bd-izgara">' +
      '<section class="bd-kutu"><h3><span class="bd-no">1</span>Ne yapacaksın</h3>' +
      "<p>Robotun " + m.sayimlar.kablo + " kablosunu " + m.sayimlar.asama + " aşamada keser, etiketler, takar ve ölçersin. " +
      "Her kablo kartı şunu söyler: <b>hangi tel, bir ucu nereye, öbür ucu nereye, nasıl takılır, bitince ne ölçülür.</b></p></section>" +
      '<section class="bd-kutu"><h3><span class="bd-no">2</span>Nereden başla</h3><ol class="bd-adim">' +
      // U12: alet listesine bağ (alet listesi sayfanın sonunda, katlı)
      '<li><a class="btn" href="#basla/aletler">Aletler</a> listeye bak, eksik aleti tamamla.</li>' +
      '<li><a class="btn" href="#hazirlik">Hazırlık</a> teslimde bak, telleri kes, etiketleri yaz.</li>' +
      '<li><a class="btn" href="' + L.href.asama(1) + '">Aşama 1</a> sonra iş sırasıyla devam et.</li>' +
      '<li>Aşama bitince <a href="#kapilar">kontrol kapısını</a> geç; geçmeden sonrakine başlama.</li></ol></section>' +
      '<section class="bd-kutu dikkat"><h3><span class="bd-no">3</span>Neye dikkat</h3><ul class="bd-dikkat">' +
      '<li><b>Enerjisizken bağla.</b> “Enerjiyi kes”: ana anahtarı OFF yap, sonra aküyü XT60’tan ayır (akü kutbundan XT60’a giden G01 bundan sonra da canlıdır: üstünde çalışacaksan pabuçlarını sök;<a class="atif" href="' + L.href.kural(k1) + '">kural ' + k1 + "</a>).</li>" +
      '<li><b>Enerjili denemede iki kişi:</b> biri yalnız mantarın başında durur (<a class="atif" href="' + L.href.kural(k2) + '">kural ' + k2 + "</a>); " +
      "mantarın kesmediği adımda ana anahtarın başında durur (kapı adımında yazar).</li>" +
      "<li><b>Kartta kırmızı DUR kutusu</b> görürsen önce onu doğrula; tutmazsa kesme, bağlama, sor.</li>" +
      "<li>Uçta asıl kimlik <b>kart üstündeki yazıdır</b> (B+, GND, D23). Sağ / sol <b>robota önden bakana göre</b> (yukarıdaki çizim).</li>" +
      "<li><b>Kırmızı “karar bekliyor”</b> yazan damarı bağlama; karar <a href=\"#sorular/kararlar\">Açık sorular</a>da.</li></ul></section>" +
      "</div>" +
      '<p class="kucuk">Bilmediğin ya da kayıtta olmayan bir şey çıkarsa <a href="#sorular">Açık sorular</a>. İşaretlerin bu tarayıcıda saklanır' +
      (L.depo.kalici ? "" : " (<b>şu an saklanamıyor</b>: depolama kapalı)") + '; başka cihaza taşımak için <a href="#sorular/kayit">ilerlemeyi dışa aktar</a>.</p></div>');

    /* Kâğıtla çalışan için ne basılır (K15); tam liste #yazdir sayfasında (70-yazdir.js). */
    if (L.yazdirMenu) h.push(L.yazdirMenu(true));

    /* Güvenlik ve 20 kural. */
    h.push('<div class="kart" id="guvenlik"><h2>Güvenlik: en kritik ' + kr.length + " kural</h2>" +
      '<ol class="kural-liste-n buyuk">' + kr.map(function (k) { return kuralMadde(k, true); }).join("") + "</ol>" +
      '<p class="guv-bag"><a class="btn ince" href="#kablolar/acil-enerjili">Acil stopta enerjili kablolar' + (nAcil ? " (" + nAcil + ")" : "") + "</a> " +
      '<a class="btn ince" href="#kablolar/canli">Ana anahtar OFF iken de canlı kablolar' + (nCanli ? " (" + nCanli + ")" : "") + "</a></p>" +
      '<details id="kurallar" class="kural-detay"><summary>Öbür genel kurallar (' + ob.length + ") · bütün kurallar 1–" + GK.length + "</summary>" +
      '<ol class="kural-liste-n">' + ob.map(function (k) { return kuralMadde(k, false); }).join("") + "</ol>" +
      L.kaynakDetay(GK.map(function (k) { return k.gorunen_kaynak && k.gorunen_kaynak.length ? k.gorunen_kaynak.map(function (s) { return "kural " + k.no + ": " + s; }) : (k.kaynak ? "kural " + k.no + ": " + k.kaynak : null); })) +
      "</details>" +
      '<p class="kucuk">Hangi kuralın “en kritik” sayıldığı bu rehberin seçimi' + L.isaret("oneri") + "; kuralların metni kayıttan.</p></div>");
    h.push(kendiniKoru());

    /* Başvuru: kısa olanlar açık, uzunlar katlı. */
    h.push('<div class="bolum-baslik basvuru-bas">Başvuru</div>');
    h.push('<div class="kart"><h2>İşaretler: bu bilgi nereden?</h2><ul class="isaret-liste">' +
      "<li><span class=\"isr kayit\">düz yazı</span> kablo tablosunda ya da proje belgesinde yazılı.</li>" +
      "<li>" + L.isaret("arastirma") + " veri sayfasından ya da yaygın kart düzeninden. Kart üstündeki yazıyla eşleştir.</li>" +
      "<li>" + L.isaret("oneri") + " bu rehberin önerisi (ör. sinyal teli rengi, etiket metni). Kayıtta yok.</li>" +
      "<li>" + L.isaret("bilinmiyor") + " (satır içinde) ya da " + L.kayitYok(null, "") + " hiçbir kaynakta yok. Yerinde bak, kutuya yaz.</li>" +
      '<li><span class="isr oneri">kartta yazı yok</span> kartta basılı yazı yok; uç yerine ve grubuna göre bulunur. <i>Eğik yazılan</i> ad öneridir.</li></ul></div>');

    var nSoz = (L.M.sozluk || []).length + REHBER_TERIM.length;
    h.push('<details class="kart basvuru" id="sozluk"><summary><h2>Sözlük (' + nSoz + " terim)</h2></summary>" + sozlukHtml() + "</details>");

    h.push('<details class="kart basvuru" id="ornek-kart"><summary><h2>Bir kablo kartı nasıl okunur</h2></summary><p>Aşağıdaki gerçek kablo kartıdır (<a href="' +
      L.href.kablo(ok.kablo.kimlik) + '">' + e(ok.kablo.kimlik) + "</a>). Numaralı şeritler kartın " + ok.aciklama.length + " bölümünü anlatır; kutular burada kilitli. " +
      "Gerçek kartın altında sabit bir çubuk var: ◀ önceki kart · aşama listesi · sonraki kart ▶ (klavyede ← / →).</p>" +
      '<div class="ornek-cerceve">' + ok.html + "</div></details>");

    h.push('<details class="kart basvuru" id="renk"><summary><h2>İki renk kuralı</h2></summary>' + ikiRenk() + "</details>");
    h.push('<details class="kart basvuru" id="uc-turleri"><summary><h2>Uç türleri</h2></summary><p class="kucuk">Her kartta ucun yanında bu simgelerden biri durur.</p>' + ucSozluk() + "</details>");
    h.push('<details class="kart basvuru" id="aletler"><summary><h2>Aletler ve malzeme (' + ((B().aletler || []).length || "liste") + ")</h2></summary>" + aletler() + "</details>");
    if ((B().pin_tarifleri || []).length) h.push('<details class="kart basvuru" id="pin-duzeni"><summary><h2>Fiş pin düzenleri</h2></summary>' + pinDuzeni() + "</details>");
    if ((B().telefon || []).length) h.push('<div class="kart" id="telefon"><h2>Rehberi telefona taşımak</h2>' + maddeListe(B().telefon.concat(TELEFON_EK), "alet-liste") + "</div>");
    h.push('<p class="kucuk">Kablo tablosu sürüm ' + e(m.kablolar_surum) + " (" + e(m.kablolar_tarih) + ") · rehber üretimi " + e(String(m.uretim_zamani || "").replace("T", " ").slice(0, 16)) +
      '<span class="ekran-yalniz"> · <a href="#yazdir">Yazdır: ne basılır</a> · <a href="#yazdir/tum">Bütün rehberi yazdır (A4)</a></span></p>');
    h.push("</div>");
    var hedef = arg && /^[a-z0-9-]+$/.test(arg) ? arg : "";
    return {baslik: "Başla", bolum: "basla", html: h.join(""), kaydirma: !!hedef, sonra: hedef ? function (kok) {
      var el = kok.querySelector("#" + hedef); if (!el) { window.scrollTo(0, 0); return; }
      for (var p = el; p && p !== kok; p = p.parentNode) if (p.tagName === "DETAILS") p.open = true;
      el.classList.add("hedef-vurgu");
      setTimeout(function () { el.scrollIntoView({block: "start"}); }, 0);
    } : null};
  };

  /* Kaldığın yer, kapıları da bilir (R9, yürüyüş#11): sıradaki kartın aşamasından önce geçilmemiş kapı varsa önce o.
     Kapının aşamasında kablo yoksa (1 tezgâh, 10 ilk enerji 1 …) aşama sayfasına gider; sayfa sonunda kapı bağı var.
     15-ek.js'teki tanımın yerine geçer (aynı anahtar, aynı sınıflar). */
  L.devamKapi = function () {
    var k = L.devamKablo(), sinir = k ? k.asama.no : Infinity;
    for (var i = 0; i < L.M.kapilar.length; i++) {
      var g = L.M.kapilar[i];
      if (g.asama_no < sinir && !L.depo.al("kapi:" + g.no)) return g;
    }
    return null;
  };
  L.sayaclar["devam"] = function () {
    var k = L.devamKablo(), n = L.ilerleme.bittiSayisi(), t = L.M.kablolar.length, g = L.devamKapi();
    var gecen = L.M.kapilar.filter(function (x) { return L.depo.al("kapi:" + x.no); }).length;
    if (g) {
      var a = L.asama[g.asama_no], bos = a && !a.kablolar.length, ilk = !n && !gecen;
      var href = bos ? L.href.asama(a.no) : L.href.kapi(g.no);
      var ust = ilk ? "Buradan başla" : bos ? "Sıradaki iş: aşama " + a.no : "Sıradaki iş: kontrol kapısı";
      var orta = bos ? "Aşama " + a.no + ": " + L.temiz(L.gor(a, "ad")) : g.ad;
      var alt = (bos ? "Sonunda " + g.ad.replace(/^Kapı/, "kapı") + "; " : "") +
        (k ? "geçmeden aşama " + k.asama.no + " kartlarına başlama" : "son kapılar") + " · " + n + "/" + t + " kablo bitti · " + gecen + "/" + L.M.kapilar.length + " kapı geçti";
      return '<a class="devam" href="' + href + '"><span class="devam-ust">' + e(ust) + '</span><span class="devam-kart">' + e(orta) +
        '</span><span class="devam-alt">' + e(alt) + "</span></a>";
    }
    if (!k) return '<div class="devam bitti"><b>Bütün kablolar bitti işaretli (' + t + "/" + t + ") ve bütün kapılar geçti.</b></div>";
    return '<a class="devam" href="' + L.href.kablo(k.kimlik) + '"><span class="devam-ust">Kaldığın yerden devam et</span><span class="devam-kart"><span class="kod">' +
      e(k.kimlik) + "</span> " + e(L.temiz(L.gor(k, "ad"))) + '</span><span class="devam-alt">Aşama ' + k.asama.no + " · iş sırası " + k.is_sirasi + " / " + t + " · " + n + " kablo bitti · " +
      gecen + "/" + L.M.kapilar.length + " kapı geçti</span></a>";
  };
})();
