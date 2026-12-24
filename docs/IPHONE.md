# iPhone'da web sürümü (22 Aralık 2026)

Gerçek iPhone'da denenmedi. iOS 26.5 sanal iPhone'da (GitHub'ın Mac'i, `.github/workflows/iphone.yml`) baştan sona denendi: ana ekrana ekleme, açılış görseli, tam ekran, Safari'deki kayıtları kopyalayıp uygulamaya yapıştırma, sekmeler, takvime ekleme. Araştırma tarihi 22 Aralık 2026; güncel sürüm iOS 27.x. Kaynaklar satır sonlarında.

## Ne yapılabiliyor, Kiloa'da durumu ne
| Olanak | iOS | Ne ister | Kiloa'da |
|---|---|---|---|
| Ana ekrana ekleme, tam ekran | hep; 26'dan beri her site uygulama gibi açılır | Paylaş menüsü, elle | Vardı; anlatım eklendi (js/iphone.js) |
| Açılış görseli | hep | ekran boyuna özel resim, manifestten üretilmez | Yoktu, eklendi (11 boy) |
| Simge | 15.4 | apple-touch-icon | Vardı |
| Simgede sayı | 16.4 | ana ekran + bildirim izni | Eklendi: Hatırlatmalar > Simgede sayı |
| Bildirim (uygulama kapalıyken) | 16.4 | ana ekran + izin + **sunucu** | Yok, aşağıda |
| İnternetsiz çalışma | 11.3 | servis çalışanı | Vardı |
| Kayıtların silinme riski | – | Safari sekmesi 7 gün kullanılmazsa silinebilir; ana ekrandaki uygulama muaf | Anlatım ve kayıt taşıma eklendi |
| Dosya ve metin paylaşma | 15 | dokunuş | Vardı |
| Kamera | 14.3 | izin; ana ekrandaki uygulama her açılışta yeniden sorabilir (açık hata) | Vardı |
| Barkod okuma | tarayıcınınki kapalı | kendi okuyucu | Çalışmıyordu, eklendi (js/barkodOku.js) |
| Ekranı açık tutma | 16.4 / ana ekranda 18.4 | – | Vardı |
| Titreşim | yok; dolaylı yol 26.5'te kapandı | – | Yapılamaz |
| Widget, simge kısayolu, arka plan eşitleme, Sağlık verisi | yok | kendi iPhone uygulamamız | Yapılamaz |

Kaynaklar: https://webkit.org/blog/17333 , https://webkit.org/blog/14112 , https://webkit.org/tracking-prevention/ , https://bugs.webkit.org/show_bug.cgi?id=181849 , https://firt.dev/notes/pwa-ios/ , https://support.apple.com/tr-tr/guide/iphone/iphea86e5236/ios

## Bildirim (24 Aralık 2026'da yenilendi)
Web'de saatli yerel bildirim yok. Bugün çalışan üç şey, hiçbirinde veri telefondan çıkmaz:
| Ne | Nerede | Dosya |
|---|---|---|
| Takvim uyarısı: uygulama kapalıyken de gelir, kaydı girince susmaz | iPhone | js/takvimHatirlat.js |
| Simgede sayı: bugün kalan iş; bir kez bildirim izni ister | ana ekrandaki uygulama, iOS 16.4+ | js/webBildirim.js |
| Kiloa açıkken haber: ekrandaysa altta satır, arka sekmedeyse sistem bildirimi | bütün tarayıcılar | js/webBildirim.js |

### Uygulama kapalıyken bildirim (sunucu ister, KAPALI)
Uygulama tarafı hazır: `js/webPush.js` (`SUNUCU = null` iken hiçbir şey istemez, göndermez) ve `sw.js` `push` / `notificationclick`.
- Sunucuya giden: telefonun bildirim adresi ve gelecek 7 günün saatleri. Bildirim boş gelir, yazısını telefon kendi planından kurar. Ad, kilo, öğün gitmez. Dolaylı bilgi: kişi kaydını girince o saat listeden çıkar; sunucu yalnız bunu görebilir.
- Sunucunun arayüzü: `PUT /saatler {adres, saatler:[saniye]}` listeyi bütünüyle değiştirir, `DELETE /saatler {adres}` siler. Dakikada bir çalışan iş, saati gelen adrese boş web push (VAPID imzalı) yollar; 404/410 dönen adresi siler; 7 gün haber gelmeyen kendiliğinden biter.
- Karar (24 Aralık 2026, kullanıcı): Supabase ücretsiz plan, Buğu'dan ayrı `kiloa` projesi. Aynı gün "Üyelik başlayalım buna döneriz" dedi: üyelikten sonraya kaldı.
- Kurulu: `sunucu/supabase/kurulum.sql` (tablolar, dakikalık ve gecelik zamanlayıcı) ve `sunucu/supabase/saatler.ts` (işlev adı `saatler`). Liste boşken zamanlayıcı işlevi çağırmaz.
- DENENMEDİ: işlev hiç çağrılmadı, bildirim uçtan uca gitmedi.
- "Verify JWT" denetimi AÇIK, kullanıcı kapatmaya onay vermedi. Kapatmak gerekmeyebilir: Supabase belgesine göre bu denetim açık (publishable) anahtarı da kabul eder; o anahtar web sayfasında durabilir ama çağıranı tanıtmaz (https://supabase.com/docs/guides/getting-started/api-keys). Dönünce: uygulama ve zamanlayıcı `apikey` başlığında bu anahtarı yollasın, denensin; işlevin izinli başlıklarına `apikey` eklensin. Panel, eski `anon` anahtarın da geçtiğini yazıyor. Üyelik gelince giriş yapan kişinin anahtarı kullanılabilir.
- Dönünce ayrıca: çağrı sınırı koy; `js/webPush.js` SUNUCU'yu doldur; iPhone Hatırlatmalar ekranına bağla (`js/takvimHatirlat.js`); gizlilik sayfasını ("sunucusu yoktur") ve CLAUDE.md "bulut yok" kuralını onun onayıyla değiştir.
- Sınırlar: ayda 500.000 işlev çağrısı, 2 etkin proje (ikisi de dolu), bir hafta kullanılmayan proje durur: https://supabase.com/pricing

## Apple Sağlık ve Apple Watch
Web sayfası Sağlık verisini okuyamaz (HealthKit yalnız uygulamalara açık). Üç yol var: dışa aktarma dosyası, "Kiloa" kestirmesi, elle giriş (js/elleGir.js). Hiçbirinde veri telefondan çıkmaz.

### Dosyadan alma
Kestirme ve kurulum istemez, bütün türleri getirir; geçmişi bir kerede almak için en kolay yol. Gerçek bir iPhone dosyasıyla denenmedi, yalnız uydurma veriyle.
1. iPhone'da Sağlık uygulamasını aç.
2. Sağ üstteki profil resmine dokun.
3. En altta **Tüm Sağlık Verilerini Dışa Aktar**'a dokun (adı farklı olabilir), onayla. Hazırlanması birkaç dakika sürebilir.
4. Paylaş menüsünde **Dosyalar'a Kaydet**'i seç.
5. Kiloa'da Apple Sağlık ekranından bu dosyayı seç. ZIP'i açmaya gerek yok; açılmışsa içindeki en büyük .xml de olur.

Nasıl okunur (js/appleDosya.js): son 365 gün alınır, dosya belleğe bütün olarak yüklenmez. 1,8 GB'lik uydurma xml (62 MB ZIP) bilgisayarda Node ile 7 saniyede, en çok 170 MB bellekle okundu; telefonda denenmedi.
Adım, mesafe, aktif enerji ve katta saat ile telefon toplanmaz. Öncelik: Sağlık'a elle yazılan, saat, iPhone, öteki uygulamalar. Öndeki kaynağın kapladığı süre sonrakinin kaydından oranla düşülür, kalan eklenir. Sonuç Sağlık uygulamasının sayısına yakındır, birebir aynı olmayabilir.
Uykuda gecenin en ayrıntılı tek kaynağı seçilir; kısa gündüz uykusu alınmaz.

### Kestirme
İkinci yol, bağlantısı yazılınca kendiliğinden görünür: "Kiloa" kestirmesi son günlerin verisini panoya koyar; Kiloa'da Yapıştır.
İmzasız kestirme iPhone'a eklenemiyor; imza Mac ya da iPhone'da iCloud oturumu istiyor (GitHub'ın Mac'inde denendi: "you must be signed into iCloud"). Bu yüzden bir kişinin onu iPhone'unda bir kez elle kurması gerekir.
Satır biçimi `HARF|başlangıç|bitiş|değer|kaynak`, ilk satır `KILOA1` (js/iphoneSaglik.js coz()). Harfler: A adım, U uyku, H nabız (gün ortalaması), K kilo, N dinlenme nabzı, V HRV, O oksijen, Y vücut yağı, T tansiyon (`120/80`), E egzersiz (`Koşu;32 dk;250 kcal`), M mesafe, C aktif enerji, R kat, S solunum, X VO2 max.
Makine biçimi: tools/iphone/kestirme-uret.py (Mac'te iCloud oturumu açıkken `shortcuts sign --mode anyone` ile imzalanır). T ve E'yi üretmez; adım, uyku ve kilo dışındaki tür adları doğrulanmadı, sorun çıkarsa `--temel` ile üret.

### Kestirmeyi bir kez üretecek kişi için
iPhone gerekir, yaklaşık 40 küçük dokunuş. Kestirme yalnız tarif içerir: bağlantıyı paylaşınca senin sağlık verin gitmez.

**Başla**
1. **Kestirmeler** uygulamasını aç.
2. Sağ üstteki **+** işaretine dokun.
3. Üstteki ada dokun, adını **Kiloa** yap.

**Adım**
4. Arama kutusuna **Sağlık Örneklerini Bul** yaz, çıkanı ekle.
5. Tür olarak **Adım**'ı seç (adı farklı olabilir).
6. **Başlangıç Tarihi** için **son 30 gün** seç.
7. **Grupla** satırında **Gün**'ü seç.
8. Arama kutusuna **Her Biri ile Yinele** yaz, ekle. İçinde "Sağlık Örnekleri" yazmalı.
9. Arama kutusuna **Metin** yaz, ekle; yinelemenin içine, araya sürükle.
10. Metin kutusuna `A|` yaz.
11. Klavyenin üstünden **Yineleme Öğesi**'ni ekle.
12. Eklenen mavi kutuya dokun, **Başlangıç Tarihi**'ni seç.
13. Aynı yerde tarih biçimini **ISO 8601** yap ve saati dahil et (adı farklı olabilir). Bulamazsan olduğu gibi bırak.
14. `|` yaz, yine **Yineleme Öğesi** ekle, **Bitiş Tarihi**'ni seç, biçimini aynı yap.
15. `|` yaz, yine **Yineleme Öğesi** ekle, **Değer**'i seç.
16. `|` yaz, yine **Yineleme Öğesi** ekle, **Kaynak**'ı seç.

**Uyku, nabız, kilo**
17. Listenin en altına in, 4–16'yı **Uyku** için yap: son 14 gün, **Grupla** boş, harf `U|`.
18. En altta 4–16'yı **Nabız** için yap (adı farklı olabilir): son 14 gün, **Grupla** Gün, harf `H|`.
19. En altta 4–16'yı **Ağırlık** için yap: son 30 gün, **Grupla** boş, harf `K|`.

**Bitir**
20. En alta bir **Metin** daha ekle; bu, yinelemelerin dışında kalmalı.
21. İlk satırına `KILOA1` yaz.
22. Altına, her biri ayrı satıra, dört **Yineleme Sonuçları**'nı ekle.
23. Arama kutusuna **Panoya Kopyala** yaz, ekle. İçinde son "Metin" yazmalı.

**Dene**
24. Sağ alttaki oynat düğmesine dokun.
25. İzin sorarsa hepsine izin ver.
26. **Notlar**'da boş bir not aç, yapıştır. İlk satır `KILOA1`, altında `A|2026-…` gibi satırlar olmalı.
27. Notu sil. Bu metin senin sağlık verin, kimseye gönderme.

**İstersen**
Aynı 4–16 ile bunları da ekleyebilirsin. Adların hepsi farklı olabilir; bulamadığını atla. Her eklediğinin sonucunu 22. adımdaki metne de koy.

| Tür | Harf | Süre | Grupla |
|---|---|---|---|
| Dinlenme Nabzı | `N` | 30 gün | boş |
| Kalp Atış Hızı Değişkenliği | `V` | 30 gün | boş |
| Kandaki Oksijen | `O` | 14 gün | Gün |
| Vücut Yağı Yüzdesi | `Y` | 30 gün | boş |
| Yürüme + Koşma Mesafesi | `M` | 30 gün | Gün |
| Aktif Enerji | `C` | 30 gün | Gün |
| Çıkılan Kat | `R` | 30 gün | Gün |
| Solunum Hızı | `S` | 14 gün | Gün |
| Kardiyo Kondisyon (VO2 max) | `X` | 90 gün | boş |

**Gönder**
28. Kestirmenin sayfasında **Paylaş**'a dokun.
29. **iCloud Bağlantısını Kopyala**'yı seç.
30. iCloud bağlantısını kopyala, bana gönder.

Gelen bağlantı `js/iphoneSaglik.js` KESTIRME.url alanına yazılır; kestirme bölümü o zaman görünür. Sağlık Örneklerini Bul, Her Biri ile Yinele, Metin, Panoya Kopyala ve uyku evrelerinin adları iOS 26.5'in kendi çevirilerinden; "adı farklı olabilir" denenler doğrulanmadı.

## Kendi iPhone uygulamamız
Apple Developer Program (yılda 99 dolar, https://developer.apple.com/programs/whats-included/), Mac ya da GitHub'ın Mac'inde derleme, App Store incelemesi ve gizlilik metni gerekir. Kullandığımız Capacitor ve sağlık eklentisi iPhone'u destekliyor. Bildirim, Apple Watch verisi, widget ve titreşim ancak böyle tam olur.

## Bilinen iPhone davranışları
- Ana ekrandaki uygulamada içerik ekrandan kısaysa iOS görünümü durum çubuğu kadar (62 nokta) kısaltır, altta boş şerit kalır. `css/app.css`: `html { min-height: 100vh }`, yalnız iPhone ve kurulu uygulama. `100dvh` ile değiştirme.
- Yapıştırmada iPhone izin sorar ve öne çıkan düğme "İzin Verme"dir; ekrandaki adım bu yüzden İzin Ver'i yazar.
- Safari ile ana ekrandaki uygulamanın kayıtları ayrıdır.

## Gerçek iPhone'da denenecekler
1. Safari'de aç: anlatım çıkıyor mu, adımlar ekranındakiyle aynı mı?
2. Ekle, simgeden aç: açılışta logo görünüyor mu, üstte ve altta boşluk var mı?
3. Safari'de Kayıtlarını kopyala, uygulamada Yedekten geri yükle > Yapıştır: kayıtlar geldi mi?
4. Uçak kipinde aç.
5. Barkod tara: gerçek bir ürünü okuyor mu, kaç saniyede?
6. Hatırlatmalar > Takvime ekle: takvime giriyor mu, uyarı ve tekrar duruyor mu, uygulamaya dönülebiliyor mu?
7. Yedek al ve paylaş.
8. Hatırlatmalar > Simgede sayı: izin bir kez soruluyor mu, uygulamadan çıkınca simgede sayı görünüyor mu, işler bitince siliniyor mu?
