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
  ['sabah 2 rafadan, bir dilim ezine, 5 zeytin', [['yumurta-rafadan', 100], ['ezine-peyniri', 30], ['siyah-zeytin', 20]], 'kahvalti'],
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
  ['1 tas kebabı', [['tas-kebabi', 430]]],
  ['tavuk dürüm, ayran', [['durum-doner-tavuk', 280], ['ayran', 200]]],
  ['bir parça baklava', [['baklava', 35]]],
  ['iki yaprak sarma', [['zeytinyagli-sarma', 40]]],
  ['bi sıkma çiğköfte', [['cig-kofte', 20]]],
  ['kibrit kutusu kadar ezine', [['ezine-peyniri', 25]]],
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

// Çapraz inceleme (Y5) engel 1: tek sözcüklük halk ağzı adı başka bir adın yanında yanlış kalem üretmez
const FAZLA = [
  ['haşlama patates', 'haslama-et'], ['tandır ekmeği', 'kuzu-tandir'], ['sucuklu pide', 'sucuklu-yumurta'],
  ['sucuklu pizza', 'sucuklu-yumurta'], ['sucuklu makarna', 'sucuklu-yumurta'], ['sosisli pizza', 'sosisli-sandvic'],
  ['süzme peynir', 'suzme-yogurt'], ['tavuk kebap', 'adana-kebap'], ['patlıcan kebabı', 'adana-kebap'],
  ['kabak dolması', 'biber-dolma'], ['kepekli makarna', 'kepekli-ekmek'], ['çoban kavurma', 'coban-salata'],
];
test('koşullu tek sözcükler: yanında başka ad varsa yanlış kalem yok (olumsuz örnekler)', () => {
  const hatali = FAZLA.filter(([c, yasak]) => ayristir(c).some((x) => x.besin?.id === yasak));
  assert.deepEqual(hatali, []);
  // Tek başına geçince eşlenir; uzun ad varsa o kazanır
  assert.equal(ayristir('sucuklu')[0].besin.id, 'sucuklu-yumurta');
  assert.equal(ayristir('2 kebap, 1 ayran')[0].besin.id, 'adana-kebap');
  assert.equal(ayristir('haşlama patates')[0].besin.id, 'patates-haslanmis');
  assert.equal(ayristir('tavuk kebap')[0].besin.id, 'tavuk-sis');
});

test('bileşik söyleyiş: kase, bardak gibi ölçü kalemlere taşınmaz; sayı adet olarak taşınır', () => {
  const kase = ayristir('bir kase bal kaymak');
  assert.deepEqual(kase.map((x) => [x.besin.id, x.gram]), [['kaymak', 30], ['bal', 10]]);
  const cay = ayristir('bir bardak çay simit');
  assert.deepEqual(cay.map((x) => [x.besin.id, x.gram]), [['cay-sekersiz', 100], ['simit', 110]]);
  const iki = ayristir('iki tabak pilav üstü kuru');
  assert.deepEqual(iki.map((x) => [x.besin.id, x.gram]), [['kuru-fasulye', 500], ['pirinc-pilavi', 300]]);
});

test('"10 adet" gibi etiket adede bölünür: yirmi badem 24 g, otuz zeytin 120 g; omlet "2 yumurtalı" bölünmez', () => {
  for (const [c, id, g] of [['yirmi badem', 'badem', 24], ['20 badem', 'badem', 24], ['otuz zeytin', 'siyah-zeytin', 120], ['1 omlet', 'omlet-sade', 110]]) {
    const [x] = ayristir(c);
    assert.equal(x.besin.id, id, c);
    assert.ok(Math.abs(x.gram - g) < 0.5, `${c}: ${x.gram} g ≠ ${g} g`);
  }
});

test('öğün adı: tek öğün adı öğünü verir, birden çoksa öğün verilmez; "kahvaltı gevreği" mısır gevreğidir', () => {
  assert.equal(ayristir('öğlen 2 yumurta').ogun, 'ogle');
  const iki = ayristir('sabah simit akşam mercimek çorbası');
  assert.equal(iki.ogun, undefined);
  assert.deepEqual(iki.ogunler, ['kahvalti', 'aksam']);
  assert.equal(iki.length, 2);
  const g = ayristir('bir kase kahvaltı gevreği');
  assert.equal(g.ogun, undefined);
  assert.deepEqual(g.map((x) => x.besin?.id), ['misir-gevregi']);
});

test('porsiyon: kebap restoran porsiyonu (180 g), "1 şiş" tek şiş; kadeh rakı 1 tek (40 ml ≈ 100 kcal); helva tahin helvası', () => {
  assert.equal(ayristir('kebap')[0].gram, 180);
  assert.equal(ayristir('1 adana')[0].gram, 180);
  assert.equal(ayristir('1 şiş adana')[0].gram, 90);
  const [r] = ayristir('bir kadeh rakı');
  assert.equal(r.besin.id, 'raki');
  assert.equal(r.gram, 40);
  assert.equal(Math.round((r.besin.k * r.gram) / 100), 100);
  const [h] = ayristir('helva');
  assert.deepEqual([h.besin.id, h.gram], ['tahin-helvasi', 40]);
});

test('ölçü sözcüğü tek başına "anlaşılamadı"; "ince belli bardakta çay" çay, kalıntı yok', () => {
  for (const c of ['top', 'kare', 'ince belli', '2']) {
    const s = ayristir(c);
    assert.equal(s.length, 1, c);
    assert.equal(s[0].bilinmeyen, true, c);
  }
  const s = ayristir('ince belli bardakta çay');
  assert.deepEqual(s.map((x) => x.bilinmeyen ? '?' + x.metin : `${x.besin.id}:${x.gram}`), ['cay-sekersiz:100']);
});

test('sözlük sayısı gerçek: HALK_SAYI parçaların toplamı', () => {
  assert.equal(HALK_SAYI, Object.keys(HALK_AGZI).length + Object.keys(BILESIK).length + Object.keys(OGUN_ADI).length + HALK_BIRIM.length + 3);
});

test('fırın ürünleri (1206): küt böreği halk arasındaki adlarıyla da bulunur; açma ve kır pidesi içine göre ayrılır', async () => {
  const { ayristir } = await import('../js/ayristir.js'); const { ara } = await import('../js/yemekSec.js');
  const id = (q) => (ayristir(q).kalemler || ayristir(q)).map((x) => x.besin?.id);
  for (const q of ['kürt böreği', 'küt böreği', 'sade börek']) { assert.deepEqual(id(q), ['kut-boregi'], q); assert.equal(ara(q, 5)[0]?.id, 'kut-boregi', q); }
  assert.deepEqual(id('1 zeytinli açma'), ['acma-zeytinli']); assert.deepEqual(id('1 açma'), ['acma']);
  assert.deepEqual(id('1 peynirli kır pidesi'), ['kir-pidesi-peynirli']); assert.deepEqual(id('kıymalı pide'), ['pide-kiymali']);
});

test('et sote (1206): "Dana kuşbaşı sote" kaydı Et sote ile birleşti; eski kimlik geçmişte ve eski tarifte kendi değeriyle durur', async () => {
  const { ayristir } = await import('../js/ayristir.js'); const { ara } = await import('../js/yemekSec.js');
  const { FOODS, kayitBul } = await import('../js/foods.js'); const { tarifHesapla } = await import('../js/tarif.js');
  assert.ok(!FOODS.some((b) => b.id === 'dana-kusbasi')); assert.equal(kayitBul('dana-kusbasi').k, 215);
  for (const q of ['dana kuşbaşı sote', 'et sote', 'dana kuşbaşı']) assert.equal(ara(q, 5)[0]?.id, 'et-sote', q);
  assert.equal((ayristir('1 porsiyon et sote').kalemler || ayristir('1 porsiyon et sote'))[0].besin.id, 'et-sote');
  assert.equal(tarifHesapla({ malzemeler: [{ fid: 'dana-kusbasi', g: 100 }], porsiyon: 1 }).toplam.k, 215);
  for (const [q, id] of [['beğendili köfte', 'begendili-kofte'], ['beğendili tavuk sote', 'begendili-tavuk-sote'], ['palamut tava', 'palamut-tava'], ['ızgara palamut', 'palamut-izgara']]) assert.equal(ara(q, 5)[0]?.id, id, q);
});
