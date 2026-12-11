// 118/adim: yaz saati geçişinde gün toplamı. Türkiye'de yaz saati yok (UTC+3), ama Kiloa yurt dışında da kullanılır;
// bu dosya kendi sürecinde saat dilimini Avrupa/Berlin yapar (geçiş: 29 Mart 2026 ileri, 25 Ekim 2026 geri).
process.env.TZ = 'Europe/Berlin';
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const { adimOku, adimGunluk, gunBasi } = await import('../js/saglikbag.js');
const { anahtar } = await import('../js/store.js');

const SAAT = 3600000;
// Kotlin HealthManager.queryAggregated: başlangıçtan itibaren SÜRE dilimleri (Duration.ofDays(1) / ofHours(1))
function sahteEklenti(kayitlar) {
  const cagri = [];
  return {
    cagri,
    async queryAggregated({ startDate, endDate, bucket }) {
      cagri.push({ startDate, bucket });
      const dilim = { hour: SAAT, day: 24 * SAAT }[bucket];
      const bitis = new Date(endDate).getTime();
      const samples = [];
      for (let a = new Date(startDate).getTime(); a < bitis; a += dilim) {
        const b = Math.min(a + dilim, bitis);
        const value = kayitlar.filter((k) => k.zaman >= a && k.zaman < b).reduce((t, k) => t + k.adim, 0);
        if (value > 0) samples.push({ startDate: new Date(a).toISOString(), endDate: new Date(b).toISOString(), value });
      }
      return { samples };
    },
  };
}
const yerel = (y, a, g, s, d = 0) => new Date(y, a, g, s, d).getTime();

test('saat dilimi gerçekten Berlin (sınamanın ön koşulu)', () => {
  assert.equal(new Date(2026, 0, 15, 12).getTimezoneOffset(), -60);
  assert.equal(new Date(2026, 6, 15, 12).getTimezoneOffset(), -120);
});

test('sonbahar geri alma (25 Ekim): gece yarısından önceki adım bugüne karışmaz', async () => {
  const SIMDI = new Date(2026, 9, 26, 14, 0);
  const h = sahteEklenti([
    { zaman: yerel(2026, 9, 25, 23, 30), adim: 600 }, // dün gece
    { zaman: yerel(2026, 9, 26, 0, 30), adim: 400 }, // bugün gece yarısından sonra
    { zaman: yerel(2026, 9, 26, 9), adim: 1000 },
  ]);
  // Eski yol (yalnız 24 saatlik dilimler + bugün için saatlik ile büyüğü): dilimler geçişten sonra 23:00'te başlar
  const gunluk = (await h.queryAggregated({ startDate: gunBasi(SIMDI, 30).toISOString(), endDate: SIMDI.toISOString(), bucket: 'day' })).samples;
  const bugunSaat = (await h.queryAggregated({ startDate: gunBasi(SIMDI).toISOString(), endDate: SIMDI.toISOString(), bucket: 'hour' })).samples;
  const eski = Object.fromEntries(adimGunluk(gunluk, bugunSaat, anahtar(SIMDI)).map((x) => [x.t, x.deger]));
  assert.equal(eski['2026-10-26'], 2000, 'eski yolda bugün dünün 600 adımıyla şişiyordu');
  // Yeni yol
  const r = await adimOku(h, 8, SIMDI);
  const m = Object.fromEntries(r.adim.map((x) => [x.t, x.deger]));
  assert.equal(m['2026-10-26'], 1400);
  assert.equal(m['2026-10-25'], 600);
});

test('ilkbahar ileri alma (29 Mart): bugünün ilk saati düne yazılmaz', async () => {
  const SIMDI = new Date(2026, 2, 30, 14, 0);
  const h = sahteEklenti([
    { zaman: yerel(2026, 2, 29, 23, 30), adim: 600 },
    { zaman: yerel(2026, 2, 30, 0, 30), adim: 400 },
    { zaman: yerel(2026, 2, 30, 9), adim: 1000 },
  ]);
  const r = await adimOku(h, 8, SIMDI);
  const m = Object.fromEntries(r.adim.map((x) => [x.t, x.deger]));
  assert.equal(m['2026-03-30'], 1400);
  assert.equal(m['2026-03-29'], 600, 'dün yalnız kendi adımı');
});

test('saatlik kapsamın dışındaki eski günler günlük dilimden gelir (orta nokta kuralı)', async () => {
  const SIMDI = new Date(2026, 10, 20, 10, 0);
  const h = sahteEklenti([{ zaman: yerel(2026, 10, 1, 12), adim: 7000 }, { zaman: yerel(2026, 10, 20, 8), adim: 900 }]);
  const r = await adimOku(h, 8, SIMDI);
  const m = Object.fromEntries(r.adim.map((x) => [x.t, x.deger]));
  assert.equal(m['2026-11-01'], 7000);
  assert.equal(m['2026-11-20'], 900);
});
