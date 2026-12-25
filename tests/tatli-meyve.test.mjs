// 120/tatli-meyve (18 Aralık; kullanıcı: "Tatlılarda, pastalarda kaçırdığımız olmasın; kahvecilerdeki her pasta, kruvasan,
// cookie hepsi eklensin. Meyvelere odaklansın, her meyveyi koyalım."). js/foods.js EK3: her yeni kayıt aramada bulunur,
// kcal, lif ve şeker dolu, kategorisi ağaçta; her meyve fotoğraflı (kendi ya da temsilî); zincir ürünü yaklaşık ve markasıyla bulunur.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { FOODS, EK3: EK3_HEPSI, KATEGORILER, TEKRAR } = await import('../js/foods.js');
// Aynı yemeğin ikinci kaydı listede ve aramada çıkmaz (js/foods.js TEKRAR; tests/kategori-genel.test.mjs denetler)
const EK3 = EK3_HEPSI.filter((x) => !TEKRAR.some((t) => t.id === x.id));
const { ara } = await import('../js/yemekSec.js');
const { yemekGorseli, GORSEL_BEKLEYEN } = await import('../js/yemekGorsel.js');
const A = await import('../js/katalogAgac.js');

test('EK3: kayıt sayısı, alanlar dolu, enerji tutarlı, kategori tanımlı', () => {
  assert.ok(EK3.length >= 400, `yeni kayıt ${EK3.length}`);
  for (const f of EK3) {
    for (const a of ['k', 'p', 'c', 'f', 'l', 's', 'sk']) assert.ok(typeof f[a] === 'number' && f[a] >= 0, `${f.id}.${a}`);
    assert.ok(f.k > 0, `${f.id} kcal`);
    assert.ok(KATEGORILER.includes(f.kat), `${f.id}: ${f.kat}`);
    assert.ok(f.por.length && f.por.every(([ad, g]) => ad && g > 0), `${f.id} porsiyon`);
    const h = 4 * f.p + 4 * f.c + 9 * f.f;
    if (f.k > 40) assert.ok(Math.abs(h - f.k) / f.k <= 0.2, `${f.id}: ${f.k} kcal, makrodan ${Math.round(h)}`);
  }
});

test('EK3: her kayıt adıyla, arama sözüyle ve (zincirde) markasıyla bulunur', () => {
  const hata = [];
  for (const f of EK3) {
    if (!ara(f.ad, 300).includes(f)) hata.push(`${f.id}: adıyla yok`);
    if (!f.arama || !ara(f.arama.split(' ').slice(0, 2).join(' '), 500).includes(f)) hata.push(`${f.id}: arama sözüyle yok`);
    if (f.marka) {
      if (!f.yk) hata.push(`${f.id}: yaklaşık işareti yok`);
      if (!ara(`${f.marka} ${f.ad.slice(f.marka.length).trim().split(' ')[0]}`, 500).includes(f)) hata.push(`${f.id}: markasıyla yok`);
    }
  }
  assert.deepEqual(hata, []);
  for (const [sorgu, id] of [['ejder meyvesi', 'ejder-meyvesi'], ['dragon fruit', 'ejder-meyvesi'], ['carkifelek', 'carkifelek'], ['passion fruit', 'carkifelek'],
    ['yenidünya', 'yenidunya'], ['musmula', 'musmula'], ['trabzon hurması', 'trabzon-hurmasi'], ['blueberry', 'yaban-mersini'], ['yeşil elma', 'elma-yesil'],
    ['lici', 'lici'], ['frenk üzümü', 'frenk-uzumu'], ['goji', 'goji-uzumu'], ['meyve salatası', 'meyve-salatasi'], ['red velvet cookie', 'red-velvet-cookie'],
    ['coffy tiramisu', 'coffy-tiramisu'], ['arabica cheesecake', 'arabica-frambuazli-cheesecake'], ['özsüt kazandibi', 'ozsut-kazandibi'], ['ozsut kazandibi', 'ozsut-kazandibi'],
    ['starbucks donut', 'starbucks-cilekli-donut'], ['kup griye', 'kup-griye'], ['dondurma çilekli', 'dondurma-cilekli'], ['pankek', 'pankek-akcaagac']]) {
    assert.ok(ara(sorgu, 12).some((b) => b.id === id), `${sorgu} → ${id}: ${ara(sorgu, 12).map((b) => b.id)}`);
  }
});

test('meyveler: her meyve kaydı fotoğraflı; taze meyvede adet küçük/orta/büyük ya da avuç/kase porsiyonu', () => {
  const meyve = FOODS.filter((f) => f.kat === 'Meyve');
  assert.ok(meyve.length >= 70, `meyve ${meyve.length}`);
  for (const f of meyve) {
    assert.ok(yemekGorseli(f.id)?.kapak || GORSEL_BEKLEYEN.has(f.id), `${f.id}: görsel yok`); // 1.20.1: uyumsuz görsel kaldırıldı
    const adlar = f.por.map(([a]) => a).join(' | ');
    if (!/kuru|hurma|pestil|goji|salata|tabağı|medjool/i.test(`${f.id} ${f.ad}`)) assert.ok(/küçük|büyük|avuç|kase|salkım/.test(adlar), `${f.id}: ${adlar}`);
  }
  for (const id of ['limon', 'ananas', 'mango', 'avokado', 'nar', 'incir', 'cilek', 'kiraz', 'visne', 'kayisi', 'seftali', 'nektarin', 'erik', 'karpuz', 'kavun', 'bogurtlen', 'ahududu',
    'yaban-mersini', 'dut', 'hurma', 'trabzon-hurmasi', 'ejder-meyvesi', 'lici', 'papaya', 'guava', 'carkifelek', 'murver', 'kizilcik', 'musmula', 'yenidunya', 'frenk-uzumu']) {
    assert.ok(FOODS.some((f) => f.id === id), id);
  }
});

test('kategori ağacı: her yeni kayıt bir birincil rafta; meyve meyvede, zincir kafede', () => {
  const ag = A.agacKur(FOODS);
  for (const f of EK3) {
    const y = ag.yer.get(f.id);
    assert.ok(y && ag.raf.get(y.ust).get(y.alt).includes(f), `${f.id}: rafta yok`);
    if (f.kat === 'Meyve') assert.equal(y.ust, 'meyve', f.id);
    if (f.marka) assert.equal(y.ust, 'kafe', f.id);
  }
  assert.equal(ag.yer.get('kuru-mango').alt, 'kuru');
  assert.equal(ag.yer.get('dondurma-cilekli').ust, 'dondurma'); // 1.20.1: dondurma kendi kutucuğunda
  assert.equal(ag.yer.get('cheesecake-fistikli').alt, 'pasta');
});
