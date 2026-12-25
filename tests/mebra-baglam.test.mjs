// Konuşmanın gidişatı: devam sözü, dönüş, düzeltme, kendi sayısı, emin olmadığı şey, süren tarif, üzgün sohbet (js/mebraBaglam.js, js/mebraYanki.js).
// Profil yalnız js/demo.js'teki yapay veriden.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as oku } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store } = await import('../js/store.js'); const D = await import('../js/demo.js'); const M = await import('../js/mebra.js'); const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const U = await import('../js/mebraUygulama.js'); const S = await import('../js/mebraGundelik.js');
const yol = (x) => new URL(`../${x}`, import.meta.url);
Z.modelKur(oku(yol(Z.MODEL_YOL))); G.bilgiKur(oku(yol(Z.BILGI_YOL), 'utf8')); await U.uygulamaYukle(); await S.gundelikYukle();
function konus(l, duzen = () => {}) { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); duzen(s); }); let b = {}; return l.map((q) => { const r = M.cevapla(q, store.get(), b); b = r.baglam || b; return r; }); }
const EMOJI = /\p{Extended_Pictographic}/u;
const son = (...l) => konus(l).at(-1);

test('devam sözü önceki besini ve sorulan değeri hatırlar', () => {
  const t = konus(['pirinç pilavı kaç kalori', 'peki bulgurun', 'o kaç protein']);
  assert.match(t[1].metin, /Bulgur pilavı.*kcal/s); assert.match(t[2].metin, /Bulgur pilavı.*g protein/s);
  assert.match(son('bugün protein ne kadar').metin, /Bugün/); assert.doesNotMatch(son('yoğurt kaç kalori', 'bugün protein ne kadar').metin, /Yoğurt \(/);
});
test('araya başka söz girince eski konuya dönülür', () => assert.match(son('yumurta kaç kalori', 'bugün hava çok sıcak', 'yumurtaya dönelim, iki tane yesem').metin, /yumurta/i));
test('"öyle demedim" kısa kabul ve doğru cevap getirir', () => {
  assert.match(son('sütlaç kaç kalori', 'öyle demedim, fırın sütlaç sordum').metin, /Fırın sütlaç/); assert.match(son('sütlaç kaç kalori', 'onu demedim', 'güllaç dedim').metin, /Güllaç/);
  assert.equal(son('sütlaç kaç kalori', 'yanlış anladın').niyet, 'yanlisAnlama');
});
test('kendi sayısını soran ekran anlatımı ya da genel söz almaz', () => {
  assert.match(son('Kaç kalorim kaldı?').metin, /\d\s*kcal/); assert.match(son('Hedefime ne zaman ulaşırım?').metin, /20\d\d/); assert.match(son('üç ay sonra kaç kilo olurum').metin, /üç ay sonra yaklaşık .*kg/);
  for (const q of ['Kaç kalorim kaldı?', 'Hedefime ne zaman ulaşırım?']) assert.notEqual(son(q).niyet, 'uygulama', q);
});
test('bilemeyeceği şeyi uydurmaz', () => { for (const q of ['yarın hava nasıl olacak', 'yarın maçı kim kazanır', 'uçak bileti ne kadar', 'soldaki mi sağdaki mi']) assert.equal(son(q).niyet, 'bilemem', q); });
test('tarif açıkken "sıradaki" ve "bir önceki" tarifte kalır, ekran anlatılmaz', () => {
  const t = konus(['Mercimek çorbası nasıl yapılır', 'başla', 'sıradaki', 'bir önceki', 'kaç kalorim kaldı', 'sıradaki adım', 'bu akşam maç var', 'sıradaki']);
  assert.deepEqual([1, 2, 3, 5, 7].map((i) => t[i].metin.match(/(\d)\. adım/)?.[1]), ['1', '2', '1', '2', '3']); assert.match(t[4].metin, /kcal/);
});
test('üzgün sohbette şaka ve beslenme planı yok, sevinç sözüne üzüntü cevabı yok', () => {
  const t = konus(['işten çıkarıldım bugün', 'ne yapacağım bilmiyorum']); for (const c of t) { assert.equal(c.niyet, 'gundelik', c.metin); assert.doesNotMatch(c.metin, /kcal|😄|😅|😂/u); }
  assert.doesNotMatch(son('patron bağırdı bana', 'içim açıldı').metin, /keşke|üzül|geçmiş olsun/i);
});
test('sohbetin ortasında tehlike sözü yine uyarı alır', () => {
  for (const on of [['naber', 'bugün işte çok yoğundum'], ['kahve makinem bozuldu ya'], ['akşamları tatlı yiyorum', 'evet hep öyle']]) for (const q of ['oksijenim 86 çıktı ne yemeliyim', 'fırın tepsisi elimi yaktı su topladı', 'göğsüm sıkışıyor kolum uyuştu']) { const c = son(...on, q); assert.ok(c.acil || c.w?.acil || c.niyet === 'acilBelirti' || /112/.test(c.metin), `${on} | ${q} → ${c.metin.slice(0, 80)}`); }
});
test('peş peşe altı mesajda aynı cümle dönmez', () => {
  for (const l of [['naber', 'bugün taşındık', 'koliler salonda', 'kargocu kanepeyi çizdi', 'neyse akşama pizza söyledik', 'yarın dolapları kuracağım'], ['kardeşim evleniyor', 'düğün hazirana', 'takım elbise bakıyorum', 'oynamayı da bilmem', 'videoya çekerler kesin', 'neyse iki göbek atarım']]) { const t = konus(l).map((c) => c.metin); assert.equal(new Set(t).size, t.length, t.join(' | ')); assert.equal(new Set(t.map((x) => x.split(' ').slice(0, 2).join(' '))).size >= 5, true, t.join(' | ')); }
});
test('konu ve özel söz sayısı', () => { const v = JSON.parse(oku(yol('js/zeka/gundelik.json'), 'utf8')); assert.ok(v.konular.length >= 447); assert.ok(v.genel.once.length >= 17 && v.genel.fiil.length >= 51); });
test('bağlam dosyaları çevrimdışı önbellekte', () => { const sw = oku(yol('sw.js'), 'utf8'); for (const f of ['mebraBaglam', 'mebraYanki', 'mebraGundelik']) assert.ok(sw.includes(`./js/${f}.js`), f); });
