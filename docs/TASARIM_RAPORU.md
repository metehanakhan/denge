# Tasarım raporu — Prompt T (v1.2.0)

Uygulama ekran ekran gezildi; her ekran telefon (390×844) ve tablette (1280×800), koyu ve açık temada, boş (ilk gün) ve dolu (45. gün, `js/demo.js`) durumda görüntülendi. Yeni özellik eklenmedi; hesaplara ve veri modeline dokunulmadı. Görüntüleri yeniden üretmek için: `node tools/tasarim-cekim.mjs sonra [ekran…]`.

Önem: **Kritik** = okunmuyor / yanlış bilgi veriyor · **Orta** = anlamayı ya da kullanmayı zorlaştırıyor · **Cila** = premium hissi bozuyor.

## Özet

| Ekran | Kritik | Orta | Cila | Durum |
|---|---|---|---|---|
| Ortak katman | 0 | 6 | 2 | Düzeltildi (2 madde cihazda denenecek) |
| Kurulum (6 adım) | 0 | 1 | 2 | Düzeltildi (ertelenen var) |
| Bugün | 1 | 3 | 2 | Düzeltildi (ertelenen var) |
| Öğünler | 0 | 1 | 2 | Düzeltildi (ertelenen var) |
| Yemek ekle (arama, tek satır, porsiyon, barkod) | 0 | 2 | 2 | Düzeltildi (ertelenen var) |
| Tarif oluştur | 0 | 0 | 2 | Düzeltildi (ertelenen var) |
| Tarifler, haftalık menü, alışveriş | 0 | 1 | 0 | Düzeltildi (ertelenen var) |
| Vücut (manken, ölçü günü, fotoğraf) | 0 | 0 | 1 | Düzeltildi (ertelenen var) |
| Sağlık (tansiyon, nabız, uyku, tahlil, form) | 0 | 1 | 1 | Düzeltildi (ertelenen var) |
| İlerleme | 2 | 1 | 1 | Düzeltildi (ertelenen var) |
| Ev antrenmanı | 0 | 0 | 1 | Düzeltildi (ertelenen var) |
| Koç ve haftalık özet | 0 | 0 | 2 | Düzeltildi (ertelenen var) |
| Daha ve alt sayfaları | 0 | 0 | 2 | Düzeltildi (ertelenen var) |
| Doktor raporu | 1 | 1 | 1 | Düzeltildi |
| Tanıtım turları ve (?) açıklamaları | 1 | 2 | 1 | Düzeltildi |
| **Toplam** | **5** | **19** | **22** | |

## Ortak: tasarım dili ve paylaşılan katman

**Bulunan sorunlar**
- Orta — Boşluk, yazı, köşe ve süre değerleri dosyaya dağılmış ~300 sabit sayı; ritim ekrandan ekrana değişiyor.
- Orta — Basılı durum yalnızca ana düğmede; çip, liste satırı, seçenek dokununca tepki vermiyor, titreşim yok.
- Orta — Tembel yüklenen ekranlarda döner simge; içerik gelince ekran zıplıyor.
- Orta — Alt sayfa doğrusal kayıyor, arka plan bulanık değil; yay taşınca altta zemin görünmesi riski.
- Orta — Android geri tuşu ana ekranda tek basışta uygulamadan çıkıyor.
- Orta — Klavye açılınca alt sayfadaki alan ve Kaydet klavyenin altında kalabiliyor.
- Cila — Yer tutucu kontrastı 2,3–2,9; grafik eksen yazısı açık temada 4,2.
- Cila — Boş listelerde yalnızca gri metin; marka motifi yok.

**Yapılan değişiklikler**
- `css/app.css` başında tek tasarım dili: boşluk `--b-1…6` (4-8-12-16-24-32), yazı `--y-12…32`, köşe `--r-1/2/3`, derinlik `--golge-1/2/3` + `--isik`, ikon 22 px / çizgi 1,8, süre 150/220/320 ms, tek eğri + alt sayfalar için yay eğrisi. CSS ve JS içindeki satır içi stillerdeki sabit sayılar belirteçlere çevrildi (kalanlar: 1–3 px kenar/ofset, SVG içi ölçüler, dev sayaç `calc(--y-32 × n)`).
- Kartlar: üstten hafif ışık gradyanı + ince kenar + yumuşak gölge; açık temada kendi gölge değerleri. Tablette kart iç boşluğu 24 px.
- Dokunma: bütün basılabilir öğelerde %97 küçülme ve 6 ms titreşim (destekleniyorsa); devre dışı durum görünür; odak halkası her yerde.
- Hareket: sekme geçişinde 8 px kayma + solma; halka/çubuklar dolarak, büyük sayılar sayarak gelir (yalnızca ekran açılınca); alt sayfa yayla açılır, arka plan bulanıklaşır. `prefers-reduced-motion` açıkken hepsi kapalı (CSS + JS).
- Yükleme: döner simge yerine ekranın kabaca biçiminde iskelet kartlar.
- Boş durum: `bosDurum()` (mezura / manken / terazi / tabak çizimi + tek cümle + tek düğme) ve her `.bos-durum` listesinde CSS maskeli mezura motifi.
- Uzun açıklamalar: `devami()` — iki satır, "Devamı" yalnızca metin gerçekten taşarsa görünür.
- Android geri tuşu: alt sayfa ve tur kendi geçmiş kaydıyla kapanır; Bugün ekranında ilk basış "Çıkmak için bir kez daha geri bas" der, 2 sn içinde ikinci basış çıkar. Başka sekmedeyken geri Bugün'e döner. (Capacitor App eklentisi gerekmeden, geçmiş yığınıyla.)
- Klavye: `interactive-widget=resizes-content`; alt sayfada odaklanan alan ortaya kaydırılır, görünür alan değişince yeniden.
- Kontrast: yer tutucu ve grafik etiketleri iki temada ≥ 4,5 (ölçüm aşağıda).
- Araçlar: `js/demo.js` + `tools/demo-veri.mjs` (45 günlük tohumlu veri, ilk gün durumu), `tools/tarayici.mjs` (duman testiyle ortak sürücü), `tools/tasarim-cekim.mjs` (bu rapordaki görüntüler).

**Kontrast ölçümü (WCAG, kart zemini üzerinde)**

| Çift | Koyu | Açık |
|---|---|---|
| İkincil metin | 5,8 | 6,9 |
| Soluk metin | 5,1 | 6,2 |
| Vurgu (mercan) | 5,9 | 6,3 |
| Vurgu üstünde düğme yazısı | 6,8 | 6,3 |
| Grafik etiketi (önce → sonra) | 4,7 → 5,8 | 4,2 → 5,7 |
| Yer tutucu (önce → sonra) | 2,9 → 5,4 | 2,3 → 4,5 |
| İyi / uyarı / risk | 7,9 / 9,1 / 5,5 | 5,4 / 5,1 / 6,6 |

**Ertelenenler**
- Uzun kart listelerinde `content-visibility: auto` denendi, grafik genişliği ölçümünü bozduğu için yalnızca `.uzun-liste` satırlarına bırakıldı (şu an listeler ≤ 30 satır; kaydırma ölçümünde takılma görülmedi).
- Gerçek Android cihazda geri tuşu ve klavye davranışı denenmedi (başsız Chrome'da geçmiş yığını ile doğrulandı); `docs/TELEFON_TESTI.md` listesine eklenmeli.

## Kurulum (6 adım)

**Bulunan sorunlar**
- Orta — Adımlar arasında geçiş yok; ekran bir anda değişiyor ve hangi yöne gidildiği hissedilmiyor.
- Cila — Yer tutucu metin kontrastı 2,3–2,9; "Ana ekranda selamlamak için" zor okunuyor.
- Cila — 1. adımda Yaş alanı sola, 3. adımda Boy/Kilo ortaya hizalı.

**Yapılan değişiklikler**
- Adım değişince kısa kayma + solma (aynı adımda seçim yapınca tekrar oynamaz).
- Boşluk, yazı ve köşeler belirteçlere geçti; yer tutucu kontrastı ≥ 4,5.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/kurulum-once-telefon-koyu-bos.png) | [sonra](tasarim/kurulum-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/kurulum-once-telefon-koyu-dolu.png) | [sonra](tasarim/kurulum-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/kurulum-once-telefon-acik-bos.png) | [sonra](tasarim/kurulum-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/kurulum-once-telefon-acik-dolu.png) | [sonra](tasarim/kurulum-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/kurulum-once-tablet-koyu-bos.png) | [sonra](tasarim/kurulum-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/kurulum-once-tablet-koyu-dolu.png) | [sonra](tasarim/kurulum-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/kurulum-once-tablet-acik-bos.png) | [sonra](tasarim/kurulum-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/kurulum-once-tablet-acik-dolu.png) | [sonra](tasarim/kurulum-sonra-tablet-acik-dolu.png) |

**Ertelenenler**
- Yaş / Boy-Kilo hizası: 3. adımdaki büyük ortalı alanlar bilinçli vurgu; birini diğerine uydurmak tasarım kararı, koordinatöre bırakıldı.

## Bugün

**Bulunan sorunlar**
- Kritik — Görev kartında dört metin katmanı üst üste (hafta başlığı + amaç + gün başlığı + not); "ne yapmalıyım" kayboluyor.
- Orta — Telefonda başlık "Merhaba Meteh…" diye kesiliyor; tarih seçicinin 92 px sabit genişliği yer yiyor.
- Orta — Tablette kalori kartının yanı boş kalıyor; geniş kartlar ızgarada delik bırakıyor.
- Orta — Makro satırında "Karbonhidrat (?)" dar sütunda alt satıra düşüyor, rakamlar aynı hizada durmuyor.
- Cila — Su bardakları ve sebze-meyve kutuları arasında 4–6 px; küçük dizilerde 8 px altı.
- Cila — Kalori halkası, çubuklar ve büyük sayılar anında beliriyor; ekran cansız açılıyor.

**Yapılan değişiklikler**
- Görev kartı en fazla iki metin katmanı: haftanın 1. günü tanıtım ayrı, açık renkli bir kutuda tam görünür; 2.–7. günlerde tek satırlık üst başlığa iner. Günün notu "Bugünün amacı" açılır satırına taşındı.
- Tarih seçici sabit genişliğini bıraktı (dokunma hedefi 44 px korunarak); başlık tam görünüyor.
- Izgara "dense" akışla doldurulur: tablette kalori ve öneriler yan yana.
- Makro adları kendileri açıklama düğmesi (altı noktalı çizgi); (?) simgesi dar sütunda yer kaplamıyor.
- Bardak ve kutu aralığı 8 px; dokunma alanları komşuya taşmıyor.
- Sekmeye girince halka ve çubuklar dolarak, büyük sayılar sayarak gelir (yalnızca ekran açılışında; her kayıtta değil).

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/bugun-once-telefon-koyu-bos.png) | [sonra](tasarim/bugun-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/bugun-once-telefon-koyu-dolu.png) | [sonra](tasarim/bugun-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/bugun-once-telefon-acik-bos.png) | [sonra](tasarim/bugun-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/bugun-once-telefon-acik-dolu.png) | [sonra](tasarim/bugun-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/bugun-once-tablet-koyu-bos.png) | [sonra](tasarim/bugun-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/bugun-once-tablet-koyu-dolu.png) | [sonra](tasarim/bugun-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/bugun-once-tablet-acik-bos.png) | [sonra](tasarim/bugun-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/bugun-once-tablet-acik-dolu.png) | [sonra](tasarim/bugun-sonra-tablet-acik-dolu.png) |
| telefon · koyu · dolu · tam sayfa | [önce](tasarim/bugun-once-telefon-koyu-dolu-tam.png) | [sonra](tasarim/bugun-sonra-telefon-koyu-dolu-tam.png) |

**Ertelenenler**
- Tablette görev kartı tam genişlikte sağda boşluk bırakıyor; görev listesini iki sütuna bölmek kart yapısını değiştirir, bir sonraki tura.
- Kartın sırası (koç → kalori → sayaç → su …) değiştirilmedi; öncelik sırası KOORDINASYON §8 kararı.

## Öğünler

**Bulunan sorunlar**
- Orta — Özet kartında makro etiketi (?) yüzünden iki satıra bölünüyor; sütunlar kayıyor.
- Cila — Boş öğün kartı "Henüz eklenmedi" ile "… ekle" düğmesinde aynı şeyi iki kez söylüyor; dört boş kart ekranı uzatıyor.
- Cila — "Günü tamamla" altındaki açıklama ve öğrenme haftası notu üçer satır.

**Yapılan değişiklikler**
- Makro adları açıklama düğmesi; sütunlar hizalı.
- Boş öğünde yalnızca bütçe çubuğu ve "Kahvaltı ekle" düğmesi kalır.
- Açıklamalar tek cümleye indi: "Hepsini yazdıysan dokun; gerçek harcaman tamamlanmış günlerden hesaplanır."

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/ogunler-once-telefon-koyu-bos.png) | [sonra](tasarim/ogunler-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/ogunler-once-telefon-koyu-dolu.png) | [sonra](tasarim/ogunler-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/ogunler-once-telefon-acik-bos.png) | [sonra](tasarim/ogunler-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/ogunler-once-telefon-acik-dolu.png) | [sonra](tasarim/ogunler-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/ogunler-once-tablet-koyu-bos.png) | [sonra](tasarim/ogunler-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/ogunler-once-tablet-koyu-dolu.png) | [sonra](tasarim/ogunler-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/ogunler-once-tablet-acik-bos.png) | [sonra](tasarim/ogunler-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/ogunler-once-tablet-acik-dolu.png) | [sonra](tasarim/ogunler-sonra-tablet-acik-dolu.png) |
| telefon · koyu · dolu · tam sayfa | [önce](tasarim/ogunler-once-telefon-koyu-dolu-tam.png) | [sonra](tasarim/ogunler-sonra-telefon-koyu-dolu-tam.png) |

**Ertelenenler**
- "Önerilen pay" (1. hafta) ile "Öğün bütçesi" adları bilinçli farklı: öğrenme haftasında bütçe yok (KOORDİNASYON §8). Değiştirilmedi.

## Yemek ekle (arama, tek satır, porsiyon, barkod)

**Bulunan sorunlar**
- Orta — Öğün seçimi (tek seçim) ile kategori çipleri (gezinme) aynı görünüyor; hangisinin ne yaptığı anlaşılmıyor.
- Orta — Alt düğmeler iki satıra bölünüyor; "Tarif oluştur" tek başına alt satırda kalıyor.
- Cila — Tek satır alanının yer tutucusu dar ekranda "Tek satırla yaz: 2 yumu…" diye kesiliyor.
- Cila — "Son yenenler" boşken yalnızca gri metin.

**Yapılan değişiklikler**
- Öğün seçimi bölümlü denetim (segmented control) oldu; kategoriler çip olarak kaldı.
- Hızlı kalori / Kendi yemeğin / Tarif üç eşit kare düğme.
- Yer tutucu "2 yumurta, 1 simit, 2 çay" (alan etiketi ekran okuyucuya ayrıca söylenir).
- Boş listelerde tabak motifli boş durum.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/yemek-ekle-once-telefon-koyu-bos.png) | [sonra](tasarim/yemek-ekle-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/yemek-ekle-once-telefon-koyu-dolu.png) | [sonra](tasarim/yemek-ekle-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/yemek-ekle-once-telefon-acik-bos.png) | [sonra](tasarim/yemek-ekle-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/yemek-ekle-once-telefon-acik-dolu.png) | [sonra](tasarim/yemek-ekle-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/yemek-ekle-once-tablet-koyu-bos.png) | [sonra](tasarim/yemek-ekle-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/yemek-ekle-once-tablet-koyu-dolu.png) | [sonra](tasarim/yemek-ekle-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/yemek-ekle-once-tablet-acik-bos.png) | [sonra](tasarim/yemek-ekle-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/yemek-ekle-once-tablet-acik-dolu.png) | [sonra](tasarim/yemek-ekle-sonra-tablet-acik-dolu.png) |

Ek (telefon · koyu · dolu): yemek-ekle-porsiyon: [önce](tasarim/yemek-ekle-porsiyon-once-telefon-koyu-dolu.png) / [sonra](tasarim/yemek-ekle-porsiyon-sonra-telefon-koyu-dolu.png) · yemek-ekle-tek-satir: [önce](tasarim/yemek-ekle-tek-satir-once-telefon-koyu-dolu.png) / [sonra](tasarim/yemek-ekle-tek-satir-sonra-telefon-koyu-dolu.png)

**Ertelenenler**
- Barkod kamerası başsız tarayıcıda açılamadığı için görsel inceleme yalnızca kodla yapıldı.
- Porsiyon ve tek satır alt sayfaları yalnızca ortak katmandan (belirteçler, basılı durum, yay) yararlandı; ek görüntüler aşağıda.

## Tarif oluştur

**Bulunan sorunlar**
- Cila — "Ekle" düğmesi (44 px) yanındaki alandan (48 px) kısa; hiza bozuk.
- Cila — "Henüz malzeme yok." ne yapılacağını söylemiyor.

**Yapılan değişiklikler**
- "Ekle" tam boy düğme; alanla aynı hizada.
- Boş durum mezura motifiyle: "Malzemeleri yukarıya yaz ya da aşağıdan ara."

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/tarif-once-telefon-koyu-bos.png) | [sonra](tasarim/tarif-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/tarif-once-telefon-koyu-dolu.png) | [sonra](tasarim/tarif-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/tarif-once-telefon-acik-bos.png) | [sonra](tasarim/tarif-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/tarif-once-telefon-acik-dolu.png) | [sonra](tasarim/tarif-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/tarif-once-tablet-koyu-bos.png) | [sonra](tasarim/tarif-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/tarif-once-tablet-koyu-dolu.png) | [sonra](tasarim/tarif-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/tarif-once-tablet-acik-bos.png) | [sonra](tasarim/tarif-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/tarif-once-tablet-acik-dolu.png) | [sonra](tasarim/tarif-sonra-tablet-acik-dolu.png) |

**Ertelenenler**
- Sihirbazın 2.–4. adımları (pişmiş ağırlık, yağ, porsiyon) veri girişi gerektirdiği için görüntüye alınmadı; ortak katmandan yararlanıyorlar.

## Tarifler, haftalık menü, alışveriş

**Bulunan sorunlar**
- Orta — Haftalık menü tanıtımı altı satır; ana eylem ("Bu haftayı otomatik doldur") aşağı itiliyor.

**Yapılan değişiklikler**
- Tanıtım iki satıra indi, kalanı "Devamı" ile açılıyor (düğme yalnızca metin taşarsa görünür).

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/tarifler-once-telefon-koyu-bos.png) | [sonra](tasarim/tarifler-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/tarifler-once-telefon-koyu-dolu.png) | [sonra](tasarim/tarifler-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/tarifler-once-telefon-acik-bos.png) | [sonra](tasarim/tarifler-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/tarifler-once-telefon-acik-dolu.png) | [sonra](tasarim/tarifler-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/tarifler-once-tablet-koyu-bos.png) | [sonra](tasarim/tarifler-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/tarifler-once-tablet-koyu-dolu.png) | [sonra](tasarim/tarifler-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/tarifler-once-tablet-acik-bos.png) | [sonra](tasarim/tarifler-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/tarifler-once-tablet-acik-dolu.png) | [sonra](tasarim/tarifler-sonra-tablet-acik-dolu.png) |

Ek (telefon · koyu · dolu): tarifler-alisveris: [önce](tasarim/tarifler-alisveris-once-telefon-koyu-dolu.png) / [sonra](tasarim/tarifler-alisveris-sonra-telefon-koyu-dolu.png)

**Ertelenenler**
- Demo veride hazır haftalık plan yok; "dolu" görüntü planın kurulmadan önceki hâlidir. Plan ve alışveriş listesi ekran görüntüsü ek olarak alındı.

## Vücut (manken, ölçü günü, fotoğraf)

**Bulunan sorunlar**
- Cila — Rozet dili hantal: "17 Eki tarihinden beri toplam 22,5 cm inceldin".

**Yapılan değişiklikler**
- Rozet: "İlk ölçünden (17 Eki) bu yana 22,5 cm inceldin".
- Bu ekranda görülen kritik tur balonu sorunu (balon açıklama ve "Ölçü günü başlat" ile üst üste) Tanıtım turları bölümünde sayıldı ve düzeltildi.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/vucut-once-telefon-koyu-bos.png) | [sonra](tasarim/vucut-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/vucut-once-telefon-koyu-dolu.png) | [sonra](tasarim/vucut-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/vucut-once-telefon-acik-bos.png) | [sonra](tasarim/vucut-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/vucut-once-telefon-acik-dolu.png) | [sonra](tasarim/vucut-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/vucut-once-tablet-koyu-bos.png) | [sonra](tasarim/vucut-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/vucut-once-tablet-koyu-dolu.png) | [sonra](tasarim/vucut-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/vucut-once-tablet-acik-bos.png) | [sonra](tasarim/vucut-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/vucut-once-tablet-acik-dolu.png) | [sonra](tasarim/vucut-sonra-tablet-acik-dolu.png) |
| telefon · koyu · dolu · tam sayfa | [önce](tasarim/vucut-once-telefon-koyu-dolu-tam.png) | [sonra](tasarim/vucut-sonra-telefon-koyu-dolu-tam.png) |

Ek (telefon · koyu · dolu): vucut-olcu-gunu: [önce](tasarim/vucut-olcu-gunu-once-telefon-koyu-dolu.png) / [sonra](tasarim/vucut-olcu-gunu-sonra-telefon-koyu-dolu.png)

**Ertelenenler**
- Manken etiketleri 9,5 px (SVG ölçeği); büyütmek noktaları birbirine bindirir, manken çizimi yeniden ele alınmadan yapılmadı.

## Sağlık (tansiyon, nabız, uyku, tahlil, form)

**Bulunan sorunlar**
- Orta — Yer tutucu "120 / 80" düşük kontrastla girilmiş değer gibi görünüyor.
- Cila — Ölçüm talimatı üç satır, form alanlarını aşağı itiyor.

**Yapılan değişiklikler**
- Yer tutucular "ör. 120", "ör. 80"; kontrast ≥ 4,5.
- Talimat iki satır + "Devamı".

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/saglik-once-telefon-koyu-bos.png) | [sonra](tasarim/saglik-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/saglik-once-telefon-koyu-dolu.png) | [sonra](tasarim/saglik-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/saglik-once-telefon-acik-bos.png) | [sonra](tasarim/saglik-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/saglik-once-telefon-acik-dolu.png) | [sonra](tasarim/saglik-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/saglik-once-tablet-koyu-bos.png) | [sonra](tasarim/saglik-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/saglik-once-tablet-koyu-dolu.png) | [sonra](tasarim/saglik-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/saglik-once-tablet-acik-bos.png) | [sonra](tasarim/saglik-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/saglik-once-tablet-acik-dolu.png) | [sonra](tasarim/saglik-sonra-tablet-acik-dolu.png) |

**Ertelenenler**
- Nabız, uyku, tahlil ve form alt sayfaları yalnızca ortak katmandan yararlandı.

## İlerleme

**Bulunan sorunlar**
- Kritik — Tek tartıda grafik neredeyse boş: 90–130 ekseninde sol kenarda tek nokta.
- Kritik — "3 ay" seçiliyken eksen geleceğe uzanan bir hafta (30 Kas – 6 Ara).
- Orta — Hedef (88 kg) veriden uzakken ekseni hedefe kadar açıyor; 45 günlük trend üst şeride eziliyor.
- Cila — Tek tartıda "Noktalar tartıların, çizgi trend" açıklaması anlamsız.

**Yapılan değişiklikler**
- Tek ölçümde nokta ortada, dar eksen (±2 kg), değer etiketi ve altında "2–3 tartıdan sonra trend çizgin oluşur." Ölçü grafiği de aynı.
- Eksen bugünde biter; kısa veride geriye (geçmişe) uzar, geleceğe değil.
- Hedef verinin uzağındaysa eksene katılmaz; sağ altta "Hedef 88 kg ↓" etiketi. Trend artık grafiğin tamamını kullanıyor.
- Açıklama yalnızca en az 2 tartı varken.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/ilerleme-once-telefon-koyu-bos.png) | [sonra](tasarim/ilerleme-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/ilerleme-once-telefon-koyu-dolu.png) | [sonra](tasarim/ilerleme-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/ilerleme-once-telefon-acik-bos.png) | [sonra](tasarim/ilerleme-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/ilerleme-once-telefon-acik-dolu.png) | [sonra](tasarim/ilerleme-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/ilerleme-once-tablet-koyu-bos.png) | [sonra](tasarim/ilerleme-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/ilerleme-once-tablet-koyu-dolu.png) | [sonra](tasarim/ilerleme-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/ilerleme-once-tablet-acik-bos.png) | [sonra](tasarim/ilerleme-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/ilerleme-once-tablet-acik-dolu.png) | [sonra](tasarim/ilerleme-sonra-tablet-acik-dolu.png) |
| telefon · koyu · dolu · tam sayfa | [önce](tasarim/ilerleme-once-telefon-koyu-dolu-tam.png) | [sonra](tasarim/ilerleme-sonra-telefon-koyu-dolu-tam.png) |

**Ertelenenler**
- Kalori çubuk grafiği ve çay/ekmek mini grafikleri dokunulmadı (sorun bulunmadı).

## Ev antrenmanı

**Bulunan sorunlar**
- Cila — Artı/eksi ve hareket düğmeleri basınca tepki vermiyor; alt sayfa doğrusal açılıyor.

**Yapılan değişiklikler**
- Basılı küçülme + titreşim, yaylı alt sayfa, belirteçler (ortak katman).

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/antrenman-once-telefon-koyu-bos.png) | [sonra](tasarim/antrenman-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/antrenman-once-telefon-koyu-dolu.png) | [sonra](tasarim/antrenman-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/antrenman-once-telefon-acik-bos.png) | [sonra](tasarim/antrenman-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/antrenman-once-telefon-acik-dolu.png) | [sonra](tasarim/antrenman-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/antrenman-once-tablet-koyu-bos.png) | [sonra](tasarim/antrenman-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/antrenman-once-tablet-koyu-dolu.png) | [sonra](tasarim/antrenman-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/antrenman-once-tablet-acik-bos.png) | [sonra](tasarim/antrenman-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/antrenman-once-tablet-acik-dolu.png) | [sonra](tasarim/antrenman-sonra-tablet-acik-dolu.png) |

**Ertelenenler**
- Ekran zaten tek odaklı (dev sayaç); içerik değiştirilmedi.

## Koç ve haftalık özet

**Bulunan sorunlar**
- Cila — Boş haftada istatistik rakamları farklı genişlikte; satırlar titriyor.
- Cila — Koç notu ve içgörü kartları sayfa zemininden zor ayrılıyor.

**Yapılan değişiklikler**
- Bütün rakamlar eşit genişlikte (tabular-nums gövdede).
- Kartlarda üstten ışık + ince kenar; alt sayfa arka planı bulanık.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/koc-once-telefon-koyu-bos.png) | [sonra](tasarim/koc-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/koc-once-telefon-koyu-dolu.png) | [sonra](tasarim/koc-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/koc-once-telefon-acik-bos.png) | [sonra](tasarim/koc-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/koc-once-telefon-acik-dolu.png) | [sonra](tasarim/koc-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/koc-once-tablet-koyu-bos.png) | [sonra](tasarim/koc-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/koc-once-tablet-koyu-dolu.png) | [sonra](tasarim/koc-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/koc-once-tablet-acik-bos.png) | [sonra](tasarim/koc-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/koc-once-tablet-acik-dolu.png) | [sonra](tasarim/koc-sonra-tablet-acik-dolu.png) |

Ek (telefon · koyu · dolu): koc-eger: [önce](tasarim/koc-eger-once-telefon-koyu-dolu.png) / [sonra](tasarim/koc-eger-sonra-telefon-koyu-dolu.png)

**Ertelenenler**
- Koç notu beş satır kalabiliyor: koçun haftalık ana mesajı, kısaltılmadı.

## Daha ve alt sayfaları

**Bulunan sorunlar**
- Cila — "Görünüm" ve "Yardım" satırlarında ampul ikonu; "Eğer–o zaman" ile aynı, anlam taşımıyor.
- Cila — Tasarım incelemesi için örnek veri yolu yoktu.

**Yapılan değişiklikler**
- Görünüm: ay/tema ikonu; Yardım: bilgi ikonu.
- Hakkında içinde, yalnızca ?demo=1 ile görünen "Demo veriyle doldur / İlk gün durumuna getir / Demo veriyi temizle".

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/daha-once-telefon-koyu-bos.png) | [sonra](tasarim/daha-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/daha-once-telefon-koyu-dolu.png) | [sonra](tasarim/daha-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/daha-once-telefon-acik-bos.png) | [sonra](tasarim/daha-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/daha-once-telefon-acik-dolu.png) | [sonra](tasarim/daha-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/daha-once-tablet-koyu-bos.png) | [sonra](tasarim/daha-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/daha-once-tablet-koyu-dolu.png) | [sonra](tasarim/daha-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/daha-once-tablet-acik-bos.png) | [sonra](tasarim/daha-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/daha-once-tablet-acik-dolu.png) | [sonra](tasarim/daha-sonra-tablet-acik-dolu.png) |
| telefon · koyu · dolu · tam sayfa | [önce](tasarim/daha-once-telefon-koyu-dolu-tam.png) | [sonra](tasarim/daha-sonra-telefon-koyu-dolu-tam.png) |

**Ertelenenler**
- Profil, Hesaplamalar, Hatırlatmalar, Health Connect alt sayfaları tek tek görüntülenmedi; ortak katmandan yararlanıyorlar.

## Doktor raporu

**Bulunan sorunlar**
- Kritik — Koyu temada rapor başlığı beyaz kâğıtta beyaz yazı; yazdırılan PDF'te de görünmüyor.
- Orta — Önizleme yatay kaydırma istiyor (en az 520 px genişlik), sayfanın tamamı görülemiyor.
- Cila — "Dosya olarak paylaş" iki satıra bölünüyor.

**Yapılan değişiklikler**
- Rapor başlıkları temadan bağımsız koyu (#111).
- Önizleme kâğıt gibi: A4 sayfası kutunun genişliğine küçülür, gölgeli kenar.
- Düğme "Paylaş".

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/rapor-once-telefon-koyu-bos.png) | [sonra](tasarim/rapor-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/rapor-once-telefon-koyu-dolu.png) | [sonra](tasarim/rapor-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/rapor-once-telefon-acik-bos.png) | [sonra](tasarim/rapor-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/rapor-once-telefon-acik-dolu.png) | [sonra](tasarim/rapor-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/rapor-once-tablet-koyu-bos.png) | [sonra](tasarim/rapor-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/rapor-once-tablet-koyu-dolu.png) | [sonra](tasarim/rapor-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/rapor-once-tablet-acik-bos.png) | [sonra](tasarim/rapor-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/rapor-once-tablet-acik-dolu.png) | [sonra](tasarim/rapor-sonra-tablet-acik-dolu.png) |

**Ertelenenler**
- Yok.

## Tanıtım turları ve (?) açıklamaları

**Bulunan sorunlar**
- Kritik — Vücut turunda balon açıklama metni ve "Ölçü günü başlat" düğmesiyle üst üste biniyor, okunmuyor.
- Orta — Balon hedefi göstermiyor (ok yok); alt menü ve üst bar yerleşimde hesaba katılmıyor.
- Orta — Android geri tuşu turu kapatmıyor.
- Cila — Makro (?) düğmeleri dar sütunda satır kırıyor (bkz. Bugün, Öğünler).

**Yapılan değişiklikler**
- Balon her zaman opak, en üst katmanda (z 400); önce hedefin altına konur, sığmıyorsa sayfa hedef üstte kalacak şekilde kaydırılır; yalnızca sayfa sonunda üste geçer. Uzun hedefte (manken) ışık balona yer bırakacak kadar uzanır.
- Balonda hedefi gösteren ok; yerleşim üst bar ile alt menü arasındaki görünür alana göre.
- Tur geçmişe bir kayıt ekler: geri tuşu turu kapatır ve görüldü sayar.
- Duman testine adım: üç tur adımında balon hedefle çakışmıyor ve ekranda; geri tuşu kapatıyor.

**Önce / sonra**

| Görünüm | Önce | Sonra |
|---|---|---|
| telefon · koyu · boş | [önce](tasarim/tur-once-telefon-koyu-bos.png) | [sonra](tasarim/tur-sonra-telefon-koyu-bos.png) |
| telefon · koyu · dolu | [önce](tasarim/tur-once-telefon-koyu-dolu.png) | [sonra](tasarim/tur-sonra-telefon-koyu-dolu.png) |
| telefon · açık · boş | [önce](tasarim/tur-once-telefon-acik-bos.png) | [sonra](tasarim/tur-sonra-telefon-acik-bos.png) |
| telefon · açık · dolu | [önce](tasarim/tur-once-telefon-acik-dolu.png) | [sonra](tasarim/tur-sonra-telefon-acik-dolu.png) |
| tablet · koyu · boş | [önce](tasarim/tur-once-tablet-koyu-bos.png) | [sonra](tasarim/tur-sonra-tablet-koyu-bos.png) |
| tablet · koyu · dolu | [önce](tasarim/tur-once-tablet-koyu-dolu.png) | [sonra](tasarim/tur-sonra-tablet-koyu-dolu.png) |
| tablet · açık · boş | [önce](tasarim/tur-once-tablet-acik-bos.png) | [sonra](tasarim/tur-sonra-tablet-acik-bos.png) |
| tablet · açık · dolu | [önce](tasarim/tur-once-tablet-acik-dolu.png) | [sonra](tasarim/tur-sonra-tablet-acik-dolu.png) |

Ek (telefon · koyu · dolu): tur-bugun: [önce](tasarim/tur-bugun-once-telefon-koyu-dolu.png) / [sonra](tasarim/tur-bugun-sonra-telefon-koyu-dolu.png) · soru: [önce](tasarim/soru-once-telefon-koyu-dolu.png) / [sonra](tasarim/soru-sonra-telefon-koyu-dolu.png)

**Ertelenenler**
- Yok.


---

## Prompt V (+ V-ek): Vücut ekranı — 3B manken ve "nasıl ölçülür" (v1.3.0)

Görseller, karşılaştırmalar, GIF'ler ve doğrulama: [tasarim/vucut3d/](tasarim/vucut3d/README.md). Lisans: [LISANSLAR.md](LISANSLAR.md).

**Bulunan sorunlar (önceki düz SVG manken)**
- Kritik — Manken gerçek ölçülerle değil, BKİ'den türetilmiş çizgi yollarıyla şekil alıyordu; kilo verdikçe değişim görünmüyordu.
- Orta — "Nasıl ölçülür" yalnızca yazıyla anlatılıyordu; doğru ve yanlış ölçümün görsel örneği yoktu.
- Orta — "Başlangıç: açık" düğmesinin ne yaptığı anlaşılmıyordu.
- Orta — Ölçü değerleri mankenin üstüne yazılıyordu; dokunma hedefleri küçük ve sıkışıktı.
- Cila — Tek ölçüm girişi vardı; tekrar ölçmeye ve ortalama almaya yönlendirme yoktu.

**Yapılan değişiklikler**
- Varlık hattı `tools/manken/` (yalnızca derleme aracı): MakeHuman CC0 gövdesi; cinsiyet/yaş/kilo makroları ve çevre hedefleri, başvuru çevre eğrilerine Newton çözümüyle oturtuldu. 32 varyant (2 cinsiyet × 16 BKİ seviyesi, 20–42). Blender Cycles ile her biri 12 açıdan render edildi; mat kil malzeme, 3 noktalı ışık, tene oturan koyu şort/üst (shader maskesi).
- Uygulama (`js/manken.js`): Katmanlı görünüm (render şeridi + SVG halkalar). Halkalar her varyantın 3B elipsinden Blender kamerasıyla aynı formülle izdüşürülüyor; önde düz, arkada kesikli. İki yanda çakışmasız, çıkış çizgili etiketler var (≥ 12 px); etikete ya da halkaya dokununca bölge kartı açılıyor.
- Varyant seçimi: Ölçüler (yoksa BKİ) en yakın iki varyantı oranlı karıştırıyor; 1–2 kg'lık değişim de mankene yansıyor.
- Döndürme: Sürüklemeyle 12 açı arasında dönüyor, eylemsizlikten sonra en yakın açıya oturuyor. Hareketi azalt açıksa Ön / Yan / Arka düğmeleri çıkıyor.
- Zaman ve hedef: Kaydırıcıyla ilk kayıttan bugüne gezilebiliyor; sonda soluk "Hedefteki sen · tahmini" duruyor, etiketlerde ≈ değerler var.
- İncelme animasyonu: Yeni tartı ya da ölçüden sonra Vücut açılınca 1,2 sn'lik çapraz geçiş oynuyor; halkalar daralıyor, fark etiketleri uçuyor (küçülme yeşil, artış nötr) ve kısa titreşim veriliyor.
- "İlk ölçümle karşılaştır" anahtarı: İlk hâlin kesikli silueti (şerit alfasından yürüyen karelerle) ile yeşil/mercan fark halkaları ve etiketleri gösteriyor.
- Bölge kartı: Doğru yakın çekimde gerçek 3B mezura (1,5 cm, mm çizgili, metal uç) ve anatomik işaretler var, altında küçük "yanlış" örneği. Kartta 3 adım, sık yapılan hata ve neden önemli satırları var. "İki kez ölç" alanı ortalamayı kendisi alıyor; iki ölçüm 1 cm'den fazla ayrışırsa üçüncü alan açılıyor.
- Ölçü günü: Önce 4 temel bölge soruluyor, sonra isteğe bağlı olarak kalan 7 bölge.
- Performans: Animasyonlar yalnızca transform/opacity ile. Şeritler `decode()` ile önceden çözülüyor; bellekte en çok 4 şerit tutuluyor.
- Yük: İlk yük 2 şerit + JSON ≈ 280 KB (sınır 800 KB). Şeritler ilk görüntülemede SW önbelleğine giriyor; JSON önceden önbellekte.
- Testler: `tests/manken.test.mjs` (varyant seçimi, karışım, izdüşümün Blender'la birebir aynı olması, demo veride zamanla incelme, kontur, paket bütçesi) ve duman testine 3B manken adımı eklendi.

**Ertelenenler / bilinen sapmalar**
- Omuz çevresi A-pozu yüzünden modelde %15–20 büyük; ön kol yüksek BKİ'de %15–25 ince, çünkü MakeHuman'da ön kol hedefi yok. Halka konumları doğru, değerler doğrulama tablosunda işaretli.
- Hacimden ölçülen BKİ, yüksek seviyede etiketin %8–10 altında kalıyor. Varyant etiketi çevre eşdeğeri BKİ'dir.
- Demo veride 45 günde 6 kg kayıp (BKİ 34 → 32,3) mankende ~1,5 seviyelik incelme yapıyor: görünür ama ince. İlk ölçümle karşılaştır açıkken fark belirgin.
- Yakın çekimler koyu temada da nötr kil tonunda kalıyor; renk filtresi mercan şeridi de boyayacağı için uygulanmadı.
- "Yanlış" bel çekiminde şeridin üst üste bindiği uçta küçük bir kabarıklık var (cila).
- Eller MakeHuman'ın varsayılan açık parmaklı pozunda; poz değiştirmek iskelet (rig) gerektirir.
- Toplam varlık 4,1 MB (Prompt V'nin 3 MB sınırının üstünde): V-ek'in 16 seviye × 12 açı isteğiyle büyüdü. Yalnızca gereken 2 şerit iniyor.

---

# Tur 2 — kalanlar ve koordinatör kararları (Prompt T2)

Görüntüler artık **2x** (deviceScaleFactor 2) ve `docs/tasarim/tur2/` altında (`node tools/tasarim-cekim.mjs once|sonra [ekran…] [--cihaz telefon|tablet|tablet1180] [--tema koyu|acik] [--durum bos|dolu]`). Tur 1 görüntüleri `docs/tasarim/` altında kaldı. Yeni özellik eklenmedi; hesaplara ve veri modeline dokunulmadı.

## Özet (Tur 2)

| Madde | Durum |
|---|---|
| 0. Görüntüler 2x | ✅ tools/tasarim-cekim.mjs (deviceScaleFactor 2, süzgeçler, tur2 klasörü, inceleme ekranları) |
| 8. Demo veri tutarlılığı | ✅ |
| 1. Form hizası | ✅ |
| 2. Tablet Bugün iki sütun | ✅ |
| 5. Ev antrenmanı çizimleri | ✅ |
| 6. Haftalık menü boş durumu | ✅ |
| 7. Besin renk noktaları açıklaması | ✅ |
| İncelenmeyen ekranlar (Daha, Sağlık, Tarif 2–4, Yemek ekle) | ✅ 2 düzeltme |
| 3–4. Manken etiketleri ve halka kalabalığı | ✅ Prompt V (+ V-ek) ve V2'de yapıldı: 4 temel halka + "Tüm ölçüler", etiketler sahne dışında |
| V2 kalıntıları | ✅ Koordinatör onayladı (ef1e6b4): şort ön çıkıntısı büyük ölçüde gitti, pazu/omuz yumrusu düzeldi |
| Geri tuşu ve klavye | Telefonda denenecek: TELEFON_TESTI "Kimlik Mezura (1.11.0)" bölümü |
| Kalan görsel cila | Prompt G'ye taşındı (kimlik "Mezura"): eski görünüm cilalanmadı, yeni dille yeniden yapıldı; önce/sonra `docs/tasarim/kimlik/` |

## 0 ve 8. Çekim aracı ve demo veri

- Demo veri (`js/demo.js`) uygulamanın kendi önerileriyle tutarlı: 44 tamamlanmış günün 32'sinde kalori plan hedefinin ±%10'u, 34'ünde sodyum 2.000 mg hedefin %90–120'si; ortalamalar kalori %98, sodyum %111. Nasıl: daha hafif ve tuzu ölçülü Türk mutfağı kalıpları (pilav ve köfte artık gerçek porsiyonla; eskiden yemek kaşığı ve tek köfte yazılıyordu), akşam yemeği günün kalanına göre seçiliyor (gerçek kullanıcının Bugün'deki kalan kaloriye bakması gibi), kilo eğrisi planın %0,75/hafta açığıyla uyumlu (~0,85 kg/hafta; uyarlanabilir harcama − alınan ≈ plan açığı, böylece hedef alınana yakın çıkıyor). 45. gün: 120 → ~112,7 kg.
- README ve rapor görüntüleri bu veriyle yeniden çekilir (aşağıdaki "sonra" görüntüleri).

## 1. Form hizası

Tek kural: **değer solda, birim sağda, aynı yükseklik ve yazı boyutu**. Büyük ve ortalı "kahraman sayı" yalnızca tek değer girilen alt sayfalarda (Tartı gir, adım, dinlenme nabzı, tek bölge ölçüsü) ve sayaçlarda kalıyor.

- Kurulum boy, kilo ve hedef kilo alanları büyük/ortalı yazıdan normal forma geçti; Hızlı kalori ekle'deki "Kalori" alanı da (aynı sayfada üç alan daha var).
- Birim yazısı değerle aynı boyutta (16 px), ikincil renkte.
- Diğer formlar (Profil, Kan tahlili, Form testi, Su ayarları, tarif malzemeleri) zaten bu kurala uyuyordu; tur2 görüntüleriyle doğrulandı.

| | Önce | Sonra |
|---|---|---|
| Kurulum · boy ve kilo · koyu | [önce](tasarim/tur2/kurulum-once-telefon-koyu-dolu.png) | [sonra](tasarim/tur2/kurulum-sonra-telefon-koyu-dolu.png) |
| Kurulum · açık | [önce](tasarim/tur2/kurulum-once-telefon-acik-dolu.png) | [sonra](tasarim/tur2/kurulum-sonra-telefon-acik-dolu.png) |
| Kurulum · tablet | — | [sonra](tasarim/tur2/kurulum-sonra-tablet-koyu-dolu.png) |

## 2. Tablet Bugün (≥ 900 px iki sütun)

- Sol sütun: Bugünün görevi (sütunu doldurur) + Öğünler, altında öneriler ve günün bilgisi. Sağ sütun: Kalori, çay/şeker/ekmek/sebze sayacı, Su, Kilo, Hareket, Sağlık göstergeleri. Eskiden görev kartı tam genişlikti ve altında iki sütunlu ızgara kart yüksekliklerine göre boşluk bırakıyordu; şimdi iki bağımsız sütun.
- Sayaç kartı sütunda 2 × 2 (çok geniş ekranda 4'lü). Telefonda düzen ve sıra değişmedi (sütunlar `display: contents`, sıra `--sira`).
- 1280 × 800 ve 1180 × 820'de, iki temada kontrol edildi.

| | Önce | Sonra |
|---|---|---|
| Tablet 1280 · koyu | [önce](tasarim/tur2/bugun-once-tablet-koyu-dolu.png) | [sonra](tasarim/tur2/bugun-sonra-tablet-koyu-dolu.png) |
| Tablet 1280 · açık | [önce](tasarim/tur2/bugun-once-tablet-acik-dolu.png) | [sonra](tasarim/tur2/bugun-sonra-tablet-acik-dolu.png) |
| Tablet 1180 · koyu | [önce](tasarim/tur2/bugun-once-tablet1180-koyu-dolu.png) | [sonra](tasarim/tur2/bugun-sonra-tablet1180-koyu-dolu.png) |
| Tablet 1180 · açık | — | [sonra](tasarim/tur2/bugun-sonra-tablet1180-acik-dolu.png) |
| Telefon (tam sayfa, sıra aynı) | — | [sonra](tasarim/tur2/bugun-sonra-telefon-koyu-dolu-tam.png) |

## 5. Ev antrenmanı çizimleri

- Çöp adamlar yerine mankenle aynı dilde **dolgulu yan siluet** (`js/hareketCizim.js`): sivrilen uzuv kapsülleri, karın ve kalça dolgunluğu olan yumuşak gövde profili (kilolu, yeni başlayan bir yetişkin), uzak taraf bir ton koyu.
- Her hareketin **iki pozu** (başlangıç / bitiş) ve aralarında **1,2 sn'lik yumuşak geçiş** (0,4 sn bekle · 1,2 sn geçiş · 0,4 sn bekle · 1,2 sn dönüş). Geçiş eklem açılarıyla ara karelere bölünür (uzuv boyu kısalmaz), SVG SMIL ile oynar; ekran saniyede bir güncellense de animasyon kesilmez.
- Duvar, tezgâh ve sandalyedeki eller hareket boyunca yerinde kalır (iki eklemli IK). Ayakta duran hareketler 80 birimlik çerçeveye sığsın diye ölçeklenir.
- **Çalışan kas mercan**: otur-kalk ve basamakta uyluk + kalça, şınavlarda göğüs + kollar, çekişte sırt + kol, köprüde kalça + arka bacak, plankta karın + göğüs, süpermende sırt + kalça. Sandalye, duvar, tezgâh, basamak ve çanta tek renk ince çizgi.
- Animasyonları azalt açıkken başlangıç ve bitiş **yan yana iki sabit kare**.
- Test: `tests/hareket.test.mjs` (8 hareketin iki pozu çerçevede, tüm karelerde aynı yol yapısı, eller hedefte, azaltılmış harekette iki kare).

| | Önce (Tur 1) | Sonra |
|---|---|---|
| Antrenman oturumu · koyu | [önce](tasarim/antrenman-sonra-telefon-koyu-dolu.png) | [sonra](tasarim/tur2/antrenman-sonra-telefon-koyu-dolu.png) |
| Antrenman oturumu · açık | [önce](tasarim/antrenman-sonra-telefon-acik-dolu.png) | [sonra](tasarim/tur2/antrenman-sonra-telefon-acik-dolu.png) |
| Hareketler listesi · koyu / açık | — | [koyu](tasarim/tur2/hareketler-sonra-telefon-koyu-dolu.png) · [açık](tasarim/tur2/hareketler-sonra-telefon-acik-dolu.png) |

## 6. Haftalık menü boş durumu

- Plan yokken boş ekran yerine: 7 günlük ızgaranın **soluk önizlemesi** (gün başına dört öğün çubuğu, öğün renkleriyle, bugün mercan çerçeveli), altında **"Bu haftayı otomatik doldur"** ve ızgaranın altında **gerçek bir örnek gün kartı** (aynı otomatik doldurma mantığıyla bugünün menüsü; kaydedilmez). Uzun açıklama tek cümleye indi.
- Gün kısaltmaları düzgün (Pzt, Sal, Çar, Per, Cum, Cmt, Paz).

| | Önce | Sonra |
|---|---|---|
| Boş · koyu | [önce](tasarim/tur2/tarifler-once-telefon-koyu-bos.png) | [sonra](tasarim/tur2/tarifler-sonra-telefon-koyu-bos.png) |
| Boş · açık | [önce](tasarim/tur2/tarifler-once-telefon-acik-bos.png) | [sonra](tasarim/tur2/tarifler-sonra-telefon-acik-bos.png) |

## 7. Besin renk noktaları

- İlk görüldüğü listede (Yemek ekle) tek satırlık açıklama: "Nokta rengi: kalori yoğunluğu — yeşil hafif, turuncu yoğun", yanında üç örnek nokta. (?) iki kartlık hikâye açar (100 g'daki kalori eşikleri, "yeşilden bol, turuncudan ölçülü"; içeceklerde eşik düşük). × ile bir kez kapatılınca bir daha çıkmaz (`ipucu.yogunluk`, yedekte taşınır).

| | Önce | Sonra |
|---|---|---|
| Yemek ekle · koyu | [önce](tasarim/tur2/yemek-ekle-once-telefon-koyu-dolu.png) | [sonra](tasarim/tur2/yemek-ekle-sonra-telefon-koyu-dolu.png) |
| Yemek ekle · açık | [önce](tasarim/tur2/yemek-ekle-once-telefon-acik-dolu.png) | [sonra](tasarim/tur2/yemek-ekle-sonra-telefon-acik-dolu.png) |

## İncelenmeyen ekranlar

Telefon · koyu ve açık · dolu, 2x: Daha alt sayfaları (Profil ve hedefler, Hesaplamalar, Hatırlatmalar, Health Connect, Görünüm, Su ayarları, Modlar, Aralıklı oruç kartı), Sağlık alt sayfaları (Nabız, Uyku, Tahlil, Form testi), Tarif sihirbazı adım 2–4 (demo tarifle), Yemek ekle porsiyon ve tek satır.

- Uyku: kalite seçenekleri telefonda kesiliyordu → alt satıra sarıyor.
- Tarif adım 2: uzun adlı salça satırlarında sayaç alta kayıyordu → hep sağda.
- Diğerleri form hizası kuralına zaten uyuyor; kahraman sayı yalnızca tek değerli sayfalarda (nabız, porsiyon sayacı).
- Görüntüler: `docs/tasarim/tur2/{daha,saglik,tarif}-*-{once,sonra}-telefon-{koyu,acik}-dolu.png`, `yemek-ekle-{porsiyon,tek-satir}-*`.
