// Mebra menü yardımcıları: elimdeki malzemelerle tarif, yarının menüsü (hedef ±%10, asla 1200 altı), alışveriş listesi.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const Mn = await import('../js/mebraMenu.js');
const { sadelestir } = await import('../js/bedenSohbet.js');
// Tekrarlanabilir rastgelelik
const tohumlu = (t = 7) => () => { t = (t * 16807) % 2147483647; return (t - 1) / 2147483646; };

test('elimdeki malzemeler: tavuk, brokoli, yoğurt → tarifler; ilk tarifte tavuk', () => {
  const r = Mn.malzemeyleTarif('Elimde tavuk, brokoli, yoğurt var');
  assert.ok(r.malzemeler.length >= 3, `tanınan: ${r.malzemeler}`);
  assert.ok(r.tarifler.length >= 1);
  assert.ok(r.tarifler[0].eslesen.some((a) => sadelestir(a).includes('tavuk')), JSON.stringify(r.tarifler[0]));
  for (const t of r.tarifler) {
    assert.ok(t.k && t.ad && Array.isArray(t.eksik) && t.kcal >= 0);
    assert.ok(!t.eksik.some((a) => /^(tuz|su|zeytinyağı)$/i.test(a)), 'temel malzeme eksik sayılmaz');
  }
});

test('ekli yazım da tanınır: "dolapta yumurtalar ve domatesim var"', () => {
  const r = Mn.malzemeyleTarif('dolapta yumurtalar ve domatesim var');
  assert.ok(r.malzemeler.map(sadelestir).includes('yumurta'), `${r.malzemeler}`);
  assert.ok(r.tarifler.length >= 1);
});

test('malzeme tanınmayan metin → boş', () => {
  const r = Mn.malzemeyleTarif('Merhaba, bugün nasılsın?');
  assert.deepEqual(r.malzemeler, []);
  assert.deepEqual(r.tarifler, []);
});

test('yarının menüsü: hedef 1800 → 1620–1980, en az 3 öğün', () => {
  for (let t = 1; t <= 5; t++) {
    const m = Mn.yarininMenusu({ hedef: 1800, rast: tohumlu(t) });
    assert.ok(m.ogunler.length >= 3, JSON.stringify(m));
    assert.ok(m.toplam >= 1620 && m.toplam <= 1980, `toplam ${m.toplam}`);
    assert.equal(m.toplam, m.ogunler.reduce((s, o) => s + o.kcal, 0));
    assert.deepEqual(m.ogunler.slice(0, 3).map((o) => o.ogun), ['Kahvaltı', 'Öğle', 'Akşam']);
  }
});

test('yarının menüsü: hedef 1000 → yine de en az 1200; hedef yoksa 1800 çevresi', () => {
  const m = Mn.yarininMenusu({ hedef: 1000, rast: tohumlu(3) });
  assert.ok(m.toplam >= 1200, `toplam ${m.toplam}`);
  const v = Mn.yarininMenusu({ rast: tohumlu(4) });
  assert.ok(v.toplam >= 1620 && v.toplam <= 1980, `toplam ${v.toplam}`);
});

test('alışveriş listesi: iki tarifte ortak malzeme tek satır, gruplu', () => {
  const l = Mn.alisverisListesi(['y:kisir', 'y:mercimek-corbasi'].filter(Boolean));
  const tum = l.flatMap((g) => g.kalemler.map((x) => x.ad));
  assert.equal(new Set(tum).size, tum.length, 'aynı malzeme bir kez');
  for (const g of l) assert.ok(Mn.MARKET_GRUPLARI.includes(g.grup));
  assert.equal(tum.filter((a) => sadelestir(a) === 'sogan').length, 1);
});

test('istek sözcükleri', () => {
  const s = (x) => sadelestir(x);
  assert.match(s('Elimde tavuk var'), Mn.MENU_ISTEK.malzeme);
  assert.match(s('evde patates ve yumurta var'), Mn.MENU_ISTEK.malzeme);
  assert.match(s('Yarın ne yiyeyim?'), Mn.MENU_ISTEK.yarin);
  assert.match(s('menü hazırla'), Mn.MENU_ISTEK.yarin);
  assert.match(s('alışveriş listesi çıkar'), Mn.MENU_ISTEK.alisveris);
  assert.match(s('ne almalıyım'), Mn.MENU_ISTEK.alisveris);
  assert.doesNotMatch(s('bugün kaç kalori aldım'), Mn.MENU_ISTEK.yarin);
});
