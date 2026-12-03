# Yeniden tasarım raporu (Denge 1.13.0, 3 Aralık 2026)

Denge baştan sona yeni bir görünüme kavuştu: koyu tema **Gece**, açık tema **Gün**. Her şey bilgisayarında kayıtlı; internete henüz hiçbir şey gönderilmedi (yeni sürüm yayımlanmadı, APK üretilmedi).

## Ne değişti

- **Tam ekran ve sistem çubukları:** Saat, pil ve alttaki jest çizgisi artık uygulamanın üstüne binmiyor. Telefonda doğrulanması gerekiyor (aşağıdaki 1. madde).
- **Yeni yazı ve renkler:** Onest yazı tipi; karşılama başlıkları Unbounded. Gece'de cam kartlar ve hafif ışıltılar, Gün'de beyaz kartlar ve renkli kutular.
- **Kurulum:** 16 kısa ekran, her ekranda tek soru. Kilo ve boy klavye yerine kaydırmalı cetvelle giriliyor. Yarıda bırakırsan kaldığın yerden devam ediyor.
- **Bugün:**
  - Saate göre selamlama ("İyi günler, Deniz"), seri çipi.
  - Gece'de büyük yay göstergesi, Gün'de mercan kalori kartı.
  - Adım ve su kutuları, protein, kilo, öğünler, tek satırlık günün görevi.
  - Ortadaki (+) düğmesi: öğün, su, tartı, ölçü ve egzersiz tek dokunuşla.
- **Adım:** Saatinden gelen adım Bugün'de büyük kutuda görünüyor. Kaynak ve saat yazıyor ("Saatinden, 14:20"). Dokununca saatlik ve haftalık ayrıntı açılıyor. Uygulamaya geri dönünce ve 10 dakikada bir kendiliğinden eşitleniyor.
- **Öğünler:**
  - Üstte gün şeridi.
  - Her öğün kendi toplamıyla; boş öğünde "Dünkü gibi" çipi.
  - Yemek ekleme tam ekran: favoriler ve son yediklerin ilk ekranda.
  - Porsiyon büyük sayıyla seçiliyor; gramda cetvel, el ölçüsü kartları (avuç içi, yumruk…).
- **Ölçüm (en büyük değişiklik):**
  - Bir bölgeye dokununca tam ekran ölçüm modu açılıyor.
  - **1 Bul · 2 Sar · 3 Oku** adımları var. Her adımda farklı görüntü ve tek cümle. Bel, karın, kalça ve boyun için gerçek 3B klip: şerit sarılıyor, kamera yana dönüp arkayı gösteriyor, okuma noktası parlıyor.
  - Değer klavyesiz, cetvelle giriliyor. Cetvelde "geçen sefer" çizgisi görünüyor. İstersen "İkinci kez ölç".
  - Sonuç ekranı değişimi ve küçük bir grafiği gösteriyor. Ölçü gününde 4 bölge sırayla geliyor, sonda bir özet çıkıyor.
  - Tarihler her yerde Türkçe takvimle seçiliyor ("Bugün, 3 Aralık").
- **İlerleme:**
  - Üstte büyük kilo trend grafiği.
  - Başlangıç, şimdi ve toplam değişim tek satırda.
  - Hedefe yolculuk yüzdesi.
  - Yeni "Hareket" kartı: son 8 haftanın günlük ortalama adımı.
- **Daha:**
  - Gruplu liste.
  - Her satırda yeni "dolu kutu" simgeler (koyu kutu, renkli ışıltı).
  - Üstte profil kartı ve hedefe yolculuk çubuğu.
- **Simgeler:**
  - Daha, kurulum, Bugün kutuları, hızlı ekle ve alt menü için 48 yeni simge.
  - Alt menüde seçili sekme dolu, diğerleri çizgi.
- **Paylaşılan haftalık özet görseli:** Seçtiğin temada çiziliyor.
- **Görünüm denetimi:** Her ekranda yazıların üst üste binip binmediğini ölçen bir araç eklendi. Bulunan hatalar düzeltildi:
  - "Öğünler" başlığı ile tarih.
  - Ölçüm oranları.
  - Porsiyon sayısı.
  - Bugün başlığı: kaydırınca kartlara biniyordu.

Testler: 194 birim testi ve 21 adımlı duman testi geçiyor. Açılış süresi orta seviye bir telefon benzetiminde 1,5 saniyenin altında.

## Telefonda dene (5 madde)

1. **Tam ekran:** Uygulamayı aç; üstteki saat ve pil, alttaki jest çizgisi hiçbir yazının ya da düğmenin üstüne binmesin. Koyu ve açık temada durum çubuğu simgeleri okunaklı olsun.
2. **Adım:** Saatini taktıktan sonra uygulamayı arka plandan geri getir; Bugün'deki adım kutusu birkaç saniye içinde güncellensin ve "Saatinden, saat" yazsın. Kutuya dokun, saatlik çubuklar açılsın.
3. **Ölçüm modu:** Ölçüm'de Bel'e dokun:
   - Bul, Sar ve Oku arasında kaydır; klipler akıcı oynasın.
   - "Sık yapılan hatayı göster"i dene.
   - Cetveli kaydırarak değer gir, kaydet; sonuç ekranı çıksın.
   - Telefonda "Animasyonları kaldır" açıksa klip kendiliğinden oynamasın, Oynat düğmesi görünsün.
4. **Yemek ekle:**
   - (+) → Öğün.
   - Arama ekranı tam ekran açılsın, favorilerin üstte dursun.
   - Bir yemekte "Gram"ı seç; cetvel çıksın, kaydırınca kalori değişsin.
5. **İki tema ve simgeler:**
   - Daha → Görünüm'den Gün ve Gece arasında geç.
   - Daha listesindeki simgeler, alt menü ve Bugün kutuları iki temada da net ve okunaklı olsun.
   - Profil kartındaki yolculuk çubuğu doğru yüzdeyi göstersin.

## Bilinen eksikler

- **3B klipler şimdilik 4 temel bölgede** (bel, karın, kalça, boyun). Diğer 7 bölgede Bul, Sar ve Oku adımları yakın çekim fotoğrafla gösteriliyor. Kliplerinin çekimi bilgisayarda yaklaşık 3–4 saat sürer.
- **"Sık yapılan hata"** klip değil, durağan yanlış örnek görseliyle gösteriliyor.
- **Yayın:** 1.13.0 yalnızca bilgisayarda. GitHub'a gönderilmedi, etiket ve APK yok. İstersen bir sonraki adımda yayımlarım.
