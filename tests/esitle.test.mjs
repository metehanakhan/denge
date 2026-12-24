// Eşitleme (js/esitle.js): birleştirme kuralları ve çok telefonlu senaryolar. Sunucu burada sunucu/supabase/uyelik.sql esitle()'nin
// küçük eşidir; gerçek Postgres'te aynı senaryolar: tools/uyelik-sql-deneme.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { birlestir, kayitlara, sabit, esitle, BOS, CIHAZDA } from '../js/esitle.js';
import { sahteSunucu, telefon, senaryolar, rastgeleDeneme } from '../tools/uyelik-senaryo.mjs';

test('sabit yazım anahtar sırasına bakmaz, undefined yok sayılır', () => {
  assert.equal(sabit({ b: 1, a: [1, { d: 2, c: undefined }] }), sabit({ a: [1, { d: 2 }], b: 1 }));
  assert.notEqual(sabit([1, 2]), sabit([2, 1]));
});
test('bir yanda değişen o yandan alınır', () => {
  assert.equal(birlestir(1, 2, 1), 2); assert.equal(birlestir(1, 1, 3), 3);
  assert.equal(birlestir(1, 2, 3, true), 2); assert.equal(birlestir(1, 2, 3, false), 3);
  assert.equal(birlestir({ a: 1 }, undefined, { a: 1 }), undefined, 'silinen silinir');
  assert.deepEqual(birlestir({ a: 1 }, undefined, { a: 2 }), { a: 2 }, 'silinip değişen kalır');
});
test('aynı gün iki telefonda: öğünler birleşir, silinen geri gelmez, su toplanır, adımın büyüğü', () => {
  const g = (l, su, adim) => ({ ogun: { ogle: l.map((id) => ({ id, k: 100 })) }, su, adim });
  const s = birlestir(g(['a', 'b'], 500, 1000), g(['a', 'b', 'c'], 750, 4000), g(['b', 'd'], 1000, 3000), true, 'gun|2026-12-24');
  assert.deepEqual(s.ogun.ogle.map((x) => x.id).sort(), ['b', 'c', 'd']);
  assert.equal(s.su, 1250); assert.equal(s.adim, 4000);
});
test('aynı kayıt günde bir kez: taşınan öğün de, iki kez gelen de iki kez sayılmaz', () => {
  const o = (id, k = 100) => ({ id, k }), kac = (s) => Object.values(s.ogun).flat().map((x) => x.id).sort();
  const ogleden = { ogun: { ogle: [o('a'), o('b')], aksam: [] }, su: 0, hareket: [o('h')] }, aksama = { ogun: { ogle: [o('b')], aksam: [o('a')] }, su: 0, hareket: [o('h')] };
  for (const yeni of [true, false]) { // taban bilinmiyor: yeni telefon, yedekten dönüş, hesapsız başlayıp kaydolan
    const s = birlestir(undefined, ogleden, aksama, yeni, 'gun|2026-12-24');
    assert.deepEqual(kac(s), ['a', 'b']); assert.equal(s.ogun[yeni ? 'ogle' : 'aksam'].some((x) => x.id === 'a'), true, 'yeri sonradan yazanın yeri'); assert.equal(s.hareket.length, 1);
  }
  const iki = birlestir(ogleden, { ogun: { ogle: [o('b')], aksam: [o('a')] } }, { ogun: { ogle: [o('b')], ara: [o('a')] } }, false, 'gun|2026-12-24'); // iki telefonda ayrı öğüne taşındı
  assert.deepEqual(kac(iki), ['a', 'b']); assert.equal(iki.ogun.ara[0].id, 'a');
  assert.deepEqual(kac(birlestir(undefined, { ogun: { ogle: [o('x')] } }, { ogun: { ogle: [o('x', 120)] } }, true, 'gun|2026-12-24')), ['x']);
  assert.deepEqual(kac(birlestir(undefined, { ogun: { ogle: [o('x')] } }, { ogun: { ogle: [o('y')] } }, true, 'gun|2026-12-24')), ['x', 'y'], 'ayrı ayrı yazılan iki öğün ikisi de kalır');
});
test('taban yokken hiçbir şey silinmez, liste güne göre sıralanır', () => {
  const s = birlestir(undefined, [{ t: '2026-12-01', kg: 90 }, { t: '2026-12-03', kg: 89 }], [{ t: '2026-12-02', kg: 89.5 }, { t: '2026-12-03', kg: 88 }], false, 'alan|tarti');
  assert.deepEqual(s, [{ t: '2026-12-01', kg: 90 }, { t: '2026-12-02', kg: 89.5 }, { t: '2026-12-03', kg: 88 }]);
});
test('set sayıları ve koordinat parçalanmaz', () => {
  assert.deepEqual(birlestir([8, 8], [9, 9], [8, 10], true), [9, 9]);
  assert.deepEqual(birlestir([0, 0], [1, 2], [3, 4], false), [3, 4]);
});
test('gezi: yer bir yandan bütün gelir, damgalar birleşir', () => {
  const b = { iz: [[34]], yarim: { h: 1 }, damga: { 34: 'x' }, gezi: {} };
  const s = birlestir(b, { ...b, iz: [[34, 41]], yarim: { h: 5 }, damga: { 34: 'x', 41: 'y' } }, { ...b, iz: [[34, 59]], yarim: { h: 9 }, damga: { 34: 'x', 59: 'z' } }, true, 'alan|turkiye');
  assert.deepEqual([s.iz, s.yarim], [[[34, 41]], { h: 5 }]);
  assert.deepEqual(Object.keys(s.damga), ['34', '41', '59']);
});
test('cihaza özel olan ve Mebran sohbeti hesaba gitmez', () => {
  const k = kayitlara({ v: 3, gunler: { '2026-12-24': { su: 1 } }, hc: { bagli: true }, hcGunluk: {}, izin: {}, mebra: { tercih: ['x'], sohbet: { mesajlar: ['gizli'] }, sorular: ['gizli'] }, sonYedek: null });
  assert.deepEqual([...k.keys()], ['alan|v', 'gun|2026-12-24', 'alan|mebra']);
  assert.ok(!sabit([...k.values()]).includes('gizli'));
  assert.ok(CIHAZDA.has('telAdim'));
});
for (const [ad, fn] of Object.entries(senaryolar)) test(`senaryo: ${ad}`, () => fn(async () => sahteSunucu()));
test('üç telefon, rastgele değişiklik, kopma ve çökme: hepsi aynı yerde buluşur, eklenen kaybolmaz', async () => {
  for (let i = 1; i <= 25; i++) await rastgeleDeneme(i, sahteSunucu());
});
test('ağ kesilirse kayıt olduğu gibi kalır', async () => {
  const t = telefon(sahteSunucu()); t.yaz((s) => { s.gunler['2026-12-24'] = { su: 250 }; });
  const once = sabit(kayitlara(t.durum()));
  await assert.rejects(esitle({ ...t.baglam, cagir: async () => { throw new TypeError('Failed to fetch'); } }));
  assert.equal(sabit(kayitlara(t.durum())), once);
  assert.equal(BOS().son, 0);
});
test('dinî inancı belli edebilecek kayıtlar (oruç, Ramazan) hesaba gitmez, telefondaki silinmez', async () => {
  const cagir = sahteSunucu(), giden = [], izle = (g) => { giden.push(JSON.stringify(g)); return cagir(g); }, a = telefon(izle), b = telefon(izle);
  a.yaz((s) => { s.oruc = { plan: 16, gecmis: [{ t: '2026-12-01' }] }; s.profil.ramazan = { acik: true, sehir: 'Muş' }; }); await a.esitle();
  assert.ok(!/ramazan|oruc|Muş/.test(giden.join()));
  await b.esitle(); b.yaz((s) => { s.profil.kilo = 77; }); await b.esitle(); await a.esitle();
  assert.equal(a.durum().profil.kilo, 77); assert.deepEqual(a.durum().profil.ramazan, { acik: true, sehir: 'Muş' }); assert.equal(a.durum().oruc.gecmis.length, 1); assert.equal(b.durum().profil.ramazan, undefined);
});
