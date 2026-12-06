#!/usr/bin/env node
// G penceresi (görsel tarifler) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (yapay veri).
//   node tools/g-cekim.mjs [sahne...] [--profil yeni|demo] [--genislik 360|390|412] [--tema gece|gun]
//   → docs/tasarim/onay/gorsel/<sahne>-<genişlik>-<gece|gun>-<profil>.png
//   node tools/g-cekim.mjs galeri  → pilot 10 yemeğin ayrıntı sayfası üstü, 390 px, iki tema (galeri-<tema>-<id>.png)
// Sahneler:
//   once        Önce: yemek eklerken kısıra dokununca açılan eski porsiyon sayfası (porsiyonAc, değişmedi).
//   akis        Sonra: yemek ekle → "kısır" ara → dokun → yeni besin ayrıntı sayfası (gerçek akış).
//   malzeme     Ayrıntı sayfası, malzemeler bölümüne kaydırılmış.
//   hazirlanis  Ayrıntı sayfası, hazırlanış ve hafif hâli kutusu.
//   tencere     "Tarifin tamamı" dokunuşu: porsiyon 6, malzemeler ve kcal ölçeklenmiş.
//   adim        Adım adım pişir, 3. adım.
//   kutuphane   G3: Hafif tarifler ızgarası (fotoğraf ya da tabak çizimi).
//   tarif       G3: hafif tarif sayfası kapak fotoğrafıyla (fırın sütlaç).
//   tarif-adim  G3: hafif tarifte adım adım pişir.
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sProfil, sGenislik, sTema, sKok, sEvre] = ['profil', 'genislik', 'tema', 'kok', 'evre'].map(bayrak);
// --kok <klasör>: başka bir kod ağacını sun (önce görüntüsü için); --evre once|sonra: dosya adına eklenir (g2b/ altına)
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'gorsel');
await mkdir(CIKTI, { recursive: true });
const PILOT = ['kisir', 'mucver', 'zeytinyagli-sarma', 'zeytinyagli-taze-fasulye', 'tavuk-sote', 'mercimek-corbasi', 'domates-corbasi', 'sutlac', 'baklava', 'lahmacun'];

const ac = (id) => `const { FOODS } = await import('/js/foods.js'); const { anahtar } = await import('/js/store.js');
  const B = await import('/js/besinAyrinti.js'); const Y = await import('/js/yemekSec.js');
  B.besinAyrintiAc(FOODS.find((f) => f.id === ${JSON.stringify(id)}), { tarih: anahtar(), ogun: 'ogle', porsiyonAc: Y.porsiyonAc }); return 'açık';`;
const kaydir = (sec) => `const el = document.querySelector(${JSON.stringify(sec)}); if (!el) return 'yok'; el.scrollIntoView({ block: 'start' }); return 'kaydı';`;
const SAHNELER = {
  once: [`const { FOODS } = await import('/js/foods.js'); const { anahtar } = await import('/js/store.js'); const Y = await import('/js/yemekSec.js');
    Y.porsiyonAc(FOODS.find((f) => f.id === 'kisir'), { tarih: anahtar(), ogun: 'ogle' }); return 'eski porsiyon';`],
  akis: [`const { anahtar } = await import('/js/store.js'); const Y = await import('/js/yemekSec.js'); Y.yemekEkleAc({ tarih: anahtar(), ogun: 'ogle' }); return 'ekle';`,
    `const g = document.querySelector('.sayfa input[type="search"]'); g.value = 'kısır'; g.dispatchEvent(new Event('input', { bubbles: true })); return 'arandı';`,
    `const b = document.querySelector('[data-besin="kisir"]'); if (!b) return 'sonuç yok'; b.click(); return 'dokunuldu';`],
  malzeme: [ac('kisir'), kaydir('#ba-malz')],
  hazirlanis: [ac('kisir'), kaydir('#ba-haz')],
  tencere: [ac('kisir'), `document.querySelector('[data-tencere]').click(); return 'tencere';`, kaydir('.ba-olcek')],
  kutuphane: [`(await import('/js/haftalikEkran.js')).kutuphaneAc({}); return 'kütüphane';`],
  tarif: [`(await import('/js/haftalikEkran.js')).tarifDetayAc('firin-sutlac-az-sekerli', {}); return 'tarif';`],
  'tarif-adim': [`(await import('/js/haftalikEkran.js')).tarifDetayAc('firin-sutlac-az-sekerli', {}); return 'tarif';`, `document.querySelector('[data-adim-adim]').click(); return 'adım';`],
  // G2b önce/sonra: üç tarif, sayfa başı (tabak bütün mü) ve malzemeler (1 porsiyon ev ölçüsü)
  'g2b-kisir-ust': [ac('kisir')], 'g2b-kisir-malz': [ac('kisir'), kaydir('#ba-malz')],
  'g2b-mercimek-ust': [ac('mercimek-corbasi')], 'g2b-mercimek-malz': [ac('mercimek-corbasi'), kaydir('#ba-malz')],
  'g2b-baklava-ust': [ac('baklava')], 'g2b-fasulye-ust': [ac('zeytinyagli-taze-fasulye')],
  // G4: fotoğrafsız tarifli kayıt (tabak çizimi) ve ikame malzemeli tarif
  'g4-kunefe': [ac('kunefe')], 'g4-kunefe-malz': [ac('kunefe'), kaydir('#ba-malz')],
  'foto-kaynak': [`(await import('/js/yemekGorsel.js')).fotoKaynaklariAc(); return 'kaynaklar';`],
  // Yaptım (§5.1): fotoğrafsız kayıt (karnıyarık) önce; sonra sayfada üretilen deneme fotoğrafı kaydedilip açılır
  'yaptim-once': [ac('karniyarik')],
  'yaptim-sonra': [`const c = document.createElement('canvas'); c.width = 900; c.height = 700; const x = c.getContext('2d');
    x.fillStyle = '#6b4a2f'; x.fillRect(0, 0, 900, 700); x.fillStyle = '#f4f1ea'; x.beginPath(); x.arc(450, 350, 300, 0, 7); x.fill();
    x.fillStyle = '#3c2a5a'; x.beginPath(); x.ellipse(450, 350, 210, 90, 0.3, 0, 7); x.fill(); x.fillStyle = '#c0392b'; x.beginPath(); x.ellipse(450, 345, 150, 50, 0.3, 0, 7); x.fill();
    const b = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9)); const Y = await import('/js/yaptim.js'); await Y.yaptimKaydet('y:karniyarik', b); return 'kaydedildi';`, ac('karniyarik')],
  adim: [ac('kisir'), `document.querySelector('[data-adim-adim]').click(); return 'adım';`, `document.querySelector('[data-sonraki]').click(); return '2';`, `document.querySelector('[data-sonraki]').click(); return '3';`],
};
const secili = argv.length ? argv : Object.keys(SAHNELER).filter((s) => !s.startsWith('g2b-') && !s.startsWith('g4-') && !s.startsWith('yaptim'));
const galeri = secili.includes('galeri');
const PROFILLER = ['yeni', 'demo'].filter((x) => !sProfil || x === sProfil);
const GENISLIK = galeri ? [390] : [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 640, 390: 844, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? (await import('node:path')).resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const rapor = [];
for (const profil of galeri ? ['demo'] : PROFILLER) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  const isler = galeri ? PILOT.map((id) => [`galeri-${tema}-${id}`, [ac(id)]]) : secili.filter((s) => SAHNELER[s]).map((s) => [`${s}-${g}-${tema}-${profil}`, SAHNELER[s]]);
  for (const [ad, adimlar] of isler) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/ogunler`); await bekle(900);
    const iz = [];
    for (const a of adimlar) { iz.push(await js(a)); await bekle(450); }
    await bekle(500);
    // Ölçüm: yatay taşma ve kapak fotoğrafının yüklenmesi
    const o = await js(`const s = [...document.querySelectorAll('.sayfa')].at(-1); if (!s) return {};
      const gv = s.querySelector('.sayfa-govde'), img = s.querySelector('.ba-kapak img');
      const tasan = [...s.querySelectorAll('*')].filter((e) => e.getBoundingClientRect().right > innerWidth + 0.5 && getComputedStyle(e).position !== 'fixed').map((e) => e.className || e.tagName).slice(0, 4);
      return { tasma: gv ? gv.scrollWidth - gv.clientWidth : null, tasan, foto: img ? (img.complete && img.naturalWidth > 0) : null };`);
    rapor.push(`${ad}: ${iz.join(' → ')} · taşma ${o.tasma ?? '-'} px${o.tasan?.length ? ' (' + o.tasan.join(', ') + ')' : ''} · foto ${o.foto ?? '-'}`);
    const hedef = sEvre ? join(CIKTI, 'g2b', ad.replace(/^(g2b-[a-z]+-[a-z]+)-/, `$1-${sEvre}-`) + '.png') : join(CIKTI, ad + '.png');
    if (sEvre) await mkdir(join(CIKTI, 'g2b'), { recursive: true });
    await writeFile(hedef, await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
console.log(`${sayi} görüntü → docs/tasarim/onay/gorsel/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
console.log(rapor.join('\n'));
await kapat();
