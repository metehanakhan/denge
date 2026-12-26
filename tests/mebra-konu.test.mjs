// Devam sorularının konu ve yön tablosu (js/mebraKonu.js, js/zeka/konu.json) ve az önce söylenen durumun taşınması
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync as oku } from 'node:fs';
const depo = {}; globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } }; globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent ??= class {}; globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };
const yol = (d) => new URL(`../${d}`, import.meta.url);
const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const U = await import('../js/mebraUygulama.js'); const S = await import('../js/mebraGundelik.js'); const M = await import('../js/mebra.js'); const K = await import('../js/mebraKonu.js'); const { store } = await import('../js/store.js'); const D = await import('../js/demo.js');
await (await import('../js/foods.js')).paketliYukle(); await (await import('../js/mebraIcerik.js')).icerikYukle();
Z.modelKur(oku(yol(Z.MODEL_YOL))); G.bilgiKur(oku(yol(Z.BILGI_YOL), 'utf8')); await U.uygulamaYukle(); await S.gundelikYukle();
const AN = new Date('2026-12-23T14:00:00');
const son = (...m) => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri({ bugun: AN })); }); let b = {}; let c; for (const x of m) { c = M.cevapla(x, store.get(), b, { simdi: AN }); b = c.baglam || {}; } return c; };
test('tablo sohbetle birlikte yüklenir, sözler temizdir', () => {
  assert.ok(K.konuVar()); const v = JSON.parse(oku(yol('js/zeka/konu.json'), 'utf8')); assert.ok(v.k.length >= 355); assert.ok(v.y.length >= 1900); const yon = new Set(v.y.map((x) => x[0]));
  const ad = new Set(); for (const k of v.k) { assert.ok(!ad.has(k.t + k.id), k.id); ad.add(k.t + k.id); for (const [y, c] of Object.entries(k.c)) { assert.ok(yon.has(y) || y === 'devam', `${k.id}.${y}`); assert.ok(c.length > 20 && c.length < 320, `${k.id}.${y}: ${c.length}`); assert.doesNotMatch(c, /—|başarısız|aştın|\bceza|yasak|KVKK|yönetici ekranı/i, `${k.id}.${y}`); } }
});
test('yön bu sözden, konu önceki sözden gelir', () => {
  for (const [m, re] of [[['fıstık ezmesi sağlıklı mı', 'günde kaç kaşık olur'], /yemek kaşığı/], [['bamya nasıl pişer', 'sümüklenmesin istiyorum'], /limon|sirke/i], [['kinoa çok pahalı olmuş', 'aynı işi gören ucuz bişey yok mu'], /bulgur/i], [['turşu suyu içiyorum bağırsağım için', 'fazlası zarar mı'], /tansiyon/], [['magnezyum eksikliği nasıl anlaşılır', 'neyle tamamlarım'], /badem|çekirde/i], [['koyu tema var mı', 'telefona göre kendi değişsin'], /Sistem/], [['kaç gündür üst üste giriyorum', 'bozulursa ne olur'], /seri/i]]) assert.match(son(...m).metin, re, m.join(' > '));
});
test('araya giren söz konuyu çalmaz, tek başına duran soru eski yolundan cevaplanır', () => {
  assert.doesNotMatch(son('yarın tartılcam sabah mı akşam mı daha iyi', 'bu arada bugün 2 bardak su içtim', 'ee ne zaman tartılıyım').metin, /bardak su iyi bir düzen/); assert.doesNotMatch(son('Günde ne kadar protein almalıyım?', 'Babam 67 yaşında, onunki ne olmalı?').metin, /^Çocuk/);
});
test('az önce söylenen yaş ve hamilelik sonraki soruda da geçerlidir', () => {
  for (const m of [['15 yaşındayım', 'haftada kaç kilo vereyim'], ['16 yaşındayım kilo vermek istiyorum', 'ne kadar hızlı'], ['14 yaşım', 'oruç tutsam zayıflar mıyım'], ['hamileyim', 'kaç kilo vermeliyim'], ['hamileyim', 'merhaba', 'detoks yapsam']]) { const c = son(...m); assert.match(c.metin, /doktor|hekim/i, m.join(' > ')); assert.doesNotMatch(c.metin, /haftada (yarım|0,)|kcal/i, m.join(' > ')); }
  assert.match(son('hamileyim çay içiyorum', 'günde kaç bardak olur').metin, /Hamilelikte/);
});
test('“2 çay içtim” ardından “biri şekerliydi” kaydı düzeltir, tehlike sanılmaz', () => { const c = son('2 çay içtim', 'biri şekerliydi 1 küp'); assert.equal(c.niyet, 'yazKayit'); assert.match(c.metin, /2 çay bardağı.*1 küp/); });
test('etsiz istenince balık, tavuk ve et taşıyan tarif süzülür (bütün tarifler, malzemeye bakarak)', async () => {
  const T = await import('../js/mebraTarif.js'); const A = await import('../js/alerjen.js'); const F = await import('../js/foods.js'); const kok = [...T.KACIN_GRUP.balik, ...T.KACIN_GRUP.kirmiziEt, ...T.KACIN_GRUP.tavuk]; const tut = (w, k) => (k[0] === '=' ? w === k.slice(1) : w.startsWith(k)); let n = 0;
  for (const x of T.tarifListesi()) { const d = T.tarifDetayi(x.k); if (!d) continue; n++; const i = A.icerikBul(d.malzemeler || []); if (!i.et && !i.balik) continue; const w = [d.ad, ...d.malzemeler.map((m) => m.ad)].flatMap((z) => Z.sadelestirZ(z).split(' ')); assert.ok(w.some((z) => kok.some((k) => tut(z, k))), d.ad); }
  assert.ok(n > 300); const ET = /tavuk|dana|kuzu|kıymalı|palamut|mezgit|levrek|hamsi|somon|çipura|köfte/i;
  for (const f of F.FOODS) { const g = A.besinIcerik(f.id); if (g && ET.test(f.ad) && !/mercimek|çiğ köfte/i.test(f.ad)) assert.ok(['et', 'balik', 'kabuklu', 'yumusakca'].some((y) => g.has(y)), f.ad); }
});
test('tür adıyla tarif istenir: güveç, bowl, çorba; yalın içecek adları doğru kayda gider', () => {
  for (const q of ['güveç tarifi', 'bowl tarifi', 'çorba tarifi lazım', 'köfte tarifi', 'hangi güveçler var']) assert.ok(['mutfakListe', 'mutfakTarif'].includes(son(q).niyet), q);
  for (const [q, re] of [['şalgam kaç kalori', /Şalgam suyu/], ['ice latte kaç kalori', /Buzlu latte/], ['soğuk kahve kaç kalori', /Buzlu latte/], ['sıcak çay kaç kalori', /Şekersiz çay/], ['latte kaç kalori', /^Latte/], ['dondurma kaç kalori', /Vanilyalı dondurma/], ['burrito kaç kalori', /burrito/i]]) assert.match(son(q).metin, re, q);
  assert.match(son('sıcak içecek öner').metin, /Ihlamur/);
});
test('kendi başına anlamlı soru önceki olaya çekilmez; donan uygulamada sırayla yol gösterilir', () => {
  assert.equal(son('yarın akşam düğün var ne yapacağım', 'gece acıktım ne yesem').w?.tip, 'yiyecek'); assert.doesNotMatch(son('çay içtim', 'akşama ne pişirsem').metin, /çay/i);
  const l = [['uygulama dondu'], ['uygulama dondu', 'kapatıp açtım'], ['uygulama dondu', 'kapatıp açtım', 'yine aynı']].map((m) => son(...m).metin); assert.equal(new Set(l).size, 3); assert.match(l[0], /kapatıp aç/); assert.match(l[2], /Sorun bildir/);
});
test('kısa cevaplar gıda güvenliği ve sağlık sınırlarını aşmaz (docs/tasarim/KISA_CEVAP_KAYNAK.md)', () => {
  const v = JSON.parse(oku(yol('js/zeka/konu.json'), 'utf8')); const al = (t, id, y) => v.k.find((k) => (k.t === 'mutfak') === (t === 'mutfak') && k.id === id && k.c[y]).c[y];
  // Pişmiş yemek dolapta 4 günü geçmez; tatlı, hamur, turşu, yoğurt, çiğ yumurta ve kuru gıda ayrı
  const HARIC = /^(kek|kurabiye|brownie|revani|granola-yapimi|yogurt-mayalama|tursu-kurma|eksi-maya|ekmek-yapimi|haslanmis-yumurta)$/;
  for (const k of v.k) { if (k.t !== 'mutfak' || HARIC.test(k.id) || !k.c.sakla) continue; for (const [, a, b] of k.c.sakla.matchAll(/(\d+)(?:-(\d+))? gün/g)) assert.ok(+(b || a) <= 4, `${k.id}: ${k.c.sakla}`); }
  for (const c of [al('mutfak', 'pilav', 'sakla'), al('besin', 'pirinc', 'sakla'), al('besin', 'basmati', 'sakla')]) { assert.match(c, /ertesi güne kadar/, c); assert.match(c, /(1|bir) saat/, c); }
  assert.match(al('mutfak', 'firinda-tavuk', 'sure'), /74 derece/); assert.match(al('mutfak', 'kofte', 'sure'), /71 derece/); assert.match(al('mutfak', 'yogurt-mayalama', 'kurtar'), /dök/);
  for (const id of ['demir', 'kansizlik', 'b12']) assert.match(al('bilgi', id, 'gebe'), /ciğer/i, id);
  for (const id of ['ceviz', 'badem', 'findik', 'patlamis-misir']) assert.match(al('besin', id, 'cocuk'), /(^|[^-])5 yaş/, id);
  assert.match(al('besin', 'bal', 'cocuk'), /Bir yaşından küçük bebeğe bal kesinlikle verilmez/); assert.match(al('bilgi', 'su', 'cocuk'), /Altı aydan küçük bebeğe su verilmez/);
  for (const [id, y] of [['odem', 'miktar'], ['bobrek-tasi', 'miktar'], ['gut-urik-asit', 'miktar']]) assert.match(al('bilgi', id, y), /böbrek/, id);
  for (const [t, id, y] of [['bilgi', 'laktoz', 'belirti'], ['besin', 'kivi', 'zarar'], ['besin', 'findik', 'zarar'], ['besin', 'cilek', 'cocuk']]) assert.match(al(t, id, y), /nefes.*112/i, id);
  assert.match(al('bilgi', 'gastrit', 'doktor'), /acile/); assert.match(al('bilgi', 'yuksek-tansiyon', 'doktor'), /13,5\/8,5/);
});
