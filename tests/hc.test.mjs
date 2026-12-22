// Health Connect birleştirme kuralları (js/hcVeri.js, Prompt S): saat ve tartı verisi elle girileni ezmez,
// çift sayılmaz, kalori abartısı törpülenir, uyku/nabız/tansiyon doğru yere yazılır.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const hv = await import('../js/hcVeri.js');

const bos = () => ({ profil: { kilo: 120, baslangicTarih: '2026-11-01' }, gunler: {}, tarti: [], saglikVeri: {}, hc: { bagli: true } });
const yerel = (t, s) => new Date(`${t}T${s}:00`).toISOString(); // yerel saat → ISO

test('egzersiz: saat oturumu hareket listesine "hc" kaynaklı girer; aynı gün aynı tür elle girilmişse eklenmez', () => {
  const s = bos();
  s.gunler['2026-11-28'] = { ogun: {}, hareket: [{ id: 'e1', tip: 'yuruyus', ad: 'Yürüyüş (tempolu)', dk: 30, kcal: 100 }] };
  const w = [
    { workoutType: 'walking', duration: 2400, totalEnergyBurned: 260, startDate: yerel('2026-11-28', '18:00'), endDate: yerel('2026-11-28', '18:40'), sourceName: 'com.huawei.health', platformId: 'a1' },
    { workoutType: 'running', duration: 1800, totalEnergyBurned: 250, startDate: yerel('2026-11-29', '07:10'), endDate: yerel('2026-11-29', '07:40'), sourceName: 'nl.appyhapps.healthsync', platformId: 'b2' },
    { workoutType: 'strength_training', duration: 60, startDate: yerel('2026-11-29', '09:00'), endDate: yerel('2026-11-29', '09:01'), platformId: 'c3' }, // 1 dk: gürültü
  ];
  assert.equal(hv.egzersizBirlestir(s, w), 1);
  assert.equal(s.gunler['2026-11-28'].hareket.length, 1, 'elle girilen yürüyüş varken saatinki eklenmez');
  const k = s.gunler['2026-11-29'].hareket[0];
  assert.equal(k.tip, 'kosu'); assert.equal(k.kaynak, 'hc'); assert.equal(k.kaynakAd, 'Health Sync'); assert.equal(k.dk, 30); assert.equal(k.saat, '07:10');
  // MET: (7 − 1) × 120 × 0,5 = 360; saat 250 → %25'ten fazla fark → küçüğü
  assert.equal(k.kcal, 250);
  // Tekrar eşitleme çift kayıt yapmaz
  assert.equal(hv.egzersizBirlestir(s, w), 0);
  assert.equal(s.gunler['2026-11-29'].hareket.length, 1);
  // Kullanıcı düzeltirse (kaynak elle) ya da silerse geri gelmez
  s.gunler['2026-11-29'].hareket[0] = { ...k, kaynak: undefined, dk: 25 };
  assert.equal(hv.egzersizBirlestir(s, w), 0);
  assert.equal(s.gunler['2026-11-29'].hareket[0].dk, 25);
  s.gunler['2026-11-29'].hareket = [];
  s.hc.silinen = { [k.id]: true };
  assert.equal(hv.egzersizBirlestir(s, w), 0);
  assert.equal(s.gunler['2026-11-29'].hareket.length, 0);
});

test('egzersiz kalorisi: yakın değerlerde saatinki, çok farklıysa küçüğü; saat yoksa MET', () => {
  assert.equal(hv.egzersizKcal(300, 320), 300);
  assert.equal(hv.egzersizKcal(600, 320), 320);
  assert.equal(hv.egzersizKcal(100, 320), 100);
  assert.equal(hv.egzersizKcal(undefined, 320), 320);
  assert.equal(hv.hareketTuru('EXERCISE_TYPE_BIKING_STATIONARY').id, 'kondisyon-bisiklet');
  assert.equal(hv.hareketTuru('cycling').id, 'bisiklet');
  assert.equal(hv.hareketTuru('bilinmeyen').id, 'diger');
});

test('uyku: oturum + evreler → uyanılan güne bir gece; elle girilen ya da düzeltilen gece ezilmez', () => {
  const s = bos();
  const o = [{ startDate: yerel('2026-11-28', '23:30'), endDate: yerel('2026-11-29', '07:00'), sourceName: 'com.huawei.health', sleepState: 'asleep',
    stages: [
      { startDate: yerel('2026-11-28', '23:30'), endDate: yerel('2026-11-29', '01:00'), stage: 'deep', durationMinutes: 90 },
      { startDate: yerel('2026-11-29', '03:00'), endDate: yerel('2026-11-29', '04:00'), stage: 'rem', durationMinutes: 60 },
      { startDate: yerel('2026-11-29', '04:00'), endDate: yerel('2026-11-29', '04:30'), stage: 'awake', durationMinutes: 30 },
    ] }];
  assert.equal(hv.uykuBirlestir(s, o), 1);
  const g = s.saglikVeri.uyku[0];
  assert.deepEqual([g.t, g.yatis, g.kalkis, g.saat, g.kaynak, g.kaynakAd], ['2026-11-29', '23:30', '07:00', 7, 'hc', 'Huawei Health']);
  assert.equal(g.derin, Math.round((90 / 420) * 100));
  assert.equal(g.rem, Math.round((60 / 420) * 100));
  assert.equal(hv.uykuBirlestir(s, o), 0, 'aynı veri tekrar yazılmaz');
  // Kullanıcı yatış saatini düzeltti → kaynak elle; saat verisi onu ezmez
  s.saglikVeri.uyku[0] = { ...g, yatis: '00:15', saat: 6.3, kaynak: 'elle' };
  assert.equal(hv.uykuBirlestir(s, o), 0);
  assert.equal(s.saglikVeri.uyku[0].yatis, '00:15');
});

test('uyku: öğle uykusu geceye katılmaz, gece uyanıp yeniden uyumak bölmez; aynı geceyi iki uygulama yazınca biri alınır', () => {
  const o = (b, s1, e, s2, sourceId = 'nl.appyhapps.healthsync', ek = {}) => ({ startDate: yerel(b, s1), endDate: yerel(e, s2), sourceId, ...ek });
  const s = bos();
  hv.uykuBirlestir(s, [o('2026-12-20', '23:30', '2026-12-21', '07:00'), o('2026-12-21', '14:00', '2026-12-21', '15:00')]);
  assert.deepEqual(s.saglikVeri.uyku, [{ t: '2026-12-21', yatis: '23:30', kalkis: '07:00', saat: 7.5, kaynak: 'hc', kaynakAd: 'Health Sync', sekerleme: 60 }]);
  // 02:00-03:00 uyanık: tek gece, aradaki saat uyku değil
  const b = bos();
  hv.uykuBirlestir(b, [o('2026-12-20', '23:00', '2026-12-21', '02:00'), o('2026-12-21', '03:00', '2026-12-21', '07:00')]);
  assert.deepEqual([b.saglikVeri.uyku[0].yatis, b.saglikVeri.uyku[0].kalkis, b.saglikVeri.uyku[0].saat], ['23:00', '07:00', 7]);
  // Yalnız öğle uykusu gelen gün "1 saat uyudu" diye yazılmaz (gece saati takılmamış)
  const y = bos();
  assert.equal(hv.uykuBirlestir(y, [o('2026-12-21', '14:00', '2026-12-21', '15:20')]), 0);
  // İki kaynak: evreli olan, evreler ikiye katlanmadan
  const evre = { stages: [{ startDate: yerel('2026-12-21', '00:00'), endDate: yerel('2026-12-21', '02:00'), stage: 'deep', durationMinutes: 120 }] };
  const k = bos();
  hv.uykuBirlestir(k, [o('2026-12-20', '23:30', '2026-12-21', '07:30', 'com.fitbit.FitbitMobile'), o('2026-12-20', '23:30', '2026-12-21', '07:30', undefined, evre)]);
  assert.deepEqual([k.saglikVeri.uyku.length, k.saglikVeri.uyku[0].saat, k.saglikVeri.uyku[0].derin, k.saglikVeri.uyku[0].kaynakAd], [1, 8, 25, 'Health Sync']);
});

test('kaynak adı: telefonun kendi sayacı (eski ve yeni paket adı), Google Health, Zepp', () => {
  for (const [p, ad] of [['android', 'Telefon'], ['com.android.healthconnect.phone.a1b2', 'Telefon'], ['com.fitbit.FitbitMobile', 'Google Health'], ['com.huami.watch.hmwatchmanager', 'Zepp'], ['com.xiaomi.wearable', 'Mi Fitness'], ['com.google.android.apps.fitness', 'Google Fit']]) assert.equal(hv.kaynakAdi(p), ad, p);
});

test('dinlenme nabzı: gün başına bir kayıt, elle girilen gün öncelikli; 4 haftada ≥ 3 atım düşüş tartı dışı zafer', () => {
  const s = bos();
  s.saglikVeri.nabiz = [{ t: '2026-11-03', deger: 80 }];
  const o = [];
  for (let i = 0; i < 29; i++) {
    const d = new Date(2026, 10, 2 + i, 6, 0);
    o.push({ startDate: d.toISOString(), value: i < 7 ? 78 : i > 21 ? 72 : 75, sourceName: 'com.huawei.health' });
  }
  hv.nabizBirlestir(s, o);
  assert.equal(s.saglikVeri.nabiz.find((x) => x.t === '2026-11-03').deger, 80, 'elle girilen gün');
  assert.equal(new Set(s.saglikVeri.nabiz.map((x) => x.t)).size, s.saglikVeri.nabiz.length, 'gün başına bir kayıt');
  const d = hv.nabizDususu(s, '2026-11-30');
  assert.ok(d.iyi && d.fark >= 3, JSON.stringify(d));
});

test('SpO2 ve HRV yalnızca gösterge; 3 gece üst üste %92 altı → doktora danış notu', () => {
  const s = bos();
  const gece = (t, v) => ({ startDate: yerel(t, '03:00'), value: v });
  hv.gostergeBirlestir(s, { spo2: [gece('2026-11-27', 95), gece('2026-11-28', 91), gece('2026-11-29', 90.5), gece('2026-11-30', 91.2)], hrv: [gece('2026-11-30', 42)] }, '2026-11-30');
  assert.ok(hv.spo2Dusuk(s));
  assert.equal(s.hcGosterge.hrv[0].deger, 42);
  hv.gostergeBirlestir(s, { spo2: [gece('2026-11-30', 96)] }, '2026-11-30');
  assert.equal(hv.spo2Dusuk(s), null);
});

test('vücut yağı ayrı seri, tansiyon çift eklenmez, Denge\'nin kendi yazdığı kayıt geri okunmaz', () => {
  const s = bos();
  assert.equal(hv.yagBirlestir(s, [{ startDate: yerel('2026-11-30', '07:00'), value: 34.6, sourceName: 'com.huawei.health' }]), 1);
  assert.deepEqual(s.saglikVeri.yagTarti[0], { t: '2026-11-30', yuzde: 34.6, kaynak: 'hc', kaynakAd: 'Huawei Health' });
  const bp = [{ startDate: yerel('2026-11-30', '08:15'), systolic: 132, diastolic: 84, sourceName: 'com.huawei.health' }];
  assert.equal(hv.tansiyonBirlestir(s, bp), 1);
  assert.equal(hv.tansiyonBirlestir(s, bp), 0);
  assert.equal(hv.egzersizBirlestir(s, [{ workoutType: 'walking', duration: 1800, startDate: yerel('2026-11-30', '10:00'), sourceName: 'io.github.denge.saglik' }]), 0);
});

test('tanılama ve yazma: son 7 gün özeti; yalnızca tamamlanmış ve yazılmamış günlerin öğün toplamı yazılır', () => {
  const simdi = new Date('2026-11-30T12:00:00');
  const o = [{ startDate: '2026-11-29T08:00:00Z', sourceName: 'com.huawei.health' }, { startDate: '2026-11-10T08:00:00Z', sourceName: 'x' }];
  const t = hv.taniOzeti(o, simdi);
  assert.equal(t.sayi, 1); assert.deepEqual(t.kaynaklar, ['Huawei Health']);
  const s = bos();
  const ogun = { kahvalti: [{ k: 300 }], ogle: [], aksam: [], ara: [] };
  s.gunler = { '2026-11-28': { ogun }, '2026-11-29': { ogun }, '2026-11-30': { ogun }, '2026-11-20': { ogun }, '2026-11-27': { ogun: { kahvalti: [] } } };
  s.hc.yazilan = { '2026-11-28': true };
  assert.deepEqual(hv.yazilacakGunler(s, '2026-11-30'), ['2026-11-29']);
});

test('adım (R3): saatlik birleştirme bugüne yazılır, elle girilmiş günde dokunulmaz', async () => {
  const { hcSaatlikBirlestir } = await import('../js/saglikbag.js');
  const s = { gunler: {}, profil: {} };
  const d = (h) => { const x = new Date(2026, 11, 3, h); return x.toISOString(); };
  hcSaatlikBirlestir(s, [{ startDate: d(7), value: 1200 }, { startDate: d(8), value: 2642.4 }]);
  assert.equal(s.gunler['2026-12-03'].adimSaatlik[7], 1200);
  assert.equal(s.gunler['2026-12-03'].adimSaatlik[8], 2642);
  s.gunler['2026-12-03'] = { adim: 5000, adimKaynak: 'elle' };
  hcSaatlikBirlestir(s, [{ startDate: d(9), value: 100 }]);
  assert.equal(s.gunler['2026-12-03'].adimSaatlik, undefined);
});
