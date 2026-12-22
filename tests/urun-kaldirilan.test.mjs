// Yiyecek olmayan 4 paketli kayıt uygulamadan çıkarıldı (kullanıcı kararı, 22 Aralık: "Onları çıkar"): ürün verisinde, aramada, rafta ve
// barkodda yok. 1.20.1'de ekleyenin öğün kaydı, kalorisi ve favorisi bozulmaz.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const bellek = new Map();
globalThis.localStorage ??= { getItem: (k) => bellek.get(k) ?? null, setItem: (k, v) => bellek.set(k, String(v)), removeItem: (k) => bellek.delete(k) };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };
const kok = new URL('..', import.meta.url);
const oku = (y) => readFileSync(new URL(y, kok), 'utf8');
const F = await import('../js/foods.js');
const { DETAY } = await import('../js/urunDetay.js');
await F.paketliYukle();
const IDLER = ['target-bonibox-tuplu-oyuncak', 'target-hello-kitty-cift-sleeve-top-kumbara', 'target-kuromi-cift-sleeve-top-kumbara', 'unibon-barbie-petbox-kitty-surprize'];

test('çıkarılan ürün: ürün verisinde, aramada ve listelerde yok; başka ürün çıkmadı', async () => {
  const Y = await import('../js/yemekSec.js');
  const ham = oku('js/paketli.js');
  assert.deepEqual(F.KALDIRILAN.map((b) => b.id), IDLER, 'liste bu dörtten ibaret');
  for (const { id, ad } of F.KALDIRILAN) {
    assert.ok(!ham.includes(id), `${id}: js/paketli.js`); assert.ok(!DETAY[id], `${id}: js/urunDetay.js`);
    assert.ok(!F.FOODS.some((b) => b.id === id || b.ad === ad), id);
    assert.ok(!Y.ara(ad).some((b) => IDLER.includes(b.id)), `${ad}: aramada`);
  }
  assert.equal(F.PAKETLI.length, 5406);
});

test('çıkarılan ürün: eski öğün kaydı, kalorisi ve favorisi açılır; barkod yolu yalnız katalogla internete bakar', async () => {
  const Y = await import('../js/yemekSec.js');
  const { store } = await import('../js/store.js');
  const { besinDeger } = await import('../js/calc.js').then((m) => (m.besinDeger ? m : import('../js/yemekSec.js')));
  for (const id of IDLER) {
    const b = Y.besinBul(id);
    assert.ok(b && b.k > 300 && b.por[0][1] > 0, `${id}: favori ve kayıt sayfası açılmaz`);
    if (besinDeger) assert.ok(besinDeger(b, b.por[0][1]).k > 0);
  }
  store.guncelle((s) => {
    s.favori = [IDLER[0], 'elma'];
    s.gunler['2026-12-15'] = { ...(s.gunler['2026-12-15'] || {}), ogun: { kahvalti: [], ogle: [], aksam: [], ara: [{ id: 'e1', fid: IDLER[1], ad: 'Target Hello Kitty Çift Sleeve Top Kumbara', g: 10, por: '1 paket (10 g)', mik: 1, k: 37, p: 0, c: 9.3, f: 0, l: 0, s: 0 }] } };
  });
  const s = store.get();
  assert.equal(s.gunler['2026-12-15'].ogun.ara[0].k, 37);
  assert.deepEqual(s.favori.map(Y.besinBul).map((b) => b?.id), [IDLER[0], 'elma']);
  assert.match(oku('js/yemekSec.js'), /const katalog = FOODS\.find\(\(b\) => b\.barkod === kod\)/);
  assert.ok(F.KALDIRILAN.every((b) => b.barkod === undefined));
});
