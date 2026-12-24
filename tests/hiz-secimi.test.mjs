// Hız seçimi (24 Aralık): iki seçenek hiçbir kişide aynı haftalık hızı göstermez; sayılar Bugün, Planım, İlerleme ve
// Mebran'ın kullandığı hesapla aynıdır; sınır gevşemez.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store, anahtar, gunEkle } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const H = await import('../js/hizKart.js');

const KISILER = [];
for (const cinsiyet of ['e', 'k']) for (const yas of [18, 35, 52, 67]) for (const boy of [150, 165, 181, 196]) for (const bki of [22, 25.5, 29, 34, 42, 55]) for (const aktivite of [1.2, 1.375, 1.725]) for (const saglik of [{}, { insulin: true }]) {
  const kilo = Math.round(bki * (boy / 100) ** 2 * 10) / 10, alt = calc.hedefKiloAlt(boy);
  const hedefKilo = Math.round(Math.max(alt, kilo * 0.82) * 10) / 10;
  if (kilo - hedefKilo > 1) KISILER.push({ cinsiyet, yas, boy, kilo, hedefKilo, aktivite, saglik, hiz: 0.75 });
}

test('tarama: hiçbir kişide iki seçenek aynı haftalık hızı göstermez, daha hızlı seçenek daha geç varmaz', () => {
  let tek = 0;
  for (const k of KISILER) {
    const l = H.hizKartVerisi(k).filter((x) => !x.kilit), ad = JSON.stringify(k);
    assert.ok(l.length >= 1, ad); if (l.length === 1) tek++;
    const g = l.map((x) => (x.haftada == null ? '-' : x.haftada.toFixed(1)));
    assert.equal(new Set(g).size, g.length, `${ad}: ${g}`);
    for (let i = 1; i < l.length; i++) assert.ok(l[i].kcal < l[i - 1].kcal && l[i].varisGun <= l[i - 1].varisGun, `${ad}: sıra`);
    for (const x of l) {
      const p = calc.plan({ ...k, hiz: x.v, uyarlanabilir: false });
      assert.equal(x.kcal, p.hedef); assert.ok(p.acik <= 1000 + 5 && p.acik <= p.tdee * 0.3 + 5 && p.hedef >= (k.cinsiyet === 'k' ? 1200 : 1500), `${ad}: güvenlik sınırı`);
      if (k.saglik.insulin) assert.ok(p.acik <= 500 && p.acik <= p.tdee * 0.2 + 1, `${ad}: ilaç sınırı`);
    }
    for (const v of [0.5, 0.75, 1]) assert.ok(l.some((x) => x.v === H.hizGecerli(l, v)), `${ad}: kayıtlı ${v} bir seçeneğe düşer`);
  }
  assert.ok(KISILER.length > 700 && tek < KISILER.length, `${KISILER.length} kişi, ${tek} tek seçenekli`);
});

const kur = (k, ek = {}) => {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, uyarlanabilir: false, baslangicKilo: k.kilo, ...k, ...ek });
    s.tarti = [6, 4, 2, 0].map((g) => ({ t: gunEkle(anahtar(), -g), kg: Math.round((k.kilo + g * 0.1) * 10) / 10 }));
  });
  return store.get().profil;
};

test('tutarlılık: seçili hızın kalorisi ve haftalık hızı plan(), varışı tahmin() ile aynı (Bugün, Planım, İlerleme, Mebran)', () => {
  for (const k of KISILER.filter((_, i) => i % 23 === 0)) for (const hiz of [0.5, 0.75]) {
    const p = kur(k, { hiz }), pl = calc.plan(), th = calc.tahmin();
    const l = H.hizKartVerisi(p, { kayitli: true }), x = l.find((y) => !y.kilit && y.v === H.hizGecerli(l, p.hiz)), ad = JSON.stringify({ ...k, hiz });
    if (x.v !== hiz) continue;
    assert.equal(x.kcal, pl.hedef, ad);
    assert.ok(Math.abs((x.haftada || 0) - (pl.haftalikKg > 0.05 ? pl.haftalikKg : 0)) < 1e-9, ad);
    if (th?.hafta != null) assert.equal(x.varisGun, Math.round(th.hafta * 7), `${ad}: varış`);
  }
});

test('kayıtlı Hızlı, sınır onu Dengeli ile aynı yapıyorsa Dengeli\'ye geçer; hedef ve varış değişmez, ayrı kalan Hızlı\'ya dokunulmaz', () => {
  let gecen = 0, kalan = 0;
  for (const k of KISILER.filter((_, i) => i % 11 === 0)) {
    const p = kur(k, { hiz: 1 }), once = calc.plan().hedef, v = calc.hizDuzeltmesi(p);
    if (v == null) { kalan++; continue; }
    gecen++;
    const t0 = calc.tahmin()?.hafta;
    store.guncelle((s) => { s.profil.hiz = v; });
    assert.equal(calc.plan().hedef, once, JSON.stringify(k));
    if (t0 != null) assert.ok(Math.abs(calc.tahmin().hafta - t0) <= 6, `${JSON.stringify(k)}: ${t0} → ${calc.tahmin().hafta}`);
    assert.equal(calc.hizDuzeltmesi(store.get().profil), null, 'ikinci kez değişmez');
  }
  assert.ok(gecen > 5 && kalan > 5, `${gecen} geçti, ${kalan} kaldı`);
});

test('düzeltme hızlandırmaz; mola, bakım ve hedefteyken kişinin seçimine dokunmaz', () => {
  for (const k of KISILER.filter((_, i) => i % 7 === 0)) for (const hiz of [0.5, 0.75, 1]) {
    const v = calc.hizDuzeltmesi(kur(k, { hiz })), ad = JSON.stringify({ ...k, hiz });
    assert.ok(v == null || v < hiz, `${ad} → ${v}`);
    for (const mod of ['mola', 'bakim']) assert.equal(calc.hizDuzeltmesi(kur(k, { hiz, mod })), null, `${ad} ${mod}`);
    assert.equal(calc.hizDuzeltmesi(kur(k, { hiz, hedefKilo: k.kilo - 0.3 })), null, `${ad} hedefte`);
  }
});
