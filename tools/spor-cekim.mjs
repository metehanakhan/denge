#!/usr/bin/env node
// Spor anlatım ekranlarının çekimi. node tools/spor-cekim.mjs <çıktı klasörü> [cins e|k] [tema koyu|acik] [ekranlar] [zaman sn]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const [cikti, cins = 'k', tema = 'koyu', ekranlar = 'oturum,dinlen,detay,liste', zaman = '1.25', etiket = ''] = process.argv.slice(2);
const G = 390, Y = 844;
await mkdir(cikti, { recursive: true });
const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
const { js, git, boyut } = t;
await boyut(G, Y, 2, true);
await git('/?h=1#/daha'); await bekle(500);
await profilYukle(js, 'demo', tema);
await js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.cinsiyet = '${cins}'; s.profil.saglik = {}; });`);
const AC = {
  oturum: `(await import('/js/antrenmanEkran.js')).antrenmanAc();`,
  detay: `const a = await import('/js/antrenman.js'); (await import('/js/antrenmanEkran.js')).hareketDetayAc(a.haftaPlani(3).hareketler[0]);`,
  liste: `(await import('/js/antrenmanEkran.js')).hareketKartlariAc(3);`,
};
AC.dinlen = AC.oturum; AC.detayalt = AC.detay;
let n = 1;
for (const e of ekranlar.split(',')) {
  await git(`/?c=${++n}#/plan`); await bekle(900);
  await js(AC[e]); await bekle(1100);
  if (e === 'dinlen') { await js(`document.querySelector('[data-bitti]').click();`); await bekle(9000); }
  // zaman "2:1.25" gibi: 2. tekrar (0'dan), 1,25. saniye
  const [tur, sn] = zaman.includes(':') ? zaman.split(':') : ['0', zaman];
  await js(`const s = document.querySelector('.an-sahne[data-oynat]'), v = s?.querySelector('video'); if (v) { v.pause(); await new Promise((r) => { v.onseeked = r; v.currentTime = ${sn}; setTimeout(r, 1500); }); s.kareCiz(${tur}, ${sn}); }`);
  if (e === 'detayalt') await js(`document.querySelector('.sayfa-govde').scrollTo(0, 9999);`);
  await bekle(500);
  await writeFile(join(cikti, `${etiket}${e}-${cins}-${tema}.png`), await t.goruntu());
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n'));
await t.kapat();
