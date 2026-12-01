# Sağlık uygulamaları analizi

Denge'yi tasarlamadan önce Android'de en çok kullanılan sağlık, kalori ve ölçüm uygulamalarına baktık. Her birinin güçlü bir yanı var; eksikleri de genellikle aynı yerlerde toplanıyor: ücretli duvarlar, Türk mutfağına uymayan besin verisi, kilolu bir yetişkine uymayan hedefler ve vücut ölçüsünün neredeyse hiç takip edilmemesi.

> Not: Özellik ve fiyat bilgileri 2026 sonu itibarıyla genel durumu yansıtır; uygulamalar sık güncellenir.

## Karşılaştırma

| Uygulama | Güçlü yanı | Eksik kaldığı yer |
|---|---|---|
| **MyFitnessPal** | Dev besin veritabanı, alışkanlık hâline gelen günlük kayıt akışı | Barkod okuma ve makro hedefleri ücretli; kullanıcıların girdiği veriler çoğu zaman yanlış; reklam yoğun |
| **Yazio** | Temiz arayüz, aralıklı oruç zamanlayıcısı, tarifler | Asıl özellikler Pro'da; Türk ev yemekleri sınırlı |
| **Lose It!** | Basit hedef kurulumu, “kilo verme bütçesi” anlatımı | Hedef kalori çok agresif olabiliyor; ölçü takibi yüzeysel |
| **FatSecret** | Ücretsiz özellikleri bol, topluluk | Arayüz kalabalık, öneri sistemi zayıf |
| **Cronometer** | Mikro besin (vitamin, mineral, lif, sodyum) doğruluğu | Kalabalık ve teknik; yeni başlayanı yoruyor |
| **MacroFactor** | Kilo trendi + yenen kaloriden **gerçek harcamayı (TDEE) hesaplayan** uyarlanabilir motor | Tamamen ücretli, Türkçe yok |
| **Happy Scale / Libra** | Günlük dalgalanmayı yumuşatan **trend çizgisi**, hedefe tahmini varış tarihi | Sadece tartı; beslenme yok |
| **Samsung Health / Google Fit / Fitbit** | Adım, uyku, nabız otomatik gelir | Beslenme kaydı zayıf; ölçü takibi yok ya da çok sınırlı |
| **Noom** | Davranış odaklı küçük dersler, renk kodlu besinler (yeşil/sarı/kırmızı) | Pahalı abonelik; dersler uzun |
| **Water Reminder / WaterLlama** | Kolay su ekleme, hatırlatma | Tek işlevli; hedefi kiloya göre kişiselleştirmiyor |
| **Zero / BodyFast** | Oruç zamanlayıcısı, evre açıklamaları | Beslenme ve kiloyla bağlantısız |
| **Diyetkolik (yerli)** | Türk yemekleri, Türkçe | Önemli özellikler ücretli, reklam |
| **Vücut ölçüsü uygulamaları** (MeasureUp vb.) | Bölge bölge ölçü geçmişi | Ölçünün **nasıl** alınacağını göstermiyor; beslenmeyle bağlantısız |

## Ortak eksikler

1. **Ücretli duvarlar.** Barkod, makro hedefi, trend grafiği gibi temel şeyler aboneliğe kilitli.
2. **Veri sahipliği.** Kayıtlar şirket sunucusunda; dışa aktarma ya yok ya ücretli.
3. **Türk mutfağı.** Karnıyarık, kuru fasulye, mercimek çorbası, simit gibi günlük yemeklerde porsiyon ve kalori çoğu zaman yanlış ya da hiç yok.
4. **Büyük bedenler için yanlış hedefler.** Proteini mevcut kiloya göre (ör. 120 kg × 2 g = 240 g) önermek gerçekçi değil; doğru olan hedef/düzeltilmiş kiloya göre hesaplamak. Haftalık kayıp hızı kilonun yüzdesi olmalı, sabit 1 kg değil.
5. **Ölçü takibi ihmal ediliyor.** Kilo vermede tartı durduğunda bel küçülmeye devam eder; motivasyonun en önemli kaynağı kayboluyor. Ölçünün doğru alınmasını öğreten bir uygulama yok.
6. **Tek ekranda bütün resim yok.** Kalori, su, kilo trendi, ölçü ve öneri ayrı uygulamalarda.

## Denge ne yapıyor

| İhtiyaç | Kimden ilham | Denge'de |
|---|---|---|
| Kolay öğün kaydı | MyFitnessPal | Kahvaltı, öğle, akşam, ara öğün; son yenenler, favoriler, “dünü kopyala”, hızlı kalori ekleme |
| Doğru Türk besin verisi | Diyetkolik, Cronometer | 352 yerleşik Türk yemeği; ev ölçüleriyle porsiyon (kepçe, su bardağı, dilim); kendi yemeğini ekleme |
| Barkod | MyFitnessPal (ücretli) | **Ücretsiz**: telefon kamerası + Open Food Facts |
| Gerçek harcama | MacroFactor (ücretli) | Kilo trendi ve yenen kaloriden **uyarlanabilir TDEE**; hedef kendini ayarlar |
| Trend çizgisi ve tahmin | Happy Scale | Günlük dalgalanmayı yumuşatan trend, hedefe tahmini varış tarihi |
| Su | Water Reminder | Kiloya göre su hedefi (35 ml/kg), tek dokunuşla bardak/şişe |
| Ölçü takibi | MeasureUp | **Manken**: bölgeye dokun, nasıl ölçüleceğini anlatan kart açılsın, ölçüyü gir, geçmişi gör |
| Vücut yağı | — | ABD Donanması formülü (boyun, bel, kalça), bel/boy ve bel/kalça oranı |
| Davranış dersleri | Noom | Kısa bilgi kartları ve günün verisine göre akıllı öneriler |
| Renk kodu | Noom | Besinleri kalori yoğunluğuna göre yeşil / sarı / turuncu etiketleme |
| Hareket | Samsung Health | Yürüyüş, yüzme, bisiklet vb. MET formülüyle kiloya göre yakılan kalori |
| Oruç | Zero | Aralıklı oruç zamanlayıcısı (16:8, 18:6, 20:4) |
| Gizlilik | — | Hesap yok, reklam yok, veri cihazda; JSON yedek al / geri yükle |
| Telefon + tablet | — | Tek kod, telefonda alt menü, tablette yan menü ve iki sütun |

## Bilinçli olarak yapmadıklarımız

- **Hesap ve bulut senkronu yok.** Gizlilik ve sıfır maliyet için. Yedek dosyasıyla cihazlar arasında taşınır.
- **Tıbbi tanı yok.** Uygulama bilgi verir; 120 kg ve üzeri bir yetişkin için kalori açığı, ilaç ya da hastalık varsa doktor/diyetisyenle konuşulmalı. Uygulama hedef kaloriyi güvenli tabanın (erkek 1500, kadın 1200 kcal) altına indirmez.
