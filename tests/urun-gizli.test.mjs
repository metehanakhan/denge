// Yiyecek olmayan paketli kayıtlar (kullanıcı kararı, 22 Aralık: "gereksizleri çıkar"): aramada, rafta ve öneride yok; kayıt silinmez,
// eski öğün, favori ve barkod bulmaya devam eder. Liste ve nedenleri: tools/veri/urun-ozel.json "gizli".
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
const { gizli, urunler } = JSON.parse(oku('tools/veri/urun-ozel.json'));
const F = await import('../js/foods.js');
const { PAKETLI: HAM } = await import('../js/paketli.js');
await F.paketliYukle();

test('gizli ürün: listesi dar ve nedenli; hiçbir açık listede yok, kaydı değerleriyle duruyor', () => {
  const idler = Object.keys(gizli);
  assert.ok(idler.length && idler.length <= 10, 'çıkarılan ürün listesi dar kalır');
  assert.deepEqual(HAM.filter((b) => b.gz).map((b) => b.id).sort(), idler.sort(), 'node tools/paketli-uret.mjs');
  assert.deepEqual(F.GIZLI.map((b) => b.id).sort(), idler);
  for (const id of idler) {
    assert.ok(gizli[id], `${id}: neden`); assert.ok(!urunler[id], `${id}: gizli üründe görsel aranmaz`);
    assert.ok(!F.FOODS.some((b) => b.id === id) && !F.PAKETLI.some((b) => b.id === id), `${id}: arama ve raf listesinde`);
    const k = F.kayitBul((b) => b.id === id);
    assert.ok(k && k.k > 0 && k.por.length, `${id}: eski kayıt bulamıyor`);
  }
  assert.equal(F.PAKETLI.length, HAM.length - idler.length);
});

test('gizli ürün: aramada çıkmaz; favori ve eski kayıt yolu (besinBul) bulur; barkod gizliye de bakar', async () => {
  const Y = await import('../js/yemekSec.js');
  const id = Object.keys(gizli)[0]; const ad = F.kayitBul((b) => b.id === id).ad;
  assert.ok(!Y.ara(ad).some((b) => gizli[b.id]), ad);
  assert.equal(Y.besinBul(id)?.id, id);
  assert.match(oku('js/yemekSec.js'), /const katalog = kayitBul\(\(b\) => b\.barkod === kod\)/);
});
