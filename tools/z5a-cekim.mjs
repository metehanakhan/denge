#!/usr/bin/env node
// Z5a onay görüntüleri: yemek ekle aramasında "urfa", "adana", "tavuk şiş" sonuçları. Profil 'yeni' (son kullanılan yok),
// 390 px, Gece ve Gün. Önce/sonra için eski ağaç --kok ile sunulur (ör. git archive on/1.16.0 ile açılmış klasör).
//   node tools/z5a-cekim.mjs                         → docs/tasarim/onay/z5a/<sorgu>-sonra-390-<gece|gun>.png
//   node tools/z5a-cekim.mjs --kok <klasör> --once   → docs/tasarim/onay/z5a/<sorgu>-once-390-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const kokI = argv.indexOf('--kok');
const kok = kokI >= 0 ? resolve(argv[kokI + 1]) : KOK;
const etiket = argv.includes('--once') ? 'once' : 'sonra';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'z5a');
await mkdir(CIKTI, { recursive: true });

const SORGULAR = [['urfa', 'urfa'], ['adana', 'adana'], ['tavuk-sis', 'tavuk şiş']];
const G = 390;
const t = await tarayiciAc({ genislik: G, yukseklik: 844, olcek: 2, kok });
const { js, git, boyut } = t;
let n = 0;
for (const tema of ['koyu', 'acik']) for (const [ad, sorgu] of SORGULAR) {
  await boyut(G, 844, 2, true);
  await git(`/?h=${++n}#/daha`); await bekle(400);
  await profilYukle(js, 'yeni', tema);
  await git(`/?c=${++n}#/ogunler`); await bekle(900);
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ogle' });
    await new Promise((r) => setTimeout(r, 600));
    const g = document.querySelector('.sayfa [data-ara]'); g.value = ${JSON.stringify(sorgu)}; g.dispatchEvent(new Event('input', { bubbles: true }));`);
  await bekle(900);
  await writeFile(join(CIKTI, `${ad}-${etiket}-${G}-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
  console.log('✓', ad, etiket, tema);
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + t.hatalar.join('\n'));
await t.kapat();
