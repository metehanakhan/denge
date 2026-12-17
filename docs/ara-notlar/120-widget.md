# 120/widget — teslim notu

Dal: `120/widget` (main = v1.19.0). Yayın yok (push, etiket, APK yok). Keystore'a dokunulmadı.

## Biten işler
- Piyasa araştırması ve tasarım: `docs/tasarim/WIDGET.md`.
- Beş widget (yerli, `native/android/widget/`):
  - **Günün özeti** `OzetWidget`: 2×2 dar ve 4×2 geniş yerleşim (Android 12+ boyut haritası; eskide seçeneklerden).
  - **Hızlı ekle** `HizliEkleWidget`: 4 öğün düğmesi, şimdiki öğün vurgulu, yazılan öğünde kcal.
  - **Su** `SuWidget`: 1×1 ve 2×1; uygulamayı açmadan +1 bardak (`WidgetEylemAlici`, 400 ms çift dokunuş koruması).
  - **Kilo eğilimi** `KiloWidget`: 14 günlük eğilim bitmap'i, hedefe kalan, bu hafta; boşta "Tartı ekle".
  - **Mebran** `MebranWidget`: küre, koç cümlesi, hazır soru, "Mebran'a sor".
- Görseller `WidgetCizim` (yay, halka, bardak, eğilim, küre) Android 12+'da gündüz/gece çifti (`RemoteViews.setIcon`).
  Renkler `values(-night)(-v31)/wg_renkler.xml`: 12+ `system_accent1/2`, `system_neutral1/2`; köşe yarıçapı
  `system_app_widget_background_radius` / `inner_radius`.
- Köprü: `KiloaWidgetPlugin` (yaz, kuyruk, kuyrukSil, bekleyen, durum, sabitle; olaylar eylem, kuyruk) ve
  `js/widgetKopru.js` (yalnız APK'da tembel). Su kuyruğu: kimlikler `s.widget.islenen` içinde aynı kayıtta → çift sayım yok.
- Ayarlar > Görünüm > "Ana ekran widget'ları" (yalnız APK): widget listesi, "Ekle" (requestPinAppWidget), "Kilomu göster".
- Testler: `tests/widget.test.mjs` (8), `tests/android.test.mjs` widget denetimleriyle genişledi.
- Araçlar: `tools/widget-kaynak.py` (res üretimi), `tools/widget-maket.html` + `tools/widget-onizleme.mjs` (maket, önizleme PNG,
  onay görüntüleri), `tools/widget-ayar-cekim.mjs` (Ayarlar görüntüleri).

## Derleme ve doğrulama
- **Yerel derleme başarılı (son tam koşu 18 Aralık 02:01, commit 8dd6ee7b durumundan, temiz android/ ile 17 dk):** geçici klasörde `npx cap add android` → `npx cap sync android` →
  `python tools/android_hazirla.py --surum 1.19.0 --kod 1` ("5 widget") → `./gradlew assembleDebug` → `app-debug.apk`.
  Not: bu makinede yalnız JDK 17 var (Capacitor 8, JDK 21 ister); yalnız geçici kopyada Java hedefi 21 → 17 indirildi.
  Depo, `android.yml` ve CI (JDK 21) değişmedi. Önce başka bir oturumun geçici klasöründe kalan JDK 21
  arşivi denendi; derleme sırasında dosyaları eksik bulundu (nedeni bilinmiyor). İnternetten JDK indirilmedi.
- **Öykünücü (Android 16, Pixel başlatıcısı, `-read-only`: AVD'nin kalıcı durumu değişmedi):**
  - Beş widget "ana ekrana ekle" (requestPinAppWidget) ile yerleşti; demo profil verisiyle doğru sayılar.
  - Su: uygulama arka plandayken iki dokunuş → widget 6 → 8, kuyrukta 2 kayıt; uygulama açılınca veri +500 ml,
    kuyruk boşaldı, widget 8'de kaldı (çift sayım yok).
  - Hızlı ekle: sıcak başlatmada "Akşam", soğuk başlatmada (süreç öldürülmüş) "Kahvaltı" → Öğünler > Yemek ekle, öğün seçili.
  - Mebran notu → sohbet açıldı, hazır soru ("Suyum ne durumda?") soruldu ve cevaplandı.
  - Gece modunda yazılar ve bitmap'ler (iki temalı setIcon) doğru döndü.
  - Bilinen sınır: uygulamayı "Durmaya zorla" ile kapatınca Android widget'ın PendingIntent'lerini iptal eder; uygulama bir
    kez açılana dek widget dokunuşları çalışmaz (Android davranışı, bütün widget'larda böyle).
- **Web testleri:** `tests/dil`, `tests/tanimsiz`, `tests/hesap` (ilk yük ağacı ≤ 31 modül; köprü dışarıda),
  `tests/kisayol`, `tests/ses`, `tests/android`, yeni `tests/widget` geçti. Tam takım 1065/1070: `mebra-117` "kutlama" testi
  main'de de aynı biçimde düşüyor (tarihe bağlı, bu dalla ilgisiz); `denetim8-tarayici` 4 tarayıcı testi derleme sırasında
  makine yüklüyken zaman aşımına uğradı (bu dal o ekranlara dokunmuyor).

## Yetişmeyenler / sonraki adım
- CI'da (JDK 21) `assembleRelease` ile imzalı derleme denenmedi (push yok). İlk CI koşusunda lintVital uyarıları bakılmalı.
- Widget'lar dinamik renkte yalnız yüzey/yazı/düğmeyi boyuyor; konu renkleri (kalori mercan, su mavi…) sabit. İstenirse
  Material renk uyumlama (harmonize) eklenebilir.
- Mebran widget'ının cümlesi özet yazıldığı anda hesaplanır; saat ilerledikçe (ör. 11'den sonra "Kahvaltını yazalım mı?")
  uygulama açılana dek eski kalabilir. Gün dönünce yerli taraf saate göre yeni günün cümlesini kendisi gösterir.

## Nerede kaldım
Beş widget bitti, derleniyor ve öykünücüde çalışıyor. Tasarım onayı bekliyor (KOORDINATOR_NOTLARI "120/widget — ONAY
BEKLİYOR"); onaydan önce yayın yok.
