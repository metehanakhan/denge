# Kiloa

Kalori, öğün, su, kilo trendi ve vücut ölçüsünü tek yerde toplayan, **reklamsız ve ücretsiz** sağlık uygulaması. Android telefonda ve tablette uygulama gibi çalışır, internet olmadan da açılır. Hesap açmadan çalışır ve kayıtlar cihazda kalır; isteyen Google hesabıyla üye olup kayıtlarını hesabında saklar.

Neden böyle tasarlandığını, hangi uygulamaların hangi iyi yanını aldığını ve hangi eksiklerini kapattığını [docs/ANALIZ.md](docs/ANALIZ.md) anlatıyor.

<p align="center">
  <img src="docs/ekran/bugun.png" width="200" alt="Bugün: günün görevi ve kalori halkası">
  <img src="docs/ekran/vucut.png" width="200" alt="Ölçüm: manken üzerinde ölçüler">
  <img src="docs/ekran/acik-ogunler.png" width="200" alt="Öğünler (açık tema)">
  <img src="docs/ekran/acik-ilerleme.png" width="200" alt="İlerleme: kilo trendi (açık tema)">
</p>

## Özellikler

| | |
|---|---|
| **4 haftalık başlangıç programı** | Hiç diyet yapmamış biri için koç: Bugün ekranının en üstünde her gün 1–3 görev (tartıl, ölç, yaz, kartı oku, yürü). Görevler kayıtlarından kendiliğinden işaretlenir. 1. hafta öğrenme, 2. hafta kalori bütçesi, 3. hafta su ve yürüyüş, 4. hafta dışarıda/misafirlikte/kötü günde ne yapacağın; sonra haftalık rutin ve haftalık özet |
| **Yeni başlayana koçluk** | İlk açılışta her ekranda 3 adımlık tanıtım turu (Daha > Yardım'dan tekrar), terimlerin yanında (?) açıklamaları, 1. hafta "sadece yaz" modu, yargısız aşım mesajı ve kişinin kendi "neden" cümlesi, tartı sıçramasında "su/tuz" notu, ilk 2 hafta beklenti notu, sağlık sorularına göre doktor kartı |
| **Öğün bütçesi ve hazır menüler** | Hedef öğünlere bölünür (kahvaltı %25, öğle %30, akşam %30, ara %15; değiştirilebilir), her öğünde ilerleme çubuğu, haftalık bütçe. Türk mutfağından 16 hazır gün (ev, iş yeri, dışarıda, misafirlik, hafta sonu) hedefe göre ölçeklenir ve tek dokunuşla eklenir |
| **El ölçüsü** | Tartısız porsiyon: avuç içi, yumruk, avuç, başparmak; gram karşılığı besin türüne göre, çizimli rehber |
| **Rozetler** | İlk tam gün, 7 gün kesintisiz, ilk kilo, %5, %10, bel −5 cm, 30 gün; kazanınca kutlama |
| **Hatırlatmalar (APK)** | Sabah tartısı, öğle ve akşam kaydı, günü tamamla, pazartesi değerlendirmesi, ölçü günü, isteğe bağlı su. O gün zaten yapıldıysa susar; bildirime dokununca ilgili ekran açılır |
| **Health Connect (APK)** | Akıllı saat (ör. Huawei Watch → Health Sync), Samsung Health, Google Fit ve akıllı tartı verisi otomatik gelir: adım, kilo, egzersiz oturumları, uyku (derin/REM), dinlenme nabzı, HRV ve gece oksijeni (gösterge), tartının vücut yağı (ayrı seri), tansiyon; geçmiş izniyle son 12 ay. Kaynak rozetiyle görünür; elle girilen her zaman önceliklidir, saatin kalorisi hedefe doğrudan eklenmez. Kilo, su ve günün öğün toplamı Health Connect'e yazılır. Daha > Health Connect'te tür başına aç/kapat ve "Hangi veri geliyor?" |
| **10 saniyede kayıt** | Tek satırla yaz ya da söyle: “2 yumurta 1 simit 2 çay 1 şekerli”, “yarım porsiyon kuru fasulye pilav”; Kiloa besin, porsiyon ve adede çevirir, düzeltip tek dokunuşla eklersin (ağ gerekmez). Öğün şablonları (“Her zamanki kahvaltım”), boş öğünde “Dünkü gibi” önerisi, unutulan gün için şablon ya da tahmini giriş |
| **Çay, ekmek, sebze-meyve** | Bugün'de tek dokunuşla çay bardağı ve küp şeker, ekmek dilimi (tür hatırlanır), 5 kutuluk sebze-meyve (kayıtlardan kendiliğinden dolar). Hepsi kalori toplamına girer; İlerleme'de son 7 günün çay şekeri ve ekmek grafiği. Sodyum hedefi 2.000 mg (TÜBER), tuzlu ürünlerde rozet |
| **Tarif hesaplayıcı** | Malzemeleri yaz ya da ara (çiğ/pişmiş seçimiyle), sihirbaz “Kaç yemek kaşığı yağ koydun?” ve salça/tereyağını ayrıca sorar; porsiyon sayısı ve pişmiş ağırlıkla porsiyon ve 100 g değeri çıkar, porsiyon başına protein büyük yazılır. Kendi yemeğin olarak kaydedilir, tek dokunuşla öğüne eklenir; malzeme değeri değişirse kendiliğinden yeniden hesaplanır |
| **Ev kuvvet ve yürüyüş programı** | 8 haftalık, ekipmansız, eklem dostu program (duvar/tezgâh şınavı, otur-kalk, kalça köprüsü, çanta ile çekiş, duvar plank, basamak, süperman): haftada 2–3 gün ~20 dk, her hafta zorlaşır. Her harekette çizim, 3 maddelik teknik ve diz/bel ağrısı alternatifi; büyük düğmeli oturum, geri sayım, dinlenme sayacı, ekran açık kalır. Yürüyüş hedefi ilk haftanın ortalamasından başlar, her hafta +1.000 (en fazla 10.000). Rehberli programın 3. haftasında başlar; kalori hedefini değiştirmez, görev ve rozete bağlanır |
| **Sağlık değerleri ve tartı dışı ilerleme** | Ölçüm > Sağlık: tansiyon (ESC sınıfları; iki ölçümde 140/90 üstü ya da tek ölçümde 180/110 üstünde doktor uyarısı), dinlenme nabzı, uyku (3 gece 6 saatin altında öneri), kan tahlili (açlık şekeri, HbA1c, LDL, HDL, trigliserit, ALT; referans aralıklarıyla). Aylık form testi (30 sn otur-kalk, 1 km yürüyüş, merdiven, beden/kemer) ve İlerleme'de “Kilo dışı ilerleme”; Navy ölçümlerinden yağ/yağsız kütle ve kas kaybı uyarısı |
| **İlerleme fotoğrafları** | İki haftada bir ön/yan/arka; ölçü günü sonunda önerilir. Kamerada önceki fotoğraf yarı saydam kalıp olarak görünür (saydamlık ayarlı), 10 sn zamanlayıcı, ön/arka kamera. Karşılaştırma: iki tarih, sürgü ya da yan yana, isteğe bağlı yüz bulanıklaştırma. Fotoğraflar yalnızca cihazdaki IndexedDB'de durur, ağa hiç gönderilmez; yedeğe dahil etmek isteğe bağlı (boyut tahmini gösterilir) |
| **Takas, hafif tarifler, haftalık menü** | Yüksek kalorili kayıtta tek satır hafif seçenek ("Fırın patates seçsen ~218 kcal daha az") ve haftalık takas kazancı. 48 hafif Türk tarifi (değerler tarif hesaplayıcıyla malzemeden hesaplanır; hızlı, yüksek protein, tek tencere, işe götürülebilir, misafir). 7 günlük menü hedefe ±%5 uyacak şekilde otomatik dolar, öğün değiştirilebilir, plan günü tek dokunuşla kaydedilir. Alışveriş listesi reyonlara göre toplanır, işaretlenir, WhatsApp'a paylaşılır. Pazar hazırlık görevi |
| **Koçluk katmanı** | Ara öğünde isteğe bağlı "neden yedin?" (açlık, stres, sıkılma, sosyal, alışkanlık) ve 1–10 açlık ölçeği; 7 günlük veriden sonra haftalık içgörü ("ara öğünlerden 1.700 kcal, en sık neden sıkılma, çoğu 21:00 sonrası"). Eğer–o zaman planları: gün/saate ya da bir duyguya bağlanır, Bugün'de kart ve APK'da bildirim olarak hatırlatılır. Hedef tarihi tek tarih değil son 4 haftanın hızından aralık; ilk 2 hafta su/glikojen açıklaması. Trend 14 gün düzse plato kontrol listesi ve harcamayı yeniden hesaplama |
| **Modlar: Ramazan, bakım, diyet molası** | Daha > Modlar. Ramazan modu (tarih aralığı, sahur/iftar saatleri): öğünler Sahur/İftar/Ara, su iftar–sahur arasına bölünür, bildirimler kayar, oruç zamanlayıcısı gizlenir, tartı iftardan önce. Hedefe ulaşınca kutlama ve bakım modu: kalori 2–4 haftada kademeli olarak harcamaya çıkar, tartı haftada bir, ölçü ayda bir; trend +2 kg olursa erken uyarı. 12 haftada bir isteğe bağlı 1–2 haftalık diyet molası. Mod geçişleri geçmiş kayıtlara dokunmaz |
| **Rapor, CSV, görünüm, erişilebilirlik** | Daha > Doktor raporu: son 1/3 ayın tek sayfa A4 özeti (kilo trendi, ölçüler, tansiyon, kan değerleri, kalori/protein/lif/sodyum ortalamaları, kayıt uyumu); tarayıcıda Yazdır → PDF, APK'da dosya olarak paylaş. CSV: tartı, ölçü, günlük toplamlar, sağlık değerleri (UTF-8 BOM, noktalı virgül, ondalık virgül; Türkçe Excel). Görünüm: Koyu / Açık / Sistem. Animasyonlar telefonda "animasyonları kaldır" açıksa kapanır; yazı boyutu telefonu izler (%200'de taşma yok); dokunma hedefleri 44 px; form alanları ve ikon düğmeleri ekran okuyucu etiketli |
| **Tuz** | Sodyum hedefi 2.000 mg (tansiyonda 1.500). Tariflerde tencereye giren tuz hesaba katılır (hesaplayıcıda "Tuz koydun mu? (çay kaşığı)" adımı). Hazır menüler ve otomatik haftalık plan günü hedefin en fazla %125'inde tutar: evde pişen yemeklerde "tuzu yarıya indir", düşük tuzlu takaslar (light peynir, az zeytin, turşu yerine salata, ayran yerine yoğurt + su), gerekirse daha küçük porsiyon; yapılan ayarlar menüde not olarak yazılır. Bugün'de sodyum hedefi geçince yargısız tek satır ve en tuzlu iki kalem |
| **Beden asistanı** | Ölçüm > Bedenim, Daha > Beden asistanı. Ölçülerine göre markada hangi bedeni alacağını söyler (göğsü 125 cm biri: H&M 2XL, Nike XXL, LC Waikiki 3XL, Zara'da yok). 11 marka + EN 13402 + Türkiye genel tablo; üst, gömlek (yaka), dış giyim, pantolon, jean (W/L), takım. "Arada" ise rahat/oturan seçeneği, kalıp tercihi (dar/normal/rahat), "Dar/Tam/Bol geldi" geri bildirimi markaya göre kaydırır, 30 günden eski ölçüde uyarı. Bir alt bedene kalan cm, alt bedene geçince kutlama + rozet, İlerleme'de beden geçmişi, "Mağazadayım" büyük yazı görünümü, kendi tablonu ekle/düzelt (yedekte taşınır). İki isteğe bağlı ölçü: pantolon beli ve iç bacak boyu |
| **Öğün ve kalori** | 352 Türk yemeği (kepçe, su bardağı, dilim gibi ev ölçüleriyle), arama, kategoriler, son yenenler, favoriler, “dünü kopyala”, hızlı kalori, kendi yemeğini ekleme |
| **Barkod** | Telefon kamerasıyla ücretsiz barkod okuma ve paketli ürün arama (Open Food Facts) |
| **Akıllı hedef** | Mifflin-St Jeor ile başlar; ilk 2 haftalık su kaybı dönemini atlayıp en az 3 haftalık veriden (tamamlanmış günler ve tartılar) **gerçek harcamanı** hesaplar. Formülün ±%20'siyle ve haftada ±150 kcal değişimle sınırlıdır, güvene göre formülle harmanlanır |
| **Makrolar** | Protein hedef kiloya göre (kg başına 1,6 g), lif ve sodyum takibi |
| **Su** | Hedef kiloya yakın referans kiloya göre (35 ml/kg, 2–3,5 L), hareketli günlerde artar; bardağa dokunarak ekleme; tek seferde en fazla 500 ml önerir |
| **Kilo trendi** | Günlük dalgalanmayı süzen trend çizgisi, haftalık hız, hedefe tahmini varış tarihi, %5–10–15 ara hedefler |
| **Manken** | Ölçülerine göre şekil alan vücut silüeti. Bölgeye dokun → nasıl ölçüleceğini anlatan kart → ölçüyü gir. “Ölçü günü” sihirbazı 11 bölgeyi sırayla gezer, başlangıç silüetini kesikli çizgiyle gösterir |
| **Vücut kompozisyonu** | Vücut yağı (ABD Donanması), yağ/yağsız kütle, bel/boy ve bel/kalça oranı |
| **Hareket** | 18 aktivite (MET formülü, net kalori), günlük adım |
| **Öneriler** | Günün verisine göre: protein, su, lif, sodyum, tartı ve ölçü hatırlatması; kalan kaloriye uygun yemek önerileri |
| **Aralıklı oruç** | 12:12 – 20:4 zamanlayıcı ve evre açıklamaları |
| **Bilgi kartları** | 17 kısa ders: trend, protein, sıvı kalori, yürüyüş, uyku, plato… |
| **Yedek** | Paylaşım menüsüyle Google Drive / WhatsApp'a yedek, haftalık yedek hatırlatması, kalıcı depolama durumu, geri yükleme |

## Telefona kurulum

### Yol 1: APK (önerilen)

Hatırlatma bildirimleri, Health Connect (saat, tartı, adım), barkod okuyucu ve kalıcı depolama yalnızca APK sürümünde tam çalışır. Günlük kullanım için bunu kur.


1. **Bir kez:** imza anahtarını üret ve GitHub'a ekle (aşağıda “APK imzası”).
2. GitHub'da **Actions → Android APK → Run workflow**.
3. Bitince çalışmanın **Artifacts** bölümünden `kiloa-<sürüm>-apk` dosyasını indir, telefonda aç, “bilinmeyen kaynaklara izin ver” de ve kur.

`v1.2.1` gibi bir etiket gönderirsen APK **Releases** sayfasına da eklenir. Uygulamadaki **Daha → Güncellemeleri denetle** buradan yeni sürümü bulur. Her APK aynı anahtarla imzalandığı için yenisi eskisinin üstüne kurulur ve verilerin korunur.

### Yol 2: Web uygulaması (hızlı deneme)

1. Bu projeyi GitHub'a yükle (aşağıda).
2. Depoda **Settings → Pages → Source: GitHub Actions** seç. Her gönderimde site otomatik yayınlanır: `https://metehanakhan.github.io/denge/`
3. Telefonda bu adresi **Chrome** ile aç → sağ üst **⋮** → **Uygulamayı yükle**.

Kiloa ana ekranına simgesiyle gelir, tam ekran açılır, internetsiz çalışır. Güncelleme yaptığında bir sonraki açılışta “Yeni sürüm hazır” der.

> **İkisini birden kurma.** Web sürümü ile APK aynı telefonda ayrı veri tutar; kayıtların ikiye bölünür. Birinden diğerine geçerken eski sürümde **Daha → Yedek al**, yenisinde **Daha → Yedekten geri yükle**. Hangisini kullandığını **Daha → Hakkında**'da görebilirsin.

### APK imzası (bir kez)

Android, bir uygulamanın güncellemesini yalnızca aynı anahtarla imzalanmışsa kabul eder. Anahtar sende kalır; GitHub yalnızca şifreli secret olarak saklar.

1. JDK yoksa kur:

   ```powershell
   winget install EclipseAdoptium.Temurin.17.JDK
   ```

2. Proje klasöründe anahtarı üret (yeni bir PowerShell penceresinde):

   ```powershell
   .\tools\anahtar-olustur.ps1
   ```

   macOS/Linux: `bash tools/anahtar-olustur.sh`. Anahtar `anahtar/` klasörüne yazılır; bu klasör `.gitignore` içindedir ve asla commit edilmez.
3. GitHub'da deponu aç: **Settings → Secrets and variables → Actions → New repository secret**. Betiğin ekrana yazdığı dört değeri ekle:
   - `ANDROID_KEYSTORE_B64`: `anahtar/keystore-base64.txt` dosyasının tüm içeriği
   - `ANDROID_KEYSTORE_PASS`: betiğin yazdığı şifre
   - `ANDROID_KEY_ALIAS`: `denge`
   - `ANDROID_KEY_PASS`: betiğin yazdığı şifre (aynısı)
4. `anahtar/denge-release.keystore` dosyasını ve şifreyi güvenli bir yere (parola yöneticisi, şifreli bulut) yedekle. **Anahtarı kaybedersen** yeni APK eskisinin üstüne kurulamaz; önce yedek alıp uygulamayı kaldırman gerekir.

Secret'lar eksikse iş akışı ne yapman gerektiğini söyleyen bir hatayla durur.

## GitHub'a yükleme

```powershell
git init -b main
git add .
git commit -m "Kiloa 1.0.0"
git remote add origin https://github.com/metehanakhan/denge.git
git push -u origin main
```

## Bilgisayarda deneme

```powershell
python tools/sunucu.py
```

Sonra tarayıcıda `http://localhost:5173` aç. Telefonu taklit etmek için geliştirici araçlarında cihaz görünümünü kullan.

## Testler

```powershell
node --test
```

Birim testleri (111): BKİ, BMR, hedef kalori, makrolar, vücut yağı, güvenlik sınırları, uyarlanabilir harcama, su, Türkçe yemek ayrıştırıcı ("2 çay 1 şekerli" = 2 çay + 2 şeker, "1'er", "birer", "şekersiz çay" kalıpları), tarif hesaplayıcı, haftalık menü (500+ günde kaloride ±%5 ve sodyum sınırında), 16 hazır menünün sodyumu, alışveriş listesi, ilk yükleme modül listesi, takas, koçluk içgörüleri, mod geçişleri (bakım, mola, Ramazan), rapor ve CSV, 1.0 yedeğinin göçü.

```powershell
node tools/duman-testi.mjs
```

Uçtan uca duman testi gerçek tarayıcıda (bilgisayardaki Chrome ya da Edge, ek kurulum yok): kurulum → yemek ekle → tartı → ölçü → yedek al → sıfırla → yedeği geri yükle → 1.0 yedeğiyle her ekran → açık tema ve %200 yazıda taşma → açılış süresi (CPU 4× yavaşlatılmış, hedef < 1,5 sn). `--ekran` ile `docs/ekran/` altındaki ekran görüntülerini yeniden üretir.

## Proje yapısı

```
index.html, manifest.webmanifest, sw.js   Uygulama kabuğu, kurulum bilgisi, çevrimdışı önbellek
css/app.css                               Tasarım (lacivert + mercan, koyu tema; bkz. docs/TEMA.md)
js/app.js                                 Yönlendirme, menüler
js/store.js                               Veri (localStorage), tarih yardımcıları
js/calc.js                                Tüm formüller: BKİ, BMR, hedef, trend, uyarlanabilir harcama, vücut yağı, MET
js/tarifler.js                            Hafif tarif kütüphanesi, haftalık menü, alışveriş listesi
js/takas.js                               Hafifletme önerileri (takas)
js/koc.js, js/kocEkran.js                 Koçluk: neden yedim, içgörü, eğer–o zaman, beklenti aralığı, plato
js/mod.js, js/modEkran.js                 Modlar: bakım, diyet molası, Ramazan
js/rapor.js, js/raporEkran.js             Doktor raporu (A4) ve CSV dışa aktarma
js/beden.js, js/beden-tablolari.js, js/bedenEkran.js  Beden asistanı: öneri motoru, marka tabloları, ekranlar
js/foods.js                               Türk yemekleri veritabanı (100 g değerleri + ev ölçüleri)
js/content.js                             Ölçü rehberi, bilgi kartları, oruç evreleri
js/oneri.js                               Akıllı öneriler ve yemek önerileri
js/yemekSec.js                            Yemek seçici, porsiyon, barkod, Open Food Facts
js/sayfalar.js                            Tartı, hareket, adım, su pencereleri
js/views/                                 Ekranlar: bugun, ogunler, vucut, ilerleme, daha, kurulum
docs/ANALIZ.md                            Rakip uygulama analizi
```

Derleme adımı ve bağımlılık yok; dosyalar doğrudan tarayıcıda çalışır.

## İkonlar

Uygulama simgesi **Daha > Görünüm > Uygulama simgesi**'nden seçilir: **F6** (varsayılan, mercan dalgalı şerit, siyah zemin), **Mevcut** (yuvarlak mezura, lacivert) ve **T6** (dalgalı şerit, petrol mavisi). APK'da ana ekran simgesi değişir (her simge bir `activity-alias`; `AppIcon` eklentisi seçileni açıp diğerlerini kapatır). Kurulu web uygulamasının ana ekran simgesi sonradan değiştirilemez; web'de seçim uygulama içi logoyu ve sekme simgesini değiştirir.

![Üç simgenin telefon ana ekranında görünüşü](docs/ikon-onerileri/secilen/ana-ekran-onizleme.png)

Kaynaklar `docs/ikon-onerileri/secilen/` (tam ikon ve uyarlanabilir ikon ön planı), renkler `icons/simgeler.json`. Her simgenin web ikonlarını ve Android mipmap setini (`icons/<simge>/`) yeniden üretmek için:

```powershell
python tools/ikonlar.py
```

Chrome ve Pillow gerekir. APK derlemesinde `tools/android_hazirla.py` mipmap'leri, üç alias'ı ve eklentiyi kurar.

## Yeni sürüm yayınlarken

`sw.js` içindeki `SURUM` değerini ve `js/surum.js`'teki `SURUM`'u artır (ör. `denge-v1.1.1` / `1.1.1`), yoksa telefonlar eski önbelleği kullanmaya devam eder. APK'nın sürüm adı `sw.js`'den okunur. Veri şeması değişirse `js/store.js`'te `SURUM_VERI`'yi artırıp `goc()` içine bir adım ekle; eski yedekler yüklenirken bu adımdan geçer.

## Bilimsel dayanak

Mifflin-St Jeor (1990) · ABD Donanması vücut yağı formülü (Hodgdon & Beckett, 1984) · Bel/boy oranı (Ashwell, 2012) · DSÖ bel/kalça (2008) · Ainsworth Compendium (2011) · Protein 1,6 g/kg (Morton ve ark., 2018) · Besin değerleri: TürKomp, USDA FoodData Central · Paketli ürünler: Open Food Facts (ODbL).

> Kiloa tıbbi bir cihaz değildir ve tanı koymaz. Kronik hastalığın, hamileliğin ya da düzenli kullandığın ilaç varsa beslenme değişikliğini doktorunla planla.
