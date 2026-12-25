"""`npx cap add android` sonrası Android projesini Denge için ayarlar (GitHub Actions'ta çalışır).

Kullanım: python3 tools/android_hazirla.py --surum 1.4.0 --kod 42
Yaptıkları:
  - versionCode / versionName
  - release imzası (anahtar bilgileri ortam değişkenlerinden; dosyaya şifre yazılmaz)
  - minSdk 26 (Health Connect gereği)
  - izinler: yalnızca kullanılanlar (kamera, bildirim, tam zamanlı alarm; sağlıkta adım, kilo, egzersiz, uyku, nabız,
    HRV, SpO2, vücut yağı, tansiyon ve geçmiş okuma; kilo, su ve beslenme yazma);
    eklentilerin getirdiği kullanılmayan sağlık izinleri manifest birleştirmede kaldırılır
  - ML Kit barkod tarayıcı modülü
  - bildirim simgesi (tek renkli vektör)
  - rehber yönlendirmeleri: AyarAc eklentisi (intent, paket yüklü mü, uygulama aç) ve <queries> (Health Connect,
    Health Sync, Huawei Health)
  - seçilebilir uygulama simgesi: icons/simgeler.json'daki her simge için mipmap seti ve uyarlanabilir ikon,
    ana activity yerine üç activity-alias (varsayılan F6 açık, diğerleri kapalı) ve AppIcon eklentisi
    (PackageManager.setComponentEnabledSetting ile seçileni açar, diğerlerini kapatır; DONT_KILL_APP)
  - sesle yazma (Z1a, @capgo/capacitor-speech-recognition): RECORD_AUDIO izni ve <queries> içinde
    android.speech.RecognitionService (Android 11+ tanıma hizmetini görmeden "yok" der)
  - simge kısayolları (Z1b, @capawesome/capacitor-app-shortcuts): js/simgeler.js'teki glif setinden uyarlanabilir
    kısayol simgeleri (res/drawable-anydpi-v26/ks_*.xml). Soğuk başlatmada ek kod gerekmez: Capacitor 8
    BridgeActivity.load() başlangıç intent'ini onNewIntent ile eklentiye iletir, eklenti olayı JS dinleyene dek saklar.
  - AyarAc.sesPaketi(): Türkçe çevrimdışı ses paketi kurulu mu (Android 13+; js/ses.js yalnız kuruluysa cihaz üstü tanır)
  - ana ekran widget'ları (120/widget): native/android/widget/ altındaki Java ve res dosyaları projeye kopyalanır
    (paket adı capacitor.config.json'dan), manifeste beş AppWidgetProvider ve dışa kapalı eylem alıcısı eklenir,
    KiloaWidget eklentisi MainActivity'de kaydedilir. Web köprüsü js/widgetKopru.js (yalnız APK). Tasarım: docs/tasarim/WIDGET.md
  - telefonun kendi adım sayacı (js/telefonAdim.js): native/android/adim/TelefonAdimPlugin.java, play-services-fitness
    (Recording API, hesap gerekmez) ve ACTIVITY_RECOGNITION izni; izin yalnız kullanıcı "Telefonum saysın" deyince istenir
  - görsel paylaşma ve galeriye kaydetme (js/paylas.js): native/android/paylas/PaylasPlugin.java, Capacitor'ın kendi FileProvider'ı
  - Google ile giriş (js/uyelik.js): native/android/giris/GoogleGirisPlugin.java, Google'ın Credential Manager kitaplıkları; izin istemez
Her adım doğrulanır; beklenen yer bulunamazsa betik hata verir.
"""
import argparse, json, os, re, shutil, sys

KOK = 'android'
APP = os.path.join(KOK, 'app')
MANIFEST = os.path.join(APP, 'src', 'main', 'AndroidManifest.xml')
RES = os.path.join(APP, 'src', 'main', 'res')
JAVA = os.path.join(APP, 'src', 'main', 'java')
SIMGELER = os.path.join('icons', 'simgeler.json')
DPI = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi']

KULLANILAN_IZINLER = [
    'android.permission.CAMERA',
    'android.permission.POST_NOTIFICATIONS',
    'android.permission.SCHEDULE_EXACT_ALARM',
    'android.permission.RECEIVE_BOOT_COMPLETED',
    'android.permission.health.READ_STEPS',
    'android.permission.health.READ_WEIGHT',
    'android.permission.health.WRITE_WEIGHT',
    'android.permission.health.WRITE_HYDRATION',
    # Prompt S: akıllı saat / tartı verisi (eklenti 8.x ile okunur; 7.x'te istenmez, izin ekranında görünmez)
    'android.permission.health.READ_EXERCISE',
    'android.permission.health.READ_SLEEP',
    'android.permission.health.READ_RESTING_HEART_RATE',
    'android.permission.health.READ_HEART_RATE_VARIABILITY',
    'android.permission.health.READ_OXYGEN_SATURATION',
    # 24 Aralık: saatin topladığı öteki veriler (Sağlık ekranı)
    'android.permission.health.READ_HEART_RATE',
    'android.permission.health.READ_DISTANCE',
    'android.permission.health.READ_ACTIVE_CALORIES_BURNED',
    'android.permission.health.READ_FLOORS_CLIMBED',
    'android.permission.health.READ_RESPIRATORY_RATE',
    'android.permission.health.READ_VO2_MAX',
    'android.permission.health.READ_BODY_FAT',
    'android.permission.health.READ_BLOOD_PRESSURE',
    'android.permission.health.READ_HEALTH_DATA_HISTORY',
    'android.permission.health.WRITE_NUTRITION',
    # Z1a sesle yazma (@capgo/capacitor-speech-recognition 8.6.0); izin yalnız mikrofona ilk dokunuşta istenir
    'android.permission.RECORD_AUDIO',
    # Telefonun kendi adım sayacı (TelefonAdimPlugin)
    'android.permission.ACTIVITY_RECOGNITION',
]
# Sağlık eklentisinin kendi manifestiyle gelen ama Denge'nin kullanmadığı izinler.
KULLANILMAYAN_SAGLIK = [
    'WRITE_STEPS', 'WRITE_DISTANCE', 'WRITE_ACTIVE_CALORIES_BURNED',
    'READ_TOTAL_CALORIES_BURNED', 'WRITE_TOTAL_CALORIES_BURNED', 'READ_BASAL_METABOLIC_RATE', 'WRITE_BASAL_METABOLIC_RATE',
    'WRITE_HEART_RATE', 'WRITE_SLEEP', 'WRITE_RESPIRATORY_RATE',
    'WRITE_OXYGEN_SATURATION', 'WRITE_RESTING_HEART_RATE',
    'WRITE_HEART_RATE_VARIABILITY', 'READ_HYDRATION', 'READ_NUTRITION',
    'WRITE_BLOOD_PRESSURE', 'READ_BLOOD_GLUCOSE', 'WRITE_BLOOD_GLUCOSE', 'READ_BODY_TEMPERATURE',
    'WRITE_BODY_TEMPERATURE', 'READ_BASAL_BODY_TEMPERATURE', 'WRITE_BASAL_BODY_TEMPERATURE', 'READ_HEIGHT', 'WRITE_HEIGHT',
    'WRITE_FLOORS_CLIMBED', 'WRITE_BODY_FAT', 'WRITE_VO2_MAX',
    'WRITE_EXERCISE', 'READ_ELEVATION_GAINED', 'WRITE_ELEVATION_GAINED', 'READ_MINDFULNESS', 'WRITE_MINDFULNESS',
    'READ_HEALTH_DATA_IN_BACKGROUND', 'READ_SPEED', 'WRITE_SPEED', 'READ_POWER', 'WRITE_POWER',
    'READ_LEAN_BODY_MASS', 'WRITE_LEAN_BODY_MASS', 'READ_BONE_MASS', 'WRITE_BONE_MASS',
]

BILDIRIM_SIMGESI = '''<?xml version="1.0" encoding="utf-8"?>
<!-- Denge bildirim simgesi: mezura halkası ve sekmesi (tek renk, sistem boyar). -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp" android:height="24dp" android:viewportWidth="24" android:viewportHeight="24">
    <path android:fillColor="#FFFFFFFF"
        android:pathData="M12,3.5a8.5,8.5 0,1 0,0.01 0zM12,6.8a5.2,5.2 0,1 1,-0.01 0z" android:fillType="evenOdd"/>
    <path android:fillColor="#FFFFFFFF" android:pathData="M18.6,10.6l3.4,1.8 -1.6,3 -3.4,-1.8z"/>
    <path android:fillColor="#FFFFFFFF" android:pathData="M10.5,11.3h3v1.4h-3z"/>
</vector>
'''


def oku(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def yaz(p, s):
    os.makedirs(os.path.dirname(p), exist_ok=True)
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


def sart(kosul, mesaj):
    if not kosul:
        print('HATA: ' + mesaj, file=sys.stderr)
        sys.exit(1)


def surum(surum, kod):
    p = os.path.join(APP, 'build.gradle')
    s = oku(p)
    s, n1 = re.subn(r'versionCode \d+', f'versionCode {kod}', s)
    s, n2 = re.subn(r'versionName "[^"]*"', f'versionName "{surum}"', s)
    sart(n1 == 1 and n2 == 1, 'build.gradle içinde versionCode/versionName bulunamadı')
    s += '''
// Denge release imzası: değerler GitHub secret'larından ortam değişkeni olarak gelir.
android {
    signingConfigs {
        denge {
            storeFile file(System.getenv("DENGE_KEYSTORE"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASS")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.denge
        }
    }
}
'''
    yaz(p, s)


def min_sdk():
    p = os.path.join(KOK, 'variables.gradle')
    s = oku(p)
    s, n = re.subn(r'minSdkVersion = \d+', 'minSdkVersion = 26', s)
    sart(n == 1, 'variables.gradle içinde minSdkVersion bulunamadı')
    yaz(p, s)


def manifest():
    s = oku(MANIFEST)
    if 'xmlns:tools=' not in s:
        s, n = re.subn(r'<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ', s, count=1)
        sart(n == 1, 'manifest kök öğesi bulunamadı')
    izinler = ''.join(f'    <uses-permission android:name="{i}" />\n' for i in KULLANILAN_IZINLER if i not in s)
    izinler += ''.join(f'    <uses-permission android:name="android.permission.health.{i}" tools:node="remove" />\n' for i in KULLANILMAYAN_SAGLIK)
    # Y1 otomatik dosya yedeği (Belgeler/Denge, @capacitor/filesystem): Android 10 ve altında depolama izni.
    # Android 11+ uygulamanın kendi oluşturduğu Belgeler dosyaları için izin istemez.
    for izin in ('WRITE_EXTERNAL_STORAGE', 'READ_EXTERNAL_STORAGE'):
        if f'android.permission.{izin}' not in s:
            izinler += f'    <uses-permission android:name="android.permission.{izin}" android:maxSdkVersion="29" />\n'
    s, n = re.subn(r'(\s*<application)', '\n' + izinler.rstrip('\n') + r'\1', s, count=1)
    sart(n == 1, '<application> bulunamadı')
    # Android 10'da Belgeler'e doğrudan yazmak için eski depolama kipi (11+ yok sayar)
    if 'requestLegacyExternalStorage' not in s:
        s, n = re.subn(r'<application(\s)', r'<application android:requestLegacyExternalStorage="true"\1', s, count=1)
        sart(n == 1, '<application> öğesi bulunamadı (eski depolama kipi)')
    meta = '        <meta-data android:name="com.google.mlkit.vision.DEPENDENCIES" android:value="barcode_ui" />\n    </application>'
    s, n = re.subn(r'\s*</application>', '\n' + meta, s, count=1)
    sart(n == 1, '</application> bulunamadı')
    # Android 11+ paket görünürlüğü: rehberlerin "yüklü mü / aç" denetlediği uygulamalar (A2, AyarAcPlugin) ve
    # Z1a: SpeechRecognizer, tanıma hizmetini (RecognitionService) göremezse "yok" der; eklentinin manifestinde yok.
    if '<queries>' not in s:
        sorgu = '    <queries>\n' + ''.join(f'        <package android:name="{x}" />\n' for x in SORGU_PAKETLERI) + '    </queries>\n</manifest>'
        s, n = re.subn(r'\s*</manifest>\s*$', '\n' + sorgu + '\n', s, count=1)
        sart(n == 1, '</manifest> bulunamadı')
    if SORGU_SES not in s:
        niyet = f'        <intent>\n            <action android:name="{SORGU_SES}" />\n        </intent>\n    </queries>'
        s, n = re.subn(r'\s*</queries>', '\n' + niyet, s, count=1)
        sart(n == 1, '</queries> bulunamadı (tanıma hizmeti sorgusu)')
    yaz(MANIFEST, s)
    for i in KULLANILAN_IZINLER:
        sart(i in s, i + ' eklenemedi')


def kaynaklar():
    yaz(os.path.join(RES, 'drawable', 'ic_stat_denge.xml'), BILDIRIM_SIMGESI)
    kisayol_simgeleri()
    acilis_gorseli()


# ---------- Açılış görseli ----------
# Capacitor şablonu açılışta kendi logosunu (drawable*/splash.png) arka plan yapıyordu. Yerine Kiloa'nın laciverti ve
# uygulama simgesi: Android 12+ sistemin açılış ekranı, öncesi core-splashscreen aynı değerleri okur.
ACILIS_ZEMIN = '#0E1322'  # capacitor.config.json backgroundColor ile aynı (tests/android.test.mjs)
ACILIS_TEMA = '''<style name="AppTheme.NoActionBarLaunch" parent="Theme.SplashScreen">
        <item name="windowSplashScreenBackground">@color/acilis_zemin</item>
        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>
        <item name="postSplashScreenTheme">@style/AppTheme.NoActionBar</item>
    </style>'''


def acilis_temasi(s):
    """styles.xml metni → açılış teması Kiloa'nın; ikinci çağrıda değişmez."""
    s, n = re.subn(r'<style name="AppTheme\.NoActionBarLaunch".*?</style>', lambda _: ACILIS_TEMA, s, count=1, flags=re.S)
    sart(n == 1, 'styles.xml içinde AppTheme.NoActionBarLaunch yok (Capacitor şablonu değişmiş olabilir)')
    return s


def acilis_gorseli():
    yol = os.path.join(RES, 'values', 'styles.xml')
    yaz(yol, acilis_temasi(oku(yol)))
    yaz(os.path.join(RES, 'values', 'acilis.xml'),
        f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="acilis_zemin">{ACILIS_ZEMIN}</color>\n</resources>\n')
    for k in sorted(os.listdir(RES)):
        g = os.path.join(RES, k, 'splash.png')
        if k.startswith('drawable') and os.path.exists(g):
            os.remove(g)


# ---------- Z1b simge kısayolları: uyarlanabilir kısayol simgeleri ----------
# Kaynak: js/simgeler.js "Dolu kutu" glif seti (tek yer). Kısayol simgesi → glif; js/kisayol.js KISAYOLLAR ile aynı
# (tests/kisayol.test.mjs denetler). Koyu mürekkep zemin, sağ altta konu renginde ışıltı, degrade glif; oyulan
# ayrıntılar zemin renginde. 108 dp tuvalin görünen 72 dp'si simgeKutusu'nun 42 birimlik kutusuna denk gelir.
SIMGELER_JS = os.path.join('js', 'simgeler.js')
KISAYOL_SIMGELERI = {'ks_tarti': 'kilo', 'ks_su': 'su', 'ks_yemek': 'ogun', 'ks_magaza': 'canta'}
KS_MUREKKEP = '#1A2340'


def glif_oku(ad):
    s = oku(SIMGELER_JS)
    m = re.search(r'^\s*' + re.escape(ad) + r': \{(.*)\},?\s*$', s, re.M)
    sart(m, f'js/simgeler.js içinde "{ad}" simgesi yok')
    return dict(re.findall(r"(\w+): '([^']*)'", m.group(1)))


def _yol(etiket, a):
    """SVG şekli → VectorDrawable pathData (rect, circle, path)."""
    if etiket == 'path':
        return a['d']
    if etiket == 'circle':
        cx, cy, r = float(a['cx']), float(a['cy']), float(a['r'])
        return f'M{cx - r:g},{cy:g}a{r:g},{r:g} 0 1,0 {2 * r:g},0a{r:g},{r:g} 0 1,0 {-2 * r:g},0z'
    x, y, w, h = (float(a[k]) for k in ('x', 'y', 'width', 'height'))
    r = min(float(a.get('rx', '0')), w / 2, h / 2)
    if not r:
        return f'M{x:g},{y:g}h{w:g}v{h:g}h{-w:g}z'
    return (f'M{x + r:g},{y:g}h{w - 2 * r:g}a{r:g},{r:g} 0 0,1 {r:g},{r:g}v{h - 2 * r:g}a{r:g},{r:g} 0 0,1 {-r:g},{r:g}'
            f'h{-(w - 2 * r):g}a{r:g},{r:g} 0 0,1 {-r:g},{-r:g}v{-(h - 2 * r):g}a{r:g},{r:g} 0 0,1 {r:g},{-r:g}z')


def _sekiller(parca):
    for etiket, govde in re.findall(r'<(rect|circle|path)\b([^>]*?)/?>', parca or ''):
        a = dict(re.findall(r'([\w-]+)="([^"]*)"', govde))
        sart('transform' not in a, 'kısayol simgesi: transform desteklenmiyor')
        yield etiket, a


def _degrade(nitelik, r1, r2):
    return (f'<aapt:attr name="{nitelik}"><gradient android:type="linear" android:startX="0" android:startY="0" '
            f'android:endX="24" android:endY="24" android:startColor="{r1}" android:endColor="{r2}" /></aapt:attr>')


def kisayol_on_plan(ad):
    g = glif_oku(ad)
    r1, r2 = g['r1'], g['r2']
    kalin = g.get('kalin', '1.9')
    satir = []
    # govde: degrade dolgu; detay: zemin renginde (oyuk); cizgi: degrade çizgi
    for etiket, a in _sekiller(g.get('govde')):
        tur = ' android:fillType="evenOdd"' if a.get('fill-rule') == 'evenodd' else ''
        satir.append(f'        <path android:pathData="{_yol(etiket, a)}"{tur}>\n            {_degrade("android:fillColor", r1, r2)}\n        </path>')
    for etiket, a in _sekiller(g.get('detay')):
        if a.get('fill') == 'none':
            satir.append(f'        <path android:pathData="{_yol(etiket, a)}" android:strokeColor="{KS_MUREKKEP}" '
                         f'android:strokeWidth="{a.get("stroke-width", "1.6")}" android:strokeLineCap="{a.get("stroke-linecap", "butt")}" '
                         f'android:strokeLineJoin="{a.get("stroke-linejoin", "miter")}" />')
        else:
            satir.append(f'        <path android:pathData="{_yol(etiket, a)}" android:fillColor="{KS_MUREKKEP}" />')
    for etiket, a in _sekiller(g.get('cizgi')):
        satir.append(f'        <path android:pathData="{_yol(etiket, a)}" android:strokeWidth="{kalin}" android:strokeLineCap="round" '
                     f'android:strokeLineJoin="round">\n            {_degrade("android:strokeColor", r1, r2)}\n        </path>')
    olcek = 72 / 42
    kay = 18 + 9 * olcek
    ix, iy = 18 + 36 * olcek, 18 + 38 * olcek
    return f'''<?xml version="1.0" encoding="utf-8"?>
<!-- Kiloa kısayol simgesi ön planı: js/simgeler.js "{ad}" glifi (tools/android_hazirla.py üretir). -->
<vector xmlns:android="http://schemas.android.com/apk/res/android" xmlns:aapt="http://schemas.android.com/aapt"
    android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
    <path android:pathData="M{ix - 34:.2f},{iy:.2f}a34,34 0 1,0 68,0a34,34 0 1,0 -68,0z">
        <aapt:attr name="android:fillColor"><gradient android:type="radial" android:centerX="{ix:.2f}" android:centerY="{iy:.2f}" android:gradientRadius="34" android:startColor="#73{r1[1:]}" android:endColor="#00{r1[1:]}" /></aapt:attr>
    </path>
    <group android:translateX="{kay:.3f}" android:translateY="{kay:.3f}" android:scaleX="{olcek:.4f}" android:scaleY="{olcek:.4f}">
''' + '\n'.join(satir) + '''
    </group>
</vector>
'''


def kisayol_simgeleri():
    for ks, ad in KISAYOL_SIMGELERI.items():
        yaz(os.path.join(RES, 'drawable', f'{ks}_on.xml'), kisayol_on_plan(ad))
        yaz(os.path.join(RES, 'drawable-anydpi-v26', f'{ks}.xml'),
            '<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            f'    <background android:drawable="@color/ks_zemin" />\n    <foreground android:drawable="@drawable/{ks}_on" />\n</adaptive-icon>\n')
    yaz(os.path.join(RES, 'values', 'kisayol_renkler.xml'),
        f'<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ks_zemin">{KS_MUREKKEP}</color>\n</resources>\n')


def simge_ayar():
    with open(SIMGELER, encoding='utf-8') as f:
        return json.load(f)


def adaptif(on_plan, arka):
    return ('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
            f'    <background android:drawable="@color/{arka}" />\n    <foreground android:drawable="@mipmap/{on_plan}" />\n</adaptive-icon>\n')


def simgeler():
    """Her simge için mipmap'leri (ic_launcher_<id>, _round, _foreground) ve uyarlanabilir ikon XML'lerini kurar.
    Varsayılan simge ayrıca standart ic_launcher adlarına kopyalanır (uygulama ve bildirim ayarlarında görünen simge)."""
    ayar = simge_ayar()
    renkler = []
    for sm in ayar['simgeler']:
        i = sm['id']
        kaynak = os.path.join('icons', i, 'android')
        for d in DPI:
            for ad, hedef in [('ic_launcher.png', f'ic_launcher_{i}.png'), ('ic_launcher_round.png', f'ic_launcher_{i}_round.png'),
                              ('ic_launcher_foreground.png', f'ic_launcher_{i}_foreground.png')]:
                k = os.path.join(kaynak, f'mipmap-{d}', ad)
                sart(os.path.exists(k), f'{k} yok; önce python tools/ikonlar.py')
                os.makedirs(os.path.join(RES, f'mipmap-{d}'), exist_ok=True)
                shutil.copyfile(k, os.path.join(RES, f'mipmap-{d}', hedef))
                if i == ayar['varsayilan']:
                    shutil.copyfile(k, os.path.join(RES, f'mipmap-{d}', ad))
        yaz(os.path.join(RES, 'mipmap-anydpi-v26', f'ic_launcher_{i}.xml'), adaptif(f'ic_launcher_{i}_foreground', f'ic_launcher_{i}_background'))
        yaz(os.path.join(RES, 'mipmap-anydpi-v26', f'ic_launcher_{i}_round.xml'), adaptif(f'ic_launcher_{i}_foreground', f'ic_launcher_{i}_background'))
        renkler.append(f'    <color name="ic_launcher_{i}_background">{sm["arka"]}</color>')
    varsayilan = next(x for x in ayar['simgeler'] if x['id'] == ayar['varsayilan'])
    renkler.insert(0, f'    <color name="ic_launcher_background">{varsayilan["arka"]}</color>')
    yaz(os.path.join(RES, 'values', 'ic_launcher_background.xml'),
        '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n' + '\n'.join(renkler) + '\n</resources>\n')


def simge_manifest():
    """Başlatıcı filtresini ana activity'den alıp her simge için bir activity-alias ekler (aynı ad, kendi ikonu)."""
    ayar = simge_ayar()
    s = oku(MANIFEST)
    if 'activity-alias' in s:
        return
    m = re.search(r'<activity\b(?:(?!</activity>).)*?android:name="([^"]+)"(?:(?!</activity>).)*?android\.intent\.category\.LAUNCHER(?:(?!</activity>).)*?</activity>', s, re.S)
    sart(m, 'LAUNCHER filtresi olan ana activity bulunamadı')
    blok, hedef = m.group(0), m.group(1)
    filtre = re.search(r'\s*<intent-filter>(?:(?!</intent-filter>).)*?android\.intent\.category\.LAUNCHER(?:(?!</intent-filter>).)*?</intent-filter>', blok, re.S)
    sart(filtre, 'ana activity içinde LAUNCHER intent-filter bulunamadı')
    yeni_blok = blok.replace(filtre.group(0), '')
    alias = ''.join(f'''
        <activity-alias
            android:name=".{x['alias']}"
            android:targetActivity="{hedef}"
            android:enabled="{'true' if x['id'] == ayar['varsayilan'] else 'false'}"
            android:exported="true"
            android:label="@string/app_name"
            android:icon="@mipmap/ic_launcher_{x['id']}"
            android:roundIcon="@mipmap/ic_launcher_{x['id']}_round">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity-alias>''' for x in ayar['simgeler'])
    s = s.replace(blok, yeni_blok + alias)
    yaz(MANIFEST, s)
    sart(s.count('<activity-alias') == len(ayar['simgeler']), 'activity-alias sayısı yanlış')
    sart(s.count('android.intent.category.LAUNCHER') == len(ayar['simgeler']), 'LAUNCHER filtresi yalnızca alias\'larda olmalı')


APPICON_JAVA = '''package {paket};

import android.content.ComponentName;
import android.content.pm.PackageManager;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Denge: seçilebilir uygulama simgesi. Her simge bir activity-alias; seçilen açılır, diğerleri kapanır. */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {{
    private static final String[] IDLER = {{ {idler} }};
    private static final String[] ALIASLAR = {{ {aliaslar} }};
    private static final String VARSAYILAN = "{varsayilan}";

    private ComponentName bilesen(String alias) {{
        return new ComponentName(getContext().getPackageName(), getContext().getPackageName() + "." + alias);
    }}

    @PluginMethod
    public void get(PluginCall call) {{
        PackageManager pm = getContext().getPackageManager();
        String secili = VARSAYILAN;
        for (int i = 0; i < IDLER.length; i++) {{
            int d = pm.getComponentEnabledSetting(bilesen(ALIASLAR[i]));
            if (d == PackageManager.COMPONENT_ENABLED_STATE_ENABLED) {{ secili = IDLER[i]; break; }}
        }}
        JSObject r = new JSObject();
        r.put("ad", secili);
        call.resolve(r);
    }}

    @PluginMethod
    public void set(PluginCall call) {{
        String ad = call.getString("ad", VARSAYILAN);
        int hedef = -1;
        for (int i = 0; i < IDLER.length; i++) if (IDLER[i].equals(ad)) hedef = i;
        if (hedef < 0) {{ call.reject("Bilinmeyen simge: " + ad); return; }}
        PackageManager pm = getContext().getPackageManager();
        // Önce yenisini aç, sonra diğerlerini kapat (başlatıcıda simgesiz an olmasın)
        pm.setComponentEnabledSetting(bilesen(ALIASLAR[hedef]), PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
        for (int i = 0; i < IDLER.length; i++) {{
            if (i == hedef) continue;
            pm.setComponentEnabledSetting(bilesen(ALIASLAR[i]), PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
        }}
        JSObject r = new JSObject();
        r.put("ad", ad);
        call.resolve(r);
    }}
}}
'''

# Rehberlerin yönlendirdiği uygulamalar (js/yonlendir.js PAKET ile aynı)
SORGU_PAKETLERI = ['com.google.android.apps.healthdata', 'nl.appyhapps.healthsync', 'com.huawei.health',
                   'com.sec.android.app.shealth', 'com.xiaomi.wearable', 'com.garmin.android.apps.connectmobile',
                   'com.huami.watch.hmwatchmanager', 'com.fitbit.FitbitMobile']
# Z1a sesle yazma: tanıma hizmeti görünürlüğü
SORGU_SES = 'android.speech.RecognitionService'

AYARAC_JAVA = '''package {paket};

import android.annotation.TargetApi;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.atomic.AtomicBoolean;

/** Denge: rehberlerin ayar ve uygulama yönlendirmeleri (js/yonlendir.js). Intent başlatır, paket yüklü mü bakar, uygulamayı açar. */
@CapacitorPlugin(name = "AyarAc")
public class AyarAcPlugin extends Plugin {{
    /** Eski WebView'da (140 öncesi) Capacitor sayfayı saat ve pilin altından başlatır; arkada kalan şerit telefonun beyaz ya da
        siyah pencere rengiydi, simgeler okunmuyordu. Şerit uygulamanın zemin rengine boyanır. Döner: ust (dp), şerit var mı. */
    @PluginMethod
    public void zemin(PluginCall call) {{
        String renk = call.getString("renk", "#0E1322");
        getActivity().runOnUiThread(() -> {{
            JSObject r = new JSObject();
            try {{
                android.view.View kap = (android.view.View) getBridge().getWebView().getParent();
                kap.setBackgroundColor(android.graphics.Color.parseColor(renk));
                r.put("ust", Math.round(kap.getPaddingTop() / getContext().getResources().getDisplayMetrics().density));
            }} catch (RuntimeException e) {{ r.put("ust", 0); }}
            call.resolve(r);
        }});
    }}

    @PluginMethod
    public void ac(PluginCall call) {{
        String eylem = call.getString("eylem");
        if (eylem == null) {{ call.reject("eylem yok"); return; }}
        Intent i = new Intent(eylem);
        String veri = call.getString("veri");
        if (veri != null) i.setData(Uri.parse(veri));
        JSObject ek = call.getObject("ek");
        if (ek != null) {{
            Iterator<String> k = ek.keys();
            while (k.hasNext()) {{ String ad = k.next(); i.putExtra(ad, ek.optString(ad)); }}
        }}
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        try {{ getContext().startActivity(i); call.resolve(); }}
        catch (ActivityNotFoundException e) {{ call.reject("açılamadı"); }}
    }}

    @PluginMethod
    public void yuklu(PluginCall call) {{
        JSObject r = new JSObject();
        try {{ getContext().getPackageManager().getPackageInfo(call.getString("paket", ""), 0); r.put("yuklu", true); }}
        catch (PackageManager.NameNotFoundException e) {{ r.put("yuklu", false); }}
        call.resolve(r);
    }}

    @PluginMethod
    public void uygulamaAc(PluginCall call) {{
        Intent i = getContext().getPackageManager().getLaunchIntentForPackage(call.getString("paket", ""));
        if (i == null) {{ call.reject("yüklü değil"); return; }}
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
        getContext().startActivity(i);
        call.resolve();
    }}

    @PluginMethod
    public void bilgi(PluginCall call) {{
        JSObject r = new JSObject();
        r.put("sdk", Build.VERSION.SDK_INT);
        r.put("paket", getContext().getPackageName());
        call.resolve(r);
    }}

    /** Z1a: istenen dilin çevrimdışı ses paketi KURULU mu (Android 13+). Yalnız kuruluysa cihaz üstü tanıma kullanılır;
     *  "desteklenen / indirilebilir" durumda kullanılmaz, böylece kullanıcı onayı olmadan model indirmesi başlamaz. */
    @PluginMethod
    public void sesPaketi(PluginCall call) {{
        String dil = call.getString("dil", "tr-TR");
        if (Build.VERSION.SDK_INT < 33 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext())) {{
            sesPaketiSonuc(call, false);
            return;
        }}
        getActivity().runOnUiThread(() -> sesPaketiDenetle(call, dil));
    }}

    @TargetApi(33)
    private void sesPaketiDenetle(PluginCall call, String dil) {{
        final AtomicBoolean bitti = new AtomicBoolean(false);
        final SpeechRecognizer sr;
        try {{
            sr = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
        }} catch (RuntimeException e) {{
            sesPaketiSonuc(call, false);
            return;
        }}
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, dil);
        try {{
            sr.checkRecognitionSupport(i, getContext().getMainExecutor(), new RecognitionSupportCallback() {{
                @Override
                public void onSupportResult(RecognitionSupport destek) {{
                    if (bitti.compareAndSet(false, true)) {{
                        sr.destroy();
                        sesPaketiSonuc(call, dilVar(dil, destek.getInstalledOnDeviceLanguages()));
                    }}
                }}

                @Override
                public void onError(int hata) {{
                    if (bitti.compareAndSet(false, true)) {{
                        sr.destroy();
                        sesPaketiSonuc(call, false);
                    }}
                }}
            }});
        }} catch (RuntimeException e) {{
            if (bitti.compareAndSet(false, true)) {{
                sr.destroy();
                sesPaketiSonuc(call, false);
            }}
        }}
    }}

    private static boolean dilVar(String dil, List<String> diller) {{
        if (diller == null) return false;
        String d = dil.replace('_', '-').toLowerCase(Locale.US);
        for (String x : diller) if (x != null && x.replace('_', '-').toLowerCase(Locale.US).equals(d)) return true;
        return false;
    }}

    private void sesPaketiSonuc(PluginCall call, boolean kurulu) {{
        JSObject r = new JSObject();
        r.put("kurulu", kurulu);
        call.resolve(r);
    }}
}}
'''

MAIN_ACTIVITY = '''package {paket};

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {{
    @Override
    public void onCreate(Bundle savedInstanceState) {{
        // Denge'nin yerel eklentileri (Capacitor'a super.onCreate'ten önce kaydedilir)
        registerPlugin(AppIconPlugin.class);
        registerPlugin(AyarAcPlugin.class);
        registerPlugin(KiloaWidgetPlugin.class);
        registerPlugin(TelefonAdimPlugin.class);
        registerPlugin(PaylasPlugin.class);
        registerPlugin(GoogleGirisPlugin.class);
        super.onCreate(savedInstanceState);
        // Sayfa iki parmakla yakınlaşmaz (23 Aralık 2026, kullanıcı); yazı boyutu ayarı (textZoom) etkilenmez
        android.webkit.WebSettings ayar = getBridge().getWebView().getSettings();
        ayar.setSupportZoom(false);
        ayar.setBuiltInZoomControls(false);
        // Saat ve pil şeridinin arkası ilk karede de uygulamanın zemini (tema seçimi js/guvenliAlan.js'ten gelir)
        ((android.view.View) getBridge().getWebView().getParent()).setBackgroundColor(0xFF0E1322);
    }}
}}
'''


def simge_eklentisi():
    with open('capacitor.config.json', encoding='utf-8') as f:
        paket = json.load(f)['appId']
    klasor = os.path.join(JAVA, *paket.split('.'))
    ana = os.path.join(klasor, 'MainActivity.java')
    sart(os.path.exists(ana), f'{ana} bulunamadı')
    sart('extends BridgeActivity' in oku(ana), 'MainActivity beklenen biçimde değil')
    ayar = simge_ayar()
    yaz(os.path.join(klasor, 'AppIconPlugin.java'), APPICON_JAVA.format(
        paket=paket, varsayilan=ayar['varsayilan'],
        idler=', '.join(f'"{x["id"]}"' for x in ayar['simgeler']),
        aliaslar=', '.join(f'"{x["alias"]}"' for x in ayar['simgeler'])))
    yaz(os.path.join(klasor, 'AyarAcPlugin.java'), AYARAC_JAVA.format(paket=paket))
    yaz(ana, MAIN_ACTIVITY.format(paket=paket))


# ---------- Telefonun kendi adım sayacı ----------
ADIM_KAYNAK = os.path.join('native', 'android', 'adim', 'TelefonAdimPlugin.java')
ADIM_BAGIMLILIK = 'com.google.android.gms:play-services-fitness:21.2.0'


def telefon_adimi():
    with open('capacitor.config.json', encoding='utf-8') as f:
        paket = json.load(f)['appId']
    # AdimIs: Google Play Hizmetleri olmayan telefonda cihazın adım algılayıcısı (JobScheduler, sürekli hizmet yok)
    for ad in ('TelefonAdimPlugin.java', 'AdimIs.java', 'AdimSayim.java'):
        s = oku(os.path.join(os.path.dirname(ADIM_KAYNAK), ad))
        sart(s.startswith(f'package {WIDGET_PAKET};'), f'{ad}: paket satırı beklenen biçimde değil')
        yaz(os.path.join(JAVA, *paket.split('.'), ad), s.replace(f'package {WIDGET_PAKET};', f'package {paket};', 1))
    m = os.path.join(APP, 'src', 'main', 'AndroidManifest.xml')
    x = oku(m)
    if '.AdimIs"' not in x:
        sart('</application>' in x, 'AndroidManifest.xml içinde application bulunamadı')
        yaz(m, x.replace('</application>', '    <service android:name=".AdimIs" android:exported="false" android:permission="android.permission.BIND_JOB_SERVICE" />\n    </application>', 1))
    p = os.path.join(APP, 'build.gradle')
    g = oku(p)
    if ADIM_BAGIMLILIK in g:
        return
    g, n = re.subn(r'^dependencies \{\n', f'dependencies {{\n    implementation "{ADIM_BAGIMLILIK}"\n', g, count=1, flags=re.M)
    sart(n == 1, 'app/build.gradle içinde dependencies bulunamadı')
    yaz(p, g)


# ---------- Görsel paylaşma ----------
def gorsel_paylasma():
    with open('capacitor.config.json', encoding='utf-8') as f:
        paket = json.load(f)['appId']
    s = oku(os.path.join('native', 'android', 'paylas', 'PaylasPlugin.java'))
    sart(s.startswith(f'package {WIDGET_PAKET};'), 'PaylasPlugin.java: paket satırı beklenen biçimde değil')
    yaz(os.path.join(JAVA, *paket.split('.'), 'PaylasPlugin.java'), s.replace(f'package {WIDGET_PAKET};', f'package {paket};', 1))


# ---------- Google ile giriş ----------
GIRIS_BAGIMLILIK = ('androidx.credentials:credentials:1.6.0', 'androidx.credentials:credentials-play-services-auth:1.6.0',
                    'com.google.android.libraries.identity.googleid:googleid:1.2.1')


def google_girisi():
    with open('capacitor.config.json', encoding='utf-8') as f:
        paket = json.load(f)['appId']
    s = oku(os.path.join('native', 'android', 'giris', 'GoogleGirisPlugin.java'))
    sart(s.startswith(f'package {WIDGET_PAKET};'), 'GoogleGirisPlugin.java: paket satırı beklenen biçimde değil')
    yaz(os.path.join(JAVA, *paket.split('.'), 'GoogleGirisPlugin.java'), s.replace(f'package {WIDGET_PAKET};', f'package {paket};', 1))
    p = os.path.join(APP, 'build.gradle')
    g = oku(p)
    satirlar = ''.join(f'    implementation "{b}"\n' for b in GIRIS_BAGIMLILIK if b not in g)
    if not satirlar:
        return
    g, n = re.subn(r'^dependencies \{\n', lambda m: m.group(0) + satirlar, g, count=1, flags=re.M)
    sart(n == 1, 'app/build.gradle içinde dependencies bulunamadı')
    yaz(p, g)


# ---------- 120/widget: ana ekran widget'ları ----------
WIDGET_KAYNAK = os.path.join('native', 'android', 'widget')
WIDGET_PAKET = 'io.github.denge.saglik'  # native/ Java dosyalarındaki paket; capacitor.config.json appId ile değiştirilir
# (sınıf, xml bilgi, etiket metni)
WIDGETLAR = [('OzetWidget', 'wg_ozet_bilgi', 'wg_ozet_ad'), ('HizliEkleWidget', 'wg_hizli_bilgi', 'wg_hizli_ad'),
             ('SuWidget', 'wg_su_bilgi', 'wg_su_ad'), ('KiloWidget', 'wg_kilo_bilgi', 'wg_kilo_ad'),
             ('MebranWidget', 'wg_mebran_bilgi', 'wg_mebran_ad')]


def widgetlar():
    with open('capacitor.config.json', encoding='utf-8') as f:
        paket = json.load(f)['appId']
    kaynak_java = os.path.join(WIDGET_KAYNAK, 'java')
    sart(os.path.isdir(kaynak_java), f'{kaynak_java} yok')
    klasor = os.path.join(JAVA, *paket.split('.'))
    for ad in sorted(os.listdir(kaynak_java)):
        if not ad.endswith('.java'):
            continue
        s = oku(os.path.join(kaynak_java, ad))
        sart(s.startswith(f'package {WIDGET_PAKET};'), f'{ad}: paket satırı beklenen biçimde değil')
        yaz(os.path.join(klasor, ad), s.replace(f'package {WIDGET_PAKET};', f'package {paket};', 1))
    kaynak_res = os.path.join(WIDGET_KAYNAK, 'res')
    for kok, _, dosyalar in os.walk(kaynak_res):
        for ad in dosyalar:
            hedef = os.path.join(RES, os.path.relpath(os.path.join(kok, ad), kaynak_res))
            kaynak = os.path.join(kok, ad)
            # Aynı adlı başka bir kaynak varsa çakışma (ikinci çalıştırmada aynı dosya sorun değil)
            sart(not os.path.exists(hedef) or open(hedef, 'rb').read() == open(kaynak, 'rb').read(), f'{hedef} zaten var (widget kaynağı çakışıyor)')
            os.makedirs(os.path.dirname(hedef), exist_ok=True)
            shutil.copyfile(os.path.join(kok, ad), hedef)
    s = oku(MANIFEST)
    if 'android.appwidget.provider' in s:
        return
    alicilar = ''.join(f'''
        <receiver android:name=".{sinif}" android:exported="true" android:label="@string/{etiket}">
            <intent-filter>
                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
            </intent-filter>
            <meta-data android:name="android.appwidget.provider" android:resource="@xml/{xml}" />
        </receiver>''' for sinif, xml, etiket in WIDGETLAR)
    alicilar += '\n        <receiver android:name=".WidgetEylemAlici" android:exported="false" />'
    s, n = re.subn(r'\s*</application>', alicilar + '\n    </application>', s, count=1)
    sart(n == 1, '</application> bulunamadı (widget alıcıları)')
    yaz(MANIFEST, s)
    sart(s.count('android.appwidget.provider') == len(WIDGETLAR), 'widget alıcı sayısı yanlış')


def main():
    a = argparse.ArgumentParser()
    a.add_argument('--surum', required=True)
    a.add_argument('--kod', required=True, type=int)
    g = a.parse_args()
    sart(os.path.isdir(APP), 'android/ klasörü yok; önce npx cap add android')
    surum(g.surum, g.kod)
    min_sdk()
    manifest()
    kaynaklar()
    simgeler()
    simge_manifest()
    simge_eklentisi()
    widgetlar()
    telefon_adimi()
    gorsel_paylasma()
    google_girisi()
    print(f'Android projesi hazır: {g.surum} ({g.kod}), minSdk 26, {len(KULLANILAN_IZINLER)} izin, '
          f'{len(simge_ayar()["simgeler"])} seçilebilir simge (varsayılan {simge_ayar()["varsayilan"]}), '
          f'{len(KISAYOL_SIMGELERI)} kısayol simgesi, {len(WIDGETLAR)} widget')


if __name__ == '__main__':
    main()
