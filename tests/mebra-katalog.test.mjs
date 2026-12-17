// Mebran ve katalog (17 Aralık): kalori sorusu ve "yedim" cümlesi doğru kayda gider. Markalı ürün (Open Food Facts),
// ikinci dalga (soslu ve sossuz salata, dilim pasta) ve kafe zinciri (yaklaşık değer). Profil yalnız js/demo.js'ten.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = store.get();
const sor = (q) => M.cevapla(q, s, {}, { simdi: new Date('2026-12-07T14:00:00') });

test('kalori sorusu doğru kayda gider: markalı ürün, sossuz salata, dilim pasta, kafe zinciri', () => {
  for (const [q, id] of [['ülker çokonat kaç kalori', 'ulker-cokonat'], ['sossuz sezar salata kaç kalori', 'sezar-salata-sossuz'],
    ['sezar salata kaç kalori', 'sezar-salata'], ['tavuksuz sezar kaç kalori', 'sezar-salata-tavuksuz'], ['sossuz çoban salata kaç kalori', 'coban-salata-sossuz'],
    ['bir dilim san sebastian kaç kalori', 'san-sebastian'], ['red velvet kaç kalori', 'red-velvet'], ['starbucks cheesecake kaç kalori', 'starbucks-cheesecake'],
    ['kahve dünyası brownie kaç kalori', 'kahve-dunyasi-brownie'], ['fıstıklı baklava kaç kalori', 'fistikli-baklava']]) {
    const c = sor(q);
    assert.ok(['kacKalori', 'urun'].includes(c.niyet), `${q}: ${c.niyet}`); // markalı ve zincir ürünü ürün kataloğundan (js/mebraUrun.js)
    assert.equal(c.baglam.besin, id, q);
  }
});

test('kafe zinciri ürünü: yaklaşık olduğu söylenir, Open Food Facts denmez, atıştırmalık çipi yok', () => {
  const c = sor('starbucks cheesecake kaç kalori');
  assert.match(c.metin, /benzer tariflerin ortalaması/);
  assert.ok(!c.adimlar.join(' ').includes('Open Food Facts'));
  assert.ok(!c.ciplar.includes('Atıştırmalık nasıl seçilir?'));
  const u = sor('ülker çokonat kaç kalori');
  assert.ok(u.adimlar.join(' ').includes('Open Food Facts'));
});

test('"yedim" cümlesi: soslu ve sossuz ayrı, dilim pasta kayda geçer', () => {
  for (const [q, ad] of [['öğlen sossuz sezar salata yedim', 'Sezar salata (tavuklu, sossuz, krutonsuz)'], ['çoban salata sossuz yedim', 'Çoban salatası (sossuz, yağsız)'],
    ['sezar salata yedim', 'Sezar salata (tavuklu)'], ['1 dilim çilekli pasta yedim', 'Çilekli pasta (dilim)'], ['1 paket çokonat yedim', 'Ülker Çokonat']]) {
    const c = sor(q);
    assert.equal(c.niyet, 'yazKayit', q);
    assert.ok(c.metin.includes(ad), `${q}: ${c.metin}`);
  }
});
