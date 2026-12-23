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
test('Bahçe: her bitkinin dokuz evresi çizilir, birbirinden ayrıdır ve ara değerlerde bozulmaz', async () => {
  const T = await import('../js/bahceTur.js'), sade = (x) => x.replace(/bb\d+_/g, '');
  assert.deepEqual(Object.keys(T.EVRE_ADI).sort(), Object.keys(B.BITKILER).sort());
  for (const x of Object.keys(B.BITKILER)) {
    assert.equal(T.EVRE_ADI[x].length, B.BOY + 1); assert.equal(new Set(T.EVRE_ADI[x]).size, B.BOY + 1, x);
    if (T.AGACLAR.has(x)) assert.equal(T.EVRE_ADI[x].at(-1), 'Erişkin ağaç');
    const l = []; for (let b = 0; b <= 8; b += 0.25) { const s = T.bitkiCiz(x, b); assert.ok(s.length > 900 && s.length < 1e5 && !/NaN|undefined|Infinity/.test(s), `${x} ${b} ${s.length}`); if (Number.isInteger(b)) l.push(sade(s)); }
    assert.equal(new Set(l).size, 9, x); assert.equal(sade(T.bitkiCiz(x, 8)), l[8], `${x} hep aynı`);
  }
});
test('Bahçe: konuklar, ışıklar ve bütün bahçeler çizilir; gece arı ve kelebek yok', () => {
  for (const k of B.KONUK) assert.ok(!/undefined/.test(C.konukSvg(k.id)));
  for (const isik of ['sabah', 'gunduz', 'aksam', 'gece']) for (const b of B.BAHCELER) { assert.equal(b.d.length, B.YATAK); assert.ok(b.d.every((x) => B.BITKILER[x])); const s = C.bahceSvg({ bitkiler: b.d.map((tur, i) => ({ i, tur, bakim: (i * 5) % 9 })), konuklar: B.KONUK.map((k) => k.id), isik }); assert.ok(!/NaN|undefined/.test(s)); }
  assert.deepEqual(C.isiktakiler(['ari', 'kelebek', 'kus'], 'gece'), ['kus']);
});

test('resim olarak konan her çizimde ad alanı ve boy vardır (yoksa tarayıcı çizmez): on iki ay sahnesi, bitki, konuk', async () => {
  const { resimSvg } = await import('../js/bahceKatman.js'), { aySahnesi } = await import('../js/hikayemCizim.js'), { konukSvg, bahceSvg } = await import('../js/bahceCizim.js'), { bitkiSvg } = await import('../js/bahceTur.js');
  const l = [...Array.from({ length: 12 }, (_, ay) => aySahnesi(ay, { kesit: '60 260 300 380' })), bitkiSvg('nar', 5), konukSvg('kedi', 'gece'), bahceSvg({ bitkiler: [], isik: 'gunduz' })];
  for (const [i, x] of l.entries()) { const bas = /^\s*<svg [^>]*>/.exec(resimSvg(x))?.[0] ?? ''; assert.equal(bas.match(/ xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g)?.length, 1, `${i}: ${bas}`); assert.match(bas, / width="\d+" height="\d+"/); }
});
