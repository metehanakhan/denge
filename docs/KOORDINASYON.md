# Denge — Koordinasyon ve inceleme notları

> Bu dosya, projeyi yürüten Claude Code oturumunu yönlendirmek için Cowork (koordinatör) tarafından yazıldı.
> Tarih: 30 Kasım 2026. Kod, 09:20 (UTC) itibarıyla incelendi. Mevcut `docs/ANALIZ.md` doğru yönde; buradakiler onun üzerine eklenir.

## 1. Genel durum

Seçilen yol (bağımlılıksız, vanilla JS, PWA, GitHub Pages) Deniz'in hedefiyle uyumlu: GitHub'da paylaşılır, Android Chrome'dan "Ana ekrana ekle" ile uygulama gibi kurulur, telefon ve tablette aynı kod çalışır. **Bu mimariyi değiştirme.**

İyi gidenler: Mifflin-St Jeor, ABD Donanması formülü (sabitler doğru), trend (EMA) + uyarlanabilir TDEE, protein için referans kilo, güvenli kalori tabanı, Türk besin listesi (~350 kayıt, ev ölçüleri), ücretsiz barkod (BarcodeDetector + Open Food Facts), ölçüleri gösteren manken ve "nasıl ölçülür" kartları, JSON yedek.

## 2. Rakip analizine ek bulgular (ANALIZ.md'de olmayanlar)

| Uygulama / grup | Alınacak fikir |
|---|---|
| **Contura, 3D Measure Me, MeThreeSixty** (3D ölçü) | İki tarih arası farkı mankende renkle göster: hacim kaybı **mavi**, artış **kırmızı**. Bel/boy ve bel/kalça için sağlıklı aralığı skala üzerinde işaretle. Gelecekteki hedef bedeni hayalet olarak çiz. |
| **MacroFactor** | Haftalık "check-in" ekranı: trend değişimi, kayıt uyumu, yeni hedef ve **neden değiştiği** tek kartta. Harcama tahmini haftadan haftaya sert zıplamaz. |
| **Cal AI, Yazio, MFP (2026)** | Fotoğraf/sesle kayıt artık standart ama ücretli ve buluta bağlı. Denge bunu yapmayacak (gizlilik + maliyet); bunun yerine **"dünü kopyala", favori öğün şablonları ve tek dokunuşlu tekrar** ile hızı yakala. |
| **MyFitnessPal** | 2026'da en çok şikâyet: barkodun ücretli olması, reklam, yeniden tasarımla artan dokunuş sayısı. Ölçüt: **bir yemeği kaydetmek ≤ 3 dokunuş** olmalı. |
| **Samsung Health / Health Connect** | Adım, tartı, uyku otomatik gelir. PWA Health Connect'e erişemez; bu ancak ileride Capacitor ile yerel paket yapılırsa mümkün (Faz 3). |

## 3. İncelemede bulunan sorunlar (öncelik sırasıyla)

### P0 — yayından önce şart

1. ✅ *(09:30 itibarıyla tamam: sw.js, ikonlar, daha.js eklendi, uygulama hatasız açılıyor.)* **Eksik dosyalar uygulamayı açmaz.** `app.js` şunları içe aktarıyor/çağırıyor ama henüz yok: `js/views/daha.js`, `sw.js`, `icons/icon.svg`, `icons/icon-192.png`, `icons/icon-512.png`, `icons/maskable-512.png`. Tek bir eksik modül tüm ES modül grafiğini durdurur. Bitirince Chrome DevTools > Lighthouse > PWA "installable" olmalı.

2. **Hareket kalorisi iki kez sayılıyor** (`bugun.js`, `hareketPayi`).
   - Aktivite katsayısı (ör. 1,375 = "günde 5–7 bin adım") zaten günlük adımı içeriyor; ama tüm adımların kalorisi tekrar ekleniyor.
   - Uyarlanabilir TDEE devredeyken harcama zaten tartı trendinden ölçülüyor; hareket eklemek ikinci kez saymak olur (MacroFactor de bu yüzden eklemez).
   - **Düzeltme:** `plan().uyarlanabilir?.guven` `orta`/`yuksek` ise `hareketPayi = 0` ve küçük not: "Harcaman tartı trendinden ölçülüyor, hareket ayrıca eklenmez." Formül modundaysa adımda yalnızca katsayının varsaydığı tabanın **üstündeki** adımları say (1,2→3000; 1,375→6000; 1,55→9000; 1,725→12000), egzersizin %50'si kalsın.

3. **Uyarlanabilir TDEE'nin ilk haftaları şişkin.** Büyük bedende diyetin ilk 10 gününde 1–3 kg su/glikojen gider. Simülasyon (o günkü örnek profil, gerçek TDEE formüle eşit, yenen = hedef, 2 kg su kaybı): algoritma 14. ve 28. günde harcamayı ~180 kcal fazla buluyor → hedef ~180 kcal fazla çıkıyor. (Sıra 20: örnek sayıları çıkarıldı; yeni yapay örnek §4'te.)
   - **Düzeltme:** ilk tartıdan sonraki 14 günü pencereden çıkar; en az 21 gün veri iste; sonucu formül TDEE'nin ±%20'siyle sınırla; haftalık değişimi ±150 kcal ile sınırla (önceki değeri `profil.sonTdee` olarak sakla); güvene göre formülle harmanla (`dusuk`: formül, `orta`: %50/%50, `yuksek`: %100 uyarlanabilir).

4. **Veri kaybı riski.** Her şey `localStorage`'da. Chrome'da "site verilerini temizle" veya uzun süre kullanılmama durumunda hepsi gider.
   - `navigator.storage.persisted()` sonucunu Ayarlar'da göster ("Kalıcı depolama: açık/kapalı").
   - **Haftalık yedek hatırlatması**: son yedekten 7 gün geçtiyse Bugün ekranında kart göster.
   - Yedeği `navigator.share({ files: [...] })` ile paylaşılabilir yap (Android'de doğrudan Google Drive / WhatsApp'a gider); desteklenmiyorsa indir.
   - Fotoğraf eklenirse (Faz 2) mutlaka IndexedDB kullan; localStorage ~5 MB.

### P1 — ilk sürümde olması iyi olur

5. **Hedefler ham tartıya bağlı.** `tartiKaydet` `profil.kilo`'yu son ham tartıya eşitliyor; `plan()` BMR'yi buradan hesaplıyor. Günlük ±1 kg dalgalanma hedef kaloriyi her gün oynatır. BMR, protein, su ve BKİ için **son trend değerini** kullan (tartı yoksa profil kilosu).

6. **Su hedefi büyük bedende yüksek.** 114 kg × 33 ml = 3,76 L. Yağ dokusu su ihtiyacını kilo kadar artırmaz. `referansKilo(p) × 35 ml`, alt sınır 2,0 L, üst sınır 3,5 L + hareket eki öner. (Deniz örneği için ≈ 3,1 L; Sıra 20 yapay örnek.)

7. **Ara hedefler.** 114 → 88 kg uzak bir hedef (Sıra 20 yapay örnek). Kurulumda ve İlerleme'de otomatik kilometre taşları: başlangıç kilosunun %5'i (108,3 kg) ve %10'u (102,6 kg) — klinik olarak anlamlı ilk eşikler — sonra her 5 kg. Ulaşınca kutlama kartı.

8. **Haftalık check-in ekranı** (MacroFactor tarzı): her pazartesi Bugün'ün en üstünde; trend değişimi, kayıt yapılan gün sayısı, ortalama kalori/protein, yeni hedef ve gerekçesi.

9. **Manken karşılaştırma.** `hayalet` zaten var; iki tarih seçtir, bölgeleri fark kadar mavi (küçülme) / kırmızı (büyüme) boya, "Bel −4,5 cm" gibi etiketle.

10. **Open Food Facts araması.** Arama API'si dakikada ~10 istekle sınırlı. Yalnızca kullanıcı "İnternette ara" dediğinde ve ≥600 ms debounce ile çağır; 429 gelirse kibar mesaj. Barkod (ürün) API'si daha geniş limitli, sorun yok.

11. **Test edilebilirlik.** `calc.js` doğrudan `store.js`'e (window, localStorage) bağlı; Node'da test edilemiyor. Saf fonksiyonları `js/hesap.js`'e taşı (parametre alır, store okumaz), `calc.js` onları sarsın. `tests/hesap.test.mjs` ile `node --test` çalışsın. Aşağıdaki referans değerler test vakası olsun.

### P2 — sonraki fazlar

12. İlerleme fotoğrafı (ön/yan, IndexedDB, önceki fotoğrafın yarı saydam hayaletiyle aynı pozu yakalama).
13. Hatırlatmalar: PWA'da zamanlanmış bildirim Android'de güvenilir değil. Uygulama açıkken "su içme zamanı" tostu yeterli; gerçek bildirim Faz 3'te.
14. Faz 3 — Capacitor ile APK: Health Connect (adım, kilo, hidrasyon, beslenme okuma/yazma), yerel bildirimler. Kod tabanı aynı kalır.
15. Tarif/yemek oluşturucu: kendi tarifini malzemelerden kur, porsiyona böl (ev yemekleri için kritik).

## 4. Referans değerler (test vakası — Deniz)

Erkek, 35 yaş (varsayılan; kurulumda gerçek yaş sorulmalı), 181 cm, 114 kg, az hareketli (1,375), hız %0,75/hafta, hedef 88 kg. (6 Aralık, Sıra 20: yapay örnek 114 kg / 181 cm; hedef BKİ 27 referans kilosunun altındaki tam sayı. Formüller aynı, değerler `js/calc.js` ile yeniden üretildi; kimsenin gerçek ölçüsü değil.)

| Değer | Beklenen |
|---|---|
| BKİ | 34,80 → Obezite 1. derece |
| BMR (Mifflin) | 2101 kcal |
| TDEE (formül) | 2889 kcal |
| Günlük açık | 867 kcal (TDEE'nin %30 sınırına takılır; 10'a yuvarlanmış hedefle 869) |
| Hedef kalori | 2020 kcal |
| Referans kilo (BKİ 27) | 88,5 kg |
| Protein / Yağ / Karb. | 142 g / 63 g / 221 g |
| Navy yağ % (boyun 44, karın 125) | ≈ %36,6 |
| Su (öneri 6 sonrası) | ≈ 3,1 L |

**Yoğun mod (119/plan, kullanıcı kararı 11 Aralık).** Varsayılan değerler yukarıdaki gibi kalır; `plan()` değişmez. Kullanıcı içe aktardığı planın daha düşük kalorisinde ısrar ederse Planım onaylı "Yoğun mod" sunar: taban aynı (E 1500 / K 1200), açık ≤ 1250 kcal ve ≤ TDEE %40, hedef = planın kalorisi bu sınırlara kırpılmış (`calc.js` `YOGUN_SINIR`, `yogunSinirlari`, `yogunHedef`). Koşullar: 18–65 yaş, hamile ya da emziren değil, BKİ ≥ 30, son 30 günde yeme bozukluğu ya da kriz işareti yok (şeker ilacında hiç açılmaz). Süre 12 hafta; 4. ve 8. haftada kısa kontrol; iki hafta üst üste haftada vücut ağırlığının %1,5'inden hızlı kayıpta ya da baş dönmesi / güçlü halsizlikte normal moda dönüş önerilir; protein ≥ 1,2 g/kg. Deniz için: TDEE 2889, yoğun en az 1740 kcal (açık 1149; %40 sınırı 1156'ya takılır), varsayılan hedef 2020 kcal aynen. Kaynaklar: NICE CG189 (2014, 600 kcal açık ve düşük kalorili diyetlerde ≥ 800 kcal, en çok 12 hafta, klinik izlem); Jensen ve ark. 2013 AHA/ACC/TOS kılavuzu (erkekte 1500–1800, kadında 1200–1500 kcal; 500–750 kcal açık); Erlinger 2000 ve Johansson 2014 (hızlı kayıpta safra kesesi taşı riski, haftada > %1,5); Leidy 2015 (kayıpta kas koruma için ≥ 1,2 g/kg protein).

## 5. GitHub ve kurulum (yayın kontrol listesi)

- [ ] `README.md` (Türkçe): ekran görüntüleri, özellikler, "Telefona kurulum" adımları, gizlilik notu, tıbbi uyarı.
- [ ] `LICENSE` (MIT), `.nojekyll`, `.gitignore`.
- [ ] Tüm yollar göreli (`./`) — GitHub Pages alt dizinde (`kullanici.github.io/denge/`) çalışmalı. `sw.js` önbellek listesini de buna göre yaz; sürüm değişince eski önbelleği sil.
- [ ] GitHub Pages: Settings > Pages > Branch `main` / root.
- [ ] Android'de test: Chrome → adresi aç → menü → "Uygulamayı yükle". Uçak modunda açılmalı; barkod için kamera izni.
- [ ] Tablet: ≥ 840 px genişlikte yan menü + iki sütun; yatay modda manken ve form yan yana.
- [ ] Lighthouse: PWA installable, Erişilebilirlik ≥ 90, Performans ≥ 90 (mobil).

## 6. Çalışma kuralları

- Önce P0, sonra P1. Her maddeden sonra kısa bir commit.
- Mimari, dil (arayüz Türkçe, kod tanımlayıcıları Türkçe) ve tasarım dilini koru.
- Sağlık güvenliği: kalori tabanı (E 1500 / K 1200) ve açık sınırları (1000 kcal, TDEE %30) gevşetilmez. BKİ ≥ 35 veya bilinen hastalık/ilaç varsa kurulumda "hekim/diyetisyenle konuş" notu.


---

# TUR 2 — Uygulama testi ve "hiç diyet yapmamış kullanıcı" yönü (30 Kasım, 09:30 UTC)

## 7. Test sonucu

Uygulama Pixel 7 (telefon) ve 1280×800 (tablet) görünümünde uçtan uca denendi: kurulum (5 adım) → Bugün → Öğünler → yemek ekleme (arama + porsiyon) → Vücut (manken + "nasıl ölçülür" kartı) → İlerleme → Daha. **Konsol hatası yok.** Görsel kalite yüksek; tablet yan menü + iki sütun düzgün. Kurulumda hesaplanan değerler §4'teki referansla birebir tutuyor (2.120 kcal, 3.032 kcal, 153 g).

Testte görülen küçük hatalar:
- **Su önerisi tehlikeli miktar söylüyor:** uygulama öğlen ilk kez açıldığında "Şimdi 1.450 ml içmek seni yakalar" diyor. Tek seferde öneri en fazla 500 ml olmalı ("Bir bardak iç, sonra saat başı bir bardak"). Kurulum günü, kurulum saatinden önceki saatler beklentiye katılmamalı.
- Su hedefi kurulum özetinde "4 L" görünüyor → §3 madde 6'yı uygula (~3,3 L).
- Yemek önerilerinde ana öğüne uymayan sonuçlar çıkabiliyor (ör. kahvaltı sekmesinde karides/ton balığı). `foods.js`'e `ogun: ['kahvalti','ogle',...]` etiketi ekle ve öneriyi ona göre süz.
- P0 madde 2–4 (hareketin iki kez sayılması, uyarlanabilir TDEE, yedek) henüz uygulanmamış; hâlâ geçerli.

## 8. Ana yön: kullanıcı hiç diyet yapmamış bir yeni başlangıçlı

Deniz'in kendi sözleriyle: hayatında hiç diyet yapmamış, ölçü almamış, kalori hesabı yapmamış. **Uygulama ona bunları öğretip yaptırarak kilo verdirecek.** Şu anki Denge güçlü bir *takip aracı*, ama bilen birini varsayıyor: "kcal", "karb.", "harcama", "trend" gibi kavramlar açıklamasız; açılışta ne yapacağını söyleyen bir yol yok; 11 bölgelik ölçü yeni başlayana ağır. Eksik olan şey **koç**. Aşağıdakiler P0 sayılır (P0 madde 2–4 ile birlikte).

### 8.1 Rehberli 4 haftalık başlangıç programı (en önemli özellik)
Bugün ekranının en üstünde **"Bugünün görevi"** kartı: 1–3 maddelik onay listesi, bitince kutlama. Program `content.js`'te veri olarak dursun (gün → görevler), ilerleme `store`'da.

| Hafta | Amaç | Örnek görevler |
|---|---|---|
| **1 — Öğrenme haftası** | Kayıt alışkanlığı; ne yediğini görmek | 1. gün: sabah tartıl (nasıl tartılır kartı), mezura al, 4 temel ölçü. Her gün: yediğin **her şeyi** yaz (yağ, çay şekeri, ekmek dahil). Hedefe uymaya çalışma, sadece dürüst yaz. 7. gün: "Haftan nasıl geçti" özeti |
| **2 — Bütçe haftası** | Kalori hedefine girmek | Günlük hedefin altında kal; her öğüne protein ekle; sıvı kaloriyi (kola, meyve suyu, şekerli çay) bırak |
| **3 — Hareket haftası** | Su + yürüyüş | Su hedefi; günde 7.000 adım (her hafta +1.000); yemekten sonra 10 dk yürüyüş |
| **4 — Ustalık haftası** | Kendi başına yönetmek | Tabak modeli, dışarıda/misafirlikte yemek, plato ve kötü gün yönetimi; ilk "Haftalık değerlendirme" ve hedef güncelleme |

4. haftadan sonra görevler kalıcı haftalık rutine döner (pazartesi değerlendirme, iki haftada bir ölçü, günlük tartı ve kayıt).

### 8.2 Kavramları yerinde öğret
- İlk açılışta her ana ekranda 3 adımlık **tanıtım turu** (koç işaretleri): "Bu halka senin günlük yakıt bütçen", "Buraya dokunup yemek eklersin" vb. Bir kez gösterilir, Daha > Yardım'dan tekrar açılır.
- Her teknik terimin yanında küçük **(?)**: kcal, protein/karbonhidrat/yağ, harcama (TDEE), trend, BKİ, bel/boy. Dokununca 2–3 cümlelik sade açıklama. Arayüzde "Karb." yerine "Karbonhidrat".
- Bilgi kartlarının ilk 7'si **sıralı** gösterilsin (rastgele değil): 1) Kalori nedir, neden sayarız 2) Tartı neden her gün oynar 3) Protein neden önemli 4) Sıvı kaloriler 5) Porsiyonu gözle tahmin 6) Dışarıda yemek 7) Kötü bir gün planı bozmaz.

### 8.3 Tartıya gerek kalmadan porsiyon: "El ölçüsü"
Yeni başlayan mutfak tartısı kullanmaz. Porsiyon ekranına **el ölçüsü** seçenekleri ve resimli bir rehber kartı: avuç içi (et/tavuk/balık ~100–120 g), yumruk (pilav/makarna/sebze ~1 su bardağı), avuç (kuruyemiş/meyve ~30 g), başparmak (yağ/fıstık ezmesi ~1 yemek kaşığı). Ev ölçüleri zaten var; el ölçüsünü yanına ekle.

### 8.4 Ne yiyeceğini söyle: hazır menü ve tabak modeli
- **Öğün bütçesi:** hedefi öğünlere böl (kahvaltı %25, öğle %30, akşam %30, ara %15 → 530 / 640 / 640 / 310 kcal). Öğünler ekranında her öğünün kendi halkası.
- **Hazır günlük menüler:** Türk mutfağından en az 14 örnek gün (ev yemeği, iş yerinde, dışarıda, misafirlik, hafta sonu kahvaltısı), hedef kaloriye otomatik ölçeklenir. "Bu menüyü bugüne ekle" ile tek dokunuş; sonra yenmeyeni sil.
- **Tabak modeli kartı:** yarım tabak sebze/salata, çeyrek protein, çeyrek tahıl + bir kase yoğurt/ayran (Türkiye Beslenme Rehberi TÜBER 2022 "Sağlıklı Tabak" ile uyumlu).

### 8.5 Gün sonu ve hata toleransı
- **"Günü tamamla" düğmesi** (akşam 20:00'den sonra Bugün'de): gün özeti + yarın için tek öneri. Uyarlanabilir TDEE yalnızca **tamamlanmış günleri** kullansın (eksik kayıtlı günler harcamayı olduğundan düşük gösterir).
- **Kötü gün**: hedefi aşınca yargılamayan mesaj ("500 kcal fazla ≈ 65 g yağ; yarın normal plana dön, telafi için aç kalma"). Haftalık bütçe görünümü: 7 günün toplamı hedefin altındaysa hafta başarılı.
- **Tartı panik koruması:** trende göre +0,8 kg'dan büyük sıçramada "Bu büyük ihtimalle su/tuz; trend çizgine bak" notu. İlk 2 haftada 2–4 kg hızlı düşüşün çoğunun su olduğu önceden söylenmeli (beklenti yönetimi). Trend 14 gün düzse plato kartı.

### 8.6 Ölçüyü kolaylaştır
- Ölçü günü sihirbazında **4 temel bölge** (boyun, bel, karın, kalça) varsayılan; diğer 7'si "İleri seviye (isteğe bağlı)". 4 bölge vücut yağı + bel/boy + bel/kalça için yeterli.
- İlk ölçüden önce "İhtiyacın olanlar" kartı: terzi mezurası (yoksa ip + metre/cetvel yöntemi), ayna, sabah aç karnına. Yardım isteyebileceği ölçüleri (omuz, göğüs) işaretle.

### 8.7 Hatırlatmalar (APK sürümü için)
Alışkanlık oluşturmada en etkili şey hatırlatma. PWA'da Android zamanlanmış bildirimi güvenilir değil, ama Code zaten Capacitor APK iş akışı kurdu → **`@capacitor/local-notifications`** ekle (web'de sessizce devre dışı). Varsayılanlar: 08:00 tartı, 12:30 öğle kaydı, 20:30 akşam kaydı + günü tamamla, su (10:00–20:00 arası 2 saatte bir, isteğe bağlı), pazartesi 09:00 haftalık değerlendirme, iki haftada bir ölçü günü. Hepsi Daha > Hatırlatmalar'dan açılıp kapanır. Deniz için **önerilen kurulum yolu APK** olsun (bildirim + kalıcı veri); README buna göre güncellenmeli.

### 8.8 Kurulumu yeni başlayana göre genişlet
- "Daha önce kalori saydın mı?" sorusu → hayır ise rehberli program açık başlar.
- Sağlık soruları (diyabet, tansiyon, böbrek/kalp hastalığı, düzenli ilaç): herhangi biri evetse plan ekranında belirgin "Başlamadan önce doktoruna danış" kartı; tansiyon varsa sodyum hedefi 1.500 mg.
- **"Neden kilo vermek istiyorsun?"** sorusu (serbest metin): zorlanılan anlarda (hedef aşımı, plato) bu cümle gösterilir.
- Hız seçiminde yeni başlayan için **Dengeli varsayılan**, "Hızlı" seçilirse "ilk deneyiminde sürdürmesi zor olabilir" uyarısı.

### 8.9 Motivasyon
Rozetler: ilk tam gün, 7 gün kesintisiz kayıt, ilk 1 kg (trend), %5 (114 kg), %10 (108 kg), ilk 5 cm bel kaybı, 30 gün. Mankende ilk ölçüye göre değişim karşılaştırması (§3 madde 9) ilk ayın sonunda otomatik "Bir ayda ne değişti" kartı olarak gösterilsin.

## 9. Önerilen sıra (Tur 2 sonrası)

1. P0: hareket çift sayımı, uyarlanabilir TDEE sınırları + yalnızca tamamlanmış günler, yedek hatırlatması (§3 madde 2–4)
2. Su öneri düzeltmesi + su hedefi (§7, §3 madde 6)
3. Rehberli program + "Bugünün görevi" (§8.1) ve tanıtım turu / (?) açıklamaları (§8.2)
4. Öğün bütçesi + hazır menüler + el ölçüsü + tabak modeli (§8.3–8.4)
5. Günü tamamla, kötü gün, tartı panik koruması (§8.5)
6. Ölçü sihirbazında 4 temel bölge (§8.6), kurulum genişletmesi (§8.8)
7. Yerel bildirimler (APK) (§8.7), rozetler (§8.9), sonra §3 P1 maddeleri
8. Her adımda: `node --test` ile formül testleri, telefon + tablet ekran kontrolü, `sw.js` SURUM artışı


---

# TUR 3 — Piyasa araştırmasından yeni özellikler (30 Kasım, 09:40 UTC)

Bakılanlar: yemek planlama/tarif uygulamaları (Eat This Much, Mealime, Plan to Eat, Prepear), yerli uygulamalar (Diyetkolik, Diyet 7/24, DiyetZeka), ilerleme fotoğrafı uygulamaları (FormaTrack, PhotoJourney, SeeMyChange), Noom'un davranış programı ve yayınları, 2026 trendleri (GLP-1 eşlikçi uygulamaları, "kas koruma", lif), Capacitor Health Connect eklentileri, TÜBER 2022.

**Genel bulgu:** Menü planı, alışveriş listesi, tarif hesaplama, ilerleme fotoğrafı ve hatırlatıcılar rakiplerde neredeyse hep ücretli (Eat This Much Premium, Yazio Pro, MFP Premium+, Diyetkolik'te diyet listeleri). Yerli uygulamalar "hazır diyet listesi" satıyor ama kullanıcının kendi ev yemeğini hesaplamıyor. Denge'nin farkı: **hepsi ücretsiz, cihazda ve Türk mutfağına göre.**

## 10. Tarif ve mutfak

### 10.1 Tarif hesaplayıcı (P1, en yüksek değer)
Türk ev yemeğinin kalorisini belirleyen asıl şey **tencereye giren yağ**; hazır veritabanı değerleri bunu bilemez.
- "Tarif oluştur": malzemeleri veritabanından seç + gram/ev ölçüsü → toplam kalori/makro. Sonra **porsiyon sayısı** ya da **pişmiş toplam ağırlık** gir → porsiyon/100 g değeri. Kendi yemeği olarak kaydedilir ("Annemin kuru fasulyesi").
- Sihirbaz özellikle sorar: "Kaç yemek kaşığı yağ koydun?" (1 yk zeytinyağı ≈ 13,5 g ≈ 120 kcal), "Salça/tereyağı var mı?".
- Çiğ/pişmiş uyarısı: pirinç, bulgur, makarna, kuru baklagil ve et için "çiğ mi pişmiş mi tartıyorsun?" seçimi (pişince ağırlık ~2,5–3 kat artar ya da etin ağırlığı ~%25–30 azalır).
- Tarifi tek dokunuşla öğüne ekle; tarif kartında porsiyon başına protein büyük yazsın.

### 10.2 Hafifletme önerileri ("Takas")
Yüksek kalorili bir şey kaydedilince altta tek satır: "Fırında karnıyarık seçsen ~120 kcal daha az". Takas tablosu `content.js`'te: kızartma→fırın/ızgara, tam yağlı→light peynir/yoğurt, beyaz ekmek→tam buğday (aynı dilim, daha çok lif), kola→ayran/maden suyu, şekerli çay→şekersiz, pilav→bulgur, baklava→sütlü tatlı, cips→leblebi. Kaydedilen kalori haftalık toplanıp gösterilir ("Bu hafta takaslarla 1.050 kcal kazandın").

### 10.3 Türkiye'ye özgü sayaçlar (P1, küçük iş, büyük etki)
- **Çay sayacı:** Bugün ekranında tek dokunuşla bardak + şeker sayısı. 1 küp şeker ≈ 4–5 g ≈ 16–20 kcal; günde 8 bardak × 2 şeker ≈ 300 kcal. Haftalık "çaydan gelen şeker" grafiği.
- **Ekmek sayacı:** dilim sayısı (beyaz/tam buğday/köy). Türk diyetinde enerjinin önemli kısmı ekmekten geliyor; görünür kılmak tek başına etkili.
- **Sebze-meyve porsiyonu:** TÜBER 2022 önerisi günde en az 5 porsiyon; günlük 5 kutucuk.
- **Tuz:** TÜBER hedefi 5 g tuz (≈2.000 mg sodyum). Sodyum hedefini 2.300 yerine **2.000 mg** yap; ayran, beyaz peynir, zeytin, turşu, sucuk kaydında "tuzlu" rozeti.

### 10.4 Tarif kütüphanesi + haftalık menü + alışveriş listesi (P1-b)
- 40–60 hafif Türk tarifi (`js/tarifler.js`): malzeme, adımlar, süre, porsiyon, kcal/protein/lif; etiketler (hızlı ≤20 dk, yüksek protein, tek tencere, işe götürülebilir, misafir). Klasiklerin hafif versiyonları: az yağlı mercimek çorbası, fırında karnıyarık, zeytinyağlı taze fasulye (2 yk yağ), tavuk sote, menemen (1 tatlı kaşığı yağ), yoğurtlu semizotu, mercimek köftesi, fırında köfte-sebze, tavuklu bulgur pilavı, ton balıklı salata, yulaf lapası, kısır.
- **Haftalık plan:** 7 günü tarif/hazır menüyle doldur (otomatik "doldur" düğmesi hedefe göre seçer; kullanıcı sürükleyip değiştirir). Plan gününe gelince öğün tek dokunuşla kaydedilir.
- **Alışveriş listesi:** plandaki tariflerden otomatik, reyonlara göre (manav, kasap/tavukçu, şarküteri, bakliyat-kuru gıda, süt ürünleri), miktarlar toplanır; işaretlenebilir; `navigator.share` ile WhatsApp'a metin olarak gönderilir.
- Pazar günü "hazırlık" kartı: haftanın baklagilini haşla, tavuğu marine et, sebzeyi doğra.

### 10.5 Ertelenen
Web sitesinden tarif içe aktarma (CORS nedeniyle tarayıcıda olmaz; APK'da CapacitorHttp ile ileride), fotoğraftan kalori (bulut + ücret gerektirir; gizlilik ilkesine aykırı).

## 11. Ölçümler ve sağlık göstergeleri

### 11.1 İlerleme fotoğrafı (P2'den P1'e çıkar)
Rakiplerin hepsinde var ve tartı durduğunda en güçlü motivasyon.
- Ön / yan / arka, iki haftada bir (ölçü günüyle birlikte).
- **Hayalet kalıp:** önceki fotoğraf kamerada yarı saydam görünür; aynı mesafe/poz. Zamanlayıcı (10 sn).
- Karşılaştırma: yan yana + kaydırıcı. İsteğe bağlı yüz bulanıklaştırma.
- IndexedDB'de, cihazda; yedeğe dahil etmek isteğe bağlı (büyük dosya uyarısı). Web'de `getUserMedia`, APK'da aynı kod çalışır.

### 11.2 Tartı dışı zaferler (NSV) ve fonksiyonel testler
Kilo yavaşladığında kişiyi tutan şey bunlar. Ayda bir "Form testi":
- **30 saniye sandalyeden kalk-otur** sayısı (bacak gücü, güvenli, ekipmansız).
- **Yürüyüş testi:** 1 km'yi kaç dakikada yürüdün / 6 dakikada ne kadar yürüdün.
- **Merdiven:** kaç kat nefes nefese kalmadan.
- **Kıyafet:** pantolon bedeni, kemer deliği. Serbest not + fotoğraf.
İlerleme ekranında "Kilo dışı ilerleme" kartı.

### 11.3 Sağlık değerleri (kullanıcı girer)
- **Tansiyon** (büyük/küçük, nabız) — 120 kg'da önemli; 140/90 üstü tekrarlanırsa "doktora görün" kartı.
- **Dinlenme nabzı** (sabah).
- **Kan tahlili** (isteğe bağlı): açlık şekeri, HbA1c, LDL, HDL, trigliserit, ALT. Kurulumda öneri kartı: "Başlamadan önce bir check-up tahlili yaptırırsan 3 ay sonra iyileşmeyi rakamla görürsün." Kilo verdikçe bu değerlerin düzeldiğini grafikte görmek çok güçlü bir motivasyon.
- **Uyku:** yatış/kalkış saati + 1–5 kalite. Kısa uyku ertesi gün iştahı artırır; 6 saatin altında öneri kartı.

### 11.4 Kas koruma göstergesi
Navy yüzdesinden **yağ kütlesi** ve **yağsız kütle** trendi (§3'teki referansla). Yağsız kütle hızlı düşüyorsa uyarı: protein hedefini tuttur + kuvvet antrenmanı. 2026 trendi ("kilo değil kas") ile uyumlu.

## 12. Hareket

### 12.1 Ev kuvvet programı (P1)
Kanıt: diyet sırasında direnç egzersizi yağsız kütle kaybını azaltır, yağ kaybını artırır (2025 sistematik derleme/meta-analiz, PMC12406911); evde yapılan program bile kas fonksiyonunu korur (EXCEL pilot RKÇ, PMC12323239).
- 120 kg yeni başlayana uygun, eklem dostu, ekipmansız 8 haftalık program; haftada 2–3 gün, ~20 dk. Hareketler: duvar şınavı → tezgâh şınavı, sandalyeye otur-kalk, kalça köprüsü, su şişesi/çanta ile tek kol çekiş, duvarda plank, adım çıkma (basamak), yüzüstü süperman. Her hafta tekrar ya da zorluk artar.
- Her hareket için basit SVG çizim + 3 madde teknik + "Dizinde/belinde ağrı varsa" alternatifi.
- Set/tekrar kaydı; tamamlanan antrenman hareket kalorisine değil (küçük) **görev ve rozet** sistemine bağlansın.
- Rehberli programın (§8.1) 3. haftasında başlar.

### 12.2 Yürüyüş programı
İlk haftanın ortalama adımı taban alınır, her hafta +1.000 (üst 10.000). "Yemek sonrası 10 dk" görevi. Hava kötüyse ev içi alternatif.

### 12.3 Health Connect (APK) — P1'e çıkar
Code APK iş akışını kurduğu için artık mümkün. `@capgo/capacitor-health` (açık kaynak, Health Connect okuma/yazma): adım ve kilo **oku** (Samsung Health, Mi Fitness, akıllı tartılar Health Connect'e yazıyor), kilo ve hidrasyon **yaz**. Web sürümünde yoksa elle giriş aynen kalır. Not: Google Fit API'leri 2026 sonunda kapanıyor; doğru yol Health Connect.

## 13. Davranış ve koçluk (TUR 2'ye ek)

- **"Neden yedim?" notu** (isteğe bağlı, ara öğünde): açlık / stres / sıkılma / sosyal / alışkanlık. Haftalık içgörü: "22:00 sonrası atıştırmalar bu hafta 1.400 kcal; çoğu 'sıkılma'". Noom'un çekirdeği bu farkındalık.
- **Açlık ölçeği** (1–10) öğün öncesi; 8+ ise "çok acıkmadan ara öğün planla" önerisi.
- **Eğer–o zaman planları:** kullanıcı kendi zor anlarını yazar ("Eğer ofiste pasta olursa, yarım dilim alırım"); o durum günü/saatinde hatırlatılır.
- **Gerçekçi beklenti grafiği:** hedefe tek tarih değil **aralık** göster (iyimser–kötümser). Araştırmalar insanların beklentisinin çok yüksek olduğunu ve bunun bırakmaya yol açtığını gösteriyor (Noom yayınları, 2024).
- **Bakım modu:** hedefe ulaşınca kaloriyi 2–4 haftada kademeli olarak harcamaya çıkar; haftalık tartı ve aylık ölçüye geç. Kilo geri gelirse (+2 kg trend) erken uyarı.
- **Diyet molası (isteğe bağlı):** 12 hafta sonra 1–2 hafta bakım kalorisi önerisi; motivasyon ve sürdürülebilirlik için.
- **Ramazan modu (Şubat 2027'ye yetişmeli):** öğünler sahur/iftar/ara; su hedefini iftar–sahur arasına böl; hatırlatıcıları buna göre kaydır; oruç zamanlayıcısını gizle.

## 14. Veri ve paylaşım

- **Doktor/diyetisyen raporu:** son 1–3 ay özeti (kilo trendi, bel, tansiyon, kan değerleri, ortalama kalori/protein) yazdırılabilir sayfa (`@media print`) → PDF olarak kaydet / paylaş.
- **CSV dışa aktarma** (tartı, ölçü, günlük toplamlar) — Excel'de açılır.
- **Açık tema** (gün ışığında okunabilirlik) + sistem temasına uy.

## 15. TUR 3 öncelik sırası (TUR 2 §9'dan sonra)

1. §10.3 Türkiye sayaçları (çay, ekmek, sebze-meyve) + sodyum 2.000 mg
2. §10.1 Tarif hesaplayıcı (yağ sorusu, çiğ/pişmiş)
3. §12.1 Ev kuvvet programı + §12.2 yürüyüş programı (rehberli programa bağla)
4. §11.2 Form testi ve tartı dışı zaferler + §11.3 tansiyon/uyku/kan değerleri
5. §12.3 Health Connect + yerel bildirimler (APK)
6. §11.1 İlerleme fotoğrafı (IndexedDB)
7. §10.2 Takas önerileri, §10.4 tarif kütüphanesi + haftalık menü + alışveriş listesi
8. §13 davranış özellikleri, Ramazan modu, bakım modu; §14 rapor/CSV/açık tema

Ana ekran sadeliği korunmalı: yeni kartlar Bugün'e ancak **görev** olarak gelir; geri kalanı ilgili sekmede yaşar. Her yeni özellik rehberli programda bir haftaya bağlanmalı ki yeni başlayan hepsiyle aynı gün karşılaşmasın.

Kaynaklar: TÜBER 2022 (Sağlık Bakanlığı HSGM); Direnç egzersizi ve diyetle kilo kaybı sistematik derleme ve meta-analizi (PMC12406911, 2025); EXCEL ev tabanlı direnç pilot RKÇ (PMC12323239, 2025); Düzenli tartılma sistematik derlemesi (PubMed 26896865); Tartılmanın psikolojik etkisi meta-analizi (PMC4917920); @capgo/capacitor-health dokümantasyonu.
