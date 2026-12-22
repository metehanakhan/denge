#!/usr/bin/env node
// 1.20.2 onay görüntüleri: Hatırlatmalar (Y-15, akıllı saat), parolalı yedek, Hakkında kaynakları (Y-18). Yapay profiller.
//   node tools/1202-hatirlatma-cekim.mjs → docs/tasarim/onay/1202-hatirlatma/<ekran>-<genişlik>-<tema>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-hatirlatma');
await mkdir(CIKTI, { recursive: true });
const tikla = (s) => `document.querySelector(${JSON.stringify(s)}).click();`;
const OGREN = `const { store, anahtar, gunEkle } = await import('/js/store.js'); const k = (saat) => [{ id: 'h' + Math.random(), ad: 'Örnek öğün', k: 500, p: 20, c: 50, f: 15, saat }];
  store.guncelle((s) => { for (let i = 1; i <= 10; i++) s.gunler[gunEkle(anahtar(), -i)] = { ogun: { kahvalti: [], ogle: k(14), aksam: k(19), ara: [] }, su: 0, hareket: [], adim: 0 };
    s.hatirlatmaAkilli = true; s.hatirlatma = { aksam: { acik: true, saat: '21:15' }, su: { acik: true, bas: '10:00', bit: '20:00', aralik: 2 } }; });`;
const SOR = `const Y = await import('/js/yedekSifre.js'); const { store } = await import('/js/store.js'); Y.parolaylaAc(await Y.sifrele(store.disaAktar(), 'ornek parola 1'));
  await new Promise((r) => setTimeout(r, 500)); document.querySelector('#ps-ac').value = 'baska parola'; ${tikla('[data-ps-form] [type="submit"]')} await new Promise((r) => setTimeout(r, 1500));`;
const EKRANLAR = [
  { id: 'hatirlatma', ac: tikla('[data-e="hatirlatma"]'), hepsi: true },
  { id: 'hatirlatma-ogren', once: OGREN, ac: tikla('[data-e="hatirlatma"]'), sonra: `document.querySelector('.sayfa [data-kaydet]').scrollIntoView();` },
  { id: 'yedek-parola', ac: `(await import('/js/sayfalar.js')).yedekAl();`, sonra: `document.querySelector('.ps-kutu').open = true; document.querySelector('#ps-1').value = 'ornek parola'; document.querySelector('#ps-2').value = 'ornek'; ${tikla('.sayfa [data-al]')}` },
  { id: 'parola-sor', ac: SOR },
  { id: 'foto-kaynaklari', ac: `await (await import('/js/yemekGorsel.js')).fotoKaynaklariAc();` },
  { id: 'hakkinda', ac: tikla('[data-e="hakkinda"]'), sonra: `const d = document.querySelector('.hk-kaynak'); d.open = true; d.scrollIntoView({ block: 'center' });` },
];
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
let n = 0;
for (const [g, h, tema, cift] of [[360, 780, 'koyu', 0], [412, 915, 'acik', 0], [412, 915, 'koyu', 1], [360, 780, 'acik', 1]]) {
  await t.boyut(g, h, 2, true);
  for (const e of EKRANLAR.filter((x) => !cift || x.hepsi)) {
    await t.git(`/?h=${++n}#/daha`); await bekle(300);
    await profilYukle(t.js, 'yeni', tema);
    if (e.once) await t.js(e.once);
    await t.git(`/?c=${++n}#/daha`); await bekle(500);
    await t.js(e.ac); await bekle(900);
    if (e.sonra) { await t.js(e.sonra); await bekle(500); }
    await writeFile(join(CIKTI, `${e.id}-${g}-${tema}.png`), await t.goruntu());
  }
}
console.log(`${n / 2} görüntü · konsol hatası: ${t.hatalar.length} ${[...new Set(t.hatalar)].slice(0, 5).join('\n')}`);
await t.kapat();
