// Pasaport defteri gerçek dokunma olaylarıyla: çevirme, ilk ve son sayfa, sürgü, şehir seçme, damga (js/turkiyePasaport.js, js/turkiyeSehirler.js). Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 1 }); js = t.js; }); after(async () => { await t?.kapat(); });
const dok = (type, l = []) => t.cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
const cek = async (a, b) => { const r = await js("const r = document.querySelector('.tt-defter').getBoundingClientRect(); return [r.left, r.top, r.width, r.height];"), p = (o) => [[r[0] + r[2] * o, r[1] + r[3] * 0.7]]; await dok('touchStart', p(a)); for (let i = 1; i <= 8; i++) { await dok('touchMove', p(a + ((b - a) * i) / 8)); await bekle(16); } await dok('touchEnd'); await bekle(800); };
const sayi = () => js("return document.querySelector('.tt-pasaport [data-ad]').textContent"), bas = (s) => js(`document.querySelector(${JSON.stringify(s)}).click(); return 1;`);
const ac = async (ek = '') => { await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'koyu');
  await js(`const { store, anahtar } = await import('/js/store.js'); const r = await import('/js/turkiyeTur.js'); store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; s.gunler[anahtar()].adim = 1369; r.basla(s, 34, anahtar()); s.turkiye.damga = { 34: '2026-10-02', 6: '2026-11-03' }; r.goruldu(s); s.turkiye.yeni = []; ${ek} }); return 1;`);
  await t.git(`/?k=${Math.random()}#/daha`); await bekle(500); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(900); };

test('pasaport: iki yöne çevrilir; ilk, son ve sürgüyle istenen sayfaya gidilir; toplam sayı altta', { skip: atla, timeout: 90000 }, async () => {
  await ac(); await bas('[data-pasaport]'); await bekle(1800); const son = await js("return document.querySelector('[data-surgu]').max");
  assert.equal(await sayi(), 'Kapak'); assert.equal(await js("return document.querySelector('[data-toplam]').textContent"), `/ ${son}`);
  await cek(0.9, 0.15); await cek(0.9, 0.15); assert.equal(await sayi(), '2'); await cek(0.12, 0.88); assert.equal(await sayi(), '1');
  await cek(0.9, 0.8); assert.equal(await sayi(), '1', 'az çekince yerine döner');
  await bas('[data-son]'); await bekle(1200); assert.equal(await sayi(), son); await bas('[data-ilk]'); await bekle(1200); assert.equal(await sayi(), 'Kapak');
  await js("const g = document.querySelector('[data-surgu]'); g.value = 40; for (const o of ['input', 'change']) g.dispatchEvent(new Event(o, { bubbles: true })); return 1;"); await bekle(1300); assert.equal(await sayi(), '40');
  assert.equal(await js("const e = document.querySelector('.tt-pasaport .tt-kaydir'); return e.scrollWidth <= e.clientWidth"), true);
});
test('şehirler ekranı resimleriyle açılır, boş kutu görünmez; seçilen şehrin sayfası açılır', { skip: atla, timeout: 90000 }, async () => {
  await ac(); await bas('[data-pasaport]'); await bekle(4000); await bas('.tt-bolum-bas [data-tumu]');
  const l = await js("const k = document.querySelector('.tt-sehirler'); return [...k.querySelectorAll('.tt-il')].filter((x) => x.getBoundingClientRect().top < innerHeight).map((x) => [x.dataset.il, !!x.querySelector('canvas.hazir')?.oldu, x.firstChild.style.background.includes('gradient')]);");
  assert.ok(l.length >= 10, `${l.length}`); assert.deepEqual(l.filter((x) => !x[1] || !x[2]), [], 'ilk ekranda resmi hazır olmayan kutu');
  await bekle(700); await js("const a = document.querySelector('[data-ara]'); a.value = 'murat köprü'; a.dispatchEvent(new Event('input', { bubbles: true })); return 1;");
  assert.deepEqual(await js("return [...document.querySelectorAll('.tt-sehirler .tt-il')].filter((x) => !x.hidden).map((x) => x.dataset.il)"), ['49']);
  await js("[...document.querySelectorAll('.tt-sehirler .tt-il')].find((x) => !x.hidden).click(); return 1;"); await bekle(1900);
  assert.equal(await js("return document.querySelector('.tt-serit-yer [aria-current]').dataset.il"), '49'); assert.equal(await sayi(), String(await js("return (await import('/js/turkiyePasaport.js')).damgaSayfasi('49')")));
});
test('yeni damga pasaport açılınca kendiliğinden basılır, bir kez; eski damgalar ve ilerleme aynen kalır', { skip: atla, timeout: 90000 }, async () => {
  await ac("s.turkiye.yeni = ['34'];"); const once = await js("return JSON.stringify((await import('/js/store.js')).store.get().turkiye.damga)");
  await bas('.tt-bas [data-pasaport]'); await bekle(4200);
  assert.equal(await sayi(), String(await js("return (await import('/js/turkiyePasaport.js')).damgaSayfasi('34')")));
  const [yeni, damga] = await js("const T = (await import('/js/store.js')).store.get().turkiye; return [T.yeni, JSON.stringify(T.damga)]"); assert.deepEqual(yeni, []); assert.equal(damga, once);
  assert.equal(await js("return !!document.querySelector('[data-sifirla]')"), false, 'sıfırlama düğmesi 81 ili bitirmeyene görünmez'); assert.equal(t.hatalar.length, 0, t.hatalar[0]);
});
test('81 ili bitiren damgalarını sıfırlayabilir: vazgeçince değişmez; sıfırlayınca yalnız pasaport boşalır, düğme gizlenir', { skip: atla, timeout: 90000 }, async () => {
  await ac("s.turkiye.eski = { damga: { 34: '2025-01-02', 6: '2025-02-03' }, gezi: { ayasofya: '2025-01-03' }, bitti: '2026-01-01', tur: 1 };"); await bas('.tt-bas [data-pasaport]'); await bekle(2000);
  const kayit = () => js("const { store } = await import('/js/store.js'), r = await import('/js/turkiyeTur.js'), s = store.get(); return [Object.keys(r.damgalar(s)).length, r.gecilenIller(s).size, s.turkiye.yol.km, s.turkiye.top[1], s.turkiye.cakilan.length]"), once = await kayit(); assert.equal(once[0], 3);
  await bas('[data-sifirla]'); await bekle(500); await bas('.onay-sayfa [data-onay="0"]'); await bekle(500); assert.deepEqual(await kayit(), once, 'vazgeçti');
  await bas('[data-sifirla]'); await bekle(500); await bas('.onay-sayfa [data-onay="1"]'); await bekle(2500); assert.deepEqual(await kayit(), [0, ...once.slice(1)]);
  assert.equal(await js("return !!document.querySelector('.tt-pasaport [data-defter] .tt-defter')"), true); assert.equal(await js("return !!document.querySelector('[data-sifirla]')"), false); assert.equal(t.hatalar.length, 0, t.hatalar[0]);
});
