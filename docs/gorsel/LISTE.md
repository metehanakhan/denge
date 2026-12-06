# Görsel tarif listesi (G1)

`tools/gorsel-liste.mjs` üretir; elle düzenleme. Kural: `docs/besin/KOC_PAKETI.md` §5.5. Fotoğraf kaynakları: `KAYNAKLAR.md`; bulunamayanlar: `EKSIK.md`.

- **tarifli:** fotoğraf + malzemeler + hazırlanış + ±%10 hassasiyet testi (tarifin 100 g değeri kaydın 100 g değerine).
- **fotoğraflı:** tek malzeme ya da hazır ürün; yalnız fotoğraf (malzeme seti, G5). Tarif yok.
- **hafif tarif:** kaydın hafif hâli; ayrıntı sayfasında "Hafif hâli: −N kcal" kutusu bu tarife bağlanır. `*` KOÇ PAKETİ 1 tarifi (A'nın Sıra 5 dalı; G3 o dal birleşince bağlanır).
- **durum:** ✓ fotoğraf ve tarif hazır (pilot), `—` bekliyor.

Toplam 373 kayıt: 140 tarifli, 233 fotoğraflı. Hafif tarif: 64 mevcut (bu dalda) + 19 yeni (KOÇ PAKETİ 1). Pilot: 10 yemek.

## Pilot (G2)

Ev Yemekleri 5, Çorba 2, Tatlı 2, Fast Food 1 (§5.5).

| id | Ad | Kategori | Hafif tarif |
|---|---|---|---|
| `zeytinyagli-taze-fasulye` | Zeytinyağlı taze fasulye | Ev Yemekleri | `taze-fasulye` |
| `zeytinyagli-sarma` | Yaprak sarma (zeytinyağlı) | Ev Yemekleri | `zeytinyagli-sarma-hafif`* |
| `tavuk-sote` | Tavuk sote | Ev Yemekleri | `tavuk-sote` |
| `kisir` | Kısır | Ev Yemekleri | `kisir` |
| `mucver` | Mücver (kızartma) | Ev Yemekleri | `firin-mucver` |
| `mercimek-corbasi` | Mercimek çorbası | Çorbalar | `mercimek-corbasi` |
| `domates-corbasi` | Domates çorbası | Çorbalar | — |
| `lahmacun` | Lahmacun | Fast Food & Dışarıda | `lavas-lahmacun`* |
| `baklava` | Baklava (fıstıklı) | Tatlılar | — |
| `sutlac` | Sütlaç | Tatlılar | `firin-sutlac-az-sekerli`* |

## Kahvaltılık (40: 20 tarifli, 20 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `haslanmis-yumurta` | Haşlanmış yumurta | fotoğraflı | — | — |
| `yumurta-beyazi` | Yumurta beyazı (haşlanmış) | fotoğraflı | — | — |
| `sahanda-yumurta` | Sahanda yumurta (yağda) | tarifli | — | — |
| `omlet-sade` | Omlet (sade) | tarifli | `sebzeli-omlet` | — |
| `omlet-peynirli` | Peynirli omlet | tarifli | `sebzeli-omlet` | — |
| `menemen` | Menemen | tarifli | `menemen` | — |
| `sucuklu-yumurta` | Sucuklu yumurta | tarifli | — | — |
| `mihlama` | Mıhlama / kuymak | tarifli | — | — |
| `beyaz-peynir` | Beyaz peynir (tam yağlı) | fotoğraflı | — | — |
| `beyaz-peynir-light` | Beyaz peynir (az yağlı / light) | fotoğraflı | — | — |
| `kasar-peyniri` | Kaşar peyniri | fotoğraflı | — | — |
| `kasar-light` | Light kaşar | fotoğraflı | — | — |
| `lor-peyniri` | Lor peyniri | fotoğraflı | — | — |
| `lor-yagsiz` | Yağsız lor | fotoğraflı | — | — |
| `tulum-peyniri` | Tulum peyniri | fotoğraflı | — | — |
| `dil-peyniri` | Dil peyniri | fotoğraflı | — | — |
| `labne` | Labne | fotoğraflı | — | — |
| `siyah-zeytin` | Siyah zeytin | fotoğraflı | — | — |
| `yesil-zeytin` | Yeşil zeytin | fotoğraflı | — | — |
| `bal` | Bal | fotoğraflı | — | — |
| `recel` | Reçel | fotoğraflı | — | — |
| `pekmez` | Üzüm pekmezi | fotoğraflı | — | — |
| `tahin-pekmez` | Tahin pekmez (karışık) | fotoğraflı | — | — |
| `kaymak` | Kaymak | fotoğraflı | — | — |
| `findik-kremasi` | Fındık kreması (kakaolu) | fotoğraflı | — | — |
| `simit` | Simit | fotoğraflı | — | — |
| `pogaca-peynirli` | Poğaça (peynirli) | tarifli | — | — |
| `pogaca-sade` | Poğaça (sade / zeytinli) | tarifli | — | — |
| `acma` | Açma | tarifli | — | — |
| `su-boregi` | Su böreği | tarifli | — | — |
| `ispanakli-borek` | Ispanaklı börek (tepsi) | tarifli | `firin-borek-ispanak`* | — |
| `kiymali-borek` | Kıymalı börek | tarifli | — | — |
| `patatesli-borek` | Patatesli börek | tarifli | — | — |
| `sigara-boregi` | Sigara böreği (peynirli, kızartma) | tarifli | — | — |
| `gozleme-peynirli` | Gözleme (peynirli) | tarifli | `lavas-gozleme`* | — |
| `gozleme-patatesli` | Gözleme (patatesli) | tarifli | — | — |
| `gozleme-ispanakli` | Gözleme (ıspanaklı) | tarifli | `lavas-gozleme`* | — |
| `krep` | Krep (sade) | tarifli | — | — |
| `pisi` | Pişi | tarifli | — | — |
| `yulafli-kahvalti-kasesi` | Yulaflı kahvaltı kasesi (süt, meyve) | tarifli | `yulaf-lapasi` | — |

## Ekmek & Tahıl (27: 6 tarifli, 21 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `beyaz-ekmek` | Beyaz ekmek | fotoğraflı | — | — |
| `tam-bugday-ekmek` | Tam buğday ekmeği | fotoğraflı | — | — |
| `cavdar-ekmek` | Çavdar ekmeği | fotoğraflı | — | — |
| `kepekli-ekmek` | Kepekli ekmek | fotoğraflı | — | — |
| `yulaf-ekmek` | Yulaf ekmeği | fotoğraflı | — | — |
| `lavas` | Lavaş | fotoğraflı | — | — |
| `bazlama` | Bazlama | fotoğraflı | — | — |
| `pide-ekmegi` | Pide ekmeği (Ramazan pidesi) | fotoğraflı | — | — |
| `galeta` | Galeta | fotoğraflı | — | — |
| `pirinc-pilavi` | Pirinç pilavı (tereyağlı) | tarifli | — | — |
| `pirinc-haslanmis` | Pirinç (haşlanmış, yağsız) | fotoğraflı | — | — |
| `bulgur-pilavi` | Bulgur pilavı | tarifli | `bulgur-pilavi` | — |
| `makarna-sade` | Makarna (haşlanmış, sade) | fotoğraflı | — | — |
| `makarna-salcali` | Makarna (salçalı, yağlı) | tarifli | — | — |
| `makarna-tam-bugday` | Tam buğday makarna (haşlanmış) | fotoğraflı | — | — |
| `eriste` | Erişte (haşlanmış, tereyağlı) | tarifli | — | — |
| `manti` | Mantı (yoğurt ve soslu) | tarifli | `ev-mantisi-hafif`* | — |
| `kuskus` | Kuskus (haşlanmış) | fotoğraflı | — | — |
| `kinoa` | Kinoa (haşlanmış) | fotoğraflı | — | — |
| `yulaf-ezmesi` | Yulaf ezmesi (kuru) | fotoğraflı | — | — |
| `yulaf-lapasi` | Yulaf lapası (sütle, şekersiz) | tarifli | `yulaf-lapasi` | — |
| `misir-gevregi` | Mısır gevreği | fotoğraflı | — | — |
| `granola` | Granola | fotoğraflı | — | — |
| `pirinc-cig` | Pirinç (çiğ) | fotoğraflı | — | — |
| `bulgur-cig` | Bulgur (çiğ, pilavlık) | fotoğraflı | — | — |
| `makarna-cig` | Makarna (çiğ, kuru) | fotoğraflı | — | — |
| `tam-bugday-unu` | Tam buğday unu | fotoğraflı | — | — |

## Et, Tavuk & Balık (46: 6 tarifli, 40 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `izgara-kofte` | Izgara köfte | tarifli | `firin-kofte` | — |
| `tavuk-kofte` | Tavuk köfte (ızgara) | tarifli | — | — |
| `tavuk-gogsu-izgara` | Tavuk göğsü (ızgara) | fotoğraflı | — | — |
| `tavuk-gogsu-haslama` | Tavuk göğsü (haşlama) | fotoğraflı | — | — |
| `tavuk-but-izgara` | Tavuk but (derisiz, ızgara) | fotoğraflı | — | — |
| `tavuk-but-derili` | Tavuk but (derili, fırın) | fotoğraflı | — | — |
| `tavuk-kanat` | Tavuk kanat (ızgara) | fotoğraflı | — | — |
| `tavuk-sis` | Tavuk şiş | tarifli | `tavuk-sis` | — |
| `tavuk-pirzola` | Tavuk pirzola (ızgara) | fotoğraflı | — | — |
| `hindi-gogsu` | Hindi göğsü (ızgara/haşlama) | fotoğraflı | — | — |
| `kuzu-pirzola` | Kuzu pirzola (ızgara) | fotoğraflı | — | — |
| `kuzu-tandir` | Kuzu tandır | fotoğraflı | — | — |
| `kuzu-sis` | Kuzu şiş kebap | fotoğraflı | — | — |
| `adana-kebap` | Adana kebap | fotoğraflı | — | — |
| `dana-kiyma` | Dana kıyma (pişmiş, orta yağlı) | fotoğraflı | — | — |
| `dana-kiyma-yagsiz` | Dana kıyma (pişmiş, yağsız) | fotoğraflı | — | — |
| `dana-biftek` | Dana bonfile / biftek (ızgara) | fotoğraflı | — | — |
| `dana-kusbasi` | Dana kuşbaşı (sote/haşlama) | fotoğraflı | — | — |
| `haslama-et` | Haşlama et (sebzeli) | tarifli | — | — |
| `doner-et` | Et döner (porsiyon eti) | fotoğraflı | — | — |
| `doner-tavuk` | Tavuk döner (porsiyon eti) | fotoğraflı | — | — |
| `kuzu-ciger` | Ciğer (ızgara/tava) | fotoğraflı | — | — |
| `kavurma` | Kavurma | tarifli | — | — |
| `sucuk` | Sucuk | fotoğraflı | — | — |
| `pastirma` | Pastırma | fotoğraflı | — | — |
| `hindi-fume` | Hindi füme | fotoğraflı | — | — |
| `salam` | Salam (dana) | fotoğraflı | — | — |
| `sosis` | Sosis (tavuk/dana) | fotoğraflı | — | — |
| `hamsi-tava` | Hamsi tava | tarifli | — | — |
| `hamsi-izgara` | Hamsi (ızgara/buğulama) | fotoğraflı | — | — |
| `levrek-izgara` | Levrek (ızgara) | fotoğraflı | — | — |
| `cipura-izgara` | Çipura (ızgara) | fotoğraflı | — | — |
| `somon-izgara` | Somon (ızgara/fırın) | fotoğraflı | — | — |
| `somon-fume` | Somon füme | fotoğraflı | — | — |
| `alabalik-izgara` | Alabalık (ızgara) | fotoğraflı | — | — |
| `palamut-izgara` | Palamut (ızgara) | fotoğraflı | — | — |
| `uskumru-izgara` | Uskumru (ızgara) | fotoğraflı | — | — |
| `sardalya-izgara` | Sardalya (ızgara) | fotoğraflı | — | — |
| `ton-baligi-zeytinyagli` | Ton balığı konserve (yağı süzülmüş) | fotoğraflı | — | — |
| `ton-baligi-suda` | Ton balığı konserve (suda, süzülmüş) | fotoğraflı | — | — |
| `karides` | Karides (haşlama/ızgara) | fotoğraflı | — | — |
| `kalamar-tava` | Kalamar tava | fotoğraflı | — | — |
| `dana-kiyma-cig` | Dana kıyma (çiğ, orta yağlı) | fotoğraflı | — | — |
| `dana-kusbasi-cig` | Dana kuşbaşı (çiğ) | fotoğraflı | — | — |
| `tavuk-gogsu-cig` | Tavuk göğsü (çiğ, derisiz) | fotoğraflı | — | — |
| `tavuk-but-cig` | Tavuk but (çiğ, derisiz) | fotoğraflı | — | — |

## Baklagil (17: 9 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `kuru-fasulye` | Kuru fasulye yemeği (etsiz) | tarifli | `kuru-fasulye` | — |
| `kuru-fasulye-etli` | Etli kuru fasulye | tarifli | — | — |
| `nohut-yemegi` | Nohut yemeği (etsiz) | tarifli | `nohut-yemegi` | — |
| `yesil-mercimek-yemegi` | Yeşil mercimek yemeği | tarifli | `yesil-mercimek` | — |
| `barbunya` | Barbunya (zeytinyağlı) | tarifli | `barbunya-pilaki` | — |
| `nohut-haslanmis` | Nohut (haşlanmış) | fotoğraflı | — | — |
| `kuru-fasulye-haslanmis` | Kuru fasulye (haşlanmış) | fotoğraflı | — | — |
| `mercimek-haslanmis` | Yeşil mercimek (haşlanmış) | fotoğraflı | — | — |
| `humus` | Humus | tarifli | — | — |
| `fava` | Fava | tarifli | — | — |
| `piyaz` | Piyaz | tarifli | — | — |
| `borulce-salatasi` | Börülce salatası (zeytinyağlı) | tarifli | — | — |
| `kuru-fasulye-cig` | Kuru fasulye (çiğ, kuru) | fotoğraflı | — | — |
| `nohut-cig` | Nohut (çiğ, kuru) | fotoğraflı | — | — |
| `kirmizi-mercimek-cig` | Kırmızı mercimek (çiğ, kuru) | fotoğraflı | — | — |
| `yesil-mercimek-cig` | Yeşil mercimek (çiğ, kuru) | fotoğraflı | — | — |
| `barbunya-cig` | Barbunya (çiğ, kuru) | fotoğraflı | — | — |

## Ev Yemekleri (34: 34 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagli-taze-fasulye` | Zeytinyağlı taze fasulye | tarifli | `taze-fasulye` | ✓ |
| `etli-taze-fasulye` | Etli taze fasulye | tarifli | `taze-fasulye` | — |
| `karniyarik` | Karnıyarık | tarifli | `firin-karniyarik` | — |
| `imam-bayildi` | İmam bayıldı | tarifli | `imam-bayildi-firin`* | — |
| `turlu` | Türlü (etli) | tarifli | `etli-turlu` | — |
| `zeytinyagli-sarma` | Yaprak sarma (zeytinyağlı) | tarifli | `zeytinyagli-sarma-hafif`* | ✓ |
| `etli-sarma` | Etli yaprak sarma | tarifli | — | — |
| `biber-dolma` | Biber dolma (etli) | tarifli | `biber-dolma-etli`* | — |
| `musakka` | Musakka (patlıcan) | tarifli | `musakka-firin`* | — |
| `tavuk-sote` | Tavuk sote | tarifli | `tavuk-sote` | ✓ |
| `firin-tavuk-sebzeli` | Fırında tavuk göğsü (sebzeli, az yağlı) | tarifli | `firin-tavuk` | — |
| `firin-tavuk-patates` | Fırında tavuk patates | tarifli | `firin-tavuk` | — |
| `etli-nohut` | Etli nohut | tarifli | — | — |
| `kisir` | Kısır | tarifli | `kisir` | ✓ |
| `ispanak-kiymali` | Ispanak yemeği (kıymalı) | tarifli | `kiymali-ispanak` | — |
| `ispanak-zeytinyagli` | Ispanak yemeği (zeytinyağlı, pirinçli) | tarifli | — | — |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | tarifli | `zeytinyagli-pirasa` | — |
| `zeytinyagli-enginar` | Zeytinyağlı enginar | tarifli | — | — |
| `zeytinyagli-kabak` | Kabak yemeği (zeytinyağlı) | tarifli | — | — |
| `kiymali-bezelye` | Kıymalı bezelye | tarifli | — | — |
| `kiymali-patates` | Patates yemeği (kıymalı) | tarifli | — | — |
| `hunkar-begendi` | Hünkar beğendi | tarifli | `hunkar-hafif`* | — |
| `iskender` | İskender kebap | tarifli | — | — |
| `tas-kebabi` | Tas kebabı | tarifli | `tas-kebabi-hafif`* | — |
| `et-sote` | Et sote | tarifli | — | — |
| `sulu-kofte` | Sulu köfte (patatesli) | tarifli | — | — |
| `mucver` | Mücver (kızartma) | tarifli | `firin-mucver` | ✓ |
| `patlican-kizartmasi` | Patlıcan kızartması | tarifli | — | — |
| `icli-kofte` | İçli köfte (kızartma) | tarifli | — | — |
| `mercimek-koftesi` | Mercimek köftesi | tarifli | `mercimek-koftesi` | — |
| `firin-sebze` | Fırında sebze (zeytinyağlı) | tarifli | — | — |
| `lahana-sarmasi` | Lahana sarması (etli) | tarifli | `lahana-sarma-etli`* | — |
| `bamya-etli` | Etli bamya | tarifli | — | — |
| `tavuklu-pilav-ev` | Tavuklu pilav | tarifli | `tavuklu-bulgur` | — |

## Çorbalar (12: 12 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `mercimek-corbasi` | Mercimek çorbası | tarifli | `mercimek-corbasi` | ✓ |
| `ezogelin` | Ezogelin çorbası | tarifli | `ezogelin-hafif`* | — |
| `yayla-corbasi` | Yayla çorbası | tarifli | `yayla-corbasi` | — |
| `tarhana` | Tarhana çorbası | tarifli | — | — |
| `domates-corbasi` | Domates çorbası | tarifli | — | ✓ |
| `tavuk-suyu-corba` | Tavuk suyu çorbası (şehriyeli) | tarifli | — | — |
| `iskembe-corbasi` | İşkembe çorbası | tarifli | — | — |
| `sebze-corbasi` | Sebze çorbası | tarifli | `tavuklu-sebze-corbasi` | — |
| `dugun-corbasi` | Düğün çorbası | tarifli | — | — |
| `brokoli-corbasi` | Brokoli çorbası (sütlü) | tarifli | — | — |
| `mantar-corbasi` | Mantar çorbası (kremalı) | tarifli | — | — |
| `kelle-paca` | Kelle paça çorbası | tarifli | — | — |

## Sebze (36: 6 tarifli, 30 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `coban-salata` | Çoban salata (zeytinyağlı) | tarifli | `coban-salata` | — |
| `mevsim-salata` | Mevsim salata (zeytinyağlı) | tarifli | — | — |
| `mevsim-salata-sossuz` | Mevsim salata (sossuz) | fotoğraflı | — | — |
| `gavurdagi-salatasi` | Gavurdağı salatası | tarifli | — | — |
| `patlican-salatasi` | Patlıcan salatası (közlenmiş, zeytinyağlı) | tarifli | — | — |
| `roka` | Roka | fotoğraflı | — | — |
| `marul` | Marul / yeşillik | fotoğraflı | — | — |
| `domates` | Domates | fotoğraflı | — | — |
| `salatalik` | Salatalık | fotoğraflı | — | — |
| `yesil-biber` | Yeşil biber (sivri/çarliston) | fotoğraflı | — | — |
| `kirmizi-biber` | Kırmızı biber (kapya) | fotoğraflı | — | — |
| `brokoli` | Brokoli (haşlanmış) | fotoğraflı | — | — |
| `karnabahar` | Karnabahar (haşlanmış) | fotoğraflı | — | — |
| `kabak` | Kabak (çiğ/haşlanmış) | fotoğraflı | — | — |
| `patlican-kozlenmis` | Patlıcan (közlenmiş/haşlanmış) | fotoğraflı | — | — |
| `havuc` | Havuç | fotoğraflı | — | — |
| `ispanak-cig` | Ispanak (çiğ) | fotoğraflı | — | — |
| `sogan` | Soğan | fotoğraflı | — | — |
| `mantar` | Mantar (çiğ/haşlanmış) | fotoğraflı | — | — |
| `taze-fasulye-haslanmis` | Taze fasulye (haşlanmış) | fotoğraflı | — | — |
| `bezelye` | Bezelye (haşlanmış) | fotoğraflı | — | — |
| `misir-haslanmis` | Mısır (haşlanmış koçan) | fotoğraflı | — | — |
| `patates-haslanmis` | Patates (haşlanmış) | fotoğraflı | — | — |
| `firin-patates` | Fırın patates (az yağlı) | tarifli | — | — |
| `izgara-sebze` | Izgara/közlenmiş sebze (zeytinyağlı) | tarifli | — | — |
| `pancar` | Pancar (haşlanmış) | fotoğraflı | — | — |
| `tursu` | Turşu (karışık) | fotoğraflı | — | — |
| `avokado` | Avokado | fotoğraflı | — | — |
| `semizotu` | Semizotu (çiğ) | fotoğraflı | — | — |
| `maydanoz` | Maydanoz | fotoğraflı | — | — |
| `dereotu` | Dereotu | fotoğraflı | — | — |
| `sarimsak` | Sarımsak | fotoğraflı | — | — |
| `patates-cig` | Patates (çiğ) | fotoğraflı | — | — |
| `pirasa-cig` | Pırasa (çiğ) | fotoğraflı | — | — |
| `patlican-cig` | Patlıcan (çiğ) | fotoğraflı | — | — |
| `taze-fasulye-cig` | Taze fasulye (çiğ) | fotoğraflı | — | — |

## Meyve (23: 0 tarifli, 23 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `elma` | Elma | fotoğraflı | — | — |
| `muz` | Muz | fotoğraflı | — | — |
| `portakal` | Portakal | fotoğraflı | — | — |
| `mandalina` | Mandalina | fotoğraflı | — | — |
| `greyfurt` | Greyfurt | fotoğraflı | — | — |
| `karpuz` | Karpuz | fotoğraflı | — | — |
| `kavun` | Kavun | fotoğraflı | — | — |
| `uzum` | Üzüm | fotoğraflı | — | — |
| `cilek` | Çilek | fotoğraflı | — | — |
| `kiraz` | Kiraz | fotoğraflı | — | — |
| `visne` | Vişne | fotoğraflı | — | — |
| `seftali` | Şeftali | fotoğraflı | — | — |
| `armut` | Armut | fotoğraflı | — | — |
| `ayva` | Ayva | fotoğraflı | — | — |
| `incir` | İncir (taze) | fotoğraflı | — | — |
| `kayisi` | Kayısı (taze) | fotoğraflı | — | — |
| `erik` | Erik | fotoğraflı | — | — |
| `kivi` | Kivi | fotoğraflı | — | — |
| `nar` | Nar | fotoğraflı | — | — |
| `kuru-kayisi` | Kuru kayısı | fotoğraflı | — | — |
| `hurma` | Hurma | fotoğraflı | — | — |
| `kuru-uzum` | Kuru üzüm | fotoğraflı | — | — |
| `kuru-incir` | Kuru incir | fotoğraflı | — | — |

## Süt Ürünleri (18: 2 tarifli, 16 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `sut-tam-yagli` | Süt (tam yağlı) | fotoğraflı | — | — |
| `sut-yarim-yagli` | Süt (yarım yağlı) | fotoğraflı | — | — |
| `sut-yagsiz` | Süt (yağsız / light) | fotoğraflı | — | — |
| `kakaolu-sut` | Kakaolu süt | fotoğraflı | — | — |
| `proteinli-sut` | Yüksek proteinli süt içeceği | fotoğraflı | — | — |
| `yogurt-tam-yagli` | Yoğurt (tam yağlı) | fotoğraflı | — | — |
| `yogurt-light` | Yoğurt (light / az yağlı) | fotoğraflı | — | — |
| `suzme-yogurt` | Süzme yoğurt (tam yağlı) | fotoğraflı | — | — |
| `suzme-yogurt-yagsiz` | Süzme yoğurt (yağsız / proteinli) | fotoğraflı | — | — |
| `ayran` | Ayran | fotoğraflı | — | — |
| `ayran-light` | Ayran (light) | fotoğraflı | — | — |
| `kefir` | Kefir (sade) | fotoğraflı | — | — |
| `cacik` | Cacık | tarifli | `cacik` | — |
| `haydari` | Haydari | tarifli | — | — |
| `krem-peynir` | Krem peynir | fotoğraflı | — | — |
| `krem-peynir-light` | Krem peynir (light) | fotoğraflı | — | — |
| `krema` | Krema (sıvı, %35) | fotoğraflı | — | — |
| `mozzarella` | Mozzarella / pizza peyniri | fotoğraflı | — | — |

## İçecekler (24: 0 tarifli, 24 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `cay-sekersiz` | Çay (şekersiz) | fotoğraflı | — | — |
| `cay-sekerli` | Çay (1 küp şekerli) | fotoğraflı | — | — |
| `turk-kahvesi-sade` | Türk kahvesi (sade) | fotoğraflı | — | — |
| `turk-kahvesi-sekerli` | Türk kahvesi (orta şekerli) | fotoğraflı | — | — |
| `filtre-kahve` | Filtre kahve / americano (sade) | fotoğraflı | — | — |
| `latte` | Latte (tam yağlı süt) | fotoğraflı | — | — |
| `latte-yagsiz` | Latte (yağsız süt) | fotoğraflı | — | — |
| `kola` | Kola | fotoğraflı | — | — |
| `kola-zero` | Kola (zero / light) | fotoğraflı | — | — |
| `gazoz` | Gazoz / portakallı gazlı içecek | fotoğraflı | — | — |
| `meyve-suyu` | Meyve suyu (nektar) | fotoğraflı | — | — |
| `portakal-suyu` | Portakal suyu (taze sıkılmış) | fotoğraflı | — | — |
| `soda` | Soda / maden suyu (sade) | fotoğraflı | — | — |
| `meyveli-soda` | Meyveli soda | fotoğraflı | — | — |
| `salgam` | Şalgam suyu | fotoğraflı | — | — |
| `limonata` | Limonata (şekerli) | fotoğraflı | — | — |
| `buzlu-cay` | Soğuk çay (hazır, şekerli) | fotoğraflı | — | — |
| `enerji-icecegi` | Enerji içeceği | fotoğraflı | — | — |
| `salep` | Salep (sütlü, şekerli) | fotoğraflı | — | — |
| `boza` | Boza | fotoğraflı | — | — |
| `bira` | Bira | fotoğraflı | — | — |
| `raki` | Rakı | fotoğraflı | — | — |
| `sarap-kirmizi` | Şarap (kırmızı) | fotoğraflı | — | — |
| `sarap-beyaz` | Şarap (beyaz) | fotoğraflı | — | — |

## Fast Food & Dışarıda (30: 25 tarifli, 5 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `lahmacun` | Lahmacun | tarifli | `lavas-lahmacun`* | ✓ |
| `pide-kiymali` | Pide (kıymalı) | tarifli | — | — |
| `pide-kasarli` | Pide (kaşarlı) | tarifli | — | — |
| `pide-kusbasili` | Pide (kuşbaşılı) | tarifli | — | — |
| `durum-doner-et` | Dürüm döner (et) | fotoğraflı (döner şişi evde yapılmaz) | — | — |
| `durum-doner-tavuk` | Dürüm döner (tavuk) | tarifli | `ev-tavuk-durum`* | — |
| `yarim-ekmek-doner` | Yarım ekmek döner | fotoğraflı (döner şişi evde yapılmaz) | — | — |
| `pilav-ustu-doner` | Pilav üstü döner | fotoğraflı (döner şişi evde yapılmaz) | — | — |
| `nohutlu-tavuklu-pilav` | Nohutlu tavuklu pilav (sokak) | tarifli | — | — |
| `hamburger` | Hamburger | tarifli | — | — |
| `cheeseburger` | Cheeseburger | tarifli | — | — |
| `tavuk-burger` | Tavuk burger | tarifli | — | — |
| `islak-hamburger` | Islak hamburger | tarifli | — | — |
| `pizza-karisik` | Pizza (karışık) | tarifli | — | — |
| `pizza-margarita` | Pizza (margarita) | tarifli | — | — |
| `tost-kasarli` | Kaşarlı tost | tarifli | `peynirli-tost` | — |
| `tost-karisik` | Karışık tost | tarifli | — | — |
| `kumpir` | Kumpir (karışık) | tarifli | — | — |
| `patates-kizartmasi` | Patates kızartması | tarifli | — | — |
| `tavuk-nugget` | Tavuk nugget | tarifli | — | — |
| `sosisli-sandvic` | Sosisli sandviç | tarifli | — | — |
| `cig-kofte` | Çiğ köfte (etsiz) | tarifli | `cig-kofte-ev`* | — |
| `cig-kofte-durum` | Çiğ köfte dürüm | tarifli | `cig-kofte-ev`* | — |
| `midye-dolma` | Midye dolma | fotoğraflı (sokak ürünü) | — | — |
| `kokorec` | Kokoreç (yarım ekmek) | fotoğraflı (sokak ürünü) | — | — |
| `balik-ekmek` | Balık ekmek | tarifli | — | — |
| `tantuni` | Tantuni (dürüm) | tarifli | — | — |
| `kofte-ekmek` | Köfte ekmek | tarifli | — | — |
| `simit-tost` | Kaşarlı simit tost | tarifli | — | — |
| `durum-tavuk-sis` | Tavuk şiş dürüm | tarifli | `ev-tavuk-durum`* | — |

## Tatlılar (27: 19 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `baklava` | Baklava (fıstıklı) | tarifli | — | ✓ |
| `kunefe` | Künefe | tarifli | — | — |
| `kadayif` | Tel kadayıf (cevizli) | tarifli | — | — |
| `sekerpare` | Şekerpare | tarifli | — | — |
| `tulumba` | Tulumba tatlısı | tarifli | — | — |
| `revani` | Revani | tarifli | — | — |
| `sutlac` | Sütlaç | tarifli | `firin-sutlac-az-sekerli`* | ✓ |
| `kazandibi` | Kazandibi | tarifli | — | — |
| `muhallebi` | Muhallebi | tarifli | — | — |
| `puding` | Puding (çikolatalı) | tarifli | — | — |
| `proteinli-puding` | Proteinli puding (ambalaj) | fotoğraflı | — | — |
| `guellac` | Güllaç | tarifli | — | — |
| `asure` | Aşure | tarifli | — | — |
| `irmik-helvasi` | İrmik helvası | tarifli | — | — |
| `tahin-helvasi` | Tahin helvası | fotoğraflı | — | — |
| `lokum` | Lokum (sade) | fotoğraflı | — | — |
| `lokum-fistikli` | Lokum (fıstıklı) | fotoğraflı | — | — |
| `dondurma` | Dondurma (sütlü/kaymaklı) | fotoğraflı | — | — |
| `dondurma-meyveli` | Dondurma (meyveli sorbe) | fotoğraflı | — | — |
| `cikolata-sutlu` | Çikolata (sütlü) | fotoğraflı | — | — |
| `cikolata-bitter` | Çikolata (bitter %70) | fotoğraflı | — | — |
| `kek` | Kek (sade) | tarifli | — | — |
| `kurabiye` | Kurabiye | tarifli | — | — |
| `profiterol` | Profiterol | tarifli | — | — |
| `trilece` | Trileçe | tarifli | — | — |
| `cheesecake` | Cheesecake | tarifli | — | — |
| `waffle` | Waffle (çikolatalı, meyveli) | tarifli | — | — |

## Kuruyemiş & Atıştırmalık (21: 0 tarifli, 21 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `findik` | Fındık | fotoğraflı | — | — |
| `ceviz` | Ceviz içi | fotoğraflı | — | — |
| `badem` | Badem | fotoğraflı | — | — |
| `antep-fistigi` | Antep fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | — |
| `yer-fistigi` | Yer fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | — |
| `kaju` | Kaju | fotoğraflı | — | — |
| `karisik-kuruyemis` | Karışık kuruyemiş | fotoğraflı | — | — |
| `leblebi` | Leblebi (çifte kavrulmuş, tuzsuz) | fotoğraflı | — | — |
| `leblebi-tuzlu` | Leblebi (tuzlu kavrulmuş) | fotoğraflı | — | — |
| `ay-cekirdegi` | Ay çekirdeği (tuzlu, içi) | fotoğraflı | — | — |
| `kabak-cekirdegi` | Kabak çekirdeği (içi) | fotoğraflı | — | — |
| `cips` | Patates cipsi | fotoğraflı | — | — |
| `kraker` | Kraker (tuzlu) | fotoğraflı | — | — |
| `biskuvi` | Bisküvi (sade/petibör) | fotoğraflı | — | — |
| `gofret` | Gofret (çikolatalı) | fotoğraflı | — | — |
| `cikolatali-bar` | Çikolatalı bar (karamelli, fıstıklı) | fotoğraflı | — | — |
| `protein-bar` | Protein bar | fotoğraflı | — | — |
| `whey-protein` | Whey protein tozu | fotoğraflı | — | — |
| `pirinc-patlagi` | Pirinç patlağı | fotoğraflı | — | — |
| `patlamis-misir` | Patlamış mısır (yağlı, tuzlu) | fotoğraflı | — | — |
| `patlamis-misir-sade` | Patlamış mısır (yağsız, sade) | fotoğraflı | — | — |

## Yağ, Sos & Ek (18: 1 tarifli, 17 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagi` | Zeytinyağı | fotoğraflı | — | — |
| `ayicek-yagi` | Ayçiçek yağı | fotoğraflı | — | — |
| `tereyagi` | Tereyağı | fotoğraflı | — | — |
| `margarin` | Margarin | fotoğraflı | — | — |
| `mayonez` | Mayonez | fotoğraflı | — | — |
| `mayonez-light` | Mayonez (light) | fotoğraflı | — | — |
| `ketcap` | Ketçap | fotoğraflı | — | — |
| `hardal` | Hardal | fotoğraflı | — | — |
| `soya-sosu` | Soya sosu | fotoğraflı | — | — |
| `seker` | Şeker (toz/küp) | fotoğraflı | — | — |
| `tahin` | Tahin | fotoğraflı | — | — |
| `fistik-ezmesi` | Fıstık ezmesi | fotoğraflı | — | — |
| `nar-eksisi` | Nar ekşisi | fotoğraflı | — | — |
| `domates-salcasi` | Domates salçası | fotoğraflı | — | — |
| `biber-salcasi` | Biber salçası | fotoğraflı | — | — |
| `acili-ezme` | Acılı ezme | tarifli | — | — |
| `limon-suyu` | Limon suyu | fotoğraflı | — | — |
| `tuz` | Tuz | fotoğraflı | — | — |

## Hafif tarifler (kapak fotoğrafı, G3/G4)

Tarif kendisi zaten tarifli; yalnız kapak fotoğrafı gerekir. Aynı yemeğin kaydıyla aynı fotoğraf kullanılabilir (ör. `kisir` tarifi ve `kisir` kaydı).

| Tarif id | Ad | Tür | Kayıt bağı | Durum |
|---|---|---|---|---|
| `menemen` | Menemen (1 tatlı kaşığı yağ) | kahvalti | `menemen` | — |
| `yulaf-lapasi` | Muzlu cevizli yulaf lapası | kahvalti | `yulaf-lapasi`, `yulafli-kahvalti-kasesi` | — |
| `sebzeli-omlet` | Ispanaklı mantarlı omlet | kahvalti | `omlet-sade`, `omlet-peynirli` | — |
| `lorlu-tabak` | Lorlu kahvaltı tabağı | kahvalti | — | — |
| `klasik-hafif` | Klasik kahvaltı (hafif) | kahvalti | — | — |
| `suzme-kase` | Çilekli süzme yoğurt kasesi | kahvalti | — | — |
| `ispanakli-yumurta` | Ispanaklı yumurta | kahvalti | — | — |
| `peynirli-tost` | Tam buğday peynirli tost | kahvalti | `tost-kasarli` | — |
| `firin-mucver` | Fırında mücver | kahvalti | `mucver` | — |
| `yumurtali-durum` | Yumurtalı lavaş dürüm | kahvalti | — | — |
| `mercimek-corbasi` | Mercimek çorbası (az yağlı) | ana | `mercimek-corbasi` | — |
| `firin-karniyarik` | Fırında karnıyarık | ana | `karniyarik` | — |
| `taze-fasulye` | Zeytinyağlı taze fasulye (2 yk yağ) | ana | `zeytinyagli-taze-fasulye`, `etli-taze-fasulye` | — |
| `tavuk-sote` | Mantarlı tavuk sote | ana | `tavuk-sote` | — |
| `mercimek-koftesi` | Mercimek köftesi | ana | `mercimek-koftesi` | — |
| `firin-kofte` | Fırında köfte ve sebze | ana | `izgara-kofte` | — |
| `tavuklu-bulgur` | Tavuklu bulgur pilavı | ana | `tavuklu-pilav-ev` | — |
| `ton-salata` | Ton balıklı nohutlu salata | ana | — | — |
| `firin-tavuk` | Fırında tavuk ve sebze | ana | `firin-tavuk-sebzeli`, `firin-tavuk-patates` | — |
| `nohut-yemegi` | Nohut yemeği (etsiz) | ana | `nohut-yemegi` | — |
| `kuru-fasulye` | Kuru fasulye (az yağlı) | ana | `kuru-fasulye` | — |
| `yesil-mercimek` | Bulgurlu yeşil mercimek | ana | `yesil-mercimek-yemegi` | — |
| `tavuk-salata` | Izgara tavuklu salata | ana | — | — |
| `firin-somon` | Fırında somon ve brokoli | ana | — | — |
| `levrek-bugulama` | Levrek buğulama | ana | — | — |
| `kiymali-ispanak` | Kıymalı ıspanak (az yağlı) | ana | `ispanak-kiymali` | — |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | ana | `zeytinyagli-pirasa` | — |
| `karnabahar-nohut` | Fırında karnabahar ve nohut | ana | — | — |
| `tavuk-sis` | Yoğurtlu tavuk şiş (fırın) | ana | `tavuk-sis` | — |
| `etli-turlu` | Etli türlü (hafif) | ana | `turlu` | — |
| `tavuklu-sebze-corbasi` | Tavuklu sebze çorbası | ana | `sebze-corbasi` | — |
| `ton-makarna` | Ton balıklı makarna salatası | ana | — | — |
| `yayla-corbasi` | Yayla çorbası (light) | ana | `yayla-corbasi` | — |
| `barbunya-pilaki` | Barbunya pilaki | ana | `barbunya` | — |
| `elmali-yogurt` | Tarçınlı elmalı yoğurt | ara | — | — |
| `leblebi-mandalina` | Leblebi ve mandalina | ara | — | — |
| `humus-havuc` | Humus ve havuç çubukları | ara | — | — |
| `kefir-badem` | Kefir ve badem | ara | — | — |
| `cilekli-kefir` | Çilekli kefir smoothie | ara | — | — |
| `peynirli-ekmek` | Peynirli domatesli ekmek | ara | — | — |
| `yumurta-salatalik` | Haşlanmış yumurta ve salatalık | ara | — | — |
| `suzme-cevizli` | Ballı cevizli süzme yoğurt | ara | — | — |
| `yan-ekmek` | Tam buğday ekmeği (1 dilim) | yan | — | — |
| `bulgur-pilavi` | Bulgur pilavı (az yağlı) | yan | `bulgur-pilavi` | — |
| `coban-salata` | Çoban salata (1 tatlı kaşığı yağ) | yan | `coban-salata` | — |
| `cacik` | Cacık | yan | `cacik` | — |
| `yogurt-kase` | Yoğurt (1 kase, light) | yan | — | — |
| `yesil-salata` | Limonlu yeşil salata | yan | — | — |
| `semizotu` | Yoğurtlu semizotu | yan | — | — |
| `kisir` | Kısır | yan | `kisir` | — |
| `yan-elma` | Elma (1 adet) | yan | — | — |
| `yan-mandalina` | Mandalina (1 adet) | yan | — | — |
| `yan-sogus` | Domates ve salatalık | yan | — | — |
| `yan-zeytin` | Yeşil zeytin (5 adet) | yan | — | — |
| `yan-yumurta` | Haşlanmış yumurta (1 adet) | yan | — | — |
| `yan-peynir` | Beyaz peynir (light, 1 dilim) | yan | — | — |
| `yan-ayran` | Ayran (1 bardak) | yan | — | — |
| `yan-pirinc` | Sade pirinç (az tuzlu haşlama) | yan | — | — |
| `yan-patates` | Haşlanmış patates (1 adet) | yan | — | — |
| `yan-muz` | Muz (1 adet) | yan | — | — |
| `yan-sut` | Süt (1 bardak, yarım yağlı) | yan | — | — |
| `yan-ceviz` | Ceviz (3 adet) | yan | — | — |
| `yan-kayisi` | Kuru kayısı (4 adet) | yan | — | — |
| `yan-badem` | Badem (10 adet) | yan | — | — |
| `firin-borek-ispanak`* | Fırında ıspanaklı lorlu börek | yeni | `ispanakli-borek` | — |
| `lavas-gozleme`* | Tavada lavaş gözleme | yeni | `gozleme-ispanakli`, `gozleme-peynirli` | — |
| `cilbir-hafif`* | Çılbır (hafif) | yeni | — | — |
| `lavas-lahmacun`* | Lavaş lahmacun (ev usulü) | yeni | `lahmacun` | — |
| `ev-mantisi-hafif`* | Ev mantısı (tam buğday, hafif sos) | yeni | `manti` | — |
| `zeytinyagli-sarma-hafif`* | Zeytinyağlı yaprak sarma (2 yk yağ) | yeni | `zeytinyagli-sarma` | — |
| `biber-dolma-etli`* | Etli biber dolması (az pirinçli) | yeni | `biber-dolma` | — |
| `lahana-sarma-etli`* | Etli lahana sarması | yeni | `lahana-sarmasi` | — |
| `imam-bayildi-firin`* | Fırında imam bayıldı (kızartmasız) | yeni | `imam-bayildi` | — |
| `ezogelin-hafif`* | Ezogelin çorbası | yeni | `ezogelin` | — |
| `ev-tavuk-durum`* | Ev usulü tavuk dürüm | yeni | `durum-doner-tavuk`, `durum-tavuk-sis` | — |
| `hunkar-hafif`* | Hünkâr beğendi (hafif beğendi) | yeni | `hunkar-begendi` | — |
| `izmir-kofte-firin`* | Fırında İzmir köfte | yeni | — | — |
| `tas-kebabi-hafif`* | Tas kebabı (patatesli) | yeni | `tas-kebabi` | — |
| `musakka-firin`* | Fırında musakka (kızartmasız) | yeni | `musakka` | — |
| `cig-kofte-ev`* | Ev yapımı etsiz çiğ köfte | yeni | `cig-kofte`, `cig-kofte-durum` | — |
| `firin-sutlac-az-sekerli`* | Fırın sütlaç (az şekerli) | yeni | `sutlac` | — |
| `kabak-tatlisi-az-sekerli`* | Kabak tatlısı (az şekerli, cevizli) | yeni | — | — |
| `firin-elma`* | Fırında tarçınlı elma | yeni | — | — |
