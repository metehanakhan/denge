# iPhone'da web sürümü (22 Aralık 2026)

Gerçek iPhone'da denenmedi. iOS 26.5 sanal iPhone'da (GitHub'ın Mac'i, `.github/workflows/iphone.yml`) baştan sona denendi: ana ekrana ekleme, açılış görseli, tam ekran, Safari'deki kayıtları kopyalayıp uygulamaya yapıştırma, sekmeler, takvime ekleme. Araştırma tarihi 22 Aralık 2026; güncel sürüm iOS 27.x. Kaynaklar satır sonlarında.

## Ne yapılabiliyor, Kiloa'da durumu ne
| Olanak | iOS | Ne ister | Kiloa'da |
|---|---|---|---|
| Ana ekrana ekleme, tam ekran | hep; 26'dan beri her site uygulama gibi açılır | Paylaş menüsü, elle | Vardı; anlatım eklendi (js/iphone.js) |
| Açılış görseli | hep | ekran boyuna özel resim, manifestten üretilmez | Yoktu, eklendi (11 boy) |
| Simge | 15.4 | apple-touch-icon | Vardı |
| Simgede sayı | 16.4 | ana ekran + bildirim izni | Yok; bildirim gelirse eklenir |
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

## Bildirim
Web'de saatli yerel bildirim yok; uygulama kapalıyken bildirim ancak bir sunucu gönderirse gelir. iPhone tarafı ücretsiz, Apple üyeliği istemez.
Önerilen: Cloudflare Workers ücretsiz katmanı (günde 100 bin istek, 5 zamanlayıcı; aşılırsa ayda 5 dolardan başlar, https://developers.cloudflare.com/workers/platform/pricing/).
Sunucuda yalnız telefonun bildirim adresi, iki anahtarı ve seçilen saatler durur; bildirim boş gider, yazıyı telefon kendi kaydından kurar. Kilo, öğün, ad gitmez.
Gereken: hesap sahibi Cloudflare hesabı açar; gizlilik metni ("sunucu yok") değişir; CLAUDE.md'deki "bulut yok" kuralına istisna kullanıcı kararıdır.
Sunucusuz yol kuruldu: takvim uyarısı (js/takvimHatirlat.js). Kaydı girince susmaz, dokununca Kiloa açılmaz. iOS 26.5 sanal iPhone'da Takvim'e eklendi (22 Aralık 2026).

## Apple Sağlık ve Apple Watch
Web sayfası Sağlık verisini okuyamaz (HealthKit yalnız uygulamalara açık). Bu yüzden Apple Sağlık ekranı elle giriş kutularını açar (js/elleGir.js). İsteğe bağlı ikinci yol, bağlantısı yazılınca kendiliğinden görünür: "Kiloa" kestirmesi son 30 günün adım ve kilosunu, 14 gecenin uykusunu panoya koyar; Kiloa'da Yapıştır.
İmzasız kestirme iPhone'a eklenemiyor; imza Mac ya da iPhone'da iCloud oturumu istiyor (GitHub'ın Mac'inde denendi: "you must be signed into iCloud"). Bir kişinin bir kez yapacağı:
1. iPhone'da Kestirmeler > +, adı **Kiloa**.
2. **Sağlık Örneklerini Bul**: Tür Adım, Başlangıç Tarihi son 30 gün, **Grupla** Gün.
3. **Her Biri ile Yinele** (Sağlık Örnekleri) içine **Metin**: `A|Başlangıç Tarihi|Bitiş Tarihi|Değer|Kaynak` (adlar Yineleme Öğesi'nin ayrıntıları; tarih biçimi ISO 8601, saat dahil).
4. Aynısı Tür Uyku, son 14 gün, gruplama yok, harf `U`; Tür Ağırlık, son 30 gün, harf `K`.
5. **Metin**: üç yinelemenin sonucu alt alta; sonra **Panoya Kopyala**.
6. Paylaş > iCloud Bağlantısını Kopyala. Bağlantı `js/iphoneSaglik.js` KESTIRME.url alanına yazılır; kestirme bölümü o zaman görünür.
Türkçe adlar iOS 26.5'in kendi çevirilerinden alındı. Makine biçimi: tools/iphone/kestirme-uret.py (Mac'te iCloud oturumu açıkken `shortcuts sign --mode anyone` ile imzalanır).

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
