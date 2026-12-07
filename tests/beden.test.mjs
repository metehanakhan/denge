// Beden asistanı: öneri motoru ve tablolar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TABLOLAR, KONTROL_TARIHI_7A } from '../js/beden-tablolari.js';
import * as B from '../js/beden.js';

const tablo = (id) => TABLOLAR.find((t) => t.id === id);
const KISI = { gogus: 125, bel: 120, kalca: 119, boyun: 44, pantolonBel: 112, icBacak: 82 };

test('KAYNAK_TABLOLAR örneği: göğüs 125 cm → Zara yok, H&M 2XL, Nike XXL, LCW 3XL', () => {
  const z = B.bedenOner(tablo('zara-e-ust'), KISI);
  assert.equal(z.durum, 'yok');
  assert.equal(z.yon, 'buyuk');
  assert.match(z.aciklama, /en büyük beden XXL \(109–114 cm\)/);
  assert.equal(B.bedenOner(tablo('hm-e-ust'), KISI).beden, '2XL');
  assert.equal(B.bedenOner(tablo('nike-e-ust'), KISI).beden, 'XXL');
  assert.equal(B.bedenOner(tablo('lcw-e-ust'), KISI).beden, '3XL');
  assert.equal(B.bedenOner(tablo('mango-e-ust'), KISI).durum, 'yok', 'Mango XXL ~117: sığmıyor');
  const hm = B.bedenOner(tablo('hm-e-ust'), KISI);
  assert.equal(hm.aciklama, 'Göğsün 125 cm, 2XL aralığında: 119–131 cm');
  assert.ok(hm.notlar.some((n) => /bel/.test(n)), 'bel daha büyük bedeni gösterince not');
});

test('bir alt bedene kalan: H&M XL\'e göğüs 6 cm, bel 15 cm', () => {
  const t = tablo('hm-e-ust');
  const r = B.bedenOner(t, KISI);
  assert.deepEqual(B.birAltBeden(t, KISI, r.i), { beden: 'XL', kalan: [{ m: 'gogus', cm: 6 }, { m: 'bel', cm: 15 }] });
  assert.equal(B.birAltBeden(t, KISI, 0), null, 'en küçük bedenin altı yok');
});

test('sınır değerleri ve "arada": rahat → büyük, dar → küçük', () => {
  const t = tablo('hm-e-ust'); // XL 107–119, 2XL 119–131
  const s119 = B.bedenOner(t, { gogus: 119 });
  assert.equal(s119.durum, 'arada');
  assert.deepEqual(s119.arada, { kucuk: 'XL', buyuk: '2XL' });
  assert.equal(s119.beden, '2XL', 'normal kalıpta sıkmasın diye büyük');
  assert.equal(B.bedenOner(t, { gogus: 119 }, { kalip: 'dar' }).beden, 'XL');
  assert.equal(B.bedenOner(t, { gogus: 118.2 }).durum, 'arada', '±1 cm sınır payı');
  assert.equal(B.bedenOner(t, { gogus: 117 }).beden, 'XL');
  assert.equal(B.bedenOner(t, { gogus: 117 }).durum, 'tamam');
  // Rahat kalıp: aralığın üst %30'unda bir üst beden
  assert.equal(B.bedenOner(t, { gogus: 129 }).beden, '2XL');
  assert.equal(B.bedenOner(t, { gogus: 129 }, { kalip: 'rahat' }).beden, '3XL');
  assert.equal(B.bedenOner(t, { gogus: 122 }, { kalip: 'rahat' }).beden, '2XL', 'alt yarıda kaymaz');
  // Kenarlar: en küçüğün altı / en büyüğün üstü
  assert.equal(B.bedenOner(t, { gogus: 60 }).durum, 'yok');
  assert.equal(B.bedenOner(t, { gogus: 60 }).yon, 'kucuk');
  assert.equal(B.bedenOner(t, { gogus: 155.5 }).beden, '4XL', '1 cm pay içinde');
  assert.equal(B.bedenOner(t, { gogus: 157 }).durum, 'yok');
});

test('nominal (tek değerli) tablo: komşu orta noktalar sınır olur', () => {
  const t = tablo('lcw-e-ust'); // 2XL 118, 3XL 126, 4XL 134
  const a = B.araliklar(t, 'gogus');
  assert.deepEqual(a[6], [122, 130], '3XL');
  assert.deepEqual(a[7], [130, 138], '4XL: son beden simetrik genişler');
  assert.deepEqual(a[0], [90, 94], 'XS: ilk beden simetrik');
  assert.equal(B.bedenOner(t, { gogus: 121 }).durum, 'arada');
});

test('inç → cm: verideki cm değerleri inç × 2,54 ile tutarlı', () => {
  let n = 0;
  for (const t of TABLOLAR) for (const b of [...t.bedenler, ...(t.boylar || [])]) {
    if (!b.inc) continue;
    for (const [m, inc] of Object.entries(typeof b.inc === 'number' ? { icBacak: b.inc } : b.inc)) {
      const cm = b[m];
      const l = Array.isArray(inc) ? inc : [inc, inc];
      if (t.id === 'mavi-e-jean' || m === 'icBacak') {
        // nominal W/L: cm ≈ inç × 2,54 (±1 cm, yuvarlanmış derleme değeri)
        assert.ok(Math.abs((cm[0] + cm[1]) / 2 - l[0] * 2.54) <= 2.6, `${t.id} ${b.ad} ${m}`);
      } else {
        assert.ok(Math.abs(cm[0] - l[0] * 2.54) < 0.06 && Math.abs(cm[1] - l[1] * 2.54) < 0.06, `${t.id} ${b.ad} ${m}: ${cm} ≠ ${l.map((x) => x * 2.54)}`);
      }
      n++;
    }
  }
  assert.ok(n >= 20, `${n} inç değeri denetlendi`);
});

test('geri bildirim sapması: dar → büyük, bol → küçük; sınırlı', () => {
  const g = [
    { marka: 'H&M', tur: 'ust', his: 'dar' }, { marka: 'H&M', tur: 'ust', his: 'dar' },
    { marka: 'H&M', tur: 'pantolon', his: 'bol' }, { marka: 'Nike', tur: 'ust', his: 'tam' },
  ];
  assert.equal(B.sapmaHesapla(g, 'H&M', 'ust'), 4);
  assert.equal(B.sapmaHesapla(g, 'H&M', 'pantolon'), -2);
  assert.equal(B.sapmaHesapla(g, 'Nike', 'ust'), 0);
  assert.equal(B.sapmaHesapla(Array(10).fill({ marka: 'X', tur: 'ust', his: 'dar' }), 'X', 'ust'), B.SAPMA_SINIR);
  const t = tablo('hm-e-ust');
  assert.equal(B.bedenOner(t, { gogus: 116 }).beden, 'XL');
  assert.equal(B.bedenOner(t, { gogus: 116 }, { sapma: 4 }).beden, '2XL', '2 kez "dar geldi" → bir üst beden');
});

test('giysi türleri: gömlekte yaka, pantolonda yalnız pantolon beli (yoksa ölçüm çağrısı), Nike altta kalçaya göre', () => {
  const asos = tablo('asos-e-gomlek');
  assert.equal(B.bedenOner(asos, { boyun: 41, gogus: 98 }).beden, 'M');
  assert.equal(B.bedenOner(asos, { boyun: 44, gogus: 98 }).beden, 'XL', 'yaka büyükse büyük beden');
  const lcw = tablo('lcw-e-pantolon');
  assert.deepEqual(B.bedenOner(lcw, { bel: 99, kalca: 112 }), { durum: 'olcuYok', eksik: ['pantolonBel'] }, 'doğal bel pantolon belinin yerine geçmez');
  assert.equal(B.bedenOner(lcw, { pantolonBel: 99, kalca: 112 }).beden, 'XL (54)');
  const nike = tablo('nike-e-pantolon');
  assert.equal(B.bedenOner(nike, { pantolonBel: 112, kalca: 115 }).beden, 'XL', 'Nike: kalçaya göre');
  assert.equal(B.bedenOner(tablo('mavi-e-jean'), KISI).uzunluk, 'L32', 'iç bacak 82 → L32');
  assert.equal(B.bedenOner(tablo('hm-e-ust'), { bel: 100 }).durum, 'olcuYok');
});

test('ölçü yaşı: 30 günden eski ölçüde güven düşer', () => {
  assert.equal(B.olcuYasi({ gogus: '2026-10-01' }, 'ust', '2026-11-30'), 60);
  assert.equal(B.olcuYasi({ bel: '2026-11-20', kalca: '2026-11-01' }, 'pantolon', '2026-11-30'), 29, 'pantolon beli yoksa bel tarihi sayılmaz, kalçanınki');
  assert.equal(B.olcuYasi({ bel: '2026-10-01' }, 'jean', '2026-11-30'), null, 'jean: yalnız bel varsa yaş yok');
  assert.equal(B.bedenOner(tablo('nike-e-ust'), KISI, { yas: 60 }).guven, 'orta');
  assert.equal(B.bedenOner(tablo('nike-e-ust'), KISI, { yas: 5 }).guven, 'yuksek');
  assert.equal(B.bedenOner(tablo('hm-e-ust'), KISI, { yas: 60 }).guven, 'dusuk', 'yaklaşık tablo + eski ölçü');
  assert.equal(B.bedenOner(tablo('hm-e-ust'), KISI, { yas: 3 }).guven, 'orta', 'yaklaşık tablo + taze ölçü');
});

test('beden geçmişi ve alternatif markalar', () => {
  const t = tablo('hm-e-ust');
  const g = B.bedenGecmisi(t, [
    { t: '2026-10-01', gogus: 133, bel: 124 }, { t: '2026-10-15', bel: 121 }, { t: '2026-11-01', gogus: 129 }, { t: '2026-11-28', gogus: 116 },
  ]);
  assert.deepEqual(g.map((x) => x.beden), ['3XL', '2XL', 'XL']);
  assert.equal(g[1].t, '2026-11-01');
  const alt = B.alternatifler(TABLOLAR, 'ust', KISI, 'e', 'Zara').map((x) => x.t.marka);
  for (const m of ['H&M', 'Nike', 'LC Waikiki']) assert.ok(alt.includes(m), m);
  assert.ok(!alt.includes('Mango'));
});

test('tablolar: bütünlük (kaynak, tarih, sıralı aralıklar, geçerli tür)', () => {
  const idler = new Set();
  for (const t of TABLOLAR) {
    assert.ok(!idler.has(t.id), `tekrar eden id ${t.id}`); idler.add(t.id);
    assert.ok(B.turBul(t.tur), `${t.id} tür`);
    assert.ok(['e', 'k'].includes(t.cins));
    assert.match(t.kaynak, t.standart ? /^(https?:\/\/|docs\/)/ : /^https?:\/\//, `${t.id} kaynak`);
    assert.match(t.tarih, /^\d{4}-\d\d-\d\d$/);
    assert.equal(typeof t.dogrulandi, 'boolean');
    assert.ok(t.bedenler.length >= 4, t.id);
    for (const m of t.birincil || B.turBul(t.tur).birincil) {
      const sut = B.tabloSutunu(t, m);
      const a = sut && B.araliklar(t, sut);
      if (!a) continue;
      a.forEach((x, i) => {
        assert.ok(x[0] <= x[1], `${t.id} ${t.bedenler[i].ad} ${sut}`);
        if (i) assert.ok(x[0] >= a[i - 1][0], `${t.id} ${sut} küçükten büyüğe değil (${t.bedenler[i].ad})`);
      });
    }
  }
  const markalar = new Set(TABLOLAR.map((t) => t.marka));
  for (const m of ['Zara', 'H&M', 'Nike', 'LC Waikiki', 'ASOS', 'Mango', 'Adidas', 'Koton', 'Mavi']) assert.ok(markalar.has(m), m);
});

// ---------- F0: motor düzeltmeleri ve kumaş (PLAN_BEDEN2 s4 §4 F0; doğruluk vektörü birebir) ----------
// Yapay test profilleri (kişinin gerçek ölçüleri değil; koordinatör kararları 4)
const GOBEK = { gogus: 110, karin: 123, kalca: 124, pantolonBel: 111, icBacak: 84, boy: 184 };
const UZUN = { ...GOBEK, boy: 190, icBacak: 88 };
const YAKIN = { gogus: 110, karin: 114, kalca: 112, pantolonBel: 104 };

test('F0 vektörü: göbek büyük → Zara yok, H&M XL, Nike XL, Adidas 2XL, Koton 3XL, LCW 2XL, Mango XXL, ASOS XXL (3XL yok), Mavi W44', () => {
  const z = B.bedenOner(tablo('zara-e-ust'), GOBEK);
  assert.equal(z.durum, 'yok');
  assert.equal(z.aciklama, "Zara'da karına uyan beden yok, en büyük XXL");
  const hm = B.bedenOner(tablo('hm-e-ust'), GOBEK, { kumas: 'esnekDegil' });
  assert.deepEqual([hm.durum, hm.beden], ['tamam', 'XL'], 'göbek değeri 117, XL 107–119 içinde');
  const nike = B.bedenOner(tablo('nike-e-ust'), GOBEK);
  assert.deepEqual([nike.durum, nike.beden], ['tamam', 'XL']);
  const ad = B.bedenOner(tablo('adidas-e-ust'), GOBEK);
  assert.deepEqual([ad.durum, ad.arada.kucuk, ad.arada.buyuk, ad.beden], ['arada', 'XL', '2XL', '2XL']);
  assert.ok(ad.notlar.includes(B.NOT.elastan), 'bilmiyorum → büyük + elastan notu');
  assert.equal(B.bedenOner(tablo('adidas-e-ust'), GOBEK, { kumas: 'esnekDegil' }).beden, '2XL', 'esnek değil → 2XL');
  assert.equal(B.bedenOner(tablo('adidas-e-ust'), GOBEK, { kumas: 'esnek' }).beden, 'XL', 'esnek → XL');
  assert.equal(B.bedenOner(tablo('koton-e-ust'), GOBEK).beden, '3XL');
  assert.equal(B.bedenOner(tablo('lcw-e-ust'), GOBEK).beden, '2XL');
  assert.equal(B.bedenOner(tablo('mango-e-ust'), GOBEK).beden, 'XXL');
  const asos = B.bedenOner(tablo('asos-e-ust'), GOBEK);
  assert.deepEqual([asos.durum, asos.beden, asos.arada.kucuk, asos.arada.buyuk, asos.arada.yok], ['arada', 'XXL', 'XXL', '3XL', 'buyuk']);
  assert.ok(asos.notlar.some((n) => /ASOS'ta 3XL yok/.test(n)));
  const mavi = B.bedenOner(tablo('mavi-e-jean'), GOBEK);
  assert.deepEqual([mavi.durum, mavi.beden, mavi.uzunluk], ['tamam', 'W44', 'L32']);
  assert.equal(mavi.aciklama, 'Pantolon belin 111 cm, W44 aralığında: 108,5–113,5 cm');
  const hmj = B.bedenOner(tablo('hm-e-jean'), GOBEK);
  assert.deepEqual([hmj.durum, hmj.arada.kucuk, hmj.arada.buyuk, hmj.beden], ['arada', 'W40', 'W42', 'W42']);
  assert.ok(hmj.notlar.includes(B.NOT.elastan));
  assert.ok(B.bedenOner(tablo('hm-e-jean'), GOBEK, { kumas: 'esnekDegil' }).notlar.includes(B.NOT.jeanAcilma));
  assert.equal(B.bedenOner(tablo('hm-e-jean'), GOBEK, { kumas: 'esnek' }).beden, 'W40');
  const kp = B.bedenOner(tablo('koton-e-pantolon'), GOBEK);
  assert.deepEqual([kp.durum, kp.beden, kp.arada.buyuk, kp.arada.yok], ['arada', '52', '54', 'buyuk']);
  assert.ok(kp.notlar.some((n) => /Koton'da 54 yok/.test(n)));
  // Göbek açıklaması (N = 123 − 110)
  assert.equal(B.bedenOner(tablo('hm-e-ust'), GOBEK).aciklama, 'Göbeğin göğsünden 13 cm geniş; karında gerilmesin diye bu beden');
});

test('F0 vektörü: aralık dışı (p.beli 113,8, W44 üst sınırı 113,5) → Mavi arada W44/W46, W46 yok', () => {
  const mavi = B.bedenOner(tablo('mavi-e-jean'), { ...GOBEK, pantolonBel: 113.8 });
  assert.equal(mavi.durum, 'arada', 'aralık dışı (113,5 < 113,8) "tamam" değil');
  assert.deepEqual([mavi.arada.kucuk, mavi.arada.buyuk], ['W44', 'W46']);
  assert.equal(mavi.beden, 'W44', "Mavi'de W46 yok: olmayan beden önerilmez");
  assert.ok(mavi.notlar.some((n) => /Mavi'de W46 yok/.test(n)));
  assert.equal(mavi.aciklama, 'Pantolon belin 113,8 cm, W44 (108,5–113,5 cm) ile W46 arasında');
});

test('F0 vektörü: göbek yakın (karın < göğüs + 8) → bütün tablolarda sonuç eski motorla aynı', () => {
  // Eski motorun (F0 öncesi) çıktısı, aynı profil
  const ESKI = {
    'zara-e-ust': 'XXL', 'hm-e-ust': 'XL', 'nike-e-ust': 'L', 'adidas-e-ust': 'XL', 'koton-e-ust': '2XL', 'lcw-e-ust': 'XL', 'mavi-e-jean': 'W42',
    'mango-e-ust': 'XL', 'tr-e-ust': 'XL (54)', 'en13402-e-ust': '112', 'asos-e-ust': 'XXL', 'hm-e-jean': 'W40', 'nike-e-pantolon': 'XL',
    'lcw-e-pantolon': '2XL (56)', 'koton-e-pantolon': '50', 'adidas-e-pantolon': 'XL', 'koton-e-gomlek': '2XL', 'asos-e-gomlek': 'XXL',
    'tr-e-takim': '56', 'zara-e-dis': 'XXL',
  };
  const karinsiz = { ...YAKIN };
  delete karinsiz.karin;
  for (const [id, beden] of Object.entries(ESKI)) {
    const r = B.bedenOner(tablo(id), YAKIN);
    assert.equal(r.beden, beden, id);
    assert.equal(r.gobek, null, `${id}: kural tetiklenmez`);
    // Göbek kuralı sonucu değiştirmez; pantolonda yalnız F0.7 bel yüksekliği notu eklenir (114 ≥ 104 + 8, ayrı kural)
    const k = B.bedenOner(tablo(id), karinsiz);
    assert.deepEqual({ ...r, notlar: r.notlar.filter((x) => x !== B.NOT.belYuksekligi) }, k, `${id}: karın sonucu değiştirmez`);
  }
});

test('F0 vektörü: bel yüksekliği notu (123 ≥ 111 + 8) ve uzun bacak (boy 190, iç bacak 88 → L34 + not)', () => {
  for (const id of ['lcw-e-pantolon', 'nike-e-pantolon', 'adidas-e-pantolon', 'mavi-e-jean', 'tr-e-kumas']) {
    assert.ok(B.bedenOner(tablo(id), GOBEK).notlar.includes(B.NOT.belYuksekligi), id);
  }
  assert.ok(!B.bedenOner(tablo('lcw-e-pantolon'), { ...GOBEK, karin: 118.9 }).notlar.includes(B.NOT.belYuksekligi), '+7,9 tetiklemez');
  assert.ok(B.bedenOner(tablo('lcw-e-pantolon'), { ...GOBEK, karin: 119 }).notlar.includes(B.NOT.belYuksekligi), '+8,0 tetikler');
  assert.ok(!B.bedenOner(tablo('hm-e-ust'), GOBEK).notlar.includes(B.NOT.belYuksekligi), 'üstte bel yüksekliği notu yok');
  assert.ok(!B.bedenOner(tablo('mavi-e-jean'), GOBEK).notlar.includes(B.NOT.uzunBacak), 'boy 184, iç bacak 84: not yok');
  const mavi = B.bedenOner(tablo('mavi-e-jean'), UZUN);
  assert.equal(mavi.uzunluk, 'L34');
  assert.ok(mavi.notlar.includes(B.NOT.uzunBacak));
  assert.ok(!B.bedenOner(tablo('mavi-e-jean'), { ...UZUN, icBacak: 85.9 }).notlar.includes(B.NOT.uzunBacak), 'iç bacak < 86');
  assert.ok(!B.bedenOner(tablo('mavi-e-jean'), { ...UZUN, boy: 184 }).notlar.includes(B.NOT.uzunBacak), 'boy < 185');
});

test('F0.1 göbek kuralı: eşik, max(göğüs, karın − 6), karın yoksa bel, dar kalıp uyarısı, yalnız üst giyim', () => {
  const t = tablo('hm-e-ust'); // L 98–107, XL 107–119
  assert.equal(B.bedenOner(t, { gogus: 100, karin: 107.9 }).gobek, null, '+7,9 tetiklemez');
  assert.deepEqual(B.bedenOner(t, { gogus: 100, karin: 108 }).gobek, { fark: 8, deger: 102 }, '+8,0 tetikler');
  assert.equal(B.bedenOner(t, { gogus: 100, karin: 108 }).beden, 'L', 'max(100, 102) = 102 → L, sonuç değişmez');
  assert.deepEqual(B.bedenOner(t, { gogus: 110, bel: 123 }).gobek, { fark: 13, deger: 117 }, 'karın yoksa bel');
  assert.ok(B.bedenOner(t, GOBEK, { kalip: 'dar' }).notlar.includes(B.NOT.gobekDar));
  assert.ok(!B.bedenOner(t, GOBEK).notlar.includes(B.NOT.gobekDar));
  assert.equal(B.bedenOner(tablo('mavi-e-jean'), GOBEK).gobek, null, 'pantolonda göbek kuralı yok');
  for (const id of ['koton-e-gomlek', 'zara-e-dis', 'tr-e-takim']) assert.ok(B.bedenOner(tablo(id), { ...GOBEK, boyun: 44 }).gobek, `${id}: üst giyim`);
});

test('F0.2 aralık dışı: pay içindeki taşma "arada", açıklamadaki aralık ölçüyle çelişmez', () => {
  const t = tablo('hm-e-ust'); // 4XL 143–155 (son), XXS 74–78 (ilk)
  const ust = B.bedenOner(t, { gogus: 155.5 });
  assert.deepEqual([ust.durum, ust.beden, ust.arada.kucuk, ust.arada.buyuk, ust.arada.yok], ['arada', '4XL', '4XL', '5XL', 'buyuk']);
  const alt = B.bedenOner(t, { gogus: 73.5 });
  assert.deepEqual([alt.durum, alt.beden, alt.arada.buyuk, alt.arada.yok], ['arada', 'XXS', 'XXS', 'kucuk']);
  assert.equal(B.bedenOner(t, { gogus: 155 }).durum, 'tamam', 'sınırın üstü değil');
  // Arada açıklaması iki bedeni ve aralıklarını birlikte yazar
  assert.equal(B.bedenOner(t, { gogus: 118.2 }).aciklama, 'Göğsün 118,2 cm, XL (107–119 cm) ile 2XL (119–131 cm) arasında');
  // "X aralığında: a–b" diyen her sonuçta ölçü a–b içinde
  let n = 0;
  for (const x of TABLOLAR) for (const g of [80, 95, 105, 113.7, 118.6, 125, 140]) {
    const r = B.bedenOner(x, { gogus: g, pantolonBel: g - 10, kalca: g, boyun: 42 });
    if (r.durum !== 'tamam' || r.gobek) continue;
    assert.ok(r.deger >= r.aralik[0] && r.deger <= r.aralik[1], `${x.id} ${g}: "${r.aciklama}"`);
    n++;
  }
  assert.ok(n > 50, `${n} sonuç denetlendi`);
  assert.equal(B.komsuAd(tablo('mavi-e-jean'), 1), 'W46');
  assert.equal(B.komsuAd(tablo('zara-e-ust'), 1), '3XL');
  assert.equal(B.komsuAd(tablo('hm-e-ust'), 1), '5XL');
  assert.equal(B.komsuAd(tablo('tr-e-ust'), 1), '4XL (60)+');
});

test('F0.3 kumaş: arada → esnek küçük, esnek değil büyük, bilmiyorum büyük + elastan notu; jean açılma notu', () => {
  const t = tablo('hm-e-ust');
  const o = { gogus: 119 };
  assert.equal(B.bedenOner(t, o, { kumas: 'esnek' }).beden, 'XL');
  assert.equal(B.bedenOner(t, o, { kumas: 'esnekDegil' }).beden, '2XL');
  const bil = B.bedenOner(t, o);
  assert.equal(bil.beden, '2XL');
  assert.ok(bil.notlar.includes(B.NOT.elastan));
  assert.ok(!B.bedenOner(t, o, { kumas: 'esnekDegil' }).notlar.includes(B.NOT.elastan));
  assert.ok(!B.bedenOner(t, { gogus: 112 }).notlar.includes(B.NOT.elastan), 'arada değilse not yok');
  const j = tablo('hm-e-jean');
  const ja = B.bedenOner(j, { pantolonBel: 110 }, { kumas: 'esnekDegil' });
  assert.equal(ja.durum, 'arada');
  assert.equal(ja.beden, ja.arada.buyuk);
  assert.ok(ja.notlar.includes(B.NOT.jeanAcilma));
  assert.ok(!B.bedenOner(j, { pantolonBel: 110 }, { kumas: 'esnek' }).notlar.includes(B.NOT.jeanAcilma));
  assert.deepEqual(B.KUMASLAR.map((k) => k.ad), ['Esnek', 'Esnek değil', 'Bilmiyorum']);
});

test('F0.4–6 notlar: pazu (× 0,36), uyluk (× 0,6), uzun boy (≥ 185)', () => {
  const g = tablo('koton-e-gomlek'); // 2XL göğüs üst sınırı 114 → 41,04
  const g2 = (pazu) => B.bedenOner(g, { gogus: 112, boyun: 42, pazu });
  assert.equal(g2(41.1).beden, '2XL');
  assert.ok(g2(41.1).notlar.includes(B.NOT.pazu));
  assert.ok(!g2(41).notlar.includes(B.NOT.pazu));
  assert.ok(!B.bedenOner(tablo('hm-e-ust'), { gogus: 112, pazu: 50 }).notlar.includes(B.NOT.pazu), 'tişörtte pazu notu yok');
  const p = tablo('lcw-e-pantolon');
  assert.ok(B.bedenOner(p, { pantolonBel: 100, kalca: 110, uyluk: 66 }).notlar.includes(B.NOT.uyluk), '0,600');
  assert.ok(!B.bedenOner(p, { pantolonBel: 100, kalca: 110, uyluk: 65.9 }).notlar.includes(B.NOT.uyluk), '0,599');
  for (const id of ['koton-e-gomlek', 'zara-e-dis', 'tr-e-takim']) {
    assert.ok(B.bedenOner(tablo(id), { gogus: 105, boyun: 41, boy: 185 }).notlar.includes(B.NOT.uzunBoy), id);
    assert.ok(!B.bedenOner(tablo(id), { gogus: 105, boyun: 41, boy: 184 }).notlar.includes(B.NOT.uzunBoy), id);
  }
  assert.ok(!B.bedenOner(tablo('hm-e-ust'), { gogus: 105, boy: 190 }).notlar.includes(B.NOT.uzunBoy), 'tişörtte uzun boy notu yok');
});

test('F0.9 genel tablolar: Türkiye genel jean W30–W46 ve kumaş TR ≈ W + 16 (yaklaşık, boşluk orta noktadan)', () => {
  const j = tablo('tr-e-jean');
  assert.equal(j.dogrulandi, false);
  assert.deepEqual(j.bedenler.map((b) => b.ad), ['W30', 'W32', 'W34', 'W36', 'W38', 'W40', 'W42', 'W44', 'W46']);
  assert.deepEqual(B.araliklar(j, 'bel')[0], [78, 82], 'W30: 78 ve 81–83 boşluğunun ortası');
  assert.equal(B.bedenOner(j, { pantolonBel: 78 }).beden, 'W30');
  assert.equal(B.bedenOner(j, { pantolonBel: 80 }).durum, 'tamam');
  assert.equal(B.bedenOner(j, { pantolonBel: 110 }).beden, 'W42');
  const g = B.bedenOner(j, { pantolonBel: 112 });
  assert.deepEqual([g.durum, g.arada.kucuk, g.arada.buyuk], ['arada', 'W42', 'W44'], 'W42/W44 geçişi 112');
  assert.equal(B.bedenOner(j, { pantolonBel: 115 }).beden, 'W44');
  for (const [ib, l] of [[76, 'L30'], [81, 'L32'], [86, 'L34'], [91, 'L36']]) assert.equal(B.bedenOner(j, { pantolonBel: 90, icBacak: ib }).uzunluk, l);
  const k = tablo('tr-e-kumas');
  assert.equal(k.tur, 'pantolon');
  for (const b of k.bedenler) { const [tr, w] = b.ad.match(/^(\d+) \(W(\d+)\)$/).slice(1).map(Number); assert.equal(tr, w + 16, b.ad); }
  assert.equal(B.bedenOner(k, { pantolonBel: 100, kalca: 110 }).beden, '54 (W38)');
});

test('F0.10 ve ekran: kumaş çipi tür başına saklanır, Mağazadayım oturma ipucu, olmayan beden "ya da" demez', async () => {
  const { readFileSync } = await import('node:fs');
  const e = readFileSync(new URL('../js/bedenEkran.js', import.meta.url), 'utf8');
  assert.match(e, /a\.kumasTur = \{ \.\.\.a\.kumasTur, \[secTur\]: k \}/);
  assert.match(e, /kumas: a\.kumasTur\[t\.tur\] \|\| 'bilmiyorum'/);
  assert.match(e, /data-oturma-ipucu/);
  assert.match(e, /NOT\.oturma/);
  assert.equal(B.NOT.oturma, 'Oturunca belde kesiyor ya da dizde geriliyorsa daha rahat kalıba geç, bedeni büyütme.');
  assert.match(e, /r\.durum === 'arada' && !r\.arada\.yok/);
  assert.match(e, /MOTOR_OLCU = \{ karin: 'karin', pazu: 'kol', uyluk: 'uyluk' \}/);
  assert.equal(B.bulunmaEki('Zara'), "Zara'da");
  assert.equal(B.bulunmaEki('Koton'), "Koton'da");
  assert.equal(B.bulunmaEki('LC Waikiki'), "LC Waikiki'de");
  assert.equal(B.bulunmaEki('H&M'), "H&M'de");
  assert.equal(B.bulunmaEki('Mavi'), "Mavi'de");
});

test('F0: jean/pantolonda bir alt bedene kalan yalnız pantolon beliyle (vücut beli "bel" sütunuyla kıyaslanmaz)', () => {
  const t = tablo('mavi-e-jean');
  const o = { bel: 118.5, pantolonBel: 111 };
  const r = B.bedenOner(t, o);
  assert.deepEqual(B.birAltBeden(t, o, r.i), { beden: 'W42', kalan: [{ m: 'pantolonBel', cm: 2.5 }] });
  assert.deepEqual(B.birAltBeden(tablo('hm-e-ust'), KISI, 6).kalan.map((k) => k.m), ['gogus', 'bel'], 'üstte bel sütunu vücut belidir');
});

// ---------- Denetim 7 (Z6-F1, 1.14.1) ----------
// Yapay yeni kullanıcı: yalnız doğal bel ve boyun girilmiş (kimsenin gerçek ölçüsü değil)
const YENI = { bel: 124, boyun: 42, boy: 176 };
const KALCA_TABLOSU = (t) => (t.birincil || B.turBul(t.tur).birincil).every((m) => m !== 'pantolonBel');

test('Denetim 7 (1): pantolon beli yokken doğal bel kullanılmaz; hiçbir pantolon ya da jean tablosu "yok" demez', () => {
  const alt = TABLOLAR.filter((t) => B.ALT_GIYIM.includes(t.tur));
  assert.ok(alt.length >= 8, 'pantolon ve jean tabloları');
  const kalcaTablolari = alt.filter(KALCA_TABLOSU).map((t) => t.id).sort();
  assert.deepEqual(kalcaTablolari, ['adidas-e-pantolon', 'adidas-k-pantolon', 'nike-e-pantolon', 'nike-k-pantolon'], 'birincil ölçüsü kalça olan tablolar');
  for (const t of alt) {
    // Yalnız bel: hepsi ölçüm çağrısı
    const r = B.bedenOner(t, YENI);
    assert.equal(r.durum, 'olcuYok', `${t.id}: yalnız bel → ölçüm çağrısı`);
    assert.deepEqual(r.eksik, KALCA_TABLOSU(t) ? ['kalca'] : ['pantolonBel'], t.id);
    // Bel ve kalça: kalça tabloları kalçayla önerir, öbürleri pantolon beli ister
    for (const o of [{ ...YENI, kalca: 126 }, { ...YENI, kalca: 126, icBacak: 80, karin: 130 }]) {
      const k = B.bedenOner(t, o);
      assert.notEqual(k.durum, 'yok', `${t.id}: "yok" demez`);
      if (KALCA_TABLOSU(t)) {
        assert.equal(k.olcu, 'kalca', `${t.id}: kalçayla öneri`);
        assert.equal(k.kalcayaGore, true, `${t.id}: "kalçana göre" işareti`);
      } else assert.deepEqual(k, { durum: 'olcuYok', eksik: ['pantolonBel'] }, t.id);
    }
    // Tablonun orta bedeninin ölçüleri (7 Aralık: kadın ve dar kalıp tablolarında 108 cm pantolon beli "yok" olur)
    const orta = t.bedenler[Math.floor(t.bedenler.length / 2)];
    const ortasi = (a, yedek) => (a ? (a[0] + a[1]) / 2 : yedek);
    const tam = B.bedenOner(t, { ...YENI, pantolonBel: ortasi(orta.bel, 108), kalca: ortasi(orta.kalca, 118) });
    assert.notEqual(tam.durum, 'olcuYok', `${t.id}: pantolon beli girilince öneri var`);
    assert.equal(tam.kalcayaGore, false, `${t.id}: pantolon beliyle kesin`);
  }
  for (const cins of ['e', 'k']) for (const tur of B.ALT_GIYIM) assert.deepEqual(B.alternatifler(TABLOLAR, tur, YENI, cins), [], `${cins} ${tur}: yalnız belle alternatif yok`);
  // Bir alt bedene kalan da doğal belle hesaplanmaz
  assert.deepEqual(B.birAltBeden(tablo('mavi-e-jean'), { bel: 124 }, 3).kalan, []);
});

// Okunuş tablosu: [ad, okunuş (son hece), yönelme, bulunma]. Sayı son kelimesiyle, harf bedenler giyim dilindeki
// okunuşuyla (S "es", ek yumuşak yazılır; M "em", L "el", XL "eksel"), markalar EK_OZEL'deki okunuşla.
const EK_TABLOSU = [
  ['W40', 'kırk', "W40'a", "W40'ta"], ['W42', 'iki', "W42'ye", "W42'de"], ['W44', 'dört', "W44'e", "W44'te"], ['W36', 'altı', "W36'ya", "W36'da"],
  ['W30', 'otuz', "W30'a", "W30'da"], ['W28', 'sekiz', "W28'e", "W28'de"], ['W29', 'dokuz', "W29'a", "W29'da"], ['W31', 'bir', "W31'e", "W31'de"],
  ['W33', 'üç', "W33'e", "W33'te"], ['W35', 'beş', "W35'e", "W35'te"], ['W37', 'yedi', "W37'ye", "W37'de"], ['L32', 'iki', "L32'ye", "L32'de"],
  ['50', 'elli', "50'ye", "50'de"], ['60', 'altmış', "60'a", "60'ta"], ['70', 'yetmiş', "70'e", "70'te"], ['80', 'seksen', "80'e", "80'de"],
  ['90', 'doksan', "90'a", "90'da"], ['20', 'yirmi', "20'ye", "20'de"], ['10', 'on', "10'a", "10'da"], ['100', 'yüz', "100'e", "100'de"],
  ['S', 'ez', "S'e", "S'de"], ['M', 'em', "M'e", "M'de"], ['L', 'el', "L'e", "L'de"], ['XS', 'ez', "XS'e", "XS'de"], ['XL', 'el', "XL'e", "XL'de"],
  ['XXL', 'el', "XXL'e", "XXL'de"], ['2XL', 'el', "2XL'e", "2XL'de"], ['3XL', 'el', "3XL'e", "3XL'de"], ['4XL', 'el', "4XL'e", "4XL'de"],
  ['XL (54)', null, "XL'e (54)", "XL'de (54)"], ['54 (W38)', null, "54'e (W38)", "54'te (W38)"],
  ['Kiloa', 'kiloa', "Kiloa'ya", "Kiloa'da"], ['Zara', 'zara', "Zara'ya", "Zara'da"], ['Koton', 'koton', "Koton'a", "Koton'da"],
  ['Mavi', 'mavi', "Mavi'ye", "Mavi'de"], ['H&M', 'eyçenem', "H&M'e", "H&M'de"], ['Nike', 'nayk', "Nike'a", "Nike'ta"],
  ['ASOS', 'asos', "ASOS'a", "ASOS'ta"], ['Adidas', 'adidas', "Adidas'a", "Adidas'ta"], ['Tommy', 'tomi', "Tommy'ye", "Tommy'de"],
  ['LC Waikiki', 'lc waikiki', "LC Waikiki'ye", "LC Waikiki'de"], ['Mango', 'mango', "Mango'ya", "Mango'da"],
  ["Levi's", null, "Levi's markasına", "Levi's markasında"], ['', null, '', ''], ['Zara ', null, "Zara'ya", "Zara'da"],
];
test('Denetim 7 (2) ve çapraz inceleme 5–6: yönelme ve bulunma eki tek okunuştan (W40\'a / W40\'ta, XL\'e / XL\'de, Nike\'a / Nike\'ta)', () => {
  for (const [ad, ok, yon, bul] of EK_TABLOSU) {
    if (ok) assert.equal(B.okunus(ad), ok, `${JSON.stringify(ad)} okunuşu`);
    assert.equal(B.yonelmeEki(ad), yon, `${JSON.stringify(ad)} yönelme`);
    assert.equal(B.bulunmaEki(ad), bul, `${JSON.stringify(ad)} bulunma`);
  }
  // Asistanın gerçek metni: jean'de W44 önerisinde bir alt beden W42 → "W42'ye"
  const t = tablo('mavi-e-jean');
  const o = { pantolonBel: 113.8 };
  const alt = B.birAltBeden(t, o, B.bedenOner(t, o).i);
  assert.equal(B.yonelmeEki(alt.beden), "W42'ye");
  // Motor metninde bulunma eki: kalça tablosunda olmayan büyük beden notu markanın okunuşuyla
  assert.equal(B.bulunmaEki(tablo('nike-e-pantolon').marka), "Nike'ta");
});
test('Z6-F5 ayrılma eki aynı okunuştan: bulunma ekinin "n" almış hâli (XL\'den, W40\'tan, Nike\'tan)', () => {
  for (const [ad, , , bul] of EK_TABLOSU) {
    if (!bul || /markasında$/.test(bul)) continue;
    assert.equal(B.ayrilmaEki(ad), bul.replace(/(['’][dt][ae])/, '$1n'), `${JSON.stringify(ad)} ayrılma`);
  }
  const ORNEK = [['XL', "XL'den"], ['L', "L'den"], ['M', "M'den"], ['S', "S'den"], ['XXL', "XXL'den"], ['W40', "W40'tan"], ['W42', "W42'den"],
    ['W44', "W44'ten"], ['W36', "W36'dan"], ['60', "60'tan"], ['XL (54)', "XL'den (54)"], ['Nike', "Nike'tan"], ['H&M', "H&M'den"], ['Zara', "Zara'dan"],
    ["Levi's", "Levi's markasından"], ['', '']];
  for (const [ad, beklenen] of ORNEK) assert.equal(B.ayrilmaEki(ad), beklenen, `${JSON.stringify(ad)} ayrılma`);
  // Kutlama köprüsünün kalıbı (tasarımdaki "L'ye", denetim 7'nin okunuş kuralıyla "L'e": L "el" okunur)
  assert.equal(`${B.ayrilmaEki('XL')} ${B.yonelmeEki('L')} 1,5 cm kaldı`, "XL'den L'e 1,5 cm kaldı");
});

// ---------- Marka genişletmesi (7 Aralık): kadın tabloları ve yeni markalar ----------
test('7 Aralık tabloları tutarlı: birincil sütun var, aralıklar artan, kaynak ve tarih dolu, kadın altında kalça', () => {
  const yeni = TABLOLAR.filter((t) => t.tarih === KONTROL_TARIHI_7A);
  assert.ok(yeni.length >= 100, `yeni tablo sayısı: ${yeni.length}`);
  const ids = TABLOLAR.map((t) => t.id);
  assert.equal(new Set(ids).size, ids.length, 'kimlikler tekil');
  for (const t of TABLOLAR) {
    assert.ok(['e', 'k'].includes(t.cins), `${t.id}: cins`);
    assert.ok(B.turBul(t.tur), `${t.id}: tür`);
    assert.ok(t.marka && t.bedenler.length >= 2, `${t.id}: marka ve en az iki beden`);
    assert.ok(t.kaynak, `${t.id}: kaynak`);
    if (t.tarih === KONTROL_TARIHI_7A) assert.match(t.kaynak, /^https?:\/\//, `${t.id}: kaynak URL`);
    assert.match(t.tarih, /^\d{4}-\d{2}-\d{2}$/, `${t.id}: tarih`);
    assert.equal(typeof t.dogrulandi, 'boolean', `${t.id}: doğrulandı işareti`);
    if (!t.dogrulandi && t.tarih === KONTROL_TARIHI_7A) assert.ok(t.not, `${t.id}: doğrulanmamışsa not`);
    const adlar = t.bedenler.map((b) => b.ad);
    assert.equal(new Set(adlar).size, adlar.length, `${t.id}: beden adları tekil`);
    // En az bir birincil ölçü her bedende dolu; alt giyimde pantolon beli (kalça tabloları hariç) şart
    const birincil = t.birincil || B.turBul(t.tur).birincil;
    const dolu = (m) => t.bedenler.every((b) => b[B.tabloSutunu(t, m)]);
    assert.ok(birincil.some(dolu), `${t.id}: birincil ölçü sütunu (${birincil.join(', ')})`);
    if (birincil.includes('pantolonBel')) assert.ok(dolu('pantolonBel'), `${t.id}: pantolon beli sütunu`);
    // Her sütunda aralık ters değil, iki uç da büyük bedene doğru azalmaz
    for (const s of ['gogus', 'bel', 'kalca', 'boyun']) {
      const a = B.araliklar(t, s);
      if (!a) continue;
      const dolu = a.filter(Boolean);
      for (const [lo, hi] of dolu) assert.ok(lo <= hi, `${t.id} ${s}: ${lo}–${hi}`);
      for (let i = 1; i < dolu.length; i++) {
        assert.ok(dolu[i][0] >= dolu[i - 1][0] && dolu[i][1] >= dolu[i - 1][1], `${t.id} ${s}: ${i}. beden geriye gidiyor`);
      }
    }
    if (t.boylar) for (const l of t.boylar) assert.ok(l.ad && l.icBacak, `${t.id}: boy ${l.ad}`);
  }
  // Kadın alt giyim tablolarında kalça
  const kadin = TABLOLAR.filter((t) => t.cins === 'k');
  // İstisna: Uniqlo kadın jean tablosu resmî sayfada yalnız bel numarası veriyor
  for (const t of kadin.filter((x) => B.ALT_GIYIM.includes(x.tur) && x.id !== 'uniqlo-k-jean')) {
    assert.ok(t.bedenler.every((b) => b.kalca), `${t.id}: kadın altında kalça`);
  }
  // Yeni üst tablolarında kalça ve boyun yok: "bir alt beden" tablodaki her sütunu sayar, üstte yalnız göğüs ve bel
  // anlamlı (kalça resmî tablodan alt giyim tablosuna gider)
  for (const t of yeni.filter((x) => ['ust', 'dis', 'takim'].includes(x.tur))) {
    assert.ok(t.bedenler.every((b) => !b.boyun && !b.kalca), `${t.id}: üst tablosunda kalça ve boyun yok`);
  }
});

test('7 Aralık marka listesi: istenen markalar, eski markalarda kadın tablosu, kadın profiline öneri', () => {
  const markalar = new Set(TABLOLAR.map((t) => t.marka));
  for (const m of ['DeFacto', 'Pull&Bear', 'Bershka', 'Massimo Dutti', 'Uniqlo', "Levi's", 'Puma', 'U.S. Polo Assn.', 'Jack & Jones', 'Trendyol Collection', 'Decathlon']) {
    assert.ok(markalar.has(m), `${m} var`);
  }
  // Mango hariç (resmî kadın tablosu okunamadı)
  for (const m of ['Zara', 'H&M', 'Nike', 'Adidas', 'ASOS', 'LC Waikiki', 'Koton', 'Mavi', 'EN 13402 (Avrupa standardı)', 'Türkiye genel']) {
    assert.ok(TABLOLAR.some((t) => t.marka === m && t.cins === 'k'), `${m}: kadın tablosu`);
  }
  // Yapay kadın ölçüleri (kimsenin gerçek ölçüsü değil)
  const K = { gogus: 96, bel: 78, kalca: 104, boyun: 34, pantolonBel: 80, icBacak: 76 };
  for (const tur of ['ust', 'gomlek', 'dis', 'pantolon', 'jean']) {
    const ilgili = TABLOLAR.filter((t) => t.cins === 'k' && t.tur === tur);
    assert.ok(ilgili.length >= 5, `kadın ${tur}: ${ilgili.length} tablo`);
    const oneri = ilgili.filter((t) => B.bedenOner(t, K).beden);
    assert.ok(oneri.length >= ilgili.length / 2, `kadın ${tur}: çoğunda beden önerisi (${oneri.length}/${ilgili.length})`);
  }
  // Yeni markaların ekleri okunuştan
  assert.equal(B.yonelmeEki('Jack & Jones'), "Jack & Jones'a");
  assert.equal(B.bulunmaEki('Pull&Bear'), "Pull&Bear'de");
  assert.equal(B.bulunmaEki('Massimo Dutti'), "Massimo Dutti'de");
});
