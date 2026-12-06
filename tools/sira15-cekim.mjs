#!/usr/bin/env node
// Sıra 15 (Y7, bakımda +2 kg erken uyarı) önce/sonra görüntüleri. Profiller yalnız tools/profiller.mjs'ten (yapay bakım
// senaryosu, gerçek ölçü yok): bakim-uyari, bakim-toparlanma, bakim-donus. Saat sabah 09:00'a sabitlenir.
//   node tools/sira15-cekim.mjs <once|sonra> [sahne...] [--genislik 360|390|412] [--tema gece|gun] [--kok <klasör>]
//   → docs/tasarim/onay/sira15/<sahne>-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü: 77b8468'in git archive çıktısı)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatBetigi } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sGenislik, sTema, sKok] = ['genislik', 'tema', 'kok'].map(bayrak);
const [evre = 'sonra', ...secili] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira15-cekim.mjs <once|sonra> [sahne...]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira15');
await mkdir(CIKTI, { recursive: true });

// hedef: görüntünün üst kenarına alınacak öğe (ilk eşleşen). Önce ağacında yeni kart yok; eski mod kartı ya da gösterge.
export const SAHNELER = [
  // Bugün: trend +2,2 kg → "2 haftalık mini toparlanma ister misin?" (dikkat kartı)
  { id: 'bugun-uyari', profil: 'bakim-uyari', hedef: '.toparlanma-kart, .mod-kart, .bolum-kalori' },
  // Kabul sonrası Bugün: göstergenin altında "Mini toparlanma, 10 gün kaldı"
  { id: 'bugun-toparlanma', profil: 'bakim-toparlanma', hedef: '.bolum-kalori' },
  // 15. gün: "Mini toparlanma bitti, hedefin yine N kcal"
  { id: 'bugun-donus', profil: 'bakim-donus', hedef: '.bolum-kalori' },
];
const GENISLIK = [360, 390, 412].filter((x) => !sGenislik || x === Number(sGenislik));
const TEMA = ['gece', 'gun'].filter((x) => !sTema || x === sTema);
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const sahneler = SAHNELER.filter((e) => !secili.length || secili.includes(e.id));

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, cdp, kapat } = t;
await cdp('Page.enable');
let n = 0, adet = 0;
const raporlar = [];
const { identifier } = await cdp('Page.addScriptToEvaluateOnNewDocument', { source: saatBetigi(9) });
for (const tema of TEMA) for (const g of GENISLIK) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  for (const e of sahneler) {
    await git(`/?hazirla=${++n}#/daha`); await bekle(300);
    await profilYukle(js, e.profil, tema === 'gece' ? 'koyu' : 'acik');
    await git(`/?c=${++n}#/bugun`); await bekle(900);
    await js(`document.documentElement.classList.add('hareketsiz'); for (const s of document.querySelectorAll('.hikaye [data-kapat], .tur-balon [data-kapat]')) s.click();`);
    for (let i = 0; i < 30 && !(await js(`return !!document.querySelector(${JSON.stringify(e.hedef)})?.offsetParent`)); i++) await bekle(100);
    await js(`const x = document.querySelector(${JSON.stringify(e.hedef)}); if (x) { const r = x.getBoundingClientRect(); window.scrollBy(0, r.top - 64); }`);
    await bekle(450);
    const yazi = await js(`const x = document.querySelector(${JSON.stringify(e.hedef)}); const s = document.querySelector('.kg-toparlanma'); return (x ? x.innerText.replace(/\\s+/g, ' ').slice(0, 170) : '(yok)') + (s ? ' | satır: ' + s.innerText : '')`);
    raporlar.push(`${e.id} ${g} ${tema}: ${yazi}`);
    await writeFile(join(CIKTI, `${e.id}-${evre}-${g}-${tema}-${e.profil}.png`), await t.goruntu()); adet++;
  }
  process.stdout.write(`  ${tema} · ${g} ✓\n`);
}
await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
console.log(`${adet} görüntü → docs/tasarim/onay/sira15/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
if (raporlar.length) console.log('Denetim:\n  ' + [...new Set(raporlar.filter((r) => / 390 gece:/.test(r)))].join('\n  '));
await kapat();
