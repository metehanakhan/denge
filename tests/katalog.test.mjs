// Katalog genişletmesi (17 Aralık): kahve, bitki çayı, ev yemeği, tatlı, kek ve atıştırmalık ekleri (js/foods.js EK) ve
// markalı paketli ürünler (js/foods.js PAKETLI, Open Food Facts). Veri tutarlılığı, Türkçe karakterli ve marka adlı arama,
// görsellerin varlığı, boyutu ve lisans kaydı.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync, readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { FOODS, KATEGORILER } = await import('../js/foods.js');
const { EK, PAKETLI } = await import('../js/foods.js');
const { ara } = await import('../js/yemekSec.js');
const { yogunluk } = await import('../js/calc.js');
const kok = new URL('../', import.meta.url);

test('katalog belirgin büyüdü: ekler ve markalı ürünlerle en az 1.000 kayıt; kimlikler tekil, kategoriler tanımlı', () => {
  assert.ok(EK.length >= 250, `ek kayıt ${EK.length}`);
  assert.ok(PAKETLI.length >= 300, `markalı ürün ${PAKETLI.length}`);
  assert.ok(FOODS.length >= 1000, `toplam ${FOODS.length}`);
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length, 'kimlikler tekil');
  for (const f of FOODS) assert.ok(KATEGORILER.includes(f.kat), `${f.id}: ${f.kat}`);
  for (const k of ['Kahve & Çay', 'Kek & Kurabiye', 'Paketli Atıştırmalık']) assert.ok(FOODS.filter((f) => f.kat === k).length >= 30, k);
});

test('ek ve markalı kayıtlar: alanlar tam, değerler gerçekçi, 4p + 4c + 9f enerjiyle ±%20 tutarlı', () => {
  for (const f of [...EK, ...PAKETLI]) {
    for (const a of ['k', 'p', 'c', 'f', 'l', 's']) assert.ok(typeof f[a] === 'number' && f[a] >= 0, `${f.id}.${a}`);
    assert.ok(f.k <= 900 && f.p <= 100 && f.c <= 100 && f.f <= 100, f.id);
    if (f.sk != null) assert.ok(f.sk >= 0 && f.sk <= f.c + 0.5, `${f.id} şeker ≤ karbonhidrat`);
    assert.ok(Array.isArray(f.por) && f.por.length && f.por.every(([ad, g]) => typeof ad === 'string' && g > 0), `${f.id} porsiyon`);
    const h = 4 * f.p + 4 * f.c + 9 * f.f;
    if (f.k > 40) assert.ok(Math.abs(h - f.k) / f.k <= 0.2, `${f.id}: ${f.k} kcal, makrodan ${Math.round(h)}`);
  }
});

// Fotoğraflar ayrı işte üretilir (ürün görselleri, img/urun/<barkod>.webp); birleşimde tools/paketli-uret.mjs foto bayrağını
// dosyaya göre koyar. Bayrak ile dosya uyuşmalı: bayrak var dosya yok → kırık görsel; dosya var bayrak yok → boşa duran görsel.
test('markalı ürünler: marka ve barkod; foto bayrağı ile img/urun dosyası uyuşur (≤ 26 KB)', () => {
  for (const f of PAKETLI) {
    assert.ok(f.marka, `${f.id} marka`);
    assert.ok(f.barkod === null ? !f.foto : /^\d{6,14}$/.test(f.barkod), `${f.id} barkod (market etiketinde null, fotoğrafsız)`);
    assert.ok(f.ad.toLocaleLowerCase('tr').includes(f.marka.toLocaleLowerCase('tr').split(' ')[0]), `${f.id}: ad markayı taşır`);
    if (!f.barkod) continue;
    const yol = new URL(`img/urun/${f.barkod}.webp`, kok);
    assert.equal(Boolean(f.foto), existsSync(yol), `${f.id}: foto bayrağı ile dosya uyuşmuyor (node tools/paketli-uret.mjs)`);
    if (f.foto) assert.ok(statSync(yol).size <= 26 * 1024, `${f.id} fotoğrafı büyük`);
  }
});

test('lisans kaydı: Open Food Facts (ODbL, CC BY-SA) kaynak listesinde ve uygulamanın kaynaklar sayfasında', () => {
  const k = readFileSync(new URL('docs/gorsel/KAYNAKLAR.md', kok), 'utf8');
  assert.match(k, /Open Food Facts/);
  assert.match(k, /ODbL/);
  assert.match(k, /CC BY-SA 3\.0/);
  assert.match(readFileSync(new URL('js/foods.js', kok), 'utf8'), /Open Database License/);
  assert.match(readFileSync(new URL('js/yemekGorsel.js', kok), 'utf8'), /Open Food Facts katkıcılarından/);
});

test('kahve ve çay kapsamı: espresso tabanlılar, süt seçenekleri, zincir boyları, bitki çayları', () => {
  const by = new Map(FOODS.map((f) => [f.id, f]));
  for (const id of ['espresso', 'americano', 'cappuccino', 'flat-white', 'cortado', 'mocha', 'karamel-macchiato', 'chai-latte', 'matcha-latte', 'frappe-karamel', 'cold-brew',
    'latte', 'latte-yarim-yagli', 'latte-yagsiz', 'latte-yulaf', 'latte-badem', 'latte-soya', 'latte-laktozsuz', 'turk-kahvesi-sade', 'turk-kahvesi-sutlu', 'menengic-kahvesi', 'hazir-kahve-3u1',
    'ihlamur', 'adacayi', 'papatya-cayi', 'nane-limon', 'kusburnu-cayi', 'rezene-cayi', 'yesil-cay', 'hibiskus-cayi', 'zencefil-cayi', 'melisa-cayi', 'rooibos']) {
    assert.equal(by.get(id)?.kat, 'Kahve & Çay', id);
  }
  assert.ok(by.get('latte-yulaf').por.some(([ad]) => /Grande/.test(ad)), 'zincir boyu');
  assert.equal(yogunluk(by.get('latte-yulaf')), 'sari', 'içecek eşiği (≤ 60 kcal sarı) Kahve & Çay için de geçerli');
});

test('arama: Türkçe karakterli ve karaktersiz yazım aynı sonucu verir', () => {
  for (const [a, b, id] of [['ıhlamur', 'ihlamur', 'ihlamur'], ['adaçayı', 'adacayi', 'adacayi'], ['menengiç', 'menengic', 'menengic-kahvesi'], ['şöbiyet', 'sobiyet', 'sobiyet'],
    ['Kuşburnu', 'KUSBURNU', 'kusburnu-cayi'], ['İzmir köfte', 'izmir kofte', 'izmir-kofte'], ['çılbır', 'cilbir', 'cilbir'], ['mermer kek', 'MERMER KEK', 'mermer-kek']]) {
    assert.equal(ara(a)[0]?.id, id, a);
    assert.equal(ara(b)[0]?.id, id, b);
  }
  assert.equal(ara('latte yulaf')[0].id, 'latte-yulaf');
  assert.equal(ara('yulaflı latte')[0].id, 'latte-yulaf');
});

test('arama: genel sorguda genel kayıt önde, marka adıyla markalı ürün önde', () => {
  assert.equal(ara('kola')[0].id, 'kola');
  assert.equal(ara('çay', 2).map((b) => b.id).join(), 'cay-sekersiz,cay-sekerli');
  for (const [sorgu, marka] of [['ülker', 'Ülker'], ['ulker', 'Ülker'], ['eti', 'Eti'], ['algida', 'Algida']]) {
    const l = ara(sorgu, 5);
    assert.ok(l.length === 5 && l.every((b) => b.marka === marka), `${sorgu}: ${l.map((b) => b.ad).join(' | ')}`);
  }
  const g = ara('eti gofret', 3);
  assert.ok(g.length && g.every((b) => b.marka === 'Eti' && /gofret/i.test(b.ad)), g.map((b) => b.ad).join(' | '));
});
