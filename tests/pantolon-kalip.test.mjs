// Z6-F7 pantolon kalıp kuralları (PANTOLON_REHBERI §6). Profiller uydurmadır; kimsenin gerçek ölçüsü değildir.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../js/pantolonKalip.js';

const rozetler = (o, tur) => Object.fromEntries(K.kalipRozetleri(o, tur).kartlar.filter((k) => k.rozet).map((k) => [k.id, k.rozet]));

// Üç profil: tetik yok / yalnız uyluk / uyluk + bel yüksekliği
const P_YOK = { uyluk: 55, kalca: 100, karin: 90, pantolonBel: 88, boy: 176, icBacak: 80 };
const P_UYLUK = { uyluk: 64, kalca: 104, karin: 100, pantolonBel: 98, boy: 176, icBacak: 80 };
const P_IKISI = { uyluk: 72, kalca: 120, karin: 123, pantolonBel: 111, boy: 176, icBacak: 80 };

test('uyluk eşiği: kalça × 0,599 tetiklemez, × 0,600 tetikler; ölçü eksikse null', () => {
  assert.equal(K.uylukKurali({ uyluk: 59.9, kalca: 100 }), false);
  assert.equal(K.uylukKurali({ uyluk: 60.0, kalca: 100 }), true);
  assert.equal(K.uylukKurali({ uyluk: 0.599 * 115, kalca: 115 }), false);
  assert.equal(K.uylukKurali({ uyluk: 0.6 * 115, kalca: 115 }), true);
  assert.equal(K.uylukKurali({ uyluk: 60 }), null);
  assert.equal(K.uylukKurali({ kalca: 100 }), null);
});

test('bel yüksekliği eşiği: karın − pantolon beli +7,9 tetiklemez, +8,0 tetikler', () => {
  assert.equal(K.belYuksekligiKurali({ karin: 118.9, pantolonBel: 111 }), false);
  assert.equal(K.belYuksekligiKurali({ karin: 119.0, pantolonBel: 111 }), true);
  assert.equal(K.belYuksekligiKurali({ karin: 107.9, pantolonBel: 100 }), false);
  assert.equal(K.belYuksekligiKurali({ karin: 108, pantolonBel: 100 }), true);
  assert.equal(K.belYuksekligiKurali({ karin: 120 }), null);
});

test('jean (tür etkisi yok): üç profil', () => {
  assert.deepEqual(rozetler(P_YOK, 'jean'), { slim: 'uygun', 'slim-tapered': 'uygun', regular: 'uygun' });
  assert.deepEqual(rozetler(P_UYLUK, 'jean'), { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' });
  assert.deepEqual(rozetler(P_IKISI, 'jean'), { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' });
});

// Koordinatör kararı (3 Aralık 20:05): rozet = vücut kuralı ∩ türün izni; öne çıkan ama vücudun önermediği rozet almaz
test('6 tür × 3 profil rozet tablosu (vücut ∩ türün izni)', () => {
  const V0 = { slim: 'uygun', 'slim-tapered': 'uygun', regular: 'uygun' };
  const VU = { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' };
  const beklenen = {
    jean: [V0, VU, VU],
    chino: [V0, VU, VU],
    kumas: [V0, VU, VU],
    kargo: [{ 'slim-tapered': 'uygun', regular: 'uygun' }, VU, VU],
    jogger: [V0, VU, VU],
    keten: [{ regular: 'uygun' }, { regular: 'uygun' }, { regular: 'uygun' }],
  };
  assert.deepEqual(K.KUMAS_TURLERI.map((t) => t.id), Object.keys(beklenen));
  for (const [tur, liste] of Object.entries(beklenen)) {
    [P_YOK, P_UYLUK, P_IKISI].forEach((p, i) => assert.deepEqual(rozetler(p, tur), liste[i], `${tur} profil ${i + 1}`));
  }
});

test('ölçü yoksa yalnız tür etkisi: öne çıkanlar "Bu kumaşta iyi durur", jean türünde rozet yok', () => {
  const beklenen = {
    jean: {}, chino: { slim: 'iyiDurur', regular: 'iyiDurur' }, kumas: { slim: 'iyiDurur', regular: 'iyiDurur' },
    kargo: { regular: 'iyiDurur', athletic: 'iyiDurur' }, jogger: { 'slim-tapered': 'iyiDurur', athletic: 'iyiDurur' },
    keten: { regular: 'iyiDurur', relaxed: 'iyiDurur' },
  };
  for (const [tur, b] of Object.entries(beklenen)) assert.deepEqual(rozetler({}, tur), b, tur);
  assert.equal(K.METIN.iyiDurur, 'Bu kumaşta iyi durur');
});

test('kesişim boşsa türün izni içinde vücut kuralına en yakın tek kalıp "Bu kumaşta en uygunu"', () => {
  const tur = (yalniz) => ({ id: 'deneme', ad: 'Deneme', not: '', one: [], yasak: [], yalniz });
  assert.deepEqual(rozetler(P_UYLUK, tur(['baggy'])), { baggy: 'enUygun' });
  assert.deepEqual(rozetler(P_UYLUK, tur(['skinny', 'baggy'])), { baggy: 'enUygun' }, 'eşit uzaklıkta daha rahat olan');
  assert.deepEqual(rozetler(P_YOK, tur(['skinny', 'baggy'])), { skinny: 'enUygun' }, "Skinny Slim'e 1, Baggy Regular'a 3 uzak");
  assert.equal(K.METIN.enUygun, 'Bu kumaşta en uygunu');
});

test('tür yasakları: kumaşta Skinny, kargoda Skinny ve Slim hiçbir profilde rozet almaz', () => {
  for (const p of [{}, P_YOK, P_UYLUK, P_IKISI]) {
    assert.equal(rozetler(p, 'kumas').skinny, undefined);
    assert.equal(rozetler(p, 'kargo').skinny, undefined);
    assert.equal(rozetler(p, 'kargo').slim, undefined);
  }
});

test('uyluk kuralında Skinny ve Slim "şuna dikkat" vurgulu; tetik yoksa vurgu yok', () => {
  const v = (p) => K.kalipRozetleri(p, 'jean').kartlar.filter((k) => k.vurgu).map((k) => k.id);
  assert.deepEqual(v(P_UYLUK), ['skinny', 'slim']);
  assert.deepEqual(v(P_YOK), []);
});

test('bel kuralı: rozetli kartlarda ek satır, sırada Regular ve Athletic önde', () => {
  const r = K.kalipRozetleri(P_IKISI, 'jean');
  assert.equal(r.bel, true);
  for (const k of r.kartlar) assert.equal(k.ekSatir, k.rozet ? 'Orta ya da yüksek bel seç' : null, k.id);
  assert.deepEqual(r.sira.slice(0, 2), ['regular', 'athletic']);
  assert.equal(r.sira.length, 7);
  assert.ok(r.notlar.some((n) => /orta ya da yüksek bel/i.test(n)));
  const y = K.kalipRozetleri(P_UYLUK, 'jean');
  assert.equal(y.bel, false);
  assert.ok(y.kartlar.every((k) => k.ekSatir === null));
  assert.deepEqual(y.sira, K.PANTOLON_KALIPLARI.map((k) => k.id));
});

test('ölçü yoksa (jean) rozet yok, "ölç" düğmesi', () => {
  for (const o of [{}, { kalca: 104 }, { uyluk: 64 }]) {
    const r = K.kalipRozetleri(o, 'jean');
    assert.equal(r.olcuYok, true);
    assert.equal(r.eylem, 'Uyluk ve kalçanı ölç, sana uygun kalıbı gösterelim');
    assert.ok(r.kartlar.every((k) => k.rozet === null && !k.vurgu));
  }
});

test('bel yüksekliği notu uyluk ve kalça yokken de düşer', () => {
  const r = K.kalipRozetleri({ karin: 123, pantolonBel: 111 }, 'chino');
  assert.equal(r.olcuYok, true);
  assert.equal(r.bel, true);
  assert.ok(r.notlar.includes(K.METIN.belNot));
  assert.deepEqual(r.sira.slice(0, 2), ['regular', 'athletic']);
  for (const k of r.kartlar) assert.equal(k.ekSatir, k.rozet ? 'Orta ya da yüksek bel seç' : null, k.id);
  assert.ok(K.kalipRozetleri({ karin: 123, pantolonBel: 111 }, 'jean').notlar.includes(K.METIN.belNot));
});

test('boy notu: boy ≥ 185 ve iç bacak ≥ 86', () => {
  assert.equal(K.boyNotu({ boy: 185, icBacak: 86 }), 'L34 ya da L36 ara; çoğu mağazada standart boy L32.');
  assert.equal(K.boyNotu({ boy: 184.9, icBacak: 90 }), null);
  assert.equal(K.boyNotu({ boy: 190, icBacak: 85.9 }), null);
  assert.ok(K.kalipRozetleri({ ...P_YOK, boy: 190, icBacak: 88 }).notlar.includes(K.METIN.boyNot));
});

test('tek kaynak: eşik ve notlar beden.js F0/NOT; kopya W/L/TR işlevleri yok; kenar değerleri motorla aynı', async () => {
  const B = await import('../js/beden.js');
  const { TABLOLAR } = await import('../js/beden-tablolari.js');
  assert.equal(K.UYLUK_ORAN, B.F0.uylukOran);
  assert.equal(K.BEL_FARK, B.F0.belYuksekligi);
  assert.equal(K.METIN.belNot, B.NOT.belYuksekligi);
  assert.equal(K.METIN.uylukNot, B.NOT.uyluk);
  assert.equal(K.METIN.boyNot, B.NOT.uzunBacak);
  assert.equal(K.METIN.oturmaTesti, B.NOT.oturma);
  for (const ad of ['genelJeanW', 'jeanL', 'trNumara', 'GENEL_JEAN_W']) assert.ok(!(ad in K), `${ad} silinmeli`);
  // Kenarlar (B'nin incelemesi): W ve L yalnız motordan; 82 cm W30/W32 arada, 77,5 ve 121,5 cm aralık dışı "arada"
  const j = TABLOLAR.find((x) => x.id === 'tr-e-jean');
  const o = (pb) => B.bedenOner(j, { pantolonBel: pb, icBacak: 81 });
  assert.equal(o(82).durum, 'arada');
  assert.deepEqual([o(82).arada.kucuk, o(82).arada.buyuk], ['W30', 'W32']);
  assert.equal(o(77.5).durum, 'arada');
  assert.equal(o(121.5).durum, 'arada');
  assert.equal(o(95).beden, 'W36');
  assert.equal(o(95).uzunluk, 'L32');
  // TR numarası tr-e-kumas tablosunun adında (W + 16)
  const k = TABLOLAR.find((x) => x.id === 'tr-e-kumas');
  assert.equal(B.bedenOner(k, { pantolonBel: 95, kalca: 100 }).beden, '52 (W36)');
});

test('paçadan kalıp tahmini: ~15 dar, ~18 dengeli, ~21 geniş', () => {
  assert.equal(K.pacadanKalip(14.5), 'skinny');
  assert.equal(K.pacadanKalip(16), 'slim-tapered');
  assert.equal(K.pacadanKalip(16.8), 'slim');
  assert.equal(K.pacadanKalip(17.5), 'athletic');
  assert.equal(K.pacadanKalip(19), 'regular');
  assert.equal(K.pacadanKalip(21), 'relaxed');
  assert.equal(K.pacadanKalip(24), 'baggy');
  assert.equal(K.pacadanKalip(30), 'baggy');
  assert.equal(K.pacadanKalip(0), null);
});

test('metinler: orta nokta, emoji ve "kaçınmalı / göbekli" yok; her kalıbın 4 sütunlu profili ve cm aralığı var', () => {
  const metinler = [];
  const topla = (x) => {
    if (typeof x === 'string') metinler.push(x);
    else if (x && typeof x === 'object') Object.values(x).forEach(topla);
  };
  topla(K.PANTOLON_KALIPLARI);
  topla(K.KUMAS_TURLERI);
  topla(K.METIN);
  for (const m of metinler) {
    assert.ok(!/[·•]/.test(m), 'orta nokta: ' + m);
    assert.ok(!/\p{Extended_Pictographic}/u.test(m), 'emoji: ' + m);
    assert.ok(!/kaçınmal|göbekli|kalın uyluk/i.test(m), 'yargılayıcı dil: ' + m);
  }
  assert.equal(K.PANTOLON_KALIPLARI.length, 7);
  for (const k of K.PANTOLON_KALIPLARI) {
    assert.deepEqual(Object.keys(k.profil), ['bel', 'uyluk', 'diz', 'paca']);
    assert.ok(k.paca[0] < k.paca[1] && k.paca[0] >= 14 && k.paca[1] <= 26, k.id);
  }
});
