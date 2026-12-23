// Bahçe: yalnız kaydın varlığı sayılır; solmaz, küçülmez, az yemeyi ödüllendirmez (js/bahce.js); çizimler bütün (js/bahceCizim.js).
import test from 'node:test';
import assert from 'node:assert/strict';
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const B = await import('../js/bahce.js');
const C = await import('../js/bahceCizim.js');
const gun = (o = {}) => ({ ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, adim: 0, hareket: [], ...o });
const t = (i) => { const d = new Date(Date.UTC(2026, 0, 1 + i)); return d.toISOString().slice(0, 10); };
const dolu = (n) => ({ gunler: Object.fromEntries(Array.from({ length: n }, (_, i) => [t(i), gun({ su: 200, adim: 100, ogun: { ogle: [{ id: 'x' }] } })])), saglikVeri: { uyku: Array.from({ length: n }, (_, i) => ({ t: t(i) })) } });

test('Bahçe: günde en çok dört bakım; miktar, kalori ve hedef etkilemez', () => {
  const az = { gunler: { [t(0)]: gun({ su: 50, adim: 10, ogun: { ogle: [{ id: 'marul', gram: 5 }] } }) } }, cok = { gunler: { [t(0)]: gun({ su: 5000, adim: 40000, ogun: { ogle: [{ id: 'baklava', gram: 900 }], aksam: [{ id: 'pide' }] } }) } };
  assert.equal(B.bahceDurumu(az, t(0)).toplam, 3); assert.equal(B.bahceDurumu(cok, t(0)).toplam, 3);
  assert.equal(B.bahceDurumu(dolu(1), t(0)).toplam, 4);
});
test('Bahçe: boş günler ve silinen kayıtlar bahçeyi küçültmez', () => {
  const s = dolu(10); B.enCokYaz(s); const once = B.bahceDurumu(s, t(10));
  assert.equal(once.toplam, 40); assert.equal(once.acan, 5);
  assert.deepEqual(B.bahceDurumu(s, t(200)).bitkiler, once.bitkiler);
  for (const g of Object.keys(s.gunler).slice(3)) delete s.gunler[g];
  assert.equal(B.bahceDurumu(s, t(10)).toplam, 40); B.enCokYaz(s); assert.equal(s.bahce.enCok, 40);
});
test('Bahçe: boş kullanıcıda bahçe boş ama hazır; bir yılda sayılar taşmaz, bahçeler sırayla biter', () => {
  const b = B.bahceDurumu({ gunler: {} }, t(0)); assert.equal(b.toplam, 0); assert.equal(b.simdiki.i, 0); assert.ok(b.bitkiler.every((x) => x.evre === 0));
  const y = B.bahceDurumu(dolu(365), t(365)); assert.equal(y.sira, Math.floor(1460 / 96)); assert.equal(y.bitenler.length, y.sira); assert.ok(y.bitkiler.every((x) => x.bakim >= 0 && x.bakim <= 8));
  assert.equal(Object.values(B.koleksiyon(y)).reduce((a, x) => a + x, 0), y.sira * 12 + y.acan);
});
test('Bahçe: açma günü eşiğin geçildiği gün', () => { const d = B.bahceDurumu(dolu(10), t(9)); assert.deepEqual(d.bitkiler.slice(0, 5).map((x) => x.acti), [t(1), t(3), t(5), t(7), t(9)]); });
test('Bahçe: her bitki, evre, konuk ve ışık çizilir', () => {
  for (const x of Object.keys(B.BITKILER)) for (let e = 1; e <= 4; e++) { const s = C.bitkiSvg(x, e); assert.ok(s.length > 90 && !/NaN|undefined/.test(s), `${x} ${e}`); }
  for (const k of B.KONUK) assert.ok(!/undefined/.test(C.konukSvg(k.id)));
  for (const isik of ['sabah', 'gunduz', 'aksam', 'gece']) for (const b of B.BAHCELER) { assert.equal(b.d.length, B.YATAK); assert.ok(b.d.every((x) => B.BITKILER[x])); const s = C.bahceSvg({ bitkiler: b.d.map((tur, i) => ({ i, tur, evre: 4 })), konuklar: B.KONUK.map((k) => k.id), isik }); assert.ok(!/NaN|undefined/.test(s)); }
});
