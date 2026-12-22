#!/usr/bin/env node
// Karşılama tasarımlarının görüntüsü: node tools/karsilama-tasarim-cekim.mjs  → docs/tasarim/onay/ilk-acilis/karsilama/<no>-<gen>-<tema>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
const C = join(KOK, 'docs', 'tasarim', 'onay', 'ilk-acilis', 'karsilama'); await mkdir(C, { recursive: true });
await Promise.all([['koyu', 390, 844], ['acik', 390, 844], ['koyu', 360, 640], ['acik', 360, 640]].map(async ([tema, g, y]) => {
  const t = await tarayiciAc({ genislik: g, yukseklik: y, olcek: 2 });
  for (const n of [1, 2, 3]) {
    await t.git(`/?s=${n}`);
    await t.js(`const { store } = await import('/js/store.js'); store.sifirla(); localStorage.removeItem('denge.kurulum'); localStorage.setItem('kiloa.tasarim', '${n}'); store.guncelle((s) => { s.profil.tema = '${tema}'; }); await new Promise((r) => setTimeout(r, 200));`);
    await t.git(`/?k=${n}#/`);
    if (g === 390 && tema === 'koyu') { await writeFile(join(C, `${n}-giris-${g}-${tema}.png`), await t.goruntu()); }
    await bekle(3200);
    await writeFile(join(C, `${n}-${g}-${tema}.png`), await t.goruntu());
    console.log(n, g, tema, await t.js("const k = document.querySelector('.k-hos').getBoundingClientRect(), d = document.querySelector('.kurulum [data-ileri]').getBoundingClientRect(); return JSON.stringify({ metinUst: Math.round(k.top), metinAlt: Math.round(k.bottom), dugme: Math.round(d.top), kayar: document.documentElement.scrollHeight - innerHeight, yatay: document.documentElement.scrollWidth - innerWidth })"));
  }
  console.log('konsol', t.hatalar.length, t.hatalar.slice(0, 3)); await t.kapat();
}));
process.exit();
