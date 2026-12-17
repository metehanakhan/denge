# Kiloa ana ekran widget'ları (120/widget)

Yalnız Android APK'sı içindir. Web sürümünde (GitHub Pages) widget'a dair hiçbir arayüz, ayar ya da metin yoktur.

## 1. Piyasa araştırması (kısa)

Bakılan uygulamalar: MyFitnessPal, Yazio, Lose It!, Lifesum, Cronometer, Google Fit, Samsung Health.
Kaynak: mağaza sayfaları, uygulama içi widget seçicileri ve kullanıcı yorumları (Aralık 2026 gözlemi; sürüme göre değişebilir).
Tasarım kopyalanmadı; aşağıdakiler "ne iyi çalışıyor" notlarıdır.

| Uygulama | Widget'lar | İyi çalışan | Zayıf kalan |
|---|---|---|---|
| MyFitnessPal | Kalori özeti (kalan kcal), makro, hızlı ekleme (arama, barkod) | Tek sayı öne çıkıyor: "kalan kcal". Barkoda tek dokunuş. | Uzun süre Material You'ya geçmedi; sabit mavi, koyu temada sert. |
| Yazio | Kalori halkası + makrolar, su | Halka + makro çubukları aynı yerde; su widget'ında bardağa dokununca ekleme. | Bazı boyutlar Pro'ya bağlı; küçük boyutta yazılar sıkışıyor. |
| Lose It! | Kalan bütçe, öğün kısayolları | Öğün düğmeleri doğrudan o öğünün ekleme ekranını açıyor (derin bağlantı). | Görsel olarak düz; yeniden boyutlandırma sınırlı. |
| Lifesum | Kalori, su, yaşam tarzı puanı | Renkli, dost canlısı; su için bardak simgesi anlaşılır. | Veri gecikmeli güncelleniyor (uygulama açılana dek eski sayı). |
| Cronometer | Enerji özeti, mikro besin hedefleri | Bilgi yoğunluğu yüksek (enerji + 3 makro). | Yeni başlayana fazla sayı; dil teknik. |
| Google Fit | Hareket Dakikası + Kalp Puanı halkaları | İki iç içe halka; dinamik renk (Material You), sistem köşe yarıçapı, açık/koyu temaya kusursuz uyum. Her boyutta yerleşim değişiyor. | Tek konu (hareket). |
| Samsung Health | Adım, su, yiyecek, uyku; "Bugün" özeti | Suda "+" ile uygulamayı açmadan ekleme. Boyuta göre içerik artıyor (1×1 → 4×2). | One UI dışı başlatıcılarda tutarsız; çok fazla widget türü seçiciyi kalabalıklaştırıyor. |

### Çıkarımlar (Kiloa'ya uyarlanmış)

1. **Bilgi yoğunluğu:** Bir widget'ta tek "kahraman" sayı (kalan kcal), yanında en çok üç destek ölçüsü. Yeni başlayana sayı
   yığını değil, "ne kadar kaldı" ve "ne yapayım" lazım. Küçük boyutta yalnız kahraman sayı ve halkalar; büyükte etiketler.
2. **Tek dokunuşla eylem:** En çok kullanılan iki eylem (su ekle, öğün yaz) widget'tan tek dokunuşla. Su, uygulamayı
   açmadan eklenir; öğün düğmesi o öğünün yemek ekleme ekranını açar (derin bağlantı).
3. **Boyutlar:** Yeniden boyutlandırılabilir; Android 12+'da boyuta göre yerleşim (2×2 dar, 4×2 geniş). `targetCellWidth/Height`
   ile seçicide doğru varsayılan boyut. Önizleme: Android 12+ `previewLayout` (gerçek yerleşim, örnek veriyle), eskide `previewImage`.
4. **Material You:** Android 12+'da zemin, yazı ve düğme renkleri sistemin dinamik paletinden (`system_neutral1/2`,
   `system_accent1`). Köşe yarıçapı sistemden (`system_app_widget_background_radius` / `inner_radius`). Konu renkleri
   (kalori mercan, protein mor, su mavi, adım yeşil, kilo sarı) uygulamayla aynı kalır; kullanıcı rengi konuyla eşler.
5. **Açık/koyu tema:** Yazılar renk kaynağıyla (values / values-night) kendiliğinden döner. Halka ve çizgi görselleri
   (bitmap) Android 12+'da iki temalı (`RemoteViews.setIcon(…, gündüz, gece)`) verilir; tema değişince yeniden çizim gerekmez.
6. **Gizlilik:** Ana ekran herkesin gördüğü yer. Kilo widget'ı varsayılan olarak kiloyu yazmaz; yalnız eğilim çizgisi ve
   "hedefe kalan" görünür. Kilo, Ayarlar > Ana ekran widget'ları'ndan açılabilir.
7. **Tazelik:** Rakiplerin en sık eleştirisi "widget eski sayı gösteriyor". Kiloa'da her kayıtta (öğün, su, tartı, adım)
   özet hemen yazılır; gün dönünce widget kendi kendine "yeni gün" hâline geçer (uygulama açılmasa da).

## 2. Kiloa widget seti

Hepsi: Material 3 yüzey, sistem köşe yarıçapı, Android 12+ dinamik renk, açık ve koyu tema, yeniden boyutlandırılabilir.

| Widget | Boyut | İçerik | Dokunuş |
|---|---|---|---|
| **Günün özeti** | 2×2 (dar) – 4×2 (geniş), varsayılan 4×2 | Kalori yayı + kalan kcal; protein, su, adım halkaları. Genişte etiket ve "62 / 110 g" gibi değerler. İlk hafta (öğrenme) ve kayıt modunda "kcal yedin" dili. | Bugün ekranı |
| **Hızlı ekle** | 4×1 (3×1 – 5×1) | Kahvaltı, Öğle, Akşam, Ara öğün (Ramazan'da Sahur/İftar). Şimdiki öğün vurgulu; yazılan öğünde kcal. | O öğünün yemek ekleme ekranı |
| **Su** | 1×1 ve 2×1 | Dolan bardak + sayaç ("5/8"). Genişte litre ve "+" düğmesi. | Bardak / "+": uygulamayı açmadan +1 bardak. Yazı: Bugün |
| **Kilo trendi** | 4×2 | Son 14 günün eğilim çizgisi (tartı noktaları), hedefe kalan, bu haftaki değişim. Tartı yoksa "Tartı ekle". | İlerleme; boşta tartı penceresi |
| **Mebran** | 2×2 | Asistan küresi, günün tek cümlelik koç notu, "Mebran'a sor" düğmesi. | Sohbet (hazır soruyla) |

### Veri köprüsü

- Web (`js/widgetKopru.js`, yalnız APK'da tembel yüklenir): store her değiştiğinde (en çok 1,5 sn'de bir) özet JSON'u
  `KiloaWidget.yaz()` ile SharedPreferences'a (`kiloa_widget` dosyası, `ozet` anahtarı) yazar; yerli taraf widget'ları günceller.
- Su widget'ı uygulamayı açmadan `suKuyruk` anahtarına kimlikli bir kayıt ekler ve sayacı hemen artırır.
  Uygulama açılınca (ya da öndeyken anında) web tarafı kuyruğu veriye işler: kimlikler verinin içinde (`widget.islenen`) aynı
  kayıtta tutulur, bu yüzden çift sayım olmaz; sonra kuyruk silinir. Widget, işlenmiş kimlikleri iki kez saymaz.
- Veri cihazda kalır: SharedPreferences uygulamanın özel klasöründedir; ağ yok.

### Yerli kod

`native/android/widget/` (Java + res). `tools/android_hazirla.py` dosyaları üretilen projeye kopyalar, paket adını
`capacitor.config.json`'dan yazar, receiver'ları manifeste ekler ve `KiloaWidget` eklentisini MainActivity'de kaydeder.
