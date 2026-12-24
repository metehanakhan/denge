#!/usr/bin/env node
// TASLAK: göllerin seçenekleri uygulamanın kendi haritasında, aynı yer ve yakınlıkta. node tools/goller-cekim.mjs --tema=acik|koyu [--boy=412x915]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = (ad, y) => process.argv.find((x) => x.startsWith(`--${ad}=`))?.slice(ad.length + 3) ?? y;
const K = join(KOK, 'docs/tasarim/onay/turkiye-harita/kurgu'); await mkdir(K, { recursive: true });
const tema = arg('tema', 'acik'), [g, y] = arg('boy', '412x915').split('x').map(Number);
const t = await tarayiciAc({ genislik: g, yukseklik: y, olcek: 2 }), { js, git, boyut, cdp } = t;
const cek = async (ad) => writeFile(join(K, `${ad}-${tema}.jpg`), Buffer.from((await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 90 })).data, 'base64'));
const YER = { isparta: [2.7, 31.4, 38.15], van: [2.2, 42.75, 38.75], tuz: [2.7, 33.3, 38.9], bati: [4.2, 30.4, 39.4] };
for (const hal of arg('hal', '0,1,2,3').split(',')) {
  await boyut(g, y, 2, true); await git('/?hazirla#/daha'); await profilYukle(js, 'demo', tema); await git(`/?h=${Math.random()}#/daha`); await bekle(1200);
  const h = await js(`globalThis.golTaslak = ${hal}; for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await new Promise((r) => setTimeout(r, 300));
    const { store, anahtar, gunEkle } = await import('/js/store.js'), Z = await import('/js/turkiyeTur.js'), E = await import('/js/turkiyeEkran.js'), b = anahtar();
    store.guncelle((s) => { delete s.turkiye; for (const q of Object.values(s.gunler)) q.adim = 0; Z.basla(s, 26, b); const T = s.turkiye; T.iz = [[43, 26]]; for (const p of [43, 26]) T.damga[p] = b; T.varis = null; T.yeni = []; Z.goruldu(s); s.turTanitim = 4; }); await E.turkiyeAc(); return '';`);
  if (h) console.log(h); await bekle(1800); await cek(`g${hal}-acilis`);
  for (const [ad, [u, lo, la]] of Object.entries(YER)) { await js(`const { nokta } = await import('/js/turkiyeIller.js'), [x, y] = nokta(${lo}, ${la}); golBak(${u}, x, y); return 1;`); await bekle(900); await cek(`g${hal}-${ad}`); }
  if (arg('dokun', '')) { // göle dokunmak bir şey açmaz; ilin zemini ve dairesi hikâyeyi açar
    await js("const { nokta } = await import('/js/turkiyeIller.js'), [x, y] = nokta(42.75, 38.75); golBak(2.2, x, y); return 1;"); await bekle(700);
    const bas = async (lo, la) => { const [x, y] = await js(`const { nokta } = await import('/js/turkiyeIller.js'), a = nokta(${lo}, ${la}), o = nokta(42.75, 38.75), r = document.querySelector('.tt-g-alan').getBoundingClientRect(); return [r.left + r.width / 2 + (a[0] - o[0]) / 2.2, r.top + r.height / 2 + (a[1] - o[1]) / 2.2];`);
      await cdp('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await bekle(50); await cdp('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await bekle(1300); const r = await js("const k = document.querySelector('.tt-hk'); const o = k ? k.querySelector('.tt-bas h2').textContent + ' ' + k.querySelectorAll('.tt-hk-serit i').length + ' sayfa' : 'açılmadı'; if (k) history.back(); return o;"); await bekle(900); return r; };
    console.log('DOKUN hal', hal, '| Van Gölü ortası:', await bas(42.85, 38.62), '| Van ilinin zemini:', await bas(43.55, 38.2), '| Erciş koyu:', await bas(43.35, 38.92));
  }
  await js("document.querySelector('[data-bolgeler]').click(); return 1;"); await bekle(1200); await cek(`g${hal}-turkiye`);
}
console.log('hata', [...new Set(t.hatalar)].slice(0, 8).join('\n')); await t.kapat();
