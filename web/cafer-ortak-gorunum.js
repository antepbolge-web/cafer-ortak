// Cafer Ailesi ortak görünüm (09.12.2026): Galeri ↔ Dosyalar aynı görünür.
// Bu dosya iki uygulamada AYNIDIR (galeri-exe ve dosya-yoneticisi); birinde değişirse öbürüne kopyala.
// Tema, Tasarım/Renk/Cam (cafer-apple.js), yazı boyutu (px), ekran ölçeği ve vurgu rengi
// G:\Drive'ım\Cafer Ailesi\gorunum.json dosyasında tutulur (Drive yoksa %APPDATA%\Cafer Ailesi; cafer-aile.js: aile-gorunum-oku/yaz).
// Ev ve işyeri aynı dosyayı görür; öbür bilgisayardaki aynı programın yazdığı da uygulanır (baskaPc).
// Bir uygulamada değişince dosyaya yazılır; öbürü penceresi öne gelince (focus) ya da açılışta okuyup uygular.
// Kullanım: CaferOrtakGorunum.kur({ yazan: 'galeri', al: () => ({ yazi, olcek, vurgu }), uygula: (o) => {...}, vurgular: [hex...], kopru: window.api })
// kopru (11.12.2026): aileGorunumOku/aileGorunumYaz taşıyan köprü; verilmezse window.api (Dosyalar, Galeri). Bul araNative, PDF Araç pdfNative, Depolama cdaNative.
// Köprüde bu iki işlev yoksa (telefon) hiçbir şey yapmaz. Ana süreç tarafı: cafer-aile.js (Dosyalar, Galeri) ya da cafer-gorunum-dosya.js (öbürleri); dosya ve biçim aynı.
//           uygulamanın kendi ayarı (yazı/ölçek/vurgu) değişince CaferOrtakGorunum.degisti()
(function () {
  // ilkOkuma (11.12.2026): açılışta dosya okunmadan önce yazılırsa öbür programın seçimi eziliyordu (Dosyalar açılışta kendi ayarını yazıyordu)
  var o = null, son = 0, uyguluyor = false, ilkOkuma = true;
  function K() { return (o && o.kopru) || window.api || {}; }
  function topla() {
    var a = o.al() || {};
    var g = { yazi: a.yazi, olcek: a.olcek, vurgu: a.vurgu };
    if (window.CaferTema) g.tema = CaferTema.oku();
    if (window.CaferApple) { g.tasarim = CaferApple.oku('tasarim'); g.renk = CaferApple.oku('renk'); g.cam = CaferApple.oku('cam'); g.palet = CaferApple.oku('palet'); }
    // 12.12.2026 (PDF Araç 1.10.0): cafer-apple.js yerine telefondaki cafer-tasarim.js kullanan program. Kimlikler palet ile aynı
    // (ios, macosacik, macos, material, windows); 'aile' = palet 'yok'. Tasarım/renk/cam gönderilmez, dosyadakiler korunur.
    else if (window.CaferTasarim) g.palet = CaferTasarim.etkin() ? CaferTasarim.oku() : 'yok';
    return g;
  }
  // Vurgu rengi iki uygulamada farklı listeden: gelen renge en yakın kendi rengi seçilir
  function yakin(hex) {
    var l = o.vurgular || [];
    if (!/^#[0-9a-f]{6}$/i.test(hex || '') || !l.length) return hex;
    var rgb = function (h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); };
    var a = rgb(hex), en = l[0], d = 1e9;
    l.forEach(function (c) { var b = rgb(c), x = (a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]); if (x < d) { d = x; en = c; } });
    return en;
  }
  function yaz() {
    if (!o || uyguluyor || ilkOkuma || !K().aileGorunumYaz) return;
    var g = topla();
    son = Date.now();
    K().aileGorunumYaz(g, o.yazan);
  }
  async function oku() {
    if (!o || !K().aileGorunumOku) return;
    var j = await K().aileGorunumOku();
    if (!j || !j.zaman || j.zaman <= son || (j.yazan === o.yazan && !j.baskaPc)) { if (j && j.zaman > son) son = j.zaman; return; }
    son = j.zaman;
    var simdi = topla();
    uyguluyor = true;
    try {
      if (window.CaferTema && j.tema && j.tema !== simdi.tema) CaferTema.sec(j.tema);
      if (window.CaferApple) ['palet', 'tasarim', 'renk', 'cam'].forEach(function (k) { if (j[k] && j[k] !== simdi[k]) CaferApple.sec(k, j[k], j.zaman); });
      else if (window.CaferTasarim && j.palet && j.palet !== simdi.palet) CaferTasarim.sec(j.palet === 'yok' ? 'aile' : j.palet);
      var d = {};
      if (j.yazi && j.yazi !== simdi.yazi) d.yazi = j.yazi;
      if (j.olcek && j.olcek !== simdi.olcek) d.olcek = j.olcek;
      var v = yakin(j.vurgu);
      if (v && v !== simdi.vurgu) d.vurgu = v;
      if (Object.keys(d).length) o.uygula(d);
    } finally { uyguluyor = false; }
  }
  window.CaferOrtakGorunum = {
    kur: function (secenek) {
      o = secenek;
      if (window.CaferTema) CaferTema.degisince(yaz);
      if (window.CaferApple) CaferApple.degisince(yaz);
      window.addEventListener('focus', oku);
      Promise.resolve().then(oku).catch(function () {}).then(function () { ilkOkuma = false; });
    },
    degisti: yaz
  };
})();
