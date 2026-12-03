# Ölçüm yeniden tasarımı (R6'nın ayrıntısı)

Kullanıcı (3 Aralık): "Ölçümdeki anlatım kartları berbat olmuş, anlaşılmıyor. Veri girişi kötü."
Referans taslak: `docs/tasarim/yeni/olcum-taslak.html` ve `olcum-taslak.png`; 3 ekran, Gece teması, Gün teması aynı yapıda. Bu belge YENIDEN_TASARIM.md §4b'yi (3B klipler) tamamlar. Çakışırsa bu belge geçerli.

## Şu anki sorunlar (koordinatör, ekran görüntüleriyle)

1. **Öğrenmek ile girmek aynı alt sayfada.** Bel sayfasında önce üç küçük görsel ve uzun metin var, sonra bir "Kaydırmalı kartlar" düğmesi, en altta iki sayı kutusu ve klavye. Kullanıcı ne yapacağını bilemiyor.
2. **Hikâye kartları:**
   - 1. ve 2. kartın görseli aynı.
   - Görselde kaburga ve kalça kemiği işaretli değil; "ortası" gösterilmiyor.
   - Metin uzun, görsel anlatmıyor.
3. **Tarih:** "12/03/2026" Amerikan biçiminde, tarayıcının kendi tarih kutusu.
4. **İki ölçüm kutusu:** "1. ölçüm" ve "2. ölçüm" yeni başlayanı şaşırtıyor.
5. **Ana Ölçüm sayfası:** Anahtarlar ve açıklamalar kalabalık ("Tüm ölçüler", "İlk ölçümle karşılaştır").

## Yeni akış: öğren → ölç → sonuç

Bir bölgeye dokunmak ya da "Ölçü günü başlat" tam ekran **ölçüm modunu** açar. Alt sayfa kullanılmaz.

### 1. Öğren (taslakta 1. ekran)

- **Görsel:** Üstte tam genişlikte 3B görsel ya da döngülü klip, ekranın %50'si.
- **Üç adım:** Görselin altında üç adım çipi: **1 Bul · 2 Sar · 3 Oku**. Her adımın kendi görseli ya da klip bölümü var; üçü aynı görsel olamaz.
  - **Bul:** Mezura yok. Kemik noktaları parlayan sarı noktalar ve etiketler ("Son kaburga", "Kalça kemiği"). Aradaki ortayı gösteren yeşil kesikli çizgi. Bel dışındaki bölgelerde o bölgenin nirengi noktaları: boyun için gırtlak altı, kalça için kalçanın en geniş yeri, uyluk için kasık çizgisinin 5 cm altı…
  - **Sar:** Mezura önden sarılır, yere paralel. Yeşil "yatay" çizgisi ve "arkada da aynı yükseklik" yazısı. Klipte kamera hafifçe yana döner, arka da görünür.
  - **Oku:** Nefes ver animasyonu (karın hafifçe iner), okuma noktası parlar. Metin: "Nefesini ver, sıkmadan oku".
- **Metin:** Her adımda **tek büyük cümle** (26 px) + bir küçük cümle. Daha fazlası yok.
- **"Sık yapılan hatayı göster":** Aynı görselde yanlışı oynatır (şerit eğik → kırmızı → düzelir; nefes tutma → kırmızı işaret), sonra geri döner.
- **Gezinme:** "Sonraki: Sar" ve "Sonraki: Oku", sonra "Ölçmeye geç". Kaydırma ve dokunma da çalışır.
- **Tekrar izleme:** Bölgeyi daha önce ölçtüysen Öğren adımı atlanır; üstte "Nasıl ölçülür?" bağlantısı kalır. İlk ölçümde zorunlu ama hızlı geçilebilir.
- **Görseller:** Blender'da üretilir (`tools/manken/`): her bölge için Bul, Sar, Oku ve Yanlış kareleri/klipleri. Gece ve Gün zemini. Nirengi noktaları ve etiketler görselin üstüne HTML ile konur (Türkçe metin görsele gömülmez). Konumlar `manken.json`'daki yakın çekim kamerasından hesaplanır.

### 2. Ölç (taslakta 2. ekran)

- **Üst kısım:** Küçük görsel (o bölgenin "Sar" karesi), altında soru: "Belin kaç cm?".
- **Sayı girişi:**
  - Büyük sayı (88 px, ince).
  - Altında yatay **cetvel seçici**: 0,5 cm adım, her 5 cm'de rakam, titreşim. Kurulumdaki bileşenin aynısı.
  - Cetvel, son değerden başlar; ilk ölçümde bölgenin profilden tahmini değerinden.
- **Hayalet işaret:** Cetvelde "geçen sefer 121,5" ince çizgiyle görünür.
- **Elle yaz:** Sayıya dokununca klavye açılır.
- **Tarih çipi:** "Bugün, 3 Aralık". Dokununca Türkçe takvim alt sayfası açılır; tarayıcının tarih kutusu kullanılmaz. Biçim her yerde "3 Aralık 2026".
- **"İkinci kez ölç" anahtarı:**
  - Kapalıyken tek değer.
  - Açıkken ikinci cetvel çıkar, ortalama alınır.
  - İki ölçüm 1 cm'den fazla farklıysa nazikçe üçüncüyü önerir.
- **Kaydet:** Birincil düğme.
- **Mantık uyarısı:** Değer önceki ölçümden 8 cm'den fazla farklıysa "Emin misin? Geçen sefer 121,5'ti" sorusu çıkar. Bu uyarı yazım hatalarını yakalar.

### 3. Sonuç (taslakta 3. ekran)

- **Başlık (Unbounded):** Duruma göre:
  - İncelme: "Belin incelmeye devam ediyor".
  - İlk ölçüm: "İlk ölçün kaydedildi".
  - Artış: "Bu kez +1 cm; tek ölçüm su ve yemekten oynayabilir" (suçlamasız).
- **Değişim:** Büyük sayı (yeşil ya da nötr) ve küçük satır: "geçen aya göre, başlangıçtan −5,5 cm".
- **Grafik:** Mini çizgi grafik.
- **Ölçü gününde:**
  - Üstte 4 parçalı ilerleme.
  - Düğme: "Sıradaki: Karın".
  - En sonda özet ekranı: 4 bölgenin değişimi, bel/boy oranı, yağ oranı (Navy + RFM) güncellemesi, kilometre taşı varsa kutlama.

## Ana Ölçüm sayfası

- **Manken bölümü:**
  - Üstte 3B manken; bölge etiketleri dokunulabilir.
  - Mankenin üstünde iki küçük bölmeli seçici: "Temel 4 / Tümü" ve "Bugün / İlk ölçüm".
  - Anahtar satırları ve açıklama paragrafları kalkar.
- **Ölçülerim:**
  - Satırlarda bölge adı, son tarih ("1 Ara"), son değer + birim, değişim (yeşil/nötr) ve küçük çizgi grafik.
  - Boş satır: "Ölç" düğmesi.
- **Düğme:** Tek birincil "Ölçü günü başlat". Son ölçü günü 14 günden eskiyse vurgulu.
- **"Doğru ölçü için" kartı:** Kalkar. Bilgisi Öğren adımlarının içinde zaten var.

## Kabul

- **Test:** Duman testine "Ölçüm modu: bel → Bul/Sar/Oku (3 farklı görsel) → cetvelle 117,5 → Kaydet → sonuç ekranı −1,0 cm" adımı eklenir. Klavye açılmadan değer girilebilmeli.
- **Tarih biçimi:** Uygulamanın hiçbir yerinde `input[type=date]` görünmez (test). Tarihler Türkçe biçimde.
- **Görsel denetim:** Her temel bölge için Bul, Sar, Oku görselleri birbirinden farklı (test: dosya özeti ya da yol farklı).
- **Görüntüler:** İki tema, telefon ve tablet: `docs/tasarim/yeni/ekran/olcum-*`.
