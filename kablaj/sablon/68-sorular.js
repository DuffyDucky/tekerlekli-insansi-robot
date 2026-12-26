/* 68-sorular.js: Açık sorular (#sorular[/celiski|kayitta-yok|teyit|kayit]). Şartname §3.7 ve §7:
   çelişkiler, kayıtta olmayan bilgiler, teyitler sayaçla; ilerleme kaydı (dışa aktar / içe aktar / sıfırla). */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };
  var NE_ZAMAN = [["teslimde", "Teslimde (malzeme gelince)"], ["takarken", "Takarken"], ["kablajda", "Kablajda (kablo tablosunun tam metni)"], ["ölçerek", "Ölçerek"]];

  function bag(x) {
    if (x.damar) return L.kabloBag(x.kablo, x.damar);
    if (x.kablo) return L.kabloBag(x.kablo);
    if (x.parca) return L.parcaBag(x.parca);
    return "";
  }

  /* İşi durduran çelişki: kablocuya etkisi "dur / kesmeden önce / lehimden önce / takma / yapılamaz" diyorsa ya da kabloya bağlıysa. */
  var DURDURUR = /\b[Dd]ur\b|DUR|kesmeden önce|lehimden önce|karar şart|yapılamaz|kurulamaz|\btakma\b|bilemezsin/;
  function durdurur(c) { return !!(c.kablolar && c.kablolar.length) || DURDURUR.test(L.gor(c, "kablocuya_etkisi") || ""); }
  function celiskiKablolari(c) {
    var ks = (c.kablolar || []).filter(function (k) { return L.kablo[k]; });
    return ks.length ? '<p class="cl-kablo"><span class="ad">kablo kartı</span> ' + ks.map(function (k) { return L.kabloBag(k); }).join(" ") + "</p>" : "";
  }
  function celiskiKutu(c, no) {
    return '<div class="celiski' + (durdurur(c) ? " durdurur" : "") + '" id="celiski-' + no + '"><div class="cl-bas"><span class="cl-no">' + no + "</span><b>" + L.metin(c, "konu", {bagsiz: true}) + "</b>" +
      L.isaret(c.sinif) + (durdurur(c) ? ' <span class="isr dur-isr">işi durdurur</span>' : "") + "</div>" +
      '<p class="cl-etki"><b>Sana etkisi:</b> ' + (L.gor(c, "kablocuya_etkisi") ? L.metin(c, "kablocuya_etkisi") : "yazılı değil") + "</p>" + celiskiKablolari(c) +
      '<div class="cl-ab"><div><span class="ad">bir kaynak</span> ' + L.metin(c, "a") + '</div><div><span class="ad">öbür kaynak</span> ' + L.metin(c, "b") + "</div></div>" +
      L.kaynakDetay([c.gorunen_kaynak || c.kaynaklar || []]) + "</div>";
  }
  /* Sıra: işi durduranlar üstte (kendi içinde kayıt sırası). Numara bu sıradır. */
  function celiskiSirasi(A) {   // kablo kartına bağlı olanlar en üstte, sonra öbür işi durduranlar, sonra kalanlar
    var kablolu = function (c) { return !!(c.kablolar && c.kablolar.length); };
    return A.celiskiler.filter(kablolu).concat(A.celiskiler.filter(function (c) { return !kablolu(c) && durdurur(c); }),
      A.celiskiler.filter(function (c) { return !durdurur(c); }));
  }
  function celiskiler(A) {
    return celiskiSirasi(A).map(function (c, i) { return celiskiKutu(c, i + 1); }).join("");
  }

  /* İşi durduran sorular: kablo kartlarındaki DUR maddeleri (aynı metin bir kez, kabloları yanında), karar bekleyen damarlar, işi durduran çelişkiler. */
  function durduranlar(A) {
    var durlar = [], dz = {}, karar = [];
    L.M.is_sirasi.forEach(function (kid) {
      var k = L.kablo[kid]; if (!k || !k.kart_ek) return;
      (k.kart_ek.dur || []).forEach(function (d) {
        var m = L.gor(d, "metin").replace(/^DUR:?\s*/, "");
        m = m.charAt(0).toLocaleUpperCase("tr") + m.slice(1);
        if (!dz[m]) { dz[m] = {metin: m, sinif: d.sinif, kablolar: [], asama: k.asama.no}; durlar.push(dz[m]); }
        if (dz[m].kablolar.indexOf(kid) < 0) dz[m].kablolar.push(kid);
      });
    });
    karar = L.kararlar();
    var cs = celiskiSirasi(A), dc = cs.filter(durdurur);
    var h = [];
    h.push('<p class="kucuk">Bunlar çözülmeden ilgili kablo kesilmez, lehimlenmez ya da takılmaz. Her madde kendi kablo kartının tepesinde de yazılı. Cevabı bulunca kartta ya da aşağıdaki alana yaz; karar proje sorumlusunun.</p>');
    if (dc.length) h.push('<h3>Kesmeden önce çözülecek çelişkiler (' + dc.length + ")</h3>" + '<ul class="dur-liste">' + dc.map(function (c) {
      var no = cs.indexOf(c) + 1;
      return '<li><span class="dl-bag">' + ((c.kablolar || []).filter(function (k) { return L.kablo[k]; }).map(function (k) { return L.kabloBag(k); }).join(" ") ||
        '<a href="#sorular/celiski-' + no + '">çelişki ' + no + "</a>") + "</span> <b>" + L.metin(c, "konu", {bagsiz: true}) + ":</b> " + L.metin(c, "kablocuya_etkisi") + L.isaret(c.sinif) +
        ' <a class="kucuk atif" href="#sorular/celiski-' + no + '">ayrıntı ›</a></li>';
    }).join("") + "</ul>");
    /* yürüyüş#13: DUR maddeleri "aşama N'den önce" diye gruplu (iş sırasıyla). */
    if (durlar.length) {
      var gr = {}, gs = [];
      durlar.forEach(function (d) { if (!gr[d.asama]) { gr[d.asama] = []; gs.push(d.asama); } gr[d.asama].push(d); });
      gs.sort(function (a, b) { return a - b; });
      h.push('<h3>Kablo kartlarındaki DUR maddeleri (' + durlar.length + ")</h3>" + gs.map(function (no) {
        return '<h4 class="dl-asama"><a href="' + L.href.asama(no) + '">Aşama ' + L.de(no) + "n önce</a> (" + gr[no].length + ")</h4>" +
          '<ul class="dur-liste">' + gr[no].map(function (d) {
            return '<li><span class="dl-bag">' + d.kablolar.map(function (k) { return L.kabloBag(k); }).join(" ") + "</span> " + L.metinS(d.metin) + L.isaretGenel(d.sinif) + "</li>";
          }).join("") + "</ul>";
      }).join(""));
    }
    return {html: h.join(""), say: dc.length + durlar.length, karar: karar.length};
  }

  /* R5: karar bekleyen damarlar modelden (damar.karar_bekliyor; tek uçluysa uç adı). Kablo kartı, aşama listesi ve arama aynı kaynağı kullanır. */
  L.kararlar = function () {
    var r = [];
    L.M.is_sirasi.forEach(function (kid) {
      var k = L.kablo[kid]; if (!k) return;
      k.damarlar.forEach(function (d) {
        var kb = d.karar_bekliyor; if (!kb || !kb.deger) return;
        r.push({kablo: kid, damar: d.etiket, metin: L.gor(kb, "metin") || kb.metin, uc: kb.uc, asama: k.asama.no, sinif: kb.sinif || "bilinmiyor"});
      });
    });
    return r;
  };
  function kararBolumu() {
    var K = L.kararlar();
    if (!K.length) return '<p class="kucuk">Karar bekleyen damar yok.</p>';
    return '<p class="kucuk">Proje sorumlusu karar verene kadar bu damarları <b>bağlama</b>. Kartta kırmızı “karar bekliyor” kutusu durur. Kararı öğrenince alana yaz.</p>' +
      '<ul class="dur-liste karar-liste">' + K.map(function (x) {
        return '<li><span class="dl-bag">' + L.kabloBag(x.kablo, x.damar) + (x.uc ? ' <span class="kucuk">' + e(x.uc) + " ucu</span>" : "") +
          ' <span class="kucuk"><a class="atif" href="' + L.href.asama(x.asama) + '">aşama ' + x.asama + '</a></span></span> <span class="ls-karar"><b>bağlama</b> · karar bekliyor</span> ' +
          L.metinS(x.metin) + L.isaretGenel(x.sinif) + L.yazma("ky:karar:" + x.damar, "karar:", "____") + "</li>";
      }).join("") + "</ul>";
  }
  /* yürüyüş#13: proje sorumlusunun adı / iletişimi (bu tarayıcıda saklanır) ve "dışa aktar → gönder" akışı. */
  function sorumluKutusu() {
    return '<div class="sorumlu-kutu">' + L.yazma("ky:sorumlu", "Proje sorumlusu (ad, telefon ya da e-posta):", "____") +
      '<p class="kucuk">Soru ya da karar gerekince: <a href="#sorular/kayit">İlerleme kaydı</a> › “Dışa aktar” ile dosyayı indir, proje sorumlusuna e-posta ya da mesaj ekiyle gönder; ' +
      "hangi kartta durduğunu yaz. Cevap gelince ilgili “karar” ya da “bulunan” alanına yaz." + L.isaret("oneri") + "</p></div>";
  }

  function kayittaYok(A) {
    var gruplar = {}, sira = [];
    A.kayitta_yok.forEach(function (x) {
      if (!gruplar[x.konu]) { gruplar[x.konu] = []; sira.push(x.konu); }
      gruplar[x.konu].push(x);
    });
    return sira.map(function (konu) {
      var xs = gruplar[konu];
      return '<details class="tg"><summary><span class="tg-ad">' + L.metinS(L.gor(xs[0], "konu") || konu, {bagsiz: true}) + " <small>(" + xs.length + ")</small></span></summary>" + xs.map(function (x) {
        var anahtar = "soru:" + konu + ":" + (x.damar || x.kablo || x.parca || "");
        var mt = L.gor(x, "metin") || "";
        var boy = x.kablo && !x.damar && /^tahmin ≈/.test(mt);
        return '<div class="ky-satir"><span class="ky-bag">' + (bag(x) || "—") + "</span><span>" + L.metinS(boy ? mt.split(":")[0] : mt) + L.isaretTeyit(x.sinif) + "</span>" +
          (boy ? L.yazma("boy:" + x.kablo, "ölçülen:", "____ mm", "number") : L.yazma("ky:" + anahtar, "bulunan:", "____")) + "</div>";
      }).join("") + "</details>";
    }).join("");
  }

  function teyitler(A) {
    L.teyitGrup["teyit-hepsi"] = A.teyitler.map(function (x) { return x.id; });
    var gr = NE_ZAMAN.map(function (z) {
      var xs = A.teyitler.filter(function (x) { return x.ne_zaman === z[0]; });
      return {anahtar: "teyit-" + z[0], baslik: e(z[1]) + " <small>(" + xs.length + ")</small>", maddeler: xs, bag: bag};
    });
    var digerleri = A.teyitler.filter(function (x) { return !NE_ZAMAN.some(function (z) { return z[0] === x.ne_zaman; }); });
    if (digerleri.length) gr.push({anahtar: "teyit-diger", baslik: "Öbür (" + digerleri.length + ")", maddeler: digerleri, bag: bag});
    return '<p class="kucuk">Kablo kartındaki “ÖNCE BAK” ve parça sayfasındaki “TESLİMDE BAK” maddelerinin hepsi. Aynı madde her yerde aynı işareti taşır. ' +
      "“Kablajda” grubu kablo tablosundaki tam metindir; kartta kısaltılmış hali görünür.</p>" + L.teyitGruplari(gr.filter(function (g) { return g.maddeler.length; }));
  }

  function kayitPaneli() {
    return '<p>İşaretlerin, cevapların ve ölçtüğün boylar <b>yalnız bu tarayıcıda</b> ' + (L.depo.kalici ? "saklanıyor." : "<b>saklanamıyor</b> (depolama kapalı; sayfa kapanınca kaybolur).") +
      ' Kayıtlı öğe: <b data-say="depo-say"></b>. Kablo tablosu değişirse (yeni sürüm) kayıt sıfırdan başlar; önce dışa aktar.</p>' +
      '<div class="dugme-satir"><button class="btn ana" type="button" id="disa-dosya">Dışa aktar (dosya indir)</button>' +
      '<button class="btn" type="button" id="disa-kopya">Panoya kopyala</button></div>' +
      '<div class="dugme-satir"><label class="btn" for="ice-dosya">İçe aktar: dosya seç</label><input type="file" id="ice-dosya" accept=".json,application/json,text/plain" hidden>' +
      '<button class="btn" type="button" id="ice-metin">İçe aktar: metin yapıştır</button>' +
      '<button class="btn tehlike-dugme" type="button" id="sifirla">İlerlemeyi sıfırla</button></div>' +
      '<textarea id="aktar-metin" rows="6" hidden spellcheck="false"></textarea><p class="aktar-durum" id="aktar-durum" role="status"></p>' + eskiKayitlar();
  }
  /* Kablo tablosunun eski sürümüne ait kayıtlar (anahtar değişince işaretler kaybolmuş görünür): içe almayı öner. */
  function eskiKayitlar() {
    var r = [];
    try {
      for (var i = 0; i < window.localStorage.length; i++) {
        var k = window.localStorage.key(i);
        if (k && /^lale-kablaj-v/.test(k) && k !== L.depo.anahtar) {
          var n = 0; try { n = Object.keys(JSON.parse(window.localStorage.getItem(k)) || {}).length; } catch (x) { n = 0; }
          if (n) r.push({k: k, n: n});
        }
      }
    } catch (x) { return ""; }
    if (!r.length) return "";
    return '<div class="sari-kutu"><h3>Eski sürüm kaydı bulundu</h3><p>Bu tarayıcıda kablo tablosunun önceki sürümüne ait işaretler var. Kimlikler aynı kaldıysa içe alabilirsin; sonra kartları gözden geçir.</p>' +
      r.map(function (x) { return '<p><button class="btn" type="button" data-eski="' + e(x.k) + '">İçe al: ' + e(x.k) + " (" + x.n + " öğe)</button></p>"; }).join("") + "</div>";
  }
  L.sayaclar["depo-say"] = function () { return String(Object.keys(L.depo.veri).length); };

  function kayitBagla(kok) {
    var ta = kok.querySelector("#aktar-metin"), durum = kok.querySelector("#aktar-durum");
    if (!ta) return;
    function yaz(m, hata) { durum.textContent = m; durum.className = "aktar-durum" + (hata ? " hata" : " tamam"); }
    function yukle(metin) {
      if (!metin || !metin.trim()) { yaz("Metin boş.", true); return; }
      if (Object.keys(L.depo.veri).length && !confirm("İçe aktarılan kayıt şimdiki işaretlerin yerine geçecek. Devam edilsin mi?")) return;
      try { var r = L.depo.ice(metin); yaz("Yüklendi: " + Object.keys(L.depo.veri).length + " öğe." + (r.uyari ? " " + r.uyari : ""), !!r.uyari); }
      catch (x) { yaz("Yüklenemedi: " + x.message, true); }
    }
    kok.querySelector("#disa-dosya").addEventListener("click", function () {
      var metin = L.depo.disa(), ad = "lale-kablaj-ilerleme-" + new Date().toISOString().slice(0, 10) + ".json";
      try {
        var url = URL.createObjectURL(new Blob([metin], {type: "application/json"})), a = document.createElement("a");
        a.href = url; a.download = ad; document.body.appendChild(a); a.click(); document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
        yaz("İndirildi: " + ad + " (" + Object.keys(L.depo.veri).length + " öğe).");
      } catch (x) { ta.hidden = false; ta.value = metin; yaz("Dosya indirilemedi; metni elle kopyala.", true); }
    });
    kok.querySelector("#disa-kopya").addEventListener("click", function () {
      var metin = L.depo.disa(); ta.hidden = false; ta.value = metin; ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (x) { ok = false; }
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(function () { yaz("Panoya kopyalandı."); }, function () { if (!ok) yaz("Kopyalanamadı; kutudaki metni elle kopyala.", true); });
      yaz(ok ? "Panoya kopyalandı." : "Kutudaki metni elle kopyala.", !ok);
    });
    kok.querySelector("#ice-dosya").addEventListener("change", function (ev) {
      var f = ev.target.files && ev.target.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { yukle(String(r.result)); ev.target.value = ""; };
      r.onerror = function () { yaz("Dosya okunamadı.", true); };
      r.readAsText(f);
    });
    kok.querySelector("#ice-metin").addEventListener("click", function () {
      if (ta.hidden || !ta.value.trim() || ta.getAttribute("data-mod") !== "ice") {
        ta.hidden = false; ta.value = ""; ta.setAttribute("data-mod", "ice"); ta.placeholder = "Dışa aktarılan metni buraya yapıştır, sonra yeniden “İçe aktar: metin yapıştır”a bas.";
        ta.focus(); yaz("Metni yapıştır."); return;
      }
      yukle(ta.value);
    });
    kok.querySelectorAll("[data-eski]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v; try { v = JSON.parse(window.localStorage.getItem(b.getAttribute("data-eski"))); } catch (x) { v = null; }
        if (!v) { yaz("Eski kayıt okunamadı.", true); return; }
        yukle(JSON.stringify({anahtar: b.getAttribute("data-eski"), veri: v}));
      });
    });
    kok.querySelector("#sifirla").addEventListener("click", function () {
      var n = Object.keys(L.depo.veri).length;
      if (!n) { yaz("Kayıt zaten boş."); return; }
      if (confirm(n + " kayıtlı öğe (işaretler, cevaplar, ölçülen boylar) silinsin mi? Geri alınamaz; önce dışa aktarman önerilir.")) { L.depo.sifirla(); yaz("Sıfırlandı."); }
    });
  }

  var BOL = [["kararlar", "Karar bekleyenler"], ["durduran", "İşi durduranlar"], ["celiski", "Çelişkiler"],["kayitta-yok", "Kayıtta olmayanlar"], ["teyit", "Teyit maddeleri"], ["kayit", "İlerleme kaydı"]];
  L.sayfalar.sorular = function (arg) {
    var A = L.M.acik, h = [], dur = durduranlar(A);
    h.push('<div class="sayfa"><h1 class="kb-baslik">Açık sorular</h1><p class="kb-alt">Kaynakların çeliştiği, kayıtta olmayan ve yerinde bakılacak her şey. ' +
      "Cevabı bulunca yaz; proje sorumlusu kayda işler.</p>");
    h.push('<div class="rozetler">' + L.rozet("<b>" + dur.karar + "</b> karar bekliyor", "tehlike") + L.rozet("<b>" + dur.say + "</b> işi durduran", "tehlike") +L.rozet("<b>" + A.celiskiler.length + "</b> çelişki", "uyari") +
      L.rozet("<b>" + A.kayitta_yok.length + "</b> kayıtta yok", "") + L.rozet('teyit: <b data-say="teyit-say" data-arg="teyit-hepsi"></b> bakıldı', "bilgi") + "</div>");
    h.push('<nav class="ic-icerik ekran-yalniz" aria-label="Bölümler">' + BOL.map(function (b) { return '<a href="#sorular/' + b[0] + '">' + e(b[1]) + "</a>"; }).join("") + "</nav>");
    h.push(sorumluKutusu());
    h.push('<section class="kart durduran-kart" id="bl-kararlar"><h2>Karar bekleyen damarlar (' + L.kararlar().length + ")</h2>" + kararBolumu() + "</section>");
    h.push('<section class="kart durduran-kart" id="bl-durduran"><h2>İşi durduran sorular (' + dur.say + ")</h2>" + dur.html + "</section>");
    h.push('<section class="kart" id="bl-celiski"><h2>Çelişkiler (' + A.celiskiler.length + ")</h2><p class=\"kucuk\">İki kaynak farklı söylüyor. “Sana etkisi” satırı ne yapacağını söyler. İşi durduranlar üstte.</p>" + celiskiler(A) + "</section>");
    h.push('<section class="kart" id="bl-kayitta-yok"><h2>Kayıtta olmayanlar (' + A.kayitta_yok.length + ")</h2><p class=\"kucuk\">Hiçbir kaynakta yazmayan bilgi. Yerinde bulduğunu yaz.</p>" + kayittaYok(A) + "</section>");
    h.push('<section class="kart" id="bl-teyit"><h2>Teyit maddeleri (' + A.teyitler.length + ")</h2>" + teyitler(A) + "</section>");
    h.push('<section class="kart ekran-yalniz" id="bl-kayit"><h2>İlerleme kaydı</h2>' + kayitPaneli() + "</section>");
    h.push("</div>");
    return {baslik: "Açık sorular", bolum: "sorular", html: h.join(""), kaydirma: !!arg, sonra: function (kok) {
      kayitBagla(kok);
      if (arg) {
        var id = arg.replace(/[^\w-]/g, ""), el = kok.querySelector("#bl-" + id) || kok.querySelector("#" + id);
        if (el) { if (/^celiski-/.test(id)) el.classList.add("hedef-vurgu"); el.scrollIntoView({block: "start"}); } else window.scrollTo(0, 0);
      }
    }};
  };
})();
