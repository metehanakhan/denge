#!/usr/bin/env node
// Sıra 4b (Denetim 8 / C28, 360 px): program alt sayfasının alt eylemleri ("Baştan başlat" ve kartı gizle) önce/sonra.
// Profiller yalnız tools/profiller.mjs'ten (yapay veri). Alt sayfa en alta kaydırılır; iki düğmenin satırı ve payı ölçülür.
//   node tools/sira4b-cekim.mjs <once|sonra> [--kok <klasör>]
//   → docs/tasarim/onay/sira4b/program-<evre>-<genişlik>-<gece|gun>-<profil>.png
//   --kok: başka bir kod ağacını sun (önce görüntüsü için on/1.15.0'ın git archive çıktısı)
import { writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const argv = process.argv.slice(2);
const i = argv.indexOf('--kok'); const sKok = i < 0 ? null : argv.splice(i, 2)[1];
const [evre = 'sonra'] = argv;
if (!['once', 'sonra'].includes(evre)) { console.error('Kullanım: node tools/sira4b-cekim.mjs <once|sonra> [--kok <klasör>]'); process.exit(2); }
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'sira4b');
await mkdir(CIKTI, { recursive: true });
const YUKSEKLIK = { 360: 640, 390: 844, 412: 915 };

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2, kok: sKok ? resolve(sKok) : null });
const { js, git, boyut, kapat } = t;
let n = 0, sayi = 0;
const satirlar = [];
for (const profil of ['yeni', 'demo']) for (const tema of ['gece', 'gun']) for (const g of [360, 390, 412]) {
  await boyut(g, YUKSEKLIK[g], 2, true);
  await git(`/?hazirla=${++n}#/daha`); await bekle(300);
  await profilYukle(js, profil, tema === 'gece' ? 'koyu' : 'acik');
  await git(`/?c=${++n}#/bugun`); await bekle(800);
  await js(`(await import('/js/program.js')).programAc(); await new Promise((r) => setTimeout(r, 700));`);
  const o = await js(`const k = [...document.querySelectorAll('.sayfa .ikili-eylem')].at(-1); k.scrollIntoView({ block: 'end' });
    await new Promise((r) => setTimeout(r, 300));
    const d = [...k.querySelectorAll('.dugme')]; const u = d.map((x) => x.getBoundingClientRect().top); const cs = getComputedStyle(k);
    const kap = k.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const toplam = d.reduce((t, x) => t + x.getBoundingClientRect().width, 0) + parseFloat(cs.columnGap || 0) * (d.length - 1);
    return { yazi: d.map((x) => x.innerText.trim()).join(' | '), ayniSira: Math.max(...u) - Math.min(...u) < 2, pay: Math.round(kap - toplam) };`);
  satirlar.push(`${profil} ${tema} ${g}: ${o.yazi} · ${o.ayniSira ? 'tek satır' : 'İKİ SATIR'} · pay ${o.pay} px`);
  await writeFile(join(CIKTI, `program-${evre}-${g}-${tema}-${profil}.png`), await t.goruntu()); sayi++;
}
console.log(`${sayi} görüntü → docs/tasarim/onay/sira4b/ · konsol hatası: ${t.hatalar.length}`);
console.log('Ölçüm:\n  ' + satirlar.join('\n  '));
await kapat();
