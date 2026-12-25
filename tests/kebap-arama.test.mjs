// Z5a: kebapçı ve dürümcü çeşitleri (Urfa, porsiyon, dürüm, ekmek arası, şiş) ve yemek aramasının sıralaması.
// Kullanıcı: "adana var urfa yok … tavuk şiş dürüm porsiyon her seçenek aradım mı bulmalıyım".
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = {
  getItem: (k) => (k in depo ? depo[k] : null),
  setItem: (k, v) => { depo[k] = String(v); },
  removeItem: (k) => { delete depo[k]; },
};
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
const ogeYap = () => new Proxy({ style: {}, classList: { add() {}, remove() {}, toggle() {} }, dataset: {} }, {
  get: (o, k) => (k in o ? o[k] : typeof k === 'string' ? () => ogeYap() : undefined),
  set: (o, k, v) => { o[k] = v; return true; },
});
globalThis.location = { hash: '#/ogunler', search: '', href: 'http://yerel/#/ogunler' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: ogeYap(), createElement: () => ogeYap(), documentElement: ogeYap() };

const { FOODS, KATEGORILER } = await import('../js/foods.js');
const { ara } = await import('../js/yemekSec.js');
const { ayristir } = await import('../js/ayristir.js');
const { eskiAd } = await import('../js/yemekAd.js');
const besin = new Map(FOODS.map((f) => [f.id, f]));

// Yeni kayıtlar: [id, beklenen porsiyon etiketi ve gramı (ilk seçenek)]
const YENI = {
  'urfa-kebap': ['1 şiş', 90], 'patlican-kebap': ['1 porsiyon (2 şiş)', 300], 'ciger-sis': ['1 şiş', 40],
  'adana-porsiyon': ['1 porsiyon (2 şiş)', 410], 'adana-porsiyon-pilavli': ['1 porsiyon (2 şiş)', 510],
  'adana-durum': ['1 dürüm', 240], 'adana-ekmek': ['1 adet (yarım ekmek)', 250],
  'urfa-porsiyon': ['1 porsiyon (2 şiş)', 410], 'urfa-porsiyon-pilavli': ['1 porsiyon (2 şiş)', 510],
  'urfa-durum': ['1 dürüm', 240], 'urfa-ekmek': ['1 adet (yarım ekmek)', 250],
  'tavuk-sis-porsiyon': ['1 porsiyon (2 şiş)', 410], 'tavuk-sis-porsiyon-pilavli': ['1 porsiyon (2 şiş)', 510],
  'tavuk-sis-ekmek': ['1 adet (yarım ekmek)', 250],
  'kuzu-sis-porsiyon': ['1 porsiyon (2 şiş)', 410], 'kuzu-sis-porsiyon-pilavli': ['1 porsiyon (2 şiş)', 510],
  'kuzu-sis-durum': ['1 dürüm', 240],
  'ciger-porsiyon': ['1 porsiyon (5 şiş)', 430], 'ciger-durum': ['1 dürüm', 270],
  'kanat-porsiyon': ['1 porsiyon (8 kanat)', 470], 'pirzola-porsiyon': ['1 porsiyon (4 pirzola)', 390],
  'kofte-porsiyon': ['1 porsiyon (6 köfte)', 400], 'kofte-durum': ['1 dürüm', 250],
  'beyti-sarma': ['1 porsiyon', 420], 'ali-nazik': ['1 porsiyon', 380], 'tavuk-iskender': ['1 porsiyon', 335],
  'yarim-ekmek-tavuk-doner': ['1 adet', 285], 'pilav-ustu-tavuk-doner': ['1 porsiyon', 350],
};

test('yeni kayıtlar: hepsi var, kimlikler tekil, kategori geçerli, ilk porsiyon beklenen', () => {
  assert.equal(new Set(FOODS.map((f) => f.id)).size, FOODS.length, 'besin kimlikleri tekil');
  for (const [id, [etiket, g]] of Object.entries(YENI)) {
    const b = besin.get(id);
    assert.ok(b, `${id} yok`);
    assert.ok(KATEGORILER.includes(b.kat), `${id}: kategori ${b.kat}`);
    assert.deepEqual(b.por[0], [etiket, g], `${id}: ilk porsiyon`);
    for (const [ad, gr] of b.por) assert.ok(ad && gr > 0 && gr <= 600, `${id}: porsiyon ${ad} ${gr} g`);
  }
});

test('makro tutarlılığı: 4p + 4c + 9f ≈ k (±%10) ve değerler gerçekçi', () => {
  for (const id of Object.keys(YENI)) {
    const b = besin.get(id);
    const hesap = 4 * b.p + 4 * b.c + 9 * b.f;
    assert.ok(Math.abs(hesap - b.k) / b.k <= 0.1, `${id}: ${b.k} kcal, makrolardan ${hesap.toFixed(0)}`);
    assert.ok(b.k > 80 && b.k < 320, `${id}: ${b.k} kcal/100 g`);
    assert.ok(b.s > 0 && b.s < 1000 && b.l >= 0, `${id}: sodyum ${b.s}, lif ${b.l}`);
  }
});

test('Urfa ile Adana: kalori çok yakın (acı biber farkı), porsiyonlar aynı', () => {
  const a = besin.get('adana-kebap');
  const u = besin.get('urfa-kebap');
  assert.ok(Math.abs(a.k - u.k) <= 10, `Adana ${a.k}, Urfa ${u.k}`);
  assert.deepEqual(u.por, a.por);
  for (const tur of ['porsiyon', 'porsiyon-pilavli', 'durum', 'ekmek']) {
    assert.ok(Math.abs(besin.get('adana-' + tur).k - besin.get('urfa-' + tur).k) <= 10, tur);
  }
});

test('bileşik kayıtlar: bir porsiyonun kalorisi gerçekçi aralıkta (kebapçı tabağı, dürüm, ekmek arası)', () => {
  const kcal = (id) => (besin.get(id).k * besin.get(id).por[0][1]) / 100;
  for (const id of ['adana-durum', 'urfa-durum', 'kuzu-sis-durum', 'kofte-durum', 'ciger-durum']) {
    assert.ok(kcal(id) > 400 && kcal(id) < 700, `${id}: ${kcal(id)} kcal`);
  }
  for (const id of ['adana-porsiyon', 'urfa-porsiyon', 'kuzu-sis-porsiyon', 'ciger-porsiyon']) {
    assert.ok(kcal(id) > 550 && kcal(id) < 900, `${id}: ${kcal(id)} kcal`);
  }
  for (const id of ['adana-porsiyon', 'urfa-porsiyon', 'kuzu-sis-porsiyon', 'tavuk-sis-porsiyon']) {
    assert.ok(kcal(id + '-pilavli') - kcal(id) > 150, `${id}: pilavlı tabakta 100 g pilav fazlası`);
  }
  // Tavuk şiş tabağı Adana tabağından hafif
  assert.ok(kcal('tavuk-sis-porsiyon') < kcal('adana-porsiyon'));
});

// Sorgu → ilk 3 sonuçta olması gereken kayıt(lar)
const SORGU = [
  ['urfa', ['urfa-kebap']], ['urfa kebap', ['urfa-kebap']], ['urfa dürüm', ['urfa-durum']], ['Urfa Dürüm', ['urfa-durum']],
  ['adana', ['adana-kebap']], ['adana porsiyon', ['adana-porsiyon', 'adana-porsiyon-pilavli']], ['adana dürüm', ['adana-durum']],
  ['adana durum', ['adana-durum']], ['adana ekmek', ['adana-ekmek']],
  ['tavuk şiş', ['tavuk-sis', 'durum-tavuk-sis']], ['tavuk sis', ['tavuk-sis']], ['tavuk şiş dürüm', ['durum-tavuk-sis']],
  ['tavuk şiş porsiyon', ['tavuk-sis-porsiyon']], ['şiş dürüm', ['kuzu-sis-durum', 'durum-tavuk-sis']],
  ['tavuk dürüm', ['durum-tavuk-sis', 'durum-doner-tavuk']], ['iskender', ['iskender', 'tavuk-iskender']],
  ['beyti', ['beyti-sarma']], ['ciğer', ['ciger-sis', 'ciger-durum']], ['ciger', ['ciger-sis']], ['kebap', ['adana-kebap', 'urfa-kebap']],
  ['kuzu şiş', ['kuzu-sis']], ['patlıcan kebap', ['patlican-kebap']], ['ali nazik', ['ali-nazik']], ['kanat', ['tavuk-kanat', 'kanat-porsiyon']],
  ['pirzola', ['kuzu-pirzola']], ['kasap köfte', ['izgara-kofte']], ['köfte dürüm', ['kofte-durum']],
  ['tavuk döner', ['doner-tavuk']], ['et döner', ['doner-et']], ['ekmek arası', ['adana-ekmek']],
];
test('arama: her sorguda beklenen kayıt ilk 3 sonuçta (Türkçe harf ve büyük/küçük harf duyarsız)', () => {
  const eksik = [];
  for (const [q, beklenen] of SORGU) {
    const ilk = ara(q, 3).map((b) => b.id);
    for (const id of beklenen) if (!ilk.includes(id)) eksik.push(`${q} → ${id} (ilk 3: ${ilk.join(', ')})`);
  }
  assert.deepEqual(eksik, []);
});

test('arama: "dürüm" ve "porsiyon" ilk 3 sonucu hep o biçimden; "tavuk şiş" sosis getirmez', () => {
  assert.ok(ara('dürüm', 3).every((b) => /dürüm/i.test(b.ad)), 'dürüm');
  assert.ok(ara('porsiyon', 3).every((b) => /porsiyon/i.test(eskiAd(b))), 'porsiyon');
  assert.ok(!ara('tavuk şiş', 5).some((b) => b.id === 'sosis'), 'sosis şiş değildir');
});

test('arama sıralaması: tam söz > söz başı > içerme; iyelik eki tam söz sayılır; eski sorgular bozulmaz', () => {
  // "pilav" → "Pirinç pilavı" ve "Bulgur pilavı" ilk beşte (iyelik eki)
  const pilav = ara('pilav', 5).map((b) => b.id);
  for (const id of ['pirinc-pilavi', 'bulgur-pilavi']) assert.ok(pilav.includes(id), `pilav → ${id}: ${pilav}`);
  assert.equal(ara('simit')[0].id, 'simit');
  assert.equal(ara('mercimek çorbası')[0].id, 'mercimek-corbasi');
  assert.deepEqual(ara('çay', 2).map((b) => b.id), ['cay-sekersiz', 'cay-sekerli']);
  assert.deepEqual(ara('   '), []);
  assert.equal(ara('xyzbulunmaz').length, 0);
});

test('tek satır kayıt: "urfa" artık Urfa kebap; porsiyon 180 g, "1 şiş urfa" 90 g; beyti ve ciğer şiş bulunur', () => {
  assert.equal(ayristir('urfa')[0].besin.id, 'urfa-kebap');
  assert.equal(ayristir('1 urfa kebap')[0].gram, 180);
  assert.equal(ayristir('1 şiş urfa')[0].gram, 90);
  assert.equal(ayristir('beyti')[0].besin.id, 'beyti-sarma');
  assert.equal(ayristir('adana dürüm')[0].besin.id, 'adana-durum');
  const [c] = ayristir('2 şiş ciğer şiş');
  assert.equal(c.besin.id, 'ciger-sis');
  assert.equal(c.gram, 80);
});
