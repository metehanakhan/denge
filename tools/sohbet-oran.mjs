#!/usr/bin/env node
// Beden sohbeti anlama oranı: tests/veri/beden-sohbet-sorular.json'daki her soru bağlamsız sorulur, bulunan niyet
// beklenenle karşılaştırılır. Yanlışlar listelenir. Hedef ≥ %90 (tests/beden-sohbet.test.mjs aynı ölçümü yapar).
//   node tools/sohbet-oran.mjs
import { readFile } from 'node:fs/promises';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const S = await import('../js/bedenSohbet.js');
const { TABLOLAR } = await import('../js/beden-tablolari.js');
const veri = JSON.parse(await readFile(new URL('../tests/veri/beden-sohbet-sorular.json', import.meta.url), 'utf8'));
const markalar = [...new Set(TABLOLAR.map((t) => t.marka))];
function olc(liste, ad) {
  const yanlis = [];
  for (const [soru, beklenen] of liste) {
    const a = S.anla(soru, {}, markalar);
    if (a.niyet !== beklenen) yanlis.push(`${soru} → ${a.niyet} (beklenen ${beklenen}; ${a.adaylar.slice(0, 3).map(([n, p]) => `${n}:${p}`).join(' ')})`);
  }
  const n = liste.length;
  console.log(`${ad}: ${n - yanlis.length}/${n} = %${(((n - yanlis.length) / n) * 100).toFixed(1)} · niyet ${new Set(liste.map((x) => x[1])).size}`);
  if (yanlis.length) console.log(`  Yanlışlar:\n    ${yanlis.join('\n    ')}`);
  return { n, dogru: n - yanlis.length };
}
const a = olc(veri.sorular, 'Ana set');
const b = olc(veri.kor, 'Kör set');
console.log(`Toplam: %${(((a.dogru + b.dogru) / (a.n + b.n)) * 100).toFixed(1)} (${a.dogru + b.dogru}/${a.n + b.n})`);
