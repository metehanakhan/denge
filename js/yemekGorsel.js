// Yemek fotoğrafları kaydı (bağımlılıksız; ilk yüklemede yemek seçici bunu okur, ayrıntı modülü tembel yüklenir).
// Kaynak ve lisans: docs/gorsel/KAYNAKLAR.md. Dosyalar tools/gorsel-hazirla.py ile üretilir.
// Fotoğraflı kayıtlar: img/yemek/<id>.webp. alt: Türkçe açıklama; foto: fotoğrafçı (Pexels); temsili: fotoğraf yemeği birebir göstermiyorsa;
// eksik: eşleşen lisanslı fotoğraf yok, yerine tabak çizimi (KOC_PAKETI §5.2, docs/gorsel/EKSIK.md).
export const YEMEK_GORSELLERI = {
  kisir: { alt: 'Beyaz tabakta kısır, tam üstten', foto: 'Melike' },
  mucver: { alt: 'Tabakta halka hâlinde mücver, ortada yoğurt kâsesi, tam üstten', foto: 'Gözde Z.' },
  'zeytinyagli-sarma': { alt: 'Desenli tabakta limonlu zeytinyağlı yaprak sarma, tam üstten', foto: 'Hilal Bülbül' },
  'zeytinyagli-taze-fasulye': { alt: 'Tabakta zeytinyağlı taze fasulye, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' }, // G2b-b: eşleşen fotoğraf yok (EKSIK.md)
  'tavuk-sote': { alt: 'Desenli tabakta biberli tavuk sote, tam üstten', foto: 'Collab Media' },
  'mercimek-corbasi': { alt: 'Yeşil tabakta kırmızı mercimek çorbası, tam üstten', foto: 'mehmetakifarts' },
  'domates-corbasi': { alt: 'Yeşil kâsede domates çorbası, tam üstten', foto: 'Özlem' },
  sutlac: { alt: 'Toprak kâsede fırın sütlaç, üstünde fındık, tam üstten', foto: 'Cafer Caner Şavli' },
  baklava: { alt: 'Yeşil tabakta dört dilim fıstıklı havuç dilimi baklava, tam üstten', foto: 'Sarah Al-Ameri' },
  lahmacun: { alt: 'Yuvarlak tahtada dilimlenmiş lahmacun, limon ve maydanozla, tam üstten', foto: 'Husien Bisky' },
  manti: { alt: 'Beyaz tabakta yoğurtlu ve soslu mantı, tam üstten', foto: 'Rumeysa' },
  'cig-kofte': { alt: 'Tabakta çiğ köfte, ortada limon ve nane, tam üstten', foto: 'Gözde Z.' },
  'kuru-fasulye': { alt: 'Beyaz tabakta kuru fasulye, tam üstten', foto: 'Jenny Sirimis' },
  menemen: { alt: 'Çelik sahanda menemen, tam üstten', foto: 'Engin Akyurt' },
  humus: { alt: 'Beyaz tabakta nohutlu humus, tam üstten', foto: 'Ruken Kobatan' },
  kunefe: { alt: 'Koyu tabakta fıstıklı künefe, tam üstten', foto: 'Mohamed Olwy' },
  'pizza-karisik': { alt: 'Tabakta karışık pizza, tam üstten', foto: 'Alper Tunga Danyıldız' },
  'patates-kizartmasi': { alt: 'Beyaz tabakta patates kızartması, tam üstten', foto: 'J KREATOR' },
  'pizza-margarita': { alt: 'Tabakta margarita pizza, tam üstten', foto: 'Rene Strgar' },
  hamburger: { alt: 'Beyaz tabakta hamburger, tam üstten', foto: 'Ardiansyah Putra' },
  'makarna-salcali': { alt: 'Kâsede domates soslu penne makarna, tam üstten', foto: 'Polina Tankilevitch' },
  'yulaf-lapasi': { alt: 'Çilekli yulaf lapası, tam üstten', foto: 'Kiro Wang' },
  // 1.20.1 ad ve görsel uyumu: adla birebir uyan yeni fotoğraflar; adla uyan görseli olmayan tarifli kayıtlar tabak çizimiyle (EKSIK.md)
  'zeytinyagli-kabak': { alt: 'Zeytinyağlı kabak yemeği', eksik: true },
  'semizotu-salatasi': { alt: 'Yoğurtlu semizotu salatası', eksik: true },
  'pide-kasarli': { alt: 'Kaşarlı pide', eksik: true },
  'simit-tost': { alt: 'Kaşarlı simit tost', eksik: true },
  'yulaf-muzlu-cevizli': { alt: 'Beyaz kâsede muzlu, cevizli ve yaban mersinli yulaf lapası, tam üstten', foto: 'Cup of Couple' },
  'ispanakli-yumurta': { alt: 'Tavada ıspanak yatağında yumurta, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0' },
  'ispanakli-yumurta-tava': { dosya: 'ispanakli-yumurta' },
  // 1.20.1 ad ve görsel uyumu: adla uyan temsilî görsel (aynı tür ve tat)
  'gloria-jeans-cheesecake-limonlu': { dosya: 'cheesecake-limonlu' },
  'starbucks-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'kahve-dunyasi-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'espressolab-key-lime-cheesecake': { dosya: 'cheesecake-limonlu' },
  'coffy-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'arabica-limonlu-cheesecake': { dosya: 'cheesecake-limonlu' },
  'gloria-jeans-yaban-mersinli-cheesecake': { dosya: 'cheesecake-yaban-mersinli' },
  'espressolab-oreo-cheesecake': { dosya: 'cheesecake-oreo' },
  'starbucks-banana-bread': { dosya: 'banana-bread' },
  'caribou-banana-bread': { dosya: 'banana-bread' },
  'muzlu-kek': { dosya: 'banana-bread' },
  'caribou-cheesecake-frambuazli': { dosya: 'cheesecake-frambuazli' },
  'starbucks-ahududulu-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'kahve-dunyasi-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'simit-sarayi-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'gloria-jeans-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'coffy-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'arabica-frambuazli-cheesecake': { dosya: 'cheesecake-frambuazli' },
  'cheesecake-cup': { dosya: 'cheesecake-cilekli' },
  'starbucks-cilekli-cheesecake-cup': { dosya: 'cheesecake-cilekli' },
  'gloria-jeans-mango-cheesecake': { dosya: 'cheesecake-mango' },
  'starbucks-fit-cookie': { dosya: 'cookie-yulafli-uzumlu' },
  'dondurma-kulah': { dosya: 'dondurma-kulah-top' },
  'mado-cevizli-baklava': { dosya: 'cevizli-baklava' },
  'karakoy-gulluoglu-cevizli-baklava': { dosya: 'cevizli-baklava' },
  'cappuccino-yagsiz': { dosya: 'cappuccino' },
  'cappuccino-yulaf': { dosya: 'cappuccino' },
  'flat-white-yulaf': { dosya: 'flat-white' },
  'beyaz-mocha': { dosya: 'mocha-kremali' },
  'espresso-macchiato': { dosya: 'cortado' },
  'hazir-kahve-2si1': { dosya: 'hazir-kahve-3u1' },
  'granul-kahve-sutlu': { dosya: 'hazir-kahve-3u1' },
  'sakiz-sekersiz': { dosya: 'sakiz-sekerli' },
  'coffy-havuclu-pasta': { dosya: 'havuclu-pasta' },
  // 1.20.1 ad ve görsel uyumu: adla uyan temsilî görsel (aynı tür ve tat)
  'kahve-dunyasi-lotus-cheesecake': { dosya: 'cheesecake-lotus' },
  'simit-sarayi-lotuslu-cheesecake': { dosya: 'cheesecake-lotus' },
  'starbucks-elmali-kek': { dosya: 'elmali-tarcinli-kek' },
  'kahve-dunyasi-elmali-tarcinli-kek': { dosya: 'elmali-tarcinli-kek' },
  'elmali-kek': { dosya: 'elmali-tarcinli-kek' },
  'affogato': { dosya: 'affogato-tatli' },
  // 1.20.1 görselsiz kalmasın: katalogdaki adla uyan görsel (porsiyon, süt ve zincir çeşitleri)
  'adana-porsiyon': { dosya: 'adana-kebap' },
  'adana-porsiyon-pilavli': { dosya: 'adana-kebap' },
  'tavuk-sis-porsiyon': { dosya: 'tavuk-sis' },
  'tavuk-sis-porsiyon-pilavli': { dosya: 'tavuk-sis' },
  'kuzu-sis-porsiyon': { dosya: 'kuzu-sis' },
  'kuzu-sis-porsiyon-pilavli': { dosya: 'kuzu-sis' },
  'kanat-porsiyon': { dosya: 'tavuk-kanat' },
  'pirzola-porsiyon': { dosya: 'kuzu-pirzola' },
  'kofte-porsiyon': { dosya: 'izgara-kofte' },
  'pilav-ustu-tavuk-doner': { dosya: 'pilav-ustu-doner' },
  'americano': { dosya: 'filtre-kahve' },
  'granul-kahve': { dosya: 'filtre-kahve' },
  'latte-yarim-yagli': { dosya: 'latte' },
  'latte-yulaf': { dosya: 'latte' },
  'latte-badem': { dosya: 'latte' },
  'latte-soya': { dosya: 'latte' },
  'latte-laktozsuz': { dosya: 'latte' },
  'latte-hindistan': { dosya: 'latte' },
  'turk-kahvesi-sutlu': { dosya: 'turk-kahvesi-sade' },
  'turk-kahvesi-cok-sekerli': { dosya: 'turk-kahvesi-sade' },
  'dibek-kahvesi': { dosya: 'turk-kahvesi-sade' },
  'cay-iki-sekerli': { dosya: 'cay-sekersiz' },
  'kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-kruvasan-cikolatali': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-kruvasan-peynirli': { dosya: 'kruvasan-cikolatali' },
  'simit-sarayi-kruvasan-cikolatali': { dosya: 'kruvasan-cikolatali' },
  'gloria-jeans-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'caribou-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'firin-sutlac': { dosya: 'sutlac' },
  'soguk-cay-sekersiz': { dosya: 'buzlu-cay' },
  'enerji-icecegi-sekersiz': { dosya: 'enerji-icecegi' },
  'yer-fistigi-cig': { dosya: 'yer-fistigi' },
  'galeta-tam': { dosya: 'galeta' },
  'kek-glutensiz': { dosya: 'kek' },
  'gofret-findikli': { dosya: 'gofret' },
  'starbucks-brownie': { dosya: 'brownie' },
  'kahve-dunyasi-brownie': { dosya: 'brownie' },
  'gloria-jeans-brownie': { dosya: 'brownie' },
  'caribou-brownie': { dosya: 'brownie' },
  'espressolab-brownie': { dosya: 'brownie' },
  'starbucks-muffin-yaban-mersinli': { dosya: 'muffin-yabanmersini' },
  'caribou-muffin-yaban-mersinli': { dosya: 'muffin-yabanmersini' },
  'starbucks-muffin-cikolatali': { dosya: 'muffin-cikolatali' },
  'gloria-jeans-muffin-cikolatali': { dosya: 'muffin-cikolatali' },
  'kahve-dunyasi-tiramisu': { dosya: 'tiramisu' },
  'espressolab-tiramisu': { dosya: 'tiramisu' },
  'yulafli-kahvalti-kasesi': { alt: 'Kâsede kuruyemiş ve meyveli yulaf, tam üstten', foto: 'I Own My Food Art' },
  cheesecake: { alt: 'Bir dilim vişneli cheesecake, tam üstten', foto: 'ALHawraa' },
  waffle: { alt: 'Beyaz tabakta çikolatalı ve çilekli waffle, tam üstten', foto: 'Diva Plavalaguna' },
  'mantar-corbasi': { alt: 'Beyaz kâsede kremalı mantar çorbası, tam üstten', foto: 'Polina Tankilevitch' },
  'brokoli-corbasi': { alt: 'Beyaz kâsede brokoli çorbası, tam üstten', foto: 'Javier Disabato' },
  'sebze-corbasi': { alt: 'Beyaz kâsede sebze çorbası, tam üstten', foto: 'AV Phina' },
  'sahanda-yumurta': { alt: 'Siyah tavada iki sahanda yumurta, tam üstten', foto: 'Александр Трубицын' },
  krep: { alt: 'Beyaz tabakta katlanmış krep ve bal, tam üstten', foto: 'alleksana' },
  'yesil-mercimek-yemegi': { alt: 'Siyah tabakta yeşil mercimek yemeği, tam üstten', foto: 'Vural Yavas' },
  'tavuk-nugget': { alt: 'Siyah tabakta tavuk nugget ve ketçap, tam üstten', foto: 'Nadin Sh' },
  'tost-karisik': { alt: 'Peynirli ve jambonlu karışık tost, tam üstten', foto: 'Rulo Davila' },
  'mevsim-salata': { alt: 'Siyah tabakta yeşil mevsim salata, tam üstten', foto: 'Rahul Sapra' },
  'firin-patates': { alt: 'Beyaz tabakta fırın patates, tam üstten', foto: 'Markus Winkler' },
  kurabiye: { alt: 'Cam tabakta çikolatalı kurabiyeler, tam üstten', foto: 'Judy Lai' },
  kek: { alt: 'Tabakta bir dilim kek, tam üstten', foto: 'James Collington' },
  muhallebi: { alt: 'Kâsede fıstıklı muhallebi, tam üstten', foto: 'Zehra Yılmaz' },
  'tavuk-suyu-corba': { alt: 'Beyaz kâsede şehriyeli tavuk suyu çorbası, tam üstten', foto: 'Rafał Nawrocki' },
  'pirinc-pilavi': { alt: 'Beyaz kâsede pirinç pilavı, yeşil soğanla, tam üstten', foto: 'IARA MELO' },
  'firin-tavuk-sebzeli': { alt: 'Beyaz tabakta sebzeli fırın tavuk, tam üstten', foto: 'Masuma Rahaman', temsili: true }, // kayıt göğüs, fotoğraf but
  'sosisli-sandvic': { alt: 'İki sosisli sandviç, tam üstten', foto: 'alleksana' },
  'et-sote': { alt: 'Desenli tabakta biberli et sote, tam üstten', foto: 'Collab Media' },
  'durum-doner-tavuk': { alt: 'Tabakta tavuk dürüm ve patates kızartması, tam üstten', foto: 'Cristhian David Duarte' },
  tulumba: { alt: 'Tulumba tatlısı ve fıstık sosu, tam üstten', foto: 'elif tekkaya' },
  // G4: fotoğrafı henüz bulunmayan tarifli kayıtlar (EKSIK.md); ayrıntı sayfası tabak çizimiyle açılır
  'omlet-sade': { alt: 'Beyaz tabakta omlet ve yeşillik, tam üstten', foto: 'adrian vieriu' },
  'omlet-peynirli': { alt: 'Beyaz tabakta katlanmış omlet ve sebze, tam üstten', foto: 'I Own My Food Art', temsili: true },
  'sucuklu-yumurta': { alt: 'Sahanda sucuklu yumurta, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  mihlama: { alt: 'Sahanda mıhlama, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'pogaca-peynirli': { dosya: 'pogaca-sade' }, // temsilî: sade poğaça
  'pogaca-sade': { alt: 'Beyaz tabakta poğaçalar, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  acma: { alt: 'Tabakta açma, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'su-boregi': { alt: 'Yuvarlak tepside su böreği, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 3.0' },
  'ispanakli-borek': { alt: 'Tepside ıspanaklı peynirli sarma börek, tam üstten', foto: 'Nur Tok' },
  'kiymali-borek': { dosya: 'ispanakli-borek' }, // temsilî: aynı görünüş
  'patatesli-borek': { dosya: 'ispanakli-borek' }, // temsilî: aynı görünüş
  'sigara-boregi': { alt: 'Gri tabakta börek ruloları ve sos, tam üstten', foto: 'Thiago Matos', temsili: true },
  'gozleme-peynirli': { alt: 'Beyaz tabakta peynirli gözleme ve yoğurt, tam üstten', foto: 'I Own My Food Art' },
  'gozleme-patatesli': { dosya: 'gozleme-peynirli' }, // temsilî: peynirli gözleme
  'gozleme-ispanakli': { dosya: 'gozleme-peynirli' }, // temsilî: peynirli gözleme
  pisi: { alt: 'Pişiler, tam üstten', foto: 'Honacan at Turkish Wikipedia', lisans: 'CC BY-SA 3.0' },
  'bulgur-pilavi': { alt: 'Beyaz tabakta domatesli bulgur, tam üstten', foto: 'Melike', temsili: true },
  eriste: { dosya: 'makarna-salcali' }, // temsilî: salçalı makarna
  'izgara-kofte': { alt: 'Tabakta köfte ve közlenmiş sebze, tam üstten', foto: 'Polina Tankilevitch', temsili: true },
  'tavuk-kofte': { alt: 'Beyaz tabakta köfte ve ızgara sebze, tam üstten', foto: 'Polina Tankilevitch', temsili: true },
  'tavuk-sis': { alt: 'Yuvarlak tepside şiş kebaplar, tam üstten', foto: 'Miansari66', lisans: 'CC0', temsili: true }, // temsilî: şişlerin eti fotoğraftan kesin anlaşılmıyor
  'haslama-et': { alt: 'Kâsede etli et suyu ve yumurta, tam üstten', foto: 'Rendy Ramdani', temsili: true },
  kavurma: { dosya: 'et-sote' }, // temsilî: et sote
  'hamsi-tava': { alt: 'Beyaz tabakta biberli hamsi tava, tam üstten', foto: 'Yuen Tou Zan' },
  'kuru-fasulye-etli': { dosya: 'kuru-fasulye' }, // temsilî: fotoğrafta et görünmüyor
  'nohut-yemegi': { alt: 'Kâsede nohut yemeği, tam üstten', foto: 'Denis Liendo', temsili: true },
  barbunya: { alt: 'Desenli tabakta salçalı fasulye, tam üstten', foto: 'Boryslav Shoot', temsili: true },
  fava: { alt: 'Tabakta dereotlu fava, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: fotoğrafta enginarlı fava
  piyaz: { alt: 'Tabakta piyaz, tam üstten', foto: 'Chapultepec', lisans: 'Kamu malı' },
  'borulce-salatasi': { alt: 'Kâsede fasulyeli salata, tam üstten', foto: 'Missvain', lisans: 'CC BY 4.0', temsili: true }, // temsilî: fotoğrafta karışık fasulye salatası
  'etli-taze-fasulye': { alt: 'Tabakta etli taze fasulye, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  karniyarik: { dosya: 'imam-bayildi' }, // temsilî: domatesli közlenmiş patlıcan
  'imam-bayildi': { alt: 'Mavi kâsede domatesli közlenmiş patlıcan, tam üstten', foto: 'Anat Landa', temsili: true },
  turlu: { alt: 'Desenli tabakta etli sebze yahnisi, tam üstten', foto: 'Collab Media', temsili: true },
  'etli-sarma': { alt: 'Beyaz tabakta etli yaprak sarma, yoğurtla, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' }, // Hafif eğik çekim; tabak elipsi afin dönüşümle yuvarlağa düzeltildi (içerik aynı)
  'biber-dolma': { alt: 'Beyaz tabakta etli biber dolması, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' }, // Hafif eğik çekim; tabak elipsi afin dönüşümle yuvarlağa düzeltildi (içerik aynı)
  musakka: { alt: 'Beyaz tabakta musakka, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'firin-tavuk-patates': { alt: 'Beyaz tabakta fırında tavuk ve patates, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0' },
  'etli-nohut': { dosya: 'nohut-yemegi' }, // temsilî: nohut yemeği
  'ispanak-zeytinyagli': { alt: 'Kâsede ıspanak, pilav ve mercimek, tam üstten', foto: 'Elizabeth Ntalalai', temsili: true },
  'zeytinyagli-pirasa': { alt: 'Beyaz tabakta zeytinyağlı pırasa, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' }, // tabak kadraj kenarında; daire iç tabaktan
  'zeytinyagli-enginar': { alt: 'Beyaz tabakta zeytinyağlı enginar, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'kiymali-bezelye': { alt: 'Kâsede kıymalı bezelye ve patates, tam üstten', foto: 'Laura oliveira' },
  // Tarif malzemeleri (22 Aralık): çiğ hâlin fotoğrafı yok, aynı malzemenin eldeki fotoğrafı temsilî
  'makarna-tam-bugday-cig': { dosya: 'makarna-cig' }, 'nohut-unu': { dosya: 'bugday-unu' }, 'karides-cig': { dosya: 'karides' }, 'hindi-gogsu-cig': { dosya: 'tavuk-gogsu-cig' },
  'somon-cig': { dosya: 'somon-izgara' }, 'hamsi-cig': { dosya: 'hamsi-tava' }, 'mezgit-cig': { dosya: 'levrek-bugulama' }, 'bamya-cig': { dosya: 'bamya-etli' }, 'enginar-cig': { dosya: 'zeytinyagli-enginar' },
  'kiymali-patates': { dosya: 'kiymali-bezelye' }, // temsilî: bezelyeli ve patatesli kıymalı yemek
  'hunkar-begendi': { alt: 'Tabakta püre üstünde et yahnisi, tam üstten', foto: 'Cosmin Ursea', temsili: true },
  iskender: { dosya: 'pilav-ustu-doner' }, // temsilî: pilav üstü döner
  'tas-kebabi': { alt: 'Kâsede etli, salçalı yahni, tam üstten', foto: 'Pexels User', temsili: true },
  'sulu-kofte': { alt: 'Beyaz tabakta İzmir köfte, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: fotoğraf İzmir köfte (köfte ve patates salçalı suda)
  'patlican-kizartmasi': { alt: 'Patlıcan kızartması, tam üstten', foto: 'Polina Tankilevitch' },
  'icli-kofte': { alt: 'Tabakta içli köfte, tam üstten', foto: 'eat kubba', temsili: true },
  'mercimek-koftesi': { alt: 'Yuvarlak tabakta mercimek köftesi, tam üstten', foto: 'Ahzaryamed', lisans: 'CC BY-SA 4.0' },
  'firin-sebze': { alt: 'Tabakta fırında sebze ve tavuk, tam üstten', foto: 'Daderot', lisans: 'CC0', temsili: true }, // temsilî: fotoğrafta tavuk da var
  'lahana-sarmasi': { alt: 'Beyaz kâsede lahana sarması, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0' },
  'bamya-etli': { alt: 'Tabakta etli bamya, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'tavuklu-pilav-ev': { alt: 'Beyaz tabakta tavuklu pilav, tam üstten', foto: 'Kobako', lisans: 'CC BY-SA 2.5' },
  ezogelin: { dosya: 'mercimek-corbasi' }, // temsilî: fotoğraf mercimek çorbası; ezogelin bulgurlu ve naneli
  'yayla-corbasi': { alt: 'Kırmızı kâsede yoğurtlu çorba, tam üstten', foto: 'Denys Gromov' },
  tarhana: { alt: 'Beyaz tabakta tarhana çorbası, tam üstten', foto: 'Reinhard Kraasch', lisans: 'CC BY-SA 4.0' },
  'iskembe-corbasi': { alt: 'Kâsede işkembe çorbası, tam üstten', foto: 'Kiril Kapustin', lisans: 'CC BY 2.5' },
  'dugun-corbasi': { alt: 'Kâsede yumurtalı çorba, tam üstten', foto: 'Jahra Tasfia Reza', temsili: true },
  'kelle-paca': { dosya: 'haslama-et' }, // temsilî: etli et suyu çorbası
  'coban-salata': { alt: 'Beyaz tabakta çoban salata, limonla, tam üstten', foto: 'Mavi Yıldız Restoran Cumalıkızık Bursa' },
  'gavurdagi-salatasi': { alt: 'Cam kâsede cevizli, domatesli salata, tam üstten', foto: 'Levent Tatli', temsili: true },
  'patlican-salatasi': { alt: 'Tavada narlı patlıcan salatası, tam üstten', foto: 'Denys Gromov' },
  'izgara-sebze': { alt: 'Beyaz tabakta ızgara sebze, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: fotoğrafta tavuk ve humus da var
  cacik: { dosya: 'haydari' }, // eski fotoğraf cacığa benzemiyordu (22 Aralık)
  haydari: { alt: 'Kâsede naneli süzme yoğurt, tam üstten', foto: 'Shameel mukkath' },
  'acili-ezme': { alt: 'Beyaz tabakta acılı ezme, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'pide-kiymali': { alt: 'Cam tabakta kıymalı pideler, tam üstten', foto: 'Tuba Şen' },
  'pide-kusbasili': { dosya: 'pide-kiymali' }, // temsilî: kıymalı pide
  'nohutlu-tavuklu-pilav': { alt: 'Beyaz tabakta tavuklu pilav, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: nohut görünmüyor
  cheeseburger: { dosya: 'hamburger' }, // temsilî: fotoğraf peynirsiz hamburger
  'tavuk-burger': { dosya: 'hamburger' }, // temsilî: aynı görünüş
  'islak-hamburger': { dosya: 'hamburger' }, // temsilî: aynı görünüş
  'tost-kasarli': { dosya: 'tost-karisik' }, // temsilî: fotoğraf karışık tost
  kumpir: { alt: 'Tabakta kumpir ve yeşillik, tam üstten', foto: 'Andy Li', lisans: 'CC0', temsili: true }, // temsilî: fotoğrafta fasulyeli ve kaşarlı fırın patates
  'cig-kofte-durum': { dosya: 'cig-kofte' }, // temsilî: aynı görünüş
  tantuni: { dosya: 'durum-doner-tavuk' }, // temsilî: aynı görünüş
  'kofte-ekmek': { dosya: 'balik-ekmek' }, // temsilî: ekmek arası balık
  'durum-tavuk-sis': { dosya: 'durum-doner-tavuk' }, // temsilî: fotoğraf döner dürüm
  kadayif: { alt: 'Fıstıklı kadayıf, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: fotoğraftaki fıstıklı
  sekerpare: { alt: 'Bademli şekerpare, tam üstten', foto: 'August.Kollmann', lisans: 'CC BY-SA 4.0' },
  revani: { alt: 'Beyaz tabakta hindistancevizli revani, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  kazandibi: { alt: 'Bir dilim kazandibi', foto: 'Basak', lisans: 'CC BY-SA 4.0' }, // Hafif eğik çekim; tabaktan ayrılıp kadraja alındı (tools/tabak-doldur.py)
  puding: { alt: 'Kapta çikolatalı puding, tam üstten', foto: 'Maria Orlova', temsili: true },
  guellac: { alt: 'Tabakta narlı güllaç, tam üstten', foto: 'Gözde Z.' },
  asure: { alt: 'Mavi kâsede incirli aşure, tam üstten', foto: 'Rukiye Demir' },
  'irmik-helvasi': { alt: 'Tabakta irmik helvası, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  profiterol: { alt: 'Çikolata soslu üç profiterol', foto: 'Nadin Sh' }, // Hafif eğik çekim; tabaktan ayrılıp kadraja alındı (tools/tabak-doldur.py)
  trilece: { alt: 'Kare kesilmiş sütlü tatlı, tam üstten', foto: 'Nano Erdozain', temsili: true },
  // Salatalar (6 Aralık gece)
  'sezar-salata': { alt: 'Beyaz tabakta tavuklu Sezar salata, krutonlu, tam üstten', foto: 'Alejandro Aznar' },
  'ton-balikli-salata': { alt: 'Tabakta mısırlı ton balıklı salata, tam üstten', foto: 'Aida Shukuhi' },
  'tavuklu-salata': { alt: 'Kâsede ızgara tavuklu salata, tam üstten', foto: 'stino .co' },
  'akdeniz-salatasi': { alt: 'Beyaz tabakta beyaz peynirli Akdeniz salatası, tam üstten', foto: 'Christina Petsos' },
  'kinoa-salatasi': { alt: 'Beyaz kâsede nohutlu kinoa salatası, tam üstten', foto: 'Mohammed-Ali Hamadache', temsili: true },
  'nohut-salatasi': { alt: 'Beyaz kâsede nohut salatası, tam üstten', foto: 'Cajsa Lilliehook from Portland', lisans: 'CC BY-SA 2.0' },
  'yesil-mercimek-salatasi': { alt: 'Beyaz tabakta yeşil mercimek salatası, tam üstten', foto: 'Sharon Chen from Austin, United States', lisans: 'CC BY 2.0' },
  'roka-salatasi': { alt: 'Beyaz tabakta roka salatası, tam üstten', foto: 'Anna Tukhfatullina Food Photographer/Stylist', temsili: true },
  'patates-salatasi': { alt: 'Tabakta patates salatası, tam üstten', foto: 'jules', lisans: 'CC BY 2.0', temsili: true }, // temsilî: fotoğrafta pastırmalı patates salatası
  'avokadolu-salata': { alt: 'Beyaz tabakta avokadolu yeşil salata, tam üstten', foto: 'Lisa Fotios' },
  'makarna-salatasi': { alt: 'Kâsede ton balıklı makarna salatası, tam üstten', foto: 'Eiliv Aceron' },
  // Ürün seti (otomatik: tools/urun-kayit.py)
  sogan: { alt: 'Soğan, tek ürün', foto: 'Paul Seling', urun: true },
  domates: { alt: 'Domates, tek ürün', foto: 'Frank Schrader', urun: true },
  zeytinyagi: { alt: 'Zeytinyağı, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  tuz: { alt: 'Tuz, tek ürün', foto: 'Monstera Production', urun: true },
  'haslanmis-yumurta': { alt: 'Haşlanmış yumurta, tek ürün', foto: 'Evgeniy Alekseyev', urun: true },
  'limon-suyu': { alt: 'Limon suyu, tek ürün', foto: 'Yiğit Can Özay', urun: true },
  'bugday-unu': { alt: 'Buğday unu (beyaz), tek ürün', foto: 'Tara Winstead', urun: true },
  'yesil-biber': { alt: 'Yeşil biber (sivri/çarliston), tek ürün', foto: 'Munawar Hussain', urun: true },
  sarimsak: { alt: 'Sarımsak, tek ürün', foto: 'Татьяна Довгополик', urun: true },
  maydanoz: { alt: 'Maydanoz, tek ürün', foto: 'alleksana', urun: true },
  'patates-cig': { alt: 'Patates (çiğ), tek ürün', foto: 'Bruno Scramgnon', urun: true },
  'patlican-cig': { alt: 'Patlıcan (çiğ), tek ürün', foto: 'Burak The Weekender', urun: true },
  salatalik: { alt: 'Salatalık, tek ürün', foto: 'kaboompics', urun: true },
  kabak: { alt: 'Kabak (çiğ/haşlanmış), tek ürün', foto: 'Rahime Gül', urun: true },
  'kirmizi-biber': { alt: 'Kırmızı biber (kapya), tek ürün', foto: 'Екатерина', urun: true },
  tereyagi: { alt: 'Tereyağı, tek ürün', foto: 'Vladimír Sládek', urun: true },
  seker: { alt: 'Şeker (toz/küp), tek ürün', foto: 'Irma Sjachlan', urun: true },
  'dana-kiyma-cig': { alt: 'Dana kıyma (çiğ, orta yağlı), tek ürün', foto: 'Alexas Fotos', urun: true },
  'sut-tam-yagli': { alt: 'Süt (tam yağlı), tek ürün', foto: 'Engin Akyurt', urun: true },
  'pirinc-cig': { alt: 'Pirinç (çiğ), tek ürün', foto: 'Waskyria Miranda', urun: true },
  'yogurt-tam-yagli': { alt: 'Yoğurt (tam yağlı), tek ürün', foto: 'mustafa türkeri', urun: true },
  havuc: { alt: 'Havuç, tek ürün', foto: 'Dziana Hasanbekava', urun: true },
  'tavuk-gogsu-cig': { alt: 'Tavuk göğsü (çiğ, derisiz), tek ürün', foto: 'Leeloo The First', urun: true },
  marul: { alt: 'Marul / yeşillik, tek ürün', foto: 'This Life\'s Illusions', urun: true },
  dereotu: { alt: 'Dereotu, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  ceviz: { alt: 'Ceviz içi, tek ürün', foto: 'kaboompics', urun: true },
  'nohut-cig': { alt: 'Nohut (çiğ, kuru), tek ürün', foto: 'Paula Berken', urun: true },
  mantar: { alt: 'Mantar (çiğ/haşlanmış), tek ürün', foto: 'alleksana', urun: true },
  'ispanak-cig': { alt: 'Ispanak (çiğ), tek ürün', foto: 'Bogdan Krupin', urun: true },
  'kirmizi-mercimek-cig': { alt: 'Kırmızı mercimek (çiğ, kuru), tek ürün', foto: 'MART PRODUCTION', urun: true },
  'beyaz-ekmek': { alt: 'Dilimlenmiş beyaz ekmek', foto: 'Tika Sofyan', urun: true },
  'makarna-cig': { alt: 'Çiğ spagetti demeti', foto: 'Polina Tankilevitch', urun: true },
  'tam-bugday-ekmek': { alt: 'İki dilim tam buğday ekmeği', foto: 'Polina Tankilevitch', urun: true },
  'cavdar-ekmek': { alt: 'Bir dilim çavdar ekmeği', foto: 'Polina Tankilevitch', urun: true },
  'kepekli-ekmek': { alt: 'Dilimlenmiş kepekli ekmek', foto: 'Polina Tankilevitch', urun: true },
  bazlama: { alt: 'Üst üste bazlamalar', foto: 'Ana Palade', urun: true },
  'pirinc-haslanmis': { alt: 'Kâsede haşlanmış pirinç, tam üstten', foto: 'Robert Moutongoh', urun: true },
  elma: { alt: 'Elma, tek ürün', foto: 'mali maeder', urun: true },
  muz: { alt: 'Muz, tek ürün', foto: 'wutthichai charoenburi', urun: true },
  portakal: { alt: 'Portakal, tek ürün', foto: 'Hanna Pad', urun: true },
  mandalina: { alt: 'Mandalina, tek ürün', foto: 'Daniel Lee', urun: true },
  greyfurt: { alt: 'Greyfurt, tek ürün', foto: 'Liana Horodetska', urun: true },
  karpuz: { alt: 'Karpuz, tek ürün', foto: 'Rodion Kutsaiev', urun: true },
  kavun: { alt: 'Kavun, tek ürün', foto: 'kaboompics', urun: true },
  uzum: { alt: 'Üzüm, tek ürün', foto: 'ready made', urun: true },
  cilek: { alt: 'Çilek, tek ürün', foto: 'kaboompics', urun: true },
  kiraz: { alt: 'Kiraz, tek ürün', foto: 'Lisa Fotios', urun: true },
  visne: { alt: 'Vişne, tek ürün', foto: 'Veronika Kozlova', urun: true, temsili: true },
  armut: { alt: 'Armut, tek ürün', foto: 'Evgeniy Alekseyev', urun: true },
  incir: { alt: 'İncir (taze), tek ürün', foto: 'Tijana Drndarski', urun: true },
  kayisi: { alt: 'Kayısı (taze), tek ürün', foto: 'kaboompics', urun: true },
  erik: { alt: 'Erik, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  kivi: { alt: 'Kivi, tek ürün', foto: 'César Guel', urun: true },
  nar: { alt: 'Nar, tek ürün', foto: 'Gustavo Fring', urun: true },
  hurma: { alt: 'Hurma, tek ürün', foto: 'Ebru DOĞAN', urun: true },
  'kuru-incir': { alt: 'Kuru incir, tek ürün', foto: 'Vural Yavas', urun: true },
  findik: { alt: 'Fındık, tek ürün', foto: 'Engin Akyurt', urun: true },
  badem: { alt: 'Badem, tek ürün', foto: 'Gantas Vaičiulėnas', urun: true },
  'antep-fistigi': { alt: 'Antep fıstığı (kavrulmuş, tuzlu), tek ürün', foto: 'paul wence', urun: true },
  'karisik-kuruyemis': { alt: 'Karışık kuruyemiş, tek ürün', foto: 'Ilona Jurtschenko-Roelofs', urun: true },
  'kabak-cekirdegi': { alt: 'Kabak çekirdeği (içi), tek ürün', foto: 'Vie Studio', urun: true },
  cips: { alt: 'Patates cipsi, tek ürün', foto: 'icon0 com', urun: true },
  biskuvi: { alt: 'Bisküvi (sade/petibör), tek ürün', foto: 'Леся Терехова', urun: true, temsili: true },
  'pirinc-patlagi': { alt: 'Pirinç patlağı, tek ürün', foto: 'Eva Bronzini', urun: true },
  'protein-bar': { alt: 'Protein bar, tek ürün', foto: 'Towfiqu barbhuiya', urun: true, temsili: true },
  kefir: { alt: 'Kefir (sade), tek ürün', foto: 'Engin Akyurt', urun: true, temsili: true },
  'beyaz-peynir': { alt: 'Beyaz peynir (tam yağlı), tek ürün', foto: 'Patrick', urun: true },
  'lor-peyniri': { alt: 'Lor peyniri, tek ürün', foto: 'kaboompics', urun: true },
  'siyah-zeytin': { alt: 'Siyah zeytin, tek ürün', foto: 'Rene Strgar', urun: true },
  bal: { alt: 'Bal, tek ürün', foto: 'Adonyi Gábor', urun: true },
  pekmez: { alt: 'Üzüm pekmezi, tek ürün', foto: 'Jvalenciazz Jhon', urun: true, temsili: true },
  'findik-kremasi': { alt: 'Fındık kreması (kakaolu), tek ürün', foto: 'Fatih Doğrul', urun: true },
  'cay-sekersiz': { alt: 'Çay (şekersiz), tek ürün', foto: 'Zulfugar Karimov', urun: true },
  'turk-kahvesi-sade': { alt: 'Türk kahvesi (sade), tek ürün', foto: 'Ayşegül', urun: true },
  'filtre-kahve': { alt: 'Filtre kahve / americano (sade), tek ürün', foto: 'Márcio Carvalho', urun: true },
  latte: { alt: 'Latte (tam yağlı süt), tek ürün', foto: 'Kunal Lakhotia', urun: true },
  kola: { alt: 'Kola, tek ürün', foto: 'Ron Lach', urun: true },
  'meyve-suyu': { alt: 'Meyve suyu (nektar), tek ürün', foto: 'César O\'neill', urun: true },
  soda: { alt: 'Soda / maden suyu (sade), tek ürün', foto: 'Srattha Nualsate', urun: true },
  'meyveli-soda': { alt: 'Meyveli soda, tek ürün', foto: 'Engin Akyurt', urun: true },
  limonata: { alt: 'Limonata (şekerli), tek ürün', foto: 'Laura Chouette', urun: true },
  'buzlu-cay': { alt: 'Soğuk çay (hazır, şekerli), tek ürün', foto: 'Deybson Mallony', urun: true },
  salep: { alt: 'Salep (sütlü, şekerli), tek ürün', foto: 'elif tas', urun: true, temsili: true },
  bira: { alt: 'Bira, tek ürün', foto: 'Adonyi Gábor', urun: true },
  'sarap-kirmizi': { alt: 'Şarap (kırmızı), tek ürün', foto: 'Alexandru Molnar', urun: true },
  pastirma: { alt: 'Pastırma, tek ürün', foto: 'Osman Arabacı', urun: true },
  sosis: { alt: 'Sosis (tavuk/dana), tek ürün', foto: 'Deane Bayas', urun: true, temsili: true },
  'ton-baligi-suda': { alt: 'Ton balığı konserve (suda, süzülmüş), tek ürün', foto: 'Towfiqu barbhuiya', urun: true },
  roka: { alt: 'Roka, tek ürün', foto: 'Polina Tankilevitch', urun: true },
  brokoli: { alt: 'Brokoli (haşlanmış), tek ürün', foto: 'Sixpath Of Dewa', urun: true },
  karnabahar: { alt: 'Karnabahar (haşlanmış), tek ürün', foto: 'Mustafa Akın', urun: true },
  bezelye: { alt: 'Bezelye (haşlanmış), tek ürün', foto: 'R Khalil', urun: true },
  'misir-haslanmis': { alt: 'Mısır (haşlanmış koçan), tek ürün', foto: 'mackling', urun: true, temsili: true },
  'patates-haslanmis': { alt: 'Patates (haşlanmış), tek ürün', foto: 'Maria Orlova', urun: true, temsili: true },
  pancar: { alt: 'Pancar (haşlanmış), tek ürün', foto: 'Eva Bronzini', urun: true, temsili: true },
  tursu: { alt: 'Turşu (karışık), tek ürün', foto: 'Polina Tankilevitch', urun: true },
  avokado: { alt: 'Avokado, tek ürün', foto: 'Jessica Lewis thepaintedsquare', urun: true },
  'pirasa-cig': { alt: 'Pırasa (çiğ), tek ürün', foto: 'Larisa P.', urun: true },
  'taze-fasulye-cig': { alt: 'Taze fasulye (çiğ), tek ürün', foto: 'kaboompics', urun: true },
  'lahana-cig': { alt: 'Beyaz lahana (çiğ), tek ürün', foto: 'Markus Winkler', urun: true },
  'balkabagi-cig': { alt: 'Bal kabağı (çiğ), tek ürün', foto: 'Leeloo The First', urun: true, temsili: true },
  'mevsim-salata-sossuz': { alt: 'Mevsim salata (sossuz), tek ürün', foto: 'kaboompics', urun: true },
  'ay-cekirdegi': { alt: 'Ay çekirdeği (tuzlu, içi), tek ürün', foto: 'Nivedha Somasundaram', urun: true },
  kraker: { alt: 'Kraker (tuzlu), tek ürün', foto: 'Edita Brus', urun: true, temsili: true },
  'patlamis-misir': { alt: 'Patlamış mısır (yağlı, tuzlu), tek ürün', foto: 'Srattha Nualsate', urun: true },
  'ayicek-yagi': { alt: 'Ayçiçek yağı, tek ürün', foto: 'Mareefe', urun: true, temsili: true },
  ketcap: { alt: 'Ketçap, tek ürün', foto: 'Teja J', urun: true },
  // Malzemesi yemeğin kendisi olan iki atıştırmalık: tarif vitrininin aynısı (tools/tarif-vitrin.py)
  'elma-fistik-ezmesi': { alt: 'Elma ve fıstık ezmesi, yan yana', foto: 'mali maeder ve ROMAN ODINTSOV', urun: true, kume: true },
  'humus-havuc-tabagi': { alt: 'Humus ve havuç, yan yana', foto: 'Ruken Kobatan ve Dziana Hasanbekava', urun: true, kume: true },
  'fistik-ezmesi': { alt: 'Fıstık ezmesi, tek ürün', foto: 'ROMAN ODINTSOV', urun: true },
  'cikolata-sutlu': { alt: 'Çikolata (sütlü), tek ürün', foto: 'alleksana', urun: true },
  'cikolata-bitter': { alt: 'Çikolata (bitter %70), tek ürün', foto: 'Vie Studio', urun: true },
  'yulaf-ezmesi': { alt: 'Yulaf ezmesi (kuru), tek ürün', foto: 'Karyna Panchenko', urun: true },
  granola: { alt: 'Granola, tek ürün', foto: 'Gilmer Diaz Estela', urun: true },
  'mercimek-haslanmis': { alt: 'Siyah tabakta mercimek yemeği, tam üstten', foto: 'Vural Yavas', urun: true, temsili: true },
  'misir-gevregi': { alt: 'Kâsede sütlü mısır gevreği, tam üstten', foto: 'Salah Özil', urun: true },
  'dana-kiyma': { alt: 'Kâsede pişmiş kıyma, tam üstten', foto: 'IARA MELO', urun: true },
  'kalamar-tava': { alt: 'Siyah tabakta kalamar tava, tam üstten', foto: 'Nikita Krasnov', urun: true },
  'pilav-ustu-doner': { alt: 'Tabakta pilav üstü döner ve patates, tam üstten', foto: 'A graphics', urun: true, temsili: true },
  'yesil-zeytin': { alt: 'Kâsede yeşil zeytin, tam üstten', foto: 'Renee B', urun: true },
  leblebi: { alt: 'Kâsede leblebi, tam üstten', foto: 'Mustafa Akın', urun: true },
  'yer-fistigi': { alt: 'Kâsede kavrulmuş yer fıstığı, tam üstten', foto: 'Elizabeth Ntalalai', urun: true },
  'krem-peynir': { alt: 'Kraker üstünde krem peynir, tam üstten', foto: 'kaboompics', urun: true, temsili: true },
  mozzarella: { alt: 'Tabakta taze mozzarella ve domates, tam üstten', foto: 'Manuel Mouzo', urun: true, temsili: true },
  dondurma: { alt: 'Kâsede dondurma ve ahududu, tam üstten', foto: 'solod_sha Content creator', urun: true },
  galeta: { alt: 'Bardakta susamlı galeta, tek ürün', foto: 'Polverini Lian', urun: true },
  'pide-ekmegi': { alt: 'Pide ekmeği, tek ürün', foto: 'Furkan Tumer', urun: true, temsili: true },
  'yulaf-ekmek': { alt: 'Dilimlenmiş yulaflı ekmek, tek ürün', foto: 'Mariana Kurnyk', urun: true, temsili: true },
  'sardalya-izgara': { alt: 'Desenli tabakta sardalya ve limon, tam üstten', foto: 'HACI HÜSEYİN EROL', urun: true },
  'whey-protein': { alt: 'Ölçü kaşığında protein tozu, tek ürün', foto: 'Towfiqu barbhuiya', urun: true },
  ayva: { alt: 'Yapraklı ayva, tek ürün', foto: 'Sylwester Ficek', urun: true },
  'asma-yapragi-salamura': { alt: 'Asma yaprağı, tek ürün', foto: 'tugay aydın', urun: true },
  lokum: { alt: 'Pudra şekerli lokum, tek ürün', foto: 'Mahmood Zaraei', urun: true },
  'lokum-fistikli': { alt: 'Fıstıklı lokum, tek ürün', foto: 'Ali Dashti', urun: true },
  boza: { alt: 'Bardakta tarçınlı boza, tek ürün', foto: 'Fernando Capetillo', urun: true, temsili: true },
  'sarap-beyaz': { alt: 'Kadehte beyaz şarap, tek ürün', foto: 'Aurelijus U.', urun: true },
  'alabalik-izgara': { alt: 'Tabakta ızgara balık, tek ürün', foto: 'Masuma Rahaman', urun: true, temsili: true },
  'cipura-izgara': { alt: 'Tabakta ızgara balık, tek ürün', foto: 'Masuma Rahaman', urun: true, temsili: true },
  lavas: { alt: 'Katlanmış lavaş, tam üstten', foto: 'Brunxs', urun: true, temsili: true },
  'adana-kebap': { alt: 'Tabakta Adana kebap, közlenmiş sebze ve patates, tam üstten', foto: 'J KREATOR', urun: true },
  'doner-tavuk': { alt: 'Tabakta tavuk döner, tam üstten', foto: 'Studio D7', urun: true },
  'kuzu-pirzola': { alt: 'Tabakta ızgara kuzu pirzola, tam üstten', foto: 'Razane Adra', urun: true },
  'midye-dolma': { alt: 'Tabakta midye, tam üstten', foto: 'Роман Нагаевский', urun: true, temsili: true },
  recel: { alt: 'Kavanozda reçel, tam üstten', foto: 'kaboompics', urun: true },
  'kuru-kayisi': { alt: 'Desenli tabakta gün kurusu kayısı, tam üstten', foto: 'Golboo Maghooli', urun: true },
  'hindi-fume': { alt: 'Dilimlenmiş füme et, tek ürün', foto: 'Adonyi Gábor', urun: true, temsili: true },
  'bulgur-cig': { alt: 'Tahta kaşıkta bulgur, tek ürün', foto: 'Victoria Bowers', urun: true },
  'kuzu-sis': { alt: 'Tabakta ızgara şiş kebap ve domates, tam üstten', foto: 'Polina Tankilevitch', urun: true, temsili: true },
  sucuk: { alt: 'Tabakta ızgara sucuk, turşu ve domates, tam üstten', foto: 'Ahmed Bhutta', urun: true, temsili: true },
  'patlican-kozlenmis': { alt: 'Közlenmiş patlıcan, tam üstten', foto: 'Luca Volpe Productions', urun: true },
  salgam: { alt: 'Bardakta buzlu şalgam, tam üstten', foto: 'Srattha Nualsate', urun: true, temsili: true },
  'kasar-peyniri': { alt: 'Sarı peynir dilimi, tek ürün', foto: 'Arda Anil', urun: true, temsili: true },
  raki: { alt: 'Bardakta anasonlu beyaz içecek, tek ürün', foto: 'Charlotte May', urun: true, temsili: true },
  seftali: { alt: 'Kâsede şeftali, tam üstten', foto: 'Sibel Ö.', urun: true },
  'biber-salcasi': { alt: 'Kâsede biber ezmesi ve limon, tam üstten', foto: 'Wahyu Prabowo', urun: true, temsili: true },
  'yesil-mercimek-cig': { alt: 'Kâsede yeşil bakliyat, tam üstten', foto: 'Vie Studio', urun: true, temsili: true },
  'enerji-icecegi': { alt: 'Etiketsiz içecek kutusu, tek ürün', foto: 'Леся Терехова', urun: true, temsili: true },
  gofret: { alt: 'Gofret, tek ürün', foto: 'Jacek Halicki', lisans: 'CC BY-SA 4.0', urun: true },
  'kakaolu-sut': { alt: 'Bardakta kakaolu süt, tek ürün', foto: 'stevepb', lisans: 'CC0', urun: true },
  'balik-ekmek': { alt: 'Balık ekmek, tek ürün', foto: 'Benreis', lisans: 'CC BY 3.0', urun: true },
  hardal: { alt: 'Sos kabında Dijon hardalı, tam üstten', foto: 'Andy Li', lisans: 'CC0', urun: true },
  kaymak: { alt: 'Kâsede kaymak, tam üstten', foto: 'Acabashi', lisans: 'CC BY-SA 4.0', urun: true, temsili: true },
  'dil-peyniri': { alt: 'Cam kapta katlanmış dil peyniri', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  'tahin-helvasi': { alt: 'Dilimlenmiş tahin helvası', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  'cheesecake-lotus': { alt: 'Desenli beyaz tabakta lotus bisküvili, karamel kremalı küçük cheesecake', foto: 'Francesc Fort', lisans: 'CC BY-SA 4.0', urun: true },
  sundae: { alt: 'Ayaklı cam kâsede çikolatalı dondurma topları ve gofret çubuk', foto: 'Jahra Tasfia Reza', urun: true },
  'cheesecake-karamelli': { alt: 'Tabakta üstü karamel kremalı küçük cheesecake', foto: 'Pouyan Moujoodi', urun: true },
  'cookie-fistik-ezmeli': { alt: 'Beyaz tabakta çatal izli üç fıstık ezmeli kurabiye', foto: 'Aimee Plesa from Springboro OH, USA', lisans: 'CC BY 2.0', urun: true },
  'muffin-sade': { alt: 'Kâğıt kalıbında sade vanilyalı muffin', foto: 'W.carter', lisans: 'CC BY-SA 4.0', urun: true },
  'muffin-frambuazli': { alt: 'Üstünde frambuaz parçaları görünen tek muffin', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  'elmali-tarcinli-kek': { alt: 'Mavi tabakta tarçınlı elma dilimli bir kare elmalı kek, üstten', foto: 'Samar Hameed', urun: true },
  'affogato-tatli': { alt: 'Tabaklı beyaz fincanda espresso içinde vanilyalı dondurma (affogato)', foto: 'mohammad khorram', urun: true },
  'portakal-suyu': { alt: 'Pipetli ve portakal dilimli bir bardak portakal suyu', foto: 'Wart Oxana', urun: true },
  'kuru-armut': { alt: 'Beyaz kâsede kuru armut dilimleri, üstten', foto: 'Joris Egger', lisans: 'CC BY-SA 3.0', urun: true },
  'cheesecake-limonlu': { alt: 'Benekli tabakta sarı limon kremalı bir dilim cheesecake', foto: 'Zehra K.', urun: true },
  'cheesecake-yaban-mersinli': { alt: 'Yaban mersini soslu bir dilim cheesecake', foto: 'Chris Gladis', lisans: 'CC BY 2.0', urun: true },
  'cheesecake-oreo': { alt: 'Beyaz tabakta bisküvi parçalı bir dilim Oreo\'lu cheesecake', foto: 'Angela Khebou', urun: true },
  'banana-bread': { alt: 'Beyaz zeminde cevizli muzlu kek ve iki dilimi, üstten', foto: 'Polina Tankilevitch', urun: true },
  'san-sebastian-cikolatali': { alt: 'Beyaz tabakta üstüne çikolata sos dökülmüş bir dilim San Sebastian cheesecake', foto: 'Melike B', urun: true },
  'brownie-cevizli': { alt: 'Beyaz servis tabağında üstü cevizli bir dilim brownie', foto: 'Ashwin Kumar', urun: true },
  'waffle-sade': { alt: 'Beyaz zeminde tek, sade altın rengi waffle', foto: 'Markus Winkler', urun: true },
  'dondurma-cikolatali': { alt: 'Beyaz kasede bir top çikolatalı dondurma', foto: 'DS stories', urun: true },
  'dondurma-limonlu': { alt: 'Kadehte limon kabuğu süslü iki top limonlu sorbe', foto: 'Alexandr Zhukovskyi', urun: true },
  'simit-sarayi-sade-cookie': { alt: 'Beyaz zeminde tek, sade çatlak yüzeyli kurabiye', foto: 'Kate L.', urun: true },
  'simit-sarayi-cikolatali-ekler': { alt: 'Beyaz zeminde çikolata kaplı tek ekler', foto: 'Max Griss', urun: true },
  'cikolatali-bar': { alt: 'Beyaz zeminde üst üste dizilmiş, kesiti görünen karamelli fıstıklı çikolata bar parçaları', foto: 'Polina Tankilevitch', urun: true },
  'cookie-lotus': { alt: 'Mavi zeminde üstü karamelli krema ve bisküvi kırıntılı tek cookie, üstten', foto: 'Mirlind Krasniqi', urun: true },
  'tarif-peynirli-ekmek': { alt: 'Açık renk tabakta beyaz peynir ve domatesli tek dilim kızarmış ekmek', foto: 'Roman Odintsov', urun: true },
  'arabica-visneli-brownie': { alt: 'Desenli tabakta vişneli ve beyaz çikolata parçalı bir dilim brownie', foto: 'Arda Kaykısız', urun: true },
  'cheesecake-frambuazli': { alt: 'Beyaz tabakta frambuazlı ve frambuaz soslu bir dilim cheesecake, üstten', foto: 'Nati', urun: true },
  'dondurmali-waffle': { alt: 'Beyaz tabakta pudra şekerli waffle ve cam kâsede dondurma, tam üstten', foto: 'April Miyako', urun: true },
  'cheesecake-cilekli': { alt: 'Kâsede bol çilek soslu cheesecake ve nane yaprağı, tam üstten', foto: 'Nadin Sh', urun: true },
  'cheesecake-mango': { alt: 'Küçük tabakta üstü mango jöleli, içinde mango parçaları olan bir dilim cheesecake', foto: 'Hanna Pad', urun: true },
  'cookie-yulafli-uzumlu': { alt: 'Siyah zeminde yulaf taneleri ve kuru üzüm görünen yulaflı kurabiye', foto: 'Terrance Barksdale', urun: true },
  'kruvasan-bademli': { alt: 'Üstü badem dilimli ve pudra şekerli bademli kruvasan', foto: 'Polina Tankilevitch', urun: true },
  'tart-cikolatali': { alt: 'Krem tabakta çikolata ağlı küçük çikolatalı tart ve kaşık, tam üstten', foto: 'Dilpreetkaur Matta', urun: true },
  'waffle-muzlu-cikolatali': { alt: 'Koyu tabakta muz dilimli waffle, üstünde dondurma, tam üstten', foto: 'Rodrigo kokama', urun: true },
  'dondurma-fistikli': { alt: 'Beyaz seramik kâsede antep fıstıklı dondurma topları, üstünde fıstık parçaları', foto: 'Valeria Boltneva', urun: true },
  'dondurma-kulah-top': { alt: 'Külahta iki top dondurma, üstünde çikolata sos ve renkli şeker', foto: 'Claudio Ruiz', urun: true },
  'cevizli-baklava': { alt: 'Beyaz tabakta şerbetli cevizli baklava ve çatal, tam üstten', foto: 'Stefan Lakic', urun: true },
  'tarif-suzme-kase': { alt: 'Beyaz kâsede yoğurt üstünde dilimlenmiş çilekler, tam üstten', foto: 'elif tekkaya', urun: true },
  'mate-cayi': { alt: 'Bombillalı su kabağı mate kabında yerba mate', foto: 'Jorge Alfonso Hernández', lisans: 'Kamu malı', urun: true },
  espresso: { alt: 'Siyah zeminde beyaz fincan tabağında kremalı espresso, tam üstten', foto: 'Nao Triponez', urun: true },
  cappuccino: { alt: 'Gri fincan tabağında latte art süslü cappuccino, tam üstten', foto: 'Tirachard Kumtanom', urun: true },
  'flat-white': { alt: 'Beyaz fincan tabağında kalp desenli flat white, tam üstten', foto: 'Khushal K', urun: true },
  'latte-buzlu': { alt: 'Ayaklı cam bardakta buzlu latte; sütün üstünde espresso katmanı', foto: 'Su La Pyae', urun: true },
  'chai-latte': { alt: 'Tarçın serpilmiş köpüklü chai latte, cam fincanda tam üstten', foto: 'Merve Arlı', urun: true },
  'matcha-latte': { alt: 'Beyaz fincanda kalp desenli yeşil matcha latte, üstten', foto: 'Maria Eduarda Godoi', urun: true },
  'frappe-sade': { alt: 'Uzun cam bardakta köpüklü buzlu kahve, krem şantisiz', foto: 'Essam Mohammad', urun: true },
  'mocha-kremali': { alt: 'Kulplu cam bardakta krem şanti ve çikolata parçalı mocha', foto: 'Franco Monsalvo', urun: true },
  'frappe-karamel': { alt: 'Uzun bardakta krem şantili, karamel soslu buzlu kahve (frappuccino)', foto: 'Lucas Durães', urun: true },
  'sicak-cikolata': { alt: 'Cam kupada krem şantili sıcak çikolata', foto: 'Doğu Tuncer', urun: true },
  cortado: { alt: 'Küçük cam bardakta sütlü espresso (cortado)', foto: 'Vova Kras', urun: true },
  'earl-grey': { alt: 'Cam fincanda poşet siyah çay, mantar altlık üstünde', foto: 'Karen Laårk Boshoff', urun: true },
  'karamel-macchiato': { alt: 'Cam bardakta süt, üstte kahve köpüğü ve karamel sos süzmeli soğuk kahve', foto: 'Amanda Soucha', urun: true },
  'hazir-kahve-3u1': { alt: 'Çizgili seramik kupada köpüklü sütlü kahve, mantar altlıkta', foto: 'Gülşah Aydoğan', urun: true },
  'papatya-cayi': { alt: 'Beyaz fincanda papatya çiçekleri yüzen papatya çayı, tam üstten', foto: 'hello aesthe', urun: true },
  'nane-limon': { alt: 'Cam kupada açık sarı nane limon, yanında limon ve nane dalı', foto: 'Visions of Asia', urun: true },
  'kusburnu-cayi': { alt: 'Beyaz fincanda kuşburnu çayı, tabağında kuşburnu meyveleri ve yapraklar', foto: 'Pixabay', urun: true },
  'kekik-cayi': { alt: 'Cam kâsede içinde kekik dalı olan kekik çayı, tam üstten', foto: 'Olena Bohovyk', urun: true },
  'tarcin-cayi': { alt: 'Gri seramik kupada çubuk tarçınlı tarçın çayı', foto: 'Charlotte May', urun: true },
  'zencefil-cayi': { alt: 'Cam fincanda zencefil çayı, yanında taze zencefil kökü', foto: 'Masuma Rahaman', urun: true },
  'zencefil-limon-bal': { alt: 'Fincanda zencefilli limonlu çay, yanında zencefil kökü, limon dilimleri ve bal kavanozu', foto: 'Lusynda <3', urun: true },
  'hibiskus-cayi': { alt: 'Cam fincanda kırmızı hibiskus çayı, yanında hibiskus çiçekleri, tam üstten', foto: 'Masuma Rahaman', urun: true },
  'yasemin-cayi': { alt: 'Cam fincanda yüzen beyaz yasemin çiçekleriyle yasemin çayı, tam üstten', foto: 'Julia Filirovska', urun: true },
  'biberiye-cayi': { alt: 'Cam fincanda içinde biberiye dalı olan biberiye çayı, tam üstten', foto: 'Masuma Rahaman', urun: true },
  'bubble-tea': { alt: 'Uzun bardakta tapyoka incili sütlü bubble tea, pipetli', foto: 'Shameel mukkath', urun: true },
  milkshake: { alt: 'Uzun bardakta çikolata soslu çikolatalı milkshake', foto: 'Denys Gromov', urun: true },
  'nar-suyu': { alt: 'Uzun bardakta koyu kırmızı nar suyu, yanında nar taneleri', foto: 'Denys Gromov', urun: true },
  'havuc-suyu': { alt: 'Uzun bardakta turuncu havuç suyu, ağzında havuç dilimi', foto: 'Denys Gromov', urun: true },
  tonik: { alt: 'Açık zeminde, limon dilimli berrak bir bardak içecek, üstten yakın', foto: 'Karolina Grabowska (Kaboompics)', urun: true },
  'kizarmis-pilav': { alt: 'Desenli tabakta yumurtalı, yeşil fasulyeli kızarmış pilav', foto: 'Peachyeung316', lisans: 'CC BY-SA 4.0', urun: true },
  'california-roll': { alt: 'Beyaz tabakta balık yumurtalı dört dilim California roll', foto: 'Yang Hao', urun: true },
  taco: { alt: 'Gri tabakta kıymalı iki taco, yanında avokado ve domates, tam üstten', foto: 'alleksana', urun: true },
  'quesadilla-tavuklu': { alt: 'Beyaz tabakta üçgen dilimlenmiş quesadilla ve sos', foto: 'Nidhin K S', urun: true },
  'falafel-durum': { alt: 'Mavi tabakta lavaş üstünde falafel, domates, salatalık ve sos, tam üstten', foto: 'Karina Ustiuzhanina', urun: true },
  'sushi-maki': { alt: 'Beyaz zeminde avokadolu ve tamagolu altı parça maki suşi', foto: 'Tim Reckmann from Hamm, Deutschland', lisans: 'CC BY 2.0', urun: true },
  'nigiri-somon': { alt: 'Beyaz zeminde bir parça somonlu nigiri', foto: 'Tim Reckmann from Hamm, Deutschland', lisans: 'CC BY 2.0', urun: true },
  'levrek-bugulama': { alt: 'Beyaz çukur tabakta domatesli suyunda levrek buğulama, havuç, patates ve maydanozla', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  'karides-guvec': { alt: 'Toprak güveç kabında kaşarlı karides güveç, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  'ahtapot-izgara': { alt: 'Siyah zeminde beyaz tabakta soslu ızgara ahtapot kolları, roka ile', foto: 'Deane Bayas', urun: true },
  'karnabahar-kizartmasi': { alt: 'Hasır desenli yuvarlak tabakta karnabahar kızartması ve yanında yoğurtlu sos, tam üstten', foto: 'dytmeri', urun: true },
  'biber-kizartmasi': { alt: 'Toprak kâsede kızarmış yeşil biberler, tam üstten', foto: 'Gonzalo Guzmán García', urun: true },
  'tutmac-corbasi': { alt: 'Beyaz kâsede tutmaç çorbası, kaşıkta erişte ve nohut', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  'arabasi-corbasi': { alt: 'Beyaz kâsede tavuklu arabaşı çorbası', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  beyran: { alt: 'Bakır kâsede kuzu etli beyran çorbası, kaşıkta didiklenmiş et', foto: 'E4024', lisans: 'CC BY-SA 4.0', urun: true },
  cilbir: { alt: 'Beyaz tabakta yoğurt üstünde iki haşlanmış yumurta ve pul biberli tereyağı: çılbır, üstten', foto: 'Deodora333', lisans: 'CC BY-SA 4.0', urun: true },
  babagannus: { alt: 'Beyaz tabakta zeytinyağı ve sumak serpilmiş babagannuş, üstten', foto: 'Ji-Elle', lisans: 'CC BY-SA 4.0', urun: true },
  'muz-cipsi': { alt: 'Kırmızı tabakta kızarmış yuvarlak muz cipsi, üstten', foto: 'Barthateslisa', lisans: 'CC BY-SA 4.0', urun: true },
  'jole-seker': { alt: 'Beyaz zeminde bir avuç renkli ayıcık jelibon', foto: 'David O\'Hare', lisans: 'CC BY 2.0', urun: true },
  'sakiz-sekerli': { alt: 'Siyah zeminde birkaç beyaz draje sakız', foto: 'Pascua Theus', lisans: 'CC BY-SA 2.5', urun: true },
  draje: { alt: 'Beyaz zeminde bir avuç renkli şeker kaplı draje çikolata', foto: 'Anka Albrecht', lisans: 'CC BY 2.0', urun: true },
  'findikli-cikolata': { alt: 'Bütün fındıklı sütlü çikolata parçaları ve fındıklar', foto: 'Susanne Jutzeler', urun: true },
  'havuclu-pasta': { alt: 'Beyaz tabakta krem peynirli kremalı bir dilim havuçlu pasta', foto: 'mohammad mohebbi', urun: true },
  'burma-kadayif': { alt: 'Kesiti görünen, içi bol Antep fıstıklı burma kadayıf dilimleri', foto: 'Ali Dashti', urun: true },
  'krem-brule': { alt: 'Beyaz tırtıklı kapta, karamelize üstlü ve naneli krem brüle', foto: 'Vladimír Sládek', urun: true },
  'dondurmali-brownie': { alt: 'Beyaz tabakta çikolata soslu brownie üstünde bir top vanilyalı dondurma', foto: 'neilstha firman', urun: true },
  pismaniye: { alt: 'Ahşap masada bir blok ve bir didiklenmiş parça lifli pişmaniye', foto: 'Pkuczynski', lisans: 'CC BY 3.0', urun: true },
  'dondurmali-sufle': { alt: 'Beyaz tabakta çikolatalı sufle ve karamel soslu vanilyalı dondurma', foto: 'Wilfredo Rodríguez (Wilfredor)', lisans: 'CC0', urun: true },
  'uc-sutlu-pasta': { alt: 'Sütlü şerbetine oturmuş bir dilim üç sütlü pasta, kremalı ve vişneli', foto: 'Cristian Arteaga', urun: true },
  'banana-split': { alt: 'Oval kâsede muz dilimleri üstünde dondurma topları, çikolata sos ve fındıkla banana split', foto: 'Piriyonel Piri', urun: true },
  'kartopu-pasta': { alt: 'Hindistan cevizi rendesiyle kaplı bir dilim kartopu pasta', foto: 'Roman Odintsov', urun: true },
  'mermer-kek': { alt: 'Ahşap tahta üstünde kakaolu-sade desenli bir dilim mermer kek', foto: 'Plus Minus', urun: true },
  'kurabiye-yulafli': { alt: 'Siyah zeminde yulaf taneleri görünen kuru üzümlü yulaflı kurabiye', foto: 'Terrance Barksdale', urun: true },
  'zencefilli-kurabiye': { alt: 'Açık keten zeminde beyaz şekerlemeyle süslenmiş kar tanesi biçimli tek zencefilli kurabiye', foto: 'A G', urun: true },
  'fistikli-kurabiye': { alt: 'Açık mermer zeminde üst üste dizilmiş yeşil antep fıstıklı kurabiyeler, yanlarında fıstık taneleri', foto: 'Tharun Thejas', urun: true },
  'kurabiye-kakaolu': { alt: 'Açık gri sade zeminde üst üste dizilmiş kakaolu kurabiyeler', foto: 'Tomris', urun: true },
  'kurabiye-cevizli': { alt: 'Ahşap tahta üstünde üstü ceviz içli kurabiye yığını', foto: 'Fabiano Pimentel', urun: true },
  'limonlu-kurabiye': { alt: 'Koyu tabakta pudra şekerli limonlu kurabiyeler ve yarım limon, tam üstten', foto: 'Hilal Bülbül', urun: true },
  // Ürün seti sonu
  simit: { alt: 'Beyaz tabakta simit, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  'tavuk-but-izgara': { alt: 'Desenli tabakta pilav üstünde ızgara tavuk, tam üstten', foto: 'J KREATOR', temsili: true },
  'tavuk-kanat': { alt: 'Beyaz tabakta soslu tavuk kanat, tam üstten', foto: 'Sharan Pagadala', temsili: true },
  'dana-biftek': { alt: 'Beyaz tabakta biftek ve sebze, tam üstten', foto: 'Alberta Studios' },
  'levrek-izgara': { alt: 'Turkuaz tabakta ızgara balık ve sebze, tam üstten', foto: 'Valeria Boltneva', temsili: true },
  'somon-izgara': { alt: 'Izgara somon, limon ve sos, tam üstten', foto: 'Nadin Sh' },
  karides: { alt: 'Tabakta buz üstünde karides, tam üstten', foto: 'Roken Manases' },
  salam: { alt: 'Tabakta dilim salam, tam üstten', foto: 'Valentin Ivantsov' },
  'sut-yarim-yagli': { dosya: 'sut-tam-yagli' }, // temsilî: aynı görünüş
  'sut-yagsiz': { dosya: 'sut-tam-yagli' }, // temsilî: aynı görünüş
  'yogurt-light': { dosya: 'yogurt-tam-yagli' }, // temsilî: aynı görünüş
  'beyaz-peynir-light': { dosya: 'beyaz-peynir' }, // temsilî: aynı görünüş
  'lor-yagsiz': { dosya: 'lor-peyniri' }, // temsilî: aynı görünüş
  'yumurta-beyazi': { dosya: 'haslanmis-yumurta' }, // temsilî: bütün yumurta
  ayran: { dosya: 'kefir' }, // temsilî: aynı görünüş
  'ayran-light': { dosya: 'kefir' }, // temsilî: aynı görünüş
  'cay-sekerli': { dosya: 'cay-sekersiz' }, // temsilî: aynı görünüş
  'turk-kahvesi-sekerli': { dosya: 'turk-kahvesi-sade' }, // temsilî: aynı görünüş
  'latte-yagsiz': { dosya: 'latte' }, // temsilî: aynı görünüş
  'kola-zero': { dosya: 'kola' }, // temsilî: aynı görünüş
  'ton-baligi-zeytinyagli': { dosya: 'ton-baligi-suda' }, // temsilî: aynı görünüş
  'nohut-haslanmis': { dosya: 'nohut-cig' }, // temsilî: kâsede nohut
  'kuru-fasulye-haslanmis': { dosya: 'kuru-fasulye' }, // temsilî: kuru fasulye yemeği
  'tam-bugday-unu': { dosya: 'bugday-unu' }, // temsilî: beyaz un
  'misir-nisastasi': { dosya: 'bugday-unu' }, // temsilî: beyaz un
  'makarna-sade': { dosya: 'makarna-salcali' }, // temsilî: salçalı makarna
  'makarna-tam-bugday': { dosya: 'makarna-salcali' }, // temsilî: salçalı makarna
  'patlamis-misir-sade': { dosya: 'patlamis-misir' }, // temsilî: aynı görünüş
  'taze-fasulye-haslanmis': { dosya: 'taze-fasulye-cig' }, // temsilî: çiğ taze fasulye
  'durum-doner-et': { dosya: 'durum-doner-tavuk' }, // temsilî: tavuk dürüm
  'tavuk-but-derili': { dosya: 'tavuk-but-izgara' }, // temsilî: ızgara tavuk
  'tavuk-pirzola': { dosya: 'tavuk-but-izgara' }, // temsilî: ızgara tavuk
  margarin: { dosya: 'tereyagi' }, // temsilî: tereyağı
  'proteinli-sut': { dosya: 'sut-tam-yagli' }, // temsilî: süt
  'suzme-yogurt': { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  'suzme-yogurt-yagsiz': { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  'hamsi-izgara': { dosya: 'hamsi-tava' }, // temsilî: tava hamsi
  'dondurma-meyveli': { dosya: 'dondurma' }, // temsilî: ahududulu dondurma
  'leblebi-tuzlu': { dosya: 'leblebi' }, // temsilî: sade leblebi
  'dana-kiyma-yagsiz': { dosya: 'dana-kiyma' }, // temsilî: orta yağlı kıyma
  'krem-peynir-light': { dosya: 'krem-peynir' }, // temsilî: krem peynir
  kinoa: { dosya: 'kinoa-salatasi' }, // temsilî: kinoa salatası
  'doner-et': { dosya: 'pilav-ustu-doner' }, // temsilî: pilav üstü döner
  'uskumru-izgara': { dosya: 'alabalik-izgara' }, // temsilî: ızgara balık
  'palamut-izgara': { dosya: 'alabalik-izgara' }, // temsilî: ızgara balık
  'tavuk-gogsu-izgara': { dosya: 'tavuk-but-izgara' }, // temsilî: ızgara tavuk
  'tulum-peyniri': { dosya: 'beyaz-peynir' }, // temsilî: beyaz peynir
  yufka: { dosya: 'lavas' }, // temsilî: tabakta lavaş
  'dana-kusbasi': { dosya: 'tas-kebabi' }, // temsilî: etli yahni
  kaju: { dosya: 'karisik-kuruyemis' }, // temsilî: karışık kuruyemiş
  'hindi-gogsu': { dosya: 'hindi-fume' }, // temsilî: dilimli füme et
  labne: { dosya: 'haydari' }, // temsilî: naneli süzme yoğurt
  'kasar-light': { dosya: 'kasar-peyniri' }, // temsilî: sarı peynir
  'proteinli-puding': { dosya: 'puding' }, // temsilî: çikolatalı puding
  'ispanak-kiymali': { alt: 'Tabakta yoğurtlu ıspanak yemeği, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0' },
  kuskus: { alt: 'Tabakta kuskus, tam üstten', foto: 'HaJunkiyada', lisans: 'CC BY-SA 4.0' },
  'kuzu-tandir': { alt: 'Tabakta fırın kuzu ve sebze, tam üstten', foto: 'E4024', lisans: 'CC BY-SA 4.0', temsili: true }, // temsilî: fotoğrafta fırında kuzu
  'kuzu-ciger': { alt: 'Tabakta ciğer tava, tam üstten', foto: 'CeeGee', lisans: 'CC BY-SA 4.0' },
  'kuru-uzum': { alt: 'Tabakta kuru üzüm, tam üstten', foto: 'Jacek Halicki', lisans: 'CC BY-SA 4.0' },
  mayonez: { alt: 'Cam kâsede mayonez, tam üstten', foto: 'Stacy Spensley', lisans: 'CC BY 2.0' },
  'soya-sosu': { alt: 'Cam kâsede soya sosu, tam üstten', foto: '국립국어원', lisans: 'CC BY-SA 2.0 kr' },
  'domates-salcasi': { alt: 'Kâsede domates salçası, tam üstten', foto: 'Lajmmoore', lisans: 'CC BY-SA 4.0' },
  'kuru-fasulye-cig': { alt: 'Tabakta kuru fasulye, tam üstten', foto: 'Valereee', lisans: 'CC BY-SA 4.0' },
  'mayonez-light': { dosya: 'mayonez' }, // temsilî: mayonez
  'yarim-ekmek-doner': { dosya: 'balik-ekmek' }, // temsilî: ekmek arası balık
  'nar-eksisi': { dosya: 'pekmez' }, // temsilî: koyu şurup
  'tavuk-but-cig': { dosya: 'tavuk-gogsu-cig' }, // temsilî: çiğ tavuk göğsü
  'barbunya-cig': { dosya: 'kuru-fasulye-cig' }, // temsilî: kuru fasulye
  'somon-fume': { dosya: 'somon-izgara' }, // temsilî: ızgara somon
  kokorec: { dosya: 'balik-ekmek' }, // temsilî: ekmek arası balık
  krema: { dosya: 'yogurt-tam-yagli' }, // temsilî: kâsede yoğurt
  tahin: { dosya: 'fistik-ezmesi' }, // temsilî: fıstık ezmesi
  semizotu: { dosya: 'roka' }, // temsilî: roka
  'tavuk-gogsu-haslama': { dosya: 'tavuklu-salata' }, // temsilî: tavuklu salata
  // İkinci dalga (17 Aralık): yeni kayıtlar benzer yemeğin fotoğrafını temsilî paylaşır; kafe zinciri ürünlerinde zincir fotoğrafı yok
  'coban-salata-sossuz': { dosya: 'coban-salata' },
  'gavurdagi-salatasi-sossuz': { dosya: 'gavurdagi-salatasi' },
  'sezar-salata-tavuksuz': { dosya: 'sezar-salata' },
  'sezar-salata-sossuz': { dosya: 'sezar-salata' },
  'ton-balikli-salata-sossuz': { dosya: 'ton-balikli-salata' },
  'kinoa-salatasi-sossuz': { dosya: 'kinoa-salatasi' },
  'mercimek-salatasi-sossuz': { dosya: 'yesil-mercimek-salatasi' },
  'nohut-salatasi-sossuz': { dosya: 'nohut-salatasi' },
  'piyaz-tahinli': { dosya: 'piyaz' },
  'patates-salatasi-mayonezli': { dosya: 'patates-salatasi' },
  'makarna-salatasi-yogurtlu': { dosya: 'makarna-salatasi' },
  'roka-parmesan-salatasi': { dosya: 'roka-salatasi' },
  'roka-parmesan-sossuz': { dosya: 'roka-salatasi' },
  'akdeniz-salatasi-sossuz': { dosya: 'akdeniz-salatasi' },
  'yunan-salatasi': { dosya: 'akdeniz-salatasi' },
  'yunan-salatasi-sossuz': { dosya: 'akdeniz-salatasi' },
  'avokadolu-salata-sossuz': { dosya: 'avokadolu-salata' },
  'tavuklu-salata-sossuz': { dosya: 'tavuklu-salata' },
  'marul-salatasi': { dosya: 'mevsim-salata' },
  'tabule': { dosya: 'kisir' },
  'kol-boregi-ispanakli': { dosya: 'ispanakli-borek' },
  'gozleme-kiymali': { dosya: 'gozleme-peynirli' },
  'firin-tavuk-baget': { dosya: 'tavuk-but-izgara' },
  'cag-kebabi': { dosya: 'kuzu-sis' },
  'cop-sis': { dosya: 'kuzu-sis' },
  'sac-kavurma': { dosya: 'et-sote' },
  'istavrit-tava': { dosya: 'hamsi-tava' },
  'lufer-izgara': { dosya: 'levrek-izgara' },
  'domatesli-bulgur': { dosya: 'bulgur-pilavi' },
  'meyhane-pilavi': { dosya: 'bulgur-pilavi' },
  'pizza-pepperoni': { dosya: 'pizza-karisik' },
  'fistikli-baklava': { dosya: 'baklava' },
  'kuru-baklava': { dosya: 'baklava' },
  'havuc-dilimi-baklava': { dosya: 'baklava' },
  'karamelli-trilece': { dosya: 'trilece' },
  'cikolatali-trilece': { dosya: 'trilece' },
  'kadayif-dolmasi': { dosya: 'kadayif' },
  'dondurmali-kadayif': { dosya: 'kadayif' },
  'dondurmali-irmik-helvasi': { dosya: 'irmik-helvasi' },
  'starbucks-cheesecake': { dosya: 'cheesecake' },
  'starbucks-limonlu-kek': { dosya: 'kek' },
  'starbucks-cookie': { dosya: 'kurabiye' },
  'kahve-dunyasi-san-sebastian': { dosya: 'san-sebastian' }, // 1.20.1: ad ve görsel uyumu
  'kahve-dunyasi-cookie': { dosya: 'kurabiye' },
  'kahve-dunyasi-tost-kasarli': { dosya: 'tost-karisik' },
  'simit-sarayi-simit': { dosya: 'simit' },
  'simit-sarayi-pogaca-kasarli': { dosya: 'pogaca-sade' },
  'simit-sarayi-pogaca-patatesli': { dosya: 'pogaca-sade' },
  'simit-sarayi-acma': { dosya: 'acma' },
  'simit-sarayi-su-boregi': { dosya: 'su-boregi' },
  'simit-sarayi-cheesecake': { dosya: 'cheesecake' },
  'simit-sarayi-profiterol': { dosya: 'profiterol' },
  'simit-sarayi-sutlac': { dosya: 'sutlac' },
  'gloria-jeans-cookie': { dosya: 'kurabiye' },
  'gloria-jeans-cheesecake': { dosya: 'cheesecake' },
  'caribou-cookie': { dosya: 'kurabiye' },
  'espressolab-cookie': { dosya: 'kurabiye' },
  'espressolab-san-sebastian': { dosya: 'san-sebastian' }, // 1.20.1: ad ve görsel uyumu
  'mado-kaymakli-dondurma': { dosya: 'dondurma' },
  'mado-fistikli-baklava': { dosya: 'baklava' },
  'mado-kunefe': { dosya: 'kunefe' },
  'mado-dondurmali-irmik-helvasi': { dosya: 'irmik-helvasi' },
  'mado-sutlac': { dosya: 'sutlac' },
  'mado-profiterol': { dosya: 'profiterol' },
  // 120/tatli-meyve: meyve ve tatlı görselleri (Wikimedia Commons)
  limon: { alt: 'Bütün ve yarım limonlar, tek ürün', foto: 'André Karwath aka Aka', lisans: 'CC BY-SA 2.5', urun: true },
  'misket-limonu': { alt: 'Bütün ve yarım misket limonu, tek ürün', foto: 'Evan-Amos', lisans: 'CC0', urun: true },
  ananas: { alt: 'Ananas, tek ürün', foto: 'Alvesgaspar', lisans: 'CC BY-SA 3.0', urun: true },
  mango: { alt: 'Mango, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  nektarin: { alt: 'Nektarin, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  bogurtlen: { alt: 'Böğürtlen, tek ürün', foto: 'Ivar Leidus', lisans: 'CC BY-SA 4.0', urun: true },
  ahududu: { alt: 'Ahududu, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  'yaban-mersini': { alt: 'Kâsede yaban mersini, tek ürün', foto: 'Petar Milošević', lisans: 'CC BY-SA 4.0', urun: true },
  'trabzon-hurmasi': { alt: 'Trabzon hurması, tek ürün', foto: 'Rhododendrites', lisans: 'CC BY-SA 4.0', urun: true },
  'ejder-meyvesi': { alt: 'Bütün ve kesilmiş ejder meyvesi, tek ürün', foto: 'SMasters', lisans: 'CC BY-SA 3.0', urun: true },
  lici: { alt: 'Liçi, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  guava: { alt: 'Guava, tek ürün', foto: 'Amada44', lisans: 'CC BY 3.0', urun: true },
  musmula: { alt: 'Muşmula, tek ürün', foto: 'Amada44', lisans: 'Kamu malı', urun: true },
  yenidunya: { alt: 'Yenidünya, tek ürün', foto: 'Dinkun Chen', lisans: 'CC BY-SA 4.0', urun: true },
  'hindistan-cevizi-taze': { alt: 'Kırılmış taze hindistan cevizi, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  kumkuat: { alt: 'Kumkuat, tek ürün', foto: 'David R. Tribble', lisans: 'CC BY-SA 3.0', urun: true },
  'yildiz-meyvesi': { alt: 'Bütün ve dilimlenmiş yıldız meyvesi, tek ürün', foto: 'SMasters', lisans: 'CC BY-SA 3.0', urun: true },
  dut: { alt: 'Dalında beyaz dut, tek ürün', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  karadut: { alt: 'Tabakta karadut, tek ürün', foto: 'Fanghong', lisans: 'CC BY 2.5', urun: true },
  papaya: { alt: 'Yarım papaya, tek ürün', foto: 'Judgefloro', lisans: 'CC0', urun: true },
  carkifelek: { alt: 'Yarım çarkıfelek meyveleri, tek ürün', foto: 'Filo gèn\'', lisans: 'CC BY-SA 4.0', urun: true },
  murver: { alt: 'Mürver salkımı, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  kizilcik: { alt: 'Kızılcık, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  'frenk-uzumu': { alt: 'Kırmızı frenk üzümü salkımı, tek ürün', foto: 'AnRo0002', lisans: 'CC0', urun: true },
  'frenk-uzumu-siyah': { alt: 'Siyah frenk üzümü salkımı, tek ürün', foto: 'Paolo Neo', lisans: 'Kamu malı', urun: true },
  alic: { alt: 'Dalında alıç, tek ürün', foto: 'Borealis55', lisans: 'Kamu malı', urun: true },
  kusburnu: { alt: 'Dalında kuşburnu, tek ürün', foto: 'Константинъ Буркут', lisans: 'CC BY-SA 4.0', urun: true },
  pomelo: { alt: 'Bütün ve yarım pomelo, tek ürün', foto: 'Ananda', lisans: 'CC BY-SA 3.0', urun: true },
  'elma-yesil': { alt: 'Yeşil elma (Granny Smith), tek ürün', foto: 'Dmitry Makeev', lisans: 'CC BY-SA 4.0', urun: true },
  'uzum-siyah': { alt: 'Siyah üzüm salkımı, tek ürün', foto: 'USDA', lisans: 'Kamu malı', urun: true },
  'can-erigi': { alt: 'Can eriği, tek ürün', foto: 'Matteo Zandi', lisans: 'CC BY-SA 3.0', urun: true },
  'kuru-mango': { alt: 'Kuru mango dilimleri, tek ürün', foto: 'Pannet', lisans: 'CC BY-SA 4.0', urun: true },
  'goji-uzumu': { alt: 'Goji üzümü, tek ürün', foto: 'OttawaAC', lisans: 'CC BY-SA 3.0', urun: true },
  'kuru-erik': { alt: 'Sarı kuru erik, tek ürün', foto: 'Safa.daneshvar', lisans: 'CC BY-SA 4.0', urun: true },
  'kuru-yaban-mersini': { alt: 'Kuru yaban mersini, tek ürün', foto: 'André Costa (WMSE)', lisans: 'CC BY-SA 3.0', urun: true },
  'dut-pestili': { alt: 'Dut pestili, tek ürün', foto: 'Artvinorganikurunleri', lisans: 'CC BY-SA 4.0', urun: true },
  'kuru-ananas': { alt: 'Kuru ananas halkaları, tek ürün', foto: 'Sebastian Koppehel', lisans: 'CC BY 4.0', urun: true },
  'kuru-visne': { alt: 'Tabakta kuru vişne, tek ürün', foto: 'Geoff', lisans: 'CC BY-SA 3.0', urun: true },
  'meyve-salatasi': { alt: 'Cam kâsede meyve salatası, tek ürün', foto: 'Zé Carlos Barretta', lisans: 'CC BY 2.0', urun: true },
  'smoothie-cilek-muz': { alt: 'Bardakta pembe meyveli smoothie, tek ürün', foto: 'Mack Male', lisans: 'CC BY-SA 2.0', urun: true, temsili: true },
  brownie: { alt: 'Bir dilim brownie, tek ürün', foto: 'Renee Comet (Photographer)', lisans: 'Kamu malı', urun: true },
  'muffin-cikolatali': { alt: 'Çikolatalı muffin, tek ürün', foto: 'Judgefloro', lisans: 'CC0', urun: true },
  'muffin-yabanmersini': { alt: 'Yaban mersinli muffin, tek ürün', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  'kruvasan-cikolatali': { alt: 'Tabakta kruvasan, tek ürün', foto: 'Mark Mitchell', lisans: 'CC BY 2.0', urun: true, temsili: true },
  ekler: { alt: 'Ekler, tek ürün', foto: 'Maxperryplatypus', lisans: 'CC BY-SA 4.0', urun: true },
  makaron: { alt: 'Makaron, tek ürün', foto: 'seblinux78', lisans: 'CC BY-SA 2.0', urun: true },
  tiramisu: { alt: 'Bir dilim tiramisu, tek ürün', foto: 'Jacob Bøtter', lisans: 'CC BY 2.0', urun: true },
  'meyveli-tart': { alt: 'Meyveli tart, tek ürün', foto: 'FASTILY', lisans: 'CC BY-SA 4.0', urun: true },
  'red-velvet': { alt: 'Bir dilim red velvet pasta, tek ürün', foto: 'Wind Hashira', lisans: 'CC BY-SA 4.0', urun: true },
  cookie: { alt: 'Damla çikolatalı cookie, tek ürün', foto: 'Famartin', lisans: 'CC BY-SA 4.0', urun: true },
  'krem-karamel': { alt: 'Krem karamel, tek ürün', foto: 'snowpea&bokchoi', lisans: 'CC BY 2.0', urun: true },
  'san-sebastian': { alt: 'Bir dilim San Sebastian cheesecake, tek ürün', foto: 'Stolbovsky', lisans: 'CC BY-SA 3.0', urun: true },
  milfoy: { alt: 'Milföy tatlısı, tek ürün', foto: 'Thomon', lisans: 'CC BY-SA 4.0', urun: true },
  'tart-limon': { alt: 'Limonlu tartlar, tek ürün', foto: 'Kimberly Vardeman', lisans: 'CC BY 2.0', urun: true },
  'panna-cotta': { alt: 'Meyve soslu panna cotta, tek ürün', foto: 'Roberta F.', lisans: 'CC BY-SA 3.0', urun: true },
  cupcake: { alt: 'Kremalı cupcake\'ler, tek ürün', foto: 'Sergio Suazo', lisans: 'CC0', urun: true },
  // 120/tatli-meyve: meyve çeşitleri, kuru meyve, tatlı ve zincir ürünleri için temsilî fotoğraf (benzer ürün; zincirin kendi fotoğrafı değil)
  'elma-kirmizi': { dosya: 'elma' },
  'elma-golden': { dosya: 'elma' },
  'elma-fuji': { dosya: 'elma' },
  'elma-gala': { dosya: 'elma' },
  'uzum-yesil': { dosya: 'uzum' },
  'uzum-kirmizi': { dosya: 'uzum-siyah' },
  'hurma-medjool': { dosya: 'hurma' },
  'meyve-salatasi-yogurtlu': { dosya: 'meyve-salatasi' },
  'meyve-salatasi-kremali': { dosya: 'meyve-salatasi' },
  'meyve-tabagi': { dosya: 'meyve-salatasi' },
  'smoothie-yaban-mersini': { dosya: 'smoothie-cilek-muz' },
  'smoothie-mango': { dosya: 'smoothie-cilek-muz' },
  'smoothie-tropikal': { dosya: 'smoothie-cilek-muz' },
  'smoothie-orman-meyveli': { dosya: 'smoothie-cilek-muz' },
  'acai-bowl': { dosya: 'yulafli-kahvalti-kasesi' },
  'profiterollu-pasta': { dosya: 'profiterol' },
  'cheesecake-visneli': { dosya: 'cheesecake' },
  'red-velvet-cupcake': { dosya: 'red-velvet' },
  'red-velvet-cookie': { dosya: 'red-velvet' },
  'cookie-bitter': { dosya: 'cookie' },
  'cookie-beyaz-cikolatali': { dosya: 'cookie' },
  'cookie-findikli': { dosya: 'cookie' },
  'cookie-levain': { dosya: 'cookie' },
  'cookie-dolgulu': { dosya: 'cookie' },
  'kruvasan-sade': { dosya: 'kruvasan-cikolatali' },
  'kruvasan-peynirli': { dosya: 'kruvasan-cikolatali' },
  'kruvasan-sandvic': { dosya: 'kruvasan-cikolatali' },
  'cruffin': { dosya: 'kruvasan-cikolatali' },
  'scone': { dosya: 'pogaca-sade' },
  'brownie-fit': { dosya: 'brownie' },
  'tart-cilekli': { dosya: 'meyveli-tart' },
  'tart-frambuazli': { dosya: 'meyveli-tart' },
  'tart-portekiz': { dosya: 'meyveli-tart' },
  'tartolet': { dosya: 'meyveli-tart' },
  'ekler-fistikli': { dosya: 'ekler' },
  'ekler-karamelli': { dosya: 'ekler' },
  'ekler-beyaz': { dosya: 'ekler' },
  'paris-brest': { dosya: 'ekler' },
  'kunefe-kaymakli': { dosya: 'kunefe' },
  'kunefe-dondurmali': { dosya: 'kunefe' },
  'kunefe-hatay': { dosya: 'kunefe' },
  'kadayif-kunefe-kup': { dosya: 'kunefe' },
  'krep-muzlu': { dosya: 'krep' },
  'krep-meyveli': { dosya: 'krep' },
  'pankek-akcaagac': { dosya: 'kek' },
  'pankek-meyveli': { dosya: 'kek' },
  'pankek-cikolatali': { dosya: 'kek' },
  'pankek-protein': { dosya: 'kek' },
  'sakizli-muhallebi': { dosya: 'muhallebi' },
  'fistikli-muhallebi': { dosya: 'muhallebi' },
  'zerdeli-sutlac': { dosya: 'sutlac' },
  'soguk-baklava': { dosya: 'baklava' },
  'kis-baklavasi': { dosya: 'baklava' },
  'kaymakli-lokum': { dosya: 'lokum-fistikli' },
  'dondurma-vanilyali': { dosya: 'dondurma' },
  'dondurma-cilekli': { dosya: 'dondurma' },
  'dondurma-sade': { dosya: 'dondurma' },
  'dondurma-kup': { dosya: 'dondurma' },
  'dondurma-kup-meyveli': { dosya: 'dondurma' },
  'starbucks-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-tereyagli-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-yuvarlak-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-peynirli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'starbucks-kasarli-pogaca': { dosya: 'pogaca-sade' },
  'starbucks-tahilli-peynirli-pogaca': { dosya: 'pogaca-sade' },
  'starbucks-dereotlu-scone': { dosya: 'pogaca-sade' },
  'starbucks-zeytinli-acma': { dosya: 'acma' },
  'starbucks-peynirli-simit': { dosya: 'simit' },
  'starbucks-misto-cookie': { dosya: 'cookie' },
  'starbucks-triple-chocolate-cookie': { dosya: 'cookie' },
  'starbucks-dolgulu-ucgen-kurabiye': { dosya: 'kurabiye' },
  'starbucks-mozaik-kek': { dosya: 'kek' },
  'starbucks-tiramisu': { dosya: 'tiramisu' },
  'starbucks-visneli-kirintili-cheesecake': { dosya: 'cheesecake' },
  'starbucks-irmikli-portekiz-tart': { dosya: 'meyveli-tart' },
  'starbucks-dort-peynirli-tostie': { dosya: 'tost-karisik' },
  'kahve-dunyasi-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'kahve-dunyasi-peynirli-pogaca': { dosya: 'pogaca-sade' },
  'kahve-dunyasi-limonlu-kek': { dosya: 'kek' },
  'kahve-dunyasi-dolgulu-cookie': { dosya: 'cookie' },
  'kahve-dunyasi-bitter-dolgulu-cookie': { dosya: 'cookie' },
  'kahve-dunyasi-fit-brownie': { dosya: 'brownie' },
  'kahve-dunyasi-profiterol': { dosya: 'profiterol' },
  'simit-sarayi-mozaik-pasta': { dosya: 'simit' },
  'simit-sarayi-latte-pasta': { dosya: 'simit' },
  'simit-sarayi-san-sebastian': { dosya: 'san-sebastian' },
  'simit-sarayi-tiramisu': { dosya: 'tiramisu' },
  'simit-sarayi-kartopu-pasta': { dosya: 'simit' },
  'simit-sarayi-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'simit-sarayi-mermer-kek': { dosya: 'simit' },
  'simit-sarayi-dereotlu-corek': { dosya: 'pogaca-sade' },
  'simit-sarayi-ay-coregi': { dosya: 'simit' },
  'simit-sarayi-puf-sandvic': { dosya: 'simit' },
  'gloria-jeans-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'gloria-jeans-triple-chocolate-cookie': { dosya: 'cookie' },
  'gloria-jeans-bask-cheesecake': { dosya: 'san-sebastian' },
  'gloria-jeans-tostie': { dosya: 'tost-karisik' },
  'caribou-cikolatali-muffin': { dosya: 'muffin-cikolatali' },
  'caribou-marble-kek': { dosya: 'kek' },
  'caribou-tiramisu': { dosya: 'tiramisu' },
  'caribou-red-velvet-pasta': { dosya: 'red-velvet' },
  'caribou-profiterol-pasta': { dosya: 'profiterol' },
  'caribou-tart-frutti': { dosya: 'meyveli-tart' },
  'caribou-anne-pogacasi': { dosya: 'pogaca-sade' },
  'caribou-zeytinli-acma': { dosya: 'acma' },
  'espressolab-peynir-dolgulu-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-uc-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'espressolab-levain-kuki': { dosya: 'cookie' },
  'espressolab-mermer-kek': { dosya: 'kek' },
  'espressolab-cilekli-tart': { dosya: 'meyveli-tart' },
  'espressolab-profiterol': { dosya: 'profiterol' },
  'espressolab-izmir-bombasi': { dosya: 'cookie' },
  'espressolab-cookie-brownie': { dosya: 'cookie' },
  'espressolab-philadelphia-cheesecake': { dosya: 'cheesecake' },
  'espressolab-paris-brest': { dosya: 'ekler' },
  'mado-kuru-baklava': { dosya: 'baklava' },
  'mado-kazandibi': { dosya: 'kazandibi' },
  'mado-cheesecake': { dosya: 'cheesecake' },
  'mado-san-sebastian': { dosya: 'san-sebastian' },
  'mado-ekler-tabagi': { dosya: 'ekler' },
  'mado-tartolet-tabagi': { dosya: 'meyveli-tart' },
  'mado-kavanoz-tiramisu': { dosya: 'tiramisu' },
  'mado-cikolatali-waffle': { dosya: 'waffle' },
  'mado-dovme-dondurma': { dosya: 'dondurma' },
  'coffy-tereyagli-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'coffy-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'coffy-dereotlu-pogaca': { dosya: 'pogaca-sade' },
  'coffy-profiterollu-pasta': { dosya: 'profiterol' },
  'coffy-mozaik-kek': { dosya: 'kek' },
  'coffy-yaban-mersinli-muffin': { dosya: 'muffin-yabanmersini' },
  'coffy-cikolatali-muffin': { dosya: 'muffin-cikolatali' },
  'coffy-tiramisu': { dosya: 'tiramisu' },
  'coffy-cikolatali-cookie': { dosya: 'cookie' },
  'arabica-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-jambonlu-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'arabica-san-sebastian': { dosya: 'san-sebastian' },
  'arabica-red-velvet': { dosya: 'red-velvet' },
  'arabica-tiramisu': { dosya: 'tiramisu' },
  'arabica-cookie-drop': { dosya: 'cookie' },
  'arabica-cookie-dark': { dosya: 'cookie' },
  'arabica-mini-panini': { dosya: 'tost-karisik' },
  'ozsut-kazandibi': { dosya: 'kazandibi' },
  'ozsut-firin-sutlac': { dosya: 'sutlac' },
  'ozsut-zerdeli-sutlac': { dosya: 'sutlac' },
  'ozsut-fistikli-muhallebi': { dosya: 'muhallebi' },
  'ozsut-sakizli-muhallebi': { dosya: 'muhallebi' },
  'ozsut-profiterol': { dosya: 'profiterol' },
  'ozsut-keskul': { dosya: 'muhallebi' },
  'ozsut-karamelli-trilece': { dosya: 'trilece' },
  'ozsut-asure': { dosya: 'asure' },
  'ozsut-rituelle': { dosya: 'ekler' },
  'ozsut-tiramisu': { dosya: 'tiramisu' },
  'ozsut-brownie': { dosya: 'brownie' },
  'ozsut-parca-cikolatali-kurabiye': { dosya: 'kurabiye' },
  'ozsut-chocolate-trio-cookie': { dosya: 'cookie' },
  'ozsut-red-velvet-cookie': { dosya: 'red-velvet' },
  'ozsut-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'ozsut-cikolatali-kruvasan': { dosya: 'kruvasan-cikolatali' },
  'saray-muhallebicisi-tavukgogsu': { dosya: 'muhallebi' },
  'saray-muhallebicisi-kazandibi': { dosya: 'kazandibi' },
  'saray-muhallebicisi-firin-sutlac': { dosya: 'sutlac' },
  'saray-muhallebicisi-saray-muhallebisi': { dosya: 'muhallebi' },
  'saray-muhallebicisi-su-muhallebisi': { dosya: 'muhallebi' },
  'saray-muhallebicisi-keskul': { dosya: 'muhallebi' },
  'saray-muhallebicisi-krem-sokola': { dosya: 'muhallebi' },
  'saray-muhallebicisi-profiterol': { dosya: 'muhallebi' },
  'saray-muhallebicisi-asure': { dosya: 'muhallebi' },
  'saray-muhallebicisi-ekmek-kadayifi': { dosya: 'muhallebi' },
  'saray-muhallebicisi-kunefe': { dosya: 'kunefe' },
  'karakoy-gulluoglu-fistikli-baklava': { dosya: 'baklava' },
  'karakoy-gulluoglu-kuru-baklava': { dosya: 'baklava' },
  'karakoy-gulluoglu-soguk-baklava': { dosya: 'baklava' },
  'karakoy-gulluoglu-havuc-dilimi': { dosya: 'baklava' },
  'karakoy-gulluoglu-sobiyet': { dosya: 'baklava' },
  'karakoy-gulluoglu-midye-baklava': { dosya: 'baklava' },
  'karakoy-gulluoglu-durum-sarma': { dosya: 'baklava' },
  'hafiz-mustafa-fistikli-baklava': { dosya: 'baklava' },
  'hafiz-mustafa-sobiyet': { dosya: 'baklava' },
  'hafiz-mustafa-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'hafiz-mustafa-kunefe': { dosya: 'kunefe' },
  'hafiz-mustafa-kazandibi': { dosya: 'kazandibi' },
  'haci-bekir-gul-lokum': { dosya: 'lokum-fistikli' },
  'haci-bekir-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'cemilzade-fistikli-lokum': { dosya: 'lokum-fistikli' },
  'inci-profiterol': { dosya: 'profiterol' },
  'faruk-gulluoglu-fistikli-baklava': { dosya: 'baklava' },
  'faruk-gulluoglu-su-boregi': { dosya: 'su-boregi' },
  'bolulu-hasan-usta-kazandibi': { dosya: 'kazandibi' },
  'smoothie-bowl': { dosya: 'smoothie-cilek-muz' },
  'smoothie-muz': { dosya: 'smoothie-cilek-muz' },
  'smoothie-yesil': { dosya: 'smoothie-cilek-muz' },
  // 120/tatli-meyve son
};

// 1.20.1 ad ve görsel uyumu: adla uyan görseli olmayan için uyumsuz görsel kaldırıldı (docs/gorsel/EKSIK.md,
// docs/ara-notlar/120-1-gorsel-uyum.md). "Her meyve fotoğraflı" ve "her hafif tarifin kapağı var" kuralları bunları bekler.
export const GORSEL_BEKLEYEN = new Set(['tahin-pekmez', 'urfa-kebap', 'patlican-kebap', 'ciger-sis', 'zeytinyagli-kabak', 'semizotu-salatasi', 'gazoz', 'pide-kasarli', 'simit-tost', 'adana-durum', 'adana-ekmek', 'urfa-porsiyon', 'urfa-porsiyon-pilavli', 'urfa-durum', 'urfa-ekmek', 'tavuk-sis-ekmek', 'kuzu-sis-durum', 'ciger-porsiyon', 'ciger-durum', 'kofte-durum', 'beyti-sarma', 'ali-nazik', 'tavuk-iskender', 'yarim-ekmek-tavuk-doner', 'dana-kusbasi-cig', 'tel-kadayif', 'americano-buzlu', 'cold-brew', 'mocha', 'frappe-mocha', 'menengic-kahvesi', 'kahve-surubu', 'kahve-kremasi', 'krem-santi', 'cay-limonlu', 'cay-sutlu', 'yesil-cay', 'yesil-cay-balli', 'beyaz-cay', 'ihlamur', 'adacayi', 'rezene-cayi', 'melisa-cayi', 'ekinezya-cayi', 'rooibos', 'kis-cayi', 'meyve-cayi', 'lavanta-cayi', 'oralet', 'kombucha', 'menemen-peynirli', 'patatesli-yumurta', 'kavurmali-yumurta', 'pastirmali-yumurta', 'yumurtali-ekmek', 'pankek', 'hellim-izgara', 'cokelek', 'ezine-peyniri', 'orgu-peyniri', 'keci-peyniri', 'gravyer', 'cheddar', 'avokadolu-ekmek', 'fistik-ezmeli-ekmek', 'overnight-oats', 'chia-puding', 'granola-yogurt', 'kol-boregi', 'pacanga-boregi', 'talas-boregi', 'tahinli-corek', 'paskalya-coregi', 'kumru', 'kabak-dolmasi', 'domates-dolmasi', 'kuru-patlican-dolmasi', 'zeytinyagli-biber-dolma', 'kapuska', 'zeytinyagli-bamya', 'zeytinyagli-kereviz', 'izmir-kofte', 'dalyan-kofte', 'hasanpasa-kofte', 'kadinbudu-kofte', 'tavuk-haslama', 'tavuk-guvec', 'et-guvec', 'orman-kebabi', 'mantarli-tavuk', 'tavuk-kavurma', 'kiymali-makarna', 'firin-makarna', 'kremali-tavuklu-makarna', 'sehriyeli-pilav', 'ic-pilav', 'perde-pilavi', 'mercimekli-bulgur', 'kuskus-pilavi', 'hamsili-pilav', 'kabak-kizartmasi', 'saksuka', 'kiymali-borek-tava', 'muhammara', 'deniz-borulcesi', 'atom-meze', 'toyga-corbasi', 'kremali-tavuk-corbasi', 'sehriye-corbasi', 'balkabagi-corbasi', 'patates-corbasi', 'pirasa-corbasi', 'misir-corbasi', 'paket-corba', 'kemalpasa', 'ekmek-kadayifi', 'kalburabasti', 'fistikli-sarma', 'sobiyet', 'su-muhallebisi', 'keskul', 'tavuk-gogsu-tatlisi', 'supangle', 'puding-vanilya', 'magnolia', 'sufle', 'yas-pasta', 'cikolatali-pasta', 'havuclu-kek', 'islak-kek', 'mozaik-pasta', 'un-helvasi', 'kabak-tatlisi', 'ayva-tatlisi', 'lokma', 'halka-tatli', 'acibadem-kurabiyesi', 'cezerye', 'kestane-sekeri', 'katmer', 'krep-cikolatali', 'sambali', 'hosmerim', 'maras-dondurma', 'muzlu-sut', 'elma-suyu', 'vişne-nektari', 'gazli-portakal', 'gazli-limon', 'sporcu-icecegi', 'kefir-meyveli', 'meyveli-yogurt', 'kuru-dut', 'kuru-kizilcik', 'elma-cipsi', 'brezilya-cevizi', 'pekan-cevizi', 'makadamya', 'cig-kuruyemis', 'firin-nohut', 'edamame', 'sebze-cubuklari', 'enerji-topu', 'yogurt-bal-ceviz', 'yulaf-bar-ev', 'meyve-bar', 'kestane-kebap', 'chia-tohumu', 'keten-tohumu', 'susam', 'hindistan-cevizi-rende', 'tam-tahilli-kraker', 'grissini', 'misir-koçan-koz', 'limonlu-kek', 'portakalli-kek', 'cevizli-kek', 'yogurtlu-kek', 'tahinli-kek', 'yulafli-kek', 'tava-keki', 'pandispanya', 'rulo-pasta', 'kurabiye-un', 'kurabiye-tuzlu', 'kurabiye-hindistan', 'kurabiye-marmelatli', 'gevrek-kurabiye', 'ay-coregi', 'cevizli-corek', 'tarcinli-rulo', 'donut', 'berliner', 'pogaca-cikolatali', 'elmali-turta', 'madlen', 'misir-cipsi', 'cubuk-kraker', 'cikolata-kapli-biskuvi', 'kremali-biskuvi', 'paket-kek', 'paket-kruvasan', 'akide-sekeri', 'marshmallow', 'pamuk-seker', 'pirinc-patlagi-cikolatali', 'dondurma-cubuk', 'rus-salatasi', 'rus-salatasi-yogurtlu', 'hellimli-salata', 'hellimli-salata-sossuz', 'caprese-salata', 'fattus', 'coleslaw', 'lahana-salatasi', 'havuc-salatasi-yogurtlu', 'pancar-salatasi', 'waldorf-salata', 'nicoise-salata', 'cobb-salata', 'ahtapot-salatasi', 'kozlenmis-biber-salatasi', 'sogus', 'tavuklu-kinoa-bowl', 'somonlu-poke-bowl', 'ton-balikli-poke-bowl', 'falafel-bowl', 'burrito-bowl', 'vegan-bowl', 'patates-yemegi', 'zeytinyagli-barbunya', 'zeytinyagli-taze-bakla', 'etli-pirasa', 'karnabahar-yemegi', 'brokoli-yemegi', 'sebzeli-guvec', 'kabak-musakka', 'kuzu-kapama', 'comlek-kebabi', 'testi-kebabi', 'kagit-kebabi', 'kuzu-incik', 'sis-kofte', 'karisik-kebap-tabagi', 'cokertme-kebabi', 'halep-isi-kebap', 'etli-ekmek', 'tavuk-sinitzel', 'cordon-bleu', 'kori-soslu-tavuk', 'tavuk-tikka-masala', 'butter-chicken', 'kung-pao-tavuk', 'tavuklu-noodle', 'pad-thai', 'ramen', 'burrito-tavuklu', 'fajita-tavuk', 'falafel', 'paella', 'risotto-mantarli', 'gnocchi-domates-soslu', 'ravioli-peynirli', 'pizza-sebzeli', 'fish-and-chips', 'club-sandvic', 'tavuk-wrap', 'bagel-krem-peynirli', 'avokado-tost', 'french-toast', 'spagetti-bolonez', 'penne-arabiata', 'fettuccine-alfredo', 'makarna-pesto', 'lazanya', 'karbonara', 'ton-balikli-makarna', 'mac-and-cheese', 'sebzeli-makarna', 'mantarli-kremali-makarna', 'etli-pilav', 'nohutlu-pilav', 'arpa-sehriye-pilavi', 'peynirli-borek', 'puf-boregi', 'barbun-tava', 'mezgit-tava', 'kalkan-tava', 'balik-kofte', 'midye-tava', 'sutlu-nuriye', 'irmik-tatlisi', 'bulbul-yuvasi', 'saray-sarmasi', 'midye-baklava', 'hanim-gobegi', 'dilber-dudagi', 'vezir-parmagi', 'sam-tatlisi', 'laz-boregi', 'tahinli-kurabiye', 'mahlepli-kurabiye', 'susamli-kurabiye', 'kurabiye-glutensiz', 'frambuazli-pasta', 'cilekli-pasta', 'muzlu-pasta', 'karamelli-pasta', 'cheesecake-cikolatali', 'magnolia-cilekli', 'magnolia-muzlu', 'magnolia-lotus', 'opera-pasta', 'kara-orman-pastasi', 'fistikli-pasta', 'krokanli-pasta', 'beyaz-cikolatali-pasta', 'visneli-pasta', 'kestaneli-pasta', 'findikli-pasta', 'snickers-pasta', 'lotuslu-pasta', 'dondurmali-kabak-tatlisi', 'dondurmali-baklava', 'pasta-dondurma', 'starbucks-havuclu-kek', 'starbucks-sandvic-tavuk', 'starbucks-sandvic-hindi', 'starbucks-sandvic-mozzarella', 'starbucks-sandvic-ton', 'starbucks-wrap-tavuk', 'starbucks-cake-pop', 'kahve-dunyasi-cikolatali-pasta', 'kahve-dunyasi-fistikli-pasta', 'kahve-dunyasi-sandvic-hindi', 'kahve-dunyasi-mozaik-pasta', 'simit-sarayi-simit-tost', 'simit-sarayi-yas-pasta', 'simit-sarayi-sandvic-kasarli', 'gloria-jeans-havuclu-kek', 'gloria-jeans-sandvic-tavuk', 'caribou-sandvic-tavuk', 'caribou-havuclu-kek', 'espressolab-sandvic-tavuk', 'espressolab-sandvic-mozzarella', 'espressolab-cikolatali-pasta', 'kuru-elma', 'kuru-seftali', 'meyveli-pasta', 'orman-meyveli-pasta', 'kahveli-pasta', 'ananasli-pasta', 'balli-cevizli-pasta', 'muzlu-rulo-pasta', 'cilekli-rulo-pasta', 'karamelli-cikolatali-pasta', 'belcika-cikolatali-pasta', 'cikolatali-mousse-pasta', 'cilekli-yas-pasta-butun', 'mango-pasta', 'fistikli-cilekli-pasta', 'cheesecake-fistikli', 'cheesecake-bogurtlenli', 'cheesecake-balkabakli', 'cheesecake-kadayifli', 'cookie-fistikli', 'muffin-muzlu', 'muffin-kepekli', 'muffin-limonlu', 'muffin-havuclu', 'muffin-hindistan', 'kruvasan-cilekli', 'kruvasan-fistikli', 'cinnamon-roll', 'scone-uzumlu', 'limonlu-hashasli-kek', 'findikli-kek-dilim', 'cake-pop', 'donut-cilekli', 'donut-cikolatali', 'donut-karamelli', 'brownie-beyaz-cikolatali', 'tart-fistikli', 'tart-seftalili', 'kunefe-cikolatali', 'sufle-beyaz', 'krem-sokola', 'kup-griye', 'fistikli-kazandibi', 'zerde', 'peynir-tatlisi', 'incir-tatlisi', 'kaymakli-ekmek-kadayifi', 'cikolatali-baklava', 'cevizli-sucuk', 'badem-ezmesi', 'fistik-ezmesi-tatli', 'dondurma-karamelli', 'dondurma-findikli', 'starbucks-belcika-cikolatali-pasta', 'starbucks-kahveli-pasta', 'starbucks-kitkatli-rulo-pasta', 'starbucks-cilekli-pasta', 'starbucks-meyveli-yaz-pastasi', 'starbucks-muzlu-rulo-pasta', 'starbucks-vegan-havuclu-kek', 'starbucks-brownie-cheesecake', 'starbucks-balkabakli-cheesecake', 'starbucks-cilekli-magnolya', 'starbucks-muzlu-magnolya', 'starbucks-seftalili-tart', 'starbucks-elmali-portekiz-tart', 'starbucks-cilekli-donut', 'starbucks-cikolatali-donut', 'starbucks-ezine-peynirli-sandvic', 'starbucks-hashasli-uc-peynirli', 'starbucks-xl-hindi-fume-sandvic', 'starbucks-girit-ezmeli-sandvic', 'starbucks-hindi-fumeli-baget', 'starbucks-beyaz-peynirli-baget', 'starbucks-dana-fumeli-baget', 'starbucks-tavuklu-mantarli-sandvic', 'starbucks-tavuklu-pesto-sandvic', 'starbucks-focaccia', 'kahve-dunyasi-findikli-dilim-kek', 'kahve-dunyasi-havuclu-kek', 'kahve-dunyasi-truf-cikolatali-pasta', 'kahve-dunyasi-karamelli-cikolatali-pasta', 'kahve-dunyasi-imza-pasta', 'kahve-dunyasi-uc-cikolatali-mousse', 'kahve-dunyasi-beyaz-peynirli-sandvic', 'kahve-dunyasi-dana-jambonlu-baget', 'kahve-dunyasi-mozzarellali-baget', 'kahve-dunyasi-tavuklu-puf', 'kahve-dunyasi-uc-peynirli-bagel', 'simit-sarayi-kadayifli-cheesecake', 'simit-sarayi-kakaolu-cookie', 'simit-sarayi-portakalli-kurabiye', 'simit-sarayi-cilekli-kruvasan', 'simit-sarayi-havuclu-kek', 'simit-sarayi-cikolatali-acma', 'simit-sarayi-simit-arasi-peynir', 'simit-sarayi-dort-peynirli-bagel', 'gloria-jeans-orman-meyveli-pasta', 'gloria-jeans-yaban-mersinli-pasta', 'gloria-jeans-berliner', 'gloria-jeans-fistikli-panna-cotta', 'gloria-jeans-bagel-sandvic', 'gloria-jeans-tavuklu-ciabatta', 'caribou-cup-cake', 'caribou-mozaik-pasta', 'caribou-latte-pasta', 'caribou-fistik-ruyasi', 'caribou-cikolatali-pasta', 'caribou-corek-otlu-kurabiye', 'caribou-club-sandvic', 'caribou-roast-beef-sandvic', 'espressolab-uzumlu-scone', 'espressolab-strawberry-pistachio', 'espressolab-kakaolu-levain-kuki', 'espressolab-fistikli-kuki', 'espressolab-limonlu-hashasli-kek', 'espressolab-fistikli-tart', 'espressolab-muzlu-rulo', 'espressolab-mozaik-pasta', 'espressolab-beyaz-cikolatali-brownie', 'espressolab-rocher-cheesecake', 'espressolab-findikli-donut', 'espressolab-cilek-dolgulu-donut', 'espressolab-karamel-dolgulu-donut', 'espressolab-korean-chicken', 'espressolab-roastbeef-ciabatta', 'mado-tavuk-gogsu', 'mado-frambuazli-pasta', 'mado-fistikli-mozaik', 'mado-krokanli-pasta', 'coffy-fistikli-pasta', 'coffy-matcha-rulo', 'coffy-mozaik-pasta', 'coffy-kokinali-muffin', 'coffy-sufle', 'coffy-cookie-cups', 'coffy-simit-sandvic', 'coffy-hindi-fumeli-sandvic', 'coffy-tavuklu-baget', 'arabica-cruffin', 'arabica-mozaik-pasta', 'arabica-balli-cevizli-pasta', 'arabica-karamelli-truff', 'arabica-lotus-pasta', 'arabica-opera-cake', 'arabica-gianduja-cake', 'arabica-balli-havuclu-kek', 'arabica-beyaz-cikolatali-brownie', 'arabica-hindistan-cevizli-puf', 'arabica-dort-peynirli-bagel', 'arabica-kumru-sandvic', 'ozsut-fistikli-kazandibi', 'ozsut-tavukgogsu', 'ozsut-supangle', 'ozsut-peynir-tatlisi', 'ozsut-ekmek-kadayifi', 'ozsut-asansor', 'ozsut-sufle', 'ozsut-mozaik-pasta', 'ozsut-vanilyali-cheesecake', 'ozsut-muzlu-mag', 'ozsut-cilekli-mag', 'ozsut-karaorman-visne', 'ozsut-karaorman-krokan', 'ozsut-krokanli', 'karakoy-gulluoglu-cikolatali-baklava', 'hafiz-mustafa-incir-tatlisi', 'divan-kestane-sekeri', 'divan-pralin', 'haci-bekir-akide', 'cemilzade-badem-ezmesi', 'cemilzade-fistik-ezmesi', 'baylan-kup-griye', 'bolulu-hasan-usta-kaymakli-ekmek-kadayifi', 'bolulu-hasan-usta-tavukgogsu']);
// Hazır menü kalemi (js/menuler.js) ya da besin kaydı: küçük görsel yolu. Tarif kaleminde tarifin görseli
// Kalemin görselinde ne var: tarifin vitrin nesneleri ya da tek fotoğraf (bir günün üç öğünü birbirine benzemesin)
const AYNI_KARE = { turlu: 'et-sote', 'bulgur-pilavi': 'kisir', 'tavuk-kofte': 'izgara-kofte' }; // aynı fotoğraftan kesilmiş iki dosya
const kare = (id) => AYNI_KARE[id] || id;
export const gorselParcalari = (b) => (b?.tarif ? TARIF_VITRIN[b.tarif] || (TARIF_GORSELLERI[b.tarif] ? [TARIF_GORSELLERI[b.tarif].foto] : []) : b?.id ? [YEMEK_GORSELLERI[b.id]?.dosya || b.id] : []).map(kare);
export const kalemGorseli = (b) => (b?.tarif ? tarifGorseli(b.tarif) : yemekGorseli(b?.id))?.kucuk || null;
export const GORSEL_BEKLEYEN_TARIF = new Set(['semizotu']);

// dosya: birebir fotoğrafı olmayan yemek, görünüşü çok yakın başka bir yemeğin fotoğrafını "temsilî" etiketle paylaşır
// (kullanıcı kararı 6 Aralık: benzer yemek, temsilî). Alt metin ve fotoğrafçı o dosyanınki.
export const yemekGorseli = (id) => {
  const g = YEMEK_GORSELLERI[id];
  if (!g) return null;
  if (g.eksik) return { ...g, kapak: null, kucuk: null };
  const d = g.dosya || id;
  const k = g.dosya ? { ...YEMEK_GORSELLERI[d], ...g, temsili: true } : g;
  return { ...k, kapak: `img/yemek/${d}.webp`, kucuk: `img/yemek/k/${d}.webp` };
};
// Ayrıntı sayfası olan kayıtlar: her tarifli kaydın görsel kaydı da var (fotoğraf yoksa ileride yer tutucu; test denetler).
// Yalnız tarif kapağı olan görsel kayıtları (katalogda yemek kaydı yok): ayrıntı sayfası açmaz
const YALNIZ_TARIF = new Set(['yulaf-muzlu-cevizli', 'tarif-peynirli-ekmek', 'tarif-suzme-kase']);
export const AYRINTILI = new Set(Object.keys(YEMEK_GORSELLERI).filter((id) => !YALNIZ_TARIF.has(id)));

// Hafif tariflerin kapakları (G3): tarifler.js id → fotoğraf anahtarı (img/yemek/<anahtar>.webp). Aynı yemeğin
// fotoğrafı paylaşılır; tarif görünüşü fotoğraftan belirgin ayrılıyorsa temsili: true ("temsilî" etiketi).
export const TARIF_GORSELLERI = {
  'zeytinyagli-sarma-hafif': { foto: 'zeytinyagli-sarma' },
  'firin-sutlac-az-sekerli': { foto: 'sutlac' },
  'lavas-lahmacun': { foto: 'lahmacun', temsili: true }, // lavaşla yapılır, fotoğraf klasik lahmacun
  // G3/G4 parti 1: hafif tarifin görünüşü kaydın fotoğrafıyla aynı yemek
  'ev-mantisi-hafif': { foto: 'manti' },
  'cig-kofte-ev': { foto: 'cig-kofte' },
  menemen: { foto: 'menemen' },
  'mercimek-corbasi': { foto: 'mercimek-corbasi' },
  kisir: { foto: 'kisir' },
  'kuru-fasulye': { foto: 'kuru-fasulye' },
  'yulaf-lapasi': { foto: 'yulaf-muzlu-cevizli' }, // muzlu cevizli (1.20.1)
  // parti 2
  'yesil-salata': { foto: 'mevsim-salata', temsili: true }, // limonlu yeşil salata
  'yesil-mercimek': { foto: 'yesil-mercimek-yemegi', temsili: true }, // bulgurlu
  // parti 3
  'ev-tavuk-durum': { foto: 'durum-doner-tavuk' },
  'firin-tavuk': { foto: 'firin-tavuk-sebzeli', temsili: true },
  // G3 kalanlar (6 Aralık gece): birebir fotoğraf yok, görünüşü aynı yemek "temsilî"
  'firin-borek-ispanak': { foto: 'ispanakli-borek', temsili: true }, // lorlu, fırında; fotoğraf peynirli sarma börek
  'biber-dolma-etli': { foto: 'biber-dolma' },
  'firin-mucver': { foto: 'mucver', temsili: true }, // fırında; fotoğraf tavada
  'coban-salata': { foto: 'coban-salata' },
 // yalnız domates ve salatalık
  'tavuk-sis': { foto: 'tavuk-sis', temsili: true }, // yoğurtlu, fırında
  'mercimek-koftesi': { foto: 'mercimek-koftesi' },
  // Salatalar (7 Aralık)
  'ton-salata': { foto: 'ton-balikli-salata', temsili: true }, // nohutlu
  'tavuk-salata': { foto: 'tavuklu-salata' },
  // Eşlemesi unutulan 51 tarif (7 Aralık): fotoğraflar zaten uygulamada, yalnız bağlanmamıştı (boş tabak çizimi çıkıyordu)
  // Kahvaltı
 // tabakta lor, ekmek, sebze
 // yumurta, peynir, ekmek, sebze
  'ispanakli-yumurta': { foto: 'ispanakli-yumurta' }, // ıspanak yatağında yumurta (1.20.1)
  'lavas-gozleme': { foto: 'gozleme-peynirli', temsili: true }, // lavaşla, ıspanaklı
  // Ana yemek
 // kıymalı
  'taze-fasulye': { foto: 'zeytinyagli-taze-fasulye' },
  'firin-kofte': { foto: 'izgara-kofte', temsili: true }, // fırında, sebzeyle
  'nohut-yemegi': { foto: 'nohut-yemegi' },
  'levrek-bugulama': { foto: 'levrek-bugulama' }, // 1.20.2: buğulama fotoğrafı
  'kiymali-ispanak': { foto: 'ispanak-kiymali' },
  'zeytinyagli-pirasa': { foto: 'zeytinyagli-pirasa' },
  'yayla-corbasi': { foto: 'yayla-corbasi' },
  'barbunya-pilaki': { foto: 'barbunya' },
  'lahana-sarma-etli': { foto: 'lahana-sarmasi' },
  'imam-bayildi-firin': { foto: 'imam-bayildi' },
  'hunkar-hafif': { foto: 'hunkar-begendi' },
  'tas-kebabi-hafif': { foto: 'tas-kebabi' },
  'musakka-firin': { foto: 'musakka' },
  // Ara öğün
 // fırında, tarçınlı
  // Yanına
  'yan-ekmek': { foto: 'tam-bugday-ekmek' },
  'yogurt-kase': { foto: 'yogurt-tam-yagli' },
  'yan-elma': { foto: 'elma' },
  'yan-mandalina': { foto: 'mandalina' },
  'yan-zeytin': { foto: 'yesil-zeytin' },
  'yan-yumurta': { foto: 'haslanmis-yumurta' },
  'yan-peynir': { foto: 'beyaz-peynir' },
 // ayran; aynı görünüş
  'yan-patates': { foto: 'patates-haslanmis' },
  'yan-muz': { foto: 'muz' },
  'yan-sut': { foto: 'sut-tam-yagli' },
  'yan-ceviz': { foto: 'ceviz' },
  'yan-kayisi': { foto: 'kuru-kayisi' },
  'yan-badem': { foto: 'badem' },

  'peynirli-ekmek': { foto: 'tarif-peynirli-ekmek' }, // 1.20.1
  'suzme-kase': { foto: 'tarif-suzme-kase' }, // 1.20.1
  'cilbir-hafif': { foto: 'cilbir' }, // 1.20.1
  // Tarif genişletmesi (22 Aralık, js/tariflerEk.js): yalnız adla uyuşan fotoğraf; uymayan tarif TARIF_VITRIN'de

  'yumurtali-sebzeli-pilav': { foto: 'kizarmis-pilav', temsili: true }, // fotoğrafta yeşil fasulyeli
  'tavuklu-kasarli-lavas': { foto: 'quesadilla-tavuklu' },
  'tavuklu-nohutlu-pilav-ev': { foto: 'tavuklu-pilav-ev' },
  'etli-taze-fasulye-hafif': { foto: 'etli-taze-fasulye' },
  'etli-bamya-hafif': { foto: 'bamya-etli' },
 // fotoğrafta etsiz
  'kiymali-bezelye-hafif': { foto: 'kiymali-bezelye' },
 // fotoğrafta bezelyeli
  'ev-burgeri': { foto: 'hamburger', temsili: true },
  'firin-hamsi': { foto: 'hamsi-tava', temsili: true }, // fotoğrafta tavada
  'enginar-hafif': { foto: 'zeytinyagli-enginar' },
  'kinoa-nohut-salata': { foto: 'kinoa-salatasi' },
  'mercimek-salatasi-ev': { foto: 'yesil-mercimek-salatasi' },
  'muzlu-yulaf-kurabiyesi': { foto: 'kurabiye-yulafli' },
  'muhallebi-az-sekerli': { foto: 'muhallebi' },
  'tarcinli-meyve-salatasi': { foto: 'meyve-salatasi' },
  'brokoli-corbasi-hafif': { foto: 'brokoli-corbasi' },
  'domates-corbasi-hafif': { foto: 'domates-corbasi' },
  'mantar-corbasi-hafif': { foto: 'mantar-corbasi' },
  'peynirli-domates-salatasi': { foto: 'akdeniz-salatasi' },
  'pirinc-pilavi-hafif': { foto: 'pirinc-pilavi' },
  'firin-patates-baharatli': { foto: 'firin-patates' },
  'yan-portakal': { foto: 'portakal' }, 'yan-armut': { foto: 'armut' }, 'yan-hurma': { foto: 'hurma' }, 'yan-kefir': { foto: 'kefir' },
  'yan-suzme': { foto: 'yogurt-tam-yagli' }, 'yan-lor': { foto: 'lor-peyniri' }, 'yan-findik': { foto: 'findik' }, 'yan-leblebi': { foto: 'leblebi' },
  'nohutlu-kuskus': { foto: 'kuskus', temsili: true }, // fotoğrafta sade kuskus
  'sulu-kofte-hafif': { foto: 'sulu-kofte' },
  'cilekli-kefir': { foto: 'smoothie-cilek-muz', temsili: true }, // fotoğrafta çilekli muzlu içecek
  'ton-makarna': { foto: 'makarna-salatasi' },
  'yan-pirinc': { foto: 'pirinc-haslanmis' },
  'ezogelin-hafif': { foto: 'tarhana', temsili: true }, // görünüşü aynı kırmızı çorba
  'etli-turlu': { foto: 'kuzu-tandir', temsili: true }, // fotoğrafta fırın kuzu, patates, havuç, biber
};
// Adıyla uyuşan fotoğrafı olmayan tarifin görseli: malzemelerinin vitrini (img/tarif, tools/tarif-vitrin.py). İlk nesne tarifin
// adındaki yemek ya da baş malzeme, en büyük o; hiçbir iki tarifin nesneleri aynı değil (tests/tarif-genisletme.test.mjs).
// İçinde tabak varsa ekranda "temsilî", yalnız çiğ malzemeyse "malzemeleri" etiketi. Paylaşımlı lisanslı (CC BY-SA) fotoğraf girmez.
export const TARIF_VITRIN = {
  'gece-yulafi-elma': ['yulaf-ezmesi', 'elma', 'ceviz'],
  'fistikli-muzlu-yulaf': ['yulafli-kahvalti-kasesi', 'muz', 'fistik-ezmesi'],
  'nohut-omleti': ['omlet-sade', 'yesil-biber', 'domates'],
  'sebzeli-omlet': ['omlet-peynirli', 'ispanak-cig', 'mantar'],
  'protein-omlet': ['mantar', 'haslanmis-yumurta', 'lor-peyniri'],
  'cokelekli-biber': ['biber-kizartmasi', 'lor-peyniri'],
  'firin-sebzeli-yumurta': ['sahanda-yumurta', 'kirmizi-biber', 'ispanak-cig'],
  'humuslu-tost': ['tam-bugday-ekmek', 'humus', 'roka'],
  'tahinli-muzlu-ekmek': ['pekmez', 'muz', 'tam-bugday-ekmek'],
  'lorlu-yulaf-krep': ['krep', 'lor-peyniri'],
  'muzlu-yulaf-pankek': ['muz', 'haslanmis-yumurta', 'cilek'],
  'zeytinli-vegan-tabak': ['siyah-zeytin', 'ceviz', 'salatalik'],
  'ton-sandvic': ['kepekli-ekmek', 'ton-baligi-suda', 'domates'],
  'avokadolu-yumurta': ['avokado', 'tam-bugday-ekmek', 'haslanmis-yumurta'],
  'yumurtali-durum': ['lavas', 'haslanmis-yumurta', 'maydanoz'],
  'klasik-hafif': ['beyaz-peynir', 'haslanmis-yumurta', 'yesil-zeytin'],
  'lorlu-tabak': ['lor-peyniri', 'domates', 'tam-bugday-ekmek'],
  'firin-karniyarik': ['patlican-cig', 'dana-kiyma-cig', 'domates'],
  'tavuk-sote': ['doner-tavuk', 'mantar', 'kirmizi-biber'],
  'tavuklu-bulgur': ['tavuk-gogsu-cig', 'bulgur-cig', 'domates'],
  'etli-nohut-hafif': ['nohut-cig', 'dana-biftek', 'domates'],
  'firin-somon': ['brokoli', 'somon-izgara', 'limon-suyu'],
  'somonlu-bulgur': ['somon-izgara', 'bulgur-cig', 'salatalik'],
  'karnabahar-nohut': ['karnabahar', 'nohut-cig'],
  'lorlu-ispanakli-makarna': ['makarna-cig', 'ispanak-cig', 'lor-peyniri'],
  'nohutlu-ispanak': ['ispanak-cig', 'nohut-cig'],
  'tonlu-piyaz': ['ton-baligi-suda', 'borulce-salatasi', 'domates'],
  'yumurtali-piyaz': ['piyaz', 'haslanmis-yumurta'],
  'lavas-pizza': ['pizza-margarita', 'mantar', 'yesil-biber'],
  'hindi-sote': ['kirmizi-biber', 'tavuk-gogsu-cig', 'yesil-biber'],
  'yogurtlu-baharatli-tavuk': ['tavuk-but-izgara', 'yogurt-tam-yagli', 'karnabahar'],
  'kiymali-patates-hafif': ['dana-kiyma', 'patates-cig'],
  'kiymali-kapuska': ['lahana-cig', 'dana-kiyma-cig'],
  'ev-tantunisi': ['taco', 'lavas', 'sogan'],
  'mezgit-patates': ['alabalik-izgara', 'patates-cig', 'limon-suyu'],
  'mercimekli-bulgur-pilavi': ['yesil-mercimek-cig', 'bulgur-cig', 'yesil-biber'],
  'baharatli-mercimek': ['kirmizi-mercimek-cig', 'ispanak-cig', 'domates'],
  'firin-falafel': ['falafel-durum', 'nohut-cig', 'maydanoz'],
  'leblebi-mandalina': ['mandalina', 'leblebi'],
  'humus-havuc': ['humus', 'havuc'],
  'kefir-badem': ['badem', 'kefir'],
  'yumurta-salatalik': ['salatalik', 'haslanmis-yumurta'],
  'kabak-tatlisi-az-sekerli': ['balkabagi-cig', 'ceviz'],
  'firin-elma': ['elma', 'ceviz', 'bal'],
  'elma-fistik': ['fistik-ezmesi', 'elma'],
  'cilekli-chia': ['cilek', 'sut-tam-yagli'],
  'muzlu-sut-ev': ['sut-tam-yagli', 'muz'],
  'cevizli-hurma': ['hurma', 'ceviz'],
  'lorlu-dip': ['dereotu', 'lor-peyniri', 'salatalik'],
  'firin-nohut-cerez': ['leblebi', 'zeytinyagi'],
  'yan-sogus': ['domates', 'salatalik'],
  'yan-ayran': ['kefir', 'yogurt-tam-yagli'],
  'tabule-ev': ['maydanoz', 'bulgur-cig', 'domates'],
  'firin-mevsim-sebze': ['kabak', 'karnabahar', 'kirmizi-biber', 'havuc'],
  'izmir-kofte-firin': ['dana-kiyma-cig', 'patates-cig', 'yesil-biber'],
  'kozlenmis-patlican-salatasi': ['patlican-kozlenmis', 'kirmizi-biber', 'sarimsak'],
  'elmali-yogurt': ['yogurt-tam-yagli', 'elma', 'ceviz'],
  'sahur-tabagi': ['haslanmis-yumurta', 'yogurt-tam-yagli', 'hurma'],
  'suzme-cevizli': ['ceviz', 'yogurt-tam-yagli', 'bal'],
  'yogurtlu-havuc': ['havuc', 'yogurt-tam-yagli'],
  'sebzeli-makarna-tb': ['makarna-salcali', 'kabak', 'kirmizi-biber'],
  'patatesli-yumurta-hafif': ['patates-cig', 'haslanmis-yumurta', 'maydanoz'],
  'nohutlu-patlican': ['patlican-kizartmasi', 'nohut-cig', 'domates'],
  'lahana-salatasi-limonlu': ['limon-suyu', 'lahana-cig', 'havuc'],
  'bulgur-pilavi': ['bulgur-cig', 'domates', 'sogan'],
  'cacik': ['haydari', 'salatalik'],
  'karides-guvec-hafif': ['karides', 'mantar', 'domates'],
  'peynirli-tost': ['kasar-peyniri', 'tam-bugday-ekmek', 'domates'],
  'mantarli-et-sote': ['et-sote', 'mantar'],
  'tavuklu-sebze-corbasi': ['sebze-corbasi', 'tavuk-gogsu-cig'],
};
const vitrinAd = (id) => (YEMEK_GORSELLERI[id]?.alt || id).replace(/, .*$/, '').toLocaleLowerCase('tr');
// Vitrindeki pişmiş, tabağa konmuş yemekler (gerisi malzeme)
export const TABAKTA = new Set(['omlet-sade', 'omlet-peynirli', 'biber-kizartmasi', 'sahanda-yumurta', 'krep', 'tavuk-sote', 'bulgur-pilavi', 'nohut-yemegi', 'et-sote', 'piyaz',
  'pizza-margarita', 'tavuk-but-izgara', 'falafel-durum', 'haydari', 'patlican-kozlenmis', 'patlican-kizartmasi', 'alabalik-izgara', 'somon-izgara', 'taco', 'dana-biftek', 'leblebi', 'kepekli-ekmek', 'borulce-salatasi', 'dana-kiyma', 'yulafli-kahvalti-kasesi', 'makarna-salcali', 'doner-tavuk', 'sebze-corbasi']);
export function tarifGorseli(id) {
  const v = TARIF_VITRIN[id];
  const tabak = v?.some((x) => TABAKTA.has(x));
  if (v) return { alt: `${tabak ? 'Benzer tabak ve malzemeleri' : 'Yemeğin fotoğrafı değil, malzemeleri'}: ${v.map(vitrinAd).join(', ')}`, vitrin: true, temsili: !!tabak, kapak: `img/tarif/${id}.webp`, kucuk: `img/tarif/k/${id}.webp` };
  const t = TARIF_GORSELLERI[id];
  const y = t && YEMEK_GORSELLERI[t.foto];
  if (y?.eksik) return null;
  return y ? { ...y, temsili: !!(t.temsili || y.temsili), kapak: `img/yemek/${t.foto}.webp`, kucuk: `img/yemek/k/${t.foto}.webp` } : null;
}

// Fotoğrafı olmayan yemekte yer tutucu: tasarımlı tabak çizimi (KOC_PAKETI §5.2; uydurma görsel yok).
export const TABAK_CIZIMI = '<svg class="tabak-cizim" viewBox="0 0 120 100" aria-hidden="true"><circle cx="60" cy="50" r="34" class="tc-dis"/><circle cx="60" cy="50" r="23" class="tc-ic"/><path d="M12 24v52M8 24v10a4 4 0 0 0 8 0V24M108 24c-5 4-6 12-6 18h6v34" class="tc-catal"/></svg>';

// Ayarlar > Hakkında > Fotoğraf kaynakları (KOC_PAKETI §5.2): fotoğrafçılara teşekkür. Tam kayıt docs/gorsel/KAYNAKLAR.md.
// Sayfa başındaki fotoğrafçı yazısı (çok küçük ve silik; lisans gereği adı ve kaynağı yazılır).
// lisans alanı yoksa fotoğraf Pexels'tendir; Wikimedia Commons fotoğraflarında lisans kısa adı yazılır (ör. "CC BY-SA 4.0").
export const fotoAltyazi = (g) => (g?.foto ? `Fotoğraf: ${g.foto}, ${g.lisans ? `Wikimedia, ${g.lisans}` : 'Pexels'}` : '');

export async function fotoKaynaklariAc() {
  const [{ sayfaAc, esc }, { FOODS }] = await Promise.all([import('./ui.js'), import('./foods.js')]);
  const ad = new Map(FOODS.map((f) => [f.id, f.ad]));
  const kisi = new Map();
  // Anahtar: fotoğrafçı + kaynak; Commons fotoğraflarında lisans adı da yazılır (CC BY-SA atıf koşulu).
  for (const [id, g] of Object.entries(YEMEK_GORSELLERI)) {
    if (g.eksik || !g.foto) continue;
    const k = `${g.foto}|${g.lisans ? `Wikimedia Commons, ${g.lisans}` : 'Pexels'}`;
    kisi.set(k, [...(kisi.get(k) || []), ad.get(id) || id]);
  }
  const satirlar = [...kisi.entries()].sort((a, b) => a[0].localeCompare(b[0], 'tr'))
    .map(([k, l]) => { const [f, kay] = k.split('|'); return `<div class="liste-ogesi"><span class="esnek"><b>${esc(f)}</b><span>${esc(l.join(', '))}</span><span class="ikincil kucuk">${esc(kay)}</span></span></div>`; }).join('');
  sayfaAc({
    baslik: 'Fotoğraf kaynakları',
    icerik: `<p class="ikincil">Yemek fotoğrafları Pexels'ten (Pexels Lisansı) ve Wikimedia Commons'tan (yanında yazan Creative Commons lisansıyla) alındı ve uygulamanın içine kondu; internet gerekmez. Tabaklar ortak zemine alındı, ışık ve renk hafifçe eşitlendi; yemeğin kendisi değiştirilmedi. Fotoğrafçılara teşekkürler.</p>
      <div class="liste">${satirlar}</div>
      <p class="ikincil kucuk">Fotoğrafı henüz bulunmayan yemeklerde tabak çizimi görürsün.</p>
      <p class="ikincil kucuk">Markalı paketli ürünlerin ambalaj fotoğrafları ve etiket değerleri Open Food Facts katkıcılarından (openfoodfacts.org): fotoğraflar CC BY-SA 3.0, veriler Open Database License (ODbL). Fotoğraflar küçültüldü; ilk görüldüğünde iner, sonra internetsiz açılır.</p>`,
  });
}

// Malzeme fotoğrafı ortak seti (G5; img/malzeme/<id>.webp, 128 px): bir soğan bütün tariflerde aynı soğan.
// Listede olmayan malzemede (ve ikame malzemede) baş harfli yuvarlak kalır. Kaynak: tools/malzeme-ayar.json, KAYNAKLAR.md.
export const MALZEME_FOTOLARI = new Set(['sogan', 'domates', 'zeytinyagi', 'tuz', 'haslanmis-yumurta', 'limon-suyu', 'bugday-unu', 'yesil-biber', 'sarimsak', 'maydanoz', 'patates-cig', 'patlican-cig', 'salatalik', 'kabak', 'kirmizi-biber', 'tereyagi', 'seker', 'dana-kiyma-cig', 'sut-tam-yagli', 'pirinc-cig', 'yogurt-tam-yagli', 'havuc', 'tavuk-gogsu-cig', 'marul', 'dereotu', 'ceviz', 'nohut-cig', 'mantar', 'ispanak-cig', 'kirmizi-mercimek-cig', 'beyaz-ekmek', 'makarna-cig', 'ketcap', 'ayicek-yagi']);
