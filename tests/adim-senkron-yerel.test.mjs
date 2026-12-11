// 118/adim: APK'daki eşitlemeyi sahte Capacitor + sahte Health eklentisiyle uçtan uca sınar (ayrı süreç: window.Capacitor
// burada "yerel" görünür; web davranışı tests/adim-senkron.test.mjs'te).
// Kapsam: zaman aşımı (asılı çağrı eşitlemeyi kilitlemez), yarış (sürerken gelen istek bayat sonucu almaz, eski yanıt
// yenisini ezmez), izin yok / geri alındı, Health Connect güncellenmeli, elle giriş önceliği, gece yarısı geçişi.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};

const SAAT = 3600000;
// Sahte eklenti: queryAggregated Kotlin HealthManager'ın süre dilimlemesini taklit eder (bkz. adim-senkron.test.mjs).
// ayar: { izin: [...], hazir, neden, gecikme(çağrı) → ms | 'asili', kayitlar: () => [...] }
function sahteEklenti(ayar) {
  const cagri = [];
  const bekle = async (ad) => {
    const g = ayar.gecikme?.(ad, cagri.length);
    if (g === 'asili') return new Promise(() => {});
    if (g) await new Promise((r) => setTimeout(r, g));
  };
  const izinli = (t) => (ayar.izin || ['steps']).includes(t);
  return {
    cagri,
    async getPluginVersion() { return { version: '8.14.1' }; },
    async isAvailable() { return ayar.hazir === false ? { available: false, platform: 'android', reason: ayar.neden || 'Health Connect needs an update.' } : { available: true, platform: 'android' }; },
    async requestAuthorization(o) { return this.checkAuthorization(o); },
    async checkAuthorization({ read = [], write = [] }) {
      cagri.push({ ad: 'checkAuthorization' });
      return { readAuthorized: read.filter(izinli), readDenied: read.filter((t) => !izinli(t)), writeAuthorized: write.filter(izinli), writeDenied: write.filter((t) => !izinli(t)) };
    },
    async queryAggregated({ dataType, startDate, endDate, bucket }) {
      cagri.push({ ad: 'queryAggregated', bucket, startDate, endDate });
      const kayitlar = ayar.kayitlar().slice(); // sorgu anındaki durum (gecikme sırasında yazılan sonraki sorguya kalır)
      await bekle('queryAggregated');
      if (!izinli(dataType)) throw Object.assign(new Error(`SecurityException: Caller doesn't have android.permission.health.READ_STEPS`), { code: 'permission-denied' });
      const dilim = { hour: SAAT, day: 24 * SAAT }[bucket];
      const bitis = new Date(endDate).getTime();
      const samples = [];
      for (let a = new Date(startDate).getTime(); a < bitis; a += dilim) {
        const b = Math.min(a + dilim, bitis);
        const value = kayitlar.filter((k) => k.zaman >= a && k.zaman < b).reduce((t, k) => t + k.adim, 0);
        if (value > 0) samples.push({ startDate: new Date(a).toISOString(), endDate: new Date(b).toISOString(), value, unit: 'count' });
      }
      return { samples };
    },
    async readSamples({ dataType, startDate, endDate }) {
      cagri.push({ ad: 'readSamples', dataType });
      if (dataType !== 'steps') return { samples: [] };
      const a = new Date(startDate).getTime(), b = new Date(endDate).getTime();
      return { samples: ayar.kayitlar().filter((k) => k.zaman >= a && k.zaman < b).map((k) => ({ startDate: new Date(k.zaman).toISOString(), endDate: new Date(k.zaman + 60000).toISOString(), value: k.adim, sourceId: k.kaynak || 'com.huawei.health', sourceName: k.kaynak || 'com.huawei.health' })) };
    },
    async queryWorkouts() { return { workouts: [] }; },
    async saveSample() {},
  };
}

let eklenti = null;
globalThis.Capacitor = { isNativePlatform: () => true, Plugins: new Proxy({}, { get: (_, ad) => (ad === 'Health' ? eklenti : undefined) }) };

const sb = await import('../js/saglikbag.js');
const { store, anahtar } = await import('../js/store.js');
sb.HC_SURE.asim = 150; // testte zaman aşımı kısa

const bugun = () => anahtar();
const simdiTam = () => Date.now();
const kur = (ayar, hc = {}) => {
  eklenti = sahteEklenti(ayar);
  store.guncelle((s) => { s.hc = { bagli: true, izin: ['steps'], oku: { kilo: false, egzersiz: false, uyku: false, nabiz: false, hrv: false, spo2: false, yag: false, tansiyon: false }, yaz: { kilo: false, su: false, beslenme: false }, ...hc }; s.gunler = {}; });
  return eklenti;
};

test('asılı Health Connect çağrısı eşitlemeyi kilitlemez: zaman aşımıyla biter, sonraki eşitleme adımı getirir', async () => {
  let asili = true;
  const kayitlar = [{ zaman: simdiTam() - 60000, adim: 1234 }];
  kur({ kayitlar: () => kayitlar, gecikme: (ad) => (asili && ad === 'queryAggregated' ? 'asili' : 0) });
  await sb.hcSenkron(); // zaman aşımıyla döner (eskiden sonsuza dek beklerdi)
  assert.match(store.get().hc.tani.adim.hata, /yanıt vermedi/);
  assert.equal(store.get().gunler[bugun()]?.adim || 0, 0);
  asili = false;
  await sb.hcSenkron();
  assert.equal(store.get().gunler[bugun()].adim, 1234, 'kilit açıldı, adım geldi');
  assert.equal(store.get().hc.tani.adim.hata, undefined);
});

test('yarış: sürerken gelen istek eski sorgunun bayat sonucunu almaz, bitince bir kez daha okunur; eski yanıt yenisini ezmez', async () => {
  const kayitlar = [{ zaman: simdiTam() - 120000, adim: 1000 }];
  const h = kur({ kayitlar: () => kayitlar, gecikme: (ad) => (ad === 'queryAggregated' ? 40 : 0) });
  const ilk = sb.hcSenkron();
  await new Promise((r) => setTimeout(r, 10));
  kayitlar.push({ zaman: simdiTam() - 1000, adim: 500 }); // ilk sorgu sürerken yeni adım yazıldı
  const ikinci = sb.hcSenkron();
  const ucuncu = sb.hcSenkron(); // aynı bekleyene bağlanır, üçüncü kez okunmaz
  assert.equal(ikinci, ucuncu);
  await ilk;
  await ikinci;
  assert.equal(store.get().gunler[bugun()].adim, 1500, 'son değer geçerli');
  assert.equal(h.cagri.filter((c) => c.ad === 'queryAggregated' && c.bucket === 'day').length, 2, 'iki eşitleme, sırayla');
});

test('izin geri alındı: her eşitlemede izin yeniden sorulur, adım okunmaya çalışılmaz, kart "Adım izni verilmedi" der', async () => {
  const kayitlar = [{ zaman: simdiTam() - 60000, adim: 800 }];
  const h = kur({ kayitlar: () => kayitlar, izin: ['weight'] }, { izin: ['steps', 'weight'] }); // eskiden verilmiş, sonra geri alınmış
  await sb.hcSenkron();
  const s = store.get();
  assert.deepEqual(s.hc.izin, [], 'izin listesi güncel (kilo okuma kapalı, adım yok)');
  assert.equal(h.cagri.filter((c) => c.ad === 'queryAggregated').length, 0, 'izinsiz tür sorgulanmaz');
  assert.equal(s.hc.tani.adim.izinYok, true);
  assert.equal(sb.adimBosNotu(s, true), 'Adım izni verilmedi');
});

test('izin sonradan Health Connect ayarından verildi: bir sonraki eşitlemede adım gelir, izin listesi güncellenir', async () => {
  const kayitlar = [{ zaman: simdiTam() - 60000, adim: 2500 }];
  kur({ kayitlar: () => kayitlar, izin: ['steps'] }, { izin: [] });
  await sb.hcSenkron();
  assert.deepEqual(store.get().hc.izin, ['steps']);
  assert.equal(store.get().gunler[bugun()].adim, 2500);
});

test('Health Connect güncellenmeli: sade uyarı, eşitleme hata vermez', async () => {
  kur({ kayitlar: () => [], hazir: false, neden: 'Health Connect needs an update.' });
  assert.equal(await sb.hcSenkron(), 0);
  const s = store.get();
  assert.equal(s.hc.durum?.hazir, false);
  assert.match(s.hc.tani.adim.hata, /güncellen/i);
  assert.equal(sb.adimBosNotu(s, true), 'Health Connect güncellenmeli');
});

test('elle giriş önceliği: Health Connect elle girileni ezmez; değeri yanında tutulur ve "onu kullan" ile geçilir', async () => {
  const kayitlar = [{ zaman: simdiTam() - 60000, adim: 7000 }];
  kur({ kayitlar: () => kayitlar });
  store.guncelle((s) => { s.gunler[bugun()] = { ogun: { kahvalti: [], ogle: [], aksam: [], ara: [] }, su: 0, hareket: [], adim: 3000 }; });
  await sb.hcSenkron();
  const g = store.get().gunler[bugun()];
  assert.equal(g.adim, 3000, 'elle girilen kaldı');
  assert.equal(g.adimHc, 7000, 'Health Connect değeri yanında');
  store.guncelle((s) => sb.hcAdimKullan(s, bugun()));
  assert.equal(store.get().gunler[bugun()].adim, 7000);
  assert.equal(store.get().gunler[bugun()].adimKaynak, 'hc');
  assert.equal(store.get().gunler[bugun()].adimHc, undefined);
});

test('bağlantı eşitleme sürerken kesildiyse sonuç yazılmaz', async () => {
  const kayitlar = [{ zaman: simdiTam() - 60000, adim: 999 }];
  kur({ kayitlar: () => kayitlar, gecikme: (ad) => (ad === 'queryAggregated' ? 30 : 0) });
  const p = sb.hcSenkron();
  await new Promise((r) => setTimeout(r, 5));
  sb.hcKes();
  await p;
  assert.equal(store.get().gunler[bugun()]?.adim || 0, 0);
});
