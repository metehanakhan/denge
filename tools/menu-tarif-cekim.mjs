#!/usr/bin/env node
// Menü ve tarif ekranları onay görüntüleri (22 Aralık 2026). Profil tools/profiller.mjs "demo" (yapay veri).
//   node tools/menu-tarif-cekim.mjs [--genislik 412] [--tema koyu|acik]
//   → docs/tasarim/onay/menu-tarif/<sahne>-<genislik>-<tema>.png ve rapor-<genislik>-<tema>.json (taşma, kelime, konsol hatası)
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const al = (ad) => { const i = argv.indexOf('--' + ad); return i < 0 ? null : argv[i + 1]; };
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'menu-tarif');
await mkdir(CIKTI, { recursive: true });
const Gler = al('genislik') ? [Number(al('genislik'))] : [360, 412];
const H = "const H = await import('/js/haftalikEkran.js'); const { store, anahtar } = await import('/js/store.js'); const a = anahtar();";
const M = "const M = await import('/js/menuEkran.js'); const { store, anahtar } = await import('/js/store.js'); const a = anahtar();";
const dokun = (s) => `const b = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor)')].at(-1).querySelector(${JSON.stringify(s)}); if (!b) throw new Error('yok: ' + ${JSON.stringify(s)}); b.click();`;
const kaydir = (s) => `const g = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa-govde')].at(-1); const b = g.querySelector(${JSON.stringify(s)}); g.scrollTop += b.getBoundingClientRect().top - g.getBoundingClientRect().top - 12;`;
// [ad, adımlar, tam sayfa mı]; '/' ile başlayan adım rota
const SAHNE = [
  ['01-menuler', [`${M} M.menuListesiAc(a);`]],
  ['02-menuler-suzgec', [`${M} M.menuListesiAc(a);`, dokun('[data-suz="pratik"]'), dokun('[data-suz="butce"]')]],
  ['03-menu', [`${M} M.menuDetayAc('vegan-ev', a);`], true],
  ['04-gun-sec', [`${M} M.menuDetayAc('vegan-ev', a);`, dokun('[data-haftaya]')]],
  ['05-haftalik-tek-gun', [`${M} M.menuDetayAc('vegan-ev', a);`, dokun('[data-haftaya]'), dokun('[data-gun]'), `${H} document.querySelectorAll('.sayfa-arka').forEach((x) => x.remove()); H.haftalikMenuAc();`]],
  ['06-haftalik-dolu', [`${H} H.haftalikMenuAc();`, dokun('[data-bos-doldur], [data-doldur]')], true],
  ['07-alisveris', [`${H} H.alisverisAc();`]],
  ['08-tarifler', [`${H} H.kutuphaneAc();`]],
  ['09-tarifler-suzgec', [`${H} H.kutuphaneAc();`, dokun('[data-etiket="hizli"]'), dokun('[data-etiket="vegan"]')]],
  ['10-klasikler', [`${H} H.kutuphaneAc();`, dokun('[data-tarif-tur="klasik"]')]],
  ['11-tarif', [`${H} H.tarifDetayAc('hindi-sote');`], true],
  ['12-tarif-fotografli', [`${H} H.tarifDetayAc('firin-kofte');`], true],
  ['13-tercih', [`${M} M.tercihSayfasiAc();`, dokun('[data-diyet="vejetaryen"]'), dokun('[data-kacin="gluten"]')]],
  ['14-menuler-tercihli', [`${M} M.menuListesiAc(a);`]],
  ['15-tercih-sifir', [`${M} (await import('/js/alerjen.js')).tercihYaz({}); M.tercihSayfasiAc();`]],
  ['16-yemek-ekle', [`const y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); y.yemekEkleAc({ tarih: anahtar(), ogun: 'aksam' });`, `await new Promise((r) => setTimeout(r, 1200)); ${dokun('.mn-kart')}`]],

  ['17-kahvalti-ekle', [`const y = await import('/js/yemekSec.js'); const { anahtar } = await import('/js/store.js'); y.yemekEkleAc({ tarih: anahtar(), ogun: 'kahvalti' });`, `await new Promise((r) => setTimeout(r, 1200))`]],
  ['18-ogunler', [`document.querySelector('.menu-tanitim').scrollIntoView({ block: 'center' });`]],
  ['19-tarif-temsili', [`${H} H.tarifDetayAc('tavuk-sote');`]],
];
const olc = `const g = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa')].at(-1) || document.body;
  const gor = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  return { tasma: document.documentElement.scrollWidth > innerWidth || [...g.querySelectorAll('.sayfa-govde')].some((x) => x.scrollWidth > x.clientWidth + 1), kelime: (g.innerText.match(/[\\p{L}\\p{N}][\\p{L}\\p{N}'’.,%-]*/gu) || []).length,
    kucuk: [...g.querySelectorAll('button')].filter(gor).filter((e) => e.getBoundingClientRect().height < 40).map((e) => (e.getAttribute('aria-label') || e.textContent).trim().slice(0, 30)).slice(0, 12),
    kirikGorsel: [...g.querySelectorAll('img')].filter((i) => i.complete && !i.naturalWidth).map((i) => i.getAttribute('src')) };`;
let hata = 0;
for (const G of Gler) {
  const t = await tarayiciAc({ genislik: G, yukseklik: G <= 360 ? 640 : 915, olcek: 2 });
  for (const tema of ['koyu', 'acik'].filter((x) => !al('tema') || x === al('tema'))) {
    const rapor = {};
    await t.git('/?hazirla#/daha'); await profilYukle(t.js, 'demo', tema);
    await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.tema = '${tema}'; delete s.haftalikPlan; delete s.yemekTercih; delete s.alisveris; });`);
    let n = 0;
    for (const [ad, adimlar, tam] of SAHNE) {
      try {
        await t.git(`/?mt=${G}${tema}${++n}#/ogunler`); await bekle(700);
        for (const k of adimlar) { await t.js(k); await bekle(650); }
        await t.js("await Promise.all([...document.images].filter((i) => !i.complete && i.loading !== 'lazy').map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 1500); })));");
        rapor[ad] = await t.js(olc);
        await writeFile(join(CIKTI, `${ad}-${G}-${tema}.png`), await t.goruntu());
        if (tam) {
          // Uzun sayfa: gövde açılıp tek görüntü
          const boy = await t.js("const g = [...document.querySelectorAll('.sayfa-arka:not(.kapaniyor) .sayfa-govde')].at(-1); g.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); g.querySelectorAll('details').forEach((d) => { d.open = true; }); return Math.min(4200, g.scrollHeight + 90);");
          await t.boyut(G, boy); await bekle(900);
          await writeFile(join(CIKTI, `${ad}-tam-${G}-${tema}.png`), await t.goruntu());
          await t.boyut(G, G <= 360 ? 640 : 915);
        }
        if (rapor[ad].tasma || rapor[ad].kirikGorsel.length) { hata++; console.log('  !', ad, G, tema, JSON.stringify(rapor[ad])); }
      } catch (e) { hata++; rapor[ad] = { hata: e.message }; console.log(`  ! ${ad} ${G} ${tema}: ${e.message}`); }
    }
    rapor.konsol = [...new Set(t.hatalar)].slice(0, 10);
    await writeFile(join(CIKTI, `rapor-${G}-${tema}.json`), JSON.stringify(rapor, null, 1));
    console.log(G, tema, 'konsol hatası', t.hatalar.length);
  }
  await t.kapat();
}
if (hata) process.exitCode = 1;
