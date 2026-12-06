// Cafer Ailesi ortak Apple görünümü (06.12.2026, Cafer Bey seçti): bilgisayarda macOS, telefonda iOS görünümü.
// Üç ayar: Tasarım (Klasik | Apple), Renk (Turkuaz-Altın | Apple mavisi), Cam efekti (açık | kapalı).
// <head> içinde cafer-tema.js'ten sonra, cafer-apple.css ile birlikte yüklenir (ilk boyamadan önce).
// <html> üzerine yazar: data-tasarim="klasik|apple", data-renk="turkuaz|mavi", data-cam="acik|kapali".
// Cam yalnız Apple tasarımında ve kabuk destekliyorsa açılır: kabuk CaferApple.camDestek(true) der
// (bilgisayarda Windows 11 buzlu camı; Windows 10'da yok → düz zemin).
// Ayar ekranına satırlar: CaferAyar2.kur({ gorunum: CaferApple.satirlar().concat(...) }).
// Seçim localStorage'da: cafer_tasarim, cafer_renk, cafer_cam.
(function () {
  var A = { tasarim: ['cafer_tasarim', 'klasik'], renk: ['cafer_renk', 'turkuaz'], cam: ['cafer_cam', 'acik'] };
  var destek = false;
  var destekYokNotu = '';
  var dinleyiciler = [];

  function oku(k) {
    try { return localStorage.getItem(A[k][0]) || A[k][1]; } catch (e) { return A[k][1]; }
  }
  function camAcik() { return destek && oku('tasarim') === 'apple' && oku('cam') === 'acik'; }
  function uygula() {
    var r = document.documentElement;
    r.setAttribute('data-tasarim', oku('tasarim'));
    r.setAttribute('data-renk', oku('renk'));
    r.setAttribute('data-cam', camAcik() ? 'acik' : 'kapali');
  }
  function sec(k, v) {
    try { localStorage.setItem(A[k][0], v); } catch (e) {}
    uygula();
    dinleyiciler.forEach(function (f) { try { f(k, v); } catch (e) {} });
  }
  uygula();

  window.CaferApple = {
    oku: oku,
    sec: sec,
    camAcik: camAcik,
    degisince: function (f) { dinleyiciler.push(f); },
    // yokNotu: cam şu an yoksa satırda görünecek yazı (ör. 'Program yeniden açılınca çalışır'); boşsa cihazda yok denir
    camDestek: function (v, yokNotu) { destek = !!v; destekYokNotu = yokNotu || ''; uygula(); },
    // CaferAyar2 satırları (Görünüm bölümü, Tema'nın altına)
    satirlar: function () {
      return [
        { ad: 'Tasarım', simge: '⌘', renk: '#1c1c1e',
          secenek: { al: function () { return oku('tasarim'); }, yaz: function (v) { sec('tasarim', v); },
            liste: [['klasik', 'Klasik'], ['apple', 'Apple']] },
          dip: 'Apple: bilgisayarda Mac, telefonda iPhone görünümü.' },
        { ad: 'Renk', simge: '●', renk: '#C9A24B',
          secenek: { al: function () { return oku('renk'); }, yaz: function (v) { sec('renk', v); },
            liste: [['turkuaz', 'Turkuaz-Altın', 'linear-gradient(135deg,#14A3A8 50%,#C9A24B 50%)'], ['mavi', 'Apple mavisi', '#007AFF']] },
          dip: 'Apple tasarımında kullanılır.' },
        { ad: 'Cam efekti', simge: '◐', renk: '#5AC8FA',
          alt: function () {
            if (oku('tasarim') !== 'apple') return 'Apple tasarımında çalışır';
            return destek ? 'Menü ve çubuklar buzlu cam gibi' : (destekYokNotu || 'Bu cihazda yok (Windows 11 gerekir)');
          },
          anahtar: { al: function () { return oku('cam') === 'acik'; }, yaz: function (v) { sec('cam', v ? 'acik' : 'kapali'); } } }
      ];
    }
  };
})();
