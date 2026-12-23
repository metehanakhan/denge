// Türkiye turu: illerin içindeki gezi yerleri (yalnız veri; çizimler js/turkiyeGezi<plaka>*.js, yükleyici js/turkiyeGezi.js).
// Yer: [kimlik, ad, ışık, cümle, damga (çerçeve, mürekkep, eğim), damgadaki kısa ad]. Cümle yalnız kaynağı görülmüş bilgidir ('' = yok).
// Kaynaklar docs/LISANSLAR.md "Türkiye turu, gezi yerleri" bölümünde. Sayfa: pasaportta o ilin bir sayfası; '34' gibi yalın plaka ilin ana damgasıdır.
const ILLER = {
  1: { dosya: ['1'], ana: 'Taş Köprü', kisa: 'Taş Köprü', yer: [
    ['varda', 'Varda Köprüsü', 'sis', '172 metre uzun, 98 metre yüksek, 11 kemerli.', ['pul', 1, -5]],
    ['yilankale', 'Yılankale', 'safak', "Ceyhan Nehri'ne bakan kayalıkta, üç avlulu.", ['h', 6, 5]],
    ['kapikaya', 'Kapıkaya Kanyonu', 'gunduz', 'Çakıt Çayı vadisinde, yaklaşık 5,5 kilometre.', ['o', 4, -6], 'Kapıkaya'],
  ], sayfa: [
    ['Adana', 'varda', ['1', 'varda', 'yilankale', 'kapikaya']],
  ] },
  2: { dosya: ['2'], ana: 'Nemrut Dağı', kisa: 'Nemrut Dağı', yer: [
    ['karakus', 'Karakuş Tümülüsü', 'safak', 'Adını sütunun tepesindeki kartaldan alır.', ['kemer', 3, -5], 'Karakuş'],
    ['cendere', 'Cendere Köprüsü', 'gunduz', '92 iri kesme taştan bir büyük, bir küçük kemer.', ['o', 5, 5]],
  ], sayfa: [
    ['Adıyaman', 'cendere', ['2', 'karakus', 'cendere']],
  ] },
  3: { dosya: ['3'], ana: 'Karahisar Kalesi', kisa: 'Karahisar Kalesi', yer: [
    ['frigvadisi', 'Frig Vadisi', 'aksam', 'Aslantaş mezar kayası 11 metre yüksekliğinde.', ['h', 4, 5]],
    ['ayazini', 'Ayazini', 'gunduz', 'Kilisenin üç apsisi kayanın dışından da görülür.', ['yildiz', 1, -6]],
    ['afyonulucami', 'Afyon Ulu Cami', 'safak', "40 ahşap direkli cami 1272'de yapıldı.", ['kemer', 6, 4]],
  ], sayfa: [
    ['Afyonkarahisar', 'frigvadisi', ['3', 'frigvadisi', 'ayazini', 'afyonulucami']],
  ] },
  4: { dosya: ['4'], ana: 'İshak Paşa Sarayı', kisa: 'İshak Paşa', yer: [
    ['balikgolu', 'Balık Gölü', 'gunduz', 'Lavların önünü kapattığı göl 2.250 metre yükseklikte.', ['o', 5, -5]],
    ['meya', 'Meya Mağaraları', 'aksam', 'Kayaya oyulmuş odalar, ibadethaneler ve geçitler var.', ['kemer', 4, 4]],
    ['diyadinkanyonu', 'Diyadin Kanyonu', 'safak', '30 kilometre uzunluğunda, 50 metre yüksekliğinde.', ['pul', 3, -4]],
  ], sayfa: [
    ['Ağrı', 'balikgolu', ['4', 'balikgolu', 'meya', 'diyadinkanyonu']],
  ] },
  5: { dosya: ['5'], ana: 'Kral Kaya Mezarları', kisa: 'Kaya Mezarları', yer: [
    ['yaliboyu', 'Yalıboyu Evleri', 'gece', '19. yüzyıl evleri, kentin eski sur duvarı üstünde.', ['yonca', 6, -5], 'Yalıboyu'],
    ['ferhatsukanali', 'Ferhat Su Kanalı', 'gunduz', 'Antik su yolunun iki kilometresi yol kenarında görülür.', ['r', 4, 4], 'Ferhat Kanalı'],
  ], sayfa: [
    ['Amasya ve çevresi', 'yaliboyu', ['5', 'yaliboyu', 'ferhatsukanali']],
  ] },
  6: { dosya: ['6', '6b'], ana: 'Anıtkabir', kisa: 'Anıtkabir', yer: [
    ['ankarakalesi', 'Ankara Kalesi', 'aksam', 'İç surlar yaklaşık 350 metreye 150 metrelik alanı çevirir.', ['kemer', 0, -5]],
    ['medeniyetler', 'Anadolu Medeniyetleri Müzesi', 'gunduz', 'On kubbeli bedesten 1464-1471 arasında yapıldı.', ['c', 4, 6], 'Medeniyetler'],
    ['aslanhane', 'Aslanhane Camii', 'aksam', 'Çatısını 24 ahşap direk taşır.', ['yildiz', 5, -4]],
    ['hamamonu', 'Hamamönü', 'safak', "Adını Karacabey'in yaptırdığı çifte hamamdan alır.", ['pul', 3, 5]],
    ['cumhuriyetmuzesi', 'Cumhuriyet Müzesi', 'gunduz', "Meclis 1924'te buraya taşındı, 1981'de müze oldu.", ['r', 2, -6], 'II. Meclis'],
    ['kocatepe', 'Kocatepe Camii', 'gece', "1987'de açıldı, dört minaresinde üçer şerefe var.", ['yonca', 6, 5]],
    ['atakule', 'Atakule', 'kis', "125 metrelik kule 13 Ekim 1989'da açıldı.", ['h', 2, -5]],
    ['gordion', 'Gordion', 'safak', 'Büyük tümülüs 50 metreyi aşar, çapı yaklaşık 300 metre.', ['o', 1, 4]],
  ], sayfa: [
    ['Kale ve Ulus', 'ankarakalesi', ['ankarakalesi', 'medeniyetler', 'aslanhane', 'hamamonu', 'cumhuriyetmuzesi']],
    ['Çankaya ve Polatlı', 'atakule', ['6', 'kocatepe', 'atakule', 'gordion']],
  ] },
  7: { dosya: ['7', '7b'], ana: 'Aspendos', kisa: 'Aspendos', yer: [
    ['kaleici', 'Kaleiçi', 'aksam', 'Hıdırlık Kulesi 14 metre, 2. yüzyıldan kalma.', ['kemer', 0, -5]],
    ['duden', 'Düden Şelalesi', 'gunduz', "Düden Çayı 40 metreden Akdeniz'e dökülür.", ['c', 5, 6], 'Düden'],
    ['phaselis', 'Phaselis', 'safak', 'Üç limanlı kent, ana caddesi 125 metre.', ['o', 1, -4]],
    ['olympos', 'Olympos', 'gece', "Yanartaş'ın alevleri en az 2.500 yıldır sönmüyor.", ['yildiz', 4, 5]],
    ['perge', 'Perge', 'gunduz', 'Ana caddesinin ortasından su kanalı geçer.', ['r', 2, 4]],
    ['side', 'Side', 'aksam', 'Apollon Tapınağı yaklaşık 150 yılında yapıldı.', ['yonca', 6, -6]],
    ['manavgatselalesi', 'Manavgat Şelalesi', 'sis', 'Yaklaşık 5 metre yükseklikten geniş bir alana dökülür.', ['h', 1, 5], 'Manavgat'],
    ['alanyakalesi', 'Alanya Kalesi', 'gunduz', "Sekizgen Kızılkule 33 metre, 1226'da bitti.", ['kemer', 0, -4], 'Alanya'],
    ['myra', 'Myra', 'aksam', 'Kaya mezarlarının çoğu MÖ 4. yüzyıldan.', ['pul', 4, 4]],
    ['kekova', 'Kekova', 'safak', 'Kıyıdaki antik kent 2. yüzyıl depreminde yıkıldı.', ['o', 5, -5]],
    ['kaputas', 'Kaputaş Plajı', 'gunduz', 'Plajın arkasında dar ve derin bir kanyon var.', ['c', 2, 6], 'Kaputaş'],
    ['patara', 'Patara', 'aksam', 'Üç kemerli tak 19 metre uzunluğunda.', ['r', 3, -3]],
  ], sayfa: [
    ['Antalya ve Kemer', 'kaleici', ['kaleici', 'duden', 'phaselis', 'olympos']],
    ['Pamfilya', 'side', ['7', 'perge', 'side', 'manavgatselalesi', 'alanyakalesi']],
    ['Likya kıyısı', 'kekova', ['myra', 'kekova', 'kaputas', 'patara']],
  ] },
  8: { dosya: ['8'], ana: 'Artvin Kalesi', kisa: 'Artvin Kalesi', yer: [
    ['ciftekopru', 'Çifte Köprü', 'sis', 'Birbirine dik iki köprünün her biri 35,5 metre.', ['kemer', 5, -4]],
    ['borckakaragol', 'Borçka Karagöl', 'gunduz', "Borçka'ya 27 kilometre uzakta bir heyelan set gölü.", ['o', 4, 5], 'Karagöl'],
    ['barhal', 'Barhal Kilisesi', 'kis', "973'te tamamlanan kilise bugün cami olarak kullanılıyor.", ['r', 6, -3], 'Barhal'],
  ], sayfa: [
    ['Artvin', 'borckakaragol', ['8', 'ciftekopru', 'borckakaragol', 'barhal']],
  ] },
  9: { dosya: ['9'], ana: 'Apollon Tapınağı', kisa: 'Didim', yer: [
    ['afrodisias', 'Afrodisias', 'safak', "Tetrapylon kapısı 1991'de yeniden ayağa kaldırıldı.", ['yildiz', 3, -4]],
    ['miletos', 'Miletos', 'gunduz', 'Tiyatro Roma döneminde yaklaşık 15.000 kişilikti.', ['o', 4, 5]],
    ['guvercinada', 'Güvercinada', 'aksam', 'Adayı karaya 350 metrelik bir yol bağlar.', ['pul', 5, -6]],
    ['priene', 'Priene', 'sis', "Athena Tapınağı'nın beş sütunu yeniden dikildi.", ['kemer', 1, 4]],
  ], sayfa: [
    ['Aydın', 'afrodisias', ['9', 'afrodisias', 'miletos', 'guvercinada', 'priene']],
  ] },
  10: { dosya: ['10'], ana: 'Ayvalık', kisa: 'Ayvalık', yer: [
    ['cunda', 'Cunda Adası', 'gunduz', "Taksiyarhis Kilisesi 1873'te yapıldı, bugün müze.", ['c', 2, -5], 'Cunda'],
    ['kazdaglari', 'Kaz Dağları', 'sis', 'Kazdağı göknarı yalnız bu yörede yetişir.', ['h', 1, 4]],
    ['seytansofrasi', 'Şeytan Sofrası', 'aksam', 'Adını sofraya benzeyen lav kayalıklarından alır.', ['r', 0, -4]],
  ], sayfa: [
    ['Balıkesir', 'kazdaglari', ['10', 'cunda', 'kazdaglari', 'seytansofrasi']],
  ] },
  11: { dosya: ['11'], ana: 'Şeyh Edebali Türbesi', kisa: 'Şeyh Edebali', yer: [
    ['ertugrulgazi', 'Ertuğrul Gazi Türbesi', 'sis', "Söğüt'te, altıgen planlı ve basık kurşun kubbeli.", ['h', 1, -5], 'Ertuğrul Gazi'],
    ['osmaneli', 'Osmaneli', 'aksam', '150 cumbalı konağı tescilli, evler iki üç katlı.', ['r', 4, 5]],
  ], sayfa: [
    ['Bilecik', 'osmaneli', ['11', 'ertugrulgazi', 'osmaneli']],
  ] },
  12: { dosya: ['12'], ana: 'Buban Peri Bacaları', kisa: 'Buban', yer: [
    ['yuzenadalar', 'Yüzen Adalar', 'sis', "Aksakal Gölü'nde yer değiştiren üç ada, 2003'ten beri anıt.", ['o', 1, -5]],
    ['cirselalesi', 'Çır Şelalesi', 'safak', '50 metreden dökülür, yazın kurur, kışın donar.', ['yonca', 3, 5]],
  ], sayfa: [
    ['Bingöl', 'yuzenadalar', ['12', 'yuzenadalar', 'cirselalesi']],
  ] },
  13: { dosya: ['13'], ana: 'Ahlat Selçuklu Mezarlığı', kisa: 'Ahlat', yer: [
    ['nemrutkrater', 'Nemrut Krater Gölü', 'gunduz', 'Hilal biçimli göl 2.247 metrede, en derin yeri 176 metre.', ['o', 5, -5], 'Nemrut Gölü'],
    ['emirbayindir', 'Emir Bayındır Kümbeti', 'aksam', '1481 tarihli, gövdesini sekiz kısa sütun çevreler.', ['kemer', 4, 4], 'Emir Bayındır'],
    ['bitliskalesi', 'Bitlis Kalesi', 'kis', 'Bitlis Çayı ile Kömüs Deresi arasındaki sarp sırtta.', ['pul', 2, -4]],
  ], sayfa: [
    ['Bitlis', 'nemrutkrater', ['13', 'nemrutkrater', 'emirbayindir', 'bitliskalesi']],
  ] },
  14: { dosya: ['14'], ana: 'Abant Gölü', kisa: 'Abant Gölü', yer: [
    ['bolugolcuk', 'Gölcük', 'kis', 'Göknar, kayın ve gürgen ormanı içinde, 1.217 metrede.', ['yildiz', 2, 5]],
    ['yedigoller', 'Yedigöller', 'sis', "Heyelanla oluşan yedi göl, 1965'ten beri milli park.", ['yonca', 4, -4]],
    ['goynuk', 'Göynük', 'gece', 'Tepedeki Zafer Kulesi, Sakarya Zaferi anısına yapıldı.', ['h', 0, 4]],
  ], sayfa: [
    ['Bolu', 'yedigoller', ['14', 'bolugolcuk', 'yedigoller', 'goynuk']],
  ] },
  15: { dosya: ['15'], ana: 'Sagalassos', kisa: 'Sagalassos', yer: [
    ['saldagolu', 'Salda Gölü', 'gunduz', 'En derin yeri 196 metre, yedi beyaz adacığı var.', ['o', 5, -5]],
    ['kibyra', 'Kibyra', 'aksam', 'Medusa döşemesi renkli mermer levhalardan yapıldı.', ['yildiz', 0, 6]],
  ], sayfa: [
    ['Burdur', 'saldagolu', ['15', 'saldagolu', 'kibyra']],
  ] },
  16: { dosya: ['16'], ana: 'Ulu Cami', kisa: 'Ulu Cami', yer: [
    ['kozahan', 'Koza Han', 'gunduz', "1491'de açıldı, avlusunda sekizgen bir mescit var.", ['h', 4, -5]],
    ['yesilturbe', 'Yeşil Türbe', 'safak', "1421'de Çelebi Mehmed için tamamlandı.", ['kemer', 5, 4]],
    ['irgandi', 'Irgandı Köprüsü', 'aksam', "1442'de tamamlandı, kemerinin açıklığı 16 metre.", ['o', 0, -6], 'Irgandı'],
    ['uludag', 'Uludağ', 'kis', 'Kentten kalkan teleferik hattı 8,8 kilometre.', ['yildiz', 2, 5]],
    ['cumalikizik', 'Cumalıkızık', 'gunduz', "Köyde 270 tarihî ev var, 180'inde oturuluyor.", ['pul', 3, -4]],
  ], sayfa: [
    ['Bursa çarşısı ve Yeşil', 'kozahan', ['16', 'kozahan', 'yesilturbe', 'irgandi']],
    ['Uludağ ve etekleri', 'uludag', ['uludag', 'cumalikizik']],
  ] },
  17: { dosya: ['17', '17b'], ana: 'Troya', kisa: 'Troya', yer: [
    ['sehitlerabidesi', 'Şehitler Abidesi', 'aksam', 'Dört ayaklı anıt 41,7 metre yüksekliğinde.', ['r', 0, -3]],
    ['kilitbahir', 'Kilitbahir Kalesi', 'gunduz', "1463'te yapıldı, planı üç yapraklı yoncaya benzer.", ['yonca', 2, 5], 'Kilitbahir'],
    ['kopru1915', '1915 Çanakkale Köprüsü', 'gece', 'İki kulesinin arası 2.023 metre.', ['h', 4, -5], '1915 Köprüsü'],
    ['assos', 'Assos', 'safak', "Athena Tapınağı'nın 38 sütunundan altısı ayakta.", ['kemer', 6, 5]],
    ['bozcaada', 'Bozcaada', 'gunduz', 'Kaleyi kasabadan 250 metrelik bir hendek ayırır.', ['o', 1, -6]],
  ], sayfa: [
    ['Çanakkale Boğazı', 'kilitbahir', ['sehitlerabidesi', 'kilitbahir', 'kopru1915']],
    ['Troya ve Ege', 'assos', ['17', 'assos', 'bozcaada']],
  ] },
  18: { dosya: ['18'], ana: 'Tuz Mağarası', kisa: 'Tuz Mağarası', yer: [
    ['tasmescit', 'Taş Mescit', 'safak', "Atabey Cemaleddin Ferruh'un yaptırdığı Selçuklu yapısı.", ['yildiz', 2, 4]],
    ['ilgaz', 'Ilgaz Dağı', 'sis', "1976'dan beri millî park, en yüksek doruğu 2.587 metre.", ['c', 1, -5]],
  ], sayfa: [
    ['Çankırı', 'ilgaz', ['18', 'tasmescit', 'ilgaz']],
  ] },
  19: { dosya: ['19'], ana: 'Hattuşa', kisa: 'Hattuşa', yer: [
    ['alacahoyuk', 'Alacahöyük', 'safak', 'Sfenksli Kapı, Hitit kentinin dinî girişiydi.', ['kemer', 3, 5]],
    ['yazilikaya', 'Yazılıkaya', 'gunduz', 'Dar galeride on iki tanrı sağa doğru yürür.', ['h', 0, -6]],
  ], sayfa: [
    ['Hitit ülkesi', 'alacahoyuk', ['19', 'alacahoyuk', 'yazilikaya']],
  ] },
  20: { dosya: ['20', '20b'], ana: 'Pamukkale', kisa: 'Pamukkale', yer: [
    ['hierapolistiyatro', 'Hierapolis Tiyatrosu', 'aksam', 'Yaklaşık 15.000 kişilikti, sahnesi üç katlıydı.', ['kemer', 4, -5], 'Antik Tiyatro'],
    ['antikhavuz', 'Antik Havuz', 'gunduz', 'Mermer sütunları 7. yüzyıldaki depremde suya devrildi.', ['o', 5, 4]],
    ['frontinuskapisi', 'Frontinus Kapısı', 'safak', 'Üç kemerli kapıyı 1. yüzyılda vali Frontinus yaptırdı.', ['r', 6, -4]],
    ['karahayit', 'Karahayıt Kırmızı Su', 'gunduz', 'Kırmızı renkli termal suyun sıcaklığı 58 derecedir.', ['c', 0, 5], 'Karahayıt'],
    ['kaklikmagarasi', 'Kaklık Mağarası', 'sis', 'Basamak travertenleri için Mağara Pamukkale denir.', ['o', 5, -3]],
    ['laodikeia', 'Laodikeia', 'gunduz', 'Sütunlu Suriye Caddesi 900 metre uzunluktaydı.', ['r', 2, 4]],
  ], sayfa: [
    ['Pamukkale ve Hierapolis', 'antikhavuz', ['20', 'hierapolistiyatro', 'antikhavuz', 'frontinuskapisi']],
    ['Denizli çevresi', 'laodikeia', ['karahayit', 'kaklikmagarasi', 'laodikeia']],
  ] },
  21: { dosya: ['21'], ana: 'Diyarbakır Surları', kisa: 'Surlar', yer: [
    ['ongozlu', 'Ongözlü Köprü', 'aksam', "1065'te tamamlandı, 178 metre uzunluğunda.", ['o', 5, -4]],
    ['diyarbakirulucami', 'Diyarbakır Ulu Cami', 'kis', "Avlunun ortasındaki şadırvan 1849'dan.", ['kemer', 2, 5], 'Ulu Cami'],
    ['malabadi', 'Malabadi Köprüsü', 'gunduz', 'Sivri kemerinin açıklığı 38,6 metre.', ['yildiz', 0, -5], 'Malabadi'],
    ['zerzevan', 'Zerzevan Kalesi', 'gece', 'Mithras tapınağı kayanın içinde, 7 metreye 5 metre.', ['pul', 6, 4], 'Zerzevan'],
  ], sayfa: [
    ['Diyarbakır', 'malabadi', ['21', 'ongozlu', 'diyarbakirulucami', 'malabadi', 'zerzevan']],
  ] },
  22: { dosya: ['22'], ana: 'Selimiye Camii', kisa: 'Selimiye', yer: [
    ['ucserefeli', 'Üç Şerefeli Cami', 'safak', 'Dört minaresi ayrı bezeli, en uzunu 76 metre.', ['yonca', 0, -5], 'Üç Şerefeli'],
    ['meric', 'Meriç Köprüsü', 'aksam', '12 kemerli, 263 metre uzunluğunda.', ['o', 4, 5]],
    ['rustempasa', 'Rüstem Paşa Kervansarayı', 'gece', "Mimar Sinan'ın eseri, 1560-61'de yapıldı.", ['r', 2, -4], 'Rüstem Paşa'],
    ['kirkpinar', 'Kırkpınar', 'gunduz', "Yağlı güreşler 2010'dan beri UNESCO listesinde.", ['pul', 1, 6]],
  ], sayfa: [
    ['Edirne', 'ucserefeli', ['22', 'ucserefeli', 'meric', 'rustempasa', 'kirkpinar']],
  ] },
  23: { dosya: ['23'], ana: 'Harput Kalesi', kisa: 'Harput Kalesi', yer: [
    ['hazargolu', 'Hazar Gölü', 'gunduz', "Dicle'nin kaynağı göl 22 kilometre, dibinde batık kent var.", ['o', 5, -5]],
    ['harputulucami', 'Harput Ulu Cami', 'safak', "1156'da yapıldı, minaresi 7 derece doğuya yatık.", ['kemer', 3, 4]],
    ['keban', 'Keban Barajı', 'sis', '1965-1974 arasında Fırat üzerine kuruldu.', ['r', 2, -4]],
  ], sayfa: [
    ['Elazığ', 'harputulucami', ['23', 'hazargolu', 'harputulucami', 'keban']],
  ] },
  24: { dosya: ['24'], ana: 'Kemaliye Evleri', kisa: 'Kemaliye', yer: [
    ['girlevik', 'Girlevik Şelalesi', 'kis', 'Dokuz kaynağın suyu üç basamakta dökülür, kışın donar.', ['yonca', 2, -5], 'Girlevik'],
    ['karanlikkanyon', 'Karanlık Kanyon', 'gunduz', "Boyunca uzanan Taş Yol 132 yılda, 2002'de tamamlandı.", ['r', 5, 4]],
    ['mamahatun', 'Mama Hatun Külliyesi', 'aksam', 'Gövdesi sekiz dilimli, çevre duvarında 13 niş var.', ['kemer', 0, -3], 'Mama Hatun'],
  ], sayfa: [
    ['Erzincan', 'mamahatun', ['24', 'girlevik', 'karanlikkanyon', 'mamahatun']],
  ] },
  25: { dosya: ['25'], ana: 'Çifte Minareli Medrese', kisa: 'Çifte Minare', yer: [
    ['tortumselalesi', 'Tortum Şelalesi', 'sis', 'Su 22 metre genişlikte, 48 metre yüksekten dökülür.', ['h', 5, -5]],
    ['palandoken', 'Palandöken', 'gece', 'Zirvesi 3.185 metre, pistlerin toplamı yaklaşık 28 km.', ['c', 2, 6]],
    ['narman', 'Narman Peri Bacaları', 'gunduz', 'Kırmızı rengini kayadaki demirin oksitlenmesinden alır.', ['pul', 0, -4], 'Narman'],
  ], sayfa: [
    ['Erzurum ve çevresi', 'palandoken', ['25', 'tortumselalesi', 'palandoken', 'narman']],
  ] },
  26: { dosya: ['26'], ana: 'Odunpazarı', kisa: 'Odunpazarı', yer: [
    ['porsuk', 'Porsuk Çayı', 'aksam', "Gondol ve bot turları 2009'dan beri sürüyor.", ['o', 5, -5]],
    ['masalsatosu', 'Masal Şatosu', 'gunduz', "26 kulesinin en yükseği Galata Kulesi'ne benzer.", ['kemer', 2, 5]],
    ['midasaniti', 'Yazılıkaya Midas Anıtı', 'safak', 'Kayaya oyulu cephesi 17 metre yüksek, 16,5 metre geniş.', ['h', 4, -4], 'Midas Anıtı'],
  ], sayfa: [
    ['Eskişehir', 'midasaniti', ['26', 'porsuk', 'masalsatosu', 'midasaniti']],
  ] },
  27: { dosya: ['27'], ana: 'Zeugma', kisa: 'Zeugma', yer: [
    ['gaziantepkalesi', 'Gaziantep Kalesi', 'aksam', 'Yuvarlak planlı kalenin 12 burcu var.', ['h', 4, -5]],
    ['rumkale', 'Rumkale', 'gunduz', "Merzimen Çayı'nın Fırat'a karıştığı yerde.", ['yonca', 5, 5]],
    ['bakircilar', 'Bakırcılar Çarşısı', 'gece', 'Taş dükkânların 19. yüzyıldan kaldığı düşünülür.', ['kemer', 0, -4], 'Bakırcılar'],
    ['yesemek', 'Yesemek', 'sis', "Ocakta 300'den fazla heykel ve kabartmalı taş var.", ['r', 1, 6]],
  ], sayfa: [
    ['Gaziantep', 'gaziantepkalesi', ['27', 'gaziantepkalesi', 'rumkale', 'bakircilar', 'yesemek']],
  ] },
  28: { dosya: ['28'], ana: 'Giresun Adası', kisa: 'Giresun Adası', yer: [
    ['mavigol', 'Mavi Göl', 'gunduz', 'Üç göletin turkuazı kireç taşı ve sodalı sudan gelir.', ['c', 5, -6]],
    ['tirebolukalesi', 'Tirebolu Kalesi', 'aksam', 'Güneydeki alçak kapısına 120 basamakla çıkılır.', ['r', 0, 5]],
  ], sayfa: [
    ['Giresun', 'mavigol', ['28', 'mavigol', 'tirebolukalesi']],
  ] },
  29: { dosya: ['29'], ana: 'Karaca Mağarası', kisa: 'Karaca Mağarası', yer: [
    ['santaharabeleri', 'Santa Harabeleri', 'safak', 'Yedi mahallesinde tek ve iki katlı taş evler var.', ['pul', 3, -5], 'Santa'],
    ['torulterasi', 'Torul Cam Teras', 'aksam', 'Cam platform 90 metrekare, yerden 240 metre yüksekte.', ['h', 6, 5], 'Torul Terası'],
  ], sayfa: [
    ['Gümüşhane', 'santaharabeleri', ['29', 'santaharabeleri', 'torulterasi']],
  ] },
  30: { dosya: ['30'], ana: 'Cilo Sat Dağları', kisa: 'Cilo Sat Dağları', yer: [
    ['bercelan', 'Berçelan Yaylası', 'gunduz', 'Toprak yolundan ilkbahar ve yaz aylarında çıkılır.', ['o', 1, -5], 'Berçelan'],
    ['meydanmedresesi', 'Meydan Medresesi', 'safak', 'Medrese mahallesi adını bu yapıdan alır.', ['kemer', 0, 4]],
    ['terslale', 'Ters Lale Çayırları', 'sis', "Üzümcü köyünün Şivişk Yaylası'nda açar.", ['yonca', 4, -6], 'Ters Lale'],
  ], sayfa: [
    ['Hakkâri dağları', 'terslale', ['30', 'bercelan', 'meydanmedresesi', 'terslale']],
  ] },
  31: { dosya: ['31'], ana: 'Titus Tüneli', kisa: 'Titus Tüneli', yer: [
    ['saintpierre', 'Saint Pierre Kilisesi', 'aksam', '13 metre derinliğinde, kayaya oyulu bir mağara kilise.', ['kemer', 0, -5], 'Saint Pierre'],
    ['harbiye', 'Harbiye Şelaleleri', 'gunduz', 'Antik adı Daphne, defne anlamına gelir.', ['yonca', 1, 5], 'Harbiye'],
    ['hatayarkeoloji', 'Hatay Arkeoloji Müzesi', 'gece', 'Koleksiyonunda 37 bin eser var.', ['r', 2, -4], 'Arkeoloji Müzesi'],
  ], sayfa: [
    ['Hatay', 'saintpierre', ['31', 'saintpierre', 'harbiye', 'hatayarkeoloji']],
  ] },
  32: { dosya: ['32'], ana: 'Eğirdir', kisa: 'Eğirdir', yer: [
    ['guneykentgul', 'Güneykent Gül Bahçeleri', 'safak', "Hasat 15 Mayıs'ta başlar, yaklaşık bir ay sürer.", ['yonca', 3, -5], 'Güneykent'],
    ['kuyucaklavanta', 'Kuyucak Lavanta Köyü', 'gunduz', "Fideler 1975'te geldi, hasat temmuzda başlar.", ['pul', 6, 6], 'Kuyucak'],
  ], sayfa: [
    ['Isparta', 'guneykentgul', ['32', 'guneykentgul', 'kuyucaklavanta']],
  ] },
  33: { dosya: ['33'], ana: 'Kızkalesi', kisa: 'Kızkalesi', yer: [
    ['mamurekalesi', 'Mamure Kalesi', 'aksam', 'Hendekle çevrili kalenin 39 kulesi var.', ['r', 5, -5]],
    ['uzuncaburc', 'Uzuncaburç', 'gunduz', 'Adını 23 metrelik, beş katlı kulesinden alır.', ['kemer', 4, 4]],
    ['cennetcehennem', 'Cennet ve Cehennem', 'sis', 'Cennet 70, Cehennem 128 metre derin.', ['o', 1, -4], 'Cennet Cehennem'],
    ['alahan', 'Alahan Manastırı', 'safak', "Göksu Vadisi'ne bakan 5. yüzyıl manastırı.", ['pul', 6, 6]],
  ], sayfa: [
    ['Mersin', 'uzuncaburc', ['33', 'mamurekalesi', 'uzuncaburc', 'cennetcehennem', 'alahan']],
  ] },
  34: { dosya: ['34', '34b', '34c', '34d', '34e', '34f', '34g'], ana: 'Galata Kulesi', kisa: 'Galata Kulesi', yer: [
    ['ayasofya', 'Ayasofya', 'safak', "537'de tamamlandı, kubbesinin çapı 32,6 metre.", ['c', 0, -7]],
    ['sultanahmet', 'Sultanahmet Camii', 'gunduz', 'Altı minaresinde toplam 16 şerefe var.', ['yildiz', 2, 5], 'Sultanahmet'],
    ['topkapi', 'Topkapı Sarayı', 'gunduz', 'Yaklaşık 400 yıl boyunca padişahların eviydi.', ['kemer', 1, -4], 'Topkapı'],
    ['yerebatan', 'Yerebatan Sarnıcı', 'aksam', "Bizans'tan kalan 80.000 metreküplük su deposu.", ['o', 5, 6], 'Yerebatan'],
    ['suleymaniye', 'Süleymaniye Camii', 'aksam', "Mimar Sinan'ın eseri, 1557'de açıldı.", ['yonca', 6, -6], 'Süleymaniye'],
    ['kapalicarsi', 'Kapalıçarşı', 'aksam', '64 sokakta yaklaşık 4.000 dükkân.', ['pul', 4, 4]],
    ['misircarsisi', 'Mısır Çarşısı', 'gunduz', "Eskiden Yeni Çarşı ve Valide Çarşısı denirdi.", ['kemer', 0, -5]],
    ['galatakoprusu', 'Galata Köprüsü', 'safak', '490 metre boyunca oltacıların yeri.', ['r', 2, 4], 'Galata Köprüsü'],
    ['istiklal', 'İstiklal Caddesi', 'aksam', "Tramvay 1990'dan beri Tünel ile Taksim arasında.", ['r', 0, -5], 'İstiklal'],
    ['taksim', 'Taksim Meydanı', 'aksam', "Cumhuriyet Anıtı 1928'den beri meydanda.", ['c', 2, 6], 'Taksim'],
    ['balat', 'Balat', 'gunduz', 'Dar yokuşlarda yan yana renkli evler.', ['pul', 3, -4]],
    ['pierreloti', 'Pierre Loti Tepesi', 'aksam', "Adını İstanbul'u sık sık gezen Fransız yazardan alır.", ['o', 4, 5], 'Pierre Loti'],
    ['eyupsultan', 'Eyüp Sultan Camii', 'safak', "Bugünkü yapı III. Selim döneminde, 1800'de tamamlandı.", ['kemer', 1, -5], 'Eyüp Sultan'],
    ['miniaturk', 'Miniatürk', 'gunduz', "2003'te açıldı, maketler 1/25 ölçekli.", ['r', 4, 5]],
    ['kariye', 'Kariye Camii', 'safak', 'Mozaikleriyle tanınan Bizans yapısı.', ['yildiz', 6, -4], 'Kariye'],
    ['surlar', 'İstanbul Surları', 'gunduz', "Güney ucunda Yedikule Hisarı var.", ['h', 1, 5], 'Surlar'],
    ['dolmabahce', 'Dolmabahçe Sarayı', 'gunduz', '285 odası ve 44 salonu var.', ['pul', 2, -4], 'Dolmabahçe'],
    ['ortakoy', 'Ortaköy', 'gece', 'Boğaz kıyısındaki cami, köprünün yanı başında.', ['kemer', 6, 5]],
    ['rumelihisari', 'Rumeli Hisarı', 'safak', "1452'de yaklaşık dört ayda yapıldı.", ['h', 1, -6]],
    ['emirgan', 'Emirgan Korusu', 'gunduz', "Boğaz'a bakan koruda sarı, pembe ve beyaz köşk.", ['yonca', 0, 6], 'Emirgan'],
    ['japonbahcesi', 'Japon Bahçesi', 'safak', "2003'te tamamlandı, 6.137 metrekare.", ['c', 3, -5]],
    ['kizkulesi', 'Kız Kulesi', 'aksam', 'Üsküdar kıyısından yaklaşık 200 metre açıkta.', ['yonca', 3, 6]],
    ['beylerbeyi', 'Beylerbeyi Sarayı', 'gunduz', "1861-1865'te yapıldı, altı salonu var.", ['r', 5, -4], 'Beylerbeyi'],
    ['camlica', 'Çamlıca', 'safak', 'Kule 369 metre, ucu denizden 587 metre yukarıda.', ['h', 6, 5]],
    ['haydarpasa', 'Haydarpaşa Garı', 'sis', '21 metrelik 1.100 ahşap kazığın üstünde.', ['pul', 1, -5], 'Haydarpaşa'],
    ['buyukada', 'Büyükada', 'gunduz', 'Adaların en büyüğü.', ['c', 5, 7]],
    ['sile', 'Şile Feneri', 'gece', "1859'da yapılan 19 metrelik sekizgen fener.", ['yonca', 2, -5]],
    ['agva', 'Ağva', 'gunduz', 'Dere kıyısında iskeleler ve sandallar.', ['o', 1, 4]],
  ], sayfa: [
    ['Tarihî Yarımada', 'sultanahmet', ['ayasofya', 'sultanahmet', 'topkapi', 'yerebatan', 'surlar']],
    ['Çarşılar ve Eminönü', 'suleymaniye', ['suleymaniye', 'kapalicarsi', 'misircarsisi', 'galatakoprusu']],
    ['Beyoğlu', 'istiklal', ['34', 'istiklal', 'taksim']],
    ['Haliç', 'eyupsultan', ['eyupsultan', 'pierreloti', 'miniaturk', 'balat', 'kariye']],
    ['Boğaz', 'ortakoy', ['dolmabahce', 'ortakoy', 'rumelihisari', 'emirgan', 'japonbahcesi']],
    ['Anadolu yakası', 'kizkulesi', ['kizkulesi', 'beylerbeyi', 'camlica', 'haydarpasa']],
    ['Adalar ve Karadeniz', 'sile', ['buyukada', 'sile', 'agva']],
  ] },
  35: { dosya: ['35', '35b'], ana: 'Saat Kulesi', kisa: 'Saat Kulesi', yer: [
    ['efes', 'Efes Harabeleri', 'gunduz', "Kütüphanenin cephesi 1970-1978'de yeniden dikildi.", ['r', 2, -4]],
    ['bergama', 'Bergama', 'aksam', 'Tiyatronun 80 sırası var, 10.000 kişi alırdı.', ['o', 0, 5]],
    ['sirince', 'Şirince', 'sis', "Köy, Şirince adını 1926'da aldı.", ['pul', 1, -6]],
    ['ayasuluk', 'St. Jean ve Ayasuluk', 'safak', 'Bazilikayı Justinianus yaptırdı, altı kubbesi vardı.', ['h', 4, 4], 'Ayasuluk'],
    ['smyrna', 'Smyrna Agorası', 'gunduz', "178'deki depremden sonra yeniden yapıldı.", ['r', 5, -3]],
    ['asansor', 'Tarihi Asansör', 'gece', "1907'de yapıldı, yanındaki merdiven 155 basamak.", ['kemer', 0, 6]],
    ['kemeralti', 'Kemeraltı', 'gunduz', 'Kızlarağası Hanı burada, iki katlı ve avlulu.', ['yonca', 6, -5]],
    ['kordon', 'Kordon', 'aksam', 'Körfez boyunca 3,2 kilometrelik kıyı yolu.', ['c', 2, 4]],
    ['alacati', 'Alaçatı', 'gunduz', 'Taş evlerin çoğu 19. yüzyıldan kalma.', ['yildiz', 3, -4]],
    ['cesmekalesi', 'Çeşme Kalesi', 'safak', "1508'de II. Bayezid yaptırdı, altı kulesi var.", ['r', 1, 5]],
    ['foca', 'Foça', 'gunduz', 'Adını adalarında yaşayan foklardan alır.', ['c', 5, -7]],
  ], sayfa: [
    ['İzmir merkez', 'asansor', ['35', 'kemeralti', 'smyrna', 'asansor', 'kordon']],
    ['Selçuk ve Bergama', 'efes', ['efes', 'ayasuluk', 'sirince', 'bergama']],
    ['Ege kıyısı', 'alacati', ['alacati', 'cesmekalesi', 'foca']],
  ] },
  36: { dosya: ['36'], ana: 'Ani', kisa: 'Ani', yer: [
    ['karskalesi', 'Kars Kalesi', 'kis', 'Eteğindeki üç gözlü Taşköprü 53,5 metre uzunluğunda.', ['r', 2, -5]],
    ['kumbetcamii', 'Kümbet Camii', 'aksam', 'Havariler Kilisesi olarak yapıldı, kasnağında 12 havari var.', ['kemer', 0, 5]],
    ['sarikamis', 'Sarıkamış', 'gunduz', 'Kayak alanı 2100-2634 metre arasında, sarıçam ormanında.', ['yildiz', 1, -6]],
  ], sayfa: [
    ['Kars ve Sarıkamış', 'karskalesi', ['36', 'karskalesi', 'kumbetcamii', 'sarikamis']],
  ] },
  37: { dosya: ['37'], ana: 'Kastamonu Kalesi', kisa: 'Kastamonu Kalesi', yer: [
    ['kastamonukonaklari', 'Kastamonu Konakları', 'aksam', "Nasrullah Köprüsü'nün yapımı 1501'de bitti.", ['r', 0, -4], 'Konaklar'],
    ['mahmutbeycamii', 'Mahmut Bey Camii', 'gunduz', "1366'dan kalma ahşap cami, 2023'te UNESCO listesine girdi.", ['kemer', 1, 5]],
    ['vallakanyonu', 'Valla Kanyonu', 'sis', '12 kilometre uzunluğunda, yer yer 1.200 metre derinliğinde.', ['h', 5, -5]],
  ], sayfa: [
    ['Kastamonu', 'kastamonukonaklari', ['37', 'kastamonukonaklari', 'mahmutbeycamii', 'vallakanyonu']],
  ] },
  38: { dosya: ['38'], ana: 'Erciyes', kisa: 'Erciyes', yer: [
    ['kayserikalesi', 'Kayseri Kalesi', 'kis', 'Kent meydanındaki kalenin 18 burcu var.', ['h', 2, 5]],
    ['donerkumbet', 'Döner Kümbet', 'aksam', '13. yüzyıldan kalma, on iki yüzlü taş kümbet.', ['kemer', 0, -4]],
    ['karatayhani', 'Karatay Hanı', 'gunduz', "1240-1241'de bitti, on sekiz destek kulesi var.", ['r', 4, 3]],
    ['kapuzbasi', 'Kapuzbaşı Şelaleleri', 'sis', 'Yedi şelale 60-76 metre yükseklikten dökülür.', ['c', 5, -6], 'Kapuzbaşı'],
  ], sayfa: [
    ['Kayseri', 'donerkumbet', ['38', 'kayserikalesi', 'donerkumbet', 'karatayhani', 'kapuzbasi']],
  ] },
  39: { dosya: ['39'], ana: 'Vize Küçük Ayasofya', kisa: 'Küçük Ayasofya', yer: [
    ['igneada', 'İğneada Longoz Ormanları', 'safak', "2007'de millî park oldu, içinde beş göl var.", ['pul', 1, 5], 'İğneada'],
    ['ayanikola', 'Aya Nikola Manastırı', 'gunduz', "Kıyıköy'de kayaya oyulmuş manastırın kilisesi üç nefli.", ['kemer', 4, -4], 'Aya Nikola'],
  ], sayfa: [
    ['Kırklareli', 'igneada', ['39', 'igneada', 'ayanikola']],
  ] },
  40: { dosya: ['40'], ana: 'Cacabey Medresesi', kisa: 'Cacabey', yer: [
    ['ahievran', 'Ahi Evran Külliyesi', 'kis', "Zaviye, Ahiliğin kurucusu adına 1482'de yapıldı.", ['kemer', 1, -5], 'Ahi Evran'],
    ['seyfegolu', 'Seyfe Gölü', 'safak', "1994'ten beri Ramsar alanı, flamingolar uğrar.", ['o', 3, 6]],
  ], sayfa: [
    ['Kırşehir', 'seyfegolu', ['40', 'ahievran', 'seyfegolu']],
  ] },
  41: { dosya: ['41'], ana: 'İzmit Saat Kulesi', kisa: 'Saat Kulesi', yer: [
    ['kartepe', 'Kartepe', 'kis', "Sapanca Gölü'nü gören teleferik hattı 4.832 metre.", ['yildiz', 2, 5]],
    ['osmanhamdi', 'Osman Hamdi Bey Evi', 'safak', "1884'te yapıldı, planını ressam kendisi çizdi.", ['kemer', 0, -5], 'Osman Hamdi'],
    ['kasrihumayun', 'Kasr-ı Hümayun', 'gunduz', 'Sultan Abdülaziz döneminden, giriş cephesi mermer.', ['o', 1, 4]],
  ], sayfa: [
    ['Kocaeli', 'osmanhamdi', ['41', 'kartepe', 'osmanhamdi', 'kasrihumayun']],
  ] },
  42: { dosya: ['42', '42b'], ana: 'Mevlâna Müzesi', kisa: 'Mevlâna Müzesi', yer: [
    ['inceminare', 'İnce Minareli Medrese', 'gunduz', "Minarenin üstü 1901'de düşen yıldırımla yıkıldı.", ['kemer', 5, -5], 'İnce Minare'],
    ['karataymedresesi', 'Karatay Medresesi', 'gece', "1251'de yapıldı, kubbesinde 24 kollu yıldızlar var.", ['yildiz', 2, 6], 'Karatay'],
    ['alaeddintepesi', 'Alaeddin Tepesi', 'kis', "Tepedeki cami 1220'de Alâeddin Keykubad'la tamamlandı.", ['r', 0, -4]],
    ['sille', 'Sille', 'gunduz', "Konya'nın 8 kilometre kuzeybatısında.", ['c', 4, 5]],
    ['catalhoyuk', 'Çatalhöyük', 'safak', 'Sokağı yoktu, evlere damdan girilirdi.', ['pul', 3, -6]],
    ['kizoren', 'Kızören Obruğu', 'aksam', 'Derinliği 145 metre, kıyısında Obruk Hanı var.', ['o', 1, 4]],
  ], sayfa: [
    ['Konya merkezi', 'inceminare', ['42', 'inceminare', 'karataymedresesi', 'alaeddintepesi']],
    ['Konya çevresi', 'kizoren', ['sille', 'catalhoyuk', 'kizoren']],
  ] },
  43: { dosya: ['43'], ana: 'Aizanoi', kisa: 'Aizanoi', yer: [
    ['cinilicami', 'Kütahya Çinili Cami', 'aksam', 'Sekizgen caminin dışı ve minaresi çiniyle kaplı.', ['yildiz', 5, -5], 'Çinili Cami'],
    ['kutahyakalesi', 'Kütahya Kalesi', 'safak', 'Kente bakan tepedeki kalenin 72 burcu var.', ['pul', 0, 5]],
  ], sayfa: [
    ['Kütahya', 'cinilicami', ['43', 'cinilicami', 'kutahyakalesi']],
  ] },
  44: { dosya: ['44'], ana: 'Arslantepe', kisa: 'Arslantepe', yer: [
    ['leventvadisi', 'Levent Vadisi', 'aksam', '28 kilometrelik vadide cam zeminli seyir terası var.', ['yildiz', 0, -5]],
    ['kayisibahceleri', 'Kayısı Bahçeleri', 'gunduz', "Türkiye'nin kuru kayısısının yüzde 90'ı Malatya'dan.", ['c', 4, 6], 'Kayısı'],
  ], sayfa: [
    ['Malatya', 'kayisibahceleri', ['44', 'leventvadisi', 'kayisibahceleri']],
  ] },
  45: { dosya: ['45'], ana: 'Sardes', kisa: 'Sardes', yer: [
    ['spildagi', 'Spil Dağı', 'safak', "Ağlayan Kaya, söylencede taşa dönen Niobe'dir.", ['pul', 3, -5]],
    ['kula', 'Kula Jeoparkı', 'aksam', '80 cüruf konisi var, en genç evresi 15 bin yıllık.', ['h', 4, 6], 'Kula'],
    ['muradiyemanisa', 'Muradiye Camii', 'gunduz', "Mimar Sinan'ın planı, yapımı 1586'da tamamlandı.", ['kemer', 2, -4]],
  ], sayfa: [
    ['Manisa', 'kula', ['45', 'spildagi', 'kula', 'muradiyemanisa']],
  ] },
  46: { dosya: ['46'], ana: 'Kahramanmaraş Kalesi', kisa: 'Maraş Kalesi', yer: [
    ['eshabikehf', 'Eshab-ı Kehf Külliyesi', 'safak', 'Ribat 13. yüzyıldan, medrese 1480-1492 arasından.', ['kemer', 2, -5], 'Eshab-ı Kehf'],
    ['yesilgoz', 'Yeşilgöz', 'gunduz', 'Suyu 20 metre derinliğindeki bir obruktan çıkar.', ['o', 1, 5]],
  ], sayfa: [
    ['Kahramanmaraş', 'eshabikehf', ['46', 'eshabikehf', 'yesilgoz']],
  ] },
  47: { dosya: ['47'], ana: 'Kasımiye Medresesi', kisa: 'Kasımiye', yer: [
    ['mardinulucami', 'Mardin Evleri ve Ulu Cami', 'aksam', 'Caminin minare kaidesindeki yazıt 1176 tarihli.', ['kemer', 4, -5], 'Mardin Ulu Cami'],
    ['zinciriye', 'Zinciriye Medresesi', 'gece', "1385'te Artuklu hükümdarı Necmeddin İsa yaptırdı.", ['pul', 2, 4], 'Zinciriye'],
    ['deyrulzafaran', 'Deyrulzafaran Manastırı', 'safak', '640 yıl boyunca Süryani patriklerinin merkeziydi.', ['h', 0, 5], 'Deyrulzafaran'],
    ['morgabriel', 'Mor Gabriel Manastırı', 'sis', "397'de Mor Şmuel ile Mor Şemun kurdu.", ['o', 1, -4], 'Mor Gabriel'],
    ['dara', 'Dara Antik Kenti', 'gunduz', "505'te doğu sınırını korumak için kuruldu.", ['r', 5, 3], 'Dara'],
  ], sayfa: [
    ['Mardin merkez', 'zinciriye', ['47', 'mardinulucami', 'zinciriye']],
    ['Mardin çevresi', 'deyrulzafaran', ['deyrulzafaran', 'morgabriel', 'dara']],
  ] },
  48: { dosya: ['48', '48b'], ana: 'Bodrum Kalesi', kisa: 'Bodrum Kalesi', yer: [
    ['bodrumdegirmen', 'Bodrum Yel Değirmenleri', 'gunduz', '18. yüzyıldan kalan değirmenlerde un öğütülürdü.', ['o', 5, -5], 'Değirmenler'],
    ['knidos', 'Knidos', 'aksam', 'Kuzey limanı askerî, güney limanı ticaret içindi.', ['kemer', 4, 4]],
    ['marmariskalesi', 'Marmaris Kalesi', 'gece', "Müze olarak 1991'de açıldı.", ['h', 2, -4], 'Marmaris'],
    ['akyaka', 'Akyaka', 'gunduz', 'Kadın Azmağı yaklaşık 1.200 metre uzunluğunda.', ['yonca', 1, 6]],
    ['kaunos', 'Kaunos Kaya Mezarları', 'safak', 'Tapınak cepheli mezarlar MÖ 4. yüzyıldan.', ['r', 0, -3], 'Kaunos'],
    ['iztuzu', 'İztuzu Plajı', 'gece', '4,5 kilometrelik kumsalda caretta carettalar yuvalar.', ['c', 5, 5], 'İztuzu'],
    ['amyntas', 'Fethiye Kaya Mezarları', 'aksam', "Yazıtına göre Hermapias'ın oğlu Amyntas için yapıldı.", ['kemer', 6, -4], 'Amyntas Mezarı'],
    ['kayakoy', 'Kayaköy', 'sis', 'Yamaçta yaklaşık 500 ev kalıntısı duruyor.', ['pul', 1, 3]],
    ['oludeniz', 'Ölüdeniz', 'gunduz', 'Arkasındaki Babadağ 2.000 metreye yakındır.', ['yildiz', 2, -6]],
    ['letoon', 'Letoon', 'safak', "Leto, Artemis ve Apollon'a adanmış üç tapınağı var.", ['r', 3, 4]],
    ['saklikent', 'Saklıkent Kanyonu', 'gunduz', '18 kilometre uzunluğunda, 300 metre derinliğinde.', ['h', 5, -5], 'Saklıkent'],
  ], sayfa: [
    ['Bodrum ve Datça', 'bodrumdegirmen', ['48', 'bodrumdegirmen', 'knidos']],
    ['Marmaris ve Dalyan', 'kaunos', ['marmariskalesi', 'akyaka', 'kaunos', 'iztuzu']],
    ['Fethiye ve çevresi', 'oludeniz', ['amyntas', 'kayakoy', 'oludeniz', 'letoon', 'saklikent']],
  ] },
  49: { dosya: ['49'], ana: 'Muratpaşa Köprüsü', kisa: 'Muratpaşa Köprüsü', yer: [
    ['muslaleovasi', 'Muş Lale Ovası', 'gunduz', 'Muş lalesi nisan sonunda açar, yaklaşık 15 gün kalır.', ['o', 0, -4], 'Lale Ovası'],
    ['alaaddinbeycamii', 'Alaaddin Bey Camii', 'kis', '18. yüzyıldan, minaresi iki renkli kesme taştan.', ['kemer', 2, 4], 'Alaaddin Bey'],
    ['hasbetkalesi', 'Hasbet Kalesi', 'aksam', 'Alt duvarları harçsız bazalt taşlardan örülmüş.', ['h', 4, -5]],
    ['arakmanastiri', 'Arak Manastırı', 'sis', 'Ana kilisesi 11. yüzyıldan kalma bir tuğla yapıdır.', ['r', 1, 5]],
    ['malazgirt', 'Malazgirt', 'safak', "Zafer Anıtı'nın iki sütunu 42 metre yüksekliğinde.", ['pul', 0, -3]],
    ['hamurpetgolleri', 'Hamurpet Gölleri', 'gunduz', '2.100 metreden yüksekte, yan yana iki krater gölü.', ['c', 5, 6], 'Hamurpet'],
  ], sayfa: [
    ['Ova ve göller', 'muslaleovasi', ['49', 'muslaleovasi', 'malazgirt', 'hamurpetgolleri']],
    ['Muş merkezi', 'alaaddinbeycamii', ['alaaddinbeycamii', 'hasbetkalesi', 'arakmanastiri']],
  ] },
  50: { dosya: ['50', '50b'], ana: 'Kapadokya', kisa: 'Kapadokya', yer: [
    ['goremeacikhava', 'Göreme Açık Hava Müzesi', 'gunduz', "Kayaya oyulmuş kiliseler 1967'de ziyarete açıldı.", ['kemer', 0, -5], 'Göreme'],
    ['uchisarkalesi', 'Uçhisar Kalesi', 'gece', 'Yaklaşık 60 metrelik kayanın içi oda ve tünel dolu.', ['c', 2, 6], 'Uçhisar'],
    ['guvercinlikvadisi', 'Güvercinlik Vadisi', 'gunduz', "Uçhisar'dan Göreme'ye 4 kilometre uzanır.", ['o', 5, -4], 'Güvercinlik'],
    ['ortahisarkalesi', 'Ortahisar Kalesi', 'kis', 'Yöre halkı bu kaya kaleye Sivrikaya der.', ['h', 6, 5], 'Ortahisar'],
    ['pasabaglari', 'Peri Bacaları', 'aksam', "Paşabağı'nda üç başlı bacanın içinde bir şapel var.", ['yonca', 4, -6]],
    ['avanoskopru', 'Avanos', 'gunduz', "1973'te yapılan asma köprüsü 180 metre uzunlukta.", ['r', 0, 4]],
    ['derinkuyuyeralti', 'Derinkuyu Yeraltı Şehri', 'aksam', 'Derinliği yaklaşık 85 metre, onda biri geziliyor.', ['pul', 1, -3], 'Derinkuyu'],
    ['hacibektasveli', 'Hacı Bektaş Veli Külliyesi', 'safak', "Üç avlulu dergâh, 1964'te müze olarak açıldı.", ['yildiz', 3, 5], 'Hacıbektaş'],
  ], sayfa: [
    ['Göreme ve kaleler', 'uchisarkalesi', ['50', 'goremeacikhava', 'uchisarkalesi', 'guvercinlikvadisi', 'ortahisarkalesi']],
    ['Avanos ve ötesi', 'pasabaglari', ['pasabaglari', 'avanoskopru', 'derinkuyuyeralti', 'hacibektasveli']],
  ] },
  51: { dosya: ['51'], ana: 'Gümüşler Manastırı', kisa: 'Gümüşler', yer: [
    ['nigdekalesi', 'Niğde Kalesi', 'gece', 'Burcun üstündeki saat kulesi yaklaşık 20 metre.', ['r', 2, -5]],
    ['aladaglar', 'Aladağlar', 'safak', 'Demirkazık zirvesi 3.756 metre.', ['yonca', 4, 5]],
  ], sayfa: [
    ['Niğde', 'nigdekalesi', ['51', 'nigdekalesi', 'aladaglar']],
  ] },
  52: { dosya: ['52'], ana: 'Yason Burnu', kisa: 'Yason Burnu', yer: [
    ['boztepeordu', 'Ordu Boztepe', 'gunduz', 'Teleferik 2.350 metre, üst istasyon 498 metre yüksekte.', ['h', 4, -5], 'Boztepe'],
    ['persembeyaylasi', 'Perşembe Yaylası', 'safak', 'Yaklaşık 1.500 metrede, deresi menderesler çizer.', ['o', 1, 5]],
  ], sayfa: [
    ['Ordu', 'persembeyaylasi', ['52', 'boztepeordu', 'persembeyaylasi']],
  ] },
  53: { dosya: ['53'], ana: 'Zil Kalesi', kisa: 'Zil Kalesi', yer: [
    ['ayder', 'Ayder Yaylası', 'safak', '1.350 metrede, kaplıca suyu yaklaşık 50 derece.', ['pul', 4, 4], 'Ayder'],
    ['firtinaderesi', 'Fırtına Deresi', 'gunduz', "Dere ve kollarında 20'den fazla Osmanlı köprüsü var.", ['yildiz', 2, -5]],
    ['palovit', 'Palovit Şelalesi', 'sis', 'Su, yaklaşık 15 metreden tek basamakta dökülür.', ['h', 5, 5], 'Palovit'],
    ['rizecay', 'Rize Çay Bahçeleri', 'gunduz', "Rize'nin ilk çay fabrikası 1947'de kuruldu.", ['c', 1, -6], 'Çay Bahçeleri'],
  ], sayfa: [
    ['Rize', 'rizecay', ['53', 'ayder', 'firtinaderesi', 'palovit', 'rizecay']],
  ] },
  54: { dosya: ['54'], ana: 'Justinianus Köprüsü', kisa: 'Justinianus', yer: [
    ['sapanca', 'Sapanca Gölü', 'aksam', '16 kilometre uzunluğunda, 5 kilometre genişliğinde.', ['c', 5, -5], 'Sapanca'],
    ['acarlar', 'Acarlar Longozu', 'sis', 'Su basar ormanda 750 metrelik ahşap yürüyüş yolu var.', ['h', 1, 5], 'Acarlar'],
    ['tarakli', 'Taraklı', 'gunduz', "100'den fazla tescilli evi var, 2011'den beri sakin şehir.", ['kemer', 0, -4]],
  ], sayfa: [
    ['Sakarya', 'acarlar', ['54', 'sapanca', 'acarlar', 'tarakli']],
  ] },
  55: { dosya: ['55'], ana: 'Bandırma Vapuru', kisa: 'Bandırma', yer: [
    ['onuraniti', 'Onur Anıtı', 'aksam', "Atlı bronz heykel 4,75 metre, 1932'de açıldı.", ['yildiz', 0, -4]],
    ['sahinkaya', 'Şahinkaya Kanyonu', 'gunduz', 'Kireç taşı duvarları ortalama 350 metre yükselir.', ['pul', 5, 6], 'Şahinkaya'],
    ['kizilirmakdeltasi', 'Kızılırmak Deltası', 'sis', "352 kuş türü var, Anadolu'nun en çok mandası burada.", ['c', 1, -5], 'Kuş Cenneti'],
  ], sayfa: [
    ['Samsun ve çevresi', 'onuraniti', ['55', 'onuraniti', 'sahinkaya', 'kizilirmakdeltasi']],
  ] },
  56: { dosya: ['56'], ana: 'Ulu Cami', kisa: 'Ulu Cami', yer: [
    ['botanvadisi', 'Botan Vadisi', 'gunduz', "2019'da milli park oldu, Tillo ve Eruh'a da uzanır.", ['h', 5, -5]],
    ['tillo', 'Tillo', 'safak', "21 Mart ve 23 Eylül'de ilk ışık sandukaya düşer.", ['kemer', 4, 4]],
    ['veyselkarani', 'Veysel Karani Türbesi', 'gece', "Her yıl 16 ve 17 Mayıs'ta anma günleri var.", ['pul', 2, -6], 'Veysel Karani'],
  ], sayfa: [
    ['Botan ve çevresi', 'botanvadisi', ['56', 'botanvadisi', 'tillo', 'veyselkarani']],
  ] },
  57: { dosya: ['57'], ana: 'Sinop Kalesi', kisa: 'Sinop Kalesi', yer: [
    ['sinopcezaevi', 'Sinop Cezaevi', 'sis', "İç kalede 1887'de açıldı, 1997'de kapandı.", ['h', 6, -5]],
    ['hamsilos', 'Hamsilos Koyu', 'gunduz', 'Ormanın denizle buluştuğu koy, eni yaklaşık 250 metre.', ['o', 1, 4]],
    ['inceburun', 'İnceburun Feneri', 'aksam', "1863'te yapıldı, 12 metrelik kule Anadolu'nun en kuzeyinde.", ['yonca', 0, -3], 'İnceburun'],
  ], sayfa: [
    ['Sinop', 'inceburun', ['57', 'sinopcezaevi', 'hamsilos', 'inceburun']],
  ] },
  58: { dosya: ['58'], ana: 'Divriği Ulu Camii', kisa: 'Divriği', yer: [
    ['gokmedrese', 'Gök Medrese', 'gunduz', "1271'de Sâhib Ata yaptırdı, minareleri firuze çinili.", ['kemer', 5, -4]],
    ['sivaskongre', 'Sivas Kongre Binası', 'aksam', "Sivas Kongresi 4-12 Eylül 1919'da burada toplandı.", ['r', 0, 5], 'Kongre Binası'],
    ['gokpinar', 'Gökpınar Gölü', 'kis', 'Tabandan kaynayan suyla beslenir, kışın donmaz.', ['c', 2, -6], 'Gökpınar'],
  ], sayfa: [
    ['Sivas ve çevresi', 'gokmedrese', ['58', 'gokmedrese', 'sivaskongre', 'gokpinar']],
  ] },
  59: { dosya: ['59'], ana: 'Rakoczi Müzesi', kisa: 'Rakoczi', yer: [
    ['ucmakdere', 'Uçmakdere', 'gunduz', '250 ve 600 metrelik pistlerden yamaç paraşütü yapılıyor.', ['pul', 5, -4]],
    ['namikkemalevi', 'Namık Kemal Evi', 'aksam', "1992'de yeniden yapıldı, 1993'te müze olarak açıldı.", ['r', 4, 5]],
  ], sayfa: [
    ['Tekirdağ', 'ucmakdere', ['59', 'ucmakdere', 'namikkemalevi']],
  ] },
  60: { dosya: ['60'], ana: 'Ballıca Mağarası', kisa: 'Ballıca', yer: [
    ['tokattashan', 'Tokat Taşhan', 'aksam', '1626-1632 arasında iki katlı han olarak yapıldı.', ['h', 4, -5], 'Taşhan'],
    ['hidirlik', 'Hıdırlık Köprüsü', 'safak', '1250 tarihli Selçuklu köprüsü, 151 metre uzunluğunda.', ['o', 2, 5], 'Hıdırlık'],
  ], sayfa: [
    ['Tokat ve çevresi', 'hidirlik', ['60', 'tokattashan', 'hidirlik']],
  ] },
  61: { dosya: ['61'], ana: 'Sümela Manastırı', kisa: 'Sümela', yer: [
    ['uzungol', 'Uzungöl', 'gunduz', "Heyelan, Haldizen Deresi'nin önünü kapatınca oluştu.", ['yonca', 1, -5]],
    ['ataturkkoskutrabzon', 'Atatürk Köşkü', 'safak', "Atatürk 1937'deki son gelişinde burada iki gece kaldı.", ['o', 3, 4]],
    ['ayasofyatrabzon', 'Trabzon Ayasofyası', 'aksam', '1238 ile 1263 arasında kilise olarak yapıldı.', ['r', 0, -4], 'Ayasofya'],
    ['boztepetrabzon', 'Boztepe', 'gece', 'Trabzon Limanı ve Karadeniz kıyısı tepeden görünür.', ['h', 2, 6]],
  ], sayfa: [
    ['Trabzon', 'ayasofyatrabzon', ['61', 'uzungol', 'ataturkkoskutrabzon', 'ayasofyatrabzon', 'boztepetrabzon']],
  ] },
  62: { dosya: ['62'], ana: 'Pertek Kalesi', kisa: 'Pertek Kalesi', yer: [
    ['munzurgozeleri', 'Munzur Gözeleri', 'gunduz', 'Su, dağın eteğinden 40 göz halinde çıkar.', ['o', 5, -5]],
    ['pulumurvadisi', 'Pülümür Vadisi', 'sis', 'Ağlayan Kayalar ve Zağge Şelalesi bu vadide.', ['h', 4, 5]],
    ['dervishucreleri', 'Derviş Hücreleri', 'aksam', 'Tahar Çayı kıyısındaki kayalara 20 kadar oda oyulmuş.', ['kemer', 6, -4]],
  ], sayfa: [
    ['Munzur ve çevresi', 'munzurgozeleri', ['62', 'munzurgozeleri', 'pulumurvadisi', 'dervishucreleri']],
  ] },
  63: { dosya: ['63'], ana: 'Göbeklitepe', kisa: 'Göbeklitepe', yer: [
    ['balikligol', 'Balıklıgöl', 'gunduz', "Kenarındaki Rızvaniye Camii 1736'da yapıldı.", ['c', 5, -6]],
    ['harran', 'Harran', 'aksam', 'Konik kubbeler 30-40 sıra tuğlayla örülür.', ['kemer', 4, 5]],
    ['halfeti', 'Halfeti', 'safak', "Eski ilçenin bir bölümü Birecik Barajı'nın altında.", ['o', 2, -4]],
    ['urfakalesi', 'Urfa Kalesi', 'gece', 'İki sütun 240-242 yıllarında dikildi.', ['r', 6, 6]],
  ], sayfa: [
    ['Şanlıurfa', 'harran', ['63', 'balikligol', 'harran', 'halfeti', 'urfakalesi']],
  ] },
  64: { dosya: ['64'], ana: 'Ulubey Kanyonu', kisa: 'Ulubey Kanyonu', yer: [
    ['clandiras', 'Clandıras Köprüsü', 'sis', 'Tek kemerli köprü derenin 17 metre üstünden geçer.', ['c', 1, 5], 'Clandıras'],
    ['blaundus', 'Blaundus Antik Kenti', 'aksam', 'Üç yanı derin vadi, tek girişi kuzeydeki kapı.', ['kemer', 0, -5], 'Blaundus'],
  ], sayfa: [
    ['Uşak', 'blaundus', ['64', 'clandiras', 'blaundus']],
  ] },
  65: { dosya: ['65'], ana: 'Akdamar Adası', kisa: 'Akdamar', yer: [
    ['vankalesi', 'Van Kalesi', 'aksam', 'Üstünde durduğu kaya 1.345 metre uzunluğunda.', ['pul', 4, -5]],
    ['hosapkalesi', 'Hoşap Kalesi', 'safak', 'Taç kapısında karşılıklı iki aslan kabartması var.', ['kemer', 3, 5]],
    ['muradiyeselalesi', 'Muradiye Şelalesi', 'gunduz', 'Bendimahi Çayı üzerinde, önünde bir asma köprü var.', ['o', 5, -4], 'Muradiye'],
    ['balikbendi', 'Erciş Balık Bendi', 'aksam', 'İnci kefali yumurtlamak için akıntıya karşı yüzer.', ['c', 2, 6], 'Balık Bendi'],
  ], sayfa: [
    ['Van Gölü çevresi', 'vankalesi', ['65', 'vankalesi', 'hosapkalesi', 'muradiyeselalesi', 'balikbendi']],
  ] },
  66: { dosya: ['66'], ana: 'Saat Kulesi', kisa: 'Saat Kulesi', yer: [
    ['sarikayahamami', 'Sarıkaya Roma Hamamı', 'gece', '2. yüzyıldan kalma, suyu yaklaşık 45 derece.', ['r', 5, -4], 'Sarıkaya Hamamı'],
    ['capanoglucamii', 'Çapanoğlu Büyük Camii', 'gunduz', "1779'da yapıldı, kubbesinin çapı yaklaşık 15 metre.", ['kemer', 3, 3], 'Çapanoğlu Camii'],
  ], sayfa: [
    ['Yozgat', 'sarikayahamami', ['66', 'sarikayahamami', 'capanoglucamii']],
  ] },
  67: { dosya: ['67', '67b'], ana: 'Maden Müzesi', kisa: 'Maden Müzesi', yer: [
    ['gokgolmagarasi', 'Gökgöl Mağarası', 'gece', '3.350 metrelik mağaranın 875 metresi geziliyor.', ['h', 6, -5], 'Gökgöl'],
    ['harmankayaselaleleri', 'Harmankaya Şelaleleri', 'sis', 'Art arda üç şelale, diplerinde küçük göletler.', ['kemer', 1, 4], 'Harmankaya'],
    ['zonguldakfeneri', 'Zonguldak Feneri', 'aksam', "1908'de yapıldı, ışığı denizden 53 metre yüksekte.", ['c', 0, -4], 'Fener'],
    ['kapuzplaji', 'Kapuz Plajı', 'gunduz', 'Kent merkezindeki koyda 180 metrelik kumsal.', ['yildiz', 4, 5]],
    ['filyoskalesi', 'Filyos Kalesi', 'safak', 'Tieion antik kentinde duran bir Orta Çağ kalesi.', ['o', 5, 4]],
    ['cehennemagzi', 'Cehennemağzı Mağaraları', 'aksam', 'Üç mağaranın ilkinde sütunlar ve mozaik döşeme var.', ['h', 0, -3], 'Cehennemağzı'],
    ['gazialemdargemisi', 'Gazi Alemdar Gemisi', 'kis', "1898 yapımı geminin kopyası, 2008'den beri müze.", ['r', 2, 3], 'Gazi Alemdar'],
  ], sayfa: [
    ['Merkez ve çevresi', 'harmankayaselaleleri', ['67', 'gokgolmagarasi', 'harmankayaselaleleri', 'zonguldakfeneri', 'kapuzplaji']],
    ['Filyos ve Ereğli', 'filyoskalesi', ['filyoskalesi', 'cehennemagzi', 'gazialemdargemisi']],
  ] },
  68: { dosya: ['68'], ana: 'Ihlara Vadisi', kisa: 'Ihlara Vadisi', yer: [
    ['selime', 'Selime Katedrali', 'gunduz', 'Kayaya oyulan bazilika üç nefli ve iki katlı.', ['pul', 4, 5], 'Selime'],
    ['sultanhani', 'Sultanhanı', 'aksam', "1229'da yapıldı, taç kapısı yaklaşık 13 metre.", ['kemer', 6, -4]],
  ], sayfa: [
    ['Aksaray', 'sultanhani', ['68', 'selime', 'sultanhani']],
  ] },
  69: { dosya: ['69'], ana: 'Bayburt Kalesi', kisa: 'Bayburt Kalesi', yer: [
    ['aydintepe', 'Aydıntepe Yeraltı Şehri', 'gece', 'Galerileri yüzeyin 2-2,5 metre altında kayaya oyulmuş.', ['kemer', 4, -4], 'Aydıntepe'],
    ['baksimuzesi', 'Baksı Müzesi', 'gunduz', "2010'da açıldı, 2014'te Avrupa Konseyi Müze Ödülü aldı.", ['o', 2, 5]],
  ], sayfa: [
    ['Bayburt', 'baksimuzesi', ['69', 'aydintepe', 'baksimuzesi']],
  ] },
  70: { dosya: ['70'], ana: 'Karaman Kalesi', kisa: 'Karaman Kalesi', yer: [
    ['taskale', 'Taşkale Tahıl Ambarları', 'gunduz', "Kayaya oyulu 350'den çok ambar, ardıç kapılı.", ['r', 4, -5], 'Taşkale'],
    ['binbirkilise', 'Binbir Kilise', 'aksam', "Karadağ'ın kuzey eteğinde 50 kadar kilise kalıntısı.", ['c', 6, 6]],
  ], sayfa: [
    ['Karaman', 'taskale', ['70', 'taskale', 'binbirkilise']],
  ] },
  71: { dosya: ['71'], ana: 'Çeşnigir Köprüsü', kisa: 'Çeşnigir Köprüsü', yer: [
    ['hasandede', 'Hasandede Külliyesi', 'aksam', "1605'te yapıldı, iki türbesi sekizgen ve kubbeli.", ['yildiz', 6, -5], 'Hasandede'],
    ['buklukale', 'Büklükale', 'gunduz', 'Kızılırmak kıyısındaki dev taş duvar 7 metreyi aşar.', ['h', 4, 6]],
  ], sayfa: [
    ['Kırıkkale', 'buklukale', ['71', 'hasandede', 'buklukale']],
  ] },
  72: { dosya: ['72'], ana: 'Hasankeyf', kisa: 'Hasankeyf', yer: [
    ['zeynelbey', 'Zeynel Bey Türbesi', 'safak', "1.100 tonluk yapı 2017'de yeni yerine taşındı.", ['kemer', 5, -4], 'Zeynel Bey'],
    ['morkiryakus', 'Mor Kiryakus Manastırı', 'gunduz', "5. yüzyıldan kalma yapı 2025'te ziyarete açıldı.", ['h', 4, 5], 'Mor Kiryakus'],
  ], sayfa: [
    ['Batman', 'zeynelbey', ['72', 'zeynelbey', 'morkiryakus']],
  ] },
  73: { dosya: ['73'], ana: 'Kırmızı Medrese', kisa: 'Kırmızı Medrese', yer: [
    ['memuzin', 'Mem u Zin Türbesi', 'gece', 'Dokuz basamakla inilen odada üç mezar var.', ['kemer', 0, -5], 'Mem u Zin'],
    ['cizreulucami', 'Cizre Ulu Cami', 'gunduz', "Ejder tokmaklı kapısı bugün İstanbul'da, müzede.", ['yildiz', 2, 5]],
    ['cizrekalesi', 'Cizre Kalesi', 'aksam', 'Dicle kıyısında, dış kale ve iç kaleden oluşur.', ['r', 4, -4]],
  ], sayfa: [
    ['Cizre', 'cizreulucami', ['73', 'memuzin', 'cizreulucami', 'cizrekalesi']],
  ] },
  74: { dosya: ['74'], ana: 'Amasra', kisa: 'Amasra', yer: [
    ['bartinevleri', 'Bartın Evleri', 'safak', 'Irmak denizden 14 kilometre içeri kadar teknelere açık.', ['o', 0, -4]],
    ['guzelcehisar', 'Güzelcehisar', 'gunduz', 'Lav yavaşça soğurken oluşan beşgen bazalt sütunlar.', ['h', 2, 5]],
  ], sayfa: [
    ['Bartın', 'guzelcehisar', ['74', 'bartinevleri', 'guzelcehisar']],
  ] },
  75: { dosya: ['75'], ana: 'Çıldır Gölü', kisa: 'Çıldır Gölü', yer: [
    ['seytankalesi', 'Şeytan Kalesi', 'sis', "Karaçay Vadisi'ndeki sarp kayanın üstünde duruyor.", ['yildiz', 6, -5]],
    ['ardahankalesi', 'Ardahan Kalesi', 'gunduz', 'Kura Nehri kıyısında, surları 745 metre uzunluğunda.', ['o', 1, 5]],
  ], sayfa: [
    ['Ardahan ve Çıldır', 'seytankalesi', ['75', 'seytankalesi', 'ardahankalesi']],
  ] },
  76: { dosya: ['76'], ana: 'Ağrı Dağı', kisa: 'Ağrı Dağı', yer: [
    ['gokkusagitepeleri', 'Gökkuşağı Tepeleri', 'gunduz', 'Kahverengi, yeşil, kızıl, gri ve sarı toprak katmanları.', ['h', 4, -5], 'Gökkuşağı'],
    ['harmandoven', 'Harmandöven Kervansarayı', 'gece', '13. yüzyıl hanı, taç kapısında yıldız bezemeler var.', ['kemer', 6, 5], 'Harmandöven'],
  ], sayfa: [
    ['Iğdır', 'gokkusagitepeleri', ['76', 'gokkusagitepeleri', 'harmandoven']],
  ] },
  77: { dosya: ['77'], ana: 'Termal', kisa: 'Termal', yer: [
    ['yuruyenkosk', 'Yürüyen Köşk', 'safak', "Çınarın dalı kesilmesin diye 1930'da 5 metre kaydırıldı.", ['r', 2, 5]],
    ['karacaarboretumu', 'Karaca Arboretumu', 'gunduz', "1980'de kuruldu, 13,5 hektarda 7.000'den fazla bitki var.", ['yonca', 1, -5], 'Karaca'],
  ], sayfa: [
    ['Yalova', 'yuruyenkosk', ['77', 'yuruyenkosk', 'karacaarboretumu']],
  ] },
  78: { dosya: ['78'], ana: 'Safranbolu', kisa: 'Safranbolu', yer: [
    ['yemenicilerarastasi', 'Yemeniciler Arastası', 'gunduz', 'Yemeni ayakkabısı yapılan 48 ahşap dükkândan oluşurdu.', ['kemer', 0, 5], 'Arasta'],
    ['incekayasukemeri', 'İncekaya Su Kemeri', 'safak', '116 metre uzunluğunda, altı kemerli.', ['o', 2, -5], 'İncekaya'],
    ['mencilismagarasi', 'Bulak Mencilis Mağarası', 'gece', 'Yaklaşık 6 kilometre uzunluğunda, ilk 400 metresi geziliyor.', ['pul', 4, 4], 'Mencilis'],
  ], sayfa: [
    ['Karabük', 'yemenicilerarastasi', ['78', 'yemenicilerarastasi', 'incekayasukemeri', 'mencilismagarasi']],
  ] },
  79: { dosya: ['79'], ana: 'Ravanda Kalesi', kisa: 'Ravanda Kalesi', yer: [
    ['tekkecamii', 'Tekke Camii', 'aksam', "Canbolat ailesinin camisi 1553'te yapıldı.", ['yildiz', 0, -6]],
    ['kilisevleri', 'Kilis Evleri', 'gunduz', 'Pencerelerin çoğu havuş denen avluya açılır.', ['r', 1, 5]],
  ], sayfa: [
    ['Kilis', 'tekkecamii', ['79', 'tekkecamii', 'kilisevleri']],
  ] },
  80: { dosya: ['80'], ana: 'Karatepe-Aslantaş', kisa: 'Karatepe', yer: [
    ['kastabala', 'Kastabala', 'aksam', 'Sütunlu cadde, iki kilise, tiyatro ve hamam kalıntısı var.', ['yildiz', 0, -5]],
    ['toprakkale', 'Toprakkale', 'gunduz', 'Siyah taştan yapılan kalenin 12 burcu var.', ['r', 5, 5]],
  ], sayfa: [
    ['Osmaniye', 'kastabala', ['80', 'kastabala', 'toprakkale']],
  ] },
  81: { dosya: ['81'], ana: 'Samandere Şelalesi', kisa: 'Samandere', yer: [
    ['konuralp', 'Konuralp Tiyatrosu', 'aksam', 'Yerel adı Kırk Basamaklar, 100 metreye 74 metre.', ['kemer', 4, 5], 'Konuralp'],
    ['akcakocakalesi', 'Akçakoca Kalesi', 'gunduz', 'İki koyun arasındaki falezde, avlusunda sarnıç var.', ['pul', 2, -5]],
  ], sayfa: [
    ['Düzce', 'konuralp', ['81', 'konuralp', 'akcakocakalesi']],
  ] },
};
export const GEZI_YER = {}; // kimlik → yer
export const GEZI_IL = {}; // plaka → { ana, yerler: [kimlik], sayfa: [{ ad, fon, d }], dosya }
// Işığın ve bulutların yeri kimlikten çıkar: araya yer eklenince öbür resimler değişmez
const tohumu = (k) => [...k].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7) + 101;
for (const [p, i] of Object.entries(ILLER)) {
  for (const [k, ad, isik, cumle, damga, kisa = ad] of i.yer) GEZI_YER[k] = { gezi: k, il: +p, tohum: tohumu(k), ad, kisa, isik, cumle, damga };
  GEZI_IL[p] = { ana: i.ana, kisa: i.kisa || i.ana, dosya: i.dosya, sayfa: i.sayfa.map(([ad, fon, d]) => ({ ad, fon, d })), yerler: i.sayfa.flatMap((s) => s[2]).filter((k) => k !== p) };
}
