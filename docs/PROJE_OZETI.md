# Denge: kişisel kilo verme koçu (proje özeti ve görüş isteği)

> Bu belge projeyi hiç görmemiş birine (başka bir yapay zekâ ya da danışman) baştan sona anlatmak ve **eleştirel görüş** almak için yazıldı. Sonundaki "Senden istediğimiz" bölümüne göre dönüş yaparsan çok işimize yarar.

Tarih: 3 Aralık 2026 · Sürüm: 1.12.2 (yayında), 1.13.0 (yeniden tasarım, bitmek üzere)

---

## 1. Ne bu?

Denge, **hiç diyet yapmamış, kalori saymamış, ölçü almamış** bir yetişkini adım adım kilo verdirmeye götüren, Türkçe, kişisel bir sağlık uygulaması. Bir takip aracı değil, bir **koç** gibi davranır: her gün ne yapacağını söyler, her kavramı sade dille ve görsellerle anlatır.

- **İlk ve asıl kullanıcı:** Uygulamanın sahibi; kilo vermek isteyen yetişkin bir erkek (kişisel ölçüler belgelere yazılmaz; örnekler ve testler yapay profili kullanır: `docs/KOORDINASYON.md` §4). Huawei Watch GT 4 kullanıyor, verileri Google Health / Health Connect'te.
- **Platform:** Android telefon ve tablet. Hem web uygulaması (PWA) hem imzalı APK.
- **Dil:** Arayüz, kod tanımlayıcıları ve belgeler Türkçe.
- **Gizlilik:** Hesap yok, bulut yok, sunucu yok. Bütün veriler telefonda kalır (localStorage + IndexedDB). Yedek dosya olarak dışa aktarılır.
- **Kaynak kod:** github.com/metehanakhan/denge (herkese açık; GitHub Pages ile web sürümü, GitHub Actions ile imzalı APK).

**Nasıl geliştiriliyor:** Kodu Claude Code yazıyor; ikinci bir Claude (koordinatör) piyasa araştırması, bilimsel hesap tasarımı, yol haritası ve test denetimi yapıyor. Kullanıcı karar veriyor ve telefonda deniyor. Her iş bir "Prompt" olarak yol haritasına yazılıyor, Code sırayla uyguluyor, koordinatör kendi bilgisayarında bağımsız olarak test ediyor.

---

## 2. Teknik yapı

| Konu | Seçim |
|---|---|
| Kod | Vanilla JavaScript (ES modülleri), framework yok, web tarafında npm bağımlılığı yok |
| Boyut | ~17.000 satır JS/CSS, ~55 modül |
| Depolama | localStorage (küçük JSON), IndexedDB (fotoğraflar) |
| Çevrimdışı | Service worker, tüm dosyalar önbellekte |
| Android | Capacitor 8; eklentiler: yerel bildirimler, ML Kit barkod, Health Connect (@capgo/capacitor-health 8.x), özel AppIcon ve ayar yönlendirme eklentileri (Java) |
| Yayın | GitHub Pages (web), GitHub Actions ile imzalı APK (sabit anahtar, GitHub Secrets) |
| Test | 194 birim testi (node:test), 20 adımlı uçtan uca "duman testi" (gerçek Chrome, DevTools protokolüyle, bağımlılıksız), tanımsız değişken taraması, tasarım kuralı testleri (birimsiz sayı, yasak sözcük, ara nokta vb.) |
| Performans | Lighthouse: erişilebilirlik 100, en iyi uygulamalar 100, performans ~94; açılış < 1,5 sn hedefi (4× yavaşlatılmış CPU ile) |

---

## 3. Özellikler (ekran ekran)

### Kurulum (16 ekran, ekranda tek soru)
Hoş geldin → ad → cinsiyet → yaş (çark) → boy (dikey cetvel) → kilo (yatay cetvel) → hedef kilo (cetvel + sağlıklı BKİ bandı + "ilk durak %10" önerisi) → neden (çipler + serbest metin; zor günlerde koç hatırlatır) → günlük hareket (4 görsel kart) → akıllı saat var mı → daha önce kalori saydın mı → sağlık durumları (şeker, tansiyon, böbrek, kalp, ilaç) → hız (Rahat / Dengeli / Hızlı; her birinde dinamik modelden **tahmini varış ayı** ve günlük kalori) → "planın hazırlanıyor" anı → plan özeti + projeksiyon grafiği + "Hedefime söz veriyorum" → bildirim izni.

### Bugün
- Saate göre karşılama ("Günaydın, …"; özel font Unbounded).
- Kalori göstergesi (koyu temada ışıltılı yay, açık temada renkli kart): kalan, yenen, hedef.
- Adım kutusu (Health Connect'ten; kaynak ve son eşitleme saati; dokununca günlük/haftalık grafik).
- Su kutusu (bardak sayacı), protein ve makrolar, kilo kutusu (trend + mini grafik + hızlı tartı).
- Öğünler, "Dünkü gibi" tek dokunuşla tekrar.
- Günün görevi (4 haftalık başlangıç programı), haftalık kontrol kartı, seri (haftada 1 boş gün affedilir).
- Ortadaki "+" ile hızlı ekleme: öğün, su, tartı, ölçü, hareket.

### Öğünler ve yemek ekleme
- 373 yemeklik, Türk mutfağı ağırlıklı, elle doğrulanmış veritabanı (14 kategori). Her yemek tek kayıt; aynı yemeğe farklı kalori yok (rakiplerde en çok şikâyet edilen sorun).
- Arama, son yenenler, favoriler; "tek satır" serbest metin ayrıştırıcı ("2 yumurta, 1 simit, çay şekersiz").
- Porsiyon: gram cetveli, el ölçüsü görselleri (avuç, yumruk, kaşık), Türk mutfağı sayaçları (çay bardağı, su bardağı, yemek kaşığı).
- Barkod okuma (Open Food Facts), tarif hesaplayıcı (malzemelerden porsiyon kalorisi), yağ/tuz uyarıları, takas önerileri, haftalık menü ve reyonlara ayrılmış alışveriş listesi.

### Ölçüm (vücut ölçüleri)
- **3B manken:** MakeHuman (CC0) taban modeli + Blender ile önceden render edilmiş 16 BKİ seviyesi × 2 cinsiyet × 12 açı. Kullanıcı kilo verdikçe manken incelir; sürükleyerek döner; bölgeler dokunulabilir.
- **Ölçüm modu (tam ekran):** Öğren → Ölç → Sonuç.
  - Öğren: Bul / Sar / Oku adımları; nirengi noktaları (son kaburga, kalça kemiği) 3B görsel üstünde işaretli; "sık yapılan hata" gösterimi.
  - Ölç: büyük sayı + cetvel seçici (klavye yok), "geçen sefer" işareti, Türkçe tarih, isteğe bağlı ikinci ölçüm (ortalama), 8 cm'den büyük sıçramada "emin misin".
  - Sonuç: değişim, mini grafik, ölçü gününde sıradaki bölge.
- 11 bölge (boyun, omuz, göğüs, pazu, ön kol, bilek, bel, karın, kalça, uyluk, baldır).
- Yağ oranı: Navy + RFM (Relative Fat Mass) ortalaması; bel/boy, bel/kalça oranları.
- **Beden asistanı:** 11 markanın beden tablosuna göre "hangi bedeni almalıyım" (göğüs/bel/kalça), "bir beden küçüldün" rozeti.
- Sağlık: tansiyon, nabız, uyku, tahlil kayıtları; uyku apnesi risk sorusu (boyun ≥ 43 cm + BKİ ≥ 30).

### İlerleme
- Kilo trendi (EMA, günlük dalgalanmayı süzen çizgi), dönem seçimi, dinamik modelden "beklenen yol" bandı.
- Hedefe yolculuk (%, kalan kg, tahmini tarih aralığı, hedefteki bakım kalorisi).
- Uyarlanabilir harcama (aşağıda), hareket trendi, kalori geçmişi, ilerleme fotoğrafları (önce/sonra kaydırıcı, ay kolajı, isteğe bağlı yüz bulanıklaştırma), kilo dışı kazanımlar, kilometre taşları ("−5 kg ≈ iki paket un").

### Daha (ayarlar ve araçlar)
Profil ve hedefler, hesaplamalar (nasıl hesapladık), modlar (kilo verme, bakım, diyet molası, Ramazan), başlangıç programı, su ayarları, hatırlatmalar, saat ve tartı (Health Connect), görünüm (Gece / Gün teması, 3 uygulama simgesi), yedekle / geri yükle, bilgi kartları, doktor raporu (PDF/yazdırılabilir), ev antrenmanı programı, gizlilik.

### Anlatım dili
Uzun metin yok. Bütün açıklamalar **kart pencere** ile: ekranın ortasında, arkası bulanık, kaydırmalı 2–5 kart, her kartta çizim + tek cümle. Bilgi konuları sonunda kendiliğinden kapanır; kurulum rehberleri son kartta kullanıcıyı doğrudan ilgili Android ayarına götürür (Health Connect izni, bildirim izni, Health Sync'in Play Store sayfası, pil optimizasyonu). 68 konu.

### Koç
- 4 haftalık başlangıç programı (her gün 1–3 küçük görev).
- 28. günde erken ilerleme kontrolü; < %2 ise suçlamadan "kayıt doğruluğu haftası".
- Uyku < 6,5 saat uyarısı, 12–16 haftada bir diyet molası önerisi, plato açıklaması, aralıklı oruç hakkında dürüst bilgi.
- **Hesap verme ortağı:** haftalık özet (yemek ayrıntısı olmadan) WhatsApp'tan bir yakına.
- **Dil kuralı:** "Aştın", "kötü gün", kırmızı rakam yok; kırmızı yalnızca gerçek sağlık uyarısında. Davranış kutlanır, sonuç değil.

---

## 4. Bilim: kalori hesabı (en çok önem verdiğimiz kısım)

**Başlangıç tahmini**
- Dinlenme harcaması: Mifflin-St Jeor. Günlük harcama: × hareket katsayısı (1,2–1,725).
- Örnek profil için (yapay, `docs/KOORDINASYON.md` §4): dinlenme harcaması 2.101, günlük harcama 2.889 → hedef **2.020 kcal**, protein 142 g (referans kiloya göre 1,6 g/kg), su ~3,1 L.

**Güvenlik sınırları (gevşetilmez)**
- Kalori tabanı: erkek 1.500, kadın 1.200.
- Açık en fazla 1.000 kcal ve harcamanın en fazla %30'u.
- Hedef haftada en fazla ±150 kcal değişir.

**Enerji motoru 2.0**
1. **Kilo değişiminin enerji yoğunluğu:** Sabit 7.700 kcal/kg yerine Forbes/Hall bağıntısı: `(9441·F + 1816·10,4) / (F + 10,4)` kcal/kg (F = yağ kütlesi). Ana kullanıcıda ~7.830, 20 kg yağda ~6.830.
2. **Yağ oranı:** Navy + RFM ortalaması (6 puandan fazla ayrışırsa RFM); ölçü yoksa Deurenberg.
3. **Uyarlanabilir harcama, 2 durumlu Kalman filtresi:**
   - Durum: su dalgalanmasından ayıklanmış doku kilosu ve *yazılan kaloriyle denk* günlük harcama.
   - Kullanıcı yemeklerini sürekli eksik yazsa bile hedef doğru hızda kilo verdirir; eksik yazmayı kendiliğinden telafi eder.
   - Kayıtsız günlerde son 7 günün ortalaması büyük belirsizlikle varsayılır. 4σ dışı tartılar yok sayılır. İlk 14 gün tartı gürültüsü yüksek kabul edilir (su/glikojen).
   - Parametreler: q_T = 18, r = 0,6.
   - Sentetik simülasyonda (20 kullanıcı, 240 gün, %15 eksik yazma, %15 boş gün) eski 28 günlük pencere yöntemine göre ortalama hata 91 → 43 kcal/gün; ilk 2–6 haftada 424 → 154; %30 eksik yazmada 310 → 44.
4. **Projeksiyon:** Hall ve ark. (Lancet 2011) dinamik kilo modeli (yağ + yağsız kütle + glikojen, uyumsal termogenez, TEF). Haftalık kontrol kuralı model üzerinde simüle edilerek tahmini varış tarihi ve iyimser/kötümser bant çıkarılır. Örnek profil için 88 kg'a ~49 hafta (Kasım 2027; `docs/bilim/ornek-profil.md`), hedefte bakım ~2.530 kcal.
5. **Haftalık kontrol:** Her pazartesi hedef, öğrenilen harcamaya göre yeniden hesaplanır; değişimin nedeni kart pencereyle anlatılır.
6. **Hareket:** Formül modunda yalnızca taban adımın üstündeki adım ve egzersizin yarısı hedefe eklenir (cihazlar abartır, vücut telafi eder; Pontzer 2016, Careau 2021). Veri modunda hiç eklenmez (harcama zaten tartıdan öğreniliyor).

**Kaynaklar:** Hall 2011 (Lancet), Hall 2007 (Forbes), Woolcott & Bergman 2018 (RFM), Hodgdon & Beckett 1984 (Navy), Mifflin 1990, Morton 2018 (protein), Tasali 2022 (uyku), Byrne 2018 MATADOR (diyet molası), Liu 2022 NEJM (zaman kısıtlı yeme), Unick 2014/2015 Look AHEAD (erken kayıp), Steinberg 2015 (günlük tartılma), Pontzer 2016 / Careau 2021 (egzersiz telafisi). Referans Python uygulaması ve test vektörleri projede (docs/bilim/).

---

## 5. Akıllı saat ve sağlık verisi

- **Zincir:** Huawei Watch GT 4 → Huawei Health → (köprü) Health Sync → Health Connect → Denge. Huawei'nin Health Connect'e resmî eşitlemesi yok, köprü uygulama gerekiyor.
- **Okunanlar:** adım (günlük toplam, çift kaynak ayıklanır), egzersiz oturumları, uyku (evreler), dinlenme nabzı, HRV, SpO2, kilo, yağ oranı, tansiyon; 12 aylık geçmiş.
- **Yazılanlar:** kilo, su, beslenme (kcal + protein).
- **Doğruluk kuralları:**
  - Saatin aktif kalorisi olduğu gibi eklenmez.
  - Elle girilen kaydın üstüne yazılmaz.
  - Aynı egzersiz iki kez sayılmaz.
- **Tanılama:** "Hangi veri geliyor?" ekranı son 7 günü kaynak kaynak gösterir.

---

## 6. Tasarım

İki tema, iki karakter:

- **Gece (koyu):** Premium his. Ana göstergelerin arkasında ışıltı, cam kartlar, ince büyük rakamlar.
- **Gün (açık):** Ferah ve renkli. Konular kendi renginde kutularda: kalori mercan, adım yeşil, su mavi, protein mor.

Ortak kurallar:

- **Yazı tipi:** Onest; karşılama için Unbounded 600 (9 KB'a alt kümelenmiş).
- **Simgeler:** Özel çizilmiş set; koyu mürekkep kutu, köşesinden konu renginde ışık, renk geçişli dolu glif.
- **Kurallar (testle denetlenir):**
  - Her sayının yanında birim olur.
  - Ekranda bir birincil düğme bulunur.
  - Ara noktalı "A · B" metin, büyük harfli etiket ve emoji yok.
  - AA kontrast sağlanır.
  - %200 yazı boyutunda taşma olmaz.
  - Azaltılmış hareket ayarına uyulur.
- **Tam ekran:** Android 15 kenardan kenara çizime göre güvenli alan boşlukları.
- **Uygulama simgesi:** 3 seçenek (mercan dalgalı şerit varsayılan); APK'da ayarlardan değiştirilebilir.

**Geçmiş:** "Lacivert + mercan kartlar" ve ardından "Mezura" (sarı şerit metre, gölgesiz, düz) tasarımları kullanıcı tarafından beğenilmedi. Şu anki Gece/Gün tasarımı ve simge seti onun seçimiyle geldi.

---

## 7. Kalite ve süreç

- Her iş bir commit, ardından testler; koordinatör kendi ortamında bağımsız test ve ekran görüntüsü denetimi yapar.
- **Koordinatörün yakaladığı hatalardan örnekler:**
  - Haftalık menü otomatik doldurma ReferenceError.
  - Android simge dosyalarının `.gitignore` yüzünden depoya hiç girmemesi (CI kırılacaktı).
  - Eski APK'da adım eşitlemesinin hiç çalışmaması (eklenti sürümü uyumsuzluğu).
  - Birimsiz sayılar.
  - Kaydırınca başlığın içeriğin üstüne binmesi.
  - Amerikan tarih biçimi.
- **Telefonda doğrulanması gerekenler:** APK kurulumu, bildirimler, Health Connect izinleri ve gerçek saat verisi, barkod kamerası, simge değiştirme, paylaşım sayfası, tam ekran güvenli alan.

---

## 8. Durum ve yol haritası

**Bitti**
- Temel takip ve Türk mutfağı veritabanı.
- 4 haftalık program.
- Tarif hesaplayıcı, haftalık menü, alışveriş listesi.
- İlerleme fotoğrafları, doktor raporu.
- 3B manken, beden asistanı.
- Health Connect, kart pencere anlatım.
- Enerji motoru 2.0, deneyim dersleri, uygulama içi onay pencereleri.
- GitHub yayını ve imzalı APK.
- Yeni tasarımın büyük kısmı: kurulum, Bugün, Öğünler, Ölçüm, İlerleme, Daha, simgeler.

**Sürüyor**
- Yeniden tasarımın son adımı (tablet, iki tema son kontrol) ve 1.13.0.

**Açık kararlar**
- Uygulamanın adı: "Denge" genel kalıyor; aday "Kiloa".
- 3B ölçüm animasyonlarının (kısa döngülü klipler) kapsamı.

**Bilinen eksikler**
- Telefonda gerçek kullanım testi henüz az.
- Paylaşım görselinin APK'da paylaşım sayfası yerine inebilmesi.
- Fotoğrafla yemek tanıma yok (bulut gerektirdiği için bilerek kapsam dışı).
- Kadın beden tabloları sınırlı.
- Uyku/HRV verisinin hedef hesabına etkisi yok (yalnızca koç uyarısı).

---

## 9. Senden istediğimiz (görüş isteği)

Lütfen dürüst ve eleştirel ol; övgüye ihtiyacımız yok, **eksik ve hatalara** ihtiyacımız var. Her öneriyi "neden", "ne kadar etkili" ve "nasıl yapılır" ile yaz. Öncelik sırasına koy (en etkili 10 madde önce).

1. **Bilim:**
   - Kalori/harcama motorunda (Kalman + Hall + Forbes) gördüğün zayıflık ya da hatalı varsayım var mı?
   - Protein, açık büyüklüğü, haftalık ±150 kcal kuralı, ilk 14 gün su dönemi, hareket kalorisinin yarısını ekleme gibi kararlar sence doğru mu?
   - Kanıta dayalı eklenmesi gereken bir şey var mı? Örnek: GLP-1 ilacı kullananlar için mod, yaşa göre ayar, bakım fazı, kilo geri alımını önleme.
2. **Kullanıcı deneyimi:**
   - Hiç diyet yapmamış birini ilk 2 haftada bırakmaktan ne alıkoyar?
   - Kurulum akışında fazla ya da eksik soru var mı? Kayıt hızını daha nasıl artırırız?
   - Motivasyon ve alışkanlık tasarımında (seri, görevler, kutlamalar, hesap verme ortağı) ne eksik?
3. **Rakipler:**
   - MacroFactor, Noom, Yazio, Lose It, Cal AI, MyFitnessPal, Diyetkolik ve benzerlerinde olup bizde olmayan, gerçekten fark yaratan özellikler neler?
   - Bizde olup onlarda olmayan güçlü yanlarımızı nasıl öne çıkarırız?
4. **Türkiye'ye özel:**
   - Türk mutfağı, Ramazan, misafirlik, çay kültürü, ekmek alışkanlığı için başka ne yapılmalı?
5. **Sağlık güvenliği:**
   - Yeme bozukluğu riski, kronik hastalıklar (diyabet, tansiyon, böbrek), ilaçlar konusunda ek koruma gerekiyor mu?
   - Hangi durumda uygulama "doktora git" demeli?
6. **Teknik:**
   - Bulutsuz, bağımlılıksız PWA + Capacitor mimarisinde risk ya da iyileştirme görüyor musun? Örnek: veri kaybı, yedekleme, performans, erişilebilirlik.
7. **İsim ve marka:**
   - "Denge" mi, "Kiloa" mı, yoksa başka bir öneri mi? Kısa gerekçeyle.
8. **"Bunu da ekleyin" listesi:**
   - Aklına gelen yeni fikirleri serbestçe yaz; biz eleriz.

**Yanıt biçimi:** Başlıklar halinde. Her maddede: öneri, gerekçe (varsa kaynak), etki (yüksek / orta / düşük), zorluk (kolay / orta / zor).
