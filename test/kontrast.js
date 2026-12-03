// Cafer Ailesi tema denemesi (04.11.2026, Papirüs yayını): görünür yazıların kontrastını ölçen CDP ifadesi.
// Kullanım: const { KONTRAST } = require('<telefon-apk-webview>/scripts/kontrast.js'); const r = await ev(KONTRAST); // {en, kim, kotu}
// Eşik 4.5; kalın ve ≥18.66 px (ya da ≥24 px) yazıda 3. Yarı saydam zemin (alfa ≤ .9) ölçülmez. opacity < .9 olan yazı ölçülmez.
// 03.12.2026: color(srgb 0–1) renkleri ×255 okunur (color-mix sonucu); .ca-sim süs simgeleri ölçülmez.
// Tema değiştirdikten sonra en az 250 ms bekleyip ölç: düğme zemini .15s geçişle değişir, erken ölçüm yanlış düşük çıkar.
exports.KONTRAST = `(()=>{const rgb=s=>{const n=(s.match(/[\\d.]+/g)||[]).map(Number);return /^color\\(srgb/.test(s)?n.map((v,i)=>i<3?v*255:v):n};
  const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
  const K=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  const zemin=el=>{for(let e=el;e;e=e.parentElement){const cs=getComputedStyle(e);
    if(cs.backgroundImage.includes('gradient')){const d=(cs.backgroundImage.match(/rgba?\\([^)]*\\)/g)||[]).map(rgb).filter(c=>c.length===3||c[3]>.9);return d.length?d:null}
    const b=rgb(cs.backgroundColor);if(b.length>=3&&(b[3]===undefined||b[3]>.9))return[b];if(b.length===4&&b[3]>0)return null}return[[255,255,255]]};
  let en=99,kim='',kotu=0;const liste=[];
  document.querySelectorAll('body *').forEach(e=>{
    if(!(e instanceof HTMLElement)||e.offsetParent===null||e.closest('.ca-sim'))return;
    if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;
    const st=getComputedStyle(e);if(parseFloat(st.opacity)<.9)return;
    const zs=zemin(e);if(!zs)return;const a=L(rgb(st.color));const k=Math.min(...zs.map(z=>K(a,L(z))));
    const fs=parseFloat(st.fontSize),buyuk=fs>=24||(fs>=18.66&&+st.fontWeight>=600),esik=buyuk?3:4.5;
    const ad=(e.className||e.tagName)+' "'+e.textContent.trim().slice(0,22)+'"';
    if(k<esik){kotu++;if(liste.length<6)liste.push(ad+' '+Math.round(k*100)/100)}
    if(k<en){en=k;kim=ad+' esik '+esik}
  });return {en:Math.round(en*100)/100,kim,kotu,liste}})()`;