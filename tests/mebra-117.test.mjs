// Mebra 1.17 (beden ve anlar): mağaza modu, hedef kıyafet, kutlama anları, ruh hâli kaydı. Uçtan uca konuşmalar
// (M.cevapla) ve saf işlevler (js/mebraAnlar.js). Profil yalnız tools/profiller.mjs'teki yapay "demo"dan (js/demo.js)
// kurulur; kimsenin gerçek ölçüsü değildir. Her sayı motordan (bedenEkran.oner, beden.araliklar, calc.trend) gelir.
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
const E = await import('../js/bedenEkran.js');
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };

// Her test temiz demo verisiyle başlar; ek: veriyi değiştiren işlev
function kur(ek = null) {
  store.sifirla();
  store.guncelle((s) => { Object.assign(s, D.demoVeri()); if (ek) ek(s); });
  return store.get();
}
// Uçtan uca: cevap → (varsa) kayıt uygulanır → bağlam sürer (arayüzdeki sor() gibi)
function konus(sorular, zaman = SAAT) {
  let b = {};
  return sorular.map((q) => {
    const c = M.cevapla(q, store.get(), b, zaman);
    if (c.kayit) store.guncelle((s) => M.kayitUygula(s, c.kayit));
    b = c.baglam;
    return c;
  });
}
const tablo = (marka, tur) => E.tumTablolar(store.get()).find((t) => t.marka === marka && t.tur === tur && t.cins === E.cins(store.get()));

// ---------- 1. Mağaza modu ----------
test('mağaza modu: "Mağazadayım" favori markalarda motorun bedeni + "Mağaza modunu aç"', () => {
  kur();
  const [c] = konus(['Mağazadayım']);
  assert.equal(c.niyet, 'magaza');
  assert.ok(c.eylemler.some((e) => e.tip === 'magaza' && e.ad === 'Mağaza modunu aç'));
  assert.ok(c.kartlar.length >= 1);
  for (const k of c.kartlar) assert.equal(k.beden, E.oner(tablo(k.marka, k.tur)).beden, `${k.marka} bedeni motordan`);
});

test('mağaza modu: "şu an LCW\'deyim" markayı anlar; "peki pantolonda?" türü değiştirir; "Zara\'da hangi bedeni alayım"', () => {
  kur();
  const [lcw, pant] = konus(["şu an LCW'deyim", 'peki pantolonda?']);
  assert.equal(lcw.niyet, 'magaza');
  assert.equal(lcw.kartlar[0].marka, 'LC Waikiki');
  assert.equal(lcw.kartlar[0].beden, E.oner(tablo('LC Waikiki', 'ust')).beden);
  assert.match(lcw.metin, /LC Waikiki/);
  assert.equal(pant.niyet, 'magaza');
  assert.equal(pant.baglam.b.tur, 'pantolon');
  assert.ok(pant.eylemler.some((e) => e.tip === 'magaza'));
  const [zara] = konus(["Zara'da hangi bedeni alayım"]);
  assert.equal(zara.niyet, 'magaza');
  assert.match(zara.metin, /Zara/);
  // Zara'da bu profile üst beden yok: uydurmaz, motorun "yok" cevabı ve başka markalar gelir
  assert.equal(E.oner(tablo('Zara', 'ust')).durum, 'yok');
  for (const k of zara.kartlar) assert.equal(k.beden, E.oner(tablo(k.marka, k.tur)).beden);
});

test('mağaza modu: ölçü yoksa beden söylemez, önce hangi ölçüyü alacağını söyler (Göğüs ölç)', () => {
  kur((s) => { s.olcum = []; });
  for (const q of ['Mağazadayım', "H&M'deyim"]) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'magaza', q);
    assert.equal(c.kartlar.length, 0, q);
    assert.match(c.metin, /göğüs/i, q);
    assert.ok(c.eylemler.some((e) => e.tip === 'olcuAl' && e.bolge === 'gogus'), q);
    assert.ok(c.eylemler.some((e) => e.tip === 'magaza'), q);
  }
});
