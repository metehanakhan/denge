// Beden cilası: sunum parçaları (marka harf rozeti, mezura şeridi, hazır markalar, sıra) ve hızlı menü girişi.
// Hesap motoru değişmedi; burada yalnız gösterimin motorla tutarlı olduğu denetlenir. Profiller yapaydır.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const { store, anahtar } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');
const UE = await import('../js/bedenUrunEkran.js');

function kur(olcu, hamile = false) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, cinsiyet: 'e', yas: 35, boy: 176, kilo: 100, hedefKilo: 90 });
    s.olcum = olcu ? [{ t: anahtar(), ...olcu }] : [];
    if (hamile) Object.assign(s.profil, { cinsiyet: 'k', saglik: { hamile: true } });
  });
  return store.get();
}
const gorunur = (h) => h.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

test('harf rozeti: logo değil, adın harfleri', () => {
  assert.equal(E.markaMonogram('Zara'), 'Za');
  assert.equal(E.markaMonogram('LC Waikiki'), 'LC');
  assert.equal(E.markaMonogram('H&M'), 'H');
  assert.equal(E.markaMonogram('ASOS'), 'As');
  assert.equal(E.markaMonogram('EN 13402 (Avrupa standardı)'), 'EN');
});

test('mezura şeridi: seçili dilim motorun bedeni, iğne ölçünün yeri, uçlar 5 cm katı', () => {
  const s = kur({ gogus: 100, bel: 90, karin: 90 });
  const t = E.tumTablolar(s).find((x) => x.id === 'zara-e-ust');
  const r = E.oner(t, s);
  const h = E.mezuraHtml(t, r);
  assert.match(h, /class="bm-mezura"/);
  assert.equal((h.match(/bm-dilim sec/g) || []).length, 1, 'tek seçili dilim');
  assert.match(h, new RegExp(`<span class="sec"[^>]*>${r.beden}</span>`), 'seçili ad motorun bedeni');
  const lo = +h.match(/bm-uc sol">(\d+)/)?.[1];
  if (!Number.isNaN(lo)) assert.equal(lo % 5, 0);
  const igne = +h.match(/bm-igne" style="left:([\d.]+)%/)[1];
  assert.ok(igne > 0 && igne < 100, 'iğne şeridin içinde');
  assert.match(h, /sen 100</);
  // Tabloya sığmayan ölçü: şerit "dışarıda", seçili dilim yok
  const s2 = kur({ gogus: 140, bel: 130, karin: 130 });
  const r2 = E.oner(t, s2);
  assert.equal(r2.durum, 'yok');
  const h2 = E.mezuraHtml(t, r2);
  assert.match(h2, /bm-mezura disarida/);
  assert.doesNotMatch(h2, /bm-dilim sec/);
  // Ölçü yoksa şerit yok
  assert.equal(E.mezuraHtml(t, { durum: 'olcuYok', eksik: ['gogus'] }), '');
});

test('marka ayrıntısı sırası: tür → markalarda bedenin → bütün markalar → kendi tablon', () => {
  const s = kur({ gogus: 104, bel: 96, pantolonBel: 92, kalca: 104 });
  const h = E.asistanHtml(s, 'ust');
  const yer = ['data-tur-cipleri', 'data-marka-kartlari', 'Tüm markalarda bedenim', 'data-tablo-ekle'].map((x) => h.indexOf(x));
  assert.ok(yer.every((x) => x >= 0), JSON.stringify(yer));
  assert.deepEqual([...yer].sort((a, b) => a - b), yer, 'sıra');
  assert.match(h, /<details class="bc-tercih"/, 'kalıp ve kumaş tek satır');
  assert.match(E.asistanHtml(s, 'ust', '', { tercihAcik: true }), /<details class="bc-tercih" data-tercih open>/);
  // Ölçüler Bedenim sayfasının altında
  const g = E.giyimOlculeriHtml(s);
  for (const x of ['Giyim ölçülerim', 'Giysi ölçülerim', 'Referans kıyafetlerim', 'data-olcu-al="gogus"']) assert.ok(g.includes(x), x);
});

test('yeni kullanıcı: aynı "ölçü gir" kartları ve boş tablo yerine hazır markalar', () => {
  const s = kur({ bel: 120, boyun: 42 }, true); // hamilelikte tahmin yok, göğüs ölçülmemiş
  const h = E.asistanHtml(s, 'ust');
  assert.match(h, /data-hazir-markalar/);
  assert.doesNotMatch(h, /class="kart duz beden-k"/);
  assert.doesNotMatch(h, /class="beden-tablo"/);
  assert.match(gorunur(h), /\d+ markada üst tablosu hazır/);
  assert.match(gorunur(h), /Zara/);
});

test('ürüne bak göstergesi: iğne farkın yerinde, metin aynı', () => {
  const satirlar = [{ olcu: 'gogus', ad: 'göğüs', fark: 1, sayi: '+1', etiket: 'tam olur' }, { olcu: 'boy', ad: 'boy', fark: -12, sayi: '−12', etiket: 'kısa' }];
  const h = UE.satirlarHtml(satirlar);
  assert.match(gorunur(h), /Göğüs \+1 cm \(tam olur\) dar bol Boy −12 cm \(kısa\) kısa uzun/);
  const igne = [...h.matchAll(/ub-g-igne" style="left:([\d.]+)%/g)].map((m) => +m[1]);
  assert.deepEqual(igne, [56.3, 0], '+1 cm ortanın sağında; −12 cm ölçeğin ucunda kalır');
  assert.match(h, /ub-gosterge tam/);
  assert.match(h, /ub-gosterge cok/);
});

test('hızlı menü: Bedenim kutusu tek menüyü açar; harfler kişinin gerçek bedeni, bilinmiyorsa hiçbiri seçili değil', () => {
  const k = readFileSync(new URL('../js/hizliEkle.js', import.meta.url), 'utf8');
  assert.match(k, /\{ id: 'beden', ad: 'Bedenim'/);
  assert.match(k, /ne === 'beden'\) \(await import\('\.\/bedenEkran\.js'\)\)\.bedenimAc\(\)/);
  assert.equal(typeof E.urunBakAc, 'function');
  const s = kur({ gogus: 106, karin: 96 });
  const h = E.hizliBedenHtml(s);
  assert.equal((h.match(/class="sec"/g) || []).length, 1);
  assert.match(h, new RegExp(`<i class="sec">${E.bedenim('ust', s).genel.beden}</i>`));
  assert.equal(E.hizliBedenHtml(kur(null, true)), '<i>S</i><i>M</i><i>L</i>', 'bilinmiyorsa M seçili görünmez');
});
