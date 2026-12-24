// Saat verisi (24 Aralık): adımın kaynağı (saat mi telefon mu), eksik adım, yeni türler, tür başına pencere, silinen kayıt,
// durum yazıları. Veri uydurma; gerçek saat ve telefonla denenmez, eklenti sahtedir.
import test from 'node:test';
import assert from 'node:assert/strict';
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {}; globalThis.dispatchEvent ??= () => {}; globalThis.CustomEvent ??= class {};
const eklentiler = {};
globalThis.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: eklentiler };
const { store, anahtar } = await import('../js/store.js');
const sb = await import('../js/saglikbag.js');
const hv = await import('../js/hcVeri.js');
const { saatDurum, turHalleri } = await import('../js/saatDurum.js');
const { marka, markaYolu, MARKALAR, TUR_SIMGE, TUR_KISA } = await import('../js/saatMarka.js');
const { adimKaynagi } = await import('../js/calc.js');
const { sil } = await import('../js/saglik.js');
const { SIMGELER } = await import('../js/simgeler.js');

const an = (n, h, dk = 0) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, dk, 0, 0); return d; };
const adim = (n, h, value, sourceId, ek = {}) => ({ startDate: an(n, h).toISOString(), endDate: an(n, h, 30).toISOString(), value, sourceId, sourceName: sourceId, ...ek });
const GUN = (n) => anahtar(an(n, 12));
const TEL = 'com.android.healthconnect.phone.x1', SYNC = 'nl.appyhapps.healthsync';
// Sahte eklenti: örnekler türüne göre, toplama verilen günlük değerden; pencere: tür → istenen ilk an
function saglik({ ornek = {}, gunluk = {}, izin = null } = {}) {
  const h = { pencere: {}, istek: null, getPluginVersion: async () => ({ version: '8.14.1' }), isAvailable: async () => ({ available: true }), requestAuthorization: async (o) => { h.istek = o; },
    checkAuthorization: async (o) => ({ readAuthorized: o.read.filter((x) => !izin || izin.includes(x)), writeAuthorized: [] }),
    queryAggregated: async ({ dataType, bucket, startDate }) => { h.pencere[dataType] ??= startDate; return { samples: bucket === 'day' ? gunluk[dataType] || [] : [] }; },
    readSamples: async ({ dataType, startDate, endDate }) => { if (!h.pencere[dataType] || startDate < h.pencere[dataType]) h.pencere[dataType] = startDate; return { samples: (ornek[dataType] || []).filter((x) => x.startDate >= startDate && x.startDate < endDate) }; },
    queryWorkouts: async () => ({ workouts: [] }) };
  return (eklentiler.Health = h);
}
const kur = (hc = {}, ek = {}) => { store.sifirla(); store.guncelle((s) => { s.hc = { bagli: true, ...hc }; Object.assign(s, ek); }); };

test('adım kaynağı: telefonun sayacı saat sayılmaz; saat biraz geride kalsa da asıl kaynak saattir', () => {
  const g = GUN(0);
  const tel = hv.adimKaynaklari([adim(0, 9, 3000, TEL), adim(0, 10, 500, TEL)])[g];
  assert.deepEqual([tel.deger, tel.ad, tel.yer], [3500, 'Telefon', 'tel']);
  const iki = hv.adimKaynaklari([adim(0, 9, 3000, TEL), adim(0, 9, 2600, SYNC, { deviceType: 'watch' })])[g];
  assert.deepEqual([iki.deger, iki.ad, iki.yer, iki.kaynaklar.length], [3000, 'Health Sync', 'saat', 2], 'iki kaynak toplanmaz, büyüğü geçer');
  assert.equal(hv.kayitKaynagi({ sourceId: SYNC, sourceName: 'HUAWEI WATCH GT 4' }), 'Health Sync');
  assert.equal(hv.kayitKaynagi({ sourceId: 'com.bilinmeyen.app', sourceName: 'Acme Band' }), 'Acme Band');
});

test('eksik adım: öndeki uygulama az yazdıysa Health Connect toplamı yerine saatin ayrıntılı kaydı geçer; çakışan kayıt iki kez sayılmaz', () => {
  const g = GUN(0), ham = hv.adimKaynaklari([adim(0, 8, 2000, SYNC), adim(0, 12, 4000, SYNC), adim(0, 12, 4000, SYNC), adim(0, 18, 1500, SYNC)]);
  assert.equal(ham[g].deger, 7500);
  assert.equal(ham[g].saatlik[12], 4000);
  assert.equal(hv.adimBirlestir([{ t: g, deger: 3100 }], ham)[0].deger, 7500);
  assert.equal(hv.adimBirlestir([{ t: g, deger: 8000 }], ham)[0].deger, 8000, 'iki kaynağı birleştiren toplam büyükse o geçer');
  const gunBoyu = { startDate: an(0, 0).toISOString(), endDate: an(0, 23, 59).toISOString(), value: 6000, sourceId: 'com.sec.android.app.shealth' };
  assert.equal(hv.adimKaynaklari([gunBoyu, adim(0, 9, 2500, 'com.sec.android.app.shealth')])[g].deger, 6000, 'gün toplamı ile ayrıntı toplanmaz');
});

test('eşitleme: adım, nabız aralığı, mesafe, kat ve uyku gelir; kaynak yazılır; hiç gelmeyen tür 30 gün geriden okunur', async () => {
  const gun = (n, values, value) => ({ startDate: an(n, 0).toISOString(), endDate: an(n - 1, 0).toISOString(), ...(values ? { values, value: values.average } : { value }) });
  const h = saglik({
    ornek: { steps: [adim(1, 9, 5200, SYNC), adim(1, 9, 2100, TEL)], flightsClimbed: [{ ...adim(1, 9, 4, SYNC) }, { ...adim(1, 15, 6, SYNC) }], heartRate: [adim(1, 9, 70, SYNC)], distance: [adim(1, 9, 3900, SYNC)],
      sleep: [{ startDate: an(21, 23).toISOString(), endDate: an(20, 7).toISOString(), sourceId: SYNC, stages: [{ stage: 'asleep', startDate: an(21, 23).toISOString(), endDate: an(20, 7).toISOString(), durationMinutes: 480 }] }] },
    gunluk: { steps: [gun(1, null, 2100)], heartRate: [gun(1, { average: 74, min: 51, max: 139 })], distance: [gun(1, null, 3900)] },
  });
  kur({ sonSenk: an(1, 8).toISOString(), gelen: { adim: an(30, 8).toISOString() } });
  await sb.hcSenkron();
  const s = store.get(), g = s.gunler[GUN(1)];
  assert.deepEqual([g.adim, g.adimKaynakAd, g.adimKaynaklar.map((x) => x.ad)], [5200, 'Health Sync', ['Health Sync', 'Telefon']]);
  assert.deepEqual(s.hcGunluk.kalp, [{ t: GUN(1), ort: 74, min: 51, max: 139 }]);
  assert.equal(s.hcGunluk.mesafe[0].deger, 3900); assert.equal(s.hcGunluk.kat[0].deger, 10); assert.equal(s.hcGunluk.kaynak.kalp, 'Health Sync');
  const u = s.saglikVeri.uyku[0];
  assert.deepEqual([u.t, u.saat, u.derin], [GUN(20), 8, undefined], '20 gün önceki gece de geldi; evre ölçülmediyse %0 yazılmaz');
  assert.ok(new Date(h.pencere.sleep) <= an(29, 23), 'uyku hiç gelmemişti: 30 gün');
  assert.ok(s.hc.gelen.uyku && s.hc.gelen.kalp);
  await sb.hcSenkron.call(null);
});

test('yeni türler: yalnız adımı seçen kişide kendiliğinden açılmaz; eskiden bağlanmış kişide izin yok diye görünür', async () => {
  saglik({ izin: ['steps', 'sleep'] });
  kur({ oku: { adim: true, kilo: false, egzersiz: false, uyku: false, nabiz: false, hrv: false, spo2: false, yag: false, tansiyon: false } });
  assert.equal(sb.turAcik(store.get(), 'oku', 'kalp'), false);
  kur({}, { saatKur: { marka: 'samsung', yol: 'saat' } });
  await sb.hcSenkron();
  const s = store.get();
  assert.equal(s.hc.tani.kalp.izinYok, true);
  const o = saatDurum(s, marka('samsung'));
  assert.equal(o.is, 'izin');
  assert.ok(o.izinsiz.some((x) => x.id === 'kalp'));
});

test('uyku evresi: çizgi yatıştan kalkışa boşluksuz, dakikalar tutar; silinen saat gecesi geri gelmez', () => {
  const d = (x) => x.toISOString(), s = { saglikVeri: {} };
  const gece = [{ startDate: d(an(1, 23)), endDate: d(an(0, 7)), sourceId: SYNC, stages: [
    { stage: 'light', startDate: d(an(1, 23)), endDate: d(an(0, 1)), durationMinutes: 120 }, { stage: 'deep', startDate: d(an(0, 1)), endDate: d(an(0, 2, 30)), durationMinutes: 90 },
    { stage: 'awake', startDate: d(an(0, 3)), endDate: d(an(0, 3, 20)), durationMinutes: 20 }, { stage: 'rem', startDate: d(an(0, 5)), endDate: d(an(0, 6)), durationMinutes: 60 }] }];
  hv.uykuBirlestir(s, gece);
  const e = s.saglikVeri.uyku[0].evre;
  assert.equal(e.c, 'h120 d90 x30 u20 x100 r60 x60', 'evre yazılmayan aralık uydurulmaz');
  assert.deepEqual([e.d, e.r, e.u, e.h, e.x], [90, 60, 20, 120, 190]);
  assert.equal(e.c.split(' ').reduce((a, x) => a + +x.slice(1), 0), 480);
  store.sifirla(); store.guncelle((z) => { z.hc = { bagli: true }; z.saglikVeri = s.saglikVeri; });
  sil('uyku', 0);
  store.guncelle((z) => { assert.equal(hv.uykuBirlestir(z, gece), 0); });
  assert.equal(store.get().saglikVeri.uyku.length, 0);
});

test('durum: telefonun adımı "saat bağlı" sayılmaz, uyku yokken tamam denmez, gelmeyen tür adıyla söylenir', () => {
  const T = GUN(0), izin = sb.HC_OKU.map((x) => x.tur);
  const s = { profil: {}, gunler: { [T]: { adim: 4200, adimKaynak: 'hc', adimKaynakAd: 'Telefon', adimYer: 'tel' } }, saglikVeri: {}, hc: { bagli: true, izin }, saatKur: { marka: 'huawei', yol: 'saat' } };
  let o = saatDurum(s, marka('huawei'), T);
  assert.deepEqual([o.tur, o.is], ['saatYok', 'rehber']);
  assert.match(o.baslik, /Saatinden veri gelmiyor/); assert.match(o.alt, /telefonunun kendi sayacından/);
  assert.match(adimKaynagi(T, { ...s, profil: { saat: 'huawei' } }), /^Telefonundan/);
  Object.assign(s.gunler[T], { adimKaynakAd: 'Health Sync', adimYer: 'saat' });
  o = saatDurum(s, marka('huawei'), T);
  assert.equal(o.tur, 'eksik'); assert.match(o.baslik, /^Uyku, nabız ve egzersiz gelmiyor/);
  s.saglikVeri.uyku = [{ t: T, saat: 7, kaynak: 'hc', kaynakAd: 'Health Sync' }];
  s.hcGunluk = { kalp: [{ t: T, ort: 70, min: 50, max: 120 }], kaynak: { kalp: 'Health Sync' } };
  s.gunler[T].hareket = [{ ad: 'Yürüyüş', dk: 30, kaynak: 'hc' }];
  assert.equal(saatDurum(s, marka('huawei'), T).tur, 'tam');
  s.saglikVeri.uyku[0].t = GUN(6);
  assert.equal(turHalleri(s, marka('huawei'), T).find((x) => x.id === 'uyku').hal, 'durdu');
  assert.equal(saatDurum({ ...s, saatKur: { yol: 'telefon' } }, null, T).tur, 'tam', 'saat gelmeye başlayınca saatinki geçer');
  assert.equal(saatDurum({ ...s, saatKur: { yol: 'telefon' }, hcGunluk: {}, hcGosterge: {}, saglikVeri: {}, gunler: { [T]: { ...s.gunler[T], hareket: [], adimYer: 'tel' } } }, null, T).tur, 'telefon');
});

test('Huawei: önce ücretsiz doğrudan yol, listede yoksa öteki yollar; her türün adı, gerekçesi ve simgesi var', () => {
  const m = marka('huawei');
  assert.match(m.adimlar[1].metin, /Health Connect/); assert.ok(m.adimlar[1].yoksa);
  assert.ok(!JSON.stringify(m.adimlar).includes('Health Sync'), 'ilk yolda ücretli uygulama yok');
  assert.deepEqual(m.yollar.map((x) => x.id), ['dosya', 'elle', 'healthsync'], 'ücretsizler önde');
  assert.equal(markaYolu(m, 'healthsync').adimlar[0].hedef, 'healthSync'); assert.equal(markaYolu(m, 'dosya'), m);
  for (const x of sb.HC_OKU) assert.ok(TUR_KISA[x.id] && SIMGELER[TUR_SIMGE[x.id]], x.id);
  for (const x of MARKALAR) for (const g of x.gelir) assert.ok(sb.HC_OKU.some((y) => y.id === g), `${x.id}: ${g}`);
});
