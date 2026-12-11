// Cafer Ailesi ortak görünüm dosyası, ANA SÜREÇ tarafı (11.12.2026): Bul, PDF Araç, Depolama.
// Dosyalar ve Galeri aynı işi cafer-aile.js içinde yapar; dosya yeri ve biçimi AYNIDIR, beş program aynı dosyayı paylaşır:
// G:\Drive'ım\Cafer Ailesi\gorunum.json (ev + işyeri), Drive yoksa %APPDATA%\Cafer Ailesi\gorunum.json.
// Sayfa tarafı: cafer-ortak-gorunum.js (kopru: preload'daki köprü; aileGorunumOku / aileGorunumYaz).
// Kullanım (main.js): require('./cafer-gorunum-dosya').kur(ipcMain, app);
// preload: aileGorunumOku: () => ipcRenderer.invoke('aile-gorunum-oku'), aileGorunumYaz: (g, y) => ipcRenderer.invoke('aile-gorunum-yaz', g, y)
// Fark: yazarken dosyadaki öbür alanlar korunur (bu programlar yazı/ölçek/vurgu göndermez; Dosyalar'ınki silinmesin).
// Deneme (--user-data-dir) sırasında gerçek ortak dosyaya dokunulmaz: userData\aile kullanılır.
// CAFER_AILE_KLASOR / CAFER_AILE_DRIVE: denemede ortak klasör ve Drive yerine geçen klasör (cafer-aile.js ile aynı).
const fs = require('fs');
const path = require('path');
const os = require('os');

function kur(ipcMain, app) {
  const deneme = process.argv.some((a) => a.startsWith('--user-data-dir'));
  const klasor = () => process.env.CAFER_AILE_KLASOR || (deneme ? path.join(app.getPath('userData'), 'aile') : path.join(app.getPath('appData'), 'Cafer Ailesi'));
  const driveKlasor = () => {
    if (process.env.CAFER_AILE_DRIVE) return process.env.CAFER_AILE_DRIVE;
    if (deneme || process.env.CAFER_AILE_KLASOR) return null;
    for (const k of ["G:\\Drive'ım", 'G:\\My Drive']) if (fs.existsSync(k)) return path.join(k, 'Cafer Ailesi');
    return null;
  };
  const gorDosya = () => path.join(driveKlasor() || klasor(), 'gorunum.json');
  const okuJson = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };

  ipcMain.handle('aile-gorunum-oku', () => {
    const j = okuJson(gorDosya()) || okuJson(path.join(klasor(), 'gorunum.json'));
    if (j) j.baskaPc = !!j.pc && j.pc !== os.hostname();
    return j;
  });
  ipcMain.handle('aile-gorunum-yaz', (_e, g, yazan) => {
    try {
      const f = gorDosya();
      fs.mkdirSync(path.dirname(f), { recursive: true });
      const eski = okuJson(f) || {};
      const t = {};
      for (const k of ['tema', 'tasarim', 'renk', 'cam', 'palet', 'vurgu']) {
        if (g && typeof g[k] === 'string') t[k] = g[k]; else if (typeof eski[k] === 'string') t[k] = eski[k];
      }
      for (const k of ['yazi', 'olcek']) {
        if (g && Number.isFinite(g[k])) t[k] = g[k]; else if (Number.isFinite(eski[k])) t[k] = eski[k];
      }
      const gecici = f + '.' + process.pid + '.tmp';
      fs.writeFileSync(gecici, JSON.stringify({ ...t, yazan: String(yazan || ''), pc: os.hostname(), zaman: Date.now() }, null, 1));
      fs.renameSync(gecici, f);
      return { ok: true };
    } catch (e) { return { ok: false, error: 'Görünüm yazılamadı: ' + (e.code || e.message) }; }
  });
}

module.exports = { kur };
