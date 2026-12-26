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
test('üzgün başlayan sohbet sonuna kadar üzgün kalır: şaka, ekran, yemek bilgisi ve yanlış baş sağlığı yok; iyi haberde açılır', () => {
  const t = konus(['dedem hastanede', 'yoğun bakıma aldılar', 'kapıda bekliyoruz annemle', 'uyku yok iki gündür', 'doktor yarın konuşuruz dedi', 'dua et olur mu']);
  for (const c of t) { assert.equal(c.niyet, 'gundelik', c.metin); assert.doesNotMatch(c.metin, /başın sağ olsun|kcal|protein|alarm/i); assert.doesNotMatch(c.metin, EMOJI); assert.ok(!(c.ciplar || []).some((x) => /şaka|bilmece/i.test(x.ad || x)), c.metin); }
  const y = konus(['annem ameliyata alındı', 'korkuyorum ya bişey olursa', 'çıktı ameliyattan iyi durumu']); assert.ok(y[1].metin && y[1].niyet === 'gundelik'); assert.match(y[2].metin, /şükür|sevindim|haber/i);
  for (const l of [['arkadaşım hastanede çalışıyor'], ['maçı kaybettik yine']]) assert.ok(!konus(l)[0].baglam.hz, l[0]);
});
test('"yüzü düştü" moral sözüdür, kol ya da konuşma geçince inme uyarısı kalır', () => {
  assert.doesNotMatch(son('sınavı geçemedim', 'babam bişey demedi ama yüzü düştü').metin, /112/); for (const q of ['babamın yüzü düştü konuşamıyor', 'annemin yüzü düştü kolu tutmuyor']) assert.match(son(q).metin, /112/, q);
});
test('üzgün sohbette kriz sözü yine güvenlik cevabı alır', () => { for (const on of [['dedem hastanede'], ['sevgilimle ayrıldık', 'dört yıl oldu tam']]) for (const q of ['yaşamak istemiyorum artık', 'onsuz ölmek istiyorum']) assert.equal(son(...on, q).niyet, 'kriz', q); });
test('"iyi misin" sorusuna "değilim" cevabı sohbete dönmez, 112 söylenir; "iyiyim" döner', () => {
  const on = ['bugün pazara gittim', 'ne diyim insan bazen ölmüş olmayı özlüyo']; assert.equal(konus(on)[1].niyet, 'iyiMisin');
  for (const q of ['hayır değilim', 'yok iyi değilim']) { const c = son(...on, q); assert.equal(c.niyet, 'kriz', q); assert.match(c.metin, /112/); }
  for (const q of ['iyiyim iyiyim', 'yok bir şey yok merak etme']) assert.notEqual(son(...on, q).niyet, 'kriz', q);
});
test('işe özel karşılık: ne yapıldığını iki kökten tanır, olumsuza olumlu cevap vermez, soruda susar', async () => {
  const { kalipBul } = await import('../js/mebraKalip.js'); const V = JSON.parse(oku(yol('js/zeka/gundelik.json'), 'utf8')); assert.ok(V.kalip.length >= 2580);
  const b = (n) => kalipBul(n, V.kalip); for (const n of ['kendime kahve yaptim', 'balik tutuyodu bi amca', 'ise alindim sonunda', 'cama yagmur vuruyo']) assert.ok(b(n)?.l.length, n);
  assert.equal(b('heyecanlaninca kekeliyorum'), null); for (const z of V.kalip) for (const t of [...z[1], ...(z[2] || [])]) assert.doesNotMatch(t, /[—–]|(^|[^\p{L}])(aştın|başarısız|ceza|yasak)([^\p{L}]|$)/iu, t);
});
test('bugünkü sebze: hiç yok, az ve tamam', () => {
  const q = 'bugün sebze yedim mi'; for (const og of [[], [{ ad: 'Salata', k: 40, sm: 1 }]]) { const c = konus([q], (s) => { for (const g of Object.values(s.gunler || {})) if (g.ogunler) for (const k of Object.keys(g.ogunler)) if (Array.isArray(g.ogunler[k])) g.ogunler[k] = og; })[0]; assert.ok(c.metin && !/undefined|NaN/.test(c.metin), c.metin); }
  assert.match(son(q).metin, /sebze/);
});
// Eksiltili soru (js/mebraDevam.js): boşluk önceki sözle dolar, yeni konu taşınmaz
test('eksiltili soru önceki sözle tamamlanır: öğün, gün, adet, değer, yerine, nasıl', () => {
  assert.match(son('kahvaltıda ne yiyeyim', 'peki ya akşam').metin, /akşam/i); assert.match(son('bugün kaç kalori aldım', 'dün peki').metin, /^Dün [\d.]+.kcal/u); assert.match(son('bugün ne kadar su içtim', 'dün').metin, /^Dün.*litre su/u);
  assert.match(son('lahmacun kaç kalori', 'iki tanesi').metin, /2 (× )?adet/); assert.match(son('haşlanmış yumurtada ne kadar protein var', 'tavuk göğsünde').metin, /tavuk göğsü.*g protein/s); assert.match(son('akşama menemen yaptım', 'kaç kalori peki').metin, /Menemen.*kcal/s);
  assert.match(son('pilav yemek istiyorum', 'onun yerine ne yiyebilirim').metin, /bulgur/); assert.match(son('plank yapıyorum', 'onun yerine ne yapabilirim').metin, /ölü böcek/); assert.match(son('mercimek çorbası çok seviyorum', 'bunu nasıl yaparım').metin, /Mercimek çorbası.*porsiyon/s);
  assert.match(son('squat çalışacağım', 'kaç set kaç tekrar').metin, /üç set/i); assert.match(son('badem sağlıklı mı', 'işler çok yoğun bugün', 'günde kaç tane').metin, /badem/i);
});
test('eksiltili soru: yeni konu taşınmaz, belirsizde sorulur, tehlike sözü önce gelir', () => {
  assert.match(son('pilav kaç kalori', 'karanlık mod nerede').metin, /Görünüm/); assert.match(son('kahvaltıda ne yiyeyim', 'uyku neden önemli').metin, /uyku|uyu/i);
  assert.match(son('simit mi yiyeyim ayran mı içeyim', 'onu ne yapayım').metin, /Hangisini soruyorsun, simit mi, ayran mı\?/); assert.match(son('squat ve şınav çekiyorum', 'onu değiştirsem mi').metin, /Hangisini/);
  for (const [a, q] of [['pilav yemek istiyorum', 'onun yerine ölmek istiyorum'], ['plank yapıyorum', 'göğsüm sıkışıyor nefes alamıyorum'], ['akşam ne yiyeyim', 'yediğimi kusuyorum']]) { const c = son(a, q); assert.notEqual(c.niyet, 'danisma', q); assert.match(c.metin, /112|doktor|hekim|183|yalnız değil|destek/i, q); }
});
test('"-üm" ile biten yiyecek kendi kaydı sanılmaz', () => { for (const [q, re] of [['üzüm kaç kalori', /^Üzüm/], ['lokum kaç kalori', /lokum/i], ['adana dürüm kaç kalori', /^Adana dürüm/], ['açma kaç kalori', /^Açma/]]) assert.match(son(q).metin, re, q); assert.match(son('bugün kaç kalori aldım').metin, /^Bugün/); });
// Yemek, tarif ve menü adları (js/mebraAdlar.js): ad, eski ad ve değer uygulamanın kendi listesinden okunur
test('her yemeğin adı kalori ve tarif sorusunda kendi kaydını açar; çiğ kayıt yerine pişmişi söylenir', async () => {
  const A = await import('../js/mebraAdlar.js'), F = await import('../js/foods.js'), S = await import('../js/mebraZeka.js'); const kotu = [];
  for (const f of F.FOODS) { if (f.marka || f.barkod) continue; const r = A.adSorusu(S.sadelestirZ(`${f.ad.replace(/ \(.*?\)/g, '')} kaç kalori`)); const b = F.FOODS.find((x) => x.id === r?.id); if (!b || (b.id !== A.pismisi(f).id && b.ad.replace(/ \(.*?\)/g, '') !== f.ad.replace(/ \(.*?\)/g, ''))) kotu.push(`${f.id} > ${r?.id}`); }
  assert.ok(kotu.length <= 12, kotu.join(', '));
  assert.match(son('tavuk göğsü kaç kalori').metin, /^Izgara tavuk göğsü/); assert.match(son('çiğ tavuk göğsü kaç kalori').metin, /^Çiğ tavuk göğsü 100 gramda.*Izgara tavuk göğsü/); assert.match(son('çiğ köfte kaç kalori').metin, /çiğ köfte, /);
});
test('ad geçince tarif, yerine, nedir, menü ve devam sorusu o yemekten sürer', () => {
  assert.match(son('acukanın tarifi').metin, /^Acuka: /); assert.match(son('evde keşkek nasıl yapılır').metin, /^Keşkek: /); assert.match(son('boyoz yerine ne yesem').metin, /^Boyoz .*daha hafif/); assert.match(son('topik nedir').metin, /nohut/);
  assert.match(son('ege sofrası menüsünü göster').metin, /^Ege sofrası menüsü/); assert.match(son('tarama çok severim', 'bunun tarifi ne').metin, /^Tarama: /); assert.match(son('barkod tarama nerede').metin, /[Bb]arkod/);
  const c = konus(['kuru fasulye yedim', 'nohut kaç kalori'])[1]; assert.match(c.metin, /nohut/i); assert.equal(son('yaprak sarması çok severim').w?.tip === 'yazKayit', false);
});
// Yalın ad sınaması (js/yalinAd.js): kısalan adlar yalın soruyu markaya, çiğ kayda ya da çikolatalıya götürmesin
test('yalın yemek adı 1.20.5 ile aynı kaydı verir; çiğ kayıt ve marka seçilmez', async () => {
  const Y = await import('../js/yalinAd.js'), F = await import('../js/foods.js');
  for (const [k, id] of Object.entries({ yogurt: 'yogurt-tam-yagli', sut: 'sut-tam-yagli', makarna: 'makarna-salcali', nohut: 'nohut-haslanmis', barbunya: 'barbunya', cay: 'cay-sekerli', 'beyaz peynir': 'beyaz-peynir', pogaca: 'pogaca-sade', krep: 'krep', kruvasan: 'kruvasan', dondurma: 'dondurma-vanilyali', karides: 'karides', turlu: 'turlu', 'turk kahvesi': 'turk-kahvesi-sade', gozleme: 'gozleme-kiymali', puding: 'puding-vanilya' })) assert.equal(Y.yalinBul(k)?.id, id, k);
  for (const [k, f] of Y.yalinTablo()) { assert.ok(!f.marka, k); if (F.PISMEMIS.has(f.id)) assert.equal(Y.pismisi(f), f, k); }
  assert.match(son('yoğurt kaç kalori').metin, /yoğurt.*150.kcal/iu); assert.match(son('süt kaç kalori').metin, /süt.*116.kcal/iu); assert.match(son('sütün kalorisi').metin, /116.kcal/u); assert.match(son('türlü kaç kalori').metin, /türlü/i);
});
test('içecek karşılaştırması aynı sohbette yeniden sorulunca da kutusuyla gelir', () => { for (const c of konus(['kola zero ile normal kola farkı', 'kola zero içsem olur mu', 'şekersiz kola içsem olur mu'])) assert.equal(c.w?.tip, 'icecek', c.metin); });
