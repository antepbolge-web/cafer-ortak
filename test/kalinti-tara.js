// Ayar 2 kalıntı taraması (03.12.2026): JS'nin DOĞRUDAN kullandığı öğe kimlikleri sayfada ya da JS'nin ürettiği
// HTML'de var mı. Galeri telefon.22'de kaldırılan #setBody'yi arayan satır son.js'i durdurmuştu (geri tuşu, yan panel,
// toplu seçim bozuldu); node --check bunu yakalamaz.
// Kullanım: node kalinti-tara.js <uygulama klasörü> [<ek klasör> ...]
// Yalnız sonucu hemen kullanılan aramaları sayar: $('x').  getElementById('x').  querySelector('#x').  f($('x'), …)
// ?. ile, if ile ya da değişkene atanıp sonra denetlenenler sayılmaz. Çıkan her satırı kaynakta gözle doğrula.
const fs = require('fs'), path = require('path');
const ATLA = /node_modules|[\\/](dist|build|out|release|assets|\.git|\.gradle|test|_yedek)[\\/]|\.min\.js$/;
const dosyalar = [];
const gez = (d, kok) => { for (const a of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, a.name);
  if (ATLA.test(path.sep + path.relative(kok, p) + (a.isDirectory() ? path.sep : ''))) continue;
  if (a.isDirectory()) gez(p, kok); else if (/\.(html|js)$/i.test(a.name)) dosyalar.push(p); } };
process.argv.slice(2).forEach((d) => gez(path.resolve(d), path.resolve(d)));
const metin = dosyalar.map((f) => [f, fs.readFileSync(f, 'utf8')]);
// Tanımlı kimlikler: id="x" / id='x' / id=\"x\" / .id = 'x' / id: 'x' (HTML ve JS'deki şablonlar dahil)
const var_ = new Set();
for (const [, t] of metin) for (const m of t.matchAll(/\bid\s*(?:=|:)\s*\\?["'`]([\w-]+)\\?["'`]/g)) var_.add(m[1]);
// Kimliği ilk argüman olarak alan yardımcılar: function ayarSatir(id, …) → ayarSatir('aSira', …) da tanım sayılır
const yard = new Set();
for (const [, t] of metin) for (const m of t.matchAll(/function\s+(\w+)\s*\(\s*id\b/g)) yard.add(m[1]);
for (const ad of yard) for (const [, t] of metin) for (const m of t.matchAll(new RegExp(`\\b${ad}\\(\\s*["'\`]([\\w-]+)["'\`]`, 'g'))) var_.add(m[1]);
const bul = [];
// Sonuç hemen kullanılıyorsa: ardından '.' (?. değil) ya da bir işleve argüman olarak ',' / ')' (if( / && / ?: içinde değil)
const desen = /(?:\$|getElementById|querySelector)\(\s*["'`](#?)([\w-]+)["'`]\s*\)\s*(\.(?!\.)|,|\))/g;
for (const [f, t] of metin) { if (!f.endsWith('.js')) continue;
  for (const m of t.matchAll(desen)) { const ad = m[2];
    if (m[0].startsWith('querySelector') && !m[1]) continue;
    if (var_.has(ad)) continue;
    const once = t.slice(Math.max(0, m.index - 12), m.index);
    if (m[3] !== '.' && /(if\s*\(|!|&&\s*|\|\|\s*|\?\s*)$/.test(once)) continue;
    const satir = t.slice(0, m.index).split('\n').length;
    const sb = t.lastIndexOf('\n', m.index) + 1, sonu = t.slice(sb, m.index);
    if (/^\s*(\/\/|\*)/.test(sonu)) continue;                                   // yorum satırı
    if (new RegExp(`if\\s*\\(\\s*(\\$|document\\.getElementById)\\(\\s*["'\`]${ad}["'\`]\\s*\\)\\s*\\)`).test(sonu)) continue; // aynı satırda if ile korunmuş
    bul.push(`${path.relative(process.cwd(), f)}:${satir}  #${ad}  ${t.split('\n')[satir - 1].trim().slice(0, 90)}`); } }
console.log(`${dosyalar.length} dosya, ${var_.size} kimlik; sayfada olmayan doğrudan kullanım: ${bul.length}`);
bul.forEach((b) => console.log('  ' + b));
process.exitCode = bul.length ? 1 : 0;   // uygulama-yayinla.ps1 yayın kapısı bunu okur (03.12.2026)
