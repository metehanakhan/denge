# Görsel tarif listesi (G1)

`tools/gorsel-liste.mjs` üretir; elle düzenleme. Kural: `docs/besin/KOC_PAKETI.md` §5.5. Fotoğraf kaynakları: `KAYNAKLAR.md`; bulunamayanlar: `EKSIK.md`.

- **tarifli:** fotoğraf + malzemeler + hazırlanış + ±%10 hassasiyet testi (tarifin 100 g değeri kaydın 100 g değerine).
- **fotoğraflı:** tek malzeme ya da hazır ürün; yalnız fotoğraf (malzeme seti, G5). Tarif yok.
- **hafif tarif:** kaydın hafif hâli; ayrıntı sayfasında "Hafif hâli: −N kcal" kutusu bu tarife bağlanır. `*` KOÇ PAKETİ 1 tarifi (A'nın Sıra 5 dalı; G3 o dal birleşince bağlanır).
- **durum:** tarif ✓ (uygulamada, ±%10 testli), foto ✓ (lisanslı, tek tip set) ya da foto bekliyor (tabak çizimi; `EKSIK.md`).

Toplam 420 kayıt: 152 tarifli (152 tarifi yazılı), 268 fotoğraflı. Hafif tarif: 83 (19'u KOÇ PAKETİ 1).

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
| `haslanmis-yumurta` | Haşlanmış yumurta | fotoğraflı | — | foto ✓ |
| `yumurta-beyazi` | Yumurta beyazı (haşlanmış) | fotoğraflı | — | foto ✓ |
| `sahanda-yumurta` | Sahanda yumurta (yağda) | tarifli | — | tarif ✓, foto ✓ |
| `omlet-sade` | Omlet (sade) | tarifli | `sebzeli-omlet` | tarif ✓, foto ✓ |
| `omlet-peynirli` | Peynirli omlet | tarifli | `sebzeli-omlet` | tarif ✓, foto ✓ |
| `menemen` | Menemen | tarifli | `menemen` | tarif ✓, foto ✓ |
| `sucuklu-yumurta` | Sucuklu yumurta | tarifli | — | tarif ✓, foto ✓ |
| `mihlama` | Mıhlama / kuymak | tarifli | — | tarif ✓, foto ✓ |
| `beyaz-peynir` | Beyaz peynir (tam yağlı) | fotoğraflı | — | foto ✓ |
| `beyaz-peynir-light` | Beyaz peynir (az yağlı / light) | fotoğraflı | — | foto ✓ |
| `kasar-peyniri` | Kaşar peyniri | fotoğraflı | — | foto ✓ |
| `kasar-light` | Light kaşar | fotoğraflı | — | foto ✓ |
| `lor-peyniri` | Lor peyniri | fotoğraflı | — | foto ✓ |
| `lor-yagsiz` | Yağsız lor | fotoğraflı | — | foto ✓ |
| `tulum-peyniri` | Tulum peyniri | fotoğraflı | — | foto ✓ |
| `dil-peyniri` | Dil peyniri | fotoğraflı | — | foto ✓ |
| `labne` | Labne | fotoğraflı | — | foto ✓ |
| `siyah-zeytin` | Siyah zeytin | fotoğraflı | — | foto ✓ |
| `yesil-zeytin` | Yeşil zeytin | fotoğraflı | — | foto ✓ |
| `bal` | Bal | fotoğraflı | — | foto ✓ |
| `recel` | Reçel | fotoğraflı | — | foto ✓ |
| `pekmez` | Üzüm pekmezi | fotoğraflı | — | foto ✓ |
| `tahin-pekmez` | Tahin pekmez (karışık) | fotoğraflı | — | foto ✓ |
| `kaymak` | Kaymak | fotoğraflı | — | foto ✓ |
| `findik-kremasi` | Fındık kreması (kakaolu) | fotoğraflı | — | foto ✓ |
| `simit` | Simit | fotoğraflı | — | foto ✓ |
| `pogaca-peynirli` | Poğaça (peynirli) | tarifli | — | tarif ✓, foto ✓ |
| `pogaca-sade` | Poğaça (sade / zeytinli) | tarifli | — | tarif ✓, foto ✓ |
| `acma` | Açma | tarifli | — | tarif ✓, foto ✓ |
| `su-boregi` | Su böreği | tarifli | — | tarif ✓, foto ✓ |
| `ispanakli-borek` | Ispanaklı börek (tepsi) | tarifli | `firin-borek-ispanak`* | tarif ✓, foto ✓ |
| `kiymali-borek` | Kıymalı börek | tarifli | — | tarif ✓, foto ✓ |
| `patatesli-borek` | Patatesli börek | tarifli | — | tarif ✓, foto ✓ |
| `sigara-boregi` | Sigara böreği (peynirli, kızartma) | tarifli | — | tarif ✓, foto ✓ |
| `gozleme-peynirli` | Gözleme (peynirli) | tarifli | `lavas-gozleme`* | tarif ✓, foto ✓ |
| `gozleme-patatesli` | Gözleme (patatesli) | tarifli | — | tarif ✓, foto ✓ |
| `gozleme-ispanakli` | Gözleme (ıspanaklı) | tarifli | `lavas-gozleme`* | tarif ✓, foto ✓ |
| `krep` | Krep (sade) | tarifli | — | tarif ✓, foto ✓ |
| `pisi` | Pişi | tarifli | — | tarif ✓, foto ✓ |
| `yulafli-kahvalti-kasesi` | Yulaflı kahvaltı kasesi (süt, meyve) | tarifli | `yulaf-lapasi` | tarif ✓, foto ✓ |

## Ekmek & Tahıl (31: 6 tarifli, 25 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `beyaz-ekmek` | Beyaz ekmek | fotoğraflı | — | foto ✓ |
| `tam-bugday-ekmek` | Tam buğday ekmeği | fotoğraflı | — | foto ✓ |
| `cavdar-ekmek` | Çavdar ekmeği | fotoğraflı | — | foto ✓ |
| `kepekli-ekmek` | Kepekli ekmek | fotoğraflı | — | foto ✓ |
| `yulaf-ekmek` | Yulaf ekmeği | fotoğraflı | — | foto ✓ |
| `lavas` | Lavaş | fotoğraflı | — | foto ✓ |
| `bazlama` | Bazlama | fotoğraflı | — | foto ✓ |
| `pide-ekmegi` | Pide ekmeği (Ramazan pidesi) | fotoğraflı | — | foto ✓ |
| `galeta` | Galeta | fotoğraflı | — | foto ✓ |
| `pirinc-pilavi` | Pirinç pilavı (tereyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `pirinc-haslanmis` | Pirinç (haşlanmış, yağsız) | fotoğraflı | — | foto ✓ |
| `bulgur-pilavi` | Bulgur pilavı | tarifli | `bulgur-pilavi` | tarif ✓, foto ✓ |
| `makarna-sade` | Makarna (haşlanmış, sade) | fotoğraflı | — | foto ✓ |
| `makarna-salcali` | Makarna (salçalı, yağlı) | tarifli | — | tarif ✓, foto ✓ |
| `makarna-tam-bugday` | Tam buğday makarna (haşlanmış) | fotoğraflı | — | foto ✓ |
| `eriste` | Erişte (haşlanmış, tereyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `manti` | Mantı (yoğurt ve soslu) | tarifli | `ev-mantisi-hafif`* | tarif ✓, foto ✓ |
| `kuskus` | Kuskus (haşlanmış) | fotoğraflı | — | foto ✓ |
| `kinoa` | Kinoa (haşlanmış) | fotoğraflı | — | foto ✓ |
| `yulaf-ezmesi` | Yulaf ezmesi (kuru) | fotoğraflı | — | foto ✓ |
| `yulaf-lapasi` | Yulaf lapası (sütle, şekersiz) | tarifli | `yulaf-lapasi` | tarif ✓, foto ✓ |
| `misir-gevregi` | Mısır gevreği | fotoğraflı | — | foto ✓ |
| `granola` | Granola | fotoğraflı | — | foto ✓ |
| `pirinc-cig` | Pirinç (çiğ) | fotoğraflı | — | foto ✓ |
| `bulgur-cig` | Bulgur (çiğ, pilavlık) | fotoğraflı | — | foto ✓ |
| `makarna-cig` | Makarna (çiğ, kuru) | fotoğraflı | — | foto ✓ |
| `bugday-unu` | Buğday unu (beyaz) | fotoğraflı | — | foto ✓ |
| `misir-nisastasi` | Mısır nişastası | fotoğraflı | — | foto ✓ |
| `tam-bugday-unu` | Tam buğday unu | fotoğraflı | — | foto ✓ |
| `yufka` | Yufka (taze) | fotoğraflı | — | foto ✓ |
| `tel-kadayif` | Tel kadayıf (hamur, çiğ) | fotoğraflı | — | foto bekliyor |

## Et, Tavuk & Balık (49: 6 tarifli, 43 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `izgara-kofte` | Izgara köfte | tarifli | `firin-kofte` | tarif ✓, foto ✓ |
| `tavuk-kofte` | Tavuk köfte (ızgara) | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-gogsu-izgara` | Tavuk göğsü (ızgara) | fotoğraflı | — | foto ✓ |
| `tavuk-gogsu-haslama` | Tavuk göğsü (haşlama) | fotoğraflı | — | foto ✓ |
| `tavuk-but-izgara` | Tavuk but (derisiz, ızgara) | fotoğraflı | — | foto ✓ |
| `tavuk-but-derili` | Tavuk but (derili, fırın) | fotoğraflı | — | foto ✓ |
| `tavuk-kanat` | Tavuk kanat (ızgara) | fotoğraflı | — | foto ✓ |
| `tavuk-sis` | Tavuk şiş | tarifli | `tavuk-sis` | tarif ✓, foto ✓ |
| `tavuk-pirzola` | Tavuk pirzola (ızgara) | fotoğraflı | — | foto ✓ |
| `hindi-gogsu` | Hindi göğsü (ızgara/haşlama) | fotoğraflı | — | foto ✓ |
| `kuzu-pirzola` | Kuzu pirzola (ızgara) | fotoğraflı | — | foto ✓ |
| `kuzu-tandir` | Kuzu tandır | fotoğraflı | — | foto ✓ |
| `kuzu-sis` | Kuzu şiş kebap | fotoğraflı | — | foto ✓ |
| `adana-kebap` | Adana kebap | fotoğraflı | — | foto ✓ |
| `urfa-kebap` | Urfa kebap | fotoğraflı | — | foto bekliyor |
| `patlican-kebap` | Patlıcan kebap | fotoğraflı | — | foto bekliyor |
| `dana-kiyma` | Dana kıyma (pişmiş, orta yağlı) | fotoğraflı | — | foto ✓ |
| `dana-kiyma-yagsiz` | Dana kıyma (pişmiş, yağsız) | fotoğraflı | — | foto ✓ |
| `dana-biftek` | Dana bonfile / biftek (ızgara) | fotoğraflı | — | foto ✓ |
| `dana-kusbasi` | Dana kuşbaşı (sote/haşlama) | fotoğraflı | — | foto ✓ |
| `haslama-et` | Haşlama et (sebzeli) | tarifli | — | tarif ✓, foto ✓ |
| `doner-et` | Et döner (porsiyon eti) | fotoğraflı | — | foto ✓ |
| `doner-tavuk` | Tavuk döner (porsiyon eti) | fotoğraflı | — | foto ✓ |
| `kuzu-ciger` | Ciğer (ızgara/tava) | fotoğraflı | — | foto ✓ |
| `ciger-sis` | Ciğer şiş (kuyruk yağlı) | fotoğraflı | — | foto bekliyor |
| `kavurma` | Kavurma | tarifli | — | tarif ✓, foto ✓ |
| `sucuk` | Sucuk | fotoğraflı | — | foto ✓ |
| `pastirma` | Pastırma | fotoğraflı | — | foto ✓ |
| `hindi-fume` | Hindi füme | fotoğraflı | — | foto ✓ |
| `salam` | Salam (dana) | fotoğraflı | — | foto ✓ |
| `sosis` | Sosis (tavuk/dana) | fotoğraflı | — | foto ✓ |
| `hamsi-tava` | Hamsi tava | tarifli | — | tarif ✓, foto ✓ |
| `hamsi-izgara` | Hamsi (ızgara/buğulama) | fotoğraflı | — | foto ✓ |
| `levrek-izgara` | Levrek (ızgara) | fotoğraflı | — | foto ✓ |
| `cipura-izgara` | Çipura (ızgara) | fotoğraflı | — | foto ✓ |
| `somon-izgara` | Somon (ızgara/fırın) | fotoğraflı | — | foto ✓ |
| `somon-fume` | Somon füme | fotoğraflı | — | foto ✓ |
| `alabalik-izgara` | Alabalık (ızgara) | fotoğraflı | — | foto ✓ |
| `palamut-izgara` | Palamut (ızgara) | fotoğraflı | — | foto ✓ |
| `uskumru-izgara` | Uskumru (ızgara) | fotoğraflı | — | foto ✓ |
| `sardalya-izgara` | Sardalya (ızgara) | fotoğraflı | — | foto ✓ |
| `ton-baligi-zeytinyagli` | Ton balığı konserve (yağı süzülmüş) | fotoğraflı | — | foto ✓ |
| `ton-baligi-suda` | Ton balığı konserve (suda, süzülmüş) | fotoğraflı | — | foto ✓ |
| `karides` | Karides (haşlama/ızgara) | fotoğraflı | — | foto ✓ |
| `kalamar-tava` | Kalamar tava | fotoğraflı | — | foto ✓ |
| `dana-kiyma-cig` | Dana kıyma (çiğ, orta yağlı) | fotoğraflı | — | foto ✓ |
| `dana-kusbasi-cig` | Dana kuşbaşı (çiğ) | fotoğraflı | — | foto ✓ |
| `tavuk-gogsu-cig` | Tavuk göğsü (çiğ, derisiz) | fotoğraflı | — | foto ✓ |
| `tavuk-but-cig` | Tavuk but (çiğ, derisiz) | fotoğraflı | — | foto ✓ |

## Baklagil (17: 9 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `kuru-fasulye` | Kuru fasulye yemeği (etsiz) | tarifli | `kuru-fasulye` | tarif ✓, foto ✓ |
| `kuru-fasulye-etli` | Etli kuru fasulye | tarifli | — | tarif ✓, foto ✓ |
| `nohut-yemegi` | Nohut yemeği (etsiz) | tarifli | `nohut-yemegi` | tarif ✓, foto ✓ |
| `yesil-mercimek-yemegi` | Yeşil mercimek yemeği | tarifli | `yesil-mercimek` | tarif ✓, foto ✓ |
| `barbunya` | Barbunya (zeytinyağlı) | tarifli | `barbunya-pilaki` | tarif ✓, foto ✓ |
| `nohut-haslanmis` | Nohut (haşlanmış) | fotoğraflı | — | foto ✓ |
| `kuru-fasulye-haslanmis` | Kuru fasulye (haşlanmış) | fotoğraflı | — | foto ✓ |
| `mercimek-haslanmis` | Yeşil mercimek (haşlanmış) | fotoğraflı | — | foto ✓ |
| `humus` | Humus | tarifli | — | tarif ✓, foto ✓ |
| `fava` | Fava | tarifli | — | tarif ✓, foto ✓ |
| `piyaz` | Piyaz | tarifli | — | tarif ✓, foto ✓ |
| `borulce-salatasi` | Börülce salatası (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `kuru-fasulye-cig` | Kuru fasulye (çiğ, kuru) | fotoğraflı | — | foto ✓ |
| `nohut-cig` | Nohut (çiğ, kuru) | fotoğraflı | — | foto ✓ |
| `kirmizi-mercimek-cig` | Kırmızı mercimek (çiğ, kuru) | fotoğraflı | — | foto ✓ |
| `yesil-mercimek-cig` | Yeşil mercimek (çiğ, kuru) | fotoğraflı | — | foto ✓ |
| `barbunya-cig` | Barbunya (çiğ, kuru) | fotoğraflı | — | foto ✓ |

## Ev Yemekleri (34: 34 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagli-taze-fasulye` | Zeytinyağlı taze fasulye | tarifli | `taze-fasulye` | tarif ✓, foto ✓ |
| `etli-taze-fasulye` | Etli taze fasulye | tarifli | `taze-fasulye` | tarif ✓, foto ✓ |
| `karniyarik` | Karnıyarık | tarifli | `firin-karniyarik` | tarif ✓, foto ✓ |
| `imam-bayildi` | İmam bayıldı | tarifli | `imam-bayildi-firin`* | tarif ✓, foto ✓ |
| `turlu` | Türlü (etli) | tarifli | `etli-turlu` | tarif ✓, foto ✓ |
| `zeytinyagli-sarma` | Yaprak sarma (zeytinyağlı) | tarifli | `zeytinyagli-sarma-hafif`* | tarif ✓, foto ✓ |
| `etli-sarma` | Etli yaprak sarma | tarifli | — | tarif ✓, foto ✓ |
| `biber-dolma` | Biber dolma (etli) | tarifli | `biber-dolma-etli`* | tarif ✓, foto ✓ |
| `musakka` | Musakka (patlıcan) | tarifli | `musakka-firin`* | tarif ✓, foto ✓ |
| `tavuk-sote` | Tavuk sote | tarifli | `tavuk-sote` | tarif ✓, foto ✓ |
| `firin-tavuk-sebzeli` | Fırında tavuk göğsü (sebzeli, az yağlı) | tarifli | `firin-tavuk` | tarif ✓, foto ✓ |
| `firin-tavuk-patates` | Fırında tavuk patates | tarifli | `firin-tavuk` | tarif ✓, foto ✓ |
| `etli-nohut` | Etli nohut | tarifli | — | tarif ✓, foto ✓ |
| `kisir` | Kısır | tarifli | `kisir` | tarif ✓, foto ✓ |
| `ispanak-kiymali` | Ispanak yemeği (kıymalı) | tarifli | `kiymali-ispanak` | tarif ✓, foto ✓ |
| `ispanak-zeytinyagli` | Ispanak yemeği (zeytinyağlı, pirinçli) | tarifli | — | tarif ✓, foto ✓ |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | tarifli | `zeytinyagli-pirasa` | tarif ✓, foto ✓ |
| `zeytinyagli-enginar` | Zeytinyağlı enginar | tarifli | — | tarif ✓, foto ✓ |
| `zeytinyagli-kabak` | Kabak yemeği (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `kiymali-bezelye` | Kıymalı bezelye | tarifli | — | tarif ✓, foto ✓ |
| `kiymali-patates` | Patates yemeği (kıymalı) | tarifli | — | tarif ✓, foto ✓ |
| `hunkar-begendi` | Hünkar beğendi | tarifli | `hunkar-hafif`* | tarif ✓, foto ✓ |
| `iskender` | İskender kebap | tarifli | — | tarif ✓, foto ✓ |
| `tas-kebabi` | Tas kebabı | tarifli | `tas-kebabi-hafif`* | tarif ✓, foto ✓ |
| `et-sote` | Et sote | tarifli | — | tarif ✓, foto ✓ |
| `sulu-kofte` | Sulu köfte (patatesli) | tarifli | — | tarif ✓, foto ✓ |
| `mucver` | Mücver (kızartma) | tarifli | `firin-mucver` | tarif ✓, foto ✓ |
| `patlican-kizartmasi` | Patlıcan kızartması | tarifli | — | tarif ✓, foto ✓ |
| `icli-kofte` | İçli köfte (kızartma) | tarifli | — | tarif ✓, foto ✓ |
| `mercimek-koftesi` | Mercimek köftesi | tarifli | `mercimek-koftesi` | tarif ✓, foto ✓ |
| `firin-sebze` | Fırında sebze (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `lahana-sarmasi` | Lahana sarması (etli) | tarifli | `lahana-sarma-etli`* | tarif ✓, foto ✓ |
| `bamya-etli` | Etli bamya | tarifli | — | tarif ✓, foto ✓ |
| `tavuklu-pilav-ev` | Tavuklu pilav | tarifli | `tavuklu-bulgur` | tarif ✓, foto ✓ |

## Çorbalar (12: 12 tarifli, 0 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `mercimek-corbasi` | Mercimek çorbası | tarifli | `mercimek-corbasi` | tarif ✓, foto ✓ |
| `ezogelin` | Ezogelin çorbası | tarifli | `ezogelin-hafif`* | tarif ✓, foto ✓ |
| `yayla-corbasi` | Yayla çorbası | tarifli | `yayla-corbasi` | tarif ✓, foto ✓ |
| `tarhana` | Tarhana çorbası | tarifli | — | tarif ✓, foto ✓ |
| `domates-corbasi` | Domates çorbası | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-suyu-corba` | Tavuk suyu çorbası (şehriyeli) | tarifli | — | tarif ✓, foto ✓ |
| `iskembe-corbasi` | İşkembe çorbası | tarifli | — | tarif ✓, foto ✓ |
| `sebze-corbasi` | Sebze çorbası | tarifli | `tavuklu-sebze-corbasi` | tarif ✓, foto ✓ |
| `dugun-corbasi` | Düğün çorbası | tarifli | — | tarif ✓, foto ✓ |
| `brokoli-corbasi` | Brokoli çorbası (sütlü) | tarifli | — | tarif ✓, foto ✓ |
| `mantar-corbasi` | Mantar çorbası (kremalı) | tarifli | — | tarif ✓, foto ✓ |
| `kelle-paca` | Kelle paça çorbası | tarifli | — | tarif ✓, foto ✓ |

## Sebze (51: 18 tarifli, 33 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `coban-salata` | Çoban salata (zeytinyağlı) | tarifli | `coban-salata` | tarif ✓, foto ✓ |
| `mevsim-salata` | Mevsim salata (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `mevsim-salata-sossuz` | Mevsim salata (sossuz) | fotoğraflı | — | foto ✓ |
| `sezar-salata` | Sezar salata (tavuklu) | tarifli | — | tarif ✓, foto ✓ |
| `ton-balikli-salata` | Ton balıklı salata | tarifli | — | tarif ✓, foto ✓ |
| `tavuklu-salata` | Izgara tavuklu salata | tarifli | — | tarif ✓, foto ✓ |
| `akdeniz-salatasi` | Akdeniz salatası (beyaz peynirli) | tarifli | — | tarif ✓, foto ✓ |
| `kinoa-salatasi` | Kinoa salatası | tarifli | — | tarif ✓, foto ✓ |
| `nohut-salatasi` | Nohut salatası | tarifli | — | tarif ✓, foto ✓ |
| `yesil-mercimek-salatasi` | Yeşil mercimek salatası | tarifli | — | tarif ✓, foto ✓ |
| `roka-salatasi` | Roka salatası (cevizli, peynirli) | tarifli | — | tarif ✓, foto ✓ |
| `semizotu-salatasi` | Yoğurtlu semizotu salatası | tarifli | — | tarif ✓, foto ✓ |
| `patates-salatasi` | Patates salatası (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `avokadolu-salata` | Avokadolu yeşil salata | tarifli | — | tarif ✓, foto ✓ |
| `makarna-salatasi` | Makarna salatası (ton balıklı) | tarifli | — | tarif ✓, foto ✓ |
| `gavurdagi-salatasi` | Gavurdağı salatası | tarifli | — | tarif ✓, foto ✓ |
| `patlican-salatasi` | Patlıcan salatası (közlenmiş, zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `roka` | Roka | fotoğraflı | — | foto ✓ |
| `marul` | Marul / yeşillik | fotoğraflı | — | foto ✓ |
| `domates` | Domates | fotoğraflı | — | foto ✓ |
| `salatalik` | Salatalık | fotoğraflı | — | foto ✓ |
| `yesil-biber` | Yeşil biber (sivri/çarliston) | fotoğraflı | — | foto ✓ |
| `kirmizi-biber` | Kırmızı biber (kapya) | fotoğraflı | — | foto ✓ |
| `brokoli` | Brokoli (haşlanmış) | fotoğraflı | — | foto ✓ |
| `karnabahar` | Karnabahar (haşlanmış) | fotoğraflı | — | foto ✓ |
| `kabak` | Kabak (çiğ/haşlanmış) | fotoğraflı | — | foto ✓ |
| `patlican-kozlenmis` | Patlıcan (közlenmiş/haşlanmış) | fotoğraflı | — | foto ✓ |
| `havuc` | Havuç | fotoğraflı | — | foto ✓ |
| `ispanak-cig` | Ispanak (çiğ) | fotoğraflı | — | foto ✓ |
| `sogan` | Soğan | fotoğraflı | — | foto ✓ |
| `mantar` | Mantar (çiğ/haşlanmış) | fotoğraflı | — | foto ✓ |
| `taze-fasulye-haslanmis` | Taze fasulye (haşlanmış) | fotoğraflı | — | foto ✓ |
| `bezelye` | Bezelye (haşlanmış) | fotoğraflı | — | foto ✓ |
| `misir-haslanmis` | Mısır (haşlanmış koçan) | fotoğraflı | — | foto ✓ |
| `patates-haslanmis` | Patates (haşlanmış) | fotoğraflı | — | foto ✓ |
| `firin-patates` | Fırın patates (az yağlı) | tarifli | — | tarif ✓, foto ✓ |
| `izgara-sebze` | Izgara/közlenmiş sebze (zeytinyağlı) | tarifli | — | tarif ✓, foto ✓ |
| `pancar` | Pancar (haşlanmış) | fotoğraflı | — | foto ✓ |
| `tursu` | Turşu (karışık) | fotoğraflı | — | foto ✓ |
| `avokado` | Avokado | fotoğraflı | — | foto ✓ |
| `semizotu` | Semizotu (çiğ) | fotoğraflı | — | foto ✓ |
| `maydanoz` | Maydanoz | fotoğraflı | — | foto ✓ |
| `dereotu` | Dereotu | fotoğraflı | — | foto ✓ |
| `sarimsak` | Sarımsak | fotoğraflı | — | foto ✓ |
| `patates-cig` | Patates (çiğ) | fotoğraflı | — | foto ✓ |
| `pirasa-cig` | Pırasa (çiğ) | fotoğraflı | — | foto ✓ |
| `patlican-cig` | Patlıcan (çiğ) | fotoğraflı | — | foto ✓ |
| `taze-fasulye-cig` | Taze fasulye (çiğ) | fotoğraflı | — | foto ✓ |
| `asma-yapragi-salamura` | Asma yaprağı (salamura, süzülmüş) | fotoğraflı | — | foto ✓ |
| `lahana-cig` | Beyaz lahana (çiğ) | fotoğraflı | — | foto ✓ |
| `balkabagi-cig` | Bal kabağı (çiğ) | fotoğraflı | — | foto ✓ |

## Meyve (23: 0 tarifli, 23 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `elma` | Elma | fotoğraflı | — | foto ✓ |
| `muz` | Muz | fotoğraflı | — | foto ✓ |
| `portakal` | Portakal | fotoğraflı | — | foto ✓ |
| `mandalina` | Mandalina | fotoğraflı | — | foto ✓ |
| `greyfurt` | Greyfurt | fotoğraflı | — | foto ✓ |
| `karpuz` | Karpuz | fotoğraflı | — | foto ✓ |
| `kavun` | Kavun | fotoğraflı | — | foto ✓ |
| `uzum` | Üzüm | fotoğraflı | — | foto ✓ |
| `cilek` | Çilek | fotoğraflı | — | foto ✓ |
| `kiraz` | Kiraz | fotoğraflı | — | foto ✓ |
| `visne` | Vişne | fotoğraflı | — | foto ✓ |
| `seftali` | Şeftali | fotoğraflı | — | foto ✓ |
| `armut` | Armut | fotoğraflı | — | foto ✓ |
| `ayva` | Ayva | fotoğraflı | — | foto ✓ |
| `incir` | İncir (taze) | fotoğraflı | — | foto ✓ |
| `kayisi` | Kayısı (taze) | fotoğraflı | — | foto ✓ |
| `erik` | Erik | fotoğraflı | — | foto ✓ |
| `kivi` | Kivi | fotoğraflı | — | foto ✓ |
| `nar` | Nar | fotoğraflı | — | foto ✓ |
| `kuru-kayisi` | Kuru kayısı | fotoğraflı | — | foto ✓ |
| `hurma` | Hurma | fotoğraflı | — | foto ✓ |
| `kuru-uzum` | Kuru üzüm | fotoğraflı | — | foto ✓ |
| `kuru-incir` | Kuru incir | fotoğraflı | — | foto ✓ |

## Süt Ürünleri (18: 2 tarifli, 16 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `sut-tam-yagli` | Süt (tam yağlı) | fotoğraflı | — | foto ✓ |
| `sut-yarim-yagli` | Süt (yarım yağlı) | fotoğraflı | — | foto ✓ |
| `sut-yagsiz` | Süt (yağsız / light) | fotoğraflı | — | foto ✓ |
| `kakaolu-sut` | Kakaolu süt | fotoğraflı | — | foto ✓ |
| `proteinli-sut` | Yüksek proteinli süt içeceği | fotoğraflı | — | foto ✓ |
| `yogurt-tam-yagli` | Yoğurt (tam yağlı) | fotoğraflı | — | foto ✓ |
| `yogurt-light` | Yoğurt (light / az yağlı) | fotoğraflı | — | foto ✓ |
| `suzme-yogurt` | Süzme yoğurt (tam yağlı) | fotoğraflı | — | foto ✓ |
| `suzme-yogurt-yagsiz` | Süzme yoğurt (yağsız / proteinli) | fotoğraflı | — | foto ✓ |
| `ayran` | Ayran | fotoğraflı | — | foto ✓ |
| `ayran-light` | Ayran (light) | fotoğraflı | — | foto ✓ |
| `kefir` | Kefir (sade) | fotoğraflı | — | foto ✓ |
| `cacik` | Cacık | tarifli | `cacik` | tarif ✓, foto ✓ |
| `haydari` | Haydari | tarifli | — | tarif ✓, foto ✓ |
| `krem-peynir` | Krem peynir | fotoğraflı | — | foto ✓ |
| `krem-peynir-light` | Krem peynir (light) | fotoğraflı | — | foto ✓ |
| `krema` | Krema (sıvı, %35) | fotoğraflı | — | foto ✓ |
| `mozzarella` | Mozzarella / pizza peyniri | fotoğraflı | — | foto ✓ |

## İçecekler (24: 0 tarifli, 24 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `cay-sekersiz` | Çay (şekersiz) | fotoğraflı | — | foto ✓ |
| `cay-sekerli` | Çay (1 küp şekerli) | fotoğraflı | — | foto ✓ |
| `turk-kahvesi-sade` | Türk kahvesi (sade) | fotoğraflı | — | foto ✓ |
| `turk-kahvesi-sekerli` | Türk kahvesi (orta şekerli) | fotoğraflı | — | foto ✓ |
| `filtre-kahve` | Filtre kahve / americano (sade) | fotoğraflı | — | foto ✓ |
| `latte` | Latte (tam yağlı süt) | fotoğraflı | — | foto ✓ |
| `latte-yagsiz` | Latte (yağsız süt) | fotoğraflı | — | foto ✓ |
| `kola` | Kola | fotoğraflı | — | foto ✓ |
| `kola-zero` | Kola (zero / light) | fotoğraflı | — | foto ✓ |
| `gazoz` | Gazoz / portakallı gazlı içecek | fotoğraflı | — | foto ✓ |
| `meyve-suyu` | Meyve suyu (nektar) | fotoğraflı | — | foto ✓ |
| `portakal-suyu` | Portakal suyu (taze sıkılmış) | fotoğraflı | — | foto ✓ |
| `soda` | Soda / maden suyu (sade) | fotoğraflı | — | foto ✓ |
| `meyveli-soda` | Meyveli soda | fotoğraflı | — | foto ✓ |
| `salgam` | Şalgam suyu | fotoğraflı | — | foto ✓ |
| `limonata` | Limonata (şekerli) | fotoğraflı | — | foto ✓ |
| `buzlu-cay` | Soğuk çay (hazır, şekerli) | fotoğraflı | — | foto ✓ |
| `enerji-icecegi` | Enerji içeceği | fotoğraflı | — | foto ✓ |
| `salep` | Salep (sütlü, şekerli) | fotoğraflı | — | foto ✓ |
| `boza` | Boza | fotoğraflı | — | foto ✓ |
| `bira` | Bira | fotoğraflı | — | foto ✓ |
| `raki` | Rakı | fotoğraflı | — | foto ✓ |
| `sarap-kirmizi` | Şarap (kırmızı) | fotoğraflı | — | foto ✓ |
| `sarap-beyaz` | Şarap (beyaz) | fotoğraflı | — | foto ✓ |

## Fast Food & Dışarıda (55: 25 tarifli, 30 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `lahmacun` | Lahmacun | tarifli | `lavas-lahmacun`* | tarif ✓, foto ✓ |
| `pide-kiymali` | Pide (kıymalı) | tarifli | — | tarif ✓, foto ✓ |
| `pide-kasarli` | Pide (kaşarlı) | tarifli | — | tarif ✓, foto ✓ |
| `pide-kusbasili` | Pide (kuşbaşılı) | tarifli | — | tarif ✓, foto ✓ |
| `durum-doner-et` | Dürüm döner (et) | fotoğraflı (döner şişi evde yapılmaz) | — | foto ✓ |
| `durum-doner-tavuk` | Dürüm döner (tavuk) | tarifli | `ev-tavuk-durum`* | tarif ✓, foto ✓ |
| `yarim-ekmek-doner` | Yarım ekmek döner | fotoğraflı (döner şişi evde yapılmaz) | — | foto ✓ |
| `pilav-ustu-doner` | Pilav üstü döner | fotoğraflı (döner şişi evde yapılmaz) | — | foto ✓ |
| `nohutlu-tavuklu-pilav` | Nohutlu tavuklu pilav (sokak) | tarifli | — | tarif ✓, foto ✓ |
| `hamburger` | Hamburger | tarifli | — | tarif ✓, foto ✓ |
| `cheeseburger` | Cheeseburger | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-burger` | Tavuk burger | tarifli | — | tarif ✓, foto ✓ |
| `islak-hamburger` | Islak hamburger | tarifli | — | tarif ✓, foto ✓ |
| `pizza-karisik` | Pizza (karışık) | tarifli | — | tarif ✓, foto ✓ |
| `pizza-margarita` | Pizza (margarita) | tarifli | — | tarif ✓, foto ✓ |
| `tost-kasarli` | Kaşarlı tost | tarifli | `peynirli-tost` | tarif ✓, foto ✓ |
| `tost-karisik` | Karışık tost | tarifli | — | tarif ✓, foto ✓ |
| `kumpir` | Kumpir (karışık) | tarifli | — | tarif ✓, foto ✓ |
| `patates-kizartmasi` | Patates kızartması | tarifli | — | tarif ✓, foto ✓ |
| `tavuk-nugget` | Tavuk nugget | tarifli | — | tarif ✓, foto ✓ |
| `sosisli-sandvic` | Sosisli sandviç | tarifli | — | tarif ✓, foto ✓ |
| `cig-kofte` | Çiğ köfte (etsiz) | tarifli | `cig-kofte-ev`* | tarif ✓, foto ✓ |
| `cig-kofte-durum` | Çiğ köfte dürüm | tarifli | `cig-kofte-ev`* | tarif ✓, foto ✓ |
| `midye-dolma` | Midye dolma | fotoğraflı (sokak ürünü) | — | foto ✓ |
| `kokorec` | Kokoreç (yarım ekmek) | fotoğraflı (sokak ürünü) | — | foto ✓ |
| `balik-ekmek` | Balık ekmek | tarifli | — | tarif ✓, foto ✓ |
| `tantuni` | Tantuni (dürüm) | tarifli | — | tarif ✓, foto ✓ |
| `kofte-ekmek` | Köfte ekmek | tarifli | — | tarif ✓, foto ✓ |
| `simit-tost` | Kaşarlı simit tost | tarifli | — | tarif ✓, foto ✓ |
| `durum-tavuk-sis` | Tavuk şiş dürüm | tarifli | `ev-tavuk-durum`* | tarif ✓, foto ✓ |
| `adana-porsiyon` | Adana kebap porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `adana-porsiyon-pilavli` | Adana kebap porsiyon (pilavlı) | fotoğraflı | — | foto bekliyor |
| `adana-durum` | Adana dürüm | fotoğraflı | — | foto bekliyor |
| `adana-ekmek` | Adana ekmek arası (yarım ekmek) | fotoğraflı | — | foto bekliyor |
| `urfa-porsiyon` | Urfa kebap porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `urfa-porsiyon-pilavli` | Urfa kebap porsiyon (pilavlı) | fotoğraflı | — | foto bekliyor |
| `urfa-durum` | Urfa dürüm | fotoğraflı | — | foto bekliyor |
| `urfa-ekmek` | Urfa ekmek arası (yarım ekmek) | fotoğraflı | — | foto bekliyor |
| `tavuk-sis-porsiyon` | Tavuk şiş porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `tavuk-sis-porsiyon-pilavli` | Tavuk şiş porsiyon (pilavlı) | fotoğraflı | — | foto bekliyor |
| `tavuk-sis-ekmek` | Tavuk şiş ekmek arası (yarım ekmek) | fotoğraflı | — | foto bekliyor |
| `kuzu-sis-porsiyon` | Kuzu şiş porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `kuzu-sis-porsiyon-pilavli` | Kuzu şiş porsiyon (pilavlı) | fotoğraflı | — | foto bekliyor |
| `kuzu-sis-durum` | Kuzu şiş dürüm | fotoğraflı | — | foto bekliyor |
| `ciger-porsiyon` | Ciğer şiş porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `ciger-durum` | Ciğer dürüm | fotoğraflı | — | foto bekliyor |
| `kanat-porsiyon` | Tavuk kanat porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `pirzola-porsiyon` | Kuzu pirzola porsiyon (lavaş, köz) | fotoğraflı | — | foto bekliyor |
| `kofte-porsiyon` | Izgara köfte porsiyon (pilav, köz) | fotoğraflı | — | foto bekliyor |
| `kofte-durum` | Köfte dürüm | fotoğraflı | — | foto bekliyor |
| `beyti-sarma` | Beyti sarma (yoğurtlu, domates soslu) | fotoğraflı | — | foto bekliyor |
| `ali-nazik` | Ali Nazik kebap | fotoğraflı | — | foto bekliyor |
| `tavuk-iskender` | Tavuk iskender | fotoğraflı | — | foto bekliyor |
| `yarim-ekmek-tavuk-doner` | Yarım ekmek tavuk döner | fotoğraflı | — | foto bekliyor |
| `pilav-ustu-tavuk-doner` | Pilav üstü tavuk döner | fotoğraflı | — | foto bekliyor |

## Tatlılar (27: 19 tarifli, 8 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `baklava` | Baklava (fıstıklı) | tarifli | — | tarif ✓, foto ✓ |
| `kunefe` | Künefe | tarifli | — | tarif ✓, foto ✓ |
| `kadayif` | Tel kadayıf (cevizli) | tarifli | — | tarif ✓, foto ✓ |
| `sekerpare` | Şekerpare | tarifli | — | tarif ✓, foto ✓ |
| `tulumba` | Tulumba tatlısı | tarifli | — | tarif ✓, foto ✓ |
| `revani` | Revani | tarifli | — | tarif ✓, foto ✓ |
| `sutlac` | Sütlaç | tarifli | `firin-sutlac-az-sekerli`* | tarif ✓, foto ✓ |
| `kazandibi` | Kazandibi | tarifli | — | tarif ✓, foto ✓ |
| `muhallebi` | Muhallebi | tarifli | — | tarif ✓, foto ✓ |
| `puding` | Puding (çikolatalı) | tarifli | — | tarif ✓, foto ✓ |
| `proteinli-puding` | Proteinli puding (ambalaj) | fotoğraflı | — | foto ✓ |
| `guellac` | Güllaç | tarifli | — | tarif ✓, foto ✓ |
| `asure` | Aşure | tarifli | — | tarif ✓, foto ✓ |
| `irmik-helvasi` | İrmik helvası | tarifli | — | tarif ✓, foto ✓ |
| `tahin-helvasi` | Tahin helvası | fotoğraflı | — | foto ✓ |
| `lokum` | Lokum (sade) | fotoğraflı | — | foto ✓ |
| `lokum-fistikli` | Lokum (fıstıklı) | fotoğraflı | — | foto ✓ |
| `dondurma` | Dondurma (sütlü/kaymaklı) | fotoğraflı | — | foto ✓ |
| `dondurma-meyveli` | Dondurma (meyveli sorbe) | fotoğraflı | — | foto ✓ |
| `cikolata-sutlu` | Çikolata (sütlü) | fotoğraflı | — | foto ✓ |
| `cikolata-bitter` | Çikolata (bitter %70) | fotoğraflı | — | foto ✓ |
| `kek` | Kek (sade) | tarifli | — | tarif ✓, foto ✓ |
| `kurabiye` | Kurabiye | tarifli | — | tarif ✓, foto ✓ |
| `profiterol` | Profiterol | tarifli | — | tarif ✓, foto ✓ |
| `trilece` | Trileçe | tarifli | — | tarif ✓, foto ✓ |
| `cheesecake` | Cheesecake | tarifli | — | tarif ✓, foto ✓ |
| `waffle` | Waffle (çikolatalı, meyveli) | tarifli | — | tarif ✓, foto ✓ |

## Kuruyemiş & Atıştırmalık (21: 0 tarifli, 21 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `findik` | Fındık | fotoğraflı | — | foto ✓ |
| `ceviz` | Ceviz içi | fotoğraflı | — | foto ✓ |
| `badem` | Badem | fotoğraflı | — | foto ✓ |
| `antep-fistigi` | Antep fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | foto ✓ |
| `yer-fistigi` | Yer fıstığı (kavrulmuş, tuzlu) | fotoğraflı | — | foto ✓ |
| `kaju` | Kaju | fotoğraflı | — | foto ✓ |
| `karisik-kuruyemis` | Karışık kuruyemiş | fotoğraflı | — | foto ✓ |
| `leblebi` | Leblebi (çifte kavrulmuş, tuzsuz) | fotoğraflı | — | foto ✓ |
| `leblebi-tuzlu` | Leblebi (tuzlu kavrulmuş) | fotoğraflı | — | foto ✓ |
| `ay-cekirdegi` | Ay çekirdeği (tuzlu, içi) | fotoğraflı | — | foto ✓ |
| `kabak-cekirdegi` | Kabak çekirdeği (içi) | fotoğraflı | — | foto ✓ |
| `cips` | Patates cipsi | fotoğraflı | — | foto ✓ |
| `kraker` | Kraker (tuzlu) | fotoğraflı | — | foto ✓ |
| `biskuvi` | Bisküvi (sade/petibör) | fotoğraflı | — | foto ✓ |
| `gofret` | Gofret (çikolatalı) | fotoğraflı | — | foto ✓ |
| `cikolatali-bar` | Çikolatalı bar (karamelli, fıstıklı) | fotoğraflı | — | foto ✓ |
| `protein-bar` | Protein bar | fotoğraflı | — | foto ✓ |
| `whey-protein` | Whey protein tozu | fotoğraflı | — | foto ✓ |
| `pirinc-patlagi` | Pirinç patlağı | fotoğraflı | — | foto ✓ |
| `patlamis-misir` | Patlamış mısır (yağlı, tuzlu) | fotoğraflı | — | foto ✓ |
| `patlamis-misir-sade` | Patlamış mısır (yağsız, sade) | fotoğraflı | — | foto ✓ |

## Yağ, Sos & Ek (18: 1 tarifli, 17 fotoğraflı)

| id | Ad | Tür | Hafif tarif | Durum |
|---|---|---|---|---|
| `zeytinyagi` | Zeytinyağı | fotoğraflı | — | foto ✓ |
| `ayicek-yagi` | Ayçiçek yağı | fotoğraflı | — | foto ✓ |
| `tereyagi` | Tereyağı | fotoğraflı | — | foto ✓ |
| `margarin` | Margarin | fotoğraflı | — | foto ✓ |
| `mayonez` | Mayonez | fotoğraflı | — | foto ✓ |
| `mayonez-light` | Mayonez (light) | fotoğraflı | — | foto ✓ |
| `ketcap` | Ketçap | fotoğraflı | — | foto ✓ |
| `hardal` | Hardal | fotoğraflı | — | foto ✓ |
| `soya-sosu` | Soya sosu | fotoğraflı | — | foto ✓ |
| `seker` | Şeker (toz/küp) | fotoğraflı | — | foto ✓ |
| `tahin` | Tahin | fotoğraflı | — | foto ✓ |
| `fistik-ezmesi` | Fıstık ezmesi | fotoğraflı | — | foto ✓ |
| `nar-eksisi` | Nar ekşisi | fotoğraflı | — | foto ✓ |
| `domates-salcasi` | Domates salçası | fotoğraflı | — | foto ✓ |
| `biber-salcasi` | Biber salçası | fotoğraflı | — | foto ✓ |
| `acili-ezme` | Acılı ezme | tarifli | — | tarif ✓, foto ✓ |
| `limon-suyu` | Limon suyu | fotoğraflı | — | foto ✓ |
| `tuz` | Tuz | fotoğraflı | — | foto ✓ |

## Hafif tarifler (kapak fotoğrafı, G3/G4)

Tarif kendisi zaten tarifli; yalnız kapak fotoğrafı gerekir. Aynı yemeğin kaydıyla aynı fotoğraf kullanılabilir (ör. `kisir` tarifi ve `kisir` kaydı).

| Tarif id | Ad | Tür | Kayıt bağı | Durum |
|---|---|---|---|---|
| `menemen` | Menemen (1 tatlı kaşığı yağ) | kahvalti | `menemen` | foto ✓ |
| `yulaf-lapasi` | Muzlu cevizli yulaf lapası | kahvalti | `yulaf-lapasi`, `yulafli-kahvalti-kasesi` | foto ✓ |
| `sebzeli-omlet` | Ispanaklı mantarlı omlet | kahvalti | `omlet-sade`, `omlet-peynirli` | foto ✓ |
| `lorlu-tabak` | Lorlu kahvaltı tabağı | kahvalti | — | foto ✓ |
| `klasik-hafif` | Klasik kahvaltı (hafif) | kahvalti | — | foto ✓ |
| `suzme-kase` | Çilekli süzme yoğurt kasesi | kahvalti | — | foto ✓ |
| `ispanakli-yumurta` | Ispanaklı yumurta | kahvalti | — | foto ✓ |
| `peynirli-tost` | Tam buğday peynirli tost | kahvalti | `tost-kasarli` | foto ✓ |
| `firin-mucver` | Fırında mücver | kahvalti | `mucver` | foto ✓ |
| `yumurtali-durum` | Yumurtalı lavaş dürüm | kahvalti | — | foto ✓ |
| `firin-borek-ispanak`* | Fırında ıspanaklı lorlu börek | kahvalti | `ispanakli-borek` | foto ✓ |
| `lavas-gozleme`* | Tavada lavaş gözleme (peynirli ıspanaklı) | kahvalti | `gozleme-ispanakli`, `gozleme-peynirli` | foto ✓ |
| `cilbir-hafif`* | Çılbır (hafif) | kahvalti | — | foto ✓ |
| `mercimek-corbasi` | Mercimek çorbası (az yağlı) | ana | `mercimek-corbasi` | foto ✓ |
| `firin-karniyarik` | Fırında karnıyarık | ana | `karniyarik` | foto ✓ |
| `taze-fasulye` | Zeytinyağlı taze fasulye (2 yk yağ) | ana | `zeytinyagli-taze-fasulye`, `etli-taze-fasulye` | foto ✓ |
| `tavuk-sote` | Mantarlı tavuk sote | ana | `tavuk-sote` | foto ✓ |
| `mercimek-koftesi` | Mercimek köftesi | ana | `mercimek-koftesi` | foto ✓ |
| `firin-kofte` | Fırında köfte ve sebze | ana | `izgara-kofte` | foto ✓ |
| `tavuklu-bulgur` | Tavuklu bulgur pilavı | ana | `tavuklu-pilav-ev` | foto ✓ |
| `ton-salata` | Ton balıklı nohutlu salata | ana | — | foto ✓ |
| `firin-tavuk` | Fırında tavuk ve sebze | ana | `firin-tavuk-sebzeli`, `firin-tavuk-patates` | foto ✓ |
| `nohut-yemegi` | Nohut yemeği (etsiz) | ana | `nohut-yemegi` | foto ✓ |
| `kuru-fasulye` | Kuru fasulye (az yağlı) | ana | `kuru-fasulye` | foto ✓ |
| `yesil-mercimek` | Bulgurlu yeşil mercimek | ana | `yesil-mercimek-yemegi` | foto ✓ |
| `tavuk-salata` | Izgara tavuklu salata | ana | — | foto ✓ |
| `firin-somon` | Fırında somon ve brokoli | ana | — | foto ✓ |
| `levrek-bugulama` | Levrek buğulama | ana | — | foto ✓ |
| `kiymali-ispanak` | Kıymalı ıspanak (az yağlı) | ana | `ispanak-kiymali` | foto ✓ |
| `zeytinyagli-pirasa` | Zeytinyağlı pırasa | ana | `zeytinyagli-pirasa` | foto ✓ |
| `karnabahar-nohut` | Fırında karnabahar ve nohut | ana | — | foto ✓ |
| `tavuk-sis` | Yoğurtlu tavuk şiş (fırın) | ana | `tavuk-sis` | foto ✓ |
| `etli-turlu` | Etli türlü (hafif) | ana | `turlu` | foto ✓ |
| `tavuklu-sebze-corbasi` | Tavuklu sebze çorbası | ana | `sebze-corbasi` | foto ✓ |
| `ton-makarna` | Ton balıklı makarna salatası | ana | — | foto ✓ |
| `yayla-corbasi` | Yayla çorbası (light) | ana | `yayla-corbasi` | foto ✓ |
| `barbunya-pilaki` | Barbunya pilaki | ana | `barbunya` | foto ✓ |
| `lavas-lahmacun`* | Lavaş lahmacun (ev usulü) | ana | `lahmacun` | foto ✓ |
| `ev-mantisi-hafif`* | Ev mantısı (tam buğday, hafif sos) | ana | `manti` | foto ✓ |
| `zeytinyagli-sarma-hafif`* | Zeytinyağlı yaprak sarma (2 yk yağ) | ana | `zeytinyagli-sarma` | foto ✓ |
| `biber-dolma-etli`* | Etli biber dolması (az pirinçli) | ana | `biber-dolma` | foto ✓ |
| `lahana-sarma-etli`* | Etli lahana sarması | ana | `lahana-sarmasi` | foto ✓ |
| `imam-bayildi-firin`* | Fırında imam bayıldı (kızartmasız) | ana | `imam-bayildi` | foto ✓ |
| `ezogelin-hafif`* | Ezogelin çorbası | ana | `ezogelin` | foto ✓ |
| `ev-tavuk-durum`* | Ev usulü tavuk dürüm | ana | `durum-doner-tavuk`, `durum-tavuk-sis` | foto ✓ |
| `hunkar-hafif`* | Hünkâr beğendi (hafif beğendi) | ana | `hunkar-begendi` | foto ✓ |
| `izmir-kofte-firin`* | Fırında İzmir köfte | ana | — | foto ✓ |
| `tas-kebabi-hafif`* | Tas kebabı (patatesli) | ana | `tas-kebabi` | foto ✓ |
| `musakka-firin`* | Fırında musakka (kızartmasız) | ana | `musakka` | foto ✓ |
| `cig-kofte-ev`* | Ev yapımı etsiz çiğ köfte | ana | `cig-kofte`, `cig-kofte-durum` | foto ✓ |
| `elmali-yogurt` | Tarçınlı elmalı yoğurt | ara | — | foto ✓ |
| `leblebi-mandalina` | Leblebi ve mandalina | ara | — | foto ✓ |
| `humus-havuc` | Humus ve havuç çubukları | ara | — | foto ✓ |
| `kefir-badem` | Kefir ve badem | ara | — | foto ✓ |
| `cilekli-kefir` | Çilekli kefir smoothie | ara | — | foto ✓ |
| `peynirli-ekmek` | Peynirli domatesli ekmek | ara | — | foto ✓ |
| `yumurta-salatalik` | Haşlanmış yumurta ve salatalık | ara | — | foto ✓ |
| `suzme-cevizli` | Ballı cevizli süzme yoğurt | ara | — | foto ✓ |
| `firin-sutlac-az-sekerli`* | Fırın sütlaç (az şekerli) | ara | `sutlac` | foto ✓ |
| `kabak-tatlisi-az-sekerli`* | Kabak tatlısı (az şekerli, cevizli) | ara | — | foto ✓ |
| `firin-elma`* | Fırında tarçınlı elma | ara | — | foto ✓ |
| `yan-ekmek` | Tam buğday ekmeği (1 dilim) | yan | — | foto ✓ |
| `bulgur-pilavi` | Bulgur pilavı (az yağlı) | yan | `bulgur-pilavi` | foto ✓ |
| `coban-salata` | Çoban salata (1 tatlı kaşığı yağ) | yan | `coban-salata` | foto ✓ |
| `cacik` | Cacık | yan | `cacik` | foto ✓ |
| `yogurt-kase` | Yoğurt (1 kase, light) | yan | — | foto ✓ |
| `yesil-salata` | Limonlu yeşil salata | yan | — | foto ✓ |
| `semizotu` | Yoğurtlu semizotu | yan | — | foto ✓ |
| `kisir` | Kısır | yan | `kisir` | foto ✓ |
| `yan-elma` | Elma (1 adet) | yan | — | foto ✓ |
| `yan-mandalina` | Mandalina (1 adet) | yan | — | foto ✓ |
| `yan-sogus` | Domates ve salatalık | yan | — | foto ✓ |
| `yan-zeytin` | Yeşil zeytin (5 adet) | yan | — | foto ✓ |
| `yan-yumurta` | Haşlanmış yumurta (1 adet) | yan | — | foto ✓ |
| `yan-peynir` | Beyaz peynir (light, 1 dilim) | yan | — | foto ✓ |
| `yan-ayran` | Ayran (1 bardak) | yan | — | foto ✓ |
| `yan-pirinc` | Sade pirinç (az tuzlu haşlama) | yan | — | foto ✓ |
| `yan-patates` | Haşlanmış patates (1 adet) | yan | — | foto ✓ |
| `yan-muz` | Muz (1 adet) | yan | — | foto ✓ |
| `yan-sut` | Süt (1 bardak, yarım yağlı) | yan | — | foto ✓ |
| `yan-ceviz` | Ceviz (3 adet) | yan | — | foto ✓ |
| `yan-kayisi` | Kuru kayısı (4 adet) | yan | — | foto ✓ |
| `yan-badem` | Badem (10 adet) | yan | — | foto ✓ |
