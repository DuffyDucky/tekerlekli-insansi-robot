/* 99-acilis.js: açılış. Model okunur, depo yüklenir, tema / arama başlar, ilk rota çizilir.
   Başsız tarayıcı denetimi için: bitince <html data-hazir="1">, hata olursa data-hata="N". */
(function () {
  "use strict";
  var L = window.L;
  try {
    L.hazirla();
    L.tercih.yukle();
    L.depo.yukle();
    L.tema.baslat();
    L.ara.baslat();
    window.addEventListener("hashchange", L.goster);
    L.goster();
    document.documentElement.setAttribute("data-hazir", "1");
  } catch (e) {
    L.hataBildir(e);
    var kok = document.getElementById("uygulama");
    if (kok) kok.innerHTML = '<div class="sayfa"><div class="kart"><h2>Rehber açılamadı</h2><p>' + L.e(e && e.message) + "</p></div></div>";
  }
})();
