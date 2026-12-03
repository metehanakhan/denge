# Z6: Beden asistanı 2.0, "Online alırken bedenim ne?" (koordinatör tasarımı, 3 Aralık)

Durum: **onaylı; uygulama planı ve Gemini değerlendirmesi `docs/PLAN_BEDEN2.md` (s2). Çelişki olursa PLAN geçerli.** Onaylanınca PLAN_Z'ye Z6 olarak girer; arayüz görüntüleri koordinatör onayından geçer.

## 0. Bugün ne var (koru, üstüne kur)

`beden.js`, `beden-tablolari.js`, `bedenEkran.js` hazır ve iyi:
- 6 giysi türü (üst, gömlek, dış giyim, pantolon, jean, takım) ve 20 tablo (Zara, H&M, Nike, Adidas, ASOS, Mango, LCW, Koton, Mavi, EN 13402, Türkiye genel).
- Aralık motoru: nominal tablolarda orta noktadan sınır, "arada" durumu, kalıp (dar / normal / rahat), güven puanı.
- Dar / bol geri bildirimiyle sapma; "Mağazadayım" ekranı; beden geçmişi; "Bir beden küçüldün" kutlaması.
- Ölçüler Ölçüm sekmesinden geliyor (göğüs, bel, kalça, boyun, pantolon beli, iç bacak, boy).

**Eksikler:**
- Yalnız erkek tabloları var (`cins: 'k'` hiç yok).
- Ayakkabı, sutyen, aksesuar yok.
- Ürün sayfasındaki **giysi ölçüleri** tablosuyla eşleştirme yok. Online alışverişte en doğru yöntem bu.
- Kilo verirken "ne zaman bir beden küçülürüm?" tahmini yok.
- "Online alacağım, hangi ölçüleri bilmeliyim?" diye adım adım rehber yok.

## 1. Kullanıcıya söz

"Bir kez ölç, her markada bedenini bil. Kilo verdikçe beden takvimini gör. İade derdine son."

Dört giriş:
1. **Ölçülerim:** eksik ölçüleri tek akışta tamamla.
2. **Bedenlerim:** her türde ve markada önerilen beden.
3. **Bu ürüne bak:** ürün sayfasındaki tabloyu gir ya da yapıştır, beden söylensin.
4. **Beden takvimi:** kilo verdikçe hangi bedene ne zaman inersin.

## 2. Online alışveriş için yeterli ölçüler

Kural: türe göre **en fazla 3 ölçü** istenir. Gerisi "isteğe bağlı, daha doğru olsun" olarak durur.

| Ne alacak | Şart ölçüler | İsteğe bağlı | Not |
|---|---|---|---|
| Tişört, sweat, kazak | göğüs | bel, boy | göğüs belirler |
| Gömlek | boyun, göğüs | kol boyu | yaka no = boyun + 1,5 cm |
| Ceket, mont | göğüs | omuz, kol boyu | içine kazak giyilecekse kalıp "rahat" |
| Pantolon | pantolon beli, kalça | iç bacak | bel değil, pantolonun oturduğu yer |
| Jean (W/L) | pantolon beli, iç bacak | kalça, uyluk | W = pantolon beli ÷ 2,54; L = iç bacak ÷ 2,54 |
| Takım | göğüs, pantolon beli | boy, kol boyu | ceket ve pantolon ayrı beden olabilir |
| Ayakkabı | ayak uzunluğu | ayak genişliği | A4 kâğıt yöntemi |
| Sutyen (kadın) | alt göğüs, göğüs | | bant + kup |
| Şapka | baş çevresi | | |
| Eldiven | el çevresi | | başparmak hariç avuç |
| Yüzük | parmak çevresi | | ip/kâğıt yöntemi |
| Saat kordonu | bilek çevresi | | |

**Yeni ölçüler:** omuz genişliği, kol boyu, uyluk, ayak uzunluğu, ayak genişliği, alt göğüs, baş, el, parmak, bilek. Ölçüm sekmesindeki vücut ölçüleriyle karışmasın: bunlar "**Giysi ölçülerim**" grubunda durur. Bunlardan yalnız uyluk ikisinde de görünür (tek kaynak, iki yerde).

## 3. Ölçü rehberi

Mevcut ölçüm modunun (OLCUM.md) kart dili kullanılır: kaydırmalı kartlar, mezura cetveli, iki kez ölç. Yeni ölçüler için kartlar:

- **Ayak uzunluğu (A4 yöntemi):** A4 kâğıdı duvara dayalı yere koy, topuk duvara değsin, çorapla bas. En uzun parmağın ucunu kalemle işaretle, duvardan işarete kadar ölç. İki ayağı ölç, büyük olanı al. Akşam ölç (ayak gün içinde ~%2 büyür). Mezura yoksa yedek yol: A4'ün uzun kenarı 29,7 cm, kısa kenarı 21 cm, cetvel gibi kullan.
- **Ayak genişliği:** en geniş yer (parmak kökleri), kâğıt üstünde iki çizgi arası.
- **Omuz genişliği:** sırttan, bir omuz kemiği ucundan diğerine (başka biri ölçsün). Tek başına ölçmenin yolu: iyi oturan gömleğin omuz dikişleri arası.
- **Kol boyu:** omuz ucundan, hafif bükük dirsek üzerinden bilek kemiğine.
- **Alt göğüs:** göğsün hemen altından, mezura yere paralel ve sıkı.
- **Baş:** kaşların 1 cm üstünden, kulakların üstünden.
- **El:** başparmak hariç, avucun en geniş yeri (parmak kökleri).
- **Parmak:** ince kâğıt şerit sar, işaretle, cetvelle ölç. Akşam ölç; yüzük boğumdan geçmeli.
- **Bilek:** bilek kemiğinin hemen üstü.

Her kartta üç satır: **"Ne zaman ölç?"**, **"Sık mı, gevşek mi?"** ("mezura tene değsin; altına bir parmak sığsın, iki parmak sığmasın"), **"Bu ölçü ne işe yarar?"**.

## 4b. Motor düzeltmeleri (koordinatör denetimi, yapay profille denendi)

- **Göbek kuralı:** Üst giyimde motor yalnız göğse bakıyor; karın belirgin büyükse yalnızca "belde dar gelebilir" notu düşüyor. Örnek (yapay profil): göğüs 110, karın 123. Tişörtte H&M, Adidas ve Mango "XL", Nike "L" diyor, ama karında bu bedenler gerçekte gerilir.
  - Kural: karın (yoksa bel) ≥ göğüs + 8 cm ise üst giyimde (ust, gomlek, dis, takim) **belirleyici ölçü `max(göğüs, karın − 6)`** olur (gerekçe ve test vektörü: PLAN_BEDEN2.md s2 §4 F0).
  - Açıklama: "Göbeğin göğsünden 13 cm geniş; tişört karında gerilmesin diye bir üst beden."
  - Tablonun bel sütunu varsa doğrudan o sütunla eşleştir.
  - Kalıp önerisi "normal" ya da "rahat" olur, "dar" seçiliyse uyarı verir.
- **Aralık dışını "tamam" saymasın:** Mavi jean'da pantolon beli 113,8 cm, W44 (108,5–113,5) "tamam" çıkıyor. 0,3 cm dışarıda olduğu için bu "arada" olmalı (W44 ile W46). Pay içindeki taşma her zaman "arada" sayılsın; açıklamada aralık ve ölçü tutarlı olsun.
- **Kol çevresi (pazu) ve uyluk ikincil ölçü:** Gömlekte pazu, tablonun pazu sütunu ya da genel sınırdan büyükse "slim fit kolda sıkar" notu çıksın (genel sınır: normal kalıpta bedenin göğsü × 0,36). Pantolonda uyluk ≥ kalça × 0,6 ise "slim ve skinny uylukta sıkar, regular ya da relaxed tapered seç" notu çıksın.
- **Uzun boy:** boy ≥ 185 cm ise ceket, gömlek ve takımda "uzun boy (Long / Lang) kalıp varsa onu seç, kol boyunu kontrol et" notu; jean L hesabı zaten var.

## 3b. Animasyonlu bilgi kartları (her ölçü için)

Mevcut ölçüm modunun dili kullanılır (OLCUM.md: kaydırmalı kartlar, 3B manken üstünde mezura yolu, iki kez ölç). Kullanıcı "GIF gibi canlı anlatım" istiyor.

**Biçim (güncellendi, kullanıcı: görsel kalite öncelik, internet serbest):** GIF gibi döngüde oynayan kısa video (WebM + MP4 yedek, 2–4 sn), 3B mankenden gerçekçi render; Pages'ten iner, önbellekte kalır. Gerçek GIF yalnız paylaşım görseli gibi videonun oynamadığı yerde. Ayrıntı PLAN_BEDEN2.md F2.

**Her ölçünün kartları (3–4 kart):**
1. **Duruş:** manken ya da çizim, nerede durulur.
2. **Mezura yolu:** animasyonlu sarılış ve doğru yükseklik vurgusu.
3. **Oku:** mezura nasıl okunur, sık mı gevşek mi; "tene değsin; altına bir parmak sığsın, iki parmak sığmasın".
4. **Sık hata:** kırmızı değil, `dikkat` seviyesi; ör. "Karnını içine çekme", "Mezura arkada aşağı kaymasın".

| Ölçü | Animasyonun anlattığı | Sık hata kartı |
|---|---|---|
| Boy | duvara sırt, topuk, kalça, kafa arkası değsin; kitapla tepe işareti | ayakkabıyla ölçmek |
| Boyun | âdem elmasının hemen altı, mezura hafif eğik (arkada yukarı) | çok sıkmak (gömlek yakası 1,5 cm pay ister) |
| Omuz genişliği (uçtan uca) | sırttan, omuz kemiği ucundan diğerine, sırt eğrisini izleyerek | düz çizgi çekmek, kola taşmak |
| Omuz çevresi (tam tur) | kollar yanda, omuzların en geniş yerinden tam tur | kolları kaldırmak |
| Göğüs | koltuk altından, meme ucu hizası, yere paralel; nefes normal | nefes tutmak, arkada mezuranın düşmesi |
| Kol (pazu) | dirsek ile omuz ortası, kol gevşek yanda | kası kasmak |
| Kol boyu | omuz ucu → dirsek (hafif bükük) → bilek kemiği | düz kolla ölçmek |
| Bel (doğal) | en ince yer, kaburga ile kalça kemiği arası | karnı içe çekmek |
| Karın (göbek hizası) | göbek deliği hizası, yere paralel | mezurayı göbeğin altına kaydırmak |
| Pantolon beli | pantolonun ve kemerin oturduğu yer, hafif önden aşağı eğik | doğal belde ölçmek |
| Kalça / basen | ayaklar bitişik, kalçanın en çıkık yeri; yandan ayna kontrolü | ayaklar açık |
| Üst bacak (uyluk) | kasığın 2–3 cm altı, en kalın yer | dizine yakın ölçmek |
| İç bacak boyu | kasıktan yere, çıplak ayak; ya da iyi oturan pantolonun iç dikişi | ayakkabıyla |
| Dış bacak boyu | pantolon belinden yere, yanda | doğal belden başlamak |
| Ayak uzunluğu ve genişliği | A4 + duvar animasyonu, kalem işareti | sabah ölçmek, çorapsız |
| Baş | kaş 1 cm üstü, kulak üstü | saçı ezmemek |
| El, parmak, bilek | kâğıt şerit animasyonu, cetvel | boğumu unutmak (yüzük) |
| Alt göğüs (kadın) | göğsün hemen altı, sıkı ve yere paralel | gevşek ölçmek |

**Ek kart (her türde son kart): "Bu ölçü neye yarar?"** Hangi bedeni belirlediğini söyler. Örnekler: "Pantolon belin W numaranı, iç bacağın L numaranı belirler."

**Kartların ölçü sırası (tek oturum, ~6 dakika):** boy → boyun → omuz genişliği → göğüs → pazu → bel → karın → pantolon beli → kalça → uyluk → iç bacak → dış bacak. Ayak, baş, el ve parmak ayrı "aksesuar ölçüleri" oturumunda.

**Gizlilik:** Kullanıcının gerçek ölçüleri repoya, demo veriye ya da test dosyasına girmez. Testlerde uydurma ama gerçekçi değerler kullanılır.

## 4. Formüller (hepsi saf işlev, `beden.js`; testli)

**Marka tablosu varsa her zaman önce o kullanılır. Formüller tablo yoksa çalışır, ekranda "genel hesap" etiketiyle.**

| Ne | Formül | Örnek |
|---|---|---|
| Avrupa erkek giysi no | göğüs ÷ 2, en yakın çift sayı | 104 cm → 52 |
| Avrupa kadın giysi no (DE) | göğüs ÷ 2 − 6, en yakın çift; FR = DE + 2, IT = DE + 4 | 92 cm → 40 (FR 42, IT 44) |
| Gömlek yaka no | boyun + 1,5 cm, yukarı yuvarla (37, 38, …) | 41,2 cm → 43 |
| Jean W | pantolon beli ÷ 2,54, en yakın tam sayı | 96 cm → W38 |
| Jean L | iç bacak ÷ 2,54, en yakın çift (30, 32, 34, 36) | 82 cm → L32 |
| Ayakkabı EU | 1,5 × (ayak uzunluğu + 1,5 cm), en yakın yarım no (Paris noktası 2/3 cm; ayakkabı içi ayaktan ~1,5 cm uzun) | 27,0 cm → 42,75 → 43 |
| Ayakkabı UK / US erkek / US kadın | marka tablosu; yoksa ISO 19407 dönüşüm tablosu (veride, hesap değil) | |
| Geniş ayak | genişlik ÷ uzunluk > 0,40 ise "geniş kalıp ara ya da yarım numara büyük" notu | 11,2 / 27 = 0,41 |
| Sutyen bandı (EU) | alt göğüs, en yakın 5'e yuvarla | 73 → 75 |
| Sutyen kupası (EU) | fark = göğüs − alt göğüs; 12–14 A, 14–16 B, 16–18 C, 18–20 D, 20–22 E, 22–24 F | 91 − 73 = 18 → D (75D) |
| Şapka | baş çevresi cm = beden; S 54–55, M 56–57, L 58–59, XL 60–61 | 58 → L |
| Eldiven | el çevresi ÷ 2,54 = beden (7, 8, 9, 10, 11) | 23 cm → 9 |
| Yüzük (Türkiye / İsviçre) | parmak çevresi mm − 40 | 54 mm → 14 |
| Kemer | pantolon beli + 5 cm (orta delik) | 100 → 105 |

**Giysi ölçüsü ↔ vücut ölçüsü (bolluk payı).** Ürün sayfaları çoğu zaman **giysinin** ölçüsünü verir (göğüs genişliği × 2). Vücut ölçüsüne çevirmek için bolluk payı:

| Kalıp | Üst giyim göğüs payı | Pantolon bel payı |
|---|---|---|
| Dar (slim) | +4 ile +6 cm | 0 ile +2 cm |
| Normal (regular) | +8 ile +12 cm | +2 ile +4 cm |
| Rahat (relaxed) | +12 ile +16 cm | +4 ile +6 cm |
| Oversize | +18 ile +26 cm | |

## 5. Yenilik 1: "Sevdiğin kıyafetten ölç"

En doğru yöntem bu, çünkü kalıp, kumaş ve zevk zaten içinde.
1. Kullanıcı en iyi oturan tişörtünü, gömleğini ve pantolonunu düz zemine serip ölçer. Kartlar gösterir: koltuk altından koltuk altına genişlik, boy, pantolon beli (düz × 2), iç bacak.
2. Bunlar "**Referans kıyafetlerim**" olarak saklanır (adı ve isteğe bağlı fotoğrafı ile).
3. **Bu ürüne bak:** ürün sayfasındaki ölçü tablosunu girer. Satır satır yazar ya da tabloyu kopyalayıp yapıştırır; ayrıştırıcı "S 52 70 / M 55 72 …" gibi metni okur. Kiloa her bedeni referans kıyafetle karşılaştırır: "**M**: göğüs senin tişörtünden 1 cm geniş, boy 2 cm kısa. En yakın beden."
4. Sonuç ekranı: bedenler yan yana küçük şerit; referansa en yakın beden vurgulu; her ölçü için ±cm.

Ayrıştırıcı kuralları:
- Bir satırda beden adı ve 1–4 sayı.
- İnç işareti (″, in) görürse çevirir.
- "yarım genişlik" mi "çevre" mi emin değilse kullanıcıya bir kez sorar ("Göğüs değerleri 50 civarında, bu yarım genişlik mi?").

Çevrimdışı çalışır, ağ isteği yoktur.

## 6. Yenilik 2: Beden takvimi

Kilo verirken en sık soru: "Şimdi alırsam ne kadar giyerim?"
- Ölçü trendi (son 4+ ölçüm) ile kilo trendi arasında kişisel oran: **cm / kg** (göğüs, bel, pantolon beli için ayrı; doğrusal regresyon, en az 3 ölçüm). Yoksa varsayılan: bel 0,9 cm/kg, göğüs 0,7 cm/kg, kalça 0,6 cm/kg (erkek; kadında bel 0,8, kalça 0,8). Varsayılan kullanılırsa "tahmin" etiketi.
- Kilo projeksiyonu enerji motorundan (beklenen yol, orta senaryo).
- Çıktı: her türde "**L'ye ~2 Şubat, M'ye ~Nisan sonu**".
- Alışveriş tavsiyesi (kart, kocKarti `bilgi` seviyesi):
  - Bir sonraki beden **6 haftadan yakınsa**: "Esnek kumaş seç ya da iadesi kolay yerden al."
  - **4 haftadan yakınsa**: "Pahalı bir şey alacaksan biraz bekle."
- "Bir beden küçüldün!" kutlaması zaten var; takvim onu önceden haber verir: "**XL'den L'ye 1,5 cm kaldı.**"

## 7. Yenilik 3: Ürün bağlantısını yapıştır

Kullanıcı Trendyol, Zara, LCW, Koton, H&M, Nike bağlantısını yapıştırır. Kiloa **ağa çıkmadan**:
- Alan adından markayı tanır (zara.com → Zara, lcw.com → LC Waikiki, koton.com → Koton, trendyol.com → bağlantıdaki marka yolu).
- Yoldan türü tahmin eder ("jean", "gomlek", "ayakkabi", "sneaker").
- O markanın tablosunu ve önerisini açar.

Tablosu yoksa "Ürün sayfasındaki ölçü tablosunu yapıştır" (Yenilik 1) akışına geçer. Android'de "Paylaş → Kiloa" ile gelen bağlantı da aynı yere düşer (Z1 kısayollarıyla aynı yerli dokunuş; `intent-filter text/plain`).

## 8. Yenilik 4: Beden kartım

Tek sayfa, paylaşılabilir görsel: üst, gömlek yaka, pantolon W/L, ayakkabı EU, yüzük, şapka.
- Eş, aile ya da hediye alacak biri için.
- Kilo ve hassas ölçü göstermez, yalnız bedenler; isteğe bağlı "ölçüleri de göster".
- "Mağazadayım" ekranının özeti olur; Android ana ekran widget'ında (Z3) ikinci sayfa olarak da durabilir.

## 9. Kadın tabloları ve kapsam

- `cins: 'k'` tabloları: Zara, H&M, Mango, LCW, Koton, Defacto, Nike, Adidas (üst, pantolon, elbise); sutyen: Penti, LCW, Suwen, Defacto; ayakkabı: Nike, Adidas, genel EU. Kaynak ve kontrol tarihi her tabloda; doğrulanmamışlar "yaklaşık" etiketli (mevcut kural).
- Erkek ayakkabı tabloları: Nike, Adidas, New Balance, Skechers, genel EU.
- Elbise türü: göğüs, bel, kalça birlikte birincil (en büyüğü belirler).

Veri toplama koordinatörde: `docs/beden/KAYNAK_TABLOLAR.md` biçiminde, resmî beden tablosu bağlantısı ve tarihle. Code yalnız işler.

## 10. Ekranlar (görsel tasarım koordinatörden ayrıca gelecek)

1. **Beden asistanı ana:** üstte "Ölçülerim %70 tamam" şeridi ve eksik ölçü düğmesi; altta tür çipleri (yeni: Ayakkabı, Elbise, Sutyen, Aksesuar), marka arama, "Bu ürüne bak" ve "Beden takvimi" kutuları.
2. **Ölçü akışı:** yalnız seçili türün şart ölçüleri, kart kart; sonunda "Bedenin: L (Zara), 52 (Avrupa)".
3. **Bu ürüne bak:** yapıştır kutusu, ayrıştırılmış tablo önizlemesi, referans kıyafet seçimi, sonuç şeridi.
4. **Beden takvimi:** tür başına yatay zaman şeridi (bugün → beden geçişleri), GRAFIK.md `bolgeCizgi` diliyle.
5. **Beden kartım:** paylaşım görseli (Gece ve Gün).

## 11. Testler

- Formüller: tablodaki örnekler birebir; sınır değerleri (yarım numara, kupa sınırı 16,0).
- Ayrıştırıcı: 10 gerçekçi tablo metni (Trendyol, Zara, LCW biçimleri; inç; yarım genişlik).
- Takvim:
  - Doğrusal regresyon 3 ölçümle.
  - Az veride varsayılan oran.
  - Kilo artışında "takvim yok, mevcut beden" der.
- Gizlilik: paylaşım görselinde kilo ve ölçü yok (varsayılan).
- Mevcut beden testleri bozulmaz.
