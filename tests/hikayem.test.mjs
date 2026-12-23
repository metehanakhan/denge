// Ayın hikâyesi: sayılar doğru, az kayıtlı ay kısa ama tam, kilo kendiliğinden hiçbir yerde yok (js/hikayem.js, js/hikayemEkran.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage ??= { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const H = await import('../js/hikayem.js');
const { kutular } = await import('../js/hikayemEkran.js');
const { aySahnesi, uykuSahnesi } = await import('../js/hikayemCizim.js');
const { demoVeri } = await import('../js/demo.js');
const gun = (o = {}) => ({ ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, adim: 0, hareket: [], ...o });
const P = { boy: 180, kilo: 90 };

test('hikâye: ay sınırı, toplamlar, en uzun dizi ve en çok yenen doğru', () => {
  const c = (id) => ({ fid: id, ad: id });
  const s = { profil: P, saglikVeri: { uyku: [{ t: '2026-11-03', saat: 7 }, { t: '2026-11-04', saat: 8 }, { t: '2026-11-05', saat: 9 }, { t: '2026-12-01', saat: 2 }] }, tarti: [], gunler: {
    '2026-10-31': gun({ adim: 90000 }), '2026-11-01': gun({ adim: 4000, su: 1000 }), '2026-11-02': gun({ adim: 9000, su: 500, ogun: { ogle: [c('mercimek-corbasi'), c('zeytinyagi')], aksam: [c('mercimek-corbasi')] } }), '2026-11-04': gun({ ogun: { ogle: [c('mercimek-corbasi'), c('zeytinyagi'), c('muz')] }, hareket: [{ dk: 30 }] }), '2026-12-01': gun({ adim: 5 }) } };
  const o = H.ozetle(s, '2026-11', '2026-12-02');
  assert.equal(o.adim, 13000); assert.deepEqual(o.enAdim, { t: '2026-11-02', n: 9000 }); assert.equal(o.su, 1.5); assert.equal(o.dk, 30); assert.equal(o.uyku, 8);
  assert.equal(o.kayit, 5); assert.equal(o.seri, 5); assert.equal(o.tam, true); assert.equal(o.hareket[2], 30); // 4 Kasım 2026 çarşamba
  assert.deepEqual(o.yemek.map((y) => [y.fid, y.n]), [['mercimek-corbasi', 2], ['muz', 1]]);
  assert.deepEqual(o.sayfalar, ['kapak', 'kayit', 'adim', 'yemek', 'su', 'hareket', 'uyku', 'bahce', 'kapanis']);
});
test('hikâye: az kayıtlı ay kısa ama tam; boş kullanıcıda dönem yok; kullanılmayan konu çıkmaz', () => {
  const s = { profil: P, gunler: { '2026-12-10': gun({ su: 200 }) }, tarti: [] }, o = H.ozetle(s, '2026-12', '2026-12-23');
  assert.deepEqual(o.sayfalar, ['kapak', 'kayit', 'kapanis']); assert.equal(o.tam, false); assert.equal(kutular(o).length, 1);
  assert.equal(H.varsayilanDonem({ gunler: {} }, '2026-12-23'), null);
});
test('hikâye: ayın ilk haftasında biten ay açılır, sonra bu ay; yıl iki aydan sonra gelir', () => {
  const s = { gunler: { '2026-11-20': gun({ su: 200 }), '2026-12-02': gun({ su: 200 }) } };
  assert.equal(H.varsayilanDonem(s, '2026-12-05'), '2026-11'); assert.equal(H.varsayilanDonem(s, '2026-12-12'), '2026-12');
  assert.deepEqual(H.donemler(s, '2026-12-12'), { aylar: ['2026-12', '2026-11'], yillar: ['2026'] });
  assert.deepEqual(H.donemler({ gunler: { '2026-12-02': gun({ su: 200 }) } }, '2026-12-12').yillar, []);
});
test('hikâye: kilo hamilelikte hiç sunulmaz, kapalıyken paylaşım kutularında yok; ekranda kalori ve eksik sözü yok', () => {
  const s = demoVeri(), b = Object.keys(s.gunler).sort().at(-1), o = H.ozetle(s, b.slice(0, 7), b);
  assert.ok(!kutular(o).some(([d, a]) => /kg|kilo/.test(`${d} ${a}`))); assert.ok(kutular(o, -1.2).some(([d]) => d === '−1,2 kg')); assert.equal(kutular(o, -1.2).length <= 6, true);
  assert.equal(H.kiloFarki({ ...s, profil: { ...s.profil, saglik: { hamile: true } } }, o), null);
  const metin = readFileSync(new URL('../js/hikayemEkran.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '');
  assert.ok(!/kcal|kalori|eksik|kaçır|maalesef/i.test(metin)); assert.match(metin, /let [^;]*kilo = false/);
});
test('hikâye: yol benzetmesi yürünenden uzun olmaz; 40 km altında yok', () => {
  assert.equal(H.yolBenzet(20), null);
  for (const km of [45, 90, 160, 250, 420, 700, 1200, 3000, 9000]) { const y = H.yolBenzet(km); assert.ok(y.km * y.kez <= km * 1.06, `${km}: ${y.km}`); }
});
test('hikâye: on iki ay, yıl ve uyku manzarası çizilir', () => { for (const a of [null, ...Array(12).keys()]) assert.ok(!/NaN|undefined/.test(aySahnesi(a)), String(a)); assert.ok(!/NaN|undefined/.test(uykuSahnesi(31))); });
