#!/usr/bin/env node
// Z1a (1.15.0) onay görüntüleri: mikrofon izni kart penceresi (2 kart) ve APK'da tek satır kutusu (dinlerken, cihaz üstü
// tanıma yokken "İnternet gerekebilir"). APK, sayfadan önce yüklenen sahte Capacitor nesnesiyle taklit edilir.
//   node tools/z1-cekim.mjs → docs/tasarim/onay/1.15.0/z1/<yer>-412-<gece|gun>.png
import { writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { tarayiciAc, bekle, KOK } from './tarayici.mjs';
import { profilYukle } from './profiller.mjs';

const CIKTI = join(KOK, 'docs', 'tasarim', 'onay', '1.15.0', 'z1');
await mkdir(CIKTI, { recursive: true });

// Sahte APK: ses eklentisi izinli, cihaz üstü tanıma yok, dinleme sürüyor (sonuç gelmez)
const SAHTE_APK = `window.Capacitor = { isNativePlatform: () => true, Plugins: { SpeechRecognition: {
  available: async () => ({ available: true }), checkPermissions: async () => ({ speechRecognition: 'granted' }),
  requestPermissions: async () => ({ speechRecognition: 'granted' }), isOnDeviceRecognitionAvailable: async () => ({ available: false }),
  start: () => new Promise(() => {}), stop: async () => {} } } };`;

const kart = (n) => `const h = await (await import('/js/hikaye.js')).hikayeAcId('rehber-mikrofon', { sonEylem: { ad: 'İzin ver', calistir() {} } });
  await new Promise((r) => setTimeout(r, 300)); h.goster(${n});`;
const YERLER = [
  { id: 'izin-kart-1', rota: 'ogunler', ac: kart(0) },
  { id: 'izin-kart-2', rota: 'ogunler', ac: kart(1) },
  { id: 'tek-satir-apk-dinliyor', rota: 'ogunler', apk: true, ac: `document.querySelector('.sayfa [data-tek-ac]').click();
    await new Promise((r) => setTimeout(r, 400)); document.querySelector('.sayfa [data-mikrofon]').click();
    await new Promise((r) => setTimeout(r, 400)); document.activeElement?.blur();`, parametre: '?ekle=1' },
];

const t = await tarayiciAc({ genislik: 412, yukseklik: 915, olcek: 2 });
const { js, git, boyut, cdp } = t;
let n = 0;
let apkBetik = null;
for (const tema of ['koyu', 'acik']) {
  for (const y of YERLER) {
    if (y.apk && !apkBetik) apkBetik = (await cdp('Page.addScriptToEvaluateOnNewDocument', { source: SAHTE_APK })).identifier;
    if (!y.apk && apkBetik) { await cdp('Page.removeScriptToEvaluateOnNewDocument', { identifier: apkBetik }); apkBetik = null; }
    await boyut(412, 915, 2, true);
    await git(`/?h=${++n}#/daha`); await bekle(400);
    await profilYukle(js, 'yeni', tema);
    await git(`/?c=${++n}#/${y.rota}${y.parametre || ''}`); await bekle(1000);
    await js(y.ac); await bekle(800);
    await writeFile(join(CIKTI, `${y.id}-412-${tema === 'koyu' ? 'gece' : 'gun'}.png`), await t.goruntu());
    console.log('✓', y.id, tema);
  }
}
if (t.hatalar.length) console.log('Konsol hataları:\n' + t.hatalar.join('\n'));
await t.kapat();
