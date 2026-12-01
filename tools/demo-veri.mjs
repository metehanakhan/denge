#!/usr/bin/env node
// Demo veri üreticisi (komut satırı): 45 günlük gerçekçi veriyi Denge yedeği biçiminde yazar.
// Üreticinin kendisi js/demo.js'te (uygulama ?demo=1 ile Daha > Hakkında'dan aynı veriyi yükler).
//   node tools/demo-veri.mjs                → ./denge-demo.json
//   node tools/demo-veri.mjs cikti.json     → verilen dosyaya
//   node tools/demo-veri.mjs --gun 30       → 30 günlük
import { writeFile } from 'node:fs/promises';
import { demoVeri } from '../js/demo.js';

const arg = process.argv.slice(2);
const gi = arg.indexOf('--gun');
const gun = gi >= 0 ? Math.max(1, +arg[gi + 1] || 45) : 45;
const dosya = arg.find((x, i) => !x.startsWith('--') && arg[i - 1] !== '--gun') || 'denge-demo.json';
const veri = demoVeri({ gun });
await writeFile(dosya, JSON.stringify({ uygulama: 'denge', tarih: new Date().toISOString(), veri }, null, 1));
const tart = veri.tarti;
console.log(`${dosya}: ${gun} gün · ${tart.length} tartı (${tart[0].kg} → ${tart.at(-1).kg} kg) · ${veri.olcum.length} ölçü günü · ${veri.antrenman.gecmis.length} antrenman`);
