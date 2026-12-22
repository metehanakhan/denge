# 1.20 teslim notu: ürün manifesti ve görselleri (dal claude/urun-gorselleri-033323)

Son tamamlanmış parti commit'i: **8e91f488** (kurugida), 18 Aralık 02:41. Bu notun commit'i ondan sonra gelir. Push yok.

## Sayılar (8e91f488)
- Manifest `tools/veri/urun-manifest.json`: **5213 ürün**, **1874 görselli** (OFF 1618, off-benzer 256), görseller 5.81 MB (en uzun kenar 160 px, ≤8 KB WebP). Yetim ya da eksik görsel yok; zorunlu 7 besin değeri, porsiyon, grup her üründe dolu.
- Lif: gerçek 3269 (OFF 1232, market etiketi 1987), tahmin 1944 (`lifTahmin`, `lifKaynak: 'tahmin'`).
- İçerik: içindekiler 1168, alerjen 870, NOVA 818, Nutri-Score 1496; katkı sözlüğü 151 E-kodu.
- Migros kontrol listesi 5965 raf ürünü, kapsam %81.8 (4882 değerli).
- Grup: Atıştırmalık 1926, İçecek 620, Tahıl ve kuru gıda 590, Kahvaltılık 414, Peynir ve şarküteri 413, Kahve ve çay 303, Süt ürünleri 285, Hazır yemek 260, Konserve ve turşu 210, Dondurma ve tatlı 192.

## Nerede kaldık (18 Aralık akşamı, kullanım hakkı yüzünden DURDURULDU)

Depodaki hâl: af2905f4'teki yarım tur (645 görsel 320 px zeminsiz, ~4400 eski 160 px). Akşamki çıktı (yarım
kesimler, manifest değişikliği) commit'lenmedi, geri alındı; araçlar ve kararlar 5f5530c0'da.
Önbellek (depo dışı, `urun-kaynak/`): **1691 kesim** `urun-kaynak/kesim/` (yeniden kesilmez), Migros HD ve bulunan
market görselleri `market-hd/`, `bul-gorsel/`, site haritaları `sitemap/`.

Devam (depo kökünden, sırayla; aynı anda tek ağır süreç):
1. `python tools/urun-gorsel-bul.py --uygula` — 114 + 5 bulunan görsel ve 326 OFF fotoğrafı yerine market stüdyo
   görseli (gözle denetlendi; red listesi `tools/veri/gorsel-bul-red.json`, içecekler hariç) manifeste işlenir.
   Sonra yetim dosyaları sil (manifestte olmayan `img/urun/*.webp`; `secim/` klasörüne dokunma).
2. `python tools/zemin-sil.py --urun --azami 40960` — kalan ~3400 kesim, GPU'da ~3-5 sn/görsel (~3-4 saat).
3. `python tools/zemin-sil.py --urun --yedek --azami 40960` — isnet'in geçemediklerine birefnet (işlemci, ~80 sn/görsel).
4. `python tools/urun-gorsel-denetle.py` → `urun-kaynak/denetim/pafta-*.jpg`'ye gözle bak (el, masa, çoklu nesne);
   kalan kötü OFF görsellerine market/marka görseli ara, yoksa görseli kaldır (ambalaj kartı).
5. `node tools/paketli-uret.mjs`, birim testleri, `tasma-denetimi --hizli`, commit.
- 49'dan kalan 11 ürün bulunamadı; nedenleri `tools/veri/gorsel-bul.json`'da (Président ve Jovia %100 markette yok,
  Hüptrik/Arı/Yenigün/tuzlu fıstık çeşidi belirsiz, Uludağ ve gouda gramajı farklı, ithal pirinç ve dilimli kaşar yok).

## Zeminsiz görsel turu (18 Aralık, YARIM — kullanıcı kararıyla durduruldu, akşam devam)

Kullanıcı kararları: bütün ürün görselleri zeminsiz (rembg), 320 px kare, alfa kanallı WebP, kalite ~82, ≤ ~24 KB;
"el gözükmesin, tek ürün, masa gözükmesin"; yanlış görsel görselsizden kötüdür.

Durum (manifest `ozet.zemin`):
- 5045 görselli üründen **645'i 320 px zeminsiz**, **4400'ü hâlâ eski 160 px**. Her dosya ya eski ya yeni hâlinde;
  manifest yolları değişmedi, yetim/eksik yok, `gorselBoyut` dosyadan güncellendi. img/urun toplamı 29,1 MB.
- Migros raf eşleşmesine ad denetimi eklendi (`tools/urun-gorsel-market.py`, ad benzerliği ≥ 0,67): Migros barkod
  vermediği için eşleşme ad+kaloriyle kurulmuştu, 297 eşleşme reddedildi (ör. "Kefirim" ↔ Altınkılıç Kefir). Kaynak
  dağılımı: Migros 3849, OFF 1191, off-benzer 5; görselsiz 164.
- Görselsiz 164 ürün için `tools/urun-gorsel-bul.py` (Migros/Macrocenter/ŞOK site haritaları) 114 doğru görsel buldu,
  hepsi paftada gözle doğrulandı; ad denetiminde görselsiz kalan 49 üründen 33'ü bulundu. Bulunanlar
  `tools/veri/gorsel-bul.json`'da; **manifeste henüz işlenmedi** (`--uygula` adımı). Bulunamayanların ürün ürün nedeni
  aynı dosyada (Président ve Mlife marketlerde yok; Jovia %100 yerine %85; gouda sade yerine füme; Coca-Cola/Uludağ
  gramajı farklı; 8 aday çeşit tutmadığı için elle reddedildi, gerekçeler araçta `RED`).
- Yemek kapakları: 302 kapak tarandı, masası görünen tek kapak sütlaçtı, düzeltildi (52f34f3f, `tools/yemek-serit.py`).
- Deneme paftası: `docs/tasarim/onay/zeminsiz-kalite-{gece,gun}.png` (12 ürün, önce/sonra); koordinatör onayladı.

Kaldığı yerden devam (depo kökünden, sırayla; kesimler `urun-kaynak/kesim/` önbelleğinde, tekrar kesilmez):
1. `python tools/zemin-sil.py --urun` — isnet ekran kartında (DirectML), görsel başına ~3-5 sn; kalan ~4400 görsel
   ≈ 4-5 saat. İlk birkaç dakika önbellektekileri yeniden kodlar, sonra kesmeye geçer.
2. `python tools/urun-gorsel-bul.py --uygula` ardından yine `python tools/zemin-sil.py --urun` (bulunan 114 görsel).
3. `python tools/zemin-sil.py --urun --yedek` — isnet'in geçemediklerini birefnet ile (işlemcide ~80 sn/görsel).
4. Denetim: her görsel 320×320, alfa, dört köşe saydam, ≤ 24 KB, yetim/eksik yok. Sonra kullanıcının yeni kuralı:
   elde tutulan, masa/raf yüzeyi görünen, çoklu paket ya da birden çok ürün gösteren görselleri işaretle (ten rengi
   bölgesi, alttaki yatay yüzey, maskede birden çok ayrık nesne), gözle doğrula; bunlara Migros/marka/OFF'tan tek
   ürün görseli bul, yoksa ambalaj kartı kalsın.
- `img/urun/secim/` (katalog penceresinin elle seçtikleri, `tools/veri/gorsel-secim.json`) klasörüne dokunulmaz;
  içecek rafları katalog penceresinde elle seçiliyor.
- Not: `tools/urun-gorsel-market.py` yeniden çalıştırılırsa `gorsel-kaynaklari.md`'yi baştan yazar; ardından
  `tools/urun-gorsel-bul.py --uygula` da çalıştırılmalı.

## Market görseli turu (18 Aralık, kullanıcı onayı bu oturumda)
- Son commit b31d7c3f (parti 4000). 5209 ürünün 5094'i görselli: OFF 1615, off-benzer 256, Migros 3223. Görselsiz 115 (market-etiketi 88, off 27): Migros'ta da görseli ya da raf eşleşmesi yok; uygulama çizilmiş ambalaj kartı gösterir.
- `tools/urun-gorsel-market.py`: Migros ürün görseli, beyaz zemin kenardan dolguyla saydam, 160 px, ≤8 KB WebP. Her görselin kaynağı manifestte (`gorselKaynak`, `gorselSayfa`, `gorselUrl`) ve `tools/veri/gorsel-kaynaklari.md`'de; şikâyette tek tek kaldırılır. Diğer marketler ve marka siteleri denenmedi.
- Kenar düzeltmesi: beyaz eşiği sıkılaştırıldı (≥244), kenar 1 px yumuşatma; dolgunun ambalaja sızdığı 44 görselde saydamlık kapalı (beyaz zeminle kırpık), 23 görselde zaten beyaz zemin yoktu, 3156 saydam. img/urun toplamı 21,5 MB (APK boyutuna etkisini katalog oturumu değerlendirmeli).
- Yoğurt/puding düzeltmesi veriye uygulandı (69b8cc96): yoğurt 151, puding 43.

## Biten işler
- `tools/urun-indir.py`: Open Food Facts'ten Türkiye ürünleri; besin süzgeci (zorunlu 7 değer, kcal ≈ 4P+4K+9Y ±%15), seçili ön yüz kırpması, görsel 160 px / ≤8 KB WebP.
- `tools/urun-market.py`: Migros herkese açık kategori listeleri kontrol listesi (yalnız ad, marka, gramaj, besin tablosu; görsel alınmadı), OFF ile marka + ad eşleştirmesi, OFF'ta olmayana market etiketi değeri (görselsiz), tek bileşenli üründe başka marka OFF değeri (benzer-urun), katalog barkodları, lif tamamlama ve tahmini, porsiyon/paket, ad cilası, uç değer ayıklama, kategori düzeltmesi (süt, bakliyat, kahvaltılık atıştırmalıktan ayrılır), üst `grup`, aynı markanın başka barkodlu OFF görseli (off-benzer).
- `tools/urun-bilgi.py`: içindekiler, alerjen, iz eser, E-kodları, NOVA, Nutri-Score, palm yağı, tatlandırıcı, etiketteki vegan/vejetaryen/glutensiz, üretici, menşei; `tools/veri/katki-sozlugu.json` (Türkçe ad, işlev, EFSA günlük alım ve kaynak).
- `tools/veri/urun-kapsam.md`: raf kapsamı ve bulunamayanlar. Atıf: `docs/LISANSLAR.md`.
- Yeniden üretim: `python tools/urun-indir.py && python tools/urun-market.py --katalog <katalog-barkodlar.json> --parti peynir,sarkuteri,kahvaltilik,tahil,ekmek,kurugida,sosyag,dondurulmus,yumurta && python tools/urun-bilgi.py && python tools/urun-gorsel-market.py --parti <aynı liste>` (önbellek `urun-kaynak/`, depo dışı).

## Yetişmeyen ya da bekleyen işler
- Boldy ve File: herkese açık ürün kataloğu yok (yalnız hesaplı uygulama; File robots.txt yapay zekâ toplamasını yasaklıyor). Kullanıcı liste ya da ekran görüntüsü verirse eşleştirilir.
- Yetişmeyen raf partileri: **sosyag** (yarımda durduruldu, atıldı), **dondurulmus**, **yumurta**. Sıradaki adım: `python tools/urun-market.py --onyukle --parti peynir,sarkuteri,kahvaltilik,tahil,ekmek,kurugida,sosyag` ardından aynı `--parti` ile market, sonra `urun-bilgi.py`; denetim betiği mantığı: yetim/eksik görsel yok, zorunlu alanlar dolu. Migros önbelleği `urun-kaynak/market/` kalıcı; yeniden çekim gerekmez.

## Bilinen sorunlar
- Görsel yolu her zaman `img/urun/<barkod>.webp` değil: off-benzer görsellerde ve barkodsuz kayıtlarda dosya adı görselin alındığı OFF barkodu; yolu `gorsel` alanından okuyun.
- Market etiketi değerleri bilgi amaçlı; kahve/çay tablolarının bir kısmı kuru ürün, bir kısmı hazırlanmış içecek değeri.
- Testler: `node --test` 5 hata. 2'si (kutlama, P0-3 sira4/mebra-117) taban commit 1cf80fe1'de de düşüyor (bu daldan bağımsız). 3 tarayıcı testi (D2, E1, P0-3 tarayıcı) indirme yükü altında 90 sn zaman aşımı; bu dal uygulama koduna dokunmadı.

## Parti durumu
- süt ürünleri (yoğurt, quark, puding, labne): 3933 ürün, 1653 görselli, raf 4196 kapsam %81.1; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 58, meyveli-icecek 274, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- peynir: 4158 ürün, 1699 görselli, raf 4495 kapsam %81.4; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- sarkuteri: 4345 ürün, 1759 görselli, raf 4721 kapsam %81.9; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sarkuteri 187, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- kahvaltilik: 4774 ürün, 1807 görselli, raf 5380 kapsam %81.5; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 48, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 414, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 7, sarkuteri 187, sekerleme 169, sut-urunu 15, tahil 70, temel-gida 30, yogurt 97
- tahil: 4778 ürün, 1807 görselli, raf 5386 kapsam %81.5; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 47, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 414, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 7, sarkuteri 187, sekerleme 169, sut-urunu 15, tahil 75, temel-gida 30, yogurt 97
- ekmek: 4881 ürün, 1822 görselli, raf 5539 kapsam %81.3; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 152, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 414, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 7, sarkuteri 187, sekerleme 169, sut-urunu 15, tahil 75, temel-gida 28, yogurt 97
- kurugida: 5213 ürün, 1874 görselli, raf 5965 kapsam %81.8; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 152, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 260, kahvaltilik 414, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 7, sarkuteri 187, sekerleme 169, sut-urunu 15, tahil 75, temel-gida 363, yogurt 97
