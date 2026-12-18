# 1.20.1 ad ve görsel uyumu ve kadraj (18 Aralık 2026)

Dal `claude/120-1-gorsel-uyum` (main 4b6e888b'den). Kullanıcı: "İsimle resim uyuşma problemleri yeni sürümde kalksın ve fotoğraf da kaymada kalksın kadrajın ortasında olmalı." Arayüz değişikliği ONAY BEKLİYOR; push yok.

## Sayılar

| | Adet |
|---|---|
| Denetlenen görselli kayıt (katalog 830, Mebran tarif listesi 218) | 1048 |
| Ad kuralıyla çıkan aday (adın malzemesi görselin alt metninde yok ya da alt metin adla çelişiyor) | 266 |
| Gözle uyumsuz bulunan (71 görsel dosyası paftalarda tek tek incelendi) | 160 (katalog 137, Mebran tarifi 23) |
| Düzeltilen | 160 |
| a. Katalogda adla uyan görsele bağlanan | 2 (San Sebastian adlı iki cheesecake: `san-sebastian`) |
| b. Lisanslı yeni fotoğraf | 2 (Muzlu cevizli yulaf lapası: Pexels 7655885; Ispanaklı yumurta: Commons, CC BY-SA 4.0) |
| c. Uyumsuz görsel kaldırıldı, yerine tabak çizimi ya da renkli harf kutusu | 156 |
| Kalan (kurallara göre) | 0 |

Ek: `ispanakli-yumurta` ve `ispanakli-yumurta-tava` katalog kayıtları da yeni ıspanaklı yumurta fotoğrafını aldı (önce fotoğrafsızdı).

## Yöntem ve kural

1. `node tools/gorsel-uyum.mjs`: görsel gösteren her kayıt (katalog ve Mebran tarif listesi) için ad, bağlı dosya, dosyanın alt metni. Adda belirleyici malzeme (muzlu, cevizli, ıspanaklı, kıymalı, peynirli, çikolatalı, meyve adları...) alt metinde yoksa ya da alt metinde adla çelişen belirgin bir malzeme varsa (çilek, vişne, ıspanak...) aday.
2. Adaylar 71 görsel dosyasına düşüyor; her dosya, onu kullanan adlarla paftada gözle incelendi. Karar `tools/gorsel-uyum.mjs` içindeki `KURAL` tablosunda (dosya başına adın uyduğu durum), tekrar çalıştırılabilir.
3. Uyar sayılan: görselde görünen malzemeyle çelişmeyen ya da malzemesi zaten görünmeyen kayıt (hamur içi dolgu: peynirli poğaça, zeytinli açma, kaşarlı kruvasan). Uymaz: malzeme görünür olmalıyken yok (muzlu kek, bademli kruvasan, çikolatalı baklava) ya da görsel başka yemek/meyve (simit görseliyle havuçlu kek, kuru ananasla kuru elma).
4. Düzeltme sırası: a) katalogdaki uyan görsel, b) lisanslı yeni fotoğraf (`tools/gorsel-hazirla.py`, onaylı tabak kesimi; mevcut dosyaların üzerine yazılmadı), c) görsel kaldırılır. Adla çelişmeyen genel görsel olarak tasarımlı tabak çizimi (KOC_PAKETI §5.2) ve Mebran'da renkli harf kutusu kullanıldı; düz yemeğin fotoğrafı (sade sahanda yumurta gibi) kullanıcının şikâyet ettiği durum olduğu için genel görsel sayılmadı.
5. Mebran tarif kartının görseli `js/mebraTarif.js` `GORSEL_DUZELT` ile açık; tarif ekranı kapakları `js/yemekGorsel.js` `TARIF_GORSELLERI`. Bilerek görselsiz kalanlar `GORSEL_BEKLEYEN` ve `GORSEL_BEKLEYEN_TARIF` (testler bunları bekler), listesi `docs/gorsel/EKSIK.md`.

## Kadraj

- Mebran tarif kartı (`.mb-tarif img`): kare görsel 196 × 118 kutuya `object-fit: cover` ile basılıyordu; tabağın üstü ve altı kesik, kayık görünüyordu. Şimdi `contain`, ortada, saydam pay %20 kırpılıyor (tabak kutunun %93'ü, tam görünür).
- Tarif kartı (`.tk-foto img`, Haftalık plan ve tarif listesi, 4:3): aynı düzeltme (`contain`, ortada, ×1,1).
- Mebran tarif şeridi: `scroll-snap-align: center`; kaydırınca kart şeride ortalı oturur, görsel kartla birlikte hareket eder (`.mb-tarif-foto` taşmayı keser).
- Ayrıntı sayfası (`.ba-kapak`), Öğünler (`.kf`), kategori ızgarası (`.kt-foto`, `.kt-kutu-gorsel`): zaten `contain` ve ortalı; dokunulmadı (kategori ızgarası katalog penceresinin).
- Kaynak görselde tabak zaten kayıksa (ör. `sahanda-yumurta`: tava kadrajın köşesinde) CSS düzeltemez; o dosya yeniden kesim ister (aşağıda).

## Görüntüler

`docs/tasarim/onay/120-1-gorsel-uyum/`:
- `ad-gorsel-once-sonra.jpg`: örnek kayıtların önce ve sonra görseli.
- `mebran-tarif-<once|sonra>-<412|360>-<gece|gun>.jpg`: "Kahvaltıya ne yesem?" tarif şeridi (öneriler rastgele; aynı kartlar çıkmayabilir).
- `mebran-tarif-kaydir-<once|sonra>-...jpg`: şerit bir kart kaydırılmış hâli.

## Kalan ve bilinen sınırlar

- Denetim alt metne dayanıyor: alt metni adla uyumlu görünen ama görseli yanlış olan kayıt aday listesine girmez. Gözle fark edilen yanlış kartlar aşağıdaki "Görselsiz kalmasın" bölümünde.
- 156 kaydın görseli kalktı; çoğu zincir kafe tatlıları (Tatlılar 67, Kek ve kurabiye 51). Doldurma işi sürüyor, bkz. "Görselsiz kalmasın".
- `sahanda-yumurta` ve `yulaf-lapasi` dosyalarında tabak kaynak fotoğrafta kadraj dışına taşıyor; daire yeniden ayarlanmalı (`tools/gorsel-ayar.json`).
- Katalog penceresiyle çakışma: `js/yemekGorsel.js` içindeki `120/tatli-meyve` bloğundan satırlar silindi; birleştirmede bu blok değiştiyse dikkat.

## Test sonuçları (18 Aralık)

- `node --test` (tarayıcı testleri hariç): 1128 testten 1127'si geçti. Kalan `mebra-urun.test.mjs` 580 sn'de zaman aşımına uğruyor; main'de (4b6e888b) de aynı biçimde takılıyor, bu dala özgü değil.
- 18 Aralık öğle (görselsiz kalmasın ara durumu): `node --test` tarayıcı testleri ve `mebra-urun` hariç 104 dosya, 1130/1130 geçti; `gorsel-tam`, `yemek-tarifleri`, `tatli-meyve`, `dil` ayrıca 30/30.
- `dil.test.mjs`: geçti (yukarıdaki koşunun içinde).
- `hikaye-tasma --hizli`: sorun yok (1770 kart).
- `tasma-denetimi --hizli`: taşma yok (74 yer).
- `duman-testi`: iki koşuda 23–25 madde geçti; düşen maddeler koşudan koşuya değişti (açılış süresi, K7, haftalık kontrol, hikâye kartları). Aynı test main'de (4b6e888b) de "haftalık kontrol" ve "hikâye kartları"nda düştü; makine başka oturumlarla yüklüydü. Ayrı ve tam denetimler (taşma, hikâye) temiz.

## Nerede kaldık (19 Aralık akşam, kullanım hakkı nedeniyle durduruldu)

**Sayılar:** katalogda görselsiz kayıt 523 (1411 kayıttan; dün 650, başta 714). Mebran'da görselsiz tarif 19 (219 tariften; başta 22). `tests/gorsel-tam.test.mjs` tavanları: katalog 523, Mebran 19, hafif tarif 15.

**Bu akşam yapılan:**
- 102 ajan bulgusu gözle denetlendi. 95'i bağlandı.
- 4'ü reddedildi: kadayıflı cheesecake (fotoğraf künefe dilimi), kabak tatlısı, cezerye, acıbadem kurabiyesi.
- 3'ü dekupede bozulduğu için çıkarıldı: humus tabağı, lavanta çayı, limonlu gazlı içecek.
- `tools/urun-kayit.py` çift yazma hatası düzeldi: yalnız YEMEK_GORSELLERI'de blok dışında tutulanları atlıyor.
- Tür eşlemesindeki karışıklıklar ayrıldı: "mate" kalıbı domatesli yemekleri çekiyordu; beyaz çikolatalı ve kremasız çeşitler çikolatalı ya da kremalı türlerden ayrıldı.

**7 yanlış karttan durum:** Çılbır düzeldi. Kalan 6 kart:
- Klasik kahvaltı (hafif)
- Fırında İzmir köfte
- Erişte
- Patates yemeği (kıymalı)
- Fırında tarçınlı elma
- Islak hamburger

**Ajanların aradığı türler:** `120-1-gorsel-uyum-is/kalan.json` 388 türü öncelik sırasıyla tutuyor. Sıra: yanlış kartlar, Mebran tarifleri, kahve ve çay, içecek, kebap ve ana yemek, ev yemekleri, çorba, kahvaltılık, ...; tatlı ve kek en sonda. İlk 160'ı liste 31–34'e bölündü (`ajan/liste-31..34.json`). Ajanlar yarıda durduruldu:

| Liste | Sonuç yazılan tür | Bulunan |
|---|---|---|
| 31 | 17 | 13 |
| 32 | 37 | 24 |
| 33 | 15 | 12 |
| 34 | 31 | 22 |

Bu **71 bulgu gözle denetlenmedi ve bağlanmadı**; sonuç dosyaları `ajan/liste-31..34.sonuc.json`. Kaynak fotoğraflar yerelde `gorsel-kaynak/` altında (git dışında).

**Devam adımı:**
1. Liste 31–34 bulgularını paftayla gözle denetle (`denetle-pafta.py` mantığı: kaynak ve daire çizimi), uygunları tek sonuç dosyasında topla.
2. `python entegre.py <iş> <liste no>`, sonra `python tools/urun-hazirla.py <id'ler>`. Çıktı paftasında dekupe kusuru varsa `"model": "birefnet-general-lite"` ile yeniden işle ya da çıkar. Sonra `python tools/urun-kayit.py`, `python uygula.py <iş>`, `node bekleyen.mjs`, `node tools/gorsel-uyum.mjs`.
3. Test tavanlarını düşür, testleri koş, commit et.
4. Liste 31–34'ün kalan türleri ve `kalan.json`'daki 228 tür (çoğu tatlı, kek, zincir sandviçi) için en çok 4 ajanla arama sürsün. Bulunamayanlar sonunda adla çelişmeyen temsilî görsele bağlanır.

## Görselsiz kalmasın: ara durum (18 Aralık öğle, iş yarıda bırakıldı)

Kullanıcı kuralı: "resimsiz de kalmasın", "her ürün resimli olacak"; uygulamanın hiçbir yerinde yemek ya da tarif için harf kutusu görünmesin. Kullanıcı bilgisayarı yorduğu için işi öğlen durdurdu; akşam sürecek.

**Sayılar**

| | Başta | Şimdi |
|---|---|---|
| Katalogda görselsiz kayıt (1411 kayıttan) | 714 (136'sı bu işte kaldırılan, 578'i eskiden beri) | 650 |
| Mebran'da görselsiz tarif (219 tariften) | 22 | 21 |
| Hafif tarifte bekleyen görsel | 17 | 17 |

- 48 kayıt katalogdaki adla uyan görsele bağlandı: kebap porsiyonları, latte ve çay çeşitleri, Türk kahvesi çeşitleri, zincir kruvasanları, brownie, muffin, tiramisu (commit 6f1cf47c).
- 10 yeni lisanslı fotoğraf (liste 4, gözle denetlendi) 16 kaydı doldurdu: lotus ve karamelli cheesecake, sundae, fıstık ezmeli kurabiye, sade ve frambuazlı muffin, elmalı tarçınlı kek, affogato, portakal suyu, kuru armut.
- Mebran tarif kartı artık tarif ekranının kapağına da bakıyor (`TARIF_GORSELLERI`); "Limonlu yeşil salata" bu yolla doldu.
- Test: `tests/gorsel-tam.test.mjs`. Katalogda görselsiz her kayıt bilerek `GORSEL_BEKLEYEN`'de (650 kayıt); liste, Mebran (21) ve hafif tarif (17) için bugünkü sayı tavan. Tavanlar yalnız aşağı çekilir, hedef 0.

**Gözle yanlış tarif kartları (alt metni geçiyor, görsel yanlış; henüz düzeltilmedi)**

| Kart | Şimdiki görsel | Durum |
|---|---|---|
| Klasik kahvaltı (hafif), `h:klasik-hafif` | iki haşlanmış yumurta | kahvaltı tabağı aranıyor (liste 1) |
| Çılbır (hafif), `h:cilbir-hafif` | sahanda yumurta | çılbır türüne bağlanacak (liste 5–20 içinde `e-cilbir`) |
| Fırında İzmir köfte, `h:izmir-kofte-firin` | ızgara köfte | `e-izmir-kofte` türüne bağlanacak |
| Erişte, `y:eriste` | salçalı penne | liste 21 |
| Patates yemeği (kıymalı), `y:kiymali-patates` | kıymalı bezelye (bezelye görünüyor) | liste 21 |
| Fırında tarçınlı elma, `h:firin-elma` | çiğ elma | liste 21 |
| Islak hamburger, `y:islak-hamburger` | kuru hamburger | liste 21 |

**Arama nerede kaldı**

Görselsiz kayıtlar türlere indirildi: 485 tür, 21 liste. Her tür için bir lisanslı fotoğraf (Commons, yoksa Pexels) aranıyor; türün bütün kayıtları ona bağlanıyor. Zincir sitelerinin kendi görselleri kullanılmadı (robots ve yapay zekâ kurallarını tek tek denetlemek gerekirdi); zincir kayıtları aynı türün temsilî fotoğrafına bağlanıyor.

Bütün iş dosyaları `docs/ara-notlar/120-1-gorsel-uyum-is/` altında:
- `ajan/BRIEF.md`: arama ajanlarının talimatı.
- `ajan/liste-N.json`: aranacak türler. 1–4: bu işte kaldırılan 156 kaydın türleri. 5–20: eski boşluklar (kahve ve çay önce, tatlılar sonda). 21: gözle yanlış dört kart.
- `ajan/liste-N.sonuc.json`: ajan sonuçları. Yalnız liste 4 tam ve gözle denetlendi (25 türden 10'u bulundu ve bağlandı). Diğer listeler yarıda: toplam **102 bulgu var, gözle denetlenmedi ve bağlanmadı**; liste 1, 12 ve 21'de sonuç yok.
- `turler.json`, `eski-turler.json`, `eskibos.json`: tür ve üye kayıt eşlemeleri.
- `entegre.py`, `uygula.py`, `bekleyen.mjs`: sonuçları kayda işleyen betikler. `eksiksay.mjs` sayar.

Kaynak fotoğraflar `gorsel-kaynak/` altında; bu klasör `.gitignore`'da, yalnız bu makinede duruyor.

**Akşam sürdürmek için**

1. Yarım listelerin sonuçlarını gözle denetle (pafta), sonra uygun olanları işle: `python entegre.py <iş klasörü> <liste no>`, `python tools/urun-hazirla.py <id'ler>`, `python tools/urun-kayit.py`, `python uygula.py <iş klasörü>`, `node bekleyen.mjs`.
2. Dikkat: `tools/urun-kayit.py` 1.20.0'ın meyve ve tatlı kayıtlarını (blok dışında tanımlı) Ürün seti bloğuna ve KAYNAKLAR tablosuna ikinci kez yazıyor. Bu turda yinelenenler elle silindi, KAYNAKLAR'a yalnız yeni satırlar eklendi. Araç düzeltilmeden çalıştırılırsa aynı temizlik gerekir.
3. Yarım listelerin kalan türleri için aramayı en çok 4–5 ajanla sürdür. 20 ajan paralel çalışınca Commons API "çok fazla istek" (429) vermeye başladı.
4. `tools/gorsel-uyum.mjs`'e yeni dosyaların kuralını ekle (uyumsuz 0 kalsın), tavanları düşür.

## Uyumsuz kayıtlar (160)

| Kaynak | Ad | Önceki görsel | Sonra |
|---|---|---|---|
| Mebran tarifi | Kabak tatlısı (az şekerli, cevizli) | `balkabagi-cig` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Peynirli domatesli ekmek | `beyaz-peynir` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Tavuklu bulgur pilavı | `bulgur-pilavi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Yoğurtlu semizotu salatası | `cacik` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Haşlanmış yumurta ve salatalık | `haslanmis-yumurta` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Humus ve havuç çubukları | `humus` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Fırında karnabahar ve nohut | `karnabahar` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Kefir ve badem | `kefir` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Çilekli kefir smoothie | `kefir` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Yumurtalı lavaş dürüm | `lavas` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Leblebi ve mandalina | `leblebi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Ispanaklı mantarlı omlet | `omlet-sade` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Pide (kaşarlı) | `pide-kiymali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Yoğurtlu semizotu | `roka` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Ispanaklı yumurta | `sahanda-yumurta` | `ispanakli-yumurta` (yeni) |
| Mebran tarifi | Kaşarlı simit tost | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Fırında somon ve brokoli | `somon-izgara` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Mantarlı tavuk sote | `tavuk-sote` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Ballı cevizli süzme yoğurt | `yogurt-tam-yagli` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Tarçınlı elmalı yoğurt | `yogurt-tam-yagli` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Muzlu cevizli yulaf lapası | `yulaf-lapasi` | `yulaf-muzlu-cevizli` (yeni fotoğraf) |
| Mebran tarifi | Çilekli süzme yoğurt kasesi | `yulafli-kahvalti-kasesi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Mebran tarifi | Kabak yemeği (zeytinyağlı) | `zeytinyagli-pirasa` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı çikolatalı açma | `acma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Karaköy Güllüoğlu cevizli baklava (4 dilim) | `baklava` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Karaköy Güllüoğlu çikolatalı baklava (4 dilim) | `baklava` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Mado cevizli baklava | `baklava` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı baklava | `baklava` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica beyaz çikolatalı brownie | `brownie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica vişneli brownie | `brownie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Beyaz çikolatalı brownie (blondie) | `brownie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Cevizli brownie | `brownie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab beyaz çikolatalı brownie | `brownie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Yoğurtlu semizotu salatası | `cacik` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica frambuazlı cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica limonlu cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Bal kabaklı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Böğürtlenli cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Caribou frambuazlı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Cheesecake kupu (bardakta, meyveli) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Coffy frambuazlı cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Coffy limonlu cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab Key Lime cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab Rocher cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab San Sebastian cheesecake (dilim) | `cheesecake` | `san-sebastian` |
| Katalog | Espressolab Süper Oreo cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Frambuazlı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Fıstıklı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's frambuazlı cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's limonlu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's mango cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's yaban mersinli cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kadayıflı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası San Sebastian cheesecake (dilim) | `cheesecake` | `san-sebastian` |
| Katalog | Kahve Dünyası frambuazlı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası limonlu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası lotuslu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Karamelli cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Limonlu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Lotuslu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Mangolu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Oreo’lu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı frambuazlı cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı kadayıflı Saray cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı lotuslu cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks ahududulu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks balkabaklı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks brownie cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks limonlu cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks çilekli cheesecake cup | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Yaban mersinli cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çilekli cheesecake (dilim) | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Özsüt vanilyalı cheesecake | `cheesecake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Antep fıstıklı cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Coffy karamelli cookie cups | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab Antep fıstıklı kuki | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab kakaolu Levain kuki | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Fıstık ezmeli cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Lotuslu cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı kakaolu cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı sade cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks Dopdolu Fit cookie (kuru meyveli yulaflı) | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Yulaflı üzümlü cookie | `cookie` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Caribou çikolatalı cupcake | `cupcake` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dana kuşbaşı (çiğ) | `dana-kiyma-cig` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Affogato (dondurma ve espresso) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Baylan Kup Griye | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (Antep fıstıklı, top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (fındıklı, top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (karamelli, top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (külahta, 2 top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (limonlu sorbe, top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurma (çikolatalı, top) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kup griye (karamelli, dondurmalı kup) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Sundae (çikolata soslu dondurma) | `dondurma` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı çikolatalı ekler | `ekler` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Fıstıklı kazandibi | `kazandibi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Özsüt fıstıklı kazandibi | `kazandibi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica ballı havuçlu kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Caribou havuçlu kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Caribou muzlu kek (banana bread) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Elmalı tarçınlı kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab limonlu haşhaşlı kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Fındıklı dilim kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's havuçlu kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası elmalı tarçınlı ballı kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası fındıklı dilim kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası havuçlu kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Limonlu haşhaşlı kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Muzlu kek (banana bread, dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks elmalı kek | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks havuçlu cevizli kek (vegan) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks havuçlu kek (dilim) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks muzlu kek (banana bread) | `kek` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Arabica çikolatalı cruffin | `kruvasan-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Bademli kruvasan | `kruvasan-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Fıstık kremalı kruvasan | `kruvasan-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı çilekli kremalı kruvasan | `kruvasan-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çilekli kremalı kruvasan | `kruvasan-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı künefe | `kunefe` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kahve Dünyası kepekli tavuklu puf | `kurabiye` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kuru elma (halka) | `kuru-ananas` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kuru dut | `kuru-erik` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kuru armut | `kuru-incir` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kuru şeftali | `kuru-kayisi` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kuru kızılcık (şekerli) | `kuru-visne` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Portakal suyu (taze sıkılmış) | `meyve-suyu` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gazoz / portakallı gazlı içecek | `meyveli-soda` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Antep fıstıklı tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab Antep fıstıklı tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks Portekiz usulü elma dolgulu tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Starbucks şeftalili tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Şeftalili tart | `meyveli-tart` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Coffy kokinalı muffin | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Havuçlu cevizli muffin | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Hindistan cevizli muffin (kokinalı) | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kepekli muffin | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Limonlu haşhaşlı muffin | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Muffin (vanilyalı, sade) | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Muzlu muffin | `muffin-cikolatali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Frambuazlı muffin | `muffin-yabanmersini` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kabak musakka | `musakka` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Gloria Jean's Antep fıstıklı kadayıflı panna cotta | `panna-cotta` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Tahin pekmez (karışık) | `pekmez` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Pide (kaşarlı) | `pide-kiymali` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Espressolab şekersiz üzümlü scone | `pogaca-sade` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Üzümlü scone | `pogaca-sade` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı bar (karamelli, fıstıklı) | `protein-bar` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Çikolatalı San Sebastian cheesecake (dilim) | `san-sebastian` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kaşarlı simit tost | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı 4 peynirli bagel | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı havuçlu kek | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı portakallı kurabiye | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Simit Sarayı simit arası domates beyaz peynir | `simit` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Dondurmalı waffle | `waffle` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Waffle (muzlu, çikolata soslu) | `waffle` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Waffle (sade) | `waffle` | kaldırıldı (tabak çizimi / harf kutusu) |
| Katalog | Kabak yemeği (zeytinyağlı) | `zeytinyagli-pirasa` | kaldırıldı (tabak çizimi / harf kutusu) |
