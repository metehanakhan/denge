#!/usr/bin/env node
// 1202/ilerleme onay görüntüleri: tutarlılık kartı ve kayıt takvimi, haftalık kontrolde seçim, harcama grafiği, rozet biçimleri.
//   node tools/ilerleme1202-cekim.mjs [ekran...]  → docs/tasarim/onay/1202-ilerleme/<ekran>-<412|360>-<koyu|acik>.png
// En çok 12 png: her ekran yalnız "cek" listesindeki genişlik ve temalarda çekilir. Veri yapay (demo, yeni profilleri).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const secili = process.argv.slice(2);
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-ilerleme');
await mkdir(CIKTI, { recursive: true });

export const EKRANLAR = [
  { id: 'tutarlilik', profil: 'demo', rota: 'ilerleme?sekme=ozet', hedef: '.bu-hafta', cek: [[412, 'koyu'], [360, 'acik']] },
  { id: 'tutarlilik-yeni', profil: 'yeni', rota: 'ilerleme?sekme=ozet', hedef: '.bu-hafta', cek: [[360, 'koyu']] },
  { id: 'takvim', profil: 'demo', rota: 'ilerleme?sekme=ozet', tikla: '[data-takvim-ac]', cek: [[360, 'koyu'], [412, 'acik']] },
];
const YUKSEKLIK = { 360: 780, 412: 915 };
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, kapat } = t;
let n = 0;
for (const e of EKRANLAR.filter((x) => !secili.length || secili.includes(x.id))) for (const [g, tema] of e.cek) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git('/?hazirla#/daha'); await bekle(400);
  await profilYukle(js, e.profil, tema);
  if (e.veri) { await js(e.veri); await bekle(200); }
  await git(`/?c=${++n}#/${e.rota}`); await bekle(1500);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return true;`); await bekle(400);
  if (e.hedef) { await js(`document.querySelector(${JSON.stringify(e.hedef)})?.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130);`); await bekle(300); }
  for (const s of [].concat(e.tikla || [])) { await js(`document.querySelector(${JSON.stringify(s)})?.click(); return true;`); await bekle(1000); }
  await writeFile(join(CIKTI, `${e.id}-${g}-${tema}.png`), await t.goruntu());
  process.stdout.write(`  ${e.id} ${g} ${tema}\n`);
}
console.log(`${n} görüntü, konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await kapat();
