# Denge yeniden tasarım (Prompt R)

Kullanıcı (1 Aralık): "Tasarımı hiç beğenmedim. Her sayfayı elden geçir, değiştir, güzelleştir. İlk kayıt kısmı berbat, sorular berbat. Adım verisini Health'ten çekiyoruz ama göstermiyoruz. APK'da tam ekran yok, saat ve pil uygulamanın üstüne biniyor."

Seçilen yön: **A + B karışık.**
- Koyu tema "Gece": premium; Oura ve Whoop havası.
- Açık tema "Gün": ferah ve renkli.

Aynı yerleşim, iki ayrı karakter.

Referans taslaklar (tarayıcıda aç):
- `docs/tasarim/yeni/a.html`: Gece. Bugün ve kurulumun kilo sorusu.
- `docs/tasarim/yeni/b.html`: Gün. Aynı iki ekran.
- `yonler.png`: ikisi yan yana.

Bu belge `docs/kimlik/KIMLIK.md` ("Mezura") yerine geçer. Mezura şeridi, "gölge yok, degrade yok" ve "kart yok" kuralları **kalkıyor**. Kullanıcı o görünümü beğenmedi.

Kalanlar:

- **Birim kuralı:** Her sayı biriminin yanında.
- **Yazım kuralı:** Ara nokta yok, büyük harfli etiket yok, emoji yok.
- **Erişilebilirlik:** AA kontrast, %200 yazı, azaltılmış hareket.
- **Kırmızı:** Yalnızca güvenlik uyarısında kullanılır.

## 0. Önce: tam ekran ve güvenli alan (APK)

KOORDINATOR_NOTLARI'ndaki "Tam ekran bozuk" notu. Durum çubuğu (saat, pil) ve alt jest çizgisi hiçbir içeriğin üstüne binmeyecek. Durum çubuğu simgeleri temaya göre açık ya da koyu olacak, durum çubuğunun arka planı uygulama zemininin rengini alacak. Bunu R'nin ilk commit'i olarak yap.

## 1. Tasarım sistemi

### Yazı

- **Font:** Onest, değişken; iki tema da bunu kullanır (karşılama Unbounded, bkz. aşağı). Dosyalar `fonts/` altına; latin ve latin-ext toplam ~62 KB (Archivo 176 KB'tı). Archivo kalkar.
- **Gece teması:** Büyük rakamlar ince (250–300), başlıklar 600–650.
- **Gün teması:** Büyük rakamlar kalın (800), başlıklar 800.
- **Rakamlar:** Tablo rakamı (`tabular-nums`).

### Karşılama yazısı (kullanıcı seçimi: Unbounded, seçenek 3)

- **Font:** Selamlama yalnızca **Unbounded 600** ile yazılır, 30 px, `letter-spacing: -0.01em`, satır yüksekliği 1,05, iki satır: "Günaydın," / "Deniz". Görsel: `selam-secenekleri.png`, 3 numara. Instrument Serif **kullanılmaz** (kullanıcı beğenmedi).
- **Dosyalar:** `docs/tasarim/yeni/fontlar/unbounded-600-latin.woff2` (7,6 KB) ve `unbounded-600-latin-ext.woff2` (1,6 KB). Koordinatör ağırlığı 600'e sabitledi ve Türk alfabesi, rakamlar ve noktalama ile alt kümeledi; toplam ~9 KB. `fonts/` altına kopyala, latin-ext için `unicode-range: U+0100-02BA`. Lisans OFL (`UNBOUNDED-OFL.txt`).
- **Kullanım sınırı:** Bu font yalnızca karşılama için. Ayrıca kurulumun "Hoş geldin" başlığı, "Planın hazır" başlığı ve kilometre taşı kutlama başlıkları. Gövde ve rakamlar Onest'te kalır.
- **Gün teması:** Aynı font, renk #14201B.
- **Saate göre selamlama:**
  - 05:00–11:00 "Günaydın"
  - 11:00–17:00 "İyi günler"
  - 17:00–22:00 "İyi akşamlar"
  - 22:00–05:00 "İyi geceler"
- **Özel günler:** Kilometre taşı günü "Tebrikler"; uzun aradan sonra "Tekrar hoş geldin".
- **Ad yoksa:** Yalnız selamlama yazılır, virgül kullanılmaz.

### Renk

| Rol | Gece (koyu) | Gün (açık) |
|---|---|---|
| zemin | #0E1322 | #EFF3F1 |
| yüzey | rgba(255,255,255,.045) cam + 1 px rgba(255,255,255,.07) çerçeve, üstte iç parlaklık | #FFFFFF, gölge 0 6px 18px rgba(20,40,30,.06) |
| metin | #F2F4F8 | #14201B |
| soluk | #9AA3B8 | #5E6B66 |
| kalori | degrade #FF9A6B → #FF5E62 | düz #FF6B4A |
| adım ve hareket | #5BE49B | #22B573 |
| su | #7CC4FF → #3D8BFD | #3D8BFD |
| protein | #B48CFF → #8B5CF6 | #8B5CF6 |
| kilo ve ilerleme | #FFC857 | #F2A900 |
| birincil düğme | beyaz zemin, #0E1322 yazı | #14201B zemin, beyaz yazı |

- **Gece:** Ana göstergenin arkasında konu renginde yumuşak ışıltı var: `filter: blur(70px)` daire, opaklık .35–.55. Ekranda en fazla iki ışıltı.
- **Gün:** Konular kendi renginde dolu kutulardır; kutudaki yazı beyaz ve AA kontrastı tutmalı. Gerekirse ton koyulaştırılır.

### Şekil ve derinlik

- **Köşe yarıçapı:** büyük kart 30, kutu 24–26, düğme 20–22, liste satırı 16, çip için tam yuvarlak.
- **Gece:** Cam kartlar, ışıltılar, göstergelerde hafif parlama (`feGaussianBlur`).
- **Gün:** Beyaz kartlar, yumuşak gölge, renkli kutular. Ana kutunun köşesinde %12 beyaz büyük daire süsü olabilir.

### Bileşenler

- **Kalori göstergesi:**
  - Gece: 240° yay; ortada "1.202 kcal kaldı"; ucunda beyaz top; altta "yediğin" ve "hedefin".
  - Gün: Mercan dolu kart; "Bugün yiyebileceğin" ve büyük sayı; altında beyaz ilerleme çubuğu; "918 kcal yedin / Hedef 2.120 kcal".
- **Kutular (2 sütun):**
  - Adım: halka, "6.842 / 8.000 adım", "Saatinden, 09:40".
  - Su: bardak çubukları ya da halka, "1,5 / 3,3 L".
  - Tam genişlik: Protein (çubuk), Kilo (trend + mini çizgi grafik).
- **Liste satırı:** öğünler, ayarlar. Gece'de ince ayırıcı, Gün'de beyaz kart içinde.
- **Alt gezinme:**
  - Gece: yüzen cam çubuk; köşe 26; kenarlardan 12 px, güvenli alanın üstünde.
  - Gün: beyaz, üst köşeleri yuvarlak; ortada koyu yükseltilmiş "+" düğmesi (hızlı ekle: öğün, su, tartı, ölçü).
  - İki temada da sekmeler: Bugün, Öğünler, (+), İlerleme, Ölçüm. "Daha" sağ üstteki profil yuvarlağına taşınır (avatar → Daha sayfası).
- **Sayı seçici (cetvel):** Kurulumda ve tartı/ölçü girişinde klavye yerine yatay kaydırmalı cetvel. Ortada vurgu imleci, kenarlar maskeyle silinir, 0,1 adım, titreşimli. Altında küçük "elle yaz" bağlantısı klavyeyi açar. Boy için dikey cetvel.
- **Alt sayfa ve kart pencere (A2):** Yeni tokenlarla. Gece'de cam, Gün'de beyaz ve gölgeli.
- **Boş durumlar:** Konu renginde yuvarlak simge kutusu (Gün taslağındaki tartı kutusu gibi), tek cümle, tek düğme.
- **Hareket:**
  - Bugün açılışında gösterge ve halkalar dolar.
  - Sayı seçicide kaydırma titreşimi.
  - Kurulumda sorular arası yatay geçiş.
  - Azaltılmış harekette hepsi kapanır.

## 2. Kurulum: baştan

Şu anki 6 form sayfası kalkar. Kural:

- **Ekranda tek soru.** Büyük ve samimi; koç gibi konuşur.
- **Tek seçimli sorular** seçince 300 ms sonra kendiliğinden ilerler.
- **Sayılar** cetvel seçiciyle girilir.
- **Üst kısım:** üstte geri oku ve ilerleme çubuğu var; "3 / 12" sayacı opsiyonel.
- Her ekranda en fazla bir cümle açıklama.

### Ekranlar

1. **Hoş geldin:**
   - Logo ve tek cümle: "Hiç diyet yapmadıysan tam yerindesin."
   - Üç kısa madde: ne yediğini yaz, sabah tartıl, gerisini Denge hesaplar.
   - Düğme: "Başlayalım".
2. **"Sana nasıl seslenelim?"** Ad, isteğe bağlı; "Atla" görünür.
3. **"Cinsiyetin?"** İki büyük kart, simgeli. Kısa not: "Kalori hesabı için gerekiyor".
4. **"Kaç yaşındasın?"** Dikey çark seçici.
5. **"Boyun kaç?"** Dikey cetvel, cm.
6. **"Şu an kaç kilosun?"** Yatay cetvel (taslaktaki gibi). Not: "Tahmini yazabilirsin; ilk sabah tartısında düzeltiriz."
7. **"Hedefin kaç kilo?"**
   - Cetvel; altında sağlıklı BKİ bandı renkli şerit olarak.
   - Öneri çipi: "İlk durak: 108 kg (%10)". Dokununca o değere gider.
8. **"Neden kilo vermek istiyorsun?"** Hazır çipler, çoklu seçim:
   - sağlık
   - enerji
   - kıyafetler
   - çocuklarımla oynamak
   - kendimi iyi hissetmek
   - doktor önerdi
   
   Altında isteğe bağlı serbest metin. Zor günlerde koç bunu hatırlatır.
9. **"Günün nasıl geçiyor?"** Dört görsel kart:
   - Masa başı
   - Ayakta ve yürüyerek
   - Hareketli iş
   - Her gün spor
   
   Her kartın altında tek satır örnek. Bu seçim aktivite katsayısına eşlenir.
10. **"Akıllı saatin var mı?"**
    - Kartlar: Huawei, Samsung/Galaxy, Xiaomi, Garmin, diğeri, yok.
    - Seçince tek satırlık bilgi: "Adımlarını ve uykunu saatten alırız."
    - Bağlama rehberi (A2) şimdi ya da sonra açılabilir; "Sonra" görünür.
    - Seçim, Bugün'deki adım kutusunun boş durum metnini belirler.
11. **"Daha önce kalori saydın mı?"** İki kart: "Hayır, ilk kez" / "Evet". Bu seçim 4 haftalık programı belirler.
12. **"Bilmemiz gereken bir sağlık durumu var mı?"**
    - Çipler: şeker, tansiyon, böbrek, kalp, düzenli ilaç, hiçbiri.
    - Büyük "Hiçbiri" seçeneği.
    - Not: "Telefonundan çıkmaz; sadece hedefini güvenli ayarlamak için."
13. **"Ne hızla gitmek istersin?"**
    - Üç kart: Rahat, Dengeli (önerilen), Hızlı.
    - Her kartta Hall modelinden hesaplanan tahmini varış ayı ("Ekim 2027") ve günlük kalori ("2.120 kcal"). Kartlar arası farkı görmek motive eder.
14. **Hesaplama anı:** 1,5–2 sn.
    - "Planın hazırlanıyor": üç satır sırayla işaretlenir (harcaman, hedefin, programın).
    - Azaltılmış harekette anında geçer.
15. **"Planın hazır":**
    - Büyük günlük hedef.
    - Mini projeksiyon grafiği: bugünden hedefe beklenen yol, bant ile.
    - Üç küçük satır: protein, su, adım hedefi.
    - "Nasıl hesapladık?" bağlantısı kart pencereyi açar.
    - Düğme: "Hedefime söz veriyorum".
16. **Bildirim izni:** "Sabah tartı ve öğün hatırlatması ister misin?"
    - "Evet, hatırlat" Android iznini ister.
    - "Şimdilik hayır".
    - Sonra Bugün açılır.

**Kayıt ve yedek:**
- Kurulumun her adımı anında taslak olarak saklanır; uygulama kapanırsa kaldığı yerden döner.
- "Yedekten geri yükle" bağlantısı 1. ekranda küçük bir metin olarak durur.

## 3. Adım verisi (Health Connect)

Kullanıcı adımın göründüğünü görmüyor. Önce teşhis, sonra gösterim.

**Teşhis:**
- `saglikbag.js` / `hcVeri.js` adımı hangi alana yazıyor? Bugün bunu okuyor mu?
- Eşitleme açılışta ve uygulama öne gelince çalışıyor mu?
- Sahte 8.x eklentisiyle test et.
- Sorun varsa düzelt ve teste bağla: "HC'den 6.842 adım gelince Bugün'de 6.842 görünür".

**Bugün, adım kutusu:**
- Sayı ve hedef.
- Halka.
- Kaynak ve son eşitleme saati ("Saatinden, 09:40").
- Hareketten gelen kcal küçük satırda, hedefe eklendiyse o da yazar.

**Adım detayı (kutuya dokununca, alt sayfa):**
- Bugün: saat saat çubuk grafik (HC'de saatlik veri yoksa yalnız günlük toplam).
- Son 7 ve 30 gün: çubuk grafik.
- Ortalama ve en iyi gün.
- Uyarlanan adım hedefi: son 7 gün ortalaması + 500, en çok 10.000. Kademeli artış koçu.

**Boş durum:**
- Saat bağlı değilse: "Saatini bağla" düğmesi, A2 rehberini açar.
- Telefon adımı varsa onu göster.
- Hiçbiri yoksa elle gir.

**Diğer yerler:**
- İlerleme'ye "Hareket" kartı: haftalık ortalama adım trendi.
- Uyku ve nabız da benzer kutularla Ölçüm > Sağlık'ta.

## 4. Sayfa sayfa

Her sayfa için önce/sonra görüntüleri, iki tema, telefon ve tablet: `docs/tasarim/yeni/ekran/`.

- **Bugün:**
  - Selamlama (ad), tarih, seri çipi, profil yuvarlağı.
  - Kalori göstergesi.
  - Adım + su kutuları.
  - Protein.
  - Kilo kutusu (trend, değişim, "Tartı" hızlı girişi).
  - Öğünler.
  - Günün görevi: tek satır, tek dokunuş.
  - Haftalık kontrol kartı.
- **Öğünler:**
  - Gün şeridi (yatay tarih çipleri).
  - Öğün kartları; her biri kendi toplamıyla, yemekler satır olarak; "+ ekle".
  - "Dünkü gibi" çipi.
- **Yemek ekle:**
  - Arama tam ekran; son yediklerin ve favoriler ilk ekranda.
  - Porsiyon: büyük sayı + cetvel ya da adım düğmeleri.
  - El ölçüsü görselleri (avuç, yumruk, kaşık).
- **Ölçüm:**
  - 3B manken aynı kalır; çevresi yeni tokenlar.
  - Ölçü satırları büyük sayılarla.
  - "Ölçü günü" düğmesi.
  - Sağlık: uyku, nabız, tansiyon kutuları.
- **İlerleme:**
  - Üstte büyük kilo trend grafiği: Gece'de ışıltılı çizgi, Gün'de dolgu alan.
  - Dönem çipleri.
  - Başlangıç, şimdi ve toplam değişim tek satırda (2×2 kutu ızgarası kalkar).
  - Hedefe yolculuk: yay ya da çubuk + Hall tahmini.
  - Gerçek harcaman.
  - Hareket.
  - Kalori geçmişi.
- **Daha (profil yuvarlağından):**
  - Gruplu liste: Profil ve hedef, Hatırlatıcılar, Health Connect, Görünüm (tema ve simge), Yedek, Hakkında.
  - Her grup Gün'de beyaz kart, Gece'de cam kart.
- **Haftalık özet ve kart pencere:** Yeni renkler, Gece'de cam, Gün'de beyaz. Paylaşılan görsel de seçili temada.
- **Uygulama simgesi:** Değişmez (F6 / Mevcut / T6).

## 4b. Ölçüm anlatımı: hareketli 3B klipler (kullanıcı isteği, "premium his")

"Nasıl ölçülür" anlatımı durağan görsel yerine **kısa döngülü 3B animasyonla** yapılır. Mevcut MakeHuman → Blender hattı (`tools/manken/`) kullanılır.

**İçerik:** Her bölge için 2–4 sn'lik döngü. Önce bel, karın, kalça, boyun; sonra diğer 7 bölge.

**Bel klibinin akışı:**
1. Kamera mankene yakınlaşır.
2. Mercan şerit metre önden gelip bele sarılır, yatay kalır.
3. Şerit yere paralel olduğunu gösteren ince yeşil yatay çizgiyle hizalanır.
4. Nefes verme anında karın hafifçe iner ve şerit oturur.
5. Okuma noktası parlar.

**Yanlış örnek klipleri:** Kısa döngü. Şerit eğikse kırmızıya döner ve düzelir; nefes tutulursa kırmızı işaret çıkar.

**Teknik:**
- Biçim: MP4 (H.264, sessiz) ve WebM yedeği; `autoplay muted loop playsinline`.
- Çözünürlük: 720×720, 24 fps.
- Boyut: klip başına ≤ 250 KB.
- İlk kare `poster` olarak WebP.
- GIF kullanma (büyük ve bulanık olur).

**Davranış:**
- Tembel yükleme: yalnızca bölge kartı ya da kart pencere açılınca indirilir; service worker ilk açılışta indirmez, açıldıkça önbelleğe alır.
- Azaltılmış harekette yalnızca poster görünür, "Oynat" düğmesiyle izlenir.

**Yerleşim:**
- Ölçüm > bölge kartında üstte klip, altında 2–3 kısa adım.
- Kart pencere (A2) "nasıl ölçülür" hikâyesinin ilk kartı da bu klip.

**Gece, Gün ve test:**
- Gece'de klip zemini koyu, Gün'de açık. İki ayrı render alınır ya da saydam arka planlı WebM + CSS zemin kullanılır; hangisi daha küçükse onu seç.
- Test: her temel bölgenin klibi var, boyut sınırında; azaltılmış harekette otomatik oynamaz.

## 5. Kabul

- **Taslağa sadakat:** `a.html` / `b.html` ile aynı ekranın görüntüsü yan yana konduğunda aynı his: renkler, ölçek, boşluk, yazı ağırlığı. Farkları rapora yaz.
- **Testler:**
  - Bütün mevcut testler ve duman testi yeşil kalır; kimlik testleri yeni kurallara göre güncellenir.
  - Mezura ve "gölge yok" testleri kalkar; birim ve ara nokta testleri kalır.
  - Yeni testler: kurulumun her ekranında tek soru; cetvel seçici klavyesiz değer girer; HC adımı Bugün'de görünür; güvenli alan.
- **Performans:** İlk yük, Onest geldiği ve Archivo gittiği için küçülmeli. Açılış süresi < 1,5 sn.
- **Commit'ler:** Her bölüm ayrı commit: "R0 güvenli alan", "R1 tokenlar", "R2 kurulum", "R3 adım", "R4 Bugün" …
- **Sürüm ve rapor:** Bitince sürüm 1.13.0. Türkçe rapor ve `docs/SABAH_RAPORU.md`'nin yerine `docs/R_RAPORU.md`: telefon için 5 deneme maddesiyle.
