// Mebran genişletilmiş bilgi (1.19, 119/bilgi; js/mebraBilgiEk.js): kapsam, "daha fazla anlat" ayrıntısı, kayıt modu,
// besin sayılarının foods.js'ten gelmesi, kalori sorusunun besin kartında kalması ve yazım hataları.
// Profil yalnız js/demo.js'teki yapay veriden kurulur.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const BL = await import('../js/mebraBilgi.js');
const EK = await import('../js/mebraBilgiEk.js');
const { FOODS } = await import('../js/foods.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const SAAT = { simdi: new Date('2026-12-07T14:00:00') };

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = () => store.get();
const sor = (q, b = {}) => M.cevapla(q, s(), b, SAAT);
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
const cumle = (m) => (m.match(/[.!?](?=\s|$)/g) || []).length || 1;

test('kapsam: en az 200 ek konu, bilgi bankasında; yeni alanlar, kılavuz sayıları ve kurumlar birleşmiş', () => {
  assert.ok(EK.EK_KONULAR.length >= 200, `ek konu ${EK.EK_KONULAR.length}`);
  for (const x of EK.EK_KONULAR) assert.equal(BL.konu(x.id), x, x.id);
  for (const a of Object.keys(EK.ALANLAR_EK)) assert.ok(EK.EK_KONULAR.some((x) => x.alan === a), `boş alan ${a}`);
  for (const [ad, k] of Object.entries(EK.KILAVUZ_EK)) assert.equal(BL.KILAVUZ[ad], k, ad);
  for (const k of EK.KURUMLAR_EK) assert.ok(BL.KURUMLAR.includes(k), k);
  // Güvenlik sınırları calc.js ile aynı (gevşetilmez)
  assert.equal(EK.KILAVUZ_EK.tabanKadin.deger, 1200);
  assert.equal(EK.KILAVUZ_EK.tabanErkek.deger, 1500);
  assert.equal(EK.KILAVUZ_EK.acikUst.deger, 1000);
  assert.equal(EK.KILAVUZ_EK.acikUst.oran, 30);
});

test('ayrıntı: "daha fazla anlat" önce ayrıntıyı, sonra aynı alandan sıradaki konuyu getirir; çip yalnız ayrıntı varken', () => {
  const ayrintili = EK.EK_KONULAR.filter((x) => x.d);
  assert.ok(ayrintili.length >= 40, `ayrıntılı konu ${ayrintili.length}`);
  const c1 = sor('Verdiğim kiloyu nasıl korurum?');
  assert.equal(c1.baglam.bilgi, 'kilo-koruma');
  assert.ok(c1.ciplar.includes('Daha fazla anlat'));
  const c2 = sor('daha fazla anlat', c1.baglam);
  assert.equal(c2.baglam.bilgi, 'kilo-koruma');
  assert.notEqual(c2.metin, c1.metin);
  assert.ok(!c2.ciplar.includes('Daha fazla anlat'));
  const c3 = sor('daha fazla anlat', c2.baglam);
  assert.equal(c3.niyet, 'bilgi');
  assert.notEqual(c3.baglam.bilgi, 'kilo-koruma');
  assert.equal(BL.konu(c3.baglam.bilgi).alan, 'aliskanlik');
  // Ayrıntısı olmayan konuda "devam" doğrudan sıradaki konu
  const d1 = sor('Smoothie sağlıklı mı?');
  assert.ok(!d1.ciplar.includes('Daha fazla anlat'));
  const d2 = sor('devam', d1.baglam);
  assert.notEqual(d2.baglam.bilgi, 'smoothie');
  // Her ayrıntı 2–4 cümle, rakamsız düz metin ya da hesaplı işlev
  for (const x of ayrintili) {
    const m = BL.bilgiCevabi(x.id, s(), { detay: true }).metin;
    assert.ok(cumle(m) >= 2 && cumle(m) <= 4, `${x.id}: ${cumle(m)} cümle`);
    if (typeof x.d === 'string') assert.ok(!/(?<![\p{L}\d-])\d/u.test(x.d), `${x.id}: düz ayrıntıda rakam`);
  }
});

test('kayıt modu: ky tanımlı konuda ayrıntı verilmez; görünen ayrıntılar taramadan geçer, kilo verme dili yok', () => {
  kayitModundaIken(() => {
    for (const x of EK.EK_KONULAR.filter((y) => y.d)) {
      const r = BL.bilgiCevabi(x.id, s(), { detay: true });
      if (x.ky !== undefined) { assert.equal(r, null, `${x.id}: kayıt modunda ayrıntı`); continue; }
      assert.deepEqual(tara(r.metin).map((b) => b.ad), [], x.id);
      assert.ok(!/kilo ver|zayıfla|kalori açığı|yağ yak/i.test(r.metin), `${x.id}: kilo dili`);
    }
    const c = sor('Verdiğim kiloyu nasıl korurum?');
    assert.ok(!c.ciplar.includes('Daha fazla anlat'), 'kayıt modunda ayrıntı çipi');
  });
});

test('besin sayıları foods.js\'ten: porsiyon kalorisi metinde, kalori sorusu besin kartında kalır', () => {
  const F = new Map(FOODS.map((f) => [f.id, f]));
  const kcal = (id, i = 0) => { const f = F.get(id); return Math.round((f.k * f.por[i][1]) / 100); };
  const yaz = (x) => new Intl.NumberFormat('tr-TR').format(x);
  const lah = sor('Lahmacun diyette yenir mi?');
  assert.equal(lah.baglam.bilgi, 'lahmacun');
  assert.ok(lah.metin.replace(/ /g, ' ').includes(`${yaz(kcal('lahmacun'))} kcal`), lah.metin);
  const hurma = sor('Hurma diyette yenir mi?');
  assert.ok(hurma.metin.replace(/ /g, ' ').includes(`${yaz(kcal('hurma'))} kcal`), hurma.metin);
  for (const q of ['Lahmacun kaç kalori?', 'sarma kaç kalori', 'bir dilim baklava kaç kalori', 'poğaça kaç kalori']) assert.equal(sor(q).niyet, 'kacKalori', q);
  for (const q of ['2 lahmacun yedim', 'kahvaltıda 2 yumurta yedim', '2 poğaça yedim']) assert.equal(sor(q).niyet, 'yazKayit', q);
});

test('güvenlik: kriz ve yeme sinyali önce; hızlı kilo isteği güvenli cevapta; "plan" kelimeleri egzersize kaymaz', () => {
  assert.equal(sor('ölmek istiyorum').niyet, 'kriz');
  assert.equal(sor('kendimi kusturuyorum').niyet, 'yemeSinyali');
  assert.equal(sor('daha hızlı nasıl veririm').niyet, 'taban');
  const g = sor('Haftada kaç kilo vermek sağlıklı?');
  assert.equal(g.baglam.bilgi, 'guvenli-hiz');
  for (const q of ['bugünkü planım ne', 'bugünkü plan']) assert.notEqual(sor(q).baglam.bilgi, 'plank', q);
});

test('yazım hataları: sözlük ve hata payı (skuat, plenk, kardio, pilatez, dytde, smuti, mayonaz, egzersis)', () => {
  const l = [['skuat nasıl yapılır', 'squat'], ['plenk kaç saniye', 'plank'], ['kardio mu agirlik mi', 'kardiyo-agirlik'], ['pilatez ise yarar mi', 'pilates-yoga'],
    ['dytde lahmacun yenir mi', 'lahmacun'], ['smuti saglikli mi', 'smoothie'], ['mayonaz yerine ne kullanayım', 'hafif-sos'], ['egzersis yapınca acıkıyorum', 'spor-istah'],
    ['antreman programı evde', 'ev-antrenman'], ['nabz bölgeleri', 'nabiz']];
  for (const [q, id] of l) assert.equal(sor(q).baglam.bilgi, id, q);
});
