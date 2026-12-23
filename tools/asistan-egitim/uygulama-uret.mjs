// Uygulama bilgisini tek dosyada toplar: veri/uygulama/*.jsonl → js/zeka/uygulama.json
// Çalıştır: node tools/asistan-egitim/uygulama-uret.mjs
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
const D = new URL('./veri/uygulama/', import.meta.url); const cikti = new URL('../../js/zeka/uygulama.json', import.meta.url);
const l = readdirSync(D).filter((f) => f.endsWith('.jsonl')).sort().flatMap((f) => readFileSync(new URL(f, D), 'utf8').split('\n').filter(Boolean).map((x) => JSON.parse(x)));
const id = new Set(); for (const x of l) { if (id.has(x.id)) throw new Error(`aynı konu iki kez: ${x.id}`); id.add(x.id); }
const al = ({ id, ad, soz, ac, acEk, yer, ne, nasil, yok, ayrinti }) => Object.fromEntries(Object.entries({ id, ad, soz, ac, acEk, yer, ne, nasil, yok, ayrinti }).filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && !v.length)));
writeFileSync(cikti, JSON.stringify({ konular: l.map(al) }));
console.log(`${l.length} konu, ${l.reduce((a, x) => a + (x.ayrinti?.length || 0), 0)} ayrıntı`);
