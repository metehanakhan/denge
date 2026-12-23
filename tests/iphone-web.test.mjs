// iPhone'da web sürümü: Apple Sağlık metni (js/iphoneSaglik.js), takvim hatırlatması (js/takvimHatirlat.js), anlatım sırası (js/iphone.js),
// açılış görselleri ve internetsiz listesi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const depo = new Map();
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
Object.assign(globalThis, {
  localStorage: { getItem: (k) => depo.get(k) ?? null, setItem: (k, v) => depo.set(k, String(v)), removeItem: (k) => depo.delete(k) },
  window: Object.assign(globalThis.window || {}, { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), dispatchEvent() {} }),
  document: globalThis.document || { addEventListener() {}, documentElement: { style: {}, dataset: {}, classList: { add() {} } }, querySelector: () => null, querySelectorAll: () => [], hidden: false },
});
const oku = (y) => readFileSync(new URL('../' + y, import.meta.url), 'utf8');
const S = await import('../js/iphoneSaglik.js');
const T = await import('../js/takvimHatirlat.js');
const I = await import('../js/iphone.js');
const { store } = await import('../js/store.js');
const SIMDI = new Date(2026, 11, 22, 12);

test('tarih ve sayı: ISO, Türkçe ve İngilizce yazım', () => {
  for (const m of ['2026-12-21T07:10:00+03:00', '2026-12-21T07:10:00+0300']) assert.equal(+S.tarihCoz(m), Date.UTC(2026, 11, 21, 4, 10));
  for (const m of ['21 Ara 2026 07:10', '21 Aralık 2026 07:10', '21.12.2026 07:10', '21.12.2026 07.10:00']) assert.equal(+S.tarihCoz(m), +new Date(2026, 11, 21, 7, 10), m);
  assert.equal(S.tarihCoz('dün'), null);
  for (const [m, n] of [['8.432', 8432], ['8,432', 8432], ['8432 adım', 8432], ['12.408,6', 12409], ['950', 950], ['8432.4', 8432]]) assert.equal(S.sayiCoz(m, true), n, m);
  for (const [m, n] of [['82,4 kg', 82.4], ['82.4', 82.4], ['82', 82]]) assert.equal(S.sayiCoz(m), n, m);
  assert.ok(Math.abs(S.sayiCoz('181.7 lb') - 82.42) < 0.01);
  assert.equal(S.sayiCoz('yok'), null);
});
test('evre adları telefonun Türkçesiyle ve İngilizceyle', () => {
  assert.deepEqual(['Yüzeyel', 'Derin', 'REM', 'Uykuda', 'Yatakta', 'Uyanık', 'Core', 'Deep', 'Asleep', 'In Bed', 'Awake', 'x'].map(S.evreCoz), ['hafif', 'derin', 'rem', 'uyku', 'yatak', 'uyanik', 'hafif', 'derin', 'uyku', 'yatak', 'uyanik', null]);
});
test('metin okunur; bozuk, gelecek ve tanınmayan satır atlanır; aynı günün büyüğü kalır', () => {
  const v = S.coz(`KILOA1
A|2026-12-21T00:00:00|2026-12-22T00:00:00|8.432|Watch
A|2026-12-21T00:00:00|2026-12-22T00:00:00|7.000|iPhone
A|2027-02-01T00:00:00||9000|x
A|bozuk||12|x
<script>|1|2|3
K|2026-12-20T08:00:00|2026-12-20T08:00:00|82,4 kg|Tartı
K|2026-12-19T08:00:00||999|Tartı`, SIMDI);
  assert.deepEqual(v.adim, [{ t: '2026-12-21', deger: 8432 }]);
  assert.equal(v.kilo.length, 1); assert.equal(v.kilo[0].kg, 82.4);
  assert.ok(Object.values(S.coz('merhaba')).every((l) => Array.isArray(l) && !l.length));
});
test('uyku: saat ile telefonun çakışan kayıtları toplanmaz, yatakta geçen süre uyku sayılmaz, uyanılan güne yazılır', () => {
  const v = S.coz(`U|2026-12-20T23:00:00|2026-12-21T07:30:00|Yatakta|iPhone
U|2026-12-20T23:30:00|2026-12-21T07:00:00|Uykuda|iPhone
U|2026-12-20T23:30:00|2026-12-21T02:00:00|Yüzeyel|Apple Watch
U|2026-12-21T02:00:00|2026-12-21T03:00:00|Derin|Apple Watch
U|2026-12-21T03:00:00|2026-12-21T03:30:00|Uyanık|Apple Watch
U|2026-12-21T03:30:00|2026-12-21T07:00:00|REM|Apple Watch
U|2026-12-21T14:00:00|2026-12-21T15:30:00|Uykuda|iPhone`, SIMDI);
  const g = S.geceler(v.uyku);
  assert.equal(g.length, 1);
  assert.equal(g[0].t, '2026-12-21'); assert.equal(g[0].dk, 420); assert.equal(g[0].sourceName, 'Apple Watch');
  assert.deepEqual(g[0].stages.map((x) => [x.stage, x.durationMinutes]), [['awake', 30], ['deep', 60], ['rem', 210]]);
});
test('aktarma: elle girilen kayıt korunur, ikinci kez aktarınca değişen yok', () => {
  store.sifirla();
  store.guncelle((s) => { s.gunler['2026-12-20'] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 5000 }; });
  const s = store.get(), v = S.coz(`A|2026-12-20T00:00:00||9000|x\nA|2026-12-21T00:00:00||8432|x\nU|2026-12-20T23:30:00|2026-12-21T07:00:00|Uykuda|x\nK|2026-12-21T08:00:00||82,4|x`, SIMDI);
  assert.ok(S.aktar(s, v) >= 3);
  assert.equal(s.gunler['2026-12-20'].adim, 5000); assert.equal(s.gunler['2026-12-21'].adim, 8432);
  assert.equal(s.saglikVeri.uyku.at(-1).saat, 7.5); assert.equal(s.tarti.at(-1).kg, 82.4);
  assert.equal(S.aktar(s, v), 0);
  store.sifirla();
});
test('yeni satırlar: nabız, HRV, oksijen, yağ, tansiyon, mesafe, enerji, kat, solunum, VO2; birim ve aralık', () => {
  const g = '2026-12-21T00:00:00|2026-12-22T00:00:00', a = '2026-12-21T08:00:00|2026-12-21T08:00:00';
  const v = S.coz(`N|${a}|58 vuru/dk|Apple Watch\nH|${g}|74,6|Apple Watch\nV|${a}|41,2 ms|Apple Watch\nV|${a}|0,052|x\nO|${a}|%97|x\nO|${a}|0,95|x\nO|${a}|12|x\nY|${a}|25,3 %|Tartı\nT|${a}|121/79 mmHg|Ölçer\nT|${a}|79|x
M|${g}|5,2 km|x\nM|${g}|4,1 km|x\nM|2026-12-20T00:00:00||3 mi|x\nM|2026-12-19T00:00:00||4200|x\nM|2026-12-18T00:00:00||6,5|x\nC|${g}|1.673,6 kJ|x\nC|2026-12-20T00:00:00||420 kcal|x\nR|${g}|12|x\nS|${g}|14,25 sayı/dk|x\nX|${a}|41,27 mL/kg·min|x\nZ|${a}|1|x`, SIMDI);
  assert.deepEqual([v.dinlenmeNabiz, v.hrv, v.spo2, v.yag].map((l) => l.map((x) => x.value)), [[58], [41.2, 52], [97, 95], [25.3]]);
  assert.deepEqual(v.dinlenmeNabiz[0], { startDate: new Date(2026, 11, 21, 8).toISOString(), value: 58, sourceId: 'com.apple.health', sourceName: 'Apple Watch' });
  assert.deepEqual(v.tansiyon.map((x) => [x.systolic, x.diastolic]), [[121, 79]]);
  assert.deepEqual(v.nabiz, [{ t: '2026-12-21', ort: 75 }]);
  assert.deepEqual(S.coz(`H|${a}|60|x\nH|${a}|90|x`, SIMDI).nabiz, [{ t: '2026-12-21', min: 60, max: 90, ort: 75 }]);
  assert.deepEqual(v.mesafe.map((x) => x.deger), [6500, 4200, 4828, 5200]);
  assert.deepEqual(v.aktifKalori, [{ t: '2026-12-20', deger: 420 }, { t: '2026-12-21', deger: 400 }]);
  assert.deepEqual([v.kat[0].deger, v.solunum[0].deger, v.vo2[0].deger], [12, 14.3, 41.3]);
});
test('egzersiz satırı: Türkçe tür, süre ve kalori; aynı antrenman bir kez', () => {
  const v = S.coz(`E|2026-12-21T10:00:00|2026-12-21T10:35:00|Koşu;32 dk;250 kcal|Apple Watch\nE|2026-12-21T10:01:00|2026-12-21T10:30:00|Running|Başka\nE|2026-12-20T10:00:00|2026-12-20T11:00:00|Doğa Yürüyüşü|x\nE|2026-12-19T10:00:00||Kapalı Alanda Bisiklet;1:05:00;418,4 kJ|x\nE|2026-12-18T10:00:00||Yoga|x`, SIMDI);
  assert.deepEqual(v.egzersiz.map((x) => [x.workoutType, x.duration, x.totalEnergyBurned]), [['indoorCycling', 3900, 100], ['walking', 3600, undefined], ['running', 1920, 250]]);
});
test('aktarma: yeni türler hcVeri’ye gider, ikinci kez değişen yok; dosyadan gelen gece de kabul edilir', () => {
  store.sifirla();
  const s = store.get(), g = new Date(); g.setDate(g.getDate() - 1); g.setHours(8, 0, 0, 0);
  const a = `${g.toISOString()}|${g.toISOString()}`, v = S.coz(`N|${a}|58|x\nV|${a}|41|x\nO|${a}|97|x\nY|${a}|25,3|x\nT|${a}|121/79|x\nE|${a}|Koşu;30 dk;250 kcal|x`);
  assert.equal(S.aktar(s, v), 6); assert.equal(S.aktar(s, v), 0);
  assert.equal(s.saglikVeri.nabiz.at(-1).deger, 58); assert.equal(s.saglikVeri.tansiyon.at(-1).buyuk, 121);
  assert.equal(Object.values(s.gunler).flatMap((x) => x.hareket).find((x) => x.tip === 'kosu').dk, 30);
  assert.equal(S.aktar(s, { uyku: [{ startDate: '2026-12-20T20:00:00.000Z', endDate: '2026-12-21T04:00:00.000Z', stages: [], sourceId: 'com.apple.health', sourceName: 'Apple Watch' }] }), 1);
  assert.equal(s.saglikVeri.uyku.at(-1).saat, 8);
  store.sifirla();
});
test('takvim: tekrarlayan, uyarılı, yerel saatli ve biçimi kurallı', () => {
  const m = T.icsUret({ tarti: '08:00', aksam: '20:30', haftalik: '09:00', olmayan: '10:00', ogle: 'bozuk' }, { bugun: '2026-12-22', damga: new Date(Date.UTC(2026, 11, 22)) });
  assert.equal((m.match(/BEGIN:VEVENT/g) || []).length, 3); assert.equal((m.match(/BEGIN:VALARM/g) || []).length, 3);
  assert.match(m, /DTSTART:20261223T080000\r\n/); assert.match(m, /DTSTART:20261228T090000\r\n[\s\S]*?RRULE:FREQ=WEEKLY;BYDAY=MO/);
  assert.match(m, /SUMMARY:Günü tamamla/); assert.match(m, /Tuvaletten sonra\\, kahvaltıdan/);
  for (const l of m.split('\r\n')) assert.ok(Buffer.byteLength(l) <= 75, l);
  assert.ok(!/[^\r]\n/.test(m));
  assert.match(T.icsUret({ tarti: '08:00' }, { bugun: '2026-12-22', haftalikTarti: true }), /DTSTART:20261228T080000/);
});
test('anlatım en çok üç kez: ilk açılış, 3 gün sonra, 14 gün sonra', () => {
  assert.ok(I.sirasiMi(null, '2026-12-22', false));
  assert.ok(!I.sirasiMi({ n: 1, son: '2026-12-22' }, '2026-12-24', true)); assert.ok(I.sirasiMi({ n: 1, son: '2026-12-22' }, '2026-12-25', true));
  assert.ok(!I.sirasiMi({ n: 1, son: '2026-12-22' }, '2026-12-25', false), 'kaydı olmayana yeniden çıkmaz');
  assert.ok(!I.sirasiMi({ n: 2, son: '2026-12-01' }, '2026-12-14', true)); assert.ok(I.sirasiMi({ n: 2, son: '2026-12-01' }, '2026-12-15', true));
  assert.ok(!I.sirasiMi({ n: 3, son: '2026-01-01' }, '2026-12-22', true));
});
test('tarayıcı ayırt edilir; Android ve masaüstünde iPhone kodu inmez', () => {
  const v = (n) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/${n} Mobile/15E148 Safari/604.1`;
  assert.equal(I.tarayici(v('26.5')), 'yeni'); assert.equal(I.tarayici(v('17.5')), 'safari');
  assert.equal(I.tarayici(v('1').replace('Version/1', 'CriOS/147.0')), 'diger');
  assert.equal(I.tarayici('Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 380'), 'ic');
  assert.ok(!I.iphoneMu('Mozilla/5.0 (Linux; Android 16) Chrome/147 Mobile Safari/537.36') && I.iphoneMu(v('26.5')));
  assert.match(oku('js/app.js'), /if \(iphoneWeb\(\)\) import\('\.\/iphone\.js'\)/);
});
test('Safari\'den kopyalanan kayıt tanınır, başka metin tanınmaz', () => {
  assert.ok(I.yedekMi(store.disaAktar())); assert.ok(I.yedekMi('{"uygulama":"kiloa-sifreli"}'));
  for (const m of ['', 'merhaba', '{}', '[]', 'null', '{"a":1}']) assert.ok(!I.yedekMi(m), m);
});
test('açılış görselleri: her satırın dosyası var ve ölçüsü ekranla aynı', () => {
  const l = [...oku('index.html').matchAll(/device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\)[^>]*href="([^"]+)"/g)];
  assert.equal(l.length, 11);
  for (const [, g, y, o, f] of l) { const b = readFileSync(new URL('../' + f, import.meta.url)); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [g * o, y * o], f); }
});
test('iPhone dosyaları internetsiz listesinde', () => {
  const sw = oku('sw.js');
  for (const f of ['css/iphone.css', 'js/iphone.js', 'js/barkodOku.js', 'js/iphoneSaglik.js', 'js/takvimHatirlat.js']) { assert.ok(existsSync(new URL('../' + f, import.meta.url))); assert.ok(sw.includes(`'./${f}'`), f); }
});
test('takvim dosyasını servis çalışanı üretir: ağa istek gitmez, içerik aynen döner', async () => {
  const dinle = {}, ics = T.icsUret({ tarti: '08:00', aksam: '20:30' }, { bugun: '2026-12-22' });
  const f = new Function('self', 'location', 'caches', 'fetch', oku('sw.js') + '\nreturn 1;');
  f({ addEventListener: (ad, x) => { dinle[ad] = x; }, clients: {}, skipWaiting() {} }, { origin: 'https://ornek.test' }, {}, () => { throw new Error('ağa istek gitti'); });
  let yanit = null;
  dinle.fetch({ request: { url: `https://ornek.test/denge/kiloa-hatirlatma.ics?v=${encodeURIComponent(ics)}`, method: 'GET' }, respondWith: (r) => { yanit = r; } });
  assert.equal((await yanit).headers.get('content-type'), 'text/calendar; charset=utf-8');
  assert.equal(await (await yanit).text(), ics);
});
