import { tarayiciAc } from './tarayici.mjs';
import { writeFile, mkdir } from 'node:fs/promises';
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }); await t.git('/?hazirla#/daha');
const o = await t.js(`const { sahne } = await import('/js/turkiyeCizim.js'); const { durak } = await import('/js/turkiyeRota.js'); const s = { yaz: 0, coz: 0, ciz: 0, png: 0, webp: 0, en: 0, boy: 0, pngboy: 0 };
for (let k = 1; k <= 81; k++) { let a = performance.now(); const u = 'data:image/svg+xml,' + encodeURIComponent(sahne(durak(k), 'yuvarlak').replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" ')); let b = performance.now(); s.yaz += b - a; s.boy += u.length;
 const im = new Image(); im.src = u; await im.decode(); a = performance.now(); s.coz += a - b; const c = document.createElement('canvas'); c.width = c.height = 144; const x = c.getContext('2d'); x.drawImage(im, 0, 0, 144, 144); x.getImageData(0, 0, 1, 1); b = performance.now(); s.ciz += b - a; s.en = Math.max(s.en, b - a);
 const bl = await new Promise((ok) => c.toBlob(ok, 'image/png')); a = performance.now(); s.png += a - b; s.pngboy += bl.size; const w = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.85)); s.webp += performance.now() - a; s.wb = (s.wb || 0) + w.size; }
return JSON.stringify(s);`);
console.log('SURE', o); await mkdir('docs/tasarim/onay/turkiye-harita', { recursive: true }); await writeFile('docs/tasarim/onay/turkiye-harita/sure.txt', o); await t.kapat?.(); process.exit(0);
