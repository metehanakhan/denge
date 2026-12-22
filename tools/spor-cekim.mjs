#!/usr/bin/env node
// Spor anlatım ekranlarının çekimi. node tools/spor-cekim.mjs <çıktı klasörü> [cins e|k] [tema koyu|acik] [ekranlar] [zaman sn]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const [cikti, cins = 'k', tema = 'koyu', ekranlar = 'oturum,dinlen,detay,liste', zaman = '1.25', etiket = ''] = process.argv.slice(2);
const [G, Y] = (process.env.EKRAN || '390x844').split('x').map(Number); // EKRAN=360x640: küçük telefon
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
  spor: `const { store } = await import('/js/store.js'); store.guncelle((s) => { s.antrenman ??= { baslangic: null, gecmis: [] }; s.antrenman.ekipman = ['lastik', 'step']; }); (await import('/js/sporEkran.js')).sporAc();`,
  hazir: `(await import('/js/sporEkran.js')).hazirAntrenmanAc('step-lastik-30');`,
  liste: `(await import('/js/antrenmanEkran.js')).hareketKartlariAc(3, { basla: true });`,
};
AC.dinlen = AC.sayac = AC.uc = AC.yan = AC.sure = AC.bitti = AC.oturum; AC.detayalt = AC.detay; AC.sporalt = AC.spor;
let n = 1;
for (const e of ekranlar.split(',')) {
  await git(`/?c=${++n}#/plan`); await bekle(900);
  await js(AC[e]); await bekle(1100);
  if (e === 'sayac') { await js(`document.querySelector('[data-basla]').click();`); await bekle(3400); await js(`document.querySelector('.an-sahne video')?.pause(); const s = document.querySelector('.an-halka [data-sayac]'); s.textContent = '7'; document.querySelector('[data-halka]').style.setProperty('--o', 7 / 12);`); }
  if (e === 'uc') { await js(`document.querySelector('[data-basla]').click();`); await bekle(700); }
  if (e === 'dinlen') { await js(`document.querySelector('[data-basla]').click();`); await bekle(3300); await js(`document.querySelector('[data-bitir]').click();`); await bekle(8000); }
  // yan: iki yanlı hareketin öbür tarafı (aynalı); sure: süreli hareket sayarken; bitti: kapanış
  if (e === 'yan' || e === 'sure') {
    await js(`document.querySelector('.sayfa-kapat, .sayfa [data-kapat]')?.click();`); await bekle(500);
    await js(`const { oturumAc } = await import('/js/antrenmanOturum.js'), { hareketBul } = await import('/js/antrenmanKutuphane.js'); oturumAc({ baslik: 'Deneme', nasil() {}, bitti: () => ({ html: '', bagla() {} }), adimlar: [{ h: { ...hareketBul(${e === 'yan' ? "'step-yan'" : "'duvar-plank'"}), hedef: 20 }, set: 2, setler: 3, ara: 20 }] });`); await bekle(900);
    await js(`[...document.querySelectorAll('[data-basla]')].at(-1).click();`); await bekle(3500);
    if (e === 'yan') { await js(`document.querySelector('[data-bitir]').click();`); await bekle(3600); }
  }
  if (e === 'bitti') for (let i = 0; i < 40 && await js(`const a = document.querySelector('[data-atla]'); a?.click(); return !!a;`); i++) await bekle(120);
  // zaman "2:1.25" gibi: 2. tekrar (0'dan), 1,25. saniye
  const [tur, sn] = zaman.includes(':') ? zaman.split(':') : ['0', zaman];
  await js(`const s = document.querySelector('.an-sahne[data-oynat]'), v = s?.querySelector('video'); if (v) { v.pause(); await new Promise((r) => { v.onseeked = r; v.currentTime = ${sn}; setTimeout(r, 1500); }); s.kareCiz(${tur}, ${sn}); }`);
  if (e.endsWith('alt')) await js(`document.querySelector('.sayfa-govde').scrollTo(0, 9999);`);
  await bekle(500);
  await writeFile(join(cikti, `${etiket}${e}-${cins}-${tema}.png`), await t.goruntu());
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + [...new Set(t.hatalar)].join('\n'));
await t.kapat();
