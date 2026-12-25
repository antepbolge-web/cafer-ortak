// Cafer Ailesi ortak ayar ekranı 2 — web uygulamaları ve PC sayfaları için (02.12.2026, Cafer Bey seçti: iOS Ayarlar tarzı).
// Görünüş, kabuklu uygulamalardaki cafer-ayar2.css ile birebir aynı (aşağıdaki CSS onun kopyası; ikisi birlikte değişir).
// Bölüm sırası: GÖRÜNÜM (Tema ›, Yazı boyutu ›) → uygulamaya özel → YEDEK VE VERİ → HAKKINDA. Telefonda tam ekran, ≥900 px'te iki bölme.
// CaferTema (7 tema) ve varsa CaferYazi'yi kullanır. Kullanım:
//   CaferAyar2.kur({
//     dugme: document.getElementById('ayarBtn'),            // ⚙️ düğmesi (sağ üst)
//     renk: { bg: '--arka', kart: '--panel', tx: '--yazi', cizgi: '--kenar', ust: '--turkuaz2' },   // sayfanın renk değişkenleri
//     bolumler: [{ baslik: 'Alarm', satirlar: [{ ad: 'Ses', simge: '🔔', renk: '#ff9500', deger: () => 'Açık', f: () => {...} }] }],
//     yedek: { al: () => {...}, yukle: () => {...}, not: () => 'Son yedek: ...' },   // yoksa bölüm çıkmaz
//     surum: '2.2.2', paket: 'tr.cafer.saat',
//     denetle: { anahtar: 'depo', kod: 12, telefon: true, ac: fn },   // 'Yeni sürüm var mı?' (cafer-ayar.js CaferAyar.surumSor gerekir)
//     cokme: { son: fn → Promise<{metin}>, paylas: fn(metin) },        // 'Çökme kaydı' satırı (yalnız telefonda)
//     not: 'Kısa not'                                                  // paket satırının üstünde
//   });
(function () {
  var CSS = [
    '.ca-ekran{--ust-bosluk:env(safe-area-inset-top,0px);--alt-bosluk:env(safe-area-inset-bottom,0px);position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;background:var(--bg);color:var(--tx);font:400 19px/1.35 system-ui,"Segoe UI",Roboto,Arial,sans-serif;--ca-soluk:color-mix(in srgb,var(--tx) 72%,var(--bg));--ca-vurgu:color-mix(in srgb,var(--ust) 60%,var(--tx))}',
    '.ca-ekran[hidden]{display:none}',
    '.ca-ekran *{box-sizing:border-box}',
    '.ca-ust{flex:none;display:flex;align-items:center;gap:6px;min-height:calc(56px + var(--ust-bosluk));padding:var(--ust-bosluk) 8px 0;border-bottom:1px solid var(--cizgi);background:var(--kart)}',
    '.ca-ust b{flex:0 1 auto;min-width:0;text-align:center;font-size:20px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.ca-ust button{flex:1 1 0;min-width:max-content;white-space:nowrap;min-height:46px;border:0;background:none;color:var(--ca-vurgu);font:600 19px/1 system-ui,"Segoe UI",Roboto,Arial,sans-serif;cursor:pointer;padding:0 6px}',
    '.ca-ust .ca-geri{text-align:left}.ca-ust .ca-bitti{text-align:right}.ca-ust .ca-geri[hidden]{display:block;visibility:hidden;min-width:0;overflow:hidden;padding:0}',
    '.ca-govde{flex:1;min-height:0;overflow:auto;padding:4px max(16px,env(safe-area-inset-right,0px)) calc(24px + var(--alt-bosluk)) max(16px,env(safe-area-inset-left,0px))}',
    '.ca-sayfa{max-width:720px;margin:0 auto}.ca-sayfa[hidden]{display:none}',
    '.ca-bb{margin:22px 16px 8px;font-size:14px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ca-soluk)}',
    '.ca-grup{background:var(--kart);border-radius:14px;overflow:hidden;border:1px solid color-mix(in srgb,var(--cizgi) 70%,transparent)}',
    '.ca-grup>*+*{border-top:1px solid var(--cizgi)}',
    '.ca-satir{display:flex;align-items:center;gap:14px;width:100%;min-height:56px;margin:0;padding:0 14px;border:0;border-radius:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}',
    '.ca-satir:disabled{opacity:.5}',
    '.ca-sim{width:34px;height:34px;border-radius:9px;display:grid;place-items:center;color:#fff;font-size:18px;font-weight:700;flex:none}',
    '.ca-sim svg{width:64%;height:64%}',
    '.ca-ad{flex:1;min-width:0}.ca-deger{color:var(--ca-soluk);font-size:18px;text-align:right}',
    '.ca-ok::after{content:"›";color:var(--ca-soluk);font-size:28px;line-height:1}',
    '.ca-dip{margin:8px 16px 0;font-size:15px;color:var(--ca-soluk)}.ca-grup>.ca-dip{margin:0;padding:10px 14px}',
    '.ca-satir:focus-visible,.ca-ust button:focus-visible{outline:3px solid #e0b93a;outline-offset:-3px}',
    '.ca-nokta{width:26px;height:26px;border-radius:50%;border:1px solid rgba(128,128,128,.6);flex:none}',
    '.ca-satir[aria-pressed=true]::after{content:"✓";margin-left:auto;color:var(--ca-vurgu);font-weight:700;font-size:22px}',
    '.ca-ornek{margin:0;padding:12px 14px;overflow-wrap:anywhere}',
    '.ca-satir{padding-top:6px;padding-bottom:6px}.ca-ad small{display:block;margin-top:2px;font-size:15px;line-height:1.3;color:var(--ca-soluk);overflow-wrap:anywhere}',
    '.ca-anahtar{position:relative;flex:none;width:51px;height:31px;border-radius:16px;background:color-mix(in srgb,var(--tx) 24%,var(--kart));transition:background .2s}',
    '.ca-anahtar::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.25);transition:transform .2s}',
    '.ca-satir[aria-checked=true] .ca-anahtar{background:#248a3d}.ca-satir[aria-checked=true] .ca-anahtar::after{transform:translateX(20px)}',
    '.ca-ozel{padding:0}.ca-ozel:empty{display:none}',
    '@media (min-width:900px){',
    '.ca-ekran{inset:max(24px,5vh) max(24px,calc((100vw - 1100px) / 2));border-radius:18px;overflow:hidden;box-shadow:0 0 0 100vmax rgba(0,0,0,.45),0 20px 50px rgba(0,0,0,.5)}',
    '.ca-ust{padding-top:0;min-height:56px}.ca-ust .ca-geri{visibility:hidden}',
    '.ca-govde{display:grid;grid-template-columns:400px 1fr;padding:0;overflow:hidden}',
    '.ca-govde>.ca-sayfa{overflow:auto;max-width:none;margin:0;padding:4px 18px 24px;min-height:0}',
    '.ca-govde>.ca-sayfa[data-sayfa=ana]{border-right:1px solid var(--cizgi)}',
    '.ca-satir.ca-secili{background:color-mix(in srgb,var(--ust) 62%,#000);color:#fff}.ca-satir.ca-secili .ca-deger,.ca-satir.ca-secili .ca-ok::after{color:#fff}',
    '}'
  ].join('\n');
  // Tema listesindeki renk noktaları (Merkez kabuğundaki TEMA.nokta ile aynı)
  var NOKTA = { oto: 'linear-gradient(90deg,#f4f1e8 50%,#0d1a19 50%)', acik: '#fff', beyaz: '#ffffff', acikgri: '#e2e2e7', koyu: '#14302d',
    turkuaz: 'linear-gradient(135deg,#14b8a6 50%,#e8b630 50%)', papirus: '#efe2c4' };

  function el(etiket, sinif, yazi) { var e = document.createElement(etiket); if (sinif) e.className = sinif; if (yazi != null) e.textContent = yazi; return e; }
  // Satır: { ad, alt (küçük açıklama, yazı ya da işlev), simge, renk, deger(), f(),
  //          anahtar: { al: () => bool, yaz: (bool) => {} }   → iOS aç/kapa düğmesi (satırın tamamı tıklanır)
  //          secenek: { al: () => v, yaz: (v) => {}, liste: [[v, 'Ad', renk noktası?], ...] } → kendi alt sayfası, ✓ ile seçim (yaz Promise dönerse beklenir)
  //          sayfa: { baslik, satirlar: [satır...], dip } ya da { bolumler: [{ baslik, satirlar, dip }] } → kendi alt sayfası (08.12.2026) }
  function satir(o) {
    var b = el('button', 'ca-satir'); b.type = 'button';
    // simge: tek harf/emoji ya da '<svg…' (Dosyalar 1.6.0, 13.12.2026: beyaz çizgi sembol, renkli kare zemin)
    if (o.simge != null) { var s = el('span', 'ca-sim'); if (/^<svg[\s>]/.test(o.simge)) s.innerHTML = o.simge; else s.textContent = o.simge; s.style.background = o.renk || '#8e8e93'; b.appendChild(s); }
    if (o.nokta) { var n = el('span', 'ca-nokta'); n.style.background = o.nokta; b.appendChild(n); }
    var ad = el('span', 'ca-ad', o.ad); b.appendChild(ad);
    if (o.alt) { var al = el('small', null); al.setAttribute('data-alt', ''); al._deger = typeof o.alt === 'function' ? o.alt : function () { return o.alt; }; ad.appendChild(al); }
    if (o.deger) { var d = el('span', 'ca-deger'); d.setAttribute('data-deger', ''); b.appendChild(d); b._deger = o.deger; }
    if (o.anahtar) {
      b.setAttribute('role', 'switch'); b._anahtar = o.anahtar; b.appendChild(el('span', 'ca-anahtar'));
      b.addEventListener('click', function () { Promise.resolve(o.anahtar.yaz(!o.anahtar.al())).then(function () { b.setAttribute('aria-checked', String(!!o.anahtar.al())); }); });
      return b;
    }
    if (o.ok !== false && o.f && !o.secim) b.appendChild(el('span', 'ca-ok'));
    if (o.f) b.addEventListener('click', o.f); else b.disabled = !o.deger;
    return b;
  }
  // Bölüm: { baslik, satirlar, dip, ciz: (kutu) => {} }  ciz, uygulamanın kendi içeriğini (liste, giriş kutusu) satırların altına koyar
  function bolum(kap, baslik, satirlar, dip, ciz) {
    kap.appendChild(el('div', 'ca-bb', baslik));
    var g = el('div', 'ca-grup'); satirlar.forEach(function (s) { g.appendChild(s); });
    if (ciz) { var k = el('div', 'ca-ozel'); g.appendChild(k); ciz(k); }
    if (dip) { var p = el('p', 'ca-dip'); p.setAttribute('data-dip', ''); p._deger = typeof dip === 'function' ? dip : function () { return dip; }; g.appendChild(p); }
    kap.appendChild(g); return g;
  }

  function kur(o) {
    if (!window.__caAyar2Stil) {
      window.__caAyar2Stil = 1;
      // Fotoğraf ve Dosya'nın CSP'si satır içi <style> etiketini engeller; kurulabilir stil sayfası engele takılmaz
      try { var ss = new CSSStyleSheet(); ss.replaceSync(CSS); document.adoptedStyleSheets = document.adoptedStyleSheets.concat([ss]); }
      catch (e) { var st = el('style'); st.textContent = CSS; document.head.appendChild(st); }
    }
    var T = window.CaferTema, Y = window.CaferYazi, R = o.renk || {};
    var ekran = el('div', 'ca-ekran'); ekran.hidden = true; ekran.setAttribute('role', 'dialog'); ekran.setAttribute('aria-label', 'Ayarlar');
    ['bg', 'kart', 'tx', 'cizgi', 'ust'].forEach(function (k) { if (R[k] && R[k] !== '--' + k) ekran.style.setProperty('--' + k, 'var(' + R[k] + ')'); });
    var ust = el('div', 'ca-ust'), geri = el('button', 'ca-geri', '‹ Ayarlar'), bas = el('b', null, 'Ayarlar'), bitti = el('button', 'ca-bitti', 'Bitti');
    geri.type = bitti.type = 'button'; geri.hidden = true; ust.appendChild(geri); ust.appendChild(bas); ust.appendChild(bitti);
    var govde = el('div', 'ca-govde'), ana = el('div', 'ca-sayfa'); ana.setAttribute('data-sayfa', 'ana');
    var sayfalar = { ana: ana }, adlar = { ana: 'Ayarlar' };
    function altSayfa(id, ad) { var s = el('div', 'ca-sayfa'); s.setAttribute('data-sayfa', id); s.hidden = true; sayfalar[id] = s; adlar[id] = ad; return s; }
    var gor = [], sSira = 0, temaSatir = null, yaziSatir = null;
    if (T) {
      // o.temaAyri (Dosyalar 1.3.8): Tema satırı ana sayfaya konmaz; uygulama onu { tema: true } ile kendi alt sayfasına koyar
      temaSatir = Object.assign(satir({ ad: 'Tema', simge: '🎨', renk: '#0f8f83', deger: function () { var x = T.SECENEKLER.filter(function (s) { return s[0] === T.oku(); })[0]; return x ? x[1] : ''; }, f: function () { git('tema'); } }), { _git: 'tema' });
      if (!o.temaAyri) gor.push(temaSatir);
      var ts = altSayfa('tema', 'Tema');
      bolum(ts, 'Tema', T.SECENEKLER.map(function (s) { var b = satir({ ad: s[1], nokta: NOKTA[s[0]] || '#888', secim: true, f: function () { T.sec(s[0]); yenile(); } }); b._tema = s[0]; return b; }));
      ts.appendChild(el('p', 'ca-dip', 'Otomatik: cihazın açık/koyu ayarını izler.'));
    }
    if (Y) {
      // o.yaziAyri (Dosyalar 1.5.0, 13.12.2026): temaAyri gibi; uygulama satırı { yazi: true } ile kendi alt sayfasına koyar
      yaziSatir = Object.assign(satir({ ad: 'Yazı boyutu', simge: 'Aa', renk: '#5856d6', deger: function () { return Y.ADLAR[Y.secim()]; }, f: function () { git('yazi'); } }), { _git: 'yazi' });
      if (!o.yaziAyri) gor.push(yaziSatir);
      var ys = altSayfa('yazi', 'Yazı boyutu');
      bolum(ys, 'Yazı boyutu', Y.ADLAR.map(function (a, i) { var b = satir({ ad: a, secim: true, f: function () { Y.sec(i); yenile(); } }); b._yazi = i; return b; }));
      ys.appendChild(el('p', 'ca-ornek', 'Örnek yazı: Bugün yurtta veli toplantısı var.'));
    }
    // o.gorunum: uygulamanın kendi görünüm satırları (vurgu rengi, küçük resim boyutu…) Tema ve Yazı boyutunun altına
    (o.gorunum || []).forEach(function (s) { gor.push(satirKur(s)); });
    if (gor.length) bolum(ana, 'Görünüm', gor);
    function satirKur(s) {
      if (s.tema) return temaSatir;
      if (s.yazi) return yaziSatir;
      // s.sayfa: { baslik, satirlar, dip } → kendi alt sayfası (aç/kapa düğmeli satırlar için; Dosyalar 1.3.6)
      // 1.3.8: s.sayfa.bolumler: [{ baslik, satirlar, dip }] → alt sayfada birkaç bölüm; satırları seçenek/alt sayfa da olabilir
      if (s.sayfa) {
        var pid = 'sec' + (++sSira), ps = altSayfa(pid, s.ad);
        if (s.sayfa.bolumler) s.sayfa.bolumler.forEach(function (b) { var st = (b.satirlar || []).filter(Boolean).map(satirKur).filter(Boolean); if (st.length) bolum(ps, b.baslik, st, b.dip); });
        else bolum(ps, s.sayfa.baslik || s.ad, s.sayfa.satirlar.map(satir), s.sayfa.dip);
        return Object.assign(satir(Object.assign({}, s, { sayfa: null, f: function () { git(pid); } })), { _git: pid });
      }
      if (!s.secenek) return satir(s);
      var id = 'sec' + (++sSira), sc = s.secenek, sp = altSayfa(id, s.ad);
      bolum(sp, s.ad, sc.liste.map(function (x) {
        var b = satir({ ad: x[1], nokta: x[2], secim: true, f: function () { Promise.resolve(sc.yaz(x[0])).then(yenile); } }); b._sec = [sc, x[0]]; return b;
      }), s.dip);
      return Object.assign(satir(Object.assign({}, s, { secenek: null, dip: null,
        deger: function () { var v = sc.al(), x = sc.liste.filter(function (y) { return String(y[0]) === String(v); })[0]; return x ? x[1] : ''; },
        f: function () { git(id); } })), { _git: id });
    }
    (o.bolumler || []).forEach(function (b) { if (b) bolum(ana, b.baslik, (b.satirlar || []).filter(Boolean).map(satirKur).filter(Boolean), b.dip, b.ciz); });
    if (o.yedek) bolum(ana, 'Yedek ve veri', [satir({ ad: 'Yedekle', simge: '💾', renk: '#34c759', f: o.yedek.al }), satir({ ad: 'Geri yükle', simge: '↺', renk: '#007aff', f: o.yedek.yukle })], o.yedek.not);
    var hk = [];
    if (o.surum) hk.push(satir({ ad: 'Sürüm', simge: 'ℹ', renk: '#8e8e93', deger: function () { return o.surum; } }));
    if (o.denetle && o.denetle.anahtar && o.denetle.kod > 0 && window.CaferAyar && CaferAyar.surumSor) {
      var dn = satir({ ad: 'Yeni sürüm var mı?', simge: '⟳', renk: '#34c759', deger: function () { return 'Denetle'; }, f: function () {
        CaferAyar.surumSor(Object.assign({ surum: o.surum }, o.denetle), dn.querySelector('[data-deger]')); } });
      hk.push(dn);
    }
    if (o.cokme && o.cokme.son) {
      var cMetin = '', cs = satir({ ad: 'Çökme kaydı', simge: '!', renk: '#ff9500', deger: function () { return cMetin ? 'Paylaş' : 'Yok'; }, f: function () { if (cMetin && o.cokme.paylas) o.cokme.paylas(cMetin); } });
      hk.push(cs);
      Promise.resolve().then(o.cokme.son).then(function (k) { if (k && k.metin) { cMetin = k.metin; cs.querySelector('.ca-ad').textContent = 'Son çökme kaydını paylaş'; yenile(); } })['catch'](function () {});
    }
    (o.hakkinda || []).forEach(function (s) { hk.push(satir(s)); });
    if (hk.length) bolum(ana, 'Hakkında', hk);
    if (o.not) ana.appendChild(el('p', 'ca-dip', o.not));
    if (o.paket) ana.appendChild(el('p', 'ca-dip', 'Cafer Ailesi · ' + o.paket));
    govde.appendChild(ana); Object.keys(sayfalar).forEach(function (k) { if (k !== 'ana') govde.appendChild(sayfalar[k]); });
    ekran.appendChild(ust); ekran.appendChild(govde); document.body.appendChild(ekran);

    var acik = 'ana';
    function genis() { try { return matchMedia('(min-width:900px)').matches; } catch (e) { return false; } }
    function yenile() {
      [].forEach.call(ekran.querySelectorAll('[data-deger]'), function (d) { try { d.textContent = d.parentNode._deger(); } catch (e) { d.textContent = ''; } });
      [].forEach.call(ekran.querySelectorAll('[data-dip]'), function (d) { try { d.textContent = d._deger(); } catch (e) { d.textContent = ''; } });
      [].forEach.call(ekran.querySelectorAll('[data-alt]'), function (d) { try { d.textContent = d._deger(); } catch (e) { d.textContent = ''; } });
      [].forEach.call(ekran.querySelectorAll('.ca-satir'), function (b) {
        if (b._anahtar) b.setAttribute('aria-checked', String(!!b._anahtar.al()));
        if (b._sec) b.setAttribute('aria-pressed', String(String(b._sec[0].al()) === String(b._sec[1])));
        if (b._tema != null && T) b.setAttribute('aria-pressed', String(T.oku() === b._tema));
        if (b._yazi != null && Y) b.setAttribute('aria-pressed', String(Y.secim() === b._yazi));
        if (b._git) b.classList.toggle('ca-secili', genis() && b._git === acik);
      });
    }
    // yigin: alt sayfanın alt sayfası için geri yolu (1.3.8). geriDon=true: yığından çıkılırken çağrıldı
    var yigin = [];
    function git(ad, geriDon) {
      if (ad === 'ana') yigin = []; else if (!geriDon && acik !== ad && !genis()) yigin.push(acik);
      var g = genis(); if (g && ad === 'ana') ad = sayfalar.tema ? 'tema' : (sayfalar.yazi ? 'yazi' : 'ana');
      acik = ad;
      Object.keys(sayfalar).forEach(function (k) { sayfalar[k].hidden = !(k === ad || (g && k === 'ana')); });
      var ustAd = adlar[yigin[yigin.length - 1] || 'ana'];
      geri.textContent = '‹ ' + (ustAd.length <= 9 ? ustAd : 'Geri');
      geri.hidden = g || ad === 'ana'; bas.textContent = g ? 'Ayarlar' : adlar[ad]; govde.scrollTop = 0; yenile();
    }
    // Yazı boyutu ayar ekranına da uysun (09.12.2026): ekran px ile çizildiği için zoom ile ölçeklenir.
    // Sayfa kendisi html/body zoom'u ile ölçekliyorsa (alarm-pc, hava-pc) yalnız eksik kalan oran verilir, iki kez küçülmez.
    function olcek() {
      if (!Y) return;
      var z = 1;
      try { z = (parseFloat(getComputedStyle(document.documentElement).zoom) || 1) * (parseFloat(getComputedStyle(document.body).zoom) || 1); } catch (e) {}
      var r = Y.oran() / z;
      ekran.style.zoom = Math.abs(r - 1) < 0.01 ? '' : String(r);
    }
    function geriGit() { git(yigin.pop() || 'ana', true); }
    function ac() { olcek(); ekran.hidden = false; git('ana'); if (o.dugme) o.dugme.setAttribute('aria-expanded', 'true'); bitti.focus(); }
    function kapat() { if (ekran.hidden) return; ekran.hidden = true; if (o.dugme) { o.dugme.setAttribute('aria-expanded', 'false'); o.dugme.focus(); } if (o.kapaninca) o.kapaninca(); }
    // Telefonun geri tuşu: alt sayfadaysa ana sayfaya, değilse kapat. true = ekran açıktı, iş görüldü
    function geriTus() { if (ekran.hidden) return false; if (!genis() && acik !== 'ana') geriGit(); else kapat(); return true; }
    function tus(e) { if (e.key === 'Escape' && !ekran.hidden) { e.stopPropagation(); geriTus(); } }
    geri.onclick = geriGit;
    bitti.onclick = kapat;
    document.addEventListener('keydown', tus, true);
    if (o.dugme) o.dugme.addEventListener('click', function () { if (ekran.hidden) ac(); else kapat(); });
    if (T && T.degisince) T.degisince(yenile);
    // setTimeout: sayfanın kendi dinleyicisi html zoom'unu önce yazsın
    if (Y && Y.degisince) Y.degisince(function () { yenile(); setTimeout(olcek, 0); });
    // yoket: ekranı yeniden kurmadan önce (ör. her açılışta güncel bilgiyle) eskisini kaldırır
    function yoket() { document.removeEventListener('keydown', tus, true); ekran.remove(); }
    return { ac: ac, kapat: kapat, yenile: yenile, geri: geriTus, yoket: yoket, acik: function () { return !ekran.hidden; }, ekran: ekran };
  }
  window.CaferAyar2 = { kur: kur };
})();
