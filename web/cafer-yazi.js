// Cafer Ailesi ortak yazı boyutu (04.11.2026): Küçük %90 · Normal %100 · Büyük %115 · Çok büyük %130.
// Her uygulamada aynı dosya; cafer-tema.js'den hemen sonra yüklenir. Telefonun yazı boyutu ayrıca üstüne biner.
// Seçim localStorage 'cafer_yazi' anahtarında: 0..3. Uygulama kendi kök yazı boyutunu oran() ile çarpar,
// değişimi degisince(f) ile dinler. Eski ayar bir kez gecir(eskiOran) ile en yakın basamağa taşınır.
(function () {
  var ANAHTAR = 'cafer_yazi';
  var ADLAR = ['Küçük', 'Normal', 'Büyük', 'Çok büyük'];
  var ORANLAR = [0.9, 1, 1.15, 1.3];
  var dinleyiciler = [];

  function ham() {
    try { return localStorage.getItem(ANAHTAR); } catch (e) { return null; }
  }
  function secim() {
    var n = parseInt(ham(), 10);
    return n >= 0 && n < ORANLAR.length ? n : 1;
  }
  function yaz(i) {
    try { localStorage.setItem(ANAHTAR, String(i)); } catch (e) {}
  }
  function sec(i) {
    yaz(i);
    dinleyiciler.forEach(function (f) { try { f(ORANLAR[i]); } catch (e) {} });
  }

  window.CaferYazi = {
    ADLAR: ADLAR,
    ORANLAR: ORANLAR,
    secim: secim,
    oran: function () { return ORANLAR[secim()]; },
    sec: sec,
    degisince: function (f) { dinleyiciler.push(f); },
    // Yalnız daha önce seçim yapılmamışsa: eski orana en yakın basamak
    gecir: function (eski) {
      var o = +eski;
      if (ham() !== null || !(o > 0)) return;
      var en = 1;
      ORANLAR.forEach(function (r, i) { if (Math.abs(r - o) < Math.abs(ORANLAR[en] - o)) en = i; });
      yaz(en);
    },
    // Bir kapsayıcıya 4 düğmeli seçim çizer; görünüm cafer-tema.js gibi uygulamanın .aktif stilinden gelir
    secimCiz: function (kap, sinif) {
      kap.innerHTML = '';
      ADLAR.forEach(function (ad, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = ad;
        if (sinif) b.className = sinif;
        b.addEventListener('click', function () { sec(i); isaretle(); });
        kap.appendChild(b);
      });
      function isaretle() {
        var s = secim();
        Array.prototype.forEach.call(kap.children, function (b, i) { b.classList.toggle('aktif', i === s); });
      }
      isaretle();
    }
  };
})();
