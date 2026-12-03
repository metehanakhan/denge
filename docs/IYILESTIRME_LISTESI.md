# İyileştirme listesi: bütün uygulamanın taraması (A, 3 Aralık 2026)

Kullanıcının isteği: "uygulamayı baştan sona tara; şurada olmalı, burada çok yazı var; bu yazı yerine internetten popüler, işe yarayan, şık gösterimler araştır; listesini oluştur."

**Bu belge kimin için:** A'nın alt ajanları ve sonraki oturumlar. Her madde tek başına bir iş paketi olacak şekilde yazıldı. Her maddede şunlar var: yer, sorun (ölçümüyle), öneri, kaynak, sürüm ve kabul ölçütü.

**ANA_PLAN ile ilişkisi:**
- `docs/ANA_PLAN.md` her zaman üsttedir.
- ANA_PLAN'da zaten olan işler burada tekrar edilmez; yalnız "ANA_PLAN §x" diye anılır.
- Buradaki yeni maddeler, ANA_PLAN'daki sürümlere öneri olarak bağlandı. Koordinatör onaylamadan sürüm içeriğine girmez.

**Koordinatör kararı (3 Aralık 23:00): ONAYLANDI, değişikliklerle.**
- 1.14.1 kapsamı yalnız: İ-01–İ-03, metin diyeti, İ-05, İ-06, İ-08, Y-04 tek satır, Y-17, Y-20, Ö-08, Ö-06'nın kilo kısmı.
- Y-01: şelale çubuk yok; başlangıç → şimdi → hedef ilerleme şeridi + tek satır tarih (1.16.0).
- Ö-09: yalnız en üstteki "öne çıkan" kart saate göre değişir, ekran sırası değişmez.
- Y-09: hareket görselleri F7 kalite çıtasını geçmeden yayına girmez.
- İ-30, İ-31, İ-33 kalite kapısı (ANA_PLAN §0.3: K8a, K7a, K6a).
- Sürümler ANA_PLAN'a işlendi.

**Tasarım onayı:** Görünür her değişiklik CLAUDE.md kuralına tabidir. Önce iki temada görüntü alınır, sonra koordinatör onayı beklenir.

## Nasıl tarandı
- **Ekran görüntüleri:** 50 ekran ve alt sayfa, telefon (390 px), Gece ve Gün temaları, 45 günlük demo verisiyle. Görüntüler yerel `docs/tasarim/denetim/` klasöründe (13 MB, depoya girmez).
- **Az veri durumu:** Yeni kullanıcı profili (3 tartı, 4 gün; `tools/profiller.mjs`) ile Bugün kilo kartı ve ölçüm modu ayrıca çekildi: `docs/tasarim/onay/i3/*-once-*`.
- **Yazı yoğunluğu:** Her ekranda görünen kelime, kart başına kelime ve en uzun paragraf sayıldı (390 px, demo).
- **Binme taraması:** `tools/binme-tarama.mjs` sorun bulmadı. Ama ölçüm modunda yükseklik taşması ve etiket kesilmesi bu aracın kapsamı dışında kaldı; bkz. İ-01, İ-02.
- **Araştırma:** MacroFactor, Cronometer, Yazio, MyFitnessPal, Lose It!, Noom, Apple Sağlık/Fitness, Oura, WHOOP, Fitbit, Google Fit, Samsung Health, Withings, Carbon, Duolingo, Strava; Apple HIG, NN/g, Material yönergeleri. Kaynak bağlantıları maddelerin içinde. Erişilemeyen sayfa olduğunda "kaynak bulunamadı" yazıldı, uydurulmadı.

### Görünür kelime (390 px, demo)

| Ekran | Şimdi | K8 bütçesi | En ağır kartlar |
|---|---|---|---|
| Bugün | 153 | 120 | Öğünler 39, Su 23, "Harcaman artık tartından ölçülüyor" 21 |
| Öğünler | 346 | 200 | Öneriler 90, kalori kartı 57, Öğle 49 |
| İlerleme | 648 | 300 | Tartı geçmişi 97, Rozetler 73, Hedefe yolculuk 69 |
| Ölçüm | 357 | 220 | Ölçülerim 78, Vücut kompozisyonu 73, Sağlık 62 |
| Ayarlar | 301 | 220 | Haftalık menü 72, Yedekle ve taşı 56 |
| Başlangıç programı | **659** | (yok) | Haftalık görev listesi |
| Bilgi kartları | 325 | (yok) | Kart başına 2–3 satır özet |
| Beden asistanı | 277 | (yok) | Kaynak ve güven satırı 34 kelime |
| Health Connect | 227 | (yok) | 31 kelimelik öncelik paragrafı |
| Doktor raporu | 286 | (yok) | |

K8 bütçesi yalnız beş ana sekmeyi kapsıyor. **Öneri:** Alt sayfalara da ≤ 150 kelime bütçesi konsun (İ-30).

---

## 1. İşçilik hataları (önce bunlar)

| No | Yer | Sorun | Durum |
|---|---|---|---|
| İ-01 | Ölçüm modu, öğren ekranı | 412×915'te sayfa 962 px, 47 px kayıyor; bütün bölgelerde ve üç adımda | 1.14.1 ajanı çalışıyor (İnceleme 3/1) |
| İ-02 | Ölçüm modu etiketleri | Pazu "Omuz ile dirseğin ortası" etiketi medyanın dışına taşıyor (görüntü: `i3/olcum-kol-once-yeni-360-koyu.png`) | 1.14.1 ajanı (İnceleme 3/2) |
| İ-03 | Bugün kilo kartı, az tartı | Yeni kullanıcı 120,0 → 119,1 kg tarttığında büyük sayı 119,8 kg (trend), alt satır "toplam −0,2 kg", grafik düz çizgi (`i3/bugun-kilo-once-yeni-*`) | 1.14.1 ajanı (İnceleme 3/3) |
| İ-05 | Bugün selamlama | "İyi akşamlar, Deniz" 3 satır ve ~110 px kaplıyor (390 px'te ad sığmadığı için kırılıyor). Kalori halkası ilk ekranda yarım kalıyor | Yeni |
| İ-06 | Öğünler kalori kartı | Tek kartta 5 ayrı ikincil satır var: lif ve sodyum; "Bu hafta" çubuğu; "Haftalık bütçenin içindesin…"; "Günü tamamla"; "Hepsini yazdıysan dokun…" dipnotu. K8 (b) kuralını ihlal ediyor | 1.14.1 metin ajanı kapsamında |
| İ-07 | Sağlık alt sayfaları (nabız, tansiyon, uyku) | Sırası şöyle: önce 2–3 satırlık yönerge, sonra boş giriş formu, sonra grafik. Veri olan kullanıcı grafiği görmek için kaydırıyor. Apple Sağlık'ta önce özet ve grafik gelir, "Veri ekle" sağ üsttedir (bkz. Y-06) | Yeni |
| İ-08 | Uyku haftalık grafiği | Demo haftada bir uyku kaydettiği için 7 çubuktan 6'sı kesik çizgili boş kutu. Seyrek veride boş kutular "eksik" duygusu veriyor. Seyrek veride nokta ve çizgi grafiği daha doğru olur | Yeni, küçük |
| İ-09 | Hareketler alt sayfası | Her hareket için 3 numaralı paragraf ve "ağrı varsa" paragrafı var; ekranın %80'i metin | Bkz. Y-09 |

---

## 2. "Burada çok yazı var": metin yerine gösterim

Genel kural (araştırmadan):
- Büyük sayı, küçük birim, tek kelimelik durum etiketi ve bir cümlelik başlık kullanılır.
- Ayrıntı "Nasıl?" ya da (?) dokunuşunun arkasındadır.
- En çok iki düzey olur.

Kaynaklar:
- NN/g kademeli gösterim: https://www.nngroup.com/articles/progressive-disclosure/
- Apple HIG grafikler: https://developer.apple.com/design/human-interface-guidelines/charting-data
- Oura'nın "skor + tek kelime" düzeni: https://support.ouraring.com/hc/en-us/articles/360057791533

| No | Yer | Şimdi | Önerilen gösterim | Kimden | Sürüm |
|---|---|---|---|---|---|
| Y-01 | İlerleme, Hedefe yolculuk | 69 kelime; 35 kelimelik paragrafta tarih cümlenin içinde | **Şelale çubuk:** ilk çubuk hedefin tamamı, her hafta bir çubuk, sağda gri "kalan". Üstte tek satır "~24 Tem 2027", tarih grafikte de işaretli. Fitbit'te kullanıcılar tarihi bulamadığından şikâyet ediyor; o yüzden tarih metin olarak da yazılsın | MacroFactor (https://help.macrofactorapp.com/en/articles/22-get-to-know-your-dashboard), Fitbit dersi (https://community.fitbit.com/t5/Android-App/Weight-loss-goal-progress/m-p/5358484) | Tek satır 1.14.1 (metin ajanı); şelale 1.16.0 Z2 "Kilo" sekmesi |
| Y-02 | İlerleme, Tartı geçmişi | 97 kelime, uzun liste | Son 5 tartı + "Tümü". Her satırda tarih, kg ve trendden fark çipi | Material kart/liste ayrımı (https://m2.material.io/components/cards) | 1.16.0 Z2 |
| Y-03 | İlerleme, Rozetler | 73 kelime; her rozetin açıklaması görünüyor | Rozet biçimi kategoriyi anlatsın: daire = kayıt, altıgen = seri, şerit = kilo ve ölçü. Açıklama yalnız dokununca. Özet'te son 3 rozet + "Tümü" | Apple ödülleri (https://www.macrumors.com/2022/07/07/apple-fitness-gains-dedicated-awards-in-ios-16/) | 1.16.0 Z2 (ANA_PLAN'da "son 3 rozet" var; biçim dili yeni) |
| Y-04 | İlerleme, Gerçek harcaman | Paragraf | Tek satır "Harcaman ~2.820 kcal" + harcamanın haftalık çizgi grafiği + "Nasıl?" | MacroFactor harcama grafiği (https://help.macrofactorapp.com/en/articles/26-how-should-i-interpret-changes-to-my-energy-expenditure) | Tek satır 1.14.1; grafik 1.16.0 |
| Y-05 | Haftalık özet, koç içgörüleri ("Protein geride", "Ara öğün içgörüsü") | Her biri 3–4 satır paragraf | **Kısa kart:** simge, renk bandı, tek cümle, tek düğme ("Kahvaltıya yumurta ekle"). Rakamlar bir küçük çubukta (104 / 153 g) | Oura, WHOOP, Apple Trends okları (https://support.apple.com/108359) | 1.15.0 |
| Y-06 | Sağlık alt sayfaları (nabız, tansiyon, uyku, tahlil) | Üstte 2–3 satır yönerge | Üstte durum: büyük değer + tek kelime bant (Normal / Yüksek normal). Altında grafik. "Nasıl ölçülür?" 3 adımlık kart pencere. Giriş "Ekle" düğmesiyle alt sayfada açılır | Withings renkli şerit ve imleç (https://support.withings.com/hc/articles/201572026), Apple Sağlık | 1.15.0 |
| Y-07 | Tahlil girişi | Her satırın altında "Hedef < 100 mg/dL" | Değer girilince satırın altında **aralık şeridi** belirsin: yeşil aralık, imleç değerde (mevcut `aralikSeridi` bileşeni). Değer yoksa yalnız birim kalsın | Withings, Cronometer'in "renk tek başına anlam taşımaz" ilkesi (https://cronometer.com/blog/designing-for-understanding/) | 1.15.0 |
| Y-08 | Form testi | Her testte 2–3 satırlık açıklama | Testin solunda küçük simge ve tek satır ad. "Nasıl?" 3 kartlık anlatım (mevcut hikâye bileşeni). Geçmiş değer çipi ("geçen 9 kez") | NHS 4 adımlı ölçüm anlatımı (https://www.nhs.uk/health-assessment-tools/calculate-your-waist-to-height-ratio/how-to-measure-your-waist) | 1.15.0 |
| Y-09 | Ev antrenmanı ve hareketler | Numaralı paragraflar | Hareket başına 3 karelik görsel dizi (başla, in, kalk), tek satır ipucu. "Ağrı varsa" ayrı çip. Görseller mevcut manken hattından | Apple Fitness, Oura Learn kart dizisi (https://support.ouraring.com/hc/en-us/articles/4410672624019) | 1.16.0 |
| Y-10 | Başlangıç programı (659 kelime) | Hafta hafta uzun görev listesi | **Haftalık yol haritası:** 4 haftalık yatay şerit, her hafta tek tema simgesi ve tek cümle. O haftanın görevleri yalnız açılınca. Bugünün görevi Bugün ekranında (mevcut `gununGorevleri`) | Noom günlük dersleri ve kademeli gösterim (https://www.justinmind.com/blog/ux-case-study-of-noom-app-gamification-progressive-disclosure-nudges/) | 1.15.0 |
| Y-11 | Bilgi kartları (325 kelime) | Liste, her satırda 2–3 satır özet | **Konu kutuları:** 2 sütun ızgara, her kutuda simge ve başlık. Dokununca mevcut kaydırmalı kart pencere. Okunanlar soluk ve ✓ | Oura Explore, Apple HIG "kısa tut" (https://developer.apple.com/design/human-interface-guidelines/onboarding) | 1.15.0 |
| Y-12 | Health Connect (227 kelime) | 31 kelimelik öncelik paragrafı, her anahtarda 2 satır | Her veri türü tek satır: simge, ad, anahtar, son eşitleme saati. Öncelik kuralı (?) içinde. Eşitleme 24 saatten eskiyse "!" (ANA_PLAN 4.2 Y8a ile birleşir) | Samsung Health, Apple HIG ayarlar (https://developer.apple.com/design/human-interface-guidelines/settings) | 1.17.0 Y8 ile |
| Y-13 | Ramazan modu | 5 satırlık açıklama | Tek satır + "Neler değişir?" kart pencere (3 kart: öğün adları, su dağılımı, oruç ile birleşim) | Apple HIG ayarlar | 1.15.0 |
| Y-14 | Profil, hız seçimi | Her seçenekte 2 satır | Üç seçenek yatay kart olsun. Her kartta büyük "~0,8 kg/hafta" ve küçük tahmini tarih. Açıklama yalnız seçilince | Lose It! plan özeti (https://screensdesign.com/showcase/lose-it-calorie-counter) | 1.15.0 Y4 ile |
| Y-15 | Hatırlatmalar | Her hatırlatmada 2 satır açıklama ve "APK sürümünde" uyarı kutusu | Satır başına saat ve anahtar. Açıklama tek satır, ≤ 40 karakter. APK uyarısı yalnız tarayıcıda ve tek satır | Apple HIG ayarlar | 1.15.0 |
| Y-16 | Öğünler, öneri kartı (90 kelime) | Liste ve açıklama | Öneriler yatay kaydırmalı küçük kartlar: yemek adı, kcal, protein çipi, "Ekle". Açıklama cümlesi yok | MacroFactor kısayol çubuğu (https://macrofactor.com/dashboard-revamp/) | 1.15.0 Y5 ile |
| Y-17 | Su kartı ve su ayarı | Su ayarında 28 kelimelik açıklama | Bardak dizisi (mevcut) yeterli. Ayar sayfasında hedef büyük sayı + "neden?" (?) | Yazio bardak simgeleri (https://help.yazio.com/hc/en-us/articles/360000614997-Where-do-I-track-my-drinks) | 1.14.1 metin ajanı (Ayarlar) |
| Y-18 | Hakkında | 41 kelimelik kaynak paragrafı | Kaynaklar katlanır liste: "Hesap kaynakları (8)" | NN/g | 1.15.0 |
| Y-19 | Beden asistanı, kaynak satırı | 34 kelime | Tek çip "Orta güven" + (?) içinde kaynak ve tarih | Oura güven dili | Z6-F1 onayıyla |
| Y-20 | Bugün, "Harcaman artık tartından ölçülüyor" kartı | 21 kelime, her gün görünüyor | Bir kez göster, kapatınca bir daha çıkmasın (K8 c) | NN/g boş durum (https://www.nngroup.com/articles/empty-state-interface-design/) | 1.14.1 metin ajanı |

---

## 3. "Şurada olmalı": yeni özellikler (ANA_PLAN'da olmayanlar)

ANA_PLAN'da zaten olanlar burada yok: şablonlar, hızlı kalori, sesle yazma, kısayollar, beden takvimi, ilerleme sekmeleri, dışarıda yemek, bakım uyarısı, widget, etiket okuma, akıllı hatırlatma, parolalı yedek, tutarlılık oranı, "Neler yeni", sorun bildir.

| No | Yer | Özellik | Neden | Kaynak | Öneri sürüm |
|---|---|---|---|---|---|
| Ö-01 | Haftalık özet | **Haftalık kontrol olayı:** kalori hedefi değişince "eski 1.980 → yeni 1.920 kcal" geçişi, harcama çizgisi ve "Kabul et / Şimdilik kalsın" düğmeleri. "Kontrole 3 gün" halkası Bugün'de | Hedefin sessizce değişmesi yeni başlayanı şaşırtır; tek olay olarak onaylatmak güven verir | MacroFactor check-in (https://help.macrofactorapp.com/en/articles/247-introduction-to-check-ins-and-coaching-modules), Carbon (https://help.joincarbon.com/en/articles/6004812-weekly-check-in-in-carbon-how-it-works-and-what-to-expect) | 1.16.0 |
| Ö-02 | Yemek ekle, porsiyon | **El ölçüsü her yemekte:** avuç içi = protein, yumruk = sebze ve tahıl, çukur avuç = karbonhidrat, başparmak = yağ. Kiloa'da avuç içi ve yumruk birkaç yemekte zaten var; bütün kategorilere ve tek sayfalık "El ölçüsü rehberi" kartına genişlet | Tartısı olmayan yeni başlayan için en kolay porsiyon. Araştırmada bunu kayıt ekranında yapan popüler uygulama bulunamadı; bu Kiloa'yı ayırır | Precision Nutrition (https://assets.precisionnutrition.com/2020/06/Handout-Hand-portion-guide.pdf) | 1.15.0 Y5 ile |
| Ö-03 | Kurulum sonu | **"Planın hazır" görseli:** bugünden hedef tarihe tek eğri ve üç büyük sayı (günlük kalori, haftalık hız, tarih). Metin ekranı yok | Kullanıcı planı bir bakışta görür | Lose It!, Noom zaman çizelgesi (https://screensdesign.com/showcase/noom-weight-loss-food-tracker); Noom'un 113 ekranı ve sahte geri sayımı ters örnek | 1.15.0 Y4 ile |
| Ö-04 | İlerleme | **Kayıt takvimi ısı haritası:** son 12 haftada kayıt günleri. Esnek seri: haftada bir "dondurma" hakkı | Mükemmellik değil düzenlilik ödüllendirilir; seri kırılınca motivasyon düşmez | MacroFactor Habits (https://macrofactor.com/dashboard-revamp/), Duolingo (https://blog.duolingo.com/how-duolingo-streak-builds-habit) | 1.18.0 (tutarlılık oranıyla birlikte) |
| Ö-05 | Haftalık özet | **Paylaşılabilir hafta kartı:** mevcut `paylas-gorsel` her hafta sonunda bir kez önerilir. Kilo varsayılan olarak gizli | Paylaşım dış motivasyon sağlar | Oura Year in Review (https://support.ouraring.com/hc/lv/articles/360046061373), Strava | 1.16.0 |
| Ö-06 | Bugün, boş durumlar | **İlk hafta ilerlemesi:** "Trend 7 tartıdan sonra" çubuğu (3/7) ve "Harcaman 14 günden sonra ölçülür" çubuğu. Her biri tek satır ve ilerleme göstergesi | Boş alan öğretir ve sistem durumunu söyler | NN/g boş durum, Apple Vitals (https://support.apple.com/120142), Oura 2 hafta taban | 1.14.1 kilo kartıyla başlar; harcama için 1.15.0 |
| Ö-07 | Ölçüm sekmesi | **Ölçü değişim rozeti:** her bölgenin yanında "ilk ölçümden −3 cm" çipi ve 4 noktalık mini çizgi | Tartı durduğunda en güçlü motivasyon | Contura (https://apps.apple.com/app/id6749202389) | 1.16.0 Z2 Vücut |
| Ö-08 | Yemek ekle | **Kalori yoğunluğu noktası açıklaması tek sefer:** nokta rengi bilgisi (yeşil, sarı, turuncu) şu an listede kalıcı satır. Bir kez gösterilsin, sonra (?) | K8 (c) | Noom renk sistemi (https://www.noom.com/support/faqs/using-the-app/logging-and-tracking/food-and-water/2025/10/how-nooms-food-color-system-works/) | 1.14.1 metin ajanına uygun |
| Ö-09 | Bugün | **Sabah ve akşam düzeni:** sabah tartı ve kahvaltı kartları üstte, akşam günü tamamla ve kalan kalori üstte | Gün içinde doğru şey ilk ekranda olur | WHOOP saate göre sıralama (https://www.whoop.com/thelocker/the-all-new-whoop-home-screen) | 1.16.0 |
| Ö-10 | Ayarlar | **Görünüm tercihleri ekranda:** grafik dönemi, yenen/kalan gösterimi ilgili ekranda değiştirilir ve hatırlanır; Ayarlara gömülmez | Apple HIG: göreve özgü seçenek ekranda kalır | Apple HIG ayarlar, MacroFactor "yenen/kalan" düğmesi | 1.15.0 |

---

## 4. Ölçüm ve test kapıları (öneri)

| No | Ne | Nasıl |
|---|---|---|
| İ-30 | Alt sayfalara kelime bütçesi | Her alt sayfa ≤ 150 kelime; program, bilgi kartları ve beden asistanı ilk adımda ≤ 250 | `tools/kelime-butcesi.mjs` alt sayfa listesiyle |
| İ-31 | Yükseklik taşması ve öğe kesilmesi | Binme taraması yalnız üst üste binmeyi buluyor. Medya kutusundan taşan etiket ve tam ekran sayfanın kayması da denetlensin (İ-01, İ-02'den ders) | `tools/olcum-tasma.mjs` (1.14.1 ajanı) genelleştirilir; K7 |
| İ-33 | Az veri profilleri | Her grafik 0, 1, 3 ve 7 kayıtla çekilir; düz çizgi ya da boş kutu dizisi yasak | `tools/profiller.mjs` + `tools/i3-cekim.mjs` |

---

## 5. Önerilen sıra

1. **1.14.1 (şimdi):** İ-01–İ-03 (ajanlar çalışıyor) ve metin diyeti; ayrıca Y-01, Y-04 ve Y-20'nin tek satırlık kısmı ile Ö-08. **Yeni öneri:** İ-05 selamlama.
2. **1.15.0:** Y-05–Y-08, Y-10, Y-11, Y-13–Y-16, Y-18; Ö-02, Ö-03, Ö-10. Çoğu mevcut bileşenlerle (kocKarti, aralikSeridi, kart pencere) yapılır; yeni bileşen yok.
3. **1.16.0:** Y-02, Y-03, Y-09, şelale grafik (Y-01); Ö-01, Ö-05, Ö-07, Ö-09.
4. **1.17.0–1.18.0:** Y-12 (Y8 ile), Ö-04 (tutarlılık oranıyla).

Bu sıra koordinatörün onayını bekler. Onaylanan maddeler ANA_PLAN'ın ilgili sürüm bölümüne ve `docs/DURUM.md`'ye taşınır.
