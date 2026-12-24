// Türkiye turunun gezilen haritası ve ilin hikâyesi, gerçek dokunma olaylarıyla (js/turkiyeGezinti.js, js/turkiyeHikaye.js). Chrome yoksa atlanır.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome yok';
let t, js; before(async () => { if (atla) return; t = await tarayiciAc({ genislik: 412, yukseklik: 780, olcek: 1 }); js = t.js; }); after(async () => { await t?.kapat(); });
const dok = (type, l = []) => t.cdp('Input.dispatchTouchEvent', { type, touchPoints: l.map(([x, y], id) => ({ x, y, id })) });
const cek = async (a, b, n = 8) => { await dok('touchStart', a); for (let i = 1; i <= n; i++) { await dok('touchMove', a.map((p, j) => [p[0] + ((b[j][0] - p[0]) * i) / n, p[1] + ((b[j][1] - p[1]) * i) / n])); await bekle(16); } await bekle(120); await dok('touchEnd'); await bekle(500); };
const pin = (k) => js(`const r = document.querySelector('.tt-pin[data-durak="${k}"] span')?.getBoundingClientRect(); return r ? [r.left + r.width / 2, r.top + r.height / 2] : null;`);
const nokta = () => js("const r = document.querySelector('.tt-g-sen').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];");
const olcek = () => js("const s = document.querySelector('.tt-g-zemin.on .tt-h'); return s.viewBox.baseVal.width / s.getBoundingClientRect().width;");
const dokun = async (p) => { await dok('touchStart', [p]); await bekle(40); await dok('touchEnd'); await bekle(700); };
const ac = async (ek = '') => { await t.git('/?k=1#/daha'); await profilYukle(js, 'demo', 'koyu');
  await js(`const { store, anahtar } = await import('/js/store.js'); const r = await import('/js/turkiyeTur.js'); store.guncelle((s) => { delete s.turkiye; for (const g of Object.values(s.gunler)) g.adim = 0; s.gunler[anahtar()].adim = 1369; r.basla(s, 24, anahtar()); r.yonSec(s, 29, anahtar()); r.goruldu(s); s.turkiye.yeni = []; ${ek} }); return 1;`);
  await t.git(`/?k=${Math.random()}#/daha`); await bekle(500); await js("for (const b of document.querySelectorAll('.sayfa [data-kapat]')) b.click(); await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(900); };

test('harita her yöne kayar, iki parmakla yakınlaşır, yerine döner; ekran kaymaz, adım gelince bakılan yer korunur', { skip: atla, timeout: 90000 }, async () => {
  await ac(); const a = await nokta(), u0 = await olcek();
  assert.equal(await js("return document.querySelector('[data-yerim]').disabled"), true);
  const kutu = await js("const r = document.querySelector('[data-alan]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2];");
  assert.ok(Math.abs(a[0] - kutu[0]) < 20 && Math.abs(a[1] - kutu[1]) < 70, `açılışta bulunulan yer ortada: ${a} / ${kutu}`);
  await cek([[120, 300]], [[260, 370]]); const b = await nokta(); // savrulma yok: sonda bekleniyor
  assert.ok(b[0] - a[0] > 110 && b[0] - a[0] < 150 && b[1] - a[1] > 50, `${a} > ${b}`);
  assert.equal(await js("return document.querySelector('.tt-kaydir').scrollTop"), 0); assert.equal(await js("return document.querySelector('[data-yerim]').disabled"), false);
  assert.equal(await js("return !!document.querySelector('.tt-hk')"), false, 'kaydırma resmi açmaz');
  await js("const { store, anahtar } = await import('/js/store.js'); store.guncelle((s) => { s.gunler[anahtar()].adim = 2500; }); return 1;"); await bekle(300);
  const c = await nokta(); assert.ok(Math.hypot(c[0] - b[0], c[1] - b[1]) < 14, 'adım gelince harita başa dönmez');
  await cek([[170, 300], [240, 340]], [[100, 250], [310, 390]]); assert.ok((await olcek()) < u0 * 0.62, 'iki parmakla yakınlaşma');
  const kara = () => js("const { ilBul } = await import('/js/turkiyeGezinti.js'); const s = document.querySelector('.tt-g-zemin.on .tt-h'), b = s.viewBox.baseVal, q = s.getBoundingClientRect(), r = document.querySelector('[data-alan]').getBoundingClientRect(); let n = 0; for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) n += ilBul(b.x + ((r.left + (r.width * i) / 12 - q.left) * b.width) / q.width, b.y + ((r.top + (r.height * j) / 12 - q.top) * b.height) / q.height) != null; return n / 121;");
  for (const [p, q] of [[[340, 420], [60, 160]], [[60, 160], [340, 420]]]) { for (let i = 0; i < 7; i++) await cek([p], [q], 5); assert.ok((await kara()) > 0.12, `köşeye kadar kaydırınca da ülke ekranda kalır: ${await kara()}`); }
  await js("document.querySelector('[data-yerim]').click(); return 1;"); await bekle(900);
  const e = await nokta(); assert.ok(Math.hypot(e[0] - a[0], e[1] - a[1]) < 14 && Math.abs((await olcek()) - u0) < 0.05, 'yerine dönüş');
});
test('il adının dış çizgisi yazının arkasında ayrı katmandır: eski WebView çizgiyi harfin üstüne basmaz', { skip: atla, timeout: 60000 }, async () => {
  await ac(); const l = await js(`return [...document.querySelectorAll('.tt-pin em')].map((e) => { const a = getComputedStyle(e), b = getComputedStyle(e, '::before'); return [e.textContent, b.content.slice(1, -1), parseFloat(a.webkitTextStrokeWidth), parseFloat(b.webkitTextStrokeWidth), b.zIndex, a.transform !== 'none', e.getBoundingClientRect().width - parseFloat(b.width)]; });`);
  assert.ok(l.length > 5); for (const [ad, arka, c0, c1, z, katman] of l) { assert.ok(ad); assert.equal(arka, ad); assert.equal(c0, 0); assert.ok(c1 > 2); assert.equal(z, '-1'); assert.ok(katman); }
});
test('resme dokununca ilin hikâyesi açılır: varılmayan il de; damga vurulmaz; geri tuşu kapatır', { skip: atla, timeout: 90000 }, async () => {
  await ac(); const once = await js("return JSON.stringify((await import('/js/store.js')).store.get().turkiye)");
  await dokun(await pin(29)); assert.equal(await js("return document.querySelector('.tt-hk h2').textContent"), 'Gümüşhane');
  assert.match(await js("return document.querySelector('.tt-hk-s.acik .bir').textContent"), /bin adım kaldı/);
  await dokun([60, 400]); assert.equal(await js("return document.querySelector('.tt-hk h2').textContent"), 'Erzincan', 'geri dokununca yoldaki önceki il');
  await dokun([340, 400]); assert.equal(await js("return document.querySelector('.tt-hk h2').textContent"), 'Gümüşhane', 'son resimden sonra yoldaki sıradaki il');
  assert.equal(await js("return JSON.stringify((await import('/js/store.js')).store.get().turkiye)"), once);
  await js('history.back(); return 1;'); await bekle(600); assert.equal(await js("return !!document.querySelector('.tt-hk')"), false); assert.equal(await js("return !!document.querySelector('.tt-gezinti')"), true);
});
test('birden çok yeri olan ilde yerler sırayla geçer; sayfa sayısı kadar çubuk', { skip: atla, timeout: 90000 }, async () => {
  await ac(); await js("await (await import('/js/turkiyeHikaye.js')).hikayeAc(34); return 1;"); await bekle(1500);
  const n = await js("return document.querySelectorAll('.tt-hk-serit i').length"); assert.ok(n > 10, `${n}`);
  const l = []; for (let i = 0; i < 3; i++) { l.push(await js("return document.querySelector('.tt-hk-s.acik h1').textContent")); await dokun([340, 400]); }
  assert.equal(new Set(l).size, 3, l.join(', ')); assert.equal(await js("return document.querySelector('.tt-hk h2').textContent"), 'İstanbul');
  assert.equal(await js("const y = document.querySelector('.tt-hk-s.acik .tt-hk-yazi').getBoundingClientRect(); return y.left >= 0 && y.right <= innerWidth && y.bottom <= innerHeight"), true);
});

test('hikâyede sayfa parmakla gelir, bırakınca geçer; aşağı çekince küçülür ve kapanır; hızlı dokunuşlar sırayı bozmaz', { skip: atla, timeout: 90000 }, async () => {
  await ac(); await js("await (await import('/js/turkiyeHikaye.js')).hikayeAc(25); return 1;"); await bekle(1200);
  await js("window.__iz = []; const a = document.querySelector('.tt-hk-alan'); for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) a.addEventListener(t, (e) => __iz.push(t.slice(7) + ' ' + Math.round(e.clientX) + ',' + Math.round(e.clientY))); return 1;");
  const iz = () => js("return __iz.splice(0).join(' | ')"), ad = () => js("return document.querySelector('.tt-hk-s.acik h1')?.textContent"), kay = () => js("const e = document.querySelector('.tt-hk-s.on'); return [new DOMMatrix(getComputedStyle(e).transform).m41, new DOMMatrix(getComputedStyle(document.querySelector('.tt-hk')).transform).m42];");
  const ilk = await ad(); assert.ok(ilk);
  await dok('touchStart', [[330, 400]]); for (let i = 1; i <= 8; i++) { await dok('touchMove', [[330 - i * 15, 400]]); await bekle(16); }
  await bekle(60); const x = (await kay())[0]; assert.ok(x < -70, `sayfa parmakla gelir: ${x}; ${await iz()}`); assert.equal(await ad(), ilk);
  await dok('touchEnd'); await bekle(700); const iki = await ad(); assert.notEqual(iki, ilk, await iz());
  await cek([[60, 400]], [[90, 402]]); assert.equal(await ad(), iki, 'az çekince yerine döner'); assert.equal((await kay())[0], 0);
  for (let i = 0; i < 2; i++) { await dok('touchStart', [[340, 400]]); await dok('touchEnd'); } await bekle(800); const son = await ad(); assert.notEqual(son, iki); assert.equal(await js("return document.querySelectorAll('.tt-hk-s.on').length"), 1);
  await dok('touchStart', [[200, 300]]); for (let i = 1; i <= 8; i++) { await dok('touchMove', [[200, 300 + i * 22]]); await bekle(16); }
  await bekle(60); const y = (await kay())[1]; assert.ok(y > 80, `hikâye parmakla iner: ${y}; ${await iz()}`);
  await dok('touchEnd'); await bekle(600); assert.equal(await js("return !!document.querySelector('.tt-hk')"), false, await iz()); assert.equal(await js("return document.querySelector('.tt-kat').hasAttribute('inert')"), false);
});

test('gezgin yeni gelen adımda yürür, yolu şerit şerit çizilir ve durunca silinir; ile varınca tabela çakılır, bir daha çakılmaz', { skip: atla, timeout: 90000 }, async () => {
  await ac('s.turkiye.yol.km = s.turkiye.yol.uz - 20; r.goruldu(s);'); await bekle(1200); const tabela = () => js("return [document.querySelectorAll('.tt-g-zemin.on .tt-tabela').length, document.querySelectorAll('.tt-g-tabela').length, document.querySelectorAll('.tt-g-iz').length]"), kisi = () => js("return !!document.querySelector('.tt-g-sen .tt-gezgin canvas')");
  assert.equal(await kisi(), true); assert.deepEqual(await tabela(), [1, 0, 0]); const a = await nokta();
  await js("const { store, anahtar } = await import('/js/store.js'), r = await import('/js/turkiyeTur.js'); store.guncelle((s) => { s.gunler[anahtar()].adim = 1369 + Math.ceil((s.turkiye.yol.uz - s.turkiye.yol.km + 0.4) / r.adimBoyu(s.profil)); r.isle(s, anahtar()); s.turkiye.varis = null; }); return 1;");
  let iz = 0, cakilan = 0; for (let i = 0; i < 60 && !(iz && cakilan); i++) { await bekle(150); const k = await tabela(); iz ||= k[2]; cakilan ||= k[1]; } assert.ok(iz, 'yürürken iz'); assert.ok(cakilan, 'tabela çakılıyor');
  for (let i = 0; i < 60 && ((await tabela())[2] || (await tabela())[1] > 1); i++) await bekle(200); assert.deepEqual(await tabela(), [1, 1, 0], 'iz silindi, iki tabela kaldı'); const b = await nokta(); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) > 4);
  assert.deepEqual((await js("return (await import('/js/store.js')).store.get().turkiye.cakilan")).sort(), [24, 29]);
  await js('history.back(); return 1;'); await bekle(500); await js("await (await import('/js/turkiyeEkran.js')).turkiyeAc(); return 1;"); await bekle(1800); assert.deepEqual(await tabela(), [1, 1, 0], 'yeniden açınca çakma yinelenmez');
});
test('göl düğme değildir: göle dokunmak bir şey açmaz, ilin zemini ve dairesi hikâyeyi açar', { skip: atla, timeout: 90000 }, async () => {
  await ac("r.basla(s, 13, anahtar()); r.goruldu(s); s.turkiye.yeni = [];"); await cek([[170, 300], [240, 340]], [[120, 265], [290, 375]]);
  const yer = (b, e) => js(`const { nokta } = await import('/js/turkiyeIller.js'), [x, y] = nokta(${b}, ${e}), s = document.querySelector('.tt-g-zemin.on .tt-h'), v = s.viewBox.baseVal, r = s.getBoundingClientRect(); return [r.left + ((x - v.x) * r.width) / v.width, r.top + ((y - v.y) * r.height) / v.height];`);
  const acik = () => js("return document.querySelector('.tt-hk h2')?.textContent || ''"), ustte = (p) => js(`return document.elementFromPoint(${p[0]}, ${p[1]})?.closest('[data-durak], .tt-g-dugmeler') ? 'dolu' : 'bos'`);
  let n = 0; for (const [b, e] of [[42.9, 38.65], [42.75, 38.6], [43.1, 38.75], [43.05, 38.5]]) { const p = await yer(b, e); if (p[0] < 10 || p[0] > 400 || (await ustte(p)) === 'dolu') continue; n++; await dokun(p); assert.equal(await acik(), '', `${b} ${e}`); } assert.ok(n >= 2, `${n} nokta denendi`);
  let k = 0; for (const [b, e] of [[42.1, 38.62], [42.0, 38.35], [42.2, 38.25], [42.55, 38.95], [41.9, 38.75]]) { const p = await yer(b, e); if (p[0] < 10 || p[0] > 400 || (await ustte(p)) === 'dolu') continue; k = 1; await dokun(p); assert.match(await acik(), /Bitlis|Muş|Siirt/); break; } assert.ok(k, 'karada boş nokta');
});
