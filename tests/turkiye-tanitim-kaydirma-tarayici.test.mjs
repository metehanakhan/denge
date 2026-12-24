// Türkiye turunun tanıtım kartları parmakla sağa sola geçer: gerçek dokunma olaylarıyla, küçük ve büyük telefonda. Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js, cdp; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 394, yukseklik: 800, olcek: 1 }); ({ js, cdp } = t); }); after(async () => { await t?.kapat(); });
let W = 394, H = 800;
const ac = async (g, y) => { W = g; H = y; await t.boyut(g, y, 1, true); await cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 }); await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'acik'); await js("const { store } = await import('/js/store.js'); store.guncelle((s) => { delete s.turkiye; delete s.turTanitim; }); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(1100); };
const ekran = () => js("return document.querySelector('.tn')?.dataset.n ?? ''"), yer = () => js("return [...document.querySelectorAll('.tn-kart')].map((x) => Math.round(x.getBoundingClientRect().left))");
const dokun = (type, x, y) => cdp('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y }] });
/** adim × ara ms sürer; birakma: bırakmadan önce beklenen süre (hız sıfırlanır) */
async function kaydir(x0, x1, { y0 = H * 0.5, y1 = y0, adim = 8, ara = 16, birakma = 0, son = 'touchEnd', tut = null } = {}) {
  await dokun('touchStart', x0, y0); for (let i = 1; i <= adim; i++) { await dokun('touchMove', x0 + ((x1 - x0) * i) / adim, y0 + ((y1 - y0) * i) / adim); await bekle(ara); }
  if (birakma) await bekle(birakma); const ara_ = tut ? await tut() : null; await dokun(son, x1, y1); await bekle(900); return ara_;
}
for (const [ad, g, y] of [['küçük', 360, 640], ['büyük', 412, 915]]) test(`kaydırma, ${ad} telefon (${g}×${y})`, { skip: atla, timeout: 120000 }, async () => {
  await ac(g, y); assert.equal(await ekran(), '0');
  // Parmağı izler: tutarken kart parmak kadar kaymıştır, komşusu yanında görünür ve doludur
  const k = await kaydir(g * 0.8, g * 0.8 - 150, { birakma: 140, tut: async () => ({ yer: await yer(), dolu: await js("return !!document.querySelector('.tn-kart[data-kart=\"1\"] .tn-resim').firstChild") }) });
  assert.ok(Math.abs(k.yer[0] + 150) <= 8, `parmak 150 px gitti, kart ${k.yer[0]}`); assert.ok(Math.abs(k.yer[1] - k.yer[0] - g) <= 1, 'komşu kart bitişik'); assert.equal(k.dolu, true);
  assert.equal(await ekran(), '0', 'yarım kaydırmada geri döner'); assert.equal((await yer())[0], 0);
  await kaydir(g * 0.85, g * 0.15, { adim: 14, birakma: 140 }); assert.equal(await ekran(), '1', 'yarıyı geçince geçer'); assert.equal((await yer())[1], 0);
  await kaydir(g * 0.7, g * 0.45, { adim: 4, ara: 10 }); assert.equal(await ekran(), '2', 'hızlı kısa kaydırma geçer');
  await kaydir(g * 0.4, g * 0.65, { adim: 4, ara: 10 }); assert.equal(await ekran(), '1', 'sağa kaydırınca geri gelir');
  // Dikey hareket, kenardan başlayan hareket ve telefonun aldığı (iptal edilen) hareket kart değiştirmez
  await kaydir(g * 0.5, g * 0.5 - 30, { y0: y * 0.55, y1: y * 0.25 }); await kaydir(8, g * 0.7, { adim: 5, ara: 10 }); await kaydir(g - 8, g * 0.3, { adim: 5, ara: 10 }); await kaydir(g * 0.8, g * 0.2, { son: 'touchCancel' }); assert.equal(await ekran(), '1'); assert.equal((await yer())[1], 0);
  // Devam aynı geçişi kullanır; son kartta direnç vardır, kaydırınca tanıtım bitmez
  await js("document.querySelector('.tn [data-ileri]').click(); return 1;"); await bekle(60); const orta = (await yer())[2]; assert.ok(orta > 4 && orta < g, `geçiş hareketli (${orta})`); await bekle(800); assert.equal(await ekran(), '2');
  await kaydir(g * 0.7, g * 0.4, { adim: 4, ara: 10 }); assert.equal(await ekran(), '3'); const s = await kaydir(g * 0.8, g * 0.2, { birakma: 120, tut: yer }); assert.ok(s[3] < -10 && s[3] > -g * 0.25, `son kartta direnç (${s[3]})`); assert.equal(await ekran(), '3'); assert.equal(await js("return document.querySelector('[data-gec]').hidden"), true);
  // Ekran okuyucu yalnız açık kartı görür; kimlikler tek
  assert.deepEqual(await js("return [...document.querySelectorAll('.tn-kart')].map((x) => x.inert)"), [true, true, true, false]); assert.deepEqual(await js("const l = [...document.querySelectorAll('.tn [id]')].map((x) => x.id); return l.filter((x, i) => l.indexOf(x) !== i);"), []); assert.deepEqual(t.hatalar.splice(0), []);
});
test('hareketi azalt: düğme ve ok tuşlarıyla geçilir, animasyon yok', { skip: atla, timeout: 60000 }, async () => {
  await ac(394, 800); await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await js("document.querySelector('.tn [data-ileri]').click(); return document.querySelectorAll('.tn-kart')[1].getBoundingClientRect().left"), 0); assert.equal(await ekran(), '1');
  await js("document.querySelector('.tn [data-ileri]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); return 1;"); assert.equal(await ekran(), '0'); await cdp('Emulation.setEmulatedMedia', { features: [] }); assert.deepEqual(t.hatalar.splice(0), []);
});
