// Apple Sağlık'ın dışa aktarma dosyası (js/appleDosya.js): ZIP ve xml akışı, kaynak çakışması, birimler, hcVeri ile uyum.
// Bütün veriler uydurmadır; dosyalar sınamanın içinde kurulur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deflateRawSync, crc32 } from 'node:zlib';

const depo = {};
globalThis.localStorage = { getItem: (k) => depo[k] ?? null, setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const hv = await import('../js/hcVeri.js');
const { appleDosyaOku } = await import('../js/appleDosya.js');

// ---------- ZIP kurucu: [[ad, içerik, { duz, zip64, yontem, bayrak }]]
function zip(girdiler) {
  const govde = [], dizin = [];
  let yer = 0, buyuk = false;
  for (const [ad, icerik, a = {}] of girdiler) {
    const ham = Buffer.from(icerik), b = a.duz ? ham : deflateRawSync(ham), adB = Buffer.from(ad), y = Buffer.alloc(26), ek = Buffer.alloc(9, 7); // yerel başlığın ek alanı dizindekinden farklı olabilir
    ek.writeUInt16LE(0x5455, 0); ek.writeUInt16LE(5, 2);
    y.writeUInt16LE(20, 0); y.writeUInt16LE(a.bayrak || 0x800, 2); y.writeUInt16LE(a.yontem ?? (a.duz ? 0 : 8), 4); y.writeUInt32LE(crc32(ham), 10); y.writeUInt32LE(b.length, 14); y.writeUInt32LE(ham.length, 18); y.writeUInt16LE(adB.length, 22);
    const dy = Buffer.from(y), d = Buffer.alloc(14);
    let dEk = Buffer.alloc(0);
    y.writeUInt16LE(ek.length, 24); d.writeUInt32LE(yer, 10);
    if (a.zip64) {
      buyuk = true; dEk = Buffer.alloc(28);
      dEk.writeUInt16LE(1, 0); dEk.writeUInt16LE(24, 2); dEk.writeBigUInt64LE(BigInt(ham.length), 4); dEk.writeBigUInt64LE(BigInt(b.length), 12); dEk.writeBigUInt64LE(BigInt(yer), 20);
      dy.fill(255, 14, 22); dy.writeUInt16LE(28, 24); d.fill(255, 10);
    }
    const p = Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), y, adB, ek, b]);
    dizin.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), dy, d, adB, dEk);
    govde.push(p); yer += p.length;
  }
  const g = Buffer.concat(dizin), n = girdiler.length, son = Buffer.alloc(22), ara = [];
  son.writeUInt32LE(0x06054b50, 0); son.writeUInt16LE(n, 8); son.writeUInt16LE(n, 10); son.writeUInt32LE(g.length, 12); son.writeUInt32LE(yer, 16);
  if (buyuk) {
    const a = Buffer.alloc(56), l = Buffer.alloc(20);
    son.fill(255, 8, 20);
    a.writeUInt32LE(0x06064b50, 0); a.writeBigUInt64LE(44n, 4); a.writeBigUInt64LE(BigInt(n), 24); a.writeBigUInt64LE(BigInt(n), 32); a.writeBigUInt64LE(BigInt(g.length), 40); a.writeBigUInt64LE(BigInt(yer), 48);
    l.writeUInt32LE(0x07064b50, 0); l.writeBigUInt64LE(BigInt(yer + g.length), 8); l.writeUInt32LE(1, 16);
    ara.push(a, l);
  }
  return new Blob([...govde, g, ...ara, son]);
}

// ---------- Uydurma kayıtlar (Apple'ın yazımıyla)
const BASLIK = `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE HealthData [
<!-- HealthKit Export Version: 14 -->
<!ELEMENT HealthData (ExportDate,Me,(Record|Correlation|Workout)*)>
<!ATTLIST Record type CDATA #REQUIRED>
<!-- Note: Any Records that appear as children of a correlation also appear as top-level records in this document. -->
]>
<HealthData locale="tr_TR">
 <ExportDate value="2026-12-22 12:00:00 +0300"/>
`;
const belge = (...l) => BASLIK + l.flat().join('\n') + '\n</HealthData>\n';
const CIHAZ = { Watch: ' device="&lt;&lt;HKDevice: 0x1&gt;, name:Apple Watch, manufacturer:Apple Inc., model:Watch, hardware:Watch7,1&gt;"', iPhone: ' device="&lt;&lt;HKDevice: 0x2&gt;, name:iPhone, manufacturer:Apple Inc., model:iPhone, hardware:iPhone16,1&gt;"' };
const SAAT = ['Deneme’nin Apple\u00a0Watch’u', CIHAZ.Watch], TEL = ['Deneme iPhone', CIHAZ.iPhone];
const an = (x) => (x.length > 16 ? x : `${x}:00 +0300`);
const kayit = (tip, bas, son, value, unit = 'count', [kaynak, cihaz] = SAAT, ic = '') => ` <Record type="${/^HK/.test(tip) ? tip : 'HKQuantityTypeIdentifier' + tip}" sourceName="${kaynak}" sourceVersion="11.1"${cihaz} unit="${unit}" creationDate="${an(son)}" startDate="${an(bas)}" endDate="${an(son)}" value="${value}"${ic ? `>\n${ic}\n </Record>` : '/>'}`;
const uyku = (bas, son, evre, k) => kayit('HKCategoryTypeIdentifierSleepAnalysis', bas, son, 'HKCategoryValueSleepAnalysis' + evre, '', k);
const oku = (metin, a) => appleDosyaOku(typeof metin === 'string' ? new Blob([metin]) : metin, { enEski: 0, ...a });
const ADIM = belge(kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 500)), BES = [{ t: '2026-12-21', deger: 500 }];

test('ZIP: düz, sıkıştırılmış, ZIP64; yerelleştirilmiş ad, _cda ve başka xml seçilmez; çıplak xml de olur', async () => {
  const cda = '<?xml version="1.0"?>\n<ClinicalDocument>' + '<a/>'.repeat(5000) + '</ClinicalDocument>';
  for (const a of [{}, { duz: true }, { zip64: true }, { zip64: true, duz: true }]) for (const ad of ['apple_health_export/export.xml', 'apple_health_export/dışa aktarılan.xml', 'エクスポート.XML']) {
    const z = zip([['apple_health_export/export_cda.xml', cda, a], ['apple_health_export/baska.xml', cda, a], ['__MACOSX/._export.xml', cda, a], ['apple_health_export/workout-routes/x.gpx', '<gpx/>', a], [ad, ADIM, a]]);
    assert.deepEqual((await oku(z)).adim, BES, ad + JSON.stringify(a));
  }
  assert.deepEqual((await oku(ADIM)).adim, BES);
  assert.deepEqual((await oku('\ufeff' + ADIM)).adim, BES);
});

test('parça sınırı: etiket, tarih ve iki baytlık harf nerede bölünürse bölünsün aynı sonuç', async () => {
  const metin = belge(kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 500), kayit('BodyMass', '2026-12-21 08:00', '2026-12-21 08:00', 82.4, 'kg', ['Akıllı Ölçü &amp; Tartı &#8220;ğ&#x201D;', '']));
  const beklenen = await oku(metin), ham = new TextEncoder().encode(metin);
  assert.equal(beklenen.kilo[0].kaynakAd, 'Akıllı Ölçü & Tartı “ğ”');
  for (const boy of [1, 7, 64, 333]) { // 256 KB'lik okumayı küçük parçalara bölen dosya
    const asil = globalThis.TextDecoder;
    globalThis.TextDecoder = class extends asil { decode(b, o) { if (!o?.stream || b.length <= boy) return super.decode(b, o); let m = ''; for (let i = 0; i < b.length; i += boy) m += super.decode(b.subarray(i, i + boy), o); return m; } };
    try { assert.deepEqual(await oku(new Blob([ham])), beklenen); } finally { globalThis.TextDecoder = asil; }
  }
  for (let pay = 0; pay < 700; pay += 13) { // gerçek sınır: kayıtlar 262144. baytın iki yanına kayar
    const dolgu = '<!-- ' + 'x'.repeat(262144 - 700 - new TextEncoder().encode(BASLIK).length + pay) + ' -->\n';
    assert.deepEqual(await oku(metin.replace(BASLIK, BASLIK + dolgu)), beklenen, String(pay));
  }
});

test('adım: saatin kapsadığı sürede telefon sayılmaz, kalanı oranla eklenir; saatin kendi kayıtları toplanır', async () => {
  const r = await oku(belge(
    kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 900, 'count', TEL), // bütünüyle saatin içinde
    kayit('StepCount', '2026-12-21 10:15', '2026-12-21 10:25', 100, 'count', TEL), // yarısı saatin içinde: 50
    kayit('StepCount', '2026-12-21 18:00', '2026-12-21 18:10', 300, 'count', TEL), // saat takılı değil
    kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:12', 1000), kayit('StepCount', '2026-12-21 10:12', '2026-12-21 10:20', 500),
    kayit('StepCount', '2026-12-21 18:00', '2026-12-21 18:10', 280, 'count', ['Başka Uygulama', '']), // telefondan sonra gelir
    kayit('StepCount', '2026-12-21 10:05', '2026-12-21 10:05', 40, 'count', TEL), // süresiz kayıt, saatin içinde
    kayit('StepCount', '2026-12-22 09:00', '2026-12-22 09:00', 70, 'count', TEL),
  ));
  assert.deepEqual(r.adim, [{ t: '2026-12-21', deger: 1850 }, { t: '2026-12-22', deger: 70 }]);
});

test('adı değiştirilmiş saat cihaz bilgisinden tanınır; Sağlık’a elle yazılan en önceliklidir', async () => {
  const r = await oku(belge(kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 900, 'count', TEL), kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 800, 'count', ['Kolumdaki', CIHAZ.Watch]),
    kayit('StepCount', '2026-12-22 10:00', '2026-12-22 10:10', 900), kayit('StepCount', '2026-12-22 10:00', '2026-12-22 10:10', 700, 'count', ['Sağlık', ''])));
  assert.deepEqual(r.adim.map((x) => x.deger), [800, 700]);
});

test('mesafe, aktif enerji ve kat birimleriyle gün gün', async () => {
  const g = ['2026-12-21 10:00', '2026-12-21 10:30'], h = ['2026-12-21 11:00', '2026-12-21 11:30'], k = ['2026-12-21 12:00', '2026-12-21 12:30'];
  const r = await oku(belge(kayit('DistanceWalkingRunning', ...g, 2.5, 'km'), kayit('DistanceWalkingRunning', ...h, 1, 'mi'), kayit('DistanceWalkingRunning', ...k, 300, 'm'),
    kayit('ActiveEnergyBurned', ...g, 100, 'kcal'), kayit('ActiveEnergyBurned', ...h, 50, 'Cal'), kayit('ActiveEnergyBurned', ...k, 418.4, 'kJ'), kayit('FlightsClimbed', ...g, 3), kayit('FlightsClimbed', ...h, 2), kayit('BasalEnergyBurned', ...g, 999, 'kcal')));
  assert.deepEqual([r.mesafe, r.aktifKalori, r.kat].map((l) => l.map((x) => x.deger)), [[4409], [250], [5]]);
});

test('uyku: evreler, saat ile telefonun çakışması; biçim hcVeri’ye uyar', async () => {
  const r = await oku(belge(uyku('2026-12-20 23:00', '2026-12-21 07:30', 'InBed', TEL), uyku('2026-12-20 23:30', '2026-12-21 07:00', 'AsleepUnspecified', TEL),
    uyku('2026-12-20 23:30', '2026-12-21 02:00', 'AsleepCore'), uyku('2026-12-21 02:00', '2026-12-21 03:00', 'AsleepDeep'), uyku('2026-12-21 03:00', '2026-12-21 03:30', 'Awake'), uyku('2026-12-21 03:30', '2026-12-21 07:00', 'AsleepREM'),
    uyku('2026-12-21 23:10', '2026-12-22 06:10', 'Asleep', TEL)));
  assert.deepEqual(r.uyku.map((x) => [x.t, x.dk, x.sourceId, x.sourceName]), [['2026-12-21', 420, 'com.apple.health', 'Apple Watch'], ['2026-12-22', 420, 'com.apple.health', 'iPhone']]);
  assert.equal(typeof r.uyku[0].startDate, 'string');
  const s = {};
  assert.equal(hv.uykuBirlestir(s, r.uyku), 2);
  assert.deepEqual(s.saglikVeri.uyku[0], { t: '2026-12-21', yatis: '23:30', kalkis: '07:00', saat: 7, kaynak: 'hc', kaynakAd: 'Apple Watch', derin: 14, rem: 50, evre: { d: 60, r: 210, h: 150, u: 30, c: 'h150 d60 u30 r210' } });
  assert.equal(s.saglikVeri.uyku[1].yatis, '23:10');
  assert.deepEqual(r.ozet, { gece: 2, gun: 2, ilk: '2026-12-21', son: '2026-12-22' });
});

test('gün, kaydın yazıldığı yerin saatine göredir; bozuk tarih atlanır', async () => {
  const r = await oku(belge(kayit('StepCount', '2026-12-21 23:50:00 +0300', '2026-12-21 23:55:00 +0300', 10), kayit('StepCount', '2026-12-22 00:05:00 +0300', '2026-12-22 00:06:00 +0300', 20), kayit('StepCount', '2026-07-01 00:10:00 -0400', '2026-07-01 00:20:00 -0400', 30),
    kayit('StepCount', '2026-13-45 00:10:00 +0300', '2026-12-22 00:20:00 +0300', 99), kayit('StepCount', 'dün', 'bugün', 99), kayit('StepCount', '2099-01-01 00:10', '2099-01-01 00:20', 99)));
  assert.deepEqual(r.adim, [{ t: '2026-07-01', deger: 30 }, { t: '2026-12-21', deger: 10 }, { t: '2026-12-22', deger: 20 }]);
});

test('nabız, dinlenme nabzı, HRV, oksijen, yağ, solunum, VO2, kilo: birim ve aralık', async () => {
  const b = ['2026-12-21 08:00', '2026-12-21 08:00'], c = ['2026-12-21 08:05', '2026-12-21 08:05'];
  const r = await oku(belge(kayit('HeartRate', ...b, 60, 'count/min', SAAT, '  <MetadataEntry key="HKMetadataKeyHeartRateMotionContext" value="0"/>'), ...Array(5).fill(kayit('HeartRate', ...c, 120, 'count/min')), kayit('HeartRate', ...c, 900, 'count/min'),
    kayit('RestingHeartRate', ...b, 58, 'count/min'), kayit('HeartRateVariabilitySDNN', ...b, 41.256, 'ms', SAAT, '  <HeartRateVariabilityMetadataList>\n   <InstantaneousBeatsPerMinute bpm="63" time="08.00.01,02"/>\n  </HeartRateVariabilityMetadataList>'),
    kayit('OxygenSaturation', ...b, 0.97, '%'), kayit('OxygenSaturation', ...c, 95, '%'), kayit('BodyFatPercentage', ...b, 0.253, '%'), kayit('RespiratoryRate', ...b, 14, 'count/min'), kayit('RespiratoryRate', ...c, 15, 'count/min'), kayit('VO2Max', ...b, 41.27, 'mL/min·kg'),
    kayit('BodyMass', ...b, 82.4, 'kg', ['Tartı', '']), kayit('BodyMass', ...c, 180, 'lb', ['Tartı', '']), kayit('BodyMass', ...c, 5, 'kg')));
  assert.deepEqual(r.nabiz, [{ t: '2026-12-21', min: 60, ort: 90, max: 120 }]);
  assert.deepEqual([r.dinlenmeNabiz, r.hrv, r.spo2, r.yag].map((l) => l.map((x) => x.value)), [[58], [41.26], [97, 95], [25.3]]);
  assert.deepEqual([r.solunum, r.vo2], [[{ t: '2026-12-21', deger: 14.5 }], [{ t: '2026-12-21', deger: 41.3 }]]);
  assert.deepEqual(r.kilo.map((x) => [x.t, x.kg, x.kaynakAd, new Date(x.zaman).getHours()]), [['2026-12-21', 82.4, 'Tartı', 8], ['2026-12-21', 81.65, 'Tartı', 8]]);
  const s = {};
  assert.equal(hv.nabizBirlestir(s, r.dinlenmeNabiz) + hv.yagBirlestir(s, r.yag) + hv.gostergeBirlestir(s, r, '2026-12-22'), 4);
  assert.deepEqual([s.saglikVeri.nabiz[0].deger, s.saglikVeri.yagTarti[0].yuzde, s.hcGosterge.spo2[0].deger, s.saglikVeri.nabiz[0].t], [58, 25.3, 96, '2026-12-21']);
});

test('tansiyon: büyük ve küçük eşlenir, Correlation içindeki yineleme bir kez sayılır', async () => {
  const b = ['2026-12-21 08:00', '2026-12-21 08:00'], iki = [kayit('BloodPressureSystolic', ...b, 121, 'mmHg', ['Ölçer', '']), kayit('BloodPressureDiastolic', ...b, 79, 'mmHg', ['Ölçer', ''])];
  const r = await oku(belge(iki, kayit('BloodPressureSystolic', '2026-12-21 09:00', '2026-12-21 09:00', 130, 'mmHg'), ` <Correlation type="HKCorrelationTypeIdentifierBloodPressure" sourceName="Ölçer" startDate="${an(b[0])}" endDate="${an(b[0])}">`, iki, ' </Correlation>'));
  assert.deepEqual(r.tansiyon.map((x) => [x.systolic, x.diastolic]), [[121, 79]]);
  const s = {};
  assert.equal(hv.tansiyonBirlestir(s, r.tansiyon), 1);
  assert.deepEqual(s.saglikVeri.tansiyon, [{ t: '2026-12-21', zaman: '08:00', buyuk: 121, kucuk: 79, kaynak: 'hc', kaynakAd: 'Ölçer' }]);
});

test('egzersiz: eski ve yeni biçim, kapalı alan, aynı antrenmanı iki uygulama yazınca tek kayıt', async () => {
  const w = (tur, b, s, ek = '', ic = null, k = SAAT) => ` <Workout workoutActivityType="HKWorkoutActivityType${tur}" duration="30.5" durationUnit="min"${ek} sourceName="${k[0]}"${k[1]} creationDate="${an(s)}" startDate="${an(b)}" endDate="${an(s)}"${ic == null ? '/>' : `>\n${ic}\n </Workout>`}`;
  const r = await oku(belge(w('Running', '2026-12-20 10:00', '2026-12-20 10:31', ' totalDistance="5" totalDistanceUnit="km" totalEnergyBurned="1255.2" totalEnergyBurnedUnit="kJ"'),
    w('Cycling', '2026-12-21 10:00', '2026-12-21 10:40', '', '  <MetadataEntry key="HKIndoorWorkout" value="1"/>\n  <WorkoutStatistics type="HKQuantityTypeIdentifierBasalEnergyBurned" sum="40" unit="kcal"/>\n  <WorkoutStatistics type="HKQuantityTypeIdentifierActiveEnergyBurned" sum="210.4" unit="kcal"/>'),
    w('Cycling', '2026-12-21 10:01', '2026-12-21 10:39', '', null, ['Başka Uygulama', '']), w('Flexibility', '2026-12-22 10:00', '2026-12-22 10:20'),
    kayit('HeartRate', '2026-12-22 10:00', '2026-12-22 10:00', 80, 'count/min', SAAT, '  <MetadataEntry key="HKIndoorWorkout" value="1"/>')));
  assert.deepEqual(r.egzersiz.map((x) => [x.workoutType, x.duration, x.totalEnergyBurned, x.sourceName]), [['running', 1830, 300, 'Apple Watch'], ['indoorCycling', 1830, 210, 'Apple Watch'], ['stretching', 1830, undefined, 'Apple Watch']]);
  const s = { gunler: {}, profil: { kilo: 80 } };
  assert.equal(hv.egzersizBirlestir(s, r.egzersiz), 3);
  assert.deepEqual(Object.entries(s.gunler).sort().map(([t, g]) => [t, g.hareket[0].tip, g.hareket[0].dk, g.hareket[0].saat]), [['2026-12-20', 'kosu', 31, '10:00'], ['2026-12-21', 'kondisyon-bisiklet', 31, '10:00'], ['2026-12-22', 'yoga', 31, '10:00']]);
  assert.equal(hv.egzersizBirlestir(s, r.egzersiz), 0);
});

test('enEski: eskiler atlanır, ilk gün ve sınır gecesi yarım kalmaz; varsayılan son 365 gün', async () => {
  const m = belge(kayit('StepCount', '2026-12-19 10:00', '2026-12-19 10:10', 1), kayit('StepCount', '2026-12-20 01:00', '2026-12-20 01:10', 2), uyku('2026-12-18 23:00', '2026-12-19 07:00', 'AsleepCore'), uyku('2026-12-19 23:00', '2026-12-20 07:00', 'AsleepCore'));
  for (const enEski of ['2026-12-20', new Date(2026, 11, 20, 15), new Date(2026, 11, 20, 15).getTime()]) {
    const r = await oku(m, { enEski });
    assert.deepEqual([r.adim, r.uyku.map((x) => [x.t, x.dk])], [[{ t: '2026-12-20', deger: 2 }], [['2026-12-20', 480]]]);
  }
  const g = (n) => { const d = new Date(Date.now() - n * 86400000), p = (x) => String(x).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} 10:00`; };
  assert.equal((await appleDosyaOku(new Blob([belge(kayit('StepCount', g(400), g(400), 5), kayit('StepCount', g(300), g(300), 6))]))).adim.length, 1);
});

test('hatalar: başka dosya, yarım ve bozuk dosya, parolalı ZIP; hepsi kısa Türkçe cümle', async () => {
  const z = Buffer.from(await zip([['apple_health_export/export.xml', belge(Array.from({ length: 3000 }, (_, i) => kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', i)))]]).arrayBuffer());
  for (const [d, re] of [['merhaba', /dışa aktarma dosyası değil/], ['', /dışa aktarma dosyası değil/], ['<html><body></body></html>', /dışa aktarma dosyası değil/], ['<?xml version="1.0"?>', /dışa aktarma dosyası değil/], [zip([['a/x.json', '{}']]), /dışa aktarma dosyası değil/], [zip([['a/export_cda.xml', '<ClinicalDocument/>']]), /dışa aktarma dosyası değil/],
    [ADIM.slice(0, -20), /bozuk/], [new Blob([z.subarray(0, z.length - 60)]), /bozuk/], [new Blob([z.subarray(0, 400), Buffer.alloc(400, 0xff), z.subarray(800)]), /bozuk/], [BASLIK + 'x'.repeat(3e6), /bozuk/], [zip([['export.xml', ADIM, { bayrak: 1 }]]), /parolalı/], [zip([['export.xml', ADIM, { yontem: 12 }]]), /açamıyor/]]) {
    await assert.rejects(oku(d), (e) => re.test(e.message), String(re));
  }
  const kapali = { size: 9, slice: () => ({ arrayBuffer: async () => { throw Object.assign(new Error('x'), { name: 'NotReadableError' }); } }) };
  await assert.rejects(appleDosyaOku(kapali), /Dosya okunamadı/);
});

test('DecompressionStream yoksa ZIP için ne yapılacağı söylenir, xml yine okunur', async () => {
  const asil = globalThis.DecompressionStream;
  try {
    globalThis.DecompressionStream = class { constructor() { throw new TypeError('deflate-raw yok'); } };
    await assert.rejects(oku(zip([['export.xml', ADIM]])), /en büyük \.xml/);
    assert.deepEqual((await oku(ADIM)).adim, BES);
  } finally { globalThis.DecompressionStream = asil; }
});

test('40 MB’lik dosya akışla: hiçbir okuma 256 KB’ı, hiçbir metin parçası 1 MB’ı aşmaz; ilerleme artar', async () => {
  const blok = Array.from({ length: 1000 }, (_, i) => kayit('HeartRate', `2026-12-21 ${String(i % 24).padStart(2, '0')}:00`, '2026-12-21 23:59', 60 + (i % 40), 'count/min')).join('\n') + '\n', tekrar = Math.ceil(40e6 / Buffer.byteLength(blok));
  const metin = Buffer.concat([Buffer.from(BASLIK), ...Array(tekrar).fill(Buffer.from(blok)), Buffer.from(kayit('StepCount', '2026-12-21 10:00', '2026-12-21 10:10', 500) + '\n</HealthData>')]);
  for (const b of [new Blob([metin]), zip([['apple_health_export/dışa aktarılan.xml', metin]])]) {
    let enBuyuk = 0;
    const l = [], sarili = { size: b.size, slice: (x, y) => { enBuyuk = Math.max(enBuyuk, y - x); return b.slice(x, y); } };
    const r = await oku(sarili, { ilerleme: (x) => l.push(x) });
    assert.deepEqual([r.adim, r.nabiz[0].min, r.nabiz[0].max], [BES, 60, 99]);
    assert.ok(enBuyuk <= 262144, String(enBuyuk));
    assert.ok(l.at(-1) === 1 && l.every((x, i) => x > 0 && x <= 1 && (!i || x > l[i - 1])));
  }
});

test('eski Safari sözdizimi: düzenli ifadede geriye bakış yok; ortak modül hiçbir modül almaz', () => {
  for (const f of ['appleDosya', 'appleVeri', 'iphoneSaglik']) assert.doesNotMatch(readFileSync(new URL(`../js/${f}.js`, import.meta.url), 'utf8'), /\(\?<[=!]/);
  assert.doesNotMatch(readFileSync(new URL('../js/appleVeri.js', import.meta.url), 'utf8'), /^import|\bimport\(|document|window/m);
});
