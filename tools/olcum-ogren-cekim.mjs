#!/usr/bin/env node
// Ölçüm modu "öğren" ekranı onay görüntüleri (İnceleme 3, madde 1 ve 2).
//   node tools/olcum-ogren-cekim.mjs [bölge...] [--adim bul,sar,oku,hata] [--genislik 360|390|412] [--tema koyu|acik]
//   → docs/tasarim/onay/i3/olcum-ogren-<bölge>-<adım>-<genişlik>-<tema>.png
// Varsayılan: kol, omuz, bilek, bel × sar, oku × 360, 412 × iki tema. Profil: yeni kullanıcı (bölgenin ölçü geçmişi silinir).
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
import { acKodu, adimKodu, KAPAT_KODU } from './olcum-tasma.mjs';

const argv = process.argv.slice(2);
const bayrak = (ad) => { const i = argv.indexOf('--' + ad); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const adimlar = (bayrak('adim') || 'sar,oku').split(',');
const sG = bayrak('genislik'), sT = bayrak('tema');
const bolgeler = argv.length ? argv : ['kol', 'omuz', 'bilek', 'bel'];
const YUKSEKLIK = { 360: 780, 390: 844, 412: 915 };
const genislikler = sG ? [Number(sG)] : [360, 412];
const temalar = sT ? [sT] : ['koyu', 'acik'];
const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', 'i3');
await mkdir(CIKTI, { recursive: true });

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut } = t;
let sayi = 0;
for (const tema of temalar) {
  await boyut(412, 915, 2, true);
  await git('/?ogren-cekim#/daha'); await bekle(400);
  await profilYukle(js, 'yeni', tema);
  await git('/?ogren-cekim=2#/vucut'); await bekle(600);
  for (const g of genislikler) {
    await boyut(g, YUKSEKLIK[g], 2, true); await bekle(300);
    for (const b of bolgeler) {
      await js(acKodu(b)); await bekle(600);
      for (const a of adimlar) {
        await js(adimKodu(a)); await bekle(a === 'bul' ? 900 : 700);
        // Videolu adımlarda karede oynatma düğmesi ya da yarım geçiş kalmasın: videoyu adımın başında durdur
        await js(`const v = document.querySelector('[data-om-medya] video'); if (v) { v.pause(); } return true;`);
        await bekle(150);
        await writeFile(join(CIKTI, `olcum-ogren-${b}-${a}-${g}-${tema}.png`), await t.goruntu()); sayi++;
      }
    }
  }
}
await js(KAPAT_KODU);
console.log(`${sayi} görüntü → docs/tasarim/onay/i3/ · konsol hatası: ${t.hatalar.length}${t.hatalar.length ? '\n  ' + [...new Set(t.hatalar)].slice(0, 6).join('\n  ') : ''}`);
await t.kapat();
