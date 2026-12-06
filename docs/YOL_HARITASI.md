# Denge — Yol haritası ve sıralı promptlar

> Koordinatör (Cowork) tarafından hazırlandı · 30 Kasım 2026.
> Ayrıntılı gerekçeler ve araştırma: `docs/KOORDINASYON.md` (§ numaraları oraya atıfta bulunur).
> **Kullanım:** Code bir promptu bitirip özet yazdığında bir sonrakini yapıştır. Promptlar bağımsızdır; her biri kendi kabul kriterini taşır.

## Durum

| Faz | İçerik | Durum |
|---|---|---|
| 0–2 | İlk sürüm, P0 düzeltmeleri, rehberli program | ✅ |
| 2b | Prompt 0 — yeni başlayan deneyimi | ✅ 0c40776 |
| — | Lacivert + mercan tema, mezura ikonu | ✅ 4dc5a6b |
| 3–8 | Prompt 1–13 | ✅ 1f1ff31 … c568c62, etiket v1.1.0 |
| 9 | Koordinatör doğrulaması (30 Kasım) | ✅ 91/91 test yeşil; Lighthouse erişilebilirlik 100, en iyi uygulamalar 100, performans 74 (ilk ziyaret, sıkıştırmasız yerel sunucu) |
| 10 | Düzeltmeler: tuz, ayrıştırıcı, ilk yükleme | ✅ Prompt 14 (v1.1.1): 111 test, duman testi 9/9; ilk yükleme 40 → 28 modül, 567 → 347 KB; koordinatör ölçümü: Lighthouse mobil, gzip'li sunucuda (GitHub Pages gibi) Performans 94, Erişilebilirlik 100, En iyi uygulamalar 100 |
| 10b | Tasarım ve deneyim turu (ekran ekran, premium) | ✅ v1.2.0 (644047e … b7514c1): 46 sorun, 45 düzeltildi; koordinatör görüntüleri inceledi, 111/111 test yeşil |
| 10v | Vücut ekranı: gerçekçi 3D manken + 3D mezura ile "nasıl ölçülür" görselleri | ✅ v1.3.0 (0f15f09, c35f8f4) — koordinatör inceledi: büyük sıçrama; cila listesi Prompt V2 |
| 10v2 | 3D manken cilası (balon şort, yüzey pürüzü, halka kalabalığı, yanlış örnekler) | ✅ Prompt V2 (v1.6.0): balon geometriden (kalça/uyluk çözücü sınırı), Subdivision 2 + SSS + kumaş, 4 temel halka + "Tüm ölçüler", kırmızı ok/halkalı yanlış örnekler; önce/sonra docs/tasarim/vucut3d/cila/ |
| 10c | Tasarım turu 2: kalan kararlar, manken etiketleri, antrenman çizimleri, tablet düzeni, incelenmeyen alt ekranlar | ✅ Prompt T2 + G: çekim aracı 2x, demo veri, form hizası, tablet iki sütun, antrenman çizimleri, boş durumlar; kalan görsel cila G'de yeni dille |
| 10i | Seçilebilir uygulama simgesi: varsayılan F6, seçenek Mevcut ve T6 | ✅ Prompt İ (v1.5.0): web'de logo + favicon (yenilemede korunuyor), APK'da 3 activity-alias + AppIcon eklentisi (sahte projede testli); gerçek cihaz TELEFON_TESTI'nde |
| 10k | Beden asistanı: markaya göre beden önerisi, beden yolculuğu | ✅ Prompt B (v1.4.0): 20 tablo / 11 marka (Nike resmî; diğerleri yaklaşık), 131 test, duman testi 12/12; görseller docs/beden/ekran/ |
| 10s | Akıllı saat (Huawei Watch GT 4) verileri: Health Connect okumayı genişlet, doğruluk kuralları | ✅ Prompt S (v1.7.0): 9 okuma + 3 yazma türü, saf birleştirme js/hcVeri.js (testli), Daha > Health Connect yeniden; ⚠ tam kullanım eklenti 8.x (Capacitor 8) ister — koordinatör notu |
| 10a | Görsel anlatım dili: (?) yazıları, bilgi kartları ve "Nasıl?" metinleri yerine kaydırmalı, çizimli hikâye kartları | ✅ Prompt A (v1.8.0): js/hikaye.js + hikayeCizim.js (30 çizim) + hikayeler.js (68 konu, kişisel sayılar plandan); görseller docs/tasarim/anlatim/ |
| 10m | Enerji motoru 2.0: Kalman uyarlanabilir harcama, Forbes enerji yoğunluğu, RFM, Hall projeksiyonu, haftalık kontrol | ✅ Prompt M (v1.9.0): Kalman T (ilk 14 gün su gürültüsü), Forbes kg enerjisi, Navy+RFM, Hall varış aralığı, haftalık kontrol ±150, koç kuralları (28. gün, uyku, mola, oruç); 166 test, duman 15/15; Deniz sayıları docs/bilim/ornek-profil.md |
| 10g | Görsel kimlik "Mezura": Archivo, mezura bileşeni, kart yerine satır, yeni düğmeler, ekran ekran uygulama | ✅ Prompt G (v1.11.0): Archivo, mezura bileşeni, kart yerine satır akışı, tek birincil düğme, gölge/degrade yok, AA kontrast testli; önce/sonra docs/tasarim/kimlik/ |
| 10d | Deneyim dersleri: suçluluksuz dil, 2 dokunuşta kayıt, seri dondurma, haftanın özeti hikâyesi, önce/sonra | ✅ Prompt D (v1.12.0): suçluluk dili ve kırmızı testli, 'Dünkü gibi' tek dokunuş, seri + dondurma + dönüş kartı, kurulum sonu söz, haftanın özeti 4 kart + PNG, ay kolajı, somut kilometre taşları |
| 10q | Gece sonu kalite turu ve sabah raporu | ✅ Prompt Q (v1.12.1): 183 test, duman 17/17, tıklama turu 716 dokunuş 0 hata (koyu, açık, %200, tablet), Deniz senaryosu ornek-profil.md ile tutuyor; docs/SABAH_RAPORU.md |
| 10r | Yeniden tasarım (Gece + Gün), yeni kurulum, adım gösterimi, güvenli alan, 3B ölçüm klipleri | ✅ Prompt R (v1.13.0): R0–R10 + R9b simge seti + OLCUM.md ölçüm modu; 194 test, duman 21/21, binme taraması 15 ekran × 4 temiz; docs/R_RAPORU.md |
| 10y | Gemini görüşü: Y1 veri koruma, Y2 sağlık güvenliği, Y3 Kalman hafta sonu; sonra 14 gün telefon testi; Y4–Y8 | ✅ Y1–Y3 (v1.13.3): 211 test, duman 23/23; ⏸ 14 gün telefon testi (docs/14_GUN.md); ⏳ Y4–Y8 kullanıcı onayıyla |
| 11 | GitHub'a yayın, APK imzası, Pages | ✅ Prompt 15 (v1.12.2): depo metehanakhan/denge (açık, adsız, gizli e-posta), Pages https://metehanakhan.github.io/denge/, imzalı APK Releases'ta (imza anahtarla doğrulandı) |
| 12 | Gerçek telefon testi → düzeltmeler | ⏳ docs/TELEFON_TESTI.md, sonra Prompt 16 |
| — | İkon kararı (dalgalı mezura türevleri) | ⏳ Deniz seçecek |

## Denetimde yeni bulunan kritik sorunlar (Prompt 1'in gerekçesi)

1. **APK her derlemede farklı imzalanıyor.** `android.yml` `assembleDebug` kullanıyor; GitHub'ın her çalıştırmada yeni oluşturduğu geçici debug anahtarıyla imzalanıyor. Sonuç: yeni APK eskisinin üstüne **kurulamaz** ("Uygulama yüklenmedi / imzalar uyuşmuyor"); kaldırıp kurmak gerekir → **tüm veriler silinir.** Sabit bir anahtar GitHub Secrets'ta saklanmalı.
2. **APK ve web sürümü ayrı veri tutar.** Aynı telefonda ikisi kurulursa kayıtlar ikiye bölünür. Kullanıcıya tek bir yol seçtirilmeli; geçişte yedekle aktarma akışı.
3. **Barkod APK içinde çalışmayabilir.** WebView'de `BarcodeDetector` ve kamera izni cihaza göre değişir. APK'da yerel ML Kit tarayıcıya düşülmeli (çevrimdışı çalışır).
4. **Kullanım araştırması:** Bir çalışmada yemek günlüğü uygulamasını indirenlerin yalnızca %3'ü bir haftadan fazla kullandı. Bırakmanın ana nedenleri kayıt süresi ve unutmak. → Hızlı kayıt ve bildirim (Prompt 2–3) koç programı kadar önemli.

---

## Prompt 0 — TUR 2'yi tamamla (yeni başlayan deneyimi)

Koordinatör testi (cae4188): görev kartı çok iyi, akış hatasız. Bulunan küçük sorunlar ve kalan §8 maddeleri:

```
Görev: KOORDINASYON §8'in kalanını bitir ve testte bulunan tutarsızlıkları düzelt.

Düzeltmeler:
1. Öğrenme haftası çelişkisi: 1. haftada görev kartı "hedefe uymaya çalışma" derken Kalori kartı "2.020 kcal kaldı" diyor. 1. hafta boyunca Kalori kartı "Yenen" modunda olsun: büyük sayı yenen kcal, hedef soluk ve "Hedef 2. hafta başlıyor" notuyla; aşım rengi/uyarısı yok.
2. "Bugün sadece fotoğraf çekiyoruz" cümlesi yanıltıcı (fotoğraf özelliği yok) → "Bugün sadece mevcut durumu kaydediyoruz".
3. Öneriler kartı, o gün görev kartında olan şeyi tekrar etmesin (ör. "Ölçülerini kaydet" görevi varken aynı öneri gizlensin).
4. "Karb." → her yerde "Karbonhidrat" (dar alanda "Karbonhidrat" sığmıyorsa satır kırılsın, kısaltma yok).

Kalan §8 maddeleri:
5. §8.2 Tanıtım turu: Bugün, Öğünler, Vücut, İlerleme ekranlarının ilk açılışında 3 adımlık koç işaretleri (hedef öğeyi vurgula + kısa metin + İleri/Geç). Daha > Yardım'dan tekrar başlatılabilir. Terimlerin yanına (?) : kcal, protein, karbonhidrat, yağ, harcama, trend, BKİ, bel/boy; dokununca 2–3 cümlelik sade açıklama (alt sayfa).
6. §8.3 El ölçüsü: porsiyon ekranında uygun besinlere "El ölçüsü" seçenekleri (avuç içi, yumruk, avuç, başparmak) ve küçük SVG'li rehber; gram karşılıkları besin türüne göre.
7. §8.4 Öğün bütçesi: hedefi kahvaltı %25 / öğle %30 / akşam %30 / ara %15 böl (ayarlardan değiştirilebilir); Öğünler'de her öğün başlığında küçük ilerleme çubuğu. Hazır günlük menüler: Türk mutfağından en az 14 örnek gün (ev, iş yeri, dışarıda, misafirlik, hafta sonu kahvaltısı) foods.js kayıtlarıyla, hedef kaloriye ölçeklenir; "Bu menüyü bugüne ekle". Yemek önerilerinde öğüne uygunluk etiketi (kahvaltıda balık/et yemeği önerme).
8. §8.5 Kötü gün mesajı (hedef aşımında yargısız metin + "telafi için aç kalma"), haftalık bütçe görünümü (7 günün toplamı), tartı paniği koruması (trendden +0,8 kg üstü sıçramada "büyük ihtimalle su/tuz" notu), ilk 2 hafta beklenti notu (hızlı düşüşün çoğu su).
9. §8.8 Kurulum: "Daha önce kalori saydın mı?", sağlık soruları (diyabet, tansiyon, böbrek/kalp, düzenli ilaç → plan ekranında belirgin doktor kartı; tansiyon → sodyum 1.500 mg), "Neden kilo vermek istiyorsun?" (zor anlarda gösterilir), "Hızlı" seçilince uyarı.
10. §8.9 Rozetler: ilk tam gün, 7 gün kesintisiz, ilk 1 kg (trend), %5, %10, ilk 5 cm bel, 30 gün. İlerleme'de rozet rafı; kazanınca kutlama.

Kabul: Sıfırdan kurulumla 1. gün ekranında çelişki yok; tanıtım turu bir kez görünüyor ve tekrar başlatılabiliyor; bir hazır menü tek dokunuşla ekleniyor ve öğün bütçeleri doğru doluyor; tüm testler yeşil (yeni hesaplar için test ekle). Telefon + tablet görünümü kontrol, sw SURUM artır, commit, özet yaz ve dur.
```

## Prompt 1 — APK'yı güvenli ve güncellenebilir yap

```
Görev: Android APK iş akışını kalıcı kullanıma uygun hâle getir. (docs/YOL_HARITASI.md "kritik sorunlar" 1–3)

1. İmza: tools/anahtar-olustur.ps1 (Windows) ve .sh betiği yaz; keytool ile tek seferlik release keystore üretsin, base64'ünü ve şifreleri ekrana bassın. README'ye "GitHub → Settings → Secrets → Actions" altında ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASS, ANDROID_KEY_ALIAS, ANDROID_KEY_PASS eklemeyi adım adım yaz. Keystore dosyası .gitignore'da olsun, asla commit edilmesin.
2. android.yml: secret'lardan keystore'u çöz, assembleRelease ile imzala (secret yoksa açık hata mesajıyla dur). versionCode = github.run_number, versionName = package/sw SURUM'dan. Capacitor sürümlerini sabitle. Çıktı adı denge-<sürüm>.apk.
3. Barkod: APK içinde @capacitor-mlkit/barcode-scanning kullan (Capacitor.isNativePlatform() ise); web'de mevcut BarcodeDetector yolu kalsın. Kamera izni reddedilirse elle giriş akışı aynen çalışsın.
4. Tek veri yolu: İlk açılışta platformu algıla. Daha > Hakkında'da "Bu cihazdaki sürüm: Web / APK" göster. README'ye "İkisini birden kurma; geçerken Yedek al → diğerinde Yedekten yükle" uyarısı ekle.
5. Güncelleme kontrolü (yalnızca APK): Daha'da "Güncellemeleri denetle" → GitHub Releases API'den son sürümü oku, yeniyse indirme bağlantısını aç. Depo adı tek bir sabitte dursun.
Kabul: Aynı keystore ile iki farklı run'dan çıkan APK'lar üst üste kurulabiliyor (versionCode artıyor) ve veri korunuyor; secret yokken iş akışı anlaşılır hatayla duruyor; web sürümü etkilenmiyor. Commit at.
```

## Prompt 2 — Hatırlatıcılar ve Health Connect (APK)

```
Görev: Alışkanlık altyapısını kur. (KOORDINASYON §8.7, §12.3)

1. @capacitor/local-notifications: Daha > Hatırlatmalar ekranı. Varsayılanlar: 08:00 tartı, 12:30 öğle kaydı, 20:30 akşam kaydı + "Günü tamamla", pazartesi 09:00 haftalık değerlendirme, iki haftada bir ölçü günü; su (10:00–20:00, 2 saatte bir) varsayılan kapalı. Her biri aç/kapa + saat. Bildirime dokununca ilgili ekran açılsın (#/bugun?tarti=1 vb.). Akıllı susturma: o gün tartı/öğün zaten girildiyse bildirim gönderme (bir sonraki gün yeniden planla). Web'de bölüm "Bildirimler APK sürümünde" notuyla görünsün.
2. Health Connect: @capgo/capacitor-health ile adım ve kiloyu oku (son 30 gün + günlük), kilo ve hidrasyonu yaz. Ayarlarda tek düğme "Health Connect'e bağlan", izin reddinde sessizce elle girişe dön. Kaynaktan gelen tartı ve adım kaydı küçük bir "HC" rozetiyle gösterilsin; aynı günün elle girilmiş değeri varsa elle girilen öncelikli. Yalnızca kullanılan izinleri manifest'te bırak.
3. Rehberli programdaki "tartıl" ve "adım" görevleri HC verisiyle otomatik işaretlensin.
Kabul: APK'da bildirimler zamanında geliyor ve dokununca doğru ekran açılıyor; HC bağlıyken Samsung Health adımları Bugün'de görünüyor; web sürümü hatasız çalışıyor. Commit at.
```

## Prompt 3 — 10 saniyede kayıt

```
Görev: Kayıt yükünü azalt; yeni başlayanın ilk iki haftada bırakmasını önle. (YOL_HARITASI kritik sorun 4)

1. Tek satırla kayıt: yemek ekle ekranının en üstünde serbest metin kutusu. "2 yumurta 1 simit 2 çay 1 şekerli", "yarım porsiyon kuru fasulye pilav", "1 kepçe mercimek çorbası" gibi Türkçe ifadeleri yerel ayrıştırıcı (js/ayristir.js) ile besin + porsiyon + adet listesine çevir. Sayılar: yarım, çeyrek, bir buçuk, 1,5; birimler foods.js'teki por etiketleri ve el ölçüleri; eşanlamlılar (yumurta=haşlanmış yumurta varsayılanı). Sonuç onay listesi olarak gelsin, her satır düzeltilebilir, tek "Ekle". Ağ gerekmez. Birim testleri yaz (en az 25 ifade).
2. Sesle kayıt (isteğe bağlı): Web Speech API varsa mikrofon düğmesi aynı kutuya yazsın; yoksa düğme görünmesin.
3. Öğün şablonları: bir öğünü "Şablon olarak kaydet" ("Her zamanki kahvaltım"); öğün başında tek dokunuşla ekle. Son 3 günde aynı öğünde yenenler "Tekrar ekle" önerisi.
4. Unutulan gün kurtarma: dün kaydı boşsa sabah Bugün'de kart: "Dünü hatırlıyor musun? → Hızlı doldur (şablonlardan) / Tahmini gir: hafif · normal · ağır gün (hedefin %80/%100/%130'u) / Boş bırak". Tahmini günler grafikte farklı renkte ve uyarlanabilir harcamada kullanılmaz.
Kabul: Örnek ifadelerin en az %90'ı doğru ayrışıyor (test); bir kahvaltıyı kaydetmek 3 dokunuşta bitiyor; tahmini günler TDEE hesabına girmiyor. Commit at.
```

## Prompt 4 — Türk mutfağı sayaçları

```
Görev: KOORDINASYON §10.3'ü uygula.
- Bugün'de kompakt "Çay · Ekmek · Sebze-meyve" satırı: çay (bardak + şeker adedi; şekerler toplam kaloriye ve "eklenen şeker" toplamına eklenir), ekmek dilimi (tür seçimi son seçimi hatırlar), sebze-meyve 5 kutucuk (öğün kayıtlarından otomatik dolar + elle).
- Sodyum hedefini 2.000 mg (TÜBER: 5 g tuz) yap; tansiyon işaretliyse 1.500. Tuzlu ürünlerde "tuzlu" rozeti.
- Haftalık mini grafik: çaydan gelen şeker (g/kcal), ekmek dilimi ortalaması.
- Rehberli programın 2. haftasına "Çay şekerini yarıya indir" görevi.
Kabul: Sayaç dokunuşları gün toplamına doğru yansıyor; mevcut testler geçiyor; yeni hesaplar için test var. Commit at.
```

## Prompt 5 — Tarif hesaplayıcı

```
Görev: KOORDINASYON §10.1'i uygula.
- "Tarif oluştur" sihirbazı: malzeme ekle (veritabanından + gram/ev ölçüsü/el ölçüsü), "Kaç yemek kaşığı yağ koydun?" ve "Salça / tereyağı?" adımları zorunlu sorulur; sonra porsiyon sayısı VEYA pişmiş toplam ağırlık. Sonuç porsiyon ve 100 g değeri; kendi yemeği olarak kaydedilir, düzenlenebilir, öğüne tek dokunuşla eklenir.
- Çiğ/pişmiş seçimi: pirinç, bulgur, makarna, kuru baklagil (pişince ~2,5–3 kat), et (~%25–30 fire) için uyarı ve doğru veri satırına yönlendirme.
- Veri: s.tarifler[] (malzeme listesi saklanır; malzeme değeri değişirse tarif yeniden hesaplanır).
Kabul: Örnek: 500 g kuru fasulye + 2 yk zeytinyağı + 1 yk salça + 1 soğan, 6 porsiyon → porsiyon değeri elle hesapla tutarlı (test). Commit at.
```

## Prompt 6 — Ev kuvvet ve yürüyüş programı

```
Görev: KOORDINASYON §12.1–12.2.
- js/antrenman.js: 120 kg yeni başlayana uygun, ekipmansız 8 haftalık program (haftada 2–3 gün, ~20 dk): duvar şınavı→tezgâh şınavı, sandalyeye otur-kalk, kalça köprüsü, su şişesi/çanta ile tek kol çekiş, duvarda plank, basamak çıkma, yüzüstü süperman. Her hafta tekrar/zorluk artar.
- Her hareket: basit SVG çizim, 3 maddelik teknik, "dizinde/belinde ağrı varsa" alternatifi, geri sayım zamanlayıcı, set/tekrar kaydı.
- Yürüyüş: ilk 7 günün ortalama adımı taban; her hafta +1.000 (en fazla 10.000); "yemek sonrası 10 dk" görevi.
- Rehberli programın 3. haftasında başlar; tamamlanan antrenmanlar görev/rozet sistemine bağlanır (kalori hedefini artırmaz).
Kabul: Telefonda tek elle antrenman yapılabiliyor (büyük düğmeler, ekran kapanmıyor: Wake Lock API varsa); ilerleme haftalara göre doğru açılıyor. Commit at.
```

## Prompt 7 — Sağlık değerleri ve tartı dışı ilerleme

```
Görev: KOORDINASYON §11.2–11.4.
- Vücut sekmesine "Sağlık" bölümü: tansiyon (büyük/küçük/nabız; 2 ölçümde ≥140/90 ise "doktora görün" kartı), dinlenme nabzı, uyku (yatış-kalkış + 1–5 kalite; 3 gün <6 saat ise öneri), kan tahlili (açlık şekeri, HbA1c, LDL, HDL, trigliserit, ALT; birimleri ve referans aralıklarıyla). Her biri için küçük trend grafiği.
- Aylık "Form testi": 30 sn otur-kalk sayısı, 1 km yürüyüş süresi, nefes nefese kalmadan kat sayısı, pantolon bedeni/kemer deliği + not. İlerleme'de "Kilo dışı ilerleme" kartı ilk teste göre farkı gösterir.
- Kas koruma: Navy yüzdesi varsa yağ kütlesi ve yağsız kütle trendi; yağsız kütle 4 haftada toplam kaybın %35'inden fazlası ise uyarı (protein + kuvvet).
- Kurulumda ve 1. hafta görevlerinde "Başlangıç check-up tahlili" öneri kartı.
Kabul: Tüm yeni veriler yedeğe dahil ve geri yükleniyor; referans aralıklar test edildi. Commit at.
```

## Prompt 8 — İlerleme fotoğrafı

```
Görev: KOORDINASYON §11.1.
- js/foto.js: IndexedDB deposu (localStorage değil). Ön/yan/arka, iki haftada bir (ölçü günü sihirbazına adım olarak eklenir).
- Kamera: getUserMedia, önceki aynı açılı fotoğraf yarı saydam hayalet olarak üstte (opaklık kaydırıcısı), 10 sn zamanlayıcı, ön/arka kamera seçimi. Kaydederken ~1280 px'e küçült, JPEG 0,8.
- Karşılaştır: iki tarih seç, yan yana + sürgülü kaydırıcı; isteğe bağlı yüz bulanıklaştırma (üst %18'i bulanıklaştır yeterli).
- Yedek: "Fotoğrafları yedeğe dahil et" seçeneği (boyut tahmini gösterilerek).
Kabul: 20 fotoğrafla uygulama açılışı yavaşlamıyor; fotoğraflar ağa hiçbir zaman gönderilmiyor. Commit at.
```

## Prompt 9 — Takas, tarif kütüphanesi, haftalık menü, alışveriş listesi

```
Görev: KOORDINASYON §10.2 ve §10.4.
- Takas: content.js'te takas tablosu; yüksek kalorili kayıt sonrası tek satır öneri + haftalık "takaslarla kazanılan kcal".
- js/tarifler.js: 40–60 hafif Türk tarifi (malzeme, adım, süre, porsiyon, kcal/protein/lif; etiketler: hızlı, yüksek protein, tek tencere, işe götürülebilir, misafir). Değerler tarif hesaplayıcıyla (Prompt 5) üretilmiş olsun.
- Haftalık plan: 7 gün × öğün; "Otomatik doldur" hedef kaloriye ±%5 uyan kombinasyon seçer; değiştirilebilir; plan günü gelince öğün tek dokunuşla kaydedilir.
- Alışveriş listesi: plandan otomatik, reyonlara göre (manav, kasap/tavukçu, şarküteri, süt ürünleri, bakliyat-kuru gıda, diğer), miktarlar toplanır, işaretlenir, navigator.share ile metin olarak paylaşılır.
- Pazar "hazırlık" görevi rutin görevlere eklenir.
Kabul: Otomatik plan 7 günün hepsinde hedefe ±%5 uyuyor (test); alışveriş listesi miktarları doğru topluyor. Commit at.
```

## Prompt 10 — Koçluk katmanı

```
Görev: KOORDINASYON §13 (ilk dört madde).
- "Neden yedim?" (ara öğün kaydında isteğe bağlı tek dokunuş: açlık/stres/sıkılma/sosyal/alışkanlık) + açlık ölçeği 1–10. Haftalık değerlendirmede içgörü cümlesi (en sık tetikleyici, saat dilimi, kcal).
- Eğer–o zaman planları: kullanıcı yazar, gün/saat ya da tetikleyiciye bağlar; ilgili anda Bugün'de kart (APK'da bildirim).
- Gerçekçi beklenti: İlerleme'de hedef tarihi tek tarih değil aralık (son 4 haftanın hız aralığından); ilk 2 hafta "çoğu su" açıklaması.
- Plato yardımcısı: trend 14 gün düzse kontrol listesi kartı (kayıt doğruluğu, yağ/sos, hafta sonu, adım, uyku) + "tahmini harcamayı yeniden hesapla".
Kabul: İçgörüler en az 7 günlük veriyle görünüyor, öncesinde gizli. Commit at.
```

## Prompt 11 — Ramazan, bakım, diyet molası

```
Görev: KOORDINASYON §13 (son üç madde).
- Ramazan modu (Daha > Modlar, tarih aralığı seçilir; Şubat 2027'ye hazır olmalı): öğünler Sahur/İftar/Ara; su hedefi iftar–sahur arasına bölünür ve saat bazlı su önerileri buna göre çalışır; bildirimler kayar; oruç zamanlayıcısı gizlenir; tartı önerisi sahurdan önce değil iftardan önce.
- Bakım modu: trend hedefe ulaşınca kutlama + 2–4 haftada kaloriyi kademeli olarak harcamaya çıkar; sonra haftalık tartı/aylık ölçü rutini; trend +2 kg olursa erken uyarı ve kayıp moduna dönme önerisi.
- Diyet molası: 12 haftada bir isteğe bağlı 1–2 haftalık bakım kalorisi önerisi.
Kabul: Mod geçişleri geçmiş verileri değiştirmiyor; hedef kalori geçişi testli. Commit at.
```

## Prompt 12 — Rapor, dışa aktarma, erişilebilirlik

```
Görev: KOORDINASYON §14 + erişilebilirlik.
- Doktor/diyetisyen raporu: son 1/3 ay seçimi; kilo trendi, ölçüler, tansiyon, kan değerleri, ortalama kalori/protein/lif/sodyum, kayıt uyumu; @media print ile A4; "PDF olarak kaydet" yönlendirmesi; APK'da paylaş.
- CSV: tartı, ölçü, günlük toplamlar, sağlık değerleri (UTF-8 BOM, noktalı virgül — Türkçe Excel için).
- Açık tema + "Sistem" seçeneği; prefers-reduced-motion'da animasyonları kapat; yazı boyutu %200'de düzen bozulmuyor; tüm dokunma hedefleri ≥ 44 px; ekran okuyucu etiketleri eksiksiz.
Kabul: Lighthouse erişilebilirlik ≥ 95 (telefon görünümü), rapor tek sayfa düzgün basılıyor. Commit at.
```

## Prompt 13 — Kalite turu ve 1.1 sürümü

```
Görev: Yayın öncesi kalite turu.
- Testler: calc/hesap, ayrıştırıcı, tarif, plan, mod geçişleri; `node --test` hepsi yeşil. Playwright ile duman testi (kurulum → yemek ekle → tartı → ölçü → yedek al/yükle) tools/ altında.
- Veri göçü: SURUM_VERI artır, eski 1.0 yedeğini yükleyip her ekranın açıldığını doğrula.
- Performans: ilk açılış < 1,5 sn (orta seviye Android), foods.js ve tarifler.js gerekirse tembel yükleme.
- README'yi güncelle (yeni özellikler, APK yolu önerilen, ekran görüntüleri).
- sw SURUM ve versionName 1.1.0; git tag v1.1.0 → APK Releases'a düşsün.
Kabul: Tüm testler yeşil, eski yedek sorunsuz açılıyor, v1.1.0 APK eskisinin üstüne kuruluyor. Commit + tag.
```

---

## Deniz'in yapacakları (uygulamadan bağımsız)

- **Mezura** (terzi mezurası) ve **dijital banyo tartısı** al; mümkünse ilk hafta bir **check-up kan tahlili** yaptır (karşılaştırma için başlangıç).
- Kurulum yolunu seç: **APK önerilir** (bildirim + Health Connect). Prompt 1 bitene kadar test amaçlı kullan; asıl kayda Prompt 1'den sonraki APK ile başla.
- İlk hafta hiçbir şeyi değiştirmeden sadece yaz (program bunu zaten söyleyecek).


---

# Faz 10–12 — Yayın ve gerçek cihaz (30 Kasım, koordinatör doğrulamasından sonra)

## Koordinatör doğrulaması (v1.1.0, c568c62)

- `node --test`: hesap 37/37, ayrıştırıcı 54/54 yeşil.
- Pixel 7 görünümünde sıfırdan kurulum → Bugün → tek satır kayıt → Vücut → İlerleme → Daha: **konsol hatası yok.** Öğrenme haftası çelişkisi giderilmiş, öğün payları (530/636/636/318) doğru, (?) açıklamaları ve tanıtım turu var.
- Lighthouse (mobil, yavaş 4G simülasyonu): **Erişilebilirlik 100, En iyi uygulamalar 100, Performans 74.** Performansı düşüren: ~50 ES modülünün zincirleme yüklenmesi ve sıkıştırmasız 656 KiB. GitHub Pages gzip yapar ve servis çalışanı ikinci açılışı önbellekten verir; yine de ilk ziyaret iyileştirilebilir.
- Bulunan sorunlar:
  1. **Tuz:** Hazır menülerde günlük sodyum 3,4–5,9 g; hedef 2,0 g. Uygulama kendi önerisiyle kendi hedefini 2–3 kat aşıyor. Tariflerde tuz hiç hesaba katılmamış (sodyum olduğundan düşük görünüyor).
  2. **Ayrıştırıcı:** "2 çay 1 şekerli" → 2 çay + 1 şeker çıkıyor; Türkçede anlamı "her biri 1 şekerli" (2 şeker). "2 çay 1'er şeker", "2 şekerli çay" gibi kalıplar da kontrol edilmeli.
  3. **İlk yükleme:** modül zinciri.

## Prompt 14 — Tuz, ayrıştırıcı ve ilk yükleme düzeltmeleri

```
Görev: Koordinatör doğrulamasında bulunan üç sorunu düzelt (docs/YOL_HARITASI.md "Faz 10–12").

1. Tuz:
   - Tarif hesaplayıcı ve tarifler.js: her tarife gerçekçi tuz miktarı ekle (malzeme olarak "Tuz", ör. 4 porsiyonluk yemekte 1 tatlı kaşığı ≈ 5 g); hesaplayıcıda "Tuz koydun mu? (çay kaşığı)" adımı. Değerleri yeniden üret.
   - Hazır menüler ve haftalık otomatik plan: sodyumu da kısıt yap; gün toplamı hedefin (2.000 mg; tansiyonda 1.500) en fazla %125'i. Sığmıyorsa düşük tuzlu takas seç (light peynir, az zeytin, turşu yerine salata, ayran yerine yoğurt+su). Test: 16 hazır gün + 500 otomatik günün hepsi kısıtta.
   - Bugün'de sodyum hedefin %100'ünü geçince yargısız tek satır not + en tuzlu 2 kalemi göster.
2. Ayrıştırıcı: "2 çay 1 şekerli" = 2 çay + 2 şeker (şekerli niteleyicisi önceki adet kadar çoğalır); "2 çay 1'er şeker", "2 şekerli çay", "şekersiz çay", "1 bardak çay yarım şeker" kalıpları; testlere ekle.
3. İlk yükleme: index.html'e kritik modüller için <link rel="modulepreload">; tarifler, menüler, antrenman, foto, rapor, saglik ekranlarını dinamik import ile ilgili ekran açılınca yükle. Hedef: Lighthouse mobil performans ≥ 90 (koordinatör ölçecek).
Kabul: tüm testler yeşil (yeni testlerle), duman testi geçiyor, sw SURUM 1.1.1. Commit, özet yaz ve dur.
```

## Prompt 15 — GitHub'a yayınla

```
Görev: Projeyi GitHub'a yayınla ve APK'yı imzalı üret. Her adımda ne yaptığını Türkçe ve kısa anlat; kullanıcının yapması gereken bir şey varsa (giriş yapmak, onay vermek) dur ve adım adım tarif et.

1. `gh --version` ve `gh auth status` kontrol et. gh yoksa ya da giriş yapılmamışsa kullanıcıya kurulum/giriş adımlarını (winget install GitHub.cli; gh auth login → GitHub.com → HTTPS → tarayıcıyla giriş) yaz ve bekle.
2. Depo: kullanıcıya herkese açık mı özel mi istediğini sor (öneri: özel; GitHub Pages özel depoda ücretsiz planda çalışmaz → Pages isteniyorsa herkese açık). gh repo create denge --source . --push ile oluştur.
3. İmza anahtarı: tools/anahtar-olustur.ps1 ile keystore üret. Keystore ve şifreleri ASLA depoya koyma. Kullanıcıya iki yere yedeklemesini söyle (ör. OneDrive'da şifreli bir klasör + USB); kaybolursa uygulama bir daha güncellenemez. gh secret set ile ANDROID_KEYSTORE_B64, ANDROID_KEYSTORE_PASS, ANDROID_KEY_ALIAS, ANDROID_KEY_PASS ekle.
4. Pages (depo herkese açıksa): gh api ile Pages kaynağını "GitHub Actions" yap; pages.yml'i tetikle; yayın adresini yaz.
5. APK: v1.1.1 etiketini gönder; android.yml'in yeşil bittiğini `gh run watch` ile izle; Releases'taki APK bağlantısını yaz. Hata olursa düzelt, tekrar dene.
6. README'deki depo adı/kullanıcı adı yer tutucularını gerçek değerlerle değiştir; js/surum.js'teki güncelleme denetimi deposunu doğrula.
Kabul: Actions'ta testler ve APK derlemesi yeşil, Releases'ta denge-1.1.1.apk var, (açıksa) Pages adresi açılıyor. Özet yaz ve dur.
```

## Prompt 16 — Gerçek telefon testi düzeltmeleri

Deniz `docs/TELEFON_TESTI.md` listesini telefonda doldurduktan sonra:

```
docs/TELEFON_TESTI.md doldurulmuş hâliyle güncellendi. "Sorun" işaretli her maddeyi önem sırasına göre düzelt; her biri için kök nedeni bir cümleyle yaz. Telefona özgü olup bilgisayarda yeniden üretemediklerin için uygulamaya Daha > Hakkında altında gizli bir "Tanılama" ekranı ekle (platform, Capacitor eklenti durumları, izinler, depolama kalıcılığı, son 50 hata) ve kullanıcıdan oradan ekran görüntüsü iste. v1.1.2 etiketi, commit, özet yaz ve dur.
```


## Prompt T — Tasarım ve deneyim turu (ekran ekran)

Koordinatörün v1.1.0 ekran görüntülerinden bulduğu örnekler (başlangıç noktası, tam liste değil):
- **Vücut:** tanıtım turu balonu mankenin altındaki açıklama metni ve "Ölçü günü başlat" düğmesiyle üst üste biniyor; balonun metni ve Geç/İleri düğmeleri arkadaki yazıyla karışıp okunmuyor.
- **İlerleme:** tek tartıyla grafik neredeyse boş (130–90 ekseninde tek nokta, "3 ay" seçiliyken 1 haftalık eksen); boş durum anlatımı zayıf.
- **Bugün:** görev kartında dört metin katmanı üst üste (hafta başlığı + açıklama + gün başlığı + açıklama); ilk bakışta "ne yapmalıyım" kayboluyor.

```
Görev: Uygulamayı ekran ekran gezip her ekranı premium görünüm ve akıcılığa çıkar, her ekran için rapor yaz. Yeni özellik ekleme; mevcut olanı kusursuz hâle getir. Hesaplara ve veri modeline dokunma.

HAZIRLIK
1. tools/demo-veri.mjs: 45 günlük gerçekçi veri üret (Deniz: 120 → ~114 kg trend, günlük öğünler, su, adım, 3 ölçü günü, 2 fotoğraf yer tutucusu, birkaç antrenman, tansiyon, rozetler). Daha > Hakkında'da gizli "Demo veriyle doldur / temizle" (yalnızca ?demo=1 ile görünür). Her ekranı hem BOŞ (ilk gün) hem DOLU (45. gün) durumda incele.
2. Tasarım dili (css/app.css başına, tek yerde): boşluk ölçeği 4-8-12-16-24-32; yazı ölçeği (12/14/16/20/24/32, sayılarda font-variant-numeric: tabular-nums); köşe yarıçapları 3 kademe; gölge/derinlik 3 kademe; ikon boyutu ve çizgi kalınlığı tek standart; geçiş süreleri 150/220/320 ms ve tek easing. Bütün ekranlar sadece bu belirteçleri kullansın; sabit sayıları temizle.

PREMIUM ÖLÇÜTLERİ (her ekranda uygula)
- Hiyerarşi: her ekranda göz önce tek bir şeye gitsin (ana sayı/ana eylem). Kartta en fazla 2 metin katmanı; uzun açıklamalar "Devamı" ile açılır.
- Hizalama ve ritim: kenar boşlukları, kart iç boşlukları, başlık-içerik aralığı her yerde aynı; ızgaraya oturmayan öğe kalmasın.
- Derinlik: kartlarda çok hafif üstten ışık gradyanı + ince kenar; alt sayfa ve alt menüde arka plan bulanıklığı (backdrop-filter, desteklenmiyorsa düz renk).
- Hareket: dokunmada %97 küçülme + titreşim (destekleniyorsa), kalori halkası ve ilerleme çubukları açılışta dolarak gelsin, büyük sayılar sayarak artsın, sayfa geçişlerinde kısa kayma/solma, alt sayfalar yayla açılsın. prefers-reduced-motion'da hepsi kapanır.
- Boş durumlar: her boş liste/grafik için marka motifli (mezura/manken) küçük SVG + tek cümle + tek eylem düğmesi. Tek tartıda grafik boş kalmasın: "2–3 tartıdan sonra trend çizgin oluşur" ve nokta ortalanmış dar eksen.
- Yükleme: modül/veri gelirken iskelet (shimmer) kartlar; ekran zıplaması (layout shift) sıfır.
- Dokunma: tüm hedefler ≥ 44 px, basılı/odak/devre dışı durumları görünür; su bardakları gibi küçük dizilerde aralık ≥ 8 px.
- Android: geri tuşu açık alt sayfayı/turu/modalı kapatır, ana ekranda ikinci basışta çıkar (Capacitor App backButton). Klavye açılınca giriş alanı ve "Kaydet" görünür kalır.
- Metin: sade, sıcak, kısa Türkçe; aynı şeye her yerde aynı ad; sayı/tarih biçimleri tutarlı (2.020 kcal, 3,1 L, 30 Kas).
- Açık ve koyu tema eşit kalitede; kontrast ≥ 4,5.
- Akıcılık: kaydırmada 60 fps (uzun listelerde content-visibility: auto), yeniden çizimde kaydırma konumu korunur, gereksiz tam ekran yeniden çizim yok.

BİLİNEN SORUNLAR (koordinatörün bulduğu, önce bunlar)
- Vücut: tanıtım turu balonu açıklama metni ve "Ölçü günü başlat" düğmesiyle üst üste biniyor; balon okunmuyor. Tur balonu her zaman opak, en üst katmanda, hedefin boş tarafında konumlansın; ekrandan taşarsa kaydırıp hedefi görünür yapsın.
- İlerleme: tek tartıda boş grafik ve 3 ay seçiliyken 1 haftalık eksen.
- Bugün: görev kartında 4 metin katmanı; hafta tanıtımı yalnızca haftanın 1. günü tam görünsün, sonra tek satıra insin.

EKRAN SIRASI
Kurulum (6 adım) → Bugün → Öğünler → Yemek ekle (arama, tek satır, porsiyon, barkod) → Tarif oluştur → Tarifler/haftalık menü/alışveriş → Vücut (manken, ölçü günü, fotoğraf) → Sağlık → İlerleme → Antrenman → Koç/haftalık özet → Daha ve tüm alt sayfaları → Rapor → Tanıtım turları ve (?) açıklamaları.

HER EKRAN İÇİN İŞ AKIŞI VE RAPOR
1. Önce/sonra ekran görüntüsü al: telefon 390×844 ve tablet 1280×800, koyu ve açık, boş ve dolu → docs/tasarim/<ekran>-once-*.png ve -sonra-*.png (bağımlılıksız duman testi betiğini genişlet).
2. docs/TASARIM_RAPORU.md'ye o ekran için bölüm yaz:
   - Bulunan sorunlar (önem: Kritik / Orta / Cila) — her biri bir cümle
   - Yapılan değişiklikler
   - Önce/sonra görüntü bağlantıları
   - Kalan/ertelenen şeyler ve nedeni
3. Ekran bitince commit at: "Tasarım: <ekran>".

BİTİRİŞ
- Testler yeşil, duman testi geçiyor, sw SURUM artırıldı.
- TASARIM_RAPORU.md başına özet tablo: ekran | kritik | orta | cila | durum.
- Son mesajında koordinatöre iletilmek üzere kısa özet yaz: kaç sorun bulundu/düzeltildi, en büyük 5 iyileştirme, kalanlar. Sonra dur.
```


## Prompt T2 — Tasarım turu 2 (kalanlar ve koordinatör kararları)

Koordinatör v1.2.0 "sonra" görüntülerini inceledi. Genel kalite yüksek; kalan premium açıkları ve ertelenen kararlar:

```
Görev: Tasarım turunun kalanlarını bitir. Yeni özellik ekleme, hesaplara ve veri modeline dokunma. Aynı yöntem: önce/sonra görüntüsü, docs/TASARIM_RAPORU.md'ye "Tur 2" bölümü, ekran başına commit.

0. Görüntüler: tools/tasarim-cekim.mjs artık deviceScaleFactor 2 ile çeksin (1x görüntülerde ince ayrıntı değerlendirilemiyor).

KOORDİNATÖR KARARLARI
1. Form hizası (Kurulum ve tüm formlar): tek kural — değer solda, birim sağda, aynı yükseklik ve yazı boyutu. Büyük, ortalı "kahraman sayı" yalnızca tek değer girilen alt sayfalarda (Tartı gir, tek bölge ölçüsü) ve sayaçlarda (antrenman tekrarı) kullanılır. Kurulumdaki boy/kilo alanları da bu kurala uysun.
2. Tablet Bugün (≥ 1024 px): iki sütun. Sol: Bugünün görevi + Öğünler. Sağ: Kalori + çay/ekmek/sebze sayacı + Su + Kilo. Görev kartı sütunu doldursun, sağda boşluk kalmasın. 1280 px ve 1180 px'te kontrol et.
3. (Prompt V yaptıysa atla) Manken etiketleri: ölçü değerleri mankenin üstünden kaldırılıp iki yana hizalı "çıkış çizgili" etiketlere taşınsın (sol sütun: kol, ön kol, bilek, uyluk, baldır; sağ sütun: boyun, omuz, göğüs, bel, karın, kalça). Etiket yazısı ≥ 12 px (ekran pikseli), etiketler arası en az 16 px; çakışırsa dikeyde kaydır. Etikete dokunmak o bölgenin kartını açsın.
4. (Prompt V yaptıysa atla) "Başlangıç: açık" düğmesi anlaşılmıyor → "İlk ölçümle karşılaştır" anahtarı; açıkken ilk ölçünün kesikli silueti ve her etiketin yanında fark (ör. "−4,5 cm", küçülme yeşil).
5. Ev antrenmanı çizimleri: çöp adam çizimleri premium değil. 7 hareketin her biri için mankenle aynı çizgi dilinde dolgulu siluet, iki poz (başlangıç/bitiş) ve aralarında 1,2 sn'lik yumuşak geçiş (reduced-motion'da sabit iki kare yan yana). Çalışan kas bölgesi mercan vurgulu. Sandalye/duvar/basamak gibi nesneler tek renk ince çizgi.
6. Haftalık menü boş durumu: plan yokken 7 günlük ızgaranın soluk önizlemesi + "Bu haftayı otomatik doldur" + ızgaranın altında bir örnek gün kartı; boş ekran hissi kalmasın.
7. Besin renk noktaları (yeşil/sarı/turuncu): ilk görüldüğü listede tek satırlık açıklama ("Nokta rengi: kalori yoğunluğu — yeşil hafif, turuncu yoğun") ve (?) ile ayrıntı; bir kez kapatılınca bir daha çıkmasın.
8. Demo veri: günlük sodyum hedefin ~%90–120'si aralığında, kalori hedef ±%10; README ve rapor görüntüleri uygulamanın kendi önerileriyle tutarlı olsun.

İNCELENMEYEN EKRANLAR (aynı premium ölçütleriyle görüntüle ve düzelt)
- Tarif sihirbazı adım 2–4 (malzeme, yağ/tuz, porsiyon) — demo tarifle doldurup çek.
- Daha alt sayfaları: Profil ve hedefler, Hesaplamalar, Hatırlatmalar, Health Connect, Görünüm, Su ayarları, Aralıklı oruç, Modlar, Yedek.
- Sağlık alt sayfaları: Nabız, Uyku, Tahlil, Form testi.
- Yemek ekle: porsiyon ve tek satır alt sayfaları (açık tema dahil).

SON
- docs/TELEFON_TESTI.md'ye ekle: "Geri tuşu: açık alt sayfa/tur/modal kapanıyor; Bugün'de ikinci basışta çıkıyor", "Klavye açılınca alan ve Kaydet görünür".
- Testler yeşil, duman testi geçiyor, sw SURUM ve versionName 1.2.1.
- Raporun özet tablosunu güncelle; koordinatör için kısa özet yaz ve dur.
```


## Prompt V — Vücut ekranı: gerçekçi 3D manken ve "nasıl ölçülür"

**Neden:** Deniz'in değerlendirmesi: mevcut düz SVG manken, Contura, 3D Measure Me, MeThreeSixty, Bodygram gibi uygulamaların gölgeli, gerçekçi 3D vücut modellerinin yanında amatör görünüyor. Ölçünün nasıl alınacağı da yazıyla anlatılıyor; görsel değil.

**Koordinatörün doğruladığı kaynaklar (30 Kasım):**
- MakeHuman varlıkları **CC0 1.0** (depo kökündeki LICENSE.md, "C. The license for the bundled assets"; 2020'den beri). Ticari kullanım dahil serbest; yine de docs/LISANSLAR.md'de kaynak belirt.
- Temel gövde: `https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/3dobjs/base.obj` (19.158 köşe; yalnızca `g body` grubu kullanılacak, `helper-*` ve `joint-*` grupları atılacak).
- Hedefler (`.target` dosyası: `köşe_no dx dy dz` satırları, base.obj ile aynı sıra):
  - Cinsiyet+yaş: `https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/targets/macrodetails/caucasian-male-young.target`, `caucasian-female-young.target` (ayrıca african-/asian- sürümleri var; nötr görünüm için üçünü eşit karıştır).
  - Kilo/kas: `https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/targets/macrodetails/universal-{male|female}-young-{min|average|max}muscle-{min|average|max}weight.target` (averagemuscle-averageweight boş; taban o).
  - Boy: `https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/targets/macrodetails/height/{male|female}-young-averagemuscle-averageweight-{min|max}height.target`
  - Oran: `https://raw.githubusercontent.com/makehumancommunity/makehuman/master/makehuman/data/targets/macrodetails/proportions/{male|female}-young-averagemuscle-averageweight-idealproportions.target`
- Blender'ı Python'dan kullanmak için `pip install bpy` (5.x, Python 3.13 tekerleği var) ya da Blender kurulumu + `blender -b -P betik.py`. Bunlar yalnızca **derleme aracı** (tools/manken/); uygulamaya çalışma anında hiçbir 3D kütüphane girmez, çıktı görsel + JSON'dur.

```
Görev: Vücut ekranının mankenini ve "nasıl ölçülür" anlatımını premium uygulamalar seviyesine çıkar. Ayrıntı ve kaynak adresleri docs/YOL_HARITASI.md "Prompt V" bölümünde.

A) Varlık üretim hattı — tools/manken/ (derleme aracı, uygulamaya girmez)
1. MakeHuman CC0 base.obj ve hedefleri indir (adresler bölümde). Yalnızca "body" grubunu al. Hedefleri MakeHuman makro mantığıyla uygula (cinsiyet 1,0; yaş genç; kas ortalama; kilo değişken; etnik karışım eşit).
2. Varyantlar: erkek ve kadın × 8 kilo seviyesi (yaklaşık BKİ 20, 23, 26, 29, 32, 35, 38, 42'yi temsil eden). Her varyant için:
   - Ön görünüm ve 3/4 görünüm render: Blender Cycles (CPU, 64–128 örnek + gürültü giderme), ortografik kamera, şeffaf zemin, yumuşak 3 noktalı stüdyo ışığı, mat "kil" malzeme (koyu temada lacivert-gri, açık temada sıcak gri; iki ayrı set ya da tek nötr ton + CSS ile renklendirilebilir maske). Çıktı: WebP, telefon için 2x (ör. 720×1440), tablet için daha büyük sürüm gerekmiyorsa aynı.
   - Ölçü verisi (JSON): boyun, omuz, göğüs, bel (en dar), karın (göbek), kalça (en geniş), uyluk, baldır, pazu, ön kol, bilek için gövde kesitinden çevre (dışbükey zarf çevresi = mezura), kesitin görsel üzerindeki y konumu ve sol/sağ kenar x'leri (ön ve 3/4 görünüm için ayrı). Bölge yüksekliklerini anatomik işaretlerden bul (âdem elması altı, meme ucu hizası, son kaburga–kalça kemiği arası en dar yer, göbek deliği, kalçanın en geniş yeri vb.).
   - Doğrulama: üretilen çevreleri gerçek dünya aralıklarıyla karşılaştır (ör. erkek BKİ 34'te bel ~115–125 cm); tabloyu docs/tasarim/vucut3d/dogrulama.md'ye yaz.
3. "Nasıl ölçülür" yakın çekimleri: boyun, göğüs, bel, karın, kalça, pazu, uyluk, baldır (en az ilk 4'ü zorunlu) için ortalama erkek ve kadın varyantında 3/4 açıdan render. Kesit zarfından gerçek 3D mezura şeridi üret (genişlik ~1,5 cm, mercan #FF7A59, üzerinde ölçü çizgileri dokusu, uçta metal kanca, gövdeye 1 mm mesafe). Anatomik işaret noktasını küçük beyaz nokta + etiketle göster (âdem elması, son kaburga, kalça kemiği çıkıntısı, göbek deliği...). Her biri için bir de "yanlış" render: şerit eğik / çok aşağıda / karın içe çekilmiş (bel için).
4. Toplam görsel boyutu ≤ 3 MB; yalnızca Vücut ekranı açılınca tembel yüklensin, sw.js önbelleğine eklensin.

B) Uygulama
1. Vücut ekranı: SVG manken yerine katmanlı görünüm — render görseli + üstte SVG halkalar (önde kalan yarım daire düz mercan, arkada kalan yarısı soluk kesikli; seçili bölge parlak ve kalın) + iki yanda hizalı çıkış çizgili etiketler (≥ 12 px, çakışmasız; etikete veya halkaya dokununca bölge kartı açılır).
2. Varyant seçimi: kullanıcının cinsiyeti ve en güncel ölçüleri (yoksa BKİ) ile en yakın iki varyant arasında geçiş (çapraz solma). Kilo verdikçe manken incelir.
3. "İlk ölçümle karşılaştır" anahtarı: ilk ölçüdeki varyantın siluetini arkada soluk göster; etiketlerde fark (−4,5 cm yeşil).
4. Bölge kartı (nasıl ölçülür): üstte yakın çekim render (doğru), altında küçük "yanlış" karşılaştırması (✓ / ✗), 3 adım, "sık yapılan hata" satırı, "Bu ölçü neden önemli" tek cümle. Ölçü girişi: "İki kez ölç" — iki alan, ortalama otomatik; fark 1 cm'den büyükse "üçüncü kez ölç" önerisi.
5. Ölçü günü sihirbazı aynı kartları sırayla kullansın (4 temel bölge varsayılan, ileri seviye isteğe bağlı).
6. Açık ve koyu temada, telefon ve tablette, boş ve dolu durumda kontrol; erişilebilirlik etiketleri; hareket azaltmada geçişler kapalı.

C) Teslim
- docs/LISANSLAR.md: MakeHuman CC0 kaynağı ve kullanılan dosyalar.
- docs/tasarim/vucut3d/ altına: tüm varyantların yan yana karşılaştırma görseli, her bölge kartının önce/sonra görüntüsü (2x), dogrulama.md.
- Testler yeşil (varyant seçimi ve ölçü verisi için yeni testler), duman testi geçiyor, sw SURUM artır, commit.
- Koordinatör için özet yaz ve dur. Koordinatör görselleri tek tek inceleyecek; premium seviyede değilse ikinci tura dönülecek.
```


### Prompt V-ek — Etkileşimli, kilo verdikçe incelen manken (Prompt V'ye ek, işi bölmeden)

```
Prompt V'ye ek istek (şu anki adımını bitir, sonra bunu da plana kat; baştan başlama):

1. Daha akıcı incelme: kilo seviyelerini 8 yerine 16 yap (yaklaşık BKİ 20–42 arası eşit adım). Uygulama, kullanıcının o anki ölçüleri/kilosu için en yakın iki varyant arasında oranlı karışım göstersin; böylece 1–2 kg'lık değişim bile mankende görünsün.
2. Yeni ölçü ya da tartı kaydedilince animasyon: manken eski hâlinden yeni hâline ~1,2 sn'de yumuşakça incelsin (çapraz geçiş), halkalar yeni ölçüye daralsın, değişen bölgelerin yanında "−2,1 cm" gibi yeşil etiket belirip kaybolsun, kısa titreşim. Kilo arttıysa nötr renk, yargısız.
3. Döndürme: mankeni parmakla sağa sola sürükleyince dönsün. Her varyant için 12 açı (30°'de bir) render et (yalnızca gövde; mezura halkaları her açı için JSON'dan SVG ile çizilir). Sadece o an gereken 2 varyantın açıları yüklensin; toplam ilk yük ≤ 800 KB. Dokunmatikte eylemsizlikle dönme, bırakınca en yakın açıya otursun. "Hareketi azalt" açıksa döndürme yerine ön/yan/arka düğmeleri.
4. Zaman çizelgesi: mankenin altında kaydırıcı — ilk ölçüden bugüne tarihleri gezdikçe manken o tarihteki hâline dönüşsün; uçta "Hedefteki sen" (hedef kiloya karşılık gelen varyant, soluk ve "tahmini" etiketli).
5. İlk ölçümle karşılaştır açıkken: önceki hâl arkada kesikli siluet, fark bölgeleri mercan/yeşil vurgulu.
6. Performans: animasyonlar yalnızca transform/opacity ile; düşük güçlü telefonda 60 fps hedefi; görseller decode() ile önceden çözülsün.
Kabul: demo veride 45 günü kaydırınca manken görünür biçimde incelir; yeni tartı girince animasyon oynar; döndürme takılmadan çalışır. Raporu docs/tasarim/vucut3d/ altına kısa bir ekran kaydı karesi dizisiyle (ya da GIF) ekle.
```


## Prompt İ — Seçilebilir uygulama simgesi (3 seçenek)

Deniz'in kararı: ayarlardan seçilebilen 3 simge. **Varsayılan F6** (düz mercan dalgalı şerit, siyah zemin); seçenekler **Mevcut** (yuvarlak mezura, lacivert) ve **T6** (dalgalı şerit, petrol mavisi). Kaynaklar `docs/ikon-onerileri/secilen/`: her biri için tam ikon (`f6.svg`, `mevcut.svg`, `t6.svg`) ve uyarlanabilir ikon ön planı (`*-on-plan.svg`, zeminsiz, %72 ölçekli). Uyarlanabilir ikon arka plan renkleri: F6 `#141416`, Mevcut `#101833`, T6 `#0E3540`.

```
Görev: Uygulama simgesini ayarlardan seçilebilir yap. Varsayılan F6; seçenekler Mevcut ve T6. Kaynaklar ve renkler docs/YOL_HARITASI.md "Prompt İ" bölümünde.

1. Varlıklar (tools/ikonlar.py'yi genişlet): her simge için icon-192/512, maskable-512 (çizim ortadaki %80'de, tam kare zemin), favicon-32, apple-touch-icon ve Android mipmap seti (ic_launcher, ic_launcher_round, ic_launcher_foreground + arka plan rengi). icons/f6/, icons/mevcut/, icons/t6/ klasörleri. Varsayılan dosyalar (icons/icon.svg, manifest) F6 olsun.
2. Android (APK): AndroidManifest'te ana activity'ye üç activity-alias (Denge.F6 varsayılan açık, Denge.Mevcut ve Denge.T6 kapalı), her biri kendi ikonu ve aynı ad. Küçük bir yerel Capacitor eklentisi (AppIcon: get(), set(ad)) PackageManager.setComponentEnabledSetting ile seçileni açıp diğerlerini kapatsın (DONT_KILL_APP). android_hazirla.py bunu her derlemede kursun. Bazı başlatıcılarda değişiklik birkaç saniye sürebilir ya da ana ekrandaki kısayol kaldırılabilir; uygulamada bunu kullanıcıya tek satırla söyle.
3. Web/PWA: kurulu PWA'nın ana ekran simgesi sonradan değiştirilemez; web'de seçim yalnızca uygulama içi logoyu (yan menü, açılış, Hakkında) ve favicon'u değiştirsin, altta "Ana ekran simgesi yalnızca APK sürümünde değişir" notu.
4. Ayar: Daha > Görünüm > "Uygulama simgesi": üç büyük önizleme (yuvarlak maske hâliyle), seçili olanda onay işareti; seçim store'da (profil.simge), yedekte taşınsın. Uygulama içi logo her yerde seçilen simgeyi kullansın.
5. README ve docs/ikon-onerileri/secilen/ önizlemesi: üç simgenin telefon ana ekranında nasıl göründüğü.
Kabul: Web'de seçim logoyu ve favicon'u değiştiriyor ve yenilemede korunuyor; APK derlemesinde üç alias var, varsayılan F6; testler yeşil; sw SURUM artır, commit, özet yaz ve dur. (Telefonda gerçek değişim docs/TELEFON_TESTI.md'ye madde olarak eklensin.)
```


## Prompt B — Beden asistanı (markaya göre hangi bedeni almalıyım?)

Deniz'in fikri: markaların beden tabloları sabit; uygulama ölçüleri bildiği için hangi markada hangi bedeni alması gerektiğini söylesin. Koordinatör örneği (`docs/beden/KAYNAK_TABLOLAR.md`): göğsü 125 cm olan biri H&M'de 2XL, Nike'ta XXL, LC Waikiki'de 3XL giyiyor, Zara'da hiç sığmıyor.

```
Görev: "Beden asistanı" ekle. Başlangıç verisi ve kaynaklar docs/beden/KAYNAK_TABLOLAR.md'de. Yeni npm bağımlılığı yok.

1. Veri (js/beden-tablolari.js): marka → cinsiyet → giysi türü (üst: tişört/kazak/sweat, gömlek (yaka cm), dış giyim; alt: pantolon (bel + iç boy), jean (W/L inç), takım elbise (EU numara)) → beden → ölçü aralıkları (göğüs, bel, kalça, boyun, iç bacak, boy). Her tabloda kaynak URL, kontrol tarihi, "doğrulandı / yaklaşık". KAYNAK_TABLOLAR.md'deki markalar + EN 13402 + TR genel tablo. Eklenecek listeyi markaların resmî beden rehberlerinden doldurabildiğin kadar doldur; ulaşamadıklarını "yaklaşık" bırak ya da ekleme. İnç → cm dönüşümünü koda değil veriye yaz.
2. Ölçüler: mevcut bölgeler yeterli (göğüs, bel, karın, kalça, boyun); iki isteğe bağlı ölçü ekle: "Pantolon beli" (pantolonun oturduğu yer, göbek altı) ve "İç bacak boyu" — Vücut ekranındaki "nasıl ölçülür" kart düzeniyle (Prompt V varsa onun görselleriyle).
3. Öneri motoru (js/beden.js, saf fonksiyon + test):
   - Giysi türünün birincil ölçüsüne göre (üstte göğüs, gömlekte yaka+göğüs, altta pantolon beli+kalça) aralığa düşen beden; iki aralık arasındaysa "rahat istiyorsan büyük, oturan istiyorsan küçük".
   - Kalıp tercihi: dar / normal / rahat (profilde; giysi başına değiştirilebilir) — rahatta bir üst bedene kayma eşiği.
   - Hiçbir beden sığmıyorsa açıkça "Bu markada bu ürün için bedenin yok" ve en yakın alternatif markalar.
   - Kişisel ayar: "Bu markada şu bedeni aldım → dar / tam / bol" geri bildirimi; aynı marka ve türde sonraki önerileri kaydırır (marka başına sapma, cm cinsinden).
   - Ölçüler en fazla 30 gün eskiyse güvenli; daha eskiyse "Önce ölçülerini güncelle" uyarısı (kilo veren biri için önemli).
4. Ekran (Vücut altında "Bedenim" sekmesi ya da Daha > Beden asistanı):
   - Üstte: marka arama + favori markalar; giysi türü çipleri.
   - Kart: marka logosu yerine marka adı (logo kullanma), önerilen beden büyük, altında "göğsün 125 cm → 2XL aralığı 119–131 cm" açıklaması, güven düzeyi, kaynak/tarih.
   - "Tüm markalarda bedenim" tablosu: aynı giysi türü için markalar yan yana.
   - Beden yolculuğu: favori markada bir alt bedene kaç cm kaldığı ("H&M'de XL'ye göğüs 6 cm, bel 15 cm"), alt bedene geçince kutlama + rozet; İlerleme ekranında "Beden geçmişi" çizgisi. Bu, tartı dışı zafer kartına (KOORDINASYON §11.2) bağlansın.
   - Alışverişte hızlı kullanım: Bugün/Daha'dan tek dokunuşla "Mağazadayım" görünümü — büyük yazıyla favori markalardaki bedenlerin.
   - Uyarı satırı: "Kalıp ve kumaş markaya ve ürüne göre değişir; ürün sayfasındaki tabloyu da kontrol et."
5. Kendi tablonu ekle: kullanıcı bir markanın tablosunu (beden + ölçü aralıkları) elle ekleyebilsin ya da mevcut tabloyu düzeltebilsin; yedekte taşınsın.
6. Test: KAYNAK_TABLOLAR.md'deki örnek (göğüs 125) beklenen sonuçları vermeli (Zara yok, H&M 2XL, Nike XXL, LCW 3XL); sınır değerleri, inç dönüşümü, geri bildirim sapması.
Kabul: testler yeşil, telefon/tablet ve iki temada görüntü kontrolü, sw SURUM artır, commit, özet yaz ve dur.
```


## Prompt V2 — 3D manken cilası (koordinatör incelemesi, v1.3.0)

Genel: büyük sıçrama; gerçek 3D gövde, gövdeye sarılı mezura, işaret noktaları ve doğru/yanlış kartları premium uygulamalar seviyesine yaklaştı. Kalan sorunlar:

```
Görev: 3D mankeni cilala. tools/manken/ hattında düzelt, görselleri yeniden üret, aynı yöntemle önce/sonra ve rapor (docs/tasarim/vucut3d/README.md'ye "Cila" bölümü).

1. Balon şort (kritik): BKİ ≥ 33 varyantlarında şort (helper-tights) uyluklarda balon gibi şişiyor; kullanıcının kendi bedeni (BKİ ~34) tam bu aralıkta ve görüntü itici. Ayrı giysi ağı kullanma: şortu gövde ağının kendisinde malzeme bölgesi olarak boya (yükseklik/vertex grubu ile kasık–uyluk üstü bandı, mat koyu ton, hafif kumaş pürüzü). Kadında üst bant da aynı yöntemle. Hiçbir varyantta gövdeden kopan/şişen geometri kalmasın.
2. Yüzey pürüzü: yakın çekimlerde (özellikle boyun, yüz, omuz) çokgen kenarları seçiliyor. Render öncesi Subdivision Surface (seviye 2) + yumuşak gölgelendirme; normaller yeniden hesaplansın. Tüm varyant ve açılarda uygula.
3. Işık ve malzeme: kil malzemeye çok hafif alt yüzey saçılımı (subsurface) ve ince arka/kenar ışığı (rim light) ekle; ayakların altına yumuşak temas gölgesi. Açık temada sıcak gri, koyu temada lacivert-gri tonlamayı CSS yerine ayrı render setiyle yapmayı dene; boyut bütçesi aşılırsa CSS'te kal.
4. Halka kalabalığı: göğüs-bel-karın halkaları üst üste binip karmaşık duruyor. Varsayılan görünümde yalnızca 4 temel bölge (boyun, bel, karın, kalça) halkası ve etiketi; diğerleri "Tüm ölçüler" anahtarıyla. Seçili bölge parlak ve kalın, diğerleri %35 opak. Etiket çizgileri gövdenin üstünden geçmesin (gövde dışından dolaşsın ya da kısa kalsın).
5. Yanlış örnekler daha anlaşılır olsun: bel için "karın içe çekilmiş" doğrusuyla neredeyse aynı görünüyor. Bel yanlışı: şerit önde aşağı, arkada yukarı belirgin eğik + kırmızı ok; karın içe çekilmiş örneğini 2. yanlış olarak kalsın ama yanına "nefesini tutma" ikon/etiketi. Her yanlış görselde hatanın yerini gösteren kırmızı halka ya da ok olsun.
6. Kullanıcının boyu: varyantlar 176 cm (erkek) / 162 cm (kadın). Görüntüde boy farkı önemsiz ama ölçü JSON'undaki halka konumları kullanıcının boyuna oranlanarak etiketlerde yanlış cm göstermesin (etiketler her zaman kullanıcının girdiği değer; boş bölge "Gir").
7. Kontrol: erkek ve kadın, 16 varyant, ön ve 3/4, iki tema; özellikle BKİ 30–40 aralığı yakından. Boyut bütçesi: ilk yük ≤ 800 KB korunsun.
Kabul: önce/sonra görüntüleri (2x) ve kısa özet; testler yeşil; sw SURUM artır; commit; koordinatör için özet yaz ve dur.
```


## Prompt S — Akıllı saat verileri (Huawei Watch GT 4 → Health Connect → Denge)

**Durum (koordinatör araştırması, 30 Kasım 2026):** Huawei Health resmî olarak Health Connect'e yazmıyor; Deniz'in verileri Google Health'te göründüğüne göre büyük ihtimalle Health Sync gibi bir köprü uygulaması Huawei Health → Health Connect aktarımını yapıyor (Google Health de Health Connect'ten okur). Denge APK'sı aynı kaynaktan, Health Connect'ten okuyacak; Huawei'ye doğrudan bağlanmaya gerek yok. Şu an (Prompt 2) yalnızca adım ve kilo okunuyor.

```
Görev: Health Connect entegrasyonunu genişlet ve saatten gelen veriyi doğru kullan. js/saglikbag.js ve ilgili ekranlar; @capgo/capacitor-health'in desteklediği türlerle sınırlı kal (desteklenmeyen tür varsa raporla, el yapımı yerel eklenti yazma).

1. OKU (izin ekranında her türün neden istendiği tek cümleyle):
   - Adım: Health Connect toplama (aggregate) API'siyle günlük toplam — kaynaklar arası çift sayımı HC kendisi ayıklar. Telefon + saat birlikteyse kullanıcıya HC'de "uygulama önceliği" ayarını nasıl yapacağını anlatan kart.
   - Egzersiz oturumları (tür, başlangıç-bitiş, süre, varsa kalori): Hareket listesine "saat" rozetiyle otomatik ekle; aynı zaman aralığında elle girilmiş kayıt varsa ekleme. Yürüyüş/koşu/bisiklet/kuvvet eşlemesi.
   - Uyku (oturum + evreler varsa): Sağlık > Uyku'yu otomatik doldur (yatış-kalkış, süre, derin/REM payı); elle girilen kayıt önceliklidir.
   - Dinlenme nabzı (günlük): Sağlık > Nabız'a; 4 haftalık düşüş "kondisyon iyileşiyor" tartı dışı zafer kartı.
   - Kalp hızı değişkenliği, oksijen doygunluğu (gece ortalaması): yalnızca gösterge; SpO2 birkaç gece üst üste %92 altıysa yargısız "doktora danış" notu (uyku apnesi koordinatör notuyla birleştir).
   - Kilo ve vücut yağı (Huawei akıllı tartı varsa): Tartı'ya "saat/tartı" kaynaklı; yağ % varsa Navy yüzdesinin yanında ayrı seri (karıştırma, iki yöntem farklı).
   - Tansiyon (varsa).
   - Geçmiş: READ_HEALTH_DATA_HISTORY izni istenirse son 12 ayın kilo ve adım verisini içe aktar — uyarlanabilir harcama ve manken zaman çizelgesi ilk günden dolu başlasın (Denge kurulumundan önceki veriler gri ve "geçmiş" etiketli).
2. YAZ: kilo (elle girilen), su, beslenme (öğün toplamları: kcal, protein, karbonhidrat, yağ) — böylece Google Health'te de kalori görünsün. Kullanıcı her türü ayrı açıp kapatabilsin.
3. DOĞRULUK KURALLARI:
   - Saatin "aktif kalori" değerini hedefe doğrudan ekleme. Uyarlanabilir harcama varsa hareket eklenmez (mevcut kural). Formül modunda: egzersiz oturumu kalorisinin %50'si, adımda yalnızca hareket düzeyinin varsaydığı tabanın üstü (mevcut kural). Saat kalorisi ile MET hesabı çok farklıysa küçüğünü kullan.
   - Adımda saat verisi varken telefondaki adım tahmini ve elle girilen değer gösterilmesin (tek gerçek kaynak), ama elle düzeltmeye izin ver.
   - Uyku: saat başlangıç saatini 30 dk'dan fazla kaydırıyorsa kullanıcı düzeltebilsin.
   - Her veride kaynak rozeti (HC → kaynak uygulama adı, örn. "Huawei Health (Health Sync)").
4. EŞİTLEME: uygulama açılınca ve öne gelince; Daha > Health Connect'te "Son eşitleme: saat" + "Şimdi eşitle". Köprü uygulaması saatlik aktarıyorsa verinin birkaç saat gecikebileceğini tek satırla söyle.
5. TANILAMA: Daha > Health Connect > "Hangi veri geliyor?" — her tür için son 7 günde kaç kayıt, hangi kaynaktan, son kayıt zamanı; izin durumu. Kurulum yardımı kartı: "Huawei saat kullanıyorsan: Huawei Health → Health Sync → Health Connect zinciri; Health Connect'te Health Sync'in yazma izni açık olmalı."
6. TEST: hcBirlestir benzeri saf birleştirme fonksiyonları için birim testleri (çakışan egzersiz, elle/HC önceliği, uyku düzeltme, çift sayım); docs/TELEFON_TESTI.md'ye saat maddeleri.
Kabul: testler yeşil; web sürümü etkilenmiyor; özet + koordinatöre not; sw SURUM artır; commit.
```

---

## Prompt A — Görsel anlatım dili (yazı duvarı yerine kaydırmalı hikâye kartları)

> **Güncelleme (1 Aralık, A2):** Biçim tam ekran değil, arkası bulanık **ortada kart pencere**; kurulum rehberleri son kartta ilgili ayara/uygulamaya yönlendirir. Ayrıntı: KOORDINATOR_NOTLARI.md "A2: anlatım biçimi değişikliği".

Kullanıcı isteği: "(?) simgesine basınca yazı açılması eskide kaldı. Kartlar açılsın, sağa sola kaysın, görselle anlatsın; her yer yazı olmasın, daha şık bir anlatı dili olsun."
Referans prototip: `docs/anlatim/prototip.html` (tarayıcıda aç). Görünüş ve davranış bu; uygulamanın tasarım sistemine (css değişkenleri, `halka()`, `ikon()`, `azHareket()`) uyarlayarak yap.

**1. Ortak bileşen: `js/hikaye.js`**
- `hikayeAc({ konu, kartlar, baslangic = 0, onBitir })`. Kart: `{ gorsel, baslik, metin, kucuk?, eylem?: { ad, calistir } }`. `gorsel` SVG dizesi ya da `manken`/`halka` gibi mevcut çizim yardımcılarının çıktısı.
- Tam ekran, arka plan bulanık. Üstte kart sayısı kadar ilerleme şeridi, sol üstte konu adı, sağ üstte × (44 px dokunma alanı).
- Gezinme: sağ %65'e dokun → ileri, sol %35'e dokun → geri, yatay kaydırma (eşik 50 px), klavye ←/→/Esc, Android geri tuşu kapatır (`katmanEkle`).
- 6 sn'de kendiliğinden ilerler; basılı tutunca durur; son kartta durur, otomatik kapanmaz. Kart geçişi 450 ms transform; `azHareket()` açıksa animasyon ve otomatik ilerleme yok, sadece geçiş.
- Her kartın çizimi kart göründüğünde yeniden oynar (halka dolar, öğeler sırayla belirir).
- Erişilebilirlik: `role="dialog"`, `aria-modal`, `aria-live="polite"` ile "Kart 2 / 4: başlık", odak × düğmesine; ekran okuyucuda ileri/geri düğmeleri görünür (görsel olarak gizli olabilir).
- Metin kuralı: başlık en çok 7 kelime, metin en çok 2 kısa cümle (~140 karakter), `kucuk` en çok 1 cümle. Bir konu 2–5 kart. Kişisel sayılar (2.020 kcal, 142 g protein, bugünkü kalan) **kullanıcının kendi planından** gelsin, sabit yazılmasın.
- Son kartta çoğu zaman tek bir eylem düğmesi (ör. "Bir öğün ekle", "Bugünkü tartıyı gir", "Ölçü al").
- Okunan konular `durum.okunanHikayeler` içine kaydedilir (program görevleri "kartı oku" görevini bununla işaretler).

**2. Nereler dönüşecek (hepsi)**
- `content.js` `BILGI_KARTLARI` (22 konu): her biri 2–5 kartlık hikâyeye bölünsün, her karta çizim. Uzun paragraf kalmasın.
- `SOZLUK` terimleri (kcal, protein, karbonhidrat, yağ, harcama, trend, BKİ, bel/boy): (?) simgesine dokununca alt sayfada yazı yerine 2–3 kartlık mini hikâye. (?) simgesi küçük, mercan tonlu yuvarlak "i/?" rozetine dönüşsün.
- `program.js` görev "Nasıl?" açıklamaları: adım adım kartlar (ör. tartılma: tuvalet → aç karnına → aynı tartı → yaz).
- Vücut ekranı "Doğru ölçü için" ve her bölgenin "nasıl ölçülür" anlatımı: 3D manken yakın planlarıyla kartlar (V'deki görseller hazır). Bu ekranda mankenin kendisini kullan, düz çizim değil.
- Kurulum sonu "Nasıl hesapladık?": 3 kart (dinlenme harcaması → hareketle günlük harcama → açık ve senin hedefin), sayılar kullanıcınınki.
- `tur.js` tanıtım turu: ilk açılışta 4–5 kartlık "Denge'ye hoş geldin" hikâyesi; ekran üstü balon ipuçları yalnızca gerçekten bir öğeyi göstermek gerekiyorsa kalsın.
- Koç uyarıları (`kocEkran.js` plato, ilerleme.js yağsız kütle uyarısı, bugün tartı sıçraması): kartta tek cümle + "Neden?" → 2–3 kartlık hikâye.
- Kalan uzun `oneri` paragrafları (APK/izin gibi teknik notlar hariç): 2 cümleyi aşanları kısalt; gerekiyorsa "Neden?" hikâyesine taşı.

**3. Çizim dili**
- Tek tutarlı stil: düz renk, yuvarlak köşe, tema değişkenleri (lacivert zemin, mercan vurgu, yeşil iyi, mor karbonhidrat, sarı yağ, mavi su); açık temada da kontrol et.
- Çizimler `js/hikayeCizim.js` içinde yeniden kullanılabilir parçalar olsun (yakıt deposu, giren/harcanan, tabak dörde bölünmüş, el ölçüsü (avuç/yumruk/başparmak), tartı + trend çizgisi, bardak, uyku ayı, ayakkabı/adım, mezura). Emoji kullanma.
- Hareket ölçülü: halka dolması, sırayla belirme, hafif süzülme. Yanıp sönme yok.

**4. Test ve teslim**
- `tests/hikaye.test.mjs`: her konuda 2–5 kart, başlık ≤7 kelime, metin ≤140 karakter, her kartta görsel var, kişisel sayılar plandan geliyor (Deniz profiliyle 2.020 / 142 g; Sıra 20 yapay örnek).
- Duman testine: Bugün → (?) kcal → 3 kart kaydır → kapat; Program görevi "Nasıl?" → hikâye; Vücut → bel → nasıl ölçülür hikâyesi; reduced-motion ile otomatik ilerleme yok.
- Ekran görüntüleri `docs/tasarim/anlatim/` altına (her konu türünden 1, açık ve koyu tema).
- Sürüm 1.7.0 (S 1.6.0 alırsa), `SURUM` güncelle, test zinciri yeşil, commit "Prompt A: görsel anlatım dili ve 1.7.0". Raporunu KOORDINATOR_NOTLARI.md'ye ekle.

---

## Prompt M — Enerji motoru 2.0 (bilime dayalı kalori açığı)

Önce oku: `docs/bilim/BILIM_PLANI.md` (§1–2), `docs/bilim/referans.py`, `docs/bilim/enerji-vektor.json`. Bu prompt uygulamanın en önemli işi; acele etme, ama durmadan bitir.

1. **`js/enerji.js` (saf, store'suz):** `mifflin`, `navy`, `rfm`, `deurenberg`, `yagOrani(profil, olcu)`, `kgEnerji(F)`, `class Hall` (ya da kapanışlı fonksiyon), `kalman(gunler, formul, yag0, ayar)`. Sabitler referansla aynı (kJ → kcal dönüşümü dahil).
2. **`tests/enerji.test.mjs`:** `docs/bilim/enerji-vektor.json`'u oku. Beden değerleri ±0,01, Hall çıktıları ±0,01 kg, Kalman T ±1 kcal, T_sd ±1, W ±0,005 tutmalı. Ayrıca özellik testleri:
   - Sürekli %25 eksik yazan sentetik kullanıcıda haftalık kontrol hedefi ±%15 içinde istenen hıza ulaşır.
   - Hiç tartı yoksa formül döner.
   - Tek tartı + 30 gün kayıtta güven düşük kalır.
   - 4σ dışı tartı filtreye girmez.
3. **calc.js entegrasyonu:**
   - `uyarlanabilirHam/uyarlanabilirTdee` Kalman'a geçer. Dönen nesnenin alanları korunur (`tdee, guven, hazirTarih, tamamGun, ...`); `tdee_sd` eklenir. Guven, T_sd'den gelir: < 120 yüksek, < 220 orta.
   - ±%20 kırpma kalkar; yerine 0,6–1,5× bekçi + koç kartı.
   - `TDEE_AYAR.surum` 3 olur (eski önbellek geçersiz).
   - `KCAL_KG` kullanımları `kgEnerji(F)`'ye geçer.
   - `tahmin()` Hall projeksiyonuna geçer: tarih + iyimser/kötümser bant + bakım kalorisi.
4. **Haftalık kontrol:**
   - `profil.kontrolGunu` (varsayılan Pazartesi). Hedef o gün yeniden hesaplanır, haftada en fazla ±150 kcal değişir, güvenlik sınırları aynı. Geçmiş kontroller saklanır (`durum.kontroller`, yedekte).
   - Bugün'de kontrol kartı → A2 penceresinde 3–4 kartlık hikâye: harcaman, yeni hedef ve neden, beklenen yol grafiği, bu haftanın tek odağı.
5. **Arayüz:**
   - İlerleme'ye "beklenen yol" bandı.
   - Profil/Ölçüler'de yağ oranı "Navy %32,6 · RFM %32,3 → %32,4" ve (?) hikâyesi.
   - "Nasıl hesapladık?" hikâyesi yeni motoru anlatır: harcamanı tartından öğreniyoruz, eksik yazmayı telafi eder, ilk 2 hafta su.
6. **Koç kuralları (BILIM_PLANI §2.6):** 28. gün erken yanıt, uyku < 6,5 saat, diyet molası önerisi (12–16 hafta), zaman kısıtlı yeme için dürüst bilgi kartı. Hepsi A2 biçiminde.
7. **Göç:** Eski kullanıcı verisi sorunsuz açılmalı (1.0 yedeği testi var). Yeni motor eski kayıtlarla ilk açılışta hesaplanır; hedef bir anda 150 kcal'den fazla zıplamaz.
8. **Doğrulama:**
   - Duman testine "30 günlük demo veride haftalık kontrol kartı açılır" adımı.
   - Deniz profiliyle `docs/bilim/ornek-profil.md`'ye bugünkü sayılar: hedef, T, güven, projeksiyon tarihi.
   - Sürüm 1.9.0, commit "Prompt M: enerji motoru 2.0 ve 1.9.0", raporu KOORDINATOR_NOTLARI.md'ye ekle.

## Prompt D — Deneyim dersleri (rakipler, sosyal medya, kullanıcı yorumları)

Önce oku: `docs/bilim/BILIM_PLANI.md` §3. Sekiz maddenin hepsi. Ölçülebilir kabul ölçütleri:

- **Suçluluk dili:** `tests/dil.test.mjs` bütün kullanıcı metinlerinde (js/, content) yasaklı sözcükleri arar. Kırmızı renk yalnızca `.guvenlik` sınıfında kullanılır; CSS taraması da teste girer.
- **Kayıt hızı:** Duman testinde "dünkü kahvaltıyı tekrarla" 2 dokunuş. Yeni yemek arama → ekle akışı ≤ 4 dokunuş; dokunuş sayısını test sayar.
- **Seri:** Seri = kayıt günü. Haftada 1 otomatik dondurma; bozulunca suçlamayan dönüş kartı. Test: 1 gün boşlukta seri sürer, 2 günde sıfırlanır ve dönüş kartı çıkar.
- **Kurulum sonu:** 3 kartlık plan hikâyesi + projeksiyon grafiği + "Hedefime söz veriyorum" düğmesi.
- **Haftanın özeti:** Pazartesi 4 kartlık hikâye (M'deki haftalık kontrolle tek akış), paylaşılabilir görsel (canvas → PNG; Android paylaşım sayfası, web'de indir).
- **Fotoğraf:** Önce/sonra kaydırıcı, ay kolajı, isteğe bağlı yüz bulanıklaştırma.
- **Kilometre taşı:** Somut karşılaştırmalı, kısa, şık kutlama.
- **Türk yemekleri:** Kopya kayıt testi: aynı ada sahip iki farklı kalori yok.

Sürüm 1.10.0, commit "Prompt D: deneyim dersleri ve 1.10.0", rapor.

## Prompt Q — Gece sonu kalite turu ve sabah raporu

Bu, sabah 05:30'da (Türkiye saati) ya da sıradaki her şey bitince yapılır; hangisi önce gelirse.

1. **Testler:** `node --test` hepsi yeşil; `tools/tanimsiz.mjs` temiz; duman testi tam geçer. `--ekran` ile `docs/ekran/` yenilenir.
2. **Tıklama turu:** Her ekranda her düğmeye bir kez basılır; tarayıcı konsolunda hata olmamalı. Açık ve koyu tema, %200 yazı, tablet genişliği.
3. **Deniz senaryosu (uçtan uca):**
   - Kurulum: 114 kg, 181 cm, 35 yaş, erkek, az hareketli, hedef 88 kg, dengeli hız (Sıra 20: yapay örnek).
   - 3 öğün yaz, su, tartı. Ölçü: boyun 43, bel 118,5, karın 122, kalça 123.
   - Rakamlar `docs/bilim/ornek-profil.md` ile tutmalı; tutmuyorsa düzelt.
4. **Performans:** İlk yük boyutu ve açılış süresi, önceki sürümle karşılaştırmalı.
5. **`docs/SABAH_RAPORU.md`** (Deniz telefonda okuyacak; kısa, Türkçe, teknik terimsiz):
   - Gece ne yapıldı
   - Neyi telefonda denemesi gerekiyor (en fazla 5 madde)
   - Bilinen eksikler
   - Senin kararını bekleyenler (Prompt 15: GitHub yayını için bilgisayar başında 10 dakika)
6. Commit "Prompt Q: gece sonu kalite turu", sonra **dur**.

---

## Prompt G — Görsel kimlik "Mezura" (kullanıcı: "yapay zekâ işi gibi değil, insan elinden çıkmış profesyonel tasarım")

Önce oku: `docs/kimlik/KIMLIK.md`. Tarayıcıda `docs/kimlik/bugun.html`'i aç; referans ekran bu. Yazı tipi dosyaları: `docs/kimlik/fontlar/` → `fonts/` klasörüne taşı ve lisansı `docs/LISANSLAR.md`'ye ekle.

- T2'nin kalan maddeleri bu promptun içinde, yeni dille yapılır. Eski görünümü cilalamaya devam etme.
- KIMLIK.md'deki "Uygulama sırası"nı izle; her ekrandan sonra commit ("G: Bugün", "G: Öğünler" …) ve önce/sonra görüntüsü (`docs/tasarim/kimlik/`).
- "Kabul" maddelerinin hepsi teste girer.
- Mevcut işlev bozulmaz: bütün testler ve duman testi her commit'te yeşil.
- Bitince sürüm 1.11.0, rapor. Raporda: değişen bileşenler listesi, halka kalan yerler ve gerekçesi, kontrast tablosu.

---

## Prompt R — Yeniden tasarım: Gece + Gün, yeni kurulum, adım, tam ekran, 3B ölçüm klipleri

Kullanıcı mevcut tasarımı ("Mezura") beğenmedi. Tek kaynak: **`docs/tasarim/yeni/YENIDEN_TASARIM.md`** (oku, baştan sona uygula). Taslaklar: `docs/tasarim/yeni/a.html` (Gece, koyu tema), `b.html` (Gün, açık tema), `selam.png` (karşılama yazısı). Fontlar: `docs/tasarim/yeni/fontlar/` (Onest + Instrument Serif İtalik). Archivo ve KIMLIK.md'nin "Mezura" kuralları kalkar.

Sıra ve commit'ler:
- R0 güvenli alan (APK tam ekran)
- R1 tokenlar ve fontlar
- R2 kurulum (16 ekran, tek soru)
- R3 adım verisi: teşhis, Bugün kutusu, detay
- R4 Bugün
- R5 Öğünler ve yemek ekle
- R6 Ölçüm ve 3B klipler (Blender)
- R7 İlerleme
- R8 Daha ve alt sayfalar
- R9 kart pencere ve haftalık özet
- R10 tablet ve iki tema son kontrol

Her adımdan sonra önce/sonra görüntüsü al, testleri ve duman testini çalıştır, commit at, DEVAM.md'yi güncelle. Kullanıcıyla ve raporlarda Türkçe konuş. Bitince sürüm 1.13.0 ve `docs/R_RAPORU.md`. Prompt 15'e (GitHub) gelince dur.

---

## Prompt Y — Gemini görüşünden çıkan işler (Y1–Y8)

Tek kaynak: **`docs/bilim/GEMINI_DEGERLENDIRME.md`** (karar tablosu, simülasyon, her işin ayrıntısı ve testleri). Y1, Y2, Y3 P0'dır ve 1.13.0'dan hemen sonra yapılır (sürüm 1.13.1–1.13.3). Sonra **dur**: kullanıcı 14 günlük telefon testine başlar. Y4–Y8 kullanıcı onayıyla (1.14.0).

