// Adım sayısı kutusunda kalır (23 Aralık 2026; S22, büyük yazı): Bugün kutusu, adım ayrıntısı, elle giriş ve günün özeti. Beş ve altı haneli
// sayı; dar ekran ve Android'deki gibi büyütülmüş yazı. Bütün ekranların taraması: tools/kucuk-ekran-tarama.mjs. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
import { yaziBuyut, tasmaOlc, buyukGun } from '../tools/kucuk-ekran-tarama.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; }); after(async () => { await t?.kapat(); });
const EKRAN = [
  ['Bugün kutusu', '[data-adim-kutu]', "document.querySelector('[data-adim-kutu]').scrollIntoView({ block: 'center' });"],
  ['adım ayrıntısı', '.sayfa', "(await import('/js/adimEkran.js')).adimDetayAc(); await new Promise((r) => setTimeout(r, 700));"],
  ['elle giriş', '.sayfa', "(await import('/js/elleGiris.js')).adimAc(); await new Promise((r) => setTimeout(r, 600));"],
  ['günün özeti', '.sayfa', "(await import('/js/program.js')).gunuTamamlaAc(); await new Promise((r) => setTimeout(r, 600));"],
];
let no = 0;
for (const [w, yazi] of [[360, 100], [360, 130], [360, 150], [360, 200], [320, 100], [320, 130], [280, 100]]) test(`${w} px, yazı %${yazi}: adım sayısı bütün ve kutusunda`, { skip: atla, timeout: 120000 }, async () => {
  await t.cdp('Emulation.setDeviceMetricsOverride', { width: w, height: 780, deviceScaleFactor: 1, mobile: true });
  const { identifier } = await t.cdp('Page.addScriptToEvaluateOnNewDocument', { source: yaziBuyut(yazi) });
  try {
    for (const tema of ['acik', 'koyu']) for (const adim of [12345, 123456]) {
      await t.git(`/?k=${++no}#/daha`); await profilYukle(js, 'demo', tema); await js(buyukGun(adim));
      for (const [ad, sec, ac] of EKRAN) {
        await t.git(`/?k=${++no}#/bugun`); await bekle(200);
        assert.ok(Math.abs((await js("return +getComputedStyle(document.documentElement).getPropertyValue('--yb');")) - yazi / 100) < 0.04, '--yb ölçüldü');
        await js(ac + ' return 1;');
        assert.ok(await js(`const e = document.querySelector('${sec}'); return e.innerText.includes('${adim.toLocaleString('tr-TR')}') || [...e.querySelectorAll('input')].some((i) => i.value === '${adim.toLocaleString('tr-TR')}');`), `${ad}: sayı yazılı`);
        assert.deepEqual((await js('return ' + tasmaOlc(sec))).map((s) => `${s.tur} ${s.oge} "${s.yazi}" ${s.olcu}`), [], `${ad}, ${tema}, ${adim}`);
      }
    }
  } finally { await t.cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier }); }
});
