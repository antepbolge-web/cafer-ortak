// Cafer Ailesi ortak ayar düzeni, web uygulamaları (04.11.2026; pilot Cafer Adım 1.0.6, Kotlin eşi AnaActivity'de).
// Sıra her uygulamada aynı: GÖRÜNÜM → <UYGULAMAYA ÖZEL> → YEDEK VE VERİ → HAKKINDA. Bölüm başlığı: <div class="cafer-bolum">GÖRÜNÜM</div>
// HAKKINDA bölümünü bu dosya çizer:
//   CaferAyar.hakkinda(kap, { ad: 'Depo Asistanı', paket: 'tr.cafer.depo', surum: '2.1.5', yer: 'Telefon', kod: 8, anahtar: 'depo', telefon: true,
//     cokmeSon: fn, cokmePaylas: fn, not: 'Kısa not' });
// anahtar = cm/surum.json kaydı (bilgisayarda 'pc_…', kod = CaferAyar.pcKod(surum)). anahtar yoksa "Yeni sürüm var mı?" satırı çıkmaz.
// cokmeSon() Promise<{metin}> döner (yalnız telefonda var); yoksa çökme satırı çıkmaz. ac(link) verilmezse telefonda location.href, bilgisayarda window.open.
(function () {
  var ADRES = 'https://raw.githubusercontent.com/antepbolge-web/cm/main/surum.json';
  var RENK = { light: ['#fff', '#1c1c1e'], dark: ['#1c1c1e', '#f2f2f7'], turkuaz: ['#103a3d', '#eaf6f4'], papirus: ['#fbf5e6', '#3b2f1e'], beyaz: ['#fff', '#000'], acikgri: ['#fff', '#1c1c1e'] };

  // Fotoğraf ve Dosya'nın CSP'si satır içi <style> etiketini engeller; kurulabilir stil sayfası engele takılmaz
  var CSS =
    '.cafer-bolum{margin:1.2rem 0 .4rem;font-weight:700;font-size:.85em;letter-spacing:.08em;opacity:.75}' +
    '.cafer-bolum:first-child{margin-top:.2rem}' +
    '.cafer-satir{display:flex;align-items:center;justify-content:space-between;gap:.8rem;width:100%;box-sizing:border-box;min-height:48px;' +
      'padding:.5rem .1rem;border:0;border-bottom:1px solid rgba(128,128,128,.28);background:none;color:inherit;font:inherit;text-align:left}' +
    '.cafer-satir>span{min-width:0;overflow-wrap:anywhere}' +
    '.cafer-satir>span+span{opacity:.75;text-align:right}' +
    'button.cafer-satir{cursor:pointer}' +
    'button.cafer-satir>span+span{flex:none;white-space:nowrap}' +
    'div.cafer-satir>span:first-child{flex:none}' +
    '.cafer-dipnot{margin-top:.6rem;font-size:.85em;opacity:.75;overflow-wrap:anywhere;white-space:pre-line}';
  try {
    var ss = new CSSStyleSheet();
    ss.replaceSync(CSS);
    document.adoptedStyleSheets = document.adoptedStyleSheets.concat([ss]);
  } catch (e) {
    var st = document.createElement('style');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function pcKod(s) {
    var m = /^(\d+)\.(\d+)\.(\d+)/.exec(String(s || ''));
    return m ? m[1] * 10000 + m[2] * 100 + Number(m[3]) : 0;
  }

  // Sonuç penceresi: dugmeler = [[yazı, işlev]]
  function pencere(baslik, metin, dugmeler) {
    var r = RENK[document.documentElement.getAttribute('data-theme')] || RENK.light;
    var p = document.createElement('div');
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
    p.style.cssText = 'position:fixed;inset:0;z-index:2147483100;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.45)';
    var k = document.createElement('div');
    k.style.cssText = 'box-sizing:border-box;width:100%;max-width:420px;max-height:80vh;overflow:auto;padding:18px;border-radius:16px;background:' + r[0] + ';color:' + r[1];
    var b = document.createElement('div');
    b.style.cssText = 'font-weight:700;font-size:1.1em;overflow-wrap:anywhere';
    b.textContent = baslik;
    k.appendChild(b);
    if (metin) {
      var m = document.createElement('div');
      m.style.cssText = 'margin-top:.5rem;opacity:.8;overflow-wrap:anywhere';
      m.textContent = metin;
      k.appendChild(m);
    }
    var d = document.createElement('div');
    d.style.cssText = 'display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;margin-top:14px';
    function kapat() { p.remove(); }
    dugmeler.forEach(function (x, i) {
      var c = document.createElement('button');
      c.type = 'button'; c.textContent = x[0];
      c.style.cssText = 'min-height:44px;padding:0 16px;border:0;border-radius:10px;cursor:pointer;font:inherit;font-weight:700;' +
        (i === 0 && dugmeler.length > 1 ? 'background:#e8b630;color:#111' : 'background:rgba(128,128,128,.22);color:inherit');
      c.onclick = function () { kapat(); if (x[1]) x[1](); };
      d.appendChild(c);
    });
    k.appendChild(d);
    p.appendChild(k);
    p.onclick = function (e) { if (e.target === p) kapat(); };
    document.body.appendChild(p);
    return p;
  }

  function satir(sol, sag, tik) {
    var e = document.createElement(tik ? 'button' : 'div');
    if (tik) { e.type = 'button'; e.onclick = tik; }
    e.className = 'cafer-satir';
    var a = document.createElement('span'), b = document.createElement('span');
    a.textContent = sol; b.textContent = sag;
    e.appendChild(a); e.appendChild(b);
    return e;
  }

  function surumSor(o, yazi) {
    var once = yazi.textContent;
    yazi.textContent = 'Denetleniyor…';
    var ac = o.ac || function (l) { if (o.telefon) location.href = l; else window.open(l); };
    return fetch(ADRES + '?t=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (j) {
        var s = j[o.anahtar];
        if (!s) return pencere('Sürüm kaydı bulunamadı', 'Bu uygulamanın sürüm kaydına ulaşılamadı.', [['Tamam']]);
        if (!(s.code > o.kod)) return pencere('En son sürüm kurulu: ' + o.surum, '', [['Tamam']]);
        var bag = /^https:\/\//.test(String(s.link || ''));
        pencere('Yeni sürüm var: ' + s.surum, 'Sizdeki: ' + o.surum, bag
          ? [['İndir', function () { ac(s.link); }], ['Kapat']]
          : [['Tamam']]);
      })
      ['catch'](function () { pencere('Denetlenemedi', 'İnternete bağlanılamadı. Bağlantınızı kontrol edip yeniden deneyin.', [['Tamam']]); })
      .then(function () { yazi.textContent = once; });
  }

  function hakkinda(kap, o) {
    kap.innerHTML = '';
    kap.appendChild(satir('Sürüm', (o.surum || '') + (o.yer ? ' · ' + o.yer : '')));
    if (o.anahtar && o.kod > 0) {
      var s = satir('Yeni sürüm var mı?', 'Denetle ›', function () { surumSor(o, s.lastChild); });
      kap.appendChild(s);
    }
    if (o.cokmeSon) {
      var yer = satir('Çökme kaydı', 'Yok');
      kap.appendChild(yer);
      Promise.resolve().then(o.cokmeSon).then(function (k) {
        if (!k || !k.metin) return;
        kap.replaceChild(satir('Son çökme kaydını paylaş', 'Paylaş ›', function () { o.cokmePaylas(k.metin); }), yer);
      })['catch'](function () {});
    }
    var d = document.createElement('div');
    d.className = 'cafer-dipnot';
    d.textContent = (o.not ? o.not + '\n' : '') + 'Cafer Ailesi · ' + (o.paket || o.ad || '');
    kap.appendChild(d);
  }

  window.CaferAyar = { hakkinda: hakkinda, pcKod: pcKod, pencere: pencere, surumSor: surumSor };
})();
