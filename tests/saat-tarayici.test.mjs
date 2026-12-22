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
  const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saat = null; delete s.hc; delete s.saatKur; delete s.telAdim; for (const g of Object.values(s.gunler)) { delete g.adim; delete g.adimKaynak; } });`;
const BAS = `const bas = async (q) => { const x = [...document.querySelectorAll('.sayfa')].at(-1).querySelector(q); if (!x) throw new Error('yok ' + q); x.click(); await new Promise((r) => setTimeout(r, 350)); };`;
const YAZI = `[...document.querySelectorAll('.sayfa')].at(-1).innerText`;

test('Ayarlar saat kartından Huawei: üç adım, uygulama yüklü değilse Play Store, kapatılan tür istenmez, bağlanınca ilk veri beklenir', { skip: atla }, async () => {
  await t.git(`/?h=${++n}#/daha`);
  const r = await t.js(`${SAHTE(true)} await new Promise((r) => setTimeout(r, 300)); document.querySelector('#icerik [data-e="hc"]').click(); await new Promise((r) => setTimeout(r, 900)); ${BAS}
    await bas('[data-marka="huawei"]'); const ilk = ${YAZI}; await bas('[data-tamam]'); await bas('[data-git]'); await bas('[data-tamam]'); await bas('[data-tamam]');
    await bas('[data-iste="tansiyon"]'); await bas('[data-izin]'); await new Promise((r) => setTimeout(r, 400));
    return { ilk, ac: window.__ac, istek: window.__istek, son: ${YAZI}, hc: store.get().hc.bagli, saat: store.get().profil.saat };`);
  assert.match(r.ilk, /Play Store’da aç/);
  assert.equal(r.ac[0].veri, 'market://details?id=nl.appyhapps.healthsync');
  assert.ok(r.istek.read.includes('sleep') && !r.istek.read.includes('bloodPressure'));
  assert.deepEqual(r.istek.write, []);
  assert.match(r.son, /ilk veri bekleniyor/); assert.match(r.son, /Health Sync’i aç/);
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
  assert.deepEqual([b.adim, b.k], [2345, 'tel']); assert.match(b.y, /Veriler geliyor/);
  assert.deepEqual(t.hatalar, []);
});
