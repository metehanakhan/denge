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
4. **Material You (1.20.2'de bırakıldı, bkz. 2):** Android 12+'da zemin, yazı ve düğme renkleri sistemin dinamik paletinden (`system_neutral1/2`,
   `system_accent1`). Köşe yarıçapı sistemden (`system_app_widget_background_radius` / `inner_radius`). Konu renkleri
   (kalori mercan, protein mor, su mavi, adım yeşil, kilo sarı) uygulamayla aynı kalır; kullanıcı rengi konuyla eşler.
5. **Açık/koyu tema:** Yazılar renk kaynağıyla (values / values-night) kendiliğinden döner. Halka ve çizgi görselleri
   (bitmap) Android 12+'da iki temalı (`RemoteViews.setIcon(…, gündüz, gece)`) verilir; tema değişince yeniden çizim gerekmez.
6. **Gizlilik (1.20.2'de üç kademe, bkz. 2):** Ana ekran herkesin gördüğü yer. Kilo widget'ı varsayılan olarak kiloyu yazmaz; yalnız eğilim çizgisi ve
   "hedefe kalan" görünür. Kilo, Ayarlar > Ana ekran widget'ları'ndan açılabilir.
7. **Tazelik:** Rakiplerin en sık eleştirisi "widget eski sayı gösteriyor". Kiloa'da her kayıtta (öğün, su, tartı, adım)
   özet hemen yazılır; gün dönünce widget kendi kendine "yeni gün" hâline geçer (uygulama açılmasa da).

## 2. Kiloa widget seti (1.20.2'de yenilendi)

Kullanıcı isteği (22 Aralık 2026): "Widget'ları da elden geçir, kaliteli olsun, eskilerin yerine yenisi çok daha iyi, anlamlı olsun."
Kural: her widget tek soruyu yanıtlar ve o yanıtın doğal eylemini tek dokunuşa indirir.

| Yeni ad (sınıf) | Eskisi | Yanıtladığı soru | Boylar | Dokunuş |
|---|---|---|---|---|
| **Bugün** (`OzetWidget`) | Günün özeti | Daha ne kadar yiyebilirim? | 2×1, 2×2, 4×1, 4×2, 4×3 (son 7 gün) | Bugün; saatin öğününü ekle; açmadan +1 bardak |
| **Öğünler** (`HizliEkleWidget`) | Hızlı ekle | Neyi yazdım, sırada ne var? | 3×1, 4×1, 4×2 (arama ve barkod) | O öğünün yemek ekranı, barkod |
| **Su** (`SuWidget`) | Su | Kaç bardak içtim, kaç kaldı? | 1×1, 2×1, 4×1, 2×2 | Açmadan +1, son bardağı geri al |
| **Hedefe yol** (`KiloWidget`) | Kilo eğilimi | Doğru yolda mıyım? | 2×1, 2×2, 4×1, 4×2 | İlerleme; 7 gündür tartı yoksa "Tartı ekle" |
| **Sıradaki adım** (`MebranWidget`) | Mebran | Şimdi ne yapsam? | 2×1, 2×2, 4×1, 4×2 | O işi yapan düğme; küre: sohbet |

- **Sınıf adları ve `wg_*_bilgi` adları değişmez.** Android eklenmiş widget'ı bu adla tanır; güncellemede widget yerinde kalır ve
  yeni görünüme geçer (öykünücüde eski sürümün üstüne kurularak denenir: `.github/workflows/widget.yml`).
- **Görünüm:** uygulamanın kendi renkleri (Gece laciverti, Gün beyazı, konu ışıltısı). Material You paleti kaldırıldı: gri zeminde
  uygulamaya benzemiyordu. Köşe yarıçapı Android 12+'da sistemden. Büyük rakamlar Onest ile bitmap; küçük yazı sistem yazısı.
- **Sıradaki adım** telefonda hesaplanır (`Siradaki.java`, 30 dakikada bir yenilenir): eski widget cümleyi uygulama açıldığında
  yazıyordu, saatlerce eski kalabiliyordu. Sıra: 7 gündür tartı yoksa sabah tartısı, saatin öğünü, geride kalan su, hedef doldu,
  gece, her şey yolunda. Ramazan'da gündüz yemek ve su önerilmez. Suçlama ve kırmızı yok.
- **Kilo gizliliği** (Ayarlar > Ana ekran widget'ları): "Yalnız yüzde" (kilo, hedef ve kalan widget dosyasına da yazılmaz), "Hedefe kalan"
  (varsayılan, eskisi gibi), "Kilom da". Hamilelik ve emzirmede (kayıt modu) hedef ve yüzde yok.
- **Önizleme:** seçicideki örnek görseller öykünücüdeki gerçek widget'tan kesilir (`tools/widget-cihaz/kes.py`). `previewLayout` yok:
  göstergeler bitmap olduğu için boş yerleşim yarım görünüyordu.

### Veri köprüsü

- Web (`js/widgetKopru.js`, yalnız APK'da tembel yüklenir): store her değiştiğinde (en çok 1,5 sn'de bir) özet JSON'u
  `KiloaWidget.yaz()` ile SharedPreferences'a (`kiloa_widget` dosyası, `ozet` anahtarı) yazar; yerli taraf widget'ları günceller.
- Su düğmeleri uygulamayı açmadan `suKuyruk` anahtarına kimlikli bir kayıt ekler (geri alma eksi ml'dir) ve sayacı hemen değiştirir.
  Uygulama açılınca (ya da öndeyken anında) web tarafı kuyruğu veriye işler: kimlikler verinin içinde (`widget.islenen`) aynı
  kayıtta tutulur, bu yüzden çift sayım olmaz; sonra kuyruk silinir. Widget, işlenmiş kimlikleri iki kez saymaz.
- Veri cihazda kalır: SharedPreferences uygulamanın özel klasöründedir; ağ yok.

### Yerli kod

`native/android/widget/` (Java + res). `tools/android_hazirla.py` dosyaları üretilen projeye kopyalar, paket adını
`capacitor.config.json`'dan yazar, receiver'ları manifeste ekler ve `KiloaWidget` eklentisini MainActivity'de kaydeder.
