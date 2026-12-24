// Ayar ve uygulama yönlendirmeleri (A2): rehber kartlarının "asıl eylemi" buradan geçer. Tek yer.
// APK'da yerel AyarAc eklentisi (tools/android_hazirla.py'nin kurduğu AyarAcPlugin.java: intent başlat, paket yüklü mü,
// uygulamayı aç); web'de açıklayıcı bildirim. Kullanıcı ayardan dönünce (uygulama öne gelince) durum yeniden denetlenir;
// izin verildiyse "Bağlandı" bildirimi ve rehber bir daha önerilmez (s.rehber[konu] = 'tamam').
import { store } from './store.js';
import { eklenti } from './surum.js';
import { bildir } from './ui.js';

export const PAKET = {
  denge: 'io.github.denge.saglik',
  healthConnect: 'com.google.android.apps.healthdata',
  healthSync: 'nl.appyhapps.healthsync',
  huaweiHealth: 'com.huawei.health',
  samsung: 'com.sec.android.app.shealth',
  xiaomi: 'com.xiaomi.wearable',
  garmin: 'com.garmin.android.apps.connectmobile',
  amazfit: 'com.huami.watch.hmwatchmanager',
  google: 'com.fitbit.FitbitMobile',
};
const A = 'android.settings.';
// Hedef › { ad (web bildirimi), yap(AyarAc, bilgi) }
const HEDEF = {
  // Health Connect'te Denge'nin izin sayfası: Android 14+ yerleşik, 13 ve altı Health Connect uygulaması
  hcIzin: { ad: 'Health Connect › Uygulama izinleri › Kiloa', async yap(ac, b) {
    if (!store.get().hc?.bagli) { const { hcBaglan } = await import('./saglikbag.js'); const r = await hcBaglan(); if (r.neden === 'guncelle') return magaza(ac, PAKET.healthConnect); if (r.ok || r.neden !== 'yok') return; }
    if (b.sdk >= 34) return ac.ac({ eylem: 'android.health.connect.action.MANAGE_HEALTH_PERMISSIONS', ek: { 'android.intent.extra.PACKAGE_NAME': PAKET.denge } });
    if (!(await ac.yuklu({ paket: PAKET.healthConnect })).yuklu) return magaza(ac, PAKET.healthConnect);
    const h = eklenti('Health');
    if (h?.openHealthConnectSettings) { try { return await h.openHealthConnectSettings(); } catch {} }
    return ac.ac({ eylem: 'androidx.health.ACTION_HEALTH_CONNECT_SETTINGS' });
  } },
  // İzin penceresi artık açılmıyorsa (iki ret): Health Connect'te Kiloa'nın kendi sayfası
  hcAyar: { ad: 'Health Connect › Uygulama izinleri › Kiloa', async yap(ac, b) {
    if (b.sdk >= 34) { try { return await ac.ac({ eylem: 'android.health.connect.action.MANAGE_HEALTH_PERMISSIONS', ek: { 'android.intent.extra.PACKAGE_NAME': PAKET.denge } }); } catch {} }
    const h = eklenti('Health');
    if (h?.openHealthConnectSettings) { try { return await h.openHealthConnectSettings(); } catch {} }
    return ac.ac({ eylem: 'androidx.health.ACTION_HEALTH_CONNECT_SETTINGS' });
  } },
  samsung: { ad: 'Samsung Health', yap: (ac) => acYaDaMagaza(ac, PAKET.samsung) },
  xiaomi: { ad: 'Mi Fitness', yap: (ac) => acYaDaMagaza(ac, PAKET.xiaomi) },
  garmin: { ad: 'Garmin Connect', yap: (ac) => acYaDaMagaza(ac, PAKET.garmin) },
  amazfit: { ad: 'Zepp', yap: (ac) => acYaDaMagaza(ac, PAKET.amazfit) },
  google: { ad: 'Google Health', yap: (ac) => acYaDaMagaza(ac, PAKET.google) },
  uygulama: { ad: 'Android ayarları › Kiloa › İzinler', yap: (ac) => ac.ac({ eylem: A + 'APPLICATION_DETAILS_SETTINGS', veri: 'package:' + PAKET.denge }) },
  hcYukle: { ad: 'Play Store: Health Connect', yap: (ac) => magaza(ac, PAKET.healthConnect) },
  healthSync: { ad: 'Health Sync (yüklüyse açılır, değilse Play Store)', yap: (ac) => acYaDaMagaza(ac, PAKET.healthSync) },
  huaweiHealth: { ad: 'Huawei Health', yap: (ac) => acYaDaMagaza(ac, PAKET.huaweiHealth) },
  bildirim: { ad: 'Android ayarları › Kiloa › Bildirimler', yap: (ac) => ac.ac({ eylem: A + 'APP_NOTIFICATION_SETTINGS', ek: { 'android.provider.extra.APP_PACKAGE': PAKET.denge } }) },
  alarm: { ad: 'Android ayarları › Alarmlar ve hatırlatıcılar', yap: (ac) => ac.ac({ eylem: A + 'REQUEST_SCHEDULE_EXACT_ALARM', veri: 'package:' + PAKET.denge }) },
  kamera: { ad: 'Android ayarları › Kiloa › İzinler › Kamera', yap: (ac) => ac.ac({ eylem: A + 'APPLICATION_DETAILS_SETTINGS', veri: 'package:' + PAKET.denge }) },
  // Z1a: kalıcı reddedilen mikrofon izni (js/ses.js "Uygulama ayarlarını aç")
  mikrofon: { ad: 'Android ayarları › Kiloa › İzinler › Mikrofon', yap: (ac) => ac.ac({ eylem: A + 'APPLICATION_DETAILS_SETTINGS', veri: 'package:' + PAKET.denge }) },
  pil: { ad: 'Android ayarları › Pil optimizasyonu', yap: (ac) => ac.ac({ eylem: A + 'IGNORE_BATTERY_OPTIMIZATION_SETTINGS' }) },
};
async function magaza(ac, paket) {
  try { return await ac.ac({ eylem: 'android.intent.action.VIEW', veri: 'market://details?id=' + paket }); }
  catch { return ac.ac({ eylem: 'android.intent.action.VIEW', veri: 'https://play.google.com/store/apps/details?id=' + paket }); }
}
async function acYaDaMagaza(ac, paket) {
  return (await ac.yuklu({ paket })).yuklu ? ac.uygulamaAc({ paket }) : magaza(ac, paket);
}

// Testler ve duman testi için: yapılan yönlendirmeler (web'de sahte)
export const kayit = [];
if (typeof window !== 'undefined') window.__yonlendirKayit = kayit;

/** Uygulama telefonda yüklü mü? true / false; web'de ya da bilinmiyorsa null */
export async function yukluMu(hedef) {
  const ac = eklenti('AyarAc');
  if (!ac?.yuklu || !PAKET[hedef]) return null;
  return ac.yuklu({ paket: PAKET[hedef] }).then((r) => !!r?.yuklu).catch(() => null);
}

/** Hedefe git. konu: rehber kimliği (dönüşte denetim için). Döner: { ok, web? } */
export async function yonlendir(hedef, { konu = null } = {}) {
  const h = HEDEF[hedef];
  if (!h) return { ok: false };
  kayit.push(hedef);
  if (konu && DENETIM[konu]) bekleyen = konu;
  const ac = eklenti('AyarAc');
  if (!ac && ['bildirim', 'kamera', 'mikrofon'].includes(hedef)) { // tarayıcının ayarı sayfadan açılamaz: yeri söylenir
    import('./izin.js').then((m) => bildir(m.tarayiciYolu(hedef))).catch(() => {});
    return { ok: true, web: true };
  }
  if (!ac) {
    bildir(`Android uygulamasında açılır: ${h.ad}`);
    return { ok: true, web: true };
  }
  try {
    const b = await ac.bilgi().catch(() => ({ sdk: 0 }));
    await h.yap(ac, b);
    return { ok: true };
  } catch {
    bildir(`Açılamadı. Elle: ${h.ad}`);
    return { ok: false };
  }
}
export const hedefler = () => Object.keys(HEDEF);

// ---------- Dönüş denetimi: rehber › izin verildi mi?
const DENETIM = {
  'rehber-saat': async () => { const { hcSenkron } = await import('./saglikbag.js'); const s = store.get(); if (!s.hc?.bagli) return false; await hcSenkron(); return (store.get().hc?.izin || []).length > 0; },
  'rehber-bildirim': async () => { const n = eklenti('LocalNotifications'); return n ? (await n.checkPermissions()).display === 'granted' : false; },
  'rehber-kamera': async () => { const b = eklenti('BarcodeScanner'); return b ? (await b.checkPermissions()).camera === 'granted' : false; },
};
let bekleyen = null;
export const rehberTamam = (konu, s = store.get()) => s.rehber?.[konu] === 'tamam';
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible' || !bekleyen) return;
    const konu = bekleyen;
    bekleyen = null;
    try {
      if (await DENETIM[konu]()) {
        store.guncelle((s) => { s.rehber = { ...(s.rehber || {}), [konu]: 'tamam' }; });
        bildir('Bağlandı');
      }
    } catch {}
  });
}
