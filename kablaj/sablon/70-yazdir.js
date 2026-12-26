/* 70-yazdir.js: Yazdır (şartname §8; düzeltme turları K15 ve R11). Kablocu tezgâhta kâğıtla çalışır: her yol yalnız gerekeni basar.
   #yazdir                 ne basılır (seçim sayfası; üst şeritteki "Yazdır"): her seçeneğin sayfa sayısı (≈, 71-sayfa.js), "en az kâğıt" ve "tam kâğıt" setleri
   #yazdir/asama/N[/ozet]  aşama föyü: ön sayfa ("Başlamadan: Kapı N−1 geçti ☐", aşama, DUR, uç listeleri, özet tablosu, kesim satırları) → kartlar →
                           kapı formu (yeni sayfada) → "bu föyde geçen kurallar" (kartsız aşamada ve 9+ ölçümlü kapıda kurallar kapıdan önce);
                           /ozet = kartsız (yalnız özet + kapı + kurallar). Föyde tekrar eden not / teyit / yapılış bir kez basılır (tekrarGizle).
   #yazdir/kesim           sıkı kesim listesi                #yazdir/etiket   etiket yazma listesi      #yazdir/uc   uç malzemesi + makaron
   #yazdir/kablo/K         tek kart                          #yazdir/kapi/N   tek kapı                   #yazdir/parca/<ad>   tek parça
   #yazdir/kurallar        sağ / sol, güvenlik ve 20 genel kural, kendini koru, işaretler, sözlük (çizimsiz; işe başlamadan bir kez)
   #yazdir/tum             bütün rehber
   Kart baskıda bir tabloya sarılır: thead her devam sayfasında "X01 (devam)" yazar (ilk sayfada kartın başlığı üstüne biner).
   Damar bloğunda A | B uçları da bir tablo satırına konur (.yz-ucikili): satır sayfa arasında iki sütunu birlikte böler (flex / ızgara bindiriyordu).
   Kutular varsayılan boş basılır (isteğe bağlı işaretlerle). Altbilgi @page kenar kutusunda: ne basıldığı (kart kimliği, aşama), sürüm, sayfa n / N.
   Baskıdaki her çizimde yazı ≥ 7 pt: bağlantı çizimi 680 px'te yeniden çizilir (1:1); parça yüzü sığdırılır, sığmazsa yan basılır, o da
   olmazsa basılmaz (yerine not). Tarayıcının kendi Yazdır'ı (Ctrl+P) da aynı sığdırmayı yapar (beforeprint / afterprint).
   Baskı biçimi yazdir.css; baskı kabı sınıfı .yz-icerik (eski .yz-govde, parça yüzü gövdesiyle çakışıyordu: yazılar kontürlü basılıyordu). */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };
  var PT = 0.75, EN_AZ_PT = 7, BASKI_EN = 680, BASKI_BOY = 700, YAN_BOY = 960;   // px (96 dpi; A4 içi ≈ 725 × 1040 px)

  /* ---------- sayfa sayıları: 71-sayfa.js (kablaj/sayfa_olc.py ölçer ve yazar); yoksa sayı gösterilmez ---------- */
  function SS() { return L.BASKI_SAYFA || {}; }
  function sy(n) { return n ? "≈ " + n + " s." : ""; }
  function syk(n) { return n ? ' · <small class="yzm-s">' + sy(n) + "</small>" : "."; } /* "s." cümleyi bitirir; sayı yoksa nokta */
  L.baskiSetleri = function () {
    var S = SS(), A = L.M.asamalar, foy = 0, ozet = 0, tam = true;
    A.forEach(function (a) {
      var f = (S.asama || {})[a.no], o = a.kablo_sayisi ? (S.ozet || {})[a.no] : f;
      if (!f || !o) tam = false;
      foy += f || 0; ozet += o || 0;
    });
    var et = S.etiket || 0, uc = S.uc || 0, ke = S.kesim || 0, ku = S.kurallar || 0;
    if (!et || !uc || !ke || !ku) tam = false;
    return {olculdu: tam, foy: foy, ozet: ozet, enAz: ozet + et + uc, tamKagit: foy + ke + et + uc + ku, kesim: ke, etiket: et, uc: uc, kurallar: ku, tum: S.tum || 0};
  };

  /* ---------- altbilgi ---------- */
  function cssMetin(s) { return '"' + String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, " ") + '"'; }
  L.baskiAltbilgi = function (ek) {
    var m = L.M.meta, eski = document.getElementById("baski-altbilgi");
    if (eski) eski.parentNode.removeChild(eski);
    var st = document.createElement("style");
    st.id = "baski-altbilgi";
    st.textContent = "@page{size:A4;margin:9mm 9mm 12mm 9mm;" +
      "@bottom-left{content:" + cssMetin("Lale kablolama" + (ek ? " · " + ek : "") + " · kablo tablosu sürüm " + m.kablolar_surum + " (" + m.kablolar_tarih + ") · üretim " +
        String(m.uretim_zamani).replace("T", " ").slice(0, 16)) + ";font:8pt system-ui,sans-serif;color:#222}" +
      "@bottom-right{content:\"sayfa \" counter(page) \" / \" counter(pages);font:8pt system-ui,sans-serif;color:#222}}";
    document.head.appendChild(st);
  };
  /* Tarayıcının kendi Yazdır'ı (Ctrl+P): altbilgiye o an açık sayfanın kimliği yazılır. */
  function rotaEki() {
    var r = L.rotaCoz(), a = r.arg.split("/")[0];
    if (r.ad === "yazdir") return L._yzEk || "";
    return {kablo: "kablo " + a, asama: "aşama " + a, kapi: "kapı " + a, parca: "parça " + r.arg, hazirlik: "Hazırlık", basla: "Başla",
      kapilar: "kontrol kapıları", sorular: "açık sorular", "is-sirasi": "iş sırası", kablolar: "kablo listesi", parcalar: "parça listesi"}[r.ad] || "";
  }

  /* ---------- çizim yazısı ≥ 7 pt (R11) ---------- */
  function enKucukYazi(svg) {   // px, SVG kullanıcı biriminde (hesaplanan stil)
    var m = Infinity;
    svg.querySelectorAll("text").forEach(function (t) { var f = parseFloat(window.getComputedStyle(t).fontSize); if (f && f < m) m = f; });
    return m === Infinity ? 0 : m;
  }
  function yanCevir(svg, s) {   // saat yönünün tersine 90°: okumak için kâğıt saat yönünde çevrilir
    var vb = svg.viewBox.baseVal, W = vb.width, H = vb.height, ns = "http://www.w3.org/2000/svg";
    var g = document.createElementNS(ns, "g");
    g.setAttribute("transform", "translate(" + (-vb.y) + "," + (W + vb.x) + ") rotate(-90)");
    while (svg.firstChild) g.appendChild(svg.firstChild);
    svg.appendChild(g);
    svg.setAttribute("viewBox", "0 0 " + H + " " + W);
    svg.setAttribute("width", Math.floor(H * s)); svg.setAttribute("height", Math.floor(W * s));
    svg.style.width = Math.floor(H * s) + "px"; svg.style.height = "auto"; svg.style.maxWidth = "none"; svg.style.maxHeight = "none";
  }
  /* Parça yüzü çizimlerini baskı boyuna getirir. geri verilirse (Ctrl+P) eski hâl için [öğe, html] eklenir.
     Sığmayan: parça föyünde yan basılır; kartta (ve yan da sığmazsa) basılmaz, yerine not. */
  L.yuzBaskiSigdir = function (kok, geri) {
    var basilan = 0, dusen = [];
    kok.querySelectorAll(".yuz-kutu svg, .yk-svg svg").forEach(function (svg) {
      if (svg.getAttribute("data-yz-sigdi")) return;
      var vb = svg.viewBox && svg.viewBox.baseVal; if (!vb || !vb.width) return;
      var f = enKucukYazi(svg); if (!f) return;
      var kartta = !!svg.closest(".kb-yuzler"), kap = svg.closest(".yk-cizim") || svg.closest(".yuz-kutu") || svg.parentNode;
      if (geri) geri.push([kap, kap.innerHTML, kap.className]);
      var s = Math.min(1, BASKI_EN / vb.width, BASKI_BOY / vb.height);
      if (f * s * PT >= EN_AZ_PT) {
        svg.style.width = Math.floor(vb.width * s) + "px"; svg.style.height = "auto"; svg.style.maxWidth = "none"; svg.style.maxHeight = "none";
        svg.setAttribute("data-yz-sigdi", "1"); kap.classList.remove("olcek-kucuk");
        var yk = svg.closest(".yk"); if (yk && vb.width * s > 330) yk.classList.add("yz-tam");
        basilan++; return;
      }
      var s2 = Math.min(1, BASKI_EN / vb.height, YAN_BOY / vb.width);
      if (!kartta && f * s2 * PT >= EN_AZ_PT) {
        yanCevir(svg, s2); svg.setAttribute("data-yz-sigdi", "1");
        kap.classList.add("yz-yan");
        kap.insertAdjacentHTML("afterbegin", '<p class="yz-yan-not">Çizim yan basıldı: okumak için kâğıdı saat yönünde çevir.</p>');
        /* parça föyünde yan çizim kendi sayfasına, föyün sonuna (ilk sayfa boş kalmasın); lejantı da yanına */
        var pk = kap.closest(".yz-parca"), py = kap.closest(".pr-yuz");
        if (!geri && pk && py) {
          var lj = py.parentNode.querySelector(".yz-lejant");
          py.insertAdjacentHTML("beforebegin", '<p class="yz-yan-yer">Kart yüzü çizimi bu föyün son sayfasında (yan basıldı).</p>');
          py.classList.add("yz-yan-son");
          pk.appendChild(py);
          if (lj) py.appendChild(lj.cloneNode(true));
        }
        basilan++; return;
      }
      dusen.push(svg.getAttribute("aria-label") || "");
      kap.classList.add("yz-dustu");
      kap.innerHTML = '<p class="yz-dustu-not">Bu çizimin yazısı kâğıtta 7 pt’den küçük çıkıyor: basılmadı. ' +
        (kartta ? "Uç şeridine ve kart üstündeki yazıya bak; çizim ekranda (parça sayfası)." : "Uçların yeri aşağıdaki uç tablosunda yazılı; çizim ekranda.") + "</p>";
    });
    /* kartın "parça yüzleri" notu: çizim kâğıtta yoksa "resimdeki gibi tutunca" basılmaz (R11) */
    kok.querySelectorAll(".kb-yuzler").forEach(function (b) {
      var not = b.querySelector(".yk-not"); if (!not) return;
      if (geri) geri.push([not, not.innerHTML, not.className]);
      if (!b.querySelector("svg[data-yz-sigdi]")) not.innerHTML = "Bu kâğıtta parça çizimi yok: teli kart üstündeki yazıya göre tak; yazısız uçta uç şeridindeki kenar ve sıraya bak.";
    });
    return {basilan: basilan, dusen: dusen};
  };

  /* ---------- Ctrl+P: ekran sayfası basılırken çizimler baskı boyunda, aşama sayfasında föy uyarısı ---------- */
  var ctrlp = null;
  window.addEventListener("beforeprint", function () {
    if (!L.M) return;
    L.baskiAltbilgi(rotaEki());
    var r = L.rotaCoz(), kok = document.getElementById("uygulama");
    if (r.ad === "yazdir" || !kok || ctrlp) return;
    ctrlp = [];
    document.documentElement.classList.add("yz-ctrlp");
    kok.querySelectorAll(".cizim-kutu[data-kablo]").forEach(function (el) {
      var k = L.kablo[el.getAttribute("data-kablo")]; if (!k) return;
      ctrlp.push([el, el.innerHTML, el.className]);
      try { el.innerHTML = L.ciz.baglanti(k, el.closest(".ornek-cerceve") ? 600 : BASKI_EN, {baski: true}); } catch (er) { L.hataBildir(er); }
    });
    try { L.yuzBaskiSigdir(kok, ctrlp); } catch (er) { L.hataBildir(er); }
    kok.querySelectorAll("a.ot-bag").forEach(function (x) { ctrlp.push([x, x.innerHTML, x.className]); tarifYazi(x); });
    var a = r.ad === "asama" && L.asama[r.arg.split("/")[0]], ilk = kok.firstElementChild;
    if (a && ilk) {
      var not = document.createElement("p");
      not.className = "yz-ctrlp-not";
      not.textContent = "Bu, ekran sayfasının kısa baskısı (kartsız, kapısız). Föy için: Yazdır › Aşama " + a.no + " föyü.";
      ilk.insertBefore(not, ilk.firstChild);
      ctrlp.push([not, null, null]);
    }
  });
  window.addEventListener("afterprint", function () {
    if (!ctrlp) return;
    ctrlp.slice().reverse().forEach(function (x) {
      if (x[1] === null) { if (x[0].parentNode) x[0].parentNode.removeChild(x[0]); return; }
      x[0].innerHTML = x[1]; x[0].className = x[2];
    });
    ctrlp = null;
    document.documentElement.classList.remove("yz-ctrlp");
  });

  /* "Tarif N ↑" kâğıtta başka sayfayı gösterebilir: yerini sözle söyle (bulgu 15) */
  function tarifYazi(a) { a.innerHTML = a.innerHTML.replace(/\s*↑\s*$/, " · damarların üstünde"); }

  /* ---------- yardımcılar ---------- */
  function bolum(baslik, ic, sinif) {
    return '<section class="yz-bolum ' + (sinif || "") + '">' + (baslik ? '<div class="yz-bolum-ad">' + e(baslik) + "</div>" : "") + ic + "</section>";
  }
  function sayfaIc(html) {   // sayfa işlevinin dış .sayfa sarmalını ve ust-yol / kapı şeridini at
    return html.replace(/^<div class="sayfa[^"]*">/, "").replace(/<\/div>$/, "").replace(/<div class="ust-yol">[\s\S]*?<\/div>/, "")
      .replace(/<div data-say="kapi-serit"[^>]*><\/div>/g, "");
  }
  /* html içinde i konumunda başlayan <div ...> öğesinin bittiği yer (iç içe div sayılır). */
  function divSonu(html, i) {
    var re = /<div\b|<\/div>/g, d = 0, m;
    re.lastIndex = i;
    while ((m = re.exec(html))) {
      d += m[0] === "</div>" ? -1 : 1;
      if (d === 0) return re.lastIndex;
    }
    return html.length;
  }
  function kablolari(a) {
    return a.kablolar.map(function (x) { return L.kablo[x.kimlik]; }).filter(Boolean).sort(function (p, q) { return p.is_sirasi - q.is_sirasi; });
  }
  function kutu(anahtar, etiket) {
    return '<label class="yz-kutu"><input type="checkbox" data-depo="' + e(anahtar) + '">' + (etiket ? "<span>" + etiket + "</span>" : "") + "</label>";
  }
  function renkAdi(k, d) {
    if (k.hazir && (!d.tel_rengi || d.tel_rengi.sinif === "bilinmiyor")) return "hazır kablo";
    return d.tel_rengi && d.tel_rengi.ad ? d.tel_rengi.ad.split(" (")[0] : "renk kayıtta yok";
  }
  /* Aşamadan önce geçilmesi gereken kapı (bulgu: kâğıtta "önceki kapı" hatırlatması yoktu). */
  function oncekiKapi(asamaNo) {
    var g = null;
    L.M.kapilar.forEach(function (x) { if (x.asama_no < asamaNo && (!g || x.asama_no > g.asama_no)) g = x; });
    return g;
  }
  function kapiOnce(asamaNo, ek) {
    var g = oncekiKapi(asamaNo);
    if (!g) return "";
    return '<div class="yz-kapi-once"><label class="onay"><input type="checkbox" data-depo="kapi:' + g.no + '"><span><b>Başlamadan: Kapı ' + g.no +
      " geçti</b> (" + e(L.temiz(L.gor(g, "ad"))) + ")" + (ek ? "; " + ek : "") + ".</span></label></div>";
  }

  /* ---------- bu föyde geçen kurallar (bulgu: föy "kural N" diyor, kâğıtta kural yoktu) ---------- */
  function kuralNolari(html) {
    var no = {}, m, re = /#basla\/kural-(\d+)/g;
    while ((m = re.exec(html))) no[m[1]] = true;
    var metin = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    var re2 = /(boy|kesit|renk|yığın|etiket|sıra)?\s*\bkural(?:lar)?\s+(\d{1,2}(?:\s*(?:,|ve)\s*\d{1,2})*)/gi;
    while ((m = re2.exec(metin))) { if (!m[1]) m[2].split(/\s*(?:,|ve)\s*/).forEach(function (n) { no[n] = true; }); }
    return (L.M.genel_kurallar || []).filter(function (k) { return no[String(k.no)]; });
  }
  function kurallarKutusu(html) {
    var K = kuralNolari(html);
    if (!K.length) return "";
    return '<section class="yz-kurallar"><div class="bolum-baslik">Bu föyde geçen kurallar (' + K.length + ') <span class="yz-khepsi">· bütün kurallar ve sözlük: Yazdır › Kurallar ve sözlük</span></div><ol class="yz-kural-liste">' +
      K.map(function (k) {
        return '<li><b class="yz-kno">' + k.no + ".</b> " + L.metin(k, "kural", {bagsiz: true}) +
          (k.oneri ? ' <span class="yz-koneri">' + L.metinS(k.oneri, {bagsiz: true}) + L.isaret(k.oneri_sinif || "oneri") + "</span>" : "") + "</li>";
      }).join("") + "</ol></section>";
  }

  /* ---------- kablo kartı ---------- */
  function bayrakSatiri(k) {
    var b = k.etiket;
    if (!b || !(b.A || b.B)) return "";
    return '<div class="yz-bayrak"><b>Uç bayrakları</b>' + L.isaret(b.sinif) + ': A ucuna <b class="kod">' + e(b.A || "—") + '</b> · B ucuna <b class="kod">' + e(b.B || "—") +
      '</b> <span class="kucuk">(tam liste: etiket yazma listesi)</span></div>';
  }
  function kartBaski(kid, tek) {
    var k = L.kablo[kid], s = L.sayfalar.kablo(kid), m = /<article[\s\S]*<\/article>/.exec(s.html);
    if (!m) return "";
    var h = m[0], sira = "kart " + k.is_sirasi + "/" + L.M.kablolar.length + " · aşama " + k.asama.no, cizimli = L.tercih.al("yz.cizim", false);
    h = h.replace('<div class="kb-alt">', '<div class="kb-alt"><b>' + sira + "</b> · ");
    /* tek kart baskısında önceki kapının hatırlatması (föyde ön sayfada bir kez) */
    if (tek) { var ka = h.indexOf('<div class="kb-alt">'); if (ka >= 0) { ka = divSonu(h, ka); h = h.slice(0, ka) + kapiOnce(k.asama.no) + h.slice(ka); } }
    /* bağlantı çizimi: 1–3 damarda basılmaz (tepedeki "A ucu → B ucu" tablosu aynı eşleşmeyi verir; sıkıştırma R11), 6+ damarda kartın sonunda */
    var cb = h.indexOf('<div class="bolum-baslik">Bağlantı</div>'), cn = h.indexOf('<div class="cizim-not"'), cizim = "";
    if (cb >= 0 && cn > cb && k.damarlar.length <= 3 && !cizimli) {
      h = h.slice(0, cb) + h.slice(divSonu(h, cn));
    } else if (k.damarlar.length >= 6 && cb >= 0 && cn > cb) {
      var cs = divSonu(h, cn);
      cizim = '<div class="yz-cizim-son">' + h.slice(cb, cs) + "</div>";
      h = h.slice(0, cb) + '<p class="yz-cizim-yer"><b>Bağlantı çizimi:</b> kartın sonunda (' + e(k.damarlar.length) + " damar).</p>" + h.slice(cs);
    }
    /* uç bayrakları kesimden hemen sonra: tel kesilince ilk iş etiketi yazmak */
    var ks = h.indexOf('<div class="kb-kes">');
    if (ks >= 0) { ks = divSonu(h, ks); h = h.slice(0, ks) + bayrakSatiri(k) + h.slice(ks); }
    var i = h.indexOf('<details class="kb-ayrinti"');
    if (i >= 0) h = h.slice(0, i) + cizim + (ks >= 0 ? "" : bayrakSatiri(k)) + h.slice(i);
    /* "Tarif N ↑" kâğıtta başka sayfayı gösterebilir: yerini sözle söyle */
    h = h.replace(/(<a class="ot-bag"[^>]*>Tarif \d+) ↑<\/a>/g, "$1 · damarların üstünde</a>");
    var dv = '<div class="yz-devam"><b>' + e(k.kimlik) + " (devam)</b> " + e(L.temiz(L.gor(k, "ad"))) + " · " + sira + "</div>";
    return '<table class="yz-kt' + (k.damarlar.length === 1 ? " yz-kt-kisa" : "") + '" data-kimlik="' + e(k.kimlik) + '"><thead><tr><th>' + dv + "</th></tr></thead><tbody><tr><td>" + h + "</td></tr></tbody></table>";
  }

  /* ---------- kontrol kapısı: ölçen / tarih satırı ---------- */
  function kapiBaski(g, asamada) {
    var h = L.kapiKart(g, {asamada: !!asamada, baski: true}), i = h.indexOf('<div class="kapi-son">');
    var imza = '<div class="yz-imza"><span>Ölçen: ________________</span><span>Tarih: ____ / ____ / ________</span>' +
      (g.enerji_var ? "<span>İkinci kişi (enerjide): ________________</span>" : "") + "</div>";
    return i < 0 ? h : h.slice(0, i) + imza + h.slice(i);
  }

  /* ---------- aşama föyü ---------- */
  function ucHucre(u, o, yan) {
    var b = u.kart_ek && u.kart_ek.bu_asamada === "bosta" ? u.kart_ek.takilacagi_asama : null;
    return '<span class="yzo-p">' + e(L.parcaAd(u.parca)) + '</span> <b class="yzo-ad">' + e(o.bilinmiyor ? "kart yazısı kayıtta yok" : o.buyuk) + "</b>" +
      (b ? ' <span class="yzo-bosta">ŞİMDİ TAKMA: aşama ' + e(b) + "</span>" : "");
  }
  function boyHucre(k) {
    var b = k.boy || {}, mod = (k.kes && k.kes.mod) || "kes";
    if (mod === "hazir-kesilmez") return "hazır kablo: kesilmez" + (b.mm ? " (" + (b.tahmin ? "≈ " : "") + L.sayi(b.mm) + " mm)" : "");
    if (mod === "motor-kesilmez") return "motor kablosu: kesilmez";
    if (!b.mm) return "boy kayıtta yok: yerinde ölç";
    return (mod === "ek" ? "EK · " : "") + (b.tahmin ? "ölç ≈ " + L.sayi(b.mm) + " mm" : "<b>kes " + L.sayi(b.mm) + " mm</b>");
  }
  function ozetTablosu(a, ks) {
    var sat = [];
    ks.forEach(function (k) {
      var n = k.damarlar.length, dur = (k.kart_ek && k.kart_ek.dur || []).length, karar = (k.kart_ek && k.kart_ek.karar_bekleyen || []).length;
      k.damarlar.forEach(function (d, i) {
        var ta = L.taraflar(d), oA = L.ucOzet(ta.A), oB = L.ucOzet(ta.B);
        var bA = ta.A.kart_ek && ta.A.kart_ek.bu_asamada === "bosta", bB = ta.B.kart_ek && ta.B.kart_ek.bu_asamada === "bosta";
        var kb = d.kart_ek && d.kart_ek.karar_bekliyor;
        var tr = ['<tr class="' + (i === 0 ? "yzo-ilk" : "") + (kb ? " yzo-karar" : "") + '">'];
        if (i === 0) tr.push('<td class="yzo-k" rowspan="' + n + '"><b class="kod">' + e(k.kimlik) + "</b><small>kart " + k.is_sirasi + "</small>" +
          (dur ? '<small class="yzo-dur">DUR: ' + dur + "</small>" : "") + (karar ? '<small class="yzo-dur">KARAR: ' + karar + "</small>" : "") + "</td>");
        tr.push('<td class="yzo-d kod">' + e(d.etiket) + "</td>");
        tr.push('<td class="yzo-u">' + ucHucre(ta.A, oA, "A") + ' <span class="yzo-ok">→</span> ' + ucHucre(ta.B, oB, "B") +
          (kb ? ' <span class="yzo-bosta">KARAR BEKLİYOR: bağlama</span>' : "") + "</td>");
        tr.push('<td class="yzo-t">' + e(renkAdi(k, d)) + (k.kesit && k.kesit.awg ? " · " + k.kesit.awg + " AWG" : "") + "</td>");
        if (i === 0) tr.push('<td class="yzo-b" rowspan="' + n + '">' + boyHucre(k) + "</td>");
        tr.push('<td class="yzo-c">' + (bA || kb ? '<span class="yzo-yok">A —</span>' : kutu("u:" + d.etiket + ta.Ayan, "A")) +
          (bB || kb ? '<span class="yzo-yok">B —</span>' : kutu("u:" + d.etiket + ta.Byan, "B")) + "</td>");
        tr.push('<td class="yzo-c">' + (kb ? "—" : kutu("s:" + d.etiket, "")) + "</td></tr>");
        sat.push(tr.join(""));
      });
    });
    var nd = ks.reduce(function (t, k) { return t + k.damarlar.length; }, 0);
    return '<div class="yzo-kap"><div class="bolum-baslik">Aşama ' + a.no + " özeti: " + ks.length + " kablo, " + nd + ' damar (satır = damar)</div>' +
      '<table class="yz-tablo yzo"><thead><tr><th>kablo</th><th>damar</th><th>A ucu → B ucu (parça · kart yazısı)</th><th>tel</th><th>boy</th><th>takıldı</th><th>bip</th></tr></thead>' +
      "<tbody>" + sat.join("") + "</tbody></table>" +
      '<p class="kucuk yzo-not">“takıldı”: o uç bağlanınca işaretle; “—” o uç bu aşamada takılmaz (etiketle, boşta bırak) ya da karar bekliyor (bağlama). “bip”: iki uç arası süreklilik (ara elemanlı damarda kartta yazan değer). ' +
      "DUR / KARAR: kartın tepesindeki kutuyu önce oku.</p></div>";
  }
  function asamaBaski(a, yalnizOzet) {
    var ks = kablolari(a), g = L.kapiAsama[a.no], govde = L.asamaGovde(a, true);
    if (ks.length) {   // "Kablolar sırayla" listesi yerine özet tablosu
      var i = govde.indexOf('<div class="bolum-baslik">Kablolar sırayla');
      if (i >= 0) { var j = govde.indexOf('<div class="liste">', i); if (j >= 0) govde = govde.slice(0, i) + govde.slice(divSonu(govde, j)); }
    }
    var h = ['<div class="yz-asama yz-foy"><section class="yz-on">', kapiOnce(a.no, "önceki föyün son sayfası"), govde];
    if (ks.length) {
      h.push(ozetTablosu(a, ks));
      var sec = {}; ks.forEach(function (k) { sec[k.kimlik] = true; });
      h.push(L.kesimBaski({kablolar: sec, sinif: "yzk-asama", baslik: "Aşama " + a.no + ": kesim satırları"}));
    }
    h.push("</section>");
    if (!yalnizOzet && ks.length) h.push('<section class="yz-kartlar">' + ks.map(function (k) { return kartBaski(k.kimlik); }).join("") + "</section>");
    var kapi = g ? '<section class="yz-kapi-bolum"><div class="bolum-baslik">Aşama ' + a.no + " sonu: kontrol kapısı</div>" + kapiBaski(g, true) + "</section>" : "";
    /* föyde ve kapıda anılan kurallar föyün sonunda. Kartlı föyde kapı formundan sonra (kapı sayfasının boşluğunu doldurur;
       kartlardan sonra konunca çoğu föyde tek başına yarım sayfa açıyordu), kartsız föyde kapıdan önce (aşama sayfasının altında). */
    var kk = kurallarKutusu(h.join("") + kapi);
    /* 9+ ölçümlü kapı formu sayfayı tek başına dolduruyor (ölçüldü: kapı 1, 5, 13 ≈ %87–98): o föyde kurallar kapıdan önce */
    var kapiDolu = g && g.olcumler.length >= 9;
    if (ks.length && !kapiDolu) h.push(kapi, kk); else h.push(kk, kapi);
    h.push("</div>");
    return h.join("");
  }

  /* ---------- Hazırlık parçaları ---------- */
  function kesimSayfasi() {
    return '<div class="yz-liste-sayfa"><h1 class="kb-baslik">Kesim listesi</h1><p class="kb-alt">Bütün kesilecek teller malzemeye ve renge göre; işaretle, ölçtüğünü yaz.</p>' +
      L.hazirlikBolum.kesimOnce() + L.kesimBaski({}) + "</div>";
  }
  function etiketSayfasi(hepsi) {
    var hz = L.M.hazirlik, em = hz.etiket_malzemesi;
    return '<div class="yz-liste-sayfa"><h1 class="kb-baslik">Etiket yazma listesi</h1>' +
      (em ? '<p class="kucuk"><b>Malzeme:</b> ' + L.metin(em, "metin") + L.isaret(em.sinif) + "</p>" : "") + L.etiketListesi({hepsi: hepsi}) + "</div>";
  }
  function ucSayfasi() {
    return '<div class="yz-liste-sayfa yz-uc"><h1 class="kb-baslik">Uç malzemesi</h1><p class="kb-alt">Pabuç, uç türleri, klemens, hat sigortası yuvası, ara elemanlar ve makaron: ' +
      "tezgâha çıkmadan say, hazırsa kutuyu işaretle.</p>" + L.hazirlikBolum.uc() + "<h2>Makaron</h2>" + L.hazirlikBolum.makaron() + "</div>";
  }
  /* Kurallar ve sözlük: Başla'nın güvenlik / kural / sözlük bölümleri (örnek kart, pin çizimleri, aletler, telefon basılmaz) */
  function kurallarSayfasi() {
    var t = document.createElement("template");
    t.innerHTML = L.sayfalar.basla("").html;
    var c = t.content, r = [];
    ["#sag-sol", "#guvenlik", "#kendini-koru"].forEach(function (s) { var el = c.querySelector(s); if (el) r.push(el.outerHTML); });
    c.querySelectorAll(".kart").forEach(function (el) { var h2 = el.querySelector("h2"); if (h2 && /^İşaretler/.test(h2.textContent)) r.push(el.outerHTML); });
    var soz = c.querySelector("#sozluk"); if (soz) r.push(soz.outerHTML);
    return '<div class="yz-liste-sayfa yz-kurallar-sayfa"><h1 class="kb-baslik">Kurallar ve sözlük</h1><p class="kb-alt">İşe başlamadan bir kez oku; föylerdeki “kural N” buraya gönderir.</p>' +
      r.join("") + "</div>";
  }

  /* ---------- bütün rehber ---------- */
  function parcaSirasi() {
    var bolgeler = ((L.M.konum && L.M.konum.bolgeler) || []).map(function (b) { return b.ad; }), gr = {}, sira = bolgeler.slice();
    L.M.parcalar.forEach(function (p) {
      var b = (p.konum && p.konum.bolge) || "konum kayıtta yok";
      (gr[b] = gr[b] || []).push(p); if (sira.indexOf(b) < 0) sira.push(b);
    });
    var r = [];
    sira.forEach(function (b) { (gr[b] || []).sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr"); }).forEach(function (p) { r.push({b: b, p: p}); }); });
    return r;
  }
  function kapak(kapsam) {
    var m = L.M.meta;
    return '<div class="yz-kapak"><h1 class="kb-baslik">Lale kablolama rehberi</h1><p class="kb-alt">' + e(kapsam) + "</p>" +
      '<p>Kablo tablosu sürüm <b>' + e(m.kablolar_surum) + "</b> (" + e(m.kablolar_tarih) + ") · rehber üretimi " + e(String(m.uretim_zamani).replace("T", " ").slice(0, 16)) + "</p>" +
      "<p>" + m.sayimlar.kablo + " kablo · " + m.sayimlar.damar + " damar · " + m.sayimlar.parca + " parça · " + m.sayimlar.asama + " aşama · " + m.sayimlar.kapi + " kontrol kapısı</p></div>";
  }
  function tamRehber() {
    var h = [];
    h.push(kapak("Bütün rehber: Başla, Hazırlık, aşama föyleri (özet, kesim satırları, kartlar, kurallar, kapı), kapı özeti, parçalar, açık sorular. Kutular kalemle doldurulur."));
    h.push('<ol class="yz-icindekiler"><li>Başla</li><li>Hazırlık</li>' + L.M.asamalar.map(function (a) { return "<li>Aşama " + a.no + ": " + L.metin(a, "ad", {bagsiz: true}) + (a.kablo_sayisi ? " (" + a.kablo_sayisi + " kablo)" : /kablo yok/.test(a.ad) ? "" : " (kablo yok)") + "</li>"; }).join("") +
      "<li>Kontrol kapıları: özet</li><li>Parçalar (" + L.M.parcalar.length + ")</li><li>Açık sorular</li></ol>");
    h.push(bolum("Başla", sayfaIc(L.sayfalar.basla().html)));
    h.push(bolum("Hazırlık", sayfaIc(L.sayfalar.hazirlik("").html)));
    L.M.asamalar.forEach(function (a) { h.push(bolum("Aşama " + a.no, asamaBaski(a), "yz-asama-bolum")); });
    h.push(bolum("Kontrol kapıları: özet", '<div class="kart"><h2>Kontrol kapıları</h2><p class="kucuk">Her kapının ölçüm formu kendi aşamasının sonunda basıldı.</p><div class="liste">' +
      L.M.kapilar.map(function (g) {
        return '<div class="ls"><span class="kd">' + g.no + '</span><span><span class="ad">' + L.metin(g, "ad", {bagsiz: true}) + '</span><span class="meta"><span>aşama ' + g.asama_no + "</span><span>" +
          g.olcumler.length + " ölçüm</span><span>" + (g.enerji_var ? "ENERJİ VAR" : "enerji yok") + '</span></span></span><span class="dr">geçti: ☐</span></div>';
      }).join("") + "</div></div>"));
    var son = null, ph = [];
    parcaSirasi().forEach(function (x) {
      if (x.b !== son) { ph.push('<h2 class="yz-grup">' + e(L.bolgeAd ? L.bolgeAd(x.b) : x.b) + "</h2>"); son = x.b; }
      ph.push('<div class="yz-parca">' + sayfaIc(L.sayfalar.parca(x.p.ad).html) + "</div>");
    });
    h.push(bolum("Parçalar", ph.join(""), "yz-parcalar"));
    h.push(bolum("Açık sorular", sayfaIc(L.sayfalar.sorular("").html)));
    return h.join("");
  }

  /* ---------- ne basılır (seçim sayfası; Başla da kısa hâlini gösterir) ---------- */
  L.yazdirMenu = function (kisa) {
    var A = L.M.asamalar, S = SS(), T = L.baskiSetleri(), h = [];
    var setMetni = function (bag) {
      return "<li><b>En az kâğıt (kartlara ekrandan bakacaksan):</b> her aşamanın “özet + kapı” föyü, etiket yazma listesi, uç malzemesi" +
        (T.olculdu ? " · toplam ≈ " + T.enAz + " sayfa" : "") + "." + (bag ? ' <a href="#yazdir/asama/1/ozet">Aşama 1 özeti</a>' : "") + "</li>" +
        "<li><b>Tam kâğıt (yalnız kâğıtla çalışacaksan):</b> kurallar ve sözlük, kesim listesi, etiket yazma listesi, uç malzemesi bir kez; sonra her aşamadan önce o aşamanın föyü" +
        (T.olculdu ? " · toplam ≈ " + T.tamKagit + " sayfa (çift yüz basarsan ≈ " + Math.ceil(T.tamKagit / 2) + " yaprak)" : "") + "." +
        (bag ? ' <a href="#yazdir/kurallar">Kurallar</a> · <a href="#yazdir/asama/1">Aşama 1 föyü</a>' : "") + "</li>";
    };
    var asamaBag = A.map(function (a) {
      var f = (S.asama || {})[a.no], o = (S.ozet || {})[a.no];
      return "<li><b>Aşama " + a.no + "</b> " + L.metin(a, "ad", {bagsiz: true}) + (a.kablo_sayisi ? " <small>(" + a.kablo_sayisi + " kablo)</small>" : "") +
        ' <span class="yzm-bag"><a class="btn ince" href="#yazdir/asama/' + a.no + '">föy' + (f ? " · " + sy(f) : "") + "</a>" +
        (a.kablo_sayisi ? ' <a class="btn ince" href="#yazdir/asama/' + a.no + '/ozet">yalnız özet + kapı' + (o ? " · " + sy(o) : "") + "</a>" : "") + "</span></li>";
    }).join("");
    if (kisa) {
      return '<div class="kart ne-basilir ekran-yalniz" id="ne-basilir"><h2>Kâğıtla çalışacaksan: ne basılır</h2><ol class="yzm-kisa">' + setMetni(true) +
        "<li><b>Tek şey lazımsa:</b> kartın, kapının ya da parçanın altındaki “yazdır” bağlantısı.</li></ol>" +
        '<p><a class="btn ana" href="#yazdir">Yazdır: ne basılır</a></p></div>';
    }
    h.push('<div class="kart yzm-setler"><h2>Hangi seti basayım?</h2><ol class="yzm-kisa">' + setMetni(false) + "</ol>" +
      '<p class="kucuk">Bütün föylerin toplamı' + (T.olculdu ? " ≈ " + T.foy + " sayfa" : "") + "; yalnız özet + kapı föylerinin toplamı" + (T.olculdu ? " ≈ " + T.ozet + " sayfa" : "") +
      ". Sayfa sayıları bu rehberin ölçülmüş baskısından" + (S.tarih ? " (" + e(S.tarih) + ")" : "") + "; yazıcıya göre ±1 değişebilir.</p></div>");
    h.push('<div class="kart"><h2>İşe başlamadan bir kez</h2><ul class="yzm-liste">' +
      '<li><a class="btn" href="#yazdir/kurallar">Kurallar ve sözlük</a> sağ / sol tanımı, güvenlik ve 20 genel kural, kendini koru, işaretler, sözlük' + syk(S.kurallar) + "</li>" +
      '<li><a class="btn" href="#yazdir/kesim">Kesim listesi</a> bütün teller, satır başına bir damar, “kesildi ☐” ve “ölçülen ____” ile' + syk(S.kesim) + "</li>" +
      '<li><a class="btn" href="#yazdir/etiket">Etiket yazma listesi</a> banda yazılacak metinler, uç başına “yazıldı ☐”' + syk(S.etiket) + "</li>" +
      '<li><a class="btn" href="#yazdir/uc">Uç malzemesi</a> pabuç, uç türü, klemens, hat sigortası yuvası, ara eleman ve makaron sayımı' + syk(S.uc) + "</li></ul></div>");
    h.push('<div class="kart"><h2>Her aşamadan önce: aşama föyü</h2><p>Ön sayfada “önceki kapı geçti” kutusu, aşamanın amacı, DUR maddeleri, boşta kalacak ve bu aşamada tamamlanacak uçlar, ' +
      "özet tablosu (kablo · A ucu → B ucu · tel · boy · takıldı ☐ · bip ☐) ve o aşamanın kesim satırları. Sonra kablo kartları ve yeni sayfada kapı formu; föyde anılan kurallar föyün sonunda. " +
      "Föyde önceki kartta aynen basılmış not, teyit ve yapılış tekrar basılmaz, yerine “kart X” göndermesi yazılır. " +
      "“Yalnız özet + kapı” kartları basmaz (kartlara ekrandan bakacaksan).</p><ul class=\"yzm-asama\">" + asamaBag + "</ul></div>");
    var kab = L.M.kablolar.slice().sort(function (p, q) { return p.is_sirasi - q.is_sirasi; });
    h.push('<div class="kart"><h2>Tek şey</h2><div class="yzm-sec">' +
      '<label>Kablo kartı <select data-yzm="kablo"><option value="">seç…</option>' + kab.map(function (k) {
        var n = (S.kart || {})[k.kimlik];
        return '<option value="' + e(k.kimlik) + '">' + e(k.kimlik) + " · " + e(L.temiz(L.gor(k, "ad"))) + (n ? " (" + sy(n) + ")" : "") + "</option>"; }).join("") + "</select></label>" +
      '<label>Kontrol kapısı <select data-yzm="kapi"><option value="">seç…</option>' + L.M.kapilar.map(function (g) {
        var n = (S.kapi || {})[g.no];
        return '<option value="' + g.no + '">' + e(L.temiz(L.gor(g, "ad"))) + (n ? " (" + sy(n) + ")" : "") + "</option>"; }).join("") + "</select></label>" +
      '<label>Parça <select data-yzm="parca"><option value="">seç…</option>' + L.M.parcalar.slice().sort(function (p, q) { return L.parcaAd(p.ad).localeCompare(L.parcaAd(q.ad), "tr"); }).map(function (p) {
        var n = (S.parca || {})[p.ad];
        return '<option value="' + e(p.rota || p.ad) + '">' + e(L.parcaAd ? L.parcaAd(p.ad) : p.ad) + (n ? " (" + sy(n) + ")" : "") + "</option>"; }).join("") + "</select></label></div>" +
      '<p class="kucuk">Kartın, kapının ve parçanın kendi sayfasındaki “yazdır” bağlantısı da aynı yere gider. Tek kartların toplamı' +
      (S.kartToplam ? " ≈ " + S.kartToplam + " sayfa" : "") + ".</p></div>");
    h.push('<div class="kart"><h2>Bütün rehber</h2><p>Başla, Hazırlık, 13 aşama föyü, kapı özeti, bütün parçalar ve açık sorular tek belgede' + (S.tum ? " (≈ " + S.tum + " sayfa)" : "") +
      ". Uzundur; çoğu iş için gerekmez.</p>" + '<p><a class="btn" href="#yazdir/tum">Bütün rehberi yazdır</a></p></div>');
    h.push('<p class="kucuk">Baskı A4 dikey, ölçek %100. Kutular boş basılır (yazdır sayfasında “işaretlerimle bas” seçilebilir). Renkler her yerde sözcükle de yazılı: siyah-beyaz yazıcı yeter. ' +
      "Altbilgide ne basıldığı (kart kimliği ya da aşama), kablo tablosunun sürümü ve sayfa n / N.</p>");
    return h.join("");
  };

  /* ---------- föyde tekrar eden notlar (R11 sıkıştırma) ----------
     Aynı föyde önceki kartta aynen basılmış "Önce bak" ve "Kablo notları" maddeleri sonraki kartta tekrar basılmaz;
     yerine tek satır: "+ N not daha: kart X’te aynen var". DUR, KARAR, ŞİMDİ TAKMA ve kontrol maddelerine dokunulmaz. */
  function tekrarGizle(gv) {
    gv.querySelectorAll(".yz-foy").forEach(function (foy) {
      var gorulen = {};
      foy.querySelectorAll(".yz-kt").forEach(function (kt) {
        var kim = kt.getAttribute("data-kimlik") || "", yeni = {};
        kt.querySelectorAll(".once-uyari, .kb-notlar ul.uyari-liste").forEach(function (ul) {
          var gizli = 0, nerede = {};
          Array.prototype.slice.call(ul.children).forEach(function (li) {
            if (li.tagName !== "LI") return;
            var t = (li.textContent || "").replace(/\s+/g, " ").trim();
            if (t.length < 40) return;   // kısa madde yer kaplamaz, olduğu gibi kalır
            if (gorulen[t]) { nerede[gorulen[t]] = true; ul.removeChild(li); gizli++; }
            else yeni[t] = kim;
          });
          if (gizli) {
            var ks = Object.keys(nerede);
            ul.insertAdjacentHTML("beforeend", '<li class="yz-tekrar">+ ' + gizli + " not daha, bu föyde önceki kartta aynen basılı (oku): kart " +
              ks.map(function (x) { return "<b class=\"kod\">" + e(x) + "</b>"; }).join(", ") + ".</li>");
          }
        });
        /* aynı teyit sorusu (ÖNCE BAK): ilk kartta cevap alanıyla, sonrakilerde gönderme */
        var tg = 0, tn = {}, son = null;
        kt.querySelectorAll(".sari-kutu .teyit").forEach(function (ty) {
          var t = (ty.textContent || "").replace(/\s+/g, " ").trim();
          if (gorulen["t|" + t]) { tn[gorulen["t|" + t]] = true; son = ty.parentNode; ty.parentNode.removeChild(ty); tg++; }
          else yeni["t|" + t] = kim;
        });
        if (tg && son) {
          var p = document.createElement("p"); p.className = "yz-tekrar";
          p.innerHTML = "+ " + tg + " teyit daha, bu föyde önceki kartta aynen basılı (cevabı orada yaz): kart " + Object.keys(tn).map(function (x) { return '<b class="kod">' + e(x) + "</b>"; }).join(", ") + ".";
          son.insertBefore(p, son.querySelector(":scope > ul.once-uyari"));   // kalan teyitlerin altına, notların üstüne
        }
        /* uzun "Yapılış" tarifi: aynısı föyde önceki bir uçta basıldıysa yerine gönderme (aynı kartta tekrarı ortak tarif zaten topluyor) */
        kt.querySelectorAll(".uc-yapilis").forEach(function (y) {
          var t = (y.textContent || "").replace(/\s+/g, " ").trim(); if (t.length < 90) return;
          var uc = y.closest(".uc"), sd = y.closest("section.damar"), harf = uc && uc.querySelector(".uc-harf");
          var yer = '<b class="kod">' + e(sd ? sd.id.replace(/^d-/, "") : kim) + "</b>" + (harf ? " " + e(harf.textContent.trim()) + " ucu" : "");
          var o = gorulen["y|" + t];
          if (o && o.kim !== kim) { y.innerHTML = '<span class="yz-tekrar">Yapılış: bu föyde ' + o.yer + " ile aynı (önceki kart).</span>"; y.classList.add("yz-tekrar-y"); }
          else if (!o && !yeni["y|" + t]) yeni["y|" + t] = {kim: kim, yer: yer};
        });
        /* genel satırlar (kesim formülü, kontrolün ölçü aleti notu): föyde ilk kartta bir kez */
        kt.querySelectorAll(".kes-not, .kontrol-not").forEach(function (kn) {
          var t = (kn.textContent || "").replace(/\s+/g, " ").trim();
          if (gorulen["k|" + t]) kn.parentNode.removeChild(kn); else yeni["k|" + t] = kim;
        });
        Object.keys(yeni).forEach(function (t) { gorulen[t] = yeni[t]; });
      });
    });
  }

  /* ---------- baskı görünümünün DOM düzeltmeleri (sonra) ---------- */
  function baskiDuzelt(gv, dolu) {
    /* telefonda katlı damar blokları (6+ damar) kâğıtta açık ve katsız: summary başlık olur, uçlar katlı olmayan kartla aynı düzende (A | B yan yana) */
    gv.querySelectorAll("section.damar > details.damar-kat").forEach(function (d) {
      var sec = d.parentNode, sm = d.querySelector(":scope > summary"), bas = document.createElement("div");
      bas.className = "damar-bas";
      if (sm) { bas.innerHTML = sm.innerHTML; d.removeChild(sm); }
      sec.insertBefore(bas, d);
      while (d.firstChild) sec.insertBefore(d.firstChild, d);
      sec.removeChild(d);
    });
    gv.querySelectorAll("details").forEach(function (d) { d.setAttribute("open", ""); });
    gv.querySelectorAll(".ekran-yalniz, .kart-alt, .katla-dugme, .ilr-uyari, .dur-hatirlat").forEach(function (x) { x.parentNode.removeChild(x); });
    /* U10: "Proje kaydı (kaynak)" listesi (ölçüm kimlikleri, dosya yolları) kablocu föyünde yok; kâğıtta zaten basılmıyordu,
       açılan önizlemede görünüyordu */
    gv.querySelectorAll("details.kaynak-detay").forEach(function (x) { x.parentNode.removeChild(x); });
    /* bağlantı çizimleri A4 genişliğinde (≈ 680 px = 180 mm) yeniden: yazı 1:1 basılır (12 px ≈ 9 pt), tel etiketinde renk sözcüğü, uç adı kırpılmaz */
    gv.querySelectorAll('[data-ciz="baglanti"]').forEach(function (el) {
      var k = L.kablo[el.getAttribute("data-kablo")]; if (!k) return;
      try { el.innerHTML = L.ciz.baglanti(k, el.closest(".ornek-cerceve") ? 600 : BASKI_EN, {baski: true}); el.removeAttribute("data-ciz"); } catch (er) { L.hataBildir(er); }
    });
    gv.querySelectorAll('[data-ciz="yuz"]').forEach(function (el) { el.removeAttribute("data-ciz"); });   // yeniden boyutta ekran boyuna dönmesin
    L.yuzBaskiSigdir(gv);
    /* çizim okuma notu basılmaz (çizimin altındaki önemli satırlar kalır) */
    gv.querySelectorAll(".cizim-not .cn-oku").forEach(function (x) { x.parentNode.removeChild(x); });
    /* ikinci rozet satırı (tel türü, kablo, demet) ilk satıra katılır; aşama adı başlık satırında yazılı */
    gv.querySelectorAll(".kablo-kart").forEach(function (kk) {
      var rd = kk.querySelector(".rozet-diger"), r1 = kk.querySelector(".rozetler"); if (!rd || !r1) return;
      rd.querySelectorAll(".rozetler > *").forEach(function (z) { if (!/aşama/.test((z.querySelector(".ad") || {}).textContent || "")) r1.appendChild(z); });
      rd.parentNode.removeChild(rd);
    });
    /* A ucu | B ucu kâğıtta yan yana, tablo satırı olarak: tablo satırı sayfa arasında iki sütunu birlikte böler.
       (flex ve ızgara satırı bölününce Chromium sonraki satırı üstüne bindiriyor; uç kutusu bölünmez olunca da
       bir sayfadan uzun uç önceki sayfayı boş bırakıyordu.) Ekranda tablo blok gibi davranır (yazdir.css). */
    gv.querySelectorAll("section.damar").forEach(function (sd) {
      var uc = Array.prototype.filter.call(sd.children, function (x) { return x.classList.contains("uc"); });
      if (uc.length !== 2) return;
      var t = document.createElement("table"); t.className = "yz-ucikili";
      t.innerHTML = "<tbody><tr><td></td><td></td></tr></tbody>";
      sd.insertBefore(t, uc[0]);
      var td = t.querySelectorAll("td"); td[0].appendChild(uc[0]); td[1].appendChild(uc[1]);
    });
    /* damar bloğu sayfa arasında bölünebilir: devam eden parçada hangi damar olduğu yazsın */
    gv.querySelectorAll("section.damar").forEach(function (sd) {
      var et = sd.id.replace(/^d-/, "");
      sd.querySelectorAll(":scope > .ara-eleman, :scope > .damar-alt, :scope > details > .ara-eleman, :scope > details > .damar-alt").forEach(function (x) {
        x.insertAdjacentHTML("afterbegin", '<b class="yz-dmr kod">' + e(et) + "</b> ");
      });
    });
    tekrarGizle(gv);
    gv.querySelectorAll("a.ot-bag").forEach(tarifYazi);   // Başla'daki örnek kart da (kart baskısında zaten çevrildi)
    if (!dolu) {
      gv.querySelectorAll("[data-depo]").forEach(function (el) {
        el.removeAttribute("data-depo");
        if (el.type === "checkbox") el.checked = false; else el.value = "";
      });
      gv.querySelectorAll("[data-say]").forEach(function (el) {
        el.removeAttribute("data-say");
        var rz = el.closest(".rozet");
        if (rz && !rz.textContent.replace(el.textContent, "").trim()) { rz.parentNode.removeChild(rz); return; }   // boş rozet kutusu kalmasın
        var pv = el.previousSibling, nx = el.nextSibling;   // "işaretle (sayaç)." boş kalınca "()" basılmasın
        if (pv && pv.nodeType === 3 && /\($/.test(pv.data) && nx && nx.nodeType === 3 && /^\)/.test(nx.data)) { pv.data = pv.data.replace(/\s*\($/, ""); nx.data = nx.data.replace(/^\)/, ""); }
        el.innerHTML = "";
      });
      gv.querySelectorAll(".kontrol-ozet").forEach(function (x) {   // sayacı önceden boşalmış (ör. Başla örnek kartı) "()" kalmasın
        if (/\(\s*(<span[^>]*>\s*<\/span>)?\s*\)/.test(x.innerHTML)) x.innerHTML = x.innerHTML.replace(/\s*\(\s*(<span[^>]*>\s*<\/span>)?\s*\)/, "");
      });
    }
  }

  /* ---------- sayfa ---------- */
  L.sayfalar.yazdir = function (arg) {
    var p = (arg || "").split("/"), tur = p[0] || "", kim = p.slice(1).join("/"), govde, baslik, kapsam, ek = "", geri = "#basla", secenek = "", ss = SS();
    var dolu = !!L.tercih.al("yz.dolu", false), cizim = !!L.tercih.al("yz.cizim", false);
    if (tur === "") {
      return {baslik: "Yazdır", bolum: "yazdir", html: '<div class="sayfa yazdir-menu"><h1 class="kb-baslik">Yazdır: ne basılır</h1>' +
        '<p class="kb-alt">Tezgâhta kâğıtla çalışacaksan yalnız gerekeni bas. Her bağlantı önce önizleme açar; oradaki “Yazdır” düğmesine bas.</p>' + L.yazdirMenu(false) + "</div>",
        sonra: function (kok) {
          kok.querySelectorAll("select[data-yzm]").forEach(function (s) {
            s.addEventListener("change", function () { if (s.value) location.hash = "#yazdir/" + s.getAttribute("data-yzm") + "/" + encodeURIComponent(s.value); });
          });
        }};
    }
    var n = 0;
    if (tur === "kablo") {
      if (!L.kablo[kim]) return L.sayfalar.bulunamadi(arg, "yazdir");
      govde = '<div class="yz-kartlar">' + kartBaski(kim, true) + "</div>"; baslik = "Yazdır: " + kim; kapsam = "kablo kartı " + kim; ek = "kablo " + kim; geri = L.href.kablo(kim);
      n = (ss.kart || {})[kim];
    } else if (tur === "asama") {
      var ap = kim.split("/"), a = L.asama[ap[0]], oz = ap[1] === "ozet";
      if (!a) return L.sayfalar.bulunamadi(arg, "yazdir");
      govde = asamaBaski(a, oz); baslik = "Yazdır: aşama " + a.no; ek = "aşama " + a.no + " föyü" + (oz ? " (özet + kapı)" : "");
      kapsam = "aşama " + a.no + " föyü" + (oz ? ": özet ve kapı (kartsız)" : a.kablo_sayisi ? ": özet, kesim satırları, " + a.kablo_sayisi + " kablo kartı, kapı formu" : ": aşama, kapı formu");
      geri = L.href.asama(a.no); n = ((oz ? ss.ozet : ss.asama) || {})[a.no];
      if (a.kablo_sayisi) secenek = '<a class="btn" href="#yazdir/asama/' + a.no + (oz ? "" : "/ozet") + '">' + (oz ? "Kartlarıyla bas" : "Yalnız özet + kapı (kartsız)") + "</a>";
    } else if (tur === "kapi") {
      var g = L.kapi[kim]; if (!g) return L.sayfalar.bulunamadi(arg, "yazdir");
      govde = kapiBaski(g); baslik = "Yazdır: kapı " + g.no; kapsam = L.temiz(L.gor(g, "ad")); ek = "kapı " + g.no; geri = L.href.kapi(g.no); n = (ss.kapi || {})[g.no];
    } else if (tur === "parca") {
      if (!L.parca[kim]) return L.sayfalar.bulunamadi(arg, "yazdir");
      var pad = L.parca[kim].ad, pgo = L.parcaAd(pad);   // adres rota ya da eski kayıt adı olabilir; görünen metin hep görünen ad
      govde = '<div class="yz-parca">' + sayfaIc(L.sayfalar.parca(pad).html) + "</div>"; baslik = "Yazdır: " + pgo; kapsam = "parça: " + pgo; ek = "parça " + pgo; geri = L.href.parca(pad);
      n = (ss.parca || {})[pad];
    } else if (tur === "kesim") {
      govde = kesimSayfasi(); baslik = "Yazdır: kesim listesi"; kapsam = "kesim listesi"; ek = "kesim listesi"; geri = "#hazirlik/kesim"; n = ss.kesim;
    } else if (tur === "etiket") {
      var hepsi = !!L.tercih.al("ef.hepsi", false);
      govde = etiketSayfasi(hepsi); baslik = "Yazdır: etiket listesi"; kapsam = "etiket yazma listesi"; ek = "etiket yazma listesi"; geri = "#hazirlik/etiket"; n = hepsi ? 0 : ss.etiket;
      secenek = '<label class="onay"><input type="checkbox" id="yz-ef"' + (hepsi ? " checked" : "") + "><span>Bütün damar etiketleri (zorunlu olmayan " + L.etiketSayim().istege + " uç dahil)</span></label>";
    } else if (tur === "uc") {
      govde = ucSayfasi(); baslik = "Yazdır: uç malzemesi"; kapsam = "uç malzemesi ve makaron"; ek = "uç malzemesi"; geri = "#hazirlik/uc"; n = ss.uc;
    } else if (tur === "kurallar") {
      govde = kurallarSayfasi(); baslik = "Yazdır: kurallar ve sözlük"; kapsam = "kurallar ve sözlük"; ek = "kurallar ve sözlük"; geri = "#basla/guvenlik"; n = ss.kurallar;
    } else if (tur === "tum") {
      govde = tamRehber(); baslik = "Yazdır: bütün rehber"; kapsam = "bütün rehber"; ek = "bütün rehber"; n = ss.tum;
    } else return L.sayfalar.bulunamadi(arg, "yazdir");

    var kartli = tur === "kablo" || tur === "tum" || tur === "asama";
    var arac = '<div class="yz-arac ekran-yalniz"><div><b>Yazdır görünümü</b> · ' + e(kapsam) + (n && !(cizim && kartli) && !dolu ? " · " + sy(n) : "") + '</div><div class="dugme-satir">' +
      '<button class="btn ana" type="button" id="yz-bas">Yazdır</button><a class="btn" href="' + geri + '">Geri</a><a class="btn" href="#yazdir">Ne basılır</a>' + secenek +
      '<label class="onay"><input type="checkbox" id="yz-dolu"' + (dolu ? " checked" : "") + "><span>İşaretlerimle bas (kapalıysa kutular boş)</span></label>" +
      (kartli ? '<label class="onay"><input type="checkbox" id="yz-cizim"' + (cizim ? " checked" : "") + "><span>Kartlarda 1–3 damarlı kablonun bağlantı çizimi, “robotta nerede” ve parça yüzleri (kart uzar)</span></label>" : "") + "</div>" +
      '<p class="kucuk">A4, dikey; yazıcıda ölçek “%100” ya da “gerçek boyut” seç. Kart sayfa arasında bölünebilir: devam sayfasında ' +
      "“kimlik (devam)” başlığı, bölünen damarın devamında damar kimliği çıkar. Föyde önceki kartta aynen basılmış not, teyit ve yapılış tekrar basılmaz (yerine “kart X” göndermesi). 1–3 damarlı kartta bağlantı çizimi basılmaz (kartın tepesindeki A → B tablosu aynı eşleşmeyi verir); altı ve daha çok damarlı kartta çizim kartın sonundadır. " +
      "Kapı formu yeni sayfada başlar. Kablo notları basılır, kaynak satırları basılmaz. Altbilgide ne basıldığı, sürüm ve sayfa n / N.</p></div>";
    var sinif = "sayfa yazdir-gorunum" + (cizim ? "" : " cizimsiz") + (dolu ? "" : " bos-bas");
    return {baslik: baslik, bolum: "yazdir", html: '<div class="' + sinif + '">' + arac + '<div class="yz-icerik">' + govde + "</div></div>", sonra: function (kok) {
      L._yzEk = ek;
      L.baskiAltbilgi(ek);
      var gv = kok.querySelector(".yz-icerik");
      if (!cizim) gv.querySelectorAll(".kb-yuzler, .kb-nerede, .pr-nerede").forEach(function (x) { x.parentNode.removeChild(x); });
      baskiDuzelt(gv, dolu);
      kok.querySelector("#yz-bas").addEventListener("click", function () { window.print(); });
      kok.querySelector("#yz-dolu").addEventListener("change", function (ev) { L.tercih.koy("yz.dolu", ev.target.checked); L.goster(); });
      var cz = kok.querySelector("#yz-cizim");
      if (cz) cz.addEventListener("change", function (ev) { L.tercih.koy("yz.cizim", ev.target.checked); L.goster(); });
      var ef = kok.querySelector("#yz-ef");
      if (ef) ef.addEventListener("change", function (ev) { L.tercih.koy("ef.hepsi", ev.target.checked); L.goster(); });
    }};
  };
})();
