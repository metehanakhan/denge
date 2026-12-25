// Mebran'ın marka bilgisi: tablosu olan HER marka için beden söyler, yaygın yanlış yazımı tanır, tablosu olmayanda uydurmaz (24 Aralık).
// Liste koddan okunur: yeni marka eklenince bu sınama onu da kendiliğinden dener.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as oku } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store } = await import('../js/store.js'); const D = await import('../js/demo.js'); const M = await import('../js/mebra.js'); const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const U = await import('../js/mebraUygulama.js');
const { markaKapsami, bedenHesapla } = await import('../js/bedenHesap.js'); const { markaTani } = await import('../js/mebraMarka.js'); const { sadelestir } = await import('../js/bedenSohbet.js');
const yol = (x) => new URL(`../${x}`, import.meta.url);
Z.modelKur(oku(yol(Z.MODEL_YOL))); G.bilgiKur(oku(yol(Z.BILGI_YOL), 'utf8')); await U.uygulamaYukle();
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü
function sor(q, cins = 'e') { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); s.profil.cinsiyet = cins; }); return M.cevapla(q, store.get(), {}); }
const KISI = { k: { ad: 'kız arkadaşıma', boy: 165, kilo: 58 }, e: { ad: 'erkek kankama', boy: 180, kilo: 85 } }; const URUN = { ust: 'tişört', gomlek: 'gömlek', dis: 'mont', pantolon: 'pantolon', jean: 'jean', elbise: 'elbise' };

test('tablosu olan her markada, kadın ve erkek için ayrı, hesaplanan beden söylenir', () => {
  const l = markaKapsami(); assert.ok(l.length >= 35);
  for (const { marka, turler } of l) for (const c of ['k', 'e']) {
    const tur = turler[c]?.find((t) => URUN[t]); if (!tur) continue; const x = KISI[c];
    const h = bedenHesapla({ cinsiyet: c, boy: x.boy, kilo: x.kilo, tur, marka, kalip: 'normal' }); const r = sor(`${x.ad} ${marka} ${URUN[tur]} alacağım ${x.boy} boy ${x.kilo} kilo`);
    if (h.durum === 'yok') { assert.match(r.metin, /uyan beden çıkmadı/, marka); continue; }
    assert.equal(r.w?.beden, h.beden, `${marka} ${c} ${tur}: ${r.metin}`); assert.ok(r.metin.includes(marka), `${marka}: ${r.metin}`); assert.doesNotMatch(r.metin, /tablosu bende yok|tablosunda .* yok/, marka);
  }
});
test('kendi bedeni: her markanın adı tanınır', () => {
  for (const c of ['k', 'e']) for (const { marka, turler } of markaKapsami(c)) { const tur = turler[c].find((t) => URUN[t]); const r = sor(`${marka} ${URUN[tur]} bedenim ne`, c); assert.ok(r.metin.includes(marka), `${marka} ${c}: [${r.niyet}] ${r.metin}`); }
});
test('yaygın yazım ve söyleyiş hataları doğru markaya gider', () => {
  for (const [q, m] of Object.entries({ 'elside': 'LC Waikiki', 'lcv': 'LC Waikiki', 'zarada': 'Zara', 'de factoda': 'DeFacto', 'defaktoda': 'DeFacto', 'haş emde h&m': 'H&M', 'levaysta': "Levi's", 'pul berde': 'Pull&Bear', 'berskada': 'Bershka', 'dekatlonda': 'Decathlon', 'tomi hilfigerda': 'Tommy Hilfiger', 'lakostta': 'Lacoste', 'piyer kardinde': 'Pierre Cardin', 'kelvin klaynda': 'Calvin Klein', 'nort feyste': 'The North Face', 'us poloda': 'U.S. Polo Assn.', 'masimo dutide': 'Massimo Dutti', 'cek consta': 'Jack & Jones', 'ranglerda': 'Wrangler', 'humelde': 'Hummel', 'addidasta': 'Adidas', 'trendyolda': 'Trendyol Collection' }))
    assert.equal(markaTani(sadelestir(`${q} bedenim ne`))?.marka, m, q);
  assert.match(sor('de factoda tişört bedenim ne').metin, /DeFacto/); assert.match(sor('dekatlonda mont bedenim kaç').metin, /Decathlon/);
});
test('tablosu olmayan markada uydurmaz, genel bedeni verir', () => {
  for (const [q, ad] of [['colinste kaç beden giyerim', "Colin's"], ['kiğılıda gömlek bedenim ne', 'Kiğılı'], ['stradivarius bedenim ne', 'Stradivarius']]) { const r = sor(q); assert.match(r.metin, new RegExp(`^${ad} için resmî beden tablosu bende yok`), q); }
  const r = sor('erkek kankama colins jean alıyorum 180 boy 85 kilo'); assert.match(r.metin, /Colin's tablosu bende yok, markaların ortak sonucuna baktım/); assert.ok(r.w.beden);
});
test('"hangi markalar var" listeyi koddan, kişinin cinsiyetine göre söyler', () => {
  for (const c of ['k', 'e']) { const r = sor('hangi markalar var', c); for (const { marka } of markaKapsami(c)) assert.ok(r.metin.includes(marka), marka); }
  assert.ok(!sor('hangi markalar var', 'e').metin.includes('İpekyol')); assert.ok(!sor('hangi markalar var', 'k').metin.includes('Cacharel'));
  for (const q of ['mavi bir gün', 'hangi yoğurt markası iyi', 'boşuna uğraşıyorum']) assert.ok(!['markalar', 'markaBilinmiyor'].includes(sor(q).niyet), q);
});
