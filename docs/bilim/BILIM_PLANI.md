# Bilim ve Deneyim Planı — Enerji motoru 2.0 ve rakiplerden dersler

Koordinatör, 1 Aralık 2026 gecesi. Bu dosya Prompt M (enerji motoru), Prompt D (deneyim) ve Prompt Q'nun (gece sonu kalite) gerekçesidir. Referans kod: `docs/bilim/referans.py`. Test vektörleri: `docs/bilim/enerji-vektor.json`.

## 1. Mevcut motorun teşhisi (js/calc.js)

| Konu | Şu an | Sorun |
|---|---|---|
| Kilo ↔ enerji | Sabit 7.700 kcal/kg | Enerji yoğunluğu yağ oranına bağlı. Deniz örneğinde (yağ ≈ 38 kg) 7.810, 20 kg yağda 6.830 kcal/kg. Kilo verdikçe sabit sayı açığı olduğundan büyük gösterir. |
| Uyarlanabilir harcama | 28 günlük pencerede tartı eğimi; formülün ±%20'si ile kırpılır; haftada ±150 kcal | İlk ~5 hafta hiç öğrenmez (diyetin ilk 14 günü + 21 gün). Kırpma bandı, kaloriyi %30 eksik yazan kullanıcıda tahmini yanlış yere kilitler. |
| Projeksiyon | Son 3 haftanın doğrusal hızı | Metabolik uyumu ve yavaşlamayı hesaba katmaz. Hedef tarihi iyimser çıkar. |
| Yağ oranı | Navy (boyun + bel) | Tek yöntem. RFM (boy/bel) obez bireylerde DXA'ya yakın ve daha kararlı. |

### Sayısal karşılaştırma (koordinatör simülasyonu)

- **Kurulum:** Gerçek, Hall dinamik modelinden üretildi; 20 rastgele kullanıcı, 240 gün.
- **Kullanıcı davranışı:** Kaloriyi %15 eksik yazıyor ve günlerin %15'inde hiç yazmıyor. Hafta sonu %20 fazla yiyor.
- **Tartı:** Tartı gürültüsü ve günler arası süren su dalgalanması eklendi. Günlerin %85'inde tartılıyor.

| Ortalama mutlak hata (kcal/gün) | Mevcut | Kalman (öneri) |
|---|---|---|
| 6. haftadan sonra (ort. / %90) | 91 / 216 | **43 / 89** |
| İlk 2–6 hafta | 424 | **154** |
| Günlerin %40'ı boş | 96 / 231 | **47 / 99** |
| %30 eksik yazma | 310 / 339 | **44 / 88** |
| Eksik yazma yok | 112 / 224 | **~45 / ~90** |

Not: Sentetik veri, aynı fizyoloji ailesinden üretildiği için iyimserdir. Yine de sıralama ve kırpma bandının yarattığı hata gerçek.

### Deniz için projeksiyon (Hall modeli)

Yapay örnek (6 Aralık, Sıra 20; kimsenin ölçüsü değil): 114 kg, 181 cm, 35 yaş, hareket 1,375, yağ %33,6, günde 2.020 kcal sabit (`js/enerji.js` Hall modeli, `docs/bilim/enerji-vektor.json` ile aynı girdi):

- 3 ay sonra 106,3 kg
- 6 ay sonra 100,0 kg
- 12 ay sonra 89,4 kg

Sabit 7.700 kuralı aynı sürede 103,7 / 93,5 / 72,8 kg diyor; bu abartılı. 88 kg'a sabit hedefle 395 günde varılıyor. **Hedef her hafta yeniden hesaplanırsa (%0,75/hafta) varış belirgin biçimde öne geliyor;** eski örnekte sabit hedefe göre üçte bir kadar kısaydı. Bu haftalık simülasyonun yöntemi depoda yok; yeni yapay örnek için gün ve kcal sayıları koordinatörün simülasyonuyla yeniden üretilmeli. Uygulamanın asıl değeri bu haftalık uyarlama; kullanıcıya bunu göstermek gerekiyor.

## 2. Enerji motoru 2.0 (Prompt M)

### 2.1 Yağ oranı ve yağ kütlesi

- **Ölçüler varsa:** Navy ile RFM'nin ortalaması. RFM: erkek 64 − 20·boy/bel, kadın 76 − 20·boy/bel.
- **Fark büyükse:** İki yöntem 6 puandan fazla ayrışıyorsa RFM'yi kullan ve ölçüyü kontrol etmesini nazikçe öner.
- **Ölçü yoksa:** Deurenberg formülü: 1,2·BKİ + 0,23·yaş − 10,8·(erkek) − 5,4.
- **Kullanım:** Yağ kütlesi F = kilo × oran. Hem enerji yoğunluğunda hem projeksiyonda kullanılır.

### 2.2 Kilo değişiminin enerji yoğunluğu

`kgEnerji(F) = (9441·F + 1816·10,4) / (F + 10,4)` kcal/kg. Bu formül Forbes'un yağ–yağsız kütle paylaşımından gelir (Hall 2007).

`KCAL_KG` kullanılan her yer buna geçer: plan açığı, haftalık hızın kcal karşılığı, tahmin, rapor. Sabit, yalnızca F bilinmiyorsa yedek olarak kalır.

### 2.3 Uyarlanabilir harcama: Kalman filtresi

Referansı birebir taşı (`referans.py` → `js/enerji.js`, saf fonksiyonlar, store'a dokunmadan).

- **Durum:** W, glikojen ve su dalgası ayıklanmış doku kilosu. T, *yazılan* kaloriyle denk harcama.
- **Eksik yazmayı kendiliğinden telafi eder:** Kullanıcı sürekli %20 eksik yazsa bile hedef yine doğru hızda kilo verdirir. Bunu kullanıcıya bir hikâye kartıyla anlat: "Denge senin yazma alışkanlığına göre ayarlanır."
- **Kayıtsız gün:** Son 7 yazılı günün ortalaması varsayılır, belirsizliği yüksek tutulur. Yalnızca `tamamlanmis(a)` günler "yazılı" sayılır; diğerleri boş günle aynı işlem görür.
- **Tartı:** Aynı gün birden çok tartı varsa sabahki, yoksa ilki alınır. Yenilik (innovation) 4σ'dan büyükse o tartı filtreye girmez ve "olağandışı tartı" notu düşülür.
- **Hesaplama:** Her gün tüm geçmiş baştan hesaplanır (≤ 730 gün, < 5 ms). Veri değişmediyse önbellekten okunur. Saklanan ara durum yok, böylece sapma da olmaz.
- **Güven:** T_sd < 120 ise yüksek, < 220 ise orta, değilse düşük. Mevcut harmanlama (yüksek → veri, orta → yarı yarıya) aynı kalır.
- **Kırpma bandı kalkar.** Yerine fizyolojik bekçi: T, formülün 0,6–1,5 katı dışındaysa koç kartı gösterilir: "Kayıtlarında bir şey eksik olabilir. Birlikte bakalım mı?" Bu durumda hedef değişmez.
- **Parametreler:** q_T = 18, r = 0,6, imp_sd = 0,25, log_sd = 0,08, P_T = 350, egim = 24 kcal/kg/gün. Simülasyonda en iyi bölge bu; değiştirirsen gerekçesini yaz.

### 2.4 Haftalık kontrol (adherence-neutral)

- **Gün:** Pazartesi sabahı, ya da kullanıcının seçtiği gün.
- **Hesap:** `açık = hız% × trendKilo × kgEnerji(F) / 7`. Mevcut güvenlik sınırları aynen geçerli: ≤ 1.000 kcal, ≤ %30, taban 1.500 erkek / 1.200 kadın. `yeni hedef = T − açık`.
- **Değişim sınırı:** Hedef haftada en fazla ±150 kcal değişir; güvenlik tabanı bu sınırın dışındadır.
- **Kontrol kartı:** Bugün ekranında, A2 kart penceresiyle. Örnek: "Bu hafta harcaman ~2.540. Yeni hedefin 2.050 (−70). Neden?" → 3 kartlık hikâye.
- **Kırmızı yok:** Hedefin üstü nötr renkte gösterilir. "Aştın" denmez; "bugün 180 fazla, hafta toplamında sorun yok" gibi haftalık bütçe dili kullanılır. Kırmızı yalnızca güvenlik uyarılarında.

### 2.5 Projeksiyon (Hall modeli)

- **Model:** `referans.py` içindeki `Hall` sınıfı (glikojen + yağ + yağsız kütle, uyumsal termogenez, TEF).
- **Hedef tarihi:** Haftalık kontrol kuralı model üzerinde simüle edilerek bulunur. İki uç bant çizilir: kullanıcı hedefin %90'ında ya da %110'unda kalırsa.
- **İlerleme grafiği:** "Beklenen yol" (bant) ile gerçek trend aynı grafikte.
- **Bakım kalorisi:** "Hedefe vardığında bakım kalorin ≈ X". Modelin hedef kilodaki dengesi.
- **İlk 2 hafta:** Modelin glikojen + su kaybını göster. "İlk haftadaki hızlı düşüşün bir kısmı su; normal, sevin ama şaşırma."

### 2.6 Koçluk kuralları (kanıta dayalı)

- **Erken yanıt (Unick 2014/2015, Look AHEAD):** 28. günde trend kaybı < %2 ise suçlamadan "kayıt doğruluğu haftası" öner: porsiyon tartma, yağ kaşığı, içecekler. ≥ %2 ise kutla; erken kayıp 8 yıllık sonucu öngörüyor.
- **Uyku (Tasali 2022 JAMA IM):** Son 14 gece ortalaması < 6,5 saatse kart: "Uykuyu uzatanlar günde ~270 kcal daha az yedi." Hedef yatış saati önerisi.
- **Egzersiz telafisi (Pontzer 2016; Careau 2021, %28 telafi):** Formül modunda hareketin %50'sini ekleme kuralı kalır. Veri modunda hiç eklenmez; mevcut durum doğru.
- **Diyet molası (MATADOR, Byrne 2018):** 12–16 haftada bir ya da açlık/yorgunluk bildirince 2 haftalık mola öner; hedef = T (bakım). ICECAP'te yağ kaybı farkı çıkmadığı için zorunlu değil.
- **Zaman kısıtlı yeme (Liu 2022 NEJM):** Kalori kısıtlamasına ek fayda göstermedi. "Zayıflatır" diye önerme; tercih olarak kalsın.
- **Tartılma sıklığı (Steinberg 2015):** Her gün tartılmak daha fazla kilo kaybıyla ilişkili. Hatırlatıcı varsayılanı günlük kalsın; Kalman da günlük tartıyla en iyi çalışır.

## 3. Deneyim dersleri (Prompt D)

Kaynak: rakip uygulamaların 2026 karşılaştırmaları, UX incelemeleri (Noom akışı, Duolingo seri tasarımı, Cal AI'nin TikTok büyümesi), UCL/Loughborough 2025 çalışması (58.881 gönderi: utanç, motivasyon kaybı, 2 haftada bırakma) ve Türk kullanıcı yorumları.

1. **Suçluluk dili yok (UCL 2025, MacroFactor):**
   - Kırmızı sayı, "aştın", "kötü gün" yok; davranış kutlanır.
   - Bütün metinleri tara; yasaklı sözcük listesi bir test olsun: `aştın|başarısız|kötü|ceza|yasak`.
2. **Kayıt süresi (en büyük bırakma nedeni):**
   - Hedef: tekrar eden bir öğün ≤ 2 dokunuş, yeni bir öğün ≤ 10 sn.
   - "Dünkü kahvaltıyı tekrarla", saatine göre "her zamanki öğlen", favori öğünler, son 10 yemek ilk ekranda.
   - Fotoğrafla tanıma bulut gerektirdiği için kapsam dışı.
3. **Seri (Duolingo):**
   - Seri = o gün bir şey kaydetmek; hedefe uymak şart değil.
   - Haftada 1 otomatik "dondurma" hakkı.
   - Seri bozulunca suçlamayan dönüş ekranı ("Tekrar hoş geldin, kaldığın yerden").
   - Düğme dili: "Devam" değil "Hedefime söz veriyorum" (kurulum sonu).
4. **Kurulum bir söz ve ilk ders (Noom):**
   - Kurulum sonunda kişisel plan özeti 3 kartla anlatılır: senin sayıların, ilk haftan, "seni ne bekliyor" (projeksiyon grafiği).
   - Ardından "ilk hafta sadece yaz" sözü.
5. **Haftanın özeti hikâyesi (Instagram hikâyesi biçimi, A2 penceresinde):**
   - Her pazartesi 4 kart: trend, en iyi gün, protein ortalaması, gelecek haftanın hedefi (haftalık kontrolle birleşik).
   - Paylaş düğmesi: hesap verme ortağı (SIRADA 1) ile aynı görsel.
6. **Fotoğraf karşılaştırma (YouTube/Instagram "önce–sonra"):**
   - İlerleme fotoğraflarında kaydırmalı önce/sonra karşılaştırıcı.
   - "Ay kolajı"; isteğe bağlı yüz bulanıklaştırma (canvas).
7. **Somut karşılaştırmalar:**
   - Kilo kilometre taşlarını somutlaştır: −5 kg ≈ "2,5 kg'lık 2 paket un"; −10 kg ≈ "bir kova su".
   - Kilometre taşı kutlaması kısa ve şık (konfeti abartısız).
8. **Türk mutfağı avantajı:**
   - Rakiplerde (Yazio/Diyetkolik yorumları) aynı yemeğe farklı kaloriler var; bizde her yemek tek, doğrulanmış kayıt.
   - Arama sonucunda kopya yemek olmadığını test et.

## 4. Gece sırası (Code için)

**A2 → M → T2 kalanı → D → SIRADA 1–3 → Q** (Q: gece sonu kalite turu ve `docs/SABAH_RAPORU.md`). Prompt 15'te dur.

## Kaynaklar

- Hall KD ve ark. Quantification of the effect of energy imbalance on bodyweight. Lancet 2011; web eki: niddk.nih.gov/-/media/Files/BWP/Hall_Lancet_Web_Appendix.pdf
- Hall KD. Body fat and fat-free mass inter-relationships: Forbes's theory revisited. Br J Nutr 2007
- Woolcott OO, Bergman RN. Relative fat mass (RFM). Sci Rep 2018;8:10980
- MacroFactor: algoritma felsefesi ve Expenditure V3 (macrofactor.com/expenditure-v3)
- Tasali E ve ark. JAMA Intern Med 2022;182(4):365–374
- Byrne NM ve ark. MATADOR. Int J Obes 2018;42:129–138
- Liu D ve ark. N Engl J Med 2022;386:1495–1504
- Unick JL ve ark. Obesity 2014;22:1608–16 ve 2015 (Look AHEAD)
- Steinberg DM ve ark. J Acad Nutr Diet 2015;115(4):511–8
- Pontzer H ve ark. Curr Biol 2016;26:410–7; Careau V ve ark. Curr Biol 2021
- UCL/Loughborough, British Journal of Health Psychology 2025 (fitness uygulamalarının duygusal etkileri)
