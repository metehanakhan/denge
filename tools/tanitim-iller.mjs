// Tanıtımın ilk ekranındaki 81 il resmi: node tools/tanitim-iller.mjs klasör, SVG'ler PNG yapılır, sonra python3 tools/tanitim-iller.py klasör img/tanitim/iller.webp
// Dar bölgelerde resimler birbirini iterek yer açar.
import { mkdirSync, writeFileSync } from 'node:fs';
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
const { IL, HARITA } = await import('../js/turkiyeIller.js'), { sahneAdresi } = await import('../js/turkiyeCizim.js'), { UNLU } = await import('../js/turkiyeTanitim.js');
{
  const E = 404, u = (HARITA.w + 20) / E, X = (x) => 4 + (x + 10) / u, Y = (y) => 280 - (HARITA.h / 2 - y) / u, l = Object.values(IL).map((i) => ({ p: i.plaka, x: X(i.ax), y: Y(i.ay), x0: X(i.ax), y0: Y(i.ay), r: Math.min(9.4, Math.max(7, i.en / u * 0.36)) }));
  for (let k = 0; k < 160; k++) { for (const a of l) { for (const b of l) { if (a === b) continue; const dx = a.x - b.x, dy = a.y - b.y, m = Math.hypot(dx, dy) || 0.1, e = a.r + b.r + 1.6 - m; if (e > 0) { a.x += (dx / m) * e * 0.25; a.y += (dy / m) * e * 0.25; } } a.x += (a.x0 - a.x) * 0.04; a.y += (a.y0 - a.y) * 0.04; } }
  // Her il ayrı SVG'dir; yer ve yarıçaplar iller.json'dadır. İkisini tools/tanitim-iller.py tek resimde birleştirir
  const K = process.argv[2]; mkdirSync(K, { recursive: true }); for (const i of Object.values(IL)) writeFileSync(`${K}/${i.plaka}.svg`, decodeURIComponent(sahneAdresi(i, 'yuvarlak').replace(/^[^,]*,/, '')));
  writeFileSync(`${K}/iller.json`, JSON.stringify([...l.sort((a, b) => a.y - b.y).map((q) => [q.p, q.x, q.y, q.r, 1.3]), ...UNLU.map((q) => [...q, 3.4])]));
}
