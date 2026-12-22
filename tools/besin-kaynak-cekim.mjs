#!/usr/bin/env node
// Tasarım onayı görüntüleri (22 Aralık besin denetimi): değerin kaynağı ve "tahmini" yazısı.
//   turkiye   temel besin, Türkiye etiketleri (Kaşar peyniri)      yabanci  temel besin, yabancı tablo (Brokoli)
//   hesap     tarifinden hesaplanan yemek (Karnıyarık)             tahmini  paketli ürün, dn nedeniyle (içerik bölümü)
//   supheli   etiketteki değerleri tutmayan ürün (içerik bölümü)
// 412 ve 360 px, Gece ve Gün: docs/tasarim/onay/besin-kaynak/<yer>-<px>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'besin-kaynak');
await mkdir(CIKTI, { recursive: true });
const son = `[...document.querySelectorAll('.sayfa')].pop()`;
const ac = (bul) => `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle(); const { DETAY } = await import('/js/urunDetay.js');
  const b = FOODS.find((x) => ${bul}); (await import('/js/yemekSec.js')).porsiyonAc(b, { tarih: (await import('/js/store.js')).anahtar(), ogun: 'ara' }); return b.ad;`;
const YERLER = {
  turkiye: { ac: ac(`x.id === 'kasar-peyniri'`) },
  yabanci: { ac: ac(`x.id === 'brokoli'`) },
  hesap: { ac: `const { FOODS } = await import('/js/foods.js'); (await import('/js/besinAyrinti.js')).besinAyrintiAc(FOODS.find((x) => x.id === 'karniyarik'), { tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;` },
  tahmini: { ac: ac(`DETAY[x.id]?.dg === 't' && /hazırlanmış/.test(DETAY[x.id].dn || '')`), icerik: true },
  supheli: { ac: ac(`DETAY[x.id]?.dg === 's'`), icerik: true },
};
const hata = [];
for (const g of [412, 360]) {
  const t = await tarayiciAc({ genislik: g, yukseklik: 860, olcek: 2 });
  let n = 0;
  for (const tema of ['koyu', 'acik']) for (const [ad, y] of Object.entries(YERLER)) {
    await t.git(`/?hazirla=${++n}#/daha`);
    await t.js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js'); const v = d.demoVeri(); v.profil.tema = '${tema}'; store.iceAktar(JSON.stringify(v));
      store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
    await t.git(`/?c=${++n}#/bugun`);
    await bekle(900);
    console.log(ad, await t.js(y.ac));
    await bekle(700);
    if (y.icerik) {
      for (let i = 0; i < 40 && !(await t.js(`return !!${son}.querySelector('.urun-icerik')`)); i++) await bekle(100);
      await t.js(`const s = ${son}; const k = s.querySelector('.urun-icerik'); s.querySelector('.sayfa-govde').scrollBy(0, k.getBoundingClientRect().top - s.querySelector('.sayfa-bas').getBoundingClientRect().bottom - 12); return 1;`);
      await bekle(300);
    }
    const tasma = await t.js(`const w = document.documentElement.clientWidth; return [...${son}.querySelectorAll('.por-atif, .ba-alt, .ui-tahmin, .ui-kaynak')].filter((e) => e.getBoundingClientRect().right > w + 1).length`);
    if (tasma) hata.push(`${ad} ${g} ${tema}: taşma`);
    await writeFile(join(CIKTI, `${ad}-${g}-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
  }
  hata.push(...new Set(t.hatalar));
  await t.kapat();
}
console.log(hata.length ? `sorun ${hata.length}:\n  ${hata.join('\n  ')}` : 'taşma yok, konsol hatası yok');
