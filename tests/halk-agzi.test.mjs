// Y5c halk ağzı sözlüğü (ANA_PLAN §2.2, PLAN_Z §Y5c, GEMINI_DEGERLENDIRME Y5): Gemini'nin üç cümlesi ve 20 cümlelik ek set.
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { ayristir, HALK_AGZI, BILESIK, OGUN_ADI, HALK_BIRIM, HALK_SAYI } = await import('../js/ayristir.js');
const { FOODS } = await import('../js/foods.js');

// [cümle, [[besinId, gram (±%10)]], beklenen öğün (yoksa null)]
const GEMINI = [
  ['yarım ekmek arası döner, bi ayran', [['yarim-ekmek-doner', 300], ['ayran', 200]]],
  ['bir tabak pilav üstü kuru', [['kuru-fasulye', 250], ['pirinc-pilavi', 150]]],
  ['iki dilim baklava, şekersiz çay', [['baklava', 70], ['cay-sekersiz', 100]]],
];
const EK = [
  ['bi kase yayla çorbası', [['yayla-corbasi', 250]]],
  ['sabah 2 rafadan, bir dilim ezine, 5 zeytin', [['haslanmis-yumurta', 100], ['beyaz-peynir', 30], ['siyah-zeytin', 20]], 'kahvalti'],
  ['bir çay bardağı süt', [['sut-yarim-yagli', 100]]],
  ['bir tabak kuru pilav, bi ayran', [['kuru-fasulye', 250], ['pirinc-pilavi', 150], ['ayran', 200]]],
  ['kuşlukta bir avuç çerez', [['karisik-kuruyemis', 30]], 'ara'],
  ['iki şiş adana bir ayran', [['adana-kebap', 180], ['ayran', 200]]],
  ['yarım ekmek döner bi de kola', [['yarim-ekmek-doner', 300], ['kola', 330]]],
  ['akşam yemeğinde bir kepçe mercimek çorbası', [['mercimek-corbasi', 200]], 'aksam'],
  ['bir kaşık bal bir dilim kaşar', [['bal', 20], ['kasar-peyniri', 25]]],
  ['bir tutam tuz', [['tuz', 1]]],
  ['2 top dondurma', [['dondurma', 100]]],
  ['ikindide çay simit', [['cay-sekersiz', 100], ['simit', 110]], 'ara'],
  ['1 tas kebabı', [['tas-kebabi', 250]]],
  ['tavuk dürüm, ayran', [['durum-doner-tavuk', 280], ['ayran', 200]]],
  ['bir parça baklava', [['baklava', 35]]],
  ['iki yaprak sarma', [['zeytinyagli-sarma', 40]]],
  ['bi sıkma çiğköfte', [['cig-kofte', 20]]],
  ['kibrit kutusu kadar ezine', [['beyaz-peynir', 25]]],
  ['bal kaymak, demli çay', [['kaymak', 30], ['bal', 10], ['cay-sekersiz', 100]]],
  ['gece bir kase sütlaç', [['sutlac', 200]], 'ara'],
];

function denetle(cumle, beklenen, ogun = null) {
  const s = ayristir(cumle);
  const bilinmeyen = s.filter((x) => x.bilinmeyen).map((x) => x.metin);
  if (bilinmeyen.length) return `anlaşılamayan: ${bilinmeyen.join(', ')}`;
  if (s.length !== beklenen.length) return `kalem sayısı ${s.length} ≠ ${beklenen.length}: ${s.map((x) => x.besin?.id).join(', ')}`;
  for (let i = 0; i < s.length; i++) {
    const [id, g] = beklenen[i];
    if (s[i].besin?.id !== id) return `${i}. kalem ${s[i].besin?.id} ≠ ${id}`;
    if (Math.abs(s[i].gram - g) > g * 0.1 + 0.5) return `${id} gram ${s[i].gram} ≠ ${g}`;
  }
  if ((s.ogun || null) !== ogun) return `öğün ${s.ogun} ≠ ${ogun}`;
  return null;
}

for (const [cumle, beklenen] of GEMINI) {
  test(`Gemini: "${cumle}" anlaşılamayan sözcük bırakmadan ayrışır`, () => { const h = denetle(cumle, beklenen); assert.equal(h, null, h || ''); });
}

test(`halk ağzı: ${EK.length} cümlelik ek set`, () => {
  assert.equal(EK.length, 20);
  const hatalar = EK.map(([c, b, o]) => [c, denetle(c, b, o)]).filter(([, h]) => h);
  assert.deepEqual(hatalar, []);
});

test('sözlük ~150 halk ağzı adı; her ad listedeki bir besine gider, tek kalem olarak ayrışır', () => {
  const ids = new Set(FOODS.map((f) => f.id));
  assert.ok(Object.keys(HALK_AGZI).length >= 140, 'halk ağzı adı: ' + Object.keys(HALK_AGZI).length);
  assert.ok(HALK_SAYI >= 200, 'toplam ifade: ' + HALK_SAYI);
  const yanlis = Object.entries(HALK_AGZI).filter(([k, id]) => {
    const s = ayristir(k);
    return !ids.has(id) || s.length !== 1 || s[0].besin?.id !== id;
  });
  assert.deepEqual(yanlis, []);
  for (const l of Object.values(BILESIK)) for (const id of l) assert.ok(ids.has(id), 'bileşikte bilinmeyen besin: ' + id);
});

test('öğün adları uygulamanın öğünlerine gider; öğün sözcüğü kalem sayılmaz', () => {
  const OGUNLER = new Set(['kahvalti', 'ogle', 'aksam', 'ara']);
  for (const [k, o] of Object.entries(OGUN_ADI)) assert.ok(OGUNLER.has(o), k);
  const s = ayristir('iftarda bir kase mercimek çorbası');
  assert.equal(s.ogun, 'aksam');
  assert.equal(s.length, 1);
  assert.equal(ayristir('2 yumurta').ogun, undefined, 'öğün söylenmezse seçili öğün değişmez');
});

test('halk ölçüleri: besinin kendi etiketi önce, yoksa varsayılan gram', () => {
  assert.ok(HALK_BIRIM.length >= 20);
  const [top] = ayristir('1 top dondurma');
  assert.equal(top.por.ad, '1 top');
  const [kasik] = ayristir('bir kaşık bal');
  assert.equal(kasik.por.ad, '1 yemek kaşığı', '"kaşık" yemek kaşığı sayılır');
  const [tutam] = ayristir('bir tutam maydanoz');
  assert.equal(tutam.gram, 2);
});
