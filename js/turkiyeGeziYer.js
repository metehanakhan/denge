// Türkiye turu: illerin içindeki gezi yerleri (yalnız veri; çizimler js/turkiyeGezi<plaka>*.js, yükleyici js/turkiyeGezi.js).
// Yer: [kimlik, ad, ışık, cümle, damga (çerçeve, mürekkep, eğim), damgadaki kısa ad]. Cümle yalnız kaynağı görülmüş bilgidir ('' = yok).
// Kaynaklar docs/LISANSLAR.md "Türkiye turu, gezi yerleri" bölümünde. Sayfa: pasaportta o ilin bir sayfası; '34' gibi yalın plaka ilin ana damgasıdır.
const ILLER = {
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
  20: { dosya: ['20'], ana: 'Pamukkale', kisa: 'Pamukkale', yer: [
    ['hierapolistiyatro', 'Hierapolis', 'aksam', 'Tiyatrosu yaklaşık 15.000 kişilikti, sahnesi üç katlıydı.', ['kemer', 4, -5]],
    ['laodikeia', 'Laodikeia', 'gunduz', 'Sütunlu Suriye Caddesi 900 metre uzunluktaydı.', ['r', 2, 4]],
    ['kaklikmagarasi', 'Kaklık Mağarası', 'sis', 'Basamak travertenleri için Mağara Pamukkale denir.', ['o', 5, -3]],
  ], sayfa: [
    ['Denizli', 'hierapolistiyatro', ['20', 'hierapolistiyatro', 'laodikeia', 'kaklikmagarasi']],
  ] },
  34: { dosya: ['34', '34b', '34c', '34d', '34e', '34f'], ana: 'Galata Kulesi', kisa: 'Galata Kulesi', yer: [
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
    ['Tarihî Yarımada', 'sultanahmet', ['ayasofya', 'sultanahmet', 'topkapi', 'yerebatan']],
    ['Çarşılar ve Eminönü', 'suleymaniye', ['suleymaniye', 'kapalicarsi', 'misircarsisi', 'galatakoprusu']],
    ['Beyoğlu', 'istiklal', ['34', 'istiklal', 'taksim']],
    ['Haliç ve surlar', 'surlar', ['pierreloti', 'balat', 'kariye', 'surlar']],
    ['Boğaz', 'ortakoy', ['dolmabahce', 'ortakoy', 'rumelihisari', 'emirgan', 'japonbahcesi']],
    ['Anadolu yakası', 'kizkulesi', ['kizkulesi', 'beylerbeyi', 'camlica', 'haydarpasa']],
    ['Adalar ve Karadeniz', 'sile', ['buyukada', 'sile', 'agva']],
  ] },
  35: { dosya: ['35', '35b'], ana: 'Saat Kulesi', kisa: 'Saat Kulesi', yer: [
    ['efes', 'Efes', 'gunduz', "Kütüphanenin cephesi 1970-1978'de yeniden dikildi.", ['kemer', 2, -4]],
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
  50: { dosya: ['50', '50b'], ana: 'Kapadokya', kisa: 'Kapadokya', yer: [
    ['goremeacikhava', 'Göreme Açık Hava Müzesi', 'gunduz', "Kayaya oyulmuş kiliseler 1967'de ziyarete açıldı.", ['kemer', 0, -5], 'Göreme'],
    ['uchisarkalesi', 'Uçhisar Kalesi', 'gece', 'Yaklaşık 60 metrelik kayanın içi oda ve tünel dolu.', ['c', 2, 6], 'Uçhisar'],
    ['guvercinlikvadisi', 'Güvercinlik Vadisi', 'gunduz', "Uçhisar'dan Göreme'ye 4 kilometre uzanır.", ['o', 5, -4], 'Güvercinlik'],
    ['ortahisarkalesi', 'Ortahisar Kalesi', 'kis', 'Yöre halkı bu kaya kaleye Sivrikaya der.', ['h', 6, 5], 'Ortahisar'],
    ['pasabaglari', 'Paşabağları', 'aksam', 'Üç başlı bacanın içinde Aziz Simeon şapeli var.', ['yonca', 4, -6]],
    ['avanoskopru', 'Avanos', 'gunduz', "1973'te yapılan asma köprüsü 180 metre uzunlukta.", ['r', 0, 4]],
    ['derinkuyuyeralti', 'Derinkuyu Yeraltı Şehri', 'aksam', 'Derinliği yaklaşık 85 metre, onda biri geziliyor.', ['pul', 1, -3], 'Derinkuyu'],
    ['hacibektasveli', 'Hacı Bektaş Veli Külliyesi', 'safak', "Üç avlulu dergâh, 1964'te müze olarak açıldı.", ['yildiz', 3, 5], 'Hacıbektaş'],
  ], sayfa: [
    ['Göreme ve kaleler', 'uchisarkalesi', ['50', 'goremeacikhava', 'uchisarkalesi', 'guvercinlikvadisi', 'ortahisarkalesi']],
    ['Avanos ve ötesi', 'pasabaglari', ['pasabaglari', 'avanoskopru', 'derinkuyuyeralti', 'hacibektasveli']],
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
