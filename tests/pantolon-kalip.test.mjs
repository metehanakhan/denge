// Z6-F7 pantolon kalıp kuralları (PANTOLON_REHBERI §6). Profiller uydurmadır; kimsenin gerçek ölçüsü değildir.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../js/pantolonKalip.js';

const rozetler = (o, tur) => Object.fromEntries(K.kalipRozetleri(o, tur).kartlar.filter((k) => k.rozet).map((k) => [k.id, k.rozet]));

// Üç profil: tetik yok / yalnız uyluk / uyluk + bel yüksekliği
const P_YOK = { uyluk: 55, kalca: 100, karin: 90, pantolonBel: 88, boy: 176, icBacak: 80 };
const P_UYLUK = { uyluk: 64, kalca: 104, karin: 100, pantolonBel: 98, boy: 176, icBacak: 80 };
const P_IKISI = { uyluk: 72, kalca: 120, karin: 124, pantolonBel: 111, boy: 176, icBacak: 80 };

test('uyluk eşiği: kalça × 0,599 tetiklemez, × 0,600 tetikler; ölçü eksikse null', () => {
  assert.equal(K.uylukKurali({ uyluk: 59.9, kalca: 100 }), false);
  assert.equal(K.uylukKurali({ uyluk: 60.0, kalca: 100 }), true);
  assert.equal(K.uylukKurali({ uyluk: 0.599 * 115, kalca: 115 }), false);
  assert.equal(K.uylukKurali({ uyluk: 0.6 * 115, kalca: 115 }), true);
  assert.equal(K.uylukKurali({ uyluk: 60 }), null);
  assert.equal(K.uylukKurali({ kalca: 100 }), null);
});

test('bel yüksekliği eşiği: karın − pantolon beli +7,9 tetiklemez, +8,0 tetikler', () => {
  assert.equal(K.belYuksekligiKurali({ karin: 121.9, pantolonBel: 111 }), false);
  assert.equal(K.belYuksekligiKurali({ karin: 122.0, pantolonBel: 111 }), true);
  assert.equal(K.belYuksekligiKurali({ karin: 107.9, pantolonBel: 100 }), false);
  assert.equal(K.belYuksekligiKurali({ karin: 108, pantolonBel: 100 }), true);
  assert.equal(K.belYuksekligiKurali({ karin: 120 }), null);
});

test('jean (tür etkisi yok): üç profil', () => {
  assert.deepEqual(rozetler(P_YOK, 'jean'), { slim: 'uygun', 'slim-tapered': 'uygun', regular: 'uygun' });
  assert.deepEqual(rozetler(P_UYLUK, 'jean'), { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' });
  assert.deepEqual(rozetler(P_IKISI, 'jean'), { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' });
});

test('6 tür × 3 profil rozet tablosu', () => {
  const beklenen = {
    jean: [{ slim: 'uygun', 'slim-tapered': 'uygun', regular: 'uygun' },
      { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' },
      { 'slim-tapered': 'esnekle', regular: 'uygun', athletic: 'uygun' }],
    chino: [{ slim: 'uygun', regular: 'uygun' }, { regular: 'uygun' }, { regular: 'uygun' }],
    kumas: [{ slim: 'uygun', regular: 'uygun' }, { regular: 'uygun' }, { regular: 'uygun' }],
    kargo: [{ regular: 'uygun', athletic: 'uygun' }, { regular: 'uygun', athletic: 'uygun' }, { regular: 'uygun', athletic: 'uygun' }],
    jogger: [{ 'slim-tapered': 'uygun', athletic: 'uygun' }, { 'slim-tapered': 'esnekle', athletic: 'uygun' },
      { 'slim-tapered': 'esnekle', athletic: 'uygun' }],
    keten: [{ regular: 'uygun', relaxed: 'uygun' }, { regular: 'uygun', relaxed: 'uygun' }, { regular: 'uygun', relaxed: 'uygun' }],
  };
  assert.deepEqual(K.KUMAS_TURLERI.map((t) => t.id), Object.keys(beklenen));
  for (const [tur, liste] of Object.entries(beklenen)) {
    [P_YOK, P_UYLUK, P_IKISI].forEach((p, i) => assert.deepEqual(rozetler(p, tur), liste[i], `${tur} profil ${i + 1}`));
  }
});

test('tür yasakları: kumaşta Skinny, kargoda Skinny ve Slim hiçbir profilde rozet almaz', () => {
  for (const p of [P_YOK, P_UYLUK, P_IKISI]) {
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
  assert.ok(r.notlar.some((n) => /orta ya da yüksek bel/.test(n)));
  const y = K.kalipRozetleri(P_UYLUK, 'jean');
  assert.equal(y.bel, false);
  assert.ok(y.kartlar.every((k) => k.ekSatir === null));
  assert.deepEqual(y.sira, K.PANTOLON_KALIPLARI.map((k) => k.id));
});

test('ölçü yoksa rozet yok, "ölç" düğmesi', () => {
  for (const o of [{}, { kalca: 104 }, { uyluk: 64 }]) {
    const r = K.kalipRozetleri(o, 'jean');
    assert.equal(r.olcuYok, true);
    assert.equal(r.eylem, 'Uyluk ve kalçanı ölç, sana uygun kalıbı gösterelim');
    assert.ok(r.kartlar.every((k) => k.rozet === null && !k.vurgu));
  }
});

test('boy notu: boy ≥ 185 ve iç bacak ≥ 86', () => {
  assert.equal(K.boyNotu({ boy: 185, icBacak: 86 }), 'L34 ya da L36 ara; çoğu mağazada standart boy L32.');
  assert.equal(K.boyNotu({ boy: 184.9, icBacak: 90 }), null);
  assert.equal(K.boyNotu({ boy: 190, icBacak: 85.9 }), null);
  assert.ok(K.kalipRozetleri({ ...P_YOK, boy: 188, icBacak: 88 }).notlar.includes(K.METIN.boyNot));
});

test('genel jean W: W30 sınırları, boşluk orta noktadan bölünür, W42/W44 geçişi, dış sınırlar', () => {
  const w = (b) => K.genelJeanW(b)?.w;
  assert.equal(w(78), 30);
  assert.equal(w(81), 30);
  assert.equal(w(81.9), 30);
  assert.equal(w(82), 32);
  assert.equal(w(86), 32);
  assert.equal(w(111), 42);
  assert.equal(w(111.9), 42);
  assert.equal(w(112), 44);
  assert.equal(w(116), 44);
  assert.equal(w(121), 46);
  assert.equal(K.genelJeanW(77).disari, null, 'alt sınır yarım boşluk uzar');
  assert.equal(K.genelJeanW(76.9).disari, 'kucuk');
  assert.equal(K.genelJeanW(122).disari, 'buyuk');
  const r = K.genelJeanW(95);
  assert.equal(r.w, 36);
  assert.equal(r.yaklasik, true);
  assert.equal(r.dogrulandi, false);
  assert.equal(K.genelJeanW(null), null);
});

test('jean L: 76/81/86/91 cm → L30/L32/L34/L36; TR numara ≈ W + 16', () => {
  assert.deepEqual([76, 81, 86, 91].map(K.jeanL), [30, 32, 34, 36]);
  assert.equal(K.jeanL(undefined), null);
  assert.deepEqual([30, 36, 42, 44, 46].map(K.trNumara), [46, 52, 58, 60, 62]);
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
    assert.ok(!/kaçınmal|göbekli/i.test(m), 'yargılayıcı dil: ' + m);
  }
  assert.equal(K.PANTOLON_KALIPLARI.length, 7);
  for (const k of K.PANTOLON_KALIPLARI) {
    assert.deepEqual(Object.keys(k.profil), ['bel', 'uyluk', 'diz', 'paca']);
    assert.ok(k.paca[0] < k.paca[1] && k.paca[0] >= 14 && k.paca[1] <= 26, k.id);
  }
});
