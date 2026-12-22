# Ortak görseli olmayan paketli ürün türleri

Üretildi: `node tools/paketli-uret.mjs --eksik-yaz` (elle düzenleme). Kural (kullanıcı kararı, 22 Aralık 2026): market ve marka fotoğrafı yok; her tür ambalajsız, tek tip, türünü doğru gösteren lisanslı bir görsel alır. Aşağıdaki türlerde `img/yemek/` içinde uygun lisanslı (Pexels, Unsplash, CC0, kamu malı) fotoğraf yok; ürünler çizilmiş ambalaj kartında.

- 65 tür, 554 ürün. Türü adından anlaşılmayan 420 ürün daha ambalaj kartında (tür: belirsiz); onlara fotoğraf aranmaz.
- Fotoğraf ölçütü: tek konu, düz ve açık zemin, konu tam görünür (kesik değil), en az 1200 px, marka ve yazı yok, yanında garnitür yok.
- Ekleme: fotoğraf `img/yemek/` setine kaynağıyla girer (`docs/gorsel/KAYNAKLAR.md`); `tools/veri/urun-tur.json` içinde `gorseller` kaydı açılır ve türün `gorsel` alanı doldurulur; `python3 tools/urun-tur-gorsel.py <ad>`, sonra `tools/paketli-uret.mjs`.
- Fotoğraf yoksa: türün markasız 3B çekimi `tools/render/urun.py` (Blender paketi; yalnız derleme aracı), kaydı `gorseller` içinde `uretim` alanıyla.

| Tür | Ürün | Arama sözleri | Örnek ürünler |
|---|---|---|---|
| Nohut, mercimek ve baklagil cipsi (`cips-baklagil`) | 29 | chickpea chips, lentil chips | Star Krak Yoğurt ve Nane Aromalı Nohut Cipsi, Fellas Fırınlanmış Nohut Cipsi Mevsim Yeşillikleri, Fropie Fırınlanmış Nohut Cipsi Mevsim Yeşillikli |
| Diğer çorbalar (`corba-diger`) | 28 | tarhana soup, creamy chicken soup bowl | Bizim Mutfak Kıtırlı Hızlı Çorba Kremalı Tavuk, Bizim Mutfak Kremalı Tavuk Çorbası, Dardanel Kolajenli Somon Çorba |
| Marşmelovlu bisküvi (`biskuvi-marsmelovlu`) | 23 | chocolate marshmallow pie, choco pie | Eti Puf Kırmızı Meyve Dolgulu Marshmallow Bisküvi, Çokomel Ülker Dev Muzlu, Eti puf gold |
| Hazır makarna (`makarna-hazir`) | 23 | mac and cheese bowl, creamy pasta | Knorr Çabuk Alfredo Bardak Makarna, Knorr Çabuk Mac & Cheese Peynirli Makarna, Knorr Çabuk Makarna Mac & Cheese (Bardak) |
| Diğer kuru meyve (`kuru-meyve`) | 22 | dried cranberries, dried mango, freeze dried strawberry, banana chips | AgroGora Dondurularak Kurutulmuş Çilek, Al-samir Melon Små Frö, Dokuru Muz atıştırmalık meyve cipsi |
| Hazır sandviç ve dürüm (`sandvic-hazir`) | 21 | sandwich isolated, wrap sandwich | Beşler Tavuk Döner Dürüm, Bim Dürüm Çiğ Köfte, Çokça Etsiz Çiğköfte Dürüm |
| Tahıl ve protein cipsi (`cips-tahil`) | 19 | multigrain chips, wheat chips | Saf Barbekü Aromalı Protein Cips, Altınbaşak Tahıl Cipsi, Altınbaşak Ülker Tahıl Cipsi |
| Dil, çeçil, örgü peyniri (`peynir-lif`) | 18 | string cheese, braided cheese | Akpınar Tam Yağlı Taze Tel Peynir, Bahçıvan Çeçil Peyniri, Bahçıvan Dil Peyniri |
| Közlenmiş ve konserve sebze (`konserve-sebze`) | 18 | canned vegetables, artichoke hearts, roasted peppers | De&Co Fasulye Filizi, Sera Deniz Börülcesi, De&Co Beyaz Kuşkonmaz Konservesi |
| Füme et, kuru et (`fume-et`) | 17 | smoked beef slices, roast beef slices | Apikoğlu Dilimli Dana Füme Dil, Apikoğlu İsli Kuru Et, Erşan Dana füme et |
| Biber, lahana ve diğer turşular (`tursu-diger`) | 17 | pickled peppers jar, pickled cabbage | Anadolu Lezzetleri Samandağ Acı Biber Turşusu, Berrak Biberiye Turşusu, Berrak Jalapeno Acı Biber Turşusu |
| Konserve et ve balık (`konserve-et-balik`) | 16 | sardines can, canned meat | Ant Bahar Fit Hindi Fileto Konservesi, Ant Bahar Hindi Fileto Konserve, Ant Bahar Ketojenik Hindi Konserve |
| Sürpriz yumurta (`cikolata-yumurta`) | 14 | chocolate egg broken | Jimmy Toys Oyuncaklı Yumurta Mavi, Jimmy Toys Oyuncaklı Yumurta Pembe, Kiddy Sürpriz Yumurta Sütlü Çikolata |
| Yöresel peynir (çerkez, mihaliç, kolot) (`peynir-yoresel`) | 14 | smoked cheese wheel, artisan cheese | Anadolumdan Manyas Kelle Peyniri, Ariste 1 Dilim Tam Yağlı Çörekotlu Sepet Peyniri, Ariste Hanımeli Çörekotlu Sepet Peyniri |
| Süt dilimi (`sut-dilimi`) | 13 | milk cream cake sandwich | Eti Süt Burger Kakaolu, Eti Sütlü Burger Muzlu, Eti Sütlü Burger Yaban Mersinli Yoğurtlu |
| Beyaz sandviç ve baget ekmeği (`ekmek-sandvic`) | 13 | sandwich bun, white rolls | İhe Tam Buğday Unlu Sandviç Ekmeği, İyilik Sandviç Ekmeği, Reyondan Ekmek Dünyası Favori Kanepe Sandviç |
| İçilebilir yoğurt (`yogurt-icecek`) | 12 | drinking yogurt bottle glass | Activia Shot Çilek Muz, Activia Shot Elma & Yulaf, Activia Shot+ Kara Mürver Ve Yaban Mersinli |
| Lor, ricotta (`peynir-lor`) | 12 | cottage cheese plain bowl, ricotta | Ekici Ricotta, G.C. Gıda Trakya Çiftliği Ricotta, Kervan Kaşar Loru |
| Tulum peyniri (`peynir-tulum`) | 12 | crumbled aged white cheese, tulum peyniri | Altınkılıç Gold Tam Yağlı Olgunlaştırılmış Tulum Peyniri, Altınkılıç Gurme Tulum Peyniri, Altınkılıç Tam Yağlı Tulum Peynir |
| Çekme helva (`helva-cekme`) | 11 | pulled halva, pismaniye floss | Erdem Sepetçioğlu Antep Fıstıklı Çikolata Kaplı Çekme Helva, Erdem Sepetçioğlu Kakaolu Fındıklı Çekme Helvası, Erdem Sepetçioğlu Kastamonu Antep Fıstıklı Çekme Helva |
| Meyveli kefir (`kefir-meyveli`) | 11 | fruit kefir glass | Altınkılıç Kefirix Yaban Mersini, Eker Ananaslı kefir, Eker Havuç Zerdecal Mandalina Kefir |
| Kavurma (`kavurma`) | 10 | kavurma, confit beef cubes | Altın Dana Dana Kavurma, Başyazıcı İnan Dana Kavurma, Cumhuriyet Sucukları Cumhuriyet Dana Kavurma |
| Kadayıflı fıstıklı çikolata (`cikolata-kadayifli`) | 9 | dubai chocolate pistachio kunafa bar cut | Beyoğlu Dubaco dubai çikolatası, Bolçi Dubai Çikolatası Fıstıklı Kadayıf Dolgulu Sütlü, Elit Kadayıflı Antep Fıstıklı Dubai Çikolatası |
| Yassı makarna (`makarna-yassi`) | 9 | tagliatelle nest raw, pappardelle raw | Barilla Mafaldine Makarna, Barilla Pappardelle Makarna, Filiz Yassı Spagetti Makarna |
| Çikolata kaplı patlak (`patlak-cikolatali`) | 8 | chocolate covered rice cake | Crunch Nestle Pirinç Patlağı Fındık Kremalı Gofret, Delly Şekersiz Bitter Çikolata Kaplı Pirinç Patlağı, Harras Bitter Çikolata Kaplı Pirinç Patlağı |
| Pestil, cezerye (`pestil`) | 8 | fruit leather rolls, churchkhela | Anadolu Lezzetleri Anadolu Lezzettleri Yusufeli Üzüm Pestili, Anadolu Lezzetleri Gümüşhane Cevizli Pestil, Anadolu Lezzetleri Gümüşhane Fındıklı Pestil |
| Küflü peynir (`peynir-kuflu`) | 8 | blue cheese wedge, camembert | Ballarini Gorgonzola Peyniri, Baltalı %100 Keçi Büş Peynir, Blue Heaven Danish Blue Cheese |
| Zeytin ezmesi (`zeytin-ezmesi`) | 7 | olive tapenade bowl | Epsilon Olive Kanape Ançüezli Siyah Zeytin Salatası, Epsilon Olive Kanape Sarımsaklı Zeytin Ezmesi, Epsilon Olive Kanape Sürülebilir Yeşil Zeytin Salatası |
| Malt içeceği (`icecek-malt`) | 7 | bardakta malt içeceği (render) | Doğanay Pancar Kvass Cam, Haliç Altın Açık Renkli Malt İçeceği, Jupiler 0.0 % Alkolsüz Malt İçecek |
| Alkolsüz kokteyl (`icecek-kokteyl`) | 7 | bardakta alkolsüz kokteyl (render) | Zipp Cocktail Mix Island Kiss, Zipp Signature 2 Kuzukulağı Mocktail, Zipp Signature Cocktail Mix Crimson Bloom |
| Kaymak (`kaymak`) | 6 | clotted cream, kaymak roll | Duranlar Kaymak (Rulo), Duranlar Rulo Kaymak, Eker Kaymak |
| Karabuğday (greçka) (`karabugday`) | 6 | buckwheat groats bowl | Duru Bulgur Duru Karabuğday (Greçka), Hasata Kadim Karabuğday, M Life Greçka (Karabuğday) |
| Matcha (`matcha`) | 6 | matcha powder bowl, matcha tea | Herby Premium Matcha Çilek Vanilya Kapsül, Herby Premium Matcha Çilek ve Vanilya Aromalı, Herby Premium Matcha Mango Aromalı Kapsül |
| Sade kurabiye (`kurabiye-sade`) | 5 | butter shortbread cookies plain | Glutensiz Ada Kahveli Kurabiye, Seyhan Un Kurabiyesi, Tada Glutensiz Biscotti |
| Tarhana cipsi (`cips-tarhana`) | 5 | tarhana cipsi (Türk mutfağı; Commons) | Anadolu Lezzetleri Kahramanmaraş Acılı Tarhana Cipsi, Anadolu Lezzetleri Kahramanmaraş Fırınlanmış Tarhana Cipsi, Anadolu Lezzetleri Kahramanmaraş Tarhana Cipsi |
| Rulo kek (`kek-rulo`) | 5 | swiss roll cake slice | Aldiva Cake Break Swissroll, Dankek Ülker Rulo Dilim Çikolatalı, Ülker Dankek Muzlu Kremalı Rulo Kek 3'lü Paket |
| Kabuklu ya da beyaz badem (`badem-ozel`) | 5 | blanched almonds, almonds in shell | Datçam Ak Badem, Datçam Ak Badem Extra, Datçam Kabuklu Ak Badem |
| Lazanya yaprağı (`makarna-lazanya`) | 5 | lasagna sheets raw | Barilla Lazanya (Lasagne) Makarna, Makaroma Lazanya, Pasta Rey Bronzo Lasagne |
| Hindistan cevizli çikolata bar (`bar-hindistan`) | 4 | coconut chocolate bar cut | Bounty Hindistan Cevizli Çikolata, Bounty Hindistan Cevizli Çikolata Bar, Coco Star Ülker Cocostar |
| Mozzarella (`peynir-mozzarella`) | 4 | mozzarella ball, shredded mozzarella | Bahçıvan Mozzarella Peyniri Rende, Bahçıvan Suda Top Mozzarella, President Rende Mozzarella Peyniri |
| Parmesan (`peynir-parmesan`) | 4 | parmesan wedge, grana padano | Bahçıvan Grana Padano Peyniri, Gusto Grana Padano Toz Parmesan, Lente Parmesan Peyniri |
| Hamburger ekmeği (`ekmek-hamburger`) | 4 | burger bun sesame | İyilik Hamburger Ekmeği, Uno Hamburger Ekmeği, Untad Büyük Extra Susamlı Hamburger Ekmeği |
| Taze ve dolgulu makarna (`makarna-taze`) | 4 | ravioli raw, tortellini raw | Granoro Dedicato Gnocchi, Un Do Tre Dana Etli Tortellini, Un Do Tre Peynirli Ravioli |
| Erişte (`eriste`) | 4 | egg noodles raw homemade | Filiz Uzun Erişte Yumurtalı, Migros Erişte, Mutlu Erişte |
| Çiya tohumu (`chia`) | 4 | chia seeds bowl | Duru Chia, Hasata Kadim Chia Tohumu, M Life Chia Tohumu |
| Aşurelik buğday, amarant (`tohum`) | 4 | wheat berries bowl | Hasata Manisa Aşurelik Buğday, Reis Aşurelik Buğday, Reis Royal Amarant |
| Sporcu içeceği (`icecek-sporcu`) | 4 | bardakta sporcu içeceği (render) | Powerade Ice Blast Sporcu İçeceği Pet, Suppy Focus Mango & Şeftali Aromalı Vitaminli Mineralli, Suppy Hydrate Yaban Mersinli & Ahududu Aromalı Vitaminli |
| Pişmaniye (`pismaniye`) | 3 | pismaniye, turkish cotton candy | Koska Pismaniye, Kristal Şekerleme Antep Fıstıklı Pişmaniye, Uğurlu Cikolata Kaplamalı Pismaniye |
| Pankek (`pankek`) | 3 | pancakes stack plain | Bite & More Çikolatalı Proteinli Pankek, Bite & More Proteinli Sade Pankek, Bite & More Velvet Pankek |
| Tiramisu (`tiramisu`) | 3 | tiramisu slice | Komagene Tiramisu (), Ma Sante Tiramisu, O'Lala Ülker Olala Tiramisu Dolgulu Kek |
| Kazandibi (`kazandibi`) | 3 | kazandibi | Eker Kazandibi, Kısmet Kazandibi, Migros Kazandibi |
| Hellim (`peynir-hellim`) | 3 | halloumi block, grilled halloumi | Bahçıvan Hellim Peyniri, Cihanser Hellim Peyniri, Migros Hellim Peyniri |
| Köy, ekşi maya ekmeği (`ekmek-koy`) | 3 | sourdough bread loaf | Ekmek Dünyası Favori Ekşi Mayalı Köy Ekmek, Schar Glutensiz Ev Ekmeği Pane Casereccio, Uno Otantik Tava Ekmeği |
| Kabuklu yer fıstığı (`yer-fistigi-kabuklu`) | 3 | peanuts in shell | Adalılar Tanem Kabuklu Fıstık, Master Nut Kabuklu Yer Fıstığı, Osmaniye Kabuklu Yer Fıstığı Adet |
| Kuru erik (`kuru-erik`) | 3 | prunes pile | Adalılar Tanem Kuru Erik, Perfect Delights Soft Erik, Tadım Kuru Erik |
| Antep fıstığı ezmesi (`ezme-antep`) | 2 | pistachio butter, pistachio cream jar | By İzzet Antep Fıstık Ezmesi, Follia Antep Fıstığı Kreması |
| Kruvasan (`kruvasan`) | 2 | croissant isolated | Market Kruvasan, Uno Çikolata Kremalı Kruvasan |
| Kuru dut (`kuru-dut`) | 2 | dried mulberry | Harras Organik Dut Kurusu, Komşu Kuruyemiş Ulukale Dut Kurusu |
| Kinoa (`kinoa`) | 2 | quinoa raw bowl | Hasata Kadim Kinoa Tohumu, M Life Beyaz Kinoa |
| Konserve domates (`domates-konserve`) | 2 | peeled tomatoes can, chopped tomatoes bowl | Demko Soyulmuş Domates, Tat Doğranmış Domates |
| Limonlu cheesecake (`cheesecake-limonlu`) | 1 | lemon cheesecake slice white background | Özsüt Limonlu Cheesecake |
| Donut (`donut`) | 1 | chocolate donut isolated | Carrefour Donuts chocolat |
| İç Antep fıstığı (`antep-ici`) | 1 | shelled pistachio kernels | Komşu Kuruyemiş İç Antep Fıstık Kavrulmuş |
| Milkshake (`icecek-milkshake`) | 1 | bardakta milkshake (render) | Dimes Antep Fıstıklı & Beyaz Çikolatalı Milkshake |
| Hindistan cevizi suyu (`icecek-hindistan-cevizi`) | 1 | bardakta hindistan cevizi suyu (render) | Kara Hindistan Cevizi Suyu |
