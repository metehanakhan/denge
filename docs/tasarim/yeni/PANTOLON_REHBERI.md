# Pantolon rehberi: ölçüm, beden sistemleri, 7 kalıp kartı (Z6-F7)

Kaynak: kullanıcının verdiği "Türkiye Pantolon Beden, Ölçüm ve Kalıp Rehberi" (3 Aralık). Koordinatör düzenledi; tam metin `docs/beden/PANTOLON_REHBERI_KAYNAK.md`.
Bu belge ile kaynak çelişirse **bu belge geçerli**.

## 0. Koordinatör düzeltmeleri ve kararları

| Konu | Kaynakta | Karar |
|---|---|---|
| Biçim | Kalıp kartları inline SVG + CSS, kart başına < 15 KB | **Kabul.** Kalıp karşılaştırması çizim işidir; SVG keskin ve tema uyumludur. Ölçüm nasıl yapılır kartları ise PLAN_BEDEN2 F2'deki gibi 3B klip (video) olarak kalır. |
| Dil | "Kim kaçınmalı: … göbekli vücut tipleri" | Arayüzde yargılayıcı dil yok. "Kim kaçınmalı" yerine **"Şuna dikkat"**. "Göbekli" yerine **"karın çevresi pantolon belinden geniş olanlar"**. Öneri ölçülere dayanır, beğeni yargısı içermez. |
| Ara nokta | "Bel: Dar · Uyluk: …" | Arayüzde orta nokta yasak. Profil satırları 4 sütunlu küçük tablo (Bel, Uyluk, Diz, Paça) olarak çizilir. |
| W ↔ cm | Genel tablo, vanity sizing payıyla | **Marka tablosu her zaman önce.** Bu tablo yalnız marka tablosu yoksa "Türkiye genel jean (yaklaşık)" olarak kullanılır, `dogrulandi: false`. |
| TR numara ≈ W + 16 | Pratik kural | Aynı: yalnız tablo yoksa ve "yaklaşık" etiketiyle. |
| L | L30 ≈ 76, L32 ≈ 81, L34 ≈ 86 cm | Mevcut formülle aynı (iç bacak ÷ 2,54, en yakın çift). L36 ≈ 91 cm eklendi. |
| Ağ yüksekliği (rise) | Vücuttan ölçüm | Vücuttan doğru ölçmek zor. **Yalnız "sevdiğin pantolondan" ölçülür** (ön ağ: kasık dikişinden ön kemer üstüne). Vücut ölçüleri listesine girmez. |
| Mezura gerginliği | "1 parmak girecek kadar" | Uygulamanın her yerinde tek kural: **"Mezura tene değsin, altına bir parmak sığsın, iki parmak sığmasın."** BEDEN2 ve pilot storyboard bu cümleye güncellendi. |

## 1. Ölçümler

**Vücuttan (pantolon için 4 + 1):**
1. pantolon beli (kemer hattı)
2. kalça
3. uyluk
4. iç bacak
5. (isteğe bağlı) dış bacak

Her biri F2 ölçüm kartı (klip) olarak var; metinler kaynak §1A'dan.

**Sevdiğin pantolondan (F4 referans kıyafet, pantolon alanları):**
- **bel (düz × 2):** düğmeli, düz masada kemerin bir ucundan öbürüne.
- **uyluk (düz × 2):** kasık birleşiminden bacağın dış kenarına.
- **paça genişliği (düz):** paça ağzı sol-sağ. Kalıbı belirler: ~15 cm dar, ~18 cm dengeli, ~21 cm geniş.
- **iç bacak:** kasık dikişinden paça ucuna.
- **ön ağ:** kasık dikişinden ön kemer üstüne.

Ürün sayfasında "paça" ve "ağ" verildiyse eşleştirmede kullanılır (ağırlık: bel 2, uyluk 2, paça 1, iç bacak 1, ön ağ 1).

## 2. Beden sistemleri (`beden.js`, yalnız tablo yoksa)

| Sistem | Kural |
|---|---|
| Jean W | Türkiye genel: W30 78–81, W32 83–86, W34 88–91, W36 93–96, W38 98–101, W40 103–106, W42 108–111 cm. Dış sınır W44 113–116, W46 118–121 (koordinatör eklentisi: aynı 5 cm adım; "yaklaşık"). Aralıklar arası 2 cm boşluk motorda orta noktadan bölünür (mevcut `araliklar` kuralı). |
| Jean L | iç bacak ÷ 2,54, en yakın çift: L30 ≈ 76, L32 ≈ 81, L34 ≈ 86, L36 ≈ 91 cm |
| Kumaş ve chino TR/EU | TR ≈ W + 16 (W30 → 46 … W42 → 58, W44 → 60, W46 → 62) |

## 3. Seçim kuralları (F0'a ek; `beden.js` notları ve öneri)

1. **Bel yüksekliği (göbek kuralının pantolon karşılığı):** karın ≥ pantolon beli + 8 cm ise not: "Pantolon karnının altına oturur; **orta ya da yüksek bel** ve rahat ön ağlı kalıp seç, düşük bel oturunca açılır." Kalıp önerisinde Regular ve Athletic öne çıkar.
2. **Uyluk:** uyluk ≥ kalça × 0,60 → "Slim ve skinny uylukta sıkar, cep ağzı açılır." Öneri Athletic / Relaxed Tapered ya da Regular (F0 notuyla aynı).
3. **Elastan:** %100 pamuk, iki beden arasında büyük; %1–3 elastan, küçük olabilir (F0 kumaş çipi).
4. **Jean açılma payı:** Jean giydikçe ~0,5 beden açılır. "Arada" durumunda kumaş "esnek değil" ise büyük önerilir ama not düşülür: "İlk denemede bel tam otursun; çok bol alma."
5. **Oturma testi (mağazada ya da eve gelince):** "Ayakta iyi ama oturunca belde kesiyor ya da dizde geriliyorsa daha rahat **kalıba** geç, bedeni büyütme." Mağazadayım ekranında ve iade öncesi kartta.

## 4. 7 kalıp kartı (yeni ekran: Beden asistanı → Pantolon → "Kalıplar")

**Görsel dil (yerleşim; asıl görsel §4b render):**
- Önden görünüm, belden bileğe iki bacak.
- Arkada soluk sabit bacak silüeti: Gece beyaz %15, Gün koyu gri %12.
- Önde pantolon dolgusu ve konturu: Gece mercan `#FF8A5B` %30 dolgu + %100 kontur 1,5 px; Gün lacivert `#1F3A6B` %18 dolgu + kontur.
- Uyluk, diz ve paça hizasında üç ince ölçü çizgisi; paça aralığı etiketi.
- Kartlar arası kaydırmada silüet bir kalıptan öbürüne **biçim değiştirerek** geçer (SVG yol ara geçişi, 250 ms). `prefers-reduced-motion`'da anında.
- Kart başına < 15 KB.

| # | Kalıp | Bel | Uyluk | Diz | Paça (yarım) | Kime iyi gelir | Şuna dikkat |
|---|---|---|---|---|---|---|---|
| 1 | Skinny | dar | çok dar | çok dar | 14–15 cm | ince bacak, en az %2 elastan | uyluk kalçaya göre genişse yatay kırışıklık yapar |
| 2 | Slim | orta | dar | dar | 16–17 cm | ince ve orta yapı | uyluk geniş ise oturunca cep açılır |
| 3 | Slim Tapered | orta | orta | dar | 15,5–16,5 cm | üstü rahat, paçası toplu isteyen; sneaker | |
| 4 | Regular / Straight | normal | rahat | düz | 18–20 cm | her yapı; bacağı düz ve uzun gösterir | |
| 5 | Athletic / Relaxed Tapered | orta / yüksek | geniş | orta | 17–18 cm | uyluğu kalçasına göre geniş olanlar, spor yapan, kilo veren | |
| 6 | Relaxed / Loose | rahat | geniş | geniş | 20–22 cm | konfor, yaz kumaşları | kısa boyda paçayı kısalt |
| 7 | Baggy / Wide Leg | rahat | çok geniş | çok geniş | 23–26 cm | sokak stili, oversize | boyu kısa gösterebilir |

**"Sana uygun" rozeti** (yeşil `aralik` rengi, metin + simge; renk tek başına değil):
- **Uyluk kuralı tetiklenirse:** 5 Athletic ve 4 Regular rozetli, 3 Slim Tapered "esnek kumaşla olur". 1 ve 2'de "şuna dikkat" satırı vurgulu.
- **Bel yüksekliği kuralı tetiklenirse:** rozetli kartlarda ek satır "orta ya da yüksek bel seç".
- **Hiçbiri tetiklenmezse:** 2, 3, 4 rozetli.
- **Ölçü yoksa:** rozet yok; "uyluk ve kalçanı ölç, sana uygun kalıbı gösterelim" düğmesi.

**Boy notu:** boy ≥ 185 ve iç bacak ≥ 86 → "L34 ya da L36 ara; çoğu mağazada standart boy L32."

## 4b. Gerçekçi görsel (kullanıcı kararı, 3 Aralık 19:20: "pantolon görünümleri gerçeği gibi olsun")

**SVG silüet taslağı (`docs/tasarim/yeni/beden/kaliplar.html`) yalnız oran ve yerleşim referansıdır.** Kartlardaki asıl görsel, mevcut 3B manken hattında (`tools/manken`, Blender 4.2 Cycles, MakeHuman gövdesi) **pantolon giydirilmiş gerçekçi render** olur. SVG yalnız görsel yüklenirken yer tutucu olarak kalır.

### Modelleme (`tools/manken/pantolon.py`, Blender, arka planda)
1. **Gövde:** Mevcut erkek varyantları; kalıp kartı kullanıcının BKİ'sine en yakın varyantla gösterilir (BKİ 25, 29, 34 üç set; kadın seti 1.17.0'da).
2. **Kalıp geometrisi:** Her bacak boyunca bel → kalça → uyluk → diz → paça halkaları. Yarıçap = gövde yarıçapı + **bolluk payı (çevre, cm)**. Paça çevresi tablodaki yarım genişlik × 2'den gelir.

   | Kalıp | Kalça | Uyluk | Diz | Paça (yarım) | Boy |
   |---|---|---|---|---|---|
   | Skinny | +2 | +1 | +1 | 14,5 | bilek, kırılma yok |
   | Slim | +4 | +3 | +3 | 16,5 | ayakkabıya değer |
   | Slim Tapered | +5 | +5 | +3 | 16 | bilek üstü, kırılma yok |
   | Regular | +7 | +7 | +7 | 19 | tek kırılma |
   | Athletic | +7 | +10 | +6 | 17,5 | tek kırılma |
   | Relaxed | +10 | +12 | +10 | 21 | tek-iki kırılma |
   | Baggy | +14 | +18 | +16 | 24,5 | ayakkabıyı örter, yığılma |
3. **Dökümlülük:** Blender kumaş benzetimi (bel kemeri sabit, yerçekimi, gövdeyle çarpışma, ~80 kare). Diz arkası ve paçada doğal kırışıklık; kırılma ve yığılma ayakkabı üstünde fizikle oluşur. Son kare + solidify 1,5–2 mm + subdivision.
4. **Ayrıntılar:**
   - kemer ve 5 kemer köprüsü
   - ön cepler, saat cebi, metal düğme ve perçin
   - fermuar kapağında J dikişi
   - yan dikiş ve iç bacak dikişi, çift sıra üst dikiş
   - arka cepler (yan ve 3/4 görünümde)

   Dikiş: normal map + ince geometri.
5. **Kumaş malzemeleri (tür çipleriyle aynı 6 tür):**

   | Tür | Görünüm | Dikiş ve ayrıntı |
   |---|---|---|
   | Jean | Koyu indigo dimi örgü (çapraz doku, normal map); uylukta çok hafif açılma, yırtık ve tıraş yok | Hardal dikiş |
   | Chino | Haki pamuk dimi, mat | Ton sür ton dikiş |
   | Kumaş | Antrasit yün, ön ütü çizgisi (keskin kenar) | Gizli cep |
   | Kargo | Zeytin yeşili | Yan kapaklı cepler |
   | Jogger | Gri melanj örme | Lastikli bel, büzgü ipi, ribanalı paça |
   | Keten | Bej, düzensiz iplik dokusu | Daha çok kırışık |
6. **Ayakkabı:** Tüm renderlarda aynı sade beyaz spor ayakkabı; paça kırılması bununla okunur.
7. **Işık ve kamera:**
   - Yumuşak stüdyo ışığı (geniş tepe + yan dolgu + arka kenar), zeminde yumuşak gölge, şeffaf arka plan.
   - Önden ve 3/4 iki açı, isteğe bağlı yandan; ortografik değil, 85 mm portre perspektifi.
   - Kadraj belden ayakkabıya; gövde üstü kadraj dışı ya da sade beyaz tişört.
8. **Çıktı:**
   - 720×1080 PNG → WebP (≤ 120 KB) + AVIF.
   - Ad biçimi: `/medya/kalip/<bki>/<kalip>-<tur>-<aci>.webp`.
   - Toplam set: 3 BKİ × 7 kalıp × 6 tür × 2 açı = 252 görsel (~25 MB). Pages'te durur; uygulama yalnız açılan kartı indirir, servis çalışanı önbelleğe alır. İlk açılışta yalnız jean seti önden indirilir.

### Kalite çubuğu (koordinatör onayı)
- Ölçüt: COS / Uniqlo ürün fotoğrafları kadar inandırıcı.
- Kumaş plastik gibi parlamaz; kırışıklık doğal; dikiş 2x'te seçilir.
- Kalıplar arası fark ilk bakışta görülür.
- **İlk teslim:** yalnız **jean, BKİ 34, 7 kalıp, önden** (7 görsel) + Regular ve Athletic'in 3/4'ü. Onay gelmeden kalan set üretilmez.
- Onay görüntüleri `docs/tasarim/onay/beden/f7-render-<kalip>-<aci>.png`.

### Kartta kullanım
- Kart görseli render.
- Uyluk, diz ve paça ölçü çizgileri render üstüne ince bindirme (izdüşüm JSON'undan; mevcut `izdusum.json` yöntemi).
- "Açı" düğmesi: önden ve 3/4.
- Karşılaştırma şeridi: aynı renderların küçükleri.
- Kumaş çipi değişince görsel çapraz geçişle değişir (200 ms).

## 5. Kumaş etkisi (kalıp ekranında "Tür" çipleri)

Çipler: Jean, Chino, Kumaş, Kargo, Jogger, Keten. Seçilen tür, rozetleri ve notu değiştirir:

| Tür | Not | Rozet etkisi |
|---|---|---|
| Jean | Giydikçe ~0,5 beden açılır; ilk denemede bel tam otursun | yok |
| Chino | Tişört ve gömlekle gider; paça ayakkabı üstünde tek kırılma | Slim, Regular |
| Kumaş (klasik) | Ütü çizgisi bozulmasın diye dar alınmaz | Skinny rozet almaz; Regular, Tailored Slim (2) |
| Kargo | Yan cepler bacağı kalın gösterir | Skinny ve Slim rozet almaz; Regular, Relaxed Tapered |
| Jogger | Lastikli paça bacak boyunu net gösterir; üst bacak rahat olsun | Slim Tapered, Athletic |
| Keten | Esnemez, çabuk kırışır; dar alınmaz, oturunca dikiş açar | yalnız Regular, Relaxed |

## 6. Testler

- **Kural birimleri:** uyluk/kalça eşiği (0,599 / 0,600); bel yüksekliği eşiği (+7,9 / +8,0); tür çipinin rozetlere etkisi (6 tür × 3 profil).
- **Genel jean tablosu:** W30 sınırları; W42/W44 geçişi; L eşleme 76/81/86/91.
- **Görsel:** 7 kart × 2 tema görüntüsü `docs/tasarim/onay/beden/f7-<kalip>-<tema>.png`; SVG boyutu < 15 KB denetimi; metinlerde orta nokta ve emoji yok.
