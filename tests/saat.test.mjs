// Saat bağlama ve telefonun kendi adımı (22 Aralık): izin yolları, çift sayım, bozuk eklenti. Saat bağlantısı bozulsa bile
// elle girilen kayıtlar değişmez. Gerçek telefon ve saatle denenmez; eklenti sahtedir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const eklentiler = {};
globalThis.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: eklentiler };
const { store, anahtar, gun } = await import('../js/store.js');
const sb = await import('../js/saglikbag.js');
const tel = await import('../js/telefonAdim.js');
const hv = await import('../js/hcVeri.js');
const { MARKALAR, marka, sonDegerler, TUR_KISA } = await import('../js/saatMarka.js');
const { hedefler } = await import('../js/yonlendir.js');
const { adimKaynagi } = await import('../js/calc.js');
const oku = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf-8');

const T = anahtar();
const saat = (h) => { const d = new Date(); d.setHours(h, 0, 0, 0); return d.getTime(); };
// izin: verilen türler; istek: son izin isteği
function saglik({ izin = [], hazir = true, neden, adim = 0, patla = false } = {}) {
  const h = { istek: null, izin, getPluginVersion: async () => ({ version: '8.14.1' }), isAvailable: async () => (hazir ? { available: true } : { available: false, reason: neden }),
    requestAuthorization: async (o) => { h.istek = o; }, checkAuthorization: async (o) => ({ readAuthorized: o.read.filter((x) => h.izin.includes(x)), writeAuthorized: (o.write || []).filter((x) => h.izin.includes(x)) }),
    queryAggregated: async ({ bucket }) => { if (patla) throw new Error('SecurityException'); return { samples: adim && bucket === 'hour' ? [{ startDate: new Date(saat(0)).toISOString(), value: adim }] : [] }; },
    readSamples: async () => { if (patla) throw new Error('bozuk'); return { samples: [] }; }, queryWorkouts: async () => { if (patla) throw new Error('bozuk'); return { workouts: [] }; } };
  return h;
}
const temiz = () => { store.sifirla(); for (const k of Object.keys(eklentiler)) delete eklentiler[k]; };

test('izin: yalnız seçilen türler istenir, yazma izni istenmez; bağlanınca red sayacı silinir', async () => {
  temiz(); const h = (eklentiler.Health = saglik({ izin: ['steps', 'sleep'] }));
  const r = await sb.hcBaglan({ turler: { oku: ['adim', 'uyku'] } });
  assert.deepEqual(r, { ok: true });
  assert.deepEqual(h.istek.read, ['steps', 'sleep']);
  assert.deepEqual(h.istek.write, []);
  const s = store.get();
  assert.equal(s.hc.bagli, true); assert.equal(s.hc.oku.nabiz, false); assert.equal(s.hc.yaz.kilo, false); assert.equal(s.hc.red, undefined);
});

test('izin reddi: bağlı sayılmaz, ret sayılır; ikinci retten sonra ayardan verilen izin pencere açmadan görülür', async () => {
  temiz(); const h = (eklentiler.Health = saglik());
  assert.deepEqual(await sb.hcBaglan({ turler: { oku: ['adim'] } }), { ok: false, neden: 'red', kez: 1 });
  assert.equal((await sb.hcBaglan({ turler: { oku: ['adim'] } })).kez, 2);
  assert.ok(!store.get().hc.bagli);
  assert.equal(await sb.hcIzinBak(), false);
  h.izin = ['steps']; h.istek = null;
  assert.equal(await sb.hcIzinBak(), true);
  assert.equal(h.istek, null, 'pencere açılmadı');
  assert.equal(store.get().hc.bagli, true); assert.equal(store.get().hc.red, undefined);
});

test('Health Connect yok ya da eski: neden döner, hiçbir ayar değişmez', async () => {
  temiz(); assert.equal((await sb.hcBaglan({ turler: { oku: ['adim'] } })).neden, 'apk');
  eklentiler.Health = saglik({ hazir: false, neden: 'unavailable' });
  assert.equal((await sb.hcBaglan({ turler: { oku: ['adim'] } })).neden, 'yok');
  eklentiler.Health = saglik({ hazir: false, neden: 'Health Connect needs an update.' });
  assert.equal((await sb.hcBaglan({ turler: { oku: ['adim'] } })).neden, 'guncelle');
  assert.equal(store.get().hc?.oku, undefined);
});

test('eşitlemede her tür hata verse de elle girilen adım, öğün ve tartı durur', async () => {
  temiz(); eklentiler.Health = saglik({ izin: ['steps', 'sleep', 'weight', 'workouts'], patla: true });
  store.guncelle((s) => { const g = (s.gunler[T] = gun(T)); g.adim = 4200; g.su = 500; s.tarti = [{ t: T, kg: 90 }]; });
  assert.equal((await sb.hcBaglan()).ok, true);
  const g = store.get().gunler[T];
  assert.deepEqual([g.adim, g.adimKaynak, g.su, store.get().tarti[0].kg], [4200, undefined, 500, 90]);
});

test('telefon sayacı: boş günü doldurur; elle ve Health Connect günü değişmez, toplanmaz; Health Connect gelince onunki geçer', () => {
  temiz(); const s = store.get();
  assert.equal(tel.telBirlestir(s, [{ bas: saat(8), adim: 1000 }, { bas: saat(9), adim: 500 }]), 1);
  assert.deepEqual([s.gunler[T].adim, s.gunler[T].adimKaynak, s.gunler[T].adimSaatlik[9]], [1500, 'tel', 500]);
  assert.equal(adimKaynagi(T, s), 'Telefonundan');
  assert.equal(tel.telBirlestir(s, [{ bas: saat(8), adim: 1000 }, { bas: saat(9), adim: 500 }]), 0, 'aynı veri değişiklik değil');
  sb.hcBirlestir(s, [{ t: T, deger: 6000 }], []);
  assert.deepEqual([s.gunler[T].adim, s.gunler[T].adimKaynak], [6000, 'hc']);
  tel.telBirlestir(s, [{ bas: saat(8), adim: 9000 }]);
  assert.equal(s.gunler[T].adim, 6000, 'toplanmaz, ezilmez');
  s.gunler[T] = { ...gun(T), adim: 3000 }; delete s.gunler[T].adimKaynak;
  tel.telBirlestir(s, [{ bas: saat(8), adim: 9000 }]);
  assert.equal(s.gunler[T].adim, 3000, 'elle girilen');
  assert.equal(tel.telBirlestir(s, [{ bas: 'x', adim: 5 }, { bas: saat(1), adim: -4 }, null, {}]), 0, 'bozuk kayıt');
});

test('telefon sayacı: izin yok, desteklenmiyor ve okuma hatası sessizce geçilir', async () => {
  temiz(); assert.deepEqual(await tel.telBaslat(), { ok: false, neden: 'apk' });
  eklentiler.TelefonAdim = { baslat: async () => ({ ok: false, neden: 'red' }) };
  assert.equal((await tel.telBaslat()).neden, 'red');
  eklentiler.TelefonAdim = { baslat: async () => { throw new Error('x'); } };
  assert.equal((await tel.telBaslat()).neden, 'hata');
  assert.ok(!store.get().telAdim?.acik);
  eklentiler.TelefonAdim = { baslat: async () => ({ ok: true }), oku: async () => { throw Object.assign(new Error('izin yok'), { code: 'red' }); } };
  assert.equal((await tel.telBaslat()).ok, true);
  assert.equal(store.get().telAdim.hata, 'izin');
  eklentiler.TelefonAdim.oku = async () => ({ saatler: [{ bas: saat(7), adim: 800 }] });
  assert.equal(await tel.telSenkron(), 1);
  assert.equal(store.get().telAdim.hata, undefined);
  tel.telKapat(); assert.equal(store.get().gunler[T].adim, 800, 'kapatınca kayıt durur');
});

test('telefon sayacı: yedekten dönünce abonelik bir kez yenilenir; izin yoksa pencere açılmaz', async () => {
  const m = await import('../js/telefonAdim.js?yeni');
  temiz(); let n = 0;
  eklentiler.TelefonAdim = { durum: async () => ({ destek: true, izin: 'prompt' }), baslat: async () => { n++; return { ok: true }; }, oku: async () => ({ saatler: [] }) };
  store.guncelle((s) => { s.telAdim = { acik: true }; });
  await m.telSenkron(); assert.equal(n, 0, 'izin yok');
  const m2 = await import('../js/telefonAdim.js?yeni2');
  eklentiler.TelefonAdim.durum = async () => ({ destek: true, izin: 'granted' });
  await m2.telSenkron(); await m2.telSenkron(); assert.equal(n, 1);
});

test('egzersiz: aynı antrenmanı iki uygulama yazınca bir kez; aynı uygulamanın iki antrenmanı ayrı', () => {
  temiz(); const s = store.get(), w = (b, dk, sourceId, platformId) => ({ workoutType: 'walking', startDate: new Date(saat(6) + b * 60000).toISOString(), endDate: new Date(saat(6) + (b + dk) * 60000).toISOString(), duration: dk * 60, sourceId, platformId });
  hv.egzersizBirlestir(s, [w(1, 40, 'com.fitbit.FitbitMobile', 'b')], 90);
  hv.egzersizBirlestir(s, [w(0, 42, 'nl.appyhapps.healthsync', 'a'), w(1, 40, 'com.fitbit.FitbitMobile', 'b'), w(60, 20, 'nl.appyhapps.healthsync', 'c')], 90);
  assert.deepEqual(s.gunler[T].hareket.map((x) => x.id).sort(), ['hc-a', 'hc-c']);
});

test('markalar: her yolun her adımının hedefi var, son adım izin; Health Sync ücretsiz denmez; Apple Watch bağlanır gibi gösterilmez', () => {
  const H = hedefler();
  for (const m of MARKALAR) {
    if (m.id === 'apple') { assert.equal(m.adimlar.length, 0); continue; }
    for (const l of [m.adimlar, ...(m.yollar || []).filter((y) => y.adimlar).map((y) => y.adimlar)]) { assert.equal(l.at(-1).izin, true, m.id); for (const a of l) if (!a.izin) assert.ok(H.includes(a.hedef) && a.dugme && a.metin.length <= 110, `${m.id}: ${a.baslik}`); }
    for (const [, , h] of m.gelmezse) assert.ok(h === null || H.includes(h), m.id);
    for (const g of m.gelir) assert.ok(TUR_KISA[g], g);
  }
  const hw = JSON.stringify(marka('huawei').yollar.at(-1)); // ücretli yol en sonda ve etiketli
  assert.equal(marka('huawei').yollar.at(-1).id, 'healthsync'); assert.equal(marka('huawei').yollar.at(-1).ucretli, true);
  assert.match(hw, /deneme/); assert.match(hw, /ücretli/); assert.ok(!/ücretsiz/i.test(hw));
  // Apple Watch kendiliğinden bağlanır gibi gösterilmez: verinin iPhone'da durduğu ve oradan alındığı yazar
  assert.match(oku('js/saatEkran.js'), /Verisi iPhone’undaki Apple Sağlık’ta/);
  for (const h of ['hcAyar', 'hcYukle', 'uygulama']) assert.ok(H.includes(h), h);
});

test('son değerler: yalnız cihazdan gelen; elle girilen gösterilmez', () => {
  temiz(); const s = store.get();
  s.gunler[T] = { ...gun(T), adim: 5000 }; s.saglikVeri = { uyku: [{ t: T, saat: 6, kaynak: 'elle' }] };
  assert.deepEqual(sonDegerler(s), {});
  s.gunler[T].adimKaynak = 'hc'; s.saglikVeri.uyku.push({ t: T, saat: 7.5, kaynak: 'hc' });
  const d = sonDegerler(s);
  assert.deepEqual([d.adim.deger, d.uyku.deger], ['5.000', '7 sa 30 dk']);
});

test('"Adımını telefonun saysın": seçili saat ve açık veriler silinmez, sayım anı yazılır, öneri bir daha çıkmaz; ret başlatmaz', async () => {
  const { telOnerilir } = await import('../js/telefonOner.js');
  temiz(); eklentiler.Health = saglik({ izin: ['steps', 'sleep', 'weight', 'workouts'] }); eklentiler.TelefonAdim = { durum: async () => ({ destek: true, izin: 'granted', sdk: 34 }), baslat: async () => ({ ok: true }), oku: async () => ({ saatler: [] }) };
  assert.equal(telOnerilir(store.get()), true); assert.equal(telOnerilir(store.get(), T, false), false, 'web ve iPhone: önerilmez');
  store.guncelle((s) => { s.profil.saat = 'huawei'; s.saatKur = { marka: 'huawei', yol: 'saat' }; });
  await sb.hcBaglan({ turler: { oku: ['adim', 'uyku'] } });
  const r = await tel.telefonSaysin(), s = store.get();
  assert.deepEqual([r.ok, r.yol, s.profil.saat, s.saatKur.marka, s.hc.oku.uyku, !!s.saatKur.telBas], [true, 'hc', 'huawei', 'huawei', true, true]);
  assert.equal(telOnerilir(s), false);
  s.gunler[T] = { ...gun(T), adim: 900, adimKaynak: 'hc', adimYer: 'tel' }; assert.match(adimKaynagi(T, s), /^Telefonundan, \d\d[:.]\d\d sonrası$/);
  temiz(); delete eklentiler.Health; eklentiler.TelefonAdim = { durum: async () => ({ destek: true, izin: 'granted', sdk: 29 }), baslat: async () => ({ ok: true }), oku: async () => ({ saatler: [] }) };
  const r2 = await tel.telefonSaysin(); assert.deepEqual([r2.ok, r2.yol, store.get().profil.saat, store.get().saatKur.yol], [true, 'tel', 'yok', 'telefon']);
  temiz(); eklentiler.TelefonAdim = { durum: async () => ({ sdk: 29 }), baslat: async () => ({ ok: false, neden: 'red' }) };
  assert.equal((await tel.telefonSaysin()).neden, 'red'); assert.ok(!store.get().saatKur?.telBas);
  store.guncelle((s) => { s.gunler[T] = { ...gun(T), adim: 500, adimKaynak: 'hc' }; }); assert.equal(telOnerilir(store.get()), false, 'adım zaten geliyor');
});
