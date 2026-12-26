// Menü ve tarif genişletmesi (22 Aralık): yeni tariflerin besin değeri, alerjeni ve etiketleri malzemeden türetilir; yeni menüler
// her hedefte bütçe, tuz ve güvenli alt sınırda; menü → tarif → haftalık menü → alışveriş listesi bağları tam.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.location = { hash: '#/bugun', search: '', href: 'http://yerel/#/bugun' };
globalThis.navigator ??= {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, createElement: () => ({ style: {} }) };

const { store } = await import('../js/store.js');
const calc = await import('../js/calc.js');
const { FOODS } = await import('../js/foods.js');
const { tarifHesapla } = await import('../js/tarif.js');
const { YEMEK_TARIFLERI } = await import('../js/yemekTarifleri.js');
const T = await import('../js/tarifler.js');
const E = await import('../js/tariflerEk.js');
const A = await import('../js/alerjen.js');
const M = await import('../js/menuler.js');
const { EK_MENULER } = await import('../js/menulerEk.js');

const by = new Map(FOODS.map((f) => [f.id, f]));
const YENI = [...E.EK_KAHVALTI, ...E.EK_ANA, ...E.EK_ARA, ...E.EK_YAN];
const adimli = YENI.filter((t) => t.adimlar.length);
const profil = (ek = {}) => ({ ...store.get().profil, ...ek });

test('yeni tarifler: sayı, tekil kimlik, malzeme veritabanında, gram ve ev ölçüsü tam', () => {
  assert.ok(adimli.length >= 55, `adımlı yeni tarif ${adimli.length}`);
  const hepsi = T.tarifler().map((t) => t.id);
  assert.equal(new Set(hepsi).size, hepsi.length, 'kimlikler tekil');
  for (const t of YENI) {
    assert.ok(hepsi.includes(t.id), `${t.id} listede`);
    for (const x of t.malzemeler) { assert.ok(by.has(x.fid), `${t.id}: ${x.fid} yok`); assert.ok(x.g > 0 && x.o, `${t.id}: ${x.fid} ölçü`); }
    assert.equal(new Set(t.malzemeler.map((x) => x.fid)).size, t.malzemeler.length, `${t.id}: malzeme iki kez`);
  }
});

test('besin değeri: yazılmış değer yok; bağımsız toplam (malzeme × gram / porsiyon) karttaki sayıyla aynı', () => {
  for (const t of YENI) {
    for (const a of ['deger', 'k', 'p', 'kcal']) assert.ok(!(a in t), `${t.id}: ${a} elle yazılmış`);
    const d = T.tarifBul(t.id).deger;
    for (const [a, pay] of [['k', 0.51], ['p', 0.06], ['c', 0.06], ['f', 0.06], ['l', 0.06], ['s', 0.51]]) {
      const top = t.malzemeler.reduce((x, y) => x + ((by.get(y.fid)[a] || 0) * y.g) / 100, 0) + (a === 's' ? ((t.tuz || 0) * by.get('tuz').s) / 100 : 0);
      assert.ok(Math.abs(top / t.porsiyon - d[a]) <= pay, `${t.id}.${a}: ${top / t.porsiyon} / ${d[a]}`);
    }
  }
});

test('porsiyonlar gerçekçi: kcal, tuz ve adım sayısı öğünün aralığında', () => {
  const ARALIK = { kahvalti: [150, 520], ana: [195, 500], ara: [80, 210], yan: [40, 220] };
  for (const t of adimli) {
    const d = T.tarifBul(t.id).deger, [a, b] = ARALIK[t.tur];
    assert.ok(d.k >= a && d.k <= b, `${t.id}: ${d.k} kcal`);
    assert.ok(d.s <= 1010, `${t.id}: ${d.s} mg sodyum`);
    assert.ok(t.adimlar.length >= (t.tur === 'ara' ? 1 : 2) && t.adimlar.length <= 5, `${t.id}: ${t.adimlar.length} adım`);
  }
});

test('metin: adım kısa, ara nokta, uzun çizgi ve ünlem yok; sağlık iddiası yok; et, tavuk ve balıkta pişme ölçütü ya da süresi', () => {
  const YASAK = /iyileştir|tedavi|şifa|zayıflat|yağ yak|detoks|garanti|hastalığı önler|ilaç/i;
  for (const t of YENI) for (const a of [...t.adimlar, t.not || '', t.ad]) {
    assert.ok(a.length <= 260, `${t.id}: ${a.length} harf`);
    assert.ok(!/[·—!]/.test(a), `${t.id}: ${a}`);
    assert.ok(!YASAK.test(a), `${t.id}: ${a}`);
  }
  for (const t of adimli) if (t.malzemeler.some((x) => /^(tavuk|hindi|dana|hamsi|mezgit|somon|karides)/.test(x.fid))) assert.match(t.adimlar.join(' '), /\d+ dakika/, t.id);
  for (const m of EK_MENULER) assert.ok(m.aciklama.length <= 95 && !/[·—!]/.test(m.aciklama) && !YASAK.test(m.aciklama + (m.not || '')), m.id);
});

test('alerjen: bütün tariflerin, klasik yemeklerin ve menü kalemlerinin içeriği biliniyor', () => {
  for (const t of T.tarifler()) assert.deepEqual(t.icerik.bilinmeyen, [], t.id);
  for (const [id, t] of Object.entries(YEMEK_TARIFLERI)) assert.deepEqual(A.icerikBul(t.malzemeler).bilinmeyen, [], id);
  for (const m of M.MENULER) assert.deepEqual(M.menuOzellikleri(m).icerik.bilinmeyen, [], m.id);
  assert.equal(A.ALERJEN.length, 14, 'yönetmelikteki 14 grup');
  assert.equal(A.besinIcerik('yok-boyle-malzeme'), null);
  assert.equal(A.tercihUyar({ alerjen: [], bilinmeyen: ['x'], vegan: false }, { diyet: null, kacin: ['sut'] }), false, 'bilinmeyen malzeme uygun sayılmaz');
});

// Bağımsız denetim: malzemenin adı ve kategorisi, js/alerjen.js tablosuna bakmadan beklenen grubu söyler
test('alerjen: malzeme adından beklenen grup tabloyla uyuşur (süt ürünü, et, balık, buğday, yumurta, kuruyemiş)', () => {
  const fid = new Set([...T.tarifler(), ...Object.values(YEMEK_TARIFLERI)].flatMap((t) => t.malzemeler.map((x) => x.fid)));
  for (const f of fid) {
    const b = by.get(f), i = A.besinIcerik(f), ad = b.ad.toLocaleLowerCase('tr');
    if (b.kat === 'Süt Ürünleri' || /peynir|yoğurt|\blor\b|kefir|tereyağ|labne|çökelek/.test(ad)) assert.ok(i.has('sut'), `${f}: süt`);
    if (/ekmek|lavaş|yufka|makarna|bulgur|kuskus|buğday|yulaf|simit|kadayıf|bisküvi/.test(ad)) assert.ok(i.has('gluten'), `${f}: gluten`);
    if (/yumurta|mayonez/.test(ad)) assert.ok(i.has('yumurta'), `${f}: yumurta`);
    if (/hamsi|mezgit|somon|levrek|uskumru|palamut|ton balığı/.test(ad)) assert.ok(i.has('balik'), `${f}: balık`);
    else if (/karides/.test(ad)) assert.ok(i.has('kabuklu'), `${f}: kabuklu`);
    else if (b.kat === 'Et, Tavuk & Balık') assert.ok(i.has('et'), `${f}: et`);
    if (/ceviz|badem|fındık|antep/.test(ad)) assert.ok(i.has('kuruyemis'), `${f}: kuruyemiş`);
    if (/tahin|humus|susam/.test(ad)) assert.ok(i.has('susam'), `${f}: susam`);
    if (/fıstık ezmesi|yer fıstığı/.test(ad)) assert.ok(i.has('yerfistigi'), `${f}: yer fıstığı`);
    if (['Sebze', 'Meyve', 'Baklagil'].includes(b.kat) && !/humus|kereviz|kuru kayısı/.test(ad)) assert.equal(i.size, 0, `${f}: bitkisel ve alerjensiz`);
  }
});

test('alerjen: hazır menüdeki yemek kaydı, kendi tarifinin alerjenlerini eksiksiz taşır', () => {
  for (const m of M.MENULER) for (const [f] of Object.values(m.ogunler).flat()) {
    const t = YEMEK_TARIFLERI[f];
    if (!t || f.startsWith('t:')) continue;
    const tarif = A.icerikBul(t.malzemeler), kayit = A.besinIcerik(f);
    for (const a of tarif.alerjen) assert.ok(kayit.has(a), `${f}: tarifte ${a} var, kayıtta yok`);
    assert.equal(kayit.has('et'), tarif.et, `${f}: et`);
  }
});

test('beslenme biçimi ve etiketler türetilir: vegan tarifte hayvansal malzeme yok, bütçe ve lif kuralı tutar', () => {
  const l = T.tarifler().filter((t) => t.adimlar.length);
  for (const t of l) {
    assert.equal(t.etiket.includes('vegan'), t.icerik.vegan, t.id);
    if (t.icerik.vegan) assert.ok(t.icerik.vejetaryen && !t.icerik.alerjen.some((a) => ['sut', 'yumurta', 'balik', 'kabuklu'].includes(a)), t.id);
    if (t.etiket.includes('lif')) assert.ok(t.deger.l * 100 >= 3 * t.deger.k, t.id);
    if (t.etiket.includes('butce')) assert.ok(!t.malzemeler.some((x) => /somon|karides|kinoa|avokado|chia|enginar/.test(x.fid)), t.id);
  }
  for (const t of adimli) for (const e of ['vegan', 'vejetaryen', 'butce', 'lif', 'protein', 'hizli']) assert.ok(!t.etiket.includes(e), `${t.id}: ${e} elle yazılmış`);
  assert.equal(T.tarifBul('suzme-cevizli').icerik.vegan, false, 'bal ve yoğurt');
  assert.deepEqual(T.tarifBul('yumurtali-sebzeli-pilav').icerik.alerjen, ['gluten', 'yumurta', 'soya'], 'soya sosunda buğday da var');
  // Boşluklar kapandı: her öğün türünde vegan, glutensiz, sütsüz ve bütçe dostu seçenek
  for (const tur of ['kahvalti', 'ana', 'ara']) {
    const x = l.filter((t) => t.tur === tur);
    assert.ok(x.filter((t) => t.icerik.vegan).length >= 4, `${tur} vegan`);
    assert.ok(x.filter((t) => !t.icerik.alerjen.includes('gluten')).length >= 6, `${tur} glutensiz`);
    assert.ok(x.filter((t) => !t.icerik.alerjen.includes('sut')).length >= 7, `${tur} sütsüz`);
    assert.ok(x.filter((t) => t.etiket.includes('butce')).length >= 8, `${tur} bütçe`);
  }
  assert.ok(l.filter((t) => t.tur === 'ana' && t.sure <= 20).length >= 10, 'hızlı ana yemek');
});

test('yeni menüler: kalemler gerçek tarif; her hedefte toplam ±%5, öğün ±%15, tuz sınırında, kalori tabanının altına inmez', () => {
  assert.ok(EK_MENULER.length >= 25);
  assert.equal(new Set(M.MENULER.map((m) => m.id)).size, M.MENULER.length, 'kimlikler tekil');
  for (const m of EK_MENULER) for (const [f, , mik] of Object.values(m.ogunler).flat()) { assert.ok(f.startsWith('t:') && T.tarifBul(f.slice(2)), `${m.id}: ${f}`); assert.ok(mik >= 0.5, `${m.id}: ${f} porsiyon`); }
  // Tarifin menüdeki öğünü, tarifin kendi öğünlerinden (Ramazan'da ara öğün iftar sonrası)
  for (const m of EK_MENULER) for (const [o, l] of Object.entries(m.ogunler)) for (const [f] of l) {
    const t = T.tarifBul(f.slice(2));
    assert.ok(t.ogun.includes(o) || (o === 'ara' && t.tur === 'yan') || (o !== 'ara' && t.tur !== 'ara'), `${m.id} ${o}: ${t.id}`);
  }
  for (const [cinsiyet, taban, hedefler] of [['e', 1500, [1500, 1800, 2020, 2318, 2600, 3000]], ['k', 1200, [1200, 1500, 1800, 2100]]]) for (const tansiyon of [false, true]) {
    const p = profil({ cinsiyet, saglik: { tansiyon } });
    for (const h of hedefler) for (const m of EK_MENULER) {
      const o = M.menuOlcekle(m, h, p), ad = `${m.id} ${cinsiyet} ${h}${tansiyon ? ' tansiyon' : ''}`;
      assert.ok(Math.abs(o.toplam - h) <= h * 0.05, `${ad}: ${Math.round(o.toplam)}`);
      assert.ok(o.toplam >= taban, `${ad}: taban altında ${Math.round(o.toplam)}`);
      assert.ok(o.sodyum <= calc.gunlukSodyumSiniri(p), `${ad}: sodyum ${Math.round(o.sodyum)}`);
      for (const [og, v] of Object.entries(o.ogunler)) assert.ok(Math.abs(v.k - v.butce) <= v.butce * 0.15, `${ad} ${og}: ${Math.round(v.k)} / ${v.butce}`);
    }
  }
});

test('süzgeç: her özellikte en az 3 menü; ölçekleme alerjen eklemez (vegan gün vegan kalır)', () => {
  for (const s of M.MENU_SUZGEC) assert.ok(M.MENULER.filter((m) => M.menuOzellikleri(m).suzgec.has(s.id)).length >= 3, s.id);
  for (const [cins, h] of [['e', 2318], ['e', 3000], ['k', 1200]]) for (const tansiyon of [false, true]) for (const m of M.MENULER) {
    const o = M.menuOlcekle(m, h, profil({ cinsiyet: cins, saglik: { tansiyon } })), ic = M.menuOzellikleri(m).icerik;
    const son = A.icerikBirlestir(Object.values(o.ogunler).flatMap((v) => v.liste).map((x) => (x.tarif ? T.tarifBul(x.tarif).icerik : A.icerikBul([{ fid: x.besin.id }]))));
    for (const a of son.alerjen) assert.ok(ic.alerjen.includes(a), `${m.id} ${h}: ${a} eklendi`);
    if (ic.vegan) assert.ok(son.vegan, `${m.id} vegan`);
    if (ic.vejetaryen) assert.ok(son.vejetaryen, `${m.id} vejetaryen`);
  }
});

test('menü satırı tarifle aynı değer: 1 porsiyon kalori, protein ve tuz tarif kartındakiyle tutar', () => {
  const p = profil();
  for (const m of EK_MENULER) for (const v of Object.values(M.menuOlcekle(m, 2020, p).ogunler)) for (const x of v.liste) if (x.tarif) {
    const d = T.tarifBul(x.tarif).deger;
    assert.ok(Math.abs(x.k - d.k * x.mik) <= 1.5, `${m.id} ${x.tarif}: ${x.k} / ${d.k * x.mik}`);
    assert.ok(Math.abs(x.p - d.p * x.mik) <= 0.3, `${m.id} ${x.tarif} protein`);
    if (!x.azTuz) assert.ok(Math.abs(x.s - d.s * x.mik) <= 2, `${m.id} ${x.tarif} sodyum`);
    else assert.ok(x.s < d.s * x.mik, `${m.id} ${x.tarif} az tuzlu`);
  }
});
