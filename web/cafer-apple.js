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
  // Kullanıcının Tema seçimi koyu mu (palet data-theme'i zorlamadan önceki çözülmüş değer); 'macosoto' buna göre açık/koyu olur
  var temaKoyu = /^(dark|turkuaz)$/.test(document.documentElement.getAttribute('data-theme') || '');
  // macOS Tahoe (25.12.2026): sayfa <html data-tahoe-var> yazıyorsa varsayılan tasarımdır (cafer-tahoe.css).
  // Seçimi ve kendi renk/cam ayarı ayrı anahtarlardadır: ortak görünüm dosyası (gorunum.json) değişmez, Tahoe'ya henüz
  // geçmemiş programlar etkilenmez. Kullanıcı başka bir tasarım seçerse (burada ya da öbür programda) Tahoe kapanır.
  var tahoeVar = document.documentElement.hasAttribute('data-tahoe-var');
  var T = { acik: ['cafer_tahoe', 'acik'], renk: ['cafer_tahoe_renk', 'mavi'], cam: ['cafer_tahoe_cam', 'acik'] };
  function tOku(k) { try { return localStorage.getItem(T[k][0]) || T[k][1]; } catch (e) { return T[k][1]; } }
  function tYaz(k, v) { try { localStorage.setItem(T[k][0], v); } catch (e) {} }
  // Bu programda Tahoe'nun ilk açıldığı an: ortak dosyadaki daha eski tasarım seçimi Tahoe'yu kapatmaz
  var tIlk = 0;
  if (tahoeVar) try { tIlk = Number(localStorage.getItem('cafer_tahoe_ilk')) || Date.now(); localStorage.setItem('cafer_tahoe_ilk', tIlk); } catch (e) {}
  function tahoe() { return tahoeVar && tOku('acik') === 'acik'; }
  // Ekranda geçerli olan değer (Tahoe açıkken onunki)
  function etkin(k) { return !tahoe() ? oku(k) : k === 'tasarim' ? 'apple' : k === 'palet' ? 'yok' : tOku(k); }
  function etkinSec(k, v) {
    if (!tahoe()) return sec(k, v);
    tYaz(k, v); uygula();
    dinleyiciler.forEach(function (f) { try { f(k, v); } catch (e) {} });
  }
  function paletBul() {
    if (tahoe()) return null;
    if (oku('tasarim') !== 'apple') return null;
    var p = oku('palet');
    // 13.12.2026: 5'li listedeki tek "macOS" = 'macosoto': açık/koyu Tema'dan gelir
    if (p === 'macosoto') p = temaKoyu ? 'macos' : 'macosacik';
    return PALETLER.filter(function (s) { return s[0] === p; })[0] || null;
  }
  function camAcik() { return destek && etkin('tasarim') === 'apple' && !paletBul() && etkin('cam') === 'acik'; }
  function uygula() {
    var r = document.documentElement, p = paletBul();
    r.setAttribute('data-tasarim', etkin('tasarim'));
    r.setAttribute('data-renk', etkin('renk'));
    if (tahoe()) r.setAttribute('data-tahoe', 'acik'); else r.removeAttribute('data-tahoe');
    r.setAttribute('data-cam', camAcik() ? 'acik' : 'kapali');
    if (p) { r.setAttribute('data-palet', p[0]); r.setAttribute('data-theme', p[2] ? 'dark' : 'light'); }
    else {
      r.removeAttribute('data-palet');
      // paletten çıkınca zorlanan açık/koyu yerine kullanıcının teması geri gelsin (CaferTema dinleyicisi palet yokken uygula'yı çağırmaz)
      if (zorlandi && window.CaferTema) { zorlandi = false; CaferTema.sec(CaferTema.oku()); }
    }
    if (p) zorlandi = true;
  }
  // 13.12.2026 (Cafer Bey kuralı): her uygulamada aynı 5 seçenek — Aile teması · iOS · macOS · Material · Windows.
  // Telefonda iOS = Apple görünümü (uygulamanın kendi iOS CSS'i), macOS = palet; bilgisayarda macOS = Apple, iOS = palet.
  // kip: 'pc' (Apple = macOS) | 'tel' (Apple = iOS) | 'yok' (uygulamada Apple CSS'i yok: iOS ve macOS ikisi de palet)
  var kip = 'pc';
  function gorunen() {
    if (tahoe()) return 'macos';
    if (oku('tasarim') !== 'apple') return 'klasik';
    var p = oku('palet');
    if (p === 'macos' || p === 'macosacik' || p === 'macosoto') return 'macos';
    if (p === 'ios' || p === 'material' || p === 'windows') return p;
    return kip === 'tel' ? 'ios' : kip === 'yok' ? 'klasik' : 'macos';
  }
  function gorunenSec(v) {
    var palet = 'yok';
    if (v === 'material' || v === 'windows') palet = v;
    else if (v === 'ios') palet = kip === 'tel' ? 'yok' : 'ios';
    else if (v === 'macos') palet = kip === 'pc' ? 'yok' : 'macosoto';
    try { localStorage.setItem(A.palet[0], palet); } catch (e) {}
    sec('tasarim', v === 'klasik' ? 'klasik' : 'apple');
    dinleyiciler.forEach(function (f) { try { f('palet', palet); } catch (e) {} });
  }
  // zaman: seçim ortak görünüm dosyasından geldiyse dosyanın zamanı (cafer-ortak-gorunum.js)
  function sec(k, v, zaman) {
    try { localStorage.setItem(A[k][0], v); } catch (e) {}
    if (tahoeVar && !(zaman <= tIlk) && (k === 'tasarim' || k === 'palet')) tYaz('acik', oku('tasarim') === 'apple' && (kip === 'tel' ? /^macos/ : /^(yok|macos|macosacik|macosoto)$/).test(oku('palet')) ? 'acik' : 'kapali');
    uygula();
    dinleyiciler.forEach(function (f) { try { f(k, v); } catch (e) {} });
  }
  // Tema değişince CaferTema data-theme'i yeniden yazar; palet seçiliyse hemen ardından yeniden zorla
  if (window.CaferTema && CaferTema.degisince) CaferTema.degisince(function (t, r) { temaKoyu = r === 'dark' || r === 'turkuaz'; if (paletBul()) uygula(); });
  uygula();

  window.CaferApple = {
    palet: function () { var p = paletBul(); return p ? p[0] : ''; },
    oku: oku,
    sec: sec,
    tahoe: tahoe,
    etkin: etkin,
    etkinSec: etkinSec,
    // Ayar yedeği: Tahoe'nun kendi üç değeri
    tahoeAl: function () { return { acik: tOku('acik'), renk: tOku('renk'), cam: tOku('cam') }; },
    tahoeKoy: function (o) { ['acik', 'renk', 'cam'].forEach(function (k) { if (o && o[k]) tYaz(k, o[k]); }); uygula(); dinleyiciler.forEach(function (f) { try { f('tasarim', etkin('tasarim')); } catch (e) {} }); },
    camAcik: camAcik,
    degisince: function (f) { dinleyiciler.push(f); },
    // yokNotu: cam şu an yoksa satırda görünecek yazı (ör. 'Program yeniden açılınca çalışır'); boşsa cihazda yok denir
    camDestek: function (v, yokNotu) { destek = !!v; destekYokNotu = yokNotu || ''; uygula(); },
    // CaferAyar2 satırları (Görünüm bölümü, Tema'nın altına)
    // s.appleYok (Depolama, 11.12.2026): programda Apple görünümü yok; listede Klasik + 5 palet, yalnız Tasarım satırı.
    // Öbür programda Apple seçilirse bu programda Klasik görünür (data-tasarim="apple"'ın burada CSS'i yok).
    // s.telefon (13.12.2026): telefon uygulaması; Apple görünümü listede "iOS" adıyla durur
    satirlar: function (s) {
      var yok = !!(s && s.appleYok);
      kip = yok ? 'yok' : (s && s.telefon) ? 'tel' : 'pc';
      var apl = kip === 'tel' ? 'iOS' : 'macOS';
      var tas = { ad: 'Tasarım', simge: '⌘', renk: '#1c1c1e',
        secenek: { al: gorunen, yaz: gorunenSec,
          liste: [['klasik', 'Aile teması', 'linear-gradient(135deg,#26282b 50%,#0f9d8a 50%)'],
            ['ios', 'iOS', kip === 'tel' ? 'linear-gradient(135deg,#f2f2f7 50%,#0E7C86 50%)' : PALETLER[0][3]],
            ['macos', 'macOS', kip === 'pc' ? 'linear-gradient(135deg,#f5f5f7 50%,#0E7C86 50%)' : 'linear-gradient(135deg,#ececee 50%,#2b2d3a 50%)'],
            ['material', 'Material', PALETLER[3][3]], ['windows', 'Windows', PALETLER[4][3]]] },
        dip: 'Bütün Cafer uygulamalarında aynı 5 seçenek. ' + (yok ? 'iOS ve macOS' : kip === 'tel' ? 'macOS' : 'iOS') +
          ', Material ve Windows kendi renkleriyle gelir; macOS\'ta açık/koyu Tema\'dan seçilir.' };
      if (yok) return [tas];
      return [
        tas,
        { ad: 'Renk', simge: '●', renk: '#C9A24B',
          secenek: { al: function () { return etkin('renk'); }, yaz: function (v) { etkinSec('renk', v); },
            liste: [['turkuaz', 'Turkuaz-Altın', 'linear-gradient(135deg,#14A3A8 50%,#C9A24B 50%)'], ['mavi', 'Apple mavisi', '#007AFF']] },
          dip: apl + ' tasarımında kullanılır.' },
        { ad: 'Cam efekti', simge: '◐', renk: '#5AC8FA',
          alt: function () {
            if (etkin('tasarim') !== 'apple') return apl + ' tasarımında çalışır';
            if (paletBul()) return 'Bu tasarımda kapalı';
            return destek ? 'Menü ve çubuklar buzlu cam gibi' : (destekYokNotu || 'Bu cihazda yok (Windows 11 gerekir)');
          },
          anahtar: { al: function () { return etkin('cam') === 'acik'; }, yaz: function (v) { etkinSec('cam', v ? 'acik' : 'kapali'); } } }
      ];
    }
  };
})();
