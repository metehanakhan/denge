#!/usr/bin/env node
// 1.20.2 onay görüntüleri: paketli ürünlerin ortak tür görselleri (ambalaj fotoğrafı yok) ve paketsiz kayıtların kendi çizimlerimiz. Yapay demo profili.
//   node tools/1202-gorsel-cekim.mjs → docs/tasarim/onay/1202-gorsel/<ekran>-<genişlik>-<tema>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1202-gorsel');
await mkdir(CIKTI, { recursive: true });
const SAYFA = `[...document.querySelectorAll('.sayfa')].pop()`;
const YER = `{ tarih: (await import('/js/store.js')).anahtar(), ogun: 'ara' }`;
const URUNLER = `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle(); await (await import('/js/yemekSec.js')).ambalajYukle?.();`;
const ara = (q) => `${URUNLER} (await import('/js/yemekSec.js')).yemekEkleAc(${YER}); await new Promise((r) => setTimeout(r, 700));
  const i = ${SAYFA}.querySelector('[data-ara]'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input', { bubbles: true }));`;
const ayrinti = (sart) => `${URUNLER} const b = FOODS.find((x) => x.barkod !== undefined && ${sart}); (await import('/js/yemekSec.js')).porsiyonAc(b, ${YER});`;
// Katalogda paketli ürün rafı: arama ekranı yerine market ağacındaki ilk uygun üst kategori
const raf = (ust) => `${URUNLER} const K = await import('/js/katalogEkran.js'); await K.agacYukle(); K.kategoriAc({ ust: ${JSON.stringify(ust)}, tur: 'urun', ogunAl: () => 'ara', besinAc: () => {}, hizliEkle: () => {} });`;
// Paketsiz kaydın ayrıntı sayfası: kendi çizimimiz kapak
const yemek = (id) => `const { FOODS } = await import('/js/foods.js'); (await import('/js/besinAyrinti.js')).besinAyrintiAc(FOODS.find((x) => x.id === '${id}'), ${YER});`;
const E = {
  cikolata: ara('milka'), kuruyemis: ara('fındık'), icecek: ara('cappy'),
  raf: raf('atistirmalik'),
  icecekler: ara('çay'), pastalar: ara('pasta'), corbalar: ara('çorbası'), salatalar: ara('salata'), makarnalar: ara('makarna'), kebaplar: ara('kebap'), dolmalar: ara('dolma'), borekler: ara('börek'),
  ayran: yemek('ayran'), pasta: yemek('cilekli-pasta'), makarna: yemek('spagetti-bolonez'), baklava: yemek('sobiyet'), kebap: yemek('urfa-porsiyon'), cokertme: yemek('cokertme-kebabi'),
  temsili: ayrinti(`x.gt === 'cikolata-bitter'`), ambalaj: ayrinti(`!x.gt && /gofret/i.test(x.ad)`),
};
const CEKIM = [
  ['icecekler', 412, 'koyu'], ['pastalar', 412, 'acik'], ['corbalar', 412, 'koyu'], ['salatalar', 412, 'acik'], ['makarnalar', 412, 'koyu'], ['pastalar', 360, 'koyu'], ['kebaplar', 412, 'koyu'], ['dolmalar', 412, 'acik'], ['borekler', 360, 'koyu'], ['kebap', 412, 'acik'], ['icecekler', 360, 'acik'],
  ['ayran', 412, 'koyu'], ['ayran', 412, 'acik'], ['pasta', 412, 'koyu'], ['pasta', 412, 'acik'], ['makarna', 412, 'acik'], ['baklava', 360, 'koyu'],
  ['cikolata', 412, 'koyu'], ['cikolata', 360, 'acik'], ['kuruyemis', 412, 'acik'], ['icecek', 412, 'koyu'],
  ['raf', 412, 'koyu'], ['raf', 360, 'acik'],
  ['temsili', 412, 'koyu'], ['temsili', 412, 'acik'], ['temsili', 360, 'koyu'], ['ambalaj', 360, 'koyu'], ['ambalaj', 412, 'acik'],
];
const YUKSEKLIK = { 360: 780, 412: 915 };
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
let n = 0;
for (const [ad, g, tema] of CEKIM) {
  await t.boyut(g, YUKSEKLIK[g], 2, true);
  await t.git(`/?h=${++n}#/daha`); await bekle(300);
  await profilYukle(t.js, 'demo', tema);
  await t.git(`/?c=${n}#/bugun`); await bekle(700);
  await t.js(E[ad]); await bekle(900);
  await t.js(`await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 2500); }))); return 1;`);
  await bekle(400);
  await writeFile(join(CIKTI, `${ad}-${g}-${tema}.png`), await t.goruntu());
  console.log(`  ✓ ${ad}-${g}-${tema}`);
}
console.log(`${n} görüntü · konsol hatası: ${t.hatalar.length} ${[...new Set(t.hatalar)].slice(0, 5).join('\n')}`);
await t.kapat();
