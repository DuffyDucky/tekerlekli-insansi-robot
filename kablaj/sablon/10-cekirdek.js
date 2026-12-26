/* 10-cekirdek.js: ad alanı (window.L), model ve dizinler, yardımcılar, ilerleme deposu, yönlendirme,
   arama, tema ve ortak bileşenler. Bu dosya yalnız tanım yapar; açılışı 99-acilis.js başlatır.
   Belge: kablaj/sablon/MIMARI.md */
(function () {
  "use strict";
  var L = window.L = window.L || {};
  L.sayfalar = {};    // rota adı -> function(arg) { return {baslik, bolum, html, altCubuk, sonra} }
  L.cizimler = {};    // data-ciz türü -> function(el): genişliğe bağlı çizimler (yeniden boyutta tekrar çizilir)
  L.sayaclar = {};    // data-say türü -> function(arg) -> metin (depo değişince yenilenir)

  /* ---------- yardımcılar ---------- */
  var KACIS = {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"};
  L.e = function (s) { return s == null ? "" : String(s).replace(/[&<>"']/g, function (c) { return KACIS[c]; }); };
  L.sayi = function (n, ondalik) {   // Türkçe ondalık virgül
    if (n == null || n === "") return "";
    var s = (typeof ondalik === "number") ? Number(n).toFixed(ondalik) : String(n);
    return s.replace(".", ",");
  };
  L.kucukHarf = function (s) { return String(s == null ? "" : s).toLocaleLowerCase("tr"); };
  L.sade = function (s) {             // arama için: küçük harf, Türkçe harfler sadeleşir, boşluk ve noktalama gider
    return L.kucukHarf(s).replace(/[ıİ]/g, "i").replace(/ş/g, "s").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o")
      .replace(/ç/g, "c").replace(/[−–—]/g, "-").replace(/[^a-z0-9+\-]/g, "");
  };
  L.metinGenisligi = function (s, fs, kalin) {   // SVG yerleşimi için yaklaşık genişlik (px)
    return String(s == null ? "" : s).length * fs * (kalin ? 0.6 : 0.54);
  };
  L.kisalt = function (s, maxPx, fs, kalin) {
    s = String(s == null ? "" : s);
    if (L.metinGenisligi(s, fs, kalin) <= maxPx) return s;
    var n = Math.max(1, Math.floor(maxPx / (fs * (kalin ? 0.6 : 0.54))) - 1);
    return s.slice(0, n) + "…";
  };
  L.sar = function (s, maxPx, fs, kalin, satirSayisi) {   // kelime kaydırma, en çok satirSayisi satır
    var kel = String(s == null ? "" : s).split(/\s+/), satirlar = [], cur = "";
    kel.forEach(function (w) {
      var t = cur ? cur + " " + w : w;
      if (L.metinGenisligi(t, fs, kalin) <= maxPx || !cur) cur = t; else { satirlar.push(cur); cur = w; }
    });
    if (cur) satirlar.push(cur);
    if (satirlar.length > satirSayisi) {
      satirlar = satirlar.slice(0, satirSayisi);
      satirlar[satirSayisi - 1] = L.kisalt(satirlar[satirSayisi - 1] + " …", maxPx, fs, kalin);
    }
    return satirlar.map(function (x) { return L.kisalt(x, maxPx, fs, kalin); });
  };
  L.kenarAd = {ust: "üst kenar", alt: "alt kenar", sol: "sol kenar", sag: "sağ kenar", yuz: "yüzde"};
  /* Grup adının ilk bölümü: ";" ile kesilir ama parantez yarım kalmaz ("… başlığı (2x4 erkek pin; …)" → "… başlığı (2x4 erkek pin)"). */
  L.kisaGrup = function (g) {
    var s = String(g == null ? "" : g), derin = 0, kes = -1, ilkIc = -1;
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === "(") derin++; else if (c === ")") derin = Math.max(0, derin - 1);
      else if (c === ";") { if (derin === 0) { kes = i; break; } if (ilkIc < 0) ilkIc = i; }
    }
    var t = (kes >= 0 ? s.slice(0, kes) : s).trim();
    if (kes < 0 && ilkIc >= 0) t = s.slice(0, ilkIc).trim();
    var ac = (t.match(/\(/g) || []).length - (t.match(/\)/g) || []).length;
    while (ac-- > 0) t += ")";
    return t;
  };
  /* Kart yazısındaki ASCII kısa çizgi kutup eksisi olarak kullanılmışsa (sonda: "B-", "Ç1 -") U+2212 olur. */
  L.eksi = function (s) { return s == null ? s : String(s).replace(/(^|[^\s-])\s?-$/, function (m) { return m.slice(0, -1) + "−"; }); };
  /* Görünen (sade) metin: modelin gorunen.<alan> değeri; yoksa ham alan. Kaynak göndermeleri "Proje kaydı"nda. */
  L.gor = function (o, alan) {
    if (!o) return "";
    if (o.gorunen && o.gorunen[alan] != null) return o.gorunen[alan];
    return o[alan] == null ? "" : o[alan];
  };
  /* gorunen alanı olmayan metinler için: kaynak parantezlerini ve iç kodları atar (anlam değişmez). */
  var TEMIZ = [[/\s*\(([^()]*?[\w-]+\.(?:py|md|json|csv|yaml)(?:[#:][^()]*?)?(?:;[^()]*?)?)\)/g, ""], [/;?\s*T8 test kâğıdı, E bölümü/g, ""],
    [/\(T8 E[^)]*\)/g, ""], [/T8 E tezgâh kısa devre denemesi/g, "tezgâh kısa devre denemesi"], [/T8 E\b/g, "tezgâh kısa devre denemesi"],
    [/[Mm]ontaj rehberi E7 yük testinde/g, "ilk yük denemesinde (aşama 13)"], [/[Mm]ontaj rehberi E7 yük testi/g, "ilk yük denemesi (aşama 13)"],
    [/\bE7\b/g, "ilk yük denemesi"], [/\s*\((?:O|K|P)[-\d][^()]*\)/g, ""], [/\bkoruyucular\.[\w-]+/g, "koruyucu kaydı"],
    [/kesit_kurali\.[\w.]+/g, "kesit kuralı"], [/orkestratör/g, "proje sorumlusu"],
    [/\s*\([a-z]+(?:_[a-z]+)+(?:[ .:][^()]*)?\)/g, ""],   // "(malzeme_turleri hesap_disi)": iç alan adı parantezi
    [/\s*\([a-z]+(?:-[a-z0-9]+)+\)/g, ""],   // "(bts-guc)": tek başına uç türü anahtarı
    [/\bkablolar\.json\b/g, "kablo tablosunun"],
    // R2: PCA kanalı "K10" röle K1 / K2 ile karışır → "kanal 10" ("PCA9685 K4/K9" → "PCA9685 kanal 4/9")
    [/\b(PCA(?:9685)?\s+)K(\d{1,2})((?:\/K\d{1,2})*)\b/g, function (m, on, n, ek) { return on + "kanal " + n + ek.replace(/K/g, ""); }],
    // iç karar kodu: "K4 proje sorumlusunun kayıtlı kararı" → "Proje sorumlusunun kayıtlı kararı"
    [/,\s*K\d{1,2}\)/g, ")"],   // "(koşullu, K4)" → "(koşullu)"
    [/(^|[.;:]\s*)K\d{1,2}\s+(proje sorumlusunun)/g, function (m, on, ps) { return on + ps.charAt(0).toUpperCase() + ps.slice(1); }],
    [/;?\s*kayıtta [\wçğıöşü]+\s*·\s*[\w-]+\.yerlesim\b/g, ""], [/\b[\w-]+\.yerlesim\b/g, "bara yerleşimi"],   // dil raporu: "kayıtta barası · GND.yerlesim"   // "yığın kablolar.json bara yerleşiminden"
    /* hitap "sen": kaynak metindeki "siz" biçimleri (yüz bakış tarifleri) */
    [/(^|[^\wçğıöşü'’])size(?![\wçğıöşü])/g, "$1sana"], [/(^|[^\wçğıöşü'’])sizi(?![\wçğıöşü])/g, "$1seni"], [/(^|[^\wçğıöşü'’])sizin(?![\wçğıöşü])/g, "$1senin"],
    [/(^|[^\wçğıöşü])koyun(?=[:;,.]|\s)/g, "$1koy"], [/(^|[^\wçğıöşü])tutun(?=[:;,.]|\s|$)/g, "$1tut"],
    [/\(\s*\)/g, ""], [/\s{2,}/g, " "], [/\s+([,;.])/g, "$1"]];
  L.temiz = function (metin) {
    var s = String(metin == null ? "" : metin);
    TEMIZ.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return s.trim();
  };
  /* Ortak süzgeç (bölüm sayfaları): görünen metin = gorunen değeri → L.temiz → kaçış → atıf bağları.
     L.metin(o, alan) nesne alanı için, L.metinS(s) düz metin için; ikisi de HTML döndürür.
     o.bagsiz: atıf bağı kurulmaz (metin bir <a> içine girecekse). */
  L.metinS = function (s, o) {
    var h = L.e(L.temiz(s));
    return o && o.bagsiz ? h : L.atifBag(h);
  };
  L.metin = function (nesne, alan, o) { return L.metinS(L.gor(nesne, alan), o); };
  /* Sayıya bulunma eki: 2'de, 5'te, 6'da, 10'da (Türkçe ses uyumu, son okunan sayıya göre). */
  L.de = function (n) {
    var s = String(n), b = +s.slice(-1), o = +s.slice(-2, -1) || 0;
    var ek = b ? ["", "de", "de", "te", "te", "te", "da", "de", "de", "da"][b] : ["", "da", "de", "da", "ta", "de", "da", "de", "de", "da"][o] || "de";
    return s + "'" + ek;
  };
  /* Atıflar tıklanır: "kural 7", "genel kural 2, 3", "aşama 5", "kapı 10". Kaçışlı metin üstünde çalışır (etiket içine girmez). */
  L.atifBag = function (html) {
    var nKural = (L.M && L.M.genel_kurallar || []).length, nAsama = (L.M && L.M.asamalar || []).length;
    function sayilar(liste, href, ust) {
      return liste.replace(/\d{1,2}/g, function (n) { return +n >= 1 && +n <= ust ? '<a class="atif" href="' + href(+n) + '">' + n + "</a>" : n; });
    }
    var bagIci = 0;
    return String(html).split(/(<[^>]*>)/).map(function (p) {
      if (p.charAt(0) === "<") {
        if (/^<a\b/i.test(p)) bagIci++; else if (/^<\/a>/i.test(p)) bagIci = Math.max(0, bagIci - 1);
        return p;
      }
      if (bagIci) return p;   // zaten bağın içi: iç içe <a> kurulmaz
      return p
        .replace(/(\b(?:[Gg]enel )?[Kk]ural(?:lar|ı)?\s+)(\d{1,2}(?:\s*(?:,|ve|–|-)\s*\d{1,2})*)(?![\d,.]\d)/g, function (m, on, liste, yer, tum) {
          if (/(?:boy|kesit|renk|yığın|etiket)\s+$/i.test(tum.slice(Math.max(0, yer - 12), yer))) return m;   // "boy kuralı 7" genel kural değildir
          return on + sayilar(liste, function (n) { return "#basla/kural-" + n; }, nKural);
        })
        .replace(/(\b[Aa]şama(?:sı)?\s+)(\d{1,2})(?![\d,.]\d|\s*(?:\/|–|-)\s*\d)/g, function (m, on, n) {
          return +n >= 1 && +n <= nAsama ? on + '<a class="atif" href="#asama/' + n + '">' + n + "</a>" : m;
        })
        .replace(/(\b[Kk]apı(?:lar|sı)?\s+)(\d{1,2}(?:\s*(?:,|ve)\s*\d{1,2})*)(?![\d,.]\d)/g, function (m, on, liste) {
          return on + liste.replace(/\d{1,2}/g, function (n) { return L.kapi && L.kapi[+n] ? '<a class="atif" href="#kapi/' + n + '">' + n + "</a>" : n; });
        })
        .replace(/\b([A-Z]{1,2}\d{1,2})(\.\d{1,2})?\b(?!['’]?\s*(?:rölesi|sigortası))/g, function (m, kid, dm) {   // kablo kimliği (G01, SV1) ya da damar (X01.13: tek bağ); F3 / K1 kablo değildir
          return L.kablo && L.kablo[kid] ? '<a class="atif kb-atif" href="' + L.href.kablo(kid) + '">' + kid + (dm || "") + "</a>" : m;
        });
    }).join("");
  };
  /* Genel kural numarası metninden (numara sabit yazılmasın): ilk eşleşen kuralın no'su ya da null. */
  L.kuralBul = function (re) {
    var g = (L.M && L.M.genel_kurallar || []).filter(function (k) { return re.test(L.gor(k, "kural")); })[0];
    return g ? g.no : null;
  };
  /* Kaynak göndermeleri silinmez, katlanır "Proje kaydı (kaynak)" bölümüne taşınır. liste: metin dizisi (iç içe dizi düzleşir). */
  L.kaynakDetay = function (liste, baslik) {
    var d = [], gor = {};
    (function ekle(x) {
      if (x == null || x === "") return;
      if (Array.isArray(x)) { x.forEach(ekle); return; }
      var s = String(x).trim(); if (s && !gor[s]) { gor[s] = 1; d.push(s); }
    })(liste);
    if (!d.length) return "";
    return '<details class="kaynak-detay"><summary>' + L.e(baslik || "Proje kaydı (kaynak)") + ' <small>(' + d.length + ")</small></summary>" +
      '<p class="kucuk">Bu satırlar proje dosyalarına gönderir; kablocunun işi için gerekmez.</p><ul class="kaynak-liste">' +
      d.map(function (s) { return "<li>" + L.e(s) + "</li>"; }).join("") + "</ul></details>";
  };
  /* Demet / bölge adı kodsuz ("etek (F1)" → "etek"; F1 sigorta adıyla karışmasın). */
  L.bolgeAd = function (s) {
    if (s == null) return s;
    var g = L.M && L.M.gosterim;
    return (g && ((g.demet && g.demet[s]) || (g.bolge && g.bolge[s]))) || String(s).replace(/\s*\((?:[FK]\d)\)$/, "");
  };
  /* Kart yazısı olmayan uç için ad: grup adı; sigorta kutusu çıkışında yuva (F1 çıkışı); USB yığınında üst / alt port. */
  L.yazisizAd = function (yu) {
    if (!yu) return null;
    var g = L.kisaGrup(yu.grup), n = yu.not || "";
    var f = /^(F\d)\b/.exec(n); if (f && /çıkış/.test(g)) return f[1] + " çıkışı";
    var m = /^(Üst|Alt) port/i.exec(n); if (m) return g + " · " + L.kucukHarf(m[0]);
    return g || null;
  };
  L.href = {
    kablo: function (k, damar) { return "#kablo/" + encodeURIComponent(k) + (damar ? "/" + encodeURIComponent(damar) : ""); },
    // üçüncü düzeltme turu (U10): adres parçanın rotasıyla (S1 / S2 yok); eski ad adresi takma ad olarak açılır
    parca: function (ad) { var p = L.parca && L.parca[ad]; return "#parca/" + encodeURIComponent(p && p.rota || ad); },
    asama: function (no) { return "#asama/" + no; },
    kapi: function (no) { return "#kapi/" + no; },
    kural: function (no) { return "#basla/kural-" + no; }
  };

  /* ---------- model ve dizinler ---------- */
  L.hazirla = function () {
    var el = document.getElementById("lale-model");
    L.M = JSON.parse(el.textContent);
    L.kablo = {}; L.parca = {}; L.damar = {}; L.asama = {}; L.kapi = {}; L.kapiAsama = {};
    L.M.kablolar.forEach(function (k) {
      L.kablo[k.kimlik] = k;
      k.damarlar.forEach(function (d) { L.damar[d.etiket] = {d: d, k: k}; });
    });
    L.M.parcalar.forEach(function (p) { L.parca[p.ad] = p; });
    L.M.parcalar.forEach(function (p) { if (p.rota && !L.parca[p.rota]) L.parca[p.rota] = p; });   // U10: rota takma adı
    L.M.asamalar.forEach(function (a) { L.asama[a.no] = a; });
    L.M.kapilar.forEach(function (g) { L.kapi[g.no] = g; L.kapiAsama[g.asama_no] = g; });
    L.makaronRenk = {};
    (L.M.renk_kurali.siniflar || []).forEach(function (s) { L.makaronRenk[s.anahtar] = s; });
  };

  /* Damarın fiziksel A / B tarafındaki uçları (damarın a/b düğümü her zaman A/B tarafında değildir). */
  L.taraflar = function (d) {
    var r = {A: null, B: null, Ayan: null, Byan: null};
    ["a", "b"].forEach(function (s) {
      var t = (d.taraf && d.taraf[s]) || (s === "a" ? "A" : "B");
      if (r[t]) t = (t === "A" ? "B" : "A");   // ikisi aynı taraftaysa ikinciyi öbür yana koy
      r[t] = d.uclar[s]; r[t + "yan"] = s;
    });
    return r;
  };

  /* ---------- ilerleme deposu ----------
     Tek localStorage kaydı: anahtar = meta.depolama_anahtari (kablolar.json sürüm + tarih + özet).
     Erişilemezse bellekte tutulur (sayfa yine çalışır, yenileyince kaybolur). Anahtar biçimleri MIMARI.md'de. */
  L.depo = {
    veri: {}, kalici: false, anahtar: null,
    yukle: function () {
      this.anahtar = L.M.meta.depolama_anahtari;
      try {
        var s = window.localStorage.getItem(this.anahtar);
        this.veri = s ? (JSON.parse(s) || {}) : {};
        this.kalici = true;
      } catch (e) { this.veri = {}; this.kalici = false; }
    },
    al: function (k) { return Object.prototype.hasOwnProperty.call(this.veri, k) ? this.veri[k] : null; },
    koy: function (k, v) {
      if (v === "" || v === false || v == null) delete this.veri[k]; else this.veri[k] = v;
      this.kaydet(); L.depoDegisti(k);
    },
    kaydet: function () {
      if (!this.kalici) return;
      try { window.localStorage.setItem(this.anahtar, JSON.stringify(this.veri)); } catch (e) { this.kalici = false; }
    },
    disa: function () {
      return JSON.stringify({rehber: "lale-kablaj", anahtar: this.anahtar, kablolar_surum: L.M.meta.kablolar_surum,
        kablolar_tarih: L.M.meta.kablolar_tarih, disa_aktarma: new Date().toISOString(), veri: this.veri}, null, 1);
    },
    ice: function (metin) {   // döner: {tamam, uyari}
      var o = JSON.parse(metin);
      if (!o || typeof o.veri !== "object") throw new Error("Bu metin rehberin dışa aktarma biçiminde değil.");
      var uyari = (o.anahtar && o.anahtar !== this.anahtar) ?
        "Dosya başka bir kablo tablosu sürümünden (" + o.anahtar + "); yine de yüklendi, kontrol et." : null;
      this.veri = o.veri; this.kaydet(); L.depoDegisti(null);
      return {tamam: true, uyari: uyari};
    },
    sifirla: function () { this.veri = {}; this.kaydet(); L.depoDegisti(null); }
  };
  /* Görünüm tercihleri (tema, süzgeçler): sürümden bağımsız, yalnız bu tarayıcıda. */
  L.tercih = {
    anahtar: "lale-kablaj-tercih", veri: {},
    yukle: function () { try { this.veri = JSON.parse(window.localStorage.getItem(this.anahtar) || "{}") || {}; } catch (e) { this.veri = {}; } },
    al: function (k, vars) { return this.veri[k] != null ? this.veri[k] : vars; },
    koy: function (k, v) { this.veri[k] = v; try { window.localStorage.setItem(this.anahtar, JSON.stringify(this.veri)); } catch (e) { /* bellekte kalır */ } }
  };

  /* data-depo bağlama: onay kutusu ve yazma alanları depoya yazar. */
  L.bagla = function (kok) {
    (kok || document).querySelectorAll("[data-depo]").forEach(function (el) {
      var v = L.depo.al(el.getAttribute("data-depo"));
      if (el.type === "checkbox") el.checked = !!v; else el.value = v == null ? "" : v;
    });
    L.sayacYenile(kok);
  };
  L.depoDegisti = function (k) {
    if (k == null) L.bagla(document); else {
      document.querySelectorAll('[data-depo="' + k.replace(/"/g, '\\"') + '"]').forEach(function (el) {
        var v = L.depo.al(k);
        if (el.type === "checkbox") { if (el.checked !== !!v) el.checked = !!v; }
        else if (el !== document.activeElement) el.value = v == null ? "" : v;
      });
      L.sayacYenile(document);
    }
    L.genelIlerleme();
  };
  L.sayacYenile = function (kok) {
    (kok || document).querySelectorAll("[data-say]").forEach(function (el) {
      var f = L.sayaclar[el.getAttribute("data-say")];
      if (f) el.innerHTML = f(el.getAttribute("data-arg"));
    });
  };
  document.addEventListener("change", function (ev) {
    var el = ev.target; if (!el.getAttribute || !el.hasAttribute("data-depo")) return;
    L.depo.koy(el.getAttribute("data-depo"), el.type === "checkbox" ? el.checked : el.value.trim());
  });
  document.addEventListener("input", function (ev) {
    var el = ev.target; if (!el.getAttribute || !el.hasAttribute("data-depo") || el.type === "checkbox") return;
    L.depo.veri[el.getAttribute("data-depo")] = el.value;   // yazarken kaydet, change'de kesinleşir
    if (!el.value) delete L.depo.veri[el.getAttribute("data-depo")];
    L.depo.kaydet();
  });

  /* ---------- ilerleme hesapları ---------- */
  L.ilerleme = {
    kabloBitti: function (kid) { return !!L.depo.al("k:" + kid); },
    kabloUc: function (k) {   // {takili, toplam}
      var t = 0;
      k.damarlar.forEach(function (d) { if (L.depo.al("u:" + d.etiket + "a")) t++; if (L.depo.al("u:" + d.etiket + "b")) t++; });
      return {takili: t, toplam: k.damarlar.length * 2};
    },
    bittiSayisi: function (liste) {
      var n = 0; (liste || L.M.kablolar).forEach(function (k) { if (L.ilerleme.kabloBitti(k.kimlik || k)) n++; }); return n;
    },
    parcaUc: function (p) {
      var t = 0; p.gelen.forEach(function (g) { if (L.depo.al("u:" + g.damar + g.yan)) t++; });
      return {takili: t, toplam: p.gelen.length};
    }
  };
  /* İkinci düzeltme turu (R9): "bitti" işaretli kartta henüz takılmamış karar bekleyen ve sonraki aşamada takılacak uçlar. */
  L.kalanUclar = function (k) {
    var r = [];
    k.damarlar.forEach(function (d) {
      var kb = d.karar_bekliyor, dk = !!(kb && kb.deger && kb.damar_duzeyi !== false && !kb.uc), ta = L.taraflar(d);
      ["A", "B"].forEach(function (t) {
        var u = ta[t], yan = ta[t + "yan"]; if (!u || L.depo.al("u:" + d.etiket + yan)) return;
        var x = u.kart_ek || {}, karar = dk || !!u.karar_bekliyor;
        if (karar) r.push({ad: d.etiket + " " + t, karar: true});
        else if (x.bu_asamada === "bosta") r.push({ad: d.etiket + " " + t, asama: x.takilacagi_asama || null});
      });
    });
    return r;
  };
  /* Aşama n'ye gelindi mi: iş sırasında bitmemiş ilk kart n'inci ya da sonraki aşamada, ya da n'inci aşamadan bir kart bitti. */
  L.asamaGeldi = function (n) {
    n = +n; if (!n) return true;
    var ilk = null;
    for (var i = 0; i < L.M.is_sirasi.length; i++) if (!L.ilerleme.kabloBitti(L.M.is_sirasi[i])) { ilk = L.kablo[L.M.is_sirasi[i]]; break; }
    if (!ilk || ilk.asama.no >= n) return true;
    return L.M.kablolar.some(function (k) { return k.asama.no >= n && L.ilerleme.kabloBitti(k.kimlik); });
  };
  L.sayaclar["kablo-durum"] = function (kid) {
    var k = L.kablo[kid]; if (!k) return "";
    if (L.ilerleme.kabloBitti(kid)) {
      var kal = L.kalanUclar(k).length;
      return '<span class="ok">bitti' + (kal ? " (" + kal + " uç sonra)" : "") + "</span>";
    }
    var u = L.ilerleme.kabloUc(k);
    return u.takili ? u.takili + "/" + u.toplam + " uç" : '<span class="kucuk">başlanmadı</span>';
  };
  L.sayaclar["parca-durum"] = function (ad) {
    var p = L.parca[ad]; if (!p) return "";
    var u = L.ilerleme.parcaUc(p);
    return (u.takili === u.toplam && u.toplam) ? '<span class="ok">' + u.toplam + "/" + u.toplam + " uç</span>" : u.takili + "/" + u.toplam + " uç";
  };
  L.sayaclar["liste-bitti"] = function (kimlikler) {
    var ids = (kimlikler || "").split(",").filter(Boolean);
    return L.ilerleme.bittiSayisi(ids) + " / " + ids.length + " kablo bitti";
  };
  L.genelIlerleme = function () {
    var el = document.getElementById("genel-ilerleme"); if (!el || !L.M) return;
    var n = L.ilerleme.bittiSayisi(), t = L.M.kablolar.length;
    // sayaç kablo sayar (biten kablo kartı); kablo tahtasının uç sayacıyla karışmasın diye birimi yazılı
    el.title = "Biten kablo kartı / bütün kablolar";
    el.innerHTML = '<span class="cubuk"><i style="width:' + Math.round(100 * n / t) + '%"></i></span>' + n + "/" + t + " kablo" +
      (L.depo.kalici ? "" : ' <span title="Tarayıcı depolamaya izin vermiyor; işaretler sayfa kapanınca kaybolur">(kayıt yok)</span>');
  };

  /* ---------- ortak bileşenler (hepsi HTML metni döndürür) ---------- */
  /* Sınıf işareti: kayit düz; arastirma "yaygın düzen" / "veri sayfası"; oneri "öneri"; bilinmiyor ayrı kutu (L.kayitYok). */
  /* İkinci düzeltme turu (R10): kartta en çok beş damga, "İşaretler" lejantıyla birebir: düz yazı (kayıt), "veri sayfası",
     "öneri", "kayıtta yok", "kartta yazı yok". Araştırmanın türü (veri sayfası / yaygın düzen / satıcı sayfası) yalnız ipucunda. */
  L.isaret = function (sinif, parcaAd) {
    if (sinif === "oneri") return ' <span class="isr oneri" title="Bu rehberin önerisi; kayıtta yok">öneri</span>';
    if (sinif === "arastirma") {
      var p = parcaAd && L.parca[parcaAd], g = p ? p.guven : null;
      return ' <span class="isr arastirma" title="' + (g === "veri-sayfasi" ? "Veri sayfasından" : "Veri sayfasından ya da yaygın kart düzeninden") +
        '; kart üstündeki yazıyla eşleştir">veri sayfası</span>';
    }
    if (sinif === "bilinmiyor") return ' <span class="isr bilinmiyor" title="Hiçbir kaynakta yok; yerinde bak, proje sorumlusuna sor">kayıtta yok</span>';
    return "";
  };
  /* Parçaya bağlı olmayan metinlerin işareti (DUR, uyarı, kart notu): aynı beş damga; ipucu "veri ya da satıcı sayfası". */
  L.isaretGenel = function (sinif) {
    if (sinif === "arastirma") return ' <span class="isr arastirma" title="Veri sayfası ya da satıcı sayfasından; kayıtta yok">veri sayfası</span>';
    return L.isaret(sinif);
  };
  /* Kart yazısının yanındaki işaret: öneri ad, doğrulanmamış yazı ("kayıtta yok"), ya da kartta yazı yok. */
  L.yaziIsareti = function (sinif, yazisiz) {
    if (yazisiz) return ' <span class="isr oneri" title="Kart üstünde basılı yazı yok; uç, yerine ve grubuna göre bulunur">kartta yazı yok</span>';
    if (sinif === "oneri") return L.isaret("oneri");
    if (sinif === "bilinmiyor") return ' <span class="isr bilinmiyor" title="Bu yazının kart üstündeki yeri hiçbir kaynakta doğrulanmadı; kart üstündeki yazıya bak">yeri kayıtta yok</span>';   // U11
    return "";
  };
  L.isaretTeyit = function (sinif) { return sinif === "bilinmiyor" ? "" : L.isaret(sinif); };   // teyit maddesi zaten bilinmeyeni sorar
  L.kayitYok = function (anahtar, metin) {
    return '<span class="kyok"><b>kayıtta yok</b>' + (metin ? " " + L.e(metin) : "") +
      (anahtar ? ' <input type="text" data-depo="ky:' + L.e(anahtar) + '" placeholder="____" aria-label="yaz">' : "") + "</span>";
  };
  L.rozet = function (icerik, tur, baslik) {
    return '<span class="rozet ' + (tur || "") + '"' + (baslik ? ' title="' + L.e(baslik) + '"' : "") + ">" + icerik + "</span>";
  };
  L.telKutu = function (t) {
    if (!t) return L.kayitYok(null, "tel rengi");
    var kesik = t.sinif === "bilinmiyor" ? " kesik" : "";
    // damga dayanaktan: veri sayfasından gelen renk "veri sayfası", öbür araştırmalar "yaygın düzen"
    var isr = t.sinif === "arastirma" ?
      ' <span class="isr arastirma" title="' + (/veri sayfas/i.test(t.dayanak || "") ? "Veri sayfasından" : "Yaygın renk düzeni") +
        '; teslimde kablonun üstünden doğrula">veri sayfası</span>' : L.isaret(t.sinif);
    return '<span class="tel-renk"><i class="sw' + kesik + '" style="background:' + L.e(t.hex || "#9e9e9e") + '"></i>' +
      L.e(t.ad || "renk kayıtta yok") + "</span>" + isr;
  };
  L.makaronKutu = function (m) {
    if (!m) return "";
    var hazir = m.sinif_anahtari === "hazir";
    var s = '<i class="sw serit-sw" style="background:' + L.e(m.cizim) + '"></i>' +
      (hazir ? "makaron yok (hazır kablo)" : "makaron <b>" + L.e(m.ad) + "</b>");
    if (m.sette_var === false) s += ' <span class="ad">sette yok: makaron yerine uç etiketi</span>' + L.isaret("oneri");
    return s;
  };
  /* Kısa sınıf damgası (özet satırı ve çizim için): ozet_damga {metin, sinif}. */
  L.ozetDamga = function (d) {
    if (!d || !d.metin) return "";
    var cls = d.sinif === "arastirma" ? "arastirma" : d.sinif === "bilinmiyor" ? "bilinmiyor" : "oneri";
    // R10: beş damga dışındaki sözcükler lejanttaki karşılığına çevrilir (yaygın düzen → veri sayfası, teyitsiz → kayıtta yok)
    var m = d.sinif === "arastirma" ? "veri sayfası" : d.metin === "teyitsiz" ? (d.gorunen || "kayıtta yok") : d.metin;   // U11: model "yeri kayıtta yok"
    return ' <span class="isr ' + cls + '" title="' + L.e(L.siniflarTarif(d.sinif)) + '">' + L.e(m) + "</span>";
  };
  L.siniflarTarif = function (sinif) {
    var s = L.M && L.M.siniflar && L.M.siniflar[sinif];
    return s ? (s.ad || "") + (s.tarif ? ": " + s.tarif : "") : "";
  };
  L.onay = function (anahtar, etiket, sinif) {
    return '<label class="onay ' + (sinif || "") + '"><input type="checkbox" data-depo="' + L.e(anahtar) + '"><span>' + etiket + "</span></label>";
  };
  L.yazma = function (anahtar, etiket, yer, tur) {
    return '<label class="yazma">' + (etiket ? "<span>" + etiket + "</span>" : "") + '<input type="' + (tur || "text") + '" data-depo="' +
      L.e(anahtar) + '" placeholder="' + L.e(yer || "____") + '"' + (tur === "number" ? ' inputmode="decimal"' : "") + "></label>";
  };
  // ikinci düzeltme turu (R2): parçanın görünen adı (model ad_gorunen; "sağ S1 (omuz öne-arka) servosu" → "sağ omuz öne-arka servosu")
  L.parcaAd = function (ad) { return (L.parca && L.parca[ad] && L.parca[ad].ad_gorunen) || ad || ""; };
  /* Damarın görünen adı (R1 / R2): kayıttaki ad "K3 sag_bilek" gibi PCA kanal kodu ve yazılım adı taşıyabilir.
     PCA damarında "kanal N · <servo işlevi>" (işlev, servo uzatması kablosunun görünen adındaki "(PCA kanal N)"dan);
     öbür damarlarda gizli yazılım adı ve "K<n>" kanal kodu ad içinden düşer. Ham ad yalnız Proje kaydında. */
  var PCA_ISLEV = null;
  L.pcaIslev = function (n) {
    if (!PCA_ISLEV) {
      PCA_ISLEV = {};
      L.M.kablolar.forEach(function (k) {
        var g = (k.gorunen && k.gorunen.ad) || "", m = /^[^:]*:\s*(.+?)\s*\(PCA kanal (\d+)\)\s*$/.exec(g);
        if (m && !PCA_ISLEV[m[2]]) PCA_ISLEV[m[2]] = m[1];
      });
    }
    return PCA_ISLEV[n] || "";
  };
  L.damarAd = function (d) {
    if (!d) return "";
    if (d.pca_kanal != null) { var is = L.pcaIslev(d.pca_kanal); return "kanal " + d.pca_kanal + (is ? " · " + is : ""); }
    var ad = String(d.ad || ""), y = d.yazilim_adi && !d.yazilim_adi.goster && d.yazilim_adi.metin;
    if (y) ad = ad.split(y).join("");
    return ad.replace(/\s{2,}/g, " ").trim();
  };
  L.damarAdEt = function (etiket, yedek) { var x = L.damar && L.damar[etiket]; return x ? L.damarAd(x.d) : (yedek || ""); };
  /* Ara elemanın hat adı (model arama_adi: "X01.13: VIN diyodu (1N5819), karar bekliyor"); değer adda zaten geçiyorsa parantez yinelenmez. */
  L.araAd = function (x, d) {
    var s = x.arama_adi || ((d ? d.etiket + ": " : "") + (x.ad || x.deger || "ara eleman"));
    return s.replace(/^(.*?)\s*\(([^()]+)\)/, function (m, on, v) { return on.indexOf(v) >= 0 ? on : m; });
  };
  L.parcaBag = function (ad, metin) {
    if (!ad) return "";
    // R2: görünen ad modelden (servo adı işlevle: "sağ omuz öne-arka servosu"); bağlantı anahtarı kayıttaki ad
    var gad = (L.parca[ad] && L.parca[ad].ad_gorunen) || ad;
    return L.parca[ad] ? '<a class="pbag" href="' + L.href.parca(ad) + '">' + L.e(metin || gad) + "</a>" : L.e(metin || gad);
  };
  L.kabloBag = function (kid, damar, metin) {
    return '<a class="kbag kod" href="' + L.href.kablo(kid, damar) + '">' + L.e(metin || damar || kid) + "</a>";
  };

  /* Uç türü simgeleri (24 × 24, currentColor). */
  var SIMGE = {
    "bara-pabuc": '<path d="M12 2v13"/><rect x="5" y="15" width="14" height="4" rx="1"/><ellipse cx="12" cy="8" rx="6" ry="2.2"/><ellipse cx="12" cy="11.5" rx="6" ry="2.2"/><path d="M3 21h18"/>',
    "pabuc": '<circle cx="7" cy="12" r="4.5"/><circle cx="7" cy="12" r="1.8"/><path d="M11.5 10.5h6l3 1.5-3 1.5h-6"/>',
    "wago-2273": '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 6v-2M12 6v-2M17 6v-2"/><circle cx="7" cy="14" r="1.6"/><circle cx="12" cy="14" r="1.6"/><circle cx="17" cy="14" r="1.6"/>',
    "klemens-508": '<rect x="3" y="7" width="18" height="11" rx="1.5"/><circle cx="8" cy="12.5" r="2.6"/><circle cx="16" cy="12.5" r="2.6"/><path d="M6.6 11.1l2.8 2.8M14.6 11.1l2.8 2.8"/>',
    "bts-guc": '<rect x="2" y="7" width="20" height="11" rx="1.5"/><circle cx="6" cy="12.5" r="2"/><circle cx="10.7" cy="12.5" r="2"/><circle cx="15.3" cy="12.5" r="2"/><circle cx="20" cy="12.5" r="1.2"/>',
    "modul-vidali": '<rect x="5" y="6" width="14" height="13" rx="1.5"/><circle cx="12" cy="12.5" r="3.5"/><path d="M9.5 10l5 5"/>',
    "sigorta-kutusu": '<rect x="7" y="3" width="10" height="13" rx="2"/><path d="M10 16v5M14 16v5M10 8h4"/>',
    "lehim": '<path d="M3 13h8"/><path d="M13 13h8"/><ellipse cx="12" cy="13" rx="3" ry="2.5"/><path d="M16 4l-3 6"/>',
    "konnektor": '<rect x="4" y="8" width="10" height="9" rx="1.5"/><path d="M14 10.5h4M14 14.5h4M4 12.5H1"/><path d="M7 8V6M11 8V6"/>'
  };
  L.ucSimge = function (anahtar, boyut) {
    var g = SIMGE[anahtar] || '<circle cx="12" cy="12" r="6"/>';
    var b = boyut || 22;
    return '<svg class="simge" width="' + b + '" height="' + b + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + g + "</svg>";
  };

  /* Uçun okunur özeti: kablo kartı, bağlantı çizimi ve parça tablosu aynı sözcükleri kullanır. */
  L.ucOzet = function (uc) {
    var r = {buyuk: null, buyukSinif: "kayit", alt: [], yer: null, yazisiz: false, bilinmiyor: false};
    var ky = uc.kart_yazisi || {}, yu = uc.yuz_uc || null;
    /* Düzeltme turu: büyük yazı modelin buyuk_ad'ı (kart yazısı; yazısız uçta düğüm adı: OUT+, IN−, giriş saplaması …),
       grup adı alt satırda (alt_ad). Eski alanlar yalnız buyuk_ad yoksa kullanılır. */
    if (uc.buyuk_ad && uc.buyuk_ad.metin) {
      r.buyuk = L.eksi(uc.buyuk_ad.metin); r.buyukSinif = uc.buyuk_ad.sinif || "kayit";
      r.yazisiz = !uc.bara && !ky.metin && uc.pca_kanal == null;
      r.damga = uc.ozet_damga || null;
      if (uc.alt_ad && uc.alt_ad.metin) r.alt = (uc.alt_ad.parcalar && uc.alt_ad.parcalar.length ? uc.alt_ad.parcalar : [uc.alt_ad.metin]).map(L.eksi);
      if (uc.gpio != null && !r.alt.some(function (x) { return /GPIO/.test(x); })) r.alt.push("GPIO " + uc.gpio);
      if (uc.bara) r.yigin = uc.bara.yigin_metni || null;
      if (yu && yu.kenar) {
        r.yer = (L.kenarAd[yu.kenar] || yu.kenar) + (yu.sira != null && yu.kenar !== "yuz" ? " · sıra " + yu.sira : "") +
          (yu.izgara || uc.izgara ? " · " + (uc.izgara || yu.izgara).satir + ". sıra, " + (uc.izgara || yu.izgara).sutun + ". sütun" : "");
      }
      return r;
    }
    if (uc.bara) {
      r.buyuk = uc.bara.saplama + ". saplama"; r.buyukSinif = uc.bara.sinif || "kayit";
      r.alt.push("etiket " + uc.bara.kisaltma);
      r.yigin = "yığında alttan " + uc.bara.yigin_sira + ". pabuç (" + uc.bara.yigin_iletken + " tel" +
        (uc.bara.kopru_ucu ? " + " + uc.bara.kopru_ucu + " köprü ucu" : "") + ", toplam " + uc.bara.pabuc_toplam + " pabuç)";
    } else if (uc.pca_kanal != null) {
      r.buyuk = "kanal " + uc.pca_kanal; r.buyukSinif = ky.sinif || "arastirma";
      r.alt.push("PWM pini" + (uc.pca_ad ? " · " + uc.pca_ad : ""));
    } else if (ky.metin) {
      r.buyuk = ky.metin; r.buyukSinif = ky.sinif;
      if (uc.gpio != null) r.alt.push("GPIO " + uc.gpio + (uc.pin ? " · " + uc.pin : ""));
    } else if (yu && yu.grup) {
      r.buyuk = L.yazisizAd(yu); r.buyukSinif = yu.sinif || "arastirma"; r.yazisiz = true;
    } else {
      r.bilinmiyor = true;
    }
    if (uc.nokta && r.buyuk && L.sade(uc.nokta) !== L.sade(r.buyuk) && !uc.bara) r.alt.push("düğüm: " + uc.nokta);
    if (yu && yu.kenar) {
      r.yer = (L.kenarAd[yu.kenar] || yu.kenar) + (yu.grup && !r.yazisiz ? " · " + L.kisaGrup(yu.grup) : "") +
        (yu.sira != null && yu.kenar !== "yuz" ? " · sıra " + yu.sira : "");
    }
    return r;
  };
  /* Kısa takma sözcüğü (özet cümlesi için): "sarı halka pabuç", "vidalı klemens", "lehim"... */
  var KISA_TUR = {"bara-pabuc": "halka pabuç", "pabuc": "halka pabuç", "bts-guc": "vidalı klemens", "modul-vidali": "vidalı klemens",
    "klemens-508": "vidalı klemens", "wago-2273": "WAGO klemens", "sigorta-kutusu": "sigorta kutusu ucu", "lehim": "lehim", "konnektor": "fiş / başlık"};
  L.KISA_TUR = KISA_TUR;
  L.sonlandirmaKisa = function (uc) {
    var p = uc.sonlandirma && uc.sonlandirma.pabuc, a = uc.uc_turu && uc.uc_turu.anahtar;
    if (p) {
      var il = p.iletken;   // pabuç kablonun teline değilse rengi iletkenle birlikte söylenir (22 AWG tele mavi pabuç yazılmaz)
      if (il && il.kablo_teline === false) return "halka pabuç (" + (il.tur || "ara parça") + (il.awg ? ", " + il.awg + " AWG" : "") + ", " + p.renk + ")";
      return p.renk + " halka pabuç";
    }
    if (uc.uc_isi && uc.uc_isi.tur === "hazir-fis") return "hazır fiş";
    return KISA_TUR[a] || (uc.uc_turu ? uc.uc_turu.kisa : "uç türü kayıtta yok");
  };
  /* Ana sonlandırma satırı (kalın) ve açıklaması (küçük). */
  L.sonlandirmaParca = function (uc) {
    var p = uc.sonlandirma && uc.sonlandirma.pabuc, t = uc.uc_turu || {};
    if (p) return {ana: p.renk + " halka pabuç" + (p.tip ? " " + p.tip : "") + (p.delik ? " (" + p.delik + ")" : ""), alt: t.kisa || ""};
    var kisa = KISA_TUR[t.anahtar];
    return kisa ? {ana: kisa, alt: t.kisa || ""} : {ana: t.kisa || "uç türü kayıtta yok", alt: ""};
  };
  L.sonlandirmaMetni = function (uc) {
    var s = uc.uc_turu ? uc.uc_turu.kisa : "uç türü kayıtta yok";
    var p = uc.sonlandirma && uc.sonlandirma.pabuc;
    if (p) s = p.renk + " halka pabuç" + (p.tip ? " " + p.tip : "") + (p.delik ? " (" + p.delik + ")" : "") + " · " + s;
    return s;
  };

  /* ---------- yönlendirme (hash) ----------
     #basla #hazirlik #is-sirasi #asama/N #kablolar #kablo/G12[/G12.1] #parcalar #parca/<ad> #kapilar #kapi/N #sorular
     #yazdir (ne basılır) #yazdir/asama/N[/ozet] #yazdir/kesim #yazdir/etiket #yazdir/uc #yazdir/kablo/K #yazdir/kapi/N #yazdir/parca/<ad> #yazdir/tum (70-yazdir.js) */
  /* Eski / kısa adresler (ikinci düzeltme turu, kablocu#12): #sira → #is-sirasi. Adres çubuğu da düzelir. */
  var ROTA_TAKMA = {sira: "is-sirasi", "is-sira": "is-sirasi", asamalar: "is-sirasi"};
  L.rotaCoz = function () {
    var h = location.hash.replace(/^#/, "");
    try { h = decodeURIComponent(h); } catch (e) { /* bozuk kaçış: olduğu gibi */ }
    if (!h) h = "basla";
    var i = h.indexOf("/");
    var r = {ad: i < 0 ? h : h.slice(0, i), arg: i < 0 ? "" : h.slice(i + 1)};
    if (ROTA_TAKMA[r.ad] && !r.arg) {
      r.ad = ROTA_TAKMA[r.ad];
      try { history.replaceState(null, "", "#" + r.ad); } catch (e) { /* file:// izin vermezse adres eski kalır */ }
    }
    return r;
  };
  L.ciz = L.ciz || {};
  L.goster = function () {
    var r = L.rotaCoz(), f = L.sayfalar[r.ad], kok = document.getElementById("uygulama"), sonuc;
    if (!f) { f = L.sayfalar.bulunamadi; }
    try { sonuc = f(r.arg, r.ad); }
    catch (e) {
      sonuc = {baslik: "Hata", html: '<div class="sayfa"><div class="kart"><h2>Bu sayfa çizilemedi</h2><p>' + L.e(e && e.message) + "</p></div></div>"};
      L.hataBildir(e);
    }
    kok.innerHTML = sonuc.html;
    document.title = (sonuc.baslik ? sonuc.baslik + " · " : "") + "Lale kablolama";
    document.querySelectorAll("#bolumler a").forEach(function (a) {
      var etkin = a.getAttribute("data-bolum") === (sonuc.bolum || r.ad);
      a.classList.toggle("etkin", etkin);
      if (etkin) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    L.seritOrtala();
    var alt = document.getElementById("alt-cubuk");
    if (sonuc.altCubuk) { alt.innerHTML = sonuc.altCubuk; alt.hidden = false; } else { alt.innerHTML = ""; alt.hidden = true; }
    L.bagla(kok); L.bagla(alt);
    L.cizimleriYap(kok);
    if (sonuc.sonra) sonuc.sonra(kok);
    L.kayarIsaretle(kok);
    if (!sonuc.kaydirma) window.scrollTo(0, 0);
    L.genelIlerleme();
  };
  L.cizimleriYap = function (kok) {
    (kok || document).querySelectorAll("[data-ciz]").forEach(function (el) {
      var f = L.cizimler[el.getAttribute("data-ciz")];
      if (!f) return;
      try { f(el); } catch (e) { el.innerHTML = '<p class="bos-not">Çizim yapılamadı: ' + L.e(e.message) + "</p>"; L.hataBildir(e); }
    });
  };
  /* Yana kayan çizim kutularına gölge ve "yana kaydır" notu (telefonda çizim kendi kutusunda kayar). */
  L.kayarIsaretle = function (kok) {
    (kok || document).querySelectorAll(".cizim-kutu,.yuz-kutu,.bara-kutu").forEach(function (el) {
      var kayar = el.scrollWidth > el.clientWidth + 2;
      el.classList.toggle("kayar", kayar);
      var n = el.nextElementSibling, varNot = n && n.classList && n.classList.contains("kayar-not");
      if (kayar && !varNot) el.insertAdjacentHTML("afterend", '<p class="kayar-not">Çizim yana kayar: parmağınla sürükle.</p>');
      if (!kayar && varNot) n.parentNode.removeChild(n);
    });
  };
  /* Üst şerit dar ekranda yana kayar: sağda / solda gizli sekme varsa kenarda solma ve ok ipucu (kayar-sag / kayar-sol). */
  L.seritIpucu = function () {
    var n = document.getElementById("bolumler"); if (!n) return;
    var tasar = n.scrollWidth > n.clientWidth + 2;
    n.classList.toggle("kayar-sag", tasar && n.scrollLeft + n.clientWidth < n.scrollWidth - 4);
    n.classList.toggle("kayar-sol", tasar && n.scrollLeft > 4);
  };
  /* Dar ekranda etkin sekme şeridin ortasına kayar (sayfa değişince ve genişlik değişince; gorsel#12). */
  L.seritOrtala = function () {
    var p = document.getElementById("bolumler"), a = p && p.querySelector("a.etkin");
    if (a && p.scrollWidth > p.clientWidth) p.scrollLeft = Math.max(0, a.offsetLeft - p.offsetLeft - (p.clientWidth - a.offsetWidth) / 2);
    L.seritIpucu();
  };
  (function () {   // betik gövdenin sonunda: şerit zaten var
    var bag = function () { var n = document.getElementById("bolumler"); if (n) n.addEventListener("scroll", L.seritIpucu, {passive: true}); };
    if (document.getElementById("bolumler")) bag(); else document.addEventListener("DOMContentLoaded", bag);
  })();
  var boyutZaman = null, sonGenislik = 0;
  window.addEventListener("resize", function () {
    L.seritIpucu();
    if (Math.abs(window.innerWidth - sonGenislik) < 8) return;
    clearTimeout(boyutZaman);
    boyutZaman = setTimeout(function () { sonGenislik = window.innerWidth; var k = document.getElementById("uygulama"); L.cizimleriYap(k); L.kayarIsaretle(k); L.seritOrtala(); }, 150);
  });
  L.hatalar = [];
  L.hataBildir = function (e) {
    L.hatalar.push(String(e && (e.stack || e.message) || e));
    document.documentElement.setAttribute("data-hata", String(L.hatalar.length));
    if (window.console) console.error(e);
  };
  window.addEventListener("error", function (ev) { L.hataBildir(ev.error || ev.message); });

  /* ---------- tema: her basış o an görünen temanın tersine geçer (açık ↔ koyu); "sistem" yalnız başlangıç değeridir ---------- */
  L.tema = {
    ad: {acik: "açık", koyu: "koyu"},
    simdiki: "sistem",
    gorunen: function (t) {   // sistem ise işletim sisteminin tercihi
      if (t === "acik" || t === "koyu") return t;
      try { return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "koyu" : "acik"; } catch (e) { return "acik"; }
    },
    uygula: function (t) {
      var h = document.documentElement;
      this.simdiki = t;
      if (t === "acik") h.setAttribute("data-theme", "light"); else if (t === "koyu") h.setAttribute("data-theme", "dark");
      else h.removeAttribute("data-theme");
      var b = document.getElementById("tema-dugme");
      if (b) {
        var g = this.gorunen(t), ters = g === "koyu" ? "acik" : "koyu";
        b.title = "Şu an " + this.ad[g] + " tema" + (t === "sistem" ? " (sistemden)" : "") + ". Bas: " + this.ad[ters] + " temaya geç.";
        b.setAttribute("aria-label", b.title);
        var s = b.querySelector(".tema-ad"); if (s) s.textContent = this.ad[ters];
      }
    },
    baslat: function () {
      var t = L.tercih.al("tema", "sistem");
      var m = /[?&]tema=(acik|koyu|sistem)/.exec(location.search); if (m) t = m[1];   // ekran görüntüsü için ?tema=koyu
      this.uygula(t);
      var self = this, b = document.getElementById("tema-dugme");
      if (b) b.addEventListener("click", function () {
        var nxt = self.gorunen(self.simdiki) === "koyu" ? "acik" : "koyu";   // ilk basışta da görünür değişiklik
        L.tercih.koy("tema", nxt); self.uygula(nxt); L.cizimleriYap(document.getElementById("uygulama"));
      });
    }
  };

  /* ---------- arama ---------- */
  /* Parça takma adları: kablocunun ağzındaki ad ("mantar", "motor sürücü", "Pi") parça sayfasını bulsun. Yalnız arama anahtarıdır, bilgi değildir. */
  var TAKMA = [[/^Acil stop mantarı$/, ["mantar", "acil stop", "acil stop düğmesi", "e-stop"]], [/^Acil stop düğümü/, ["acil stop kartı", "düğüm kartı", "mantar NC"]],
    [/^Raspberry Pi/, ["Pi", "Pi 5", "raspberry"]], [/^BTS7960/, ["motor sürücü", "BTS", "IBT-2"]], [/^XL4016/, ["regülatör", "düşürücü", "buck", "servo besleme"]],
    [/^D24V50F5$/, ["Pi regülatörü", "Pololu", "kafa 5 V"]], [/^SY8205$/, ["ekran regülatörü", "QLED 5 V"]], [/^JGB37/, ["motor", "teker motoru", "enkoder"]],
    [/^Röle K1$/, ["K1", "K1 rölesi", "ana röle"]], [/^Ön şarj kartı$/, ["K2", "K2 rölesi", "ön şarj", "5,6 Ω"]], [/^Yıldız barası$/, ["GND bara", "toprak barası", "eksi bara", "Y1", "Y3"]],
    [/^Anahtarlı bara$/, ["artı bara", "+12 V bara", "A1", "A3"]], [/^Sigorta kutusu$/, ["sigorta", "sigortalar"]], [/^Ana sigorta yuvası$/, ["ana sigorta", "30 A sigorta"]],
    [/^Ana anahtar$/, ["anahtar", "şalter", "güç anahtarı"]], [/^XT60E-F/, ["şarj", "şarj girişi", "şarj soketi"]], [/^XT60/, ["XT60", "akü fişi"]],
    [/^PCA9685$/, ["servo sürücü", "PCA"]], [/servosu$/, ["servo"]], [/^HC-SR04/, ["sonar", "mesafe sensörü"]], [/^ESP32$/, ["mikrodenetleyici", "ESP"]],
    [/^Dağıtım kartı/, ["servo dağıtım", "dağıtım"]], [/^Göğüs/, ["göğüs"]], [/^QLED$/, ["kafa ekranı", "ekran"]], [/^Akü$/, ["batarya", "LiFePO4"]]];
  L.ara = {
    dizin: null,
    kur: function () {
      var D = [];
      function ekle(tur, etiket, alt, href, anahtarlar, oncelik) {
        D.push({tur: tur, etiket: etiket, alt: alt, href: href, anahtar: anahtarlar.map(L.sade).filter(Boolean), oncelik: oncelik || 0});
      }
      /* güvenlik süzgeçleri: "acil", "canlı" araması Kablolar listesinin süzgecini açar */
      var say = function (f) { return L.M.kablolar.filter(f).length; };
      ekle("liste", "Acil stopta ENERJİLİ kablolar", say(function (k) { return k.acil_stopta_enerjili && k.acil_stopta_enerjili.deger; }) + " kablo: mantara basınca da gerilimli",
        "#kablolar/acil-enerjili", ["acil stopta enerjili", "acil", "acil stop", "enerjili"], 4);
      ekle("liste", "Acil stopta enerjisiz kablolar", say(function (k) { return k.acil_stopta_enerjili && !k.acil_stopta_enerjili.deger; }) + " kablo: mantara basınca gerilim kesilir",
        "#kablolar/acil-enerjisiz", ["acil stopta enerjisiz", "acil", "acil stop", "enerjisiz"], 3);
      ekle("liste", "Ana anahtar OFF iken de canlı kablolar", say(function (k) { return k.ana_anahtar_kapaliyken_canli && k.ana_anahtar_kapaliyken_canli.deger; }) +
        " kablo: akü takılıyken hep gerilimli", "#kablolar/canli", ["ana anahtar OFF iken de canlı", "ana anahtar kapalıyken de canlı", "canlı", "ana anahtar", "her zaman enerjili"], 3);
      /* baskı yolları: "yazdır", "kesim listesi", "etiket", "föy" araması Yazdır sayfalarını bulur */
      ekle("yazdır", "Yazdır: ne basılır", "aşama föyü, kesim listesi, etiket listesi, tek kart", "#yazdir", ["yazdır", "baskı", "kâğıt", "print"], 3);
      ekle("yazdır", "Kesim listesi (yazdır)", "bütün teller, satır başına bir damar, kesildi ☐", "#yazdir/kesim", ["kesim listesi", "kesim", "yazdır kesim"], 2);
      ekle("yazdır", "Etiket yazma listesi (yazdır)", "banda yazılacak metinler, uç başına yazıldı ☐", "#yazdir/etiket", ["etiket listesi", "etiket", "yazdır etiket"], 2);
      ekle("yazdır", "Uç malzemesi (yazdır)", "pabuç, uç türü, klemens, ara eleman, makaron", "#yazdir/uc", ["uç malzemesi", "pabuç listesi", "yazdır uç"], 1);
      L.M.asamalar.forEach(function (a) {
        ekle("yazdır", "Aşama " + a.no + " föyü (yazdır)", L.temiz(L.gor(a, "ad")), "#yazdir/asama/" + a.no, ["föy " + a.no, "aşama föyü " + a.no, "yazdır aşama " + a.no], 0);
      });
      L.M.genel_kurallar.forEach(function (g) {
        var km = L.temiz(L.gor(g, "kural")), ilk = (/^.*?[.:](?=\s|$)/.exec(km) || [km])[0];
        ekle("kural", "Genel kural " + g.no, ilk, L.href.kural(g.no), ["kural " + g.no, km], 0);
      });
      L.M.asamalar.forEach(function (a) {
        ekle("aşama", "Aşama " + a.no, L.temiz(L.gor(a, "ad")), L.href.asama(a.no), ["aşama " + a.no, L.gor(a, "ad")], 2);
      });
      L.M.kapilar.forEach(function (g) {
        var an = ["kapı " + g.no, L.gor(g, "ad")];
        g.olcumler.forEach(function (o) { an.push(L.gor(o, "ne")); });
        ekle("kapı", "Kapı " + g.no, L.temiz(L.gor(g, "ad")).replace(/^Kapı \d+:\s*/, "") + (g.enerji_var ? " · enerji var" : ""), L.href.kapi(g.no), an, 1);
      });
      L.M.kablolar.forEach(function (k) {
        var kan = [k.kimlik, L.gor(k, "ad"), k.devre, k.demet, k.demet_ad];
        if (k.koruma && k.koruma.kimlik) kan.push(k.koruma.kimlik, k.koruma.gosterim || "");
        k.damarlar.forEach(function (d) { (d.ara_elemanlar || []).forEach(function (x) { kan.push(x.ad || "", x.deger || ""); }); });
        var kb = k.karar_bekliyor && k.karar_bekliyor.deger ? k.karar_bekliyor : null;
        var kalt = (kb ? "KARAR BEKLİYOR (" + (kb.damarlar || []).join(", ") + "): bağlama · " : "") + L.gor(k, "ad") +
          (k.koruma && k.koruma.kimlik ? " · " + (k.koruma.gosterim || k.koruma.kimlik) : "");
        if (kb) kan.push("karar bekliyor");
        ekle("kablo", k.kimlik, kalt, L.href.kablo(k.kimlik), kan, 3);
        k.damarlar.forEach(function (d) {
          var an = [d.etiket, d.etiket.replace(".", " "), L.damarAd(d)];
          ["a", "b"].forEach(function (s) {
            var u = d.uclar[s];
            if (u.gpio != null) an.push("GPIO " + u.gpio, "gpio" + u.gpio, "D" + u.gpio, "IO" + u.gpio);
            if (u.pca_kanal != null) an.push("kanal " + u.pca_kanal, "PCA " + u.pca_kanal, "PCA kanal " + u.pca_kanal);
          });
          var ta = L.taraflar(d), dkb = d.karar_bekliyor && d.karar_bekliyor.deger;
          an.push(L.gor(k, "ad"));   // çok sözcüklü arama ("şarj +") damarı kablonun adıyla da bulur
          if (dkb) an.push("karar bekliyor");
          ekle("damar", d.etiket, (dkb ? "KARAR BEKLİYOR: bağlama · " : "") + L.damarAd(d) + " · " + L.parcaAd(ta.A.parca) + " " + (L.ucOzet(ta.A).buyuk || "?") + " → " +
            L.parcaAd(ta.B.parca) + " " + (L.ucOzet(ta.B).buyuk || "?"), L.href.kablo(k.kimlik, d.etiket), an, 2);
          /* ara eleman (diyot, direnç, hat sigortası) ayrı sonuç: hangi hatta, durumu ne (iki 1N5819 karışmasın; R5) */
          (d.ara_elemanlar || []).forEach(function (x) {
            var ad = L.araAd(x, d);
            ekle("ara eleman", ad, L.gor(k, "ad") + " · " + d.etiket, L.href.kablo(k.kimlik, d.etiket),
              [x.ad || "", x.deger || "", ad, /^1N\d/.test(x.deger || "") ? "diyot" : /Ω/.test(x.deger || "") ? "direnç" : "sigorta"], 4);
          });
        });
      });
      L.M.parcalar.forEach(function (p) {
        var pan = [p.ad, p.model, p.konum && p.konum.bolge, p.ad.replace(/\d{3,}\s*/g, "")];   // "BTS sol" → BTS7960 sol
        TAKMA.forEach(function (t) { if (t[0].test(p.ad)) pan = pan.concat(t[1]); });
        var sig = (p.sigorta || []).filter(function (f) { return !f.bos; });
        (p.sigorta || []).forEach(function (f) { pan.push(f.yuva, f.gosterim || "", f.yuva + " sigortası"); });   // "F3" araması sigorta kutusunu bulur
        var palt = L.temiz(L.gor(p, "model")) + " · " + p.tel_sayisi + " tel" +
          (sig.length ? " · " + sig.map(function (f) { return f.yuva + " " + L.sayi(f.akim_a) + " A"; }).join(", ") : "");
        if (p.ad_gorunen && p.ad_gorunen !== p.ad) pan.push(p.ad_gorunen);
        if (p.fiziksel_yer && p.fiziksel_yer.metin) pan.push(p.fiziksel_yer.metin);
        ekle("parça", L.parcaAd(p.ad), palt, L.href.parca(p.ad), pan, 3);
        (p.sigorta || []).forEach(function (f) {   // her yuva ayrı sonuç: "F3 sigortası (5 A) · kafa dalı"
          ekle("sigorta", f.gosterim || f.yuva, (f.bos ? "yedek, boş yuva" : L.temiz(f.besledigi || "")) + " · Sigorta kutusu", L.href.parca(p.ad), [f.yuva, f.gosterim || ""], 4);
        });
        p.yuz_uclari.forEach(function (u) {
          if (!u.kart_yazisi || !u.kullanan.length) return;
          ekle("uç", L.parcaAd(p.ad) + " · " + u.kart_yazisi, u.kullanan.join(", "), L.href.parca(p.ad), [p.ad + " " + u.kart_yazisi, u.kart_yazisi], 1);
        });
      });
      this.dizin = D;
    },
    /* Sorgu sözcükleri ayrı ayrı eşleşir (VE): "sol motor", "şarj artı". "artı / eksi" + / − demektir. */
    sozcukler: function (q) {
      return String(q || "").split(/\s+/).map(function (w) {
        var k = L.kucukHarf(w);
        return k === "artı" || k === "arti" ? "+" : k === "eksi" ? "-" : w;
      }).map(L.sade).filter(Boolean);
    },
    bul: function (q) {
      if (!this.dizin) this.kur();
      var s = L.sade(q); if (!s) return [];
      var soz = this.sozcukler(q), sonuc = [];
      function puan(a, t) { return a === t ? 100 : a.indexOf(t) === 0 ? 60 : a.indexOf(t) > 0 ? 25 : -1; }
      this.dizin.forEach(function (x) {
        var en = -1;
        x.anahtar.forEach(function (a) { var p = puan(a, s); if (p > en) en = p; });
        if (soz.length > 1) {   // her sözcük herhangi bir anahtarda geçmeli; puan en zayıf sözcüğünki
          var en2 = 100;
          soz.forEach(function (t) {
            var b = -1; x.anahtar.forEach(function (a) { var p = puan(a, t); if (p > b) b = p; });
            if (t.length < 2 && b < 100) b = x.anahtar.some(function (a) { return a.indexOf(t) >= 0; }) ? 20 : -1;   // "+" tek başına zayıf
            en2 = Math.min(en2, b);
          });
          if (en2 >= 0 && en2 - 5 > en) en = en2 - 5;
        }
        if (en >= 0) sonuc.push({x: x, p: en + x.oncelik * 4 - Math.min(x.etiket.length, 40) * 0.1});
      });
      sonuc.sort(function (a, b) { return b.p - a.p; });
      return sonuc.slice(0, 40).map(function (r) { return r.x; });
    },
    baslat: function () {
      var gir = document.getElementById("ara-girdi"), kutu = document.getElementById("ara-sonuc"), self = this, secili = -1, son = [];
      function ciz() {
        var q = gir.value.trim();
        if (!q) { kutu.hidden = true; return; }
        son = self.bul(q); secili = son.length ? 0 : -1;
        kutu.innerHTML = son.length ? son.map(function (x, i) {
          var karar = /^KARAR BEKLİYOR|karar bekliyor/.test(x.alt + " " + x.etiket);
          return '<a href="' + x.href + '"' + (i === 0 ? ' class="secili"' : "") + '><span class="tur">' + x.tur + "</span><b>" + L.e(x.etiket) +
            '</b><span class="alt' + (karar ? " karar-yazi" : "") + '">' + L.e(x.alt) + "</span></a>";
        }).join("") : '<div class="yok">Sonuç yok. Kablo kimliği (G12), parça adı (mantar, Pi), sigorta (F3), GPIO 34, kart yazısı ya da iki sözcük (sol motor) dene.</div>';
        kutu.hidden = false;
      }
      /* sayfa değişince (sonuç seçildi, geri tuşu) liste kapanır (kablocu#11) */
      // U12: yeni sayfada arama kutusu boş gelir (eski sorgu sayfalar arasında kalıyordu)
      window.addEventListener("hashchange", function () { kutu.hidden = true; gir.value = ""; if (document.activeElement === gir) gir.blur(); });
      gir.addEventListener("input", ciz);
      gir.addEventListener("focus", function () { if (gir.value.trim()) ciz(); });
      gir.addEventListener("keydown", function (ev) {
        var a = kutu.querySelectorAll("a");
        if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
          if (!a.length) return; ev.preventDefault();
          secili = (secili + (ev.key === "ArrowDown" ? 1 : -1) + a.length) % a.length;
          a.forEach(function (x, i) { x.classList.toggle("secili", i === secili); });
          a[secili].scrollIntoView({block: "nearest"});
        } else if (ev.key === "Enter") {
          if (secili >= 0 && son[secili]) { location.hash = son[secili].href; kutu.hidden = true; gir.blur(); }
        } else if (ev.key === "Escape") { kutu.hidden = true; gir.blur(); }
      });
      kutu.addEventListener("click", function () { kutu.hidden = true; gir.value = ""; });
      document.addEventListener("click", function (ev) { if (!ev.target.closest || !ev.target.closest(".ara")) kutu.hidden = true; });
    }
  };

  L.sayfalar.bulunamadi = function (arg, ad) {
    return {baslik: "Bulunamadı", html: '<div class="sayfa"><div class="kart"><h2>Bu adres rehberde yok</h2><p><code>#' + L.e(ad) +
      (arg ? "/" + L.e(arg) : "") + '</code></p><p><a href="#basla">Başla sayfasına dön</a> ya da üstteki aramayı kullan.</p></div></div>'};
  };
})();
