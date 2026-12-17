#!/usr/bin/env node
// Tasarım onayı görüntüleri (CLAUDE.md "Tasarım onayı"), 17 Aralık ürün içerik bölümü (js/urunIcerik.js), porsiyon sayfasında:
//   bugun     bugünkü veriyle (doymuş yağ, kaynak; içindekiler ve katkılar manifestte henüz yok): Ülker Çokonat
//   icecek    içecek: 100 ml, kutu ve şişe sütunları
//   gercek    gerçek içerik verisiyle (içindekiler açık, katkı açıklaması açık): Starbucks Chilled Classics Skinny Latte
//   ornek     görsel penceresinin ekleyeceği alanlarla ÖRNEK veri (içindekiler açık, alerjen, iz, katkı çipi açık, NOVA,
//             Nutri-Score, rozetler): yerleşimin onayı için; değerler gerçek ürünün değil
// 412 ve 360 px, Gece (koyu) ve Gün (açık): docs/tasarim/onay/icerik-<yer>-<px>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { BINME_JS } from './binme-tarama.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay');
await mkdir(CIKTI, { recursive: true });
const arg = process.argv.slice(2);
const GENISLIK = [412, 360].filter((g) => !arg.some((a) => /^\d+$/.test(a)) || arg.includes(String(g)));
const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
const ORNEK = { dy: 18, ic: 'Şeker, buğday unu, bitkisel yağ (palm), kakao yağı, süt tozu, fındık (%5), kakao tozu, peynir altı suyu tozu, emülgatörler (soya lesitini, E476), kabartıcı (E500), tuz, aroma verici (vanilin)', al: ['buğday', 'süt', 'fındık', 'soya'], iz: ['yer fıstığı', 'susam'], ka: ['E322', 'E476', 'E500'], nv: 4, ns: 'e', pm: true, vj: true, kn: 'off' };
const urunAc = (re, ornek) => `const { FOODS, paketliYukle } = await import('/js/foods.js'); await paketliYukle();
  const b = FOODS.find((x) => ${re}.test(x.ad) && x.barkod !== undefined);
  ${ornek ? `const m = await import('/js/urunDetay.js'); m.DETAY[b.id] = ${JSON.stringify(ORNEK)};` : ''}
  (await import('/js/yemekSec.js')).porsiyonAc(b, { tarih: (await import('/js/store.js')).anahtar(), ogun: 'ara' }); return b.ad;`;
const YERLER = {
  bugun: { ac: urunAc('/^Ülker Çokonat$/') },
  icecek: { ac: urunAc('/^Coca-Cola Orijinal Tat Daha Az Kalori Pet$/') },
  // Gerçek içerik verisi (görsel oturumunun b97ecdcc partisi): içindekiler, alerjen, katkı sözlüğü, NOVA, Nutri-Score
  gercek: { ac: urunAc('/^Starbucks Chilled Classics Skinny Latte$/'), sonra: `const s = ${sonSayfa}; s.querySelector('.ui-acilir')?.setAttribute('open', ''); s.querySelector('[data-katki="E407"]')?.click(); s.querySelector('.urun-icerik')?.scrollIntoView({ block: 'start' }); return 1;` },
  ornek: { ac: urunAc('/^Ülker Çokonat$/', true), sonra: `const s = ${sonSayfa}; s.querySelector('.ui-acilir')?.setAttribute('open', ''); s.querySelector('[data-katki="E476"]')?.click(); return 1;` },
};
const secili = Object.entries(YERLER).filter(([a]) => !arg.some((x) => !/^\d+$/.test(x)) || arg.includes(a));
const hata = [];
for (const g of GENISLIK) {
  const t = await tarayiciAc({ genislik: g, yukseklik: 860, olcek: 2 });
  const { js, git } = t;
  let n = 0;
  for (const tema of ['koyu', 'acik']) {
    const temaAd = tema === 'koyu' ? 'gece' : 'gun';
    for (const [ad, y] of secili) {
      await git(`/?hazirla=${++n}#/daha`);
      await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
        const v = d.demoVeri(); v.profil.tema = '${tema}'; store.iceAktar(JSON.stringify(v));
        store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
      await git(`/?c=${++n}#/bugun`);
      await bekle(900);
      await js(y.ac);
      for (let i = 0; i < 40 && !(await js(`return !!${sonSayfa}.querySelector('.urun-icerik')`)); i++) await bekle(100);
      if (y.sonra) { await js(y.sonra); await bekle(200); }
      await js(`const s = ${sonSayfa}; const k = s.querySelector('.urun-icerik'); const g = s.querySelector('.sayfa-govde'); g.scrollBy(0, k.getBoundingClientRect().top - s.querySelector('.sayfa-bas').getBoundingClientRect().bottom - 12); return 1;`);
      await bekle(300);
      const tasma = await js(`const s = ${sonSayfa}; const w = document.documentElement.clientWidth; return [...s.querySelectorAll('.urun-icerik *')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.cip-sira'); }).slice(0, 4).map((e) => e.className || e.tagName).join(' | ')`);
      if (tasma) hata.push(`${ad} ${g} ${temaAd}: taşma ${tasma}`);
      // Üst üste binen yazı (tools/binme-tarama.mjs)
      for (const x of await js(`return ${BINME_JS}`)) hata.push(`${ad} ${g} ${temaAd}: ${x}`);
      await writeFile(join(CIKTI, `icerik-${ad}-${g}-${temaAd}.png`), await t.goruntu());
      console.log(`  ✓ icerik-${ad}-${g}-${temaAd}`);
    }
  }
  hata.push(...new Set(t.hatalar));
  await t.kapat();
}
console.log(hata.length ? `sorun ${hata.length}:\n  ${hata.slice(0, 12).join('\n  ')}` : 'taşma yok, binme yok, konsol hatası yok');
