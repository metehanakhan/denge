import { tarayiciAc, bekle } from '../tools/tarayici.mjs'; import { profilYukle } from '../tools/profiller.mjs'; import { yaziBuyut, tasmaOlc } from '../tools/kucuk-ekran-tarama.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const c = process.argv[2]; mkdirSync(c, { recursive: true });
const t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 2 }), js = t.js; let no = 0;
await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "(() => { const D = Date, k = new D(2026, 11, 23, 21, 5).getTime() - D.now(); globalThis.Date = class extends D { constructor(...a) { a.length ? super(...a) : super(D.now() + k); } static now() { return D.now() + k; } }; })();" });
const GUN = (adim, saat) => `const S = await import('/js/store.js'); const { store, anahtar, gun, gunEkle } = S; const D = await import('/js/surum.js').catch(() => ({}));
  store.guncelle((s) => { const a = anahtar(), g = gun(a); if (D.SURUM) s.gorulenSurum = D.SURUM; const H = new Date().getHours(); const p = [0,0,0,0,0,0,0,40,620,880,310,0,240,920,450,300,0,520,1240,610,180,60,0,0];
  const h = p.map((v, i) => i <= H ? v : 0), top = h.reduce((x, y) => x + y, 0) || 1; g.adim = ${adim}; g.adimKaynak = 'hc'; if (${saat}) g.adimSaatlik = h.map((v) => Math.round(v / top * ${adim})); else delete g.adimSaatlik;
  [5200,8900,7100,9400,6300,10250].forEach((v, i) => { const x = gun(gunEkle(a, i - 6)); x.adim = v; x.adimKaynak = 'hc'; }); }); return 1;`;
const cek = async (ad, tam) => { const r = await t.cdp('Page.captureScreenshot', { format: 'png' }); writeFileSync(`${c}/${ad}.png`, Buffer.from(r.data, 'base64')); };
for (const [ad, w, yazi, tema, adim, saat] of [['a-7345', 360, 100, 'acik', 7345, 1], ['a-12345', 360, 100, 'acik', 12345, 1], ['k-7345', 360, 100, 'koyu', 7345, 1], ['y130', 360, 130, 'acik', 12345, 1], ['y200', 360, 200, 'acik', 12345, 1], ['w320', 320, 130, 'acik', 123456, 1], ['bos', 360, 100, 'acik', 0, 0], ['az', 360, 100, 'acik', 380, 1], ['yeni', 360, 100, 'acik', 8600, 1], ['w412', 412, 100, 'koyu', 12345, 1]]) {
  const uzun = 2300;
  await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 780, deviceScaleFactor: 2, mobile: true });
  const { identifier } = await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: yaziBuyut(yazi) });
  try {
    await t.git(`/?k=${++no}#/daha`); await profilYukle(js, 'demo', tema); await js(GUN(adim, saat));
    await t.git(`/?k=${++no}#/bugun`); await bekle(1500); await js("document.querySelector('[data-adim-kutu]').scrollIntoView({ block: 'center' }); return 1;"); await bekle(600);
    console.log(ad, 'bugun', JSON.stringify((await js('return ' + tasmaOlc('[data-adim-kutu]'))).map((s) => `${s.tur} ${s.yazi}`))); await cek(ad + '-bugun');
    await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: uzun, deviceScaleFactor: 2, mobile: true });
    await js("(await import('/js/adimEkran.js')).adimDetayAc(); return 1;"); await bekle(2600);
    console.log(ad, 'detay', JSON.stringify((await js('return ' + tasmaOlc('.sayfa'))).map((s) => `${s.tur} ${s.yazi} ${s.olcu}`)), await js("const g = document.querySelector('.sayfa .sayfa-govde, .sayfa [data-adim-ic]').parentElement; return g.scrollHeight + '/' + g.clientHeight;")); await cek(ad + '-detay');
    if (ad === 'a-7345') { await js("const s = document.querySelector('[data-saatlik-g] svg'), b = s.getBoundingClientRect(); s.dispatchEvent(new PointerEvent('pointerdown', { clientX: b.left + b.width * 8.5 / 24, clientY: b.top + 60, bubbles: true })); return 1;"); await bekle(300); await cek(ad + '-dokun'); await js("document.querySelector('[data-adim-donem=\"30\"]').click(); return 1;"); await bekle(2700); await cek(ad + '-otuz'); }
    await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 780, deviceScaleFactor: 2, mobile: true }); await bekle(300); await cek(ad + '-ekran');
  } catch (e) { console.log(ad, 'HATA', e.message); }
  await t.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier });
}
await t.kapat(); process.exit(0);
