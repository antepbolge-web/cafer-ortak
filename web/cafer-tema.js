// Cafer Ailesi ortak tema (31.10.2026; Papirüs 04.11.2026; 7 tema 02.12.2026): Otomatik · Açık · Beyaz · Açık gri · Koyu · Turkuaz-Altın · Papirüs.
// Her uygulamada aynı dosya; <head> içinde stil dosyasından sonra yüklenir (ilk boyamadan önce).
// <html data-theme> her zaman çözülmüş değeri taşır: light | beyaz | acikgri | dark | turkuaz | papirus. CSS
// :root (açık) ve :root[data-theme=...] bloklarını yazar. Beyaz, Açık gri ve Papirüs açık temalardır: koyu mu sorusu r === 'dark' || r === 'turkuaz' ile sorulur.
// Seçim localStorage 'cafer_tema' anahtarında: oto | acik | beyaz | acikgri | koyu | turkuaz | papirus.
(function () {
  var ANAHTAR = 'cafer_tema';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var dinleyiciler = [];
  // Telefonda WebView sistem gece modunu her zaman bildirmez; Java bildirirse (sistem()) o kullanılır.
  var sistemKoyu = null;

  function oku() {
    try { return localStorage.getItem(ANAHTAR) || 'oto'; } catch (e) { return 'oto'; }
  }
  function coz(t) {
    if (t === 'acik') return 'light';
    if (t === 'beyaz') return 'beyaz';
    if (t === 'acikgri') return 'acikgri';
    if (t === 'koyu') return 'dark';
    if (t === 'turkuaz') return 'turkuaz';
    if (t === 'papirus') return 'papirus';
    var k = sistemKoyu !== null ? sistemKoyu : !!(mq && mq.matches);
    return k ? 'dark' : 'light';
  }
  function uygula(t) {
    var r = coz(t);
    document.documentElement.setAttribute('data-theme', r);
    dinleyiciler.forEach(function (f) { try { f(t, r); } catch (e) {} });
  }
  function sec(t) {
    try { localStorage.setItem(ANAHTAR, t); } catch (e) {}
    uygula(t);
  }
  if (mq) {
    var degisti = function () { if (oku() === 'oto') uygula('oto'); };
    if (mq.addEventListener) mq.addEventListener('change', function () { sistemKoyu = null; degisti(); }); else mq.addListener(degisti);
  }
  uygula(oku());

  window.CaferTema = {
    SECENEKLER: [['oto', 'Otomatik'], ['acik', 'Açık'], ['beyaz', 'Beyaz'], ['acikgri', 'Açık gri'], ['koyu', 'Koyu'], ['turkuaz', 'Turkuaz-Altın'], ['papirus', 'Papirüs']],
    oku: oku,
    sec: sec,
    degisince: function (f) { dinleyiciler.push(f); },
    // Telefon kabuğu sistem gece modunu bildirir (ör. Java onConfigurationChanged → __sistemTema)
    sistem: function (koyu) { sistemKoyu = !!koyu; if (oku() === 'oto') uygula('oto'); },
    // Bir kapsayıcıya 7 düğmeli seçim çizer; düğmelerin sınıfı uygulamanın kendi stiline bırakılır.
    secimCiz: function (kap, sinif) {
      kap.innerHTML = '';
      this.SECENEKLER.forEach(function (s) {
        var b = document.createElement('button');
        b.type = 'button';
        b.textContent = s[1];
        b.dataset.tema = s[0];
        if (sinif) b.className = sinif;
        b.addEventListener('click', function () { sec(s[0]); isaretle(); });
        kap.appendChild(b);
      });
      function isaretle() {
        var t = oku();
        Array.prototype.forEach.call(kap.children, function (b) { b.classList.toggle('aktif', b.dataset.tema === t); });
      }
      isaretle();
      dinleyiciler.push(isaretle);
    }
  };
})();
