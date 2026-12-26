/* 66-kapi.js: Kontrol kapıları (#kapilar, #kapi/N). Şartname §3.6; düzeltme turu K1, K2, K10.
   Enerji rozeti, enerjinin nerede verildiği (tezgâh / robot) ve ona göre tehlike notu, ölçümler bloklara ayrılır (alt adım varsa alt adıma,
   yoksa ardışık enerjisiz / enerjili ölçümlere), her ölçümde kademe, prob yeri, ne zaman ve not; okunan değer + ✓; geçmezse. */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };

  /* Enerji nerede verilir: kapı kaydında enerji_yeri varsa o, yoksa aşamanın "nerede" alanından (tezgâh ile başlıyorsa tezgâh). */
  function enerjiYeri(g) {
    if (g.enerji_yeri) return /tezg/.test(g.enerji_yeri) ? "tezgah" : "robot";
    var a = L.asama[g.asama_no], n = a ? L.gor(a, "nerede") : "";
    return /^\s*tezgâh/i.test(n) ? "tezgah" : "robot";
  }
  /* Ölçümün türü: kademede "enerjisiz" geçiyorsa enerjisiz, kademe yoksa gözle, öbürü enerjili. */
  function olcumTur(o) {
    var k = L.gor(o, "kademe");
    if (!k) return "goz";
    return /enerjisiz/.test(k) ? "enerjisiz" : "enerjili";
  }
  function altAdim(o) { var m = /alt adım (\d+)/.exec(L.gor(o, "ne")); return m ? +m[1] : null; }

  /* R8: her ölçümün enerji kaynağı: "enerjisiz", "tezgâh kaynağı" ya da "akü". Alt adımlı kapıda alt adımın ilk satırındaki sözden
     ("alt adım 2: tezgâh kaynağıyla", "alt adım 3: aküyle"); öbür kapılarda enerji_yeri'nden. Gözle satırı içinde bulunduğu adımın kaynağını alır. */
  var KAYNAK_AD = {enerjisiz: "enerjisiz", tezgah: "tezgâh kaynağı", aku: "akü"};
  function metinKaynak(s) {
    s = String(s || "");
    if (/[Tt]ezgâh kaynağı/.test(s)) return "tezgah";
    if (/\bakü(?:yle|den)\b/.test(s)) return "aku";
    if (/enerjisiz/.test(s)) return "enerjisiz";
    return null;
  }
  L.kapiKaynaklari = function (g) {
    var O = g.olcumler, yer = enerjiYeri(g), dflt = yer === "tezgah" ? "tezgah" : "aku", r = [], alt = {}, simdiki = null, onceki = null;
    O.forEach(function (o, i) {
      var aa = altAdim(o);
      if (aa != null && aa !== simdiki) { simdiki = aa; alt[aa] = metinKaynak(L.gor(o, "ne")) || (olcumTur(o) === "enerjisiz" ? "enerjisiz" : dflt); }
      var t = olcumTur(o), k;
      if (t === "enerjisiz") k = "enerjisiz";
      else if (t === "enerjili") k = metinKaynak(L.gor(o, "ne")) || (simdiki != null && alt[simdiki] !== "enerjisiz" ? alt[simdiki] : dflt);
      else k = simdiki != null ? alt[simdiki] : (onceki || (g.enerji_var ? dflt : "enerjisiz"));
      if (t === "goz" && simdiki == null && !onceki) {   // gözle satırı listenin başında: sonraki satırın kaynağı
        var s2 = O[i + 1]; k = s2 ? (olcumTur(s2) === "enerjisiz" ? "enerjisiz" : g.enerji_var ? dflt : "enerjisiz") : (g.enerji_var ? dflt : "enerjisiz");
      }
      if (!g.enerji_var) k = "enerjisiz";
      r.push({kaynak: k, alt: simdiki});
      onceki = k;
    });
    return {satirlar: r, alt: alt};
  };
  function kaynakRozet(k) { return '<span class="olc-kaynak kay-' + k + '">' + e(KAYNAK_AD[k] || k) + "</span>"; }
  /* Alt adımlı kapının tek numaralı akışı: Alt adım 1 · enerjisiz · madde 1–5 → … (yürüyüş#5). */
  function akisListesi(g, KK) {
    var adim = [], son = null;
    KK.satirlar.forEach(function (s, i) {
      if (s.alt == null) return;
      if (!son || son.alt !== s.alt) { son = {alt: s.alt, bas: i + 1, bit: i + 1, kaynak: KK.alt[s.alt]}; adim.push(son); }
      else son.bit = i + 1;
    });
    if (adim.length < 2) return "";
    var ayir = KK.alt && adim.some(function (x) { return x.kaynak === "tezgah"; }) && adim.some(function (x) { return x.kaynak === "aku"; });
    return '<div class="kapi-akis"><b>Sıra (tek akış):</b><ol>' + adim.map(function (x) {
      return "<li>Alt adım " + x.alt + " · " + kaynakRozet(x.kaynak) + " · madde " + x.bas + (x.bit > x.bas ? "–" + x.bit : "") +
        (ayir && x.kaynak === "tezgah" ? " · sonunda ana anahtarı OFF yap, tezgâh kaynağının çıkışını OFF yap, kabloyu robottan ayır" : "") + "</li>";
    }).join("") + "</ol>" + (ayir ? '<p class="kucuk">Tezgâh kaynağı ve akü aynı anda bağlı olmaz.' + L.isaret("oneri") + "</p>" : "") + "</div>";
  }
  /* Kapının istediği aletler (Başla › Aletler listesinde "kapı N" geçenler; multimetre her kapıda). */
  function kapiAletleri(g) {
    var A = ((L.M.basvuru || {}).aletler || []).filter(function (a, i) {
      if (i === 0 && /multimetre/i.test(a.ad)) return true;
      var m = String(a.ne_icin || "").match(/kapı\s+\d+(?:\s*(?:,|ve)\s*(?:kapı\s+)?\d+)*/g) || [];
      return m.some(function (s) { return (s.match(/\d+/g) || []).indexOf(String(g.no)) >= 0; });
    });
    return A.length ? '<p class="kapi-alet"><b>Gereken aletler:</b> ' + A.map(function (a) { return e(a.ad.replace(/\s*\(.*?\)/, "")); }).join(" · ") +
      ' <a class="atif" href="#basla/aletler">alet listesi</a></p>' : "";
  }

  function kuralBag(re, yedek) {
    var n = L.kuralBul(re) || yedek;
    return n ? '<a class="atif" href="' + L.href.kural(n) + '">kural ' + n + "</a>" : "";
  }

  function olcumSatiri(o, i, kay) {
    var kad = L.gor(o, "kademe"), nrd = L.gor(o, "nereden"), nry = L.gor(o, "nereye"), not = L.gor(o, "not"), zaman = L.temiz(o.zaman || "");
    var kutuplu = /^(DC V|diyot)/.test(kad || "");
    var yazili = /kırmızı uç/.test(nrd);   // kayıt ucu zaten söylüyor
    var e1 = kutuplu && !yazili ? "kırmızı uç" : (yazili ? "nereden" : "bir uç"), e2 = kutuplu && !yazili ? "siyah uç" : (yazili ? "nereye" : "öbür uç");
    return '<div class="olc olc-' + olcumTur(o) + '" data-olc="' + e(o.id) + '"><div class="olc-no">' + (i + 1) + '</div><div class="olc-ne">' + (kay ? kaynakRozet(kay) + " " : "") +
      "<b>" + L.metin(o, "ne") + "</b>" + L.isaret(o.sinif) +
      (kad ? '<div class="olc-kademe"><span class="ad">kademe</span> ' + L.metinS(kad, {bagsiz: true}) + "</div>" : '<div class="olc-kademe"><span class="ad">gözle</span> multimetre gerekmez</div>') +
      (!kad && (nrd || nry) ? '<div class="olc-yer"><span class="ad">nerede</span> ' + L.metinS([nrd, nry].filter(Boolean).join(" → ")) + "</div>" :
        nrd || nry ? '<div class="olc-yer"><span class="ad">' + e1 + "</span> " + L.metinS(nrd || "—") + ' <span class="ok-ok">→</span> <span class="ad">' + e2 + "</span> " + L.metinS(nry || "—") + "</div>" : "") +
      (zaman ? '<div class="olc-zaman"><span class="ad">ne zaman</span> ' + L.metinS(zaman) + L.isaret(o.zaman_sinif) + "</div>" : "") +
      (not ? '<div class="olc-not"><b>Dikkat:</b> ' + L.metinS(not) + "</div>" : "") + "</div>" +
      '<div class="olc-bek"><span class="ad">beklenen</span> ' + (L.gor(o, "beklenen") ? L.metin(o, "beklenen") : "kayıtta yok") + "</div>" +
      '<div class="olc-oku">' + L.yazma("ko:" + o.id, '<span class="ad">okunan</span>', "____") + L.onay("kv:" + o.id, "yapıldı") + "</div></div>";
  }

  /* Blok başlığı: enerjisiz blokta "enerjiyi kes" tanımı; enerjili blokta el uzatmama ve ölçü ucunu önceden bağlama. */
  /* "Enerjiyi kes" tarifi, tek kopya: kapı sayfasının enerjisiz blok başlığı ve kablo tahtasının durak kapı adımı (kapı sırası eki, L.kart.durakKes)
     bu işlevden alır. yer: tezgah / robot. */
  L.kapiKesCumle = function (yer) {
    return yer === "tezgah" ? "tezgâh kaynağının çıkışını OFF yap, modül kaynaktan ayrık" + L.isaret("oneri") :
      "önce enerjiyi kes: ana anahtarı OFF yap, sonra aküyü XT60’tan ayır; G01 bununla kesilmez, akünün pabuçları takılıysa canlıdır (" + kuralBag(/[Ee]nerjiyi kes/, 1) + ")";
  };
  function blokBasligi(tur, yer) {
    if (tur === "enerjisiz") return '<div class="olc-blok-bas enerjisiz"><b>Enerjisiz ölçümler</b> ' + L.kapiKesCumle(yer) + "</div>";
    if (tur === "enerjili") return '<div class="olc-blok-bas enerjili"><b>Enerjili ölçümler</b> enerjiliyken kimse ölçü ucuna el uzatmaz (' + kuralBag(/ölçü ucuna el uzatmaz/, 3) + "). " +
      "Ölçü uçlarını enerji vermeden önce bağla (kıskaçlı uç)" + L.isaret("oneri") + "</div>";
    return "";
  }
  /* Servo fişleri (motor kapanışı m1 A2): aşama notu servo fişlerinin dağıtım kartlarından çıkık olmasını istiyorsa, o durumu sağlayan eylem
     kapının başında, enerji verilmeden önce (tek kopya, öneri); notta "enerjiyi kes, … servolarını tak, … yükte ölç" sözü varsa o söz, kayıttaki
     damgasıyla, yükte ölçümünün önünde. Notlarda yoksa ikisi de yok. */
  var FIS_CIKAR = "Başlamadan, enerji yokken (akü XT60’tan ayrık, ana anahtar OFF): servo uzatmalarının fişlerini dağıtım kartlarından çıkar; " +
    "bu kapı servo fişlerini çıkık ister. Hiçbir fişi enerji varken takma ya da çıkarma.";
  function servoNotlari(g) {
    var a = L.asama[g.asama_no], N = a ? L.gor(a, "adim_notlari") : null, S = (a && a.adim_notlari_sinif) || [], r = {bas: "", yukte: ""};
    if (!N || !N.length) return r;
    N.forEach(function (n, i) {
      n = String(n || "");
      if (!r.bas && /servo fişleri dağıtım kartlarından çıkık/.test(n)) r.bas = '<p class="olc-on-not">' + e(FIS_CIKAR) + L.isaret("oneri") + "</p>";
      var m = !r.yukte && /enerjiyi kes,[^;.]*servolarını tak[^;.]*yükte ölç/.exec(n);
      if (m) r.yukte = '<p class="olc-on-not"><b>Önce:</b> ' + e(buyukBas(m[0])) + "." + L.isaret(S[i] || "kayit") + ' <span class="kucuk">(aşama ' + e(a.no) + " notu)</span></p>";
    });
    return r;
  }
  function olcumBloklari(g) {
    var O = g.olcumler, yer = enerjiYeri(g), h = [], i, KK = L.kapiKaynaklari(g), kay = function (j) { return g.enerji_var ? KK.satirlar[j].kaynak : null; };
    var altli = O.some(function (o) { return altAdim(o) != null; }), SN = servoNotlari(g);
    var yukteMi = function (o) { return SN.yukte && /yükte/.test(L.gor(o, "ne")); };
    if (altli) {
      /* Alt adımlı kapı: her alt adımın başlığı (kaynağıyla), altında enerjisiz / enerjili blok başlığı (kapı 10'un 1. alt adımı enerjisizdir). */
      var simdiki = null, tur0 = null;
      h.push(akisListesi(g, KK));
      h.push(SN.bas);
      for (i = 0; i < O.length; i++) {
        if (yukteMi(O[i])) h.push(SN.yukte);
        var aa = altAdim(O[i]);
        if (aa != null && aa !== simdiki) {
          simdiki = aa; tur0 = null;
          h.push('<div class="olc-blok-bas alt-adim"><b>Alt adım ' + aa + "</b> " + kaynakRozet(KK.alt[aa]) + "</div>");
        }
        var t0 = olcumTur(O[i]);
        if (t0 === "goz") t0 = tur0 || (O[i + 1] ? olcumTur(O[i + 1]) : "enerjili");
        if (t0 === "goz") t0 = "enerjili";
        if (t0 !== tur0) { tur0 = t0; h.push(blokBasligi(t0, yer)); }
        h.push(olcumSatiri(O[i], i, kay(i)));
      }
      return h.join("");
    }
    if (!g.enerji_var) return blokBasligi("enerjisiz", yer) + O.map(function (o, j) { return olcumSatiri(o, j, null); }).join("");
    var tur = null;
    h.push(SN.bas);
    for (i = 0; i < O.length; i++) {
      if (yukteMi(O[i])) h.push(SN.yukte);
      var t = olcumTur(O[i]);
      if (t === "goz") t = tur || (O[i + 1] ? olcumTur(O[i + 1]) : "enerjili");
      if (t === "goz") t = "enerjili";
      if (t !== tur) { tur = t; h.push(blokBasligi(t, yer)); }
      h.push(olcumSatiri(O[i], i, kay(i)));
    }
    return h.join("");
  }

  function buyukBas(s) { s = String(s || ""); return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
  function tehlikeYazi(g, yer) {   // yer: ölçüm adımının kaynağı (tezgâh / robot); yoksa kapının enerji yeri
    if (!g.enerji_var) return "";
    var k2 = L.M.genel_kurallar.filter(function (k) { return k.no === (L.kuralBul(/mantarın başında/) || 2); })[0];
    if ((yer || enerjiYeri(g)) === "tezgah") {
      return '<p class="tehlike-yazi">Enerji tezgâhta, akım sınırlı tezgâh kaynağından verilir; mantar devrede değil. ' +
        (k2 && k2.oneri ? L.metinS(buyukBas(k2.oneri.replace(/^Tezgâhta \(kapı[^)]*\) mantar devrede değildir:\s*/, "").replace(/\s*Mantarın kesmediği dallar[\s\S]*$/, ""))) + L.isaret(k2.oneri_sinif || "oneri") :
          "Biri tezgâh kaynağının çıkış düğmesinin başında durur" + L.isaret("oneri") + ".") + "</p>";
    }
    // U7 (içerik isteği): mantarın kesmediği dallarda ikinci kişi ana anahtarın başında; hangi adım olduğu adım notunda
    return '<p class="tehlike-yazi">Robotta enerjili ölçüm: en az iki kişi, biri yalnız mantarın başında durur, başka iş yapmaz (' + kuralBag(/mantarın başında/, 2) + "). " +
      "Mantarın kesmediği dallarda (adım notunda yazar) o kişi ana anahtarın başında durur, terslikte ana anahtarı OFF yapar." + L.isaret("oneri") + " " +
      "Enerjiliyken motora, servoya, konnektöre el uzatılmaz (" + kuralBag(/ölçü ucuna el uzatmaz/, 3) + ").</p>";
  }

  /* Enerji kapısı (K4; motor kapanışı m1 A1): ilk enerji kapısı ve aküden enerjili sonraki kapılar. Kutu kablo tahtasındaki durakla aynı işlevden
     (L.kart.enerjiKapisi; sayım 65-tahta.js), sayfanın başında. Eksik varken ölçümler, geçme işareti ve sonraki aşama bağı onaylı perdenin arkasında
     (tahtadaki durağın kuralı: geçmek için ayrı onay; kilit değil). o.baski: yazdırma sayfası (perde yok, kutu sabit). */
  function enerjiDurumu(g) { return g.enerji_var && L.tahtaKapiDurumu ? L.tahtaKapiDurumu(g.no) : null; }
  L.sayaclar["kapi-enerji"] = function (no) { var g = L.kapi[no], d = g && enerjiDurumu(g); return d ? L.kart.enerjiKapisi(d) : ""; };
  function enerjiKutusu(g, o) {
    var d = enerjiDurumu(g); if (!d) return "";
    return o.baski || o.sabit ? L.kart.enerjiKapisi(d) : '<div class="kapi-enerji" data-say="kapi-enerji" data-arg="' + g.no + '">' + L.kart.enerjiKapisi(d) + "</div>";
  }
  function enerjiPerdesi(g, o, ic) {
    var d = enerjiDurumu(g);
    if (!d || d.tamam || o.baski) return ic;
    return '<div class="ek-perde" data-ek-perde="' + g.no + '">' + L.kart.enerjiPerde(d) + '<div class="ek-perde-ic" hidden>' + ic + "</div></div>";
  }
  /* Aşama sayfası (64-sira.js L.asamaGovde): aşama notları enerji veren maddeler içerir; kutu notların önünde (kapı kartında o zaman tekrarlanmaz). */
  L.kapiEnerjiKutusu = function (g, o) { return g ? enerjiKutusu(g, o || {}) : ""; };
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest ? ev.target.closest("[data-ek-gec]") : null; if (!b) return;
    var no = +b.getAttribute("data-ek-gec"), p = b.closest("[data-ek-perde]"), d = L.tahtaKapiDurumu ? L.tahtaKapiDurumu(no) : null, M = (L.M.tahta && L.M.tahta.metinler) || {};
    function ac() { if (!p) return; var ic = p.querySelector(".ek-perde-ic"); if (ic) ic.hidden = false; p.classList.add("acik"); b.hidden = true; }
    if (!d || d.tamam) { ac(); return; }
    L.uyariGoster(b, L.kart.enerjiOnay(d), [{yazi: M.vazgec || "Vazgeç"}, {yazi: M.once_gec || "Yine de geç", f: ac}], "dur");
  });

  /* o.asamada: aşama sayfasının sonunda (aşama bağı gizli). */
  L.kapiKart = function (g, o) {
    o = o || {};
    var a = L.asama[g.asama_no], sonraki = L.asama[g.asama_no + 1], yer = enerjiYeri(g);
    var kaynak = [g.gorunen_kaynak || [], g.olcumler.map(function (x) { return (x.gorunen_kaynak || []).map(function (s) { return x.id + ": " + s; }); }),
      g.gecmezse_kaynak ? "geçmezse: " + g.gecmezse_kaynak : null];
    return '<section class="kart kapi-kart" id="kapi-' + g.no + '"><div class="kb-bas"><h2 class="kapi-baslik">' + L.metin(g, "ad", {bagsiz: true}) + "</h2>" +
      '<span class="dr" data-say="kapi-durum" data-arg="' + g.no + '"></span></div>' +
      '<div class="rozetler">' + L.rozet(g.enerji_var ? "<b>ENERJİ VAR</b><span>" + (g.enerji_yazi || (yer === "tezgah" ? "tezgâh kaynağından" : "robotta, aküden")) + "</span>" :
        "<b>ENERJİ YOK</b><span>" + (yer === "tezgah" ? "tezgâhta, kaynak kapalı" : "akü ayrık, ana anahtar OFF") + "</span>",
        g.enerji_var ? "tehlike buyuk" : "guvenli buyuk") +
      (o.asamada ? "" : L.rozet('<span class="ad">aşama</span><a href="' + L.href.asama(g.asama_no) + '">' + e(g.asama_no + ". ") + (a ? L.metin(a, "ad", {bagsiz: true}) : "") + "</a>", "")) + "</div>" +
      (o.asamada ? "" : enerjiKutusu(g, o)) + tehlikeYazi(g) + kapiAletleri(g) + (L.pinBaglari ? L.pinBaglari(null, g.no) : "") +
      enerjiPerdesi(g, o, '<div class="olcumler">' + olcumBloklari(g) + "</div>" +
      L.kapiGecmezse(g) +
      L.kaynakDetay(kaynak) +
      '<div class="kapi-son">' + L.kapiGectiKutu(g) +
      (durakVar(g) ? ' <div class="kapi-sonraki" data-say="kapi-sonraki" data-arg="' + g.no + '">' + kapiSonraki(g) + "</div>" :
        sonraki ? ' <a class="btn" href="' + L.href.asama(sonraki.no) + '">Sonraki: aşama ' + sonraki.no + " ▶</a>" : "") + "</div>") + "</section>";
  };
  /* se-duzelt-1 (kapı sırası eki): kapıdan sonra takılacak uçları olan kapıda (model.tahta.kapi_sonra; göğüs: kapı 11 → ekran uçları) "Sonraki" aşama N+1
     değil. Bu uçlardan işaretsiz (karar beklemeyen) varken: kapı geçmeden bağ yok; kapı geçince önce enerjiyi kesme tarifi (L.kart.durakKes, tek kopya),
     sonra bu uçlara bağ (L.tahtaDurakSonraHedef: hazır tahtada durak kapı adımı, yoksa kablo kartı). Uçlar işaretliyse eski bağ (aşama N+1). */
  function durakVar(g) { return !!(((L.M.tahta || {}).kapi_sonra || {})[String(g.no)]); }
  function durakSonraEksik(g) { return durakVar(g) && L.tahtaDurakSonraHedef ? L.tahtaDurakSonraHedef(g.no) : null; }
  function durakParca(g) { var ks = L.M.tahta.kapi_sonra[String(g.no)]; return (ks.sonra_parca || []).map(function (p) { return L.parcaAd ? L.parcaAd(p) : p; }).join(", "); }
  function kapiSonraki(g) {
    var sonraki = L.asama[g.asama_no + 1], h = durakSonraEksik(g);
    if (!h) return sonraki ? '<a class="btn" href="' + L.href.asama(sonraki.no) + '">Sonraki: aşama ' + sonraki.no + " ▶</a>" : "";
    if (!L.kapiGecti(g.no)) return "";
    return L.kart.durakKes(L.M.tahta.kapi_sonra[String(g.no)], g) + '<a class="btn" href="' + e(h.href) + '">Sonraki: ' + e(durakParca(g)) + " uçları ▶</a>";
  }
  L.sayaclar["kapi-sonraki"] = function (no) { var g = L.kapi[no]; return g ? kapiSonraki(g) : ""; };
  /* Kapının "geçmezse" notu (kayıttan), tek kopya: kapı sayfası ve kablo tahtasının durak kapı adımı (kapı sırası eki). */
  L.kapiGecmezse = function (g) { return L.gor(g, "gecmezse") ? '<div class="gecmezse"><b>Geçmezse:</b> ' + L.metin(g, "gecmezse") + "</div>" : ""; };
  /* "Kapı N geçti" kutusu ve boş ölçüm sayacı, tek kopya: kapı sayfası ve kablo tahtasının durak kapı adımı (kapı sırası eki). o.perde: enerji kapısı
     eksikse kapı sayfasındaki onaylı perdenin arkasında. */
  L.kapiGectiKutu = function (g, o) {
    var ic = L.onay("kapi:" + g.no, "Kapı " + g.no + " geçti: bütün ölçümler beklenen gibi", "buyuk") +
      ' <span class="kucuk kapi-bos" data-say="kapi-bos" data-arg="' + g.no + '"></span>';
    return o && o.perde ? enerjiPerdesi(g, {}, '<div class="kapi-son">' + ic + "</div>") : ic;
  };

  /* Kablo tahtasının ölçüm adımı (K4): kapının yalnız verilen ölçümleri (bir alt adım), kapı sayfasındaki satırların aynısı (aynı ko: / kv: kutuları,
     aynı numara), alt adım ve enerjisiz / enerjili blok başlığıyla. Ölçümde enerji varsa tehlike yazısı başta. */
  L.kapiOlcumBlok = function (g, ids, o) {   // o.perde: ölçüm satırları kapı sayfasındaki onaylı perdenin arkasında (enerji kapısı eksikse; kapanış düzeltmesi 1)
    var O = g.olcumler, KK = L.kapiKaynaklari(g), h = [], tur0 = null, alt0 = null, enerjili = false;
    // bu adımın kaynağı: satırlarından biri aküyle ise robot; değilse kapıda tezgâh kaynaklı alt adım varsa tezgâh (akü daha bağlı değil)
    var kay = O.map(function (o, i) { return ids.indexOf(o.id) >= 0 ? KK.satirlar[i].kaynak : null; }).filter(Boolean);
    var tezgahVar = Object.keys(KK.alt).some(function (k) { return KK.alt[k] === "tezgah"; });
    var yer = kay.indexOf("aku") >= 0 ? "robot" : tezgahVar ? "tezgah" : enerjiYeri(g);
    O.forEach(function (o, i) {
      if (ids.indexOf(o.id) < 0) return;
      var s = KK.satirlar[i];
      if (s.alt != null && s.alt !== alt0) { alt0 = s.alt; tur0 = null; h.push('<div class="olc-blok-bas alt-adim"><b>Alt adım ' + s.alt + "</b> " + kaynakRozet(KK.alt[s.alt]) + "</div>"); }
      var t0 = olcumTur(o);
      if (t0 === "goz") t0 = tur0 || (O[i + 1] ? olcumTur(O[i + 1]) : "enerjili");
      if (t0 === "goz") t0 = "enerjili";
      if (t0 !== tur0) { tur0 = t0; h.push(blokBasligi(t0, yer)); }
      if (g.enerji_var && s.kaynak !== "enerjisiz") enerjili = true;
      h.push(olcumSatiri(o, i, g.enerji_var ? s.kaynak : null));
    });
    var ic = '<div class="olcumler">' + h.join("") + "</div>";
    return (enerjili ? tehlikeYazi(g, yer) : "") + kapiAletleri(g) + (o && o.perde ? enerjiPerdesi(g, {}, ic) : ic);
  };
  L.kapiGecti = function (no) { return !!L.depo.al("kapi:" + no); };   // kapı "geçti" işareti (kablo tahtasının ilk kapısı bunu sayar)
  /* Kapının ilk tezgâh kaynaklı alt adımı (enerji kapısı yazısı için); yoksa null. */
  L.kapiTezgahAlt = function (g) {
    var A = L.kapiKaynaklari(g).alt, r = null;
    Object.keys(A).forEach(function (k) { if (A[k] === "tezgah" && (r === null || +k < r)) r = +k; });
    return r;
  };
  /* Ölçüm adımında okunan değeri boş satırlar (ids verilirse yalnız onlar). */
  L.kapiOlcumBos = function (g, ids) {
    return L.kapiBosOlcumler(g).filter(function (o) { return !ids || ids.indexOf(o.id) >= 0; });
  };
  /* Ölçüm adımının onaylı durağı: boş ölçüm varken sıradaki adıma geçme sorusu. */
  L.kapiOlcumOnay = function (g, bos) {
    return "Bu adımda " + bos.length + " ölçümün okunan değeri boş (" + bos.map(function (o) { return "madde " + (g.olcumler.indexOf(o) + 1); }).join(", ") + "). " +
      "Ölçmeden sonraki adıma geçme: sonraki adımlar bu ölçümlerin geçtiğini varsayar. Yine de geçilsin mi?";
  };

  /* R9: okunan değeri boş ölçüm sayısı. Kademeli ölçümde "okunan" alanı, gözle ölçümde "yapıldı" kutusu bakılır. */
  L.kapiBosOlcumler = function (g) {
    return g.olcumler.filter(function (o) {
      var oku = L.depo.al("ko:" + o.id);
      return L.gor(o, "kademe") ? !(oku && String(oku).trim()) : !L.depo.al("kv:" + o.id) && !(oku && String(oku).trim());
    });
  };
  L.sayaclar["kapi-bos"] = function (no) {
    var g = L.kapi[no]; if (!g || L.depo.al("kapi:" + no)) return "";
    var n = L.kapiBosOlcumler(g).length;
    return n ? n + " ölçümün okunan değeri boş" : '<span class="ok">bütün okunan değerler yazılı</span>';
  };
  /* "geçti" işaretlenirken boş okunan değer varsa sor (30-kablo.js'teki R9 kutusuyla aynı); geçince sonraki aşamaya bağ. */
  window.addEventListener("change", function (ev) {
    var el = ev.target;
    if (!el || el.type !== "checkbox" || !el.checked || !el.getAttribute) return;
    var m = /^kapi:(\d+)$/.exec(el.getAttribute("data-depo") || ""), g = m && L.kapi[+m[1]];
    if (!g || !L.uyariGoster) return;
    var U = (L.M && L.M.uyari_metinleri) || {}, lab = el.closest("label") || el, an = "kapi:" + g.no;
    // kapı sırası eki: kapıdan sonra takılacak uçları olan kapı (göğüs: kapı 11 → ekran uçları) geçince sıra o uçlarda; "Aşama N+1 ▶" verilmez
    var snr = durakVar(g) ? null : L.asama[g.asama_no + 1];
    function gecti() {
      var d = [{yazi: "Tamam"}];
      if (snr) d.unshift({yazi: "Aşama " + snr.no + " ▶", f: function () { location.hash = L.href.asama(snr.no); }});
      // se-duzelt-1: kapıdan sonra takılacak uçlar işaretsizken "sonraki aşamaya geçebilirsin" denmez
      L.uyariGoster(lab, durakSonraEksik(g) ? "Kapı geçti olarak işaretlendi. Sıra aşama " + (g.asama_no + 1) + "'de değil: önce " + durakParca(g) +
        " uçları, enerji kesilince (tarif “Sonraki” satırında)." : L.uyariYaz(U.kapi_gecti, "Kapı geçti olarak işaretlendi. Sonraki aşamaya geçebilirsin."), d, "bilgi");
    }
    var bos = L.kapiBosOlcumler(g);
    if (bos.length) {
      el.checked = false; ev.stopImmediatePropagation();
      L.uyariGoster(lab, L.uyariYaz(U.kapi_bos, "Bu kapıda {n} ölçümün okunan değeri boş. Ölçmeden 'geçti' deme. Yine de işaretlensin mi?", {n: bos.length}) +
        " (" + bos.map(function (o) { return "madde " + (g.olcumler.indexOf(o) + 1); }).join(", ") + ")",
        [{yazi: "Yine de geçti", f: function () { L.depo.koy(an, true); gecti(); }}, {yazi: "Vazgeç"}], "dur");
      return;
    }
    setTimeout(gecti, 0);
  }, true);

  L.sayfalar.kapilar = function () {
    var h = ['<div class="sayfa"><h1 class="kb-baslik">Kontrol kapıları</h1>'];
    h.push('<p class="kb-alt">Her aşamanın sonunda ölçülür. Okuduğun değeri yaz, ölçümü işaretle; hepsi beklenen gibiyse kapıyı “geçti” işaretle. Kilit yok, ama sonraki kartlarda sarı şerit çıkar.</p>');
    h.push('<p class="kucuk">DC V ve diyot ölçümünde “kırmızı uç” multimetrenin V soketindeki uç, “siyah uç” COM soketindeki uçtur' + L.isaret("arastirma") + ".</p>");
    h.push('<p class="sayac-satir" data-say="kapi-sayac"></p>');
    h.push('<nav class="ic-icerik ekran-yalniz" aria-label="Kapılar">' + L.M.kapilar.map(function (g) {
      return '<a href="' + L.href.kapi(g.no) + '"' + (g.enerji_var ? ' class="enerjili" title="Bu kapıda enerji var"' : "") + ">Kapı " + g.no +
        (g.enerji_var ? " · enerji" : "") + ' <span data-say="kapi-durum" data-arg="' + g.no + '"></span></a>';
    }).join("") + "</nav>");
    h.push(L.M.kapilar.map(function (g) { return L.kapiKart(g); }).join(""));
    h.push('<p class="kucuk">“öneri” işaretli ölçümde beklenen değer ya da tolerans kaynakta yok; mühendislik çıkarımıdır.</p></div>');
    return {baslik: "Kontrol kapıları", bolum: "kapilar", html: h.join("")};
  };

  L.sayfalar.kapi = function (arg) {
    var g = L.kapi[arg]; if (!g) return L.sayfalar.bulunamadi(arg, "kapi");
    /* R9: akış aşama sonu → kapı → sonraki aşama. ◀ bu kapının aşaması, ▶ sonraki aşama (kapıdan kapıya: #kapilar). */
    // kapanış düzeltmesi 2 (küçük): enerji kapısı eksikken alt çubukta sonraki aşama ve yazdır bağı yok (ölçüm satırları perdeli; yazdırma sayfası perdesiz)
    // se-duzelt-1: kapıdan sonra takılacak uçlar işaretsizken de alt çubukta aşama N+1 yok ("Sonraki" satırı o uçlara götürür)
    var ed = enerjiDurumu(g), ek = !!(ed && !ed.tamam), a = L.asama[g.asama_no], snr = ek || durakSonraEksik(g) ? null : L.asama[g.asama_no + 1];
    var alt = L.altCubuk(a && {href: L.href.asama(a.no), metin: "Aşama " + a.no, baslik: L.temiz(L.gor(a, "ad"))},
      '<a class="orta" href="#kapilar" title="Bütün kapılar">Kapı ' + g.no + "/" + L.M.kapilar.length + ' <span class="orta-ek">· kapılar</span></a>',
      snr && {href: L.href.asama(snr.no), metin: "Aşama " + snr.no, baslik: L.temiz(L.gor(snr, "ad"))});
    return {baslik: L.temiz(L.gor(g, "ad")), bolum: "kapilar", altCubuk: alt, html: '<div class="sayfa alt-cubuklu"><div class="ust-yol"><a href="#kapilar">Kontrol kapıları</a><span>›</span><span>Kapı ' +
      g.no + "</span></div>" + L.kapiKart(g) + (ek ? "" : '<p class="ekran-yalniz kart-alt"><a class="btn ince" href="#yazdir/kapi/' + g.no + '">Bu kapıyı yazdır (A4)</a></p>') + "</div>"};
  };
})();
