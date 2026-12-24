// Saatten gelen uyku, nabız ve egzersizin yorumu (js/mebraSaat.js).
// Kilitler: çok uykuda takılma, az uykuda yumuşak söz; gece ya da ortalama yoksa yorum yok; keyifsizlikte ve ciddi kipte
// takılma yok; nabızdan teşhis çıkmaz; sayı söyleyen kayıt cümlesi bu katmana düşmez.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const M = await import('../js/mebra.js');
const SA = await import('../js/mebraSaat.js'); const { store } = await import('../js/store.js'); const D = await import('../js/demo.js');
const kok = new URL('../', import.meta.url);
Z.modelKur(readFileSync(new URL(Z.MODEL_YOL, kok))); G.bilgiKur(readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'));
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü
const BUGUN = '2026-12-22'; const simdi = new Date(2026, 11, 22, 8, 30);
const kur = (bu, onceki = [7, 7.2, 6.8, 7, 7.1, 6.9], ek = {}) => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri(simdi)); s.saglikVeri.uyku = [...onceki.map((saat, i) => ({ t: `2026-12-${String(21 - i).padStart(2, '0')}`, saat, yatis: '23:30', kalkis: '07:00', kaynak: 'hc' })), ...(bu ? [{ t: BUGUN, saat: bu, yatis: '23:00', kalkis: '08:00', kaynak: 'hc' }] : [])].sort((a, b) => a.t.localeCompare(b.t)); for (const t of [BUGUN, '2026-12-21']) if (s.gunler[t]) delete s.gunler[t].ruh; Object.assign(s, ek); }); return store.get(); };
const sor = (q, b = {}) => M.cevapla(q, store.get(), b, { simdi });

test('ortalamadan çok uyunan gecede uykucu diye takılır, sayıyı da söyler', () => {
  kur(9.5); for (const q of ['bugün nasıl uyudum', 'çok uyudum bugün', 'uykum nasıl', 'kaç saat uyudum']) { const c = sor(q); assert.match(c.metin, /uykucu/i, q); assert.match(c.metin, /9 saat 30 dakika.*fazla/, q); }
});
test('az uyunan gecede takılma yok, yumuşak söz ve küçük öneri var', () => {
  kur(4.8); const m = sor('nasıl uyumuşum').metin; assert.match(m, /4 saat 48 dakika/); assert.match(m, /az\./); assert.doesNotMatch(m, /uykucu|😂|😄/i); assert.match(m, /protein/);
});
test('gece kaydı yoksa ya da önceki geceler azsa karşılaştırma yapılmaz', () => {
  assert.equal(SA.uykuDurumu(kur(null), BUGUN).tur, 'yok'); assert.match(sor('nasıl uyudum').metin, /görmüyorum/); assert.doesNotMatch(sor('günaydın').metin, /uyu/i);
  assert.equal(SA.uykuDurumu(kur(10, [7, 7]), BUGUN).tur, 'tek'); assert.doesNotMatch(sor('nasıl uyudum').metin, /uykucu|fazla/i); assert.doesNotMatch(sor('günaydın').metin, /uykucu/i);
});
test('selamda günde bir kez söylenir; olağan gecede susar', () => {
  kur(9.5); const c = sor('günaydın'); assert.match(c.metin, /uykucu/i); assert.doesNotMatch(sor('günaydın', c.baglam).metin, /uykucu/i); kur(7.1); assert.doesNotMatch(sor('günaydın').metin, /uyumuş/i);
});
test('keyifsiz günde, ciddi kipte ve üzgün sözden sonra takılma yok', () => {
  kur(9.5); store.guncelle((s) => { (s.gunler[BUGUN] ??= { ogun: {} }).ruh = { d: 'kotu' }; }); assert.doesNotMatch(sor('nasıl uyudum').metin, /uykucu/i);
  kur(9.5); store.guncelle((s) => { s.mebra = { ...s.mebra, saka: false }; }); assert.doesNotMatch(sor('nasıl uyudum').metin, /uykucu/i);
  kur(9.5); const c = sor('çok üzgünüm bugün'); assert.doesNotMatch(sor('nasıl uyudum', c.baglam).metin, /uykucu/i);
});
test('nabız kendi ortalamasıyla konur, teşhis çıkmaz; yüksekse hekim söylenir', () => {
  const nb = (d) => kur(7, undefined, {}) && store.guncelle((s) => { s.saglikVeri.nabiz = [60, 62, 61, 63, 62].map((deger, i) => ({ t: `2026-12-${17 + i}`, deger })).concat({ t: BUGUN, deger: d }); });
  nb(63); const a = sor('nabzım nasıl').metin; assert.match(a, /63.*62/); assert.doesNotMatch(a, /hekim|hastalı|aritmi|taşikardi/i); nb(104); assert.match(sor('nabzım yüksek mi').metin, /hekim.*112/);
});
test('saatteki egzersiz ve özet okunur; sayı söyleyen cümle kayıt olarak kalır', () => {
  kur(7.1); store.guncelle((s) => { (s.gunler[BUGUN] ??= { ogun: {} }).hareket = [{ id: 'hc-1', tip: 'yuruyus', ad: 'Yürüyüş', dk: 42, kcal: 180, kaynak: 'hc' }]; });
  assert.match(sor('antrenmanımı gördün mü').metin, /42 dakika yürüyüş/); assert.match(sor('saatimden gelen veriler ne diyor').metin, /42 dakika/); assert.notEqual(sor('7 saat uyudum').niyet, 'saatVeri'); assert.notEqual(sor('uyku hedefimi değiştir').niyet, 'saatVeri');
});
