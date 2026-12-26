#!/usr/bin/env node
// 1206/yemek-menusu görüntüleri: yemek listesinin rafları, arama ve ayrıntı kartı; 360 ve 320 px, Gece ve Gün.
// node tools/yemek-menusu-cekim.mjs [yer yer …] → docs/tasarim/onay/yemek-menusu/<yer>-<px>-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { BINME_JS } from './binme-tarama.mjs';
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'yemek-menusu');
await mkdir(CIKTI, { recursive: true });
const son = `[...document.querySelectorAll('.sayfa')].pop()`;
const raf = (ust, alt, kaydir = 0) => async (js) => {
  await js(`${son}.querySelector('[data-kat-ac="${ust}"]').click(); return 1;`); await bekle(900);
  if (alt) { await js(`${son}.querySelector('[data-alt="${alt}"]').click(); return 1;`); await bekle(500); }
  if (kaydir) await js(`${son}.querySelector('.sayfa-govde').scrollBy(0, ${kaydir}); return 1;`);
};
const ara = (soz) => async (js) => {
  await js(`const i = ${son}.querySelector('[data-ara]'); i.focus(); i.value = '${soz}'; i.dispatchEvent(new Event('input', { bubbles: true })); return 1;`); await bekle(900);
};
const detay = (id) => async (js) => {
  await js(`const { FOODS } = await import('/js/foods.js'); (await import('/js/besinAyrinti.js')).besinAyrintiAc(FOODS.find((x) => x.id === '${id}'), { tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`); await bekle(900);
};
// 1206: hazır menü afişleri ve Şefin menüleri
const menuler = (sonra = '') => async (js) => {
  await js(`(await import('/js/menuEkran.js')).menuListesiAc((await import('/js/store.js')).anahtar()); return 1;`); await bekle(900);
  if (sonra) { await js(sonra); await bekle(900); }
};
const menuDetay = (id, kaydir = 0) => async (js) => {
  await js(`(await import('/js/menuEkran.js')).menuDetayAc('${id}', (await import('/js/store.js')).anahtar()); return 1;`); await bekle(900);
  if (kaydir) { await js(`${son}.querySelector('.sayfa-govde').scrollBy(0, ${kaydir}); return 1;`); await bekle(300); }
};
const serit = async (js) => { await js(`const k = [...${son}.querySelectorAll('.mn-kart')].find((x) => x.querySelector('.menu-afis')); k?.scrollIntoView({ block: 'center', inline: 'center' }); return !!k;`); await bekle(700); };
const market = async (js) => { await js(`${son}.querySelector('[data-tur="urun"]').click(); return 1;`); await bekle(900); };
const YERLER = {
  'menu-liste': menuler(), ...Object.fromEntries([3, 9, 16, 24, 36, 46].map((n) => [`menu-k${n}`, menuler(`${son}.querySelectorAll('.menu-kart')[${n}].scrollIntoView({ block: 'start' }); return 1;`)])), 'menu-sef': menuler(`${son}.querySelector('[data-tur-sec="sef"]').click(); return 1;`),
  'menu-ocak': menuDetay('ocak-basi'), 'menu-ocak2': menuDetay('ocak-basi', 620), 'menu-guc': menuDetay('guc-kasesi-gunu'), 'menu-balikci': menuDetay('balikci'), serit, 'detay-guc': detay('guc-kasesi'), 'detay-incik': detay('begendili-incik'),
  katalog: async () => {}, katalog2: async (js) => { await market(js); await js(`${son}.querySelector('.kt-kutu[data-kat-ac="tahil"]').scrollIntoView({ block: 'center' }); return 1;`); await bekle(400); },
  kpeynir: raf('kahvalti', 'peynir'), ksark: raf('kahvalti', 'sarkuteri'), krecel: raf('kahvalti', 'recel'), khamur: raf('kahvalti', 'hamur'), ktost: raf('kahvalti', 'tost'), pilav: async (js) => { await market(js); await raf('tahil', null)(js); }, apirinc: ara('pirinç'), acig: ara('tavuk göğsü çiğ'), 'detay-menemen': detay('menemen'), 'detay-otlu': detay('otlu-peynir'), 'detay-etsote': detay('et-sote'), 'detay-bkofte': detay('begendili-kofte'), 'detay-palamut': detay('palamut-tava'), 'detay-kir': detay('kir-pidesi-kiymali'), 'detay-kut': detay('kut-boregi'), afirin: ara('açma'), akir: ara('kır pidesi'), ekmekler: raf('ekmek', 'simit', 420), 'detay-tas': detay('tas-kebabi'), 'menu-dugun': menuDetay('dugun'),
  sokak: raf('fastfood', 'sokak'), burger: raf('fastfood', 'burger'), kebap: raf('fastfood', 'kebap', 700), corba: raf('ev', 'corba'), et: raf('ev', 'et'), ev: raf('ev', null), bakliyat: raf('ev', 'bakliyat'),
  meze: raf('salata', 'meze'), meze2: raf('salata', 'meze', 900), yoresel: raf('ev', 'yoresel'), yumurta: raf('kahvalti', 'yumurta'), sicak: raf('kahvalti', 'sicak'), simit: raf('ekmek', 'simit'), peynir: raf('sarkuteri', 'peynir'),
  rtavuk: raf('ev', 'tavuk'), rbalik: raf('ev', 'balik'), rsebze: raf('ev', 'sebze'), et2: raf('ev', 'et', 900), cig: ara('dana kuşbaşı'), 'detay-balik': detay('levrek-izgara'), 'detay-sis': detay('kuzu-sis'),
  tserbet: raf('tatli', 'serbetli'), tpasta: raf('tatli', 'pasta', 500), tkurabiye: raf('tatli', 'kurabiye'), tsutlu: raf('tatli', 'sutlu'), twaffle: raf('tatli', 'waffle'), dkap: raf('dondurma', null),
  ikahve: raf('icecek', 'kahve'), icay: raf('icecek', 'cay'), igazli: raf('icecek', 'gazli'), isuyu: raf('icecek', 'meyve-suyu'), bowl: raf('salata', 'bowl'), pizza: raf('fastfood', 'pizza'), durum: ara('dürüm'),
  'detay-kola': detay('kola'), 'detay-kup': detay('dondurma-kup-meyveli'), 'detay-cay': detay('cay-sekersiz'), 'detay-ciger': detay('ciger-sis'), 'detay-latte': detay('latte'), 'detay-midye': detay('midye-dolma'),
  kofte: ara('köfte'), tavuk: ara('tavuk'), 'detay-burger': detay('cheeseburger'), 'detay-corba': detay('mercimek-corbasi'), 'detay-tabak': detay('biftek-balkabagi'), 'detay-ispanak': detay('ispanak-kiymali'), 'detay-baget': detay('firin-tavuk-baget'), bes: ara('tantuni'), lufer: ara('lüfer'),
};
const arg = process.argv.slice(2); const secili = Object.entries(YERLER).filter(([a]) => !arg.length || arg.includes(a)); const hata = [];
for (const g of [360, 320]) {
  const t = await tarayiciAc({ genislik: g, yukseklik: 780, olcek: 2 }); const { js, git } = t; let n = 0;
  for (const tema of ['koyu', 'acik']) for (const [ad, ac] of secili) {
    const isim = `${ad}-${g}-${tema === 'koyu' ? 'gece' : 'gun'}`;
    try {
      await git(`/?hazirla=${++n}#/daha`);
      await js(`const { store } = await import('/js/store.js'); const d = await import('/js/demo.js');
        const v = d.demoVeri(); v.profil.tema = '${tema}'; v.ipucu = { ...(v.ipucu || {}), yogunluk: true }; store.iceAktar(JSON.stringify(v));
        store.guncelle((s) => { s.tur = { bugun: true, ogunler: true, vucut: true, ilerleme: true, daha: true, menuler: true, hosgeldin: true }; });`);
      await git(`/?c=${++n}#/bugun`); await bekle(900);
      await js(`(await import('/js/yemekSec.js')).yemekEkleAc({ tarih: (await import('/js/store.js')).anahtar(), ogun: 'aksam' }); return 1;`);
      for (let i = 0; i < 40 && !(await js(`return !!${son}.querySelector('.kt-kutu[data-kat-ac] .kt-sayi')?.textContent.trim()`)); i++) await bekle(100);
      await ac(js);
      await js(`await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 3000); }))); return 1;`); await bekle(300);
      const tasma = await js(`const s = ${son}; const w = document.documentElement.clientWidth; return [...s.querySelectorAll('*')].filter((e) => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.cip-sira, .fav-serit, .mn-serit, .sz-sira'); }).slice(0, 4).map((e) => e.className + ':' + Math.round(e.getBoundingClientRect().right)).join(' | ')`);
      if (tasma) hata.push(`${isim}: taşma ${tasma}`);
      for (const x of await js(`return ${BINME_JS}`)) hata.push(`${isim}: ${x}`);
      await writeFile(join(CIKTI, `${isim}.png`), await t.goruntu()); console.log(`  ✓ ${isim}`);
    } catch (e) { hata.push(`${isim}: ${e.message}`); }
  }
  hata.push(...new Set(t.hatalar)); await t.kapat();
}
const ozet = hata.length ? `sorun ${hata.length}:\n  ${hata.slice(0, 40).join('\n  ')}` : 'taşma yok, binme yok, konsol hatası yok';
console.log(ozet); await writeFile(join(CIKTI, 'ozet.txt'), ozet + '\n');
