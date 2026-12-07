// Mebra 1.17 yemek ve bilgi maddeleri (docs/tasarim/MEBRA.md §5): dışarıda yemek modu, "Neden?" gerekçesi, mini dersler.
// Uçtan uca konuşma (M.cevapla) ile: niyet, kart tipi, sayıların foods.js'ten gelmesi, kendiliğinden kayıt olmaması,
// kayıt modunda (hamilelik / emzirme) kilo verme dili olmaması. Profil yalnız tools/profiller.mjs'teki yapay "demo".
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar, gun } = await import('../js/store.js');
const D = await import('../js/demo.js');
const M = await import('../js/mebra.js');
const Ds = await import('../js/mebraDisarida.js');
const { FOODS } = await import('../js/foods.js');
const { gunToplam } = await import('../js/calc.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const SIMDI = new Date('2026-12-07T14:00:00');
const SAAT = { simdi: SIMDI };

store.sifirla();
store.guncelle((s) => { Object.assign(s, D.demoVeri()); });
const s = () => store.get();
// Konuşma: her soru bir önceki cevabın bağlamıyla; ek: karttan gelen bağlam (ör. seçime dokunma)
function konus(sorular, b0 = {}) {
  let b = b0;
  return sorular.map((q) => {
    const [metin, ek] = Array.isArray(q) ? q : [q, null];
    const c = M.cevapla(metin, s(), { ...b, ...(ek || {}) }, SAAT);
    b = c.baglam;
    return c;
  });
}
const kayitModundaIken = (f) => {
  store.guncelle((x) => { x.profil.saglik = { ...(x.profil.saglik || {}), hamile: true }; });
  try { return f(); } finally { store.guncelle((x) => { delete x.profil.saglik.hamile; }); }
};
const metinSayilari = (m) => (String(m).replace(/ /g, ' ').match(/\d[\d.]*/g) || []).map((x) => Number(x.replace(/\./g, '')));

// ---------- 1. Dışarıda yemek ----------
// Bağımsız hesap: tanımdaki kalemler foods.js'ten (porsiyon gramı × çarpan)
const besinBy = new Map(FOODS.map((f) => [f.id, f]));
function elleHesap(tanim) {
  let k = 0;
  for (const [id, re, carpan = 1] of tanim.kalemler) {
    const b = besinBy.get(id);
    const g = Math.round(b.por.find(([a]) => re.test(a))[1] * carpan);
    k += Math.round((b.k * g) / 100);
  }
  return k;
}

test('dışarıda: mekân cümleleri doğru mekâna gider; kalori ve tarif soruları gitmez', () => {
  const ornek = [
    ['Kebapçıdayım, ne yesem?', 'kebapci'], ['kebapcidayim', 'kebapci'], ['Ocakbaşına geldik', 'kebapci'],
    ['Pidecideyim', 'pideci'], ['Lahmacuncuya geldik ne yiyelim', 'pideci'],
    ['Lokantadayım', 'esnaf'], ['Esnaf lokantasındayım ne yesem', 'esnaf'],
    ['Fast food yiyeceğim', 'fastfood'], ['Burgercideyim', 'fastfood'],
    ['Balıkçıdayım', 'balikci'], ['Kafedeyim', 'kafe'], ['Pastanedeyim ne yesem', 'kafe'],
    ['Dönercideyim', 'donerci'], ['Dürümcüdeyim', 'donerci'],
  ];
  for (const [q, mekan] of ornek) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'disarida', q);
    assert.equal(c.w?.tip, 'disarida', q);
    assert.equal(c.w.mekan, mekan, q);
    assert.ok(c.w.secimler.length >= 3 && c.w.secimler.length <= 4, q);
  }
  for (const q of ['Adana kebap kaç kalori?', 'Lahmacun kaç kalori', 'kebap tarifi', 'Dışarıda yürüdüm', 'Salata öner', 'Lahmacun']) assert.notEqual(konus([q])[0].niyet, 'disarida', q);
});

test('dışarıda: mekân söylenmezse çiplerle sorar (7 mekân); çip ya da tek kelime cevap seçimleri getirir', () => {
  for (const q of ['Dışarıdayım', 'Restorandayım', 'Akşam dışarıda yiyeceğim', 'Yemeğe çıktık']) {
    const [c] = konus([q]);
    assert.equal(c.niyet, 'disarida', q);
    assert.equal(c.w, null, q);
    assert.equal(c.ciplar.length, Ds.MEKAN_SIRASI.length, q);
    assert.equal(c.baglam.bekleyen, 'disarida');
  }
  const [, cip] = konus(['Dışarıdayım', 'Pideci ya da lahmacun']);
  assert.equal(cip.w.mekan, 'pideci');
  const [, tek] = konus(['Dışarıdayım', 'balık']);
  assert.equal(tek.niyet, 'disarida');
  assert.equal(tek.w.mekan, 'balikci');
  // Soru bekleyen yoksa "balık" mekân sayılmaz
  assert.notEqual(konus(['balık'])[0].niyet, 'disarida');
});

test('dışarıda: kaloriler ve protein foods.js\'ten hesaplanır; kart sırası en hafiften; metindeki sayılar veriden', () => {
  for (const mekan of Ds.MEKAN_SIRASI) {
    const r = Ds.disaridaOner(mekan);
    assert.ok(r.secimler.length >= 3 && r.secimler.length <= 4, mekan);
    for (const x of r.secimler) {
      const tanim = Ds.MEKANLAR[mekan].secimler[x.i];
      assert.equal(x.k, elleHesap(tanim), `${mekan} ${x.ad}`);
      assert.equal(x.k, x.kalemler.reduce((t, a) => t + a.k, 0));
      assert.ok(x.ipucu && !/\d/.test(x.ipucu), `ipucunda sayı yok: ${x.ipucu}`);
      assert.ok(!/\d/.test(x.ad), `adda sayı yok: ${x.ad}`);
    }
    for (let i = 1; i < r.secimler.length; i++) assert.ok(r.secimler[i - 1].k <= r.secimler[i].k, `${mekan} sırası`);
  }
  const [c] = konus(['Kebapçıdayım, ne yesem?']);
  const d = M.gunOzeti(s(), SIMDI);
  const kalan = Math.round(d.kalan);
  assert.equal(c.w.kalan, kalan);
  for (const n of metinSayilari(c.metin)) assert.ok(n === kalan || c.w.secimler.some((x) => x.k === n) || n <= 4, `uydurma sayı ${n}: ${c.metin}`);
});

test('dışarıda: kalan kaloriye göre "sığar / biraz aşar / fazla gelir"', () => {
  assert.equal(Ds.secimDurumu(400, 500), 'sigar');
  assert.equal(Ds.secimDurumu(500, 500), 'sigar');
  assert.equal(Ds.secimDurumu(500 + Ds.BIRAZ_ASAR, 500), 'biraz');
  assert.equal(Ds.secimDurumu(501 + Ds.BIRAZ_ASAR, 500), 'fazla');
  assert.equal(Ds.secimDurumu(500, null), null);
  // Bugüne bir öğün eklenince kalan azalır; durumlar kalana göre değişir
  const a = anahtar(SIMDI);
  store.guncelle(() => { gun(a).ogun.ara.push({ id: 'test-dis', ad: 'Deneme', k: 550, p: 0, c: 0, f: 0, l: 0, s: 0 }); });
  try {
    const [c] = konus(['Dönercideyim']);
    const kalan = Math.round(M.gunOzeti(s(), SIMDI).kalan);
    assert.equal(c.w.kalan, kalan);
    for (const x of c.w.secimler) assert.equal(x.durum, Ds.secimDurumu(x.k, kalan), x.ad);
    assert.ok(c.w.secimler.some((x) => x.durum !== 'sigar'), 'bir seçim aşmalı');
    assert.match(c.metin, /sığar|aşar|fazla gelir/);
  } finally {
    store.guncelle(() => { const g = gun(a); g.ogun.ara = g.ogun.ara.filter((e) => e.id !== 'test-dis'); });
  }
});

test('dışarıda: seçime dokununca onay kartı (yazKayit) gelir; kendiliğinden kaydetmez', () => {
  const a = anahtar(SIMDI);
  const once = gunToplam(a).k;
  const [c] = konus(['Balıkçıdayım']);
  const secim = c.w.secimler[1];
  const [, onay] = konus(['Balıkçıdayım', [secim.ad, { disaridaSec: { m: c.w.mekan, i: secim.i } }]]);
  assert.equal(onay.niyet, 'disaridaSecim');
  assert.equal(onay.w.tip, 'yazKayit');
  assert.equal(onay.w.kalemler.reduce((t, x) => t + x.k, 0), secim.k);
  for (const k of onay.w.kalemler) assert.ok(besinBy.has(k.fid) && k.g > 0 && k.por, JSON.stringify(k));
  assert.equal(onay.kayit, null);
  assert.equal(gunToplam(a).k, once, 'kendiliğinden yazılmadı');
  // Karttan gelen seçim bağlama yazılmaz (bir sonraki soru normal akar)
  assert.equal(onay.baglam.disaridaSec, undefined);
});

test('dışarıda: kayıt modunda (hamilelik) kalan, aşma ve kilo dili yok', () => {
  kayitModundaIken(() => {
    for (const q of ['Kebapçıdayım', 'Fast food yiyeceğim', 'Dışarıdayım', 'Kafedeyim']) {
      const [c] = konus([q]);
      assert.equal(c.niyet, 'disarida', q);
      assert.deepEqual(tara([c.metin, ...c.adimlar, ...c.ciplar].join('\n')), [], `${q}: ${c.metin}`);
      if (c.w) { assert.equal(c.w.kalan, null); assert.ok(c.w.secimler.every((x) => x.durum == null)); }
    }
  });
});
