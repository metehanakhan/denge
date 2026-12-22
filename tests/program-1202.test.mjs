// 1202/program: Y-10 haftalık yol haritası, Y-11 bilgi konu kutuları, Y-16 öneri şeridi. Üst bölüm saf işlevler (Node, sahte
// DOM); alt bölüm gerçek tarayıcı (Chrome/Edge yoksa atlanır). Yapay profiller (tools/profiller.mjs).
import './saat-sabit.mjs';
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { tarayiciAc, bekle } from '../tools/tarayici.mjs';
import { profilYukle } from '../tools/profiller.mjs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent ??= class {};
globalThis.location = { hash: '#/daha', search: '', href: 'http://yerel/#/daha' };
globalThis.navigator ??= {};
globalThis.matchMedia = () => ({ matches: false });
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, { get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined), set: (o, k, v) => { o[k] = v; return true; } });
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { yolHaftasi, yolGunu, yolAdi, PROGRAM_GUN } = await import('../js/program.js');
const { HAFTALAR, KAYIT_HAFTALARI, BILGI_KARTLARI } = await import('../js/content.js');
const { SIMGELER } = await import('../js/simgeler.js');
const { BILGI_SIMGE, bilgiKutusu } = await import('../js/views/daha.js');
const { oneriKutusu, degisenBolumler } = await import('../js/views/ogunler.js');
const { FOODS } = await import('../js/foods.js');

test('Y-10: açılışta içinde bulunulan hafta seçili; başlamadıysa 1., bittiyse 4. hafta', () => {
  assert.deepEqual([null, 1, 7, 8, 14, 15, 22, 28, 29, 200].map(yolHaftasi), [1, 1, 1, 2, 2, 3, 4, 4, 4, 4]);
  assert.equal(PROGRAM_GUN, 28);
});
test('Y-10: hafta kutusunda kısa ad', () => {
  assert.deepEqual([...HAFTALAR, ...KAYIT_HAFTALARI].map((h) => yolAdi(h.ad)), ['Öğrenme', 'Bütçe', 'Hareket', 'Ustalık', 'Kayıt', 'Kayıt', 'Kayıt', 'Kayıt']);
});
test('Y-10: gün hâli (bitti, bugün, geçmiş eksik, gelecek)', () => {
  assert.equal(yolGunu(3, 9, true), 'bitti');
  assert.equal(yolGunu(3, 9, false), 'gecti');
  assert.equal(yolGunu(9, 9, false), 'simdi');
  assert.equal(yolGunu(9, 9, true), 'bitti');
  assert.equal(yolGunu(10, 9, true), 'sonra');
  assert.equal(yolGunu(1, null, false), 'sonra');
});
test('Y-10: her haftanın tek simgesi ve tek cümlesi var; kayıt modunda kilo ve hedef sözü yok', () => {
  for (const h of [...HAFTALAR, ...KAYIT_HAFTALARI]) {
    assert.ok(SIMGELER[h.simge], `${h.ad}: simge ${h.simge}`);
    assert.match(h.kisa, /^[^.]+\.$/, `${h.ad}: tek cümle`);
    assert.ok(h.kisa.length <= 46, `${h.ad}: kısa cümle`);
  }
  for (const list of [HAFTALAR, KAYIT_HAFTALARI]) assert.equal(new Set(list.map((h) => h.simge)).size, 4);
  for (const h of KAYIT_HAFTALARI) assert.doesNotMatch(h.kisa, /kilo|hedef|açık|bütçe|kalan/i);
});
test('Y-11: her bilgi kartının kendi simgesi var; okunan kutu işaretli ve ekran okuyucuya söylenir', () => {
  for (const k of BILGI_KARTLARI) assert.ok(SIMGELER[BILGI_SIMGE[k.id]], k.id);
  assert.equal(new Set(BILGI_KARTLARI.map((k) => BILGI_SIMGE[k.id])).size, BILGI_KARTLARI.length, 'simgeler tekrar etmez');
  const k = BILGI_KARTLARI[0];
  assert.match(bilgiKutusu(k, null), /class="konu-kutu" data-hikaye="kalori"/);
  assert.match(bilgiKutusu(k, '2026-12-01'), /konu-kutu okundu".*aria-label="[^"]+, okundu"/);
  assert.ok(!bilgiKutusu(k, null).includes(k.metin.slice(0, 20)), 'özet metni yok');
});
test('Y-16: öneri kutusunda ad, kcal, protein ve Ekle; porsiyon yalnız ekran okuyucuya', () => {
  const b = FOODS.find((x) => x.id === 'elma');
  const h = oneriKutusu({ b, porAd: '1 orta', kcal: 80, protein: 0 });
  assert.match(h, /data-oneri="elma"/);
  for (const x of ['>80<', '0 g protein', 'Ekle', b.ad]) assert.ok(h.includes(x), x);
  assert.match(h, /aria-label="[^"]*1 orta[^"]*"/);
});

test('Kısmi çizim: yalnız yazısı değişen bölüm yazılır; SVG kimlik sayacı fark sayılmaz', () => {
  const once = new Map([['a', '<i id="sk"></i>'], ['b', '<b>1</b>']]);
  assert.deepEqual(degisenBolumler(null, [['a', 'x'], ['b', 'y']]), ['a', 'b']);
  assert.deepEqual(degisenBolumler(once, [['a', '<i id="sk42"></i>'], ['b', '<b>2</b>']]), ['b']);
});

// ---------- Tarayıcı ----------
const atla = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].filter(Boolean).some((x) => existsSync(x)) ? false : 'Chrome/Edge yok';
let t, js, n = 0;
before(async () => { if (!atla) { t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); js = t.js; } });
after(async () => { await t?.kapat(); });
async function ac(profil, rota) {
  await t.git(`/?h=${++n}#/daha`);
  await profilYukle(js, profil, 'koyu');
  await t.git(`/?c=${++n}#/${rota}`);
  await bekle(500);
}

test('Y-10: yalnız seçili haftanın 7 günü yazılı; başka hafta seçilince günleri değişir, iki düğme durur', { skip: atla, timeout: 60000 }, async () => {
  await ac('yolculuk-15', 'daha');
  const oku = `const s = [...document.querySelectorAll('.sayfa')].at(-1); return { secili: [...s.querySelectorAll('[data-yol-hafta]')].filter((x) => x.getAttribute('aria-pressed') === 'true').map((x) => x.dataset.yolHafta), gun: [...s.querySelectorAll('.py-gunler .gun-no')].length, ilk: s.querySelector('.py-gunler b').innerText, dugme: [...s.querySelectorAll('.ikili-eylem button')].map((x) => x.innerText.trim()), gorunur: (() => { const d = s.querySelector('[data-yol-hafta][aria-pressed="true"]').getBoundingClientRect(); return d.left >= 0 && d.right <= innerWidth; })() };`;
  await js(`(await import('/js/program.js')).programAc(); await new Promise((r) => setTimeout(r, 600));`);
  const a = await js(oku);
  assert.deepEqual(a.secili, ['3']);
  assert.equal(a.gun, 7);
  assert.ok(a.gorunur, 'seçili hafta kaydırmadan görünür');
  assert.deepEqual(a.dugme, ['Baştan başlat', 'Kartı gizle']);
  await js(`document.querySelector('[data-yol-hafta="1"]').click(); await new Promise((r) => setTimeout(r, 600));`);
  const b = await js(oku);
  assert.deepEqual(b.secili, ['1']);
  assert.equal(b.gun, 7);
  assert.equal(b.ilk, 'Başlangıç günü');
  assert.notEqual(a.ilk, b.ilk);
});
test('Y-11: kutuya dokununca kaydırmalı kart açılır; son karta gelince kutu hemen okundu olur', { skip: atla, timeout: 60000 }, async () => {
  await ac('yeni', 'daha?kartlar=1');
  await bekle(500);
  const r = await js(`const k = document.querySelector('.konu-kutu:not(.okundu)'); const id = k.dataset.hikaye; k.click();
    for (let i = 0; i < 40 && !document.querySelector('.hikaye'); i++) await new Promise((r) => setTimeout(r, 100));
    const acik = document.querySelectorAll('.hikaye').length;
    for (let i = 0; i < 12 && !k.classList.contains('okundu'); i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); await new Promise((r) => setTimeout(r, 200)); }
    const st = await import('/js/store.js'); return { acik, okundu: k.classList.contains('okundu'), kayit: !!st.store.get().okunanHikayeler?.[id], sutun: getComputedStyle(document.querySelector('.konu-izgara')).gridTemplateColumns.split(' ').length };`);
  assert.deepEqual(r, { acik: 1, okundu: true, kayit: true, sutun: 2 });
});
test('Y-16: öneriler yatay şeritte; dokununca porsiyon sayfası açılır', { skip: atla, timeout: 60000 }, async () => {
  await ac('yolculuk-15', 'ogunler?oneri=ara');
  const r = await js(`const s = document.querySelector('.on-serit'); const k = [...s.children]; const u = k.map((x) => Math.round(x.getBoundingClientRect().top)); const ad = k[0].querySelector('b').innerText;
    k[0].click(); await new Promise((r) => setTimeout(r, 900)); const p = [...document.querySelectorAll('.sayfa')].at(-1);
    return { say: k.length, ayni: new Set(u).size, kayar: s.scrollWidth > s.clientWidth, ad, porsiyon: !!p?.querySelector('[data-kaydet]') && p.innerText.includes(ad) };`);
  assert.ok(r.say >= 3 && r.ayni === 1 && r.kayar && r.porsiyon, JSON.stringify(r));
});
test('Yemek ekleme: değişmeyen öğün, menü ve alt menü yerinde kalır; sonuç baştan çizimle aynı', { skip: atla, timeout: 60000 }, async () => {
  await ac('yolculuk-15', 'ogunler');
  const r = await js(`const { store, anahtar, gun } = await import('/js/store.js'); const V = await import('/js/views/ogunler.js'); const k = document.getElementById('icerik');
    const al = () => ({ kahvalti: k.querySelector('[data-ogun-kart="kahvalti"]'), menu: k.querySelector('.menu-tanitim'), ara: k.querySelector('[data-ogun-kart="ara"]'), alt: document.querySelector('.alt-menu').firstElementChild, serit: k.querySelector('.gun-seridi') });
    const ekle = (id) => store.guncelle(() => { gun(anahtar()).ogun.ara.push({ id, ad: 'Elma', k: 80, p: 0, c: 20, f: 0, l: 0, s: 0, fid: 'elma', por: '1 orta', mik: 1, g: 150 }); });
    const once = al(); ekle('t1'); ekle('t2'); const sonra = al();
    await new Promise((r) => setTimeout(r, 1200));
    const bas = document.createElement('main'); V.render(bas);
    const yaz = (x) => x.textContent.replace(/\\s+/g, ' ');
    return { ayni: ['kahvalti', 'menu', 'alt', 'serit'].filter((x) => once[x] === sonra[x]), ara: once.ara !== sonra.ara, satir: k.querySelectorAll('[data-kayit="t1"], [data-kayit="t2"]').length, esit: yaz(bas) === yaz(k) };`);
  assert.deepEqual(r, { ayni: ['kahvalti', 'menu', 'alt', 'serit'], ara: true, satir: 2, esit: true });
});
test('Öneri kartı: kapalıyken boş (hesap yok), dokununca dolu açılır; kapalıyken eklenen yemekten sonra güncel açılır', { skip: atla, timeout: 60000 }, async () => {
  await ac('yolculuk-15', 'ogunler');
  const r = await js(`const { store, anahtar, gun } = await import('/js/store.js'); const bek = () => new Promise((r) => setTimeout(r, 150)); const q = () => document.querySelector('[data-oneri-kart]'); const say = () => q().querySelectorAll('[data-oneri]').length;
    const s = []; s.push([q().open, say()]); q().querySelector('summary').click(); s.push([q().open, say() > 0]); await bek();
    q().querySelector('summary').click(); await bek(); store.guncelle(() => { gun(anahtar()).su = 1234; }); await bek(); s.push([q().open]);
    q().querySelector('summary').click(); await bek(); s.push([q().open, say() > 0]); q().querySelector('[data-oneri-ogun="ara"]').click(); await bek(); s.push([q().open, q().querySelector('[data-oneri-ogun="ara"]').getAttribute('aria-pressed'), say() > 0]); return s;`);
  assert.deepEqual(r, [[false, 0], [true, true], [false], [true, true], [true, 'true', true]]);
});
