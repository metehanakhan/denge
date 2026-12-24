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
// Olayın saati elle verilir: makine yavaşlasa da parmağın hızı ve dokunma süresi aynı kalır
let saat = 0; const saatKur = () => { saat = Date.now(); };
const dokun = (type, x, y, ms = 0) => cdp('Input.dispatchTouchEvent', { type, timestamp: (saat += ms) / 1000, touchPoints: type === 'touchEnd' || type === 'touchCancel' ? [] : [{ x, y }] });
/** adim × ara ms sürer; birakma: bırakmadan önce beklenen süre (hız sıfırlanır) */
async function kaydir(x0, x1, { y0 = H * 0.5, y1 = y0, adim = 8, ara = 16, birakma = 0, son = 'touchEnd', tut = null } = {}) {
  saatKur(); await dokun('touchStart', x0, y0); for (let i = 1; i <= adim; i++) { await dokun('touchMove', x0 + ((x1 - x0) * i) / adim, y0 + ((y1 - y0) * i) / adim, ara); await bekle(ara); }
  if (birakma) await bekle(birakma); const ara_ = tut ? await tut() : null; await dokun(son, x1, y1, birakma + 8); await bekle(900); return ara_;
}
for (const [ad, g, y] of [['küçük', 360, 640], ['büyük', 412, 915]]) test(`kaydırma, ${ad} telefon (${g}×${y})`, { skip: atla, timeout: 120000 }, async () => {
  await ac(g, y); assert.equal(await ekran(), '0');
  const cubuk = () => js("return [...document.querySelectorAll('.tn-cubuk b')].map((x) => +new DOMMatrix(getComputedStyle(x).transform).a.toFixed(2))"), bas = async (x, yy = y * 0.45) => { saatKur(); await dokun('touchStart', x, yy); await bekle(50); await dokun('touchEnd', x, yy, 50); await bekle(420); };
  assert.deepEqual(await cubuk(), [1, 0, 0, 0]);
  // Dokunma: sağ ileri, sol geri; ilk kartta sol, son kartta sağ hiçbir şey yapmaz; kendiliğinden ilerlemez
  await bas(g * 0.1); assert.equal(await ekran(), '0'); await bas(g * 0.8); assert.equal(await ekran(), '1'); await bas(g - 6); assert.equal(await ekran(), '2', 'en kenar da dokunulur'); assert.deepEqual(await cubuk(), [1, 1, 1, 0]); await bas(g * 0.15); assert.equal(await ekran(), '1'); await bas(g * 0.15); await bekle(1200); assert.equal(await ekran(), '0');
  // Dokununca iki kartın yazısı hiçbir karede birlikte görünmez
  assert.equal(await js("const y = [...document.querySelectorAll('.tn-yazi')], gor = (i) => getComputedStyle(y[i]).opacity * getComputedStyle(y[i].parentNode).opacity * (getComputedStyle(y[i]).visibility === 'visible'); let en = 0, n = 0; document.querySelector('.tn [data-ileri]').click(); const t = performance.now(); while (performance.now() - t < 420) { await new Promise((r) => requestAnimationFrame(r)); en = Math.max(en, Math.min(gor(0), gor(1))); n++; } document.querySelector('.tn [data-geriye]').click(); await new Promise((r) => setTimeout(r, 420)); return n > 5 && en === 0 && gor(0) === 1 ? 'tamam' : `${n} kare, ${en}, ${gor(0)}`;"), 'tamam');
  // Kaydırma parmağı izler: tutarken kart parmak kadar kaymıştır, komşusu yanında ve doludur, üstteki çubuk birlikte dolar
  const k = await kaydir(g * 0.8, g * 0.8 - 60, { birakma: 140, tut: async () => ({ yer: await yer(), cubuk: await cubuk(), dolu: await js("return !!document.querySelector('.tn-kart[data-kart=\"1\"] .tn-resim').firstChild") }) });
  assert.ok(k.yer[0] <= -42 && k.yer[0] >= -60, `parmak 60 px gitti, kart ${k.yer[0]}`); assert.ok(Math.abs(k.yer[1] - k.yer[0] - g) <= 1, 'komşu kart bitişik'); assert.equal(k.dolu, true); assert.ok(k.cubuk[1] > 0.08 && k.cubuk[1] < 0.2, `çubuk ${k.cubuk}`);
  assert.equal(await ekran(), '0', 'az çekince geri döner'); assert.equal((await yer())[0], 0);
  await kaydir(g * 0.85, g * 0.35, { adim: 14, birakma: 140 }); assert.equal(await ekran(), '1'); assert.equal((await yer())[1], 0);
  await kaydir(g * 0.7, g * 0.7 - 48, { adim: 3, ara: 10 }); assert.equal(await ekran(), '2', 'hızlı kısa kaydırma geçer');
  await kaydir(g * 0.4, g * 0.4 + 48, { adim: 3, ara: 10 }); assert.equal(await ekran(), '1', 'sağa kaydırınca geri gelir');
  // Dikey hareket, kenardan başlayan ve telefonun aldığı (iptal edilen) kaydırma kart değiştirmez
  await kaydir(g * 0.5, g * 0.5 - 30, { y0: y * 0.55, y1: y * 0.25 }); await kaydir(8, g * 0.7, { adim: 5, ara: 10 }); await kaydir(g - 8, g * 0.3, { adim: 5, ara: 10 }); await kaydir(g * 0.8, g * 0.2, { son: 'touchCancel' }); assert.equal(await ekran(), '1'); assert.equal((await yer())[1], 0);
  await bas(g * 0.8); await bas(g * 0.8); assert.equal(await ekran(), '3'); await bas(g * 0.9); assert.equal(await ekran(), '3', 'son kartta sağa dokunmak turu başlatmaz'); assert.equal(await js("return document.querySelectorAll('.tn').length"), 1);
  const s = await kaydir(g * 0.8, g * 0.2, { birakma: 120, tut: yer }); assert.ok(s[3] < -10 && s[3] > -g * 0.25, `son kartta direnç (${s[3]})`); assert.equal(await ekran(), '3'); assert.equal(await js("return document.querySelector('[data-gec]').hidden"), true);
  // Düğmeler dokunma alanının üstünde ve ekranın içinde
  assert.equal(await js("const r = document.querySelector('[data-bitir]').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e?.dataset.bitir === '' && r.bottom <= innerHeight && r.height >= 44;"), true);
  // Ekran okuyucu yalnız açık kartı görür; kimlikler tek
  assert.deepEqual(await js("return [...document.querySelectorAll('.tn-kart')].map((x) => x.inert)"), [true, true, true, false]); assert.deepEqual(await js("const l = [...document.querySelectorAll('.tn [id]')].map((x) => x.id); return l.filter((x, i) => l.indexOf(x) !== i);"), []); assert.deepEqual(t.hatalar.splice(0), []);
});
test('hareketi azalt: düğme ve ok tuşlarıyla geçilir, animasyon yok', { skip: atla, timeout: 60000 }, async () => {
  await ac(394, 800); assert.equal(await js("return document.querySelector('.tn [data-geriye]').disabled"), true); await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  assert.equal(await js("document.querySelector('.tn [data-ileri]').click(); return document.querySelectorAll('.tn-kart')[1].getBoundingClientRect().left"), 0); assert.equal(await ekran(), '1');
  await js("document.querySelector('.tn [data-ileri]').dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true })); return 1;"); assert.equal(await ekran(), '0'); await cdp('Emulation.setEmulatedMedia', { features: [] }); assert.deepEqual(t.hatalar.splice(0), []);
  // Son karttaki düğme dokununca başlangıç seçimine götürür, kart çevirmez
  await js("for (let i = 0; i < 3; i++) document.querySelector('.tn [data-ileri]').click(); return 1;"); await bekle(1000); const [x, y] = await js("const r = document.querySelector('[data-bitir]').getBoundingClientRect(); return [r.left + 40, r.top + r.height / 2]"); saatKur(); await dokun('touchStart', x, y); await bekle(40); await dokun('touchEnd', x, y, 40); await bekle(1100); assert.equal(await js("return [...document.querySelectorAll('.tt-kat h1')].at(-1).textContent"), 'Nereden başlayalım?'); assert.equal(await js("return document.querySelectorAll('.tn').length"), 0);
});
