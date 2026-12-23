#!/usr/bin/env node
// Ayarlar ve "Saatini bağla" onay görüntüleri (22 Aralık): sahte Health / AyarAc / TelefonAdim eklentileriyle bütün hâller.
//   node tools/saat-cekim.mjs <klasör> [--gen 412] [--tema ikisi] [hâl...]
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';
const arg = process.argv.slice(2), sec = [], ayar = { gen: '412', tema: 'ikisi' };
for (let i = 0; i < arg.length; i++) if (arg[i].startsWith('--')) ayar[arg[i].slice(2)] = arg[++i]; else sec.push(arg[i]);
const CIKTI = sec.shift() || 'cekim-saat', G = +ayar.gen, Y = G < 400 ? 780 : 915;

// Sahte telefon. o: { hazir, neden, izin: [tür] | 'hepsi', veri, sdk, yuklu, tel: {destek, izin, saatler} }
export const SAHTE = (o = {}) => `
  const o = ${JSON.stringify({ hazir: true, izin: 'hepsi', veri: true, sdk: 34, yuklu: true, ...o })};
  const g = (n, sa, dk = 0) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(sa, dk, 0, 0); return d; };
  const kay = { sourceId: 'nl.appyhapps.healthsync', sourceName: 'Health Sync' };
  const izinli = (l) => (o.izin === 'hepsi' ? l : l.filter((x) => o.izin.includes(x)));
  const Health = {
    getPluginVersion: async () => ({ version: '8.14.1' }),
    isAvailable: async () => (o.hazir ? { available: true } : { available: false, reason: o.neden || 'Health Connect is unavailable on this device.' }),
    requestAuthorization: async () => ({}),
    checkAuthorization: async (q) => ({ readAuthorized: izinli(q.read || []), writeAuthorized: izinli(q.write || []), historyAccessAuthorized: false }),
    queryAggregated: async ({ dataType, bucket }) => ({ samples: !o.veri || o.telefonAdimi ? [] : dataType === 'heartRate' ? (bucket === 'day' ? [0, 1, 2, 3, 4].map((n) => ({ startDate: g(n, 0).toISOString(), endDate: g(n - 1, 0).toISOString(), values: { average: 74 + n, min: 52 + n, max: 128 - n * 3 } })) : []) : dataType !== 'steps' ? [] : bucket === 'hour' ? [8, 9, 12, 13, 17, 18].filter((h) => h <= new Date().getHours()).map((h, i) => ({ startDate: g(0, h).toISOString(), value: [900, 1240, 1500, 980, 1300, 922][i] })).concat([{ startDate: g(0, 0).toISOString(), value: 40 }]) : [1, 2, 3, 4, 5, 6].map((n) => ({ startDate: g(n, 0).toISOString(), endDate: g(n - 1, 0).toISOString(), value: 5000 + n * 900 })) }),
    readSamples: async ({ dataType, startDate, endDate }) => ({ samples: o.telefonAdimi ? (dataType === 'steps' && new Date(endDate) > g(0, 0) ? [{ sourceId: 'com.android.healthconnect.phone.a1', sourceName: 'phone', deviceType: 'phone', startDate: g(0, 0).toISOString(), endDate: g(0, 0, 40).toISOString(), value: 4120 }] : []) : !o.veri ? [] : dataType === 'steps' ? (new Date(startDate).toDateString() === new Date().toDateString() ? [{ ...kay, deviceType: 'watch', startDate: g(0, 0).toISOString(), endDate: g(0, 0, 40).toISOString(), value: 6882 }] : []) : dataType === 'heartRate' ? [{ ...kay, value: 72, startDate: g(0, 0).toISOString() }] : dataType === 'sleep' ? [0, 1, 2, 3, 4].map((n) => ({ ...kay, startDate: g(n + 1, 23, 40 - n * 5).toISOString(), endDate: g(n, 7, 10).toISOString(), stages: [{ stage: 'deep', durationMinutes: 85, startDate: g(n, 0).toISOString(), endDate: g(n, 1, 25).toISOString() }, { stage: 'rem', durationMinutes: 96, startDate: g(n, 4).toISOString(), endDate: g(n, 5, 36).toISOString() }] })) : dataType === 'restingHeartRate' ? [{ ...kay, startDate: g(0, 6).toISOString(), value: 61 }] : [] }),
    queryWorkouts: async () => ({ workouts: !o.veri ? [] : [{ ...kay, workoutType: 'walking', duration: 2520, totalEnergyBurned: 190, startDate: g(1, 18).toISOString(), endDate: g(1, 18, 42).toISOString(), platformId: 'a' }] }),
    saveSample: async () => ({}), openHealthConnectSettings: async () => ({}),
  };
  const AyarAc = { bilgi: async () => ({ sdk: o.sdk }), yuklu: async () => ({ yuklu: o.yuklu }), ac: async () => {}, uygulamaAc: async () => {} };
  const t = o.tel || { destek: true, izin: 'granted', saatler: 1 };
  const TelefonAdim = { durum: async () => ({ destek: t.destek, izin: t.izin, sdk: o.sdk }), baslat: async () => (!t.destek ? { ok: false, neden: 'destek' } : t.izin === 'granted' ? { ok: true } : { ok: false, neden: 'red' }), oku: async () => ({ saatler: t.saatler ? [{ bas: g(0, 0).getTime(), adim: 3180 }] : [] }), durdur: async () => {} };
  window.Capacitor = { isNativePlatform: () => true, getPlatform: () => 'android', Plugins: { Health, AyarAc, TelefonAdim, LocalNotifications: { checkPermissions: async () => ({ display: 'granted' }), getPending: async () => ({ notifications: [] }), schedule: async () => ({}), cancel: async () => ({}), addListener: async () => ({ remove() {} }), createChannel: async () => ({}) } } };`;
const AC = `const { store } = await import('/js/store.js'); store.guncelle((s) => { s.profil.saat = null; delete s.hc; s.saatKur = { nasil: { huawei: true, samsung: true, apple: true } }; delete s.telAdim; delete s.hcGunluk; delete s.hcGosterge; for (const [t, g] of Object.entries(s.gunler)) { if (t < new Date(Date.now() - 6048e5).toISOString().slice(0, 10)) continue; delete g.adim; delete g.adimKaynak; g.hareket = (g.hareket || []).filter((x) => x.kaynak !== 'hc'); } if (s.saglikVeri) { delete s.saglikVeri.uyku; delete s.saglikVeri.nabiz; } });
  const { saatBaglaAc } = await import('/js/saatEkran.js'); saatBaglaAc(); const bas = async (q) => { const x = [...document.querySelectorAll('.sayfa')].at(-1).querySelector(q); if (!x) throw new Error('yok: ' + q); x.click(); await new Promise((r) => setTimeout(r, 450)); }; await new Promise((r) => setTimeout(r, 400));`;
const ONERI = (rota) => `await bas('[data-kapat]'); await new Promise((r) => setTimeout(r, 500)); store.guncelle((s) => { delete s.telOneri; s.profil.saat = null; for (const g of Object.values(s.gunler)) { g.adim = 0; delete g.adimKaynak; } }); location.hash = '#/${rota}'; await new Promise((r) => setTimeout(r, 1200));`;
const HUAWEI = `await bas('[data-marka="huawei"]');`, IZIN = `${HUAWEI} await bas('[data-tamam]'); await bas('[data-tamam]');`;
export const HALLER = [
  ['marka-sec', {}, ''], ['huawei-1', {}, HUAWEI], ['huawei-2-yuklu-degil', { yuklu: false }, `${HUAWEI} await bas('[data-tamam]');`], ['huawei-yollar', {}, `${HUAWEI} await bas('[data-tamam]'); await bas('[data-yollar]');`], ['huawei-healthsync', {}, `${HUAWEI} await bas('[data-tamam]'); await bas('[data-yollar]'); await bas('[data-yol="healthsync"]');`],
  ...[0, 1, 2, 3, 4, 5].map((i) => [`nasil-huawei-${i + 1}`, {}, `const N = await import('/js/nasilYap.js'), M = await import('/js/saatMarka.js'); N.nasilAc(M.marka('huawei'), { baslangic: ${i} }); await new Promise((r) => setTimeout(r, 500));`]),
  ...[['huawei', 'dosya', 4], ['apple', 'telefon', 2], ['apple', 'kestirme', 3]].flatMap(([m, y, k]) => Array.from({ length: k }, (_, i) => [`yol-${y}-${i + 1}`, null, `const N = await import('/js/nasilYap.js'), M = await import('/js/saatMarka.js'); N.nasilAc({ ...M.marka('${m}'), yolId: '${y}' }, { baslangic: ${i} }); await new Promise((r) => setTimeout(r, 500));`])),
  ...[0, 1, 2, 3].map((i) => [`nasil-apple-${i + 1}`, null, `const N = await import('/js/nasilYap.js'), M = await import('/js/saatMarka.js'); N.nasilAc(M.marka('apple'), { baslangic: ${i} }); await new Promise((r) => setTimeout(r, 500));`]),
  ['bagli-telefon', { telefonAdimi: true }, `${IZIN} await bas('[data-izin]');`], ['dosya-sec', null, `(await import('/js/dosyaAl.js')).dosyaAlAc('huawei'); await new Promise((r) => setTimeout(r, 400));`], ['kestirme', null, `await (await import('/js/iphoneSaglik.js')).appleSaglikAc(); await new Promise((r) => setTimeout(r, 400));`],
  ['izin', {}, IZIN], ['bagli-veri', {}, `${IZIN} await bas('[data-izin]');`], ['bagli-veri-yok', { veri: false }, `${IZIN} await bas('[data-izin]');`],
  ['izin-red', { izin: [] }, `${IZIN} await bas('[data-izin]');`], ['izin-ayar', { izin: [] }, `${IZIN} await bas('[data-izin]'); await bas('[data-izin]');`],
  ['hc-yok', { hazir: false }, `${IZIN} await bas('[data-izin]');`], ['hc-eski', { hazir: false, neden: 'Health Connect needs an update.' }, `${IZIN} await bas('[data-izin]');`],
  ['samsung', {}, `await bas('[data-marka="samsung"]');`], ['apple', {}, `await bas('[data-marka="apple"]');`],
  ['telefon-14', {}, `await bas('[data-telefon]');`], ['telefon-14-bekliyor', { veri: false }, `await bas('[data-telefon]');`], ['telefon-eski', { sdk: 30, hazir: false }, `await bas('[data-telefon]');`],
  ['telefon-izin-red', { sdk: 30, hazir: false, tel: { destek: true, izin: 'denied' } }, `await bas('[data-telefon]');`], ['telefon-yok', { sdk: 28, hazir: false, tel: { destek: false } }, `await bas('[data-telefon]');`],
  ['web', null, HUAWEI],
  // "Adımını telefonun saysın" önerisi: Bugün, Adım ekranı, kurulumdan sonraki saat sorusu ve başladıktan sonrası
  ['oneri-bugun', { veri: false }, ONERI('bugun')], ['oneri-adim', { veri: false }, `${ONERI('bugun')} (await import('/js/adimEkran.js')).adimDetayAc(); await new Promise((r) => setTimeout(r, 900));`],
  ['oneri-saatim-yok', { veri: false }, `${ONERI('bugun')} (await import('/js/tanis.js')).tanisAc('saat'); await new Promise((r) => setTimeout(r, 400)); await bas('[data-tanis-saat="yok"]'); await new Promise((r) => setTimeout(r, 500));`],
  ['oneri-basladi', { telefonAdimi: true }, `${ONERI('bugun')} (await (await import('/js/telefonAdim.js')).telefonSaysin()); await new Promise((r) => setTimeout(r, 900));`],
  ['baglanti-sayfasi', {}, `${IZIN} await bas('[data-izin]'); await bas('[data-kapat]'); await new Promise((r) => setTimeout(r, 500)); (await import('/js/hcEkran.js')).hcAc(); await new Promise((r) => setTimeout(r, 700));`],
  ['ayarlar-bagli', {}, `${IZIN} await bas('[data-izin]'); await bas('[data-kapat]'); await new Promise((r) => setTimeout(r, 600));`],
];
await mkdir(CIKTI, { recursive: true });
const t = await tarayiciAc({ genislik: G, yukseklik: Y, olcek: 2 });
let n = 0;
for (const tema of ayar.tema === 'ikisi' ? ['koyu', 'acik'] : [ayar.tema]) {
  await t.boyut(G, Y, 2, true); await t.git('/?s=1#/daha'); await profilYukle(t.js, 'demo', tema);
  for (const [id, o, is] of HALLER.filter(([i]) => !sec.length || sec.includes(i))) {
    await t.boyut(G, Y, 2, true); await t.git(`/?s=${++n}#/daha`);
    try { await t.js(`${o ? SAHTE(o) : ''} ${AC} ${is} return 1`); } catch (e) { console.log(`HATA ${id}: ${e.message.split('\n')[0]}`); continue; }
    await bekle(350);
    // Taşma: hiçbir öğe ekranın dışına çıkmaz, düğme yazısı kesilmez
    const tas = await t.js(`const s = [...document.querySelectorAll('.sayfa')].at(-1) || document.querySelector('#icerik'); return [...s.querySelectorAll('button, b, p, h3, span')].filter((x) => { const r = x.getBoundingClientRect(); return r.width && !x.closest('.gizli-metin, .cip-sira, svg, .ny-serit') && (r.right > innerWidth + 1 || r.left < -1 || (x.matches('.dugme, .sb-marka, .sb-adim, .ds-karo, .ay-saat, .sb-telefon') && x.scrollWidth > x.clientWidth + 2)); }).slice(0, 4).map((x) => x.className + ':' + x.textContent.trim().slice(0, 30))`);
    if (tas.length) console.log(`TASMA ${id}-${tema}:`, tas.join(' | '));
    const boy = await t.js(`const s = document.querySelector('.sayfa .sayfa-govde'); return s ? s.scrollHeight - s.clientHeight + innerHeight : document.documentElement.scrollHeight`);
    if (boy > Y) { await t.boyut(G, Math.min(4200, Math.round(boy * (id === 'ayarlar-bagli' ? 1 : 1.12))), 2, true); await bekle(350); }
    await writeFile(join(CIKTI, `${id}-${tema}.png`), await t.goruntu());
  }
}
if (t.hatalar.length) console.log('konsol:', [...new Set(t.hatalar)].slice(0, 6));
await t.kapat(); process.exit(0);
