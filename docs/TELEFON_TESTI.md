# Telefon testi — Kiloa v1.1.1

APK'yı kurduktan sonra telefonda sırayla dene. Her satıra **Tamam** ya da **Sorun: …** yaz (ne oldu, hangi ekranda). Bitince bu dosyayı Code'a ver (Prompt 16).

## 1.15.0'da dene (10 madde; ön sürüm `kiloa-1.15.0-on.apk`, 1.14.x'in üstüne kurulur, veriler korunur)
- [ ] **Soğuk başlatma kısayolu:** Uygulamayı kapat; simgeye uzun bas, "Su ekle": yalnız 1 bardak, "250 ml su eklendi" ve "Geri al" çıkıyor. Tartı gir ve Yemek ekle tek kez açılıyor. Mağazadayım beden asistanını açıyor.
- [ ] **Açıkken kısayol:** Yemek ekle penceresi açıkken bir kısayol: pencere kapanmıyor, "Önce açık pencereyi kapat" notu çıkıyor.
- [ ] **Sesle yazma:** Yemek ekle > Tek satırda yaz > mikrofon: izin kartı, sonra Android izni; "2 yumurta, 1 simit, 2 çay" satırlara ayrılıyor. İzni reddedince "Mikrofon izni kapalı. Uygulama ayarlarını aç" satırı ayarlara götürüyor.
- [ ] **Çevrimdışı ses:** Türkçe çevrimdışı paket kuruluysa uçak modunda tanıma çalışıyor; kurulu değilse "İnternet gerekebilir" çıkıyor ve indirme başlamıyor.
- [ ] **Şablonlar:** Bir öğünü 3 kez yazınca "Bunu şablon yapalım mı?"; şablondan ekleme 2 dokunuş. "+" menüsünde 300, 500, 800 kcal ve "Dışarıda yemek" çipleri.
- [ ] **Halk ağzı:** "yarım ekmek döner bir ayran", "kuşlukta bir simit", "haşlama patates" doğru ayrışıyor; fazladan yanlış kalem yok.
- [ ] **Yeni kurulum (yalnız denemek için ayrı cihaz ya da sıfırlama sonrası):** 10 ekran, "n / 10"; ilk günlerde Bugün'de "Koçun seni tanısın" sorusu, günde en çok bir; protein "Hedef 2. haftadan sonra artacak".
- [ ] **Mevcut verin:** 1.14'ten güncellemede protein hedefin değişmedi, sana yeni soru sorulmuyor.
- [ ] **Pantolon beli klibi:** Ölçüm > Pantolon beli > "Nasıl ölçülür?": klip oynuyor, mezuranın metal ucu 98 çizgisinde, 5. kartta W numaran çipte (ölçüsüzsen "Ölçünce W numaran burada görünür").
- [ ] **APK derlemesi ilk kez yerli kod içeriyor:** uygulama açılıyor, çökme yok; Ayarlar > Görünüm'de simge değişince kısayollar duruyor.

## 1.14.2'de dene (8 madde; ön sürüm `kiloa-1.14.2-on.apk`, 1.14.1'in üstüne kurulur, veriler korunur)
- [ ] **(?) kartları kaymıyor:** Herhangi bir (?) anlatımını aç, kartları kaydır: resim ve başlık her kartta aynı yerde duruyor; ilk açılışta zıplama yok (ölçü konularında manken resmi dahil).
- [ ] **(?) görselleri anlamlı:** Kalori, enerji dengesi, protein, BKİ, adım hedefi, şeker kartlarındaki çizimler kendi sayılarını gösteriyor; yazılar dairelerin, kutuların içinde ve okunur.
- [ ] **1. hafta tek dil:** Kurulumdan sonraki ilk 7 gün Bugün, Öğünler ve (?) kartlarında "kaldı" yazmıyor; "X kcal yedin" ve soluk "Hedef 2. haftada (≈N)" görünüyor, sayı her yerde aynı.
- [ ] **Haftanın özeti:** "N/N gün hedefi aşmadın" sayısı grafikteki turuncu (Üstünde) olmayan günlerle uyuşuyor.
- [ ] **Enerji dengesi:** İlerleme > Dünkü enerji dengesi: düğme kenara kırpılmıyor, "plan" yazısıyla üst üste binmiyor.
- [ ] **Kesik çipler:** Öğünler gün şeridi, porsiyon çipleri, su ve oruç ayarlarında kenardaki çipler yarım kesik değil, soluklaşarak bitiyor; porsiyon sayfasında öğün seçici dört eşit parça.
- [ ] **Hesaplamalar:** Ayarlar > Hesaplamalar'da "güven yüksek/orta/düşük" (ham "yuksek" yok).
- [ ] **Tire:** "Sebze ve meyve", "Başlangıç kontrolü" gibi metinlerde geniş tire yok.

## 1.14.1'de dene (8 madde; ön sürüm `kiloa-1.14.1-on.apk`, 1.14.0'ın üstüne kurulur, veriler korunur)
- [ ] **Kilo kartı az tartı:** 1–6 tartıda büyük sayı son tartı, altında "ilk tartıdan … kg", noktalar ve "(3/7)" sayacı; düz çizgi ya da koyu bant yok.
- [ ] **Ölçüm modu kaymıyor:** Ölçüm > bir bölge > Bul / Sar / Oku: sayfa aşağı kaymıyor, etiketler görselin içinde.
- [ ] **Kaydırma konumu:** Ölçüm'de aşağı kaydır, bir bölge aç, kapat; sayfa eski konumuna dönüyor mu?
- [ ] **Selamlama:** Bugün'de selam tek satır, ad yarıda kesilmiyor; dar ekranda tarih "Cum, 4 Ara" tek satır.
- [ ] **Beden asistanı, pantolon beli yokken:** Jean ve pantolonda "Önce pantolon belini ölç"; hiçbir markada "Yok" yok. Kalça girilince Nike ve Adidas kalçadan önerir.
- [ ] **Ekler:** "W40'a", "W42'ye", "XL'e", "Nike'ta" gibi ekler doğru okunuyor.
- [ ] **Gün teması kabarcıkları:** Ayarlar > Görünüm > Açık; bir (?) anlatımında renkli dairelerdeki yazılar net ve okunur.
- [ ] **Genel yazı azlığı:** Bugün, Öğünler, İlerleme, Ölçüm ve Ayarlar eskisinden sade; açıklamalar (?) içinde. Okunması zor ya da eksik kalan bir yer var mı?

## 1.14.0'da dene (5 madde)
- [ ] **Grafikler:** İlerleme'de kilo ve kalori grafiğine dokun ve parmağını kaydır; seçilen günün değeri kartın üstünde görünüyor, parmağı kaldırınca 1,5 sn sonra geri dönüyor. "Değerler" tablo açıyor.
- [ ] **Tansiyon:** Ölçüm > Sağlık > Tansiyon: her ölçüm daire (büyük) ve elmas (küçük) olarak görünüyor, 1H / 1A / 3A değişiyor, altta "Normal · … gün" özeti var.
- [ ] **Uyarı kartları:** Bugün'de koç kartları (haftalık kontrol, uyku, yedek hatırlatma) yeni görünümde; kırmızı yalnız tansiyon acil kartında.
- [ ] **Ad:** Ana ekranda ve uygulama çekmecesinde ad "Kiloa"; 1.13.3'ün üstüne kurulunca veriler duruyor; yan menüde "Kişisel Kilo Koçu".
- [ ] **Yedek klasörü:** Daha > Yedekle ve taşı → otomatik yedek Belgeler/Kiloa klasörüne yazılıyor; "Yedekten geri yükle" ile eski Belgeler/Denge dosyası da seçilebiliyor.

## Kurulum ve güncelleme
- [ ] APK kuruldu, simge ana ekranda düzgün (kesik/bulanık değil); varsayılan F6 (mercan dalgalı şerit, siyah zemin)
- [ ] Daha > Görünüm > Uygulama simgesi: Mevcut'u seç → birkaç saniye içinde ana ekran simgesi değişti (kısayol kaybolduysa uygulama çekmecesinde tek "Kiloa" var mı?)
- [ ] T6'yı seç, sonra yeniden F6'ya dön → uygulama çekmecesinde hep tek "Kiloa" görünüyor, açınca veriler duruyor
- [ ] İlk açılışta kurulum sihirbazı açıldı, yazılar okunaklı
- [ ] Bir öğün ve tartı gir → uygulamayı kapat → aç: veriler duruyor
- [ ] Yeni sürüm (v1.1.2) gelince eskisinin **üstüne** kuruluyor ve veriler kayboluyor mu? (kaybolmamalı)

## Kamera
- [ ] Barkod: paketli bir ürünü (ör. ayran, bisküvi) okut → ürün geliyor
- [ ] Barkod: kamera izni reddedilince elle numara yazma çalışıyor
- [ ] İlerleme fotoğrafı: ön kamera ve arka kamera açılıyor, hayalet görünüyor, 10 sn zamanlayıcı çalışıyor

## Bildirimler (Daha > Hatırlatmalar)
- [ ] Test için bir hatırlatmayı 2 dk sonraya kur → bildirim geldi
- [ ] Bildirime dokununca doğru ekran açıldı
- [ ] O gün tartı girildiyse ertesi sabahki tartı bildirimi yine geliyor ama aynı gün tekrar etmiyor

## Health Connect
- [ ] "Health Connect'e bağlan" → izin ekranı açıldı
- [ ] Samsung Health / telefonun adımları Bugün'de görünüyor
- [ ] Akıllı tartın varsa: tartı Kiloa'da "HC" rozetiyle görünüyor

## Adım (R3)
- [ ] Health Connect bağlıyken Bugün'deki adım kutusunda saatin/telefonun adımı ve "Saatinden, SS:DD" görünüyor
- [ ] Uygulamayı arka plana alıp birkaç dakika yürüyüp geri dönünce adım güncelleniyor
- [ ] Kutuya dokununca adım ayrıntısı: bugün saat saat, 7/30 gün, ortalama, en iyi gün, uyarlanan hedef
- [ ] Saat seçili ama bağlı değilken kutuda "Saatini bağla" rehberi açıyor

## Tam ekran ve güvenli alan (R0)
- [ ] APK'da saat, pil ve bildirim simgeleri hiçbir yazının ya da düğmenin üstüne binmiyor (Bugün, Öğünler, Ölçüm, İlerleme, Daha)
- [ ] Alt jest çizgisi (ya da üç düğmeli gezinme) sekme çubuğunun üstüne binmiyor; alt sayfaların son düğmesi görünüyor
- [ ] Koyu temada durum çubuğu simgeleri açık renk, açık temada koyu; çubuğun arkası uygulama zemini rengi
- [ ] Kart penceresinde (?) kapat düğmesi saatin altında, dokunulabiliyor

## Kimlik "Mezura" (1.11.0)
- [ ] Yazılar Archivo (dar, ağır rakamlar); uçak modunda açınca da aynı yazı tipi (önbellekten)
- [ ] Bugün: günün ilk açılışında sarı mezura soldan açılıyor; öğün ekleyince şerit ilerliyor ve her 100 kcal çentiğinde hafif titreşim (en fazla 5)
- [ ] Her ekranda en fazla bir mercan düğme; seçili sekmenin üstünde kısa sarı çizgi
- [ ] Açık temada sarı şerit ve mercan hedef çizgisi zeminden seçiliyor
- [ ] Android geri tuşu: açık alt sayfayı, turu ve pencereyi kapatıyor; Bugün'de ilk basış uyarı, ikinci basış uygulamadan çıkış
- [ ] Klavye açılınca giriş alanı ve "Kaydet" düğmesi görünür kalıyor (tartı, ölçü, profil, tek satır yemek)
- [ ] Telefonda yazı boyutu en büyükteyken Bugün rakamı ve mezura taşmıyor

## Anlatım pencereleri ve rehberler (1.8.1)
- [ ] (?) ve "Neden?" küçük kart pencerede açılıyor, arka ekran bulanık; pencere dışına dokununca kapanıyor
- [ ] Rehber "Saat verilerini bağla": "Play Store'da aç" Health Sync'i (yüklüyse uygulamayı) açıyor, dönünce pencere yerinde
- [ ] Son kart "Health Connect izinlerini aç" doğrudan Kiloa'nın izin sayfasını açıyor; izin verip dönünce "Bağlandı ✓"
- [ ] Bildirim, kamera ve pil rehberlerinin düğmeleri doğru Android ayar sayfasını açıyor

## Hikâye kartları (1.8.0)
- [ ] İlk açılışta "Kiloa'ya hoş geldin" 5 kart; kapanınca Bugün'deki iki balon geliyor
- [ ] (?) rozetine dokununca tam ekran kartlar: sağa dokun/kaydır ileri, sola geri, basılı tutunca duruyor, son kartta kalıyor
- [ ] Android geri tuşu hikâyeyi kapatıyor (uygulamadan çıkmıyor)
- [ ] Görev "Nasıl?" adım adım kartlar; son karttaki düğme görevi başlatıyor
- [ ] Ölçüm > Doğru ölçü için ve bölge kartında "Nasıl ölçülür?": mankenin yakın çekimleri, kırmızı işaretli yanlış örnek
- [ ] Telefonda "animasyonları kaldır" açıkken kartlar kendiliğinden ilerlemiyor, çizimler son hâlinde
- [ ] Kalori/protein kartlarındaki sayılar senin hedefinle aynı

## Akıllı saat (Huawei Watch GT 4 → Health Sync → Health Connect)
- [ ] Health Sync'te kaynak Huawei Health, hedef Health Connect; Health Connect'te Health Sync'in yazma izinleri açık
- [ ] Capacitor 8 / sağlık eklentisi 8.x: APK derlendi ve açıldı; saat verileri (egzersiz, uyku, nabız) geliyor (gelmiyorsa "Hangi veri geliyor?" ekranının görüntüsünü al)
- [ ] Daha > Health Connect: izin ekranında egzersiz, uyku, dinlenme nabzı, HRV, oksijen, vücut yağı, tansiyon ve "geçmiş veri" isteniyor
- [ ] "Hangi veri geliyor?": her türde son 7 günün kayıt sayısı ve kaynak ("Health Sync" / "Huawei Health") görünüyor
- [ ] Adım: saatin adımı Bugün'de "HC" rozetiyle; telefon da sayıyorsa Health Connect > Uygulama önceliği'nde saat üstte ve toplam iki katına çıkmıyor
- [ ] Saatle yaptığın yürüyüş/koşu Bugün > Hareket'te "saat" rozeti, başlangıç saati ve süreyle görünüyor; aynı yürüyüşü elle de girdiysen ikinci kez eklenmiyor
- [ ] Saatin kalorisi MET hesabından çok yüksekse hareket kaydında küçüğü yazıyor; uyarlanabilir harcamada hedef değişmiyor
- [ ] Saatten gelen hareketi silince bir sonraki eşitlemede geri gelmiyor
- [ ] Uyku: Ölçüm > Sağlık > Uyku sabah kendiliğinden dolu (yatış–kalkış, derin/REM payı); saat yatışı yanlışsa düzeltip kaydedince senin girdiğin kalıyor
- [ ] Dinlenme nabzı günlük geliyor; 4 haftada düşüş varsa İlerleme > Kilo dışı ilerleme'de "Kondisyonun iyileşiyor"
- [ ] Kalp hızı değişkenliği ve gece oksijen doygunluğu yalnızca gösterge olarak Nabız sayfasında
- [ ] Huawei tartın varsa vücut yağı Sağlık'ta ayrı satırda (mezura yüzdesiyle karışmıyor)
- [ ] Geçmiş izni verdiysen kurulumdan önceki tartılar İlerleme'de "geçmiş" etiketiyle, uyarlanabilir harcama ilk günden dolu
- [ ] Ertesi gün Google Health'te bir önceki günün kalorisi ve proteini Kiloa kaynaklı görünüyor
- [ ] Uygulamayı öne getirince eşitleniyor; Daha > Health Connect'te "Son eşitleme" güncel, "Şimdi eşitle" çalışıyor

## Günlük kullanım (ilk 3 gün)
- [ ] "2 yumurta 1 simit 2 çay 1 şekerli" gibi tek satır kayıt doğru ayrıştı
- [ ] Sesle kayıt (mikrofon düğmesi) çalışıyor
- [ ] Su bardaklarına dokunmak rahat, yanlış bardağa basılmıyor
- [ ] Bugünün görevi kendiliğinden işaretleniyor
- [ ] Yedek al → WhatsApp/Drive'a paylaşım çalışıyor
- [ ] Doktor raporu → PDF olarak kaydediliyor

## Ölçüm: 3B manken (1.3.0)
- [ ] Manken 1–2 saniyede görünüyor; internet yokken (bir kez açıldıktan sonra) de geliyor
- [ ] Parmakla sağa sola sürükleyince akıcı dönüyor, bırakınca yavaşlayıp bir açıya oturuyor; sayfa kaydırması bozulmuyor
- [ ] "Hareketi azalt" açıkken sürükleme yerine Ön / Yan / Arka düğmeleri çıkıyor
- [ ] Etikete ya da halkaya dokununca o bölgenin kartı açılıyor (sürükledikten sonra yanlışlıkla açılmıyor)
- [ ] Zaman kaydırıcısında geriye gidince manken o günkü hâline dönüyor; sonda "Hedefteki sen" soluk ve "tahmini"
- [ ] Yeni tartı ya da ölçü kaydedip Ölçüm'e gelince manken ~1 sn'de inceliyor, değişen bölgelerde yeşil fark etiketi beliriyor, kısa titreşim
- [ ] Mankenin üstündeki "Bugün / İlk ölçüm" seçicisinde İlk ölçüm seçiliyken eski hâlin kesikli silueti görünüyor
- [ ] Ucuz telefonda dönme ve animasyon takılmıyor (ısınma yok)

## Ölçüm modu (R6)
- [ ] Bel'e ilk kez dokununca tam ekran açılıyor: 1 Bul (sarı noktalar, yeşil kesikli orta çizgi), 2 Sar (şerit arkadan dolanıyor, kamera yana dönüyor), 3 Oku (okuma noktası parlıyor); üçü farklı görünüyor
- [ ] "Sık yapılan hatayı göster" yanlış örneği gösteriyor, "Doğrusuna dön" geri getiriyor
- [ ] Ölç ekranında klavye açılmadan cetveli kaydırarak değer giriliyor; "geçen sefer" çizgisi cetvelin üstünde okunuyor, imleçle çakışmıyor
- [ ] "Bugün, 3 Aralık" çipine dokununca Türkçe takvim açılıyor (Pazartesi başlıyor); hiçbir yerde telefonun kendi tarih kutusu çıkmıyor
- [ ] "İkinci kez ölç" ikinci cetveli açıyor, 1 cm'den fazla farkta üçüncüyü öneriyor; 8 cm'den fazla farkta "Emin misin?" soruyor
- [ ] Sonuç ekranında başlık, değişim ve küçük grafik doğru; Ölçü günü 4 bölgeyi sırayla açıyor ve sonda özet çıkıyor
- [ ] Telefonda "Animasyonları azalt" açıkken klip kendiliğinden oynamıyor, poster ve Oynat düğmesi görünüyor
- [ ] Sağlık kartında uyku, nabız, tansiyon kutuları okunaklı (Gün'de renkli kutular)

## Simgeler ve görünüm (R9b, R10)
- [ ] Daha listesindeki dolu kutu simgeleri, alt menü (seçili dolu, diğerleri çizgi), hızlı ekle ve Bugün kutu simgeleri iki temada net
- [ ] Profil kartında harf kutusu ve hedefe yolculuk çubuğu doğru
- [ ] Hiçbir ekranda yazılar üst üste binmiyor; başlık altındaki tarih rahat okunuyor

## Veri koruma (Y1)
- [ ] Daha → Yedek ve veri: "Kalıcı depolama: açık" görünüyor
- [ ] Kurulumdan sonraki ilk Pazartesi (ya da 7 gün sonra) Dosyalar uygulamasında Belgeler/Kiloa klasöründe denge-yedek-TARİH.json var; Daha'da "Son otomatik yedek" tarihi yazıyor
- [ ] Daha → Otomatik yedek'e dokununca "Yedek Belgeler/Kiloa klasörüne yazıldı" bildirimi çıkıyor; klasörde en fazla 4 dosya kalıyor
- [ ] (İsteğe bağlı, yedek aldıktan sonra) Ayarlar → Uygulamalar → Kiloa → Depolama → Önbelleği temizle: veriler kaybolmuyor

## Sağlık güvenliği (Y2)
- [ ] Daha → Profil → Sağlık durumu'nda "İnsülin ya da şeker düşürücü ilaç kullanıyorum" seçilince "Hızlı" hız soluklaşıyor ve seçilemiyor; plan özetinde ve "Nasıl hesapladık?"ta şeker ilacı uyarısı var
- [ ] "Böbrek hastalığı" seçilince "Doktorunun önerdiği protein" alanı çıkıyor; boşken protein hedefi hedef kilonun kg'ı başına 0,8 g, yazınca yazdığın değer
- [ ] Kırmızı renk yalnızca sağlık uyarılarında görünüyor; metinler suçlamıyor

## Harcama hesabı (Y3)
- [ ] Kayıt az olan bir haftanın kontrol gününde Bugün'deki "Haftanın özeti" kartı "kayıt az olduğu için hedefini değiştirmedik" diyor
- [ ] Hafta sonu bazı günleri boş bıraksan da hedef gereksiz yere düşmüyor

## Genel
- [ ] Tabletinde yan menü ve iki sütun düzgün
- [ ] Yazı boyutunu telefonda büyüttüğünde ekran taşmıyor
- [ ] Açık tema ve koyu tema ikisi de okunaklı
- [ ] Pil/ısınma sorunu yok

## Notların
(Beğenmediğin, kafanı karıştıran ya da eksik bulduğun her şeyi buraya yaz.)
