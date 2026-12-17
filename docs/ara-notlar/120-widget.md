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
