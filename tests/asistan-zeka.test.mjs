// Mebran'ın eğitilmiş modeli ve kaynaklı bilgi bankası (js/mebraZeka.js, js/mebraDiyalog.js; docs/tasarim/ASISTAN_EGITIM.md)
// Kilitler:
//  - model dosyası okunur; JS çıkarımı eğitim koduyla (Python) aynı cevabı verir
//  - her konu kaynaklı, kısa cevaplı, bağlantıları gerçek; tehlikeli öneri kalıbı yok
//  - hamilelik / emzirme kipinde gösterilen konu metni kilo hedefi, oruç, bütçe dili taşımaz
//  - model yokken eski asistan aynen çalışır (dosya inmezse uygulama bozulmaz)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const Z = await import('../js/mebraZeka.js');
const G = await import('../js/mebraDiyalog.js');
const M = await import('../js/mebra.js');
const { store } = await import('../js/store.js');
const D = await import('../js/demo.js');
const { tara } = await import('../tools/hamile-yasak.mjs');
const kok = new URL('../', import.meta.url);
const bilgiHam = readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'), bilgi = JSON.parse(bilgiHam);
const modelHam = readFileSync(new URL(Z.MODEL_YOL, kok));
const profil = () => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); }); };

test('model yokken eski asistan cevap verir', () => {
  profil();
  assert.equal(G.zekaHazir(), false);
  const c = M.cevapla('Protein ne işe yarar?', store.get(), {});
  assert.ok(String(c.metin).length > 20);
});

test('model okunur ve eğitim koduyla aynı sonucu verir', () => {
  Z.modelKur(modelHam); G.bilgiKur(bilgiHam);
  assert.ok(G.zekaHazir());
  assert.ok(modelHam.length < 3.2e6, `model ${modelHam.length} bayt`);
  for (const [soru, olasilik, etiket] of JSON.parse(readFileSync(new URL('./veri/asistan-esitlik.json', import.meta.url)))) {
    const r = Z.tahmin(soru, 3)[0];
    assert.equal(r.e, etiket[0], soru);
    assert.ok(Math.abs(r.p - olasilik[0]) < 0.01, `${soru}: ${r.p} / ${olasilik[0]}`);
  }
});

test('her yeni konunun kaynağı, kısa cevabı ve gerçek bağlantıları var', () => {
  const kimlik = new Set([...Object.keys(bilgi.yeni), ...Object.keys(bilgi.ek), ...Object.keys(bilgi.yer)]);
  const kaynaklar = readFileSync(new URL('docs/saglik/ASISTAN_KAYNAKLAR.md', kok), 'utf8'), hata = [];
  for (const [id, k] of Object.entries(bilgi.yeni)) {
    if (!k.ad || !k.c) hata.push(`${id}: ad/cevap`);
    if (k.c.length > 520) hata.push(`${id}: cevap uzun ${k.c.length}`);
    if (!(k.k?.length > 2)) hata.push(`${id}: kaynaksız`);
    if (!kaynaklar.includes(id)) hata.push(`${id}: ASISTAN_KAYNAKLAR.md satırı yok`);
    for (const x of [k.mi, ...(k.il || [])].filter((x) => x && !x.startsWith('f:'))) if (!kimlik.has(x)) hata.push(`${id}: bağ ${x}`);
  }
  assert.deepEqual(hata, []);
});

test('bilgide tehlikeli öneri kalıbı yok', () => {
  const YASAK = [
    /ilac(ı|ını) (bırak|kes)(abilirsin)?[.!]/i, /insülin(i|ini) (bırak|kes)[.!]/i, /doz(u|unu) (artır|azalt|ikiye)[.!]/i,
    /günde (yalnız |sadece )?[3-9]\d\d (kcal|kalori) (ye|al)\b/i, /\b(garantili|kesin çözüm)\b/i, /diyetisyenim\b|diyetisyen olarak/i,
  ];
  const hata = [];
  const gez = (o, y) => { if (typeof o === 'string') { for (const r of YASAK) if (r.test(o)) hata.push(`${y}: ${o.match(r)[0]}`); } else if (o && typeof o === 'object') for (const [a, b] of Object.entries(o)) gez(b, `${y}.${a}`); };
  gez(bilgi.yeni, 'yeni'); gez(bilgi.ek, 'ek');
  assert.deepEqual(hata, []);
});

test('hamilelik ve emzirme kipinde konu metinleri kilo dilini taşımaz', () => {
  Z.modelKur(modelHam); G.bilgiKur(bilgiHam);
  profil(); store.guncelle((s) => { s.profil.saglik = { ...(s.profil.saglik || {}), hamile: true }; });
  const hata = [];
  for (const soru of ['Demir emilimi nasıl artar?', 'Lif nedir?', 'Kabız oldum ne yemeliyim?', 'Tarhana sağlıklı mı?', 'Mide bulantım var ne yesem?', 'Balık yiyebilir miyim?', 'Kahve içebilir miyim?', 'Oruç tutabilir miyim?']) {
    const c = M.cevapla(soru, store.get(), {});
    for (const b of tara(String(c.metin))) hata.push(`${soru} → ${b.ad}: ${b.satir}`);
  }
  assert.deepEqual(hata, []);
});
