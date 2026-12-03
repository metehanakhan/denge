# PLAN: Beden asistanı 2.0 (Z6), sürüm 2

Tasarım kaynağı: `docs/tasarim/yeni/BEDEN2.md`. Bilim kaynağı: `docs/bilim/beden_takvim.py` ve `beden-takvim-vektor.json`.
Hazırlayan: koordinatör, 3 Aralık 2026.

| Sürüm | Değişiklik |
|---|---|
| s1 | İlk plan |
| s2 | Gemini değerlendirmesi işlendi; kullanıcı kararı: "internetli de olur, görsel kalite öncelik" |

Bu sürüm **kesindir**. Görevler §6'da sekmelere bölünmüştür.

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
| **1.15.0** | F5 beden takvimi · F1 çekirdek ölçü alanları · F2 **pilot** (pantolon beli: klip + kartlar) | B (F5, F1) · A (F2 üretim hattı) · Koordinatör (tasarım, storyboard) |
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
6. **Uzun boy notu:** boy ≥ 185 → ceket, gömlek, takım: "Long/Lang kalıp varsa onu seç, kol boyunu kontrol et".

**Doğruluk vektörü (koordinatör, motorla hesaplandı; F0 testi birebir sağlamalı):**

| Vaka | Ölçüler (cm) | Tablo | Şimdi | F0 sonrası |
|---|---|---|---|---|
| göbek büyük | göğüs 110, karın 123, kalça 124, p.beli 111, iç bacak 84, boy 184 | Zara üst | XXL | **yok** ("Zara'da karına uyan beden yok, en büyük XXL") |
| | | H&M üst | XL | **2XL** (arada XL/2XL, esnek değil → 2XL) |
| | | Nike üst | XL | XL |
| | | Adidas üst | XL | **2XL** (arada XL/2XL) |
| | | Koton üst | 2XL | **4XL** |
| | | LCW üst | 2XL | 2XL |
| | | Mavi jean | W44 (hatalı "tamam") | **arada W44/W46** (aralık dışı kuralı) |
| göbek yakın | göğüs 110, karın 111, kalça 112, p.beli 104 | tümü | | değişmez (kural tetiklenmez) |

Kişinin gerçek ölçüleri değil; bu vakalar uydurma test profilidir.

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

**Referans kıyafetlerim:** tişört (koltuk altı genişliği × 2, boy), gömlek (+ omuz, kol), pantolon (bel düz × 2, iç bacak). Adı ve isteğe bağlı fotoğrafı saklanır.
- **Referans yoksa:** vücut ölçüsü + bolluk payı tablosu (BEDEN2 §4) ve kumaş esnekliği (F0) kullanılır.
- **Eşleştirme:** ağırlıklı uzaklık (göğüs/bel 2, boy 1); kumaş esnekse ±1 cm tolerans artar.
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
- **1,8–2,6 sn:** Kamera 15° döner. Arkada mezuranın düşmediği görünür, iki parmak payı ipucu çizgisi (ince beyaz).
- **2,6–3,2 sn:** Uçlar önde buluşur; okunan değer balonu ("98 cm" değil uydurma "102 cm"); hafif zum-out, döngü başına yumuşak geçiş.

**Kartlar:**
1. **Duruş:** "Ayakta, ayaklar kalça genişliğinde, karın serbest. Aynanın karşısında dur."
2. **Mezura yolu (klip):** "Pantolonunun, kemerinin oturduğu yerden ölç. Önde hafif aşağı iner."
3. **Oku:** "Mezura tene değsin, sıkmasın: altına iki parmak sığmasın. İki kez ölç, ortalamayı alırız."
4. **Sık hata (dikkat):** "Doğal belinden (en ince yer) ölçme; o başka bir ölçü. Karnını içeri çekme."
5. **Neye yarar:** "Jean'de W numaranı, pantolonda bedenini belirler. Senin W'n: …"

**Kalite ölçütü:**
- Ten ve ışık yumuşak, bantlanma yok.
- Mezura yazısı 720 px'te okunur.
- Gece ve Gün temasına renk uyumlu.
- Klip ≤ 400 KB.

---

## 6. Görevler: sekmelere dağılım

**Şu an (1.14.0 bitene kadar) değişiklik yok:** B İnceleme 1–2'yi bitirir, A birleştirip onaya sunar, C PLAN_Z'yi yazar. Aşağıdakiler 1.14.0 onayı gelince başlar; komutlar kullanıcıya ayrıca verilir.

| Sekme | Görev sırası | Teslim |
|---|---|---|
| **A** (entegratör + medya) | 1) 1.14.0 yayını · 2) F2 üretim hattı: `tools/olcu-klip.mjs` (manken sahnesi → WebM/MP4/poster, iki tema), servis çalışanı medya önbelleği, kart bileşeninde video oynatıcı · 3) Pilot klip (pantolon beli, §5) · 4) Her fazda kalite kapıları (§7) ve yayın | Pilot klip + kart onay görüntüleri; her sürümün ONAY_BEKLIYOR.md'si |
| **B** (motor + takvim) | 1) **F0** (vektör §4) → 1.14.1 · 2) **F5** `bedenTakvim.js` (vektör) + arayüz (koordinatör maketinden sonra) · 3) **F1** · 4) 1.16.0'da F2'nin kalan 11 klibini A'nın hattıyla üretmeye yardım · 5) 1.17.0 F3 kod | Her madde ayrı commit, `HAZIR: is/b` işareti |
| **C** (ayrıştırma + paylaşım) | 1) PLAN_Z'yi bitir (Z6 bu belgeye göre) · 2) **F4** saf çekirdek: `bedenAyristir.js` + eşleştirme + 12 örnek test (arayüzsüz, hemen başlayabilir) · 3) F4 arayüzü (maketten sonra), ML Kit metin tanıma (Z1 deneme dalıyla ortak) · 4) **F6** | `HAZIR: is/c` işareti |
| **Koordinatör** | F0 ve F5 vektörleri (hazır) · Pilot storyboard (§5, hazır) · F5 takvim arayüz maketi · F4 akış maketleri · Kart görsel maketleri · Kadın ve aksesuar tablo verisi | `docs/tasarim/yeni/beden/` altında maketler |

---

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
