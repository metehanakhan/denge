// "Kaç ürün var", "tatlılarda ne var", "market ürünleri hariç", "hepsini say", "bir iki üç" (js/mebraSayim.js). Sayılar listeden; testte de elle sayı yok.
import './saat-sabit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as oku } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const { store, anahtar } = await import('../js/store.js'); const D = await import('../js/demo.js'); const M = await import('../js/mebra.js'); const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const U = await import('../js/mebraUygulama.js'); const Gu = await import('../js/mebraGundelik.js'); const F = await import('../js/foods.js'); const S = await import('../js/mebraSayim.js'); const { sayi } = await import('../js/ui.js'); const { sayiyaKadar, sayimEspri } = await import('../js/mebraEspri.js');
await F.paketliYukle(); const yol = (x) => new URL(`../${x}`, import.meta.url);
Z.modelKur(oku(yol(Z.MODEL_YOL))); G.bilgiKur(oku(yol(Z.BILGI_YOL), 'utf8')); await U.uygulamaYukle(); await Gu.gundelikYukle();
function konus(l, duzen = () => {}) { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); duzen(s); }); let b = {}; return l.map((q) => { const r = M.cevapla(q, store.get(), b); b = r.baglam || b; return r; }); }
const adimsiz = (s) => { const t = anahtar(); s.gunler[t] = { ...(s.gunler[t] || {}), adim: 0 }; };
const T = S.sayimlar();

test('sayılar listenin kendisinden: toplam, market, market hariç, tarif, menü', () => {
  assert.equal(T.toplam, F.FOODS.length); assert.equal(T.market, F.PAKETLI.length); assert.equal(T.market + T.yemek, T.toplam); assert.equal(T.etiket + T.tahmini, T.market);
  const [a, b, c, d, e] = konus(['uygulamada kaç ürün var', 'market ürünleri hariç', 'kaç market ürünü biliyorsun', 'bunların verisi doğru mu', 'kaç tarifin var']);
  for (const x of [T.toplam, T.market, T.yemek]) assert.ok(a.metin.includes(sayi(x)), a.metin); assert.equal(a.w.tip, 'sayim'); assert.ok(b.metin.includes(sayi(T.yemek)) && /çiğ/.test(b.metin), b.metin); assert.ok(c.metin.includes(sayi(T.market)));
  assert.ok(d.metin.includes(sayi(T.tahmini)) && /tahmini/.test(d.metin) && !/hepsi doğru/i.test(d.metin), d.metin); assert.ok(e.metin.includes(sayi(T.tarif)));
  const gor = new Set(S.raflar().flatMap((r) => S.rafAl(r.id))); assert.equal(gor.size + T.cig + T.cigPaket, T.toplam, 'görünen her kayıt bir rafta'); // poğaça gibi kimi ürün iki rafta birden durur
});
test('raf: sayı ve örnek o raftan, çiğ malzeme örnek ve listede yok; devam kaldığı yerden sürer', () => {
  const l = konus(['tatlılarda ne var', 'tek tek say', 'devam', 'yeter', 'devam']); assert.equal(l[0].w.ust, 'tatli'); assert.ok(l[0].metin.includes(sayi(S.rafAl('tatli').length))); assert.equal(l[1].w.i, 0); assert.equal(l[2].w.i, S.PARCA); assert.equal(l[4].w.i, S.PARCA * 2, l[4].metin);
  const { l: ad, tur } = S.adListesi('tatli', null, null); assert.equal(tur, 'yemek'); assert.ok(ad.every((x) => !F.pismemis(x) && x.barkod === undefined));
  for (const r of S.raflar()) assert.ok(S.rafOrnek(r.id, null, null, 6).every((x) => !F.pismemis(x)), r.id);
  assert.equal(konus(['bugün kaç kalori yedim'])[0].niyet === 'sayim', false); assert.notEqual(konus(['tatlı kaç kalori'])[0].niyet, 'sayim'); assert.notEqual(konus(['menemende ne var'])[0].niyet, 'sayim');
});
test('birlikte sayma ve şaka: kullanıcının sözü birebir, kalan hesaplı; bütün liste dökülmez', () => {
  const l = konus(['kaç market ürünü var', 'bir iki üç', 'dört beş', 'hepsini say'], adimsiz); assert.equal(l[1].metin, `Bir, iki, üç... ${sayi(T.market - 3)} kaldı, sen devam et ben çay koyuyorum 😂`); assert.ok(l[2].metin.includes(sayi(T.market - 5)), l[2].metin); assert.ok(l[3].metin.length < 400); assert.ok(!l[3].w?.liste);
  assert.equal(sayiyaKadar(5406), '5.406’ya'); assert.equal(sayiyaKadar(6902), '6.902’ye'); assert.equal(sayiyaKadar(1500), '1.500’e'); assert.equal(sayiyaKadar(1490), '1.490’a');
});
test('adım iğnesi yalnız kilo vermek isteyene ve adım kaydı varsa; hassas sözde ve alınana şaka yok', () => {
  const s = D.demoVeri(); const g = anahtar(); s.gunler[g] = { ...(s.gunler[g] || {}), adim: 812 }; const hepsi = (st, ek = {}) => { const l = new Set(); for (let i = 0; i < 30; i++) l.add(sayimEspri('sonda', { s: st, b: { sayac: i }, n: `s${i}`, bugun: g, saat: 20, N: 5000, ...ek })?.metin); return [...l].join('|'); };
  assert.match(hepsi(s), /812 adım/); assert.doesNotMatch(hepsi(s, { saat: 10 }), /adım/); const yok = structuredClone(s); yok.gunler[g].adim = 0; assert.doesNotMatch(hepsi(yok), /adım/); const koru = structuredClone(s); koru.profil.hedefKilo = koru.profil.kilo + 3; assert.doesNotMatch(hepsi(koru), /adım|kilo/);
  const cok = structuredClone(s); cok.gunler[g].adim = 9000; assert.match(hepsi(cok), /asansör|kazandın/); assert.doesNotMatch(hepsi(cok), /helal/i); assert.equal(sayimEspri('sonda', { s, b: { hassas: 2 }, n: 'x', bugun: g, saat: 20, N: 5000 }), null);
  const l = konus(['uygulamada kaç ürün var', 'bu ne biçim laf ya', 'kaç yemek var']); assert.match(l[1].metin, /kusura bakma/); assert.doesNotMatch(l[2].metin, /[😂😅😏😄]/u);
});
test('kart beklerken ya da tarif açıkken de sayar: canlıda çıkan kusur (26 Aralık)', () => {
  const gun = 'bugün kahvaltıda 2 yumurta yedim 2 dilim kepek ekmeği öğlen tavuk pilav yedim akşam beğendili tavuk sote yedim 1 dilim cheesecake yedim 3 litre su içtim';
  for (const once of [gun, '2 yumurta yedim', 'Hafif menemen tarifi']) for (const soru of ['kaç tatlı var?', 'kaç ürün var?', 'kaç çorba var']) { const r = konus([once, soru]).at(-1); assert.equal(r.niyet, 'sayim', `${once.slice(0, 20)} > ${soru}: ${r.metin}`); }
  for (const [once, soru] of [[gun, 'kaç kalori var'], ['Hafif menemen tarifi', 'kaç yumurta var'], ['Hafif menemen tarifi', 'içinde kaç kalori var']]) assert.notEqual(konus([once, soru]).at(-1).niyet, 'sayim', `${soru} sayım değil`);
});
