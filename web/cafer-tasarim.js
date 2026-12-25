// Cafer Ailesi ek tasarımları, web eşi: Aile teması · iOS · macOS · Material · Windows (13.12.2026 kuralı: her uygulamada aynı 5 seçenek).
// Kotlin eşi: CaferTasarim.kt (kimlikler ve renkler oradan; ikisi birlikte değişir).
// <head> içinde cafer-tema.js'den hemen sonra yüklenir (ilk boyamadan önce).
// Seçim localStorage 'cafer_tasarim' anahtarında: aile | ios | macosoto | material | windows (eski: macos | macosacik). Her uygulama kendi seçimini hatırlar.
// 'aile' iken hiçbir şey değişmez: ailenin 7 teması (CaferTema) geçerlidir.
// Tasarım seçiliyken <html data-tasarim="..."> konur ve data-theme açık tasarımda 'light', koyu tasarımda 'dark' olur
// (koyu mu sorusu ve durum renkleri eskisi gibi data-theme'den okunur). Renkleri uygulamanın stil dosyasındaki
// :root[data-tasarim="..."] blokları verir; bu dosya renk taşımaz.
// 26.12.2026 macOS Tahoe: sayfa <html data-tahoe-var> yazıyorsa macOS = Tahoe'dur ve varsayılandır (cafer-tahoe-tel.css, tahoe-tel.css).
// Tahoe açıkken <html data-tahoe> konur, data-theme kullanıcının kendi teması olarak kalır (Papirüs, Açık gri, Turkuaz da çalışır).
// Seçimi cafer-apple.js ile aynı anahtardadır (cafer_tahoe: acik | kapali); başka tasarım seçilince kapanır, macOS seçilince döner.
(function () {
  var ANAHTAR = 'cafer_tasarim', TAHOE = 'cafer_tahoe', kok = document.documentElement, T = window.CaferTema;
  var LISTE = [
    ['aile', 'Aile teması', false, 'linear-gradient(135deg,#26282b 50%,#0f9d8a 50%)'],
    ['ios', 'iOS', false, 'linear-gradient(135deg,#f2f2f7 50%,#007aff 50%)'],
    ['macosoto', 'macOS', null, 'linear-gradient(135deg,#ececee 50%,#2b2d3a 50%)'],
    ['material', 'Material', false, 'linear-gradient(135deg,#e1ebdd 50%,#3b6939 50%)'],
    ['windows', 'Windows', false, 'linear-gradient(135deg,#eaf0f8 50%,#005fb8 50%)']
  ];
  var tahoeVar = kok.hasAttribute('data-tahoe-var');
  function al(a) { try { return localStorage.getItem(a); } catch (e) { return null; } }
  function koy(a, v) { try { localStorage.setItem(a, v); } catch (e) {} }
  function bul(id) { return LISTE.filter(function (s) { return s[0] === id; })[0]; }
  function tahoe() { return tahoeVar && al(TAHOE) !== 'kapali'; }
  function oku() {
    if (tahoe()) return 'macosoto';
    var v = al(ANAHTAR);
    if (v === 'macos' || v === 'macosacik') return 'macosoto';
    return bul(v) ? v : 'aile';
  }
  // Seçili tasarımı <html>'e yazar. CaferTema her tema değişiminde data-theme'i yeniden çözer; ilk dinleyici olarak hemen ardından çalışır,
  // bu yüzden o anki data-theme ailenin çözülmüş temasıdır (macOS'un açık/koyu kararı buradan).
  function zorla() {
    var s = bul(oku()), t = tahoe();
    if (t) kok.setAttribute('data-tahoe', ''); else kok.removeAttribute('data-tahoe');
    if (s[0] === 'aile') { kok.removeAttribute('data-tasarim'); return; }
    var koyu = s[2], id = s[0];
    if (id === 'macosoto') {
      koyu = /^(dark|turkuaz)$/.test(kok.getAttribute('data-theme') || '');
      id = koyu ? 'macos' : 'macosacik';
    }
    kok.setAttribute('data-tasarim', id);
    if (!t) kok.setAttribute('data-theme', koyu ? 'dark' : 'light');
  }
  function sec(id) {
    if (!bul(id)) id = id === 'macos' || id === 'macosacik' ? 'macosoto' : 'aile';
    koy(ANAHTAR, id);
    if (tahoeVar) koy(TAHOE, id === 'macosoto' ? 'acik' : 'kapali');
    // Aile temasını yeniden çözdürür ve dinleyicileri (durum çubuğu rengi vb.) uyarır; ilk dinleyici zorla()'dır.
    if (T) T.sec(T.oku()); else zorla();
  }
  if (T) T.degisince(zorla);
  zorla();

  window.CaferTasarim = {
    oku: oku,
    sec: sec,
    secili: oku,
    tahoe: tahoe,
    etkin: function () { return oku() !== 'aile'; },
    // Durum çubuğu için: Tahoe zemininin üst rengi (#rrggbb); Tahoe kapalıysa ''
    ustRenk: function () { return tahoe() ? getComputedStyle(kok).getPropertyValue('--z1').trim() : ''; },
    // Ortak ayar ekranının (cafer-ayar2.js) "secenek.liste" biçimi: [kimlik, ad, renk noktası]
    secenekler: function () { return LISTE.map(function (s) { return [s[0], s[1], s[3]]; }); }
  };
})();
