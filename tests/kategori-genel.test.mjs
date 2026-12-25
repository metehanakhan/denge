// 1206/yemek-menusu: her yemeğin rafı akla yatkın mı? (Kullanıcı, 25 Aralık: "Peynirde niye tulumba var", "kategori adam akıllı olmalı")
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const F = await import('../js/foods.js');
await F.paketliYukle();
const { FOODS, TEKRAR, kayitBul, ilkPorsiyon, ilkPorsiyonSira } = F;
const A = await import('../js/katalogAgac.js');
const { PAKET_YER } = await import('../js/katalogRaf.js');
const kucuk = (x) => String(x).toLocaleLowerCase('tr');
const GENEL = FOODS.filter((b) => b.barkod === undefined && !b.marka);
const yer = (b) => { const y = A.yerBul(b); return `${y.ust}/${y.alt}`; };
const raf = (r) => GENEL.filter((b) => yer(b) === r || yer(b).startsWith(`${r}/`));

test('her kayıt ağaçta var olan bir rafta; genel yemek "Diğer" rafına düşmez', () => {
  const RAF = new Set(A.UST.flatMap((u) => u.alt.map(([a]) => `${u.id}/${a}`)));
  assert.deepEqual(FOODS.filter((b) => !RAF.has(yer(b))).map((b) => `${b.id}: ${yer(b)}`).slice(0, 20), []);
  assert.deepEqual(GENEL.filter((b) => ['ev/diger', 'fastfood/diger', 'kahvalti/diger', 'sarkuteri/diger', 'salata/diger'].includes(yer(b))).map((b) => b.id), []);
});

test('raflara yabancı yemek karışmaz', () => {
  const YASAK = {
    'sarkuteri/peynir': /tatlı|tulumba|baklava|helva|kek|pasta|börek|poğaça|omlet|salata/, 'ev/corba': /tatlı|pilav|köfte\b|salata/,
    'kahvalti/yumurta': /çikolata|tatlı|makarna|\(yumurtalı\)/, 'ekmek/simit': /kebap|köfte|çorba/, tatli: /çorba|kebab|kebap|köfte|pilav|omlet|salata(?!sı)/,
    'ev/balik': /balık kraker|tavuk|dana|kuzu/, 'ev/tavuk': /tavuk göğsü tatlısı|dana|kuzu/, 'kahvalti/recel': /ekmek|pasta/, dondurma: /çorba|kebap/,
  };
  const hata = [];
  for (const [r, s] of Object.entries(YASAK)) for (const b of raf(r)) if (s.test(kucuk(b.ad))) hata.push(`${r}: ${b.id} (${b.ad})`);
  assert.deepEqual(hata, []);
});

test('çiğ et, balık ve kuru bakliyat yemek raflarında görünmez', () => {
  assert.deepEqual(GENEL.filter((b) => /-cig$/.test(b.id) && /^(ev|fastfood|kahvalti|salata)\//.test(yer(b))).map((b) => `${b.id}: ${yer(b)}`), []);
});

test('bilinen yemekler beklenen rafta', () => {
  const BEKLENEN = {
    tulumba: 'tatli/serbetli', 'tulum-peyniri': 'sarkuteri/peynir', mihlama: 'kahvalti/sicak', menemen: 'kahvalti/yumurta', simit: 'ekmek/simit', acma: 'ekmek/simit',
    'pogaca-kasarli': 'ekmek/simit', 'pogaca-zeytinli': 'ekmek/simit', boyoz: 'ekmek/simit', 'ayvalik-tostu': 'kahvalti/tost', 'biftek-balkabagi': 'ev/et', keskek: 'ev/yoresel',
    'kayseri-yaglama': 'ev/yoresel', 'pideli-kofte': 'ev/yoresel', yuvalama: 'ev/corba', lebeniye: 'ev/corba', kokorec: 'fastfood/sokak', cheeseburger: 'fastfood/burger', sucuk: 'sarkuteri/sarkuteri',
  };
  for (const [id, r] of Object.entries(BEKLENEN)) assert.equal(yer(kayitBul(id)), r, id);
});

test('paketli ürünlerin elle verilen rafı: kimlik var, raf var', () => {
  const RAF = new Set(A.UST.flatMap((u) => u.alt.map(([a]) => `${u.id}/${a}`)));
  for (const [id, r] of PAKET_YER) { const b = FOODS.find((x) => x.id === id); assert.ok(b?.barkod !== undefined, `${id}: ürün yok`); assert.ok(RAF.has(r.join('/')), `${id}: ${r}`); assert.equal(yer(b), r.join('/'), id); }
});

test('raf sayıları ürünlerin toplamını tutar', () => {
  // Bir ürün ikinci bir rafta da görünebilir; asıl yeri tektir ve her ürünün bir yeri vardır
  const ag = A.agacKur(FOODS); assert.equal(ag.yer.size, FOODS.filter((b) => !F.PISMEMIS.has(b.id)).length);
  for (const [id, y] of ag.yer) assert.ok(ag.raf.get(y.ust)?.get(y.alt)?.some((b) => b.id === id), id);
});

test('aynı yemek iki kez listelenmez; gizlenen ikinci kaydın kimliği açılır', () => {
  for (const b of TEKRAR) { assert.ok(!FOODS.some((x) => x.id === b.id), b.id); assert.equal(kayitBul(b.id).ad, b.ad); assert.ok(FOODS.some((x) => x.id === b.ayni), `${b.id} → ${b.ayni}`); }
  const ad = new Map(); for (const b of GENEL) ad.set(kucuk(b.ad), [...(ad.get(kucuk(b.ad)) || []), b.id]);
  assert.deepEqual([...ad.values()].filter((l) => l.length > 1), []);
});

test('ilk porsiyon: tek sarma, tek dilim ya da bir kaşıkla açılmaz', () => {
  for (const id of ['zeytinyagli-sarma', 'nohut-haslanmis', 'izgara-kofte', 'midye-dolma', 'yulaf-ezmesi']) { const b = kayitBul(id); assert.equal(ilkPorsiyonSira(b), 1, id); assert.ok(ilkPorsiyon(b).g >= 45, id); }
  const kod = readFileSync(new URL('../js/foods.js', import.meta.url), 'utf8').match(/const PORSIYONLA = new Set\(\(([\s\S]*?)\)\.split/)[1];
  for (const id of kod.match(/[a-z0-9-]{3,}/g)) assert.ok(kayitBul(id)?.por?.[1], `${id}: ikinci porsiyonu yok`);
});

test('pişmeden yenmeyen hiçbir kayıt yemek listesinde, süzgeçte ya da öneride çıkmaz; aramada pişmişinin altında bulunur', async () => {
  const { PISMEMIS } = await import('../js/foods.js');
  const { ESKI_AD, AD_NOT } = await import('../js/yemekAd.js');
  // Genel kural: kaydın uzun adı "çiğ" ya da "kuru)" diyorsa ya da un, nişasta, hamur ise pişmemiştir; çiğ de yenenler elle ayrılır
  const CIG_YENEN = new Set('ispanak-cig lahana-cig semizotu kabak mantar cig-kofte cig-kofte-durum cig-borek cig-kuruyemis yer-fistigi-cig pancar kereviz enginar-kalbi yulaf-ezmesi kiymali-borek-tava hindistan-cevizi-rende'.split(' '));
  const pismemis = (b) => /-cig$/.test(b.id) || /çiğ|\(kuru\)|kuru\)|\bunu\b|nişasta|kadayıf \(hamur/i.test(ESKI_AD[b.id] || b.ad);
  const eksik = GENEL.filter((b) => pismemis(b) && !CIG_YENEN.has(b.id) && !PISMEMIS.has(b.id)).map((b) => b.id);
  assert.deepEqual(eksik, [], 'pişmemiş kayıt PISMEMIS listesinde olmalı');
  for (const id of PISMEMIS) assert.ok(kayitBul(id), `${id}: kayıt durur (tarif, eski günlük, favori)`);
  const ag = A.agacKur(FOODS), var1 = (l) => l.filter((b) => PISMEMIS.has(b.id)).map((b) => b.id);
  for (const [u, m] of ag.raf) for (const [a, l] of m) assert.deepEqual(var1(l), [], `${u}/${a}`);
  for (const k of A.KOLEKSIYON) assert.deepEqual(var1(A.rafListesi(ag, FOODS, { koleksiyon: k.id })), [], k.id);
  for (const s of A.SUZGEC) assert.deepEqual(var1(A.rafListesi(ag, FOODS, { suzgec: [s.id] })), [], s.id);
  globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {};
  globalThis.document ??= { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {}, toggle() {} } }, documentElement: { dataset: {}, style: {} }, createElement: () => ({ style: {}, dataset: {}, classList: { add() {}, remove() {} }, setAttribute() {}, append() {} }) };
  const { yemekOnerileri } = await import('../js/oneri.js');
  for (const ogun of ['kahvalti', 'ogle', 'aksam', 'ara']) {
    assert.deepEqual(var1(A.ogunOnerisi(FOODS, ag.yer, ogun, null, 500)), [], ogun);
    for (let g = 1; g < 20; g++) for (const x of yemekOnerileri({ kalan: 700, proteinAcik: true, ogun, adet: 12, tarih: `2026-11-${String(g).padStart(2, '0')}` })) assert.ok(!PISMEMIS.has(x.b?.id || x.id), `${ogun} ${x.b?.id}`);
  }
  const { ara } = await import('../js/yemekSec.js');
  for (const [soz, pismis, cig] of [['tavuk göğsü', 'tavuk-gogsu-izgara', 'tavuk-gogsu-cig'], ['kıyma', 'dana-kiyma', 'dana-kiyma-cig'], ['pirinç', 'pirinc-haslanmis', 'pirinc-cig'], ['nohut', 'nohut-haslanmis', 'nohut-cig'], ['somon', 'somon-izgara', 'somon-cig'], ['patates', 'patates-haslanmis', 'patates-cig'], ['bulgur', 'bulgur-pilavi', 'bulgur-cig'], ['makarna', 'makarna-sade', 'makarna-cig']]) {
    const l = ara(soz, 400).map((b) => b.id);
    assert.ok(l.indexOf(pismis) >= 0 && l.indexOf(cig) > l.indexOf(pismis), `${soz}: ${l.indexOf(pismis)} / ${l.indexOf(cig)}`);
    assert.match(AD_NOT[cig], /^Pişmeden tartılmış/);
  }
  assert.ok(ara('kırmızı mercimek', 200).some((b) => b.id === 'kirmizi-mercimek-cig'));
});
