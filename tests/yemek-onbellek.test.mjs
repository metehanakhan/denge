// 1.16.3: yemek fotoğrafları kalıcı önbellekte; Mebra ilk açılışta tarif kartlarının küçük fotoğraflarını boşta indirir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const KOK = fileURLToPath(new URL('../', import.meta.url));
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const O = await import('../js/yemekOnbellek.js');
const T = await import('../js/mebraTarif.js');

test('küçük fotoğraf listesi: tekrarsız, hepsi img/yemek/k/ img/tarif/k/ ya da img/urun/tur/ altında ve diskte var', () => {
  const l = T.kucukGorseller();
  assert.ok(l.length >= 100, `yalnız ${l.length}`);
  assert.equal(new Set(l).size, l.length);
  for (const y of l) { assert.match(y, /^img\/(yemek\/k|tarif\/k|urun\/tur)\/[^/]+\.webp$/); assert.ok(existsSync(KOK + y), y); }
});

test('veri tasarrufu ya da yavaş bağlantıda indirilmez', () => {
  assert.equal(O.indirilsinMi({}), true);
  assert.equal(O.indirilsinMi({ connection: { effectiveType: '4g' } }), true);
  assert.equal(O.indirilsinMi({ connection: { saveData: true, effectiveType: '4g' } }), false);
  assert.equal(O.indirilsinMi({ connection: { effectiveType: 'slow-2g' } }), false);
  assert.equal(O.indirilsinMi({ connection: { effectiveType: '3g' } }), false);
});

test('önbellekte olan atlanır, eksikler indirilir; sürüm önbelleğinden ayrı kalıcı ad', async () => {
  const var_ = new Set(['img/yemek/k/a.webp']);
  const eklenen = [];
  let acilan = null;
  globalThis.caches = { open: async (ad) => { acilan = ad; return { match: async (y) => var_.has(y), add: async (y) => { eklenen.push(y); } }; } };
  const n = await O.onbellegeAl(['img/yemek/k/a.webp', 'img/yemek/k/b.webp', 'img/yemek/k/c.webp', 'img/yemek/k/b.webp'], { bekle: (f) => f() });
  assert.equal(n, 2);
  assert.deepEqual(eklenen.sort(), ['img/yemek/k/b.webp', 'img/yemek/k/c.webp']);
  assert.equal(acilan, O.YEMEK_ONBELLEK);
  assert.ok(!O.YEMEK_ONBELLEK.startsWith('denge-'), 'sürüm güncellemesinde silinmemeli');
  delete globalThis.caches;
});

test('sw.js img/yemek/ isteklerini aynı kalıcı önbellekten verir ve modülü önceden önbelleğe alır', () => {
  const sw = readFileSync(KOK + 'sw.js', 'utf8');
  assert.ok(sw.includes(`const YEMEK = '${O.YEMEK_ONBELLEK}'`));
  assert.ok(sw.includes("url.pathname.includes('/img/yemek/')"));
  assert.ok(sw.includes("'./js/yemekOnbellek.js'"));
});
