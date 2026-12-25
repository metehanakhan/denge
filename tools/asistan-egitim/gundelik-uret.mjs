// Gündelik sohbet cevaplarını tek dosyada toplar: veri/gundelik/{konu.jsonl,genel.json,soz-cevap.jsonl,kalip.jsonl} → js/zeka/gundelik.json
import { readFileSync, writeFileSync } from 'node:fs';
import { sadelestirZ } from '../../js/mebraZeka.js';
const D = new URL('./veri/gundelik/', import.meta.url); const oku = (f) => readFileSync(new URL(f, D), 'utf8'); const satir = (f) => oku(f).trim().split('\n').map((l) => JSON.parse(l));
/** Söz sözlüğü: [kökler, ağırlıklar, nötr, sevinçli, üzgün]. Ağırlık kökün öğretilen sözlerde ne kadar seyrek geçtiğidir: seyrek söz cümleyi daha iyi anlatır */
function sozluk() {
  const U = ['soz', 'soz-ek', 'soz-yeni', 'konusma', 'konusma-yeni'].flatMap((f) => satir(`${f}.jsonl`).flatMap((x) => x.q)).map((q) => ` ${sadelestirZ(q)} `); const T = U.join('|');
  const say = (k) => { const a = k.endsWith('$') ? ` ${k.slice(0, -1)} ` : ` ${k}`; let i = -1; let c = 0; while ((i = T.indexOf(a, i + 1)) >= 0) c++; return c; };
  const ATLA = new Set(JSON.parse(oku('soz-atla.json'))); // tek başına cümleyi anlatmayan kökler: "kesin", "haftaya", "yemek"
  const COK = /^(bu (hafta|gece|sefer|aksam)|gecen (sene|yil|hafta)|butun gun|haber ver|keyfi yerin|yolunda git|sen sec|sen konus|hafta basi|her sey|ilk defa|ilk kez|helal olsun)\$?$/;
  return satir('soz-cevap.jsonl').map((x) => ({ ...x, k: x.k.filter((k) => !ATLA.has(k) && !COK.test(k)) })).filter((x) => x.k.length).map((x) => [x.k, x.k.map((k) => Math.round(10 * Math.log(U.length / (say(k) + 3))) / 10), x.n, x.p || [], x.e || []]);
}
export const uret = () => JSON.stringify({ konular: satir('konu.jsonl').map(({ id, ton, grup, c, d, dv, ak, k }) => ({ id, ton, grup, c, d, ...(dv ? { dv } : {}), ...(ak ? { ak } : {}), ...(k ? { k } : {}) })), genel: JSON.parse(oku('genel.json')), soz: sozluk(), kalip: satir('kalip.jsonl').map((x) => [x.k, x.c, x.y || 0, x.x || 0].slice(0, x.x ? 4 : x.y ? 3 : 2)) });
if (process.argv[1]?.endsWith('gundelik-uret.mjs')) { const v = uret(); writeFileSync(new URL('../../js/zeka/gundelik.json', import.meta.url), v); console.log(JSON.parse(v).konular.length, 'konu', v.length, 'karakter'); }
