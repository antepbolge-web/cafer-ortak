// Cafer Ailesi ortak yazı boyutu (04.11.2026; Çok küçük %75 09.12.2026): Çok küçük %75 · Küçük %90 · Normal %100 · Büyük %115 · Çok büyük %130.
// Her uygulamada aynı dosya; cafer-tema.js'den hemen sonra yüklenir. Telefonun yazı boyutu ayrıca üstüne biner.
// Seçim localStorage 'cafer_yazi2' anahtarında: 0..4. Eski 'cafer_yazi' (0..3, Çok küçük yokken) ilk okumada +1 ile taşınır.
// Uygulama kendi kök yazı boyutunu oran() ile çarpar, değişimi degisince(f) ile dinler.
// Eski ayar bir kez gecir(eskiOran) ile en yakın basamağa taşınır.
(function () {
  var ANAHTAR = 'cafer_yazi2', ESKI = 'cafer_yazi';
  var ADLAR = ['Çok küçük', 'Küçük', 'Normal', 'Büyük', 'Çok büyük'];
  var ORANLAR = [0.75, 0.9, 1, 1.15, 1.3];
  var NORMAL = 2;
  var dinleyiciler = [];

  function ham() {
    try {
      var v = localStorage.getItem(ANAHTAR);
      if (v !== null) return v;
      var e = parseInt(localStorage.getItem(ESKI), 10);
      if (!(e >= 0 && e <= 3)) return null;
      v = String(e + 1);
      localStorage.setItem(ANAHTAR, v);
      return v;
    } catch (e) { return null; }
  }
  function secim() {
    var n = parseInt(ham(), 10);
    return n >= 0 && n < ORANLAR.length ? n : NORMAL;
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
      var en = NORMAL;
      ORANLAR.forEach(function (r, i) { if (Math.abs(r - o) < Math.abs(ORANLAR[en] - o)) en = i; });
      yaz(en);
    },
    // Bir kapsayıcıya 5 düğmeli seçim çizer; görünüm cafer-tema.js gibi uygulamanın .aktif stilinden gelir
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
