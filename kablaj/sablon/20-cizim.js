/* 20-cizim.js: kablo kartının bağlantı çizimi (SVG) ve "Robotta nerede" bileşeni (silüet + taban planı).
   Çizim yol göstermez: solda A tarafı parçaları, sağda B tarafı parçaları, her damar bir tel. */
(function () {
  "use strict";
  var L = window.L;
  L.ciz = L.ciz || {};
  var TEL_KALINLIK = {1: 2.5, 2: 3.6, 3: 4.8, 4: 6.4};

  /* Kablonun kutu / satır / tel yapısı (damar düzeyinden). */
  L.ciz.baglantiVeri = function (k) {
    var kut = {A: [], B: []}, harita = {A: {}, B: {}}, teller = [];
    k.damarlar.forEach(function (d, i) {
      var ta = L.taraflar(d), tel = {d: d, i: i};
      ["A", "B"].forEach(function (t) {
        var uc = ta[t]; if (!uc) return;
        var kk = harita[t][uc.parca];
        if (!kk) { kk = harita[t][uc.parca] = {parca: uc.parca, satirlar: [], sm: {}, ilk: i}; kut[t].push(kk); }
        var sk = uc.dugum + "|" + (uc.bara ? uc.bara.saplama : "");
        var sat = kk.sm[sk];
        if (!sat) { sat = kk.sm[sk] = {uc: uc, ilk: i, teller: [], kutu: kk}; kk.satirlar.push(sat); }
        sat.teller.push(tel); tel[t] = sat; tel[t + "uc"] = uc;
      });
      teller.push(tel);
    });
    // A satırlarına sıra numarası; B kutuları ve satırları bağlandıkları A satırlarının ortalamasına göre (kesişme azalır)
    var n = 0;
    kut.A.forEach(function (kk) { kk.satirlar.forEach(function (s) { s.g = n++; }); });
    kut.B.forEach(function (kk) {
      kk.satirlar.forEach(function (s) {
        var t = 0; s.teller.forEach(function (tl) { t += tl.A ? tl.A.g : tl.i; }); s.g = t / s.teller.length;
      });
      kk.satirlar.sort(function (a, b) { return a.g - b.g; });
      var t2 = 0; kk.satirlar.forEach(function (s) { t2 += s.g; }); kk.g = t2 / kk.satirlar.length;
    });
    kut.B.sort(function (a, b) { return a.g - b.g; });
    return {kut: kut, teller: teller};
  };

  /* Satır: büyük yazı düğüm adı / kart yazısı (buyuk_ad), alt satır kısa ayırt edici bilgi (yığın sırası, GPIO, pin no, damga). */
  function satirMetni(uc) {
    var o = L.ucOzet(uc), alt = [];
    if (uc.bara) {
      var ys = uc.bara.yigin_sira_tam || uc.bara.yigin_sira;
      alt.push("yığında alttan " + ys + "." + (uc.bara.yigin_toplam ? " / " + uc.bara.yigin_toplam : ""));
    } else if (uc.gpio != null) alt.push("GPIO " + uc.gpio);
    else if (uc.pca_kanal != null) alt.push("PWM pini");
    if (uc.pin_no && uc.pin_no.metin) alt.push(uc.pin_no.metin);
    if (o.yazisiz) alt.push("kartta yazı yok");
    else if (o.damga && o.damga.metin && !uc.bara) alt.push(o.damga.sinif === "arastirma" ? "veri sayfası" : o.damga.metin === "teyitsiz" ? "yeri kayıtta yok" : o.damga.metin);
    return {buyuk: o.buyuk, sinif: o.buyukSinif, bilinmiyor: o.bilinmiyor, alt: alt.join(" · "),
      bosta: !!(uc.kart_ek && uc.kart_ek.bu_asamada === "bosta")};
  }
  /* R5: damarın tamamı ya da bu ucu karar bekliyor (kart ile aynı kural). */
  function damarKarar(d) { var x = d && d.karar_bekliyor; return !!(x && x.deger && x.damar_duzeyi !== false && !x.uc); }
  function satirKarar(sat) {
    // ortak satırda (aynı saplamaya giden birkaç tel) yalnız bütün teller karar bekliyorsa satır "KARAR BEKLİYOR"
    return sat.teller.every(function (tl) { var u = tl.A === sat ? tl.Auc : tl.Buc; return damarKarar(tl.d) || !!(u && u.karar_bekliyor === true); });
  }
  /* Rengin koyu / açık sınıfı: koyu temada siyah tel ile beyaz tel ayırt edilsin (kenar rengi CSS'te). */
  function renkTonu(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return "";
    var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255, y = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return y < 0.22 ? " koyu-ton" : y > 0.85 ? " acik-ton" : "";
  }
  /* Ara elemanın çizimdeki kısa adı ve simge türü. */
  function araEtiket(ae) {
    return {tur: ae.tur === "sigorta" ? "sigorta" : ae.tur === "direnç" ? "direnc" : ae.tur === "diyot" ? "diyot" : "eleman",
      metin: (ae.deger || ae.tur || "") + (/^paralel/.test(ae.baglanti || "") ? " ∥" : "")};
  }

  function bezier(p0, p1, p2, p3, t) {
    var u = 1 - t;
    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
  }

  /* Bağlantı çizimi SVG metni. genislik: kabın iç genişliği (px). Telefon (≈ 320 px kap) yana kaymadan sığar.
     o.baski (70-yazdir.js): uç ve parça adları kırpılmaz (daha çok satır), tel etiketinde renk sözcüğü (siyah-beyaz baskıda okunur). */
  L.ciz.baglanti = function (k, genislik, o) {
    o = o || {};
    var V = L.ciz.baglantiVeri(k), e = L.e;
    var W = Math.max(280, Math.min(genislik || 700, 860));
    var dar = W < 520;
    var pad = 4, boxW = Math.round(dar ? W * 0.385 : Math.max(118, Math.min(260, W * 0.33))), xL = pad, xR = W - pad - boxW;
    // R10: telefonda (dar) çizim yazısı en az 14 px (CSS .bc-dar ile aynı ölçü)
    var adFs = dar ? 14 : 13, buyukFs = 16, altFs = dar ? 14 : 12, altH = dar ? 17 : 15, adH = dar ? 17 : 16;
    var hdrIc = boxW - 14, kutuAra = 12, ustBos = 8;
    var tx0 = dar ? 8 : 10, maxW = boxW - tx0 - 10;
    function kutuOlc(kk) {
      kk.adSatir = L.sar(L.parcaAd(kk.parca), hdrIc, adFs, true, o.baski ? 4 : dar ? 3 : 2);
      kk.hh = 8 + kk.adSatir.length * adH + 4;
      kk.satirlar.forEach(function (s) {
        s.m = satirMetni(s.uc);
        s.m.karar = satirKarar(s);
        s.bSat = s.m.bilinmiyor ? ["kayıtta yok"] : L.sar(s.m.buyuk, maxW, buyukFs, true, o.baski ? 6 : 3);
        s.aSat = s.m.alt ? L.sar(s.m.alt, maxW, altFs, false, o.baski ? 6 : dar ? 3 : 2) : [];
        // "şimdi takma: aşama N" ve "KARAR BEKLİYOR" kendi satırında, kırpılmadan (gerekirse iki satır)
        s.uSat = s.m.karar ? L.sar("KARAR BEKLİYOR: bağlama", maxW, altFs, true, 3) :
          s.m.bosta ? L.sar("şimdi takma" + (s.uc.kart_ek.takilacagi_asama ? ": aşama " + s.uc.kart_ek.takilacagi_asama : ""), maxW, altFs, true, 3) : [];
        if (s.m.karar) s.m.bosta = true;
        s.h = 10 + s.bSat.length * 19 + (s.aSat.length + s.uSat.length) * altH + 4;
      });
      kk.h = kk.hh + kk.satirlar.reduce(function (a, s) { return a + s.h; }, 0) + 4;
    }
    V.kut.A.forEach(kutuOlc); V.kut.B.forEach(kutuOlc);
    function sutunYuk(liste) { return liste.reduce(function (a, kk) { return a + kk.h; }, 0) + Math.max(0, liste.length - 1) * kutuAra; }
    var hA = sutunYuk(V.kut.A), hB = sutunYuk(V.kut.B), H = Math.max(hA, hB) + 2 * ustBos;
    function yerlestir(liste, x, h) {
      var y = ustBos + (H - 2 * ustBos - h) / 2;
      liste.forEach(function (kk) {
        kk.x = x; kk.y = y;
        var sy = y + kk.hh;
        kk.satirlar.forEach(function (s) { s.y0 = sy; s.cy = sy + s.h / 2; sy += s.h; });
        y += kk.h + kutuAra;
      });
    }
    yerlestir(V.kut.A, xL, hA); yerlestir(V.kut.B, xR, hB);

    var out = [], tel = [], bant = [], ara = [], etk = [], kutular = [];
    var x1 = xL + boxW, x2 = xR, xm = (x1 + x2) / 2, bosluk = x2 - x1;
    var makaron = k.makaron || {}, hazir = makaron.sinif_anahtari === "hazir";
    var w = TEL_KALINLIK[k.kesit && k.kesit.kalinlik] || 3;
    var yerlesen = [];
    function carpisir(r) {
      return yerlesen.some(function (q) { return !(r.x + r.w < q.x || q.x + q.w < r.x || r.y + r.h < q.y || q.y + q.h < r.y); });
    }
    function ortusme(r) {
      var t = 0;
      yerlesen.forEach(function (q) {
        var ox = Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x), oy = Math.min(r.y + r.h, q.y + q.h) - Math.max(r.y, q.y);
        if (ox > 0 && oy > 0) t += ox * oy;
      });
      return t;
    }
    function nokta(t, y1, y2) { return {x: bezier(x1, xm, xm, x2, t), y: bezier(y1, y1, y2, y2, t)}; }
    // ara elemanlar (seri sigorta / direnç / diyot; paralel diyot) tel ortasında, değeri yazılı simgeyle
    V.teller.forEach(function (t) {
      if (!t.A || !t.B) return;
      (t.d.ara_elemanlar || []).forEach(function (ae) {
        var yan = ae.uc ? ((t.d.taraf && t.d.taraf[ae.uc]) || (ae.uc === "a" ? "A" : "B")) : null;
        var adaylar = yan === "A" ? [0.3, 0.22, 0.4] : yan === "B" ? [0.7, 0.78, 0.6] : [0.5, 0.4, 0.6, 0.3, 0.7];
        var a = araEtiket(ae);
        var fs = dar ? 14 : 12, simgeW = 14, mw = L.metinGenisligi(a.metin, fs, true);
        // R10: dar ekranda kutu yalnız simge (yön simgesi hiç düşmez); değer kutunun üstünde / altında, tel iki yanda görünür kalır
        var yalnizSimge = dar && mw + simgeW + 14 > bosluk - 40, simgeli = true;
        var bw = yalnizSimge ? simgeW + 10 : Math.max(26, mw + simgeW + 10), bh = 20, p = null, r = null, dy = 0;
        if (yalnizSimge) adaylar = yan === "A" ? [0.45, 0.35, 0.55] : yan === "B" ? [0.55, 0.65, 0.45] : [0.5, 0.4, 0.6];
        for (var ai = 0; ai < adaylar.length; ai++) {
          p = nokta(adaylar[ai], t.A.cy, t.B.cy);
          r = {x: p.x - bw / 2, y: p.y - bh / 2, w: bw, h: bh};
          if (!carpisir(r)) break;
        }
        yerlesen.push(r);
        var dr = null;
        if (yalnizSimge) {   // değer yazısı: önce üstte, çakışırsa altta; tel boşluğuna (kutular arası) sığdırılır
          if (L.metinGenisligi(a.metin, fs, true) + 8 > bosluk - 4) { a.metin = a.metin.replace(/ ∥$/, ""); mw = L.metinGenisligi(a.metin, fs, true); }
          var dw = mw + 8, dx = dw <= bosluk - 4 ? Math.min(Math.max(p.x - dw / 2, x1 + 2), x2 - dw - 2) : Math.min(Math.max(p.x - dw / 2, 2), W - dw - 2);
          dr = {x: dx, y: r.y - fs - 6, w: dw, h: fs + 4};
          if (dr.y < 0 || carpisir(dr)) dr = {x: dx, y: r.y + bh + 2, w: dw, h: fs + 4};
          yerlesen.push(dr);
        }
        var g = ['<g class="bc-ara ' + a.tur + '"><title>' + e(L.gor(ae, "ad") || ae.ad || a.metin) + "</title>",
          '<rect class="bc-ara-kutu" x="' + r.x + '" y="' + r.y + '" width="' + bw + '" height="' + bh + '" rx="4"/>'];
        var sx = r.x + 5, sy = p.y;
        if (dr) g.push('<rect class="bc-ara-zemin" x="' + dr.x + '" y="' + dr.y + '" width="' + dr.w + '" height="' + dr.h + '" rx="3"/>' +
          '<text class="bc-ara-yazi" x="' + (dr.x + dr.w / 2) + '" y="' + (dr.y + dr.h - 5) + '" text-anchor="middle" font-size="' + fs + '">' + e(a.metin) + "</text>");
        if (simgeli) {
          if (a.tur === "sigorta") g.push('<rect class="bc-ara-simge" x="' + sx + '" y="' + (sy - 4) + '" width="12" height="8" rx="2"/><path class="bc-ara-simge" d="M' + (sx - 1) + " " + sy + "h14" + '"/>');
          else if (a.tur === "direnc") g.push('<path class="bc-ara-simge" d="M' + sx + " " + sy + "l2 -4 2 8 2 -8 2 8 2 -8 2 4" + '"/>');
          else if (a.tur === "diyot") g.push('<path class="bc-ara-simge dolgu" d="M' + sx + " " + (sy - 5) + "v10l9 -5z" + '"/><path class="bc-ara-simge" d="M' + (sx + 10) + " " + (sy - 5) + "v10" + '"/>');
          else g.push('<circle class="bc-ara-simge" cx="' + (sx + 6) + '" cy="' + sy + '" r="4"/>');
        }
        if (!dr) g.push('<text class="bc-ara-yazi" x="' + (sx + simgeW + 1) + '" y="' + (sy + fs * 0.36) + '" font-size="' + fs + '">' + e(a.metin) + "</text>");
        g.push("</g>");
        ara.push(g.join(""));
      });
    });
    V.teller.forEach(function (t) {
      if (!t.A || !t.B) return;
      var y1 = t.A.cy, y2 = t.B.cy, d = t.d, renk = (d.tel_rengi && d.tel_rengi.hex) || "#9e9e9e";
      var bilinmez = d.tel_rengi && d.tel_rengi.sinif === "bilinmiyor", ton = renkTonu(renk);
      var yol = "M" + x1 + " " + y1 + " C" + xm + " " + y1 + " " + xm + " " + y2 + " " + x2 + " " + y2;
      tel.push('<path class="bc-kenar' + ton + '" d="' + yol + '" stroke-width="' + (w + 2.4) + '"/>');
      // R5: karar bekleyen damar kesik çizilir, etiketinde "KARAR BEKLİYOR: bağlama" (yalnız bir ucu bekleyen damar: o uçta satır yazısı)
      var karar = damarKarar(d);
      tel.push('<path class="bc-tel' + (karar ? " karar" : "") + '" d="' + yol + '" stroke="' + e(renk) + '" stroke-width="' + w + '"' +
        (karar ? ' stroke-dasharray="3 6"' : bilinmez ? ' stroke-dasharray="7 5"' : "") + "><title>" +
        e((karar ? "KARAR BEKLİYOR: bağlama · " : "") + d.etiket + " " + L.damarAd(d) + " · " + (d.tel_rengi ? d.tel_rengi.ad : "")) + "</title></path>");
      if (!hazir) {
        var bl = dar ? 9 : 14, bh = w + 6, bton = renkTonu(makaron.cizim);
        bant.push('<rect class="bc-bant' + bton + '" x="' + (x1 + 1) + '" y="' + (y1 - bh / 2) + '" width="' + bl + '" height="' + bh + '" rx="2" fill="' + e(makaron.cizim) + '"/>');
        bant.push('<rect class="bc-bant' + bton + '" x="' + (x2 - 1 - bl) + '" y="' + (y2 - bh / 2) + '" width="' + bl + '" height="' + bh + '" rx="2" fill="' + e(makaron.cizim) + '"/>');
      }
      // dar ekranda orta boşluk kısa: etiket ".3" biçimine iner (damar blokları tam etiketi verir)
      var metin = dar ? "." + d.sira : d.etiket + (d.ad && d.ad.length <= 4 ? " " + L.eksi(d.ad) : "");
      // tek damarlı kartta ".1" / "U06.1" etiketi bilgi taşımaz (damar bloğu söyler): karar yoksa çizilmez
      if (V.teller.length === 1 && !karar) return;
      var efs = dar ? 14 : 12, secenek = [[metin]];
      if (karar) {   // sığan ilk biçim: tek satır, iki satır, üç satır (dar ekranda ".13 KARAR / BAĞLAMA")
        // dar ekranda "bağlama" uç satırlarında kırmızı yazılı; etiket tel boşluğuna sığsın diye iki kısa satır
        secenek = dar ? [["." + d.sira, "KARAR"]] :
          [[d.etiket + " KARAR BEKLİYOR: bağlama"], [d.etiket + " KARAR BEKLİYOR", "bağlama"], [d.etiket, "KARAR BEKLİYOR", "bağlama"]];
      }
      if (o.baski && !karar && !bilinmez && d.tel_rengi && d.tel_rengi.ad) {   // siyah-beyaz baskı: renk sözcüğü, sığmazsa ilk renk adı, o da sığmazsa yok
        var rAd = d.tel_rengi.ad.split(" (")[0], sigar = function (m) { return L.metinGenisligi(m, 12, true) + 12 <= bosluk - 16; };
        var rKisa = (rAd.replace(/^[^:]*:\s*/, "").split(/\s*\/\s*/)[0] || "").trim();
        if (sigar(metin + " · " + rAd)) metin += " · " + rAd; else if (rKisa && sigar(metin + " · " + rKisa)) metin += " · " + rKisa;
        secenek = [[metin]];
      }
      // etiket kutulara (parça kutuları) taşmasın: kutular da engel sayılır
      var kutuEngel = [{x: xL, y: -1e4, w: boxW, h: 2e4}, {x: xR, y: -1e4, w: boxW, h: 2e4}];
      function engel(r) {
        var t = ortusme(r);
        kutuEngel.forEach(function (q) { var ox = Math.min(r.x + r.w, q.x + q.w) - Math.max(r.x, q.x); if (ox > 0) t += ox * r.h; });
        return t;
      }
      var r = null, enIyi = null, enAz = Infinity, satirlar = secenek[0];
      var ts = dar ? [0.5, 0.2, 0.8, 0.35, 0.65, 0.12, 0.88, 0.27, 0.73] : [0.5, 0.36, 0.64, 0.24, 0.76, 0.42, 0.58, 0.3, 0.7, 0.16, 0.84];
      ara: for (var si = 0; si < secenek.length; si++) {
        var st = secenek[si], lw = Math.max.apply(null, st.map(function (x) { return L.metinGenisligi(x, efs, true); })) + 12, lh = st.length * (efs + 4) + 4;
        // R11 (baskı bulgusu 9): tel üstünde boş yer yoksa etiket telin hemen üstüne / altına kayar (ara eleman kutusunu, pin adını örtmesin)
        var kay = [0, -(lh / 2 + 9), lh / 2 + 9];
        for (var di = 0; di < kay.length; di++) {
          for (var i = 0; i < ts.length; i++) {
            var p = nokta(ts[i], y1, y2);
            // etiket tel boşluğuna sığıyorsa boşluğun içinde tutulur (kutulara binmez)
            var lx = lw <= bosluk - 2 ? Math.min(Math.max(p.x - lw / 2, x1 + 1), x2 - lw - 1) : Math.min(Math.max(p.x - lw / 2, 1), W - lw - 1);
            r = {x: lx, y: p.y - lh / 2 + kay[di], w: lw, h: lh};
            if (r.y < 1 || r.y + r.h > H - 1) continue;
            var ort = engel(r);
            if (!ort) { enIyi = r; satirlar = st; break ara; }
            if (ort < enAz) { enAz = ort; enIyi = r; satirlar = st; }   // hiçbir yer boş değilse en az örtüşen
          }
        }
      }
      if (!enIyi) { var p0 = nokta(0.5, y1, y2), st0 = secenek[0], lw0 = Math.max.apply(null, st0.map(function (x) { return L.metinGenisligi(x, efs, true); })) + 12;
        enIyi = {x: Math.min(Math.max(p0.x - lw0 / 2, 1), W - lw0 - 1), y: p0.y - (st0.length * (efs + 4) + 4) / 2, w: lw0, h: st0.length * (efs + 4) + 4}; satirlar = st0; }
      r = enIyi;
      yerlesen.push(r);
      etk.push('<g><rect class="bc-etk' + (karar ? " karar" : "") + '" x="' + r.x + '" y="' + r.y + '" width="' + r.w + '" height="' + r.h + '" rx="9"/>' +
        satirlar.map(function (s, j) {
          return '<text class="bc-etk-yazi' + (karar ? " karar" : "") + '" x="' + (r.x + r.w / 2) + '" y="' + (r.y + efs + 2 + j * (efs + 4)) + '" text-anchor="middle">' + e(s) + "</text>";
        }).join("") + "</g>");
    });

    function kutuCiz(kk, solda) {
      var s = [];
      s.push('<rect class="bc-kutu" x="' + kk.x + '" y="' + kk.y + '" width="' + boxW + '" height="' + kk.h + '" rx="8"/>');
      s.push('<path class="bc-bas" d="M' + (kk.x + 0.75) + " " + (kk.y + kk.hh) + " V" + (kk.y + 8) + " q0 -7.25 7.25 -7.25 H" +
        (kk.x + boxW - 8) + " q7.25 0 7.25 7.25 V" + (kk.y + kk.hh) + ' Z"/>');
      var ad = kk.adSatir.map(function (t, i) {
        return '<text class="bc-ad" x="' + (kk.x + 7) + '" y="' + (kk.y + 20 + i * adH) + '">' + e(t) + "</text>";
      }).join("");
      s.push(L.parca[kk.parca] ? '<a href="' + L.href.parca(kk.parca) + '">' + ad + "<title>" + e(L.parcaAd(kk.parca)) + ": parça sayfası</title></a>" : ad);
      var tx = kk.x + (solda ? tx0 : 14);
      kk.satirlar.forEach(function (sat, j) {
        if (j > 0) s.push('<line class="bc-ayrac" x1="' + (kk.x + 6) + '" x2="' + (kk.x + boxW - 6) + '" y1="' + sat.y0 + '" y2="' + sat.y0 + '"/>');
        var m = sat.m, by = sat.y0 + 22;
        if (m.bilinmiyor) {
          s.push('<rect class="bc-kyok" x="' + tx + '" y="' + (by - 14) + '" width="' + Math.min(maxW, 96) + '" height="19" rx="4"/>' +
            '<text class="bc-kyok-yazi" x="' + (tx + 5) + '" y="' + by + '">kayıtta yok</text>');
        } else {
          sat.bSat.forEach(function (t, i) {
            s.push('<text class="bc-buyuk' + (m.sinif === "oneri" ? " oneri-ad" : "") + (m.bosta ? " bosta" : "") + '" x="' + tx + '" y="' + (by + i * 19) + '">' +
              e(t) + (i === 0 ? "<title>" + e(m.buyuk) + "</title>" : "") + "</text>");
          });
        }
        var ay = by + sat.bSat.length * 19 - 3;
        sat.aSat.forEach(function (t, i) {
          s.push('<text class="bc-alt" x="' + tx + '" y="' + (ay + i * altH) + '">' + e(t) + "</text>");
        });
        sat.uSat.forEach(function (t, i) {
          s.push('<text class="bc-alt ' + (m.karar ? "karar-yazi" : "bosta-yazi") + '" x="' + tx + '" y="' + (ay + (sat.aSat.length + i) * altH) + '">' + e(t) + "</text>");
        });
        s.push('<circle class="bc-pin" cx="' + (solda ? kk.x + boxW : kk.x) + '" cy="' + sat.cy + '" r="3.5"/>');
      });
      return s.join("");
    }
    V.kut.A.forEach(function (kk) { kutular.push(kutuCiz(kk, true)); });
    V.kut.B.forEach(function (kk) { kutular.push(kutuCiz(kk, false)); });
    out.push('<svg xmlns="http://www.w3.org/2000/svg"' + (dar ? ' class="bc-dar"' : "") + ' width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H +
      '" role="img" aria-label="' + e(k.kimlik + " bağlantı çizimi") + '">');
    out.push(tel.join(""), bant.join(""), kutular.join(""), ara.join(""), etk.join(""), "</svg>");
    return out.join("");
  };
  L.cizimler.baglanti = function (el) {
    var k = L.kablo[el.getAttribute("data-kablo")]; if (!k) return;
    el.innerHTML = L.ciz.baglanti(k, el.clientWidth - 2);
  };

  /* ---------- Robotta nerede ----------
     adlar: parça adları (numaralanır); o.demetler: vurgulanacak demet bölgeleri (kablonun döşendiği yer). */
  L.ciz.nerede = function (adlar, o) {
    o = o || {};
    var K = L.M.konum, e = L.e;
    if (!K) return '<p>' + L.kayitYok(null, "konum: kaynak/konum.json üretimde yoktu") + "</p>";
    var bolgeAd = {};
    (K.bolgeler || []).forEach(function (b) { bolgeAd[b.ad] = b; });
    var ucBolge = {}, demet = {};
    (o.demetler || []).forEach(function (d) { if (d) demet[d] = true; });
    var kayitlar = adlar.map(function (ad, i) {
      var p = L.parca[ad], kn = p && p.konum && p.konum_durumu !== "kayitta-yok" ? p.konum : (K.parcalar && K.parcalar[ad]) || null;
      if (kn && kn.bolge) ucBolge[kn.bolge] = true;
      return {ad: ad, no: i + 1, k: kn};
    });
    // silüet
    var S = K.siluet, vb = S.viewbox || [0, 0, 600, 1620], g = [];
    (S.govde || []).slice().sort(function (a, b) { return (a.sira || 0) - (b.sira || 0); }).forEach(function (s) {
      var cls = "sl-govde" + (s.cizgi === "kesik" ? " kesik" : "");
      if (s.sekil === "rect") g.push('<rect class="' + cls + '" x="' + s.x + '" y="' + s.y + '" width="' + s.w + '" height="' + s.h + '" rx="6"/>');
      else if (s.d) g.push('<path class="' + cls + '" d="' + e(s.d) + '"/>');
    });
    (K.bolgeler || []).forEach(function (b) {
      if (!b.siluet) return;
      var cls = "sl-bolge" + (demet[b.ad] ? " demet" : "") + (ucBolge[b.ad] ? " uc" : "");
      g.push('<rect class="' + cls + '" x="' + b.siluet.x + '" y="' + b.siluet.y + '" width="' + b.siluet.w + '" height="' + b.siluet.h + '" rx="8">' +
        "<title>" + e(L.bolgeAd(b.ad)) + "</title></rect>");
    });
    var kumeler = [];   // birbirine 70 birimden yakın noktalar tek etikette ("1,2")
    kayitlar.forEach(function (r) {
      var n = r.k && r.k.siluet_nokta; if (!n) return;
      var k2 = null;
      kumeler.forEach(function (c) { if (!k2 && Math.abs(c.x - n.x) < 70 && Math.abs(c.y - n.y) < 70) k2 = c; });
      if (k2) { k2.no.push(r.no); k2.xs.push(n.x); k2.x = k2.xs.reduce(function (a, b) { return a + b; }, 0) / k2.xs.length; }
      else kumeler.push({x: n.x, y: n.y, xs: [n.x], no: [r.no]});
    });
    kumeler.forEach(function (c) {
      var t = c.no.join(","), w = Math.max(72, t.length * 27 + 30);
      g.push('<rect class="sl-nokta" x="' + (c.x - w / 2) + '" y="' + (c.y - 36) + '" width="' + w + '" height="72" rx="36"/><text class="sl-no" x="' + c.x + '" y="' + c.y + '">' + t + "</text>");
    });
    var siluet = '<figure class="nr-siluet"><svg viewBox="' + vb.join(" ") + '" role="img" aria-label="önden silüet">' + g.join("") + "</svg>" +
      "<figcaption>Önden görünüş: çizimin sağı senin sağın.</figcaption></figure>";
    // cümleler
    var li = kayitlar.map(function (r) {
      var c;
      if (!r.k) c = L.kayitYok(null, "konum");
      else {
        // R2: bölge kodu ("(K1)", "(F1)") yazılmaz; "konumu modelde yok" yerine "tam yeri bilinmiyor"
        c = e(String(r.k.cumle || L.bolgeAd(r.k.bolge) || "").replace(/\s*\((?:[FK]\d)\)/g, "")
          .replace(/;\s*konumu modelde yok\.?/i, " (tam yeri bilinmiyor)").replace(/\bbölgesi\b(?= \(tam)/, "bölgesinde"));
        if (r.k.guven === "tahmin") c += ' <span class="isr oneri" title="Yer tasarım modelinden; kutu ölçüsü tahmini">öneri</span>';
        if (r.k.guven === "yok" && !/tam yeri bilinmiyor/.test(c)) c += " (tam yeri bilinmiyor)";
      }
      return '<li><span class="nr-no">' + r.no + "</span><span>" + L.parcaBag(r.ad) + ": " + c + "</span></li>";
    }).join("");
    var demetMetni = Object.keys(demet).length ? '<p class="kucuk">Kablonun demeti (dolu bölge): ' + e(Object.keys(demet).map(L.bolgeAd).join(", ")) +
      "; uçların bölgesi kalın çerçeveli.</p>" : "";
    // taban planları
    var planlar = [];
    ((K.taban_plani && K.taban_plani.katlar) || []).forEach(function (kat) {
      var bu = kayitlar.filter(function (r) { return r.k && r.k.kat === kat.ad && r.k.kutu; });
      if (!bu.length) return;
      var cs = kat.cizim_siniri || kat.sinir, m = 14, x0 = cs.x0 - m, z0 = cs.z0 - m, ww = cs.x1 - cs.x0 + 2 * m, hh = cs.z1 - cs.z0 + 2 * m + 34;
      var p = [];
      var sn = kat.sinir || cs;
      p.push('<rect class="tp-sinir" x="' + sn.x0 + '" y="' + sn.z0 + '" width="' + (sn.x1 - sn.x0) + '" height="' + (sn.z1 - sn.z0) + '" rx="10"/>');
      var etkin = {};
      bu.forEach(function (r) { etkin[r.ad] = r; });
      (kat.parcalar || []).forEach(function (ad) {
        var kn = K.parcalar[ad]; if (!kn || !kn.kutu || etkin[ad]) return;
        var b = kn.kutu;
        p.push('<rect class="tp-kutu" x="' + b.x0 + '" y="' + b.z0 + '" width="' + (b.x1 - b.x0) + '" height="' + (b.z1 - b.z0) + '"><title>' + e(L.parcaAd(ad)) + "</title></rect>");
      });
      // numaralar: merkezleri yazı boyundan (40) yakın kutular tek etikette ("2,3"), silüetteki gibi
      var nk = [];
      bu.forEach(function (r) {
        var b = r.k.kutu, cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2;
        p.push('<rect class="tp-kutu etkin" x="' + b.x0 + '" y="' + b.z0 + '" width="' + (b.x1 - b.x0) + '" height="' + (b.z1 - b.z0) + '"><title>' + e(L.parcaAd(r.ad)) + "</title></rect>");
        var c = null;
        nk.forEach(function (q) { if (!c && Math.abs(q.x - cx) < 30 + 13 * q.no.join(",").length && Math.abs(q.z - cz) < 52) c = q; });
        if (c) { c.no.push(r.no); c.xs.push(cx); c.zs.push(cz); c.x = c.xs.reduce(function (a, v) { return a + v; }, 0) / c.xs.length; c.z = c.zs.reduce(function (a, v) { return a + v; }, 0) / c.zs.length; }
        else nk.push({x: cx, z: cz, xs: [cx], zs: [cz], no: [r.no]});
      });
      var altSinir = cs.z1;
      nk.forEach(function (q) {
        var yt = q.no.join(","), yw = yt.length * 13 + 6;   // yazı çizim sınırından taşmasın
        var qx = Math.min(Math.max(q.x, x0 + yw), x0 + ww - yw);
        p.push('<text class="tp-no" x="' + qx + '" y="' + q.z + '">' + yt + "</text>");
        altSinir = Math.max(altSinir, q.z + 22);
      });
      var onY = Math.max(cs.z1 + m + 26, altSinir + 34);
      hh = Math.max(hh, onY - z0 + 8);
      p.push('<text class="tp-on" x="' + (cs.x0 + cs.x1) / 2 + '" y="' + onY + '">ÖN ▼</text>');
      planlar.push('<figure><svg viewBox="' + x0 + " " + z0 + " " + ww + " " + hh + '" role="img" aria-label="' + e(kat.ad) + ' planı">' + p.join("") +
        "</svg><figcaption>" + e(kat.ad) + ": üstten bakış, ÖN aşağıda.</figcaption></figure>");
    });
    return '<div class="nerede">' + siluet + '<div class="nr-metin"><ol class="nr-liste">' + li + "</ol>" + demetMetni +
      (planlar.length ? '<div class="nr-planlar">' + planlar.join("") + "</div>" : "") + "</div></div>";
  };
})();
