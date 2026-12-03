// Z6 entegrasyonu (A): çapraz incelemelerin koordinatörce kabul edilen düzeltmeleri (KOORDINATOR_NOTLARI 3 Aralık 20:05).
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const B = await import('../js/beden.js');
const { TABLOLAR, jeanLBoylari, INC } = await import('../js/beden-tablolari.js');
const tablo = (id) => TABLOLAR.find((x) => x.id === id);

test('B1: standart ya da markasız tabloda "arada, yok" notu "Bu tabloda" der', () => {
  const o = B.bedenOner(tablo('tr-e-jean'), { pantolonBel: 121.5, icBacak: 80 });
  assert.equal(o.arada?.yok, 'buyuk');
  const not = o.notlar.find((n) => / yok; /.test(n));
  assert.match(not, /^Bu tabloda W48 yok;/);
  assert.ok(!/Türkiye genel'de|Bu tablo'da/.test(o.notlar.join(' ')));
});

test('B2: L boyları formülden (iç bacak ÷ 2,54, en yakın çift); L30/L32 sınırı 78,74 cm', () => {
  assert.equal(INC, 2.54);
  assert.deepEqual(tablo('tr-e-jean').boylar, jeanLBoylari());
  assert.deepEqual(jeanLBoylari().map((b) => b.icBacak), [[73.66, 78.74], [78.74, 83.82], [83.82, 88.9], [88.9, 93.98]]);
  for (const [ib, l] of [[78.6, 'L30'], [78.8, 'L32'], [83.8, 'L32'], [83.9, 'L34'], [88.8, 'L34'], [89, 'L36']]) {
    const formul = `L${Math.round(ib / INC / 2) * 2}`;
    assert.equal(formul, l, `formül ${ib}`);
    assert.equal(B.bedenOner(tablo('tr-e-jean'), { pantolonBel: 90, icBacak: ib }).uzunluk, l, `tablo ${ib}`);
  }
});

test('B3: uzun bacak notu rehberdeki gibi', () => {
  assert.equal(B.NOT.uzunBacak, 'L34 ya da L36 ara; çoğu mağazada standart boy L32.');
});
