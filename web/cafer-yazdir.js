// cafer-yazdir.js — Fotoğraf yazdırma önizlemesi (Galeri 3.9.0'dan ortak dosyaya, 22.12.2026). ANA KOPYA cafer-ortak\web;
// Galeri ve Dosyalar aynı dosyayı kullanır, programda değiştirme.
// Windows'un eski Yazdır kutusunda önizleme, yön ve sayfa başına seçenek yoktu. Sayfa düzeni burada kurulur
// (sayfalar); ana süreçteki cafer-yazdir-ana.js aynı düzeni kâğıda basar, önizleme ile çıktı aynı listeden çıkar.
// Yatay sayfa kâğıda 90° döndürülüp basılır, kâğıt hep dikey beslenir.
// Kullanım: CaferYazdir.ac([{ url, path }])  — url önizlemede gösterilir, path yazıcıya gider (HEIC ise JPG kopyası).
// Gerekenler: köprüde window.api.yazicilar() ve window.api.yazdirFoto(is); stil cafer-yazdir.css; sayfada toast() varsa
// bildirimler onunla çıkar.
(function () {
  const KAGIT = { A4: [210, 297], A5: [148, 210], '10x15': [102, 152] };
  const SECIM = { yazici: '', yon: 'oto', n: 1, yer: 'sigdir', kagit: 'A4', renk: 'renkli' };
  const yz = { acik: false, urls: [], paths: [], boy: [], kopya: 1, s: { ...SECIM } };
  try { Object.assign(yz.s, JSON.parse(localStorage.getItem('yazdirSecim') || '{}')); } catch {}
  const $ = (id) => document.getElementById(id);
  const bildir = (t) => { if (typeof window.toast === 'function') window.toast(t); };
  // Pencere açıkken programın bildirimi pencerenin arkasında kalır: hata panelin içinde yazılır
  const hata = (t) => { const m = $('yzMesaj'); if (m) m.textContent = t; };

  // Fotoğrafları sayfalara böler; land = sayfa yatay mı
  function sayfalar(boy, s) {
    const n = +s.n, out = [];
    for (let i = 0; i < boy.length; i += n) {
      const parca = boy.slice(i, i + n).map((b, k) => ({ i: i + k, yatay: b.w > b.h }));
      const yatayCok = parca.filter((p) => p.yatay).length * 2 > parca.length;
      // Otomatik: tek fotoğrafta sayfa fotoğrafla aynı yönde; ikilide yan yana dikeyler için yatay sayfa
      const land = s.yon === 'yatay' ? true : s.yon === 'dikey' ? false : n === 2 ? !yatayCok : yatayCok;
      out.push({ land, idx: parca.map((p) => p.i) });
    }
    return out;
  }
  // Hücre dizilimi: 2'li sayfada yatayda yan yana, dikeyde alt alta
  const izgara = (n, land) => (n === 4 ? [2, 2] : n === 2 ? (land ? [2, 1] : [1, 2]) : [1, 1]);

  async function ac(ogeler) {
    yz.urls = ogeler.map((o) => o.url); yz.paths = ogeler.map((o) => o.path); yz.kopya = 1;
    yz.boy = await Promise.all(yz.urls.map((u) => new Promise((ok) => {
      const im = new Image();
      im.onload = () => ok({ w: im.naturalWidth, h: im.naturalHeight });
      im.onerror = () => ok({ w: 3, h: 4 });
      im.src = u;
    })));
    const r = await window.api.yazicilar();
    const ad = r.list.includes(yz.s.yazici) ? yz.s.yazici : r.varsayilan || r.list[0] || '';
    let el = $('yz');
    if (!el) { el = document.createElement('div'); el.id = 'yz'; el.className = 'yz'; document.body.appendChild(el); }
    const esc = (t) => t.replace(/[&<>"]/g, (c) => '&#' + c.charCodeAt(0) + ';');
    const seg = (k, sec) => '<div class="yz-seg" data-k="' + k + '">' + sec.map(([v, t]) => '<button data-v="' + v + '">' + t + '</button>').join('') + '</div>';
    el.innerHTML = '<div id="yzSol" class="yz-sol"></div><aside class="yz-sag">'
      + '<div><h2>Yazdır</h2><div id="yzOzet" class="yz-ozet"></div></div>'
      + '<label class="yz-k"><b>Yazıcı</b><select id="yzYazici">' + r.list.map((p) => '<option>' + esc(p) + '</option>').join('') + '</select></label>'
      + '<div class="yz-k"><b>Kopya</b><div class="yz-say"><button data-d="-1" title="Azalt">−</button><span id="yzKopya">1</span><button data-d="1" title="Artır">+</button></div></div>'
      + '<div class="yz-k"><b>Yön</b>' + seg('yon', [['oto', 'Otomatik'], ['dikey', 'Dikey'], ['yatay', 'Yatay']]) + '</div>'
      + '<div class="yz-k"><b>Sayfa başına</b>' + seg('n', [['1', '1'], ['2', '2'], ['4', '4']]) + '</div>'
      + '<div class="yz-k"><b>Yerleşim</b>' + seg('yer', [['sigdir', 'Sığdır'], ['doldur', 'Doldur']]) + '</div>'
      + '<label class="yz-k"><b>Kâğıt</b><select id="yzKagit"><option value="A4">A4</option><option value="A5">A5</option><option value="10x15">10×15 cm fotoğraf</option></select></label>'
      + '<div class="yz-k"><b>Renk</b>' + seg('renk', [['renkli', 'Renkli'], ['sb', 'Siyah-beyaz']]) + '</div>'
      + '<div id="yzMesaj" class="yz-mesaj" role="alert"></div>'
      + '<div class="yz-alt"><button id="yzIptal" class="yz-ip">İptal</button><button id="yzBas" class="yz-bas">Yazdır</button></div></aside>';
    $('yzYazici').value = ad; yz.s.yazici = ad;
    $('yzKagit').value = yz.s.kagit;
    el.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.id === 'yzIptal') return kapat();
      if (b.id === 'yzBas') return bas();
      if (b.dataset.d) { yz.kopya = Math.min(99, Math.max(1, yz.kopya + +b.dataset.d)); $('yzKopya').textContent = yz.kopya; return; }
      const k = b.parentElement.dataset.k;
      if (k) { yz.s[k] = k === 'n' ? +b.dataset.v : b.dataset.v; ciz(); }
    };
    el.onchange = () => { yz.s.yazici = $('yzYazici').value; yz.s.kagit = $('yzKagit').value; ciz(); };
    el.classList.remove('hidden');
    yz.acik = true;
    ciz();
    $('yzBas').focus();
  }

  function ciz() {
    localStorage.setItem('yazdirSecim', JSON.stringify(yz.s));
    document.querySelectorAll('#yz .yz-seg').forEach((g) => g.querySelectorAll('button').forEach((b) =>
      b.classList.toggle('on', String(yz.s[g.dataset.k]) === b.dataset.v)));
    const sayfa = sayfalar(yz.boy, yz.s);
    $('yzOzet').textContent = yz.urls.length + ' fotoğraf · ' + sayfa.length + ' sayfa';
    const [W, H] = KAGIT[yz.s.kagit];
    const olcek = 300 / W; // dikey sayfa ekranda 300 px genişlik
    const sol = $('yzSol');
    sol.innerHTML = '';
    sayfa.forEach((p, k) => {
      const [w, h] = p.land ? [H, W] : [W, H];
      const [c, r] = izgara(yz.s.n, p.land);
      const d = document.createElement('div');
      d.className = 'yz-sayfa';
      d.style.width = w * olcek + 'px'; d.style.height = h * olcek + 'px';
      d.style.padding = (W < 120 ? 4 : 8) * olcek + 'px';
      const iz = document.createElement('div');
      iz.className = 'yz-izgara';
      iz.style.gridTemplateColumns = 'repeat(' + c + ',1fr)'; iz.style.gridTemplateRows = 'repeat(' + r + ',1fr)';
      iz.style.gap = 4 * olcek + 'px';
      for (const i of p.idx) {
        const im = document.createElement('img');
        im.src = yz.urls[i];
        im.className = yz.s.yer === 'doldur' ? 'doldur' : '';
        if (yz.s.renk === 'sb') im.style.filter = 'grayscale(1)';
        iz.appendChild(Object.assign(document.createElement('div'), { className: 'yz-hucre' })).appendChild(im);
      }
      d.appendChild(iz);
      const no = document.createElement('div');
      no.className = 'yz-no';
      no.textContent = 'Sayfa ' + (k + 1) + ' · ' + (p.land ? 'yatay' : 'dikey');
      d.appendChild(no);
      sol.appendChild(d);
    });
  }

  function kapat() { yz.acik = false; $('yz')?.classList.add('hidden'); if ($('yzSol')) $('yzSol').innerHTML = ''; }

  async function bas() {
    const btn = $('yzBas');
    if (btn.disabled) return;
    if (!yz.s.yazici) return hata('Yazıcı bulunamadı');
    hata('');
    btn.disabled = true; btn.textContent = 'Gönderiliyor…';
    const sayfa = sayfalar(yz.boy, yz.s).map((p) => ({ land: p.land, paths: p.idx.map((i) => yz.paths[i]) }));
    const r = await window.api.yazdirFoto({ sayfa, n: yz.s.n, yazici: yz.s.yazici, kopya: yz.kopya, kagit: yz.s.kagit, doldur: yz.s.yer === 'doldur', renkli: yz.s.renk === 'renkli' });
    btn.disabled = false; btn.textContent = 'Yazdır';
    if (r && r.ok) { kapat(); bildir(sayfa.length + ' sayfa yazıcıya gönderildi'); } else hata((r && r.error) || 'Yazdırılamadı');
  }

  // Pencere açıkken programın kısayolları çalışmaz (Esc arkadaki görüntüleyiciyi kapatmasın)
  window.addEventListener('keydown', (e) => {
    if (!yz.acik) return;
    if (e.key === 'Escape') kapat();
    else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON') bas();
    else return e.stopImmediatePropagation();
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);

  window.CaferYazdir = { ac, kapat, acik: () => yz.acik, sayfalar };
})();
