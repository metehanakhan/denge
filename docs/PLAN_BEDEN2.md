# PLAN: Beden asistanı 2.0 (Z6), sürüm 2

Tasarım kaynağı: `docs/tasarim/yeni/BEDEN2.md`. Bilim kaynağı: `docs/bilim/beden_takvim.py` ve `beden-takvim-vektor.json`.
Hazırlayan: koordinatör, 3 Aralık 2026.

| Sürüm | Değişiklik |
|---|---|
| s1 | İlk plan |
| s2 | Gemini değerlendirmesi işlendi; kullanıcı kararı: "internetli de olur, görsel kalite öncelik" |
| s4 | Kullanıcı: "pantolonlar gerçeği gibi olsun" → F7 görselleri **gerçekçi 3B render** (Blender, manken hattı, kumaş benzetimi, 6 kumaş, 3 BKİ, 2 açı); PANTOLON_REHBERI §4b. SVG yalnız yer tutucu. Görevler §6 güncellendi; kullanıcı "görevleri verelim" dedi, Z6 dallarda **şimdi** başlar (main'e 1.14.0 yayınından sonra girer). |
| s3 | Kullanıcının pantolon rehberi eklendi: **F7 Pantolon kalıp kartları**, F0'a bel yüksekliği ve jean açılma kuralları, F4'e pantolon referans alanları (paça, ön ağ, uyluk), genel jean W ve TR numara tablosu. Kaynak `docs/tasarim/yeni/PANTOLON_REHBERI.md` |

Bu sürüm (s3) **kesindir**. Görevler §6'da sekmelere bölünmüştür.

---

## 1. Hedef ve başarı ölçütleri

Kullanıcı bir kez ölçer, her markada bedenini bilir, kilo verdikçe ne zaman küçüleceğini görür, online alışverişte iade azalır.

- **Gerekli ölçü:** Bir giysi türü için en çok 3 ölçü, animasyonlu kartlarla ≤ 3 dakika.
- **Beden takvimi:** "XL'den L'ye ~Şubat ortası (Şubat başı – Mart başı)". 3 ölçümle bile saçma tarih vermez (§4 F5).
- **Ürüne göre öneri:** Telefondaki alışveriş uygulamasından 5 saniyede beden önerisi (2 sayı gir ya da tablonun ekran görüntüsü).
- **Gizlilik:** Kişisel ölçüler hiçbir yere gönderilmez, repoya girmez. Medya, tablo güncellemesi ve ürün bağlantısı çözümü için internet serbest.

---

## 2. Gemini değerlendirmesi: koordinatör kararı

| # | Öneri | Karar | Not |
|---|---|---|---|
| 1 | Kısa bağlantı (`ty.gl/…`) yoldan ayrıştırılamaz; paylaşımla gelen **metnin tamamı** (ürün başlığı + bağlantı) ayrıştırılsın, olmazsa tek dokunuşla marka/tür seçimi | **Kabul** | İnternet artık serbest olduğu için ek olarak kısa bağlantı `CapacitorHttp` ile **yönlendirme takibi** yapılarak (yalnız HEAD/GET başlığı, sayfa içeriği gerekmez) tam adrese çözülür. Sıra: metin → çözülmüş adres → hızlı seçim. |
| 2 | Mobil uygulamalarda beden tablosu çoğu zaman **görsel**, kopyalanamaz; ana akış "2 sayı gir" olsun | **Kabul** | Ana akış "Hızlı 2 sayı". Ek: tablonun **ekran görüntüsü** paylaşılınca ya da seçilince cihazda ML Kit metin tanıma (Z1 etiket okuma ile aynı eklenti) tabloyu okur. Metin yapıştırma üçüncü yol. |
| 3 | Kapsam kayması: aksesuarlar (ayakkabı, yüzük, şapka, eldiven, sutyen) kilo kaybıyla az değişir; sona alınsın | **Kabul** | Z6-Çekirdek ve Z6-Aksesuar olarak ikiye bölündü. Kullanıcının istediği **12 gövde ölçüsünün** animasyonlu kartları çekirdekte kalır (kullanıcı açıkça istedi); aksesuar kartları Z6-Aksesuar'da. |
| 4 | Takvimde 3 ölçümle düz regresyon gürültülü; **büzülme** ve **fizyolojik sınır** | **Kabul**, uygulandı | `w = min(0,7, max(0, (n−2)/10))`, `b_etkin = w·b_kişisel + (1−w)·b_varsayılan`. Sınırlar bölge başına (bel 0,4–1,5 cm/kg …). Ek kural: kişisel oran için ölçümler arası trend kilo farkı ≥ 2 kg. Tarih tek gün değil **aralık** (iyi / orta / kötü senaryo). Referans kodu ve 5 vektör hazır. |
| 5 | Kumaş esnekliği (elastan) bir beden fark ettirir | **Kabul** | F0'a eklendi: "Kumaş: esnek / esnek değil / bilmiyorum" çipi. "Arada" durumunda esnek → küçük, %100 pamuk → büyük; bilmiyorum → büyük + not. |
| 6 | Sıralama: Takvim (F5) öne, 18 kart ve aksesuar sona | **Kısmen kabul** | Takvim 1.15.0'a alındı. Ancak kartlar kullanıcının doğrudan isteği: **pilot kart (pantolon beli) 1.15.0'da**, kalan 11 gövde ölçüsü 1.16.0'da. Aksesuar 1.17.0. |

Ayrıca koordinatörün kendi düzeltmesi: göbek kuralında eşik ve pay netleşti (§4 F0).

---

## 3. Sürümler

| Sürüm | İçerik | Kim |
|---|---|---|
| **1.14.1** | F0 motor düzeltmeleri + kumaş esnekliği | B |
| **1.15.0, "pantolon sürümü"** | F5 beden takvimi · F1 çekirdek ölçü alanları · F2 **pilot** (pantolon beli: klip + kartlar) · **F7 pantolon kalıp kartları** (7 kalıp, "Sana uygun" rozeti, kumaş türü) | B (F5, F1) · A (F2 üretim hattı) · C (F7) · Koordinatör (tasarım, storyboard, F7 SVG maketi) |
| **1.16.0** | F4 ürüne göre öneri (2 sayı, ekran görüntüsü, yapıştır) · F2 kalan 11 gövde ölçüsü | C (F4) · A + B (F2) |
| **1.17.0** | F6 paylaşım (metin + kısa bağlantı çözümü), Beden kartım · F3 kadın tabloları · **Z6-Aksesuar** (ayakkabı, sutyen, yüzük, şapka, eldiven, kemer + kartları) | C · B · Koordinatör (veri) |

Kural: 1.14.0 (grafik, uyarı kartları, Kiloa) yayınlanmadan Z6 kodu main'e girmez. Ekranı olan her parça koordinatör tasarım onayından geçer.

---

## 4. Fazlar

### F0, Motor düzeltmeleri ve kumaş (1.14.1), B

**Dosyalar:** `js/beden.js`, `js/bedenEkran.js` (yalnız çip ve açıklama metni), `tests/beden.test.mjs`

1. **Göbek kuralı:**
   - Üst giyimde (ust, gomlek, dis, takim) karın (yoksa bel) ≥ göğüs + 8 cm ise belirleyici ölçü = `max(göğüs, karın − 6)`. Gerekçe: normal kalıp tişörtün çevresi ≈ bedenin göğüs üst sınırı + 10 cm; karında en az 4 cm pay kalsın.
   - Açıklama: "Göbeğin göğsünden N cm geniş; karında gerilmesin diye bu beden."
   - "Dar" kalıp seçiliyse uyarı. Kural yalnız tetiklenince çalışır, yoksa sonuç değişmez.
2. **Aralık dışı:** Ölçü aralığın dışında ama pay içindeyse sonuç `arada` olur, `tamam` olmaz. Açıklamadaki aralık ile ölçü çelişmez.
3. **Kumaş esnekliği:** Tür ekranında "Kumaş: Esnek / Esnek değil / Bilmiyorum" çipi; seçim tür başına saklanır. `arada` sonucunda:
   - esnek → küçük beden
   - esnek değil → büyük beden
   - bilmiyorum → büyük beden + "elastanlı ise küçüğü de olur" notu
4. **Pazu notu:** gömlek ve ceket: pazu > bedenin göğüs üst sınırı × 0,36 → "Slim kesim kolda sıkar, regular seç".
5. **Uyluk notu:** pantolon ve jean: uyluk ≥ kalça × 0,6 → "Slim ve skinny uylukta sıkar, regular ya da relaxed tapered seç".
6. **Uzun boy notu:** boy ≥ 185 → ceket, gömlek, takım: "Long/Lang kalıp varsa onu seç, kol boyunu kontrol et". Jean'de boy ≥ 185 ve iç bacak ≥ 86 → "L34 ya da L36 ara; çoğu mağazada standart L32".
7. **Bel yüksekliği (pantolon göbek kuralı):** karın ≥ pantolon beli + 8 → "Orta ya da yüksek bel ve rahat ön ağ seç; düşük bel oturunca açılır."
8. **Jean açılma:** jean türünde ve kumaş esnek değil iken `arada` → büyük öner + not "Jean giydikçe ~0,5 beden açılır; ilk denemede bel tam otursun, çok bol alma."
9. **Genel tablolar (marka tablosu yoksa, "yaklaşık"):** Türkiye genel jean W30–W46 (PANTOLON_REHBERI §2) ve kumaş/chino TR ≈ W + 16. Mevcut `tr-e-*` tablolarının yanına `tr-e-jean`, `tr-e-kumas` olarak.
10. **Oturma testi notu:** Mağazadayım ekranında pantolon için sabit ipucu: "Oturunca belde kesiyor ya da dizde geriliyorsa daha rahat kalıba geç, bedeni büyütme."

**Doğruluk vektörü (koordinatör, motorla hesaplandı; F0 testi birebir sağlamalı):**

| Vaka | Ölçüler (cm) | Tablo | Şimdi | F0 sonrası |
|---|---|---|---|---|
| göbek büyük | göğüs 110, karın 123, kalça 124, p.beli 111, iç bacak 84, boy 184 | Zara üst | XXL | **yok** ("Zara'da karına uyan beden yok, en büyük XXL") |
| | | H&M üst | XL | XL (göbek değeri 117 cm, XL 107–119 cm içinde) |
| | | Nike üst | L | **XL** |
| | | Adidas üst | XL (arada L/XL) | **2XL** (arada XL/2XL; bilmiyorum → 2XL + elastan notu, esnek değil → 2XL, esnek → XL) |
| | | Koton üst | 2XL (arada XL/2XL) | **3XL** |
| | | LCW üst | XL | **2XL** |
| | | Mango üst | XL (arada L/XL) | **XXL** |
| | | ASOS üst | XXL (arada XL/XXL) | XXL (**arada XXL/3XL, yok**: "ASOS'ta 3XL yok") |
| | | Mavi jean | W44, L32 | W44, L32 (tamam) + bel yüksekliği notu |
| | | H&M jean | W42 (arada W40/W42) | W42 (arada W40/W42; bilmiyorum → elastan notu, esnek değil → jean açılma notu, esnek → W40) |
| | | Koton pantolon | 52 | 52 (**arada 52/54, yok**: "Koton'da 54 yok") |
| aralık dışı | p.beli 113,8 (göbek büyük profili) | Mavi jean | W44 (hatalı "tamam") | **arada W44/W46** → W44 + "Mavi'de W46 yok" notu (aralık dışı kuralı) |
| göbek yakın | göğüs 110, karın 114, kalça 112, p.beli 104 | tümü | | değişmez (kural tetiklenmez) |
| bel yüksekliği | p.beli 111, karın 123 | pantolon notu | yok | **"orta ya da yüksek bel" notu** (123 ≥ 119) |
| uzun bacak | boy 190, iç bacak 88 | Mavi jean | L34 | L34 + **"L34 ya da L36 ara"** notu |

Kişinin gerçek ölçüleri değil; bu vakalar yapay test profilidir (koordinatör kararları 4, madde 1; motorla yeniden hesaplandı). Göbek açıklaması: "Göbeğin göğsünden 13 cm geniş; karında gerilmesin diye bu beden".

**Bitti sayılır:** vektör birebir; mevcut beden testleri yeşil; onay görüntüleri `docs/tasarim/onay/beden/f0-<yer>-<tema>.png`.

### F5, Beden takvimi (1.15.0), B

**Bilim (hazır):** `docs/bilim/beden_takvim.py` + `beden-takvim-vektor.json` (5 vaka).
- **Oran:** n ≥ 3 ölçüm ve ≥ 2 kg trend farkı varsa kişisel regresyon eğimi, sınıra kırpılır, büzülmeyle varsayılana harmanlanır.
- **Tahmin:** `cm(t) = c0 − b·(kg0 − kg_proj(t))`.
- **Geçiş:** `cm ≤ alt bedenin üst sınırı − 0,5`.
- **Senaryolar:** iyi / orta / kötü projeksiyon → [erken, geç].
- **Takvim yok:** son 21 günde kilo artıyorsa ya da 365 günde geçiş yoksa.

**B:**
1. `js/bedenTakvim.js`: Python ile aynı saf işlev; vektörle ±1 gün.
2. Projeksiyon girdisi: enerji motorunun beklenen yolu (iyi/orta/kötü bandı, mevcut "Hedefe yolculuk" kartındaki).
3. **Arayüz (koordinatör tasarımından sonra):**
   - Tür kartında "**L'ye ~14 Şubat** (2 Şubat – 9 Mart)".
   - Tür başına yatay zaman şeridi (GRAFIK.md dili).
   - Tavsiye kartı (`kocKarti` bilgi seviyesi): geçiş 4 haftadan yakınsa "Pahalı bir şey alacaksan biraz bekle"; 6 haftadan yakınsa "Esnek kumaş ya da kolay iade".
   - "Bir beden küçüldün" kutlamasına ön haber: "XL'den L'ye 1,5 cm kaldı".
4. Oran kaynağı ekranda: "kişisel oranın 0,91 cm/kg (4 ölçüm)" ya da "genel oran, ölçtükçe sana göre ayarlanır".

**Testler:** 5 vektör vakası birebir; gerçek demo profilde çökmeden çalışır; kilo artışında takvim gizli.

### F1, Çekirdek ölçü alanları (1.15.0), B

- **"Giysi ölçülerim" bölümü:** omuz genişliği (uçtan uca), kol boyu, dış bacak.
- **Tek kaynak:** uyluk ve pazu Ölçüm sekmesindekiyle aynı veri.
- **Veri ve göç:** `s.giysiOlcu = { alan: [{ t, deger }] }`, 1.14 → 1.15 göçü, yedek/CSV/içe aktarma testleri.
- **Asistan başlığı:** "Ölçülerim %N tamam" şeridi (yalnız seçili türün şart ölçüleri).
- **Z6-Aksesuar alanları** (ayak, baş, el, parmak, bilek, alt göğüs) bu fazda **yok**.

### F2, Animasyonlu ölçü kartları

**Biçim (kullanıcı kararı: görsel kalite öncelik, internet serbest):**
- GIF gibi döngüde oynayan, sessiz, kendiliğinden başlayan **kısa video**: WebM (VP9) + MP4 (H.264) yedek, 2–4 sn, 720×720, 30 fps.
- Gerçek GIF yalnız videonun oynamadığı yerde (paylaşım görseli). GIF 256 renkle bantlanır, 5–10 kat büyük.
- **Üretim:** 3B manken sahnesi (`tools/manken`), yumuşak stüdyo ışığı.
  - Mezura 3B şerit olarak bölgeye sarılır; kamera ölçü bölgesine yavaşça yaklaşır.
  - Son karede ölçü yeri vurgulu halka ve okunan sayı.
  - Gece ve Gün için iki arka plan ya da saydam WebM.
- **Teslim:**
  - Pages'ten `/medya/beden/<olcu>-<tema>.webm|mp4|jpg` (poster).
  - Servis çalışanı ilk izlemede önbelleğe alır, sonra internetsiz oynar. Klip ≤ 400 KB.
  - `prefers-reduced-motion` ya da veri tasarrufunda otomatik oynamaz: poster ve "Oynat" düğmesi.
- **Kart seti (her ölçü):** 1 duruş, 2 mezura yolu (klip), 3 nasıl okunur, 4 sık hata (dikkat seviyesi), 5 "neye yarar" (hangi bedeni belirler).

**Pilot (1.15.0): Pantolon beli.** Akış:
1. Koordinatör storyboard'u ve kart maketlerini verir (§5).
2. A üretim hattını kurar, pilot klibi üretir.
3. Kullanıcı ve koordinatör onaylar.
4. Kalan ölçüler aynı hattan üretilir.

**1.16.0 (kalan 11 gövde ölçüsü):** boy, boyun, omuz genişliği, omuz çevresi, göğüs, pazu, bel, karın, kalça, uyluk, iç bacak, dış bacak (pantolon beli pilotla tamam).

**Tam oturum sırası:** boy → boyun → omuz genişliği → omuz çevresi → göğüs → pazu → bel → karın → pantolon beli → kalça → uyluk → iç bacak → dış bacak.

### F7, Pantolon kalıp kartları (1.15.0), C

Kaynak: **`docs/tasarim/yeni/PANTOLON_REHBERI.md`** (koordinatör düzenlemesi; ham kaynak `docs/beden/PANTOLON_REHBERI_KAYNAK.md`).

1. **Ekran:** Beden asistanı → Pantolon → "Kalıplar". 7 kart yatay kaydırılır (mevcut kart pencere bileşeni).
2. **Kart görseli:**
   - **Gerçekçi render (PANTOLON_REHBERI §4b)**; inline SVG yalnız yer tutucu, < 15 KB.
   - Arkada soluk bacak silüeti, önde kalıp dolgu ve kontur; uyluk, diz ve paça çizgileri ile paça aralığı.
   - Kaydırmada silüet biçim değiştirerek geçer (250 ms, azaltılmış harekette anında).
   - Render hattı C'de (`tools/manken/pantolon.py`); yerleşim maketi `docs/tasarim/yeni/beden/kaliplar.html`.
3. **Profil tablosu:** Bel, Uyluk, Diz, Paça (4 sütun, orta nokta yok); "Kime iyi gelir", "Şuna dikkat" (yargısız dil).
4. **"Sana uygun" rozeti:** Uyluk kuralı, bel yüksekliği kuralı ve ölçü yoksa davranışı PANTOLON_REHBERI §4'teki gibi. Rozet metin ve simgeyle, renk tek başına değil.
5. **Tür çipleri:** Jean, Chino, Kumaş, Kargo, Jogger, Keten; rozet ve notu değiştirir (§5).
6. **Bağlantılar:** F4'te ürünün paçasından tahmin edilen kalıbın kartı açılır. F0 notlarından "kalıplara bak" bağlantısı verilir.

**Testler:** PANTOLON_REHBERI §6 (eşikler 0,599/0,600 ve +7,9/+8,0; 6 tür × 3 profil rozetleri); boyut denetimi; metinde emoji ve orta nokta yok.

### F4, Ürüne göre öneri (1.16.0), C

Üç yol, bu sırayla gösterilir:

1. **Hızlı 2 sayı (ana yol):**
   - Kullanıcı türü seçer ve ürün sayfasındaki 2 sayıyı yazar: tişörtte göğüs (en) ve boy, pantolonda bel ve iç bacak.
   - "En mi çevre mi?" çipi; 70'ten küçük göğüs değerinde "en" varsayılır ve sorulur.
   - Sonuç: "Favori tişörtünle: göğüs +1 cm (tam olur), boy −2 cm (biraz kısa)".
2. **Ekran görüntüsü:**
   - Tablonun ekran görüntüsü paylaşılır ya da galeriden seçilir.
   - Cihazda ML Kit metin tanıma (Z1 ile aynı eklenti) satırları okur, ayrıştırıcıya verir.
   - Kullanıcı önizlemede düzeltebilir.
3. **Metin yapıştır:** Masaüstü sitelerden kopyalanan tablo.

**Referans kıyafetlerim:** tişört (koltuk altı genişliği × 2, boy), gömlek (+ omuz, kol), pantolon (bel düz × 2, **uyluk düz × 2, paça genişliği, ön ağ**, iç bacak; PANTOLON_REHBERI §1). Adı ve isteğe bağlı fotoğrafı saklanır.
- **Referans yoksa:** vücut ölçüsü + bolluk payı tablosu (BEDEN2 §4) ve kumaş esnekliği (F0) kullanılır.
- **Eşleştirme:** ağırlıklı uzaklık (üstte göğüs 2, boy 1; pantolonda bel 2, uyluk 2, paça 1, iç bacak 1, ön ağ 1); kumaş esnekse ±1 cm tolerans artar. Paça genişliğinden ürünün kalıbı tahmin edilir (~15 dar, ~18 dengeli, ~21 geniş) ve F7 kartına bağlanır.
- **Ayrıştırıcı:** `js/bedenAyristir.js` saf işlev; 12 gerçekçi örnek metin ve OCR çıktısı (bozuk karakter, kayık sütun) testte.

### F6, Paylaşım ve Beden kartım (1.17.0), C

1. **Android paylaşım:** `ACTION_SEND text/plain` ve `image/*` (tablo ekran görüntüsü → F4 yolu 2).
2. **Metnin tamamından** marka ve tür: ürün başlığı sözlüğü (marka adları, tür sözcükleri: jean, gömlek, slim fit, ayakkabı, mont …).
3. **Kısa bağlantı çözümü:** `ty.gl`, `hb.gl`, `zara.com/share` gibi; `CapacitorHttp` ile yönlendirme takip edilir, yalnız son adres okunur. Gönderilen tek şey bağlantıdır.
4. **Bulunamazsa:** tek dokunuşlu "Marka / Tür seç" ekranı.
5. **İsteğe bağlı deneme:** çözülmüş ürün sayfasından ölçü tablosunu indirip ayrıştırma. Engellenirse sessizce 2 sayı yoluna düşer.
6. **Beden kartım:** üst, yaka, W/L, (aksesuar gelince ayakkabı, yüzük); paylaşım görseli. Varsayılan olarak kilo ve ölçü göstermez.

**Testler:** 20 paylaşım metni (Trendyol, Hepsiburada, Zara, LCW, Koton uygulama biçimleri; kısa bağlantılı ve başlıklı) doğru marka ve tür; çözüm başarısızlığında hızlı seçim açılır.

### F3, Kadın tabloları ve Z6-Aksesuar (1.17.0)

- **Kadın tabloları:** Zara, H&M, Mango, LCW, Koton, Defacto, Nike, Adidas (üst, pantolon, elbise). Elbisede göğüs, bel ve kalça birlikte birincil.
- **Aksesuar:**
  - Ayakkabı: Nike, Adidas, New Balance, Skechers, genel EU ve ISO 19407.
  - Sutyen: Penti, LCW, Suwen, Defacto; bant ve kup formülü.
  - Yüzük (TR: çevre mm − 40), şapka, eldiven, kemer (pantolon beli + 5), saat kordonu; aksesuar kartları.
- **Veri:** Koordinatör hazırlar (resmî bağlantı, kontrol tarihi, `dogrulandi`); kod tarafı B.

---

## 5. Pilot storyboard: Pantolon beli (koordinatör, A için)

**Klip (3,2 sn, döngü):**
- **0,0–0,6 sn:** Manken önden, kamera bel–kalça yakın planı. Pantolon yok, iç çamaşırı (mevcut manken giysisi).
- **0,6–1,8 sn:** Mezura sağ yandan başlar, kemer hizasında (göbek deliğinin 3–5 cm altı, kalça kemiğinin üstü) **önden hafif aşağı eğik** sarılır, arkadan dolanır. Mezura şeridi Kiloa turuncusu (`#FF8A5B`), cm çizgileri görünür.
- **1,8–2,6 sn:** Kamera 15° döner. Arkada mezuranın düşmediği görünür; bir parmak payı ipucu (ince beyaz çizgiyle parmak silüeti).
- **2,6–3,2 sn:** Uçlar önde buluşur; okunan değer balonu ("98 cm": mankenin kendi ölçüsü, koordinatör kararları 4 madde 3e; kişinin ölçüsü değil); hafif zum-out, döngü başına yumuşak geçiş.

**Kartlar:**
1. **Duruş:** "Ayakta, ayaklar kalça genişliğinde, karın serbest. Aynanın karşısında dur."
2. **Mezura yolu (klip):** "Pantolonunun, kemerinin oturduğu yerden ölç. Önde hafif aşağı iner."
3. **Oku:** "Mezura tene değsin; altına bir parmak sığsın, iki parmak sığmasın. İki kez ölç, ortalamayı alırız."
4. **Sık hata (dikkat):** "Doğal belinden (en ince yer) ölçme; o başka bir ölçü. Karnını içeri çekme."
5. **Neye yarar:** "Jean'de W numaranı, pantolonda bedenini belirler. Senin W'n: …"

**Kalite ölçütü:**
- Ten ve ışık yumuşak, bantlanma yok.
- Mezura yazısı 720 px'te okunur.
- Gece ve Gün temasına renk uyumlu.
- Klip ≤ 400 KB.

---

## 6. Görevler: sekmelere dağılım (s4; kullanıcı 3 Aralık 19:20 "görevleri verelim")

Z6 işleri **şimdi dallarda başlar**. Main'e yalnız 1.14.0 yayınından sonra, kalite kapılarından (§7) geçerek girer.

| Sekme | Sıra | Teslim |
|---|---|---|
| **A** (entegratör + klip) | 1) 1.14.0: is/b birleştir, ONAY_BEKLIYOR.md, koordinatör onayıyla yayın. 2) **F2 pilot klip** (pantolon beli, §5 storyboard) mevcut `tools/manken/klip.py` hattıyla: WebM + MP4 + poster, iki tema, servis çalışanı medya önbelleği, kart bileşeninde video oynatıcı. 3) Her fazda kalite kapıları ve 1.14.1 / 1.15.0 yayınları. | Pilot klip + 5 kart görüntüsü (iki tema) → ONAY |
| **B** (motor + takvim) | 1) `git merge main`, **F0** (§4 vektörü, 10 madde) → HAZIR. 2) **F5** `js/bedenTakvim.js` (`docs/bilim/beden-takvim-vektor.json` ±1 gün), arayüz koordinatör maketinden sonra. 3) **F1** çekirdek ölçü alanları ve göç. | Her madde ayrı commit; `HAZIR: is/b` |
| **C** (kalıp render + ayrıştırma) | 1) PLAN_Z.md'yi bitir, commit (Z6 = bu plan). 2) **F7 render hattı** `tools/manken/pantolon.py` (PANTOLON_REHBERI §4b): **ilk teslim** jean, BKİ 34, 7 kalıp önden + Regular ve Athletic 3/4 → `docs/tasarim/onay/beden/f7-render-*.png` → **onay beklemeden kalan set yok**. 3) F7 kural birimleri (rozet, tür; arayüzsüz) + testler. 4) F4 saf çekirdek (`bedenAyristir.js`, eşleştirme, pantolon alanları) + testler. 5) Onaydan sonra F7 kart bileşeni. | `HAZIR: is/c` (her teslimde) |
| **Koordinatör** | F5 takvim arayüz maketi; F4 akış maketleri; F2 kart metinleri; render ve klip onayları; çapraz inceleme sonuçlarının denetimi | `docs/tasarim/yeni/beden/` |

## 7. Kalite kapıları ("kusursuz" tanımı)

Bir iş ancak **beş kapının hepsinden** geçince yayınlanır:

1. **Doğruluk kapısı:** Hesap içeren her şey (F0, F5, formüller) koordinatörün bağımsız referansıyla (Python vektörü) birebir. Vektör dışı sonuç = iş geri döner.
2. **Test kapısı:** `node --test tests/*.mjs` ve duman testi yeşil; yeni her işlev için test; mevcut test sayısı düşmez.
3. **Çapraz inceleme kapısı:** A birleştirmeden önce dalın farkını öbür geliştirici sekme okur (B'nin işini C, C'nin işini B). Sonuç tek paragrafla dalın son commit mesajına yazılır ("İnceleme: … sorun yok / şu düzeltildi"). Çakışma, ölü kod, Türkçe metin hatası, birim eksikliği aranır.
4. **Görsel kapı:** Her yeni ekranın Gece ve Gün görüntüsü (390×844, dolu demo) koordinatöre. Koordinatör tek tek inceler, notlara ONAYLANDI ya da düzeltme listesi yazar.
5. **Telefon kapısı:** Her sürümde `docs/TELEFON_TESTI.md`'ye 3–5 maddelik "bu sürümde dene" listesi. Kullanıcı APK'da dener; sorun çıkarsa yama sürümü.

**Kalıcı kurallar:**
- Kullanıcının gerçek ölçüleri hiçbir dosyaya girmez.
- Her sayının yanında birim, Türkçe, "A · B" yok, tek birincil düğme.
- Notlara yalnız A ve koordinatör yazar.

---

## 8. Riskler

| Risk | Önlem |
|---|---|
| Takvim yanlış umut verir | Büzülme, sınır, tarih aralığı, "~"; kilo artışında susar; oran kaynağı ekranda |
| Klipler ağırlaşır | ≤ 400 KB, poster anında, önbellek; testte boyut denetimi |
| OCR yanlış okur | Önizlemede düzeltme; hatalı örnekler test kümesine eklenir |
| Kısa bağlantı çözülemez | Metin başlığı → hızlı seçim; ağ hatası kullanıcıyı bekletmez (2 sn zaman aşımı) |
| Marka tabloları eskir | Kontrol tarihi; 90 günden eskiyse "ürün sayfasında kontrol et" notu; Pages'ten tablo güncellemesi |
| Kapsam şişer | Aksesuar 1.17.0'a kilitli; yeni istek önce bu plana yazılır |
