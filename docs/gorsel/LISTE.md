# Görsel tarif listesi (G1)

`tools/gorsel-liste.mjs` üretir; elle düzenleme. Kural: `docs/besin/KOC_PAKETI.md` §5.5. Fotoğraf kaynakları: `KAYNAKLAR.md`; bulunamayanlar: `EKSIK.md`.

- **tarifli:** fotoğraf + malzemeler + hazırlanış + ±%10 hassasiyet testi (tarifin 100 g değeri kaydın 100 g değerine).
- **fotoğraflı:** tek malzeme ya da hazır ürün; yalnız fotoğraf (malzeme seti, G5). Tarif yok.
- **hafif tarif:** kaydın hafif hâli; ayrıntı sayfasında "Hafif hâli: −N kcal" kutusu bu tarife bağlanır. `*` KOÇ PAKETİ 1 tarifi (A'nın Sıra 5 dalı; G3 o dal birleşince bağlanır).
- **durum:** tarif ✓ (uygulamada, ±%10 testli), foto ✓ (lisanslı, tek tip set) ya da foto bekliyor (tabak çizimi; `EKSIK.md`).

Toplam 391 kayıt: 152 tarifli (152 tarifi yazılı), 239 fotoğraflı. Hafif tarif: 83 (19'u KOÇ PAKETİ 1).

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
| `haslanmis-yumurta` | Haşlanmış yumurta | fotoğraflı | — | foto bekliyor |
| `yumurta-beyazi` | Yumurta beyazı (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `sahanda-yumurta` | Sahanda yumurta (yağda) | tarifli | — | tarif ✓, foto ✓ |
| `omlet-sade` | Omlet (sade) | tarifli | `sebzeli-omlet` | tarif ✓, foto bekliyor |
| `omlet-peynirli` | Peynirli omlet | tarifli | `sebzeli-omlet` | tarif ✓, foto bekliyor |
| `menemen` | Menemen | tarifli | `menemen` | tarif ✓, foto ✓ |
| `sucuklu-yumurta` | Sucuklu yumurta | tarifli | — | tarif ✓, foto ✓ |
| `mihlama` | Mıhlama / kuymak | tarifli | — | tarif ✓, foto bekliyor |
| `beyaz-peynir` | Beyaz peynir (tam yağlı) | fotoğraflı | — | foto bekliyor |
| `beyaz-peynir-light` | Beyaz peynir (az yağlı / light) | fotoğraflı | — | foto bekliyor |
| `kasar-peyniri` | Kaşar peyniri | fotoğraflı | — | foto bekliyor |
| `kasar-light` | Light kaşar | fotoğraflı | — | foto bekliyor |
| `lor-peyniri` | Lor peyniri | fotoğraflı | — | foto bekliyor |
| `lor-yagsiz` | Yağsız lor | fotoğraflı | — | foto bekliyor |
| `tulum-peyniri` | Tulum peyniri | fotoğraflı | — | foto bekliyor |
| `dil-peyniri` | Dil peyniri | fotoğraflı | — | foto bekliyor |
| `labne` | Labne | fotoğraflı | — | foto bekliyor |
| `siyah-zeytin` | Siyah zeytin | fotoğraflı | — | foto bekliyor |
| `yesil-zeytin` | Yeşil zeytin | fotoğraflı | — | foto bekliyor |
| `bal` | Bal | fotoğraflı | — | foto bekliyor |
| `recel` | Reçel | fotoğraflı | — | foto bekliyor |
| `pekmez` | Üzüm pekmezi | fotoğraflı | — | foto bekliyor |
| `tahin-pekmez` | Tahin pekmez (karışık) | fotoğraflı | — | foto bekliyor |
| `kaymak` | Kaymak | fotoğraflı | — | foto bekliyor |
| `findik-kremasi` | Fındık kreması (kakaolu) | fotoğraflı | — | foto bekliyor |
| `simit` | Simit | fotoğraflı | — | foto bekliyor |
| `pogaca-peynirli` | Poğaça (peynirli) | tarifli | — | tarif ✓, foto bekliyor |
| `pogaca-sade` | Poğaça (sade / zeytinli) | tarifli | — | tarif ✓, foto bekliyor |
| `acma` | Açma | tarifli | — | tarif ✓, foto bekliyor |
| `su-boregi` | Su böreği | tarifli | — | tarif ✓, foto ✓ |
| `ispanakli-borek` | Ispanaklı börek (tepsi) | tarifli | `firin-borek-ispanak`* | tarif ✓, foto ✓ |
| `kiymali-borek` | Kıymalı börek | tarifli | — | tarif ✓, foto bekliyor |
| `patatesli-borek` | Patatesli börek | tarifli | — | tarif ✓, foto bekliyor |
| `sigara-boregi` | Sigara böreği (peynirli, kızartma) | tarifli | — | tarif ✓, foto bekliyor |
| `gozleme-peynirli` | Gözleme (peynirli) | tarifli | `lavas-gozleme`* | tarif ✓, foto bekliyor |
| `gozleme-patatesli` | Gözleme (patatesli) | tarifli | — | tarif ✓, foto bekliyor |
| `gozleme-ispanakli` | Gözleme (ıspanaklı) | tarifli | `lavas-gozleme`* | tarif ✓, foto bekliyor |
| `krep` | Krep (sade) | tarifli | — | tarif ✓, foto ✓ |
| `pisi` | Pişi | tarifli | — | tarif ✓, foto bekliyor |
| `yulafli-kahvalti-kasesi` | Yulaflı kahvaltı kasesi (süt, meyve) | tarifli | `yulaf-lapasi` | tarif ✓, foto ✓ |

## Ekmek & Tahıl (30: 6 tarifli, 24 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `beyaz-ekmek` | Beyaz ekmek | fotoğraflı | — | foto bekliyor |
| `tam-bugday-ekmek` | Tam buğday ekmeği | fotoğraflı | — | foto bekliyor |
| `cavdar-ekmek` | Çavdar ekmeği | fotoğraflı | — | foto bekliyor |
| `kepekli-ekmek` | Kepekli ekmek | fotoğraflı | — | foto bekliyor |
| `yulaf-ekmek` | Yulaf ekmeği | fotoğraflı | — | foto bekliyor |
| `lavas` | Lavaş | fotoğraflı | — | foto bekliyor |
| `bazlama` | Bazlama | fotoğraflı | — | foto bekliyor |
| `pide-ekmegi` | Pide ekmeği (Ramazan pidesi) | fotoğraflı | — | foto bekliyor |
| `galeta` | Galeta | fotoğraflı | — | foto bekliyor |
| `pirinc-pilavi` | Pirinç pilavı (tereyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `pirinc-haslanmis` | Pirinç (haşlanmış, yağsız) | fotoğraflı | — | foto bekliyor |
| `bulgur-pilavi` | Bulgur pilavı | tarifli | `bulgur-pilavi` | tarif ✓, foto bekliyor |
| `makarna-sade` | Makarna (haşlanmış, sade) | fotoğraflı | — | foto bekliyor |
| `makarna-salcali` | Makarna (salçalı, yağlı) | tarifli | — | tarif ✓, foto ✓ |
| `makarna-tam-bugday` | Tam buğday makarna (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `eriste` | Erişte (haşlanmış, tereyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `manti` | Mantı (yoğurt ve soslu) | tarifli | `ev-mantisi-hafif`* | tarif ✓, foto ✓ |
| `kuskus` | Kuskus (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `kinoa` | Kinoa (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `yulaf-ezmesi` | Yulaf ezmesi (kuru) | fotoğraflı | — | foto bekliyor |
| `yulaf-lapasi` | Yulaf lapası (sütle, şekersiz) | tarifli | `yulaf-lapasi` | tarif ✓, foto ✓ |
| `misir-gevregi` | Mısır gevreği | fotoğraflı | — | foto bekliyor |
| `granola` | Granola | fotoğraflı | — | foto bekliyor |
| `pirinc-cig` | Pirinç (çiğ) | fotoğraflı | — | foto bekliyor |
| `bulgur-cig` | Bulgur (çiğ, pilavlık) | fotoğraflı | — | foto bekliyor |
| `makarna-cig` | Makarna (çiğ, kuru) | fotoğraflı | — | foto bekliyor |
| `bugday-unu` | Buğday unu (beyaz) | fotoğraflı | — | foto bekliyor |
| `misir-nisastasi` | Mısır nişastası | fotoğraflı | — | foto bekliyor |
| `tam-bugday-unu` | Tam buğday unu | fotoğraflı | — | foto bekliyor |
| `yufka` | Yufka (taze) | fotoğraflı | — | foto bekliyor |

## Et, Tavuk & Balık (46: 6 tarifli, 40 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `izgara-kofte` | Izgara köfte | tarifli | `firin-kofte` | tarif ✓, foto bekliyor |
| `tavuk-kofte` | Tavuk köfte (ızgara) | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-gogsu-izgara` | Tavuk göğsü (ızgara) | fotoğraflı | — | foto bekliyor |
| `tavuk-gogsu-haslama` | Tavuk göğsü (haşlama) | fotoğraflı | — | foto bekliyor |
| `tavuk-but-izgara` | Tavuk but (derisiz, ızgara) | fotoğraflı | — | foto bekliyor |
| `tavuk-but-derili` | Tavuk but (derili, fırın) | fotoğraflı | — | foto bekliyor |
| `tavuk-kanat` | Tavuk kanat (ızgara) | fotoğraflı | — | foto bekliyor |
| `tavuk-sis` | Tavuk şiş | tarifli | `tavuk-sis` | tarif ✓, foto ✓ |
| `tavuk-pirzola` | Tavuk pirzola (ızgara) | fotoğraflı | — | foto bekliyor |
| `hindi-gogsu` | Hindi göğsü (ızgara/haşlama) | fotoğraflı | — | foto bekliyor |
| `kuzu-pirzola` | Kuzu pirzola (ızgara) | fotoğraflı | — | foto bekliyor |
| `kuzu-tandir` | Kuzu tandır | fotoğraflı | — | foto bekliyor |
| `kuzu-sis` | Kuzu şiş kebap | fotoğraflı | — | foto bekliyor |
| `adana-kebap` | Adana kebap | fotoğraflı | — | foto bekliyor |
| `dana-kiyma` | Dana kıyma (pişmiş, orta yağlı) | fotoğraflı | — | foto bekliyor |
| `dana-kiyma-yagsiz` | Dana kıyma (pişmiş, yağsız) | fotoğraflı | — | foto bekliyor |
| `dana-biftek` | Dana bonfile / biftek (ızgara) | fotoğraflı | — | foto bekliyor |
| `dana-kusbasi` | Dana kuşbaşı (sote/haşlama) | fotoğraflı | — | foto bekliyor |
| `haslama-et` | Haşlama et (sebzeli) | tarifli | — | tarif ✓, foto bekliyor |
| `doner-et` | Et döner (porsiyon eti) | fotoğraflı | — | foto bekliyor |
| `doner-tavuk` | Tavuk döner (porsiyon eti) | fotoğraflı | — | foto bekliyor |
| `kuzu-ciger` | Ciğer (ızgara/tava) | fotoğraflı | — | foto bekliyor |
| `kavurma` | Kavurma | tarifli | — | tarif ✓, foto bekliyor |
| `sucuk` | Sucuk | fotoğraflı | — | foto bekliyor |
| `pastirma` | Pastırma | fotoğraflı | — | foto bekliyor |
| `hindi-fume` | Hindi füme | fotoğraflı | — | foto bekliyor |
| `salam` | Salam (dana) | fotoğraflı | — | foto bekliyor |
| `sosis` | Sosis (tavuk/dana) | fotoğraflı | — | foto bekliyor |
| `hamsi-tava` | Hamsi tava | tarifli | — | tarif ✓, foto bekliyor |
| `hamsi-izgara` | Hamsi (ızgara/buğulama) | fotoğraflı | — | foto bekliyor |
| `levrek-izgara` | Levrek (ızgara) | fotoğraflı | — | foto bekliyor |
| `cipura-izgara` | Çipura (ızgara) | fotoğraflı | — | foto bekliyor |
| `somon-izgara` | Somon (ızgara/fırın) | fotoğraflı | — | foto bekliyor |
| `somon-fume` | Somon füme | fotoğraflı | — | foto bekliyor |
| `alabalik-izgara` | Alabalık (ızgara) | fotoğraflı | — | foto bekliyor |
| `palamut-izgara` | Palamut (ızgara) | fotoğraflı | — | foto bekliyor |
| `uskumru-izgara` | Uskumru (ızgara) | fotoğraflı | — | foto bekliyor |
| `sardalya-izgara` | Sardalya (ızgara) | fotoğraflı | — | foto bekliyor |
| `ton-baligi-zeytinyagli` | Ton balığı konserve (yağı süzülmüş) | fotoğraflı | — | foto bekliyor |
| `ton-baligi-suda` | Ton balığı konserve (suda, süzülmüş) | fotoğraflı | — | foto bekliyor |
| `karides` | Karides (haşlama/ızgara) | fotoğraflı | — | foto bekliyor |
| `kalamar-tava` | Kalamar tava | fotoğraflı | — | foto bekliyor |
| `dana-kiyma-cig` | Dana kıyma (çiğ, orta yağlı) | fotoğraflı | — | foto bekliyor |
| `dana-kusbasi-cig` | Dana kuşbaşı (çiğ) | fotoğraflı | — | foto bekliyor |
| `tavuk-gogsu-cig` | Tavuk göğsü (çiğ, derisiz) | fotoğraflı | — | foto bekliyor |
| `tavuk-but-cig` | Tavuk but (çiğ, derisiz) | fotoğraflı | — | foto bekliyor |

## Baklagil (17: 9 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `kuru-fasulye` | Kuru fasulye yemeği (etsiz) | tarifli | `kuru-fasulye` | tarif ✓, foto ✓ |
| `kuru-fasulye-etli` | Etli kuru fasulye | tarifli | — | tarif ✓, foto ✓ |
| `nohut-yemegi` | Nohut yemeği (etsiz) | tarifli | `nohut-yemegi` | tarif ✓, foto bekliyor |
| `yesil-mercimek-yemegi` | Yeşil mercimek yemeği | tarifli | `yesil-mercimek` | tarif ✓, foto ✓ |
| `barbunya` | Barbunya (zeytinyağlı) | tarifli | `barbunya-pilaki` | tarif ✓, foto bekliyor |
| `nohut-haslanmis` | Nohut (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `kuru-fasulye-haslanmis` | Kuru fasulye (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `mercimek-haslanmis` | Yeşil mercimek (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `humus` | Humus | tarifli | — | tarif ✓, foto ✓ |
| `fava` | Fava | tarifli | — | tarif ✓, foto bekliyor |
| `piyaz` | Piyaz | tarifli | — | tarif ✓, foto bekliyor |
| `borulce-salatasi` | Börülce salatası (zeytinyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `kuru-fasulye-cig` | Kuru fasulye (çiğ, kuru) | fotoğraflı | — | foto bekliyor |
| `nohut-cig` | Nohut (çiğ, kuru) | fotoğraflı | — | foto bekliyor |
| `kirmizi-mercimek-cig` | Kırmızı mercimek (çiğ, kuru) | fotoğraflı | — | foto bekliyor |
| `yesil-mercimek-cig` | Yeşil mercimek (çiğ, kuru) | fotoğraflı | — | foto bekliyor |
| `barbunya-cig` | Barbunya (çiğ, kuru) | fotoğraflı | — | foto bekliyor |

## Ev Yemekleri (34: 34 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagli-taze-fasulye` | Zeytinyağlı taze fasulye | tarifli | `taze-fasulye` | tarif ✓, foto bekliyor |
| `etli-taze-fasulye` | Etli taze fasulye | tarifli | `taze-fasulye` | tarif ✓, foto bekliyor |
| `karniyarik` | Karnıyarık | tarifli | `firin-karniyarik` | tarif ✓, foto bekliyor |
| `imam-bayildi` | İmam bayıldı | tarifli | `imam-bayildi-firin`* | tarif ✓, foto bekliyor |
| `turlu` | Türlü (etli) | tarifli | `etli-turlu` | tarif ✓, foto bekliyor |
| `zeytinyagli-sarma` | Yaprak sarma (zeytinyağlı) | tarifli | `zeytinyagli-sarma-hafif`* | tarif ✓, foto ✓ |
| `etli-sarma` | Etli yaprak sarma | tarifli | — | tarif ✓, foto ✓ |
| `biber-dolma` | Biber dolma (etli) | tarifli | `biber-dolma-etli`* | tarif ✓, foto ✓ |
| `musakka` | Musakka (patlıcan) | tarifli | `musakka-firin`* | tarif ✓, foto bekliyor |
| `tavuk-sote` | Tavuk sote | tarifli | `tavuk-sote` | tarif ✓, foto ✓ |
| `firin-tavuk-sebzeli` | Fırında tavuk göğsü (sebzeli, az yağlı) | tarifli | `firin-tavuk` | tarif ✓, foto ✓ |
| `firin-tavuk-patates` | Fırında tavuk patates | tarifli | `firin-tavuk` | tarif ✓, foto bekliyor |
| `etli-nohut` | Etli nohut | tarifli | — | tarif ✓, foto bekliyor |
| `kisir` | Kısır | tarifli | `kisir` | tarif ✓, foto ✓ |
| `ispanak-kiymali` | Ispanak yemeği (kıymalı) | tarifli | `kiymali-ispanak` | tarif ✓, foto bekliyor |
| `ispanak-zeytinyagli` | Ispanak yemeği (zeytinyağlı, pirinçli) | tarifli | — | tarif ✓, foto bekliyor |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | tarifli | `zeytinyagli-pirasa` | tarif ✓, foto bekliyor |
| `zeytinyagli-enginar` | Zeytinyağlı enginar | tarifli | — | tarif ✓, foto bekliyor |
| `zeytinyagli-kabak` | Kabak yemeği (zeytinyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `kiymali-bezelye` | Kıymalı bezelye | tarifli | — | tarif ✓, foto bekliyor |
| `kiymali-patates` | Patates yemeği (kıymalı) | tarifli | — | tarif ✓, foto bekliyor |
| `hunkar-begendi` | Hünkar beğendi | tarifli | `hunkar-hafif`* | tarif ✓, foto bekliyor |
| `iskender` | İskender kebap | tarifli | — | tarif ✓, foto bekliyor |
| `tas-kebabi` | Tas kebabı | tarifli | `tas-kebabi-hafif`* | tarif ✓, foto bekliyor |
| `et-sote` | Et sote | tarifli | — | tarif ✓, foto ✓ |
| `sulu-kofte` | Sulu köfte (patatesli) | tarifli | — | tarif ✓, foto bekliyor |
| `mucver` | Mücver (kızartma) | tarifli | `firin-mucver` | tarif ✓, foto ✓ |
| `patlican-kizartmasi` | Patlıcan kızartması | tarifli | — | tarif ✓, foto bekliyor |
| `icli-kofte` | İçli köfte (kızartma) | tarifli | — | tarif ✓, foto bekliyor |
| `mercimek-koftesi` | Mercimek köftesi | tarifli | `mercimek-koftesi` | tarif ✓, foto ✓ |
| `firin-sebze` | Fırında sebze (zeytinyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `lahana-sarmasi` | Lahana sarması (etli) | tarifli | `lahana-sarma-etli`* | tarif ✓, foto bekliyor |
| `bamya-etli` | Etli bamya | tarifli | — | tarif ✓, foto bekliyor |
| `tavuklu-pilav-ev` | Tavuklu pilav | tarifli | `tavuklu-bulgur` | tarif ✓, foto bekliyor |

## Çorbalar (12: 12 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `mercimek-corbasi` | Mercimek çorbası | tarifli | `mercimek-corbasi` | tarif ✓, foto ✓ |
| `ezogelin` | Ezogelin çorbası | tarifli | `ezogelin-hafif`* | tarif ✓, foto ✓ |
| `yayla-corbasi` | Yayla çorbası | tarifli | `yayla-corbasi` | tarif ✓, foto bekliyor |
| `tarhana` | Tarhana çorbası | tarifli | — | tarif ✓, foto ✓ |
| `domates-corbasi` | Domates çorbası | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-suyu-corba` | Tavuk suyu çorbası (şehriyeli) | tarifli | — | tarif ✓, foto ✓ |
| `iskembe-corbasi` | İşkembe çorbası | tarifli | — | tarif ✓, foto bekliyor |
| `sebze-corbasi` | Sebze çorbası | tarifli | `tavuklu-sebze-corbasi` | tarif ✓, foto ✓ |
| `dugun-corbasi` | Düğün çorbası | tarifli | — | tarif ✓, foto bekliyor |
| `brokoli-corbasi` | Brokoli çorbası (sütlü) | tarifli | — | tarif ✓, foto ✓ |
| `mantar-corbasi` | Mantar çorbası (kremalı) | tarifli | — | tarif ✓, foto ✓ |
| `kelle-paca` | Kelle paça çorbası | tarifli | — | tarif ✓, foto bekliyor |

## Sebze (51: 18 tarifli, 33 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `coban-salata` | Çoban salata (zeytinyağlı) | tarifli | `coban-salata` | tarif ✓, foto ✓ |
| `mevsim-salata` | Mevsim salata (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `mevsim-salata-sossuz` | Mevsim salata (sossuz) | fotoğraflı | — | foto bekliyor |
| `sezar-salata` | Sezar salata (tavuklu) | tarifli | — | tarif ✓, foto ✓ |
| `ton-balikli-salata` | Ton balıklı salata | tarifli | — | tarif ✓, foto ✓ |
| `tavuklu-salata` | Izgara tavuklu salata | tarifli | — | tarif ✓, foto ✓ |
| `akdeniz-salatasi` | Akdeniz salatası (beyaz peynirli) | tarifli | — | tarif ✓, foto ✓ |
| `kinoa-salatasi` | Kinoa salatası | tarifli | — | tarif ✓, foto bekliyor |
| `nohut-salatasi` | Nohut salatası | tarifli | — | tarif ✓, foto bekliyor |
| `yesil-mercimek-salatasi` | Yeşil mercimek salatası | tarifli | — | tarif ✓, foto bekliyor |
| `roka-salatasi` | Roka salatası (cevizli, peynirli) | tarifli | — | tarif ✓, foto ✓ |
| `semizotu-salatasi` | Yoğurtlu semizotu salatası | tarifli | — | tarif ✓, foto bekliyor |
| `patates-salatasi` | Patates salatası (zeytinyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `avokadolu-salata` | Avokadolu yeşil salata | tarifli | — | tarif ✓, foto bekliyor |
| `makarna-salatasi` | Makarna salatası (ton balıklı) | tarifli | — | tarif ✓, foto bekliyor |
| `gavurdagi-salatasi` | Gavurdağı salatası | tarifli | — | tarif ✓, foto bekliyor |
| `patlican-salatasi` | Patlıcan salatası (közlenmiş, zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `roka` | Roka | fotoğraflı | — | foto bekliyor |
| `marul` | Marul / yeşillik | fotoğraflı | — | foto bekliyor |
| `domates` | Domates | fotoğraflı | — | foto bekliyor |
| `salatalik` | Salatalık | fotoğraflı | — | foto bekliyor |
| `yesil-biber` | Yeşil biber (sivri/çarliston) | fotoğraflı | — | foto bekliyor |
| `kirmizi-biber` | Kırmızı biber (kapya) | fotoğraflı | — | foto bekliyor |
| `brokoli` | Brokoli (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `karnabahar` | Karnabahar (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `kabak` | Kabak (çiğ/haşlanmış) | fotoğraflı | — | foto bekliyor |
| `patlican-kozlenmis` | Patlıcan (közlenmiş/haşlanmış) | fotoğraflı | — | foto bekliyor |
| `havuc` | Havuç | fotoğraflı | — | foto bekliyor |
| `ispanak-cig` | Ispanak (çiğ) | fotoğraflı | — | foto bekliyor |
| `sogan` | Soğan | fotoğraflı | — | foto bekliyor |
| `mantar` | Mantar (çiğ/haşlanmış) | fotoğraflı | — | foto bekliyor |
| `taze-fasulye-haslanmis` | Taze fasulye (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `bezelye` | Bezelye (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `misir-haslanmis` | Mısır (haşlanmış koçan) | fotoğraflı | — | foto bekliyor |
| `patates-haslanmis` | Patates (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `firin-patates` | Fırın patates (az yağlı) | tarifli | — | tarif ✓, foto ✓ |
| `izgara-sebze` | Izgara/közlenmiş sebze (zeytinyağlı) | tarifli | — | tarif ✓, foto bekliyor |
| `pancar` | Pancar (haşlanmış) | fotoğraflı | — | foto bekliyor |
| `tursu` | Turşu (karışık) | fotoğraflı | — | foto bekliyor |
| `avokado` | Avokado | fotoğraflı | — | foto bekliyor |
| `semizotu` | Semizotu (çiğ) | fotoğraflı | — | foto bekliyor |
| `maydanoz` | Maydanoz | fotoğraflı | — | foto bekliyor |
| `dereotu` | Dereotu | fotoğraflı | — | foto bekliyor |
| `sarimsak` | Sarımsak | fotoğraflı | — | foto bekliyor |
| `patates-cig` | Patates (çiğ) | fotoğraflı | — | foto bekliyor |
| `pirasa-cig` | Pırasa (çiğ) | fotoğraflı | — | foto bekliyor |
| `patlican-cig` | Patlıcan (çiğ) | fotoğraflı | — | foto bekliyor |
| `taze-fasulye-cig` | Taze fasulye (çiğ) | fotoğraflı | — | foto bekliyor |
| `asma-yapragi-salamura` | Asma yaprağı (salamura, süzülmüş) | fotoğraflı | — | foto bekliyor |
| `lahana-cig` | Beyaz lahana (çiğ) | fotoğraflı | — | foto bekliyor |
| `balkabagi-cig` | Bal kabağı (çiğ) | fotoğraflı | — | foto bekliyor |

## Meyve (23: 0 tarifli, 23 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `elma` | Elma | fotoğraflı | — | foto bekliyor |
| `muz` | Muz | fotoğraflı | — | foto bekliyor |
| `portakal` | Portakal | fotoğraflı | — | foto bekliyor |
| `mandalina` | Mandalina | fotoğraflı | — | foto bekliyor |
| `greyfurt` | Greyfurt | fotoğraflı | — | foto bekliyor |
| `karpuz` | Karpuz | fotoğraflı | — | foto bekliyor |
| `kavun` | Kavun | fotoğraflı | — | foto bekliyor |
| `uzum` | Üzüm | fotoğraflı | — | foto bekliyor |
| `cilek` | Çilek | fotoğraflı | — | foto bekliyor |
| `kiraz` | Kiraz | fotoğraflı | — | foto bekliyor |
| `visne` | Vişne | fotoğraflı | — | foto bekliyor |
| `seftali` | Şeftali | fotoğraflı | — | foto bekliyor |
| `armut` | Armut | fotoğraflı | — | foto bekliyor |
| `ayva` | Ayva | fotoğraflı | — | foto bekliyor |
| `incir` | İncir (taze) | fotoğraflı | — | foto bekliyor |
| `kayisi` | Kayısı (taze) | fotoğraflı | — | foto bekliyor |
| `erik` | Erik | fotoğraflı | — | foto bekliyor |
| `kivi` | Kivi | fotoğraflı | — | foto bekliyor |
| `nar` | Nar | fotoğraflı | — | foto bekliyor |
| `kuru-kayisi` | Kuru kayısı | fotoğraflı | — | foto bekliyor |
| `hurma` | Hurma | fotoğraflı | — | foto bekliyor |
| `kuru-uzum` | Kuru üzüm | fotoğraflı | — | foto bekliyor |
| `kuru-incir` | Kuru incir | fotoğraflı | — | foto bekliyor |

## Süt Ürünleri (18: 2 tarifli, 16 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `sut-tam-yagli` | Süt (tam yağlı) | fotoğraflı | — | foto bekliyor |
| `sut-yarim-yagli` | Süt (yarım yağlı) | fotoğraflı | — | foto bekliyor |
| `sut-yagsiz` | Süt (yağsız / light) | fotoğraflı | — | foto bekliyor |
| `kakaolu-sut` | Kakaolu süt | fotoğraflı | — | foto bekliyor |
| `proteinli-sut` | Yüksek proteinli süt içeceği | fotoğraflı | — | foto bekliyor |
| `yogurt-tam-yagli` | Yoğurt (tam yağlı) | fotoğraflı | — | foto bekliyor |
| `yogurt-light` | Yoğurt (light / az yağlı) | fotoğraflı | — | foto bekliyor |
| `suzme-yogurt` | Süzme yoğurt (tam yağlı) | fotoğraflı | — | foto bekliyor |
| `suzme-yogurt-yagsiz` | Süzme yoğurt (yağsız / proteinli) | fotoğraflı | — | foto bekliyor |
| `ayran` | Ayran | fotoğraflı | — | foto bekliyor |
| `ayran-light` | Ayran (light) | fotoğraflı | — | foto bekliyor |
| `kefir` | Kefir (sade) | fotoğraflı | — | foto bekliyor |
| `cacik` | Cacık | tarifli | `cacik` | tarif ✓, foto ✓ |
| `haydari` | Haydari | tarifli | — | tarif ✓, foto bekliyor |
| `krem-peynir` | Krem peynir | fotoğraflı | — | foto bekliyor |
| `krem-peynir-light` | Krem peynir (light) | fotoğraflı | — | foto bekliyor |
| `krema` | Krema (sıvı, %35) | fotoğraflı | — | foto bekliyor |
| `mozzarella` | Mozzarella / pizza peyniri | fotoğraflı | — | foto bekliyor |

## İçecekler (24: 0 tarifli, 24 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `cay-sekersiz` | Çay (şekersiz) | fotoğraflı | — | foto bekliyor |
| `cay-sekerli` | Çay (1 küp şekerli) | fotoğraflı | — | foto bekliyor |
| `turk-kahvesi-sade` | Türk kahvesi (sade) | fotoğraflı | — | foto bekliyor |
| `turk-kahvesi-sekerli` | Türk kahvesi (orta şekerli) | fotoğraflı | — | foto bekliyor |
| `filtre-kahve` | Filtre kahve / americano (sade) | fotoğraflı | — | foto bekliyor |
| `latte` | Latte (tam yağlı süt) | fotoğraflı | — | foto bekliyor |
| `latte-yagsiz` | Latte (yağsız süt) | fotoğraflı | — | foto bekliyor |
| `kola` | Kola | fotoğraflı | — | foto bekliyor |
| `kola-zero` | Kola (zero / light) | fotoğraflı | — | foto bekliyor |
| `gazoz` | Gazoz / portakallı gazlı içecek | fotoğraflı | — | foto bekliyor |
| `meyve-suyu` | Meyve suyu (nektar) | fotoğraflı | — | foto bekliyor |
| `portakal-suyu` | Portakal suyu (taze sıkılmış) | fotoğraflı | — | foto bekliyor |
| `soda` | Soda / maden suyu (sade) | fotoğraflı | — | foto bekliyor |
| `meyveli-soda` | Meyveli soda | fotoğraflı | — | foto bekliyor |
| `salgam` | Şalgam suyu | fotoğraflı | — | foto bekliyor |
| `limonata` | Limonata (şekerli) | fotoğraflı | — | foto bekliyor |
| `buzlu-cay` | Soğuk çay (hazır, şekerli) | fotoğraflı | — | foto bekliyor |
| `enerji-icecegi` | Enerji içeceği | fotoğraflı | — | foto bekliyor |
| `salep` | Salep (sütlü, şekerli) | fotoğraflı | — | foto bekliyor |
| `boza` | Boza | fotoğraflı | — | foto bekliyor |
| `bira` | Bira | fotoğraflı | — | foto bekliyor |
| `raki` | Rakı | fotoğraflı | — | foto bekliyor |
| `sarap-kirmizi` | Şarap (kırmızı) | fotoğraflı | — | foto bekliyor |
| `sarap-beyaz` | Şarap (beyaz) | fotoğraflı | — | foto bekliyor |

## Fast Food & Dışarıda (30: 25 tarifli, 5 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `lahmacun` | Lahmacun | tarifli | `lavas-lahmacun`* | tarif ✓, foto ✓ |
| `pide-kiymali` | Pide (kıymalı) | tarifli | — | tarif ✓, foto ✓ |
| `pide-kasarli` | Pide (kaşarlı) | tarifli | — | tarif ✓, foto bekliyor |
| `pide-kusbasili` | Pide (kuşbaşılı) | tarifli | — | tarif ✓, foto bekliyor |
| `durum-doner-et` | Dürüm döner (et) | fotoğraflı (döner şişi evde yapılmaz) | — | foto bekliyor |
| `durum-doner-tavuk` | Dürüm döner (tavuk) | tarifli | `ev-tavuk-durum`* | tarif ✓, foto ✓ |
| `yarim-ekmek-doner` | Yarım ekmek döner | fotoğraflı (döner şişi evde yapılmaz) | — | foto bekliyor |
| `pilav-ustu-doner` | Pilav üstü döner | fotoğraflı (döner şişi evde yapılmaz) | — | foto bekliyor |
| `nohutlu-tavuklu-pilav` | Nohutlu tavuklu pilav (sokak) | tarifli | — | tarif ✓, foto bekliyor |
| `hamburger` | Hamburger | tarifli | — | tarif ✓, foto ✓ |
| `cheeseburger` | Cheeseburger | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-burger` | Tavuk burger | tarifli | — | tarif ✓, foto bekliyor |
| `islak-hamburger` | Islak hamburger | tarifli | — | tarif ✓, foto bekliyor |
| `pizza-karisik` | Pizza (karışık) | tarifli | — | tarif ✓, foto ✓ |
| `pizza-margarita` | Pizza (margarita) | tarifli | — | tarif ✓, foto ✓ |
| `tost-kasarli` | Kaşarlı tost | tarifli | `peynirli-tost` | tarif ✓, foto ✓ |
| `tost-karisik` | Karışık tost | tarifli | — | tarif ✓, foto ✓ |
| `kumpir` | Kumpir (karışık) | tarifli | — | tarif ✓, foto bekliyor |
| `patates-kizartmasi` | Patates kızartması | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-nugget` | Tavuk nugget | tarifli | — | tarif ✓, foto ✓ |
| `sosisli-sandvic` | Sosisli sandviç | tarifli | — | tarif ✓, foto ✓ |
| `cig-kofte` | Çiğ köfte (etsiz) | tarifli | `cig-kofte-ev`* | tarif ✓, foto ✓ |
| `cig-kofte-durum` | Çiğ köfte dürüm | tarifli | `cig-kofte-ev`* | tarif ✓, foto bekliyor |
| `midye-dolma` | Midye dolma | fotoğraflı (sokak ürünü) | — | foto bekliyor |
| `kokorec` | Kokoreç (yarım ekmek) | fotoğraflı (sokak ürünü) | — | foto bekliyor |
| `balik-ekmek` | Balık ekmek | tarifli | — | tarif ✓, foto bekliyor |
| `tantuni` | Tantuni (dürüm) | tarifli | — | tarif ✓, foto bekliyor |
| `kofte-ekmek` | Köfte ekmek | tarifli | — | tarif ✓, foto bekliyor |
| `simit-tost` | Kaşarlı simit tost | tarifli | — | tarif ✓, foto bekliyor |
| `durum-tavuk-sis` | Tavuk şiş dürüm | tarifli | `ev-tavuk-durum`* | tarif ✓, foto ✓ |

## Tatlılar (27: 19 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `baklava` | Baklava (fıstıklı) | tarifli | — | tarif ✓, foto ✓ |
| `kunefe` | Künefe | tarifli | — | tarif ✓, foto ✓ |
| `kadayif` | Tel kadayıf (cevizli) | tarifli | — | tarif ✓, foto bekliyor |
| `sekerpare` | Şekerpare | tarifli | — | tarif ✓, foto ✓ |
| `tulumba` | Tulumba tatlısı | tarifli | — | tarif ✓, foto ✓ |
| `revani` | Revani | tarifli | — | tarif ✓, foto ✓ |
| `sutlac` | Sütlaç | tarifli | `firin-sutlac-az-sekerli`* | tarif ✓, foto ✓ |
| `kazandibi` | Kazandibi | tarifli | — | tarif ✓, foto ✓ |
| `muhallebi` | Muhallebi | tarifli | — | tarif ✓, foto ✓ |
| `puding` | Puding (çikolatalı) | tarifli | — | tarif ✓, foto bekliyor |
| `proteinli-puding` | Proteinli puding (ambalaj) | fotoğraflı | — | foto bekliyor |
| `guellac` | Güllaç | tarifli | — | tarif ✓, foto bekliyor |
| `asure` | Aşure | tarifli | — | tarif ✓, foto bekliyor |
| `irmik-helvasi` | İrmik helvası | tarifli | — | tarif ✓, foto bekliyor |
| `tahin-helvasi` | Tahin helvası | fotoğraflı | — | foto bekliyor |
| `lokum` | Lokum (sade) | fotoğraflı | — | foto bekliyor |
| `lokum-fistikli` | Lokum (fıstıklı) | fotoğraflı | — | foto bekliyor |
| `dondurma` | Dondurma (sütlü/kaymaklı) | fotoğraflı | — | foto bekliyor |
| `dondurma-meyveli` | Dondurma (meyveli sorbe) | fotoğraflı | — | foto bekliyor |
| `cikolata-sutlu` | Çikolata (sütlü) | fotoğraflı | — | foto bekliyor |
| `cikolata-bitter` | Çikolata (bitter %70) | fotoğraflı | — | foto bekliyor |
| `kek` | Kek (sade) | tarifli | — | tarif ✓, foto ✓ |
| `kurabiye` | Kurabiye | tarifli | — | tarif ✓, foto ✓ |
| `profiterol` | Profiterol | tarifli | — | tarif ✓, foto bekliyor |
| `trilece` | Trileçe | tarifli | — | tarif ✓, foto bekliyor |
| `cheesecake` | Cheesecake | tarifli | — | tarif ✓, foto ✓ |
| `waffle` | Waffle (çikolatalı, meyveli) | tarifli | — | tarif ✓, foto ✓ |

## Kuruyemiş & Atıştırmalık (21: 0 tarifli, 21 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `findik` | Fındık | fotoğraflı | — | foto bekliyor |
| `ceviz` | Ceviz içi | fotoğraflı | — | foto bekliyor |
| `badem` | Badem | fotoğraflı | — | foto bekliyor |
| `antep-fistigi` | Antep fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | foto bekliyor |
| `yer-fistigi` | Yer fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | foto bekliyor |
| `kaju` | Kaju | fotoğraflı | — | foto bekliyor |
| `karisik-kuruyemis` | Karışık kuruyemiş | fotoğraflı | — | foto bekliyor |
| `leblebi` | Leblebi (çifte kavrulmuş, tuzsuz) | fotoğraflı | — | foto bekliyor |
| `leblebi-tuzlu` | Leblebi (tuzlu kavrulmuş) | fotoğraflı | — | foto bekliyor |
| `ay-cekirdegi` | Ay çekirdeği (tuzlu, içi) | fotoğraflı | — | foto bekliyor |
| `kabak-cekirdegi` | Kabak çekirdeği (içi) | fotoğraflı | — | foto bekliyor |
| `cips` | Patates cipsi | fotoğraflı | — | foto bekliyor |
| `kraker` | Kraker (tuzlu) | fotoğraflı | — | foto bekliyor |
| `biskuvi` | Bisküvi (sade/petibör) | fotoğraflı | — | foto bekliyor |
| `gofret` | Gofret (çikolatalı) | fotoğraflı | — | foto bekliyor |
| `cikolatali-bar` | Çikolatalı bar (karamelli, fıstıklı) | fotoğraflı | — | foto bekliyor |
| `protein-bar` | Protein bar | fotoğraflı | — | foto bekliyor |
| `whey-protein` | Whey protein tozu | fotoğraflı | — | foto bekliyor |
| `pirinc-patlagi` | Pirinç patlağı | fotoğraflı | — | foto bekliyor |
| `patlamis-misir` | Patlamış mısır (yağlı, tuzlu) | fotoğraflı | — | foto bekliyor |
| `patlamis-misir-sade` | Patlamış mısır (yağsız, sade) | fotoğraflı | — | foto bekliyor |

## Yağ, Sos & Ek (18: 1 tarifli, 17 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagi` | Zeytinyağı | fotoğraflı | — | foto bekliyor |
| `ayicek-yagi` | Ayçiçek yağı | fotoğraflı | — | foto bekliyor |
| `tereyagi` | Tereyağı | fotoğraflı | — | foto bekliyor |
| `margarin` | Margarin | fotoğraflı | — | foto bekliyor |
| `mayonez` | Mayonez | fotoğraflı | — | foto bekliyor |
| `mayonez-light` | Mayonez (light) | fotoğraflı | — | foto bekliyor |
| `ketcap` | Ketçap | fotoğraflı | — | foto bekliyor |
| `hardal` | Hardal | fotoğraflı | — | foto bekliyor |
| `soya-sosu` | Soya sosu | fotoğraflı | — | foto bekliyor |
| `seker` | Şeker (toz/küp) | fotoğraflı | — | foto bekliyor |
| `tahin` | Tahin | fotoğraflı | — | foto bekliyor |
| `fistik-ezmesi` | Fıstık ezmesi | fotoğraflı | — | foto bekliyor |
| `nar-eksisi` | Nar ekşisi | fotoğraflı | — | foto bekliyor |
| `domates-salcasi` | Domates salçası | fotoğraflı | — | foto bekliyor |
| `biber-salcasi` | Biber salçası | fotoğraflı | — | foto bekliyor |
| `acili-ezme` | Acılı ezme | tarifli | — | tarif ✓, foto bekliyor |
| `limon-suyu` | Limon suyu | fotoğraflı | — | foto bekliyor |
| `tuz` | Tuz | fotoğraflı | — | foto bekliyor |

## Hafif tarifler (kapak fotoğrafı, G3/G4)

Tarif kendisi zaten tarifli; yalnız kapak fotoğrafı gerekir. Aynı yemeğin kaydıyla aynı fotoğraf kullanılabilir (ör. `kisir` tarifi ve `kisir` kaydı).

| Tarif id | Ad | Tür | Kayıt bağı | Durum |
|---|---|---|---|---|
| `menemen` | Menemen (1 tatlı kaşığı yağ) | kahvalti | `menemen` | foto ✓ |
| `yulaf-lapasi` | Muzlu cevizli yulaf lapası | kahvalti | `yulaf-lapasi`, `yulafli-kahvalti-kasesi` | foto ✓ |
| `sebzeli-omlet` | Ispanaklı mantarlı omlet | kahvalti | `omlet-sade`, `omlet-peynirli` | foto bekliyor |
| `lorlu-tabak` | Lorlu kahvaltı tabağı | kahvalti | — | foto bekliyor |
| `klasik-hafif` | Klasik kahvaltı (hafif) | kahvalti | — | foto bekliyor |
| `suzme-kase` | Çilekli süzme yoğurt kasesi | kahvalti | — | foto bekliyor |
| `ispanakli-yumurta` | Ispanaklı yumurta | kahvalti | — | foto bekliyor |
| `peynirli-tost` | Tam buğday peynirli tost | kahvalti | `tost-kasarli` | foto ✓ |
| `firin-mucver` | Fırında mücver | kahvalti | `mucver` | foto ✓ |
| `yumurtali-durum` | Yumurtalı lavaş dürüm | kahvalti | — | foto bekliyor |
| `firin-borek-ispanak`* | Fırında ıspanaklı lorlu börek | kahvalti | `ispanakli-borek` | foto ✓ |
| `lavas-gozleme`* | Tavada lavaş gözleme (peynirli ıspanaklı) | kahvalti | `gozleme-ispanakli`, `gozleme-peynirli` | foto bekliyor |
| `cilbir-hafif`* | Çılbır (hafif) | kahvalti | — | foto bekliyor |
| `mercimek-corbasi` | Mercimek çorbası (az yağlı) | ana | `mercimek-corbasi` | foto ✓ |
| `firin-karniyarik` | Fırında karnıyarık | ana | `karniyarik` | foto bekliyor |
| `taze-fasulye` | Zeytinyağlı taze fasulye (2 yk yağ) | ana | `zeytinyagli-taze-fasulye`, `etli-taze-fasulye` | foto bekliyor |
| `tavuk-sote` | Mantarlı tavuk sote | ana | `tavuk-sote` | foto ✓ |
| `mercimek-koftesi` | Mercimek köftesi | ana | `mercimek-koftesi` | foto ✓ |
| `firin-kofte` | Fırında köfte ve sebze | ana | `izgara-kofte` | foto bekliyor |
| `tavuklu-bulgur` | Tavuklu bulgur pilavı | ana | `tavuklu-pilav-ev` | foto bekliyor |
| `ton-salata` | Ton balıklı nohutlu salata | ana | — | foto ✓ |
| `firin-tavuk` | Fırında tavuk ve sebze | ana | `firin-tavuk-sebzeli`, `firin-tavuk-patates` | foto ✓ |
| `nohut-yemegi` | Nohut yemeği (etsiz) | ana | `nohut-yemegi` | foto bekliyor |
| `kuru-fasulye` | Kuru fasulye (az yağlı) | ana | `kuru-fasulye` | foto ✓ |
| `yesil-mercimek` | Bulgurlu yeşil mercimek | ana | `yesil-mercimek-yemegi` | foto ✓ |
| `tavuk-salata` | Izgara tavuklu salata | ana | — | foto ✓ |
| `firin-somon` | Fırında somon ve brokoli | ana | — | foto bekliyor |
| `levrek-bugulama` | Levrek buğulama | ana | — | foto bekliyor |
| `kiymali-ispanak` | Kıymalı ıspanak (az yağlı) | ana | `ispanak-kiymali` | foto bekliyor |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | ana | `zeytinyagli-pirasa` | foto bekliyor |
| `karnabahar-nohut` | Fırında karnabahar ve nohut | ana | — | foto bekliyor |
| `tavuk-sis` | Yoğurtlu tavuk şiş (fırın) | ana | `tavuk-sis` | foto ✓ |
| `etli-turlu` | Etli türlü (hafif) | ana | `turlu` | foto bekliyor |
| `tavuklu-sebze-corbasi` | Tavuklu sebze çorbası | ana | `sebze-corbasi` | foto ✓ |
| `ton-makarna` | Ton balıklı makarna salatası | ana | — | foto bekliyor |
| `yayla-corbasi` | Yayla çorbası (light) | ana | `yayla-corbasi` | foto bekliyor |
| `barbunya-pilaki` | Barbunya pilaki | ana | `barbunya` | foto bekliyor |
| `lavas-lahmacun`* | Lavaş lahmacun (ev usulü) | ana | `lahmacun` | foto ✓ |
| `ev-mantisi-hafif`* | Ev mantısı (tam buğday, hafif sos) | ana | `manti` | foto ✓ |
| `zeytinyagli-sarma-hafif`* | Zeytinyağlı yaprak sarma (2 yk yağ) | ana | `zeytinyagli-sarma` | foto ✓ |
| `biber-dolma-etli`* | Etli biber dolması (az pirinçli) | ana | `biber-dolma` | foto ✓ |
| `lahana-sarma-etli`* | Etli lahana sarması | ana | `lahana-sarmasi` | foto bekliyor |
| `imam-bayildi-firin`* | Fırında imam bayıldı (kızartmasız) | ana | `imam-bayildi` | foto bekliyor |
| `ezogelin-hafif`* | Ezogelin çorbası | ana | `ezogelin` | foto ✓ |
| `ev-tavuk-durum`* | Ev usulü tavuk dürüm | ana | `durum-doner-tavuk`, `durum-tavuk-sis` | foto ✓ |
| `hunkar-hafif`* | Hünkâr beğendi (hafif beğendi) | ana | `hunkar-begendi` | foto bekliyor |
| `izmir-kofte-firin`* | Fırında İzmir köfte | ana | — | foto bekliyor |
| `tas-kebabi-hafif`* | Tas kebabı (patatesli) | ana | `tas-kebabi` | foto bekliyor |
| `musakka-firin`* | Fırında musakka (kızartmasız) | ana | `musakka` | foto bekliyor |
| `cig-kofte-ev`* | Ev yapımı etsiz çiğ köfte | ana | `cig-kofte`, `cig-kofte-durum` | foto ✓ |
| `elmali-yogurt` | Tarçınlı elmalı yoğurt | ara | — | foto bekliyor |
| `leblebi-mandalina` | Leblebi ve mandalina | ara | — | foto bekliyor |
| `humus-havuc` | Humus ve havuç çubukları | ara | — | foto ✓ |
| `kefir-badem` | Kefir ve badem | ara | — | foto bekliyor |
| `cilekli-kefir` | Çilekli kefir smoothie | ara | — | foto bekliyor |
| `peynirli-ekmek` | Peynirli domatesli ekmek | ara | — | foto bekliyor |
| `yumurta-salatalik` | Haşlanmış yumurta ve salatalık | ara | — | foto bekliyor |
| `suzme-cevizli` | Ballı cevizli süzme yoğurt | ara | — | foto bekliyor |
| `firin-sutlac-az-sekerli`* | Fırın sütlaç (az şekerli) | ara | `sutlac` | foto ✓ |
| `kabak-tatlisi-az-sekerli`* | Kabak tatlısı (az şekerli, cevizli) | ara | — | foto bekliyor |
| `firin-elma`* | Fırında tarçınlı elma | ara | — | foto bekliyor |
| `yan-ekmek` | Tam buğday ekmeği (1 dilim) | yan | — | foto bekliyor |
| `bulgur-pilavi` | Bulgur pilavı (az yağlı) | yan | `bulgur-pilavi` | foto bekliyor |
| `coban-salata` | Çoban salata (1 tatlı kaşığı yağ) | yan | `coban-salata` | foto ✓ |
| `cacik` | Cacık | yan | `cacik` | foto ✓ |
| `yogurt-kase` | Yoğurt (1 kase, light) | yan | — | foto bekliyor |
| `yesil-salata` | Limonlu yeşil salata | yan | — | foto ✓ |
| `semizotu` | Yoğurtlu semizotu | yan | — | foto bekliyor |
| `kisir` | Kısır | yan | `kisir` | foto ✓ |
| `yan-elma` | Elma (1 adet) | yan | — | foto bekliyor |
| `yan-mandalina` | Mandalina (1 adet) | yan | — | foto bekliyor |
| `yan-sogus` | Domates ve salatalık | yan | — | foto ✓ |
| `yan-zeytin` | Yeşil zeytin (5 adet) | yan | — | foto bekliyor |
| `yan-yumurta` | Haşlanmış yumurta (1 adet) | yan | — | foto bekliyor |
| `yan-peynir` | Beyaz peynir (light, 1 dilim) | yan | — | foto bekliyor |
| `yan-ayran` | Ayran (1 bardak) | yan | — | foto bekliyor |
| `yan-pirinc` | Sade pirinç (az tuzlu haşlama) | yan | — | foto ✓ |
| `yan-patates` | Haşlanmış patates (1 adet) | yan | — | foto bekliyor |
| `yan-muz` | Muz (1 adet) | yan | — | foto bekliyor |
| `yan-sut` | Süt (1 bardak, yarım yağlı) | yan | — | foto bekliyor |
| `yan-ceviz` | Ceviz (3 adet) | yan | — | foto bekliyor |
| `yan-kayisi` | Kuru kayısı (4 adet) | yan | — | foto bekliyor |
| `yan-badem` | Badem (10 adet) | yan | — | foto bekliyor |
