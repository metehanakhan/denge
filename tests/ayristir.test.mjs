// Tek satırla kayıt ayrıştırıcısı testleri. Kabul: örnek ifadelerin en az %90'ı doğru ayrışmalı.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { ayristir } = await import('../js/ayristir.js');

// [ifade, beklenen kalemler: [besinId | '__su', gram (±%10) ya da su ml]]
const ORNEKLER = [
  ['2 yumurta', [['haslanmis-yumurta', 100]]],
  ['1 simit', [['simit', 110]]],
  ['2 çay', [['cay-sekersiz', 200]]],
  ['2 yumurta 1 simit 2 çay 1 şekerli', [['haslanmis-yumurta', 100], ['simit', 110], ['cay-sekersiz', 200], ['seker', 5.6]]],
  // Şeker kalıpları (küp ≈ 2,8 g, foods.js / calc.SAYAC): "şekerli" önceki içeceğin adedi kadar çoğalır; "1'er / birer" her biri için
  ['2 çay 1 şekerli', [['cay-sekersiz', 200], ['seker', 5.6]]],
  ['3 çay 2 şekerli', [['cay-sekersiz', 300], ['seker', 16.8]]],
  ["2 çay 1'er şeker", [['cay-sekersiz', 200], ['seker', 5.6]]],
  ['2 çay birer şeker', [['cay-sekersiz', 200], ['seker', 5.6]]],
  ["3 çay 2'şer şeker", [['cay-sekersiz', 300], ['seker', 16.8]]],
  ['2 çay şekerli', [['cay-sekersiz', 200], ['seker', 5.6]]],
  ['2 şekerli çay', [['cay-sekersiz', 200], ['seker', 5.6]]],
  ['1 şekerli çay', [['cay-sekersiz', 100], ['seker', 2.8]]],
  ['şekersiz çay', [['cay-sekersiz', 100]]],
  ['3 şekersiz çay', [['cay-sekersiz', 300]]],
  ['1 bardak çay yarım şeker', [['cay-sekersiz', 100], ['seker', 1.4]]],
  ['2 bardak çay 1 şekerli', [['cay-sekersiz', 200], ['seker', 5.6]]],
  ['2 çay 1 şeker', [['cay-sekersiz', 200], ['seker', 2.8]]],
  ['1 simit 2 çay 1 şekerli 1 ayran', [['simit', 110], ['cay-sekersiz', 200], ['seker', 5.6], ['ayran', 200]]],
  ['1 bardak ayran', [['ayran', 200]]],
  ['yarım porsiyon kuru fasulye pilav', [['kuru-fasulye', 125], ['pirinc-pilavi', 150]]],
  ['1 kepçe mercimek çorbası', [['mercimek-corbasi', 200]]],
  ['bir buçuk dilim ekmek', [['beyaz-ekmek', 37.5]]],
  ['3 dilim tam buğday ekmeği', [['tam-bugday-ekmek', 90]]],
  ['1 kase yoğurt', [['yogurt-tam-yagli', 200]]],
  ['150 gr tavuk göğsü', [['tavuk-gogsu-izgara', 150]]],
  ['bir avuç badem', [['badem', 30]]],
  ['1 su bardağı ayran', [['ayran', 200]]],
  ['2 yemek kaşığı bal', [['bal', 40]]],
  ['1 porsiyon karnıyarık', [['karniyarik', 250]]],
  ['lahmacun', [['lahmacun', 120]]],
  ['2 lahmacun 1 ayran', [['lahmacun', 240], ['ayran', 200]]],
  ['1 türk kahvesi', [['turk-kahvesi-sade', 70]]],
  ['1 şekerli türk kahvesi', [['turk-kahvesi-sekerli', 70]]],
  ['yarım ekmek döner', [['yarim-ekmek-doner', 300]]],
  ['çeyrek ekmek', [['beyaz-ekmek', 62]]],
  ['1 kutu kola', [['kola', 330]]],
  ['1 kola zero', [['kola-zero', 330]]],
  ['5 adet zeytin', [['siyah-zeytin', 20]]],
  ['2 köfte', [['izgara-kofte', 50]]],
  ['1 tabak menemen', [['menemen', 250]]],
  ['100 g lor', [['lor-peyniri', 100]]],
  ['iki muz', [['muz', 240]]],
  ['1 elma ve 1 portakal', [['elma', 180], ['portakal', 180]]],
  ['mercimek çorbası, pilav, cacık', [['mercimek-corbasi', 250], ['pirinc-pilavi', 150], ['cacik', 200]]],
  ['1 avuç içi tavuk', [['tavuk-gogsu-izgara', 110]]],
  ['2 bardak su', [['__su', 400]]],
  ['1 dilim baklava', [['baklava', 35]]],
  ['yarım simit', [['simit', 55]]],
  ['1,5 porsiyon bulgur pilavı', [['bulgur-pilavi', 225]]],
  ['su bardağı ayran', [['ayran', 200]]],
];

function dogru(ifade, beklenen) {
  const s = ayristir(ifade).filter((x) => !x.bilinmeyen);
  if (s.length !== beklenen.length) return `kalem sayısı ${s.length} ≠ ${beklenen.length}: ${s.map((x) => x.besin?.id || 'su').join(', ')}`;
  for (let i = 0; i < s.length; i++) {
    const [id, g] = beklenen[i];
    if (id === '__su') { if (s[i].su !== g) return `su ${s[i].su} ≠ ${g}`; continue; }
    if (s[i].besin?.id !== id) return `${i}. kalem ${s[i].besin?.id} ≠ ${id}`;
    if (Math.abs(s[i].gram - g) > g * 0.1 + 0.5) return `${id} gram ${s[i].gram} ≠ ${g}`;
  }
  return null;
}

test(`ayrıştırıcı: ${ORNEKLER.length} örnek ifadenin en az %90'ı doğru`, () => {
  const hatalar = ORNEKLER.map(([i, b]) => [i, dogru(i, b)]).filter(([, h]) => h);
  const oran = 1 - hatalar.length / ORNEKLER.length;
  if (hatalar.length) console.log('Hatalı ayrışan:', hatalar);
  assert.ok(ORNEKLER.length >= 25);
  assert.ok(oran >= 0.9, `doğruluk %${Math.round(oran * 100)}`);
});

for (const [ifade, beklenen] of ORNEKLER) {
  test(`"${ifade}"`, () => { const h = dogru(ifade, beklenen); assert.equal(h, null, h || ''); });
}

test('bilinmeyen kelimeler ayrı işaretlenir, ağ gerekmez', () => {
  const s = ayristir('2 yumurta ve bir şey qwerty');
  assert.equal(s[0].besin.id, 'haslanmis-yumurta');
  assert.ok(s.some((x) => x.bilinmeyen && x.metin === 'qwerty'));
});
