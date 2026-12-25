// tools/android_hazirla.py: Capacitor 8 şablonunu taklit eden sahte bir projede çalıştırılır (Android SDK gerekmez).
// Seçilebilir simge: üç activity-alias (varsayılan F6 açık), mipmap seti, renkler, AppIcon eklentisi.
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, cp, rm, access } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..');
const python = ['python3', 'python'].find((p) => spawnSync(p, ['--version']).status === 0);

const MANIFEST = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">
    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/AppTheme">
        <activity
            android:configChanges="orientation|keyboardHidden|keyboard|screenSize|locale|smallestScreenSize|screenLayout|uiMode|navigation|density"
            android:name=".MainActivity"
            android:label="@string/title_activity_main"
            android:theme="@style/AppTheme.NoActionBarLaunch"
            android:launchMode="singleTask"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
        <provider android:name="androidx.core.content.FileProvider" android:authorities="\${applicationId}.fileprovider" android:exported="false" android:grantUriPermissions="true">
            <meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/file_paths"></meta-data>
        </provider>
    </application>
    <uses-permission android:name="android.permission.INTERNET" />
</manifest>
`;

const STYLES = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="AppTheme" parent="Theme.AppCompat.Light.DarkActionBar">
        <item name="colorPrimary">@color/colorPrimary</item>
    </style>
    <style name="AppTheme.NoActionBar" parent="Theme.AppCompat.DayNight.NoActionBar">
        <item name="android:background">@null</item>
    </style>
    <style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="android:background">@drawable/splash</item>
    </style>
</resources>
`;

test('android_hazirla.py: seçilebilir simge (3 alias, varsayılan F6), mipmap seti, AppIcon eklentisi', { skip: !python && 'python yok' }, async () => {
  const d = await mkdtemp(join(tmpdir(), 'denge-android-'));
  try {
    await cp(join(KOK, 'icons'), join(d, 'icons'), { recursive: true });
    await cp(join(KOK, 'capacitor.config.json'), join(d, 'capacitor.config.json'));
    await mkdir(join(d, 'js'), { recursive: true });
    await cp(join(KOK, 'js', 'simgeler.js'), join(d, 'js', 'simgeler.js')); // Z1b kısayol simgelerinin glif kaynağı
    await cp(join(KOK, 'native'), join(d, 'native'), { recursive: true }); // 120/widget yerli kod ve kaynaklar
    const app = join(d, 'android', 'app');
    const java = join(app, 'src', 'main', 'java', 'io', 'github', 'denge', 'saglik');
    await mkdir(java, { recursive: true });
    await mkdir(join(app, 'src', 'main', 'res', 'values'), { recursive: true });
    await writeFile(join(app, 'src', 'main', 'AndroidManifest.xml'), MANIFEST);
    // Açılış görseli: Capacitor şablonunun teması ve kendi logosu
    await writeFile(join(app, 'src', 'main', 'res', 'values', 'styles.xml'), STYLES);
    await mkdir(join(app, 'src', 'main', 'res', 'drawable-port-xhdpi'), { recursive: true });
    await writeFile(join(app, 'src', 'main', 'res', 'drawable-port-xhdpi', 'splash.png'), 'capacitor logosu');
    await writeFile(join(app, 'build.gradle'), 'android {\n    defaultConfig {\n        versionCode 1\n        versionName "1.0"\n    }\n}\n\ndependencies {\n    implementation fileTree(include: [\'*.jar\'], dir: \'libs\')\n}\n');
    await writeFile(join(d, 'android', 'variables.gradle'), 'ext {\n    minSdkVersion = 24\n    compileSdkVersion = 36\n    targetSdkVersion = 36\n}\n');
    await writeFile(join(java, 'MainActivity.java'), 'package io.github.denge.saglik;\n\nimport com.getcapacitor.BridgeActivity;\n\npublic class MainActivity extends BridgeActivity {}\n');

    const r = spawnSync(python, [join(KOK, 'tools', 'android_hazirla.py'), '--surum', '1.5.0', '--kod', '42'], { cwd: d, encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    assert.equal(r.status, 0, r.stderr || r.stdout);
    assert.match(r.stdout, /3 seçilebilir simge \(varsayılan f6\)/);
    // Google ile giriş: eklenti kayıtlı, kitaplıklar birer kez eklenir
    assert.match(await readFile(join(java, 'MainActivity.java'), 'utf8'), /registerPlugin\(GoogleGirisPlugin\.class\)/); await access(join(java, 'GoogleGirisPlugin.java'));
    { const g = await readFile(join(app, 'build.gradle'), 'utf8'); for (const b of ['androidx.credentials:credentials:', 'credentials-play-services-auth:', 'identity.googleid:googleid:']) assert.equal(g.split(b).length, 2, b); }
    const vg = await readFile(join(d, 'android', 'variables.gradle'), 'utf-8');
    assert.match(vg, /minSdkVersion = 26/, 'Health Connect için minSdk 26');
    assert.match(vg, /targetSdkVersion = 36/, 'Capacitor 8 hedef SDK korunur');

    // Açılış: Kiloa'nın laciverti ve simgesi; Capacitor'ın logosu kalmaz, öteki temalar değişmez
    const st = await readFile(join(app, 'src', 'main', 'res', 'values', 'styles.xml'), 'utf-8');
    assert.ok(!st.includes('drawable/splash'), 'Capacitor açılış görseli kalktı');
    assert.match(st, /NoActionBarLaunch" parent="Theme\.SplashScreen">[\s\S]*windowSplashScreenBackground">@color\/acilis_zemin[\s\S]*windowSplashScreenAnimatedIcon">@mipmap\/ic_launcher_foreground[\s\S]*postSplashScreenTheme">@style\/AppTheme\.NoActionBar</);
    assert.match(st, /<style name="AppTheme\.NoActionBar" parent="Theme\.AppCompat\.DayNight\.NoActionBar">/);
    assert.equal(st.match(/<style /g).length, 3);
    await assert.rejects(access(join(app, 'src', 'main', 'res', 'drawable-port-xhdpi', 'splash.png')));
    const zemin = /acilis_zemin">(#[0-9A-F]{6})</.exec(await readFile(join(app, 'src', 'main', 'res', 'values', 'acilis.xml'), 'utf-8'))[1];
    assert.equal(zemin, JSON.parse(await readFile(join(KOK, 'capacitor.config.json'), 'utf-8')).android.backgroundColor, 'açılış zemini uygulamanınkiyle aynı');

    const m = await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8');
    // Y1 otomatik dosya yedeği: Android 10 ve altında depolama izni (yalnız ≤ 29), Android 10'da eski depolama kipi
    assert.match(m, /WRITE_EXTERNAL_STORAGE" android:maxSdkVersion="29"/);
    assert.match(m, /<application android:requestLegacyExternalStorage="true"/);
    assert.equal(m.match(/requestLegacyExternalStorage/g).length, 1);
    const alias =[...m.matchAll(/<activity-alias[\s\S]*?<\/activity-alias>/g)].map((x) => x[0]);
    assert.equal(alias.length, 3);
    const al = (ad) => alias.find((x) => x.includes(`android:name=".${ad}"`));
    assert.match(al('DengeF6'), /android:enabled="true"/);
    assert.match(al('DengeMevcut'), /android:enabled="false"/);
    assert.match(al('DengeT6'), /android:enabled="false"/);
    for (const a of alias) {
      assert.match(a, /android:targetActivity="\.MainActivity"/);
      assert.match(a, /android:label="@string\/app_name"/);
      assert.match(a, /android\.intent\.category\.LAUNCHER/);
    }
    assert.match(al('DengeT6'), /@mipmap\/ic_launcher_t6"/);
    const ana = m.match(/<activity\s[\s\S]*?<\/activity>/)[0];
    assert.ok(!ana.includes('LAUNCHER'), 'ana activity artık başlatıcıda görünmez (çift simge olmasın)');
    assert.equal((m.match(/android\.intent\.category\.LAUNCHER/g) || []).length, 3);

    const res = join(app, 'src', 'main', 'res');
    for (const id of ['f6', 'mevcut', 't6']) {
      for (const dpi of ['mdpi', 'xxxhdpi']) for (const f of [`ic_launcher_${id}.png`, `ic_launcher_${id}_round.png`, `ic_launcher_${id}_foreground.png`]) await access(join(res, `mipmap-${dpi}`, f));
      const x = await readFile(join(res, 'mipmap-anydpi-v26', `ic_launcher_${id}.xml`), 'utf-8');
      assert.match(x, new RegExp(`@color/ic_launcher_${id}_background[\\s\\S]*@mipmap/ic_launcher_${id}_foreground`));
    }
    await access(join(res, 'mipmap-hdpi', 'ic_launcher.png'));
    const renk = await readFile(join(res, 'values', 'ic_launcher_background.xml'), 'utf-8');
    assert.match(renk, /name="ic_launcher_background">#141416</, 'varsayılan F6 zemini');
    assert.match(renk, /ic_launcher_mevcut_background">#101833/);
    assert.match(renk, /ic_launcher_t6_background">#0E3540/);

    const ma = await readFile(join(java, 'MainActivity.java'), 'utf-8');
    assert.match(ma, /registerPlugin\(AppIconPlugin\.class\);/);
    const pl = await readFile(join(java, 'AppIconPlugin.java'), 'utf-8');
    assert.match(pl, /@CapacitorPlugin\(name = "AppIcon"\)/);
    assert.match(pl, /"f6", "mevcut", "t6"/);
    assert.match(pl, /"DengeF6", "DengeMevcut", "DengeT6"/);
    assert.match(pl, /DONT_KILL_APP/);
    // A2: rehber yönlendirmeleri
    const aa = await readFile(join(java, 'AyarAcPlugin.java'), 'utf-8');
    assert.match(aa, /@CapacitorPlugin\(name = "AyarAc"\)/);
    for (const y of ['public void ac(', 'public void yuklu(', 'public void uygulamaAc(', 'public void bilgi(']) assert.ok(aa.includes(y), y);
    assert.match(ma, /registerPlugin\(AyarAcPlugin\.class\);[^}]*super\.onCreate/, 'eklentiler super.onCreate öncesi kaydedilir');
    const q = m.match(/<queries>[\s\S]*?<\/queries>/)?.[0] || '';
    // Telefonun kendi adım sayacı: eklenti, bağımlılık bir kez, tek izin
    assert.match(ma, /registerPlugin\(TelefonAdimPlugin\.class\);[^}]*super\.onCreate/);
    // Sayfa yakınlaştırması kapalı; köprü kurulduktan sonra (super.onCreate) ayarlanır
    assert.match(ma, /super\.onCreate\(savedInstanceState\);[\s\S]*setSupportZoom\(false\);\s*ayar\.setBuiltInZoomControls\(false\);/);
    const ta = await readFile(join(java, 'TelefonAdimPlugin.java'), 'utf-8');
    assert.match(ta, /^package io\.github\.denge\.saglik;/);
    assert.match(ta, /@CapacitorPlugin\(name = "TelefonAdim"/);
    assert.equal((ta.match(/\{/g) || []).length, (ta.match(/\}/g) || []).length);
    assert.equal((await readFile(join(app, 'build.gradle'), 'utf-8')).match(/play-services-fitness:21\.2\.0/g).length, 1);
    assert.match(m, /android\.permission\.ACTIVITY_RECOGNITION/);
    // Görsel paylaşma: eklenti kayıtlı, adı web tarafıyla aynı
    const pp = await readFile(join(java, 'PaylasPlugin.java'), 'utf-8');
    assert.match(ma, /registerPlugin\(PaylasPlugin\.class\);[^}]*super\.onCreate/); assert.match(pp, /@CapacitorPlugin\(name = "Paylas"\)/); assert.match(pp, /\+ "\.fileprovider"/);
    assert.equal((pp.match(/\{/g) || []).length, (pp.match(/\}/g) || []).length); for (const y of ['public void paylas(', 'public void kaydet(']) assert.ok(pp.includes(y), y);
    for (const p of ['com.google.android.apps.healthdata', 'nl.appyhapps.healthsync', 'com.huawei.health', 'com.sec.android.app.shealth', 'com.garmin.android.apps.connectmobile']) assert.ok(q.includes(`"${p}"`), 'queries ' + p);
    // Z1a sesle yazma: mikrofon izni ve tanıma hizmeti görünürlüğü (deneme/ses)
    assert.match(m, /<uses-permission android:name="android\.permission\.RECORD_AUDIO" \/>/);
    assert.match(q, /<intent>\s*<action android:name="android\.speech\.RecognitionService" \/>\s*<\/intent>/);
    // Z1b: soğuk başlatmada ek yol yok (Capacitor BridgeActivity.load() başlangıç intent'ini eklentiye iletir; çift işlem olmasın)
    assert.ok(!/shortcutId|bekleyenKisayol/.test(ma), 'MainActivity kısayol eki yok');
    assert.ok(!/public void kisayol\(/.test(aa), 'AyarAc.kisayol yok');
    // Z1a: çevrimdışı ses paketi yalnız KURULU ise (desteklenen / bekleyen değil; izinsiz indirme yok)
    assert.match(aa, /public void sesPaketi\(PluginCall call\)/);
    assert.match(aa, /@TargetApi\(33\)\s*private void sesPaketiDenetle/);
    assert.match(aa, /getInstalledOnDeviceLanguages\(\)/);
    assert.ok(!/getSupportedOnDeviceLanguages|getPendingOnDeviceLanguages|triggerModelDownload/.test(aa), 'yalnız kurulu diller');
    for (const im of ['android.speech.RecognitionSupportCallback', 'android.speech.SpeechRecognizer', 'java.util.concurrent.atomic.AtomicBoolean', 'java.util.Locale', 'java.util.List', 'android.annotation.TargetApi']) assert.ok(aa.includes(`import ${im};`), im);
    assert.equal((aa.match(/\{/g) || []).length, (aa.match(/\}/g) || []).length, 'AyarAcPlugin süslü parantez dengesi');
    assert.match(r.stdout, /4 kısayol simgesi/);
    const ksRenk = await readFile(join(res, 'values', 'kisayol_renkler.xml'), 'utf-8');
    assert.match(ksRenk, /<color name="ks_zemin">#1A2340<\/color>/);
    for (const [ks, glif] of [['ks_tarti', 'kilo'], ['ks_su', 'su'], ['ks_yemek', 'ogun'], ['ks_magaza', 'canta']]) {
      const ad = await readFile(join(res, 'drawable-anydpi-v26', `${ks}.xml`), 'utf-8');
      assert.match(ad, new RegExp(`<adaptive-icon[\\s\\S]*@color/ks_zemin[\\s\\S]*@drawable/${ks}_on`));
      const on = await readFile(join(res, 'drawable', `${ks}_on.xml`), 'utf-8');
      assert.ok(on.includes(`"${glif}" glifi`), `${ks} → ${glif}`);
      assert.match(on, /android:viewportWidth="108"/);
      assert.ok((on.match(/android:pathData="M[^"]+"/g) || []).length >= 3, `${ks} yol sayısı`);
      assert.ok(!/<(rect|circle)\b/.test(on) && !/NaN|undefined|None/.test(on), `${ks} yalnız path`);
      assert.match(on, /gradient android:type="linear"/);
    }

    // 120/widget: beş AppWidgetProvider (dışa açık, APPWIDGET_UPDATE + bilgi xml), dışa kapalı eylem alıcısı, eklenti kaydı
    const mw = await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8');
    for (const [sinif, xml] of [['OzetWidget', 'ozet'], ['HizliEkleWidget', 'hizli'], ['SuWidget', 'su'], ['KiloWidget', 'kilo'], ['MebranWidget', 'mebran']]) {
      const blok = mw.match(new RegExp(`<receiver android:name="\\.${sinif}"[\\s\\S]*?</receiver>`))?.[0];
      assert.ok(blok, sinif);
      assert.match(blok, /android:exported="true"/);
      assert.match(blok, /android\.appwidget\.action\.APPWIDGET_UPDATE/);
      assert.match(blok, new RegExp(`@xml/wg_${xml}_bilgi`));
      await access(join(app, 'src', 'main', 'res', 'xml', `wg_${xml}_bilgi.xml`));
      const j = await readFile(join(java, `${sinif}.java`), 'utf-8');
      assert.match(j, /^package io\.github\.denge\.saglik;/);
    }
    assert.match(mw, /<receiver android:name="\.WidgetEylemAlici" android:exported="false" \/>/);
    assert.match(ma, /registerPlugin\(KiloaWidgetPlugin\.class\);[^}]*super\.onCreate/);
    await access(join(app, 'src', 'main', 'res', 'values-night', 'wg_renkler.xml'));
    await access(join(app, 'src', 'main', 'res', 'font', 'wg_onest_ince.ttf'));
    assert.match(r.stdout, /5 widget/);
    // İkinci çalıştırma alias'ları çoğaltmaz
    const r2 = spawnSync(python, [join(KOK, 'tools', 'android_hazirla.py'), '--surum', '1.5.0', '--kod', '43'], { cwd: d, encoding: 'utf-8', env: { ...process.env, PYTHONIOENCODING: 'utf-8' } });
    assert.equal((await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8')).match(/<activity-alias/g).length, 3, r2.stderr);
    assert.equal((await readFile(join(app, 'build.gradle'), 'utf-8')).match(/play-services-fitness/g).length, 1, 'bağımlılık çoğalmaz');
    assert.equal((await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8')).match(/<queries>/g).length, 1, 'queries çoğalmaz');
    assert.equal((await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8')).match(/RecognitionService/g).length, 1, 'tanıma sorgusu çoğalmaz');
    assert.equal(r2.status, 0, r2.stderr);
    assert.equal((await readFile(join(app, 'src', 'main', 'AndroidManifest.xml'), 'utf-8')).match(/android\.appwidget\.provider/g).length, 5, 'widget alıcıları çoğalmaz');
  } finally {
    await rm(d, { recursive: true, force: true });
  }
});

test('simge dosyaları: üç simge × web ikonları, varsayılan F6 kökte, manifest ve ayar uyumlu', async () => {
  const ayar = JSON.parse(await readFile(join(KOK, 'icons', 'simgeler.json'), 'utf-8'));
  assert.equal(ayar.varsayilan, 'f6');
  const ui = await readFile(join(KOK, 'js', 'ui.js'), 'utf-8');
  for (const s of ayar.simgeler) {
    for (const f of ['icon.svg', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-touch-icon.png', 'favicon-32.png', 'android-yuvarlak.png']) await access(join(KOK, 'icons', s.id, f));
    assert.ok(ui.includes(`id: '${s.id}'`), `ui.js SIMGELER ${s.id}`);
    const svg = await readFile(join(KOK, 'icons', s.id, 'icon.svg'), 'utf-8');
    assert.ok(!svg.includes('c2pa') && svg.length < 60000, `${s.id} SVG temiz ve küçük`);
  }
  assert.equal(await readFile(join(KOK, 'icons', 'icon.svg'), 'utf-8'), await readFile(join(KOK, 'icons', 'f6', 'icon.svg'), 'utf-8'), 'kök simge = F6');
  const man = JSON.parse(await readFile(join(KOK, 'manifest.webmanifest'), 'utf-8'));
  for (const i of man.icons) await access(join(KOK, i.src));
});

// Koordinatör denetimi (1 Aralık): .gitignore'daki "android/" kalıbı icons/*/android'i de yok sayıyordu; mipmap'ler
// hiç commit edilmemişti ve CI'da (ikonlar.py çalışmaz) android_hazirla.py düşecekti. Temiz checkout'u taklit et:
// betiğin okuduğu her dosya git'te izleniyor olmalı.
test("temiz checkout: her simgenin Android mipmap seti git'te (CI ikonlar.py çalıştırmaz)", { skip: spawnSync('git', ['--version']).status !== 0 && 'git yok' }, async () => {
  const ayar = JSON.parse(await readFile(join(KOK, 'icons', 'simgeler.json'), 'utf-8'));
  const r = spawnSync('git', ['ls-files', 'icons'], { cwd: KOK, encoding: 'utf-8' });
  assert.equal(r.status, 0, r.stderr);
  const izlenen = new Set(r.stdout.split(/\r?\n/).filter(Boolean));
  for (const s of ayar.simgeler) for (const dpi of ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']) for (const f of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) {
    assert.ok(izlenen.has(`icons/${s.id}/android/mipmap-${dpi}/${f}`), `git'te yok: icons/${s.id}/android/mipmap-${dpi}/${f}`);
  }
  // Kök Android projesi (cap add android çıktısı) yine yok sayılıyor
  assert.equal(spawnSync('git', ['check-ignore', '-q', 'android/app/build.gradle'], { cwd: KOK }).status, 0);
});

