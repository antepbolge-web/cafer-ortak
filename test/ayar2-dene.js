// Cafer Ailesi ayar ekranı 2 + 7 tema denemesi (02.12.2026): sayfayı headless Edge'de açar, her temada
// sayfanın ve ⚙️ ile açılan ayar ekranının kontrastını ölçer, yatay taşmaya bakar, ekran görüntüsü alır.
// Kullanım: node ayar2-dene.js <index.html | http://...> <çıktı klasörü> [düğme seçicisi=#ayarBtn]
// GEN=390 (telefon) varsayılan; GEN=1200 iki bölmeli görünüm. Köprü yoksa sayfanın hatalarına aldırmaz (yalnız renk/düzen denemesi).
const { spawn } = require('child_process');
const fs = require('fs'), path = require('path'), os = require('os');
const { KONTRAST } = require('./kontrast.js');
const [, , SAYFA, OUT, DUGME = '#ayarBtn'] = process.argv;
const GEN = +(process.env.GEN || 390), PORT = 9360 + (GEN % 11);
const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const ud = fs.mkdtempSync(path.join(os.tmpdir(), 'ayar2-dene-'));
fs.mkdirSync(OUT, { recursive: true });
const p = spawn(EDGE, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', `--remote-debugging-port=${PORT}`, `--user-data-dir=${ud}`, 'about:blank'], { stdio: 'ignore' });
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
let ws, sira = 0; const bek = {}; const hatalar = [];
function cdp(method, params = {}) { const id = ++sira; ws.send(JSON.stringify({ id, method, params })); return new Promise((r) => (bek[id] = r)); }
async function ev(e) { const r = await cdp('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }); if (r.result.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails.exception?.description)); return r.result.result.value; }
async function foto(ad) { const r = await cdp('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(path.join(OUT, ad + '.png'), Buffer.from(r.result.data, 'base64')); }
// color(srgb …) ve ca-sim düzeltmesi 03.12.2026'dan beri kontrast.js'in kendisinde.
const KAPSAM = (sec) => KONTRAST.replace("document.querySelectorAll('body *')", `document.querySelectorAll('${sec}')`);
(async () => {
  let h; for (let i = 0; i < 40 && !h; i++) { await bekle(300); try { h = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page'); } catch (e) {} }
  ws = new WebSocket(h.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && bek[d.id]) bek[d.id](d);
    if (d.method === 'Runtime.exceptionThrown') hatalar.push(d.params.exceptionDetails.exception?.description?.split('\n')[0] || d.params.exceptionDetails.text);
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') hatalar.push('log: ' + d.params.entry.text.slice(0, 160)); };
  await cdp('Runtime.enable'); await cdp('Page.enable'); await cdp('Log.enable');
  await cdp('Emulation.setDeviceMetricsOverride', { width: GEN, height: GEN > 900 ? 820 : 800, deviceScaleFactor: 1, mobile: GEN < 900 });
  await cdp('Page.navigate', { url: /^https?:/.test(SAYFA) ? SAYFA : 'file:///' + SAYFA.replace(/\\/g, '/') });
  await bekle(2500);
  await ev(`(()=>{const s=document.createElement('style');s.textContent='*{transition:none!important;animation:none!important}';document.head.appendChild(s)})()`);
  const temalar = await ev('CaferTema.SECENEKLER.map(s=>s[0])');
  console.log('temalar:', temalar.join(' '), '| ayar ekranı:', await ev('!!document.querySelector(".ca-ekran")'));
  let kotuToplam = 0;
  for (const t of temalar) {
    await ev(`CaferTema.sec('${t}')`); await bekle(300);
    const sayfa = await ev(KONTRAST);
    await ev(`(()=>{const e=document.querySelector('.ca-ekran');if(!e||e.hidden)document.querySelector('${DUGME}').click()})()`); await bekle(300);
    const ayar = await ev(KAPSAM('.ca-ekran *'));
    const tasma = await ev(`(()=>{const g=[...document.querySelectorAll('.ca-ekran .ca-satir')].filter(b=>b.scrollWidth>b.clientWidth+1).length;return {sayfa:document.documentElement.scrollWidth>innerWidth,satir:g}})()`);
    await foto(`${GEN}-${t}-ayar`);
    if (t === 'beyaz' || t === 'turkuaz') { await ev(`[...document.querySelectorAll('.ca-ekran .ca-satir')].find(b=>b.textContent.includes('Tema')).click()`); await bekle(250); await foto(`${GEN}-${t}-tema`); }
    await ev(`(()=>{const e=document.querySelector('.ca-ekran');if(e&&!e.hidden)e.querySelector('.ca-bitti').click()})()`); await bekle(200);
    await foto(`${GEN}-${t}-sayfa`);
    kotuToplam += sayfa.kotu + ayar.kotu;
    console.log(`${t.padEnd(8)} veri-tema=${await ev('document.documentElement.dataset.theme')} | sayfa en ${sayfa.en} (${sayfa.kotu} kötü) | ayar en ${ayar.en} (${ayar.kotu} kötü) | taşma ${JSON.stringify(tasma)}`);
    [...sayfa.liste, ...ayar.liste].forEach((x) => console.log('    ' + x));
  }
  console.log('kontrast eşik altı toplam:', kotuToplam);
  console.log('sayfa hataları:', hatalar.length ? '\n  ' + [...new Set(hatalar)].join('\n  ') : 'yok');
  ws.close(); p.kill(); process.exit(0);
})().catch((e) => { console.error(e); p.kill(); process.exit(1); });
