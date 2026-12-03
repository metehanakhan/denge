# GRAFİK DİLİ: "Bölge" (kullanıcı seçimi, 3 Aralık)

Kullanıcı eski grafikleri beğenmedi ("dümdüz çubuk, berbat"). Koordinatör gerçek uygulamaları inceledi (MacroFactor, Bevel, Apple Sağlık/Fitness, Oura; `grafik-referanslar.png`), üç yön çizdi (`grafik-yonleri-2.png`), kullanıcı **2 Bölge**'yi seçti.

**Referans:** `grafik-bolge.png` (Gece) ve `grafik-bolge.html`. HTML içindeki SVG'ler ölçü kaynağıdır: tarayıcıda aç, öğeyi incele, aynı geometriyi kullan.

**Kural:** Bu belge koordinatör onaylıdır, uygula. Bitince her grafik yerinin Gece + Gün görüntüsünü `docs/tasarim/onay/grafik/` altına koy (`g-<yer>-<tema>.png`, 390×844, dolu demo verisi). Notlara "ONAY BEKLİYOR" yaz. **Push / etiket / APK yok.**

---

## 1. Fikir

Her grafiğin bir **"olması gereken" aralığı** var. Bant olarak arkada durur. Veri bandın içindeyse yeşil, üstündeyse turuncu, altındaysa mor. Kullanıcı tek bakışta "yolunda mıyım" sorusunun cevabını görür; sayı okumak zorunda kalmaz. Renk hiçbir zaman tek başına anlam taşımaz: her kartta durum yazısı, lejant ya da dağılım satırı vardır.

## 2. Kart anatomisi (her grafik kartı)

1. **Başlık satırı:** ad solda 16 px 600; dönem sağda 13 px soluk ("son 45 gün").
2. **Ana değer bloğu:** solda büyük değer 34 px 600, harf aralığı −0,02em, birim 16 px 500 soluk (%60), altında 13 px açıklama ("3 Ara 2026, sabah", "günlük ortalama"). Sağda **durum bloğu**: 13 px 600 durum rengiyle ("Beklenen aralıkta", "Hedef 1.980 kcal"), altında 13 px soluk aralık ("112,8 – 115,0 kg", "±%7 aralık").
3. **Grafik** (aşağıda).
4. **Dönem seçici** (kilo ve ölçüde): `‹  1A  3A  6A  1Y  ›`. Etkin hap beyaz zemin + koyu yazı (Gün: koyu zemin + beyaz yazı), 28 px yuvarlak ok düğmeleri önceki/sonraki döneme kaydırır.
5. **Lejant**, 12 px, işaret + ad. İki ve daha fazla seri ya da bölge varsa lejant **her zaman** var.

## 3. Renkler (doğrulayıcıdan geçti, değiştirme)

| Anlam | Gece | Gün |
|---|---|---|
| Aralıkta / hedefte | `#2DB872` | `#1F9D5C` |
| Üstünde | `#DB8018` | `#C77A12` |
| Altında | `#8E7DFF` | `#6C5CE7` |
| Beklenen yol bandı (kilo) | `#7FA3FF` %13 | `#4C6FD9` %10 |
| Hedef aralığı bandı (kalori vb.) | aralık rengi %10 | aralık rengi %10 |

Doğrulama: `dataviz/validate_palette.js` Gece yüzeyi `#171D2E` ile PASS (açıklık bandı, renk körlüğü ΔE 8,5, normal görüş ΔE 22,6, karşıtlık ≥3:1). Gün yüzeyi `#FFFFFF`: hepsi PASS, yalnız yeşil–turuncu protan ΔE 6,9 (WARN) → ikincil kodlama zorunlu; kartlardaki durum yazıları ve lejant bunu sağlıyor, **kaldırma**.

Tek serili kimlik renkleri (bölge anlamı taşımaz): nabız `#FF8E7A`, tansiyon `#FF7A90`, uyku `#7FA3FF`, adım `#2DB872`.

Durum renkleri (`kocKarti` seviyeleri) grafik serisi olarak kullanılmaz.

## 4. Ortak işaret ölçüleri

- **Çizgi:** 1,7–2 px, `stroke-linecap: round`. Eğri gereken yerde **monoton kübik** (Fritsch–Carlson), aşma yapmaz. Kilo çizgisi doğrusal parçalar (her tartı arasında düz, parça rengi bitiş noktasının bölgesi).
- **Nokta:** r 2,6 (kilo) / 3,4 (kalori); içi kart zemini, kenar 1,6–1,8 px bölge rengi.
- **Son nokta:** dolu r 5, kart zemini renginde 2,5 px halka.
- **Balon (son değer ya da seçili değer):** 22 px yükseklik, rx 11, 12 px 600. Gece: beyaz zemin, `#0E1322` yazı. Gün: `#14201B` zemin, beyaz yazı. Balondan noktaya 1 px kılavuz çizgi (%40).
- **Çubuk:** tabana oturur; tepe yuvarlak 4–5 px, taban düz. Yan yana çubuklar arasında en az 2 px boşluk.
- **Bant:** rx 6 dikdörtgen ya da koridor; kilo koridorunun kenarları 1 px kesikli (2 4) %45.
- **Izgara:** en çok 5 yatay çizgi, %5 opak; eksen etiketleri **sağda**, 11 px, %45.
- **X etiketleri:** yalnız 3 tane: ilk (sola yaslı), orta, son (sağa yaslı). Son etiket "Bugün" ya da "Dün". **Hiçbir etiket kesilmez, üst üste binmez** (testte denetle).
- **Sayı biçimi:** Türkçe (1.878, 113,8), eksi işareti `−` (U+2212). Her sayının yanında birim.

## 5. Etkileşim (her grafikte aynı)

- **Dokun / kaydır:** en yakın gün seçilir. İsabet alanı noktanın kendisi değil, o günün bütün sütunu (slot genişliği × grafik yüksekliği). Seçilende dikey kılavuz + balon; kartın ana değer bloğu o günü gösterir ("29 Kas Cmt", "1.890 kcal"); diğer noktalar %40'a solar. Parmak kalkınca 1,5 sn sonra eski hâline döner.
- **Klavye:** grafik odaklanabilir (`tabindex=0`), ← → gün değiştirir, Esc bırakır.
- **Ekran okuyucu:** SVG `role="img"` + özet `aria-label` ("Kilo, 45 günde 120,2'den 113,8 kg'a; beklenen aralıkta").
- **Tablo görünümü:** her grafik kartının altında küçük "Değerler" bağlantısı → alt pencerede tarih / değer / durum tablosu.
- **Açılış canlandırması:** çizgi soldan sağa 500 ms (stroke-dashoffset), çubuklar tabandan 300 ms, ardışık 20 ms gecikme. `prefers-reduced-motion` ise yok.
- **Az veri:** 2'den az nokta → grafik yerine soluk bant + "2 tartıdan sonra çizgi burada belirecek." gibi kısa metin.

## 6. Bileşenler (`js/charts.js`, eski üç fonksiyonun yerine)

Hepsi saf fonksiyon, SVG metni döndürür, `genislik` parametresi alır (ResizeObserver ile yeniden çizilir), tema renklerini CSS değişkeninden okur (`--g-aralik`, `--g-ust`, `--g-alt`, `--g-bant`, `--g-izgara`, `--g-etiket`, `--g-zemin`, `--g-balon`, `--g-balon-yazi`).

| Fonksiyon | Ne çizer | Referanstaki kart |
|---|---|---|
| `bolgeCizgi({ noktalar, bant, koridor, tur:'dogrusal'|'egri', sonBalon, birim, genislik, yukseklik })` | Noktalı çizgi, bölge rengi, bant ya da koridor | Kilo, Kalori |
| `gunDagilimi({ degerler, alt, ust, birim })` | Üç renkli şerit + üç satır (ad, aralık, "n gün") | Kalori altı |
| `dengeSeridi({ alinan, harcanan, plan })` | −1.000…+500 ıraksak şerit (mor → gri → turuncu), 0'da ayraç, plan üçgeni, değer düğmesi | Dünkü enerji dengesi |
| `hedefKutulari({ degerler, hedef, etiketler, bugun })` | Kutu boyu = hedef; içinde dolum; hedefi geçen gün parlak + ✓; bugün balonlu | Adım 7 gün |
| `inceCubuklar({ degerler, hedef, etiketler, simdi })` | 30 gün ya da 24 saat için ince çubuklar; hedef kesikli; saatlikte "şimdi" çizgisi ve gelecek saatler soluk zemin | Adım 30 gün / saatlik |
| `aralikKapsul({ gunler:[{ t, buyuk:[min,max], kucuk:[min,max] }], sinir:[130,85] })` | Günlük en düşük–en yüksek kapsülleri, sınır kesikli | Tansiyon |
| `miniBolge(degerler, { bant, renk, genislik, yukseklik })` | Mini çizgi + bant + son nokta | Küçük durum kartları, Bugün kilo, satır içi |

`adimEkran.js` içindeki yerel `cubukGrafik` silinir, bu bileşenler kullanılır. Eski `cizgiGrafik` / `cubukGrafik` / `kucukEgri` dışarıya açık kalmasın; çağıran her yer yenisine geçsin.

## 7. Bantlar nereden gelir

- **Kilo, beklenen yol (koridor):** `enerji.js` Hall modeli projeksiyonu, başlangıç kilosu ve planlanan kaloriyle; genişlik ±(0,35 + 0,018 × gün) kg, en çok ±2 kg. Model yoksa hedef hızıyla doğrusal yol, aynı genişlik. Durum: son tartı koridorun içinde → "Beklenen aralıkta"; üstünde → "Beklenenden yavaş" (turuncu); altında → "Beklenenden hızlı" (mor). Hızlı kayıp uyarısı (Y2) zaten varsa onunla çelişmesin, kart koç kartına yönlendirsin.
- **Kalori:** hedef ±%7. Bugün (bitmemiş gün) **grafikte yok**; grafik "Dün"de biter, bugün Bugün ekranında.
- **Adım:** hedef ve üstü = aralık.
- **Dinlenik nabız:** kişinin son 30 günlük 25.–75. yüzdelik aralığı (en az 10 gün veri; yoksa 60–80).
- **Tansiyon:** büyük < 130 ve küçük < 85 aralıkta; 130–139 / 85–89 üstünde (turuncu); ≥ 140 / 90 → `saglik` rengi ve koç kartı (Y2 kuralları değişmez).
- **Uyku:** 7–9 saat. **SpO2:** %95–100.

## 8. Grafik yerleri (hepsi değişecek)

| Yer | Dosya | Yeni |
|---|---|---|
| İlerleme · Kilo | `views/ilerleme.js` | `bolgeCizgi` + koridor + dönem seçici + lejant (referans kart 1) |
| İlerleme · Kalori | `views/ilerleme.js` | `bolgeCizgi` (eğri, nokta arası renk geçişi) + hedef bandı + `gunDagilimi` (referans kart 2) |
| İlerleme · Dünkü enerji dengesi (yeni kart, kalorinin altında) | `views/ilerleme.js` | `dengeSeridi`; harcanan = Kalman TDEE, alınan = dünün kaydı. Dün kaydı yoksa kart görünmez |
| İlerleme · Ölçü (cm) | `views/ilerleme.js` | `bolgeCizgi`, bant yok, tek renk `#7FA3FF`, son balon, sağ blokta "−4 cm başlangıçtan" |
| Bugün · kilo mini eğrisi | `views/bugun.js` | `miniBolge` (son 30 gün trendi + koridor) |
| Ölçüm · bölge geçmişi | `views/vucut.js` | `bolgeCizgi` bant yok; satır içi mini (56×22) `miniBolge` bant yok |
| Ölçüm modu sonuç grafiği | `olcumModu.js` | `bolgeCizgi` bant yok, son balon |
| Adım ekranı · saatlik | `adimEkran.js` | `inceCubuklar` saatlik + "şimdi" + ilerleme şeridi ("Hedefe 1.460 adım kaldı.") |
| Adım ekranı · 7 gün | `adimEkran.js` | `hedefKutulari` (referans kart 4) |
| Adım ekranı · 30 gün | `adimEkran.js` | `inceCubuklar` + hedef kesikli + 7 günlük ortalama çizgisi (beyaz 2 px) |
| Sağlık · üst özet | `saglikEkran.js` | 2×2 küçük durum kartları: nabız, tansiyon, uyku, adım (referans son satırlar). Kart: ad 13 px, değer 22 px + birim, durum satırı (simge + metin, durum renginde), `miniBolge` |
| Sağlık · tansiyon | `saglikEkran.js` | `aralikKapsul` |
| Sağlık · nabız, SpO2 | `saglikEkran.js` | `bolgeCizgi` + kişisel bant |
| Sağlık · uyku | `saglikEkran.js` | `hedefKutulari` hedef 7 sa (kutu boyu 9 sa, 7 sa çizgisi) |
| Haftalık özet | (bul) | 7 gün kalori `hedefKutulari`, kilo `miniBolge` |
| Rapor (yazdırma / PDF) | `rapor.js` | Gün renkleri, beyaz zemin, etkileşim ve canlandırma yok, balon yerine sağ blokta değer |

## 9. Gün teması

Izgara `rgba(20,32,27,.07)`, etiket `rgba(20,32,27,.5)`, nokta içi kart zemini (beyaz), bant opaklığı %10, kart kenarı `rgba(20,32,27,.08)`. Renkler §3 Gün sütunu. Gece ile aynı geometri.

## 10. Testler

- `tests/grafik.test.mjs`: her bileşen için (a) boş / 1 / 2 / 60 nokta çökmez; (b) bölge sınıflaması (alt / aralık / üst) doğru; (c) x etiketleri SVG genişliği içinde (metin genişliği tahmini ile); (d) `NaN` içeren yol yok; (e) Türkçe sayı biçimi ve `−`.
- Duman testi: İlerleme, Adım, Sağlık, Ölçüm ekranlarında grafik SVG'si var, `aria-label` dolu, 390 px genişlikte yatay taşma yok.
- Görüntüler: §8'deki her yer, iki tema, `docs/tasarim/onay/grafik/`.
