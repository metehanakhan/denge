// Türkiye turunun akışı uygulamanın kendisinde: eski kayıtla açılış, seçim, varış bir kez, yol ayrımı, başka ile geçiş ve geri dönüş,
// cinsiyet değişimi, hareketi azalt, gezgin resmi inmeden internetsiz açılış. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js, cdp; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 394, yukseklik: 800, olcek: 1 }); ({ js, cdp } = t); }); after(async () => { await t?.kapat(); });
const ORTAK = "const { store, anahtar, gunEkle } = await import('/js/store.js'), Z = await import('/js/turkiyeTur.js'), b = anahtar();";
const kur = async (kod) => { await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik'); await js(`${ORTAK} store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; ${kod} }); return 1;`); };
const yukle = async (rota = 'daha') => { await t.git(`/?k=${Math.random()}#/${rota}`); await bekle(700); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); return 1;"); };
const tur = async () => { await js("await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(700); };
const bas = async (s, ms = 600) => { assert.equal(await js(`const e = [...document.querySelectorAll(${JSON.stringify(s)})].at(-1); e?.click(); return !!e;`), true, s); await bekle(ms); };
const yazi = (s) => js(`return [...document.querySelectorAll(${JSON.stringify(s)})].at(-1)?.textContent || ''`), sayi = (s) => js(`return document.querySelectorAll(${JSON.stringify(s)}).length`), T = (k = '') => js(`${ORTAK} return JSON.parse(JSON.stringify(store.get().turkiye${k} ?? null));`);
const geri = async () => { await js('history.back(); return 1;'); await bekle(600); };
const temiz = () => { assert.deepEqual(t.hatalar.splice(0), []); };

test('1.20.3 kaydıyla açılış: başlangıç seçimi gelir, öteki veriler aynı; seçmeden kapatınca kayıt oluşmaz', { skip: atla, timeout: 90000 }, async () => {
  await kur("s.gunler[b].adim = 6000; s.turkiye = { bas: '2026-12-20', yollar: [{ id: 'agri', km: 0, t: '2026-12-20' }], damga: { 24: '2026-12-20' }, bekleyen: ['24'], gezi: { girlevik: '2026-12-21' }, bekleyenGezi: ['girlevik'] };");
  const once = await js(`${ORTAK} const { turkiye, ...k } = store.get(); return JSON.stringify([k.profil, k.gunler]);`); await yukle('bugun'); await bekle(2600); assert.equal(await sayi('.tt-kat'), 0, 'açılışta tam ekran yok');
  await tur(); assert.equal(await yazi('.tt-kat h1'), 'Nereden başlayalım?'); assert.equal(await js("return document.querySelector('[data-basla]').disabled"), true); assert.equal(await sayi('.yk-il[aria-pressed="true"]'), 0, 'hazır seçim yok');
  await geri(); assert.equal(await T(), null); assert.equal(await js(`${ORTAK} const { turkiye, ...k } = store.get(); return JSON.stringify([k.profil, k.gunler]);`), once);
  await tur(); await js("const a = document.querySelector('[data-ara]'); a.value = 'mus'; a.dispatchEvent(new Event('input')); return 1;"); await bas('.yk-bulunan [data-il="49"]', 200); assert.equal(await yazi('[data-basla]'), "Muş'tan başla"); await bas('[data-basla]', 900);
  assert.equal(await T('.yol.il'), 49); assert.ok(await T('.yol.km') > 3, 'bugünün adımı sayılır'); assert.equal(await sayi('.tt-gezinti'), 1); temiz();
});
test('varış bir kez açılır, sonraki açılışlarda çıkmaz; yol ayrımı yarıda kapanınca yön değişmez, seçilince kalır', { skip: atla, timeout: 120000 }, async () => {
  await kur("Z.basla(s, 24, gunEkle(b, -2)); for (let i = -1; i < 1; i++) (s.gunler[gunEkle(b, i)] ??= { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [] }).adim = 50000;");
  await yukle('bugun'); await bekle(3200); assert.equal(await sayi('.tt-varis'), 1, 'yeni ile varış'); assert.equal(await T('.varis'), null); const il = await T('.yol.il'), h = await T('.yol.hedef');
  await bas('.tt-varis [data-ana]', 1200); assert.equal(await yazi('.tt-kat h1'), 'Yolun nereye düşsün?'); await bas('[data-yon]:not([aria-pressed="true"])', 200); await geri(); assert.equal(await T('.yol.hedef'), h, 'yarıda kapatınca değişmez');
  await bas('.tt-kat [data-ayrim]'); const yeni = await js("const e = [...document.querySelectorAll('[data-yon]')].find((x) => x.getAttribute('aria-pressed') !== 'true'); e.click(); return +e.dataset.yon;"); await bas('[data-git]'); assert.equal(await T('.yol.hedef'), yeni); assert.equal(await T('.yol.il'), il);
  for (let i = 0; i < 2; i++) { await yukle('bugun'); await bekle(2800); assert.equal(await sayi('.tt-kat'), 0, 'yeniden açılışta tam ekran yok'); } assert.equal(await T('.yol.hedef'), yeni); temiz();
});
test('başka ilden devam: damga hemen basılmaz, yarım yol durur, geri dönünce kaldığı yerden sürer; vazgeçince değişmez', { skip: atla, timeout: 90000 }, async () => {
  await kur('s.gunler[b].adim = 9000; Z.basla(s, 34, b); Z.goruldu(s);'); await yukle(); await tur(); const km = await T('.yol.km');
  await bas('.tt-kat [data-gec]'); await geri(); assert.equal(await T('.yol.il'), 34);
  await bas('.tt-kat [data-gec]'); await js("const a = document.querySelector('[data-ara]'); a.value = 'van'; a.dispatchEvent(new Event('input')); return 1;"); await bas('.yk-bulunan [data-il="65"]', 200); await bas('[data-basla]', 900);
  assert.equal(await T('.yol.il'), 65); assert.equal(await sayi('.tt-varis'), 0, 'geçişte tam ekran yok'); assert.equal(await js(`${ORTAK} return !!store.get().turkiye.damga[65]`), false); assert.match(await yazi('.yk-geri b'), /Van'a geçtin/);
  await js(`${ORTAK} store.guncelle((s) => { s.gunler[b].adim = 11000; }); return 1;`); await bekle(500); await bas('[data-geri-al]'); assert.equal(await T('.yol.il'), 34); assert.ok(await T('.yol.km') > km + 1, 'arada yürünen eski yola yazılır'); temiz();
});
test('gezgin: kadına kadın, erkeğe erkek; cinsiyet değişince değişir; hareketi azaltta yürüyüş yok, tabela yerinde; resmi inmemişken eski işaret', { skip: atla, timeout: 120000 }, async () => {
  const resimler = () => js("return performance.getEntriesByType('resource').map((x) => x.name.match(/gezgin\\/(.)-dur/)?.[1]).filter(Boolean).join('')");
  await kur("s.profil.cinsiyet = 'k'; s.gunler[b].adim = 4000; Z.basla(s, 24, b);"); await yukle(); await tur(); await bekle(600); assert.equal(await resimler(), 'k'); assert.equal(await sayi('.tt-g-sen canvas'), 1); await geri();
  await js(`${ORTAK} store.guncelle((s) => { s.profil.cinsiyet = 'e'; }); return 1;`); await tur(); await bekle(600); assert.equal(await resimler(), 'ke');
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }); await kur("s.gunler[b].adim = 4000; Z.basla(s, 24, b); Z.goruldu(s); s.turkiye.cakilan = []; s.gunler[b].adim = 9000;"); await yukle(); await tur(); await bekle(900);
  assert.equal(await sayi('.tt-g-iz'), 0); assert.equal(await sayi('.tt-g-tabela') + await sayi('.tt-g-zemin.on .tt-tabela'), 1); assert.deepEqual(await T('.cakilan'), [24]); await cdp('Emulation.setEmulatedMedia', { features: [] }); temiz();
  await cdp('Network.enable'); await cdp('Network.setCacheDisabled', { cacheDisabled: true }); await cdp('Network.setBlockedURLs', { urls: ['*img/gezgin*'] }); await yukle(); await tur(); await bekle(900); assert.equal(await sayi('.tt-g-sen svg .hale'), 2, 'eski işaret'); await bas('.tt-kat [data-ayrim]', 900); assert.equal(await sayi('.yk-gezgin svg'), 1); await cdp('Network.setBlockedURLs', { urls: [] });
});
