import { writeFile, mkdir } from 'node:fs/promises'; import { join } from 'node:path'; import { tarayiciAc, bekle, KOK } from './tarayici.mjs'; import { profilYukle } from './profiller.mjs';
const arg = (ad, y) => process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3) ?? y, K = join(KOK, 'docs/tasarim/onay/turkiye-harita/kurgu'); await mkdir(K, { recursive: true });
const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 }), { js, git, boyut, cdp } = t;
const YER = { ic: [2.7, 34.9, 37.75], dogu: [2.4, 43.1, 39.2], bursa: [2.2, 29.3, 40.05], kaya: [1.5, 35.4, 38.5], mersin: [1.7, 34.1, 37.05], karadeniz: [2.7, 41, 40.5], orta: [4.4, 33.5, 38.9] };
for (const tema of ['acik', 'koyu']) {
  await boyut(412, 915, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await git(`/?h=${Math.random()}#/daha`); await bekle(1200);
  await js(`for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await new Promise((r) => setTimeout(r, 300)); const { store, anahtar } = await import('/js/store.js'), Z = await import('/js/turkiyeTur.js'), E = await import('/js/turkiyeEkran.js'), b = anahtar(); store.guncelle((s) => { delete s.turkiye; for (const q of Object.values(s.gunler)) q.adim = 0; Z.basla(s, 35, b); s.turkiye.varis = null; Z.goruldu(s); s.turkiye.yeni = []; s.turTanitim = 4; }); await E.turkiyeAc(); return 1;`); await bekle(1800);
  for (const [ad, [u, lo, la]] of Object.entries(YER)) { await js(`const { nokta } = await import('/js/turkiyeIller.js'), [x, y] = nokta(${lo}, ${la}); __bak(${u}, x, y); return 1;`); await bekle(900); await writeFile(join(K, `${arg('on', 'x')}-${ad}-${tema}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64')); }
  await js("document.querySelector('[data-bolgeler]').click(); return 1;"); await bekle(1300); await writeFile(join(K, `${arg('on', 'x')}-turkiye-${tema}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 92 })).data, 'base64'));
}
console.log('hata', [...new Set(t.hatalar)].slice(0, 8).join('\n')); await t.kapat();
