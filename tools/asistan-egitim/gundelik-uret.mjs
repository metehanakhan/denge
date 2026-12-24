// Gündelik sohbet cevaplarını tek dosyada toplar: veri/gundelik/{konu.jsonl,genel.json} → js/zeka/gundelik.json
import { readFileSync, writeFileSync } from 'node:fs';
const D = new URL('./veri/gundelik/', import.meta.url); const oku = (f) => readFileSync(new URL(f, D), 'utf8');
export const uret = () => JSON.stringify({ konular: oku('konu.jsonl').trim().split('\n').map((l) => { const { id, ton, grup, c, d, dv, ak, k } = JSON.parse(l); return { id, ton, grup, c, d, ...(dv ? { dv } : {}), ...(ak ? { ak } : {}), ...(k ? { k } : {}) }; }), genel: JSON.parse(oku('genel.json')) });
if (process.argv[1]?.endsWith('gundelik-uret.mjs')) { const v = uret(); writeFileSync(new URL('../../js/zeka/gundelik.json', import.meta.url), v); console.log(JSON.parse(v).konular.length, 'konu', v.length, 'karakter'); }
