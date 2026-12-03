// Z6-F4 saf çekirdek: ölçü tablosu ayrıştırıcı (12 örnek metin) ve referans kıyafet eşleştirmesi.
// Örnek metinler mağaza biçimlerini taklit eden uydurma tablolardır; ölçüler kimsenin gerçek ölçüsü değildir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tabloAyristir, bedenEtiketi, deger, baslikOlcu } from '../js/bedenAyristir.js';
import * as E from '../js/bedenEslestir.js';

const tablo = (t) => Object.fromEntries(t.bedenler.map((b) => [b.beden, b.olcu]));
const uyari = (t, tur) => t.uyarilar.some((u) => u.tur === tur);

const ORNEK = {
  // 1. Trendyol ürün sayfası: başlık satırı, tişört düz ölçüleri (yarım genişlik, sorulur)
  trendyol: 'Beden Göğüs (cm) Boy (cm)\nS 50 70\nM 53 72\nL 56 74\nXL 59 76',
  // 2. Zara: ters tablo, sekmeli
  zara: 'BEDEN\tS\tM\tL\tXL\nGöğüs çevresi\t92\t100\t108\t116\nBel\t76\t84\t92\t100',
  // 3. LCW: aralıklar, | ayraçlı
  lcw: 'Beden | Göğüs | Bel | Kalça\nM | 96-100 | 84-88 | 98-102\nL | 100 - 104 | 88-92 | 102-106\nXL | 104–110 | 92–98 | 106–112',
  // 4. İnç tablosu (yurt dışı site)
  inc: 'Size Chest (in) Length (in)\nM 40 28\nL 42 29\nXL 44 30',
  // 5. Jean ürün ölçüleri: bel düz, paça, ön ağ, iç bacak, virgüllü ondalık
  jean: 'Beden Bel Paça Ön ağ İç bacak\n30 40 17 25 81\n32 42 17,5 25,5 81\n34 44 18 26 81',
  // 6. BEDEN2 §5 örneği: başlıksız, tek satırda eğik çizgiyle
  basliksiz: 'S 52 70 / M 55 72 / L 58 74',
  // 7. OCR bozuk karakter: "Bedcn", "G0ğüs", "5O"
  ocr: 'Bedcn G0ğüs Boy\nS 5O 7O\nM 53 72\nL 56 74',
  // 8. OCR sütun sütun okumuş (her satır tek öğe)
  blok: 'Beden\nS\nM\nL\nGöğüs\n96\n100\n104\nBoy\n70\n72\n74',
  // 9. Kayık sütun: M satırında bir hücre eksik
  kayik: 'Beden Göğüs Bel Boy\nS 96 84 70\nM 100 72\nL 104 92 74',
  // 10. 2XL/3XL ve "cm" ekli hücreler
  buyuk: 'Beden Göğüs\nXXL 118cm\n3XL 126 cm\n4XL 134',
  // 11. İngilizce pantolon tablosu: uyluk ve paça çevre olarak
  ingilizce: 'Size\tWaist\tThigh\tLeg opening\tInseam\n30\t78\t56\t36\t81\n32\t83\t59\t37\t81',
  // 12. Tablo olmayan ürün açıklaması
  aciklama: 'Ürün açıklaması: %100 pamuk. Model 1,85 m boyunda ve M beden giyiyor. Kargo bedava.',
};

test('1. Trendyol: başlık satırı, göğüs 50–59 → yarım genişlik, bir kez sorulur', () => {
  const t = tabloAyristir(ORNEK.trendyol);
  assert.equal(t.yon, 'satir');
  assert.deepEqual(tablo(t).M, { gogus: [53, 53], boy: [72, 72] });
  assert.equal(t.sutunlar.find((c) => c.olcu === 'gogus').yarim, true);
  assert.ok(uyari(t, 'en_mi_sor'));
  assert.equal(t.bedenler.length, 4);
});

test('2. Zara: ters tablo, "göğüs çevresi" çevre olarak kalır', () => {
  const t = tabloAyristir(ORNEK.zara);
  assert.equal(t.yon, 'sutun');
  assert.deepEqual(Object.keys(tablo(t)), ['S', 'M', 'L', 'XL']);
  assert.deepEqual(tablo(t).L, { gogus: [108, 108], bel: [92, 92] });
  assert.equal(t.sutunlar[0].yarim, false);
  assert.equal(t.uyarilar.length, 0);
});

test('3. LCW: aralıklar (tire, boşluklu tire, uzun tire)', () => {
  const t = tabloAyristir(ORNEK.lcw);
  assert.deepEqual(tablo(t).M, { gogus: [96, 100], bel: [84, 88], kalca: [98, 102] });
  assert.deepEqual(tablo(t).L.gogus, [100, 104]);
  assert.deepEqual(tablo(t).XL.bel, [92, 98]);
});

test('4. İnç tablosu cm\'ye çevrilir', () => {
  const t = tabloAyristir(ORNEK.inc);
  assert.equal(t.birim, 'in');
  assert.deepEqual(tablo(t).M, { gogus: [101.6, 101.6], boy: [71.1, 71.1] });
  assert.equal(t.sutunlar.find((c) => c.olcu === 'gogus').yarim, false, '101 cm çevre');
});

test('5. Jean ürün ölçüleri: bel düz, paça, ön ağ, iç bacak, virgüllü ondalık', () => {
  const t = tabloAyristir(ORNEK.jean);
  assert.deepEqual(t.sutunlar.map((c) => c.olcu), ['bel', 'paca', 'onAg', 'icBacak']);
  assert.deepEqual(tablo(t)['32'], { bel: [42, 42], paca: [17.5, 17.5], onAg: [25.5, 25.5], icBacak: [81, 81] });
  assert.equal(t.sutunlar[0].yarim, true);
  assert.equal(t.sutunlar[1].yarim, true, 'paça düz genişlik');
});

test('6. Başlıksız "S 52 70 / M 55 72": tür üst → göğüs ve boy, yarım', () => {
  const t = tabloAyristir(ORNEK.basliksiz, { tur: 'ust' });
  assert.equal(t.yon, 'basliksiz');
  assert.ok(uyari(t, 'baslik_yok'));
  assert.deepEqual(tablo(t).M, { gogus: [55, 55], boy: [72, 72] });
  assert.ok(uyari(t, 'en_mi_sor'));
  const p = tabloAyristir('30 40 81 / 32 42 81', { tur: 'pantolon' });
  assert.deepEqual(tablo(p)['32'], { bel: [42, 42], icBacak: [81, 81] });
});

test('7. OCR bozuk karakterler: "Bedcn", "G0ğüs", "5O", "7O"', () => {
  const t = tabloAyristir(ORNEK.ocr);
  assert.deepEqual(tablo(t).S, { gogus: [50, 50], boy: [70, 70] });
  assert.equal(t.bedenler.length, 3);
  assert.equal(baslikOlcu('G0ğüs'), 'gogus');
  assert.deepEqual(deger('1O4'), [104, 104]);
  assert.deepEqual(deger('9l'), [91, 91]);
});

test('8. OCR sütun sütun (her satırda tek öğe)', () => {
  const t = tabloAyristir(ORNEK.blok);
  assert.equal(t.yon, 'blok');
  assert.deepEqual(tablo(t).L, { gogus: [104, 104], boy: [74, 74] });
  const k = tabloAyristir('Beden\nS\nM\nL\nGöğüs\n96\n100\nBoy\n70\n72\n74');
  assert.ok(uyari(k, 'kayik_sutun'));
  assert.equal(k.bedenler.length, 2, 'eksik sütunda en kısa uzunluk');
});

test('9. Kayık sütun: eksik hücreli satır işaretlenir, önizlemede düzeltilir', () => {
  const t = tabloAyristir(ORNEK.kayik);
  assert.ok(t.uyarilar.some((u) => u.tur === 'eksik_hucre' && u.beden === 'M'));
  const m = t.bedenler.find((b) => b.beden === 'M');
  assert.equal(m.eksik, true);
  assert.deepEqual(m.olcu.gogus, [100, 100]);
  assert.deepEqual(tablo(t).L, { gogus: [104, 104], bel: [92, 92], boy: [74, 74] });
  assert.equal(t.bedenler.find((b) => b.beden === 'L').eksik, undefined);
});

test('10. 2XL/3XL/4XL etiketleri ve "cm" ekli hücreler', () => {
  const t = tabloAyristir(ORNEK.buyuk);
  assert.deepEqual(Object.keys(tablo(t)), ['XXL', '3XL', '4XL']);
  assert.deepEqual(tablo(t)['3XL'].gogus, [126, 126]);
  assert.equal(bedenEtiketi('2x'), '2XL');
  assert.equal(bedenEtiketi('W32/L34'), 'W32/L34');
  assert.equal(bedenEtiketi('w30'), 'W30');
  assert.equal(bedenEtiketi('Bel'), null);
});

test('11. İngilizce pantolon: uyluk ve paça çevre olarak tanınır', () => {
  const t = tabloAyristir(ORNEK.ingilizce);
  assert.deepEqual(t.sutunlar.map((c) => [c.olcu, c.yarim]), [['bel', false], ['uyluk', false], ['paca', false], ['icBacak', false]]);
  const satir = E.satirDegerleri(t, t.bedenler[0]);
  assert.deepEqual(satir, { bel: 78, uyluk: 56, paca: 18, icBacak: 81 }, 'paça çevresi 36 → yarım 18');
});

test('12. Tablo olmayan metin: boş sonuç, hata yok', () => {
  const t = tabloAyristir(ORNEK.aciklama);
  assert.deepEqual(t.bedenler, []);
  assert.ok(uyari(t, 'tablo_yok'));
  assert.ok(uyari(tabloAyristir(''), 'tablo_yok'));
  assert.ok(uyari(tabloAyristir(null), 'tablo_yok'));
});

// ---- eşleştirme
test('eşleştirme (üst): favori tişörtle en yakın beden ve F4 metni', () => {
  const t = tabloAyristir(ORNEK.trendyol);
  const ref = { gogus: 52.5 * 2, boy: 74 };                     // koltuk altı 52,5 cm × 2
  const r = E.referansEslestir(t, ref, { tur: 'ust' });
  assert.equal(r.en, 'M');
  assert.equal(r.metin, 'göğüs +1 cm (tam olur), boy −2 cm (biraz kısa)');
  assert.deepEqual(r.sonuc.map((x) => [x.beden, x.uzaklik]), [['M', 1.33], ['S', 4.67], ['L', 4.67], ['XL', 9.33]]);
  assert.equal(r.kalip, null);
});

test('eşleştirme (pantolon): bel 2, uyluk 2, paça 1, iç bacak 1, ön ağ 1; paçadan kalıp', () => {
  const t = tabloAyristir(ORNEK.jean);
  const ref = { bel: 42 * 2, uyluk: 30 * 2, paca: 17.5, icBacak: 81, onAg: 25.5 };
  const r = E.referansEslestir(t, ref, { tur: 'jean' });
  assert.equal(r.en, '32');
  assert.equal(r.sonuc[0].uzaklik, 0);
  assert.deepEqual(r.sonuc[0].farklar, { bel: 0, paca: 0, icBacak: 0, onAg: 0 }, 'uyluk tabloda yok, atlanır');
  assert.equal(r.kalip, 'athletic', 'yarım paça 17,5 cm');
  assert.match(r.metin, /^bel 0 cm \(tam olur\)/);
});

test('esnek kumaş ±1 cm toleransı uzaklığı azaltır, sıralamayı bozmaz', () => {
  const t = tabloAyristir(ORNEK.zara);
  const ref = { gogus: 101 };
  const sert = E.referansEslestir(t, ref, { tur: 'ust' });
  const esnek = E.referansEslestir(t, ref, { tur: 'ust', esnek: true });
  assert.equal(sert.en, 'M');
  assert.equal(esnek.en, 'M');
  assert.equal(sert.sonuc[0].uzaklik, 1);
  assert.equal(esnek.sonuc[0].uzaklik, 0);
});

test('fark etiketleri: genişlikte bol/dar, uzunlukta uzun/kısa; 1,5 ve 4 cm sınırları', () => {
  assert.equal(E.farkEtiketi('gogus', 1.5), 'tam olur');
  assert.equal(E.farkEtiketi('gogus', 1.6), 'biraz bol');
  assert.equal(E.farkEtiketi('gogus', 4.1), 'bol');
  assert.equal(E.farkEtiketi('bel', -3), 'biraz dar');
  assert.equal(E.farkEtiketi('icBacak', -5), 'kısa');
  assert.equal(E.farkEtiketi('boy', 2), 'biraz uzun');
  assert.equal(E.farkMetni({ boy: -2.5, gogus: 0.5 }), 'göğüs +0,5 cm (tam olur), boy −2,5 cm (biraz kısa)');
});

test('hızlı 2 sayı: 70\'ten küçük göğüs "en" varsayılır ve sorulur', () => {
  assert.deepEqual(E.ikiSayi('ust', 52, 72), { urun: { gogus: 104, boy: 72 }, enVarsayildi: true, sor: true });
  assert.deepEqual(E.ikiSayi('ust', 104, 72), { urun: { gogus: 104, boy: 72 }, enVarsayildi: false, sor: false });
  assert.deepEqual(E.ikiSayi('ust', 52, 72, { enMi: false }).urun, { gogus: 52, boy: 72 });
  assert.deepEqual(E.ikiSayi('pantolon', 42, 81).urun, { bel: 84, icBacak: 81 });
  const k = E.karsilastir(E.ikiSayi('ust', 53, 72).urun, { gogus: 105, boy: 74 });
  assert.deepEqual(k.farklar, { gogus: 1, boy: -2 });
});

test('referans yoksa vücut + bolluk payı (BEDEN2 §4, F7 kalıbı)', () => {
  assert.deepEqual(E.vucuttanReferans({ gogus: 100 }, 'ust', 'normal'), { gogus: 110, kaynak: 'vucut' });
  assert.deepEqual(E.vucuttanReferans({ gogus: 100 }, 'ust', 'dar').gogus, 105);
  const p = E.vucuttanReferans({ pantolonBel: 96, uyluk: 62, icBacak: 80 }, 'jean', 'normal');
  assert.deepEqual(p, { kaynak: 'vucut', kalip: 'regular', bel: 99, uyluk: 69, icBacak: 80, paca: 19 });
  assert.equal(E.vucuttanReferans({ pantolonBel: 96, uyluk: 62 }, 'jean', 'athletic').uyluk, 72);
  assert.equal(E.vucuttanReferans({}, 'ust'), null);
});
