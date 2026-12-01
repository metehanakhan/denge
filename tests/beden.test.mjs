// Beden asistanı: öneri motoru ve tablolar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { TABLOLAR } from '../js/beden-tablolari.js';
import * as B from '../js/beden.js';

const tablo = (id) => TABLOLAR.find((t) => t.id === id);
const KISI = { gogus: 125, bel: 120, kalca: 119, boyun: 44, pantolonBel: 111, icBacak: 82 };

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

test('bir alt bedene kalan: H&M XL\'ye göğüs 6 cm, bel 15 cm', () => {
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

test('giysi türleri: gömlekte yaka, pantolonda pantolon beli (yoksa bel), Nike altta kalçaya göre', () => {
  const asos = tablo('asos-e-gomlek');
  assert.equal(B.bedenOner(asos, { boyun: 41, gogus: 98 }).beden, 'M');
  assert.equal(B.bedenOner(asos, { boyun: 44, gogus: 98 }).beden, 'XL', 'yaka büyükse büyük beden');
  const lcw = tablo('lcw-e-pantolon');
  const r = B.bedenOner(lcw, { bel: 99, kalca: 112 });
  assert.equal(r.beden, 'XL (54)');
  assert.ok(r.notlar.some((n) => /Pantolon belini/.test(n)), 'pantolon beli yoksa uyarı');
  const nike = tablo('nike-e-pantolon');
  assert.equal(B.bedenOner(nike, { pantolonBel: 112, kalca: 115 }).beden, 'XL', 'Nike: kalçaya göre');
  assert.equal(B.bedenOner(tablo('mavi-e-jean'), KISI).uzunluk, 'L32', 'iç bacak 82 → L32');
  assert.equal(B.bedenOner(tablo('hm-e-ust'), { bel: 100 }).durum, 'olcuYok');
});

test('ölçü yaşı: 30 günden eski ölçüde güven düşer', () => {
  assert.equal(B.olcuYasi({ gogus: '2026-10-01' }, 'ust', '2026-11-30'), 60);
  assert.equal(B.olcuYasi({ bel: '2026-11-20', kalca: '2026-11-01' }, 'pantolon', '2026-11-30'), 29, 'pantolon beli yoksa bel tarihi');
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
    assert.match(t.kaynak, /^https?:\/\//);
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
