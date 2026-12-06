# Denetim 8: Görsel ve tutarlılık denetimi (koordinatör, 5 Aralık 2026)

Kaynak: `on/1.15.0` (e64d4f5). Main ve 1.14.1-on aynı kodu taşıdığı için bulguların çoğu iki sürümde de var.
Çekim: yeni, demo, tarti-1 ve beden-yapay profilleri; 360, 390 ve 412 px; iki tema; kurulum ve Y4 dahil yaklaşık 370 görüntü. Ayrıca bütün (?) hikâyeleri kart kart çekildi ve kart konumları ölçüldü.
Kanıt paftaları repo dışında, yalnız bu bilgisayarda: `Claude outputs/denetim8/kanit/`. Gitignore'da oldukları için gönderilmez.

Her madde şu sırayla yazıldı: **Sorun → Öneri**. Gerekirse **Kabul** ölçütü de var. Öncelikler:
- **P0:** Bozuk ya da yanlış görünen şey. Kullanıcı fark ediyor.
- **P1:** Tutarlılık ve şıklık. Premium hissi bunlara bağlı.
- **P2:** Cila.

---

## 0. Paketler, sıra ve teslim kuralı

| Paket | İçerik | Dal | Hedef |
|---|---|---|---|
| **1** | P0: A1–A8 ve bütün B (hikâye görselleri; kullanıcının "(?) kayık ve anlamsız" bulgusu) | `main` → sonra `on/1.15.0`'a birleşir | Kalıcı 1.14.1'den önce yeni ön sürüm (A sürüm adını önerir, varsayılan `v1.14.2-on`) |
| **2** | P1: C bölümü (sekmeler) + D (kurulum ve Y4 koşulları) | `on/1.15.0` | 1.15.0-on yayınından önce |
| **3** | P2 maddeleri | `on/1.15.0` ya da 1.15.1 | Paket 2'den sonra |

- **Geçmiş temizliği önceliklidir.** Kullanıcı sohbette onay verirse önce o yapılır. Denetim 8 ajanları durdurulur, yarım iş "WIP" olarak commit'lenir.
- **Teslim:** Her madde için önce/sonra görüntüsü alınır: `docs/tasarim/onay/denetim8/<madde>-<genişlik>-<gece|gun>-<profil>.png`. Genişlikler 360/390/412, iki tema, en az `yeni` ve `demo` profili. Ölçüm ekranı maddelerinde `beden-yapay` da kullanılır.
- **Rapor:** Notlara "DENETİM 8 PAKET N HAZIR" yazılır, madde listesiyle. K2–K8 kapıları koşulur. Koordinatör her maddeyi tek tek teftiş eder.
- **Kalıp tamiri:** Aynı kalıbı kullanan bütün ekranlar birlikte düzeltilir (ör. kesik çip, ikili düğme). Yalnız örnek verilen ekranı düzeltmek yetmez.
- Gerçek beden ölçüsü hiçbir görüntüye, teste ya da nota girmez. Yalnız profiller.mjs kullanılır.

---

## A. Hatalar (P0)

**A1. Hikâye kartlarında kayma (kullanıcının "kayma" bulgusu, ölçüldü).**
- Sorun: `.hk-gorsel` `flex: 1`, `.hk-metin` ise `flex: none`. Metin uzadıkça görsel alanı küçülüyor, SVG yeniden ortalanıyor. Aynı konunun kartları arasında oynama ölçüldü:
  - Görsel: en çok 32 px (adimhedef, kuvvet, belboy).
  - Başlık: en çok 64 px (adimhedef 360×640'ta).
- Ek etki: `hk-yuz` süzülmesi (±5 px, 3,2 sn) ve `hk-belir` (6 px) sürekli hareket ekliyor.
- Öneri:
  - `.hk-gorsel { flex: none; height: clamp(180px, 34vh, 260px) }`.
  - `.hk-metin` üst hizalı, sabit `min-height`. Başlık + 3 satır gövde + küçük not sığmalı.
  - Eylem düğmesi metin alanının en altında sabit yer alsın.
  - `hk-yuz` kaldırılır ya da 2 px'e indirilir.
- Kabul: Bir konunun bütün kartlarında `svg.top` ve `h2.top` farkı **0 px** olmalı. Ölçüldüğü yerler: 360×640, 390×844, 412×915.

**A2. SVG içinde yazı taşmaları ve çakışmalar.**
- `liste()`: Etiket x=58'den başlıyor, değer x=242'de bitiyor; ikisi ölçülmüyor.
  - Görülen: Hedefe yolculuk 2. kartta "%90 yersen9 Haz 2027" (boşluk yok), "%110 yerse**15** Eki" (üst üste).
  - Öneri: Değer ikinci satıra ya da `textLength` ile sığdır. HTML kart da olabilir.
- `halka()`: Birim, halkanın iç yarıçapını (52 px) aşıyor.
  - Görülen: Günlük harcama 2. kartta "2.807 kca" yazısı halkanın çizgisine biniyor.
  - Öneri: Birim alt satıra ("kcal her gün"). Yazı boyutu, sayı ve birimin toplam genişliğiyle ayarlansın.
- `kalkan('Önce doktor')`: Yazı kalkanın dışına taşıyor ("Önce dokto").
  - Öneri: Kalkanın içinde simge (artı ya da stetoskop) olsun. Yazı kalkanın altında, `hk-alt` ile.
- `projeksiyon()`: "hedef 88 kg" etiketini eğri çizgisi kesiyor.
  - Öneri: Etiket kesikli çizginin altına, sağa hizalı.
- `kabarcik()`: Bazı yazılar okunmuyor.
  - Koyu temada: "patates" kabarcığı `hk-p` (koyu) üstünde koyu yazı.
  - Açık temada: "yumurta" açık sarı üstünde beyaz.
  - Kabarcıklar birbirine biniyor.
  - Öneri: Yazı rengi zemine göre seçilsin (kontrast ≥ 4,5). Konumlar çakışmasın.
- Kabul: Yeni araç `tools/hikaye-tasma.mjs` yazılır ve dumana bağlanır (K7 gibi). Bütün konuları ve kartları 3 boyut × 2 temada açar, şunları denetler:
  - (a) Her `text` kutusu SVG viewBox içinde ve kendi şeklinin (rect, circle, path) içinde.
  - (b) İki `text` kesişmiyor.
  - (c) Yazı ile zemin arasındaki kontrast ≥ 4,5 (18 px üstü yazıda ≥ 3).
  - (d) A1'deki konum farkı 0.

**A3. Hesaplamalar ekranında ham anahtar görünüyor.**
- Sorun: "Son 44 gün, güven **yuksek**". Kaynak: `views/daha.js:364`, `pl.uyarlanabilir.guven` olduğu gibi yazılıyor.
- Öneri: Etiket eşlemesi kullanılsın: yüksek / orta / düşük. Aynı tarama bütün ekranlarda yapılsın: anahtarı doğrudan metne basan başka yer var mı?

**A4. Öğrenme haftası çelişkisi (dört yerde).**
- Sorun: Aynı kullanıcıya aynı gün dört farklı şey söyleniyor:
  - Bugün ekranında hem "hedef 2. haftada başlar" yazıyor, hem gösterge "2.010 hedefin"e doğru doluyor.
  - Öğünler'de "hedef 2.010, 2. hafta" yazıyor.
  - Kurulumun son ekranı "Planın hazır, 2.020 kcal günlük hedefin" diyor.
  - Kalori (?) hikâyesi "Bugün 883 kcal kaldı" diyor.
- Öneri: Tek kural.
  - 1. hafta gösterge: merkezde "1.227 yedin", sağ altta soluk "Hedef 2. haftada (≈2.010)", sol altta "3 öğün".
  - "Kaldı" dili 1. haftada hiçbir yerde kullanılmaz.
  - Kurulum son ekranı: "1. hafta: sadece yaz. 2. haftadan hedefin ≈2.020 kcal."
  - Hikâye kartı ve Öğünler kahraman kartı aynı kuralı izler.

**A5. Haftanın özeti: metin grafikle çelişiyor.**
- Sorun: Metin "6/6 gün hedefin altındaydın" diyor. Grafiğin lejantında ise "Altında" mor çubuk, "Hedefte" yeşil çubuk. Grafikte 4 yeşil, 2 mor var.
- Öneri: Metin "6/6 gün hedefi aşmadın" olsun. "Altında" yalnız bantın altı anlamında kullanılsın.

**A6. Dünkü enerji dengesi: ölçek taşıyor.**
- Sorun: Değer −1.250 ya da −1.061, ölçek ise −1.000'de bitiyor. Düğme kenara kırpılıyor ve açık temada "plan ▼" etiketinin üstüne biniyor.
- Öneri: Ölçek dinamik olsun: alt uç `min(−1.500, değer − 250)`. Ya da ölçek dışı değerlerde uçta "‹ −1.250" oku. "plan" etiketi düğmeyle çakışırsa düğmenin üstüne alınır.

**A7. Kenarda kesik çipler (yatay kaydırma, 360 px'te belirgin).**
- Görülen yerler:
  - Öğünler gün şeridi: "Pzt 30" yarım görünüyor.
  - Porsiyon çipleri: "Gra|m".
  - Porsiyon sayfasında öğün seçici: "Ara öğün" kenara yapışık.
  - Su ayarları: "300 ml".
  - Oruç: "20:4".
- Öneri:
  - Kaydırmalı satırlara kenar soluklaştırma maskesi: `mask-image: linear-gradient(90deg, transparent, #000 16px, #000 calc(100% - 16px), transparent)`. İlk ve son çipe iç boşluk.
  - Öğün seçici kaydırmasız 4 eşit segment olsun.
  - Gün şeridi 360'ta 6 günü sığdırsın, bugün en sağda.
- Kabul: 360'ta hiçbir çip maskesiz biçimde kenarda kesilmiş görünmez.

**A8. Tire (-) geniş görünüyor (Onest'in tire glifi 458/1000, iki yanında 74 birim boşluk).**
- Görülen: "Sebze - meyve", "otur - kalk", "check - up", "Mifflin - St Jeor".
- Öneri: Ortak bir `tire()` yardımcısı (`<span class="tire">-</span>`, `.tire { margin: 0 -.07em }`). Ya da metin değişsin: "Sebze ve meyve", "Kontrol (check-up)".

---

## B. Hikâye görselleri: anlam (P0, kullanıcının "anlamsız" bulgusu)

Kural: **Metin neyi anlatıyorsa görsel onu gösterir.** Aynı çizim farklı anlamlarda kullanılmaz. Görselde olmayan şeye metin atıf yapmaz ("grafikteki çizgi", "şeritteki üçgen" gibi).

| Kart | Sorun | Öneri |
|---|---|---|
| `kas()` beş yerde: Protein kasını korur; Kilo verirken kası koru; Yağsız kütle korunuyorsa iyi; Kasını korumak için 7 hareket; Amaç: kası korumak | Yumurta biçiminde bir şekil ve üstünde kaş gibi bir yay. Kas olarak okunmuyor | Yeni `kas()`: pazı (kol kası) silueti. "Yağsız kütle" kartında bunun yerine iki sütun: yağ kütlesi ↓, yağsız kütle = |
| Enerji dengesi 1 `girenHarcanan` | Venn şeması "kesişim" anlamı verir; yanlış metafor | Yan yana iki sütun (Alınan, Harcanan). Aradaki farkta parantez ve sayı (−847) |
| Enerji dengesi 2 "Sol taraf açık, sağ taraf fazla" | Metin şeridi ve üçgeni anlatıyor, görselde iki çubuk var (500 / 200). Sayılar metindeki 847 ile uyuşmuyor | İlerleme'deki gerçek şeridin küçük kopyası: aynı renkler, ▼ plan, ● dün |
| `yakit()` pil üç anlamda: Kalori; Günlük harcama; Yağ kütlesi | Aynı pil üç ayrı kavramı anlatıyor | Kalori: alev ya da tabak. Günlük harcama: üç parçalı yığılmış çubuk (dinlenme, hareket, sindirim; kişinin BMR sayısıyla). Yağ kütlesi: iki sütun, kg |
| Protein 2 ve Karbonhidrat 1 `kabarcik` | Rastgele kabarcıklar, bilgi yok, okunmayan yazı | `liste()` satırları. Protein: "100 g tavuk ≈ 31 g", "2 yumurta ≈ 12 g", "1 kase yoğurt ≈ 10 g". Karbonhidrat: 3 besin, kcal ile |
| Karbonhidrat 2 "Hepsi yenebilir" | Kocaman bir tik; anlam yok | İki tabak karşılaştırması: tam tahıl ve beyaz un, tokluk süresiyle |
| Yağ 2 `kasik()` | Kaşık lolipop gibi görünüyor | Gerçek kaşık biçimi ve yağ damlası |
| Eklenen şeker 1 `cay()` | Şeker küpleri koyu üstüne koyu, görünmüyor; bardağın üstünde koyu bir "kapak" var | Küpler krem rengi. Bardak ağzı açık |
| Eklenen şeker 2 | Metin "Grafikteki çizgi bu sınır" diyor, grafik yok | 7 günlük şeker çubukları ve 25 g kesikli çizgisi |
| BKİ 1 | "Normal 25 / Fazla kilo 30 / Obezite 40" çubukları yanıltıcı | Yatay renkli skala: 18,5 \| 25 \| 30. Kişinin BKİ'si ▼ ile |
| Adım hedefi 1 | Ayakkabının altında dağınık lekeler | 7 günlük çubuk, haftalık ortalama çizgisi, üstünde "+500" oku |
| İlerleme fotoğrafları 1 | Telefonda liste satırları; "ön, yan, arka" ile ilgisi yok | Üç silüet yan yana: ön, yan, arka |
| İlerleme fotoğrafları 2 "Aynı poz" | Düz yeşil kalkan | Yarı saydam eski silüetin üstüne hizalanan yeni silüet (soğan kabuğu) |
| Kalori yoğunluğu 1 | Renkler kurala uymuyor: fındık (628 kcal) sarı | Yeşil ≤ 100, sarı ≤ 240, turuncu > 240 kuralıyla boya |
| Kalori yoğunluğu 2 | Pasta dilimlerinin etiketi renkle uyuşmuyor: "turuncu" yazan dilim sarı, turuncu dilim yok | Üç eşik kutusu: renk, ad, aralık |
| Yağ oranı 1 "iki yöntem" | Görsel "bel ÷ boy" mezurası, yani başka bir formül | İki küçük kart: "Navy: boyun + bel + boy", "RFM: boy ÷ bel" |
| Vücut yağı 1 | Görselde "boyun ve karın", metinde "göbek hizası" | Tek terim seç, her yerde aynı kullan |
| Ev kuvvet programı 2 | Görsel "haftada 3 gün", başlık "2–3 gün", Ölçüm kartı "haftada 2 gün" | Tek sayı, programdan gelsin |
| Tıbbi uyarı | A2 (taşma) | Kalkan içinde simge, yazı altta |

- Görsel dili tek: düz renk, yuvarlak köşe, tema renkleri, emoji yok. Yeni çizimler `hikayeCizim.js` içinde yapılır.
- Her yeni çizim A2 aracından geçmeli.

---

## C. Sekme ekranları (P1, aksi yazmıyorsa)

### Bugün
- **C1.** Açık temada kahraman kart bambaşka bir bileşen: kırmızı kart ve çubuk. Koyu temada yay göstergesi var. Kırmızı da "aştın" uyarısı çağrıştırıyor. → Açık temada da aynı yay göstergesi kullanılsın. Zemin sıcak krem ya da beyaz kart, yay turuncu.
- **C2.** Açık temada üç doygun blok yan yana: yeşil Adım, mavi Su, kırmızı kahraman kart. Oyuncak gibi duruyor. → Koyu temadaki gibi beyaz kart ve renkli simge çipi.
- **C3.** Gösterge sayıyı tekrarlıyor: merkezde 1.227, sol altta yine 1.227 (öğrenme haftası). → A4 düzeni.
- **C4.** Aynı şey için üç söz: "kcal yendi", "yedin", "yediğin". → "yedin".
- **C5.** Tarih satırında tek başına "<" duruyor, yetim görünüyor. → "‹ Cumartesi, 5 Aralık ›" (bugünse › soluk) ya da takvim simgesi.
- **C6.** Hareket halkasının ne gösterdiği belli değil: merkezinde değer yok, adım oranı mı kalori mi anlaşılmıyor. → Halka adım ilerlemesini göstersin, içinde "%88". "203 kcal hareket" ikincil satıra.
- **C7.** Su kartındaki ☼ simgesinin etiketi yok. → "Sıcak gün" çipi ya da erişilebilir ad ve ipucu.
- **C8.** Kilo kartında (7 tartıdan az) üç nokta boşlukta yüzüyor. İlerleme'de de aynı. → Noktaları bağlayan ince çizgi, hedef yönünde kesikli taban çizgisi. Yükseklik küçülsün, etiketler noktaların üstüne değil, yalnız son değer sağda.
- **C9.** Makro adlarının ("karbonhidrat", "yağ") altında noktalı çizgi var, yazım hatası gibi görünüyor. → Renkli nokta ve düz yazı. Açıklama (?) ayrı dursun.
- **C10.** Görev kartının üst satırı iki profilde farklı: "1. hafta, 4. gün, 2/3" ve "Görev 2/3". → Tek biçim: "Bugünün görevi · 2/3".
- **C11 (P2).** "Tebrikler, Deniz" yazıyor ama neden belli değil (o gün rozet kazanılmış). → Altına küçük satır: "İlk tam gün rozeti" (dokununca rozet açılır).

### Öğünler
- **C12.** Çok fazla çubuk var: kahraman çubuğu, 3 makro, hafta çubuğu, her öğünde ayrıca çubuk ve çentik. → Öğün çubukları kaldırılsın; "408 / 528 kcal" yazısı yeter, aşınca turuncu olur.
- **C13.** Çubuklardaki çentiğin anlamı belirsiz. → Lejantla anlamı varsa (alt sınır) kalsın, yoksa kaldırılsın. Bu bütün çubuklarda uygulanır: protein, makro, hafta.
- **C14.** Satırdaki kcal iki satıra bölünmüş ("89 / kcal"), başlıkta ise tek satır. → Tek satır "89 kcal", sağa hizalı, birim küçük.
- **C15.** "+ ekle" düğmesi küçük harfle ve tek başına. Açık temada siyah dolu kare çok ağır duruyor. → "Kahvaltıya ekle", tonlu ikincil düğme.
- **C16.** Öğün bütçesi için iki söz: "633 kcal önerilen" ve "588 kcal bütçe". → "bütçe".
- **C17.** "Yemeden önce açlığın" kaydırıcısının sonunda yetim bir "–" var. → Değer etiketi ("Orta") ya da değer seçilene kadar gizli.
- **C18.** "Bunu şablon yapalım mı?" kartı öğünlerin arasında, hangi öğünü kastettiği belli değil. → İlgili öğünün altında "Öğle menünü şablon yap" satırı ya da ••• menüsü.
- **C19.** "Haftalık menü" ve "Hafif tarifler" düğme yazıları 360 ve 390'da iki satıra kırılıyor. → Tek satır (nowrap, küçük simge) ya da iki çip.
- **C20.** Kahraman kartın sağ bloğu "992 kcal / yenen, hedef 1.960" diye okunuyor. → "992 yenen · 1.960 hedef".

### Ölçüm
- **C21.** Manken etiket çizgileri: Bel ve Kalça çizgileri birleşiyor. Kalça çizgisi bel hizasını gösteriyor. → Kalça çizgisi kalçanın en geniş yerine gitsin; çizgiler kesişmesin. beden-yapay ve demo ile çekilsin.
- **C22.** Kaydırıcının iki ucu farklı eksen: solda "2 Ara" (tarih), sağda "Hedef 88 kg" (kilo). Başparmak gerçek ilerlemeyi göstermiyor (yeni kullanıcıda %65'te). → Solda "114 kg · 2 Ara", sağda "88 kg hedef", başparmak bugünkü kiloda. (Sıra 20: örnek sayılar yapay profile göre.)
- **C23.** "Ölçülerim 2/11, 2 Ara" tarih gibi okunuyor. → "2/11 ölçü · 2 Ara".
- **C24.** Aynı ekranda iki ayrı yağ oranı var: %34,6 ve "Hesaptaki yağ oranı %34,2". → Tek sayı gösterilsin; Navy ve RFM ayrıntısı (?) içinde.
- **C25.** "Bel hedefi 94" yazıyor, birim alt satıra düşmüş: "cm, 30 cm kaldı". → "94 cm", altında "30 cm kaldı".
- **C26.** Bel/kalça oranı veri yokken "—" gösteriyor. → "Kalçanı ölç" bağlantısı.
- **C27.** Sağlık kutularında "Gir", yanında yeşil tik ve "Sabah, kalkmadan". Tik "tamamlandı" anlamı veriyor, oysa bu bir ipucu. → Saat simgesi; "Gir" yerine "Ekle".
- **C28.** Kart altında hep aynı ikili kalıp tekrarlanıyor: altı çizili bağlantı + %50 genişlikte dolu düğme. Yazılar iki satıra kırılıyor ("Beden asistanı", "Antrenmanı başlat"). Açık temada ikincil düğmeler beyaz üstüne beyaz, görünmüyor. → Düğme genişliği içeriğe göre, nowrap. Açık temada ikincil düğmeler "Ölçü günü başlat" gibi gri dolgulu. Bu kalıp her yerde düzelir.
- **C29 (P2).** Kan tahlilindeki sarı "6" rozeti alt satırla aynı bilgiyi veriyor. → Kaldır ya da durum yaz ("2 değer yüksek").

### İlerleme
- **C30.** Hareket kartı (yeni kullanıcı): koca kartta tek çubuk. "Kutu boyu hedef: 5.000 adım" lejantı anlaşılmıyor. → İlk haftada günlük 7 çubuk, kesikli hedef çizgisi ve "Hedef 5.000".
- **C31.** Gerçek harcaman (öğrenirken): boş gri çubuk ve çentik, anlamı yok. → "Öğrenme 3/14 gün" ilerleme çubuğu.
- **C32.** Koçun notunda ek tırnağa yapışık: "“Neden yedin?”e dokun". → "Ara öğün eklerken “Neden yedin?” sorusuna dokun."
- **C33.** Beden geçmişinin x ekseninde aynı tarih iki kez ("5 Ara, 5 Ara") ve gelecek bir tarih ("26 Ara") var. Cümle sonunda "cm" tek başına alt satıra düşüyor. → Eksen etiketleri benzersiz ve bugünü geçmesin. Metin: "H&M üst: 2XL. XL için göğüs −5,5 cm, bel −13,5 cm."
- **C34 (P2).** Kalori grafiğinin hedef bandı son noktadan önce bitiyor. → Bant tam genişlik.
- **C35 (P2).** Kilo grafiğinin lejantı 4 öğeli, iki satıra kırılıyor; "Altında" tek başına kalıyor. → 3 öğe ya da ızgara. "113,0 kg" balonu noktaları örtmesin.

### Araçlar ve ayarlar
- **C36.** Açık temada simge kutuları siyah kare; koyu temadan kalmış gibi. → Açık temada simge renginin %12 tonu zemin olsun.
- **C37 (P2).** Tek öğeli bölümler var: Hatırlatıcılar, Health Connect, Görünüm. → "Uygulama" başlığı altında birleşsin.
- **C38.** "Tüm verileri sil" nötr bir düğme gibi duruyor. → Kırmızı yazı ve çizgi.
- **C39 (P2).** "%1 yolun" diye okunuyor. → "yolun %1'i".
- **C40.** Su ayarlarında (?) düğmesi tek başına alt satıra düşüyor. → Son kelimeyle birlikte nowrap. Aynı kontrol bütün (?) düğmelerinde yapılır.
- **C41.** `on/1.15.0` Hakkında ekranı hâlâ "Sürüm 1.14.1" gösteriyor. → `surum.py` adımında doğrula.

### Alt sayfalar
- **C42.** Hareketler: Başlık dar sütuna sıkışıyor ("Duvar / şınavı"), alt yazı 3 satır. → Çizimler üstte yan yana, başlık altında tam genişlik.
- **C43 (P2).** Antrenmanda "Nasıl yapılır? Ağrı varsa" satırı tarayıcının ▶ işaretini kullanıyor. → Uygulamanın kendi ok simgesi.
- **C44 (P2).** Haftanın özetinde "Kayıt 7/7 gün" kartının yarısı boş. → 7 noktalık satır.
- **C45.** Haftalık menünün boş hâlinde kahverengi, bordo ve mor bloklar iskelet yükleniyor gibi duruyor. → Net boş durum: "Henüz menü yok" ve "Otomatik doldur".
- **C46 (P2).** Tansiyonda Nabız alanı "—", diğer alanlar "ör. 120". → "ör. 72".
- **C47 (P2).** Saat girişleri (Hatırlatma, Eğer-o) tarayıcının yerel biçimini kullanıyor; testte "08:00 AM" çıktı. → 24 saatlik kendi seçici ya da Türkçe biçimin garantisi.

---

## D. Kurulum ve Y4: koşullu onay

Y4 tasarımı **KOŞULLU ONAYLANDI**. Koşullar: D1–D8 ve A4. Paket 2'de yapılır, görüntülerle teslim edilir.

- **D1.** "Devam" düğmesi ekrandan ekrana oynuyor: 1–2. ekranda y≈880, 4–7. ekranda y≈930. → Sabit alt alan; alt bağlantı satırı her ekranda yer tutar.
- **D2.** Cinsiyet, Gün ve Hız ekranlarında Devam düğmesi yok, seçince kendiliğinden geçiyor. → Hepsinde Devam olsun, seçili hâl görünsün.
- **D3.** Hoş geldin ekranının alt yarısı boş. → Marka görseli (hareketli mezura dalgası) ve içerik dikeyde dengelensin.
- **D4.** Hedef ekranında renkli bantın üstünde seçili kilonun işaretçisi yok. → ▼ işaretçi.
- **D5.** Akıllı saat ekranında aynı saat simgesi beş kez tekrarlanıyor; "Saatim yok" simgesiz olduğu için hizası bozuk. → Simgesiz yazı kutuları; "Saatim yok" ızgaranın altında metin düğmesi.
- **D6.** "Neden" çipleri küçük harfle başlıyor ("sağlık, enerji"). → Cümle düzeni: "Sağlık".
- **D7.** "Kendi cümlen" alanında yeniden boyutlandırma tutamacı görünüyor. → `resize: none`.
- **D8.** Plan ekranı A4'teki dile uysun.

---

## E. Koordinatörün teftiş yöntemi (A da aynısını koşar)
1. Profiller: `yeni`, `demo`, `tarti-1` ve `beden-yapay`. Genişlikler 360/390/412, iki tema, tam sayfa.
2. Bütün (?) konuları kart kart çekilir. `hikaye-tasma.mjs` (A2) temiz çıkmalı.
3. Hareketli modda ilk kart iki anda çekilir: 0,15 sn ve 1,2 sn. Kayma olmamalı.
4. K7 taşma, K8 kelime bütçesi ve gizlilik denetimi temiz olmalı.
5. Yalnız demo görüntüsüyle onay verilmez.
