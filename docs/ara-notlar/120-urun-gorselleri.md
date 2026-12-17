# 1.20 teslim notu: ürün manifesti ve görselleri (dal claude/urun-gorselleri-033323)

Son commit ve sayılar en altta (betik her partide günceller). Push yok.

## Biten işler
- `tools/urun-indir.py`: Open Food Facts'ten Türkiye ürünleri; besin süzgeci (zorunlu 7 değer, kcal ≈ 4P+4K+9Y ±%15), seçili ön yüz kırpması, görsel 160 px / ≤8 KB WebP.
- `tools/urun-market.py`: Migros herkese açık kategori listeleri kontrol listesi (yalnız ad, marka, gramaj, besin tablosu; görsel alınmadı), OFF ile marka + ad eşleştirmesi, OFF'ta olmayana market etiketi değeri (görselsiz), tek bileşenli üründe başka marka OFF değeri (benzer-urun), katalog barkodları, lif tamamlama ve tahmini, porsiyon/paket, ad cilası, uç değer ayıklama, kategori düzeltmesi (süt, bakliyat, kahvaltılık atıştırmalıktan ayrılır), üst `grup`, aynı markanın başka barkodlu OFF görseli (off-benzer).
- `tools/urun-bilgi.py`: içindekiler, alerjen, iz eser, E-kodları, NOVA, Nutri-Score, palm yağı, tatlandırıcı, etiketteki vegan/vejetaryen/glutensiz, üretici, menşei; `tools/veri/katki-sozlugu.json` (Türkçe ad, işlev, EFSA günlük alım ve kaynak).
- `tools/veri/urun-kapsam.md`: raf kapsamı ve bulunamayanlar. Atıf: `docs/LISANSLAR.md`.
- Yeniden üretim: `python tools/urun-indir.py && python tools/urun-market.py --katalog <katalog-barkodlar.json> --parti peynir,sarkuteri,kahvaltilik,tahil,ekmek,kurugida,sosyag,dondurulmus,yumurta && python tools/urun-bilgi.py` (önbellek `urun-kaynak/`, depo dışı).

## Yetişmeyen ya da bekleyen işler
- Market/marka görseli turu: kullanıcının bu oturumda doğrudan onayını bekliyor (telifli görseller herkese açık depoya girer). Onay gelirse: kaynak sırası OFF → Migros → diğerleri, beyaz zemin saydamlaştırma, `gorselKaynak` ve `tools/veri/gorsel-kaynaklari.md`.
- Boldy ve File: herkese açık ürün kataloğu yok (yalnız hesaplı uygulama; File robots.txt yapay zekâ toplamasını yasaklıyor). Kullanıcı liste ya da ekran görüntüsü verirse eşleştirilir.
- Yetişmeyen raf partileri: aşağıdaki "Parti durumu"nda commit'i olmayanlar. Sıradaki adım: `--parti` listesine ekleyip aynı komut.

## Bilinen sorunlar
- Görsel yolu her zaman `img/urun/<barkod>.webp` değil: off-benzer görsellerde ve barkodsuz kayıtlarda dosya adı görselin alındığı OFF barkodu; yolu `gorsel` alanından okuyun.
- Market etiketi değerleri bilgi amaçlı; kahve/çay tablolarının bir kısmı kuru ürün, bir kısmı hazırlanmış içecek değeri.
- Testler: `node --test` 5 hata. 2'si (kutlama, P0-3 sira4/mebra-117) taban commit 1cf80fe1'de de düşüyor (bu daldan bağımsız). 3 tarayıcı testi (D2, E1, P0-3 tarayıcı) indirme yükü altında 90 sn zaman aşımı; bu dal uygulama koduna dokunmadı.

## Parti durumu
- süt ürünleri (yoğurt, quark, puding, labne): 3933 ürün, 1653 görselli, raf 4196 kapsam %81.1; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 58, meyveli-icecek 274, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- peynir: 4158 ürün, 1699 görselli, raf 4495 kapsam %81.4; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- sarkuteri: 4345 ürün, 1759 görselli, raf 4721 kapsam %81.9; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 62, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 34, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 9, sarkuteri 187, sekerleme 174, sut-urunu 15, temel-gida 30, yogurt 97
- kahvaltilik: 4774 ürün, 1807 görselli, raf 5380 kapsam %81.5; bar 186, biskuvi 275, bitki-cayi 79, cay 53, cikolata 397, cips 244, diger-atistirmalik 20, diger-icecek 25, dondurma 192, ekmek-tahil 48, enerji-icecegi 25, gazli-icecek 227, gofret 144, hazir-kahve 107, hazir-yemek 263, kahvaltilik 414, kahve 64, kefir-ayran 69, kek 129, konserve 203, kraker 77, kuru-meyve 71, kuruyemis 150, labne-lor 57, meyveli-icecek 274, peynir 226, protein 51, puding 103, quark 13, sakiz 13, salca-tursu 7, sarkuteri 187, sekerleme 169, sut-urunu 15, tahil 70, temel-gida 30, yogurt 97
