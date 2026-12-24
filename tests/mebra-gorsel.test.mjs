// Mebran'ın resimli cevapları (23 Aralık, kullanıcı: "Çıktılarında görsellikte olsun düz yazı yerine"; "Cola zero içinde cevap verebilsin
// normal cola ile farklarını anlatsın"). Hangi kutunun geleceği söyleyişe değil konuya bağlıdır; üzüntü, hastalık ve acil cevaplar yazı kalır;
// grafikteki sayı yalnız kayıttan gelir; kutuda gösterilen yiyecek cevabın metninde geçer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {}; globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const Z = await import('../js/mebraZeka.js'); const G = await import('../js/mebraDiyalog.js'); const M = await import('../js/mebra.js'); 
const { store } = await import('../js/store.js'); const D = await import('../js/demo.js');
const F = await import('../js/foods.js'); const IC = await import('../js/mebraIcerik.js'); await F.paketliYukle(); await IC.icerikYukle();
const kok = new URL('../', import.meta.url);
Z.modelKur(readFileSync(new URL(Z.MODEL_YOL, kok))); G.bilgiKur(readFileSync(new URL(Z.BILGI_YOL, kok), 'utf8'));
await (await import('../js/mebraGundelik.js')).gundelikYukle(); // uygulamadaki gibi: gündelik sohbet de yüklü

const SAAT = new Date(); SAAT.setHours(18, 30, 0, 0);
const kur = (f) => { store.sifirla(); store.guncelle((s) => { Object.assign(s, D.demoVeri()); f?.(s); }); };
const duz = (c) => c.metin.replace(/\u00a0/g, ' ');
// Bir konuşma: turların cevaplarını döndürür
const konus = (l, f, once = {}) => { kur(f); let b = once; return l.map((q) => { const c = M.cevapla(q, store.get(), b, { simdi: SAAT }); b = c.baglam; return c; }); };
const O = await import('../js/mebraOgut.js'); const I = await import('../js/mebraIcecek.js'); const K = await import('../js/mebraTarif.js'); const KS = await import('../js/mebraKutuSec.js');
const kutu = (q, f) => konus(q.split(' > '), f).at(-1);

test('aynı konu farklı söylenince de aynı kutu gelir', () => {
  const TABLO = {
    yiyecek: ['gece acıktım ne yesem', 'gece yarısı acıktım', 'canım tatlı istiyor', 'tatlı krizim tuttu', 'ara öğünde ne yiyeyim', 'kahvaltıda ne yiyeyim'],
    ogut: ['yarın akşam düğün var ne yapacağım', 'düğüne gidiyorum ne yesem', 'misafirliğe gidiyorum ne yiyeyim', 'mangal partisi var hafta sonu', 'iftara davetliyim', 'protein nerden alırım'],
    hafta: ['gece yarısı buzdolabının başındayım'], plan: ['yarın için bana menü çıkar mısın', 'haftalık yemek listesi yap'], alisveris: ['haftalık alışveriş listesi çıkar'], program: ['spor programı yap bana'], seri: ['bu gece nasıl uyumuşum'],
    icecek: ['kola zero içsem olur mu', 'zero kilo aldırır mı', 'zero mu normal mi', 'cola light ile zero farkı', 'kola zero ile normal kola farkı', 'kola sero zararlı mı', 'coca cola zero içebilir miyim', 'diyet kola içilir mi', 'şekersiz gazoz içsem mi', 'fanta zero mu normal fanta mı', 'sprite şekersiz sağlıklı mı', 'şekersiz ice tea mi normal mi', 'red bull şekersiz sağlıklı mı', 'aspartam kanser yapar mı', 'zero acıktırır mı', 'çocuğuma zero versem olur mu', 'fenilketonüri var zero içebilir miyim'],
  };
  const kotu = []; for (const [tip, l] of Object.entries(TABLO)) for (const q of l) { const c = kutu(q); if (c.w?.tip !== tip) kotu.push(`${q} → ${c.w?.tip || 'yazı'} (${tip})`); }
  assert.deepEqual(kotu, []);
});
test('üzüntü, hastalık ve acil cevaplar yazı kalır', () => {
  for (const q of ['çok üzgünüm', 'babamı kaybettim', 'göğsüm ağrıyor', 'yemek yiyince kusuyorum', 'kendimi aç bırakıyorum', 'bayıldım bugün', 'zero içip hiç yemek yemesem']) { const w = kutu(q).w; assert.ok(!w || !['ogut', 'yiyecek', 'plan', 'seri', 'kiloHafta', 'program', 'icecek'].includes(w.tip), `${q} → ${w?.tip}`); }
});
test('kayıt yoksa grafik de yoktur', () => {
  const bos = (s) => { s.tarti = []; s.gunler = {}; s.saglikVeri = {}; };
  for (const q of ['bu gece nasıl uyumuşum', 'son bir ayda kaç kilo verdim', 'nabzım nasıl']) assert.ok(!['seri', 'kiloHafta'].includes(kutu(q, bos).w?.tip), q);
  kur(bos); assert.equal(KS.haftaKilo(store.get(), '2026-12-23'), null); assert.equal(KS.geceler(store.get(), 'uyku', '2026-12-23'), null);
});
test('ye, azalt, geç sırasındaki her yiyecek cevabın metninde geçer', () => {
  const ham = JSON.parse(readFileSync(new URL('js/zeka/bilgi.json', kok), 'utf8')).sohbet; const kotu = []; let n = 0;
  for (const k of O.siraKonulari()) { const [a, b] = k.split('.'); const y = ham[k] || ham[a]?.[b]; assert.ok(y, `${k} bilgi.json’da yok`); for (const m of [y.c].flat().filter((x) => typeof x === 'string').slice(0, 1)) { n++; const g = O.ogutSirasi(k, m); if (!g) { kotu.push(k); continue; } const v = ` ${Z.sadelestirZ(m)}`; const ES = { 'Kuruyemiş': ['cere', 'cevi', 'bade', 'find', 'lebl'], Hamburger: ['burg'], 'Maden suyu': ['soda'] }; for (const x of g.flatMap((z) => z.l)) if (!Z.sadelestirZ(x.ad).split(' ').concat(ES[x.ad] || []).some((w) => v.includes(` ${w.slice(0, 4)}`))) kotu.push(`${k}: ${x.ad}`); } }
  assert.ok(n >= 35, `${n}`); assert.deepEqual(kotu, []);
});
test('içecek çiftleri: sayılar ürün kaydından, tatlandırıcı ve kafein yalnız bilinende', () => {
  for (const c of ['kola', 'pepsi', 'sprite', 'fanta', 'gazoz', 'cay', 'enerji', 'tonik', 'limonata']) { const v = I.icecekVeri({ c, a: 's', b: 'z' }); assert.ok(v, c); for (const z of [v.a, v.b]) { const b = F.kayitBul(z.id); assert.equal(z.k, b.k); assert.ok(z.sk === (b.sk ?? b.c), z.id); } assert.ok(v.b.k < v.a.k && v.b.sk < 1 && v.a.sk > 1, c); }
  const z = I.icecekVeri({ c: 'kola', a: 'z', b: 'l' }); assert.doesNotMatch(z.a.tat, /Aspartam/); assert.ok(!z.a.fen); assert.match(z.b.tat, /Aspartam/); assert.ok(z.b.fen, 'light: fenilalanin uyarısı');
  assert.equal(I.icecekVeri({ c: 'gazoz', a: 's', b: 'z' }).b.tat, undefined); assert.equal(I.icecekVeri({ c: 'cay', a: 's', b: 'z' }).a.kaf, undefined);
  const NE = ['fark', 'hangi', 'olur', 'kilo', 'acik', 'zarar', 'kanser', 'kafein', 'dis', 'kac', 'oruc', 'cocuk', 'pku'];
  for (const c of ['kola', 'pepsi', 'sprite', 'fanta', 'gazoz', 'cay', 'enerji', 'tonik', 'limonata']) for (const ne of NE) for (const b of c === 'kola' ? ['z', 'l'] : ['z']) { const y = I.icecekCevabi({ c, a: 's', b, ne }, { profil: { saglik: {} } }); assert.ok(y.metin.length > 60 && y.metin.length < 420, `${c} ${ne} ${y.metin.length}`); assert.doesNotMatch(`${y.metin} ${y.ayrinti}`, /undefined|NaN|[–—]|  /, `${c} ${ne}`); }
  // Hamilelik ve emzirmede kalori söylenmez, kafein sınırı 200 mg'dır
  const h = I.icecekCevabi({ c: 'kola', a: 's', b: 'z', ne: 'kafein' }, { profil: { saglik: { hamile: true } } }); assert.match(h.metin, /200 mg/);
});
test('içecek sohbeti sürer; başka içecek, kayıt ve hastalık sorusuna karışmaz', () => {
  let l = konus(['zero mu normal mi', 'peki light', 'dişe zararı var mı', 'günde kaç tane']); assert.deepEqual(l.map((c) => c.w?.tip), ['icecek', 'icecek', 'icecek', 'icecek']); assert.equal(l[1].w.b, 'l'); assert.match(duz(l[2]), /asit/);
  for (const q of ['kola zero kaç kalori', 'kola içtim', 'kola zero ekle', 'şekersiz çay içiyorum', 'light peynir mi normal peynir mi', 'şekersiz kahve kilo aldırır mı', 'ayran mı kola mı', 'şekersiz tatlı tarifi', 'şeker hastasıyım zero içebilir miyim']) assert.notEqual(kutu(q).w?.tip, 'icecek', q);
  assert.notEqual(konus(['zero mu normal mi', 'bugün ne yemeliyim']).at(-1).w?.tip, 'icecek');
});
test('eldeki malzemelerin hepsini kullanan tarif önde; kullanılmayan söylenir; aynı tabak görseli iki kez çıkmaz', () => {
  for (const q of ['Evde tavuk ve kabak var', 'Evde tavuk ve kabak var > başka öner', 'evde yumurta patates var ne yapayım', 'elimde kıyma ıspanak yoğurt var ne pişireyim', 'dolapta mercimek havuç var ne yapabilirim', 'evde patlıcan ve nohut var', 'evde ton balığı ve makarna var', '20 dakikada ne yaparım', 'yeni tarifler neler']) {
    const c = kutu(q); assert.equal(c.w?.tip, 'tarif', q); const g = c.w.kler.map((k) => K.tarifGorsel(k)?.kucuk); assert.equal(new Set(g).size, g.length, `${q}: ${g}`);
    if (c.w.eksik) { const y = c.w.kler.map((k) => /kullanılmıyor/.test(c.w.eksik[k])); assert.ok(!y.slice(y.indexOf(true)).includes(false) || y.indexOf(true) < 0, `${q}: ${y}`); if (y[0]) assert.match(`${duz(c)}`, /hepsini birden kullanan yok|başka seçenekler/, q); }
  }
  const i = kutu('Evde tavuk ve kabak var').w; const t = K.tarifDetayi(i.kler[0]); assert.match(JSON.stringify(t).toLocaleLowerCase('tr'), /kabak/); assert.match(JSON.stringify(t).toLocaleLowerCase('tr'), /tavuk/);
  for (const [q, re] of [['tavuklu tarif öner', /tavuk/], ['ıspanaklı bir tarif ver', /ıspanak/], ['mantarla ne pişirilir', /mantar/]]) for (const k of kutu(q).w.kler) assert.match(JSON.stringify(K.tarifDetayi(k)).toLocaleLowerCase('tr'), re, `${q}: ${k}`);
});
const SP = await import('../js/mebraSpor.js'); await SP.sporHazir;
test('spor cevabı: hareketin adımları ve antrenman kutuda; ağrı sorusu yazı kalır', { skip: SP.sporVar() ? false : 'spor listesi bu dalda yok' }, () => {
  const c = kutu('kalça köprüsü nasıl yapılır'); assert.equal(c.w?.tip, 'spor'); assert.equal(c.w.hareket, 'kalca-kopru'); assert.ok(c.w.yazi.length < c.metin.length); assert.doesNotMatch(c.w.yazi, /Sırt üstü yat/);
  const a = kutu('10 dakikalık antrenman öner'); assert.equal(a.w?.tip, 'spor'); assert.ok(a.w.antrenman); assert.equal(kutu('kalça köprüsü yaparken belim ağrıyor').w ?? null, null);
});
