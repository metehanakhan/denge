// Z6-F5 Beden takvimi: docs/bilim/beden_takvim.py vektörüyle birebir (tarih ±1 gün), demo profilde çökmeden
// çalışır, kilo artışında takvim gizli.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener = () => {};
globalThis.dispatchEvent = () => {};
globalThis.CustomEvent = class {};

const T = await import('../js/bedenTakvim.js');
const { gunEkle } = await import('../js/store.js');
const { TABLOLAR } = await import('../js/beden-tablolari.js');
const { demoVeri } = await import('../js/demo.js');
const VEKTOR = JSON.parse(readFileSync(new URL('../docs/bilim/beden-takvim-vektor.json', import.meta.url), 'utf8')).vektorler;
const tablo = (id) => TABLOLAR.find((t) => t.id === id);

test('F5 vektörü: 5 vaka beden_takvim.py ile birebir (oran, w, şimdiki beden, hedef cm; tarih ±1 gün)', () => {
  assert.equal(VEKTOR.length, 5);
  for (const v of VEKTOR) {
    const r = T.takvimHesapla({ olcumler: v.olcumler, trend: v.trend, projeksiyon: v.projeksiyon, bedenler: v.bedenler, bolge: v.bolge, cins: v.cins });
    const b = v.beklenen;
    assert.equal(r.durum, b.durum, v.ad);
    if (b.durum === 'yok') { assert.equal(r.neden, b.neden, v.ad); continue; }
    assert.equal(r.oran, b.oran, `${v.ad} oran`);
    assert.equal(r.w, b.w, `${v.ad} w`);
    assert.equal(r.oranKisisel, b.oranKisisel, `${v.ad} kişisel oran`);
    assert.equal(r.simdiki, b.simdiki, `${v.ad} şimdiki`);
    assert.equal(r.gecisler.length, b.gecisler.length, `${v.ad} geçiş sayısı`);
    b.gecisler.forEach((x, i) => {
      const y = r.gecisler[i];
      assert.equal(y.beden, x.beden, `${v.ad} ${i}`);
      assert.equal(y.hedefCm, x.hedefCm, `${v.ad} ${x.beden} hedef cm`);
      for (const k of ['gun', 'erken', 'gec']) {
        if (x[k] == null) assert.equal(y[k], null, `${v.ad} ${x.beden} ${k}`);
        else assert.ok(Math.abs(y[k] - x[k]) <= 1, `${v.ad} ${x.beden} ${k}: ${y[k]} ≠ ${x[k]} (±1)`);
      }
    });
  }
});

test('F5 kuralları: büzülme, fizyolojik sınır, 3 ölçüm / 2 kg kapısı, şimdiki beden, uzak', () => {
  // Kapı: 3 ölçüm ama trend farkı < 2 kg → varsayılan
  const tr = { '-20': 100, '-10': 99.5, 0: 98.5 };
  assert.deepEqual(T.oran([[-20, 110], [-10, 109], [0, 108]], tr, 'bel', 'e'), { oran: 0.9, w: 0, kisisel: null });
  // Dik eğim sınıra kırpılır (bel ≤ 1,5), n = 4 → w = 0,2
  const tr2 = { '-30': 104, '-20': 102, '-10': 100, 0: 98 };
  const o = T.oran([[-30, 120], [-20, 115], [-10, 110], [0, 105]], tr2, 'bel', 'e');
  assert.equal(o.kisisel, 1.5);
  assert.equal(o.w, 0.2);
  assert.ok(Math.abs(o.oran - (0.2 * 1.5 + 0.8 * 0.9)) < 1e-9);
  // w en çok 0,7 (n = 12)
  const tr3 = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [-(11 - i) * 7, 110 - i]));
  assert.equal(T.oran(Array.from({ length: 12 }, (_, i) => [-(11 - i) * 7, 120 - i]), tr3, 'karin', 'e').w, 0.7);
  // Kadın varsayılanları
  assert.equal(T.oran([[0, 100]], { 0: 80 }, 'kalca', 'k').oran, 0.8);
  // Yavaş kayıp: bir yılda geçiş yok → uzak
  const yavas = Array.from({ length: 365 }, (_, d) => [d + 1, 100 - 0.001 * (d + 1)]);
  const r = T.takvimHesapla({ olcumler: [[0, 111]], trend: { 0: 100 }, projeksiyon: { iyi: yavas, orta: yavas, kotu: yavas }, bedenler: [['L', 102, 106], ['XL', 106, 110], ['XXL', 110, 116]], bolge: 'kalca', cins: 'e' });
  assert.equal(r.durum, 'uzak');
  assert.equal(r.simdiki, 'XXL');
});

test('F5 uygulama verisi: demo profilde çökmeden çalışır, tarihler sıralı, kilo artışında takvim gizli', () => {
  const bugun = '2026-12-03';
  const s = demoVeri({ bugun: new Date(2026, 11, 3) });
  let n = 0;
  for (const [bolge, id] of [['gogus', 'hm-e-ust'], ['gogus', 'zara-e-ust'], ['bel', 'hm-e-ust'], ['karin', 'tr-e-ust'], ['kalca', 'lcw-e-pantolon'], ['pantolonBel', 'mavi-e-jean'], ['pantolonBel', 'tr-e-jean']]) {
    const r = T.bedenTakvimi(s, bolge, tablo(id), { bugun });
    assert.ok(['tamam', 'uzak', 'yok', 'veriYok'].includes(r.durum), `${bolge} ${id}: ${r.durum}`);
    if (r.durum !== 'tamam') continue;
    n++;
    assert.ok(r.oran >= T.BOLGE[bolge].sinir[0] && r.oran <= T.BOLGE[bolge].sinir[1], `${bolge} oran ${r.oran}`);
    for (const x of r.gecisler) {
      assert.match(x.tarih, /^\d{4}-\d\d-\d\d$/);
      assert.equal(x.tarih, gunEkle(bugun, x.gun));
      if (x.erken != null) assert.ok(x.erken <= x.gun, `${bolge} ${id}: erken ≤ orta`);
      if (x.gec != null) assert.ok(x.gec >= x.gun, `${bolge} ${id}: geç ≥ orta`);
    }
    for (let i = 1; i < r.gecisler.length; i++) assert.ok(r.gecisler[i].gun > r.gecisler[i - 1].gun, 'ikinci geçiş daha sonra');
  }
  assert.ok(n >= 3, `demo verisinde ${n} bölgede takvim çıktı`);
  // Kilo artıyor: son 3 haftanın tartıları her gün 0,15 kg artan
  const artan = structuredClone(s);
  const sinir = gunEkle(bugun, -21), taban = s.tarti.filter((x) => x.t <= sinir).at(-1).kg;
  artan.tarti = [...s.tarti.filter((x) => x.t <= sinir), ...Array.from({ length: 21 }, (_, i) => ({ t: gunEkle(bugun, -20 + i), kg: taban + 0.15 * (i + 1) }))];
  assert.deepEqual(T.bedenTakvimi(artan, 'gogus', tablo('hm-e-ust'), { bugun }), { durum: 'yok', neden: 'kilo artiyor', olcumSayisi: s.olcum.filter((o) => o.gogus != null).length });
  // Veri yoksa sessiz
  assert.equal(T.bedenTakvimi({ ...s, olcum: [] }, 'gogus', tablo('hm-e-ust'), { bugun }).durum, 'veriYok');
  assert.equal(T.bedenTakvimi({ ...s, tarti: [] }, 'gogus', tablo('hm-e-ust'), { bugun }).durum, 'veriYok');
});

test('F5 projeksiyon: Hall yolu iyi ≤ orta ≤ kötü kilo, 365 gün, hedefte sabit', () => {
  const s = demoVeri({ bugun: new Date(2026, 11, 3) });
  const p = T.hallProjeksiyonu(s.profil, 112);
  for (const k of ['iyi', 'orta', 'kotu']) assert.equal(p[k].length, 365);
  // Hedefe varan senaryo hedefin birkaç gram altında durur: 0,2 kg tolerans
  for (const d of [30, 120, 300]) assert.ok(p.iyi[d][1] <= p.orta[d][1] + 0.2 && p.orta[d][1] <= p.kotu[d][1] + 0.2, `gün ${d}: ${p.iyi[d][1]} / ${p.orta[d][1]} / ${p.kotu[d][1]}`);
  assert.ok(p.iyi[60][1] < p.kotu[60][1] - 1, 'ilk aylarda bant açık');
  for (const k of ['iyi', 'orta', 'kotu']) assert.ok(Math.min(...p[k].map((x) => x[1])) >= s.profil.hedefKilo - 0.5, `${k}: hedefin altına inmez`);
});
