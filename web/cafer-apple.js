// Cafer Ailesi ortak Apple görünümü (06.12.2026, Cafer Bey seçti): bilgisayarda macOS, telefonda iOS görünümü.
// Üç ayar: Tasarım (Klasik | Apple), Renk (Turkuaz-Altın | Apple mavisi), Cam efekti (açık | kapalı).
// <head> içinde cafer-tema.js'ten sonra, cafer-apple.css ile birlikte yüklenir (ilk boyamadan önce).
// <html> üzerine yazar: data-tasarim="klasik|apple", data-renk="turkuaz|mavi", data-cam="acik|kapali".
// Cam yalnız Apple tasarımında ve kabuk destekliyorsa açılır: kabuk CaferApple.camDestek(true) der
// (bilgisayarda Windows 11 buzlu camı; Windows 10'da yok → düz zemin).
// Ayar ekranına satırlar: CaferAyar2.kur({ gorunum: CaferApple.satirlar().concat(...) }).
// Seçim localStorage'da: cafer_tasarim, cafer_renk, cafer_cam, cafer_palet.
// Palet (11.12.2026, Cafer Bey önizlemede seçti): iOS · macOS açık · macOS koyu · Material · Windows 11.
// Ayar ekranında Tasarım listesinin devamıdır; saklarken tasarim 'apple' kalır (pencere çerçevesi main.js'te aynı),
// renkler data-palet="..." ile cafer-apple.css'ten gelir, data-theme açık/koyu zorlanır, cam kapanır.
// Kimlikler ve renkler telefondaki CaferTasarim.kt / cafer-tasarim.js ile aynı.
(function () {
  var A = { tasarim: ['cafer_tasarim', 'klasik'], renk: ['cafer_renk', 'turkuaz'], cam: ['cafer_cam', 'acik'], palet: ['cafer_palet', 'yok'] };
  // [kimlik, ad, koyu mu, ayar listesindeki renk noktası]
  var PALETLER = [
    ['ios', 'iOS', false, 'linear-gradient(135deg,#f2f2f7 50%,#007aff 50%)'],
    ['macosacik', 'macOS (açık)', false, 'linear-gradient(135deg,#ececee 50%,#007aff 50%)'],
    ['macos', 'macOS (koyu)', true, 'linear-gradient(135deg,#2b2d3a 50%,#0a84ff 50%)'],
    ['material', 'Android Material', false, 'linear-gradient(135deg,#e1ebdd 50%,#3b6939 50%)'],
    ['windows', 'Windows 11', false, 'linear-gradient(135deg,#eaf0f8 50%,#005fb8 50%)']
  ];
  var destek = false;
  var zorlandi = false;
  var destekYokNotu = '';
  var dinleyiciler = [];

  function oku(k) {
    try { return localStorage.getItem(A[k][0]) || A[k][1]; } catch (e) { return A[k][1]; }
  }
  function paletBul() {
    if (oku('tasarim') !== 'apple') return null;
    var p = oku('palet');
    return PALETLER.filter(function (s) { return s[0] === p; })[0] || null;
  }
  function camAcik() { return destek && oku('tasarim') === 'apple' && !paletBul() && oku('cam') === 'acik'; }
  function uygula() {
    var r = document.documentElement, p = paletBul();
    r.setAttribute('data-tasarim', oku('tasarim'));
    r.setAttribute('data-renk', oku('renk'));
    r.setAttribute('data-cam', camAcik() ? 'acik' : 'kapali');
    if (p) { r.setAttribute('data-palet', p[0]); r.setAttribute('data-theme', p[2] ? 'dark' : 'light'); }
    else {
      r.removeAttribute('data-palet');
      // paletten çıkınca zorlanan açık/koyu yerine kullanıcının teması geri gelsin (CaferTema dinleyicisi palet yokken uygula'yı çağırmaz)
      if (zorlandi && window.CaferTema) { zorlandi = false; CaferTema.sec(CaferTema.oku()); }
    }
    if (p) zorlandi = true;
  }
  // Ayar listesinin tek değeri: klasik | apple | palet kimliği
  function gorunen() { var p = paletBul(); return p ? p[0] : oku('tasarim'); }
  function gorunenSec(v) {
    var p = PALETLER.some(function (s) { return s[0] === v; });
    try { localStorage.setItem(A.palet[0], p ? v : 'yok'); } catch (e) {}
    sec('tasarim', p ? 'apple' : v);
    dinleyiciler.forEach(function (f) { try { f('palet', p ? v : 'yok'); } catch (e) {} });
  }
  function sec(k, v) {
    try { localStorage.setItem(A[k][0], v); } catch (e) {}
    uygula();
    dinleyiciler.forEach(function (f) { try { f(k, v); } catch (e) {} });
  }
  // Tema değişince CaferTema data-theme'i yeniden yazar; palet seçiliyse hemen ardından yeniden zorla
  if (window.CaferTema && CaferTema.degisince) CaferTema.degisince(function () { if (paletBul()) uygula(); });
  uygula();

  window.CaferApple = {
    palet: function () { var p = paletBul(); return p ? p[0] : ''; },
    oku: oku,
    sec: sec,
    camAcik: camAcik,
    degisince: function (f) { dinleyiciler.push(f); },
    // yokNotu: cam şu an yoksa satırda görünecek yazı (ör. 'Program yeniden açılınca çalışır'); boşsa cihazda yok denir
    camDestek: function (v, yokNotu) { destek = !!v; destekYokNotu = yokNotu || ''; uygula(); },
    // CaferAyar2 satırları (Görünüm bölümü, Tema'nın altına)
    // s.appleYok (Depolama, 11.12.2026): programda Apple görünümü yok; listede Klasik + 5 palet, yalnız Tasarım satırı.
    // Öbür programda Apple seçilirse bu programda Klasik görünür (data-tasarim="apple"'ın burada CSS'i yok).
    satirlar: function (s) {
      var yok = !!(s && s.appleYok);
      var tas = { ad: 'Tasarım', simge: '⌘', renk: '#1c1c1e',
        secenek: { al: function () { var v = gorunen(); return yok && v === 'apple' ? 'klasik' : v; }, yaz: gorunenSec,
          liste: [['klasik', 'Klasik', 'linear-gradient(135deg,#26282b 50%,#0f9d8a 50%)']].concat(yok ? [] : [['apple', 'Apple', 'linear-gradient(135deg,#f5f5f7 50%,#0E7C86 50%)']], PALETLER.map(function (p) { return [p[0], p[1], p[3]]; })) },
        dip: yok ? 'iOS, macOS, Material ve Windows 11 kendi renkleriyle gelir; seçiliyken Tema etkisizdir.'
          : 'Apple: bilgisayarda Mac, telefonda iPhone görünümü. iOS, macOS, Material ve Windows 11 kendi renkleriyle gelir; seçiliyken Tema, Renk ve Cam etkisizdir.' };
      if (yok) return [tas];
      return [
        tas,
        { ad: 'Renk', simge: '●', renk: '#C9A24B',
          secenek: { al: function () { return oku('renk'); }, yaz: function (v) { sec('renk', v); },
            liste: [['turkuaz', 'Turkuaz-Altın', 'linear-gradient(135deg,#14A3A8 50%,#C9A24B 50%)'], ['mavi', 'Apple mavisi', '#007AFF']] },
          dip: 'Apple tasarımında kullanılır.' },
        { ad: 'Cam efekti', simge: '◐', renk: '#5AC8FA',
          alt: function () {
            if (oku('tasarim') !== 'apple') return 'Apple tasarımında çalışır';
            if (paletBul()) return 'Bu tasarımda kapalı';
            return destek ? 'Menü ve çubuklar buzlu cam gibi' : (destekYokNotu || 'Bu cihazda yok (Windows 11 gerekir)');
          },
          anahtar: { al: function () { return oku('cam') === 'acik'; }, yaz: function (v) { sec('cam', v ? 'acik' : 'kapali'); } } }
      ];
    }
  };
})();
