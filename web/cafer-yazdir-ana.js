// cafer-yazdir-ana.js — Fotoğraf yazdırma, ana süreç (Galeri 3.9.0'dan ortak dosyaya, 22.12.2026). ANA KOPYA cafer-ortak\web.
// Kullanım (main.js): require('./cafer-yazdir-ana').kur(ipcMain, { resimMi: (yol) => true/false })
// Kanallar: 'yazicilar' → { list, varsayilan }, 'yazdir-foto' (is) → { ok, error }. Sayfa tarafı: cafer-yazdir.js.
// Sayfa düzenini cafer-yazdir.js kurar; burada aynı düzen HTML'e çevrilip seçilen yazıcıya doğrudan basılır.
const { app, BrowserWindow } = require('electron');
const { execFile } = require('child_process');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

const KAGIT = { A4: [210, 297], A5: [148, 210], '10x15': [102, 152] };

function yazdirHtml(is) {
  const [W, H] = KAGIT[is.kagit] || KAGIT.A4;
  const pad = W < 120 ? 4 : 8, n = [1, 2, 4].includes(+is.n) ? +is.n : 1;
  const sayfa = (p) => {
    const [w, h] = p.land ? [H - 2 * pad, W - 2 * pad] : [W - 2 * pad, H - 2 * pad];
    const [c, r] = n === 4 ? [2, 2] : n === 2 ? (p.land ? [2, 1] : [1, 2]) : [1, 1];
    const hucre = p.paths.map((f) => '<div class="h"><img src="' + pathToFileURL(f).href + '"></div>').join('');
    // Kutu milimetreyle ortaya konur; translate(-50%) ile ortalayınca Chrome sayfa bölmeyi döndürmeden önceki yere göre
    // yapıp uzun fotoğrafı aşağı itti (22.12.2026). Yatay sayfa kendi ortası çevresinde 90° döner.
    return '<div class="p"><div class="i" style="left:' + (W - w) / 2 + 'mm;top:' + (H - h) / 2 + 'mm;width:' + w + 'mm;height:' + h
      + 'mm;grid-template-columns:repeat(' + c + ',1fr);grid-template-rows:repeat(' + r + ',1fr)' + (p.land ? ';transform:rotate(90deg)' : '') + '">' + hucre + '</div></div>';
  };
  return '<!doctype html><meta charset="utf-8"><style>@page{size:' + W + 'mm ' + H + 'mm;margin:0}html,body{margin:0}'
    + '.p{position:relative;width:' + W + 'mm;height:' + (H - 0.5) + 'mm;overflow:hidden;break-after:page}.p:last-child{break-after:auto}'
    + '.i{position:absolute;display:grid;gap:4mm}'
    + '.h{position:relative;min-width:0;min-height:0;overflow:hidden}' // max-height:% ızgara hücresinde tutmuyor
    + 'img{position:absolute;inset:0;width:100%;height:100%;object-fit:' + (is.doldur ? 'cover' : 'contain') + '}'
    + (is.renkli ? '' : 'img{filter:grayscale(1)}') + '</style>' + is.sayfa.map(sayfa).join('');
}

function kur(ipcMain, { resimMi }) {
  // Windows'un varsayılan yazıcısı (Electron listesi bunu söylemiyor): HKCU ...\Windows\Device = "Ad,winspool,Ne01:"
  ipcMain.handle('yazicilar', async (e) => {
    const list = (await e.sender.getPrintersAsync()).map((p) => p.name);
    const varsayilan = await new Promise((ok) => execFile('reg',
      ['query', 'HKCU\\Software\\Microsoft\\Windows NT\\CurrentVersion\\Windows', '/v', 'Device'], { windowsHide: true },
      (err, out) => ok(err ? '' : ((/Device\s+REG_SZ\s+([^,\r\n]+)/.exec(out) || [])[1] || '').trim())));
    return { list, varsayilan: list.includes(varsayilan) ? varsayilan : '' };
  });
  ipcMain.handle('yazdir-foto', async (_e, is) => {
    const sayfa = (is && Array.isArray(is.sayfa) ? is.sayfa : [])
      .map((p) => ({ land: !!p.land, paths: (p.paths || []).filter((f) => typeof f === 'string' && resimMi(f)) }))
      .filter((p) => p.paths.length);
    if (!sayfa.length) return { ok: false, error: 'Yazdırılacak fotoğraf yok' };
    is = { ...is, sayfa };
    const [W, H] = KAGIT[is.kagit] || KAGIT.A4;
    const tmp = path.join(app.getPath('temp'), 'cafer-yazdir-' + Date.now() + '.html');
    let w = null;
    try {
      await fs.promises.writeFile(tmp, yazdirHtml(is), 'utf8');
      w = new BrowserWindow({ show: false, webPreferences: { sandbox: true } });
      await w.loadFile(tmp);
      // Büyük fotoğraf yükleme bitince de çözülmeye devam ediyor; beklemeden basınca yarım resim çıktı (22.12.2026)
      await w.webContents.executeJavaScript('Promise.all([...document.images].map((i) => i.decode().catch(() => {})))');
      return await new Promise((res) => w.webContents.print({
        silent: true, deviceName: String(is.yazici || ''), copies: Math.min(99, Math.max(1, +is.kopya || 1)),
        color: !!is.renkli, printBackground: true, margins: { marginType: 'none' },
        pageSize: { width: W * 1000, height: H * 1000 } // mikron
      }, (ok, why) => res(ok ? { ok: true } : { ok: false, error: 'Yazdırılamadı: ' + (why || 'yazıcı yanıt vermedi') })));
    } catch (e) { return { ok: false, error: 'Yazdırılamadı: ' + (e.code || e.message) }; }
    finally { if (w) w.destroy(); fs.promises.unlink(tmp).catch(() => {}); }
  });
}

module.exports = { kur, yazdirHtml, KAGIT };
