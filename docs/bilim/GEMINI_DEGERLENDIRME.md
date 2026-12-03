# Gemini görüşü: koordinatör değerlendirmesi ve uygulanacak işler (Prompt Y)

Kaynak: Kullanıcının Gemini'ye gönderdiği `docs/PROJE_OZETI.md` ve Gemini'nin 3 Aralık'ta verdiği "Eleştirel İyileştirme ve Uygulama Yol Haritası" yanıtı. Koordinatör her önerinin bir kısmını kodda kontrol etti, Kalman ile ilgili olanı simülasyonla sınadı.

## Özet karar tablosu

| # | Gemini önerisi | Kodda durum | Karar |
|---|---|---|---|
| 0 | Yeni özellikten önce 14 gün gerçek telefon testi | Yapılmadı | **Kabul**: 1.13.0 + Y1–Y3'ten sonra başlar |
| 1 | Veri kaybı koruması, otomatik yedek | `storage.persist()` yok, otomatik yedek yok | **Kabul, P0 (Y1)** |
| 2 | Sağlık kırmızı çizgileri | Tansiyon eşikleri **var** (≥180/110 acil, iki kez ≥140/90 doktor; Gemini'nin 180/120'sinden daha temkinli, aynen kalır). Böbrek, insülin, hızlı kayıp, aşırı kısıtlama korumaları **yok** | **Kabul, P0 (Y2)**: tansiyon hariç |
| 3 | Kalman'ın hafta sonu eksik kaydına karşı korunması | Simülasyonla **doğrulandı**: sorun gerçek. Koordinatörün çözümü Gemini'ninkinden etkili (aşağıda) | **Kabul, P0 (Y3)** |
| 4 | Kurulumu 16 → 8 ekrana indirmek, kademeli protein | 16 ekran tek soru | **Kısmen kabul (Y4)**: ~10 ekran, üç soru ilk günlere |
| 5 | 10 saniyede öğün: şablon, hızlı kalori, halk ağzı | Şablonlar **var** (store.js), "Hızlı kalori" **var**, eşanlamlılar sözlüğü **var ama küçük** | **Kısmen (Y5)**: görünürlük + hazır çipler + sözlük ~150 ifadeye |
| 6 | Kayıp gün kurtarma, misafirlik modu | Dönüş kartı **var** ("Tekrar hoş geldin"). Misafirlik **yok** | **Misafirlik kabul (Y6)** |
| 7 | Bakıma kademeli geçiş, +2 kg erken uyarı | Kademeli bakım **var** (mod.js, 2–4 hafta). +2 kg bandı **yok** | **+2 kg kabul (Y7)** |
| 8 | Manken tembel yükleme, Health Connect 24 saat uyarısı | Manken **zaten tembel** (sw.js yalnız 2 şerit). 24 saat uyarısı Bugün'de yok | **Uyarı kabul (Y8)** |
| 9 | Esnek hafta sonu bütçesi | Haftalık bütçe gösterimi **var**, planlı dağıtım yok | **Kabul, P2 (Y8)** |
| — | İsim: "Denge" kalsın, alt başlık "Kişisel Kilo Koçu" | — | **Kullanıcının kararı** (aday: Kiloa) |

## Koordinatörün Kalman simülasyonu (Y3'ün gerekçesi)

- **Kurulum:** Gerçek, Hall modelinden üretildi; 20 kullanıcı, 200 gün.
- **Kullanıcı davranışı:** Hafta sonu %25 fazla yiyor, kayıtlar %15 eksik yazılıyor.
- **Ölçülen:** 6. haftadan sonra ortalama mutlak hata ve sapma (kcal/gün).

| Boş gün oranı | Şu anki doldurma (son 7 kaydın ortalaması) | **Hafta içi / sonu ayrı doldurma** |
|---|---|---|
| Hafta içi %10, hafta sonu %40 | hata 84, sapma **−69** | hata **60**, sapma −20 |
| Hafta içi %10, hafta sonu %60 | hata 115, sapma **−108** | hata **66**, sapma −29 |
| İkisi de %15 | 61 / −21 | 60 / −22 (fark yok) |

**Neden:** Boş hafta sonu, hafta içi ortalamasıyla dolduruluyor. Gerçekte daha fazla yenen günler eksik sayılıyor, harcama düşük tahmin ediliyor ve hedef gereksiz yere düşüyor.

**Çözüm:** Boş gün, aynı türden (hafta içi ya da hafta sonu) son 4 kaydın ortalamasıyla doldurulur. Referans güncellendi: `docs/bilim/referans.py` (`hs` alanı). Yeni test vektörü: `enerji-vektor.json` → `kalman_hafta_sonu`. Eski vektörler değişmedi.

Gemini'nin "o gün r'yi büyüt" önerisi sapmayı düzeltmez, yalnız güveni düşürür. Bu yüzden onun yerine bu yöntem.

---

## Y1: Veri koruma ve otomatik yedek (P0)

1. **Kalıcı depolama:** Açılışta `navigator.storage?.persist?.()` çağrılır; sonuç ayarlarda "Kalıcı depolama: açık/kapalı" olarak görünür.
2. **IndexedDB aynası:** Her `kaydet()` sonrası bütün durum IndexedDB'ye de yazılır (birleştirilmiş, gecikmeli, en fazla 2 sn'de bir). Açılışta localStorage boş ya da bozuksa IndexedDB'den geri yüklenir; kullanıcıya "Verilerin yedekten geri getirildi" bildirimi gösterilir. Fotoğraflar zaten IndexedDB'de.
3. **APK'da otomatik dosya yedeği:**
   - Eklenti: `@capacitor/filesystem` (Capacitor istisnası kapsamında).
   - Ne zaman: Haftalık kontrol gününde ya da son yedekten 7 gün geçtiyse.
   - Nereye: `Documents/Denge/denge-yedek-YYYY-AA-GG.json`.
   - Son 4 dosya tutulur. İzin gerekirse A2 rehberiyle istenir.
   - Web'de bu adım sessizce atlanır; yerine 14 günde bir "yedeğini indir" hatırlatması gösterilir.
4. **Daha → Yedekle:** "Son otomatik yedek: 1 Aralık 2026" ve "Şimdi yedekle" düğmesi.
5. **Testler:**
   - Boş localStorage + dolu IndexedDB → tam geri yükleme.
   - Bozuk JSON → IndexedDB'den kurtarma.
   - Web'de Filesystem yokken hata çıkmaması.
   - Göç (eski yedek dosyası) sorunsuz.

## Y2: Sağlık güvenliği (P0)

Kırmızı renk yalnızca bu uyarılarda; metinler suçlamasız, net, "tanı değil" vurgulu.

1. **İnsülin / kan şekeri düşürücü ilaç:**
   - Kurulumdaki sağlık sorusuna "insülin ya da şeker düşürücü ilaç kullanıyorum" seçeneği eklenir.
   - Seçiliyse günlük açık en fazla harcamanın %20'si ve en fazla 500 kcal olur. Hız "Hızlı" seçilemez.
   - Plan özetinde ve "Nasıl hesapladık?"ta kalıcı kart: "Kilo verirken şeker ilacının dozunun ayarlanması gerekebilir; başlamadan doktoruna söyle. Titreme, terleme, baş dönmesi olursa şekerini ölç."
2. **Böbrek hastalığı:**
   - Protein hedefi 0,8 g/kg (hedef kiloya göre), örneğin 95 kg için 76 g.
   - Protein satırında "Doktorunun önerdiği miktar farklıysa yaz" alanı; elle girilen değer önceliklidir.
   - Protein önerileri (koç, takas) bu kullanıcıda kapanır.
3. **Hızlı kayıp:** İlk 14 günden sonra trend, art arda 3 hafta haftada kilonun %1,5'inden fazla düşerse koç kartı: "Beklenenden hızlı veriyorsun; bir doktorla konuşmanı öneririz." Hedef otomatik olarak bir basamak yavaşlatılır (kullanıcı geri alabilir).
4. **Aşırı kısıtlama:** Art arda 5 tamamlanmış gün, kayıtlı alım tabanın %20 altındaysa (erkek < 1.200, kadın < 960) yargılamayan uyarı gösterilir: "Çok az yemek kas kaybı ve geri alımı artırır." Bir kez daha tekrarlanırsa yeme bozukluğu destek bilgisi verilir (Türkiye için uygun kaynak; uydurma telefon numarası yazma, yalnızca "bir sağlık profesyoneliyle konuş" ve aile hekimi).
5. **Tansiyon:** Mevcut kurallar korunur, değişmez.
6. **Testler:**
   - Böbrek + hedef 95 → protein 76 g.
   - İnsülin + Hızlı → açık ≤ %20 ve ≤ 500.
   - 3 hafta %1,6/hafta → uyarı.
   - 5 gün 1.100 kcal → uyarı.

## Y3: Kalman hafta sonu düzeltmesi ve haftalık yeterlilik kapısı (P0)

1. **Gün türü:** `enerjiGunleri()` her güne `hs` (Cumartesi/Pazar) ekler. `enerji.js` → `kalman`, referans.py'deki yeni doldurmayı birebir uygular. `tests/enerji.test.mjs` yeni `kalman_hafta_sonu` vektörünü ±1 kcal ile tutturur; eski vektörler aynen geçer.
2. **Yeterlilik kapısı:** Haftalık kontrolde son 7 günde en az 4 tamamlanmış gün ve en az 3 tartı yoksa hedef değişmez. Kart pencere: "Bu hafta kayıt az olduğu için hedefini değiştirmedik; düzenli yazdıkça plan kendini günceller." Kalman arka planda çalışmayı sürdürür; yalnızca hedef donar.
3. **Sentetik test:** Hafta içi %10, hafta sonu %40 boş günde sapma (bias) mutlak değeri 35 kcal'in altında. Testi `tests/enerji.test.mjs` içinde Hall modeliyle üret.

## Y4: Kurulumu kısalt, proteini kademeli artır (P1)

1. **Kurulum ~10 ekran, ekranda yine tek soru:** Hoş geldin → ad (atlanabilir) → cinsiyet → yaş → boy → kilo → hedef kilo → günlük hareket → sağlık durumu (insülin seçeneği dahil) → hız ve plan özeti ("Hedefime söz veriyorum").
2. **İlk 3 güne taşınanlar:** "Neden kilo vermek istiyorsun?", "Akıllı saatin var mı?" (+ bağlama rehberi), "Daha önce kalori saydın mı?", bildirim izni. Başlangıç programının ilk 3 gününe "Koçun seni tanısın" görevleri olarak eklenir.
3. **Kademeli protein (yalnız "ilk kez" diyenlerde varsayılan):** 1.–2. hafta 1,2 g/kg, 3.–4. hafta 1,4 g/kg, 5. haftadan sonra 1,6 g/kg. Ayarlardan "doğrudan tam hedef" seçilebilir. Böbrek kuralı her zaman önceliklidir.
4. **Testler:** Duman testi yeni akışa göre güncellenir. "İlk kez" profilinde 1. hafta protein 1,2 × referans kilo.

## Y5: Kayıt hızı (P1)

1. **Şablonlar:** Var olan öğün şablonları görünür olsun. Öğün menüsünde "Şablon olarak kaydet"; yemek ekle ekranının ilk sekmesi "Şablonlarım". Hiç şablon yoksa ilk tekrarlanan öğünde "Bunu şablon yapalım mı?" önerisi.
2. **Hızlı kalori:** Var olan özelliğe hazır çipler eklenir: 300, 500, 800 kcal ve "Dışarıda yemek". "+" menüsünden 2 dokunuşla ulaşılır.
3. **Halk ağzı sözlüğü:** `ayristir.js` ESANLAM ~150 ifadeye genişler. Örnekler: "yarım ekmek arası döner", "bi kase", "pilav üstü kuru", "tost", "bir tabak", "iki dilim baklava", "şekersiz çay". Belirsiz eşleşmede "Bunu mu demek istedin?" çipleri gösterilir.
4. **Testler:**
   - Gemini'nin üç cümlesi: "yarım ekmek arası döner, bi ayran", "bir tabak pilav üstü kuru", "iki dilim baklava, şekersiz çay".
   - 20 cümlelik ek bir set.
   - Tekrarlanan öğün 2 dokunuşla eklenir.

## Y6: Misafirlik ve dışarıda yemek (P1)

- **Başlatma:** Bugün'de ve "+" menüsünde "Bugün dışarıda / misafirlikte yiyeceğim".
- **Bütçe:** Akşama günlük bütçenin %45–50'si ayrılır; sabah ve öğle için hafif, protein ağırlıklı öneriler gösterilir.
- **Rehber:** 3 kartlık kart pencere: tabağın yarısı salata ve et; tatlıdan küçük tadım; ertesi sabah tartıdaki tuz/su artışı normal.
- **Ertesi gün:** Koç hiçbir telafi kısıtlaması önermez. Haftalık bütçe dili kullanılır.
- **Testler:** Dil testi (suçlama yok), bütçe paylaşımı.

## Y7: Bakımda +2 kg erken uyarı (P2)

Bakım modunda EMA trendi hedefin 2,0 kg üstüne çıkarsa sakin bir kart gösterilir: "2 haftalık mini toparlanma ister misin?" Kabul edilirse 14 gün boyunca −300 kcal, sonra otomatik olarak bakıma dönülür. Mevcut kademeli bakım geçişi aynen kalır.

## Y8: Health Connect uyarısı ve esnek hafta sonu bütçesi (P2)

1. **Eşitleme uyarısı:** Bugün adım kutusunda son başarılı eşitleme 24 saatten eskiyse küçük bir uyarı işareti çıkar. Dokununca "Health Sync / pil optimizasyonu" sorun giderme kart penceresi açılır.
2. **Esnek hafta sonu bütçesi:**
   - Profil ve hedefler → "Esnek hafta sonu" (varsayılan kapalı).
   - Pazartesi–perşembe günde −100 ya da −150 kcal; cuma ve cumartesi aynı toplamda artı.
   - Haftalık toplam birebir korunur. Taban sınırı hiçbir gün delinmez.

---

## Sıra

**R10 (1.13.0) → Y1 → Y2 → Y3 → DUR: 14 günlük telefon testi başlar → (kullanıcı onayıyla) Y4 → Y5 → Y6 → Y7 → Y8.**

**14 günlük telefon testi (Faz 0):** Kullanıcı her gün kullanır. Code bu sürede yalnızca hata düzeltir. Ölçülecekler:
- Bir öğünü kaydetme süresi (hedef < 15 sn)
- Saat → Health Connect zincirinin kaç kez koptuğu
- Bildirimlerin zamanlaması
- Barkod ve paylaşım
- Tek elle ulaşılamayan düğmeler

Kontrol listesi: `docs/TELEFON_TESTI.md` ve buna eklenen `docs/14_GUN.md` (günlük 1 dakikalık not şablonu).
