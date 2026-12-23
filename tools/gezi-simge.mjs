#!/usr/bin/env node
// Gezi yeri çizimlerindeki damga simgelerini (simge: '…') js/turkiyeGeziSimge.js'e taşır: pasaport, büyük çizim dosyalarını indirmeden
// bütün damgaları gösterebilsin diye. Yeni il çizilince bir kez çalıştırılır: node tools/gezi-simge.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
const J = new URL('../js/', import.meta.url), YOL = new URL('turkiyeGeziSimge.js', J);
const eski = existsSync(YOL) ? (await import(YOL)).GEZI_SIMGE : {}, yeni = { ...eski };
globalThis.window ??= { addEventListener() {} }; globalThis.localStorage ??= { getItem: () => null, setItem() {} };
await import(new URL('turkiyeCizim.js', J)); const { cizimKur } = await import(new URL('turkiyeGezi.js', J));
let n = 0;
for (const f of readdirSync(J).filter((x) => /^turkiyeGezi\d+[a-z]?\.js$/.test(x))) {
  const y = new URL(f, J), m = readFileSync(y, 'utf8');
  if (!m.includes('simge: ')) continue;
  const c = cizimKur(await import(y)); // simge parça parça da yazılabilir ('M…' + DALGA): değeri çalıştırıp alırız
  const s = m.replace(/^(\s*'?([a-z0-9]+)'?: \{[^\n]*?)simge: .*?, (?=(?:ciz|renk|ust|yakin|uzaksiz|ortasiz)\b)/gm, (_, bas, id) => { if (!c[id]?.simge) throw new Error(`${f}: ${id}`); yeni[id] = c[id].simge; n++; return bas; });
  if (s !== m) writeFileSync(y, s);
}
const { GEZI_YER } = await import(new URL('turkiyeGeziYer.js', J)), sirali = Object.keys(GEZI_YER).filter((k) => yeni[k]);
writeFileSync(YOL, `// Gezi yerlerinin pasaport damgasındaki tek renk simgeleri (kendi çizimimiz; ±42 × -46..9). tools/gezi-simge.mjs yazar.\nexport const GEZI_SIMGE = {\n${sirali.map((k) => `  ${k}: '${yeni[k]}',`).join('\n')}\n};\n`);
console.log(`${n} simge taşındı, toplam ${sirali.length}; eksik: ${Object.keys(GEZI_YER).filter((k) => !yeni[k]).join(' ') || 'yok'}`);
