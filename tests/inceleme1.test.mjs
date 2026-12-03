// Koordinatör İncelemesi 1 (3 Aralık) düzeltmeleri: kurulum hız seçimi, rozet, çay/ekmek, SpO2, nabız bandı,
// hareket ekseni, kilo kartı durum rengi.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const calc = await import('../js/calc.js');

test('İnceleme 1/1: her hız seçeneğinin kcal ve varış tarihi aynı hesaptan, aynı kcal iki seçenekte görünmez', () => {
  const temel = { cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75 };
  const profiller = [];
  for (const saglik of [{}, { insulin: true }]) for (const ek of [{}, { cinsiyet: 'k', boy: 165, kilo: 90, hedefKilo: 70 }, { kilo: 150, hedefKilo: 100 }, { kilo: 95, hedefKilo: 85, aktivite: 1.2 }]) profiller.push({ ...temel, ...ek, saglik });
  for (const t of profiller) {
    const l = calc.hizSecenekleri(t);
    const acik = l.filter((x) => !x.kilit);
    assert.ok(acik.length >= 1, 'en az bir seçilebilir hız');
    assert.equal(new Set(acik.map((x) => x.hedef)).size, acik.length, `aynı kcal iki seçenekte: ${JSON.stringify(acik)}`);
    for (const x of acik) {
      assert.equal(x.hedef, calc.plan({ ...t, hiz: x.v, uyarlanabilir: false }).hedef, 'kcal plan() ile aynı');
      assert.equal(x.varisGun, calc.hallYolu({ ...t, hiz: x.v, uyarlanabilir: false }, t.kilo, 1, { gun: 1825 }).varis, 'tarih aynı profil ve sınırlarla');
      assert.ok(x.degerler.includes(x.v));
      if (x.degerler.length > 1) assert.ok(x.sinir, 'birleşen seçeneğin nedeni yazılır');
    }
    // Daha hızlı seçenek: daha az kcal ve daha erken (ya da aynı) varış
    for (let i = 1; i < acik.length; i++) {
      assert.ok(acik[i].hedef < acik[i - 1].hedef, 'hızlıda kcal daha az');
      if (acik[i].varisGun != null && acik[i - 1].varisGun != null) assert.ok(acik[i].varisGun <= acik[i - 1].varisGun, 'hızlıda varış daha erken');
    }
  }
});

test('İnceleme 1/1: şeker ilacında Rahat ve Dengeli aynı kcal → tek seçenek, "İlacın nedeniyle hız sınırlı"', () => {
  const t = { cinsiyet: 'e', yas: 35, boy: 188, kilo: 120, hedefKilo: 95, aktivite: 1.375, hiz: 0.75, saglik: { insulin: true } };
  const l = calc.hizSecenekleri(t);
  const acik = l.filter((x) => !x.kilit);
  assert.equal(acik.length, 1);
  assert.equal(acik[0].v, 0.75, 'önerilen Dengeli kalır');
  assert.deepEqual(acik[0].degerler, [0.5, 0.75]);
  assert.equal(acik[0].sinir, 'İlacın nedeniyle hız sınırlı');
  assert.equal(l.find((x) => x.v === 1).kilit, 'İlacın nedeniyle kapalı');
  // hallYolu da ilaç sınırını uygular: açık ≤ 500 kcal → ilk hafta en çok ~0,5 kg (eskiden %0,5 hızda ~0,66 kg)
  const y = calc.hallYolu(t, t.kilo, 1, { gun: 14 });
  const yS = calc.hallYolu({ ...t, saglik: {} }, t.kilo, 1, { gun: 14 });
  assert.ok(t.kilo - y.yol[1].kg < yS.yol[0].kg - yS.yol[1].kg, 'ilaçta ilk hafta kaybı daha az');
});
