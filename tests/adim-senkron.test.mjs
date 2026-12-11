// Adım eşitlemesi (APK, @capgo/capacitor-health 8.x): bugünün adımı Bugün kartına gelir.
// Kök neden: eklentinin 'day' toplaması Health Connect'in süre (Duration) dilimleridir; dilimler sorgunun BAŞLANGIÇ
// anından 24'er saat sayılır. Sorgu "şimdi − 30 gün"den başlayınca son dilim "dün bu saat → bugün bu saat" olur,
// dünün anahtarına yazılır ve bugünün anahtarına hiç adım gelmez. Düzeltme: sorgu yerel gece yarısından başlar.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const { adimOku, adimGunluk, adimBosNotu, gunBasi, hcBirlestir } = await import('../js/saglikbag.js');
const { anahtar } = await import('../js/store.js');

const SAAT = 3600000;
// Sahte eklenti: Kotlin HealthManager.queryAggregated'ın süre dilimlemesini birebir taklit eder (8.14.1):
// başlangıçtan itibaren 'day' = 24 sa, 'hour' = 1 sa; son dilim bitişte kesilir; boş dilim döndürülmez.
function sahteEklenti(kayitlar) {
  const cagri = [];
  return {
    cagri,
    async queryAggregated({ dataType, startDate, endDate, bucket }) {
      cagri.push({ dataType, startDate, endDate, bucket });
      const dilim = { hour: SAAT, day: 24 * SAAT, week: 7 * 24 * SAAT }[bucket];
      const bitis = new Date(endDate).getTime();
      const samples = [];
      for (let a = new Date(startDate).getTime(); a < bitis; a += dilim) {
        const b = Math.min(a + dilim, bitis);
        const value = kayitlar.filter((k) => k.zaman >= a && k.zaman < b).reduce((t, k) => t + k.adim, 0);
        if (value > 0) samples.push({ startDate: new Date(a).toISOString(), endDate: new Date(b).toISOString(), value, unit: 'count' });
      }
      return { samples };
    },
    async readSamples() { return { samples: kayitlar.map((k) => ({ startDate: new Date(k.zaman).toISOString(), endDate: new Date(k.zaman + 60000).toISOString(), value: k.adim, sourceId: k.kaynak || 'com.google.android.apps.fitness' })) }; },
  };
}
const yerel = (gunFark, saat, dk = 0) => { const d = gunBasi(new Date(2026, 11, 7, 14, 37), gunFark); d.setHours(saat, dk); return d.getTime(); };
const SIMDI = new Date(2026, 11, 7, 14, 37); // öğleden sonra; eski hata gece yarısı dışındaki her saatte görünür
const BUGUN = anahtar(SIMDI), DUN = anahtar(gunBasi(SIMDI, 1));

test('gunBasi: yerel gece yarısı, n gün önce', () => {
  const d = gunBasi(SIMDI, 2);
  assert.equal(d.getHours(), 0); assert.equal(d.getMinutes(), 0);
  assert.equal(anahtar(d), '2026-12-05');
});

test('8.x: bugünün adımı bugüne, dünün adımı düne yazılır (sorgu yerel gece yarısından başlar)', async () => {
  const h = sahteEklenti([
    { zaman: yerel(1, 20), adim: 5000 }, // dün akşam
    { zaman: yerel(1, 23, 50), adim: 400 }, // dün gece yarısından hemen önce
    { zaman: yerel(0, 0, 10), adim: 150 }, // bugün gece yarısından hemen sonra
    { zaman: yerel(0, 9), adim: 3000 }, // bugün sabah
    { zaman: yerel(0, 14), adim: 850 }, // bugün öğleden sonra
  ]);
  const r = await adimOku(h, 8, SIMDI);
  const m = Object.fromEntries(r.adim.map((x) => [x.t, x.deger]));
  assert.equal(m[BUGUN], 4000, 'bugünün adımı bugüne');
  assert.equal(m[DUN], 5400, 'dünün adımı düne');
  // Sorgu başlangıcı yerel gece yarısı (saat dilimi ne olursa olsun)
  const gunluk = h.cagri.find((c) => c.bucket === 'day');
  const bas = new Date(gunluk.startDate);
  assert.equal(bas.getHours(), 0); assert.equal(bas.getMinutes(), 0);
  assert.equal(new Date(gunluk.endDate).getTime(), SIMDI.getTime());
  // Saatlik dağılım son 7 günün (bugün dahil) yerel gece yarısından (118/adim: yaz saatinde de kesin gün toplamı)
  const saatlik = h.cagri.find((c) => c.bucket === 'hour');
  assert.equal(new Date(saatlik.startDate).getTime(), gunBasi(SIMDI, 6).getTime());
  assert.equal(r.saatlik.filter((x) => anahtar(new Date(x.startDate)) === BUGUN).reduce((t, x) => t + x.value, 0), 4000);
});

test('eski sorgu biçimi (şimdi − 30 gün) bugünü kaçırıyordu: aynı sahte eklentiyle kanıt', async () => {
  const h = sahteEklenti([{ zaman: yerel(0, 9), adim: 3000 }, { zaman: yerel(1, 20), adim: 5000 }]);
  const { samples } = await h.queryAggregated({ dataType: 'steps', startDate: new Date(SIMDI.getTime() - 30 * 24 * SAAT).toISOString(), endDate: SIMDI.toISOString(), bucket: 'day' });
  const eski = Object.fromEntries(samples.map((x) => [anahtar(new Date(x.startDate)), x.value]));
  assert.equal(eski[BUGUN], undefined, 'eski yöntemde bugünün anahtarı boş kalıyordu');
  assert.equal(eski[DUN], 8000, 'bugünün adımı düne karışıyordu');
});

test('günlük dilim gelmezse bugünün toplamı saatlik dilimlerden; yaz saati kaymasında gün anahtarı dilim ortasından', () => {
  const s1 = [{ startDate: new Date(yerel(0, 8)).toISOString(), value: 1200 }, { startDate: new Date(yerel(0, 9)).toISOString(), value: 800 }];
  assert.deepEqual(adimGunluk([], s1, BUGUN), [{ t: BUGUN, deger: 2000 }]);
  // Dilim bir saat erken (23:00) başlasa da ertesi güne yazılır
  const bas = yerel(1, 23), son = bas + 24 * SAAT;
  assert.deepEqual(adimGunluk([{ startDate: new Date(bas).toISOString(), endDate: new Date(son).toISOString(), value: 700 }], [], BUGUN), [{ t: BUGUN, deger: 700 }]);
});

test('7.x yolu: örnekler güne toplanır, iki kaynak aynı adımı yazdıysa çok olan alınır (çift sayım yok)', async () => {
  const h = sahteEklenti([
    { zaman: yerel(0, 9), adim: 3000, kaynak: 'telefon' }, { zaman: yerel(0, 10), adim: 1000, kaynak: 'telefon' },
    { zaman: yerel(0, 9, 30), adim: 3500, kaynak: 'saat' },
  ]);
  const r = await adimOku(h, 7, SIMDI);
  assert.deepEqual(r.adim, [{ t: BUGUN, deger: 4000 }]);
});

test('birleştirme: gün kaydı yoksa açılır; Health Connect değeri gün içinde güncellenir; elle girilen ezilmez', () => {
  const s = { profil: { kilo: 100 }, gunler: {}, tarti: [] };
  assert.equal(hcBirlestir(s, [{ t: BUGUN, deger: 3000 }], []), 1);
  assert.equal(s.gunler[BUGUN].adim, 3000); assert.equal(s.gunler[BUGUN].adimKaynak, 'hc');
  assert.ok(Array.isArray(s.gunler[BUGUN].ogun.kahvalti), 'gün kaydı tam açılır');
  // Öne gelince yeniden okunan daha büyük toplam yazılır
  assert.equal(hcBirlestir(s, [{ t: BUGUN, deger: 4200 }], []), 1);
  assert.equal(s.gunler[BUGUN].adim, 4200);
  // Aynı değer: değişiklik yok
  assert.equal(hcBirlestir(s, [{ t: BUGUN, deger: 4200 }], []), 0);
  // Elle girilen gün: Health Connect dokunmaz
  s.gunler[DUN] = { ogun: {}, hareket: [], adim: 6000 };
  assert.equal(hcBirlestir(s, [{ t: DUN, deger: 9000 }], []), 0);
  assert.equal(s.gunler[DUN].adim, 6000); assert.equal(s.gunler[DUN].adimKaynak, undefined);
  // Elle girilen silinirse (0) Health Connect değeri gelir
  s.gunler[DUN].adim = 0;
  assert.equal(hcBirlestir(s, [{ t: DUN, deger: 9000 }], []), 1);
  assert.equal(s.gunler[DUN].adim, 9000);
  // Sıfır ya da eksi değer gün kaydı açmaz
  hcBirlestir(s, [{ t: '2026-12-01', deger: 0 }], []);
  assert.equal(s.gunler['2026-12-01'], undefined);
});

test('kart boş durumu: web\'de hata yok, "telefonda kendiliğinden gelir"; APK\'da izin/okuma sorunu sessiz kalmaz', () => {
  assert.equal(adimBosNotu({ hc: { bagli: true } }, false), 'Telefon uygulamasında kendiliğinden gelir');
  assert.equal(adimBosNotu({}, false), 'Telefon uygulamasında kendiliğinden gelir');
  assert.equal(adimBosNotu({}, true), 'Health Connect bağlı değil');
  assert.equal(adimBosNotu({ hc: { bagli: true, izin: ['weight'] } }, true), 'Adım izni verilmedi');
  assert.equal(adimBosNotu({ hc: { bagli: true, izin: ['steps'], tani: { adim: { hata: 'permission-denied' } } } }, true), 'Adım okunamadı');
  assert.equal(adimBosNotu({ hc: { bagli: true, izin: ['steps'] } }, true), 'Henüz adım gelmedi');
});

test('118/adim: eklenti hataları sade Türkçe (Kotlin iletileri), zaman aşımı sözü bitirir', async () => {
  const { hcHataMetni, sureli } = await import('../js/saglikbag.js');
  assert.match(hcHataMetni(new Error('Health Connect needs an update.')), /güncellenmeli/);
  assert.match(hcHataMetni(new Error('Health Connect is unavailable on this device.')), /Health Connect yok/);
  assert.match(hcHataMetni(Object.assign(new Error("Caller doesn't have android.permission.health.READ_STEPS"), { code: 'permission-denied' })), /izni yok/);
  assert.match(hcHataMetni(new Error('Rate limited request quota has been exceeded')), /çok sorgulandı/);
  assert.match(hcHataMetni(new Error('başka bir şey')), /veriyi veremedi/);
  await assert.rejects(sureli(new Promise(() => {}), 20, 'deneme'), (e) => e.code === 'zaman-asimi' && /yanıt vermedi/.test(hcHataMetni(e)));
  assert.equal(await sureli(Promise.resolve(5), 20), 5);
});

test('web: eklenti yokken eşitleme ve yenileme sessizce hiçbir şey yapmaz', async () => {
  const m = await import('../js/saglikbag.js');
  assert.equal(m.hcDestek(), false);
  assert.equal(m.hcBagli(), false);
  assert.equal(await m.hcSenkron(), 0);
  assert.equal(m.hcYenile(), null);
  assert.doesNotThrow(() => m.hcBaslat());
  assert.deepEqual(await m.hcBaglan(), { ok: false, neden: 'apk' });
});
