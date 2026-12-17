# 120/tatli-meyve — teslim notu (18 Aralık)

Dal: `120/tatli-meyve` (`claude/katalog-ogun`'dan). Push, etiket, APK yok.

## Biten işler

- **Veri:** `js/foods.js` sonunda "120/tatli-meyve" bloğunda yeni `EK3` dizisi var. `EK` artık `[...EK1, ...EK2, ...EK3]`.
  - Blok 456 yeni kayıt ekliyor.
  - Mevcut 20 meyvenin porsiyonu tamamlandı: adet küçük/orta/büyük, kase, dilim, avuç, salkım. İlk porsiyon eskisiyle aynı. Avokado da bunlara dahil, kategorisi "Sebze" olarak kaldı.
- **Meyve (kategori "Meyve"):** 51 kayıt.
  - Taze: 37. Elma çeşitleri (yeşil, kırmızı, golden, fuji, gala), limon, misket limonu, ananas, mango, nektarin, böğürtlen, ahududu, yaban mersini, beyaz dut, karadut, trabzon hurması, ejder meyvesi, liçi, papaya, guava, çarkıfelek, mürver, kızılcık, muşmula, yenidünya, kırmızı ve siyah frenk üzümü, taze hindistan cevizi, alıç, kuşburnu, kumkuat, pomelo, yıldız meyvesi, siyah/yeşil/kırmızı üzüm, can eriği.
  - Kuru: 10. Mango, goji, yaban mersini, vişne, ananas, elma, armut, şeftali, medjool hurma, dut pestili.
  - Meyve salatası ve tabağı: 4.
- **Smoothie ve kase:** 5 smoothie ("İçecekler") ve açaí kasesi ("Kahvaltılık").
- **Genel tatlı:** 121 kayıt. Tatlılar 82, Kek & Kurabiye 39.
  - Dilim pastalar: meyveli, orman meyveli, latte, havuçlu, profiterollü, ballı cevizli, kartopu, rulolar, tres leches, mango, fıstıklı çilekli…
  - 11 cheesecake çeşidi.
  - Red velvet cupcake ve cookie.
  - 10 cookie, 7 muffin, 7 kruvasan, cruffin, cinnamon roll, scone, 3 donut, 3 brownie.
  - 7 tart, 4 ekler ve Paris-Brest.
  - 5 künefe, sufle, 2 waffle, 2 krep, 4 pankek.
  - Sütlü ve şerbetli: krem şokola, kup griye, sakızlı ve fıstıklı muhallebi, zerde, peynir tatlısı, incir tatlısı, soğuk ve çikolatalı baklava, köme vb.
  - 8 dondurma topu ve 3 kup.
- **Zincirler (marka, `yk: 1`):**

  | Zincir | Kayıt | Değerin kaynağı |
  |---|---|---|
  | Starbucks | 47 | 44'ünde kcal resmî tablodan (`kaynak` alanı) |
  | Kahve Dünyası | 22 | — |
  | Simit Sarayı | 22 | — |
  | Gloria Jean's | 13 | — |
  | Caribou | 16 | — |
  | Espressolab | 27 | — |
  | Mado | 14 | — |
  | Coffy | 21 | — |
  | Arabica | 24 | — |

- **Pastaneler (marka, `yk: 1`):**

  | Pastane | Kayıt | Değerin kaynağı |
  |---|---|---|
  | Özsüt | 31 | gram ve 100 g kcal resmî menüden |
  | Saray Muhallebicisi | 11 | — |
  | Karaköy Güllüoğlu | 9 | — |
  | Hafız Mustafa | 6 | — |
  | Hacı Bekir | 3 | — |
  | Cemilzade | 3 | — |
  | Bolulu Hasan Usta | 3 | — |
  | Divan | 2 | — |
  | Faruk Güllüoğlu | 2 | — |
  | Baylan | 1 | — |
  | İnci | 1 | — |

  Koska helva ve lokumları markalı paketli üründe zaten var (etiket değeri), tekrar eklenmedi.
- **Değer yöntemi:** Tatlı tipleri (`TIP`) 100 g değerleri USDA FNDDS benzer kayıtlarından ve tarif hesabından geliyor.
  - Zincir enerji yayımlıyorsa kcal o değer. Protein, karbonhidrat, yağ ve şeker tipin oranıyla ölçekleniyor; 4p+4c+9f tutarlı kalıyor.
  - Yayımlamıyorsa değer tip ortalaması. Hepsi `yk: 1`, uygulamada "Yaklaşık" notu çıkıyor.
  - Meyvelerde değerler USDA FoodData Central'dan. USDA'da olmayan kızılcık, muşmula, alıç, can eriği ve pestilde TürKomp ve yayımlanmış ortalama kullanıldı (`kaynak` alanı).
- **Robots ve yapay zekâ sinyali:**
  - Yasak olan sitelere girilmedi: ntv ve hürriyet'te ClaudeBot yasağı var, yemeksepeti'nde GPTBot yasağı var, faruk güllüoğlu'nda `/urunler` yasak.
  - Starbucks TR, Özsüt, Mado, Coffy, Arabica, Simit Sarayı ve Karaköy Güllüoğlu sitelerinde yasak yoktu; resmî menüleri kullanıldı.
  - Kahve Dünyası ve Espressolab: Migros Yemek şube menüsü. Gloria Jean's ve Caribou: karekod.org blogu (ClaudeBot'a açık izin var).
  - Hesap açma, giriş yapma ve CAPTCHA yok.
- **Görseller:**
  - 56 yeni fotoğraf: 31 taze meyve, 7 kuru meyve, meyve salatası, smoothie ve 16 tatlı. Kaynak Wikimedia Commons (CC BY-SA / CC BY / CC0 / kamu malı). Tek ürün seti (`tools/urun-hazirla.py`, nesne modu, tabaktan ayrılmış).
  - Atıflar `docs/gorsel/KAYNAKLAR.md` ve `tools/urun-ayar.json` dosyalarında.
  - Yeni kayıtlardan 298'i benzer fotoğrafı "temsilî" olarak paylaşıyor (`dosya:`). Zincirlerin kendi fotoğrafı kullanılmadı.
  - Bütün meyve kayıtları görselli (test denetliyor). Görselsiz kalan 119 yeni kayıt, çoğu dilim pasta, donut ve sandviç; ayrıntı sayfasında tabak çizimi çıkıyor.
- **Test:** `tests/tatli-meyve.test.mjs` 4 testten oluşuyor:
  - Alanlar ve enerji tutarlılığı.
  - Ad, arama sözü ve marka ile arama.
  - Her meyve görselli ve porsiyonlu.
  - Her yeni kayıt bir rafta: meyve meyvede, zincir kafede.

## ONAY BEKLİYOR

Yeni fotoğraflar mevcut fotoğraf yuvasında, mevcut tek ürün dilinde. Yine de kural gereği yayın bekliyor. İki temada pafta:

- `docs/tasarim/onay/tatli-meyve-gorseller-acik.jpg`
- `docs/tasarim/onay/tatli-meyve-gorseller-koyu.jpg`

Zayıf kalanlar:

- Kenarı ya da görünüşü zayıf: mürver, siyah frenk üzümü, alıç, kuru vişne (soluk).
- Tabak kalıntısı var: karadut, San Sebastian, milföy.
- Dut pestili koyu kahve, çikolataya benziyor.

## Yetişmeyenler

- **Tchibo ve Kronotrop:** kafe yiyecek menüsü bulunamadı (sitede yalnız görsel banner ya da hiç yok). Uydurma ad yazmamak için ürün eklenmedi.
- **Divan, Baylan ve İnci:** yalnız imza ürünler girildi.
- **Görseli üretilemeyenler:**
  - kuru-dut ve kuru-kızılcık: uygun Commons fotoğrafı yok; temsilî olarak kuru erik ve kuru vişne fotoğrafı kullanılıyor.
  - donut ve çilekli pasta: dekupe kötü çıktı.
  - madlen, sufle, magnolia: zaman yetmedi.
- **Simit Sarayı:** sitedeki bazı değerler açıkça hatalı (tiramisu 13 kcal, kartopu pasta 86 g yağ); bunlarda tip ortalaması kullanıldı.

## Sonraki adım

Kalan dilim pasta, donut, sufle ve magnolia fotoğrafları. Tchibo ve Kronotrop menüsü bir kaynakta yayımlanırsa eklenir.

## Test sonuçları (18 Aralık, 00:55)

- **Geçti:**
  - `tests/tatli-meyve.test.mjs` 4/4.
  - `katalog` ve `kategori` 14/14.
  - `yemek-tarifleri` 15/15.
  - `dil` ve `tanimsiz` 12/12.
  - `hesap`, `yemek-onbellek`, `mebra-urun`, `mebra-katalog`, `mebra-yemek`, `kebap-arama`: geçti. İlk yükleme ≤ 31 modül testi de bunlara dahil.
- **Kalan:** `halk-agzi` 1 test kırmızı ("nohutlu pilav", "çöp şiş"). Taban dal `claude/katalog-ogun`'da da aynı; bu dalın değişikliği değil.
- **Kelime bütçesi:** `node tools/kelime-butcesi.mjs --profil demo --saat 13` bütçe içinde. Tam tarama 10 dakikayı aştı; yolculuk-15 Bugün 122 > 120 aşımı önceden var (KOORDINATOR_NOTLARI).
