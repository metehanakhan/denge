#!/usr/bin/env node
// Metin standardı (18 Aralık) önce ve sonra görüntüleri: sekiz ana ekran, demo profili, 412 px, saat 13:00, iki tema.
// Tam sayfa (sabit alt menü dahil), en çok 3200 px. Yalnız yapay profil.
//   node tools/metin-cekim.mjs <once|sonra> [--kok eski-ağaç] [--tema gece|gun] [--ekran bugun,daha]
//   → docs/tasarim/onay/diyetisyen/metin/<ekran>-<once|sonra>-<gece|gun>.jpg
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { saatSabitle, sekmeRotasi, SEKMELER } from './kelime-butcesi.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const [sKok, sTema, sEkran] = ['kok', 'tema', 'ekran'].map(bayrak);
const [evre] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/metin-cekim.mjs <once|sonra> [--kok klasör]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'diyetisyen', 'metin');
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1.5, kok: sKok ? resolve(sKok) : KOK });
await saatSabitle(t, 13);
let n = 0, sayi = 0;
for (const [tema, kod] of [['gece', 'koyu'], ['gun', 'acik']]) {
  if (sTema && sTema !== tema) continue;
  await t.boyut(412, 915, 1.5, true);
  await t.git(`/?h=${++n}#/daha`); await bekle(300);
  await profilYukle(t.js, 'demo', kod);
  for (const s of SEKMELER) {
    if (sEkran && !sEkran.split(',').includes(s)) continue;
    try {
      await t.boyut(412, 915, 1.5, true);
      await t.git(`/?c=${++n}#/${sekmeRotasi(s)}`); await bekle(2600);
      await t.js(`document.querySelector('.hk-kapat')?.click(); document.querySelector('.mb-top')?.style.setProperty('display', 'none'); document.getAnimations().forEach((a) => { try { a.finish(); } catch { a.pause(); } }); return 1`).catch(() => {});
      const h = await t.js(`return Math.min(3200, document.documentElement.scrollHeight)`);
      await t.boyut(412, h, 1.5, true); await bekle(700);
      const p = await t.cdp('Page.captureScreenshot', { format: 'jpeg', quality: 72, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 412, height: h, scale: 1 } });
      await writeFile(join(CIKTI, `${s}-${evre}-${tema}.jpg`), Buffer.from(p.data, 'base64')); sayi++;
    } catch (x) { console.log(`  ${s} ${tema}: ${x.message.slice(0, 100)}`); }
  }
}
console.log(`${sayi} görüntü: ${CIKTI}; konsol hatası: ${t.hatalar.length}`);
await t.kapat();
process.exit(0);
