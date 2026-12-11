// 118/adim: Adım tanılama (js/adimTani.js). Sahte eklentiyle: web, Health Connect güncellenmeli, izin yok, hiç kayıt yok,
// çift kaynak (ham > toplanmış), elle girilmiş gün, eşitleme geride; kopyalanan metinde kişisel veri yok.
import test from 'node:test';
import assert from 'node:assert/strict';

const depo = {};
globalThis.localStorage = { getItem: (k) => (k in depo ? depo[k] : null), setItem: (k, v) => { depo[k] = String(v); }, removeItem: (k) => { delete depo[k]; } };
globalThis.window = globalThis;
globalThis.addEventListener ??= () => {};
globalThis.dispatchEvent ??= () => {};
globalThis.CustomEvent ??= class {};
const { adimTaniTopla, adimTaniYorum, adimTaniMetni } = await import('../js/adimTani.js');
const { anahtar } = await import('../js/store.js');

const SAAT = 3600000;
const SIMDI = new Date(2026, 11, 11, 15, 0);
const BUGUN = anahtar(SIMDI);
const yerel = (s, d = 0) => new Date(2026, 11, 11, s, d).getTime();

// Toplamada Health Connect gibi davranır: aynı dilimde iki kaynak varsa öncelikli (çok olan) sayılır, ham okumada hepsi gelir
function sahte({ kayitlar = [], izin = ['steps', 'weight'], hazir = true, neden } = {}) {
  return {
    async getPluginVersion() { return { version: '8.14.1' }; },
    async isAvailable() { return hazir ? { available: true } : { available: false, reason: neden }; },
    async checkAuthorization({ read = [] }) { return { readAuthorized: read.filter((t) => izin.includes(t)), readDenied: read.filter((t) => !izin.includes(t)), historyAccessAvailable: true, historyAccessAuthorized: false }; },
    async queryAggregated({ startDate, endDate, bucket }) {
      const dilim = { hour: SAAT, day: 24 * SAAT }[bucket];
      const bitis = new Date(endDate).getTime();
      const samples = [];
      for (let a = new Date(startDate).getTime(); a < bitis; a += dilim) {
        const b = Math.min(a + dilim, bitis);
        const kaynak = {};
        for (const k of kayitlar) if (k.zaman >= a && k.zaman < b) kaynak[k.kaynak] = (kaynak[k.kaynak] || 0) + k.adim;
        const value = Math.max(0, ...Object.values(kaynak));
        if (value > 0) samples.push({ startDate: new Date(a).toISOString(), endDate: new Date(b).toISOString(), value });
      }
      return { samples };
    },
    async readSamples({ startDate, endDate }) {
      const a = new Date(startDate).getTime(), b = new Date(endDate).getTime();
      return { samples: kayitlar.filter((k) => k.zaman >= a && k.zaman < b).map((k) => ({ startDate: new Date(k.zaman).toISOString(), value: k.adim, sourceName: k.kaynak, sourceId: k.kaynak })) };
    },
  };
}
const durum = (gunler = {}, hc = {}) => ({ profil: { ad: 'Deneme Kişi', kilo: 100 }, gunler, hc: { bagli: true, sonSenk: SIMDI.toISOString(), ...hc } });

test('web: eklenti yok, hata yok, yorum elle giriş/APK der', async () => {
  const t = await adimTaniTopla(null, durum({ [BUGUN]: { adim: 4200 } }, { bagli: false }), SIMDI);
  assert.equal(t.platform, 'web');
  assert.equal(t.gunler[0].kiloa, 4200);
  assert.equal(t.gunler[0].kaynak, 'elle');
  assert.match(adimTaniYorum(t).metin, /Web sürümünde/);
  assert.doesNotThrow(() => adimTaniMetni(t));
});

test('Health Connect güncellenmeli: sade yorum, izin sorulmaz', async () => {
  const t = await adimTaniTopla(sahte({ hazir: false, neden: 'Health Connect needs an update.' }), durum(), SIMDI);
  assert.equal(t.hc.hazir, false);
  assert.equal(t.izin, null);
  assert.match(adimTaniYorum(t).metin, /güncellenmeli/);
});

test('adım izni yok: tür tür izin listesi, yorum izin yolunu söyler', async () => {
  const t = await adimTaniTopla(sahte({ izin: ['weight'] }), durum(), SIMDI);
  assert.equal(t.izin.find((x) => x.id === 'adim').var, false);
  assert.equal(t.izin.find((x) => x.id === 'kilo').var, true);
  assert.equal(t.bugun, null, 'izinsiz adım okunmaz');
  assert.match(adimTaniYorum(t).metin, /adım okuma izni yok/);
});

test('Health Connect\'e bugün hiç adım yazılmamış: kaynak uygulamaya yönlendirir', async () => {
  const t = await adimTaniTopla(sahte({ kayitlar: [] }), durum(), SIMDI);
  assert.equal(t.bugun.ham, 0);
  assert.equal(t.bugun.kayit, 0);
  assert.match(adimTaniYorum(t).metin, /hiç adım yazılmamış/);
});

test('çift kaynak: ham toplam iki uygulamayı birlikte sayar, toplanmış bir kez; Kiloa toplanmışla aynıysa yolunda', async () => {
  const kayitlar = [
    { zaman: yerel(9), adim: 3000, kaynak: 'com.huawei.health' }, { zaman: yerel(9, 5), adim: 2900, kaynak: 'com.google.android.apps.fitness' },
    { zaman: yerel(12), adim: 3000, kaynak: 'com.huawei.health' }, { zaman: yerel(12, 5), adim: 2900, kaynak: 'com.google.android.apps.fitness' },
  ];
  const t = await adimTaniTopla(sahte({ kayitlar }), durum({ [BUGUN]: { adim: 6000, adimKaynak: 'hc' } }), SIMDI);
  assert.equal(t.bugun.toplanmis, 6000);
  assert.equal(t.bugun.ham, 11800);
  assert.deepEqual(t.bugun.kaynaklar.map((k) => k.ad), ['Huawei Health', 'Google Fit']);
  const y = adimTaniYorum(t);
  assert.equal(y.iyi, true);
  assert.match(y.metin, /İki uygulama aynı adımı yazıyor/);
});

test('elle girilmiş gün ve geride kalan eşitleme ayrı söylenir', async () => {
  const kayitlar = [{ zaman: yerel(10), adim: 5000, kaynak: 'com.huawei.health' }];
  const elle = await adimTaniTopla(sahte({ kayitlar }), durum({ [BUGUN]: { adim: 2000 } }), SIMDI);
  assert.match(adimTaniYorum(elle).metin, /elle girdiğin 2\.000 adım.*Onu kullan/);
  const geride = await adimTaniTopla(sahte({ kayitlar }), durum({ [BUGUN]: { adim: 3000, adimKaynak: 'hc' } }), SIMDI);
  assert.match(adimTaniYorum(geride).metin, /Şimdi eşitle/);
  const yolunda = await adimTaniTopla(sahte({ kayitlar }), durum({ [BUGUN]: { adim: 5000, adimKaynak: 'hc' } }), SIMDI);
  assert.equal(adimTaniYorum(yolunda).iyi, true);
});

test('kopyalanan metin: adım sayıları ve uygulama adları var, ad/kilo yok; son 3 gün listelenir', async () => {
  const kayitlar = [{ zaman: yerel(10), adim: 5000, kaynak: 'com.huawei.health' }];
  const t = await adimTaniTopla(sahte({ kayitlar }), durum({ [BUGUN]: { adim: 5000, adimKaynak: 'hc' } }, { sonHata: { zaman: SIMDI.toISOString(), hata: 'Health Connect yanıt vermedi.', ayrinti: 'zaman-asimi: x' } }), SIMDI);
  const m = adimTaniMetni(t);
  assert.match(m, /Bugün toplanmış: 5\.000/);
  assert.match(m, /Huawei Health: 5\.000/);
  assert.match(m, /Son eşitleme hatası/);
  assert.equal(t.gunler.length, 3);
  assert.doesNotMatch(m, /Deneme|100 ?kg/);
});
