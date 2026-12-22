# Ortak görseli olmayan paketli ürün türleri

Üretildi: `node tools/paketli-uret.mjs --eksik-yaz` (elle düzenleme). Kural (kullanıcı kararı, 22 Aralık 2026): market ve marka fotoğrafı yok; her tür ambalajsız, tek tip, türünü doğru gösteren lisanslı bir görsel alır. Aşağıdaki türlerde `img/yemek/` içinde uygun lisanslı (Pexels, Unsplash, CC0, kamu malı) fotoğraf yok; ürünler çizilmiş ambalaj kartında.

- 112 tür, 1994 ürün. Türü adından anlaşılmayan 420 ürün daha ambalaj kartında (tür: belirsiz); onlara fotoğraf aranmaz.
- Fotoğraf ölçütü: tek konu, düz ve açık zemin, konu tam görünür (kesik değil), en az 1200 px, marka ve yazı yok, yanında garnitür yok.
- Ekleme: fotoğraf `img/yemek/` setine kaynağıyla girer (`docs/gorsel/KAYNAKLAR.md`); `tools/veri/urun-tur.json` içinde `gorseller` kaydı açılır ve türün `gorsel` alanı doldurulur; `python3 tools/urun-tur-gorsel.py <ad>`, sonra `tools/paketli-uret.mjs`.

| Tür | Ürün | Arama sözleri | Örnek ürünler |
|---|---|---|---|
| Gofret, çikolatalı gofret (`gofret`) | 165 | chocolate wafer bar, hazelnut wafer, wafer biscuit isolated | Ahinur Gaufrette à la Crème Vanille, Aktürk Kakaolu Gofret, Alpella 3Gen Gofret Beyaz |
| Kısa kesme makarna (`makarna-kesme`) | 89 | penne raw pasta pile, fusilli raw, farfalle raw | Arbella Junior Sebzeli Uzay Serisi, Arbella Junior Sevimli Rakamlar, Arbella Kalem Kesme |
| Çikolata kaplı çubuk dondurma (`dondurma-cubuk`) | 83 | chocolate covered ice cream bar on stick, popsicle isolated | Alaska Frigo Eti Mozaik Çikolata Bar, Algida 6'lı Mini Nogger, Algida Buz Parmak |
| Kremalı bisküvi (`biskuvi-kremali`) | 78 | cream sandwich cookies stack, sandwich biscuit | Biscolata Mood Çikolata Krema Dolgulu Bisküvi, Biskrem Büyük Boy Rulo, Biskrem Kakaolu |
| Kraker (`kraker`) | 73 | salted crackers pile, cheese cracker isolated | Albert Heijn Scrocchi olijf, Altınbaşak Ülker Çörek Otlu & Kinoalı Kraker, Altınbaşak Ülker Çörekotlu ve Kinoalı Kraker |
| Sade bisküvi (petibör, tam buğday) (`biskuvi`) | 71 | petit beurre biscuit, tea biscuits, digestive biscuit stack | Eti Burçak Fındık Ezmeli Proteinli Bisküvi, Altınbaşak Ülker Light Yulaflı, Annas Bademli Bisküvi |
| Yumuşak şeker (`jelibon`) | 64 | gummy bears pile, gummy candy, jelly worms | Amos Peelerz Gummy Banana Yumuşak Şekerleme, Amos Peelerz Gummy Mango, Bebeto Fizzy Sour Cream Yumuşak Şekerleme |
| Çikolata kaplı bisküvi (`biskuvi-cikolatali`) | 47 | chocolate coated biscuit, milk chocolate digestive | Albeni Ülker Atıştırmalık Çikolatalı, Amada Biscolata Mood, Biscolata |
| Mısır cipsi (`cips-misir`) | 43 | tortilla chips, nachos triangle pile | Aly Peynir Aromalı Glutensiz Nachos Cips, Aly Tortilla, Cheetos Değiş Tokuş Baharatlı Mısır Cipsi |
| Meyve bar (`bar-meyve`) | 43 | date fruit bar, raw fruit bar, energy bar dates | Cezy Havuçlu Cevizli Küp Bar, Delly Çikolata Kaplı Antep Fıstıklı Kadayıflı Meyve Bar, Delly Çikolata Kaplı Bademli & Muzlu Meyveli Bar |
| Meyveli yoğurt (`yogurt-meyveli`) | 41 | fruit yogurt bowl, blueberry yogurt, peach yogurt | Activia Doğal Probiyotik Ananas, Activia Doğal Probiyotik İncir&Ceviz&Tahıl Yoğurt, Activia Doğal Probiyotik Kayısılı Yoğurt |
| Tahin helvası (`helva`) | 36 | halva block slices, tahini halva | Kartad Antep Fıstıklı Tahin Helvası, Kartad Damla Sakızlı Tahin Helvası, Kartad Fındıklı Tahin Helvası |
| Noodle (`noodle`) | 36 | instant noodles bowl, ramen noodles | Dolco Egg Noodle ( Çin Eriştesi ), Dudomi Kore Usulü Körili Noodle Bardak, Dudomi Körili Noodle Paket |
| Sert şeker (`sert-seker`) | 34 | hard candy pile, fruit drops | Bonbon Rulo Şeker Baneli, Datçam Badem Şekeri, Eti Karamela |
| Kuru fasulye, barbunya (çiğ ya da haşlanmış) (`fasulye-kuru`) | 31 | white beans raw bowl, borlotti beans raw | Anadolu Lezzetleri Erzincan Fasulye, Burcu Organik Haşlanmış Fasulye, City Farm Kuru Fasulye |
| Nohut, mercimek ve baklagil cipsi (`cips-baklagil`) | 29 | chickpea chips, lentil chips | Star Krak Yoğurt ve Nane Aromalı Nohut Cipsi, Fellas Fırınlanmış Nohut Cipsi Mevsim Yeşillikleri, Fropie Fırınlanmış Nohut Cipsi Mevsim Yeşillikli |
| Meyveli kek (`kek-meyveli`) | 29 | lemon pound cake slice, fruit cake slice | Biscolata Pia Kek Frambuazlı, Biscolata Pia Kek Portakallı, Dankek Ülker Lokmalık Havuçlu Tarçınlı |
| Diğer çorbalar (`corba-diger`) | 28 | tarhana soup, creamy chicken soup bowl | Bizim Mutfak Kıtırlı Hızlı Çorba Kremalı Tavuk, Bizim Mutfak Kremalı Tavuk Çorbası, Dardanel Kolajenli Somon Çorba |
| Mısır çerezi (`misir-cerezi`) | 27 | corn puffs snack, cheese puffs pile | Cheetos 3'lü Mısır Çerezi, Cheetos Biftek ve Soğan Aromalı Mısır Çerezi, Cheetos Çıtırcık Baharat Aromalı Mısır Çerezi |
| Draje (`draje`) | 27 | candy coated chocolate, chocolate dragees colorful | Patiswiss Sütlü Çikolatalı Çilek Draje, Damak Nestle Sütlü Çikolata Kaplı Antep Fıstıklı Draje, Dippo Fındık Krema Dolgulu Drajeli Oyuncaklı Gofret |
| Karışık ve diğer dondurma (`dondurma-diger`) | 27 | mixed ice cream scoops, caramel ice cream bowl | Algida Conboo Kakao Vanilya, Algida Keyif Fıstık Kakao Vanilya, Algida Keyif Kakao - Vanilya |
| Sosis (`sosis`) | 25 | frankfurter sausages, cocktail sausages | Aytaç Çiftlik Piliç Kokteyl Sosis, Banvit Jumbo Sosis, Banvit Piliç Kokteyl Sosis |
| Kremalı, dolgulu kek (`kek-kremali`) | 24 | cream filled snack cake | Albeni Çikolata Kaplamalı Kek, Dankek Danke mousse, Dankek Ülker Magma Karamelli |
| Külah dondurma (`dondurma-kulah`) | 24 | ice cream cone vanilla chocolate top | Algida Boom Boom, Algida Choconetto, Algida cornetto classico kaymaklı |
| Konserve sebze (`konserve-sebze`) | 24 | canned vegetables, artichoke hearts, roasted peppers | De&Co Fasulye Filizi, Sera Deniz Börülcesi, Burcu Garnitür Konservesi |
| Marşmelovlu bisküvi (`biskuvi-marsmelovlu`) | 23 | chocolate marshmallow pie, choco pie | Eti Puf Kırmızı Meyve Dolgulu Marshmallow Bisküvi, Çokomel Ülker Dev Muzlu, Eti puf gold |
| Hazır makarna (`makarna-hazir`) | 23 | mac and cheese bowl, creamy pasta | Knorr Çabuk Alfredo Bardak Makarna, Knorr Çabuk Mac & Cheese Peynirli Makarna, Knorr Çabuk Makarna Mac & Cheese (Bardak) |
| Kakaolu gevrek (`gevrek-kakaolu`) | 22 | chocolate cereal balls bowl, cocoa puffs | Danone Yocrush Kakaolu Gevrek, Chocomix Mısır ve Buğday Gevreği, Ekmek Dünyası Favori Çikolata Dolgulu Sandviç |
| Diğer kuru meyve (`kuru-meyve`) | 22 | dried cranberries, dried mango, freeze dried strawberry, banana chips | AgroGora Dondurularak Kurutulmuş Çilek, Al-samir Melon Små Frö, Dokuru Muz atıştırmalık meyve cipsi |
| Hazır sandviç ve dürüm (`sandvic-hazir`) | 21 | sandwich isolated, wrap sandwich | Beşler Tavuk Döner Dürüm, Bim Dürüm Çiğ Köfte, Çokça Etsiz Çiğköfte Dürüm |
| Tahıl ve protein cipsi (`cips-tahil`) | 19 | multigrain chips, wheat chips | Saf Barbekü Aromalı Protein Cips, Altınbaşak Tahıl Cipsi, Altınbaşak Ülker Tahıl Cipsi |
| Pekmez (`pekmez`) | 18 | grape molasses jar, dark syrup bowl | Anadolu Lezzetleri Kemaliye (Eğin) Dut Pekmezi, Antalya Reçelcisi Keçiboynuzu Pekmezi, Antalya Reçelcisi Üzüm Pekmezi |
| Kırmızı reçel (çilek, ahududu) (`recel-kirmizi`) | 18 | strawberry jam jar, raspberry jam bowl | Antalya Reçelcisi 0 Şeker 7 Kırmızı Meyve, Bonne Maman Dört Meyveli Reçel, M Life Tatlandırıcılı Çilek Reçeli |
| Turuncu reçel (kayısı, portakal) (`recel-turuncu`) | 18 | apricot jam jar, orange marmalade bowl | Antalya Reçelcisi 7 Turuncu Meyve Reçeli, Antalya Reçelcisi Kamkat Reçeli %65 Meyve, Antalya Reçelcisi Zencfil Limon Kabuğu Reçeli |
| Dil, çeçil, örgü peyniri (`peynir-lif`) | 18 | string cheese, braided cheese | Akpınar Tam Yağlı Taze Tel Peynir, Bahçıvan Çeçil Peyniri, Bahçıvan Dil Peyniri |
| Limonlu, mangolu dondurma, sorbe (`dondurma-meyveli`) | 17 | mango ice cream scoop, lemon sorbet bowl | Algida Conboo Çilek Vanilya, Algida Keyif Çilek Kakao Vanilya, Algida Keyif Vişne - Limon |
| Füme et, kuru et (`fume-et`) | 17 | smoked beef slices, roast beef slices | Apikoğlu Dilimli Dana Füme Dil, Apikoğlu İsli Kuru Et, Erşan Dana füme et |
| Soslu, kaplı kuruyemiş (`kuruyemis-soslu`) | 17 | coated peanuts, spicy peanuts | Adalılar Tanem Soslu Mısır, Adalılar Tanem Soslu Yer Fıstığı, Adalılar Tanem Tombily Cips Fıstık |
| Biber, lahana ve diğer turşular (`tursu-diger`) | 17 | pickled peppers jar, pickled cabbage | Anadolu Lezzetleri Samandağ Acı Biber Turşusu, Berrak Biberiye Turşusu, Berrak Jalapeno Acı Biber Turşusu |
| Çubuk kraker (`cubuk-kraker`) | 16 | pretzel sticks, salted sticks | Atıştır Peynirli çubuk kraker, Crax Patlayan Lezzet Acı Baharatlı Çubuk, Çizi Ülker Bigbang Mısır Parçacıklı Peynirli Taco Çubuk |
| Beyaz çikolata (`cikolata-beyaz`) | 16 | white chocolate pieces, white chocolate bar broken | Damak Nestle Baklava Antep Fıstıklı Baklavalı Beyaz Çikolata, Galler Antep Fıstığı Dolgulu Beyaz Çikolata, Harras Antep Fıstıklı Beyaz Çikolata |
| Dolgulu çikolata, pralin (`cikolata-dolgulu`) | 16 | praline chocolate, chocolate truffles, hazelnut chocolate ball | Elit Pralines Golden Twins Spesiyal Kutu, Elit Truffle, Ferrero Rocher Çikolata |
| Tohum ve karabuğday (`tohum`) | 16 | chia seeds, flax seeds, buckwheat bowl | Bağdat Keten Tohumu, Duru Bulgur Duru Karabuğday (Greçka), Duru Bulgur Duru Keten Tohumu |
| Konserve et ve balık (`konserve-et-balik`) | 16 | sardines can, canned meat | Ant Bahar Fit Hindi Fileto Konservesi, Ant Bahar Hindi Fileto Konserve, Ant Bahar Ketojenik Hindi Konserve |
| Sürpriz yumurta (`cikolata-yumurta`) | 14 | chocolate egg broken | Jimmy Toys Oyuncaklı Yumurta Mavi, Jimmy Toys Oyuncaklı Yumurta Pembe, Kiddy Sürpriz Yumurta Sütlü Çikolata |
| Yöresel peynir (çerkez, mihaliç, kolot) (`peynir-yoresel`) | 14 | smoked cheese wheel, artisan cheese | Anadolumdan Manyas Kelle Peyniri, Ariste 1 Dilim Tam Yağlı Çörekotlu Sepet Peyniri, Ariste Hanımeli Çörekotlu Sepet Peyniri |
| Sakız (`sakiz`) | 13 | chewing gum pieces white | Big Babol Çılgın Meyveler Karışık Meyve Aromalı Sakız, Bubblicious Çilek Aromalı Balonlu Sakız, Bubblicious Karışık Meyve Aromalı Sakız |
| Süt dilimi (`sut-dilimi`) | 13 | milk cream cake sandwich | Eti Süt Burger Kakaolu, Eti Sütlü Burger Muzlu, Eti Sütlü Burger Yaban Mersinli Yoğurtlu |
| Üçgen ve eritme peynir (`peynir-eritme`) | 13 | processed cheese triangle, spreadable cheese wedge | Frico Tam Yağlı Biberli Taze Füme Eritme Peynir, Frico Tam Yağlı Taze Sade Füme Eritme Peyniri, İçim Yarım Yağlı Üçgen Peynir |
| Beyaz sandviç ve baget ekmeği (`ekmek-sandvic`) | 13 | sandwich bun, white rolls | İhe Tam Buğday Unlu Sandviç Ekmeği, İyilik Sandviç Ekmeği, Reyondan Ekmek Dünyası Favori Kanepe Sandviç |
| Yeşil mercimek (`mercimek-yesil`) | 13 | green lentils raw bowl | Reis Royal Beluga Mercimeği, Anadolu Lezzetleri Kayseri Yeşil Mercimek, Anadolu Mutfağı Yeşil Mercimek |
| İçilebilir yoğurt (`yogurt-icecek`) | 12 | drinking yogurt bottle glass | Activia Shot Çilek Muz, Activia Shot Elma & Yulaf, Activia Shot+ Kara Mürver Ve Yaban Mersinli |
| Lor, ricotta (`peynir-lor`) | 12 | cottage cheese plain bowl, ricotta | Ekici Ricotta, G.C. Gıda Trakya Çiftliği Ricotta, Kervan Kaşar Loru |
| Tulum peyniri (`peynir-tulum`) | 12 | crumbled aged white cheese, tulum peyniri | Altınkılıç Gold Tam Yağlı Olgunlaştırılmış Tulum Peyniri, Altınkılıç Gurme Tulum Peyniri, Altınkılıç Tam Yağlı Tulum Peynir |
| Kaju (`kaju`) | 12 | cashew nuts pile | Adalılar Tanem Kaju Fıstığı, Antepsan Yağsız Kavrulmuş Kaju, Fropie Fırında Yağsız Kavrulmuş Zarlı Kaju |
| Şehriye (`sehriye`) | 12 | orzo raw, vermicelli raw | Arbella Plus Glutensiz Arpa Şehriye, Barilla Arpa Şehriye (Risoni), Filiz Arpa Şehriye |
| Meyve ve hurma topu (`meyve-topu`) | 11 | energy balls dates, bliss balls | Fropie Fındık Ezmesi Hurma Vitaminli Toplar, Fropie Yer Fıstığı Hurma Proteinli Toplar, Ülker Go Ahead Yer Fıstıklı Hurma Bar |
| Çekme helva (`helva-cekme`) | 11 | pulled halva, pismaniye floss | Erdem Sepetçioğlu Antep Fıstıklı Çikolata Kaplı Çekme Helva, Erdem Sepetçioğlu Kakaolu Fındıklı Çekme Helvası, Erdem Sepetçioğlu Kastamonu Antep Fıstıklı Çekme Helva |
| Meyveli kefir (`kefir-meyveli`) | 11 | fruit kefir glass | Altınkılıç Kefirix Yaban Mersini, Eker Ananaslı kefir, Eker Havuç Zerdecal Mandalina Kefir |
| Kavurma (`kavurma`) | 10 | kavurma, confit beef cubes | Altın Dana Dana Kavurma, Başyazıcı İnan Dana Kavurma, Cumhuriyet Sucukları Cumhuriyet Dana Kavurma |
| Kadayıflı fıstıklı çikolata (`cikolata-kadayifli`) | 9 | dubai chocolate pistachio kunafa bar cut | Beyoğlu Dubaco dubai çikolatası, Bolçi Dubai Çikolatası Fıstıklı Kadayıf Dolgulu Sütlü, Elit Kadayıflı Antep Fıstıklı Dubai Çikolatası |
| Tahin (`tahin`) | 9 | tahini bowl | City Farm Organik Tahin, Maksilla Aronyalı Tahin Kreması, Maksilla Kakaolu Tahin Kreması |
| Kızarmış ekmek, etimek (`ekmek-kizarmis`) | 9 | rusk toast slices, melba toast | Eti Form Kızarmış Kepekli Ekmek Dilimleri, Etimek Klasik Kızarmış Ekmek, Etimek Tuzsuz Kızarmış Ekmek |
| Yassı makarna (`makarna-yassi`) | 9 | tagliatelle nest raw, pappardelle raw | Barilla Mafaldine Makarna, Barilla Pappardelle Makarna, Filiz Yassı Spagetti Makarna |
| Çikolata kaplı patlak (`patlak-cikolatali`) | 8 | chocolate covered rice cake | Crunch Nestle Pirinç Patlağı Fındık Kremalı Gofret, Delly Şekersiz Bitter Çikolata Kaplı Pirinç Patlağı, Harras Bitter Çikolata Kaplı Pirinç Patlağı |
| Pestil, cezerye (`pestil`) | 8 | fruit leather rolls, churchkhela | Anadolu Lezzetleri Anadolu Lezzettleri Yusufeli Üzüm Pestili, Anadolu Lezzetleri Gümüşhane Cevizli Pestil, Anadolu Lezzetleri Gümüşhane Fındıklı Pestil |
| Küflü peynir (`peynir-kuflu`) | 8 | blue cheese wedge, camembert | Ballarini Gorgonzola Peyniri, Baltalı %100 Keçi Büş Peynir, Blue Heaven Danish Blue Cheese |
| Kuru üzüm (`kuru-uzum`) | 8 | raisins pile, golden raisins | Adalılar Tanem Kuru Üzüm, Amigo Antem karası kuru üzüm, Dovido Antep Karası |
| Konserve tane mısır (`misir-konserve`) | 8 | sweet corn kernels bowl | Çokça (a101) Tane mısır konservesi, Berrak Taneli Mısır, Burcu Mısır (Cam) |
| Lolipop (`lolipop`) | 7 | lollipop isolated | Chupa Chups Cola Lolipop Şeker, Chupa Chups Çilek Aromalı Düdüklü Lolipop Şeker, Chupa Chups Fizzy Drinks Lolipop |
| Zeytin ezmesi (`zeytin-ezmesi`) | 7 | olive tapenade bowl | Epsilon Olive Kanape Ançüezli Siyah Zeytin Salatası, Epsilon Olive Kanape Sarımsaklı Zeytin Ezmesi, Epsilon Olive Kanape Sürülebilir Yeşil Zeytin Salatası |
| Puding (vanilyalı, muzlu) (`puding-sade`) | 7 | vanilla pudding bowl, banana pudding | Danone Danette 2'lim Puding, Dr.Oetker Çikolatalı Hindistan Cevizli Puding Toz Karışımı, Eker Muzlu Puding |
| Cheddar, burger peyniri (`peynir-cheddar`) | 7 | cheddar cheese slices orange | Bahçıvan Burger Peyniri Dilimli, Casari Cheddar Peyniri, La Vache Qui Rit Burger Dilimli Peynir |
| Patlatmalık mısır (`misir-patlatmalik`) | 7 | popcorn kernels raw | Doyum Organik Patlamalık Mısır, Hasata Kahramanmaraş Patlayan Mısır, Migros Patlayan Mısır |
| Malt içeceği (`icecek-malt`) | 7 | bardakta malt içeceği (render) | Doğanay Pancar Kvass Cam, Haliç Altın Açık Renkli Malt İçeceği, Jupiler 0.0 % Alkolsüz Malt İçecek |
| Alkolsüz kokteyl (`icecek-kokteyl`) | 7 | bardakta alkolsüz kokteyl (render) | Zipp Cocktail Mix Island Kiss, Zipp Signature 2 Kuzukulağı Mocktail, Zipp Signature Cocktail Mix Crimson Bloom |
| Kakaolu bisküvi (`biskuvi-kakaolu`) | 6 | chocolate biscuit plain, cocoa biscuit | Dr Gerard Tartalette Kahveli Kakaolu Bisküvi, Eti Bumbo Portakal Aromalı Kakaolu Bisküvi, Eti Kakaolu Bisküvi |
| Marşmelov (`marsmelov`) | 6 | marshmallows pile | Haribo Chamallows, Haribo Chamallows (450 g), Haribo CHAMALLOWS Party |
| Kaymak (`kaymak`) | 6 | clotted cream, kaymak roll | Duranlar Kaymak (Rulo), Duranlar Rulo Kaymak, Eker Kaymak |
| Matcha (`matcha`) | 6 | matcha powder bowl, matcha tea | Herby Premium Matcha Çilek Vanilya Kapsül, Herby Premium Matcha Çilek ve Vanilya Aromalı, Herby Premium Matcha Mango Aromalı Kapsül |
| Sade kurabiye (`kurabiye-sade`) | 5 | butter shortbread cookies plain | Glutensiz Ada Kahveli Kurabiye, Seyhan Un Kurabiyesi, Tada Glutensiz Biscotti |
| Tarhana cipsi (`cips-tarhana`) | 5 | tarhana cipsi (Türk mutfağı; Commons) | Anadolu Lezzetleri Kahramanmaraş Acılı Tarhana Cipsi, Anadolu Lezzetleri Kahramanmaraş Fırınlanmış Tarhana Cipsi, Anadolu Lezzetleri Kahramanmaraş Tarhana Cipsi |
| Tahin pekmez (`tahin-pekmez`) | 5 | tahini with grape molasses | Koska Fındık Püreli Tahin Pekmez & Grissini, Koska Keçiboynuzlu Tahin Pekmez, Koska Pekmez + Tahin Ikili Set |
| Rulo kek (`kek-rulo`) | 5 | swiss roll cake slice | Aldiva Cake Break Swissroll, Dankek Ülker Rulo Dilim Çikolatalı, Ülker Dankek Muzlu Kremalı Rulo Kek 3'lü Paket |
| Kabuklu ya da beyaz badem (`badem-ozel`) | 5 | blanched almonds, almonds in shell | Datçam Ak Badem, Datçam Ak Badem Extra, Datçam Kabuklu Ak Badem |
| Lazanya yaprağı (`makarna-lazanya`) | 5 | lasagna sheets raw | Barilla Lazanya (Lasagne) Makarna, Makaroma Lazanya, Pasta Rey Bronzo Lasagne |
| Hindistan cevizli çikolata bar (`bar-hindistan`) | 4 | coconut chocolate bar cut | Bounty Hindistan Cevizli Çikolata, Bounty Hindistan Cevizli Çikolata Bar, Coco Star Ülker Cocostar |
| Mozzarella (`peynir-mozzarella`) | 4 | mozzarella ball, shredded mozzarella | Bahçıvan Mozzarella Peyniri Rende, Bahçıvan Suda Top Mozzarella, President Rende Mozzarella Peyniri |
| Parmesan (`peynir-parmesan`) | 4 | parmesan wedge, grana padano | Bahçıvan Grana Padano Peyniri, Gusto Grana Padano Toz Parmesan, Lente Parmesan Peyniri |
| Hamburger ekmeği (`ekmek-hamburger`) | 4 | burger bun sesame | İyilik Hamburger Ekmeği, Uno Hamburger Ekmeği, Untad Büyük Extra Susamlı Hamburger Ekmeği |
| Renkli ve halka gevrek (`gevrek-renkli`) | 4 | fruit loops cereal, cereal rings | Gfa Brands Fruit Rings, Nestlé Ballı Cheerios, Richland Fruity Rings Renkli Tahıl Halkaları |
| Taze ve dolgulu makarna (`makarna-taze`) | 4 | ravioli raw, tortellini raw | Granoro Dedicato Gnocchi, Un Do Tre Dana Etli Tortellini, Un Do Tre Peynirli Ravioli |
| Erişte (`eriste`) | 4 | egg noodles raw homemade | Filiz Uzun Erişte Yumurtalı, Migros Erişte, Mutlu Erişte |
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
