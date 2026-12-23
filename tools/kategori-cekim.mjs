#!/usr/bin/env node
// Tasarım onayı görüntüleri (CLAUDE.md "Tasarım onayı"), 17 Aralık kategori gezinmesi (js/katalogEkran.js):
//   izgara     yemek ekle: arama kutusunun altında kategori ızgarası (görsel, ad, ürün sayısı)
//   akilli     aynı ekran aşağıda: "Akşam'a uygun" şeridi, hazır listeler, Son / Sık yediklerin
//   sayfa      Atıştırmalık kategori sayfası: alt kategori çipleri, sıralama ve marka, iki sütunlu kartlar, "+"
//   alt        Atıştırmalık > Bisküvi, "Protein yüksek" sıralaması, Eti markası
//   koleksiyon "200 kcal altı atıştırmalık" hazır listesi
//   ev         Ev yemekleri sayfası (yemek fotoğrafları)
// Yalnız bazı yerler ya da genişlikler: node tools/kategori-cekim.mjs izgara 360
// Demo verisi (yapay), 412 ve 360 px, Gece (koyu) ve Gün (açık): docs/tasarim/onay/kategori-<yer>-<px>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { BINME_JS } from './binme-tarama.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay');
await mkdir(CIKTI, { recursive: true });
const arg = process.argv.slice(2);
const GENISLIK = [412, 360].filter((g) => !arg.some((a) => /^\d+$/.test(a)) || arg.includes(String(g)));
const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
const resimBekle = (js) => js(`await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); return 1;`);

const YERLER = {
  // 1.20.1: iki sekme. Izgara görünsün diye sekme seçicisi yapışkan üst bölümün altına kaydırılır
  async izgara(js) { await js(`const s = ${sonSayfa}; s.querySelector('[data-tur="yemek"]')?.click(); return 1;`); await bekle(300); await js(`const s = ${sonSayfa}; const t = s.querySelector('.kt-tur'); const ust = s.querySelector('.ye-ust').getBoundingClientRect().bottom; s.querySelector('.sayfa-govde').scrollBy(0, t.getBoundingClientRect().top - ust - 12); return 1;`); },
  async urun(js) { await js(`const s = ${sonSayfa}; s.querySelector('[data-tur="urun"]')?.click(); return 1;`); await bekle(300); await js(`const s = ${sonSayfa}; const t = s.querySelector('.kt-tur'); const ust = s.querySelector('.ye-ust').getBoundingClientRect().bottom; s.querySelector('.sayfa-govde').scrollBy(0, t.getBoundingClientRect().top - ust - 12); return 1;`); },
  async urunalt(js) { await js(`const s = ${sonSayfa}; s.querySelector('[data-tur="urun"]')?.click(); return 1;`); await bekle(300); await js(`${sonSayfa}.querySelector('[data-kat-ac="icecek"]').click(); return 1;`); await bekle(900); await js(`${sonSayfa}.querySelector('[data-alt="su"]')?.click(); return 1;`); await bekle(700); },
  async arama(js) { await js(`const i = ${sonSayfa}.querySelector('[data-ara]'); i.focus(); i.value = 'çikolata'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`); await bekle(700); await js(`const s = ${sonSayfa}; const g = s.querySelector('.ye-grup:nth-of-type(n)'); const h = [...s.querySelectorAll('.ye-grup')][1]; const ust = s.querySelector('.ye-ust').getBoundingClientRect().bottom; if (h) s.querySelector('.sayfa-govde').scrollBy(0, h.getBoundingClientRect().top - ust - 220); return 1;`); },
  // Şeridin başlığı yapışkan üst bölümün (arama ve öğün) hemen altına gelsin
  // 1.20.1: hazır menü şeridi ve süzgeçler; şeridin başlığı yapışkan üst bölümün altına
  async menu(js) { await js(`const s = ${sonSayfa}; s.querySelector('[data-tur="yemek"]')?.click(); return 1;`); await bekle(400); await js(`const s = ${sonSayfa}; const h = s.querySelector('.mn-serit').previousElementSibling; const g = s.querySelector('.sayfa-govde'); const ust = s.querySelector('.ye-ust').getBoundingClientRect().bottom; g.scrollBy(0, h.getBoundingClientRect().top - ust - 12); return 1;`); await bekle(500); },
  async menudetay(js) { await YERLER.menu(js); await js(`${sonSayfa}.querySelector('[data-menu-set]').click(); return 1;`); await bekle(900); },
  async suzgec(js) { await js(`const s = ${sonSayfa}; s.querySelector('[data-tur="urun"]')?.click(); return 1;`); await bekle(400); await js(`${sonSayfa}.querySelector('[data-suzgec="protein"]').click(); return 1;`); await bekle(1500); },
  async suzgec2(js) { await YERLER.suzgec(js); await js(`${sonSayfa}.querySelector('[data-sz-secici] [data-suzgec="sekersiz"]').click(); return 1;`); await bekle(900); },
  async sayfa(js) { await js(`${sonSayfa}.querySelector('[data-kat-ac="atistirmalik"]').click(); return 1;`); await bekle(900); },
  async alt(js) {
    await js(`${sonSayfa}.querySelector('[data-tur="urun"]')?.click(); return 1;`); await bekle(300);
    await js(`${sonSayfa}.querySelector('[data-kat-ac="atistirmalik"]').click(); return 1;`); await bekle(900);
    await js(`const s = ${sonSayfa}; s.querySelector('[data-alt="biskuvi"]').click(); return 1;`); await bekle(300);
    for (const [sec, id] of [['sira', 'protein'], ['marka', 'Eti']]) {
      await js(`${sonSayfa}.querySelector('[data-sec="${sec}"]').click(); return 1;`); await bekle(500);
      await js(`document.querySelector('.kt-secenekler [data-id="${id}"]').click(); return 1;`); await bekle(500);
    }
    await bekle(400);
  },
  async koleksiyon(js) { await js(`${sonSayfa}.querySelector('[data-koleksiyon="k-200"]').click(); return 1;`); await bekle(900); },
  // 17 Aralık gece: yeni raflar (görsel partisi)
  async sarkuteri(js) { await js(`${sonSayfa}.querySelector('[data-kat-ac="sarkuteri"]').click(); return 1;`); await bekle(900); },
  async hazir(js) { await js(`${sonSayfa}.querySelector('[data-kat-ac="hazir"]').click(); return 1;`); await bekle(900); },
  async tahil(js) { await js(`${sonSayfa}.querySelector('[data-kat-ac="tahil"]').click(); return 1;`); await bekle(900); },
  async ev(js) { await js(`${sonSayfa}.querySelector('[data-kat-ac="ev"]').click(); return 1;`); await bekle(900); },
};
const secili = Object.entries(YERLER).filter(([a]) => !arg.some((x) => !/^\d+$/.test(x)) || arg.includes(a));
let hata = [];
for (const g of GENISLIK) {
  const t = await tarayiciAc({ genislik: g, yukseklik: 860, olcek: 2 });
  const { js, git } = t;
  let n = 0;
  for (const tema of ['koyu', 'acik']) {
    const temaAd = tema === 'koyu' ? 'gece' : 'gun';
    for (const [ad, ac] of secili) {
      await git(`/?hazirla=${++n}#/daha`);
      await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
        const v = d.demoVeri(); v.profil.tema = '${tema}'; v.ipucu = { ...(v.ipucu || {}), yogunluk: true }; store.iceAktar(JSON.stringify(v));
        store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
      await git(`/?c=${++n}#/bugun`);
      await bekle(900);
      await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`);
      for (let i = 0; i < 40 && !(await js(`return !!${sonSayfa}.querySelector('.kt-kutu[data-kat-ac] .kt-sayi')?.textContent.trim()`)); i++) await bekle(100);
      await ac(js);
      await resimBekle(js); await bekle(300);
      // Yatay taşma denetimi: sayfanın içeriği ekrandan geniş olmamalı
      const tasma = await js(`const s = ${sonSayfa}; const w = document.documentElement.clientWidth; return [...s.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.cip-sira, .fav-serit, .mn-serit, .sz-sira'); }).slice(0, 4).map((e) => e.className + ':' + Math.round(e.getBoundingClientRect().right)).join(' | ')`);
      if (tasma) hata.push(`${ad} ${g} ${temaAd}: taşma ${tasma}`);
      // Üst üste binen yazı (tools/binme-tarama.mjs)
      for (const x of await js(`return ${BINME_JS}`)) hata.push(`${ad} ${g} ${temaAd}: ${x}`);
      await writeFile(join(CIKTI, `kategori-${ad}-${g}-${temaAd}.png`), await t.goruntu());
      console.log(`  ✓ kategori-${ad}-${g}-${temaAd}`);
    }
  }
  hata.push(...new Set(t.hatalar));
  await t.kapat();
}
console.log(hata.length ? `sorun ${hata.length}:\n  ${hata.slice(0, 12).join('\n  ')}` : 'taşma yok, binme yok, konsol hatası yok');
