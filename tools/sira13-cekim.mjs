#!/usr/bin/env node
// Sıra 13 (Z2 İlerleme sekmeleri) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten: yeni, demo, hamile.
//   node tools/sira13-cekim.mjs <once|sonra> [--genislik 360|390|412] [--tema gece|gun] [--profil yeni|demo|hamile] [--kok <klasör>]
//   → docs/tasarim/onay/sira13/<sekme>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   once: tek uzun İlerleme sayfası ("ilerleme"); --kok ile 7eb7e6a ağacından (git archive çıktısı)
//   sonra: dört sekme ayrı ayrı (ozet, kilo, beslenme, vucut), her biri sayfanın tamamı
// Görüntü sayfanın tamamıdır (pencere sayfa boyuna uzatılır), 1x ölçekte (dosya boyu). Saat 13:00'e sabitlenir.
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sProfil, sKok] = ['genislik', 'tema', 'profil', 'kok'].map(bayrak);
const [evre = 'sonra'] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira13-cekim.mjs <once|sonra>'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira13');
await mkdir(CIKTI, { recursive: true });

const SEKMELER = evre === 'once' ? ['ilerleme'] : ['ozet', 'kilo', 'beslenme', 'vucut'];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const PROFIL = ['yeni', 'demo', 'hamile'].filter((x) => !sProfil || x === sProfil);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
const kaldir = await saatSabitle(t, 13);
let n = 0, sayi = 0;
const denetim = [];
for (const profil of PROFIL) for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 1, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
  for (const sekme of SEKMELER) {
    await boyut(g, YUKSEKLIK[g], 1, true);
    await git(`/?c=${++n}#/ilerleme${sekme === 'ilerleme' ? '' : `?sekme=${sekme}`}`); await bekle(900);
    await js(`document.querySelector('.hk-kapat')?.click(); for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); document.querySelector('.tur-kok')?.remove(); return true;`); await bekle(300);
    if (sekme !== 'ilerleme') {
      const secili = await js(`return document.querySelector('[data-ilerleme-sekme][aria-selected="true"]')?.dataset.ilerlemeSekme || null`);
      if (secili !== sekme) denetim.push(`${profil} ${tema} ${g} ${sekme}: seçili sekme ${secili}`);
    }
    const tasma = await js(`return document.scrollingElement.scrollWidth > innerWidth + 1 ? 'yatay taşma ' + document.scrollingElement.scrollWidth : ''`);
    if (tasma) denetim.push(`${profil} ${tema} ${g} ${sekme}: ${tasma}`);
    // Sayfanın tamamı: pencereyi sayfa boyuna uzat (en çok 9000 px), çiz, geri al
    const boy = Math.min(9000, await js('return Math.ceil(document.documentElement.scrollHeight)'));
    await boyut(g, Math.max(YUKSEKLIK[g], boy), 1, true); await bekle(500);
    await writeFile(join(CIKTI, `${sekme}-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
  }
  process.stdout.write(`  ${profil} · ${tema} · ${g} ✓\n`);
}
await kaldir();
console.log(`${sayi} görüntü → docs/tasarim/onay/sira13/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (denetim.length) console.log('Denetim:\n  ' + denetim.join('\n  '));
await kapat();
process.exit(denetim.length || t.hatalar.length ? 1 : 0);
