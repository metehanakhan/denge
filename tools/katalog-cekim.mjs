#!/usr/bin/env node
// Tasarım onayı görüntüleri (CLAUDE.md "Tasarım onayı"), 17 Aralık katalog ve öğün seçimi işi:
//   ayrinti   tarifli yemeğin ayrıntı sayfası: öğün seçici yapışkan altta, düğme "Akşam'a ekle"
//   porsiyon  markalı ürünün porsiyon sayfası: OFF atfı, lif, şeker ve sodyum satırı, "Akşam'a ekle" (fotoğraf birleşimde gelir)
//   marka     yemek seçicide "ülker" araması: listede 40 px ürün fotoğrafları
//   kategori  yemek seçici, Kek & Kurabiye sekmesi (yeni kategori çipleri)
//   lif       Öğünler gün özeti: lif toplamı ve hedef (kadında 25 g, erkekte 30 g; satır önceden vardı)
//   salata    ikinci dalga: "sezar" araması, soslu ve sossuz porsiyon ayrı kayıt
//   pasta     ikinci dalga: "pasta" araması, dilim pastalar (temsilî fotoğraf ya da kategori simgesi)
//   zincir    "starbucks" araması: kafe zinciri ürünleri, markası satırda
//   zincir-ayrinti  Starbucks cheesecake ayrıntısı: temsilî fotoğraf, "Yaklaşık değer" notu
//   zincir-porsiyon Kahve Dünyası brownie porsiyon sayfası (fotoğrafsız): "Yaklaşık değer" notu
// Yalnız bazı yerler: node tools/katalog-cekim.mjs salata pasta
// Demo verisi (yapay), 390×844, Gece (koyu) ve Gün (açık): docs/tasarim/onay/katalog-<yer>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 390, yukseklik: 844, olcek: 2 });
const { js, git } = t;
let n = 0;
const sonSayfa = `[...document.querySelectorAll('.sayfa')].pop()`;
async function hazirla(tema) {
  await git(`/?hazirla=${++n}#/daha`);
  await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
    const v = d.demoVeri(); v.profil.tema = '${tema}'; v.ipucu = { ...(v.ipucu || {}), yogunluk: true }; store.iceAktar(JSON.stringify(v));
    store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
  await git(`/?c=${++n}#/bugun`);
  await bekle(900);
  await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`);
  await bekle(500);
}
const ara = (q) => js(`const i = ${sonSayfa}.querySelector('[data-ara]'); i.value = ${JSON.stringify(q)}; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`).then(() => bekle(500));
const resimBekle = () => js(`await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); return 1;`);

const YERLER = {
  async ayrinti() { await ara('mercimek çorbası'); await js(`${sonSayfa}.querySelector('[data-besin="mercimek-corbasi"]').click()`); await bekle(1200); },
  async porsiyon() {
    await ara('ülker çokonat');
    await js(`const b = ${sonSayfa}.querySelector('[data-liste] [data-besin]'); b.click(); return b.dataset.besin`);
    await bekle(1200);
  },
  async marka() { await ara('ülker'); },
  // Öğünler gün özeti: lif toplamı ve yeni hedef (kadında 25 g, erkekte 30 g); satır önceden vardı, yalnız hedef değişti
  async lif() {
    await git(`/?lif=${++n}#/ogunler`);
    await bekle(1200);
    await js(`document.querySelector('.ogun-ozet .oo-alt').scrollIntoView({ block: 'center' }); return 1;`);
    await bekle(500);
  },
  async salata() { await ara('sezar'); },
  async pasta() { await ara('pasta'); },
  async zincir() { await ara('starbucks'); },
  async 'zincir-ayrinti'() { await ara('starbucks cheesecake'); await js(`${sonSayfa}.querySelector('[data-besin="starbucks-cheesecake"]').click(); return 1;`); await bekle(1200); },
  async 'zincir-porsiyon'() { await ara('kahve dünyası brownie'); await js(`${sonSayfa}.querySelector('[data-besin="kahve-dunyasi-brownie"]').click(); return 1;`); await bekle(1200); },
  async kategori() { await js(`${sonSayfa}.querySelector('[data-sekme="Kek & Kurabiye"]').scrollIntoView({ inline: 'center' }); ${sonSayfa}.querySelector('[data-sekme="Kek & Kurabiye"]').click(); return 1;`); await bekle(500); },
};
for (const tema of ['koyu', 'acik']) {
  const temaAd = tema === 'koyu' ? 'gece' : 'gun';
  for (const [ad, ac] of Object.entries(YERLER).filter(([a]) => !process.argv[2] || process.argv.slice(2).includes(a))) {
    await hazirla(tema);
    await ac();
    await resimBekle(); await bekle(300);
    await writeFile(join(CIKTI, `katalog-${ad}-${temaAd}.png`), await t.goruntu());
    console.log(`  ✓ katalog-${ad}-${temaAd}`);
  }
}
console.log(`konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 8).join('\n  ') : ''}`);
await t.kapat();
