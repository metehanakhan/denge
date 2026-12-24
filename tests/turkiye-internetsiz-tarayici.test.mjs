// 1.20.3 birleşmesi: (1) haritada iki parmak yalnız haritayı yakınlaştırır, sayfa yerinde kalır (harita ve alt bar işleri ayrı dallardan geldi);
// (2) çizimi telefona inmemiş ile internetsizken girilince ekran boş kalmaz, nedeni yazar; internet gelince resim gelir. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js, cdp; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 394, yukseklik: 875, olcek: 1 }); ({ js, cdp } = t); }); after(async () => { await t?.kapat(); });
const dok = (type, l = []) => cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
const kistir = async ([x, y]) => { const p = (d) => [[x, y - d], [x, y + d]]; await dok('touchStart', p(30)); for (let d = 34; d <= 130; d += 6) { await dok('touchMove', p(d)); await bekle(16); } await dok('touchEnd'); await bekle(500); };
const sayfaOlcek = () => js('return Math.round(visualViewport.scale * 100) / 100;');
const olcek = () => js("const s = document.querySelector('.tt-g-zemin.on .tt-h'); return s.viewBox.baseVal.width / s.getBoundingClientRect().width;");
const orta = (s) => js(`const r = document.querySelector(${JSON.stringify(s)}).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];`);
const ac = async () => { await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'koyu');
  await js("const { store, anahtar } = await import('/js/store.js'); const r = await import('/js/turkiyeTur.js'); store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; s.gunler[anahtar()].adim = 1369; r.basla(s, 24, anahtar()); r.yonSec(s, 29, anahtar()); r.goruldu(s); s.turkiye.yeni = []; }); return 1;");
  await t.git(`/?k=${Math.random()}#/daha`); await bekle(500); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(900); };

test('iki parmak haritayı yakınlaştırır, sayfayı yakınlaştırmaz; harita dışında hiçbir şey yakınlaşmaz', { skip: atla, timeout: 90000 }, async () => {
  for (const apk of [false, true]) { // apk: js/guvenliAlan.js'in Android uygulamasında koyduğu görünüm satırı
    await ac(); if (apk) { await js("document.querySelector('meta[name=viewport]').content += ', maximum-scale=1, user-scalable=no'; return 1;"); await bekle(200); }
    const u = await olcek(); await kistir(await orta('[data-alan]'));
    assert.ok(await olcek() <= u * 0.6 + 0.01, `harita yakınlaştı (apk ${apk}): ${u} > ${await olcek()}`); assert.equal(await sayfaOlcek(), 1, `sayfa yerinde (apk ${apk})`);
    const v = await olcek(); await kistir([197, 780]); assert.equal(await sayfaOlcek(), 1, 'harita dışı'); assert.ok(Math.abs(await olcek() - v) < 0.01, 'harita dışındaki parmak haritayı oynatmaz');
  }
});
test('internet yokken çizimi inmemiş il: hikâye ve yerler ekranı dolu, nedeni yazılı; internet gelince resim gelir', { skip: atla, timeout: 90000 }, async () => {
  await ac(); await cdp('Network.enable'); await cdp('Network.setBlockedURLs', { urls: ['*turkiyeGezi25*'] });
  await js("await (await import('/js/turkiyeHikaye.js')).hikayeAc(25); return 1;"); await bekle(1500);
  const sayfa = () => js("const e = document.querySelector('.tt-hk-s.acik'), i = e?.querySelector('img'), y = e?.querySelector('.tt-yok')?.getBoundingClientRect(); return e && { ad: e.querySelector('h1').textContent, resim: i?.complete && i.naturalWidth > 0, yok: e.querySelector('.tt-yok')?.textContent || '', sigar: !y || (y.left >= 0 && y.right <= innerWidth && y.bottom <= innerHeight) };");
  const a = await sayfa(); assert.equal(a.resim, true); assert.equal(a.yok, '', 'ilin kendi resmi hep var');
  await dok('touchStart', [[340, 400]]); await dok('touchEnd'); await bekle(1200);
  const b = await sayfa(); assert.notEqual(b.ad, a.ad); assert.equal(b.resim, true, 'gök ve tepeler'); assert.match(b.yok, /internete bağlanınca/); assert.equal(b.sigar, true);
  await js('history.back(); return 1;'); await bekle(600);
  await js("(await import('/js/turkiyeGeziEkran.js')).sehirAc(25); return 1;"); await bekle(900);
  const yerler = () => js("const k = document.querySelector('.tt-sehir-kat'), l = [...k.querySelectorAll('.tt-yer img')].filter((x) => x.getBoundingClientRect().top < innerHeight); return { yazi: k.querySelector('.tt-yok')?.textContent || '', n: l.length, bos: l.filter((x) => !x.naturalWidth).length };");
  const c = await yerler(); assert.match(c.yazi, /internete bağlanınca/); assert.ok(c.n >= 2 && c.bos === 0, JSON.stringify(c));
  await js('history.back(); return 1;'); await bekle(600);
  await cdp('Network.setBlockedURLs', { urls: [] });
  await js("(await import('/js/turkiyeGeziEkran.js')).sehirAc(25); return 1;"); await bekle(1500);
  const d = await yerler(); assert.equal(d.yazi, '', 'internet gelince uyarı kalkar'); assert.ok(d.n >= 2 && d.bos === 0, JSON.stringify(d));
  await js('history.back(); return 1;'); await bekle(600);
  await js("await (await import('/js/turkiyeHikaye.js')).hikayeAc(25); return 1;"); await bekle(1500); await dok('touchStart', [[340, 400]]); await dok('touchEnd'); await bekle(1200); assert.equal((await sayfa()).yok, '');
});
