// Saat bağlama akışı tarayıcıda (sahte eklenti): marka seç → adımlar → izin → veri; ret ve telefon yolu.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
const chrome = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find((x) => x && existsSync(x));
const atla = !chrome && 'Chrome yok';
let t, n = 0;
before(async () => { if (atla) return; const { tarayiciAc } = await import('../tools/tarayici.mjs'); const { profilYukle } = await import('../tools/profiller.mjs'); t = await tarayiciAc({ genislik: 360, yukseklik: 780, olcek: 1 }); await t.git('/?h=0#/daha'); await profilYukle(t.js, 'demo', 'koyu'); });
after(async () => { await t?.kapat(); });
const SAHTE = (izin, sdk = 34) => `window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: {
  Health: { getPluginVersion: async () => ({ version: '8.14.1' }), isAvailable: async () => ({ available: ${sdk >= 34} }), requestAuthorization: async (o) => { window.__istek = o; }, checkAuthorization: async (o) => ({ readAuthorized: ${izin} ? o.read : [], writeAuthorized: [] }), queryAggregated: async () => ({ samples: [] }), readSamples: async () => ({ samples: [] }), queryWorkouts: async () => ({ workouts: [] }) },
  AyarAc: { bilgi: async () => ({ sdk: ${sdk} }), yuklu: async () => ({ yuklu: false }), ac: async (x) => { (window.__ac ||= []).push(x); }, uygulamaAc: async () => {} },
  TelefonAdim: { durum: async () => ({ destek: true, izin: 'granted', sdk: ${sdk} }), baslat: async () => ({ ok: true }), oku: async () => ({ saatler: [{ bas: new Date().setHours(0, 0, 0, 0), adim: 2345 }] }) } } };
  const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saat = null; delete s.hc; s.saatKur = { nasil: { huawei: true, samsung: true, apple: true } }; delete s.telAdim; for (const g of Object.values(s.gunler)) { delete g.adim; delete g.adimKaynak; } });`;
const BAS = `const bas = async (q) => { const x = [...document.querySelectorAll('.sayfa')].at(-1).querySelector(q); if (!x) throw new Error('yok ' + q); x.click(); await new Promise((r) => setTimeout(r, 350)); };`;
const YAZI = `[...document.querySelectorAll('.sayfa')].at(-1).innerText`;

test('Ayarlar saat kartından Huawei: önce doğrudan yol, listede yoksa Health Sync; uygulama yüklü değilse Play Store, kapatılan tür istenmez, bağlanınca ilk veri beklenir', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`${SAHTE(true)} await new Promise((r) => setTimeout(r, 300)); document.querySelector('#icerik [data-e="hc"]').click(); await new Promise((r) => setTimeout(r, 900)); ${BAS}
    await bas('[data-marka="huawei"]'); const ilk = ${YAZI}; await bas('[data-tamam]'); const iki = ${YAZI}; await bas('[data-yollar]'); const yollar = ${YAZI}; await bas('[data-yol="healthsync"]'); await new Promise((r) => setTimeout(r, 500)); const anlatim = document.querySelector('.sayfa.ny h3')?.textContent; await bas('[data-kapat]'); await new Promise((r) => setTimeout(r, 600)); await bas('[data-git]'); await bas('[data-tamam]'); await bas('[data-tamam]');
    await bas('[data-iste="tansiyon"]'); await bas('[data-izin]'); await new Promise((r) => setTimeout(r, 400));
    return { ilk, iki, yollar, anlatim, ac: window.__ac, istek: window.__istek, son: ${YAZI}, hc: store.get().hc.bagli, saat: store.get().profil.saat };`);
  assert.match(r.ilk, /Play Store’da aç/);
  assert.match(r.iki, /Listede Health Connect yok/); assert.match(r.yollar, /dosyayla\s*Ücretsiz[\s\S]*Birkaç gün[\s\S]*Elle gir\s*Ücretsiz[\s\S]*Health Sync ile\s*Ücretli/); assert.equal(r.anlatim, 'Health Sync’i kur', 'kart o yolun resimli adımlarını açar');
  assert.equal(r.ac[0].veri, 'market://details?id=nl.appyhapps.healthsync');
  assert.ok(r.istek.read.includes('sleep') && !r.istek.read.includes('bloodPressure'));
  assert.deepEqual(r.istek.write, []);
  assert.match(r.son, /İlk veri bekleniyor/i); assert.match(r.son, /Pil kısıtını kaldır/);
  assert.deepEqual([r.hc, r.saat], [true, 'huawei']);
});

test('ret: ilkinde yeniden sorulur, ikincide ayar açılır', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`${SAHTE(false)} const m = await import('/js/saatEkran.js'); m.saatBaglaAc(); await new Promise((r) => setTimeout(r, 300)); ${BAS}
    await bas('[data-marka="samsung"]'); await bas('[data-tamam]'); await bas('[data-izin]'); const bir = ${YAZI}; await bas('[data-izin]'); const iki = ${YAZI}; await bas('[data-git]'); return { bir, iki, ac: window.__ac.at(-1) };`);
  assert.match(r.bir, /İzin verilmedi/); assert.match(r.iki, /İzni ayardan aç/);
  assert.equal(r.ac.eylem, 'android.health.connect.action.MANAGE_HEALTH_PERMISSIONS');
});

test('saatim yok: Android 14’te yalnız adım izni istenir; eskide telefonun sayacı Bugün’e yazar', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const a = await t.js(`${SAHTE(true)} const m = await import('/js/saatEkran.js'); m.saatBaglaAc(); await new Promise((r) => setTimeout(r, 300)); ${BAS} await bas('[data-telefon]'); await new Promise((r) => setTimeout(r, 400)); return { istek: window.__istek.read, saat: store.get().profil.saat, yol: store.get().saatKur.yol };`);
  assert.deepEqual(a, { istek: ['steps'], saat: 'yok', yol: 'telefon' });
  await t.git(`/?h=${++n}#/daha`);
  const b = await t.js(`${SAHTE(true, 30)} const m = await import('/js/saatEkran.js'); const { anahtar } = await import('/js/store.js'); m.saatBaglaAc(); await new Promise((r) => setTimeout(r, 300)); ${BAS} await bas('[data-telefon]'); await new Promise((r) => setTimeout(r, 500)); const g = store.get().gunler[anahtar()]; return { adim: g.adim, k: g.adimKaynak, y: ${YAZI} };`);
  assert.deepEqual([b.adim, b.k], [2345, 'tel']); assert.match(b.y, /Adımını telefonun sayıyor/);
  assert.deepEqual(t.hatalar, []);
});

test('Nasıl yapılır: o saat ilk seçilince bir kez kendiliğinden açılır, sonra yalnız düğmeyle; 360 pikselde taşmaz', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`${SAHTE(true)} store.guncelle((s) => { delete s.saatKur; }); const m = await import('/js/saatEkran.js'); m.saatBaglaAc(); await new Promise((r) => setTimeout(r, 300)); ${BAS}
    const acik = () => document.querySelectorAll('.sayfa.ny').length;
    await bas('[data-marka="huawei"]'); await new Promise((r) => setTimeout(r, 500)); const ilk = acik(), kart = document.querySelectorAll('.ny-kart').length;
    const tasan = [...document.querySelectorAll('.ny-kart')].filter((k) => k.scrollWidth > k.clientWidth + 1 || k.scrollHeight > k.clientHeight + 1).map((k) => k.querySelector('h3').textContent);
    for (let i = 0; i < kart; i++) { await bas('[data-ny-ileri]'); await new Promise((r) => setTimeout(r, 300)); } const bitti = acik();
    await bas('[data-degistir]'); await bas('[data-marka="huawei"]'); await new Promise((r) => setTimeout(r, 400)); const iki = acik(); await bas('[data-nasil]'); await new Promise((r) => setTimeout(r, 400));
    return { ilk, kart, tasan, bitti, iki, dugmeyle: acik() };`);
  assert.deepEqual(r, { ilk: 1, kart: 6, tasan: [], bitti: 0, iki: 0, dugmeyle: 1 });
});

test('web’de Apple Watch: dosya ve kestirme yolu açılır; Apple Sağlık dosyası okunup kayıtlara eklenir', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saat = null; delete s.hc; s.saatKur = { nasil: { apple: true } }; s.saglikVeri = {}; });
    const m = await import('/js/saatEkran.js'); m.saatBaglaAc({ sec: true }); await new Promise((r) => setTimeout(r, 300)); ${BAS} await bas('[data-marka="apple"]'); const yazi = ${YAZI};
    const g = (n, h) => { const d = new Date(); d.setDate(d.getDate() - n); const y = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); return y + ' ' + h + ':00:00 +0300'; };
    const xml = '<?xml version="1.0"?><HealthData locale="tr_TR"><Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="Apple Watch" startDate="' + g(1, '00') + '" endDate="' + g(1, '07') + '" value="HKCategoryValueSleepAnalysisAsleepCore"/><Record type="HKQuantityTypeIdentifierStepCount" sourceName="Apple Watch" unit="count" startDate="' + g(1, '09') + '" endDate="' + g(1, '10') + '" value="4321"/></HealthData>';
    const D = await import('/js/dosyaAl.js'); D.dosyaAlAc('apple', { dosya: new Blob([xml]) }); await new Promise((r) => setTimeout(r, 900)); const ozet = ${YAZI}; await bas('[data-da-ekle]'); await new Promise((r) => setTimeout(r, 500));
    const s = store.get(); return { yazi, ozet, uyku: s.saglikVeri.uyku.at(-1).saat, adim: Object.values(s.gunler).some((x) => x.adim === 4321) };`);
  assert.match(r.yazi, /Apple Sağlık dosyasıyla\s*Ücretsiz[\s\S]*Kestirmeyle[\s\S]*Elle gir/); assert.match(r.ozet, /gece uyku/);
  assert.deepEqual([r.uyku, r.adim], [7, true]);
  assert.deepEqual(t.hatalar, []);
});

test('yol kartları: her marka ve yol çizimli; telefonun sayacı ve dosya resimli adımla açılır; "Dosyam hazır" dosyaya geçer; 360 pikselde taşmaz', { skip: atla }, async () => {
  await t.boyut(360, 780, 2, true); await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`${SAHTE(true)} store.guncelle((s) => { delete s.saatKur; }); const m = await import('/js/saatEkran.js'); m.saatBaglaAc({ sec: true }); const w = (n) => new Promise((r) => setTimeout(r, n)); await w(300); ${BAS}
    await bas('[data-marka="apple"]'); await w(400); const kendi = document.querySelectorAll('.sayfa.ny').length;
    const l = [...document.querySelectorAll('.yc-kart')], tasan = [...document.querySelectorAll('.yc-kart, .yc-kart *')].filter((x) => { const q = x.getBoundingClientRect(); return q.right > innerWidth || q.left < 0; }).length + l.filter((x) => x.scrollWidth > x.clientWidth + 1).length;
    const yollar = l.map((x) => [x.dataset.yol, x.querySelector('svg').childElementCount > 0]);
    await bas('[data-yol="telefon"]'); await w(500); const tel = document.querySelectorAll('.ny-kart').length; await bas('[data-kapat]'); await w(600);
    await bas('[data-yol="dosya"]'); await w(500); await bas('[data-ny-hazir]'); await w(700); return { kendi, tasan, yollar, tel, dosya: !!document.querySelector('[data-da-sec]') };`);
  assert.deepEqual(r, { kendi: 0, tasan: 0, yollar: [['dosya', true], ['kestirme', true], ['telefon', true], ['elle', true]], tel: 2, dosya: true });
});
