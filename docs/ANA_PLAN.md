# ANA PLAN: Kiloa 1.14.1 → 1.18.0 (tek belge, A sekmesi yürütür)

Hazırlayan: koordinatör (Claude), 3 Aralık 2026 22:10. Kullanıcı isteği: "Tümünü, hatta daha iyisini planla. Ana pencere MD'yi okusun, alt pencerelere görev verip takip etsin, bitince kendisi kontrol edip yayına alsın."

**Bu belge diğer planların üstündedir.** Ayrıntı kaynakları:

| Belge | Neyin ayrıntısı |
|---|---|
| `docs/PLAN_Z.md` | Z1–Z5, Y4–Y8 teknik yol: eklentiler, dosyalar, saat |
| `docs/PLAN_BEDEN2.md` (s4) | Beden asistanı F0–F7 |
| `docs/tasarim/yeni/PANTOLON_REHBERI.md` | Pantolon kalıpları ve render |
| `docs/tasarim/yeni/BEDEN2.md` | Beden asistanı tasarımı |
| `docs/bilim/GEMINI_DEGERLENDIRME.md` | Y1–Y8 gerekçe |
| `docs/tasarim/onay/grafik/GRAFIK.md` | Grafik dili |
| `docs/tasarim/onay/UYARI_KARTLARI.md` | kocKarti |

Çelişkide **bu belge** geçerlidir.

---

## 0. İşleyiş: A orkestra şefidir

### 0.1 Roller
- **A (ana pencere, `uygulama` klasörü):** Bu belgeyi okur ve sırayla yürütür.
  - Paralel işleri **kendi alt ajanlarına** verir: Claude Code `Agent` aracı, `isolation: "worktree"`, her ajan kendi dalında.
  - Ajanları takip eder; sonuçları birleştirir, kapılardan geçirir, ön sürüm yayınlar, durumu notlara yazar.
  - Kullanıcıdan mesaj beklemeden durmaz. Bir sürüm bitince bir sonrakine geçer.
  - Yalnız **K9 kapısında** (kullanıcının telefon "tamam"ı) ve **koordinatörün RED notunda** bekler.
- **Eski B ve C pencereleri:** Bu belgeyle kapatılır. Açık dalları `is/b` ve `is/c` A'ya devredilir; içlerinde birleşmemiş iş varsa A alır. İki ayrı insan sekmesi yerine A'nın alt ajanları çalışır, çünkü insan sekmeleri iş bitince durup bekliyordu.
- **Koordinatör:** Görüntüleri ve kodu yarım saatte bir denetler, notlara ONAYLANDI ya da RED yazar. Tasarım kararları bu belgede hazır, A tasarım beklemez. Koordinatörün sonradan yazdığı RED notu her zaman önceliklidir.
- **Kullanıcı:** Her sürümde ön sürüm APK'yı telefonda 10 dakika dener, "tamam" ya da sorun yazar.

### 0.2 Alt ajan kuralları (A uygular)
- **Görev metni:** Her ajana tek iş paketi verilir (bu belgedeki bir madde numarası). Görev metninde: amaç, dokunacağı dosyalar, dokunmayacağı dosyalar, testler, "bitti" ölçütü, onay görüntüleri yolu.
- **Paralellik:**
  - Aynı anda en çok **3 ajan**.
  - Aynı dosyayı iki ajan değiştirmez. A işleri dosya çakışmasına göre böler (§ her sürümün "paralel gruplar" satırı).
- **Teslim:** Ajan bitirince dalında `HAZIR: <madde>` commit'i atar ve özetini döndürür.
- **Çapraz inceleme (K3):** A birleştirmeden önce dalın farkını **başka bir ajana** okutur. Çakışma, ölü kod, Türkçe, birim, orta nokta, gizlilik bakılır.
- **Yetki sınırı:** Ajanlar push, etiket ve APK yapamaz. Yayın yalnız A'dan.

### 0.3 Kalite kapıları (bir sürüm ancak hepsinden geçince ön sürüm olur)

| Kapı | Ne | Nasıl |
|---|---|---|
| K1 Doğruluk | Hesap içeren her iş koordinatörün bağımsız vektörüyle birebir | `docs/bilim/*-vektor.json` testleri |
| K2 Test | `node --test tests/*.mjs` ve duman testi yeşil; test sayısı düşmez | |
| K3 Çapraz inceleme | Başka ajanın okuma raporu commit mesajında | |
| K4 Görsel | Her yeni veya değişen ekran Gece ve Gün | `docs/tasarim/onay/<sürüm>/` |
| K5 Erişilebilirlik | Dokunma alanı ≥ 44 px, karşıtlık AA, `aria-label`, azaltılmış hareket | duman |
| K6 Gerçek kullanıcı | Her görüntü iki profille: **yeni** (1–4 gün, 1–3 tartı, eksik ölçü) ve **demo** (45 gün) | |
| K7 Taşma | Bütün sekme ve alt sayfalar 360 / 390 / 412 px; sayfa ve öğe taşması sıfır | otomatik |
| K8 Metin bütçesi | Görünür kelime: Bugün ≤ 120, Öğünler ≤ 200, İlerleme ≤ 300, Ölçüm ≤ 220, Ayarlar ≤ 220. Kart başına en çok bir ikincil satır, ≤ 60 karakter. Açıklama (?) içine. İpucu bir kez gösterilir. | otomatik |
| K7a Kesilme (İ-31) | Medya ya da kart kutusundan taşan etiket, üç noktada kaybolan rozet ve düğme, tam ekran sayfanın kayması | `tools/tasma-denetimi.mjs`, `tools/olcum-tasma.mjs` |
| K8a Alt sayfa bütçesi (İ-30) | Alt sayfa ≤ 150 kelime; program, bilgi kartları ve beden asistanı ilk adımda ≤ 250 | `tools/kelime-butcesi.mjs` |
| K6a Az veri (İ-33) | Her grafik 0, 1, 3 ve 7 kayıtla çekilir; düz çizgi ya da boş kutu dizisi yasak | `tools/profiller.mjs` + `tools/i3-cekim.mjs` |
| K9 Ön sürüm | GitHub **pre-release** APK (`kiloa-X.Y.Z-on.apk`); Pages güncellenmez. Kullanıcı "tamam" deyince kalıcı sürüm + Pages | elle |

**Performans bütçesi (yeni):** ilk açılış (orta Android, soğuk) ≤ 2 sn; ilk yüklenen JS ≤ 350 KB sıkıştırılmış; ekranlar tembel yüklenir. Duman testine süre ölçümü eklenir; aşarsa uyarı.

### 0.4 Yayın akışı (her sürüm)
1. Ajan işleri → K1–K3 → A birleştirir.
2. K4–K8 görüntü ve testleri → `docs/tasarim/onay/<sürüm>/ONAY_BEKLIYOR.md`.
3. A ön sürümü kendisi yayınlar (K9 öncesi): etiket `vX.Y.Z-on`, GitHub pre-release, APK. Pages yok.
4. Notlara yazılır: "ÖN SÜRÜM HAZIR: link".
5. Kullanıcı dener, koordinatör görüntüleri inceler.
   - İkisi de "tamam" → kalıcı sürüm: etiket `vX.Y.Z`, release, Pages.
   - Biri sorun bildirirse yama ve yeni ön sürüm.
6. A, beklerken **bir sonraki sürümün işlerine başlar**; durmaz.

**Gizlilik ve geçmiş:**
- Kişisel ad, e-posta ve klasör yolu commit'e girmez; push öncesi `git log --all -S"<kişisel klasör adı>"` boş olmalı (`yerel-gecmis` dalı hariç, o asla gönderilmez).
- `--all` ya da `--tags` ile push yok.
- Keystore asla commit'lenmez.

### 0.5 Ortak tasarım kuralları (bütün ekranlar)
- **Bileşenler:** kocKarti (4 seviye), Bölge grafikleri (GRAFIK.md), kart pencere (anlatım), mevcut çip, segment ve cetvel.
- **Yazım:** Her sayının yanında birim. Orta nokta "·" yasak. Emoji yok. Ekran başına tek birincil düğme.
- **Dil:** Yargısız ve ölçüye dayalı ("kalın uyluk" değil, "uyluğu kalçasına göre geniş").
- **Metin:** Her yeni ekran K8 bütçesine uyar. Uzun açıklama yalnız (?) kart penceresinde.
- **Kontrol:** Yeni ekran önce mevcut bir ekranın düzenine benzetilir; yeni bileşen yalnız gerekirse.

---

## 1. Sürüm 1.14.1 "Düzelt" (öncelik: hemen)

**İçerik:**
1. **İnceleme 3** (KOORDINATOR_NOTLARI "DURDUR VE DÜZELT"):
   - (1) Ölçüm modu öğren ekranı ekrana sığar.
   - (2) Etiketler kesilmez.
   - (3) Bugün kilo kartı yeni kural: 7'den az tartıda "ilk hafta" nokta görünümü; ≥ 7 tartıda soluk tartı noktaları + trend; y ekseni yalnız veriden; büyük sayı son tartı.
   - (4) Metin diyeti: 13 madde + K8 testleri.
2. **Z6 birleşmiş parçaların ekranı:**
   - F0 (beden önerisi notları, kumaş çipi) ve F1 (Giysi ölçülerim).
   - Görüntüleri `docs/tasarim/onay/beden/f0-*`, `f1-*` var; koordinatör henüz onaylamadı. 1.14.1 görüntülerine yeni kullanıcı profiliyle yeniden çekilir.
3. **20:05 düzeltmeleri** (B ve C maddeleri; yapılmamış olanlar).
4. **K6–K9 altyapısı:** duman testine taşma ve kelime sayacı, iki profil çekim aracı, pre-release akışı (`android.yml`'de `-on` etiketi pre-release olarak).
5. **İyileştirme listesinden (koordinatör kararları 4, `docs/IYILESTIRME_LISTESI.md`):** İ-05 selamlama (tek satır; ad sığmazsa kısalır, kalori halkası ilk ekranda tam), İ-06, İ-08 (seyrek uykuda boş kutu dizisi yerine nokta), Y-04 tek satır, Y-17, Y-20, Ö-08, Ö-06'nın kilo kısmı (İnceleme 3/3 ile aynı iş). Y-01 bu sürümde yok.
6. **Gizlilik:** beden planı, testler ve görüntülerde yapay profil (göğüs 110, karın 123, kalça 124, pantolon beli 111, iç bacak 84, boy 184 cm); kullanıcının gerçek ölçüsü hiçbir dosyaya girmez.
7. **Z6-F1:** koordinatör kararı (a); düzeltmeler (tek satır yönerge + "Nasıl ölçülür?", kalıp tercihi etiketi düğmelerin üstünde, tür çiplerinde 24 px solma) ve yapay profille yeniden çekim.

**Paralel gruplar:**
- Ajan 1: `olcumModu.js` + css (1, 2).
- Ajan 2: `views/bugun.js`, `charts.js` mini grafik (3).
- Ajan 3: metin diyeti (views ve content metinleri; 4).
- A: K6–K9 araçları ve birleştirme.

---

## 2. Sürüm 1.15.0 "Hız ve beden"

### 2.1 Y4: Kurulum ~10 ekran, kademeli protein
**Tasarım (A uygular, yeni ekran yok, mevcut kurulum bileşenleri):**
- **Ekranlar, her birinde tek soru:**
  1. Hoş geldin
  2. Ad (atlanabilir)
  3. Cinsiyet
  4. Yaş (cetvel)
  5. Boy (cetvel)
  6. Kilo (cetvel)
  7. Hedef kilo (cetvel, önerilen aralık bandıyla)
  8. Günlük hareket (4 kart)
  9. Sağlık durumu (çoklu seçim; insülin dahil)
  10. Hız ve plan özeti ("Planın hazır" ekranı mevcut)

  İlerleme çubuğu "n / 10".
- **İlk 3 güne taşınanlar:** "Neden kilo vermek istiyorsun?", "Akıllı saatin var mı?" (+ bağlama rehberi), "Daha önce kalori saydın mı?", bildirim izni.
  - Görünüm: Bugün'de günün görevi kartı olarak (mevcut `gununGorevleri`). Günde en çok bir soru.
- **Kademeli protein:**
  - Yalnız "daha önce saymadım" diyenlerde: 1.–2. hafta 1,2 g/kg, 3.–4. hafta 1,4 g/kg, sonra 1,6 g/kg (referans kilo).
  - Protein çubuğunun altında tek satır: "Hedef 2. haftadan sonra artacak". Ayarlarda "tam hedefle başla".
  - Böbrek kuralı her zaman önce.
- **Test:** 10 ekran; ilk 3 gün soruları; protein haftaları; mevcut profil göç etmez (yalnız yeni kurulum).

### 2.2 Y5: 10 saniyede öğün
**Tasarım:**
- **(a) Şablonlar:**
  - Yemek ekle ekranında arama kutusunun altındaki çip sırası: **Şablonlarım** (ilk), Son yediklerin, Favoriler.
  - Öğün menüsünde (⋯) "Şablon olarak kaydet". Şablon satırında ad, toplam kcal ve "Ekle" düğmesi, tek dokunuş.
  - Aynı öğün 3. kez eklenince bilgi kartı "Bunu şablon yapalım mı?", bir kez.
- **(b) Hızlı kalori çipleri:** "+" menüsünde "Hızlı ekle" altında 300 kcal, 500 kcal, 800 kcal, "Dışarıda yemek" çipleri. Dokununca öğün seçimiyle eklenir, açıklama isteğe bağlı.
- **(c) Halk ağzı sözlüğü:** `ayristir.js` ~150 ifade (PLAN_Z §Y5c). Gemini'nin 3 cümlesi + 20 cümle testte.
- **Ölçüt:** Duman testinde tekrarlanan öğün 2 dokunuş, aramayla yeni yemek ≤ 4 dokunuş.

### 2.3 Z1a: APK'da sesle yazma
- **Eklenti:** `@capgo/capacitor-speech-recognition` 8.x; manifest `<queries>` (PLAN_Z §2), `RECORD_AUDIO` izni.
- **Akış:** Mevcut mikrofon düğmesi APK'da görünür. İzin, ilk kullanımda kart penceresiyle açıklanır. Çevrimdışı tercih açık; cihaz üstü yoksa "internet gerekebilir" tek satırı.
- **Test:** Tarayıcıda eski yol, APK'da eklenti (sahte nesneyle birim test).

### 2.4 Z1b: Simge kısayolları
- **Eklenti:** `@capawesome/capacitor-app-shortcuts`.
- **Kısayollar:** "Tartı gir", "Su ekle", "Yemek ekle", "Mağazadayım" (beden). Simgeler mevcut ikon setinden.
- **Test:** Kısayol → doğru ekran (rota testi).

### 2.5 Z6-F5: Beden takvimi ekranı (motor hazır)
**Tasarım:**
- **Beden asistanı tür kartı:** Mevcut beden önerisinin altında tek satır: "**L'ye ~14 Şubat** (2 Şubat – 9 Mart)". Dokununca alt sayfa açılır.
- **Alt sayfa "Beden takvimi":**
  - Tür başına yatay zaman şeridi (üst, pantolon, jean). Bugün noktası, beden geçiş noktaları, belirsizlik aralığı soluk bant. Renk Bölge dili.
  - Altında oran kaynağı tek satır: "kişisel oran 0,9 cm/kg (4 ölçüm)" ya da "genel oran".
- **Tavsiye kartı (kocKarti bilgi):** geçiş ≤ 4 hafta → "Pahalı bir şey alacaksan biraz bekle"; ≤ 6 hafta → "Esnek kumaş ya da kolay iade".
- **Kutlama köprüsü:** "XL'den L'ye 1,5 cm kaldı" (mevcut "Bir beden küçüldün").
- **Gizleme:** Veri yoksa ya da kilo artıyorsa şerit gizli; tür kartında "Ölçtükçe takvim belirir".

### 2.6 Z6-F2: Pantolon beli klibi ve kartları
- **Kaynak:** Dal `z6/f2`. Koordinatör inceler (notlar).
- **Kural:** Onay gelirse birleşir; RED gelirse notlardaki listeyle düzeltilir.
- **İlgili düzeltme:** Ölçüm modu ekrana sığma (1.14.1) bu ekranla birlikte denetlenir.

### 2.7 Z6-F7: Pantolon kalıp kartları
- **Render:** Yeniden çekim notlardaki RED listesine göre (C'nin işi A'ya geçti: bir ajan).
- **Kart bileşeni:** Koordinatör renderı onaylayınca `docs/tasarim/yeni/beden/kaliplar.html` yerleşimiyle yapılır. Onay yoksa 1.15.0 kartları SVG yer tutucuyla çıkmaz, 1.16.0'a kayar.

### 2.7a İyileştirme listesinden (koordinatör onayı)
- Y-05–Y-08, Y-10, Y-11, Y-13–Y-16, Y-18 (metin yerine gösterim); Ö-02 el ölçüsü porsiyon, Ö-03 "Planın hazır" görseli, Ö-10 görünüm tercihleri ekranda. Ayrıntı `docs/IYILESTIRME_LISTESI.md`.

### 2.8 Yeni: "Neler yeni" ve sorun bildirme
- **Neler yeni:** Uygulama yeni sürümle ilk açıldığında 3 maddelik kart pencere, bir kez. Metin sürüm notlarından, kelime ≤ 40.
- **Sorun bildir:** Ayarlar > Hakkında > "Sorun bildir". Hazır e-posta taslağı: sürüm, cihaz, son 20 yerel hata kaydı. **Kişisel veri yok**, gönderen kullanıcı. Yerel hata günlüğü: `window.onerror` ve reddedilen sözler, son 50, cihazda.

**1.15.0 paralel gruplar:**
- Ajan 1: Y4 (kurulum, calc.js protein).
- Ajan 2: Y5 (yemekSec, hizliEkle, ayristir).
- Ajan 3: Z1a + Z1b (yerli, android).
- Sonra: F5 ekranı (bedenEkran), F7 kartı, Neler yeni.

---

## 3. Sürüm 1.16.0 "Akıllı koç"

### 3.1 Z2: İlerleme sekmeleri
**Tasarım:**
- **Sekme çubuğu:** İlerleme başlığının altında yapışkan segment: **Özet, Kilo, Beslenme, Vücut**. Rozetler Özet'in altında.
- **Özet:**
  - Kilo kartı (Bugün kartı kuralıyla)
  - Hedefe yolculuk (tek satır tarih + şerit)
  - Koçun notu (en çok bir)
  - "Bu hafta" üç kutu: ortalama kalori, ortalama adım, kayıt günü
  - Son kazanılan 3 rozet + "Tümü"
- **Kilo:** büyük kilo grafiği, beklenen yol, gerçek harcama (tek satır + Nasıl?), tartı geçmişi.
- **Beslenme:** kalori + dağılım, dünkü enerji dengesi, çay ve ekmek, protein ortalaması.
- **Vücut:** ölçü değişimi, kilo dışı ilerleme, kas koruma, beden geçmişi, hareket.
- **Kurallar:** Sekme seçimi hatırlanır. K8: her sekme ≤ 220 kelime.

### 3.1a İyileştirme listesinden (koordinatör onayı)
- **Y-01 (değişti):** "Hedefe yolculuk" = başlangıç → şimdi → hedef ilerleme şeridi (`hedefKutulari` dili) + tek satır tarih; şelale çubuk yok (haftalık artış ters çubuk olur, yeni başlayanı korkutur). Z2 Kilo sekmesiyle.
- Y-02, Y-03; Y-09 (hareket görselleri F7 kalite çıtasını geçmeden yayına girmez).
- Ö-01 haftalık kontrol olayı, Ö-05 paylaşılabilir hafta kartı (kilo varsayılan gizli), Ö-07 ölçü değişim rozeti.
- **Ö-09 (daraltıldı):** ekran sırası saate göre değişmez; yalnız en üstteki tek "öne çıkan" kart değişir (sabah tartı, akşam günü tamamla).

### 3.2 Y6: Dışarıda ya da misafirlikte yemek
**Tasarım:**
- **Başlatma:** "+" menüsünde ve Bugün'de (yalnız öğleden önce) "Bugün dışarıda yiyeceğim" çipi.
- **Seçince:**
  - Akşam bütçesi günlük bütçenin %45–50'si.
  - Kalori halkasının altında tek satır "Akşama 950 kcal ayrıldı".
  - Kahvaltı ve öğle önerileri protein ağırlıklı.
- **Rehber:** 3 kartlık kart pencere (tabak yarısı salata ve et; tatlıdan küçük tadım; ertesi gün tartıdaki su artışı normal).
- **Ertesi gün:** Telafi kısıtlaması yok, haftalık bütçe dili.
- **Test:** Dil testi (suçlama sözcükleri listesi yok), bütçe paylaşımı.

### 3.3 Y7: Bakımda +2 kg erken uyarı
- **Motor:** Bakım modunda trend hedef + 2,0 kg → kocKarti dikkat "2 haftalık mini toparlanma ister misin?".
- **Kabul:** 14 gün −300 kcal, sonra bakıma otomatik dönüş.
- **Test:** Eşik, otomatik dönüş, red sonrası 30 gün sessizlik.

### 3.4 Z6-F4: Ürüne göre beden (2 sayı + ekran görüntüsü + yapıştır)
**Tasarım:**
- **Giriş:** Beden asistanında "Bu ürüne bak" düğmesi.
- **Ana sekme "2 sayı":**
  - Tür çipi.
  - İki büyük sayı girişi: tişörtte göğüs (en) ve boy; pantolonda bel ve iç bacak.
  - "En mi çevre mi?" çipi.
- **Sonuç:**
  - Referans kıyafet varsa onunla, yoksa vücut ölçüsü + bolluk payıyla.
  - Satırlar: "Göğüs +1 cm (tam olur)", "Boy −2 cm (biraz kısa)".
  - Paçadan tahmin edilen kalıbın kartına bağlantı.
- **Diğer sekmeler:**
  - "Ekran görüntüsü": ML Kit metin tanıma, Z1c ile aynı eklenti. Bu yüzden Z1c'nin eklenti kurulumu bu sürüme çekilir.
  - "Metin yapıştır": mevcut ayrıştırıcı.
- **Referans kıyafetlerim:** Giysi ölçülerim altında liste; ekleme 4 sayı + ad.

### 3.5 Z6-F2: Kalan 11 gövde ölçüsü klibi
Pilot onaylı hatla; her biri ≤ 400 KB; servis çalışanı önbelleği.

### 3.6 Z5: Yemek listesi +150
- **Liste:** Koordinatör hazırlar (`docs/beden/` değil `docs/besin/LISTE_Z5.md`). Kaynaklı: TürKomp ya da USDA ya da zincirin yayımladığı tablo.
- **Kural:** Zincir ürünleri ayrı kategoride. A, liste gelmeden başlamaz.

### 3.7 Z4a: Adım eğilimiyle hızlanan harcama
Koordinatör `referans.py` + vektör verir; A uygular (K1).

**1.16.0 paralel gruplar:**
- Ajan 1: Z2.
- Ajan 2: Y6 + Y7.
- Ajan 3: F4 (+ ML Kit kurulumu).
- Sonra: Z5, F2 klipleri, Z4a.

---

## 4. Sürüm 1.17.0 "Her yerde"

### 4.1 Z1c: Besin etiketi okuma
- **Akış:** Yemek ekle → barkod bulunamadı ya da "Etiketten oku".
- **Okuma:** Kamera, ML Kit ile Enerji / Protein / Karbonhidrat / Yağ / Lif / Tuz satırları; 100 g ve porsiyon ayrımı.
- **Kayıt:** Önizleme ve düzeltme → "Yemeklerim"e kaydet.
- **Test:** 15 etiket fotoğrafının OCR metni (Türkçe ambalaj biçimleri).

### 4.2 Y8: Eşitleme uyarısı ve esnek hafta sonu
- **(a) Eşitleme uyarısı:** Son eşitleme 24 saatten eskiyse adım kutusunda küçük "!" işareti. Dokununca Health Sync / pil optimizasyonu sorun giderme kartları.
- **(b) Esnek hafta sonu:**
  - Ayarlarda kapalı varsayılan.
  - Pazartesi–Perşembe −100 ya da −150 kcal, Cuma ve Cumartesi aynı toplamda artı.
  - Haftalık toplam birebir; taban asla delinmez.

### 4.3 Z3: Ana ekran widget'ı
**Tasarım:**
- **Boyut ve içerik:** 4×2. Solda kalan kcal halkası (Kiloa turuncusu), sağda su bardakları ve bugünkü adım. Altta 3 düğme: "+ Yemek", "+ Su", "Tartı".
- **Tema:** Gece ve Gün.
- **Veri:** Güncelleme uygulama açılınca ve kayıtta; veri SharedPreferences köprüsüyle.
- **Gizlilik:** Kişisel kilo göstermez (varsayılan).

### 4.4 Z6-F6: Paylaşım ve Beden kartım
- **Paylaşım:** Android paylaş metni ve görseli Kiloa'ya. Marka ve tür paylaşılan metnin tamamından okunur.
- **Kısa bağlantılar:** `ty.gl`, `hb.gl` kısa bağlantıları `CapacitorHttp` ile çözülür (yalnız yönlendirme). Olmazsa tek dokunuşla marka ya da tür seçimi.
- **Beden kartım:** Paylaşım görseli; varsayılan olarak kilo ve ölçü göstermez.

### 4.5 Z6-F3: Kadın tabloları ve aksesuar
- **Veri:** Koordinatör hazırlar.
- **Kod:** Formüller, yeni türler; aksesuar ölçüleri ve kartları.

**1.17.0 paralel gruplar:**
- Ajan 1: Z1c.
- Ajan 2: Z3 (yerli).
- Ajan 3: Y8 + F6.
- Sonra: F3.

---

## 5. Sürüm 1.18.0 "Seni tanıyan koç"

1. **Z4b: Kişisel bağlantılar.**
   - Örnekler: kötü uyku → ertesi gün kalori; hafta sonu farkı; adım ↔ iştah.
   - En az 14 eşli gün; etki ve güven aralığıyla; yetersizse susar.
   - Kart: İlerleme > Özet, haftada en çok bir.
2. **Akıllı hatırlatma (yeni, "daha iyisi"):** Bildirim saatleri kullanıcının gerçek kayıt saatlerinden öğrenilir (son 14 günün medyanı + 30 dk). Hiç kayıt yapılmayan günde akşam tek, nazik hatırlatma. Ayarlardan kapatılır.
3. **Parolalı yedek (yeni):** Elle yedekte isteğe bağlı parola (Web Crypto AES-GCM, PBKDF2). Otomatik yedek değişmez.
4. **Tutarlılık oranı (yeni, seri yerine):** "Son 28 günün 24'ünde yazdın". Seri kırılınca cezalandırmayan dil; rozetler buna bağlanır.
5. **Ö-04 kayıt takvimi ısı haritası ve esnek seri** (iyileştirme listesi), tutarlılık oranıyla birlikte. Y-12 Health Connect sadeleştirmesi 1.17.0 Y8 ile.

---

## 6. Koordinatörün teslim edeceği girdiler (A bunları bekleyen işleri sona koyar)

| Girdi | Hangi iş | Ne zaman |
|---|---|---|
| F2 pilot klip onayı ya da RED | 2.6 | Notlarda |
| F7 render onayı ya da RED | 2.7 | Notlarda |
| `docs/besin/LISTE_Z5.md` (150 yemek, kaynaklı) | 3.6 | 1.16.0 başı |
| Z4a `referans.py` + vektör | 3.7 | 1.16.0 başı |
| Kadın ve aksesuar tablo verisi | 4.5 | 1.17.0 başı |
| Z4b bilim notu + vektör | 5.1 | 1.18.0 başı |

---

## 7. Durum tablosu (A her sürümde günceller, `docs/DURUM.md`)

| Madde | Sürüm | Durum | Dal | Kapılar | Not |
|---|---|---|---|---|---|

A bu tabloyu her birleştirmede günceller ve notlara bir satır özet yazar. Koordinatör buradan takip eder.
