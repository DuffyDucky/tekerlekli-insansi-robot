/* 26-tahta-ciz.js: kablo tahtası çizimi (saf çizim: DOM'a dokunmaz, SVG metni döndürür).
   Geometri modelden (model.tahta.bolgeler[].parcalar / teller / gecitler; uret.py hesaplar). Tahta bölgenin, işi yapanın durduğu yerden
   görünüşüdür (kat başına üstten / önden / arkadan; katlar[].bakis); parçalar konum.json yerinde, okunsun diye büyütülmüş. Tel yolu temsilîdir.
   Görünüş kütüphanesi: R.<görünüş> (aşağıda) + stil.css .th-* + tahta.json gorunusler; kütüphanede olmayan görünüş "?" işaretiyle çizilir.
   L.ciz.tahta(b, d)        bütün tuval; d = {adim, gorunum: {x,y,w,h}, durum(tel) → "parlak"|"takili"|"atlandi"|"onizleme"|"gizli", ok,
                            nabizsiz, telHapsiz (öbür panel), gecitOdak (geçit paneli: öbür parçalar soluk, yazısız), kucuk (ekran ölçeği; önizleme haritası yazısız)}
   L.ciz.tahtaMini(b, d)    küçük harita: kat taslağı, parlak tel, görünen alan
   L.ciz.tahtaKamera(b, adim, pw, ph, kip) → {x, y, w, h, sigdi, olcek}
   L.ciz.tahtaNoktaKamera(x, y, pw, ph, yon) → {x, y, w, h, olcek}: tek uca ortalı okunur görünüm (bölünmüş tahta)
   L.ciz.tahtaResim[gorunus](pt, p, o) parça gövdesi ve uç biçimleri (temsilî görünüş, ürün fotoğrafı değil)
   İkinci düzeltme (D1, D5): uç biçimi uç türünden (vidalı klemens, pin başlığı, saplama, faston / kuyruk, lehim pedi); bütün yazılar
   aday yerler arasından çakışmasız yerleşir (önce halkalar ve parlak tel, sonra hedef uç yazısı, BURAYA hapı, öbür uç, uç yazıları,
   parça adları). BURAYA hapı yalnız bu adımda takılacak uçta, hedef görünür alandaysa çizilir; kenara itilirse hedefe çizgiyle bağlı kalır.
   Son çizimin kutu kaydı L.ciz._son'da (denetim ve ölçüm betiği çakışmayı buradan sayar). */
(function () {
  "use strict";
  var L = window.L, e = function (s) { return L.e(s); };
  L.ciz = L.ciz || {};
  var MIN_OLCEK = 13 / 14, MAX_OLCEK = 1.25;
  var KALIN = {1: 3.5, 2: 5, 3: 6.5, 4: 8.5};
  var FS_UC = 13, FS_HEDEF = 15, FS_AD = 15;

  function genis(s, fs) {   // kalın yazı genişliği (tahtada büyük harf ve rakam geniş: çakışma sayımı ekrandakiyle tutsun)
    var t = 0, x = String(s == null ? "" : s);
    for (var i = 0; i < x.length; i++) { var c = x.charAt(i); t += c === " " ? 0.3 : /[A-ZÇĞİÖŞÜ0-9+−⚡→]/.test(c) ? 0.7 : /[il.,:·'|ıI]/.test(c) ? 0.32 : /[mwMW]/.test(c) ? 0.9 : 0.6; }
    return t * fs + 4;
  }
  /* Pin adı ve kaynağı (uydurulmaz): önce parça yüzünün pin adı ("yuz"), yoksa pini kullanan damarın kayıttaki adı
     (kablolar.json damar adı, ör. V+ / GND / sinyal; "kayit"), o da yoksa "pin adı kayıtta yok" ("yok"). */
  function ucAdKaynak(p, n) {
    var u = p.yuz_uclari[n.i];
    var s = u ? (L.ciz.ucEtiketiYuzden ? L.ciz.ucEtiketiYuzden(u, p) : L.ciz.ucEtiketi ? L.ciz.ucEtiketi(u, p) : (u.kart_yazisi || null)) : null;
    if (s) return {s: s, kaynak: "yuz"};
    var ad = [];
    (n.kullanan || []).forEach(function (et) { var x = L.damar && L.damar[et], a = x && x.d && x.d.ad; if (a && ad.indexOf(a) < 0) ad.push(a); });
    if (ad.length === 1) return {s: ad[0], kaynak: "kayit"};
    var M = (L.M.tahta && L.M.tahta.metinler) || {}, Mg = M.gorunen || M;
    return {s: Mg.pin_ad_yok_kisa || M.pin_ad_yok_kisa || "?", kaynak: "yok"};
  }
  function ucEt(p, n) {   // uç yazısı: 22-yuz.js etiketMetni ile aynı söz; tahtada kısa ("giriş kuyruğu (akü tarafı, …)" → "giriş kuyruğu")
    var s = ucAdKaynak(p, n).s;
    return L.eksi ? L.eksi(String(s).replace(/\s*\([^()]*\)\s*$/, "") || s) : s;
  }

  /* ---------- çakışma kaydı: yazı / hap kutuları (KUTU), parlak tel şeritleri (TELK), uç biçimleri (SEKIL) ---------- */
  var KUTU = [], TELK = [], TELS = [], SEKIL = [], PARCA = [], TUMP = [], GOR = null, CIZILDI = {}, KUCUK = 0, OBURP = false;
  /* ISTEK (m2 A3): görünür alanın kenarında kaldığı için çizilmeyen, ama görünmesi gereken yazının kutusu (fiş pin adı, hedef pinin komşu pin adı):
     çerçeve bunu da kapsayacak kadar genişler (cerceveGenis), bir sonraki turda yazı çizilir. Kutu kaydına girmez (öbür yazıları itmez). */
  var ISTEK = [];
  /* PINLER: tuvaldeki bütün parçaların uçları ve yazıları (en yakın pin kuralı parçalar arası da geçerli: bir pinin adı başka parçanın pinine yakın düşmez) */
  var PINLER = [];
  function kutuKoy(x, y, w, h, tur, metin) { var k = {x: x, y: y, w: w, h: h, tur: tur || "", metin: metin || ""}; KUTU.push(k); return k; }
  function ortus(a, b) { return Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y)); }
  function alan(k, o) {
    var t = 0; o = o || {};
    KUTU.forEach(function (q) { if (q !== o.haric) t += ortus(k, o.hapPay && (q.tur === "telhap" || q.tur === "buraya") ? hapPayi(q, 3) : q); });
    if (o.tel) TELK.forEach(function (q) { t += ortus(k, q) * (o.tel === true ? 1 : o.tel); });
    if (o.sekil) SEKIL.forEach(function (q) { t += ortus(k, q) * o.sekil; });
    return t;
  }
  function icinde(k, g, pay) { pay = pay || 0; return k.x >= g.x + pay && k.y >= g.y + pay && k.x + k.w <= g.x + g.w - pay && k.y + k.h <= g.y + g.h - pay; }
  function kutuCakisir(x, y, w, h) { return alan({x: x, y: y, w: w, h: h}) > 0; }

  /* ---------- yazı: aday yerler, ilk boş yer; yoksa en az binen ---------- */
  function yaziKutu(c, s, fs) {   // c: {x, y, an: start|middle|end, rot: -90° döndürülmüş}
    var w = genis(s, fs), ust = fs * 0.8, alt = fs * 0.26, p = 2;
    if (!c.rot) {
      var x0 = c.an === "middle" ? c.x - w / 2 : c.an === "end" ? c.x - w : c.x;
      return {x: x0 - p, y: c.y - ust - p, w: w + 2 * p, h: ust + alt + 2 * p};
    }
    var y0 = c.an === "end" ? c.y : c.an === "middle" ? c.y - w / 2 : c.y - w;   // -90°: yazı yukarı akar, harf üstü sola düşer
    return {x: c.x - ust - p, y: y0 - p, w: ust + alt + 2 * p, h: w + 2 * p};
  }
  function yaziEl(c, s, fs, cls) {
    return '<text class="th-yazi ' + (cls || "") + '" x="' + Math.round(c.x) + '" y="' + Math.round(c.y) + '" text-anchor="' + (c.an || "start") + '"' +
      (c.rot ? ' transform="rotate(-90 ' + Math.round(c.x) + " " + Math.round(c.y) + ')"' : "") + ' style="font-size:' + fs + 'px">' + e(s) + "</text>";
  }
  function yazi(x, y, s, cls, an, fs, tur) {   // sabit yerli yazı (kayda girer)
    var c = {x: x, y: y, an: an || "start"}, k = yaziKutu(c, s, fs || 14);
    if (tur !== false) kutuKoy(k.x, k.y, k.w, k.h, tur || "sabit", s);
    return yaziEl(c, s, fs || 14, cls);
  }
  function kenarYazi(x, y, s, cls, an, fs, tur) {   // m2 A2: sabit yerli yazı görünür alanın kenarında yarım kalacaksa çizilmez (kutu kayıtta, çizilmedi işaretli)
    var k = yaziKutu({x: x, y: y, an: an || "start"}, s, fs || 14);
    if (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0)) { kutuKoy(k.x, k.y, k.w, k.h, tur || "sabit", s).cizilmedi = true; return ""; }
    return yazi(x, y, s, cls, an, fs, tur);
  }
  function tamYazi(x, y, s, cls, an, fs, tur) {   // sabit yerli yazı; görünür alanın kenarında yarım kalacaksa hiç yazılmaz
    var k = yaziKutu({x: x, y: y, an: an || "start"}, s, fs || 14);
    if (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0)) return "";
    return yazi(x, y, s, cls, an, fs, tur);
  }
  function yerlestir(s, fs, cls, adaylar, o) {
    o = o || {};
    var en = null;
    for (var i = 0; i < adaylar.length; i++) {
      var c = adaylar[i], f = c.fs || fs, k = yaziKutu(c, s, f), a = alan(k, o.tur === "ucyazi" ? Object.assign({hapPay: true}, o) : o) + (c.ceza || 0);
      if (o.iste && o.pin) PINLER.forEach(function (m) { if (m.parca === o.pin.sahip && m.i !== o.pin.n.i && noktaUzak(k, m) < 10) a += 60; });   // m2 A3: komşu pin adı başka bir pinin önüne uzanmaz (o pinin adına yer kalsın)
      if (o.iste) KUTU.forEach(function (q) { if (q.tur !== "sabit" && q.tur !== "kat") a += ortus(k, q) * 4; });
      else if (o.tur === "ucyazi") KUTU.forEach(function (q) { if (q.tur !== "sabit" && q.tur !== "kat") { var ov = ortus(k, q); if (ov > 6) a += ov * 4; } });   // m2 B2: pin adı başka yazıya / işarete (6 birimden çok) binmez; tel üstü daha iyi   // m2 A3: komşu pin adı yazıya / halkaya binmez (tel üstü daha iyi)
      if (o.gor && GOR && !icinde(k, GOR, 2)) a += 5e5;
      else if (o.tur === "ucyazi" && GOR && !icinde(k, GOR, -3)) a += o.iste && ortus(k, GOR) > 0 ? 25 + (k.w * k.h - ortus(k, GOR)) * 0.05 : 5e5;   // kenarda yarım kalan uç yazısı yok (D5); kutu payı (3) taşabilir, harf kesilmez. m2 A3: komşu pin adında kenardaki boş yer binen yerden iyidir (çerçeve genişler)
      var ih = o.pin ? pinIhlal(k, o.pin, 2) : false;
      if (ih) a += 1e5;   // ad başka bir pine (aynı ya da başka parçanın, adı farklı) kendi pininden yakın olmaz: en yakın pin kendi pinidir
      if (!en || a < en.a) en = {c: c, k: k, a: a, f: f, ih: ih};
      if (a === 0) break;
    }
    if (!en || (o.atla && en.a > 6)) return "";
    if (en.ih) return "";   // her adayda başka pine yakın: yazı hiç çizilmez (kayık ad ters bağlatır; hedefin adı BURAYA hapında ve talimatta)
    if (o.tur === "ucyazi" && GOR && !icinde(en.k, GOR, -3)) { if (o.iste && ortus(en.k, GOR) > 0) ISTEK.push(en.k); return ""; }   // her aday görünür alanın kenarında: yarım uç yazısı çizilmez (gerekli yazıda çerçeve genişler)
    if (o.gor && GOR && ortus(en.k, GOR) > 0 && !icinde(en.k, GOR, 0)) { ISTEK.push(en.k); return ""; }   // m2 A2: görünür alanda olması gereken yazı (öbür uç, geçit adı) kenarda yarım kalmaz; çerçeve genişler / kayar, olmazsa çizilmez
    if (GOR && !ortus(en.k, GOR)) return "";   // görünür alanın tamamen dışındaki yazı çizilmez (bölünmüş tahtada öbür panelin üstüne ölçülmesin)   // adımla ilgisiz uçta ya da geçitte yer yoksa yazı hiç çizilmez (üst üste yazı okunmaz)
    var kk = kutuKoy(en.k.x, en.k.y, en.k.w, en.k.h, o.tur || "yazi", s);
    kk.bindi = en.a; kk.sahip = o.sahip || "";
    return yaziEl(en.c, s, en.f, cls);
  }

  /* ---------- uç biçimi (uç türünden): görünen biçim küçük, görünmez dokunma alanı r 24 ---------- */
  function ucTuru(pt, p, n) {
    var u = p.yuz_uclari[n.i] || {}, t = u.tur || "";
    if (/klemens/.test(t)) return "klemens";
    if (/pin/.test(t)) return "pin";
    if (/saplama/.test(t)) return pt.gorunus === "aku" ? "kutup" : "saplama";
    if (/kuyruk/.test(t)) return pt.gorunus === "role" ? "faston" : "kuyruk";
    if (/lehim/.test(t)) return pt.gorunus === "xt60" ? "kap" : "ped";
    return pt.gorunus === "role" ? "faston" : "bos";
  }
  var YARICAP = {klemens: 11, pin: 7, saplama: 11, kutup: 11, faston: 9, kuyruk: 7, ped: 6, kap: 12, bos: 6};
  function altigen(x, y, r) {
    return [0, 1, 2, 3, 4, 5].map(function (i) { var a = Math.PI / 3 * i + Math.PI / 6; return (x + r * Math.cos(a)).toFixed(1) + "," + (y + r * Math.sin(a)).toFixed(1); }).join(" ");
  }
  function ucSekil(pt, p, n, o) {
    var tur = ucTuru(pt, p, n), x = n.x, y = n.y, k = n.kenar, h = [];
    var bos = n.bos || !n.kullanan.length, cls = "th-uc " + tur + (bos ? " bos" : "") + (o.vurgu && o.vurgu[n.i] ? " vurgu" : "");
    var yat = k === "sol" || k === "sag";
    var ic = {ust: [0, 1], alt: [0, -1], sol: [1, 0], sag: [-1, 0]}[k] || [0, 0];   // gövdenin içine doğru
    if (tur === "klemens") {   // vida başlı yeşil blok, kenarda gövdenin içinde
      var bw = yat ? 18 : 24, bh = yat ? 24 : 18, cx = x + ic[0] * 7, cy = y + ic[1] * 7;
      h.push('<rect class="th-klemens" x="' + (cx - bw / 2) + '" y="' + (cy - bh / 2) + '" width="' + bw + '" height="' + bh + '" rx="2"/>');
      h.push('<circle class="th-vida" cx="' + cx + '" cy="' + cy + '" r="6"/><path class="th-vida-yiv" d="M' + (cx - 4) + " " + (cy + 3) + "L" + (cx + 4) + " " + (cy - 3) + '"/>');
      SEKIL.push({x: cx - bw / 2, y: cy - bh / 2, w: bw, h: bh});
    } else if (tur === "pin") {   // pin başlığı: siyah taban, altın kare pin
      h.push('<rect class="th-pin-taban" x="' + (x - 7) + '" y="' + (y - 7) + '" width="14" height="14" rx="1"/><rect class="th-pin" x="' + (x - 3) + '" y="' + (y - 3) + '" width="6" height="6"/>');
      SEKIL.push({x: x - 7, y: y - 7, w: 14, h: 14});
    } else if (tur === "saplama" || tur === "kutup") {   // altıgen somun, ortada vida dişi
      h.push('<polygon class="th-somun" points="' + altigen(x, y, 11) + '"/><circle class="th-dis" cx="' + x + '" cy="' + y + '" r="4"/>');
      SEKIL.push({x: x - 11, y: y - 11, w: 22, h: 22});
    } else if (tur === "faston") {   // röle bacağı: yassı dil
      var fw = yat ? 16 : 6, fh = yat ? 6 : 16;
      if (k === "yuz") { fw = 6; fh = 16; }
      h.push('<rect class="th-faston' + (bos ? " bos" : "") + '" x="' + (x - fw / 2) + '" y="' + (y - fh / 2) + '" width="' + fw + '" height="' + fh + '" rx="1"/>');
      SEKIL.push({x: x - 8, y: y - 8, w: 16, h: 16});
    } else if (tur === "kuyruk") {   // yuvanın tel kuyruğu: kısa tel ve sıkma kovanı
      h.push('<rect class="th-kuyruk" x="' + (x - 4) + '" y="' + (y - 7) + '" width="8" height="14" rx="3"/>');
      SEKIL.push({x: x - 5, y: y - 7, w: 10, h: 14});
    } else if (tur === "kap") {   // XT60 lehim kabı
      h.push('<circle class="th-kap" cx="' + x + '" cy="' + y + '" r="11"/><circle class="th-kap-ic" cx="' + x + '" cy="' + y + '" r="5"/>');
      SEKIL.push({x: x - 11, y: y - 11, w: 22, h: 22});
    } else if (tur === "ped") {   // lehim pedi: küçük altın halka
      h.push('<circle class="th-ped" cx="' + x + '" cy="' + y + '" r="6"/><circle class="th-ped-delik" cx="' + x + '" cy="' + y + '" r="2.2"/>');
      SEKIL.push({x: x - 6, y: y - 6, w: 12, h: 12});
    } else {
      h.push('<circle class="th-bos-uc" cx="' + x + '" cy="' + y + '" r="6"/>');
    }
    return '<g class="' + cls + '" data-th-nokta="' + e(pt.ad) + "|" + n.i + '">' + h.join("") + '<circle class="th-vurus" cx="' + x + '" cy="' + y + '" r="24"/></g>';
  }
  /* Uç yazısının aday yerleri: kenara göre içeride / dışarıda, sığmazsa dik ya da küçük. Hedef uçta halkanın (r 23) dışında. */
  function ucAdaylari(pt, p, n, vv, halkali) {
    var r0 = vv || halkali ? 27 : (YARICAP[ucTuru(pt, p, n)] || 8) + 3, f = vv ? FS_HEDEF : FS_UC, x = n.x, y = n.y, k = n.kenar, A = [], ceza = 0;
    function yat(dx, dy, an, fs) { A.push({x: x + dx, y: y + dy, an: an, fs: fs, ceza: (ceza++) * 0.1}); }
    function dik(dx, dy, an, fs) { A.push({x: x + dx, y: y + dy, an: an, rot: true, fs: fs, ceza: (ceza++) * 0.1}); }
    [f, 11, 10].forEach(function (fs, i) {
      if (i && vv) return;
      var a = fs * 0.78;
      [r0, r0 + 16].forEach(function (r) {
        if (k === "ust") { yat(0, r + a, "middle", fs); dik(a / 2, r + 1, "end", fs); yat(0, -r + 1, "middle", fs); dik(a / 2, -r, "start", fs); yat(r * 0.7, r + a, "start", fs); yat(-r * 0.7, r + a, "end", fs); }
        else if (k === "alt") { yat(0, -r + 1, "middle", fs); dik(a / 2, -r, "start", fs); yat(0, r + a, "middle", fs); dik(a / 2, r + 1, "end", fs); yat(r * 0.7, -r + 1, "start", fs); yat(-r * 0.7, -r + 1, "end", fs); }
        else if (k === "sol") { yat(r, a / 2, "start", fs); yat(-r, a / 2, "end", fs); yat(r * 0.6, -r + 1, "start", fs); yat(r * 0.6, r + a, "start", fs); yat(0, -r + 1, "middle", fs); yat(0, r + a, "middle", fs); }
        else if (k === "sag") { yat(-r, a / 2, "end", fs); yat(r, a / 2, "start", fs); yat(-r * 0.6, -r + 1, "end", fs); yat(-r * 0.6, r + a, "end", fs); yat(0, -r + 1, "middle", fs); yat(0, r + a, "middle", fs); }
        else { yat(0, r + a, "middle", fs); yat(0, -r + 1, "middle", fs); yat(r, a / 2, "start", fs); yat(-r, a / 2, "end", fs); yat(r * 0.7, r + a, "start", fs); yat(-r * 0.7, -r + 1, "end", fs); }
      });
    });
    return A;
  }
  /* Parça adı: bir ya da iki satır blok; dışarıda üstte / altta, içeride ortada / üstte / altta. */
  function adIsi(pt, p, tercih) {
    var s = L.parcaAd(pt.ad), bloklar = [];
    [[FS_AD, 1], [FS_AD, 2], [13, 2], [12, 3]].forEach(function (v) {
      var gen = v[1] === 1 ? 1e9 : Math.max(pt.w + 40, 140), sat = v[1] === 1 ? [s] : (L.sar ? L.sar(s, gen, v[0], true, 2) : [s]);
      bloklar.push({satir: sat, fs: v[0]});
    });
    if (L.sar) bloklar.push({satir: L.sar(s, 64, 12, true, 3), fs: 12, dar: true});   // m2 B2: dar bölünmüş panelde ad telin yanına sığsın diye dar blok (yalnız dar panelde denenir)
    var cx = pt.x + pt.w / 2;
    return {pt: pt, bloklar: bloklar, merkezler: function (bh, w) {
      var dis = [{cx: cx, y0: pt.y - 8 - bh}, {cx: cx, y0: pt.y + pt.h + 8}, {cx: pt.x + w / 2, y0: pt.y - 8 - bh}, {cx: pt.x + pt.w - w / 2, y0: pt.y - 8 - bh},
        {cx: pt.x + w / 2, y0: pt.y + pt.h + 8}, {cx: pt.x + pt.w - w / 2, y0: pt.y + pt.h + 8},
        {cx: pt.x - 10 - w / 2, y0: pt.y + pt.h / 2 - bh / 2}, {cx: pt.x + pt.w + 10 + w / 2, y0: pt.y + pt.h / 2 - bh / 2},
        {cx: cx, y0: pt.y - 30 - bh}, {cx: cx, y0: pt.y + pt.h + 30}];
      var ic = [{cx: cx, y0: pt.y + pt.h / 2 - bh / 2}, {cx: cx, y0: pt.y + 22}, {cx: cx, y0: pt.y + pt.h - 22 - bh},
        {cx: pt.x + 12 + w / 2, y0: pt.y + pt.h / 2 - bh / 2}, {cx: pt.x + pt.w - 12 - w / 2, y0: pt.y + pt.h / 2 - bh / 2}];
      return tercih === "ic" ? ic.concat(dis) : dis.concat(ic);
    }};
  }
  /* zorunlu: adımın hedef parçası; adı görünür alanın içinde olmalı (komşu parçanın adı tek görünen ad olmasın). */
  // BURAYA hapı ad yerleştirmede payla sayılır: tarayıcıda yazının kutusu tahminden biraz yüksek, bitişik ad hapa biner (1280'de 3–4 px)
  function hapPayi(q, yatay) {   // hap çevresinde pay: tarayıcıda döndürülmüş yazının kutusu tahminden 1–2 birim geniş (Segoe UI üst boşluğu); yazı hapa değmesin
    if (yatay) return {x: q.x - yatay, y: q.y - 2, w: q.w + 2 * yatay, h: q.h + 4};
    return q.tur === "buraya" || q.tur === "telhap" ? {x: q.x - 2, y: q.y - 4, w: q.w + 4, h: q.h + 8} : q;   // tel kimliği hapı da (alt kat adım 34 1280: ad hapın altına değiyordu)
  }
  var AD_TEL = 4, AD_TELS = 1;   // m2 B2: parça adı parlak telin üstüne düşmez (tel şeridi binmesi başka gövdeye binmekten pahalı)
  function telsCeza(k, acik) {   // acik: adı yerleşen parçanın kutusu. m2 B2: soluk telin üstündeki ad başka gövdedeki addan (×2) iyidir; yalnız yazıya ve parlak tele binmeyen yerler arasında seçtirir.
    // Yalnız en son yerleşen adlarda (hedef ve öbür uç parçası değil): öncekiler değişmez, uç yazılarının ve hapların yeri kaymaz
    if (!acik) return 0;
    var t = 0, bin = false;
    TELS.forEach(function (q) { t += ortus(k, q) * AD_TELS; });
    KUTU.forEach(function (q) { if (/^(ucyazi|ad|ara|yazi|sigyazi|telhap|buraya)$/.test(q.tur) && ortus(k, q) > 6) bin = true; });
    TELK.forEach(function (q) { if (ortus(k, q) > 6) bin = true; });
    if (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 3)) t += 30;   // kenara 3 birimden yakın ad tarayıcıda harf üstünden kesilir (yazı kutusu tahminden yüksek)
    else if (GOR && !ortus(k, GOR) && ortus(acik, GOR) > 0) t += 60;   // parça görünürken adı görünür alanın dışına kaçmaz
    return t + (bin ? 1e4 : 0);
  }
  function adYerlestir(is, zorunlu) {
    var en = null, pt0 = is.pt, pcx = pt0.x + pt0.w / 2;
    is.bloklar.forEach(function (bl) {
      if (bl.dar && !(GOR && GOR.w < 260)) return;
      var lh = bl.fs + 4, w = Math.max.apply(null, bl.satir.map(function (t) { return genis(t, bl.fs); })) + 6, bh = bl.satir.length * lh;
      var mm = is.merkezler(bh, w);
      if (zorunlu && zorunlu.x != null) {   // hedef uca yakın ek yerler (dar panelde parçanın çevresi görünmüyorsa); halkanın dışında
        var hx = zorunlu.x, hy = zorunlu.y;
        [30, 56, 84, 116].forEach(function (r) {   // ortası hedef parçanın gövdesinde kalan yerler (ad komşu parçanın üstüne düşmez)
          [{cx: hx, y0: hy - r - bh}, {cx: hx, y0: hy + r}, {cx: hx - r - w / 2, y0: hy - bh / 2}, {cx: hx + r + w / 2, y0: hy - bh / 2},
            {cx: hx - r - w / 2, y0: hy - r - bh}, {cx: hx + r + w / 2, y0: hy - r - bh}, {cx: hx - r - w / 2, y0: hy + r}, {cx: hx + r + w / 2, y0: hy + r}].forEach(function (m) {
            if (m.cx >= pt0.x && m.cx <= pt0.x + pt0.w && m.y0 + bh / 2 >= pt0.y && m.y0 + bh / 2 <= pt0.y + pt0.h) mm.push(m);
          });
        });
        if (GOR) [[0, 0], [1, 0], [0.5, 0], [0, 1], [1, 1], [0.5, 1]].forEach(function (v) {   // son çare: görünür alanın köşesinde, parçaya çizgiyle bağlı
          mm.push({cx: GOR.x + 8 + w / 2 + v[0] * (GOR.w - 16 - w), y0: GOR.y + 8 + v[1] * (GOR.h - 16 - bh), bag: true});
        });
      }
      mm.forEach(function (m, i) {
        var xs = [m.cx];   // kenarda kesilecek ad görünür alana kaydırılır; ortası parçanın görünen kısmının üstünde kalır (komşu parçaya kaymaz)
        if (GOR && w + 8 <= GOR.w) {
          var cx2 = Math.min(Math.max(m.cx, GOR.x + w / 2 + 4), GOR.x + GOR.w - w / 2 - 4), v0 = Math.max(pt0.x, GOR.x), v1 = Math.min(pt0.x + pt0.w, GOR.x + GOR.w);
          if (Math.abs(cx2 - m.cx) > 0.5 && v1 - v0 >= Math.min(pt0.w, w) * 0.5 && cx2 >= v0 && cx2 <= v1) xs.push(cx2);
        }
        xs.forEach(function (cx, j) {
          var k = {x: cx - w / 2, y: m.y0, w: w, h: bh}, a = alan(k, {tel: AD_TEL, sekil: 0.5}) + telsCeza(k, is.tels && pt0) + i * 0.3 + j * 0.5 + (bl.satir.length - 1) * 1.5 + (bl.fs < FS_AD ? 2 : 0) + (i >= 6 && i < 10 ? 2 : 0) + (bl.dar ? 8 : 0);
          KUTU.forEach(function (q) { if (/^(halka|buraya|telhap|gecitno|rozet)/.test(q.tur)) a += ortus(k, hapPayi(q)) * 20; });   // ad halkayı, hapı, geçit dairesini, ≈ rozetini örtmez
          TUMP.forEach(function (q) { if (q.ad !== pt0.ad) a += ortus(k, q) * 2; });   // ad başka parçanın gövdesine düşmez (o parçanın adı sanılır)
          if (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0)) a += 60 + (k.w * k.h - ortus(k, GOR)) * 0.5;   // kenarda kesik ad
          if (zorunlu && GOR && !icinde(k, GOR, 2)) a += 5e5;
          if (m.bag) a += 40;
          if (!en || a < en.a) en = {k: k, a: a, bl: bl, lh: lh, cx: cx, bag: m.bag};
        });
      });
    });
    // en iyi yer bir yazıya az biniyorsa (ör. fişin dik pin adı adın altına değiyor) aynı yer biraz yukarı / aşağı kaydırılarak denenir;
    // ceza azalmazsa yer değişmez (yalnız yazı / halka / parça binmesi ölçülür, cezanın sırası ve öbür terimleri aynı)
    if (en && en.a > 0) {
      var ceza0 = function (k) {
        var a = alan(k, {tel: AD_TEL, sekil: 0.5}) + telsCeza(k, is.tels && pt0);
        KUTU.forEach(function (q) { if (/^(halka|buraya|telhap|gecitno|rozet)/.test(q.tur)) a += ortus(k, hapPayi(q)) * 20; });
        TUMP.forEach(function (q) { if (q.ad !== pt0.ad) a += ortus(k, q) * 2; });
        if (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0)) a += 60 + (k.w * k.h - ortus(k, GOR)) * 0.5;
        if (zorunlu && GOR && !icinde(k, GOR, 2)) a += 5e5;
        return a;
      }, ek = en.a - ceza0(en.k);
      [-4, 4, -8, 8, -12, 12, -16, 16, -20, 20, -24, 24].forEach(function (dy) {
        var k2 = {x: en.k.x, y: en.k.y + dy, w: en.k.w, h: en.k.h}, a2 = ceza0(k2) + ek + Math.abs(dy) * 0.01;
        if (a2 < en.a - 0.5) en = {k: k2, a: a2, bl: en.bl, lh: en.lh, cx: en.cx, bag: en.bag};
      });
    }
    // görünür alanın kenarında kesilecek ad hiç çizilmez (yarım ad okunmaz; parçanın kendisi de kenarda)
    if (!zorunlu && GOR && ortus(en.k, GOR) > 0 && !icinde(en.k, GOR, 0)) return "";
    var kk = kutuKoy(en.k.x, en.k.y, en.k.w, en.k.h, "ad", is.bloklar[0].satir[0]); kk.bindi = en.a; kk.sahip = is.pt.ad;
    var bag = "";
    if (en.bag && ortus(en.k, {x: pt0.x - 4, y: pt0.y - 4, w: pt0.w + 8, h: pt0.h + 8}) === 0) {   // köşedeki ad parçanın gövdesine çizgiyle bağlı
      var k0 = en.k, px = Math.min(Math.max(k0.x + k0.w / 2, pt0.x), pt0.x + pt0.w), py = Math.min(Math.max(k0.y + k0.h / 2, pt0.y), pt0.y + pt0.h);
      var qx = Math.min(Math.max(px, k0.x), k0.x + k0.w), qy = Math.min(Math.max(py, k0.y), k0.y + k0.h);
      bag = '<line class="th-ad-bag" x1="' + qx.toFixed(1) + '" y1="' + qy.toFixed(1) + '" x2="' + px.toFixed(1) + '" y2="' + py.toFixed(1) + '"/>';
      kk.bag = true;
    }
    return bag + en.bl.satir.map(function (t, i) { return yaziEl({x: en.cx, y: en.k.y + en.lh * i + en.bl.fs * 0.82 + 1, an: "middle"}, t, en.bl.fs, "th-ad"); }).join("");
  }

  /* ---------- parça gövdeleri ---------- */
  function govde(pt, cls, rx) {
    return '<rect class="' + cls + '" x="' + pt.x + '" y="' + pt.y + '" width="' + pt.w + '" height="' + pt.h + '" rx="' + (rx == null ? 8 : rx) + '"/>';
  }
  function rozet(pt) {   // yer: ≈ yaklaşık (öneri), kesik çerçeve = kayıtta yok
    if (pt.yer.durum === "tahmin") {
      var rx = pt.x + pt.w - 4, ry = pt.y + 4, kes = function (x, y) { var k = {x: x - 12, y: y - 12, w: 24, h: 24}; return GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0); };
      if (kes(rx, ry)) {   // m2 A2: köşedeki ≈ kenarda yarım kalacaksa parçanın tam görünen başka köşesine; hiçbiri yoksa çizilmez (kutu çizilmedi işaretli kalır)
        var yer2 = [[pt.x + 12, pt.y + 12], [pt.x + pt.w - 12, pt.y + pt.h - 12], [pt.x + 12, pt.y + pt.h - 12], [pt.x + pt.w - 12, pt.y + 12]].filter(function (c) { var k = {x: c[0] - 12, y: c[1] - 12, w: 24, h: 24}; return icinde(k, GOR, 0) && !KUTU.some(function (q) { return /^halka/.test(q.tur) && ortus(k, q) > 0; }); })[0];
        if (!yer2) { kutuKoy(rx - 12, ry - 12, 24, 24, "rozet", "≈").cizilmedi = true; return ""; }
        rx = yer2[0]; ry = yer2[1];
      }
      kutuKoy(rx - 12, ry - 12, 24, 24, "rozet", "≈");   // rozet yazı sayılır: hap ve yazılar üstüne binmez
      return '<g class="th-yaklasik"><circle cx="' + rx + '" cy="' + ry + '" r="11"/><text class="th-yazi th-rozet-yazi" x="' + rx + '" y="' + (ry + 5) + '" text-anchor="middle">≈</text></g>';
    }
    if (pt.yer.durum === "yok") return '<rect class="th-yok-cerceve" x="' + (pt.x - 6) + '" y="' + (pt.y - 6) + '" width="' + (pt.w + 12) + '" height="' + (pt.h + 12) + '" rx="10"/>';
    return "";
  }
  var R = L.ciz.tahtaResim = {};
  R.aku = function (pt) {
    var h = [govde(pt, "th-aku", 14)];
    h.push('<rect class="th-aku-ust" x="' + (pt.x + 10) + '" y="' + (pt.y + 10) + '" width="' + (pt.w - 20) + '" height="26" rx="6"/>');
    return h.join("");
  };
  R.akuKutup = function (pt, p) {   // kutup yuvası: kırmızı + / siyah −
    return pt.noktalar.map(function (n) {
      var u = p.yuz_uclari[n.i] || {}, art = /\+/.test(u.kart_yazisi || u.dugum || "");
      return '<rect class="th-kutup ' + (art ? "art" : "eksi") + '" x="' + (n.x - 17) + '" y="' + (n.y - 4) + '" width="34" height="22" rx="4"/>';
    }).join("");
  };
  R.xt60 = function (pt) {
    var x = pt.x, y = pt.y, w = pt.w, hh = pt.h, c = 14;   // düz kenar solda, pahlı kenar sağda (parçanın bakış tarifi)
    return '<path class="th-xt60" d="M' + x + " " + y + "H" + (x + w - c) + "L" + (x + w) + " " + (y + c) + "V" + (y + hh - c) + "L" + (x + w - c) + " " + (y + hh) + "H" + x + 'Z"/>';
  };
  R["sigorta-yuvasi"] = function (pt) {
    return govde(pt, "th-yuva", 30) + '<rect class="th-yuva-kapak" x="' + (pt.x + 14) + '" y="' + (pt.y + pt.h / 2 - 30) + '" width="' + (pt.w - 28) + '" height="60" rx="10"/>';
  };
  R.bara = function (pt, p, o) {
    var h = [govde(pt, "th-bara", 6)], kop = {};
    ((p.bara && p.bara.saplamalar) || []).forEach(function (sp) { (sp.kopru_uclari || []).forEach(function (k) { kop[k] = 1; }); });
    var ns = {}; pt.noktalar.forEach(function (n) { var u = p.yuz_uclari[n.i]; if (u) ns[u.sira] = n; });
    Object.keys(kop).forEach(function (k) {
      var m = /^(\d+)\D+(\d+)$/.exec(k), a = m && ns[m[1]], b = m && ns[m[2]];
      if (!(a && b)) return;
      var d = "M" + (a.x + 11) + " " + (a.y - 16) + "H" + (b.x - 11);
      if (o.kopru) h.push('<path class="th-kopru-parilti" d="' + d + '"/>');
      h.push('<path class="th-kopru' + (o.kopru ? " parlak" : "") + '" d="' + d + '"/>');
    });
    return h.join("");
  };
  R["sigorta-kutusu"] = function (pt, p) {
    var h = [govde(pt, "th-skutu", 10)], sig = p.sigorta || [];
    pt.noktalar.filter(function (n) { return n.kenar === "alt"; }).forEach(function (n) {
      var u = p.yuz_uclari[n.i] || {}, f = sig[(u.sira || 1) - 1] || {};
      h.push('<rect class="th-bicak' + (f.bos ? " bos" : "") + '" x="' + (n.x - 15) + '" y="' + (pt.y + 48) + '" width="30" height="52" rx="5"/>');
      h.push(kenarYazi(n.x, pt.y + 118, f.yuva || "", "th-ucyazi th-sig-yazi" + (f.bos ? " bos" : ""), "middle", 13, "sigyazi"));
      h.push(kenarYazi(n.x, pt.y + 136, f.akim_a != null ? L.sayi(f.akim_a) + " A" : "", "th-ucyazi kucuk" + (f.bos ? " bos" : ""), "middle", 12, "sigyazi"));
    });
    return h.join("");
  };
  R.role = function (pt) { return govde(pt, "th-role", 12); };
  R.modul = function (pt) {
    var h = [govde(pt, "th-pcb", 8)];
    if (/XL4016/.test(pt.ad)) for (var i = 0; i < 5; i++) h.push('<rect class="th-sogutucu" x="' + (pt.x + 48 + i * 22) + '" y="' + (pt.y + 8) + '" width="12" height="30" rx="2"/>');
    h.push('<circle class="th-ayar" cx="' + (pt.x + pt.w / 2) + '" cy="' + (pt.y + pt.h - 30) + '" r="10"/>');
    return h.join("");
  };
  R["delikli-kart"] = function (pt) {
    return govde(pt, "th-pertinaks", 6) + '<rect class="th-delik" x="' + (pt.x + 6) + '" y="' + (pt.y + 6) + '" width="' + (pt.w - 12) + '" height="' + (pt.h - 12) + '" fill="url(#th-delik)"/>';
  };
  R.servo = function (pt) {   // servo: koyu gövde, iki yanda vida kulağı, üstte çıkış mili (temsilî; dik takılışta kutu döner)
    var dik = pt.h > pt.w, h = [govde(pt, "th-servo", 6)], k = 14;
    if (dik) h.push('<rect class="th-servo-kulak" x="' + (pt.x + 6) + '" y="' + (pt.y - k) + '" width="' + (pt.w - 12) + '" height="' + k + '" rx="3"/><rect class="th-servo-kulak" x="' + (pt.x + 6) + '" y="' + (pt.y + pt.h) + '" width="' + (pt.w - 12) + '" height="' + k + '" rx="3"/>');
    else h.push('<rect class="th-servo-kulak" x="' + (pt.x - k) + '" y="' + (pt.y + 6) + '" width="' + k + '" height="' + (pt.h - 12) + '" rx="3"/><rect class="th-servo-kulak" x="' + (pt.x + pt.w) + '" y="' + (pt.y + 6) + '" width="' + k + '" height="' + (pt.h - 12) + '" rx="3"/>');
    var r = Math.min(pt.w, pt.h) * 0.22, cx = dik ? pt.x + pt.w / 2 : pt.x + pt.w * 0.3, cy = dik ? pt.y + pt.h * 0.3 : pt.y + pt.h / 2;
    h.push('<circle class="th-servo-mil" cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + r.toFixed(1) + '"/>');
    return h.join("");
  };
  R.motor = function (pt) {   // dişli motor (JGB37): üstten yatık silindir; mil yönü çizilmez (kayıtta yok), gövdede silindir çizgileri
    var dik = pt.h > pt.w, r = Math.min(pt.w, pt.h) / 2, h = [govde(pt, "th-motor", r)];
    for (var i = 1; i <= 3; i++) {
      var t = i / 4;
      h.push(dik ? '<line class="th-motor-serit" x1="' + (pt.x + 8) + '" y1="' + (pt.y + pt.h * t).toFixed(1) + '" x2="' + (pt.x + pt.w - 8) + '" y2="' + (pt.y + pt.h * t).toFixed(1) + '"/>'
        : '<line class="th-motor-serit" x1="' + (pt.x + pt.w * t).toFixed(1) + '" y1="' + (pt.y + 8) + '" x2="' + (pt.x + pt.w * t).toFixed(1) + '" y2="' + (pt.y + pt.h - 8) + '"/>');
    }
    return h.join("");
  };
  /* Görünüş kütüphanesi dışında bir görünüş (uret.py zaten durdurur): yine de görünür bir işaret, sessizce başka parça gibi çizilmez. */
  function bilinmeyen(pt) {
    return govde(pt, "th-bilinmeyen", 4) + '<text class="th-yazi th-bilinmeyen-yazi" x="' + (pt.x + pt.w / 2) + '" y="' + (pt.y + pt.h / 2 + 6) + '" text-anchor="middle">?</text>';
  }
  L.ciz.tahtaGorunusVar = function (g) { return typeof R[g] === "function"; };
  function parcaCiz(pt, o) {
    var p = L.parca[pt.ad] || {yuz_uclari: []}, f = R[pt.gorunus] || bilinmeyen, h = [f(pt, p, o)];
    if (pt.gorunus === "aku") h.push(R.akuKutup(pt, p));
    pt.noktalar.forEach(function (n) { h.push(ucSekil(pt, p, n, o)); });
    return '<g class="th-parca' + (o.soluk ? " soluk" : "") + '" data-th-parca="' + e(pt.ad) + '">' + h.join("") + rozet(pt) + "</g>";
  }
  /* uç yazısı işleri: sigorta kutusunun çıkışları yazısız (yuva yazısı var); hedef uçta büyük yazı */
  function ucYaziIsleri(pt, o) {
    var p = L.parca[pt.ad] || {yuz_uclari: []}, is = [];
    pt.noktalar.forEach(function (n) {
      if (pt.gorunus === "sigorta-kutusu" && n.kenar === "alt") return;
      var vv = !!(o.vurgu && o.vurgu[n.i]), hk = !!(o.halkali && o.halkali[pt.ad + "|" + n.i]), s = ucEt(p, n), bos = n.bos || !n.kullanan.length;
      if (!s || s === "?") return;
      is.push({s: s, vv: vv, hk: hk, bos: bos, cls: "th-ucyazi" + (bos ? " bos" : "") + (vv ? " hedef" : ""), adaylar: ucAdaylari(pt, p, n, vv, hk), sahip: pt.ad, n: n,
        r: YARICAP[ucTuru(pt, p, n)] || 6});
    });
    return is;
  }

  /* ---------- teller ---------- */
  function yolD(nk) { return nk.map(function (p, i) { return (i ? "L" : "M") + p[0] + " " + p[1]; }).join(""); }
  function telCiz(t, hal) {
    if (hal === "gizli") return "";
    var w = KALIN[t.kalinlik] || 4, r = t.renk.hex || "#9e9e9e", h = [];
    if (KUCUK && hal === "onizleme") w = Math.max(w, 3.5 / KUCUK);   // küçük önizlemede renkli tel ekranda en az 3,5 px
    var kd = KUCUK && hal === "onizleme" ? 1 / Math.max(KUCUK, 0.05) : 1;
    var kesik = hal === "atlandi" ? ' stroke-dasharray="10 7"' : hal === "onizleme" ? ' stroke-dasharray="' + Math.round(16 * kd) + " " + Math.round(7 * kd) + '"' : "";
    t.yol.forEach(function (y) {
      if (!y.noktalar) return;
      var d = yolD(y.noktalar);
      if (hal === "parlak") h.push('<path class="th-parilti' + (t.enerjili.aku_tarafi ? " aku" : "") + '" d="' + d + '" stroke-width="' + (w + 16) + '"/>');
      if (hal === "parlak" || hal === "onizleme") h.push('<path class="th-kontur" d="' + d + '" stroke-width="' + (w + 3.5) + '"' + kesik + "/>");
      h.push('<path class="th-tel-ic" d="' + d + '" stroke="' + e(r) + '" stroke-width="' + (hal === "parlak" || hal === "onizleme" ? w : Math.max(3, w * 0.7)) + '"' + kesik + "/>");
    });
    return '<g class="th-tel ' + hal + (t.karar ? " karar" : "") + '" data-th-tel="' + e(t.kimlik) + '">' + h.join("") + "</g>";
  }
  function telSeritleri(t, hedefDizi) {   // parlak telin yol parçaları (yazı bunu kesmesin); m2 B2: soluk / önizleme tellerinki TELS'e (parça adı onlardan da kaçar)
    var w = (KALIN[t.kalinlik] || 4) + 10;
    t.yol.forEach(function (y) {
      (y.noktalar || []).forEach(function (p, i, nk) {
        if (!i) return;
        var a = nk[i - 1], x0 = Math.min(a[0], p[0]) - w / 2, y0 = Math.min(a[1], p[1]) - w / 2;
        (hedefDizi || TELK).push({x: x0, y: y0, w: Math.abs(a[0] - p[0]) + w, h: Math.abs(a[1] - p[1]) + w});
      });
    });
  }
  function yolUzunlugu(nk) { var s = 0; for (var i = 1; i < nk.length; i++) s += Math.abs(nk[i][0] - nk[i - 1][0]) + Math.abs(nk[i][1] - nk[i - 1][1]); return s; }
  function yolNokta(nk, t) {   // yol boyunca t oranındaki nokta
    var top = yolUzunlugu(nk), hedef = top * t, s = 0;
    for (var i = 1; i < nk.length; i++) {
      var l = Math.abs(nk[i][0] - nk[i - 1][0]) + Math.abs(nk[i][1] - nk[i - 1][1]);
      if (s + l >= hedef && l > 0) { var f = (hedef - s) / l; return {x: nk[i - 1][0] + (nk[i][0] - nk[i - 1][0]) * f, y: nk[i - 1][1] + (nk[i][1] - nk[i - 1][1]) * f}; }
      s += l;
    }
    var p = nk[nk.length - 1]; return {x: p[0], y: p[1]};
  }
  function enUzun(t) { var en = null; t.yol.forEach(function (y) { if (y.noktalar && (!en || yolUzunlugu(y.noktalar) > yolUzunlugu(en))) en = y.noktalar; }); return en; }
  function hedefYolu(t, h0) {   // hedef uca değen yol parçası
    var r = null;
    t.yol.forEach(function (y) {
      var nk = y.noktalar; if (!nk || nk.length < 2 || r) return;
      var s = nk[0], z = nk[nk.length - 1];
      if (Math.abs(s[0] - h0.x) + Math.abs(s[1] - h0.y) < 2) r = {nk: nk, bas: true, kom: nk[1]};
      else if (Math.abs(z[0] - h0.x) + Math.abs(z[1] - h0.y) < 2) r = {nk: nk, bas: false, kom: nk[nk.length - 2]};
    });
    return r;
  }
  /* hapsiz: bölünmüş tahtanın öbür panelinde kimlik hapı yok (kimlik bu uç panelinde yazılı; aynı yazı iki kez çıkmaz), ara eleman kutusu kalır. */
  function telEtiketi(t, simsek, h0, hapsiz) {   // parlak telin üstünde kimlik hapı ("G08.1"; enerjili ise ⚡): hedef uca yakın, ekranda
    var hy = h0 ? hedefYolu(t, h0) : null, nk = hy ? hy.nk : enUzun(t); if (!nk) return "";
    var uz = yolUzunlugu(nk), oran = Math.min(0.5, 120 / (uz || 1)), s = t.kimlik + (simsek ? " ⚡" : ""), w = genis(s, 15) + 18, hh = 26 + (t.karar ? 22 : 0);
    var adaylar = hy ? [oran, oran * 1.4, oran * 1.8, oran * 2.2, oran * 2.6, oran * 3.2, 0.42, 0.5, 0.58, 0.65, 0.72, 0.8, 0.88, oran * 0.55, oran * 0.75].map(function (f) { return hy.bas ? Math.min(f, 0.92) : 1 - Math.min(f, 0.92); }) :
      [0.5, 0.42, 0.58, 0.35, 0.65, 0.28, 0.72, 0.2, 0.8, 0.12, 0.88];
    var h = "";
    if (!hapsiz) {
      var en = null;
      adaylar.forEach(function (f, i) {
        var q = yolNokta(nk, f), k = {x: q.x - w / 2, y: q.y - 13, w: w, h: hh}, r = alan(k);
        if (GOR && !icinde(k, GOR, 2)) r += 5e5;
        // eşit binmede yazılardan 3 birim uzak aday önce (tarayıcıda yazı kutusu tahminden geniş; hap ada / pin yazısına değmesin)
        var a = r + i + alan({x: k.x - 3, y: k.y - 3, w: k.w + 6, h: k.h + 6}) * 0.1;
        var pg = 0; PARCA.forEach(function (p) { pg += ortus(k, p); }); a += pg * 2;   // m2 B2: tel hapı komşu parçanın gövdesine (kartına) binmez
        if (!en || a < en.a) en = {q: q, a: a, i: i, r: r, pg: pg};
      });
      if (en.r > 6 && KUTU.some(function (q) { return q.tur === "buraya"; })) return "";   // yer yoksa tel hapı yok (kimlik tarifte ve şeritte yazılı); BURAYA örtülmez
      // m2 A2 / B2: görünür alanda tam yer yoksa (kenarda yarım kalırdı) ya da telin görünen her yerinde başka parçanın gövdesine biniyorsa
      // tel hapı çizilmez; ara eleman değeri yine çizilir. Karar bekleyen telde hap ve "karar bekliyor" yazısı her zaman çizilir.
      var hapYok = !t.karar && (en.pg > 6 || en.r >= 5e5);
      if (!hapYok) {
      var m = en.q, kk = kutuKoy(m.x - w / 2, m.y - 13, w, hh, "telhap", s); kk.bindi = en.r;
      h = '<g class="th-hap' + (t.karar ? " karar" : "") + '"><rect x="' + Math.round(m.x - w / 2) + '" y="' + Math.round(m.y - 13) + '" width="' + Math.round(w) + '" height="26" rx="13"/>' +
        yaziEl({x: m.x, y: m.y + 5, an: "middle"}, s, 15, "th-hap-yazi") + "</g>";
      if (t.karar) h += yaziEl({x: m.x, y: m.y + 30, an: "middle"}, (L.M.tahta.metinler.gorunen || {}).karar_etiket || "karar bekliyor: bağlama", 14, "th-karar-yazi");
      }
    }
    (t.ara || []).forEach(function (a) {
      var v = a.deger || "ara eleman", ww = genis(v, 13) + 14, eq = null;
      [a.t, a.t + 0.08, a.t - 0.08, a.t + 0.15, a.t - 0.15, a.t + 0.22, a.t - 0.22, a.t + 0.3, a.t - 0.3, a.t + 0.4, a.t - 0.4].forEach(function (f, i) {
        var z0 = yolNokta(nk, Math.min(0.95, Math.max(0.05, f)));
        [[0, 0], [0, -26], [0, 26], [-ww / 2 - 14, 0], [ww / 2 + 14, 0]].forEach(function (v, j) {   // tel üstünde; olmazsa telin hemen yanında
          var z = {x: z0.x + v[0], y: z0.y + v[1]}, k = {x: z.x - ww / 2, y: z.y - 12, w: ww, h: 24}, ar = alan(k) + i + j * 3 + (GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0) ? 2000 : 0);   // m2 A2: ara eleman değeri kenarda yarım kalmasın
          if (!eq || ar < eq.a) eq = {q: z, a: ar, c: i + j * 3};
        });
      });
      var q = eq.q; kutuKoy(q.x - ww / 2, q.y - 12, ww, 24, "ara", v).bindi = eq.a - eq.c - (GOR && ortus({x: q.x - ww / 2, y: q.y - 12, w: ww, h: 24}, GOR) > 0 && !icinde({x: q.x - ww / 2, y: q.y - 12, w: ww, h: 24}, GOR, 0) ? 2000 : 0);
      h += '<g class="th-ara"><rect x="' + Math.round(q.x - ww / 2) + '" y="' + Math.round(q.y - 12) + '" width="' + Math.round(ww) + '" height="24" rx="4"/>' +
        yaziEl({x: q.x, y: q.y + 5, an: "middle"}, v, 13, "th-ara-yazi") + "</g>";
    });
    return h;
  }

  /* ---------- geçitler ---------- */
  function gecitDaire(g, y, etkin) {
    return '<g class="th-gecit' + (etkin ? " etkin" : "") + (g.sinif === "bilinmiyor" ? " bilinmiyor" : "") + '"><circle cx="' + y.x + '" cy="' + y.y + '" r="15"/>' +
      '<text class="th-yazi th-gecit-no" x="' + y.x + '" y="' + (y.y + 5) + '" text-anchor="middle">' + e(String(g.no)) + "</text></g>";
  }
  function gecitYazisi(y, s, kisa) {   // etkin geçidin adı: sağda, solda, altta, üstte; görünür alanda. Uzun ad sığmazsa kısa ad (ek bilgi kutuda yazılı)
    if (CIZILDI["g|" + s]) return "";
    CIZILDI["g|" + s] = 1;
    var r = gecitYazisiKoy(y, s);
    return r || !kisa || kisa === s ? r : gecitYazisiKoy(y, kisa);
  }
  function gecitYazisiKoy(y, s) {
    var a = 14 * 0.78;
    return yerlestir(s, 14, "th-gecit-yazi", [{x: y.x + 21, y: y.y + a / 2, an: "start"}, {x: y.x - 21, y: y.y + a / 2, an: "end"}, {x: y.x, y: y.y + 21 + a, an: "middle"},
      {x: y.x, y: y.y - 20, an: "middle"}, {x: y.x + 21, y: y.y + 30, an: "start"}, {x: y.x - 21, y: y.y + 30, an: "end"}, {x: y.x, y: y.y + 50, an: "middle"},
      {x: y.x + 21, y: y.y - 14, an: "start"}, {x: y.x - 21, y: y.y - 14, an: "end"}, {x: y.x, y: y.y - 44, an: "middle"}, {x: y.x + 40, y: y.y + 5, an: "start"}, {x: y.x - 40, y: y.y + 5, an: "end"},
      {x: y.x, y: y.y + 72, an: "middle"}, {x: y.x, y: y.y - 66, an: "middle"}, {x: y.x + 21, y: y.y + 52, an: "start"}, {x: y.x - 21, y: y.y + 52, an: "end"}],
    {tur: "gecit", tel: 0.5, gor: true, atla: true});   // yer yoksa ad yazılmaz: numara dairede, yer kutuda
  }

  /* ---------- hedef / öbür uç halkaları ---------- */
  /* "BURAYA" hapı: halkanın çevresinde görünür alanda en az binen yer; halkadan uzak düşerse hedefe çizgiyle bağlı.
     Hedef görünür alanın dışındaysa hap yok (hap hiçbir zaman başka parçanın üstüne kıstırılmaz). Sığmazsa iki satır. */
  function burayaHapi(x, y, s, olcu, fcK) {
    var g = GOR || {x: -1e9, y: -1e9, w: 2e9, h: 2e9}, PAY = 6;
    if (!olcu && !(x >= g.x + 12 && x <= g.x + g.w - 12 && y >= g.y + 12 && y <= g.y + g.h - 12)) return "";
    var p = String(s).split(" · "), bas = p[0], ad = p.slice(1).join(" · "), fs = 17, satir = [s];
    var w = genis(s, fs) + 18, hh = 26;
    if (w > Math.min(g.w - 2 * PAY, 320)) {   // iki satır: "BURAYA" / uç adı; yine uzunsa "(…)" ayrı satır, gerekirse "·" yerinden
      fs = 15; satir = [bas, ad];
      var m2 = /^(.*\S)\s+(\([^()]*\))$/.exec(ad);
      if (genis(ad, fs) + 18 > Math.min(g.w - 2 * PAY, 300) && m2) satir = [bas, m2[1], m2[2]];
      else if (genis(ad, fs) + 18 > g.w - 2 * PAY && p.length > 2) satir = [bas].concat(p.slice(1));
      w = Math.max.apply(null, satir.map(function (t, i) { return genis(t, i ? fs : 17); })) + 18; hh = 22 + 19 * (satir.length - 1) + 4;
    }
    // m2 B2: dar görünümde satır hapa sığmıyorsa (hap görünür alandan geniş olamaz) önce yazı küçülür (en az 12), yine sığmıyorsa satır boşluktan bölünür
    var sigW = g.w - 2 * PAY - 18, enG = function () { return Math.max.apply(null, satir.map(function (t, i) { return genis(t, i ? fs : 17); })); };
    if (satir.length > 1) {
      while (enG() > sigW && fs > 12) fs--;
      if (enG() > sigW) satir = [satir[0]].concat([].concat.apply([], satir.slice(1).map(function (t) {
        var l = [], c = ""; t.split(" ").forEach(function (s0) { var y = c ? c + " " + s0 : s0; if (c && genis(y, fs) > sigW) { l.push(c); c = s0; } else c = y; }); if (c) l.push(c); return l;
      })));
      w = enG() + 18; hh = 22 + 19 * (satir.length - 1) + 4;
    }
    w = Math.min(w, g.w - 2 * PAY);
    if (olcu) return [{w: w, hh: hh}].concat(satir.length === 1 && p.length > 1 ? [{w: Math.min(Math.max(genis(bas, 17), genis(ad, 15)) + 18, g.w - 2 * PAY), hh: 45}] : [], fcK && p.length > 1 ? [{w: genis(bas, 17) + 18, hh: 26}] : []);   // m2 B2: fişin pin adları hapa yer bıraksın diye hap ölçüsü
    var R0 = 25, en = null, halkaK = {x: x - R0, y: y - R0, w: 2 * R0, h: 2 * R0};
    function ara(w, hh, gg, temiz) {
    var adaylar = [], en = null; gg = gg || g;
    [0, 24, 56, 96].forEach(function (d, di) {
      [[0, -1], [0, 1], [1, 0], [-1, 0], [1, -1], [-1, -1], [1, 1], [-1, 1]].forEach(function (v, vi) {
        var cx = x + v[0] * (R0 + d + w / 2 + 2), cy = y + v[1] * (R0 + d + hh / 2 + 2);
        if (!v[0]) cx = x + (vi === 0 || vi === 1 ? 0 : 0);
        adaylar.push({x: cx - w / 2, y: cy - hh / 2, ceza: di * 400 + vi * 6});
        if (!v[0]) { adaylar.push({x: x + 8, y: cy - hh / 2, ceza: di * 400 + vi * 6 + 3}); adaylar.push({x: x - 8 - w, y: cy - hh / 2, ceza: di * 400 + vi * 6 + 3});
          adaylar.push({x: x + 14, y: cy - hh / 2, ceza: di * 400 + vi * 6 + 4}); adaylar.push({x: x - 14 - w, y: cy - hh / 2, ceza: di * 400 + vi * 6 + 4}); }   // m2 B2: dik pin adının yanından biraz daha uzak (hap ada değmesin)
      });
    });
    if (fcK) {   // m2 B2: fişte hap fiş çerçevesinin yanında da durabilir (çerçeveye 6 birim; uzaklık çerçeveden ölçülür)
      var fy = fcK.y + fcK.h / 2, fx = fcK.x + fcK.w / 2;
      [{x: fcK.x - 6 - w, y: fy - hh / 2}, {x: fcK.x + fcK.w + 6, y: fy - hh / 2}, {x: fx - w / 2, y: fcK.y - 6 - hh}, {x: fx - w / 2, y: fcK.y + fcK.h + 6},
        {x: fcK.x - 6 - w, y: fcK.y + fcK.h - hh}, {x: fcK.x - 6 - w, y: fcK.y}, {x: fcK.x + fcK.w + 6, y: fcK.y + fcK.h - hh}, {x: fcK.x + fcK.w + 6, y: fcK.y}].forEach(function (c, i) { c.ceza = 20 + i * 2; c.fc = true; adaylar.push(c); });
    }
    adaylar.forEach(function (c) {
      var k = {x: Math.min(Math.max(c.x, gg.x + PAY), gg.x + gg.w - PAY - w), y: Math.min(Math.max(c.y, gg.y + PAY), gg.y + gg.h - PAY - hh), w: w, h: hh};
      var a = alan(k, {haric: null}) * 20 + alan({x: k.x, y: k.y, w: k.w, h: k.h}, {tel: 0.3, sekil: 3}) + c.ceza + (ortus(k, halkaK) > 0 ? 1e7 : 0);
      PINLER.forEach(function (m) { if ((m.x !== x || m.y !== y) && m.x > k.x - 6 && m.x < k.x + k.w + 6 && m.y > k.y - 6 && m.y < k.y + k.h + 6) a += 600; });   // m2 B2: hap başka bir pini örtmez (hedef parçanın da)
      var pg = 0; PARCA.forEach(function (q) { pg += ortus(k, q); }); a += pg * 2.5;   // hap başka parçanın gövdesine (yazısına, pinine) binmesin (m2 B2: bir halka uzak aday gövdeye binmekten iyidir)
      var dx = Math.max(k.x - x, 0, x - k.x - k.w), dy = Math.max(k.y - y, 0, y - k.y - k.h), uz = Math.sqrt(dx * dx + dy * dy);
      if (c.fc) { var fdx = Math.max(fcK.x - k.x - k.w, 0, k.x - fcK.x - fcK.w), fdy = Math.max(fcK.y - k.y - k.h, 0, k.y - fcK.y - fcK.h); a += Math.max(0, Math.sqrt(fdx * fdx + fdy * fdy) - 8) * 12 + (ortus(k, fcK) > 0 ? 1e7 : 0); }
      else a += Math.max(0, uz - R0 - 4) * 12;
      var al0 = alan(k, {haric: null});
      if (temiz && (al0 > 6 || pg > 6 || a >= 1e6)) return;   // genişleme / kayma için yalnız boş yer
      if (temiz) a += (Math.max(0, g.x + PAY - k.x) + Math.max(0, k.x + k.w - g.x - g.w + PAY) + Math.max(0, g.y + PAY - k.y) + Math.max(0, k.y + k.h - g.y - g.h + PAY)) * 50;   // en az kayma isteyen boş yer
      if (!en || a < en.a) en = {k: k, a: a, uz: uz, al: al0, pg: pg};
    });
    return en;
    }
    en = ara(w, hh);
    // m2 B2: tek satırlık hap her yerde bir yazıya biniyorsa (dar bölünmüş panel) iki satırlı hap (BURAYA / uç adı) denenir; daha az binerse o çizilir
    if ((en.al > 6 || en.pg > 6) && satir.length === 1 && p.length > 1) {
      var s2 = [bas, ad], f2 = 15, w2 = Math.min(Math.max(genis(bas, 17), genis(ad, f2)) + 18, g.w - 2 * PAY), h2 = 45, e2 = ara(w2, h2);
      if (e2.a < en.a && e2.al <= en.al && e2.pg <= en.pg) { en = e2; satir = s2; fs = f2; w = w2; hh = h2; }
    }
    // m2 B2: fişte (pin adları pinlerin yanında yazılı) hap yine biniyorsa yalnız "BURAYA" yazar (kısa hap)
    if ((en.al > 6 || en.pg > 6) && fcK && p.length > 1) {
      var w4 = genis(bas, 17) + 18, e4 = ara(w4, 26);
      if (e4.a < en.a && e4.al <= en.al && e4.pg <= en.pg) { en = e4; satir = [bas]; w = w4; hh = 26; }
    }
    // m2 B2: görünür alanda her yerde başka yazıya / gövdeye biniyorsa hemen dışındaki boş yer istenir (çerçeve bir sonraki turda genişler)
    if ((en.al > 6 || en.pg > 6) && GOR) {
      var e3 = ara(w, hh, {x: g.x - 160, y: g.y - 160, w: g.w + 320, h: g.h + 320}, true);
      if (e3 && !icinde(e3.k, g, 0)) ISTEK.push({x: e3.k.x - PAY + CER_PAY, y: e3.k.y - PAY + CER_PAY, w: e3.k.w + 2 * (PAY - CER_PAY), h: e3.k.h + 2 * (PAY - CER_PAY)});   // hap kenardan PAY içeride durur
    }
    var k = en.k, kk = kutuKoy(k.x, k.y, k.w, k.h, "buraya", s);
    kk.bindi = Math.max(0, alan(k, {haric: kk})); kk.hedef = {x: x, y: y};
    var h = "";
    if (en.uz > R0 + 2) {   // hedefe bağ çizgisi: halkanın kenarından hapın en yakın noktasına (halkaya değmeyen hap kopuk görünmesin)
      var nx = Math.min(Math.max(x, k.x), k.x + k.w), ny = Math.min(Math.max(y, k.y), k.y + k.h), dx2 = nx - x, dy2 = ny - y, l = Math.sqrt(dx2 * dx2 + dy2 * dy2) || 1;
      h += '<line class="th-buraya-bag" x1="' + (x + dx2 / l * 23).toFixed(1) + '" y1="' + (y + dy2 / l * 23).toFixed(1) + '" x2="' + nx.toFixed(1) + '" y2="' + ny.toFixed(1) + '"/>';
      kk.bag = true;
    }
    h += '<g class="th-buraya-hap"><rect x="' + Math.round(k.x) + '" y="' + Math.round(k.y) + '" width="' + Math.round(k.w) + '" height="' + Math.round(k.h) + '" rx="13"/>' +
      satir.map(function (t, i) { return yaziEl({x: k.x + k.w / 2, y: k.y + (satir.length === 1 ? 19 : 18 + i * 19), an: "middle"}, t, i ? fs : 17, "th-buraya"); }).join("") + "</g>";
    return h;
  }
  function hedefHalka(x, y, nabizli) {
    return '<g class="th-hedef">' + (nabizli ? '<circle class="th-nabiz" cx="' + x + '" cy="' + y + '" r="16"/><circle class="th-nabiz n2" cx="' + x + '" cy="' + y + '" r="16"/>' : "") +
      '<circle class="th-hedef-halka" cx="' + x + '" cy="' + y + '" r="16"/><circle class="th-hedef-halka ic" cx="' + x + '" cy="' + y + '" r="23"/></g>';
  }
  /* Çok pinli fiş: pin başına küçük halka (r 13; komşu pinin halkasına ve adına binmez), üç pin tek kesik çerçevede (fişin gövdesi). */
  var FIS_R = 13, FIS_CER = 18, FIS_YAZI = 22;
  function fisCerceve(hn) {
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    hn.forEach(function (n) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x); y1 = Math.max(y1, n.y); });
    return {x: x0 - FIS_CER, y: y0 - FIS_CER, w: x1 - x0 + 2 * FIS_CER, h: y1 - y0 + 2 * FIS_CER};
  }
  function fisHalka(x, y, nabizli) {
    return '<g class="th-hedef fis">' + (nabizli ? '<circle class="th-nabiz kucuk" cx="' + x + '" cy="' + y + '" r="9"/><circle class="th-nabiz kucuk n2" cx="' + x + '" cy="' + y + '" r="9"/>' : "") +
      '<circle class="th-hedef-halka fis" cx="' + x + '" cy="' + y + '" r="' + FIS_R + '"/></g>';
  }
  /* Fişin pin adları: her ad kendi pininin hizasında, pinden dik çıkar ve pine ince çizgiyle bağlıdır (komşu pine kaymaz).
     Bütün pinler aynı yanda: önce kartın içine doğru, sığmazsa dışa; gerekirse yazı küçülür. Görünür alana sığmayan ad çizilmez (yarım ad yok). */
  function noktaUzak(k, p) { var dx = Math.max(k.x - p.x, 0, p.x - k.x - k.w), dy = Math.max(k.y - p.y, 0, p.y - k.y - k.h); return Math.sqrt(dx * dx + dy * dy); }
  /* k kutusundaki pin adı (pin: {n, sahip, s}) kendi pinine, adı farklı başka bir pinden (bütün parçalar) en az pay kadar yakın mı; değilse ihlal */
  function pinIhlal(k, pin, pay) {
    var kd = noktaUzak(k, pin.n);
    for (var i = 0; i < PINLER.length; i++) {
      var m = PINLER[i];
      if ((m.parca === pin.sahip && m.i === pin.n.i) || m.s === pin.s) continue;
      if (noktaUzak(k, m) <= kd + pay) return true;
    }
    return false;
  }
  function fisYazilari(isl, hapO, fcK) {
    var IC = {alt: [0, -1], ust: [0, 1], sol: [1, 0], sag: [-1, 0]}, en = null;
    // m2 B2: dar görünümde pin adları BURAYA hapına yer bırakır (adlar ve fiş çerçevesinin dışında, görünür alanın içinde bir yanda hap sığmalı)
    function hapYeri(ad) {
      if (!GOR || !hapO || !hapO.length) return true;
      var U = fcK ? {x0: fcK.x, y0: fcK.y, x1: fcK.x + fcK.w, y1: fcK.y + fcK.h} : {x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9}, P = 6;
      ad.forEach(function (z) { U.x0 = Math.min(U.x0, z.k.x); U.y0 = Math.min(U.y0, z.k.y); U.x1 = Math.max(U.x1, z.k.x + z.k.w); U.y1 = Math.max(U.y1, z.k.y + z.k.h); });
      var alt = GOR.y + GOR.h - P - U.y1, ust = U.y0 - GOR.y - P, sag = GOR.x + GOR.w - P - U.x1, sol = U.x0 - GOR.x - P;
      return hapO.some(function (o) { return Math.max(alt, ust) >= o.hh + 1 || Math.max(sag, sol) >= o.w + 1; });
    }
    [1, -1].forEach(function (yz, yi) {
      [FS_HEDEF, 13, 12, 11].forEach(function (fs, fi) {
        var top = yi * 30 + fi * 4, ad = [];
        isl.forEach(function (x) {
          var n = x.n, v = IC[n.kenar] || [0, -1], ys = n.izgara && n.izgara.satir === 1 && isl.some(function (y) { return y.n.izgara && y.n.izgara.satir === 2; }) ? -yz : yz;   // m2 B3: 2 sıralı başlıkta kenar sırasının adı dışa, iç sıranınki içe (adlar öbür sıranın halkasına binmez)
          var dx = v[0] * ys, dy = v[1] * ys, a = fs * 0.78, c;
          if (dy) c = {x: n.x + a / 2, y: n.y + dy * FIS_YAZI, an: dy < 0 ? "start" : "end", rot: true};
          else c = {x: n.x + dx * FIS_YAZI, y: n.y + a / 2, an: dx > 0 ? "start" : "end"};
          var k = yaziKutu(c, x.s, fs), kendi = noktaUzak(k, n);
          top += alan(k, {tel: 0.3, sekil: 0.5});
          if (GOR && !icinde(k, GOR, 0)) top += 5e5;
          if (pinIhlal(k, {n: n, sahip: x.sahip, s: x.s}, 4)) top += 1e5;   // ad başka pine (bütün parçalar) kendi pininden yakın olmaz
          ad.push({is: x, c: c, k: k, dx: dx, dy: dy});
        });
        for (var i = 0; i < ad.length; i++) for (var j = i + 1; j < ad.length; j++) top += ortus(ad[i].k, ad[j].k) * 20;
        if (!hapYeri(ad)) top += 150;
        if (!en || top < en.top) en = {top: top, fs: fs, ad: ad};
      });
    });
    var h = [];
    (en ? en.ad : []).forEach(function (z) {
      if (GOR && !icinde(z.k, GOR, -3)) { if (ortus(z.k, GOR) > 0) ISTEK.push(z.k); return; }   // m2 A3: fişin pin adı kenarda kalıyorsa çizilmez, çerçeve genişler
      var n = z.is.n;
      h.push('<line class="th-fis-bag" x1="' + (n.x + z.dx * FIS_R) + '" y1="' + (n.y + z.dy * FIS_R) + '" x2="' + (n.x + z.dx * (FIS_YAZI - 1)) + '" y2="' + (n.y + z.dy * (FIS_YAZI - 1)) + '"/>');
      var kk = kutuKoy(z.k.x, z.k.y, z.k.w, z.k.h, "ucyazi", z.is.s);
      kk.sahip = z.is.sahip; kk.bag = true; kk.pin = {x: n.x, y: n.y}; kk.bindi = Math.max(0, alan(z.k, {haric: kk}));
      h.push(yaziEl(z.c, z.is.s, en.fs, z.is.cls));
    });
    return h.join("");
  }
  function kaynakHalka(x, y, sonra, s, komsu) {   // öbür uç: mavi kesik halka "Öbür ucu"; sonra takılacaksa seyrek kesik "SONRA · aşama N"
    var h = '<g class="th-kaynak' + (sonra ? " sonra" : "") + '"><circle cx="' + x + '" cy="' + y + '" r="17"/></g>';
    if (s && !CIZILDI["k|" + s + "|" + x + "|" + y]) {
      CIZILDI["k|" + s + "|" + x + "|" + y] = 1;
      var a = 14 * 0.78, ad = [{x: x, y: y + 22 + a, an: "middle"}, {x: x, y: y - 22, an: "middle"}, {x: x + 22, y: y + a / 2, an: "start"},
        {x: x - 22, y: y + a / 2, an: "end"}, {x: x + 18, y: y + 34, an: "start"}, {x: x - 18, y: y + 34, an: "end"}];
      if (!komsu) ad.push({x: x, y: y - 25, an: "middle"});   // m2 B2: üst aday öbür uç halkasının (r 19) kutusuna binmesin (yalnız daha az binerse seçilir)
      if (komsu) {   // yan yana iki öbür uç (komşu klemensler): üst aday halkaya binmez, çapraz üstler eklenir, komşuya doğru taşan aday cezalı
        ad[1].y = y - 25;
        ad.push({x: x + 18, y: y - 25, an: "start"}, {x: x - 18, y: y - 25, an: "end"});
        var yat = Math.abs(komsu.x - x) >= Math.abs(komsu.y - y);
        ad.forEach(function (c) {
          var k = yaziKutu(c, s, 14);
          if (yat ? (komsu.x > x ? k.x + k.w > x + 1 : k.x < x - 1) : (komsu.y > y ? k.y + k.h > y + 1 : k.y < y - 1)) c.ceza = 40;
        });
        // m2 B2: dar panelde iki komşu öbür ucun yazıları yan yana sığmıyorsa biri bir satır yukarıda / aşağıda (yalnız daha az binerse seçilir)
        ad.push({x: x, y: y - 45, an: "middle", ceza: 45}, {x: x + 18, y: y - 45, an: "start", ceza: 46}, {x: x - 18, y: y - 45, an: "end", ceza: 46}, {x: x, y: y + 42 + a, an: "middle", ceza: 45});
      }
      h += yerlestir(s, 14, "th-kaynak-yazi", ad, {tur: "kaynak", tel: 0.5, sekil: 0.5, gor: true, atla: OBURP});
    }
    return h;
  }
  function nokta(b, parca, i) {
    var pt = null; b.parcalar.forEach(function (x) { if (x.ad === parca) pt = x; });
    if (!pt) return null;
    var n = pt.noktalar.filter(function (m) { return m.i === i; })[0];
    return n ? {x: n.x, y: n.y, pt: pt, kenar: n.kenar, i: n.i} : null;
  }
  function gecitYeri(b, kim, kat) {
    var g = b.gecitler.filter(function (x) { return x.kimlik === kim; })[0];
    if (!g) return null;
    var y = (kat && g.yerler.filter(function (z) { return z.kat === kat; })[0]) || g.yerler[0];
    return {x: y.x, y: y.y, g: g};
  }
  L.ciz.tahtaNokta = nokta;
  L.ciz.tahtaYaziGenis = genis;   // tahta_sina.js çizilen yazının kutusunu aynı genişlik ölçüsüyle kurar
  L.ciz.tahtaUcYazi = function (pt, n) { return ucEt(L.parca[pt.ad] || {yuz_uclari: []}, n); };   // tahtadaki uç yazısı (sınama ve kart aynı sözü kullanır)
  L.ciz.tahtaUcAdKaynak = function (pt, n) { return ucAdKaynak(L.parca[pt.ad] || {yuz_uclari: []}, n).kaynak; };   // "yuz" | "kayit" | "yok"
  L.ciz.tahtaGecitYeri = gecitYeri;
  function asamaTelleri(b, asama) {   // aşamada takılacak uçların telleri (aşama / kapı adımı önizlemesi)
    var t = {};
    b.adimlar.forEach(function (x) { if (x.tur === "uc" && x.asama === asama) x.teller.forEach(function (k) { t[k] = 1; }); });
    return t;
  }
  L.ciz.tahtaAsamaTelleri = asamaTelleri;
  /* Adımın odağı: hedef uçlar, öbür uçlar (ya da geçit), parlak tellerin yolları */
  L.ciz.tahtaOdak = function (b, a) {
    var ps = [], hedef = [], obur = [];
    if (!a) return {ps: ps, hedef: hedef, obur: obur};
    if (a.tur === "uc") {
      a.hedef.noktalar.forEach(function (i) {
        var n = nokta(b, a.hedef.parca, i);
        if (n) { hedef.push(n); ps.push([n.x - 90, n.y - 70]); ps.push([n.x + 90, n.y + 70]); }   // halka ve "BURAYA" hapı da görünsün
      });
      if (hedef.length > 1) hedef.forEach(function (n) {   // fiş: pin adları pinden kartın içine doğru dik yazılır; o yer de görünsün
        var v = {alt: [0, -1], ust: [0, 1], sol: [1, 0], sag: [-1, 0]}[n.kenar] || [0, -1];
        ps.push([n.x + v[0] * 100, n.y + v[1] * 100]);
      });
      var gor = {};
      a.obur.forEach(function (o) {
        var n = o.bolgede ? nokta(b, o.parca, o.nokta_i) : gecitYeri(b, o.gecit);
        if (n && !gor[n.x + "|" + n.y]) { gor[n.x + "|" + n.y] = 1; n.o = o; obur.push(n); ps.push([n.x, n.y]); }
      });
      a.teller.forEach(function (tk) { var t = telBul(b, tk); if (t) t.yol.forEach(function (y) { (y.noktalar || []).forEach(function (p) { ps.push(p); }); }); });
    } else if (a.tur === "asama" || a.tur === "kapi" || a.tur === "once" || a.tur === "olcum") {   // aşamanın bu tahtadaki uçları ve telleri
      var tl = asamaTelleri(b, a.asama);
      b.adimlar.forEach(function (x) {
        if (x.tur === "uc" && x.asama === a.asama) x.hedef.noktalar.forEach(function (i) { var n = nokta(b, x.hedef.parca, i); if (n) { ps.push([n.x - 40, n.y - 40]); ps.push([n.x + 40, n.y + 40]); } });
      });
      b.teller.forEach(function (t) { if (tl[t.kimlik]) t.yol.forEach(function (y) { (y.noktalar || []).forEach(function (p) { ps.push(p); }); }); });
    } else if (a.tur === "kopru") {
      b.parcalar.forEach(function (x) { if (x.ad === a.bara) { ps.push([x.x - 30, x.y - 50]); ps.push([x.x + x.w + 30, x.y + x.h + 40]); } });
    } else if (a.tur === "dur") {
      b.teller.forEach(function (t) {   // DUR: kablonun bu tahtadaki parçaları bütün görünsün
        if (t.kablo === a.kablo) t.uclar.forEach(function (u) { if (u.bolgede) { var n = nokta(b, u.parca, u.nokta_i); if (n) { ps.push([n.pt.x - 20, n.pt.y - 50]); ps.push([n.pt.x + n.pt.w + 20, n.pt.y + n.pt.h + 40]); } } });
      });
    }
    return {ps: ps, hedef: hedef, obur: obur};
  };
  function telBul(b, kim) { for (var i = 0; i < b.teller.length; i++) if (b.teller[i].kimlik === kim) return b.teller[i]; return null; }
  L.ciz.tahtaTelBul = telBul;

  /* ---------- kamera: etkin uç okunur (14 birimlik yazı ekranda ≥ 13 px); sığmazsa sigdi: false ---------- */
  function sigdir(k, pw, ph) {   // kutuyu kabın en-boy oranına genişlet
    var r = pw / ph;
    if (k.w / k.h < r) { var nw = k.h * r; k.x -= (nw - k.w) / 2; k.w = nw; } else { var nh = k.w / r; k.y -= (nh - k.h) / 2; k.h = nh; }
    return k;
  }
  L.ciz.tahtaKamera = function (b, a, pw, ph, kip) {
    var T = b.tuval, tam = {x: 0, y: 0, w: T.w, h: T.h};
    if (kip === "tum" || !a || a.tur === "son" || a.tur === "olcum") { var k0 = sigdir(tam, pw, ph); k0.olcek = pw / k0.w; k0.sigdi = true; return k0; }
    var od = L.ciz.tahtaOdak(b, a), PAY = 44;
    if (!od.ps.length) { var k1 = sigdir(tam, pw, ph); k1.olcek = pw / k1.w; k1.sigdi = true; return k1; }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    od.ps.forEach(function (p) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); });
    var kutu = sigdir({x: x0 - PAY, y: y0 - PAY, w: x1 - x0 + 2 * PAY, h: y1 - y0 + 2 * PAY}, pw, ph);
    var olcek = pw / kutu.w;
    if (olcek > MAX_OLCEK) { var cx = kutu.x + kutu.w / 2, cy = kutu.y + kutu.h / 2; kutu.w = pw / MAX_OLCEK; kutu.h = ph / MAX_OLCEK; kutu.x = cx - kutu.w / 2; kutu.y = cy - kutu.h / 2; olcek = MAX_OLCEK; }
    kutu.olcek = olcek;
    // aşama / kapı önizlemesi küçük ölçekte de olur (renkli teller tek bakışta); uç, DUR, köprü okunur ölçek ister
    kutu.sigdi = olcek >= MIN_OLCEK || a.tur === "asama" || a.tur === "kapi" || a.tur === "once" || a.tur === "olcum";
    if (kutu.sigdi) return kutu;
    if (a.tur !== "uc") {   // DUR / köprü sığmazsa odağın ortasında okunur ölçek (⤢ bütün tahta düğmesi var)
      var wk = pw / MIN_OLCEK, hk = ph / MIN_OLCEK, mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      return {x: mx - wk / 2, y: my - hk / 2, w: wk, h: hk, olcek: MIN_OLCEK, sigdi: false};
    }
    var h0 = od.hedef[0] || {x: (x0 + x1) / 2, y: (y0 + y1) / 2}, o0 = od.obur[0] || h0;
    var w = pw / MIN_OLCEK, hh = ph / MIN_OLCEK;
    var dx = o0.x - h0.x, dy = o0.y - h0.y, uz = Math.sqrt(dx * dx + dy * dy) || 1;
    var cx2 = h0.x + dx / uz * Math.min(w * 0.25, uz / 2), cy2 = h0.y + dy / uz * Math.min(hh * 0.25, uz / 2);
    var x = cx2 - w / 2, y = cy2 - hh / 2;
    x = Math.min(Math.max(x, h0.x - w + 110), h0.x - 110); y = Math.min(Math.max(y, h0.y - hh + 110), h0.y - 100);
    return {x: x, y: y, w: w, h: hh, olcek: MIN_OLCEK, sigdi: false};
  };
  /* Bölünmüş tahtanın bir paneli: tek uca ortalı, okunur ölçek; yon (tel çıkış doğrultusu) varsa o yana biraz kaydırılır. */
  L.ciz.tahtaNoktaKamera = function (x, y, pw, ph, yon) {
    var olcek = Math.min(MAX_OLCEK, Math.max(MIN_OLCEK, pw / 560)), w = pw / olcek, h = ph / olcek;
    var dx = yon ? yon[0] : 0, dy = yon ? yon[1] : 0, l = Math.sqrt(dx * dx + dy * dy) || 1;
    var cx = x + dx / l * Math.min(w * 0.18, 70), cy = y + dy / l * Math.min(h * 0.18, 50);
    return {x: cx - w / 2, y: cy - h / 2, w: w, h: h, olcek: olcek, sigdi: true};
  };

  /* Ayrı bakışla çizilen katlar aynı görünümdeyse (bütün tahta ya da iki katı gören panel): her kat kendi yön satırını taşır
     (plakanın üstündeki boşlukta; yalnız görünen kısmı varsa görünümün üst kenarında): solda / sağda o katın bakışına göre
     "◀ sağ" / "sol ▶" (arkadan bakışta yer değiştirir), ortada bakışın adı. Çerçevedeki tek yazı bütün katlar adına konuşmaz. */
  var KATYON = [];
  function katYonSatiri(k, g) {
    var x = k.bakis && (k.bakis.gorunen || k.bakis), r = [];
    if (!x || k.alt <= g.y || k.ust >= g.y + g.h) return r;
    var fs = 14, y = k.y - (k.y - k.ust) / 2 + fs * 0.36;
    if (y < g.y + fs + 2) { if (g.y + fs + 2 > k.alt - 8) return r; y = g.y + fs + 2; }
    if (y > g.y + g.h - 6) return r;
    var x0 = Math.max(k.x, g.x + 8), x1 = Math.min(k.x + k.w, g.x + g.w - 8), ws = genis(x.sol, fs), wg = genis(x.sag, fs), wa = genis(x.ad, fs);
    if (x1 - x0 < ws + wg + 12) return r;   // bu dar görünümde iki yan yazısı sığmıyor: satır yok (yarım yazı yok)
    r.push(tamYazi(x0, y, x.sol, "th-kat-yon", "start", fs, "kat"));
    r.push(tamYazi(x1, y, x.sag, "th-kat-yon", "end", fs, "kat"));
    var adVar = x1 - x0 >= ws + wg + wa + 28;
    if (adVar) r.push(tamYazi((x0 + ws + x1 - wg) / 2, y, x.ad, "th-kat-yon ad", "middle", fs, "kat"));
    if (r[0] && r[1]) KATYON.push({kat: k.kimlik, sol: x.sol, sag: x.sag, ad: adVar ? x.ad : null, y: y, x0: x0, x1: x1});
    return r;
  }

  /* ---------- çerçeve kenarı (m2 A2): görünür alanın kenarında yarım kalan yazı ve işaret yok ----------
     Çizimden sonra kutu kaydında görünür alana kısmen giren (kenarda kesilen) yazı / işaret kutusu varsa (geçit dairesi ve numarası, ≈ rozeti,
     pin yazısı, hap, öbür uç yazısı, ok yazısı) görünür alan o kutuyu PAY payla kapsayacak kadar genişler (en-boy oranı korunur, genişleme
     ortadan iki yana) ve tahta yeniden çizilir; en çok üç tur. Kenardan taşan kutu alanın %40'ından uzaksa genişleme yapılmaz (o kutu yine kesik
     kalır; tahta_sina.js sayar). Tam içerideki ya da tam dışarıdaki kutu çerçeveyi değiştirmez: hazır görünüm değişmez. */
  var CER_PAY = 3, CER_TUR = { kat: 1, sabit: 1 };
  function cerceveGenis(g, kutular) {
    var x0 = g.x, y0 = g.y, x1 = g.x + g.w, y1 = g.y + g.h, var_ = false;
    kutular.forEach(function (k) {
      if (CER_TUR[k.tur] || !(k.w > 0 && k.h > 0) || (!k.istek && ortus(k, g) <= 0) || icinde(k, g, 0)) return;   // istek: görünmesi gereken yazı (alanın hemen dışında da olabilir)
      var kx0 = k.x - CER_PAY, ky0 = k.y - CER_PAY, kx1 = k.x + k.w + CER_PAY, ky1 = k.y + k.h + CER_PAY;
      if (g.x - kx0 > g.w * 0.4 || kx1 - (g.x + g.w) > g.w * 0.4 || g.y - ky0 > g.h * 0.4 || ky1 - (g.y + g.h) > g.h * 0.4) return;
      x0 = Math.min(x0, kx0); y0 = Math.min(y0, ky0); x1 = Math.max(x1, kx1); y1 = Math.max(y1, ky1); var_ = true;
    });
    if (!var_) return null;
    var cx = g.x + g.w / 2, cy = g.y + g.h / 2, hw = Math.max(cx - x0, x1 - cx), hh = Math.max(cy - y0, y1 - cy), r = g.w / g.h;   // ortadan iki yana
    if (hw / hh < r) hw = hh * r; else hh = hw / r;
    return {x: cx - hw, y: cy - hh, w: 2 * hw, h: 2 * hh};
  }
  L.ciz.tahtaCerceveGenis = cerceveGenis;   // tahta_sina.js aynı ölçütü sınar
  /* Genişleme uç adımında okunur ölçeğin (MIN_OLCEK) altına düşürecekse görünür alan büyümez, kayar: kenardaki kutu tek yandan taşıyorsa
     alan o yana kayar (ölçek aynı); hedef halkası yine tam görünür kalmalı. İki yandan taşıyorsa ya da halka çıkacaksa değişmez. */
  function cerceveKaydir(g, kutular) {
    var x0 = g.x, y0 = g.y, x1 = g.x + g.w, y1 = g.y + g.h, var_ = false;
    kutular.forEach(function (k) {
      if (CER_TUR[k.tur] || !(k.w > 0 && k.h > 0) || (!k.istek && ortus(k, g) <= 0) || icinde(k, g, 0)) return;
      var kx0 = k.x - CER_PAY, ky0 = k.y - CER_PAY, kx1 = k.x + k.w + CER_PAY, ky1 = k.y + k.h + CER_PAY;
      if (g.x - kx0 > g.w * 0.4 || kx1 - (g.x + g.w) > g.w * 0.4 || g.y - ky0 > g.h * 0.4 || ky1 - (g.y + g.h) > g.h * 0.4) return;
      x0 = Math.min(x0, kx0); y0 = Math.min(y0, ky0); x1 = Math.max(x1, kx1); y1 = Math.max(y1, ky1); var_ = true;
    });
    if (!var_) return null;
    var dx = x0 < g.x ? (x1 > g.x + g.w ? null : x0 - g.x) : (x1 > g.x + g.w ? x1 - g.x - g.w : 0);
    var dy = y0 < g.y ? (y1 > g.y + g.h ? null : y0 - g.y) : (y1 > g.y + g.h ? y1 - g.y - g.h : 0);
    if (dx == null || dy == null || (!dx && !dy)) return null;
    var g3 = {x: g.x + dx, y: g.y + dy, w: g.w, h: g.h};
    if (kutular.some(function (k) { return k.tur === "halka" && !icinde(k, g3, 0); })) return null;
    return g3;
  }
  /* ---------- bütün tuval ---------- */
  L.ciz.tahta = function (b, d) {
    var T = b.tuval, g = d.gorunum || {x: 0, y: 0, w: T.w, h: T.h}, s = tahtaCiz(b, d, g);
    var pw = d.gorunum && d.gorunum.olcek ? d.gorunum.olcek * d.gorunum.w : 0, ucA = d.adim && d.adim.tur === "uc";
    for (var tur = 0; tur < 3; tur++) {
      var kk = KUTU.concat(ISTEK.map(function (k) { return {x: k.x, y: k.y, w: k.w, h: k.h, istek: true}; })), g2 = cerceveGenis(g, kk);
      if (g2 && ucA && pw && pw / g2.w < MIN_OLCEK - 1e-6) g2 = (ISTEK.length && cerceveKaydir(g, kk.filter(function (k) { return k.istek || k.tur === "halka"; }))) || cerceveKaydir(g, kk);   // önce görünmesi gereken kutular (hap, gerekli yazı)   // uç adımında okunur ölçek korunur: büyümek yerine kayar
      if (!g2) break;
      g = g2; s = tahtaCiz(b, d, g);
    }
    if (d.gorunum && g !== d.gorunum) {   // planın görünümü de genişler (canlandırma, küçük harita, sınama aynı alanı görür)
      var o = d.gorunum, k0 = o.w;
      o.x = g.x; o.y = g.y; o.w = g.w; o.h = g.h; if (o.olcek) o.olcek = o.olcek * k0 / g.w;
      o.genisledi = true;
    }
    return s;
  };
  function tahtaCiz(b, d, g) {
    KATYON = [];
    var T = b.tuval, a = d.adim, M = L.M.tahta.metinler, MG = M.gorunen || M;
    L.ciz._tuvalW = T.w; L.ciz._gor = g; GOR = g; KUTU = []; TELK = []; TELS = []; SEKIL = []; PARCA = []; TUMP = []; CIZILDI = {}; PINLER = []; ISTEK = [];
    b.parcalar.forEach(function (pt) { var p = L.parca[pt.ad] || {yuz_uclari: []}; pt.noktalar.forEach(function (n) { PINLER.push({x: n.x, y: n.y, i: n.i, parca: pt.ad, s: ucEt(p, n)}); }); });
    KUCUK = d.kucuk || 0; OBURP = !!(d.nabizsiz && d.telHapsiz);   // m2 B2: öbür uç panelinde (başlığı "öbür uç") "Öbür ucu" yazısı yer yoksa çizilmez   // ekran ölçeği küçükse (önizleme haritası) uç ve parça yazıları çizilmez, renkli tel kalınlaşır
    var h = ['<svg class="th-svg" xmlns="http://www.w3.org/2000/svg" viewBox="' + [g.x, g.y, g.w, g.h].map(function (v) { return Math.round(v); }).join(" ") +
      '" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + e(((b.katlar[0] || {}).bakis && ((b.katlar[0].bakis.gorunen || b.katlar[0].bakis).cumle)) || "") + '">'];
    h.push('<defs><pattern id="th-delik" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.8" class="th-delik-nokta"/></pattern></defs>');
    h.push('<rect class="th-zemin" x="-2000" y="-2000" width="' + (T.w + 4000) + '" height="' + (T.h + 4000) + '"/>');
    b.katlar.forEach(function (k, i) {
      var bant = [];
      if (i > 0) {   // kat başlık bandı: alttaki kat üstten görünmez; yazı görünür alana sığar (küçülür, gerekirse iki satır), kenarda kesilmez
        var ust = b.katlar[i - 1].alt, yuk = k.ust - ust, ks = "▼ " + ((k.gorunen && k.gorunen.ad) || ""), kfs = 22, sig = g.w - 24, ksat = [ks];
        if (genis(ks, kfs) > sig) kfs = Math.max(13, Math.floor(22 * sig / genis(ks, 22)));
        if (genis(ks, kfs) > sig && /:\s/.test(ks)) { var kp = ks.split(/:\s+/); ksat = [kp[0] + ":", kp.slice(1).join(": ")]; kfs = Math.min(22, Math.max(13, Math.floor(22 * sig / Math.max(genis(ksat[0], 22), genis(ksat[1], 22))))); }
        bant.push('<rect class="th-kat-bant" x="0" y="' + ust + '" width="' + T.w + '" height="' + yuk + '"/>');
        var kw = Math.max.apply(null, ksat.map(function (t) { return genis(t, kfs); })), kx = Math.min(Math.max(T.w / 2, g.x + kw / 2 + 12), g.x + g.w - kw / 2 - 12);
        if (kw > g.w - 24) kx = g.x + g.w / 2;
        ksat.forEach(function (t, si) { bant.push(tamYazi(kx, ust + yuk / 2 + kfs * 0.36 + (si - (ksat.length - 1) / 2) * (kfs + 2), t, "th-kat-bant-yazi", "middle", kfs, "kat")); });
      }
      var bantYazili = bant.slice(1).some(function (s) { return !!s; });   // bant katın adını yazıyorsa plaka adı yinelenmez (aynı yazı iki kez yok)
      h.push('<rect class="th-plaka" x="' + k.x + '" y="' + k.y + '" width="' + k.w + '" height="' + k.h + '" rx="18"/>');
      var kad = (k.gorunen && k.gorunen.ad) || k.kimlik, kx0 = Math.max(k.x + 16, g.x + 8);   // plaka adı görünür alana kayar; sığmazsa yazılmaz (yarım yazı yok)
      if (!bantYazili && kx0 + genis(kad, 16) <= Math.min(k.x + k.w, g.x + g.w) - 4) h.push(tamYazi(kx0, k.y + 26, kad, "th-kat-ad", "start", 16, "kat"));
      if (k.raf) {
        h.push('<rect class="th-raf" x="' + k.raf.x + '" y="' + k.raf.y + '" width="' + k.raf.w + '" height="' + k.raf.h + '" rx="14"/>');
        h.push(tamYazi(k.raf.x + k.raf.w / 2, k.raf.y + 26, MG.raf || "Yeri kayıtta yok", "th-raf-ad", "middle", 16, "kat"));
      }
      bant.forEach(function (s) { h.push(s); });
      if (d.katYon) katYonSatiri(k, g).forEach(function (s) { h.push(s); });
      // m2 A2: aşama / kapı / durak / ölçüm önizlemesinde (uç adımı değil) kenarda az kesilen plaka bütün görünür: çerçeve genişler
      if (a && /^(asama|kapi|once|olcum)$/.test(a.tur) && ortus(k, g) > 0 && !icinde(k, g, 0)) ISTEK.push({x: k.x, y: k.y, w: k.w, h: k.h});
    });
    var uc = a && a.tur === "uc", parlak = {}, vurgu = {}, od = uc ? L.ciz.tahtaOdak(b, a) : null;
    if (uc) {
      a.teller.forEach(function (t) { parlak[t] = 1; });
      a.hedef.noktalar.forEach(function (i) { vurgu[a.hedef.parca + "|" + i] = 1; });
    }
    // 1) halkalar ve parlak tel kayda önce girer: yazılar bunlardan kaçar
    var hedefler = uc ? od.hedef : [], oburler = uc ? od.obur.filter(function (n) { return n.pt; }) : [], cokH = uc && od.hedef.length > 1;
    // m2 B3: 2 sıralı başlıkta (pin aralığı 30) tek pinin halkası da küçük (r 13): büyük halka komşu pinleri de içine alır, yanlış pin sanılır
    var darH = uc && !cokH && hedefler.length === 1 && hedefler[0].pt && hedefler[0].pt.noktalar.some(function (m) { return m.i === hedefler[0].i && m.izgara; });
    hedefler.forEach(function (n) { if (cokH || darH) kutuKoy(n.x - FIS_R - 2, n.y - FIS_R - 2, 2 * FIS_R + 4, 2 * FIS_R + 4, "halka", ""); else kutuKoy(n.x - 24, n.y - 24, 48, 48, "halka", ""); });   // dış halka r 23 (fişte r 13)
    var fc = cokH ? fisCerceve(hedefler) : null;
    if (fc) kutuKoy(fc.x - 2, fc.y - 2, fc.w + 4, fc.h + 4, "halka", "");
    oburler.forEach(function (n) { kutuKoy(n.x - 19, n.y - 19, 38, 38, "halka2", ""); });
    b.teller.forEach(function (t) { if (parlak[t.kimlik]) telSeritleri(t); });
    // 2) geçit daireleri (kayıtta), parçalar (gövde + uç biçimi)
    var gEtkin = {};
    if (uc) {
      a.teller.forEach(function (tk) { var t = telBul(b, tk); if (t) t.yol.forEach(function (y) { if (y.gecit) gEtkin[y.gecit] = 1; }); });
      a.obur.forEach(function (o) { if (!o.bolgede && o.gecit) gEtkin[o.gecit] = 1; });
    }
    // m2 A2: görünür alanın kenarında yarım kalacak geçit dairesi çizilmez (çerçeve genişleyemiyor ya da kayamıyorsa son çizimde öyle kalır);
    // kutusu kayıtta kalır (çerçeveyi genişletir, yazılar kaçar) ama çizilmedi diye işaretlidir; geçidin sırası öbür uç kutusunda yazılı
    var gecitKesik = function (y) { var k = {x: y.x - 16, y: y.y - 16, w: 32, h: 32}; return GOR && ortus(k, GOR) > 0 && !icinde(k, GOR, 0); };
    b.gecitler.forEach(function (gc) { gc.yerler.forEach(function (y) { var kq = kutuKoy(y.x - 16, y.y - 16, 32, 32, "gecitno", String(gc.no)); if (gecitKesik(y)) kq.cizilmedi = true; }); });
    var vurguP = {}, isler = [], adlar = [], hedefP = uc ? a.hedef.parca : null;
    // geçit paneli (öbür uç başka bölgede): bu tahtanın parçaları soluk ve yazısız; görünen tek yer geçit (yanlış modüle takma olmasın)
    var soluk = function (pt) { return !!d.gecitOdak && pt.ad !== hedefP; };
    b.parcalar.forEach(function (pt) {
      var v = {}; pt.noktalar.forEach(function (n) { if (vurgu[pt.ad + "|" + n.i]) v[n.i] = 1; });
      vurguP[pt.ad] = v;
      if (pt.ad !== hedefP) PARCA.push({x: pt.x, y: pt.y, w: pt.w, h: pt.h});
      TUMP.push({x: pt.x, y: pt.y, w: pt.w, h: pt.h, ad: pt.ad});
      h.push(parcaCiz(pt, {vurgu: v, kopru: a && a.tur === "kopru" && a.bara === pt.ad, soluk: soluk(pt)}));
    });
    // 3) teller: önce soluk, sonra önizleme, en son parlak
    var hal = {};
    b.teller.forEach(function (t) { hal[t.kimlik] = parlak[t.kimlik] ? "parlak" : d.durum(t); });
    b.teller.forEach(function (t) { if (hal[t.kimlik] !== "parlak" && hal[t.kimlik] !== "gizli") telSeritleri(t, TELS); });   // m2 B2: parça adı soluk / önizleme telinin de üstüne düşmez (kol sağ 2, 8)
    ["takili", "atlandi", "onizleme", "parlak"].forEach(function (s) { b.teller.forEach(function (t) { if (hal[t.kimlik] === s) h.push(telCiz(t, s)); }); });
    b.gecitler.forEach(function (gc) { gc.yerler.forEach(function (y) { if (!gecitKesik(y)) h.push(gecitDaire(gc, y, !!gEtkin[gc.kimlik])); }); });
    // 4) yazılar: hedef uç yazısı → BURAYA hapı → tel hapı → öbür uç → öbür ve hedef parçanın uç yazıları → öbürleri → parça adları
    var ust = [];   // halka ve haplar en üstte
    var onc = {}; if (uc) { onc[a.hedef.parca] = 1; oburler.forEach(function (n) { onc[n.pt.ad] = 2; }); }
    var sirali = b.parcalar.slice().sort(function (p, q) { return (onc[p.ad] || 9) - (onc[q.ad] || 9); });
    var halkali = {};
    oburler.forEach(function (n) { halkali[n.pt.ad + "|" + n.i] = 1; });
    (d.ekHalka || []).forEach(function (n) { if (n.parca != null) halkali[n.parca + "|" + n.i] = 1; });
    var yaziYok = function (pt) { return soluk(pt) || (KUCUK && pt.ad !== hedefP); };
    sirali.forEach(function (pt) { if (yaziYok(pt)) return; ucYaziIsleri(pt, {vurgu: vurguP[pt.ad], halkali: halkali}).forEach(function (x) { isler.push(x); }); });
    var yazilar = [];
    var hapVar = false, cokHedef = cokH, adBitti = {};
    if (uc) {
      var t0 = telBul(b, a.teller[0]), h0 = od.hedef[0];
      var hs = MG.buraya || "", ue = a.hedef.ad ? L.eksi(String(a.hedef.ad).split(" / ").map(L.eksi).join(" / ")) : "";
      if (!ue && od.hedef.length === 1 && od.hedef[0].pt) ue = ucEt(L.parca[od.hedef[0].pt.ad] || {yuz_uclari: []}, od.hedef[0]);
      if (hs && a.teller.length > 1) hs += " · " + a.kablo;   // fiş: pin adları pinlerin yanında (hapta yinelenmez)
      else if (hs && ue && ue !== "?") hs += " · " + ue;
    }
    if (cokHedef) yazilar.push(fisYazilari(isler.filter(function (x) { return x.vv; }), hs && !d.hapsiz ? burayaHapi(0, 0, hs, true, fc) : null, fc));   // yan yana pinler: her ad kendi pininin hizasında, önce (komşu yazıya yer kalsın)
    if (uc) {
      if (fc) ust.push('<rect class="th-hedef-halka ic th-fis-cerceve" x="' + fc.x + '" y="' + fc.y + '" width="' + fc.w + '" height="' + fc.h + '" rx="14"/>');
      hedefler.forEach(function (n, i) {
        ust.push(cokH || darH ? fisHalka(n.x, n.y, !d.nabizsiz) : hedefHalka(n.x, n.y, !d.nabizsiz));
        if (i === 0 && hs && !d.hapsiz) { var hp = burayaHapi(n.x, n.y, hs, false, fc); hapVar = !!hp; ust.push(hp); }
      });
    }
    // hedef parçanın adı öbür yazılardan önce ve görünür alanda, gövdesinin üstünde (yalnız komşu parçanın adı görünmesin: XT60 akü / robot tarafı)
    if (uc && od.hedef[0] && od.hedef[0].pt && !cokHedef) {   // fişte pin adları ve hap (kablo kimliği) yeter; dar panelde ad pin yazılarına binmesin
      var hpt = od.hedef[0].pt, gx = od.hedef[0];
      if (gx.x >= g.x && gx.x <= g.x + g.w && gx.y >= g.y && gx.y <= g.y + g.h) {
        adlar.push(adYerlestir(adIsi(hpt, L.parca[hpt.ad] || {}, hpt.gorunus === "sigorta-kutusu" || hpt.gorunus === "aku" ? "ic" : "dis"), {x: gx.x, y: gx.y}));
        adBitti[hpt.ad] = 1;
      }
    }
    // hedef uç yazısı: tek uçta hap aynı adı taşır (yinelenen yazı yok); fişte pin adları kalır
    if (!cokHedef) isler.filter(function (x) { return x.vv && !hapVar; }).forEach(function (x) {
      yazilar.push(yerlestir(x.s, FS_HEDEF, x.cls, x.adaylar, {tur: "ucyazi", tel: 0.3, sekil: 0.5, sahip: x.sahip, pin: {n: x.n, sahip: x.sahip, s: x.s}}));
    });
    if (uc) {
      if (t0) ust.push(telEtiketi(a.teller.length > 1 ? {kimlik: a.kablo, yol: t0.yol, ara: [], karar: t0.karar, enerjili: t0.enerjili} : t0, t0.enerjili.acil || a.guvenlik.canli, h0, d.telHapsiz));
      oburler.forEach(function (n) {
        var o = n.o || {}, ys = o.sonra ? String(MG.sonra_halka || "SONRA · aşama {asama}").replace("{asama}", o.asama) : (MG.obur_uc_satir || "");
        var kom = null;   // aynı adımın yakındaki (130 birimden yakın) öbür ucu: yazı ondan uzak yana
        oburler.forEach(function (m) { var dd = Math.hypot(m.x - n.x, m.y - n.y); if (m !== n && dd < 130 && (!kom || dd < kom.d)) kom = {x: m.x, y: m.y, d: dd}; });
        ust.push(kaynakHalka(n.x, n.y, o.sonra, ys, kom));
      });
      // öbür uç paneli: öbür ucun parçasının adı da görünür alanda ("SONRA · aşama N" halkası adsız kalmasın)
      if (d.telHapsiz) oburler.forEach(function (n) {
        var opt = n.pt; if (adBitti[opt.ad] || soluk(opt)) return;
        if (n.x >= g.x && n.x <= g.x + g.w && n.y >= g.y && n.y <= g.y + g.h) {
          adlar.push(adYerlestir(adIsi(opt, L.parca[opt.ad] || {}, opt.gorunus === "sigorta-kutusu" || opt.gorunus === "aku" ? "ic" : "dis"), {x: n.x, y: n.y}));
          adBitti[opt.ad] = 1;
        }
      });
    }
    (d.ekHalka || []).forEach(function (n) {   // yakından resminde öbür uç (adımın hedefi değil: BURAYA ve nabız yok)
      kutuKoy(n.x - 19, n.y - 19, 38, 38, "halka2", "");
      ust.push(kaynakHalka(n.x, n.y, n.sonra, n.sonra ? String(MG.sonra_halka || "SONRA · aşama {asama}").replace("{asama}", n.asama) : (MG.obur_uc_satir || "")));
    });
    // pini görünür alanda yarım kalan komşu ucun yazısı çizilmez (kenarda kesik pine ad bağlanmaz); bütün uç yazılarında en yakın pin kendi pini
    var pinTam = function (x) { return !GOR || icinde({x: x.n.x - x.r, y: x.n.y - x.r, w: 2 * x.r, h: 2 * x.r}, GOR, 0); };
    // m2 A3: hedef pinin komşusu (hedef parçada, hedef pine 120 birimden yakın): adı bölünmüş tahtada da çizilir (kenarda kalırsa çerçeve genişler);
    // halkasız uçlarda komşu pinlerin adı öbür adlardan önce yerleşir (yerini başka pinin adı almasın)
    var kmMi = function (x) { return uc && x.sahip === a.hedef.parca && hedefler.some(function (n) { return Math.hypot(n.x - x.n.x, n.y - x.n.y) < 120; }); };
    var hksiz = isler.filter(function (x) { return !x.vv && !x.hk; });
    isler.filter(function (x) { return !x.vv && x.hk; }).concat(hksiz.filter(kmMi), hksiz.filter(function (x) { return !kmMi(x); })).forEach(function (x) {
      var km = kmMi(x);
      if (String(x.s).length >= 3 && KUTU.some(function (q) { return q.tur === "ucyazi" && q.sahip === x.sahip && q.metin === x.s && noktaUzak(q, x.n) < 60; })) return;   // m2 A3: aynı adlı yan pin (ör. iki trimpot ucu) tek adla okunur; ikinci ad üst üste binmez
      if (!x.hk && !pinTam(x)) { if (km && GOR && ortus({x: x.n.x - x.r, y: x.n.y - x.r, w: 2 * x.r, h: 2 * x.r}, GOR) > 0) ISTEK.push({x: x.n.x - x.r - 2, y: x.n.y - x.r - 2, w: 2 * x.r + 4, h: 2 * x.r + 4}); return; }
      var ady = x.adaylar;
      if (km) {   // m2 A3: dar panelde komşu pinin adı dik de yazılabilir (pinin altına / üstüne doğru); yatay yer bulunursa o seçilir
        var aa = FS_UC * 0.78; ady = ady.slice();
        x.adaylar.forEach(function (c) { if (!c.rot && c.an === "middle") [-6, 6, -10, 10].forEach(function (dx, j) { ady.push({x: c.x + dx, y: c.y, an: c.an, fs: c.fs, ceza: (c.ceza || 0) + 1 + j * 0.1}); }); });   // m2 A3: biraz yana kayık (hedef halkasına değmesin; en yakın pin kuralı yine geçerli)
        [x.r + 30, x.r + 46].forEach(function (r, i) {   // m2 A3: telin kimlik hapının ötesinde (en yakın pin yine kendi pini olmalı)
          ady.push({x: x.n.x, y: x.n.y + r + aa, an: "middle", fs: FS_UC, ceza: 3 + i * 0.2});
          ady.push({x: x.n.x, y: x.n.y - r + 1, an: "middle", fs: FS_UC, ceza: 3.1 + i * 0.2});
        });
        [x.r + 3, x.r + 19, x.r + 27].forEach(function (r, i) {
          ady.push({x: x.n.x + aa / 2, y: x.n.y + r + 1, an: "end", rot: true, fs: FS_UC, ceza: 2 + i * 0.2});
          ady.push({x: x.n.x + aa / 2, y: x.n.y - r, an: "start", rot: true, fs: FS_UC, ceza: 2.1 + i * 0.2});
        });
      }
      yazilar.push(yerlestir(x.s, FS_UC, x.cls, ady, {tur: "ucyazi", tel: 0.3, sekil: 0.5, sahip: x.sahip, atla: !x.hk && !km, iste: km, pin: {n: x.n, sahip: x.sahip, s: x.s}}));
    });
    sirali.forEach(function (pt) { if (adBitti[pt.ad] || yaziYok(pt)) return; adlar.push(adYerlestir(Object.assign(adIsi(pt, L.parca[pt.ad] || {}, pt.gorunus === "sigorta-kutusu" || pt.gorunus === "aku" ? "ic" : "dis"), {tels: true}))); });
    if (uc) {   // etkin geçitler: numara ve ad (öbür ucun yeri tahtanın altındaki kutuda yazılı)
      Object.keys(gEtkin).forEach(function (kim) {
        var gc = b.gecitler.filter(function (x) { return x.kimlik === kim; })[0];
        if (gc) gc.yerler.forEach(function (y) { yazilar.push(gecitYazisi(y, gc.no + " · " + gc.gorunen.ad + (gc.sinif === "bilinmiyor" ? " · " + (MG.gecis_yok || "") : ""), gc.no + " · " + gc.gorunen.ad)); });
      });
    }
    (d.ok || []).forEach(function (x) {
      var o = x.n && x.n.o, gy = o && !o.bolgede ? gecitYeri(b, o.gecit) : null;
      if (gy && gy.x >= g.x - 30 && gy.x <= g.x + g.w + 30 && gy.y >= g.y - 30 && gy.y <= g.y + g.h + 30) return;   // geçit görünüyorsa ok gerekmez
      ust.push(L.ciz.tahtaOk(g, x.n, x.kisa && genis(x.metin, 14) > g.w - 24 ? x.kisa : x.metin));
    });
    (d.gecitOk || []).forEach(function (x) { ust.push(L.ciz.tahtaOk(g, x, x.metin)); });   // m2 A1: bölünmüş tahtada iki panelde de görünmeyen geçit
    h.push('<g class="th-yazilar">' + yazilar.join("") + adlar.join("") + "</g>");
    h.push(ust.join(""));
    if (d.oklar) h.push(d.oklar);
    h.push("</svg>");
    L.ciz._son = {gorunum: {x: g.x, y: g.y, w: g.w, h: g.h}, kutular: KUTU.slice(), tel: TELK.slice(), tels: TELS.slice(), adim: a ? a.no : 0, katYon: KATYON.slice()};
    return h.join("");
  }

  /* Öbür uç görünen alanın dışındaysa kenarda ok ve yazı (SVG birimi). Aynı yazı ikinci kez çizilmez. */
  L.ciz.tahtaOk = function (g, hedef, metin) {
    var cx = g.x + g.w / 2, cy = g.y + g.h / 2, dx = hedef.x - cx, dy = hedef.y - cy;
    if (hedef.x > g.x + 30 && hedef.x < g.x + g.w - 30 && hedef.y > g.y + 30 && hedef.y < g.y + g.h - 30) return "";
    if (CIZILDI["o|" + metin]) return "";
    CIZILDI["o|" + metin] = 1;
    var pay = 34, kx = (g.w / 2 - pay) / Math.abs(dx || 1e-6), ky = (g.h / 2 - pay) / Math.abs(dy || 1e-6), k = Math.min(kx, ky);
    var x = cx + dx * k, y = cy + dy * k, a = Math.atan2(dy, dx) * 180 / Math.PI;
    var w = genis(metin, 14), tx = Math.min(Math.max(x, g.x + w / 2 + 8), g.x + g.w - w / 2 - 8), ty = y + (dy > 0 ? -26 : 34);
    var ad = [0, 30, -30, 60, -60, 90, -90, 120, -120].map(function (k2, i) { return {x: tx, y: Math.min(Math.max(ty + k2, g.y + 20), g.y + g.h - 10), an: "middle", ceza: i}; });
    return '<g class="th-ok"><path d="M-16 -11 L14 0 L-16 11 Z" transform="translate(' + x.toFixed(1) + " " + y.toFixed(1) + ") rotate(" + a.toFixed(1) + ')"/>' +
      yerlestir(metin, 14, "th-ok-yazi", ad, {tur: "ok", gor: true}) + "</g>";
  };

  /* Küçük harita: bütün tuval, parçalar kutu, parlak tel, görünen alan çerçevesi. */
  L.ciz.tahtaMini = function (b, d) {
    var T = b.tuval, g = d.gorunum, a = d.adim, h = ['<svg class="th-mini-svg" viewBox="0 0 ' + T.w + " " + T.h + '" preserveAspectRatio="xMidYMid meet" aria-hidden="true">'];
    b.katlar.forEach(function (k) { h.push('<rect class="th-mini-plaka" x="' + k.x + '" y="' + k.y + '" width="' + (k.raf ? k.raf.x + k.raf.w - k.x : k.w) + '" height="' + k.h + '"/>'); });
    b.parcalar.forEach(function (pt) { h.push('<rect class="th-mini-parca" x="' + pt.x + '" y="' + pt.y + '" width="' + pt.w + '" height="' + pt.h + '"/>'); });
    if (a && a.tur === "uc") a.teller.forEach(function (tk) {
      var t = telBul(b, tk); if (t) t.yol.forEach(function (y) { if (y.noktalar) h.push('<path class="th-mini-tel" d="' + yolD(y.noktalar) + '"/>'); });
    });
    [].concat(g || []).forEach(function (x) { h.push('<rect class="th-mini-alan" x="' + Math.round(x.x) + '" y="' + Math.round(x.y) + '" width="' + Math.round(x.w) + '" height="' + Math.round(x.h) + '"/>'); });
    return h.join("") + "</svg>";
  };
  L.ciz.tahtaKutuCakisir = kutuCakisir;
})();
