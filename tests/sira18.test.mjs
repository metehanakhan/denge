// Sıra 18, Z6-F4 "Bu ürüne bak": 2 sayı hesabı (en/çevre, bolluk payı), referans kıyafetle karşılaştırma, metin
// yapıştırma, referans kıyafetlerim ve uç durumlar (boş, sıfır, harf, aşırı değer); ekran HTML'i.
// Vücut ölçüleri yalnız tools/profiller.mjs'teki yapay beden profilinden; ürün sayıları uydurmadır, kimsenin değildir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BEDEN_YAPAY, BEDEN_YAPAY_KISI, HAMILE_PROFIL } from '../tools/profiller.mjs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};
globalThis.document = { querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: { classList: { add() {}, remove() {} }, appendChild() {} }, createElement: () => ({}) };

const U = await import('../js/bedenUrun.js');
const UE = await import('../js/bedenUrunEkran.js');
const M = await import('../js/bedenimEkran.js');
const { BOLLUK_UST, BOLLUK_PANTOLON_BEL } = await import('../js/bedenEslestir.js');
const { store, anahtar } = await import('../js/store.js');
const E = await import('../js/bedenEkran.js');

const metin = (r) => r.satirlar.map((x) => x.metin);
const gorunur = (html) => html.replace(/<[^>]+>/g, ' ').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
// Yapay vücut (beden asistanının okuduğu adlarla)
const VUCUT = { gogus: BEDEN_YAPAY.gogus, pantolonBel: BEDEN_YAPAY.pantolonBel, uyluk: BEDEN_YAPAY.uyluk, icBacak: BEDEN_YAPAY.icBacak, kalca: BEDEN_YAPAY.kalca, karin: BEDEN_YAPAY.karin };
const TISORT = { id: 'r1', ad: 'Lacivert tişört', tur: 'ust', olcu: { gogus: 105, boy: 74 } };      // koltuk altı 52,5 × 2

// ---------- Giriş denetimi ----------
test('sayı okuma: boş, sıfır, eksi, harf, çok küçük, çok büyük, virgüllü ondalık', () => {
  assert.equal(U.sayiOku('', 'gogus').durum, 'bos');
  assert.equal(U.sayiOku('   ', 'gogus').durum, 'bos');
  assert.equal(U.sayiOku(null, 'gogus').durum, 'bos');
  assert.equal(U.sayiOku('0', 'gogus').durum, 'sifir');
  assert.equal(U.sayiOku('-52', 'gogus').durum, 'sifir');
  for (const h of ['abc', '5a', '52cm', '5,2,1', 'M']) assert.equal(U.sayiOku(h, 'gogus').durum, 'harf', h);
  assert.equal(U.sayiOku('3', 'gogus').durum, 'kucuk');
  assert.equal(U.sayiOku('9999', 'gogus').durum, 'buyuk');
  assert.equal(U.sayiOku('400', 'boy').durum, 'buyuk');
  assert.deepEqual(U.sayiOku('52,5', 'gogus'), { durum: 'tamam', deger: 52.5 });
  assert.deepEqual(U.sayiOku(' 1 04 ', 'gogus'), { durum: 'tamam', deger: 104 });
});

test('2 sayı uç durumları: boşken bekler, hatalı alan kendi iletisini alır, sonuç verilmez', () => {
  assert.equal(U.ikiSayiSonuc({ tur: 'ust', a: '', b: '', vucut: VUCUT }).durum, 'bekliyor');
  assert.equal(U.ikiSayiSonuc({ tur: 'ust', a: '53', b: '', vucut: VUCUT }).durum, 'bekliyor');
  const h = U.ikiSayiSonuc({ tur: 'ust', a: 'abc', b: '0', vucut: VUCUT });
  assert.equal(h.durum, 'hata');
  assert.deepEqual(h.hatalar, { gogus: U.HATA_METNI.harf, boy: U.HATA_METNI.sifir });
  const asiri = U.ikiSayiSonuc({ tur: 'pantolon', a: '9999', b: '82', paca: '500', vucut: VUCUT });
  assert.deepEqual(asiri.hatalar, { bel: U.HATA_METNI.buyuk, paca: U.HATA_METNI.buyuk });
  assert.equal(asiri.satirlar, undefined);
  // Çevre seçili ama sayı çevre için çok küçük: uyarı, sonuç yok
  const kucuk = U.ikiSayiSonuc({ tur: 'ust', a: '30', b: '72', enMi: false, vucut: VUCUT });
  assert.equal(kucuk.durum, 'hata');
  assert.match(kucuk.hatalar.gogus, /en \(düz ölçü\) olabilir/);
  assert.match(UE.ikiSonucHtml(kucuk), /Sayıları düzeltince/);
});

// ---------- En / çevre çevrimi ----------
test('en mi çevre mi: eşiğin altı en sayılır ve sorulur; kullanıcı seçimi ezer', () => {
  const r = U.ikiSayiSonuc({ tur: 'ust', a: '55', b: '74', referans: TISORT });
  assert.equal(r.en, true);
  assert.equal(r.enVarsayildi, true);
  assert.equal(r.urun.gogus, 110, '55 cm en → 110 cm çevre');
  const c = U.ikiSayiSonuc({ tur: 'ust', a: '110', b: '74', referans: TISORT });
  assert.equal(c.en, false);
  assert.equal(c.enVarsayildi, false);
  assert.equal(c.urun.gogus, 110);
  const zorla = U.ikiSayiSonuc({ tur: 'ust', a: '55', b: '74', enMi: false, referans: TISORT });
  assert.equal(zorla.urun.gogus, 55);
  assert.equal(zorla.enVarsayildi, false);
  const enZorla = U.ikiSayiSonuc({ tur: 'ust', a: '80', b: '74', enMi: true, referans: TISORT });
  assert.equal(enZorla.urun.gogus, 160);
  // Pantolonda bel eşiği 60 (bedenAyristir.YARIM_ESIK)
  assert.equal(U.ikiSayiSonuc({ tur: 'jean', a: '57', b: '82', vucut: VUCUT }).urun.bel, 114);
  assert.equal(U.ikiSayiSonuc({ tur: 'pantolon', a: '96', b: '82', vucut: VUCUT }).urun.bel, 96);
});

// ---------- Bolluk payı (referans yokken) ----------
test('referans yoksa vücut + bolluk payı (BEDEN2 §4 orta değerleri; kalıp tercihine göre)', () => {
  const n = U.ikiSayiSonuc({ tur: 'ust', a: '60', b: '74', vucut: VUCUT, kalip: 'normal' });
  assert.equal(n.ref.kaynak, 'vucut');
  assert.equal(n.ref.olcu.gogus, BEDEN_YAPAY.gogus + BOLLUK_UST.normal);
  assert.deepEqual(metin(n), [`göğüs 0 cm (tam olur)`]);
  assert.deepEqual(n.eksik, ['boy'], 'tişört boyu vücut ölçüsüyle karşılaştırılmaz');
  assert.equal(n.ozet.baslik, 'Bu beden sana tam olur');
  const dar = U.ikiSayiSonuc({ tur: 'ust', a: '60', b: '74', vucut: VUCUT, kalip: 'dar' });
  assert.equal(dar.ref.olcu.gogus, BEDEN_YAPAY.gogus + BOLLUK_UST.dar);
  assert.deepEqual(metin(dar), ['göğüs +5 cm (bol)']);
  const rahat = U.ikiSayiSonuc({ tur: 'ust', a: '60', b: '74', vucut: VUCUT, kalip: 'rahat' });
  assert.deepEqual(metin(rahat), ['göğüs −4 cm (biraz dar)']);
  assert.equal(rahat.ozet.ton, 'dikkat');
  // Pantolon: pantolon beli + bel payı, iç bacak doğrudan
  const p = U.ikiSayiSonuc({ tur: 'pantolon', a: '57', b: '82', vucut: VUCUT, kalip: 'normal' });
  assert.equal(p.ref.olcu.bel, BEDEN_YAPAY.pantolonBel + BOLLUK_PANTOLON_BEL.normal);
  assert.deepEqual(metin(p), ['bel 0 cm (tam olur)', 'iç bacak −2 cm (biraz kısa)']);
  assert.equal(p.ozet.baslik, 'Genişlik tam; boyu kısa kalabilir');
  assert.match(UE.kaynakSatiri(p.ref, 'pantolon'), /Normal kalıpta belde 3(,\d)?\scm boşluk iyi durur/);
  // Ölçü de kıyafet de yoksa
  const yok = U.ikiSayiSonuc({ tur: 'ust', a: '55', b: '74', vucut: {} });
  assert.equal(yok.durum, 'referansYok');
  assert.match(UE.ikiSonucHtml(yok), /Karşılaştıracak ölçü yok/);
  assert.match(UE.ikiSonucHtml(yok), /data-ub-ref-ekle/);
  assert.equal(U.ikiSayiSonuc({ tur: 'pantolon', a: '57', b: '82', vucut: { gogus: 110 } }).durum, 'referansYok', 'pantolon beli yoksa');
});

// ---------- Referans kıyafetle karşılaştırma ----------
test('referans kıyafetle: "Göğüs +1 cm (tam olur)", "Boy −2 cm (biraz kısa)"', () => {
  const r = U.ikiSayiSonuc({ tur: 'ust', a: '53', b: '72', referans: TISORT, vucut: VUCUT });
  assert.equal(r.durum, 'tamam');
  assert.equal(r.ref.kaynak, 'referans');
  assert.deepEqual(metin(r), ['göğüs +1 cm (tam olur)', 'boy −2 cm (biraz kısa)']);
  assert.deepEqual(r.eksik, []);
  const g = gorunur(UE.ikiSonucHtml(r));
  assert.match(g, /Göğüs \+1 cm \(tam olur\)/);
  assert.match(g, /Boy −2 cm \(biraz kısa\)/);
  assert.match(g, /Lacivert tişört ile karşılaştırdım/);
  assert.match(g, /Genişlik tam; boyu kısa kalabilir/);
  // Başka gruptaki kıyafet (pantolon) üst ürünle karşılaştırılmaz: vücut + pay devreye girer
  const yanlis = U.ikiSayiSonuc({ tur: 'ust', a: '53', b: '72', referans: { ...TISORT, tur: 'pantolon' }, vucut: VUCUT });
  assert.equal(yanlis.ref.kaynak, 'vucut');
  // Esnek kumaş ±1 cm tolerans (bedenEslestir) etiketi değiştirmez, yalnız uzaklığı
  assert.deepEqual(metin(U.ikiSayiSonuc({ tur: 'ust', a: '53', b: '72', referans: TISORT, esnek: true })), metin(r));
});

test('pantolon: paça eninden kalıp tahmini ve F7 kalıp kartı', () => {
  const ref = { id: 'r2', ad: 'Mavi jean', tur: 'pantolon', olcu: { bel: 114, icBacak: 84, uyluk: 74, paca: 19 } };
  const r = U.ikiSayiSonuc({ tur: 'jean', a: '57', b: '84', paca: '19', referans: ref });
  assert.equal(r.kalip, 'regular');
  assert.deepEqual(metin(r), ['bel 0 cm (tam olur)', 'paça 0 cm (tam olur)', 'iç bacak 0 cm (tam olur)']);
  assert.match(UE.ikiSonucHtml(r), /data-ub-kalip="regular"/);
  assert.match(gorunur(UE.ikiSonucHtml(r)), /Paçasına göre kalıbı: Regular \/ Straight/);
  assert.equal(U.ikiSayiSonuc({ tur: 'jean', a: '57', b: '84', paca: '15', referans: ref }).kalip, 'skinny');
  assert.equal(U.ikiSayiSonuc({ tur: 'jean', a: '57', b: '84', referans: ref }).kalip, null, 'paça yoksa kalıp yok');
  // Kart: 4 sütun profil, kime, dikkat; yapay profilde uyluk kuralı tetiklenmez → Regular "Sana uygun"
  const k = gorunur(UE.kalipKartiHtml('regular', VUCUT));
  assert.match(k, /Bel Normal Uyluk Rahat Diz Düz Paça Düz/);
  assert.match(k, /Sana uygun/);
  assert.match(k, /Kime iyi gelir/);
  assert.doesNotMatch(k, /·/, 'orta nokta yok');
  assert.match(gorunur(UE.kalipKartiHtml('relaxed', {})), /Uyluk ve kalçanı ölç/);
  assert.equal(UE.kalipKartiHtml('yok', VUCUT), '');
});

// ---------- Metin yapıştırma ----------
const TRENDYOL = 'Beden Göğüs (cm) Boy (cm)\nS 50 70\nM 53 72\nL 56 74\nXL 59 76';
const JEAN = 'Beden Bel Paça Ön ağ İç bacak\n30 55 17 25 84\n32 57 18,5 25,5 84\n34 59 19 26 84';
test('metin yapıştır: tablo okunur, en mi sorusu, en yakın beden ve satırlar', () => {
  const r = U.metinSonuc({ metin: TRENDYOL, tur: 'ust', referans: TISORT });
  assert.equal(r.durum, 'tamam');
  assert.equal(r.soru, 'gogus', 'göğüs 50–59: en mi diye bir kez sorulur');
  assert.equal(r.en, 'M');
  assert.deepEqual(metin(r), ['göğüs +1 cm (tam olur)', 'boy −2 cm (biraz kısa)']);
  const o = UE.onizlemeHtml(r);
  assert.match(o, /data-ub-soru="gogus"/);
  assert.match(gorunur(o), /Göğüs değerleri 55 civarında\. Bu en \(düz ölçü\) mü\?/);
  assert.match(o, /class="ub-en"/);
  assert.match(gorunur(UE.metinSonucHtml(r)), /^Sana en yakın beden M/);
  // Cevap "Hayır, çevre": soru kapanır, değerler çevre sayılır (hepsi dar)
  const c = U.metinSonuc({ metin: TRENDYOL, tur: 'ust', referans: TISORT, yarimDuzelt: { gogus: false } });
  assert.equal(c.soru, null);
  assert.equal(c.en, 'XL');
  assert.match(c.satirlar[0].etiket, /dar$/);
  // Pantolon: paçadan kalıp
  const j = U.metinSonuc({ metin: JEAN, tur: 'jean', vucut: VUCUT });
  assert.equal(j.en, '32');
  assert.equal(j.kalip, 'regular', 'yarım paça 18,5 cm (Regular 18–20)');
  assert.match(UE.metinSonucHtml(j), /data-ub-kalip="regular"/);
});

test('metin yapıştır uç durumları: boş, tablo yok, aşırı değer, uzun metin, ortak ölçü yok', () => {
  assert.equal(U.metinSonuc({ metin: '' }).durum, 'bos');
  assert.equal(U.metinSonuc({ metin: '   \n  ' }).durum, 'bos');
  assert.match(UE.metinSonucHtml(U.metinSonuc({ metin: '' })), /Tabloyu yapıştırınca/);
  const yok = U.metinSonuc({ metin: 'Ürün açıklaması: %100 pamuk. Kargo bedava.', referans: TISORT });
  assert.equal(yok.durum, 'tabloYok');
  assert.match(UE.onizlemeHtml(yok), /ölçü tablosu bulamadım/);
  const asiri = U.metinSonuc({ metin: 'Beden Göğüs Boy\nS 96 70\nM 9999 72\nL 0 74\nXL 108 76', referans: TISORT });
  assert.ok(asiri.uyarilar.includes('asiri'));
  assert.deepEqual(asiri.tablo.bedenler.map((b) => b.beden), ['S', 'XL']);
  assert.match(UE.onizlemeHtml(asiri), /data-ub-uyari="asiri"/);
  const uzun = U.metinSonuc({ metin: TRENDYOL + '\n' + 'a'.repeat(U.METIN_SINIR), referans: TISORT });
  assert.ok(uzun.uyarilar.includes('kesildi'));
  assert.equal(uzun.en, 'M');
  // Tabloda yalnız bel var, kıyafet tişört (göğüs, boy): ortak ölçü yok
  const ortak = U.metinSonuc({ metin: 'Beden Kalça\nS 96\nM 100\nL 104', tur: 'ust', referans: TISORT });
  assert.equal(ortak.durum, 'ortakYok');
  assert.match(UE.metinSonucHtml(ortak), /örtüşmüyor/);
  // Yalnız harf ve sıfırlar
  assert.equal(U.metinSonuc({ metin: 'S abc\nM def', referans: TISORT }).durum, 'tabloYok');
});

// ---------- Referans kıyafetlerim ----------
test('referans ekle: ad + 4 sayı, genişlikler çevre saklanır; hatalar alan alan', () => {
  const s = {};
  const r = U.referansEkle(s, { ad: '  Lacivert tişört ', tur: 'ust', degerler: { gogus: '52,5', boy: '74', omuz: '', kol: '22' } }, 'r1');
  assert.equal(r.tamam, true);
  assert.deepEqual(s.beden.referans, [{ id: 'r1', ad: 'Lacivert tişört', tur: 'ust', olcu: { gogus: 105, boy: 74, kol: 22 } }]);
  assert.equal(U.referansOzet(s.beden.referans[0]), 'Göğüs eni 52,5 cm, boy 74 cm, kol boyu 22 cm');
  const p = U.referansEkle(s, { ad: 'Jean', tur: 'pantolon', degerler: { bel: '57', icBacak: '84', uyluk: '35', paca: '19' } }, 'r2');
  assert.equal(p.tamam, true);
  assert.deepEqual(U.referanslar(s, 'pantolon')[0].olcu, { bel: 114, icBacak: 84, uyluk: 70, paca: 19 });
  assert.equal(U.referanslar(s).length, 2);
  // Hatalar: ad boş, şart ölçü eksik, harf, sıfır, aralık dışı
  const h = U.referansEkle(s, { ad: ' ', tur: 'ust', degerler: { gogus: 'abc', boy: '', omuz: '0', kol: '500' } });
  assert.equal(h.tamam, false);
  assert.deepEqual(Object.keys(h.hatalar).sort(), ['ad', 'boy', 'gogus', 'kol', 'omuz']);
  assert.equal(h.hatalar.gogus, U.HATA_METNI.harf);
  assert.equal(h.hatalar.omuz, U.HATA_METNI.sifir);
  assert.equal(h.hatalar.boy, 'Bu ölçü şart');
  assert.match(h.hatalar.kol, /10–95 cm arasında/);
  assert.equal(U.referanslar(s).length, 2, 'hatalı kayıt eklenmez');
  assert.equal(U.referansEkle(s, { ad: 'x', tur: 'etek', degerler: {} }).tamam, false);
  U.referansSil(s, 'r1');
  assert.deepEqual(U.referanslar(s).map((x) => x.id), ['r2']);
});

test('referans saklama: bozuk kayıtlar atılır, en çok 20 kıyafet, ad 40 karakter', () => {
  const liste = [
    { id: 'a', ad: 'İyi', tur: 'ust', olcu: { gogus: 105, boy: 74 } },
    { id: 'b', ad: 'Şartsız', tur: 'ust', olcu: { boy: 74 } },
    { id: 'c', ad: '', tur: 'ust', olcu: { gogus: 105, boy: 74 } },
    { id: 'd', ad: 'Tür yok', tur: 'etek', olcu: { gogus: 105, boy: 74 } },
    { id: 'e', ad: 'Aşırı', tur: 'ust', olcu: { gogus: 9999, boy: 74 } },
    { ad: 'Kimliksiz', tur: 'ust', olcu: { gogus: 105, boy: 74 } },
    { id: 'f', ad: 'Metin sayı', tur: 'ust', olcu: { gogus: '105', boy: 74 } },
    null, 'x', 42,
    { id: 'g', ad: 'U'.repeat(60), tur: 'ust', olcu: { gogus: 105, boy: 74, omuz: 0 } },
  ];
  const n = U.referansNormalize(liste);
  assert.deepEqual(n.map((x) => x.id), ['a', 'g']);
  assert.equal(n[1].ad.length, U.AD_SINIR);
  assert.deepEqual(n[1].olcu, { gogus: 105, boy: 74 }, 'sıfır omuz atılır');
  assert.deepEqual(U.referansNormalize('bozuk'), []);
  const s = { beden: { referans: Array.from({ length: 25 }, (_, i) => ({ id: `k${i}`, ad: `K${i}`, tur: 'ust', olcu: { gogus: 100, boy: 70 } })) } };
  assert.equal(U.referanslar(s).length, U.REF_SINIR);
  const fazla = U.referansEkle(s, { ad: 'Yeni', tur: 'ust', degerler: { gogus: '50', boy: '70' } });
  assert.equal(fazla.tamam, false);
  assert.match(fazla.hata, /En çok 20/);
});

// ---------- Ekranlar ----------
function kur(profil = BEDEN_YAPAY_KISI, olcu = BEDEN_YAPAY, referans) {
  store.sifirla();
  store.guncelle((s) => {
    Object.assign(s.profil, { kurulum: true, ...profil });
    s.olcum = olcu ? [{ t: anahtar(), ...olcu }] : [];
    if (referans) s.beden = { referans };
  });
  return store.get();
}

test('Bedenim: ürüne bak girişi her türde tek; Giysi ölçülerim altında Referans kıyafetlerim', () => {
  let s = kur();
  for (const tur of ['ust', 'gomlek', 'jean', 'pantolon']) assert.equal(M.bedenimHtml(s, { tur }).split('data-bd-urun').length - 1, 1, `${tur}: tek giriş`);
  const h = E.giyimOlculeriHtml(s);
  assert.ok(h.indexOf('Giysi ölçülerim') < h.indexOf('Referans kıyafetlerim'), 'liste Giysi ölçülerim altında');
  assert.match(gorunur(h), /Sevdiğin kıyafeti ölç/);
  assert.match(h, /data-ref-ekle/);
  s = kur(BEDEN_YAPAY_KISI, BEDEN_YAPAY, [TISORT]);
  const d = gorunur(E.referansBolumu(s));
  assert.match(d, /Lacivert tişört Üst: Göğüs eni 52,5 cm, boy 74 cm/);
  assert.match(E.referansBolumu(s), /data-ref-sil="r1"/);
});

test('"Bu ürüne bak" sayfası: iki yol (Ölçü yaz, Tablo yapıştır), ekran görüntüsü sekmesi yok', () => {
  const s = kur(BEDEN_YAPAY_KISI, BEDEN_YAPAY, [TISORT]);
  const d = { sekme: 'iki', grup: 'ust', a: '', b: '', paca: '', enMi: null, metin: '', yarim: {}, ref: null };
  const h = UE.urunOlcuHtml(s, d);
  assert.deepEqual([...h.matchAll(/data-ub-sekme="(\w+)"/g)].map((m) => m[1]), ['iki', 'metin']);
  assert.doesNotMatch(h, /Ekran görüntüsü|görüntü|yakında/i);
  assert.match(gorunur(h), /Ölçü yaz Tablo yapıştır/);
  assert.match(h, /<label for="ub-gogus">Göğüs<\/label>/);
  assert.match(h, /<label for="ub-boy">Boy<\/label>/);
  assert.match(gorunur(h), /Düz serili en Tam tur çevre/);
  assert.match(h, /data-ub-ref="r1" aria-pressed="true"/, 'ilk kıyafet seçili');
  assert.doesNotMatch(h, /data-ub-paca/, 'üstte paça yok');
  const p = UE.urunOlcuHtml(s, { ...d, grup: 'pantolon' });
  assert.match(p, /<label for="ub-bel">Bel<\/label>/);
  assert.match(p, /<label for="ub-icBacak">İç bacak<\/label>/);
  assert.match(p, /data-ub-paca/);
  assert.match(p, /data-ub-ref="vucut" aria-pressed="true"/, 'pantolon kıyafeti yok: vücut ölçülerim');
  const m = UE.urunOlcuHtml(s, { ...d, sekme: 'metin' });
  assert.match(m, /<textarea[^>]*data-ub-metin/);
  // Sonuç bağlamı: beden asistanının kalıp ve kumaş tercihi
  const baglam = () => ({ vucut: E.olculer(s).olcu, kalip: 'normal', esnek: false });
  assert.deepEqual(metin(UE.ubSonuc(s, { ...d, a: '53', b: '72' }, baglam)), ['göğüs +1 cm (tam olur)', 'boy −2 cm (biraz kısa)']);
  assert.equal(UE.ubSonuc(s, { ...d, a: '60', b: '72', ref: 'vucut' }, baglam).ref.olcu.gogus, BEDEN_YAPAY.gogus + BOLLUK_UST.normal);
});

test('kıyafet ekleme formu: 4 sayı + ad, şart olmayanlar "isteğe bağlı"', () => {
  for (const [g, adlar] of [['ust', ['Göğüs eni', 'Boy', 'Omuz', 'Kol boyu']], ['pantolon', ['Bel eni', 'İç bacak', 'Uyluk eni', 'Paça eni']]]) {
    const h = UE.referansEkleHtml(g);
    assert.equal(h.split('data-ref-alan=').length - 1, 4, g);
    assert.match(h, /data-ref-ad/);
    for (const a of adlar) assert.match(h, new RegExp(`>${a}`), a);
    assert.equal(h.split('(isteğe bağlı)').length - 1, 2);
  }
});

test('hamilelikte açık kalır; kilo ya da "küçülünce" dili yok', () => {
  const s = kur({ ...HAMILE_PROFIL, kayitModu: true }, BEDEN_YAPAY, [TISORT]);
  const d = { sekme: 'iki', grup: 'ust', a: '53', b: '72', paca: '', enMi: null, metin: TRENDYOL, yarim: {}, ref: null };
  const baglam = () => ({ vucut: E.olculer(s).olcu, kalip: 'normal', esnek: false });
  const parcalar = [
    E.asistanHtml(s, 'ust'), UE.urunBakHtml(s, d), UE.urunOlcuHtml(s, d), UE.ikiSonucHtml(UE.ubSonuc(s, d, baglam)),
    UE.onizlemeHtml(UE.ubSonuc(s, { ...d, sekme: 'metin' }, baglam)), UE.metinSonucHtml(UE.ubSonuc(s, { ...d, sekme: 'metin' }, baglam)),
    UE.referansEkleHtml('ust'), UE.kalipKartiHtml('regular', VUCUT), E.referansBolumu(s),
  ].map(gorunur).join(' ');
  const ub = [UE.urunBakHtml(s, d), UE.urunOlcuHtml(s, d), UE.ikiSonucHtml(UE.ubSonuc(s, d, baglam)), UE.metinSonucHtml(UE.ubSonuc(s, { ...d, sekme: 'metin' }, baglam)), UE.referansEkleHtml('ust'), UE.kalipKartiHtml('regular', VUCUT), E.referansBolumu(s)].map(gorunur).join(' ');
  assert.doesNotMatch(ub, /kilo|küçül|hedef|zayıf/i);
});

// ---------- "Sana uyar mı?" (24 Aralık) ----------
test('ürünün ölçüsü: hüküm, kalan boşluk, bedenlerin tek tek sonucu ve okunamayan tabloda ne eksik', () => {
  assert.deepEqual([-6, -3, 1, 3, 6].map((d) => { const u = U.uyum({ gogus: d }, 'ust'); return [u.hukum, u.soz, u.cevap]; }), [['dar', 'Dar', 'Hayır'], ['dar', 'Biraz dar', 'Biraz dar'], ['tam', 'Tam', 'Evet'], ['bol', 'Biraz bol', 'Biraz bol'], ['bol', 'Bol', 'Hayır']]);
  assert.equal(U.uyum({ boy: 2 }, 'ust'), null);
  const pay = U.payListesi({ gogus: 116, boy: 72 }, { gogus: 104 }, 'ust');
  assert.deepEqual(pay, [{ olcu: 'gogus', yer: 'göğüste', cm: 12 }]);
  assert.equal(U.paySozu(pay[0]), 'göğüste 12 cm boşluk');
  assert.equal(U.paySozu({ yer: 'belde', cm: -2.5 }), 'belde 2,5 cm eksik');
  const r = U.metinSonuc({ metin: TRENDYOL, tur: 'ust', vucut: VUCUT });
  const k = U.bedenKartlari(r, VUCUT);
  assert.deepEqual(k.map((x) => x.beden), ['S', 'M', 'L', 'XL'], 'tablodaki sıra');
  // En yakın bedenin sözü listedeki gerçek komşuyu söyler; komşu yoksa öneri vermez, tamsa null
  const kart = (beden, hukum, soz, fark, en = false) => ({ beden, hukum, soz, fark, en });
  assert.equal(U.enYakinSozu([kart('L', 'dar', 'Dar', -8), kart('XL', 'dar', 'Biraz dar', -2, true), kart('XXL', 'bol', 'Biraz bol', 4)]), 'Biraz dar durur, bol seversen XXL');
  assert.equal(U.enYakinSozu([kart('L', 'dar', 'Dar', -8), kart('XL', 'dar', 'Dar', -5, true)]), 'Dar durur');
  assert.equal(U.enYakinSozu([kart('S', 'dar', 'Dar', -5), kart('M', 'bol', 'Biraz bol', 3, true)]), 'Biraz bol durur, dar seversen S');
  assert.equal(U.enYakinSozu([kart('M', 'tam', 'Tam', 0, true)]), null);
  assert.equal(k.filter((x) => x.en).length, 1);
  assert.ok(k.every((x, i) => !i || x.pay[0].cm > k[i - 1].pay[0].cm), 'beden büyüdükçe boşluk artar');
  const h = gorunur(UE.metinSonucHtml(r, { vucut: VUCUT }));
  assert.doesNotMatch(h, /%/);
  assert.match(U.tabloEksigi('Beden Göğüs Boy\nS M L'), /sayıları da kopyala/);
  assert.match(U.tabloEksigi('S 50 70\nM 53 72'), /başlık satırı eksik/);
  assert.match(U.tabloEksigi('Göğüs 50 53 56'), /beden adları eksik/);
  const c = UE.urunCizimi('pantolon', 'icBacak');
  assert.deepEqual([...c.matchAll(/data-uo-cizgi="(\w+)"/g)].map((x) => x[1]), ['bel', 'icBacak', 'paca']);
  assert.match(c, /uo-cizgi act" data-uo-cizgi="icBacak"/);
});
