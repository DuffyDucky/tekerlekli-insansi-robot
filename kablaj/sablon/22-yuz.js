/* 22-yuz.js: parça yüzü çizimleri. Hepsi HTML metni döndürür.
   L.ciz.yuz(p, o)     : parçanın türüne göre doğru çizimi seçer (bara / sigorta kutusu / kart yüzü / uç şeridi)
   o.vurgu             : {damarEtiketi: true} verilirse yalnız bu damarların uçları vurgulanır (kablo kartı küçük çizimi)
   o.kucuk             : küçük gösterim (kablo kartı); bant ve kroki eklenmez */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };
  L.ciz = L.ciz || {};

  function vurgulu(u, o) {
    if (!o.vurgu) return false;
    return (u.kullanan || []).some(function (d) { return o.vurgu[d]; });
  }
  function telRengi(etk) { var x = L.damar[etk]; return x && x.d.tel_rengi ? x.d.tel_rengi.hex : "#9e9e9e"; }
  /* Üçüncü düzeltme turu (U12): yüzdeki uç etiketi.
     - Aynı kart noktasını paylaşan ama pin grubu farklı uçlar (Pi 5 USB-C test kartı VBUS / GND) modelin nokta_etiketi'yle ayrı yazılır.
     - Kart yazısı olmayan klemens ucunda düğüm adındaki IN+ / IN− / OUT+ / OUT− (kayıt) yazılır (XL4016); yüzde yazı varsa
       (XL4016 girişinde yalnız "+") pin adı o yazıdır (pilot-a düzeltme 2, küçük f).
     - Kart yazısı ve uç adı olmayan uçta kısa grup adı ("sabit kablo"); hub'ın boş portları "port 3 (boş)", "port 4 · uç yüzü (boş)". */
  function klemensPin(u) { var m = /·\s*((?:IN|OUT)\s?[+−-])\s*$/.exec(u.dugum || ""); return m ? L.eksi(m[1].replace(/\s/g, "")) : null; }
  function yuzYazisiz(u) {
    var pb = /^(.*?):\s*port\s+(\d+)\s+boş/i.exec(u.grup || "");
    if (pb) return "port " + pb[2] + (/uç yüz/i.test(pb[1]) ? " · uç yüzü" : "") + " (boş)";
    var y = L.yazisizAd(u), gk = u.grup_kisa;
    return gk && y && y !== gk && y.indexOf(gk) === 0 ? gk : y;
  }
  /* Aynı parçada aynı yazılı iki uç (göğüs ekranı jakı "DC" ×2) düğümün kutbuyla ayrılır: "DC+" / "DC−". */
  function etiketMetni(u, p) {
    var s = etiketTemel(u), m = /\s([+−-])$/.exec(u.dugum || "");
    if (!p || !p.yuz_uclari || !m || /[+−-]\s*$/.test(s)) return s;
    return p.yuz_uclari.some(function (x) { return x !== u && etiketTemel(x) === s; }) ? s + L.eksi(m[1]) : s;
  }
  function etiketTemel(u) {
    if (u.nokta_etiketi) return u.nokta_etiketi;
    var kp = klemensPin(u);
    if (kp && !u.uc_adi && !u.kart_yazisi) return kp;
    return L.eksi(u.kart_yazisi) || u.uc_adi || yuzYazisiz(u) || "?";
  }
  /* Köprülü uç (BTS7960 L_EN / L_IS): kablosu yok ama boş da değil; aynı düğümdeki uç vurguluysa o da vurgulanır. */
  function kopruVurgulu(u, p, o) {
    if (!u.kopru || !o.vurgu) return false;
    return p.yuz_uclari.some(function (x) { return x.dugum === u.dugum && x !== u && vurgulu(x, o); });
  }
  function genislik(s, fs) { return String(s == null ? "" : s).length * fs * 0.66; }   // büyük harfli etiketler için temkinli

  L.ciz.ucEtiketi = etiketMetni;   // kablo tahtası uç yazısı aynı sözcük (26-tahta-ciz.js)
  /* Yüzün kendi pin adı mı (nokta etiketi, klemens adı, kart yazısı, uç adı); değilse ad grubun adından gelir. */
  function yuzAdiVar(u) {
    if (u.nokta_etiketi) return true;
    var kp = klemensPin(u);
    if (kp && !u.uc_adi && !u.kart_yazisi) return true;
    return !!(L.eksi(u.kart_yazisi) || u.uc_adi);
  }
  /* Tahtada pin adı (uydurulmaz): yüzün kendi adı ya da grubun yalnız bu pine düşen adı; aynı parçada başka pinle paylaşılan
     grup adı (ör. "servo fişi") pin adı değildir: null döner, tahta kayıttaki damar adına bakar (26-tahta-ciz.js). */
  L.ciz.ucEtiketiYuzden = function (u, p) {
    var s = etiketMetni(u, p);
    if (yuzAdiVar(u)) return s;
    if (!s || s === "?") return null;
    var paylasan = ((p && p.yuz_uclari) || []).some(function (x) { return x !== u && !yuzAdiVar(x) && etiketMetni(x, p) === s; });
    return paylasan ? null : s;
  };
  L.ciz.yuz = function (p, o) {
    o = o || {};
    if (p.bara) return L.ciz.bara(p, o);
    if (p.sigorta) return L.ciz.sigorta(p, o);
    if (p.cizim !== "yuz") return L.ciz.serit(p, o);
    return '<div class="yuz-kutu">' + L.ciz.yuzSvg(p, o) + "</div>";
  };

  /* Kart yüzü: gövde dikdörtgeni, kenarlarda uçlar gerçek sırasıyla (yuz_uclari kenar / sira). */
  L.ciz.yuzSvg = function (p, o) {
    o = o || {};
    var kenar = {ust: [], alt: [], sol: [], sag: [], yuz: []};
    p.yuz_uclari.forEach(function (u) {
      var k = kenar[u.kenar] ? u.kenar : "yuz";
      // 2x4 başlık (izgara): aynı sütundaki iki pin aynı konumda iki katman olarak çizilir (1. sıra içte, 2. sıra dışta)
      // U12: aynı sıradaki iki uç farklı nokta etiketi taşıyorsa (VBUS / GND) ayrı konumda, ayrı etiketle çizilir
      var iz = u.izgara, anah = iz ? "g" + iz.sutun : "s" + (u.sira == null ? 999 : u.sira) + (u.nokta_etiketi ? "|" + u.nokta_etiketi : "");
      var liste = kenar[k], s = iz ? iz.sutun : (u.sira == null ? 999 : u.sira), poz = null;
      for (var i = 0; i < liste.length; i++) if (liste[i].anah === anah) { poz = liste[i]; break; }
      if (!poz) { poz = {sira: s, anah: anah, uclar: [], izgara: !!iz}; liste.push(poz); }
      poz.uclar.push(u);
    });
    Object.keys(kenar).forEach(function (k) {
      kenar[k].sort(function (a, b) { return a.sira - b.sira; });
      kenar[k].forEach(function (poz) { if (poz.izgara) poz.uclar.sort(function (a, b) { return (a.izgara ? a.izgara.satir : 9) - (b.izgara ? b.izgara.satir : 9); }); });
    });
    var izgaraVar = Object.keys(kenar).some(function (k) { return kenar[k].some(function (poz) { return poz.izgara; }); });
    var tagGoster = function (u) { return u.kullanan.length && (!o.vurgu || vurgulu(u, o)); };
    // R10 (kablo kartı): etikette yalnız bu kablonun damarları, en çok dört; fazlası "+N"
    var tagListe = function (u) { return o.vurgu ? u.kullanan.filter(function (d) { return o.vurgu[d]; }) : u.kullanan; };
    var tagYaz = function (tags) { var n = o.vurgu ? 4 : 2; return tags.length > n ? tags.slice(0, n).join(" ") + " +" + (tags.length - n) : tags.join(" "); };
    // her kenarda katmanlar (aynı sıradaki ikinci, üçüncü uç); tümü boş ve aynı yazılı katman "satır etiketi" alır
    var bilgi = {};
    ["ust", "alt", "sol", "sag"].forEach(function (k) {
      var P = kenar[k], nk = 0;
      P.forEach(function (poz) { nk = Math.max(nk, poz.uclar.length); });
      var satirEtiketi = [];
      for (var j = 1; j < nk; j++) {
        var yazilar = {}, hepsiBos = true, var_ = 0;
        P.forEach(function (poz) { var u = poz.uclar[j]; if (!u) return; var_++; yazilar[etiketMetni(u, p)] = 1; if (u.kullanan.length || u.kopru) hepsiBos = false; });
        satirEtiketi[j] = (hepsiBos && Object.keys(yazilar).length === 1 && var_ > 2) ? Object.keys(yazilar)[0] : null;
      }
      var maxEt = 0, maxTag = 0;
      P.forEach(function (poz) {
        poz.etiket = poz.uclar.filter(function (u, j) { return !(j > 0 && satirEtiketi[j]); }).map(function (u) { return etiketMetni(u, p); }).join(" / ");   // parça verilmezse "DC / DC" (D4e)
        // nokta etiketi (pin grubu + işlev) kırpılmaz; öbürleri 160 px (U12: "port 4 · uç yüzü (boş)" sığar)
        poz.etiket = L.kisalt(poz.etiket, poz.uclar.some(function (u) { return u.nokta_etiketi; }) ? 260 : 160, 12, true);
        var tags = [];
        poz.uclar.forEach(function (u) { if (tagGoster(u)) tags = tags.concat(tagListe(u)); });
        if (!tags.length && poz.uclar.some(function (u) { return u.kopru; }) && !o.vurgu) tags = ["köprü"];
        poz.tag = tagYaz(tags);
        maxEt = Math.max(maxEt, genislik(poz.etiket, 12));
        maxTag = Math.max(maxTag, genislik(poz.tag, 11));
      });
      bilgi[k] = {nk: nk, satirEtiketi: satirEtiketi, maxEt: maxEt, maxTag: maxTag,
        ofs: 8 + Math.max(1, nk) * 14 + 4};   // etiket sütununun gövdeden uzaklığı
    });
    var PV = 24, PH = 24, TAG_ARA = 22, GS = 14;   // GS: iki satırlı grup adında satır aralığı (U12); etiket ile damar etiketi arası (renk karesi arada, yazıya değmez)
    var yuzPoz = kenar.yuz, yuzAdim = 0;
    yuzPoz.forEach(function (poz) {
      poz.etiket = L.kisalt(poz.uclar.map(function (u) { return etiketMetni(u, p); }).join(" / "), 120, 12, true);
      var tags = []; poz.uclar.forEach(function (u) { if (tagGoster(u)) tags = tags.concat(tagListe(u)); });
      poz.tag = tagYaz(tags);
      yuzAdim = Math.max(yuzAdim, L.metinGenisligi(poz.etiket, 12, true) + 14, L.metinGenisligi(poz.tag, 11, true) + 10, 56);
    });
    var adSatir = L.sar(L.parcaAd(p.ad), 200, 14, true, 2);
    var bw = Math.max(170, kenar.ust.length * PH + 30, kenar.alt.length * PH + 30, yuzPoz.length * yuzAdim + 20, 30 + 8 * p.ad.length > 230 ? 230 : 0);
    var bh = Math.max(110, kenar.sol.length * PV + 34, kenar.sag.length * PV + 34, yuzPoz.length ? 150 : 0);
    /* U12: sol / sağ kenardaki döndürülmüş grup adları gövdenin içinde; ortadaki parça adına binmesin diye gövde gerekirse genişler. */
    function bant(k) {
      var P = kenar[k], en = 0, i = 0;
      while (i < P.length) {
        var g = grupAd(P[i].uclar[0]), j = i;
        while (j + 1 < P.length && grupAd(P[j + 1].uclar[0]) === g) j++;
        if (g && j > i) en = Math.max(en, sarGrup(g, grupUz((j - i) * PV + 18)).length);
        i = j + 1;
      }
      return en ? 13 + en * GS + 4 : 0;
    }
    var yanBant = Math.max(bant("sol"), bant("sag"));
    if (yanBant) {
      var adEn = 0; adSatir.forEach(function (t) { adEn = Math.max(adEn, L.metinGenisligi(t, 14, true)); });
      bw = Math.max(bw, Math.ceil(adEn + 2 * yanBant + 8));
    }
    function genis(k) { var b = bilgi[k]; return kenar[k].length ? b.ofs + b.maxEt + (b.maxTag ? TAG_ARA + b.maxTag : 0) + 10 : 12; }
    var ML = genis("sol"), MR = genis("sag"), MT = genis("ust"), MB = genis("alt");
    // satır etiketleri uçtan dışa taşabilir: yatay kenarlarda sağa pay
    var satirPay = 0;
    ["ust", "alt"].forEach(function (k) { bilgi[k].satirEtiketi.forEach(function (s) { if (s) satirPay = Math.max(satirPay, L.metinGenisligi(s, 11) + 16); }); });
    MR = Math.max(MR, satirPay);
    var izNot = izgaraVar ? "2×4 başlık: içteki sıra pin 1 · 3 · 5 · 7, dıştaki sıra pin 2 · 4 · 6 · 8 (veri sayfası; kart yazısıyla teyit et)" : "";
    var W = Math.ceil(ML + bw + MR), H = Math.ceil(MT + bh + MB + (izNot ? 22 : 0)), bx = ML, by = MT;
    if (izNot) W = Math.max(W, Math.ceil(L.metinGenisligi(izNot, 11) + 16));
    var s = [];
    s.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' +
      e(p.ad + " yüz çizimi") + '">');
    s.push('<rect class="yz-govde" x="' + bx + '" y="' + by + '" width="' + bw + '" height="' + bh + '" rx="6"/>');
    // gövde ortasında ad
    var adY = by + bh / 2 - (adSatir.length - 1) * 9 + (yuzPoz.length ? -bh / 2 + 22 : 0);
    adSatir.forEach(function (t, i) { s.push('<text class="yz-ad" x="' + (bx + bw / 2) + '" y="' + (adY + i * 18) + '" text-anchor="middle">' + e(t) + "</text>"); });

    function padCls(u) {
      var v = vurgulu(u, o) || kopruVurgulu(u, p, o);
      return "yz-pad" + (u.kopru ? " kopru" : "") + (v ? " vurgu" : u.kullanan.length ? (o.vurgu ? " dolu soluk" : " dolu") : u.kopru ? (o.vurgu ? " soluk" : "") : " soluk");
    }
    function etkCls(poz) {
      var v = poz.uclar.some(function (u) { return vurgulu(u, o) || kopruVurgulu(u, p, o); }), d = poz.uclar.some(function (u) { return u.kullanan.length || u.kopru; });
      return "yz-etk" + (v ? " vurgu" : d && !o.vurgu ? " dolu" : "");
    }
    function baslik(u) {
      return "<title>" + e((L.eksi(u.kart_yazisi) || u.uc_adi || "yazı yok") + " · " + L.kisaGrup(L.gor(u, "grup")) + (u.pin_no ? " · " + u.pin_no.metin : "") +
        (u.kopru ? " · köprü → " + u.kopru.ile + " (kablo yok, kısa köprü)" : u.kullanan.length ? " · " + u.kullanan.join(", ") : " · boş")) + "</title>";
    }
    /* Aynı konumdaki iki katman (2x4 başlıkta aynı sütun) arasında köprü varsa kısa köşeli çizgi. */
    function kopruCiz(poz, merkez) {
      if (poz.uclar.length < 2 || !poz.uclar.some(function (u) { return u.kopru; })) return;
      var a = merkez(0), b = merkez(poz.uclar.length - 1);
      s.push('<path class="yz-kopru" d="M' + a.x + " " + a.y + " L" + b.x + " " + b.y + '"><title>köprü: iki pin kısa telle birleşir</title></path>');
    }
    function grupAd(u) { return L.kisaGrup(u.grup_kisa || u.grup); }
    /* Grup adı iki satıra sarılır; iki satıra da sığmazsa ikinci satır kısaltılır (tam ad uçların ipucunda).
       U12: satır aralığı GS (14 px; 12 px'te döndürülmüş satırlar üst üste biniyordu); sarma genişliği köşeli çizgiden 6 px fazla
       ("klemensi" kırpılmasın; komşu grup adına değmez: iki konum 48 px). */
    function sarGrup(g, w) {
      var r = L.sar(g, w, 11, false, 2);
      return r.length ? r : [g];
    }
    function grupUz(uz) { return Math.max(uz + 6, 20); }
    function grupCiz(k, P, konum) {   // ardışık aynı grup: gövde içinde ince köşeli çizgi + ad
      var i = 0;
      while (i < P.length) {
        var g = grupAd(P[i].uclar[0]), j = i;
        while (j + 1 < P.length && grupAd(P[j + 1].uclar[0]) === g) j++;
        var a = konum(P[i]), b = konum(P[j]);
        if (g && j > i) {
          if (k === "sol" || k === "sag") {
            var xx = k === "sol" ? bx + 7 : bx + bw - 7, y1 = a - 9, y2 = b + 9;
            s.push('<path class="yz-grup" d="M' + xx + " " + y1 + " V" + y2 + '"/>');
            var tx = k === "sol" ? xx + 6 : xx - 6, uz = y2 - y1;
            sarGrup(g, grupUz(uz)).forEach(function (t, si, liste) {   // R10: ad kırpılmaz, sığmazsa iki satır (içe doğru)
              // U12: rotate(-90)'da yazının üstü sola bakar; ilk satır en solda olmalı. Solda satırlar sağa (içe), sağda
              // son satır kenarda, öncekiler sola (içe) dizilir (önce sağ kenarda sıra tersti: "klemensi / giriş").
              var dx = k === "sol" ? si * GS : -(liste.length - 1 - si) * GS;
              s.push('<text class="yz-grup-ad" transform="translate(' + (tx + dx) + "," + (y1 + y2) / 2 + ') rotate(-90)" text-anchor="middle" dominant-baseline="' +
                (k === "sol" ? "hanging" : "auto") + '">' + e(t) + "</text>");
            });
          } else {
            var yy = k === "ust" ? by + 7 : by + bh - 7, x1 = a - 9, x2 = b + 9;
            s.push('<path class="yz-grup" d="M' + x1 + " " + yy + " H" + x2 + '"/>');
            sarGrup(g, Math.max(x2 - x1, 40)).forEach(function (t, si, liste) {
              // U12: alt kenarda da ilk satır üstte (önce "besleme / 5 V" tersti)
              s.push('<text class="yz-grup-ad" x="' + (x1 + x2) / 2 + '" y="' + (k === "ust" ? yy + 13 + si * GS : yy - 5 - (liste.length - 1 - si) * GS) + '" text-anchor="middle">' + e(t) + "</text>");
            });
          }
        }
        i = j + 1;
      }
    }
    ["sol", "sag"].forEach(function (k) {
      var P = kenar[k], B = bilgi[k]; if (!P.length) return;
      var y0 = by + (bh - P.length * PV) / 2;
      var cy = function (poz) { return y0 + PV * (P.indexOf(poz) + 0.5); };
      P.forEach(function (poz) {
        var y = cy(poz);
        poz.uclar.forEach(function (u, j) {
          var off = 8 + j * 14, px = k === "sol" ? bx - off - 5 : bx + bw + off - 5;
          s.push('<rect class="' + padCls(u) + '" x="' + px + '" y="' + (y - 5) + '" width="10" height="10" rx="2">' + baslik(u) + "</rect>");
        });
        var ex = k === "sol" ? bx - B.ofs : bx + bw + B.ofs, an = k === "sol" ? "end" : "start";
        s.push('<text class="' + etkCls(poz) + '" x="' + ex + '" y="' + (y + 4) + '" text-anchor="' + an + '">' + e(poz.etiket) + "</text>");
        if (poz.tag) {
          var tx = k === "sol" ? ex - B.maxEt - TAG_ARA : ex + B.maxEt + TAG_ARA;
          s.push('<text class="yz-tag' + (o.vurgu ? " vurgu" : "") + '" x="' + tx + '" y="' + (y + 4) + '" text-anchor="' + an + '">' + e(poz.tag) + "</text>");
          var dolu = poz.uclar.filter(function (u) { return u.kullanan.length; })[0];
          if (dolu) {
            var sx = k === "sol" ? tx + 7 : tx - 13;
            s.push('<rect x="' + sx + '" y="' + (y - 3) + '" width="6" height="6" rx="1" fill="' + e(telRengi(dolu.kullanan[0])) + '" stroke="var(--tel-kenar)" stroke-width=".6"/>');
          }
        }
        kopruCiz(poz, function (j) { var off = 8 + j * 14; return {x: k === "sol" ? bx - off : bx + bw + off, y: y + 7}; });
      });
      grupCiz(k, P, cy);
    });
    ["ust", "alt"].forEach(function (k) {
      var P = kenar[k], B = bilgi[k]; if (!P.length) return;
      var x0 = bx + (bw - P.length * PH) / 2;
      var cx = function (poz) { return x0 + PH * (P.indexOf(poz) + 0.5); };
      P.forEach(function (poz) {
        var x = cx(poz);
        poz.uclar.forEach(function (u, j) {
          var off = 8 + j * 14, py = k === "ust" ? by - off - 5 : by + bh + off - 5;
          s.push('<rect class="' + padCls(u) + '" x="' + (x - 5) + '" y="' + py + '" width="10" height="10" rx="2">' + baslik(u) + "</rect>");
        });
        var ey = k === "ust" ? by - B.ofs : by + bh + B.ofs, an = k === "ust" ? "start" : "end";
        s.push('<text class="' + etkCls(poz) + '" transform="translate(' + (x + 4) + "," + ey + ') rotate(-90)" text-anchor="' + an + '">' + e(poz.etiket) + "</text>");
        if (poz.tag) {
          var ty = k === "ust" ? ey - B.maxEt - 14 : ey + B.maxEt + 14;
          s.push('<text class="yz-tag' + (o.vurgu ? " vurgu" : "") + '" transform="translate(' + (x + 4) + "," + ty + ') rotate(-90)" text-anchor="' + an + '">' + e(poz.tag) + "</text>");
        }
        kopruCiz(poz, function (j) { var off = 8 + j * 14; return {x: x - 8, y: k === "ust" ? by - off : by + bh + off}; });
      });
      B.satirEtiketi.forEach(function (et, j) {
        if (!et) return;
        var off = 8 + j * 14, yy = k === "ust" ? by - off : by + bh + off;
        s.push('<text class="yz-satir-ad" x="' + (x0 + P.length * PH + 4) + '" y="' + (yy + 4) + '">' + e(et) + "</text>");
      });
      grupCiz(k, P, cx);
    });
    if (yuzPoz.length) {
      var gx = bx + (bw - yuzPoz.length * yuzAdim) / 2, gy = by + bh / 2 + 6;
      yuzPoz.forEach(function (poz, i) {
        var x = gx + yuzAdim * (i + 0.5), u0 = poz.uclar[0];
        var cls = padCls(u0).replace("yz-pad", "yz-pad");
        s.push('<circle class="' + cls + '" cx="' + x + '" cy="' + gy + '" r="10">' + baslik(u0) + "</circle>");
        s.push('<text class="' + etkCls(poz) + '" x="' + x + '" y="' + (gy + 28) + '" text-anchor="middle">' + e(poz.etiket) + "</text>");
        if (poz.tag) s.push('<text class="yz-tag' + (o.vurgu ? " vurgu" : "") + '" x="' + x + '" y="' + (gy + 44) + '" text-anchor="middle">' + e(poz.tag) + "</text>");
      });
    }
    if (izNot) s.push('<text class="yz-iz-not" x="8" y="' + (H - 7) + '">' + e(izNot) + "</text>");
    s.push("</svg>");
    return s.join("");
  };

  /* Uç şeridi: elde yapılan ya da yerleşimi bilinmeyen parçalar. Mantıksal gruplar, fiziksel yer çizilmez. */
  L.ciz.serit = function (p, o) {
    o = o || {};
    var gruplar = [], gm = {};
    p.yuz_uclari.forEach(function (u) {
      var g = L.kisaGrup(L.gor(u, "grup")) || "uçlar";
      if (!gm[g]) { gm[g] = {ad: g, uclar: []}; gruplar.push(gm[g]); }
      gm[g].uclar.push(u);
    });
    var h = '<div class="serit-gruplar">' + gruplar.map(function (g) {
      return '<div class="sg"><div class="sg-ad">' + e(g.ad) + '</div><div class="sg-uclar">' + g.uclar.map(function (u) {
        var v = vurgulu(u, o) || kopruVurgulu(u, p, o), cls = "su" + (v ? " vurgu" : u.kullanan.length ? " dolu" : u.kopru ? " kopru" : " bos");
        var tag = u.kullanan.length && (!o.vurgu || v) ? "<small>" + e(u.kullanan.join(" ")) + "</small>" :
          u.kopru ? "<small>köprü → " + e(u.kopru.ile) + "</small>" : (u.kullanan.length ? "" : "<small>boş</small>");
        var ad = L.eksi(u.kart_yazisi) || u.uc_adi;
        // aynı yazılı iki uç (göğüs ekranı jakı "DC" ×2) kutbuyla ayrılır: "DC+" / "DC−" (D4e; etiketMetni ile aynı kural)
        if (ad && p.yuz_uclari.some(function (x) { return x !== u && (L.eksi(x.kart_yazisi) || x.uc_adi) === ad; })) ad = etiketMetni(u, p);
        var yazi = ad ? e(ad) : '<span class="kucuk">yazı yok</span>';
        return '<span class="' + cls + '" title="' + e(L.gor(u, "grup") || "") + '"><b>' + yazi + "</b>" + tag + "</span>";
      }).join("") + "</div></div>";
    }).join("") + "</div>";
    if (!o.kucuk && p.guven === "elde-yapilan") {
      h += '<div class="kroki" aria-label="kroki ızgarası"></div><p class="kucuk">Kroki: kartı yapınca uçların yerini bu ızgaraya (baskıda) çiz.</p>';
    }
    return h;
  };

  /* Kablo kartının dar ekran gösterimi: yalnız bu kablonun bu parçadaki uçları, yatay şerit (sıra parça yüzündeki gibi). */
  L.ciz.ucSeridi = function (p, o) {
    o = o || {};
    var uclar = p.yuz_uclari.filter(function (u) { return vurgulu(u, o) || kopruVurgulu(u, p, o); });
    if (p.bara) {   // bara: saplama başına bu kablonun pabuçları
      return '<div class="yk-serit">' + p.bara.saplamalar.map(function (sp) {
        var tam = sp.yigin_tam || [];
        return tam.filter(function (x) { return x.damar && o.vurgu && o.vurgu[x.damar]; }).map(function (x) {
          return '<span class="su vurgu"><b>' + e(sp.kisaltma) + " · alttan " + x.sira + ". / " + tam.length + "</b><small>" + e(x.damar) + "</small></span>";
        }).join("");
      }).join("") + "</div>";
    }
    if (p.sigorta) {
      return '<div class="yk-serit">' + p.sigorta.filter(function (f) {
        return (f.kablolar || []).some(function (kid) { var k = L.kablo[kid]; return k && k.damarlar.some(function (d) { return o.vurgu && o.vurgu[d.etiket]; }); });
      }).map(function (f) { return '<span class="su vurgu"><b>' + e(f.yuva) + " · " + e(L.sayi(f.akim_a)) + " A</b><small>" + e(f.besledigi || "") + "</small></span>"; }).join("") +
        uclar.map(function (u) { return '<span class="su vurgu"><b>' + e(etiketMetni(u, p)) + "</b><small>" + e(u.kullanan.join(" ")) + "</small></span>"; }).join("") + "</div>";
    }
    return '<div class="yk-serit">' + uclar.map(function (u) {
      var yer = (L.kenarAd[u.kenar] || "") + (u.sira != null && u.kenar !== "yuz" ? " · sıra " + u.sira : "") + (u.pin_no ? " · " + u.pin_no.metin : "");
      var tag = u.kullanan.length ? u.kullanan.join(" ") : u.kopru ? "köprü → " + u.kopru.ile : "";
      // yazısız uçta grup adı uzun ("servo fişi (3 pin dişi JR / Futaba tipi, …)"): şeritte kısa, tamamı ipucunda
      var et = etiketMetni(u, p), kisa = !u.kart_yazisi && !u.uc_adi ? L.kisalt(et, 150, 16, true) : et;
      // aynı yazılı iki uç (Pi 5 "üst port" ×2) grup adıyla ayrılır (R10)
      var ayni = p.yuz_uclari.filter(function (x) { return x !== u && etiketMetni(x, p) === et && x.grup !== u.grup; }).length;
      var grup = ayni && u.grup && et.indexOf(u.grup) < 0 ? u.grup : "";
      return '<span class="su vurgu' + (u.kopru ? " kopru" : "") + '" title="' + e(et) + '"><b>' + e(kisa) + "</b>" +
        (grup ? '<small class="su-yer">' + e(grup) + "</small>" : "") + "<small>" + e(tag) + "</small>" +
        (yer ? '<small class="su-yer">' + e(yer) + "</small>" : "") + "</span>";
    }).join("") + "</div>";
  };

  /* Lejant (kablo kartı ve parça sayfası): dolu / vurgulu / boş / köprülü ayrı. */
  L.ciz.yuzLejant = function (kartta) {
    return '<p class="yz-lejant"><span><i class="lj vurgu"></i>' + (kartta ? "bu kablonun ucu" : "seçili") + "</span>" +
      '<span><i class="lj dolu"></i>' + (kartta ? "başka kablonun ucu" : "kullanılan uç") + "</span>" +
      '<span><i class="lj kopru"></i>' + (kartta ? "köprülü" : "köprülü (kablo yok, kısa köprüyle yanındaki uca bağlı)") + "</span>" +
      '<span><i class="lj bos"></i>boş kalır</span></p>';
  };

  /* Kablo kartındaki küçük yüz çizimi kaba sığdırılınca 12 px yazı 9 px'in altına inerse yazılar gizlenir, "Çizimi büyüt" denir. */
  L.yuzOlcekDenetle = function (kok) {
    (kok || document).querySelectorAll(".yk-svg svg").forEach(function (svg) {
      var vb = svg.viewBox && svg.viewBox.baseVal, w = svg.getBoundingClientRect().width;
      var kap = svg.closest(".yk-cizim"); if (!kap || !vb || !vb.width || !w) return;
      kap.classList.toggle("olcek-kucuk", 12 * w / vb.width < 9);
    });
  };

  /* "Çizimi büyüt": parça yüzünü tam ekran katmanda doğal boyutunda açar (telefonda yana / aşağı kaydırılır). */
  L.ciz.buyut = function (ad, vurguListe) {
    var p = L.parca[ad]; if (!p) return;
    var vurgu = {}; (vurguListe || []).forEach(function (x) { if (x) vurgu[x] = true; });
    var eski = document.getElementById("yz-buyuk"); if (eski) eski.parentNode.removeChild(eski);
    var k = document.createElement("div");
    k.id = "yz-buyuk"; k.className = "yz-buyuk"; k.setAttribute("role", "dialog"); k.setAttribute("aria-modal", "true"); k.setAttribute("aria-label", ad + " yüz çizimi");
    k.innerHTML = '<div class="yzb-ust"><b>' + e(L.parcaAd(ad)) + '</b><a class="btn ince" href="' + L.href.parca(ad) + '">parça sayfası</a>' +
      '<button type="button" class="btn ana yzb-kapat">Kapat ✕</button></div><div class="yzb-ic">' +
      (p.cizim === "yuz" && !p.bara && !p.sigorta ? L.ciz.yuzSvg(p, {vurgu: vurgu}) : L.ciz.yuz(p, {vurgu: vurgu, kucuk: true})) + "</div>" +
      L.ciz.yuzLejant(true);
    document.body.appendChild(k);
    document.documentElement.classList.add("yzb-acik");
    var tus = null;
    var kapat = function () {
      if (k.parentNode) k.parentNode.removeChild(k);
      document.documentElement.classList.remove("yzb-acik");
      document.removeEventListener("keydown", tus);
      window.removeEventListener("hashchange", kapat);
    };
    tus = function (ev) { if (ev.key === "Escape") kapat(); };
    /* gorsel#6 (sayfa ajanı): telefonda çizim ekran genişliğine sığar; geniş-alçak çizim (oran > 2) yan çevrilir. Düğmeyle değişir. */
    var ic = k.querySelector(".yzb-ic"), svg = ic.querySelector("svg");
    if (svg && window.innerWidth <= 640) {
      var vb = svg.viewBox && svg.viewBox.baseVal, oran = vb && vb.height ? vb.width / vb.height : 1;
      var dug = document.createElement("button");
      dug.type = "button"; dug.className = "btn ince yzb-don";
      k.querySelector(".yzb-ust").insertBefore(dug, k.querySelector(".yzb-kapat"));
      var sar = document.createElement("div"); sar.className = "yzb-sar";
      svg.parentNode.insertBefore(sar, svg); sar.appendChild(svg);
      var kip = oran > 2 ? "yan" : "sigdir";
      var uygula = function () {
        var W = ic.clientWidth - 4, H = Math.max(200, ic.clientHeight - 20);
        if (kip === "yan") {
          var w = Math.min(H, W * oran), h = w / oran;   // döndürülmüş: çizimin eni ekranın boyuna, boyu ekranın enine sığar
          sar.style.width = h + "px"; sar.style.height = w + "px";
          svg.style.cssText = "position:absolute;left:0;top:0;width:" + w + "px;height:" + h + "px;transform-origin:0 0;transform:rotate(90deg) translateY(-100%);margin:0;max-width:none";
        } else {
          sar.style.width = ""; sar.style.height = "";
          svg.style.cssText = "width:" + W + "px;height:auto;max-width:100%";
        }
        sar.className = "yzb-sar" + (kip === "yan" ? " yan" : "");
        dug.textContent = kip === "yan" ? "Düz göster" : "Yan çevir";
      };
      dug.addEventListener("click", function () { kip = kip === "yan" ? "sigdir" : "yan"; uygula(); });
      uygula();
    }
    k.querySelector(".yzb-kapat").addEventListener("click", kapat);
    k.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setTimeout(kapat, 0); }); });
    document.addEventListener("keydown", tus);
    window.addEventListener("hashchange", kapat);
    k.querySelector(".yzb-kapat").focus();
  };
  document.addEventListener("click", function (ev) {
    var b = ev.target && ev.target.closest && ev.target.closest("[data-buyut]");
    if (!b) return;
    ev.preventDefault();
    L.ciz.buyut(b.getAttribute("data-buyut"), (b.getAttribute("data-vurgu") || "").split(","));
  });

  /* Bara: saplamalar soldan sağa (robota önden bakarken); her saplamada köprüler dahil tam yığın alttan üste (yigin_tam). */
  L.ciz.bara = function (p, o) {
    o = o || {};
    var b = p.bara;
    var saplamalar = o.yalnizVurgu && o.vurgu ? b.saplamalar.filter(function (s) { return s.iletkenler.some(function (x) { return o.vurgu[x.damar]; }); }) : b.saplamalar;
    var sap = saplamalar.map(function (s) {
      var tam = s.yigin_tam && s.yigin_tam.length ? s.yigin_tam : null;
      var v = o.vurgu && s.iletkenler.some(function (x) { return o.vurgu[x.damar]; });
      var obur = {}; s.iletkenler.forEach(function (x) { obur[x.damar] = x.obur; });
      var yigin = tam ? tam.map(function (x) {
        var vv = o.vurgu && x.damar && o.vurgu[x.damar];
        if (x.tur === "kopru") {
          return '<div class="pab kopru"><span class="sira">' + x.sira + '</span><i class="sw" style="background:' + e(L.PABUC_HEX[x.pabuc_renk] || "#9e9e9e") +
            '"></i><span>' + e(x.kim) + "<br><small>" + e(x.iletken_metni || "") + " · " + e(x.pabuc_renk || "") + " pabuç" + L.isaret(x.sinif) + "</small></span></div>";
        }
        return '<div class="pab' + (vv ? " vurgu" : "") + '"><span class="sira">' + x.sira + "</span>" +
          '<i class="sw" style="background:' + e(telRengi(x.damar)) + '"></i><span><a href="' + L.href.kablo(x.kablo, x.damar) + '" class="kod">' +
          e(x.damar) + "</a> " + e(L.eksi(L.damarAdEt(x.damar, x.damar_ad))) + "<br><small>" + e(x.iletken_metni || "") + " · " + e(x.pabuc_renk || "") + " pabuç" +
          (obur[x.damar] ? " → " + e(obur[x.damar]) : "") + "</small></span></div>";
      }).join("") : s.iletkenler.map(function (x) {
        var vv = o.vurgu && o.vurgu[x.damar];
        return '<div class="pab' + (vv ? " vurgu" : "") + '"><span class="sira">' + x.yigin_sira + "</span>" +
          '<i class="sw" style="background:' + e(telRengi(x.damar)) + '"></i><span><a href="' + L.href.kablo(x.kablo, x.damar) + '" class="kod">' +
          e(x.damar) + "</a> " + e(L.damarAdEt(x.damar, x.damar_ad)) + "<br><small>" + e(x.kesit.split(" · ")[0]) + " · " + e(x.pabuc) + " pabuç → " + e(x.obur) + "</small></span></div>";
      }).join("");
      var n = tam ? tam.length : s.pabuc_toplam;
      return '<div class="sap' + (v ? " vurgu" : "") + '"><div class="sap-bas"><span class="sap-no">' + s.no + '</span><span class="kucuk">etiket ' +
        e(s.kisaltma) + (s.besleme ? " · besleme" : "") + '</span></div><div class="sap-yigin" title="alttan üste">' + yigin + "</div>" +
        '<div class="sap-alt">' + n + " / " + (b.en_cok_pabuc || 4) + " pabuç · 1 en altta</div></div>";
    }).join("");
    var kural = b.yigin_kurali && b.yigin_kurali.metin ? '<p class="kucuk">' + e(b.yigin_kurali.metin) + L.isaret(b.yigin_kurali.sinif) + "</p>" : "";
    if (o.yalnizVurgu) {   // kablo kartı: yalnız bu kablonun değdiği saplamalar, köprüler dahil yığın
      return '<div class="bara-kutu yalniz"><div class="bara">' + sap + "</div></div>" +
        '<p class="kucuk">Yalnız bu kablonun saplamaları; saplamalar robota önden bakarken soldan sağa 1–' + b.saplamalar.length +
        ", yığın alttan üste (1 en altta, köprüler dahil).</p>";
    }
    var h = '<div class="bara-kutu"><div class="bara">' + sap + "</div></div>" +
      '<div class="on-ok"><b>◀ sol</b><span>ÖN: robota önden bakarken saplamalar soldan sağa 1–' + b.saplamalar.length +
      "; yığın alttan üste (1 en altta, köprüler dahil)</span><b>sağ ▶</b></div>" + kural;
    if (!o.kucuk) {
      var kp = b.kopruler || {}, kpb = L.temiz(kp.pabuc || "");
      // U10: pabuç metninde parantez varsa iç içe parantez yerine " · "
      h += '<p class="kucuk">Köprüler: ' + e(kp.adet) + " adet " + e(kp.awg) + " AWG " + e(kp.renk || "") + (/[()]/.test(kpb) ? " · " + e(kpb) + ". " : " (" + e(kpb) + "). ") + "Bir saplamada en çok " +
        e(b.en_cok_pabuc || 4) + " pabuç.</p>";
      if (b.kural) h += '<details><summary>Bara kuralı (tam metin)</summary><p class="kucuk">' + e(L.gor(b, "kural")) + "</p></details>";
    }
    return h;
  };

  /* Sigorta kutusu: F1–F6 amper değeri ve beslediği dal; boş yuva yedek. Yuvaların fiziksel sırası bilinmiyor. */
  L.ciz.sigorta = function (p, o) {
    o = o || {};
    var giris = p.yuz_uclari.filter(function (u) { return u.kenar === "ust"; });
    var girisMetni = giris.map(function (u) { return u.kullanan.map(function (d) { return L.kabloBag(d.split(".")[0], d); }).join(", "); }).join("; ");
    var h = '<p class="kucuk">Giriş: ' + (girisMetni || "—") + "</p>";
    h += '<div class="sigortalar">' + p.sigorta.map(function (f) {
      var v = o.vurgu && (f.kablolar || []).some(function (kid) { var k = L.kablo[kid]; return k && k.damarlar.some(function (d) { return o.vurgu[d.etiket]; }); });
      return '<div class="sig' + (f.bos ? " bos" : "") + (v ? " vurgu" : "") + '"><div class="sig-bas"><b>' + e(f.yuva) + '</b><span class="sig-akim">' +
        e(L.sayi(f.akim_a)) + " A</span></div><div>" + (f.bos ? "<b>yedek</b>: boş yuva" : e(f.besledigi)) + "</div>" +
        ((f.kablolar || []).length ? '<div class="kucuk">' + f.kablolar.map(function (k) { return L.kabloBag(k); }).join(", ") + "</div>" : "") + "</div>";
    }).join("") + "</div>";
    return h;
  };
})();
