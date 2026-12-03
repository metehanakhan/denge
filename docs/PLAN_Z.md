# PLAN_Z: Z paketi (Z1–Z5) ve Y4–Y8

C sekmesi, 3 Aralık. Kaynaklar: `KOORDINATOR_NOTLARI.md` "SIRADA — Z paketi + Y4–Y8 PLANI", `docs/bilim/GEMINI_DEGERLENDIRME.md` (Y4–Y8), `docs/tasarim/onay/grafik/GRAFIK.md` (Z2), HATALAR 7 (APK'da sesle yazma yok).

Bu belge yalnız plandır. **Arayüz kodu yazılmadı.** Her arayüz işi koordinatörün tasarım belgesini bekler (CLAUDE.md "Tasarım onayı"). Arayüzsüz altyapı işleri aşağıda **[ALTYAPI]** diye işaretli; koordinatör onayıyla başlar, tasarım beklemez.

İşaretler:
- **[ALTYAPI]** Arayüz yok (eklenti, veri, motor, test). Koordinatör "başla" deyince yapılır.
- **[TASARIM]** Yeni ya da değişen ekran var. Önce koordinatörün tasarım belgesi; görüntüler `docs/tasarim/onay/` altına, "ONAY BEKLİYOR", sonra yayın.
- **[KOORD]** Koordinatörden girdi gerekiyor (referans.py, vektör, liste, karar).

Emek birimi: bir Code oturumunda kesintisiz iş saati (test ve görüntü çekimi dahil, tasarım bekleme hariç).

---

## 1. Önerilen sıra ve sürümler

| Sıra | İş | Tür | Emek | Sürüm |
|---|---|---|---|---|
| 1 | Z1a APK'da sesle yazma | [ALTYAPI] + mevcut düğme | 3 sa | 1.15.0 |
| 2 | Y5c Halk ağzı sözlüğü (~28 → ~150 ifade) | [ALTYAPI] | 4 sa | 1.15.0 |
| 3 | Y4 Kurulumu kısalt, kademeli protein | [TASARIM] + calc.js | 8 sa | 1.15.0 |
| 4 | Y5a–b Şablonlar ve hızlı kalori çipleri | [TASARIM] | 5 sa | 1.15.0 |
| 5 | Z1b Android simge kısayolları | [ALTYAPI] + [TASARIM] (etiket, simge) | 3 sa | 1.15.0 |
| 6 | Z5 Yemek listesi büyütme | [ALTYAPI] [KOORD] liste | 6 sa | 1.16.0 |
| 7 | Z2 İlerleme sekmeleri | [TASARIM] | 12 sa | 1.16.0 |
| 8 | Y6 Misafirlik ve dışarıda yemek | [TASARIM] | 6 sa | 1.16.0 |
| 9 | Y7 Bakımda +2 kg erken uyarı | [ALTYAPI] motor + [TASARIM] kart | 3 sa | 1.16.0 |
| 10 | Z1c Besin etiketi okuma | [ALTYAPI] ayrıştırıcı + [TASARIM] akış | 10 sa | 1.17.0 |
| 11 | Y8 Eşitleme uyarısı + esnek hafta sonu | [ALTYAPI] + [TASARIM] | 6 sa | 1.17.0 |
| 12 | Z3 Ana ekran widget'ı | [ALTYAPI] yerli + [TASARIM] | 10 sa | 1.17.0 |
| 13 | Z4a Kalman'a adım girdisi | [ALTYAPI] [KOORD] referans.py + vektör | 6 sa | 1.18.0 |
| 14 | Z4b Kişisel bağlantılar | [ALTYAPI] motor + [TASARIM] kart | 8 sa | 1.18.0 |

Toplam ~90 saat. Sıranın gerekçesi:
- **Önce kayıt hızı.** Hedef kullanıcının en çok bıraktığı yer kayıt; 14 gün testinin ilk ölçütü de "öğün < 15 sn". Ses (HATALAR 7'deki açık hata), sözlük ve şablonlar aynı sürüme.
- **Y4 erken.** Yeni kullanıcının ilk izlenimi; diğer işlerden bağımsız; duman testi bir kez yeniden yazılır.
- **Veri ve motorlar arayüzden önce.** Z5, Y7 motoru, etiket ayrıştırıcısı, Z4 motorları tasarım beklemeden ilerleyebilir; tasarım gelince yalnız ekran bağlanır.
- **Yerli kod (widget, etiket) en sona yakın.** En çok telefon testi isteyen, APK boyutunu ve izinleri etkileyen işler; 1.15–1.16 telefonda oturduktan sonra.
- **Z4 en son.** Koordinatörün referans.py'si ve vektörü gelmeden başlamaz; kişisel bağlantılar 14 eşli gün ister, kullanıcı verisi birikmiş olmalı.

Paralel yürüyebilenler (3 sekme düzeninde): B tasarım gerektirmeyen [ALTYAPI] işlerini (Z5, Y5c, Y7 motoru, etiket ayrıştırıcısı) alabilir; A arayüz işlerini ve birleştirmeyi; C yerli kodu (Z1a, Z1b, Z3) deneme dallarından olgunlaştırır.

---

## 2. Capacitor 8 eklentileri (özet)

Hepsi `@capacitor/core >= 8` ister; 9.x'leri **alınmadı** (karar 8.x). Derleme kanıtı §11'de.

| İş | Paket | Sürüm | Lisans | Yerli kod | İzin / manifest |
|---|---|---|---|---|---|
| Z1a ses | `@capgo/capacitor-speech-recognition` | 8.6.0 | MPL-2.0 | yok | `RECORD_AUDIO`; `<queries>` içine `android.speech.RecognitionService` (eklentinin manifestinde **yok**, Android 11+ için şart) |
| Z1b kısayol | `@capawesome/capacitor-app-shortcuts` | 8.0.3 | MIT | yok | yok |
| Z1c etiket | `@pantrist/capacitor-plugin-ml-kit-text-recognition` | 8.1.1 | MIT | yok | ML Kit `DEPENDENCIES` değeri `barcode_ui,ocr` |
| Z1c etiket | `@capacitor/camera` | 8.2.7 | MIT | yok | `CAMERA` zaten var; eklenti IMAGE_CAPTURE/PICK sorgularını kendi getirir |
| Z3 widget | `@capacitor/preferences` | 8.0.1 | MIT | **var**: AppWidgetProvider + `Pencere` eklentisi | `<receiver>` + `appwidget-provider` xml |

Elenenler:
- `@capacitor-community/speech-recognition` 8.0.0: çalışır ama çevrimdışı tercih ve cihaz üstü tanıma desteği yok; capgo'nunki `EXTRA_PREFER_OFFLINE` ve `isOnDeviceRecognitionAvailable` (Android 13+) sunuyor.
- `@capacitor-community/image-to-text` 8.0.0: Hippocratic lisansı; dağıtım koşulları belirsiz.
- `@capacitor-mlkit/document-scanner` 8.2.2: güzel kırpma ama yalnız görüntü verir, metin için yine OCR eklentisi gerekir; ikinci Play Hizmetleri modülü. İleride kırpma istenirse aday.
- `@capgo/capacitor-widget-kit`, `capacitor-widgetsbridge-plugin`: **yalnız iOS** (WidgetKit). Android widget'ı için hazır Capacitor 8 eklentisi yok; yerli kod şart.

LISANSLAR.md'ye eklenecek: MPL-2.0 (capgo ses; dosya düzeyinde copyleft, değiştirmeden kullanıyoruz, kaynak bağlantısı yeter), ML Kit metin tanıma (Google ML Kit şartları, barkodla aynı).

---

## 3. Z1 Kayıt hızı

### Z1a APK'da sesle yazma [ALTYAPI] (1.15.0, 3 sa)
- **Sorun:** `js/yemekSec.js:72` `window.SpeechRecognition || window.webkitSpeechRecognition`; Android WebView'da ikisi de yok, mikrofon düğmesi APK'da hiç çıkmıyor (HATALAR 7).
- **Yol:** Yeni `js/ses.js` (saf köprü): `sesVarMi()`, `dinle({ dil: 'tr-TR', araSonuc })`. APK'da `Capacitor.Plugins.SpeechRecognition` (capgo), web'de mevcut Web Speech yolu. `yemekSec.js` yalnız bu köprüyü çağırır; **düğme ve görünüm aynı kalır**, yeni arayüz yok. İzin, düğmeye ilk dokunuşta istenir (mevcut A2 izin rehberi diliyle); reddedilirse düğme sessizce gizlenir.
- **Gizlilik kararı [KOORD]:** Android'in varsayılan tanıma hizmeti (Google) cihaz üstü dil paketi yoksa sesi sunucuya gönderebilir. Öneri: `isOnDeviceRecognitionAvailable` doğruysa (Android 13+, Türkçe paketi kurulu) cihaz üstü; değilse `EXTRA_PREFER_OFFLINE` ile dene, sonuç alınamazsa bir kez "Türkçe çevrimdışı ses paketini indir" rehberi (Ayarlar → Google → Ses). Web sürümü bugün de Chrome'un sunucu tanımasını kullanıyor; koordinatör "çevrimdışı yoksa kapat" ya da "bir kez bilgilendir, izin ver" seçsin.
- **Dosyalar:** `package.json`, `package-lock.json`, `tools/android_hazirla.py` (izin + sorgu; deneme/ses dalında hazır), `js/ses.js` (yeni), `js/yemekSec.js`, `docs/LISANSLAR.md`, `docs/TELEFON_TESTI.md`.
- **Testler:** `tests/android.test.mjs` (RECORD_AUDIO, RecognitionService sorgusu; dalda var); `tests/ses.test.mjs` (köprü: eklenti yok + Web Speech yok → `sesVarMi()` false, hata yok; sahte eklentiyle ara/son sonuç `ayristir`'a gider); telefon: "Türkçe çevrimdışı paketle uçak modunda 'yarım ekmek döner bir ayran'".
- **Risk:** Türkçe çevrimdışı paket her telefonda yok (Samsung'da varsayılan tanıyıcı Samsung'un olabilir); `ERROR_LANGUAGE_UNAVAILABLE` durumunda yazıya dönüş. Orta.

### Z1b Android simge kısayolları [ALTYAPI] + [TASARIM] (1.15.0, 3 sa)
- **Yol:** `@capawesome/capacitor-app-shortcuts` 8.0.3 ile dinamik kısayollar: "Tartı gir", "Su ekle", "Yemek ekle" (koordinatörün adları). Açılışta `AppShortcuts.set()`, `click` olayında ilgili akış (`tarti`, `su +1`, `yemekSec`). Kısayol simgeleri `res/drawable` altında tek renkli vektörler (koordinatör SIMGELER tarzından üretilecek) ve `androidIcon` adıyla.
- **Bulunan iki risk (eklenti kodunda doğrulandı):**
  1. Tıklama yalnız `handleOnNewIntent`'te yakalanıyor; uygulama kapalıyken (soğuk başlatma) olay gelmeyebilir. Önlem: `MainActivity.onCreate`'te başlangıç intent'inin `shortcutId` ekini okuyup `AyarAc.bilgi()` benzeri bir yerel çağrıyla JS'e vermek (android_hazirla.py'de birkaç satır). Telefon testinde ilk iş bu.
  2. Seçilebilir simge `activity-alias` ile çalışıyor; dinamik kısayollar etkin launcher etkinliğine bağlanır. Kullanıcı simgeyi değiştirince (alias kapanınca) Android kısayolları kaldırabilir. Önlem: `AppIcon.set()` sonrasında `AppShortcuts.set()` yeniden çağrılır.
- **Alternatif:** `res/xml/shortcuts.xml` statik kısayollar + `@capacitor/app` 8.1.2 `getLaunchUrl`; uygulama hiç açılmadan görünür ama her alias'a ayrı `meta-data` ister. Dinamik yol daha az yerli kod istediği için öneri o.
- **Dosyalar:** `package.json/lock`, `js/kisayol.js` (yeni, eklenti yoksa sessiz), `js/app.js` (açılışta kur, olay), `js/simgeler.js` ya da simge değiştirme yeri (yeniden kur), `tools/android_hazirla.py` (soğuk başlatma eki, drawable'lar).
- **Testler:** `tests/kisayol.test.mjs` (sahte eklentiyle üç kısayol, id'ler sabit, tıklama → doğru eylem; eklenti yokken hata yok); android testi (drawable'lar var). Telefon: sıcak/soğuk başlatma, simge değiştirince kısayollar yerinde mi.
- **Risk:** düşük-orta (soğuk başlatma).

### Z1c Besin etiketi okuma [ALTYAPI] + [TASARIM] (1.17.0, 10 sa)
- **Yol:** `@capacitor/camera` 8.2.7 ile fotoğraf (ya da galeriden) → `@pantrist/capacitor-plugin-ml-kit-text-recognition` 8.1.1 `detectText` → **`js/etiket.js` saf ayrıştırıcı** → "Özel yiyecek" formu önceden dolu gelir, kullanıcı onaylar → `store.ozel`.
- **Cihazda, internetsiz:** Eklenti `play-services-mlkit-text-recognition` (Play Hizmetleri'nin paylaşılan modeli) kullanıyor; model ilk kullanımda iner. `DEPENDENCIES` meta değerini `barcode_ui,ocr` yaptık (deneme/etiket): model uygulama kurulurken barkodla birlikte iner, ilk etikette internet beklenmez. Tanıma tamamen cihazda. Gömülü (`com.google.mlkit:text-recognition`, +~4 MB/mimari) seçeneği eklentiyi çatallamayı gerektirir; gerek yok.
- **Ayrıştırıcı (`js/etiket.js`), arayüzden önce yapılabilir:** Türk Gıda Kodeksi beslenme tablosu kalıpları: "Enerji 1046 kJ / 250 kcal", "Yağ", "doymuş yağ", "Karbonhidrat", "şekerler", "Lif", "Protein", "Tuz"; "100 g için" / "100 ml" / "porsiyon (30 g)". Virgüllü ondalık, kJ↔kcal (÷4,184) çapraz denetimi, 4/4/9 kuralıyla tutarlılık (±%15 dışındaysa "emin değilim" bayrağı). Latin alfabesi modeli ı, ş, ğ, ç, ö, ü harflerini tanıyor; OCR hatalarına (O↔0, l↔1, "kcaI") tolerans.
- **Dosyalar:** `package.json/lock`, `tools/android_hazirla.py` (ocr; dalda hazır), `js/etiket.js` (yeni, saf), `js/etiketEkran.js` (yeni, tasarım sonrası), `js/yemekSec.js` (giriş noktası), `tests/fixtures/etiket/*.txt` (gerçek etiketlerden OCR metni, koordinatör ya da kullanıcı fotoğraflarından), `docs/LISANSLAR.md`.
- **Testler:** `tests/etiket.test.mjs`: en az 12 etiket metni (100 g, 100 ml, porsiyonlu, kJ önce/sonra, bozuk OCR), her alan ±1 birim; tutarsızlık bayrağı; eksik alan boş kalır, uydurulmaz. Telefon: 5 gerçek paket, uçak modunda.
- **Risk:** orta (etiket çeşitliliği, eğri/parlak ambalaj). Kullanıcı her değeri formda görür ve düzeltebilir; otomatik kayıt yok.

---

## 4. Z2 İlerleme sekmeleri [TASARIM] (1.16.0, 12 sa)

- **İçerik:** Özet / Kilo / Beslenme / Vücut / Rozetler. GRAFIK.md bileşenleri (`charts.js` yedi bileşen, `grafikBagla`, `grafikYerlestir`) aynen; yeni grafik bileşeni yazılmaz.
  - **Özet:** trend kilo, hedefe kalan, bu haftanın kısa özeti (haftaOzeti), dünkü enerji dengesi.
  - **Kilo:** Hall koridoru + dönem seçici (bugünkü İlerleme kilo kartı), tartı geçmişi.
  - **Beslenme:** kalori bandı + dağılım, makrolar, çay/ekmek (İNCELEME 1 madde 3'ün yeni hâli).
  - **Vücut:** ölçü değişimi (bölge çipleri), hareket, saat verileri bağlantısı.
  - **Rozetler:** `rozet.js rozetRafi()` (11 rozet) tam sayfa.
- **Yol:** `js/views/ilerleme.js` (310 satır) sekme başına modüle bölünür: `js/views/ilerleme/{ozet,kilo,beslenme,vucut,rozetler}.js` + ortak sekme çubuğu. Seçili sekme `sessionStorage` değil `store` ayarında küçük alan (son sekme).
- **Testler:** `tests/grafik.test.mjs` yer listesi güncellenir; duman testi her sekmeyi açar, boş veri ve dolu veri; `tools/grafik-cekim.mjs` sekme başına iki tema görüntüsü.
- **Risk:** düşük (bileşenler hazır); bağımlılık: İNCELEME 1 (B) birleşmiş olmalı, yoksa çakışır.

---

## 5. Z3 Ana ekran widget'ı [ALTYAPI] yerli + [TASARIM] (1.17.0, 10 sa)

- **Neden yerli:** Android widget'ı WebView çalıştıramaz; RemoteViews ile yerli düzen gerekir. Hazır Capacitor 8 eklentisi yok (§2).
- **Köprü (deneme/widget dalında derleniyor):**
  - Web tarafı her `kaydet()` sonrası (gecikmeli, en çok 2 sn'de bir) `Preferences.set({ key: 'pencere', value: JSON.stringify({ gun, kalanKcal, hedefKcal, su, suHedef, surum }) })` yazar, ardından `Pencere.guncelle()`.
  - `@capacitor/preferences` Android'de `CapacitorStorage` SharedPreferences dosyasına yazar; `KiloaPencere` (AppWidgetProvider) aynı dosyayı okur. Uygulama verisinin kendisi localStorage/IndexedDB'de kalır; pencere yalnız türetilmiş küçük bir özet okur.
- **Gün dönümü:** JSON'daki `gun` bugünden farklıysa pencere "Bugün henüz kayıt yok" ve tam hedefi gösterir (yerli tarafta tarih karşılaştırması); gece yarısı AlarmManager gerekmez, `updatePeriodMillis` 30 dk yeter.
- **Hızlı ekleme:** Pencere düğmeleri uygulamanın verisine doğrudan yazamaz (veri WebView'da). Öneri: "Su +1" yerli tarafta `bekleyen` kuyruğuna (SharedPreferences, benzersiz id'li) eklenir ve pencere hemen +1 gösterir; uygulama açılışta ve `resume`'da kuyruğu okuyup id'ye göre bir kez işler, sonra siler. "Yemek ekle" uygulamayı yemek seçme ekranında açar (kısayollarla aynı eylem kimliği).
- **Dosyalar:** `package.json/lock`, `tools/android_hazirla.py` (`pencere()`: Java sağlayıcı, `PencerePlugin`, düzen, `appwidget-provider`, `<receiver>`; dalda var, düzen yer tutucu), `js/pencere.js` (yeni: özet üretimi + kuyruk tüketimi, web'de sessiz), `js/store.js` (kaydet kancası), `js/app.js` (resume).
- **Testler:** android testi (dalda var: alıcı, sağlayıcı xml, düzen, eklenti kaydı, ikinci çalıştırmada çoğalmaz); `tests/pencere.test.mjs` (özet doğru, gün dönümü, kuyruk aynı id'yi iki kez işlemez, eklenti yokken hata yok). Telefon: ekle, kaldır, boyutlandır, koyu/açık sistem teması, yeniden başlatma, simge değiştirme sonrası.
- **Risk:** orta-yüksek. Üretici başlatıcıları (Samsung One UI, MIUI) farklı ölçer; tasarım iki boyut (2×1, 4×1) ile sınırlı tutulmalı. Kuyrukta çift sayım riski testle kapanır.

---

## 6. Z4 Akıllı eklentiler

### Z4a Kalman'a adım girdisi [ALTYAPI] [KOORD] (1.18.0, 6 sa)
- **Fikir:** Harcama tahmini bugün yalnız tartı ve alımdan güncelleniyor; adım sayısı bir hafta belirgin artınca tahmin haftalar sonra yetişiyor. Adım eğilimi Kalman'ın süreç adımına girdi (kontrol terimi) olarak girerse güncelleme hızlanır.
- **Önce koordinatör:** `docs/bilim/referans.py`'ye adım girdili sürüm ve `enerji-vektor.json`'a yeni vektör (`kalman_adim`); katsayı (kcal/adım, kiloya göre) ve gürültü ayarı onunla gelir. Code referansı birebir uygular, ±1 kcal ile tutturur. Eski vektörler (hafta sonu dahil) aynen geçmeli.
- **Dosyalar:** `js/enerji.js` (`kalman`), `js/program.js` ya da `enerjiGunleri()` (gün başına adım), `js/calc.js` sonundaki kaynaklar, `docs/KOORDINASYON.md` §4 referans değerleri korunur.
- **Testler:** `tests/enerji.test.mjs` yeni vektör; adım verisi olmayan kullanıcıda sonuç bugünküyle aynı (geri uyum). Sentetik: adım +4.000/gün sıçramasında tahmin 2 hafta içinde gerçeğin ±100 kcal'ine.
- **Risk:** orta (saat verisi eksik günler; hafta sonu doldurmasıyla etkileşim). Güvenlik sınırları (taban, açık ≤ 1000 ve ≤ %30) değişmez.

### Z4b Kişisel bağlantılar [ALTYAPI] motor + [TASARIM] kart (1.18.0, 8 sa)
- **Bağlantılar:** (1) uyku süresi → ertesi gün alınan kcal; (2) hafta sonu etkisi (Cmt/Paz ile hafta içi kcal farkı). İleride: adım → iştah.
- **Kural:** en az 14 eşli gün (yalnız tamamlanmış günler, `tamamlanmis(d)`); etki (ör. "6 saatten az uyuduğun günlerin ertesi +240 kcal") ve %95 güven aralığı (t dağılımı, küçük örnekte bootstrap). Aralık sıfırı içeriyorsa ya da gün yetmiyorsa **susar**; nedensellik iddiası yok ("birlikte görülüyor").
- **Dosyalar:** `js/baglanti.js` (yeni, saf), `js/koc.js` (kart seçimine aday), kart `kocKarti` bilgi seviyesiyle (tasarım onayıyla).
- **Testler:** `tests/baglanti.test.mjs`: sentetik veride bilinen etkiyi ±%20 bulur; 13 günde susar; etkisiz veride susar; bugünün yarım kaydı girmez.
- **Risk:** düşük (yanlış pozitif riski güven aralığı kapısıyla sınırlı).

---

## 7. Z5 Yemek listesi büyütme [ALTYAPI] [KOORD] (1.16.0, 6 sa)

- **Kapsam:** 373 → ~600: Türk sokak/ev yemekleri ve zincir restoran menüleri. Liste ve değerler **koordinatörden** (kaynaklı); Code değer uydurmaz.
- **Yol:** `js/foods.js` aynı biçim + `kaynak` alanı (TürKomp, USDA, zincirin yayımladığı besin tablosu bağlantısı). Zincir ürünleri ayrı kategori, marka adı yalnız tanım için. `js/ayristir.js` ESANLAM'a yeni ürünlerin halk ağzı adları (Y5c ile birlikte).
- **Testler:** `tests/demo.test.mjs`/yeni `tests/yemek-listesi.test.mjs`: her öğede kaynak; kcal ile 4/4/9 makro toplamı ±%15; yinelenen id yok; porsiyon gramı > 0; arama "döner", "lahmacun", "simit" ilk 3'te doğru öğe.
- **Risk:** düşük; boyut (foods.js ~+20 KB, sw önbelleği).

---

## 7b. Z6 Beden asistanı 2.0 (plan: `docs/PLAN_BEDEN2.md` s4)

Z6'nın kesin planı koordinatörün `PLAN_BEDEN2.md` s4 belgesidir; burada yalnız Z paketiyle kesişimi ve C'nin payı var. Main'e 1.14.0 yayınından sonra, PLAN_BEDEN2 §7 kalite kapılarından geçerek girer.

| Faz | Sürüm | Sekme | Z paketiyle bağ |
|---|---|---|---|
| F0 motor düzeltmeleri + kumaş | 1.14.1 | B | yok |
| F5 beden takvimi, F1 çekirdek alanlar | 1.15.0 | B | yok |
| F2 animasyonlu ölçü kartları (pilot: pantolon beli) | 1.15.0 / 1.16.0 | A | manken hattı (`tools/manken/klip.py`) |
| **F7 pantolon kalıp kartları** | 1.15.0 | **C** | manken hattı; render `tools/manken/pantolon.py` |
| **F4 ürüne göre öneri** | 1.16.0 | **C** | **Z1c ile aynı OCR eklentisi** (`@pantrist/...-text-recognition` 8.1.1) ve kamera/galeri; ayrıştırıcı `js/bedenAyristir.js` |
| **F6 paylaşım, Beden kartım** | 1.17.0 | **C** | Android paylaşım intent'i (yerli, android_hazirla.py), `CapacitorHttp` |
| F3 kadın tabloları, aksesuar | 1.17.0 | B + koordinatör | yok |

C'nin sırası (PLAN_BEDEN2 §6): (1) bu belge → (2) F7 render hattı, ilk teslim yalnız jean, BKİ 34, 7 kalıp önden + Regular ve Athletic 3/4 (`docs/tasarim/onay/beden/f7-render-*.png`), onaysız kalan set yok → (3) F7 rozet ve tür kuralları (arayüzsüz) + testler → (4) F4 saf çekirdek (`bedenAyristir.js`, eşleştirme, pantolon alanları) + 12 örnek test → (5) onaydan sonra F7 kart bileşeni.

Ortak altyapı kararı: Z1c (besin etiketi) ve F4 (ölçü tablosu ekran görüntüsü) **aynı OCR eklentisini** kullanır; eklenti bir kez, ilk gelen işle (sıraya göre F4, 1.16.0) kurulur, `deneme/etiket` dalı ikisinin de derleme kanıtıdır. Yerli paylaşım (F6) ile kısayol/widget eylem kimlikleri tek yerde (`js/kisayol.js`) toplanır.

---

## 8. Y4–Y8

### Y4 Kurulumu kısalt, proteini kademeli artır [TASARIM] (1.15.0, 8 sa)
- **Yol:** `js/views/kurulum.js` akışı ~10 ekran (hoş geldin → ad → cinsiyet → yaş → boy → kilo → hedef → hareket → sağlık (insülin dahil) → hız ve plan özeti). Çıkan dört soru (neden, saat, daha önce kalori saydın mı, bildirim izni) `js/program.js` başlangıç programının ilk 3 gününe "Koçun seni tanısın" görevleri olur.
- **Kademeli protein:** `js/calc.js` protein satırı (bugün hedef kilo × 1,6, böbrekte 0,8): "ilk kez" diyenlerde 1.–2. hafta 1,2, 3.–4. hafta 1,4, sonra 1,6 g/kg; ayarlarda "doğrudan tam hedef". Böbrek kuralı her zaman önce. Formül değiştiği için `calc.js` sonuna kaynak (ISSN 2017 protein görüşü ve uyum gerekçesi) ve KOORDINASYON §4 referansları korunur.
- **Testler:** `tests/hesap.test.mjs` ("ilk kez" profilinde 1. hafta 1,2 × referans kilo; 5. hafta 1,6; böbrek değişmez); `tools/duman-testi.mjs`, `tools/kurulum-gec.mjs`, `tools/kurulum-cekim.mjs` yeni akışa; `tests/dil.test.mjs`.
- **Risk:** orta: kurulum araçları ve duman testi kırılır, bir kerede uyarlanmalı. İNCELEME 1 madde 1 (hız seçimi) B'de `views/kurulum.js`'e dokunuyor; Y4 ondan sonra başlamalı.

### Y5 Kayıt hızı (1.15.0)
- **Y5a Şablonlar [TASARIM] (3 sa):** `store.js` şablonları var; öğün menüsünde "Şablon olarak kaydet", yemek ekle ilk sekme "Şablonlarım", tekrarlanan öğünde "Bunu şablon yapalım mı?". Dosyalar: `js/yemekSec.js`, `js/views/ogunler.js`, `js/store.js`.
- **Y5b Hızlı kalori çipleri [TASARIM] (2 sa):** `js/hizliEkle.js` 300 / 500 / 800 kcal ve "Dışarıda yemek"; "+" menüsünden 2 dokunuş.
- **Y5c Halk ağzı sözlüğü [ALTYAPI] (4 sa):** `js/ayristir.js` ESANLAM bugün 28 anahtar satırı → ~150 ifade ("yarım ekmek arası döner", "bi kase", "pilav üstü kuru", "tost", "bir tabak", "iki dilim baklava", "şekersiz çay"). Belirsizlikte "Bunu mu demek istedin?" çipleri [TASARIM]; sözlük ve eşleştirme puanı önce, çipler tasarımla.
- **Testler:** `tests/ayristir.test.mjs`: Gemini'nin üç cümlesi + 20 cümlelik set; tekrarlanan öğün 2 dokunuş (duman testi).

### Y6 Misafirlik ve dışarıda yemek [TASARIM] (1.16.0, 6 sa)
- **Yol:** Bugün ve "+" menüsünde "Bugün dışarıda / misafirlikte yiyeceğim" → günün planı: akşama bütçenin %45–50'si, sabah/öğle protein ağırlıklı hafif öneriler (`js/oneri.js`), 3 kartlık rehber (kart pencere), ertesi gün telafi kısıtlaması **yok**, haftalık bütçe dili.
- **Dosyalar:** `js/program.js` (gün bayrağı ve bütçe paylaşımı), `js/oneri.js`, `js/views/bugun.js`, `js/hizliEkle.js`, `js/koc.js`.
- **Testler:** bütçe paylaşımı (toplam = günlük hedef, taban delinmez); dil testi (suçlama sözcükleri yok); ertesi gün hedefi değişmez.

### Y7 Bakımda +2 kg erken uyarı [ALTYAPI] + [TASARIM] kart (1.16.0, 3 sa)
- **Yol:** `js/mod.js`: bakım modunda EMA trendi hedefin 2,0 kg üstündeyse `miniToparlanmaOnerisi()`; kabulde 14 gün −300 kcal, sonra kendiliğinden bakıma dönüş. Mevcut kademeli bakım geçişi değişmez. Kart `kocKarti` dikkat seviyesi.
- **Testler:** `tests/` mod testleri: 1,9 kg'da susar, 2,0 kg'da önerir; 14 gün sonra bakım; −300 taban sınırını delmez; reddedilince 14 gün sormaz.

### Y8 Eşitleme uyarısı ve esnek hafta sonu (1.17.0, 6 sa)
- **Y8a Eşitleme uyarısı [TASARIM] (2 sa):** `js/saglikbag.js` son başarılı eşitleme zamanını saklar (yoksa eklenir); 24 saatten eskiyse Bugün adım kutusunda küçük işaret, dokununca Health Sync / pil optimizasyonu rehberi (mevcut A2 yönlendirmeleri, `js/yonlendir.js`).
- **Y8b Esnek hafta sonu [ALTYAPI] + [TASARIM] ayar (4 sa):** Profil ve hedefler → "Esnek hafta sonu" (varsayılan kapalı). Pzt–Per günde −100 ya da −150 kcal, Cum–Cmt aynı toplamda artı; haftalık toplam birebir korunur, **taban hiçbir gün delinmez** (gerekirse kaydırma küçülür). Dosyalar: `js/calc.js` (`gunlukHedef(gun)`), `js/program.js`, `js/views/bugun.js`, haftalık özet.
- **Testler:** haftalık toplam eşit; 1.200/1.500 tabanına yakın kullanıcıda kaydırma kırpılır; kapalıyken bugünküyle aynı; Kalman hafta sonu doldurmasıyla çelişmez (bütçe değil alım üzerinden çalışır).

---

## 9. Ortak test ve doğrulama

- Her iş: `node --test tests/*.mjs` yeşil, duman testi yeşil, CLAUDE.md kuralları (Türkçe, birim yanında, güvenlik sınırları).
- Her yerli değişiklik: `tests/android.test.mjs` sahte projede android_hazirla.py çıktısını denetler; gerçek derleme CI'da (`.github/workflows/android.yml`) ve yerelde (§11 yöntemi).
- `docs/TELEFON_TESTI.md`'ye her iş için madde: ses (uçak modu), kısayol (sıcak/soğuk), etiket (5 paket, uçak modu), widget (ekle/kaldır/boyut/tema/yeniden başlat).
- Arayüz işleri: iki tema görüntüsü `docs/tasarim/onay/`, "ONAY BEKLİYOR", yayın yok.

## 10. Riskler (özet)

| Risk | Olasılık | Etki | Önlem |
|---|---|---|---|
| Ses Türkçe çevrimdışı paketi yok, ses sunucuya gider | Orta | Gizlilik ilkesi | Cihaz üstü öncelik, koordinatör kararı (§3 Z1a) |
| Kısayol soğuk başlatmada tıklama kaybolur | Orta | Kısayol işe yaramaz | MainActivity'de başlangıç intent eki |
| Simge değişince kısayollar silinir | Orta | Kısayollar kaybolur | `AppIcon.set()` sonrası yeniden kur |
| Etiket OCR'si yanlış değer | Orta | Yanlış kalori | Form onayı zorunlu, 4/4/9 ve kJ denetimi, bayrak |
| ML Kit modeli Play Hizmetleri ister (Huawei vb.) | Düşük | Etiket okuma yok | Düğme yalnız model hazırsa görünür; barkodla aynı durum |
| Widget üretici başlatıcılarında bozuk ölçü | Orta | Görsel | 2×1 ve 4×1 ile sınırlı, telefon testi |
| Widget kuyruğunda çift sayım | Düşük | Yanlış su | id'li kuyruk + test |
| Y4 kurulum araçları ve duman testi kırılır | Yüksek | Zaman | Tek commit'te araçlarla birlikte |
| İNCELEME 1 (B) ile `kurulum.js` / `ilerleme.js` çakışması | Orta | Birleştirme | Y4 ve Z2, is/b birleştikten sonra |
| MPL-2.0 lisansı | Düşük | Yasal | Değiştirmeden kullan, LISANSLAR.md |
| APK boyutu artışı | Düşük | İndirme | §11'de ölçüldü |

---

## 11. Deneme dalları: kurulum ve derleme kanıtı

Dört dal `is/c`'den (main 9e4579a ile eşit) açıldı. Her biri yalnız paket + `tools/android_hazirla.py` + `tests/android.test.mjs` değiştirir; **arayüz yok, main'e girmez, push yok.**

| Dal | Commit | Değişiklik |
|---|---|---|
| `deneme/ses` | c164914 | `@capgo/capacitor-speech-recognition` 8.6.0; `RECORD_AUDIO`; `<queries>` RecognitionService |
| `deneme/kisayol` | 9458a47 | `@capawesome/capacitor-app-shortcuts` 8.0.3 |
| `deneme/etiket` | 36effe5 | `@pantrist/capacitor-plugin-ml-kit-text-recognition` 8.1.1, `@capacitor/camera` 8.2.7; ML Kit `barcode_ui,ocr` |
| `deneme/widget` | ccd1bc4 | `@capacitor/preferences` 8.0.1; `KiloaPencere` (AppWidgetProvider), `PencerePlugin`, yer tutucu düzen, `appwidget-provider`, `<receiver>` |

**Yöntem (CI'nin aynısı, yerelde):** dal `git archive` ile ayrı klasöre çıkarıldı → `npm ci` → `www/` → `npx cap add android` → `npx cap sync android` → `python tools/android_hazirla.py` → `./gradlew assembleDebug`. JDK 21 (Temurin 21.0.13, taşınabilir, sisteme kurulmadı), Android SDK yerel. İmzasız debug APK (release imzası CI'da). Betik: oturumun geçici klasöründe `derle.sh`.

**Sonuç (3 Aralık, yerel, `assembleDebug`):** beşi de **BUILD SUCCESSFUL**.

| Derleme | Capacitor eklentisi | Debug APK | Taban farkı | Süre |
|---|---|---|---|---|
| `is/c` (taban, 9e4579a) | 4 | 40.216.989 B | — | 835 sn (ilk; Gradle ve SDK Platform 36 indirildi) |
| `deneme/ses` | 5 | 40.249.916 B | **+32 KB** | 241 sn |
| `deneme/kisayol` | 5 | 40.233.578 B | **+16 KB** | 302 sn |
| `deneme/etiket` | 6 | 43.778.542 B | **+3,4 MB** (kamera eklentisi + Kotlin çalışma zamanı + ML Kit istemcisi; model APK'da değil, Play Hizmetleri'nde) | 383 sn |
| `deneme/widget` | 5 | 40.234.700 B | **+17 KB** | 174 sn |

Doğrulananlar: `npx cap sync` her dalda yeni eklentiyi listeledi; `deneme/widget` derlemesinde `KiloaPencere.class` ve `PencerePlugin.class` üretildi ve birleşik manifestte `<receiver>` var; `deneme/ses` birleşik manifestinde `RecognitionService` sorgusu var. `tests/android.test.mjs` her dalda yeşil.

Bulunan ortam notları (CI'yi etkilemez, yerel derleme için):
- Bilgisayarda yalnız JDK 17 vardı; Capacitor 8 Java 21 ister (`JavaVersion.VERSION_21`). Taşınabilir Temurin 21 kullanıldı.
- Android SDK'da yalnız Platform 37 vardı; Capacitor 8 şablonu `compileSdk 36` ister, Gradle Platform 36'yı kendisi kurdu (lisans önceden kabul edilmişti).
- Gradle, Windows'ta uzun geçici klasör yolunda "Unable to establish loopback connection" verdi; `-Djdk.net.unixdomain.tmpdir` ve `-Djava.io.tmpdir` kısa bir klasöre verilince geçti.
- `android_hazirla.py`'nin eklediği release imzası `DENGE_KEYSTORE` boşken yapılandırmada `file(null)` hatası verir; debug derlemede bu değişkene geçersiz bir yol vermek yeter.

**Sonraki adım (koordinatör onayıyla):** sırası gelen dal `main`'e alınır; eklenen paket CI'da imzalı APK ile bir kez daha derlenir, `TELEFON_TESTI.md` maddeleri telefonda denenir.
