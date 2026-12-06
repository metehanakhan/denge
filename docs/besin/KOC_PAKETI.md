# Koç paketi: popüler hafif tarifler, 30 günlük rutin, mutfak dersleri (koordinatör, 6 Aralık 2026)

Kullanıcının isteği (6 Aralık 00:40–00:41): "popüler tarifleri diyet için gerçek verilerle büyük hassasiyetle araştır; öğretici, bilgi dolu bir uygulama olsun; uygulama benim koçum olsun" ve "1 haftalık besinimin yanı sıra 1 aylık rutinimi (su, adım, spor günü, dinlenme günü) mükemmeliyetle hazırla".

**Gizlilik:** Bu belgede ve yapılacak işte kullanıcının gerçek ölçüleri yok. Plan her zaman profilden hesaplanır. Örnekler yalnız `tools/profiller.mjs` profilleriyle çekilir.

## 0. Bilimsel dayanaklar (uygulamadaki kuralların kaynağı)
| Kural | Değer | Kaynak |
|---|---|---|
| Kilo verme hızı | Günde 500–600 kcal açık → haftada yaklaşık 0,5 kg. 800 kcal/gün altı diyetler yalnız uzman gözetiminde. | NICE (CG189 / NG246) ve İngiltere klinik pratiği |
| Kilo korunması | Kilo veren kişi geri almamak için günde 60–90 dk harekete ihtiyaç duyabilir. | NICE NG246 1.15 |
| Protein | Açık dönemde 1,2–1,5 g/kg kas kaybını azaltır. Uygulamadaki Y4 kademeli protein bu aralıkta kalmalı. | Kilo kaybında protein derlemeleri (PMC4892287; PubMed 23446962, 39002131) |
| Hareket | Haftada 150–300 dk orta şiddette aerobik ve en az 2 gün kas güçlendirme. | DSÖ 2020 hareket rehberi |
| Adım | 60 yaş altında günlük adım arttıkça ölüm riski 8.000–10.000 adıma kadar düşer, 60 yaş üstünde 6.000–8.000'e kadar. 10.000 kuralı bilimsel değil. | Paluch ve ark., Lancet Public Health 2022 |
| Su | Yeterli alım (yiyecek dahil) kadın 2,0 L, erkek 2,5 L. Uygulamanın `suHedefi` (referans kilo × 35 ml, 2–3,5 L, hareket eki) bununla uyumlu; değişmez. | EFSA 2010 |
| Tuz | Günde 5 g'ı aşmamalı (≈2.000 mg sodyum). | TÜBER 2022, DSÖ |
| Lif | Günde 25 g. | EFSA 2010 |
| Besin değerleri | TürKomp (ulusal veri tabanı) ve USDA FoodData Central. Uygulamanın `foods.js`'i bu iki kaynaktan. | foods.js başlığı |

## 1. Popüler hafif tarifler (19 tarif)
- **Nasıl hesaplandı:** Değerler `foods.js`'in kendi 100 g değerleriyle, tarif malzemelerinden betikle hesaplandı. Yeni dört malzeme USDA'dan alındı (tablonun altında).
- **Uygulamada:** Değerler elle yazılmaz. `tarifler.js` → `tarifHesapla` aynı sonucu üretmeli. **Kabul:** birim testi, her tarif için porsiyon kcal'ini bu tablonun ±2 kcal içinde bulur.
- **Sodyum:** Eklenen tuz dahil değil. Uygulamadaki tarifin `tuz` alanıyla eklenir; varsayılan çay kaşığının yarısı, kullanıcı değiştirebilir.
- **Karşılaştırma sütunu:** Bu sütun, tarif kartındaki öğretici "neden hafif" satırının verisidir. Kartta tek cümle olur, örneğin "Dükkândakinden 205 kcal az: tavuk yağsız marine edildi". Klasik sürüm aynı tablodan hesaplanır; varsayım varsa notta yazılıdır.
- **Dürüstlük:** Lavaş lahmacun ve ev çiğ köftesi dükkândakinden daha düşük kalorili değil. Kart bunu açıkça söyler ve dersi adete ya da dürüme bağlar. Uydurma "hafif" etiketi yok.

| Tarif | Tür | Porsiyon | kcal | Protein g | Karb. g | Yağ g | Lif g | Sodyum mg | Karşılaştırma (aynı veriden) |
|---|---|---|---|---|---|---|---|---|---|
| Fırında ıspanaklı lorlu börek | Kahvaltı | 1/8 | 165 | 9 | 18.3 | 5.7 | 1.7 | 258 | klasik tarif: 4–5 yemek kaşığı yağ ve tam yağlı peynir: 264 kcal (−99) |
| Tavada lavaş gözleme (peynirli ıspanaklı) | Kahvaltı | 1/1 | 279 | 14.8 | 34.3 | 9 | 2.4 | 780 | pazar gözlemesi: kalın hamur, tereyağı sürülerek: 636 kcal (−357) |
| Çılbır (hafif) | Kahvaltı | 1/1 | 329 | 21.5 | 22.2 | 16.6 | 2 | 335 | klasik: tam yağlı yoğurt, 1,5 yemek kaşığı tereyağı, 2 dilim beyaz ekmek: 553 kcal (−224) |
| Lavaş lahmacun (ev usulü) | Ana yemek | 1/1 | 302 | 16 | 38.8 | 9 | 3 | 432 | dükkân lahmacunu, 1 adet: 282 kcal (+20) |
| Ev mantısı (tam buğday, hafif sos) | Ana yemek | 1/4 | 414 | 22.1 | 55.3 | 13.1 | 7.4 | 148 | lokanta mantısı, 1 porsiyon: 475 kcal (−61) |
| Zeytinyağlı yaprak sarma (2 yk yağ) | Ana yemek | 1/6 | 166 | 3.4 | 26.8 | 5.3 | 1.1 | eksik* | klasik: yarım su bardağı zeytinyağı: 273 kcal (−107) |
| Etli biber dolması (az pirinçli) | Ana yemek | 1/5 | 214 | 11.9 | 18.6 | 9.9 | 2.8 | 76 | ev yemeği tablosu, 2 adet: 312 kcal (−98) |
| Etli lahana sarması | Ana yemek | 1/5 | 217 | 12.2 | 20.4 | 9.8 | 3.6 | 92 | ev yemeği tablosu, 1 porsiyon: 325 kcal (−108) |
| Fırında imam bayıldı (kızartmasız) | Ana yemek | 1/4 | 157 | 3.6 | 20.4 | 8.2 | 8 | 13 | ev yemeği tablosu (kızartılmış), 1 porsiyon: 325 kcal (−168) |
| Ezogelin çorbası | Ana yemek | 1/6 | 157 | 7.4 | 25.7 | 3.2 | 4.4 | 64 | lokanta kasesi: 188 kcal (−31) |
| Ev usulü tavuk dürüm | Ana yemek | 1/1 | 383 | 37 | 38.7 | 8 | 2.8 | 386 | dükkân tavuk dürüm, 1 adet: 588 kcal (−205) |
| Hünkâr beğendi (hafif beğendi) | Ana yemek | 1/5 | 296 | 24.7 | 22.7 | 13 | 7.6 | 179 | lokanta porsiyonu: 495 kcal (−199) |
| Fırında İzmir köfte | Ana yemek | 1/5 | 291 | 18 | 21.4 | 14.5 | 3.3 | 126 | klasik: köfte ve patates kızartılarak (yaklaşık 60 g yağ çeker varsayımıyla): 379 kcal (−88) |
| Tas kebabı (patatesli) | Ana yemek | 1/4 | 269 | 23.7 | 19.5 | 11 | 3.3 | 117 | lokanta porsiyonu (patatessiz): 375 kcal (−106) |
| Fırında musakka (kızartmasız) | Ana yemek | 1/5 | 216 | 13.6 | 13.2 | 12.5 | 5.7 | 83 | ev yemeği tablosu (kızartılmış patlıcan), 1 porsiyon: 350 kcal (−134) |
| Ev yapımı etsiz çiğ köfte | Ana yemek | 1/5 | 240 | 7.2 | 45 | 4.9 | 10.4 | 279 | çiğ köfteci, 1 porsiyon (dürümsüz): 240 kcal (−0) |
| Fırın sütlaç (az şekerli) | Tatlı / ara öğün | 1/6 | 158 | 6.3 | 27.3 | 2.6 | 0.2 | 74 | klasik: tam yağlı süt, 1 su bardağına yakın şeker: 241 kcal (−83) |
| Kabak tatlısı (az şekerli, cevizli) | Tatlı / ara öğün | 1/6 | 87 | 1.5 | 17 | 2.3 | 0.7 | 1 | klasik: kabağın üçte biri kadar şeker: 188 kcal (−101) |
| Fırında tarçınlı elma | Tatlı / ara öğün | 1/2 | 154 | 3.2 | 30 | 3.9 | 4.7 | 27 | — |

### Tarif ayrıntıları

#### Fırında ıspanaklı lorlu börek (`firin-borek-ispanak`, 8 porsiyon, ~45 dk)
- Malzeme: `yufka` 240 g (2 yufka); `ispanak-cig` 400 g (1 bağ); `lor-yagsiz` 200 g (1 kase); `haslanmis-yumurta` 100 g (2 yumurta); `sut-yarim-yagli` 150 g (3/4 su bardağı); `zeytinyagi` 15 g (1 yemek kaşığı)
- Neden hafif: Yağ sosa değil fırçayla sürülür; peynirin yerine yağsız lor girer. Yağ 4 kaşıktan 1 kaşığa iner.
- Yapılışı: 1) Ispanağı doğra, suyunu sık; lor ve tuzla karıştır. 2) Yumurta, süt ve yağı çırp. 3) Yufkaları kat kat sosla sür, harcı arasına yay; 180 °C fırında 35 dakika pişir.
- Klasik karşılaştırma malzemesi: `yufka` 240 g; `ispanak-cig` 400 g; `beyaz-peynir` 200 g; `haslanmis-yumurta` 100 g; `sut-tam-yagli` 150 g; `ayicek-yagi` 60 g

#### Tavada lavaş gözleme (peynirli ıspanaklı) (`lavas-gozleme`, 1 porsiyon, ~10 dk)
- Malzeme: `lavas` 60 g (1 lavaş); `beyaz-peynir-light` 40 g (1 küçük dilim); `ispanak-cig` 50 g (1 avuç); `zeytinyagi` 3 g (birkaç damla)
- Neden hafif: Hazır ince lavaş hamur açmayı ve tereyağını gereksiz kılar; yapışmaz tavada birkaç damla yağ yeter.
- Yapılışı: 1) Lavaşın yarısına peynir ve doğranmış ıspanağı yay, ikiye katla. 2) Yapışmaz tavada iki yüzünü 2’şer dakika kızart, üstüne birkaç damla yağ sür.
- Klasik karşılaştırma malzemesi: `yufka` 120 g; `beyaz-peynir` 60 g; `ispanak-cig` 50 g; `tereyagi` 15 g

#### Çılbır (hafif) (`cilbir-hafif`, 1 porsiyon, ~10 dk)
- Malzeme: `haslanmis-yumurta` 100 g (2 yumurta); `yogurt-light` 150 g (1 kase); `sarimsak` 3 g (1 diş); `tereyagi` 5 g (1 tatlı kaşığı); `tam-bugday-ekmek` 30 g (1 dilim)
- Neden hafif: Pul biberli tereyağı lezzetin kendisi, ama bir tatlı kaşığı yeter. Yoğurt light, ekmek tam buğday ve tek dilim.
- Yapılışı: 1) Sarımsaklı yoğurdu kaseye yay. 2) Yumurtaları sirkeli kaynar suda 3 dakika poşe et, yoğurdun üstüne al. 3) Tereyağını pul biberle erit, üstüne gezdir.
- Klasik karşılaştırma malzemesi: `haslanmis-yumurta` 100 g; `yogurt-tam-yagli` 150 g; `sarimsak` 3 g; `tereyagi` 20 g; `beyaz-ekmek` 60 g

#### Lavaş lahmacun (ev usulü) (`lavas-lahmacun`, 1 porsiyon, ~15 dk)
- Malzeme: `lavas` 60 g (1 lavaş); `dana-kiyma-cig` 50 g (2 yemek kaşığı); `domates` 40 g (yarım domates); `yesil-biber` 20 g (1 sivri biber); `sogan` 20 g (çeyrek soğan); `biber-salcasi` 5 g (1 tatlı kaşığı); `maydanoz` 10 g (birkaç dal); `limon-suyu` 10 g (yarım limon)
- Neden hafif: Kalorisi dükkân lahmacunuyla aynı ama daha fazla protein ve sebze, daha az tuz içerir. Asıl ders adette: 3 lahmacun yerine 1 lahmacun ve bir kase cacık.
- Yapılışı: 1) Kıyma, ince doğranmış domates, biber, soğan, salça ve baharatı yoğur. 2) Harcı lavaşın üstüne ince ve eşit sür. 3) 220 °C fırında 6–8 dakika, kenarlar kızarınca çıkar.
- Karşılaştırma: `lahmacun` 120 g

#### Ev mantısı (tam buğday, hafif sos) (`ev-mantisi-hafif`, 4 porsiyon, ~60 dk)
- Malzeme: `tam-bugday-unu` 260 g (2 su bardağı); `haslanmis-yumurta` 50 g (1 yumurta); `dana-kiyma-cig` 150 g (150 g); `sogan` 60 g (1 küçük soğan); `yogurt-light` 480 g (4 kase); `sarimsak` 8 g (2 diş); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 15 g (1 yemek kaşığı)
- Neden hafif: Hamur tam buğday unundan; sos tereyağı yerine bir kaşık zeytinyağı ve salçayla yapılır. Yoğurt bol ve light: porsiyonun yarısı yoğurt.
- Yapılışı: 1) Un, yumurta, su ve tuzla sert hamur yoğur, 20 dakika dinlendir. 2) İnce aç, küçük kareler kes; kıyma ve rendelenmiş soğandan harcı koy, kapat. 3) Kaynar tuzlu suda 8–10 dakika haşla; sarımsaklı yoğurt ve salçalı yağla servis et.
- Karşılaştırma: `manti` 250 g

#### Zeytinyağlı yaprak sarma (2 yk yağ) (`zeytinyagli-sarma-hafif`, 6 porsiyon, ~90 dk)
- Malzeme: `asma-yapragi-salamura` 150 g (yaklaşık 40 yaprak); `pirinc-cig` 150 g (1 kahve fincanından az); `sogan` 200 g (2 soğan); `zeytinyagi` 27 g (2 yemek kaşığı); `domates` 60 g (yarım domates); `limon-suyu` 30 g (1 limon); `maydanoz` 20 g (yarım demet)
- Neden hafif: Sarmanın kalorisinin büyük kısmı yağdan gelir. 2 kaşık yağ yeterli parlaklığı verir; limon ve bol nane lezzeti taşır.
- Yapılışı: 1) Yaprakları haşla, salamuranın tuzu için yıka. 2) Soğanı yağda kavur, pirinç, domates, baharat ve maydanozla iç hazırla. 3) İnce sar, tencereye diz; üstüne su ve limon ekle, kısık ateşte 40 dakika pişir.
- Klasik karşılaştırma malzemesi: `asma-yapragi-salamura` 150 g; `pirinc-cig` 150 g; `sogan` 200 g; `zeytinyagi` 100 g; `domates` 60 g; `limon-suyu` 30 g; `maydanoz` 20 g

#### Etli biber dolması (az pirinçli) (`biber-dolma-etli`, 5 porsiyon, ~60 dk)
- Malzeme: `yesil-biber` 500 g (10 dolmalık biber); `dana-kiyma-cig` 250 g (250 g); `pirinc-cig` 70 g (yarım çay bardağı); `sogan` 100 g (1 soğan); `domates` 200 g (2 domates); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 10 g (2 tatlı kaşığı)
- Neden hafif: İçin çoğu et ve domates, pirinç azdır; yağı kıymanın kendi yağı karşılar.
- Yapılışı: 1) Kıyma, pirinç, rendelenmiş soğan ve domatesi baharatla yoğur. 2) Biberleri doldur, domates dilimiyle kapat. 3) Salçalı su ekle, kısık ateşte 40 dakika pişir.
- Karşılaştırma: `biber-dolma` 240 g

#### Etli lahana sarması (`lahana-sarma-etli`, 5 porsiyon, ~75 dk)
- Malzeme: `lahana-cig` 600 g (1 orta lahana); `dana-kiyma-cig` 250 g (250 g); `pirinc-cig` 70 g (yarım çay bardağı); `sogan` 100 g (1 soğan); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 10 g (2 tatlı kaşığı)
- Neden hafif: Lahana yaprağı 100 g’da 25 kcal: sarmanın büyük hacmi neredeyse kalorisiz.
- Yapılışı: 1) Lahana yapraklarını kaynar suda yumuşat, kalın damarlarını çıkar. 2) İçi hazırla, yaprakları sar, tencereye diz. 3) Salçalı su ekle, kısık ateşte 45 dakika pişir; yoğurtla servis et.
- Karşılaştırma: `lahana-sarmasi` 250 g

#### Fırında imam bayıldı (kızartmasız) (`imam-bayildi-firin`, 4 porsiyon, ~60 dk)
- Malzeme: `patlican-cig` 800 g (4 patlıcan); `sogan` 200 g (2 soğan); `domates` 300 g (3 domates); `sarimsak` 15 g (4 diş); `zeytinyagi` 30 g (2 yemek kaşığı); `maydanoz` 20 g (yarım demet)
- Neden hafif: Patlıcan kızartılınca süngergibi yağ çeker. Fırında yumuşatılan patlıcana yağ yalnız harçtan girer.
- Yapılışı: 1) Patlıcanları alacalı soy, fırça ile az yağ sürüp 200 °C’de 20 dakika yumuşat. 2) Soğan ve sarımsağı kalan yağda soldur, domates ve maydanozu ekle. 3) Patlıcanları yar, harcı doldur, az suyla 25 dakika daha pişir. Soğuk servis edilir.
- Karşılaştırma: `imam-bayildi` 250 g

#### Ezogelin çorbası (`ezogelin-hafif`, 6 porsiyon, ~40 dk)
- Malzeme: `kirmizi-mercimek-cig` 150 g (1 su bardağı); `bulgur-cig` 40 g (3 yemek kaşığı); `pirinc-cig` 20 g (1,5 yemek kaşığı); `sogan` 100 g (1 soğan); `domates-salcasi` 15 g (1 yemek kaşığı); `biber-salcasi` 10 g (1 tatlı kaşığı); `zeytinyagi` 15 g (1 yemek kaşığı)
- Neden hafif: Mercimek ve bulgur lif ve protein verir: bir kase uzun süre tok tutar. Naneli yağ yerine kuru nane serpilir.
- Yapılışı: 1) Soğanı yağda soldur, salçaları ekle. 2) Yıkanmış mercimek, bulgur, pirinç ve 1,5 litre sıcak suyu ekle, 30 dakika pişir. 3) Kuru nane ve pul biberle servis et; ezmeden de olur.
- Karşılaştırma: `ezogelin` 250 g

#### Ev usulü tavuk dürüm (`ev-tavuk-durum`, 1 porsiyon, ~20 dk)
- Malzeme: `tavuk-gogsu-cig` 130 g (yarım göğüs); `yogurt-light` 30 g (2 yemek kaşığı (marine)); `lavas` 60 g (1 lavaş); `domates` 60 g (yarım domates); `marul` 30 g (2 yaprak); `sogan` 20 g (birkaç halka); `zeytinyagi` 3 g (birkaç damla)
- Neden hafif: Yoğurtlu baharatlı marine, döner tadını yağsız verir. Sos yerine domates ve sumaklı soğan.
- Yapılışı: 1) Tavuğu ince şeritle; yoğurt, salça, kimyon ve kekikle 15 dakika marine et. 2) Kızgın tavada az yağla 6–7 dakika pişir. 3) Lavaşa sebzelerle sar.
- Karşılaştırma: `durum-doner-tavuk` 280 g

#### Hünkâr beğendi (hafif beğendi) (`hunkar-hafif`, 5 porsiyon, ~90 dk)
- Malzeme: `dana-kusbasi-cig` 400 g (400 g); `sogan` 100 g (1 soğan); `domates` 200 g (2 domates); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 10 g (2 tatlı kaşığı); `patlican-cig` 1000 g (4 büyük patlıcan (közlenecek)); `sut-yarim-yagli` 300 g (1,5 su bardağı); `tam-bugday-unu` 30 g (2 yemek kaşığı); `kasar-light` 40 g (2 dilim); `tereyagi` 10 g (2 tatlı kaşığı)
- Neden hafif: Beğendi tam yağlı süt, bol tereyağı ve kaşarla yapılır; burada yarım yağlı süt, 2 tatlı kaşığı tereyağı ve light kaşar.
- Yapılışı: 1) Eti soğanla kendi suyunda pişir; domates, salça ve yağı ekleyip 60 dakika kısık ateşte pişir. 2) Patlıcanları közle, kabuğunu soy, ince doğra. 3) Tereyağında unu kavur, sütü ekle, koyulaşınca patlıcan ve kaşarı karıştır. Beğendinin üstüne et.
- Karşılaştırma: `hunkar-begendi` 300 g

#### Fırında İzmir köfte (`izmir-kofte-firin`, 5 porsiyon, ~60 dk)
- Malzeme: `dana-kiyma-cig` 400 g (400 g); `galeta` 20 g (2 yemek kaşığı galeta unu); `sogan` 50 g (yarım soğan); `patates-cig` 400 g (3 patates); `yesil-biber` 150 g (6 sivri biber); `domates` 300 g (3 domates); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 10 g (2 tatlı kaşığı)
- Neden hafif: Köfte ve patates kızartılmaz, fırında pişer. Kalorinin farkı tamamen kızartma yağından gelir.
- Yapılışı: 1) Kıyma, galeta, rendelenmiş soğan ve baharatla köfte yoğur, parmak köfte yap. 2) Köfte, patates dilimleri ve biberi tepsiye diz. 3) Salçalı domates sosunu dök, 200 °C fırında 40 dakika pişir.
- Klasik karşılaştırma malzemesi: `dana-kiyma-cig` 400 g; `galeta` 20 g; `sogan` 50 g; `patates-cig` 400 g; `ayicek-yagi` 60 g; `yesil-biber` 150 g; `domates` 300 g; `domates-salcasi` 15 g

#### Tas kebabı (patatesli) (`tas-kebabi-hafif`, 4 porsiyon, ~90 dk)
- Malzeme: `dana-kusbasi-cig` 400 g (400 g); `sogan` 150 g (2 soğan); `domates` 300 g (3 domates); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 10 g (2 tatlı kaşığı); `patates-cig` 300 g (2 patates)
- Neden hafif: Et kendi yağında ve suyunda pişer, yağ eklemeye neredeyse gerek yok. Patates tabağı doyurur.
- Yapılışı: 1) Eti kendi suyunu çekene kadar kavur, soğanı ekle. 2) Domates, salça ve sıcak suyu ekle, kısık ateşte 60 dakika pişir. 3) Küp patatesi ekle, 20 dakika daha pişir.
- Karşılaştırma: `tas-kebabi` 250 g

#### Fırında musakka (kızartmasız) (`musakka-firin`, 5 porsiyon, ~70 dk)
- Malzeme: `patlican-cig` 700 g (3 patlıcan); `dana-kiyma-cig` 300 g (300 g); `sogan` 100 g (1 soğan); `domates` 300 g (3 domates); `yesil-biber` 100 g (4 biber); `domates-salcasi` 15 g (1 yemek kaşığı); `zeytinyagi` 15 g (1 yemek kaşığı)
- Neden hafif: Patlıcan dilimleri fırında yumuşatılır; kızartmanın yağını hiç almaz.
- Yapılışı: 1) Patlıcanı dilimle, tuzlu suda beklet, kurula, fırça ile az yağ sürüp 200 °C’de 20 dakika pişir. 2) Kıymayı soğan, biber, domates ve salçayla pişir. 3) Patlıcan ve harcı kat kat diz, az suyla 25 dakika fırınla.
- Karşılaştırma: `musakka` 250 g

#### Ev yapımı etsiz çiğ köfte (`cig-kofte-ev`, 5 porsiyon, ~40 dk)
- Malzeme: `bulgur-cig` 250 g (1,5 su bardağı ince bulgur); `sogan` 100 g (1 soğan); `biber-salcasi` 60 g (4 yemek kaşığı); `domates-salcasi` 20 g (1 yemek kaşığı); `zeytinyagi` 20 g (1,5 yemek kaşığı); `nar-eksisi` 15 g (1 yemek kaşığı); `maydanoz` 40 g (1 demet); `limon-suyu` 20 g (yarım limon)
- Neden hafif: Kalori dükkânınkiyle hemen hemen aynı (bulgur aynı bulgur). Asıl fark sarıldığı şeyde: marul yaprağı neredeyse 0 kcal, dürüm lavaşı ise porsiyona 150–200 kcal ekler.
- Yapılışı: 1) Bulguru az sıcak suyla ıslat, örtüp 10 dakika beklet. 2) Salçalar, rendelenmiş soğan ve baharatla 15 dakika yoğur. 3) Yağ, nar ekşisi, limon ve maydanozu ekle; sıkım yap, marul yaprağıyla ye.
- Karşılaştırma: `cig-kofte` 150 g

#### Fırın sütlaç (az şekerli) (`firin-sutlac-az-sekerli`, 6 porsiyon, ~60 dk)
- Malzeme: `sut-yarim-yagli` 1000 g (5 su bardağı); `pirinc-cig` 70 g (yarım çay bardağı); `seker` 60 g (5 yemek kaşığı)
- Neden hafif: Şeker yarıdan fazla azalır; tarçın ve vanilya tatlılık hissini artırır. Yarım yağlı süt.
- Yapılışı: 1) Pirinci az suda yumuşayana kadar haşla. 2) Sütü ekle, kısık ateşte karıştırarak 25 dakika pişir; şekeri ekle. 3) Kaselere dök, fırının üst ızgarasında üstü kızarana kadar tut.
- Klasik karşılaştırma malzemesi: `sut-tam-yagli` 1000 g; `pirinc-cig` 70 g; `seker` 150 g

#### Kabak tatlısı (az şekerli, cevizli) (`kabak-tatlisi-az-sekerli`, 6 porsiyon, ~50 dk)
- Malzeme: `balkabagi-cig` 600 g (600 g); `seker` 60 g (5 yemek kaşığı); `ceviz` 20 g (4 ceviz içi)
- Neden hafif: Kabak kendi suyunda pişip tatlanır; şeker üçte bire iner. Ceviz kıtır ve tokluk verir.
- Yapılışı: 1) Kabağı dilimle, şekeri serp, 2 saat ya da bir gece beklet. 2) Kendi suyunda kapağı kapalı 30 dakika pişir. 3) Soğuyunca ceviz serp.
- Klasik karşılaştırma malzemesi: `balkabagi-cig` 600 g; `seker` 200 g; `ceviz` 30 g

#### Fırında tarçınlı elma (`firin-elma`, 2 porsiyon, ~30 dk)
- Malzeme: `elma` 360 g (2 elma); `ceviz` 10 g (2 ceviz içi); `bal` 5 g (yarım tatlı kaşığı); `yogurt-light` 100 g (2 yemek kaşığı (yanına))
- Neden hafif: Tatlı isteği geldiğinde 150 kcal altında, lifli bir seçenek.
- Yapılışı: 1) Elmanın çekirdek evini oy. 2) İçine ceviz, tarçın ve balı koy. 3) 180 °C fırında 25 dakika pişir; yoğurtla servis et.

### foods.js'e eklenecek yeni malzemeler (100 g)
| id | Ad | kcal | P | K | Y | Lif | Na | Kaynak |
|---|---|---|---|---|---|---|---|---|
| `asma-yapragi-salamura` | Asma yaprağı (salamura, süzülmüş) | 69 | 4.27 | 11.71 | 1.97 | ? | ? | USDA SR Legacy "Grape leaves, canned" (enerji ve makrolar); lif/sodyum A doğrulayacak |
| `yufka` | Yufka (taze) | 299 | 7.1 | 52.6 | 6 | 1.9 | 483 | USDA FDC 172791 "Phyllo dough" (yufkaya en yakın kayıt) |
| `lahana-cig` | Beyaz lahana (çiğ) | 25 | 1.28 | 5.8 | 0.1 | 2.5 | 18 | USDA FDC 169975 "Cabbage, raw" |
| `balkabagi-cig` | Bal kabağı (çiğ) | 26 | 1 | 6.5 | 0.1 | 0.5 | 1 | USDA FDC 168448 "Pumpkin, raw" |

## 2. 30 günlük rutin: "Planım"
Mevcut parçalar zaten var: haftalık menü, `suHedefi`, `adimHedefi` (+500 artış), ev kuvvet programı (8 hafta, 2→3 gün), başlangıç programı (4 hafta), ölçü günü ve uyku bandı. Eksik olan, bunları **tek bir günlük plan ve 30 günlük takvim** olarak göstermek. Yeni hesap icat edilmez; mevcut işlevler bir araya getirilir.

### 2.1 Günlük plan (her gün için hesaplanan alanlar)
| Alan | Kural | Kaynak işlev |
|---|---|---|
| Öğünler | Haftalık menüden o günün öğünleri, günün hedefine ±%5. Öğrenme haftasında öneri olarak gösterilir, hedef dili yok (A4). | `menuler.js`, `gunHedefi` |
| Su | `suHedefi(p)` + o günün hareket eki. | `calc.js` |
| Adım | `adimHedefi()`; 1. hafta "şu anki ortalaman", sonra haftada +500, üst sınır yaşa göre (60 altı 10.000, 60 üstü 8.000). | `calc.js` |
| Hareket | Haftalık şablona göre: Kuvvet (program günü, ~20 dk) / Yürüyüş (dakika) / Dinlenme. | `antrenman.js`, yeni `planGunu()` |
| Ölçüm | Her sabah tartı. Ölçü günü (bel vb.) programdaki gün. Ayda bir fotoğraf. | mevcut |
| Uyku | 7–9 saat bandı ve yatış saati önerisi (kalkış − 8 saat). | mevcut |
| Günün dersi | Bölüm 3'teki derslerden o güne düşen. | yeni |

### 2.2 Haftalık şablon (varsayılan; kullanıcı gün kaydırabilir)
- **1–2. hafta (kuvvet 2 gün):** Pzt kuvvet · Sal yürüyüş · Çar dinlenme (hafif yürüyüş) · Per kuvvet · Cum yürüyüş · Cmt uzun yürüyüş · Paz dinlenme.
- **3. haftadan sonra (kuvvet 3 gün, program 3 güne geçtiğinde):** Pzt kuvvet · Sal yürüyüş · Çar kuvvet · Per yürüyüş · Cum kuvvet · Cmt uzun yürüyüş · Paz dinlenme.
- İki kuvvet günü arasında en az bir gün boşluk olur (48 saat).
- **Yürüyüş dakikası:**
  - 1. hafta: günde 10–15 dk (rahat tempo).
  - 2. hafta: 20 dk.
  - 3. hafta: 25 dk.
  - 4. hafta: 30 dk (orta tempo: konuşabilir ama şarkı söyleyemez).
  - Böylece 4. haftada DSÖ'nün 150 dk/hafta alt sınırına ulaşılır.
  - Uzun yürüyüş günü 1,5 katı.
  - Daha önce hareketliyse başlangıç profilden (Y4 deneyim sorusu) bir basamak yukarıdan başlar.
- **Dinlenme günü** boş gün değildir: "Bugün dinlen: kısa yürüyüş ve esneme yeter" der ve adım hedefini düşürmez.

### 2.3 Güvenlik kuralları (plan bunları uygular)
- **Hamilelik ve emzirme:** Sıra 0 kuralı geçerli. Planda açık yok, kuvvet ve yürüyüş "doktorunla belirlediğin" diye gösterilir.
- **BKİ ≥ 40, kalp hastalığı, şeker ilacı, tansiyon ilacı (Y4 sağlık soruları):**
  - Planın başında tek seferlik kart: "Yürüyüşe başlamak için doktor onayı gerekmez; daha yoğun spora başlamadan önce doktoruna danış."
  - Yürüyüş temposu "rahat" ile sınırlanır.
  - Göğüs ağrısı, nefes darlığı veya baş dönmesinde "dur" uyarısı her kuvvet gününde görünür (mevcut antrenman notuyla birleştirilir).
- Diz ve bel yükünü azaltmak için hareket önerileri düşük etkili kalır: yürüyüş, sandalye ve duvar hareketleri. Atlama ya da koşu planda yer almaz.

### 2.4 Tasarım (koordinatör kararı)
- **Bugün sekmesi:**
  - "Bugünün görevi" kartının (Sıra 4) hemen altına **"Bugünün planı"** satırı gelir.
  - Satırda 4 küçük gösterge yan yana: su (bardak), adım (ayak), hareket (Kuvvet 20 dk / Yürüyüş 25 dk / Dinlen), ölçü (tartı ya da mezura).
  - Her biri dokununca ilgili kartı açar. Yazı yalnız değer ve tek kelime.
- **"30 gün" ekranı (Araçlar > Planım ve Bugün satırındaki "30 gün" bağlantısı):**
  - 5 satırlık takvim. Her gün bir yuvarlak çip; içinde hareket simgesi (kuvvet, yürüyüş, dinlenme). Bugün halkalı, geçmiş günler doluluk oranına göre tonlu.
  - Dokununca gün sayfası açılır: öğünler, hareket, su, adım, günün dersi.
  - Hafta başlıkları: "1. hafta: tanışma", "2. hafta: ritim", "3. hafta: güç", "4. hafta: alışkanlık".
- **Kabul:**
  - Önce/sonra görüntüleri: 360/390/412 px, iki tema; yeni, demo, hamile ve tarti-30 profilleri.
  - K8 kelime bütçesi; kayma ve taşma yok.
  - 30 günün her günü için `planGunu()` birim testi: kuvvet günleri arasında boşluk, dakikaların artışı, güvenlik kuralları.

## 3. Mutfak ve beslenme dersleri (öğretici içerik)
- Her ders bir hikâye konusu, 2–3 kart (mevcut `hikaye.js` ve Denetim 8 görsel kuralları).
- Sayılar `foods.js`'ten **hesaplanır**, metne elle yazılmaz.
- Günün dersi planda gösterilir; ilgili ekranda (?) ile de açılır.
- Dil koç dili: kısa, yargısız. Her dersin sonunda tek bir "bugün dene" cümlesi.

| # | Ders | Ana veri (foods.js'ten hesaplanır) | "Bugün dene" |
|---|---|---|---|
| 1 | Yağ kaşığı | 1 yemek kaşığı zeytinyağı ≈ 13,5 g ≈ 119 kcal. Yarım su bardağı yağlı sarma ile 2 kaşıklı sarma arasındaki fark porsiyon başına ~107 kcal. | Yağı şişeden değil kaşıkla dök. |
| 2 | Kızartma ve fırın | Patlıcan kızartması 150 g ≈ 330 kcal; közlenmiş 150 g ≈ 53 kcal. Patates kızartması 120 g ≈ 374 kcal; haşlanmış 150 g ≈ 131 kcal. | Bugün kızartacağını fırına ver. |
| 3 | Çaydaki şeker | 1 küp (2,8 g) ≈ 11 kcal. Günde 6 bardak × 2 küp ≈ 130 kcal, yılda ~47.000 kcal. (küp şeker 2,8 g, 6 Aralık birleşme kararı) | Bir bardağı şekersiz iç. |
| 4 | Protein tabağı | 100 g ızgara tavuk 31 g protein; 1 kase yağsız süzme 15 g; 2 yumurta 13 g; 1 su bardağı haşlanmış mercimek 17 g ve 15 g lif. | Her öğüne bir avuç protein. |
| 5 | Ekmek ve pilav | 1 dilim beyaz ekmek ≈ 66 kcal, tam buğday ≈ 74 kcal: kalori benzer, lif üç katı. Bulgur pilavında pirinç pilavından 10 kat lif var. | Pilav yerine bulgur. |
| 6 | Tuz | 5 g tuz ≈ 2.000 mg sodyum. 2 dilim beyaz peynir ≈ 660 mg; 10 yeşil zeytin ≈ 620 mg; 1 simit ≈ 570 mg. | Peyniri suda beklet, zeytini 5'e indir. |
| 7 | İçecekler | 1 kutu kola ≈ 139 kcal; 1 bardak ayran ≈ 72 kcal; su 0. | Yemekte su ya da ayran. |
| 8 | Dışarıda yemek | Pilav üstü döner ≈ 665 kcal; İskender ≈ 700 kcal; ev tavuk dürüm ≈ 383 kcal. Çiğ köfte dürüm ≈ 418 kcal; marula sarılı porsiyon ≈ 240 kcal. | Dürüm yerine porsiyon ve salata. |
| 9 | Lahmacun adedi | Ev ve dükkân lahmacunu ≈ 280–300 kcal. Fark kaçıncı lahmacunda. | 1 lahmacun ve 1 kase cacık. |
| 10 | Tatlı krizi | Az şekerli sütlaç ≈ 158 kcal; klasik ≈ 241 kcal. Kabak tatlısı ≈ 87 kcal; klasik ≈ 188 kcal. | Tatlıyı yemekten hemen sonra, küçük kasede. |
| 11 | Lif ve tokluk | Günde 25 g lif hedefi; baklagil ve sebzeyle nasıl tamamlanır. | Öğle yemeğine bir kase salata ekle. |
| 12 | Porsiyon gözü | TÜBER porsiyonları (avuç, kepçe, kibrit kutusu). Uygulamadaki el ölçüsü kartlarıyla bağlantılı. | Tabağın yarısı sebze. |
| 13 | Uyku ve iştah | 7–9 saat bandı; kısa uykuda ertesi gün iştah artar. | Ekranı yatmadan 30 dk önce bırak. |
| 14 | Tartı inişli çıkışlı | Günlük tartı su yüzünden oynar; trend asıl göstergedir. | Bugün tek sayıya değil çizgiye bak. |
| 15 | Kas neden önemli | Kuvvet günleri ve protein kas kaybını azaltır (DSÖ 2020, protein derlemeleri). | Bugünkü kuvvet setini yap. |

## 4. Uygulama planı (A için; IS_SIRASI'ndaki maddeler)
- **Sıra 5, popüler tarifler:**
  - Dört yeni malzemeyi kaynağıyla `foods.js`'e ekle. Asma yaprağının lif ve sodyumunu FDC kaydından doğrula.
  - 19 tarifi `tarifler.js`'e ekle; etiketler: `hizli`, `protein`, `tencere`, `ise`, `misafir`.
  - Tarif kartına tek satır "neden hafif" ve karşılaştırma ekle.
  - Birim testi: ±2 kcal.
  - Haftalık menü yeni tarifleri de kullanır.
- **Sıra 6, Planım (30 gün):**
  - `planGunu(tarih)` yaprak işlev.
  - Bugün satırı ve 30 gün ekranı (2.4).
  - Güvenlik kuralları (2.3) ve birim testleri.
- **Sıra 7, mutfak dersleri:** 15 konu, `hikayeler.js`'e. Sayılar hesaplanır; `hikaye-tasma` temiz olmalı. Planın "günün dersi" alanına bağlanır.
- Her madde için önce/sonra görüntüsü, K2–K8 kapıları ve "HAZIR" raporu. Koordinatör tek tek teftiş eder; değerleri bu belgedeki tablolarla karşılaştırır.

## Kaynaklar
- NICE NG246 Overweight and obesity management (2025) ve CG189; enerji açığı ve kilo verme hızı derlemeleri (PMC10541044, PMC10541054).
- DSÖ 2020 Physical activity and sedentary behaviour guidelines (Bull ve ark., BJSM 2020).
- Paluch AE ve ark. Daily steps and all-cause mortality. Lancet Public Health 2022;7:e219–28.
- EFSA 2010: su, karbonhidrat ve lif referans değerleri.
- T.C. Sağlık Bakanlığı, Türkiye Beslenme Rehberi (TÜBER) 2022.
- Protein: PMC4892287; PubMed 23446962; PubMed 39002131 (Clin Nutr ESPEN 2024).
- USDA FoodData Central SR Legacy: grape leaves (raw 168575, canned), phyllo dough 172791, cabbage raw 169975, pumpkin raw 168448.
- TürKomp Ulusal Gıda Kompozisyon Veri Tabanı (foods.js değerlerinin kaynağı).

## 5. Görsel tarif deneyimi (kullanıcı önceliği, 6 Aralık 03:35)
Kullanıcı: "Odağın hikâye kartları olmamalı. Yemekleri güzel yemek görselleriyle destekle. Piyasadaki uygulamalar resimli anlatım, kalori, adım adım hazırlanış ve ölçekleri muhteşem yapmış. Biz de kaliteli resim koyalım."

### 5.1 Ekranlar (koordinatör tasarım kararı)
- **Tarif listesi (Hafif tarifler):**
  - 2 sütunlu ızgara. Her kartta 4:3 fotoğraf; köşesinde kcal rozeti; altında ad, süre ve protein.
  - Üstte filtre çipleri: Kahvaltı · Ana yemek · Tatlı · 20 dk altı · Yüksek protein · Misafir.
  - Arama mevcut.
- **Tarif sayfası:**
  - Tam genişlikte fotoğraf (16:10); üstünde geri ve kaydet düğmeleri. Altında ad ve tek satır "neden hafif".
  - 4 kutu: kcal · protein · süre · porsiyon.
  - **Porsiyon ölçekleyici (− n +):** Malzeme gramlarını, ev ölçülerini ve kcal'i canlı değiştirir. Yarım porsiyon da olur.
  - **Malzemeler:** Her satırda 56 px yuvarlak malzeme fotoğrafı, ad, gram ve ev ölçüsü ("2 yemek kaşığı").
  - **"Neden hafif" kutusu:** "Dükkânda 588 kcal → evde 383 kcal" ve tek cümle neden.
  - Altta iki düğme: **"Adım adım pişir"** ve **"Öğüne ekle"** (seçili porsiyonla).
- **Adım adım modu:**
  - Tam ekran, adım başına bir sayfa, büyük yazı.
  - Sayfada o adımda kullanılan malzemelerin fotoğrafları ve ölçekli miktarları.
  - Adımda süre varsa zamanlayıcı düğmesi.
  - Ekran kararmaz (Wake Lock; APK'da da). Üstte ilerleme çubuğu; kaydırarak ya da düğmeyle geçilir.
- **"Yaptım" fotoğrafı:**
  - Kullanıcı yaptığı yemeğin fotoğrafını ekleyebilir. Fotoğraf yalnız cihazda kalır.
  - Varsa kartta kullanıcının fotoğrafı gösterilir. Koç bir kez "Ellerine sağlık" der.
- **Emoji yok:** Uygulamadaki 4 emoji (yonlendir.js 2, charts.js 1, ilerleme.js 1) kendi simge setiyle değişir.

### 5.2 Fotoğraf kaynağı ve lisans (ZORUNLU)
- **İzinli kaynaklar:**
  - Unsplash (ücretsiz "Unsplash License" fotoğrafları; kilitli **Unsplash+ değil**).
  - Pexels (Pexels License ya da CC0).
  - Wikimedia Commons'ta yalnız CC0 ve kamu malı fotoğraflar. CC BY-SA kullanılmaz.
  - Kullanıcının kendi çektiği fotoğraflar.
- **Yasak:** Google Görseller, tarif siteleri, Instagram, Pinterest, YouTube kareleri ve lisansı belirsiz her şey. "İnternetten koymuşlar" yapılmaz: her görselin lisansı kayıtlıdır.
- Fotoğraflar indirilir ve uygulamanın içine konur. Unsplash ya da Pexels API'siyle canlı çekme yapılmaz (API, atıf ve çevrimiçi bağlantı zorunluluğu getirir).
- Fotoğrafta tanınabilir insan yüzü olmaz; marka ve logo olmaz.
- **Uygunluk:** Fotoğraf tarifin hafif hâline görsel olarak uymalıdır. Yağ havuzu, kızartma ya da dev porsiyon gösteren fotoğraf seçilmez. Uygun fotoğraf yoksa sade bir "malzemeler tezgâhta" fotoğrafı kullanılır, yemeğin uydurma görüntüsü değil. Fotoğraf yemeği birebir göstermiyorsa altına küçük "temsilî" etiketi.
- **Kayıt:**
  - `docs/gorsel/KAYNAKLAR.md`: dosya adı, kaynak sayfa adresi, fotoğrafçı, lisans adı, indirme tarihi. Lisans koşulları değişebildiği için tarih önemli.
  - `docs/LISANSLAR.md`'ye özet.
  - Uygulamada Ayarlar > Hakkında > "Fotoğraf kaynakları" sayfası: fotoğrafçılara teşekkür. Zorunlu değil, ama yapılır.
- **Kadraj (kullanıcı kararı, 03:43): her yemek tabakta ve tam üstten (90°) çekilmiş olmalı.**
  - Tabak kadrajın yaklaşık %70'i, ortada.
  - Sade ve açık ya da nötr zemin (tahta, mermer, keten).
  - Yanında en çok bir-iki eşlikçi (ayran, limon, maydanoz). Kalabalık sofra fotoğrafı seçilmez.
  - Sıcak ve doğal ışık. Bütün fotoğraflar aynı aileden görünmeli.
  - Gerekirse hafif renk ve parlaklık eşitlemesi ve kare ya da 4:3 kırpma; içerik değiştirilmez.
  - Üstten tabak fotoğrafı bulunamayan yemekte 45° tabak fotoğrafı kabul edilir. "Malzemeler" fotoğrafı yalnız son çaredir.

- **Kullanıcı kararı (03:44): "Benim kararım, muhteşem görünen resimler olsun."** Uygulama yalnız kullanıcının kişisel kullanımı için.
  - Engel: Depo şu an herkese açık (github.com/metehanakhan/denge). Pages ve APK sürümleri de herkese açık. Depoya giren fotoğraf yayımlanmış olur.
  - **Kural:** Kullanıcı depoyu gizliye alınca yukarıdaki kaynak kısıtı kalkar ve en iyi görünen fotoğraf seçilir. Kaynak sayfa yine `KAYNAKLAR.md`'ye yazılır; telif şikâyeti gelirse dosya hemen değiştirilir.
  - Depo gizli olana kadar yalnız lisanslı kaynaklar kullanılır. Kalite çıtası aynıdır: üstten, tabakta, aynı aile.
  - G penceresi bunu her partide `git ls-remote https://github.com/metehanakhan/denge.git` ile denetler: kimliksiz erişim reddediliyorsa depo gizlidir.
  - Gizli depoda GitHub Pages ücretsiz planda çalışmaz; uygulama APK olarak kullanılır. APK derlemesi Actions'ta sürer.

- **Anlaşma (kullanıcı, 03:47):** Depo herkese açık kalır; fotoğraflar lisanslı kaynaklardan gelir; her fotoğraf **gerçek yemekle eşleşir** ve aynı kalitededir.
  - Eşleşme: Fotoğraf o yemeğin kendisidir. Lahmacun için lahmacun, mantı için mantı. Benzer başka bir yemek ya da "yakın" bir görsel olmaz.
  - Hafif tarifte fotoğraf, yemeğin sade ve doğru porsiyonlu hâli olur.
  - Eşleşen lisanslı fotoğraf bulunamazsa uydurma ya da benzer görsel konmaz. Yemek "fotoğraf bekliyor" listesine (`docs/gorsel/EKSIK.md`) yazılır; kartta yer tutucu olarak tasarımlı bir tabak çizimi kullanılır. Koordinatör bu listeyi kullanıcıya sunar. Kullanıcı yemeği yapınca "Yaptım" fotoğrafıyla doldurur.
  - Kalite çıtası: Netlik, en az 1200 px kaynak, gürültüsüz, aşırı filtresiz, üstten ve tabakta. Koordinatör her partiyi fotoğraf fotoğraf "eşleşiyor / eşleşmiyor / kalite düşük" diye işaretler.

- **TEK TİP SET (kullanıcı, 03:50: "hepsinin resmi aynı tip olmalı").** Farklı fotoğrafçılardan gelen fotoğraflar tek bir set gibi görünsün diye her fotoğraf aynı işlemden geçer:
  1. **Seçim:** Yalnız tam üstten (90°) çekilmiş, tek tabakta duran yemek fotoğrafları. 45° fotoğraf bu sette kullanılmaz.
  2. **Dekupe:** Tabak (ve içindeki yemek) zeminden ayrılır. Bilgisayarda `rembg` kurulu (`~/.rembg`). Kenar temizliği elle kontrol edilir; yemeğin içeriği değiştirilmez. Lisanslar bu düzenlemeye izin verir.
  3. **Ortak zemin:** Bütün yemekler aynı zemine konur. Gece teması için koyu ve sıcak taş dokusu, gün teması için açık keten ya da mermer. İki zemin dosyası bir kez seçilir ve koordinatör onaylar.
  4. **Ortak ölçek ve yer:** Tabak çapı kare kadrajın %78'i, tam ortada. Liste kartında 4:3, sayfa başında 16:10 kırpma aynı merkezden.
  5. **Ortak gölge:** Tabağın altına aynı yumuşak gölge (yön sol üstten ışık, aynı bulanıklık).
  6. **Ortak renk:** Beyaz dengesi ve parlaklık eşitlenir; doygunluk aşırıya kaçmaz; yemeğin gerçek rengi korunur.
  7. **Tabak:** Mümkünse beyaz ya da açık nötr tabaklı fotoğraf seçilir. Renkli ya da desenli tabak yalnız başka seçenek yoksa.
  - Bu işlem bir betikle yapılır (`tools/gorsel-hazirla.mjs` ya da `.py`). Aynı girdiden hep aynı çıktıyı üretir ve kaynak dosyalar ayrı klasörde saklanır.
  - **Kabul:** Pilot 10 yemek yan yana bir paftada gösterilir. Koordinatör "tek set gibi duruyor mu" diye bakar: zemin, ölçek, gölge ve ışık aynı olmalı.

### 5.3 Teknik
- **Boyutlar:**
  - Kapak fotoğrafı: WebP, 1200 px, ≤ 120 KB.
  - Liste küçüğü: 400 px, ≤ 25 KB.
  - Malzeme fotoğrafı: 128 px, ≤ 8 KB. Ortak setten; bir soğan bütün tariflerde aynı soğan.
- Lazy load ve servis çalışanı önbelleği. APK'ya küçükler ve malzemeler gömülür; kapaklar da gömülür ve toplam boyut artışı raporlanır. Hedef: ≤ 15 MB artış.
- Her görselde Türkçe `alt` metni.
- **Kabul:**
  - 81 mevcut + 19 yeni tarifin hepsinde kapak. Bunların en az %90'ında yemeğin kendisi (gerisi "malzemeler" fotoğrafı).
  - Lisans kaydı %100.
  - Liste ilk boyaması 390 px'te 1,5 sn altında.
  - Önce/sonra görüntüleri 360/390/412, iki tema.
  - Koordinatör fotoğrafları tek tek uygunluk ve kalite açısından teftiş eder.

### 5.4 Sıra
Kullanıcı önceliği nedeniyle görsel tarifler, Koç paketi 1 (19 yeni tarif) ile birlikte güvenlik ve 1.15.0 düzeltmelerinden hemen sonraya alındı. Yan ajanla paralel yürür. Planım (§2) ve dersler (§3) bundan sonra gelir. Dersler hikâye kartı olarak değil, tarif ve plan ekranlarında kısa bilgi kutuları olarak yapılır.

### 5.5 Her yemeğe tarif ve görsel (kullanıcı, 6 Aralık 03:37)
Kullanıcı: "Uygulamamızda kaç tane yemek varsa tarifi, hazırlanışı, gerekli malzemeler ve sonundaki yemeğin görseli ilk açılışta olsun; altında bunlar yazsın."

- **Kapsam (foods.js, 373 kayıt):**
  - **Yemek kayıtları, tarifli:**
    - Ev Yemekleri 34, Çorbalar 12.
    - Evde yapılabilen Tatlılar. Paketli olanlar hariç: çikolata, lokum, dondurma, gofret.
    - Fast Food ve Dışarıda: ev usulü karşılığı olanlar (lahmacun, pide, dürüm, köfte ekmek, tantuni, kumpir, tost…).
    - Kahvaltılık'taki pişirilen yemekler (menemen, omlet, sucuklu yumurta, gözleme…).
    - 81 hafif tarif ve 19 yeni tarif.
  - **Tek malzeme kayıtları** (meyve, sebze, et, süt ürünü, ekmek, içecek, kuruyemiş, yağ): yalnız fotoğraf, ortak malzeme setinden. Tarif yok.
  - G penceresi ilk iş olarak tam listeyi `docs/gorsel/LISTE.md`'ye çıkarır: id, ad, tür (tarifli / fotoğraflı), hafif tarif bağı.
- **Besin ayrıntı sayfası** (yemek eklerken bir yemeğe dokununca ve tarif listesinden açılınca, ilk açılışta):
  1. Tam genişlikte yemek fotoğrafı.
  2. Ad, porsiyon kcal'i, 4 kutu (kcal · protein · karbonhidrat · yağ).
  3. Porsiyon ölçekleyici.
  4. "Malzemeler": fotoğraflı satırlar, gram ve ev ölçüsü.
  5. "Hazırlanışı": numaralı adımlar ve "Adım adım pişir".
  6. Hafif hâli varsa "Hafif hâli: −N kcal" kutusu, o tarife bağlı.
  7. "Öğüne ekle" düğmesi altta sabit.
- **Hassasiyet kuralı:**
  - Tarifli bir yemek kaydında tarifin malzemelerinden hesaplanan 100 g değeri, kaydın 100 g değerinin ±%10 içinde olmalı.
  - Uymuyorsa ya tarif gerçekçi biçimde düzeltilir ya da kaydın değeri TürKomp/USDA'dan yeniden doğrulanır. Fark rapora yazılır.
  - Uydurma yuvarlama yok. Birim testi her tarifli kayıt için bu oranı denetler.
- **Hazırlanış metni:**
  - Kısa, emir kipinde, en çok 6 adım. Pişirme süresi ve sıcaklığı yazılır.
  - Kendi yazımızdır; tarif sitelerinden kopyalanmaz.
- **Teslim:**
  - Önce 10 yemeklik pilot (Ev Yemekleri 5, Çorba 2, Tatlı 2, Fast Food 1). Fotoğraflarla birlikte koordinatör onayına sunulur.
  - Onaydan sonra kalanı 30'arlı partilerle teslim edilir; her parti için önce/sonra görüntüsü ve lisans kaydı.
