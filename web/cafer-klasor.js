/* Cafer Ailesi: renkli klasör simgesi, güvenli renk kimliği ve metin işareti. */
(function () {
  const RENKLER = [['mavi','Mavi'],['mor','Mor'],['yesil','Yeşil'],['kehribar','Sarı'],['turkuaz','Turkuaz'],['turuncu','Turuncu']];
  const gecerli = renk => RENKLER.some(x => x[0] === renk);
  const otomatik = kimlik => RENKLER[Array.from(String(kimlik || '')).reduce((n,c) => n + c.codePointAt(0),0) % RENKLER.length][0];
  const kacis = s => String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function simge(renk, yol, metin) {
    const icerik = yol ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + yol + '</svg>' : (metin ? '<span>' + kacis(metin) + '</span>' : '');
    return '<span class="k-emoji renkli-klasor ' + (gecerli(renk) ? renk : 'mavi') + '" aria-hidden="true"><span class="klasor-isaret">' + icerik + '</span></span>';
  }
  const stil = document.createElement('style');
  stil.textContent = `.k-emoji.renkli-klasor { --klasor-acik: #83caff; --klasor-koyu: #087de1; position: relative; display: inline-flex; align-items: flex-end; justify-content: center; width: 34px; height: 30px; flex: none; isolation: isolate; color: #fff; text-shadow: none; }
.renkli-klasor.kehribar { --klasor-acik: #ffcf70; --klasor-koyu: #c77a03; }
.renkli-klasor.yesil { --klasor-acik: #7cdc92; --klasor-koyu: #26914a; }
.renkli-klasor.mor { --klasor-acik: #c3a6fa; --klasor-koyu: #8250cd; }
.renkli-klasor.turuncu { --klasor-acik: #ffab70; --klasor-koyu: #d85b16; }
.renkli-klasor.turkuaz { --klasor-acik: #72d9dc; --klasor-koyu: #178b99; }
.renkli-klasor::before { content: ""; position: absolute; inset: 1px 16px 18px 1px; background: var(--klasor-koyu); border-radius: 4px 5px 0 0; z-index: -1; }
.renkli-klasor::after { content: ""; position: absolute; inset: 6px 0 0; background: linear-gradient(155deg, var(--klasor-acik), var(--klasor-koyu)); border-radius: 5px; box-shadow: inset 0 1px 0 #ffffff80, 0 1px 2px #0002; z-index: -1; }
.klasor-isaret { display: grid; place-items: center; width: 100%; height: 24px; }
.klasor-isaret svg { width: 19px; height: 19px; color: #fff; }
.klasor-isaret > span { font-size: 15px; color: #fff; text-shadow: none; }
:root[data-tasarim] .k-emoji.renkli-klasor { color: #fff; text-shadow: none; }
`;
  document.head.appendChild(stil);
  window.CaferKlasor = { RENKLER, gecerli, otomatik, simge };
})();
