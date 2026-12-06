# Anlatım cilası: envanter ve teşhis

Kaynak: demo profili, koyu tema, 390 px (`tools/anlatim-cekim.mjs --envanter`). Önce: `on/1.15.0` (d5ffdca). Sonra: `claude/anlatim-cilasi-e6d14b`.
Çizim adı, kartın görselini çizen `hikayeCizim.js` işlevi (çekimde S()'i çağıran işlev). "Aynı mı": aynı çizim iskeleti (öğe ve sınıf dizisi) başka kaç konuda var.

## Teşhis: "hepsi aynı görünüyor" hissini ne yaratıyordu?

1. **Aynı birkaç genel çizim, ilgisiz anlamlarda.** Önce 295 kartta en sık çizimler: resim 42, mezura 23, liste 18, saat 17, halka 14, tik 14, sayiKart 12, grafik 11, telefon 10, kalp 10. Saat çizimi 15 konuda (ertesi sabah, 7–8 saat, oruç, tansiyon arası, 15 dk hazırlık…), kocaman tik 14 konuda (“Kaşıkla ölçerek koy”, “Çok doydum demek ayıp değil”, “Tek bir öneri”…), kalp 8 konuda (doktor, tansiyon, nabız, tahlil, bel/boy), sayı rozeti 7 konuda, halka 8 konuda.
2. **Görselsiz adımlara sayı dairesi.** Görevlerin “Nasıl?” adımlarının bir kısmında görsel yerine büyük bir “2” dairesi vardı; bilgi taşımıyordu.
3. **Tek kompozisyon.** Neredeyse her kart ortada tek nesne ve altında küçük gri bir yazı. Yatay akış, karşılaştırma, uygulama ekranı, gerçek porsiyon yoktu.
4. **Tek renk.** Hemen her şey mezura sarısı ve gri plaka; konu renkleri (protein moru, su mavisi, gece laciverti) kullanılmıyordu.
5. **Sayı yok ya da uydurma.** Halkaların bir kısmı keyfi oranla doluydu (0,6, 0,8); yağ oranı kartında sabit 32,6 / 32,3; bekçi kartında sabit 3.000 / 1.700 kcal.
6. **Kaba çizimler.** Tava gibi kaşık, mezar taşı gibi ekmek, kol yerine yumurta, gri çubuklu telefon.

## Ne yapıldı (özet)

- Önce/sonra: en kalabalık aynı çizim **14 konudan 3 konuya** indi (3B manken bölge hikâyeleri ve izin rehberlerinin Android ayar ekranı hariç; `tests/anlatim.test.mjs` 3 konuyu aşan tekrarı yakalar).
- 190 kartın çizimi değişti, 35 kartın metni sadeleşti ya da düzeltildi (toplam 295 kart; 3B manken resimleri korundu).
- Sonra en sık çizimler: resim 42, mezura 14, telefonEkran 11, porsiyonlar 6, haftaSimge 6, liste 6, giysiCizim 6, el 5, tartiMini 5, denklem 5.
- Her yeni çizim uygulamanın kendi verisini kullanır (plan, foods.js, tartı, su, uyku, tansiyon, nabız, tahlil, tamamlanan günler); veri yoksa “örnek” der ve nötr renkte kalır.

## Kart kart

| Konu | Kart | Önceki çizim | Konuyu anlatıyor mu (önce) | Başka konuyla aynı mı (önce) | Başlık (önce) | Metin | Sorun | Yeni çizim |
|---|---|---|---|---|---|---|---|---|
| kalori | 1 | alev | evet | hayır | Kalori, vücudunun yakıtı | kısaltıldı / düzeltildi | konuyu doğrudan göstermiyordu | etiket (yalnız bu konuda) |
| kalori | 2 | dengeSutun | evet | hayır | Giren < harcanan = kilo verirsin | net | konuyu doğrudan göstermiyordu | terazi (yalnız bu konuda) |
| kalori | 3 | halka | evet | evet, 8 konu | Senin günlük bütçen: 1.970 kcal | net | 8 konuda aynı çizim | korundu |
| kalori | 4 | liste | kısmen | hayır | Sen yaz, hesabı Kiloa yapar | net | liste satırları | kayitListesi (yalnız bu konuda) |
| porsiyon | 1 | el | evet | evet, 3 konu | Avuç içi: et, tavuk, balık | kısaltıldı / düzeltildi | — | korundu |
| porsiyon | 2 | el | evet | hayır | Yumruk: pilav, makarna, sebze | net | — | korundu |
| porsiyon | 3 | el | evet | hayır | Bir avuç: kuruyemiş, meyve | net | — | korundu |
| porsiyon | 4 | el | evet | hayır | Başparmak: yağ | net | — | korundu |
| disarida | 1 | ev | kısmen | evet, 2 konu | Dışarıda: ızgara, haşlama, fırın | kısaltıldı / düzeltildi | ev | menuKarti (yalnız bu konuda) |
| disarida | 2 | ekmek | kısmen | hayır | Ekmeği geri gönder | kısaltıldı / düzeltildi | kaba ekmek | ekmekSepeti (2 konuda) |
| disarida | 3 | liste | kısmen | evet, 8 konu | Porsiyonu bir tık büyük yaz | net | liste satırları; 8 konuda aynı çizim | ikiPorsiyon (yalnız bu konuda) |
| kotu-gun | 1 | sayiKart | kısmen | evet, 7 konu | Fazla bir gün = 65 g | kısaltıldı / düzeltildi | sayı rozeti; 7 konuda aynı çizim | haftaAcik (yalnız bu konuda) |
| kotu-gun | 2 | saat | kısmen | evet, 15 konu | Ertesi gün aç kalma | net | genel saat; 15 konuda aynı çizim | ertesiGun (yalnız bu konuda) |
| kotu-gun | 3 | hafta | kısmen | hayır | Önemli olan haftanın toplamı | net | gün kutuları | haftaCubuk (yalnız bu konuda) |
| misafir | 1 | kabarcik | hayır | hayır | Aç gitme | kısaltıldı / düzeltildi | anlamsız: renkli kabarcık | kapidanOnce (yalnız bu konuda) |
| misafir | 2 | tabak | evet | hayır | Önce salata ve et | net | — | korundu |
| misafir | 3 | tik | hayır | evet, 14 konu | “Çok doydum” demek ayıp değil | net | anlamsız: kocaman tik; 14 konuda aynı çizim | konusma (2 konuda) |
| trend | 1 | zigzag | evet | evet, 3 konu | Tartı her gün oynar | net | — | çizim iyileştirildi |
| trend | 2 | trend | kısmen | evet, 7 konu | Çizgi gürültüyü süzer | kısaltıldı / düzeltildi | şema trend; 7 konuda aynı çizim | tartiMini (4 konuda) |
| trend | 3 | tarti | evet | evet, 2 konu | Her sabah aynı koşulda tartıl | net | — | korundu |
| protein | 1 | kas | kısmen | evet, 5 konu | Kilo verirken kası koru | net | kaba kol; 5 konuda aynı çizim | kayipBilesimi (yalnız bu konuda) |
| protein | 2 | el | kısmen | evet, 3 konu | Her öğüne bir avuç içi | net | el | ogunProtein (yalnız bu konuda) |
| protein | 3 | halka | kısmen | evet, 8 konu | Hedefin: günde 153 g | kısaltıldı / düzeltildi | genel halka; 8 konuda aynı çizim | denklem (yalnız bu konuda) |
| sivi-kalori | 1 | cubuklar | evet | evet, 2 konu | İçilen kalori de kalori | kısaltıldı / düzeltildi | konuyu doğrudan göstermiyordu | icecekler (yalnız bu konuda) |
| sivi-kalori | 2 | bardaklar | kısmen | hayır | Su, sade çay, sade kahve | kısaltıldı / düzeltildi | bardak ızgarası | icecekSec (yalnız bu konuda) |
| yag | 1 | kasik | evet | evet, 4 konu | Bir kaşık yağ = 90 kcal | kısaltıldı / düzeltildi | 4 konuda aynı çizim | çizim iyileştirildi |
| yag | 2 | kasik | kısmen | hayır | Tencereye giren yağ gizlidir | net | tava gibi kaşık | tencere (yalnız bu konuda) |
| yag | 3 | tik | hayır | evet, 14 konu | Kaşıkla ölçerek koy | net | anlamsız: kocaman tik; 14 konuda aynı çizim | yagOlcu (yalnız bu konuda) |
| yuruyus | 1 | adim | evet | evet, 3 konu | En güçlü egzersiz: yürüyüş | net | — | çizim iyileştirildi |
| yuruyus | 2 | sayiKart | kısmen | evet, 7 konu | 30 dakikada yaktığın | net | sayı rozeti; 7 konuda aynı çizim | yuruyusKcal (yalnız bu konuda) |
| yuruyus | 3 | merdiven | kısmen | evet, 5 konu | Günde 2.000 adım artır | kısaltıldı / düzeltildi | genel merdiven; 5 konuda aynı çizim | adimArtisi (yalnız bu konuda) |
| uyku | 1 | uyku | kısmen | evet, 3 konu | Az uyku iştahı açar | kısaltıldı / düzeltildi | ay ve yıldız | hormonlar (yalnız bu konuda) |
| uyku | 2 | saat | kısmen | evet, 15 konu | 7–8 saat de diyetin parçası | net | genel saat; 15 konuda aynı çizim | geceYayi (3 konuda) |
| olcu | 1 | grafik | kısmen | evet, 4 konu | Tartı durunca mezura konuşur | net | şema eğri; 4 konuda aynı çizim | ikiCizgi (yalnız bu konuda) |
| olcu | 2 | resim | evet (3B manken) | — | İki haftada bir ölç | net | — | korundu |
| tabak | 1 | tabak | evet | hayır | Tabak kuralı | net | — | korundu |
| tabak | 2 | tik | hayır | evet, 14 konu | Saymadan da dengeli | net | anlamsız: kocaman tik; 14 konuda aynı çizim | tabakSimge (yalnız bu konuda) |
| ekmek | 1 | ekmek | evet | hayır | Bir dilim ekmek ~66 kcal | net | — | çizim iyileştirildi |
| ekmek | 2 | ekmek | kısmen | evet, 2 konu | Dilim sayısını önceden belirle | kısaltıldı / düzeltildi | kaba ekmek | porsiyonlar (2 konuda) |
| su-aclik | 1 | damla | kısmen | evet, 2 konu | Susuzluk açlık gibi hissettirir | kısaltıldı / düzeltildi | damla | suBekle (yalnız bu konuda) |
| su-aclik | 2 | bardaklar | kısmen | hayır | Yemekten önce iki bardak | kısaltıldı / düzeltildi | bardak ızgarası | bardakTabak (yalnız bu konuda) |
| hafta-sonu | 1 | hafta | kısmen | hayır | Hafta sonu dengesi | net | gün kutuları | haftaCubuk (yalnız bu konuda) |
| hafta-sonu | 2 | telefon | kısmen | evet, 4 konu | Hafta sonu da yaz | net | gri çubuklu telefon; 4 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| plato | 1 | grafik | evet | evet, 4 konu | Plato normaldir | net | 4 konuda aynı çizim | korundu |
| plato | 2 | halka | kısmen | evet, 5 konu | Kiloa hedefini kendisi ayarlar | kısaltıldı / düzeltildi | genel halka; 5 konuda aynı çizim | gunNoktalari (3 konuda) |
| tuz | 1 | tuzluk | evet | evet, 2 konu | Günde en fazla 1 çay kaşığı | kısaltıldı / düzeltildi | konuyu doğrudan göstermiyordu | tuzKasigi (yalnız bu konuda) |
| tuz | 2 | cubuklar | evet | evet, 2 konu | Gizli tuz kaynakları | net | konuyu doğrudan göstermiyordu | porsiyonlar (yalnız bu konuda) |
| lif | 1 | kabarcik | hayır | hayır | Lif: doygunluğun gizli kahramanı | kısaltıldı / düzeltildi | anlamsız: renkli kabarcık | lifTabagi (yalnız bu konuda) |
| lif | 2 | sayiKart | kısmen | hayır | Günde 30 g lif hedefle | kısaltıldı / düzeltildi | sayı rozeti | lifToplam (yalnız bu konuda) |
| aksam | 1 | saat | kısmen | evet, 15 konu | Akşam açlığına plan | net | genel saat; 15 konuda aynı çizim | aclikEgrisi (yalnız bu konuda) |
| aksam | 2 | kabarcik | hayır | hayır | Sabah ve öğlen proteini artır | net | anlamsız: renkli kabarcık | ogunProtein (yalnız bu konuda) |
| kucuk | 1 | merdiven | kısmen | evet, 5 konu | Küçük adımlar birikir | kısaltıldı / düzeltildi | genel merdiven; 5 konuda aynı çizim | birikim (yalnız bu konuda) |
| kucuk | 2 | hafta | kısmen | hayır | Mükemmel gün değil, tutarlı hafta | net | gün kutuları | haftaSimge (yalnız bu konuda) |
| doktor | 1 | kalp | kısmen | evet, 2 konu | Kontrollerini aksatma | net | genel kalp | aylarSeridi (yalnız bu konuda) |
| doktor | 2 | grafik | kısmen | evet, 6 konu | En büyük ödül: değerlerin | kısaltıldı / düzeltildi | şema eğri; 6 konuda aynı çizim | degerlerIyilesir (yalnız bu konuda) |
| sozluk-kcal | 1 | alev | evet | hayır | Kalori: yiyeceğin enerjisi | net | — | korundu |
| sozluk-kcal | 2 | liste | kısmen | evet, 6 konu | Gündelik örnekler | net | liste satırları; 6 konuda aynı çizim | porsiyonlar (yalnız bu konuda) |
| sozluk-kcal | 3 | halka | evet | evet, 8 konu | Bugün 1.072 kcal kaldı | net | 8 konuda aynı çizim | korundu |
| sozluk-protein | 1 | kas | evet | evet, 5 konu | Protein kasını korur | kısaltıldı / düzeltildi | 5 konuda aynı çizim | çizim iyileştirildi |
| sozluk-protein | 2 | liste | kısmen | evet, 6 konu | Nerelerde bulunur? | net | liste satırları; 6 konuda aynı çizim | porsiyonlar (yalnız bu konuda) |
| sozluk-karbonhidrat | 1 | liste | kısmen | evet, 6 konu | Hızlı enerji kaynağı | net | liste satırları; 6 konuda aynı çizim | porsiyonlar (yalnız bu konuda) |
| sozluk-karbonhidrat | 2 | ikiTabak | evet | hayır | Hepsi yenebilir, seçim senin | net | — | korundu |
| sozluk-yag | 1 | cubuklar | evet | hayır | Gramı en yoğun besin | net | — | çizim iyileştirildi |
| sozluk-yag | 2 | kasik | kısmen | evet, 4 konu | Bir kaşık bütçeyi hızla doldurur | kısaltıldı / düzeltildi | tava gibi kaşık; 4 konuda aynı çizim | butceCubugu (yalnız bu konuda) |
| sozluk-harcama | 1 | enerjiYigini | evet | evet, 2 konu | Vücudunun bir günde yaktığı | net | — | korundu |
| sozluk-harcama | 2 | halka | kısmen | evet, 5 konu | Senin harcaman: ~2.812 kcal | net | genel halka; 5 konuda aynı çizim | ikiAsama (yalnız bu konuda) |
| sozluk-trend | 1 | zigzag | evet | evet, 3 konu | Günlük tartı gürültülüdür | net | — | çizim iyileştirildi |
| sozluk-trend | 2 | trend | kısmen | evet, 7 konu | Trend gürültüyü süzer | net | şema trend; 7 konuda aynı çizim | tartiMini (4 konuda) |
| sozluk-bki | 1 | sayiKart | kısmen | evet, 3 konu | Kilonun boyuna göre ölçüsü | net | sayı rozeti | denklem (2 konuda) |
| sozluk-bki | 2 | bkiSkala | evet | hayır | Sınırlar: 25 ve 30 | net | — | korundu |
| sozluk-yolculuk | 1 | projeksiyon | evet | evet, 2 konu | Tahmini varış: 28 Tem 2027 | net | — | korundu |
| sozluk-yolculuk | 2 | liste | kısmen | evet, 8 konu | Ne kadar yediğine göre değişir | net | liste satırları; 8 konuda aynı çizim | tarihSeridi (yalnız bu konuda) |
| sozluk-yolculuk | 3 | zigzag | kısmen | evet, 3 konu | İlk haftalar su oynar | net | şema zikzak | ilkHaftalar (yalnız bu konuda) |
| sozluk-yolculuk | 4 | kalp | kısmen | evet, 8 konu | %5–10 bile çok değerli | kısaltıldı / düzeltildi | genel kalp; 8 konuda aynı çizim | yuzdeCetvel (yalnız bu konuda) |
| sozluk-denge | 1 | dengeSutun | evet | hayır | Alınan ile harcanan farkı | net | — | korundu |
| sozluk-denge | 2 | dengeSeridi | evet | hayır | Sol taraf açık, sağ taraf fazla | net | — | korundu |
| sozluk-seker | 1 | cay | evet | evet, 3 konu | Çaydan gelen şeker | net | — | korundu |
| sozluk-seker | 2 | sekerHafta | evet | hayır | DSÖ: günde 25 g’ın altı | net | — | korundu |
| sozluk-suhedef | 1 | sayiKart | kısmen | evet, 7 konu | Kilona göre hesaplanır | kısaltıldı / düzeltildi | sayı rozeti; 7 konuda aynı çizim | denklem (yalnız bu konuda) |
| sozluk-suhedef | 2 | sayiKart | kısmen | evet, 3 konu | Hareket ettiğin gün artar | net | sayı rozeti | ikiBardak (yalnız bu konuda) |
| sozluk-adimhedef | 1 | adimHedef | evet | hayır | Hedef ortalamandan biraz fazla | net | — | korundu |
| sozluk-adimhedef | 2 | hafta | kısmen | hayır | Üç gün kayıttan sonra sana göre | net | gün kutuları | haftaSimge (yalnız bu konuda) |
| sozluk-vucutyagi | 1 | mezura | kısmen | evet, 6 konu | ABD Donanması formülü | net | genel mezura; 6 konuda aynı çizim | siluetOlcu (yalnız bu konuda) |
| sozluk-vucutyagi | 2 | sutunlar | evet | hayır | Yağsız kütle korunuyorsa iyi | net | — | korundu |
| sozluk-foto | 1 | fotoPozlar | evet | hayır | Ayna tartıdan çok şey söyler | net | — | çizim iyileştirildi |
| sozluk-foto | 2 | fotoHizala | evet | hayır | Aynı poz, yalnız bu telefonda | net | — | çizim iyileştirildi |
| sozluk-kuvvet | 1 | kas | kısmen | evet, 5 konu | Kasını korumak için 7 hareket | net | kaba kol; 5 konuda aynı çizim | hareketler (yalnız bu konuda) |
| sozluk-kuvvet | 2 | hafta | kısmen | hayır | Haftada 3 gün, ~20 dakika | net | gün kutuları | haftaSimge (yalnız bu konuda) |
| sozluk-tibbi | 1 | kalkan | evet | hayır | Kiloa tıbbi bir cihaz değildir | net | — | korundu |
| sozluk-tibbi | 2 | kalp | kısmen | evet, 8 konu | Doktorunla birlikte planla | net | genel kalp; 8 konuda aynı çizim | doktor (yalnız bu konuda) |
| sozluk-belboy | 1 | mezura | kısmen | evet, 6 konu | Belin, boyunun yarısından ince olmalı | net | genel mezura; 6 konuda aynı çizim | siluetOlcu (yalnız bu konuda) |
| sozluk-belboy | 2 | kalp | kısmen | evet, 8 konu | Kalp ve şeker riskinin göstergesi | kısaltıldı / düzeltildi | genel kalp; 8 konuda aynı çizim | oranGosterge (yalnız bu konuda) |
| yogunluk | 1 | liste | evet | hayır | Nokta: 100 gramdaki kalori | net | — | korundu |
| yogunluk | 2 | liste | evet | hayır | Yeşilden bol, turuncudan ölçülü | net | — | korundu |
| gorev-tarti | 1 | saat | kısmen | evet, 15 konu | Önce tuvalet | kısaltıldı / düzeltildi | genel saat; 15 konuda aynı çizim | sabahSirasi (yalnız bu konuda) |
| gorev-tarti | 2 | numara | hayır | hayır | Aç karnına, aynı kıyafetle | net | anlamsız: sayı dairesi | kiyafetAc (yalnız bu konuda) |
| gorev-tarti | 3 | tarti | kısmen | evet, 2 konu | Aynı tartı, sert zemin | net | tartı | zeminKarsilastir (yalnız bu konuda) |
| gorev-tarti | 4 | trend | kısmen | evet, 7 konu | Sayıyı yaz | net | şema trend; 7 konuda aynı çizim | tartiGiris (yalnız bu konuda) |
| gorev-yaz | 1 | telefon | kısmen | evet, 6 konu | Her öğünü yaz | net | gri çubuklu telefon; 6 konuda aynı çizim | ogunListesi (yalnız bu konuda) |
| gorev-yaz | 2 | numara | hayır | evet, 4 konu | Yemekten hemen sonra | net | anlamsız: sayı dairesi; 4 konuda aynı çizim | tabakTelefon (yalnız bu konuda) |
| gorev-yaz | 3 | tik | hayır | evet, 14 konu | Bulamazsan en yakını seç | net | anlamsız: kocaman tik; 14 konuda aynı çizim | aramaKutusu (yalnız bu konuda) |
| gorev-tamam | 1 | telefon | kısmen | evet, 6 konu | Öğünler ekranına git | net | gri çubuklu telefon; 6 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| gorev-tamam | 2 | tik | hayır | evet, 14 konu | Dokun ve günü kapat | net | anlamsız: kocaman tik; 14 konuda aynı çizim | dugmeMock (yalnız bu konuda) |
| gorev-tamam | 3 | halka | kısmen | evet, 5 konu | Gerçek harcaman buradan çıkar | net | genel halka; 5 konuda aynı çizim | gunNoktalari (3 konuda) |
| gorev-hedef | 1 | halka | evet | evet, 8 konu | Halka senin bütçen | net | 8 konuda aynı çizim | korundu |
| gorev-hedef | 2 | numara | hayır | evet, 4 konu | Akşama kadar taşırma | net | anlamsız: sayı dairesi; 4 konuda aynı çizim | kalanCubuk (yalnız bu konuda) |
| gorev-hedef | 3 | tik | hayır | evet, 14 konu | Gün sonunda tamamla | net | anlamsız: kocaman tik; 14 konuda aynı çizim | gorevSatiri (2 konuda) |
| gorev-protein | 1 | el | evet | evet, 3 konu | Her öğüne avuç içi kadar | net | — | korundu |
| gorev-protein | 2 | cubuklar | evet | hayır | Ne kadar protein? | net | — | çizim iyileştirildi |
| gorev-protein | 3 | halka | kısmen | evet, 8 konu | Hedefin: 153 g | net | genel halka; 8 konuda aynı çizim | proteinMezura (yalnız bu konuda) |
| gorev-su | 1 | bardaklar | kısmen | hayır | Her öğünle bir bardak | kısaltıldı / düzeltildi | bardak ızgarası | suGunu (yalnız bu konuda) |
| gorev-su | 2 | damla | kısmen | evet, 2 konu | Yanında şişe taşı | net | damla | sise (yalnız bu konuda) |
| gorev-su | 3 | numara | hayır | evet, 2 konu | Hepsini birden içme | net | anlamsız: sayı dairesi | bardak (yalnız bu konuda) |
| gorev-olcu | 1 | mezura | evet | evet, 12 konu | Terzi mezurası ya da ip | net | 12 konuda aynı çizim | çizim iyileştirildi |
| gorev-olcu | 2 | resim | evet (3B manken) | — | Ayna karşısında, sabah | net | — | korundu |
| gorev-olcu | 3 | resim | evet (3B manken) | — | 4 bölge: boyun, bel, karın, kalça | net | — | korundu |
| gorev-ozet | 1 | hafta | kısmen | hayır | Kaç gün yazdın? | net | gün kutuları | haftaSimge (yalnız bu konuda) |
| gorev-ozet | 2 | trend | kısmen | evet, 7 konu | Ortalama ve yön | net | şema trend; 7 konuda aynı çizim | ozetIkili (yalnız bu konuda) |
| gorev-ozet | 3 | tik | hayır | evet, 14 konu | Tek bir öneri | net | anlamsız: kocaman tik; 14 konuda aynı çizim | hedefTahta (yalnız bu konuda) |
| gorev-antrenman | 1 | ev | kısmen | evet, 2 konu | Sandalye, duvar, basamak | net | ev | ekipman (yalnız bu konuda) |
| gorev-antrenman | 2 | saat | kısmen | evet, 15 konu | Ekran adım adım yönlendirir | net | genel saat; 15 konuda aynı çizim | kronometre (3 konuda) |
| gorev-antrenman | 3 | numara | hayır | hayır | Ağrı varsa kolay alternatif | net | anlamsız: sayı dairesi | ikiHareket (yalnız bu konuda) |
| gorev-antrenman | 4 | kas | evet | evet, 5 konu | Amaç: kası korumak | net | 5 konuda aynı çizim | çizim iyileştirildi |
| gorev-adim | 1 | adim | kısmen | evet, 3 konu | Telefonundaki adımına bak | net | kaba ayakkabı | telefonEkran (yalnız bu konuda) |
| gorev-adim | 2 | numara | hayır | evet, 4 konu | Health Connect bağlıysa otomatik | net | anlamsız: sayı dairesi; 4 konuda aynı çizim | saatTelefon (yalnız bu konuda) |
| gorev-adim | 3 | merdiven | evet | evet, 5 konu | Hava uygun değilse evde | net | 5 konuda aynı çizim | çizim iyileştirildi |
| gorev-yuruyus | 1 | adim | kısmen | evet, 3 konu | Konuşabileceğin hızda | net | kaba ayakkabı | konusma (2 konuda) |
| gorev-yuruyus | 2 | saat | kısmen | evet, 15 konu | Bölebilirsin | net | genel saat; 15 konuda aynı çizim | parcaliSure (yalnız bu konuda) |
| gorev-yuruyus | 3 | numara | hayır | evet, 2 konu | Hareket ekle’den yaz | net | anlamsız: sayı dairesi | hareketEkle (yalnız bu konuda) |
| gorev-gizli | 1 | kasik | evet | evet, 4 konu | Salata yağını yaz | net | 4 konuda aynı çizim | çizim iyileştirildi |
| gorev-gizli | 2 | cay | evet | evet, 3 konu | Çaydaki şekeri yaz | kısaltıldı / düzeltildi | — | korundu |
| gorev-gizli | 3 | ekmek | evet | hayır | Ekmeği yaz | net | — | çizim iyileştirildi |
| gorev-sivi | 1 | cubuklar | evet | hayır | Şekerli içecek yok | net | konuyu doğrudan göstermiyordu | icecekSec (yalnız bu konuda) |
| gorev-sivi | 2 | bardaklar | kısmen | hayır | Yerine ne? | net | bardak ızgarası | icecekSec (yalnız bu konuda) |
| gorev-sivi | 3 | tik | hayır | evet, 14 konu | Gün sonunda işaretlenir | net | anlamsız: kocaman tik; 14 konuda aynı çizim | gorevSatiri (2 konuda) |
| gorev-cayseker | 1 | cay | evet | evet, 3 konu | Her bardağı işaretle | net | — | korundu |
| gorev-cayseker | 2 | cay | evet | hayır | Ortalamanın yarısı | net | — | korundu |
| gorev-cayseker | 3 | sayiKart | kısmen | evet, 7 konu | Ayda ~1 kg | kısaltıldı / düzeltildi | sayı rozeti; 7 konuda aynı çizim | denklem (yalnız bu konuda) |
| gorev-ekmek | 1 | ekmek | evet | evet, 2 konu | Baştan karar ver | net | — | çizim iyileştirildi |
| gorev-ekmek | 2 | numara | hayır | evet, 4 konu | Sepeti masada bırakma | net | anlamsız: sayı dairesi; 4 konuda aynı çizim | ekmekSepeti (2 konuda) |
| gorev-ekmek | 3 | ekmek | kısmen | hayır | Tam buğday ya da çavdar | kısaltıldı / düzeltildi | kaba ekmek | porsiyonlar (2 konuda) |
| gorev-plan | 1 | telefon | kısmen | evet, 6 konu | Öğleden akşamı seç | net | gri çubuklu telefon; 6 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| gorev-plan | 2 | saat | kısmen | evet, 15 konu | Acıkınca rastgele yeme | net | genel saat; 15 konuda aynı çizim | planZaman (yalnız bu konuda) |
| gorev-kural | 1 | saat | evet | hayır | Kendine tek bir kural koy | net | — | çizim iyileştirildi |
| gorev-kural | 2 | liste | kısmen | evet, 8 konu | Başka örnekler | net | liste satırları; 8 konuda aynı çizim | notlar (yalnız bu konuda) |
| gorev-kural | 3 | tik | hayır | evet, 14 konu | Kendi kuralın daha uzun yaşar | net | anlamsız: kocaman tik; 14 konuda aynı çizim | surdurme (yalnız bu konuda) |
| gorev-checkup | 1 | kalp | kısmen | evet, 8 konu | Aile hekiminden iste | net | genel kalp; 8 konuda aynı çizim | tahlilKagidi (yalnız bu konuda) |
| gorev-checkup | 2 | telefon | kısmen | evet, 6 konu | Sonuçları yaz | net | gri çubuklu telefon; 6 konuda aynı çizim | telefonEkran (2 konuda) |
| gorev-checkup | 3 | grafik | kısmen | evet, 6 konu | Üç ay sonra tekrarla | net | şema eğri; 6 konuda aynı çizim | aylarSeridi (yalnız bu konuda) |
| gorev-hazirlik | 1 | numara | hayır | hayır | Baklagili haşla | net | anlamsız: sayı dairesi | kavanozlar (yalnız bu konuda) |
| gorev-hazirlik | 2 | kabarcik | hayır | hayır | Tavuğu marine et, yumurta haşla | net | anlamsız: renkli kabarcık | hazirlikKaplari (yalnız bu konuda) |
| gorev-hazirlik | 3 | saat | kısmen | evet, 15 konu | Hafta içi 15 dakika | net | genel saat; 15 konuda aynı çizim | kronometre (3 konuda) |
| olcum-genel | 1 | resim | evet (3B manken) | — | Sabah, aç karnına | net | — | korundu |
| olcum-genel | 2 | resim | evet (3B manken) | — | Esnemeyen mezura, bastırmadan | net | — | korundu |
| olcum-genel | 3 | resim | evet (3B manken) | — | Yere paralel | net | — | korundu |
| olcum-genel | 4 | resim | evet (3B manken) | — | İki kez ölç, ortalamasını yaz | net | — | korundu |
| olcu-boyun | 1 | — | evet | evet, 5 konu | Boyun: doğru yer | net | 5 konuda aynı çizim | korundu |
| olcu-boyun | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-boyun | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-boyun | 4 | kalp | evet | evet, 8 konu | Neden önemli? | net | 8 konuda aynı çizim | korundu |
| olcu-omuz | 1 | resim | evet (3B manken) | — | Omuz: doğru yer | net | — | korundu |
| olcu-omuz | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-omuz | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-omuz | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-gogus | 1 | resim | evet (3B manken) | — | Göğüs: doğru yer | net | — | korundu |
| olcu-gogus | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-gogus | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-gogus | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-kol | 1 | resim | evet (3B manken) | — | Pazu: doğru yer | net | — | korundu |
| olcu-kol | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-kol | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-kol | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-onkol | 1 | resim | evet (3B manken) | — | Ön kol: doğru yer | net | — | korundu |
| olcu-onkol | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-onkol | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-onkol | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-bilek | 1 | resim | evet (3B manken) | — | Bilek: doğru yer | net | — | korundu |
| olcu-bilek | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-bilek | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-bilek | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-bel | 1 | — | evet | evet, 5 konu | Bel: doğru yer | net | 5 konuda aynı çizim | korundu |
| olcu-bel | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-bel | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-bel | 4 | resim | evet (3B manken) | — | Nefesini tutma | net | — | korundu |
| olcu-bel | 5 | kalp | evet | evet, 8 konu | Neden önemli? | net | 8 konuda aynı çizim | korundu |
| olcu-karin | 1 | — | evet | evet, 5 konu | Karın (göbek hizası): doğru yer | net | 5 konuda aynı çizim | korundu |
| olcu-karin | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-karin | 3 | resim | evet (3B manken) | — | Son adım | net | — | korundu |
| olcu-karin | 4 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-karin | 5 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-kalca | 1 | — | evet | evet, 5 konu | Kalça: doğru yer | net | 5 konuda aynı çizim | korundu |
| olcu-kalca | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-kalca | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-kalca | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-uyluk | 1 | resim | evet (3B manken) | — | Uyluk: doğru yer | net | — | korundu |
| olcu-uyluk | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-uyluk | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-uyluk | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-baldir | 1 | resim | evet (3B manken) | — | Baldır: doğru yer | net | — | korundu |
| olcu-baldir | 2 | resim | evet (3B manken) | — | Duruş ve mezura | net | — | korundu |
| olcu-baldir | 3 | resim | evet (3B manken) | — | Sık yapılan hata | net | — | korundu |
| olcu-baldir | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| olcu-pantolonBel | 1 | resim | evet (3B manken) | — | Duruş | net | — | korundu |
| olcu-pantolonBel | 2 | — | evet | evet, 5 konu | Mezura yolu | net | 5 konuda aynı çizim | korundu |
| olcu-pantolonBel | 3 | resim | evet (3B manken) | — | Oku | net | — | korundu |
| olcu-pantolonBel | 4 | resim | evet (3B manken) | — | Doğal belden ölçme | net | — | korundu |
| olcu-pantolonBel | 5 | resim | evet (3B manken) | — | Neye yarar? | net | — | korundu |
| olcu-icBacak | 1 | mezura | evet | evet, 6 konu | İç bacak boyu: doğru yer | net | 6 konuda aynı çizim | korundu |
| olcu-icBacak | 2 | mezura | evet | evet, 6 konu | Duruş ve mezura | net | 6 konuda aynı çizim | korundu |
| olcu-icBacak | 3 | mezura | evet | evet, 6 konu | Sık yapılan hata | net | 6 konuda aynı çizim | korundu |
| olcu-icBacak | 4 | mezura | evet | evet, 12 konu | Neden önemli? | net | 12 konuda aynı çizim | korundu |
| kurulum-hesap | 1 | enerjiYigini | evet | hayır | Dinlenme harcaman: 2.131 kcal | net | — | korundu |
| kurulum-hesap | 2 | enerjiYigini | evet | evet, 2 konu | Günlük harcaman: 2.812 kcal | net | — | korundu |
| kurulum-hesap | 3 | halka | kısmen | evet, 8 konu | Hedefin: 1.970 kcal | net | genel halka; 8 konuda aynı çizim | denklem (2 konuda) |
| kurulum-hesap | 4 | trend | kısmen | evet, 7 konu | Sonra harcamanı tartından öğreniyoruz | net | şema trend; 7 konuda aynı çizim | ikiAsama (yalnız bu konuda) |
| harcama-nasil | 1 | liste | kısmen | evet, 8 konu | Son 28 gününden ölçüldü | net | liste satırları; 8 konuda aynı çizim | gunNoktalari (3 konuda) |
| harcama-nasil | 2 | cubuklar | evet | evet, 2 konu | Formülden 118 kcal düşük | net | — | korundu |
| harcama-nasil | 3 | tik | hayır | evet, 14 konu | Öğrenmeyi hızlandırmak için | net | anlamsız: kocaman tik; 14 konuda aynı çizim | guvenOlcegi (2 konuda) |
| plan-ozet | 1 | sayiKart | kısmen | evet, 7 konu | Senin sayıların: 1.970 kcal | net | sayı rozeti; 7 konuda aynı çizim | rakamlar (yalnız bu konuda) |
| plan-ozet | 2 | hafta | kısmen | hayır | İlk hafta sadece yaz | net | gün kutuları | haftaSimge (yalnız bu konuda) |
| plan-ozet | 3 | projeksiyon | evet | evet, 2 konu | Seni ne bekliyor: Temmuz 2027 | net | — | korundu |
| rehber-saat | 1 | zincir | evet | hayır | Saatin verisi 3 adımda gelir | net | — | çizim iyileştirildi |
| rehber-saat | 2 | telefon | kısmen | evet, 4 konu | Health Sync’i yükle | net | gri çubuklu telefon; 4 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| rehber-saat | 3 | ayarlar | evet | hayır | Kaynak Huawei, hedef Health Connect | net | konuyu doğrudan göstermiyordu | kaynakHedef (yalnız bu konuda) |
| rehber-saat | 4 | ayarlar | evet | hayır | Kiloa’ya izin ver | net | — | çizim iyileştirildi |
| rehber-bildirim | 1 | telefon | kısmen | evet, 4 konu | Unutma, Kiloa hatırlatır | net | gri çubuklu telefon; 4 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| rehber-bildirim | 2 | ayarlar | evet | evet, 4 konu | Bildirim iznini aç | net | 4 konuda aynı çizim | çizim iyileştirildi |
| rehber-kamera | 1 | telefon | kısmen | evet, 4 konu | Barkod için kamera gerekir | net | gri çubuklu telefon; 4 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| rehber-kamera | 2 | ayarlar | evet | evet, 4 konu | Kamera iznini aç | net | 4 konuda aynı çizim | çizim iyileştirildi |
| rehber-mikrofon | 1 | liste | kısmen | evet, 6 konu | Söyle, Kiloa yazsın | net | liste satırları; 6 konuda aynı çizim | sesListe (yalnız bu konuda) |
| rehber-mikrofon | 2 | ayarlar | evet | evet, 4 konu | Mikrofon izni gerekir | net | 4 konuda aynı çizim | çizim iyileştirildi |
| rehber-pil | 1 | saat | kısmen | evet, 15 konu | Pil tasarrufu bildirimi bekletir | net | genel saat; 15 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| rehber-pil | 2 | ayarlar | evet | evet, 4 konu | Kiloa için kısıtlamayı kaldır | net | 4 konuda aynı çizim | çizim iyileştirildi |
| kontrol | 1 | grafik | kısmen | evet, 6 konu | Bu hafta trend −0,9 kg | net | şema eğri; 6 konuda aynı çizim | tartiMini (yalnız bu konuda) |
| kontrol | 2 | tik | hayır | evet, 14 konu | En iyi günün: Perşembe | net | anlamsız: kocaman tik; 14 konuda aynı çizim | gunKarti (yalnız bu konuda) |
| kontrol | 3 | sayiKart | kısmen | evet, 7 konu | Protein ortalaman 136 g | net | sayı rozeti; 7 konuda aynı çizim | proteinMezura (yalnız bu konuda) |
| kontrol | 4 | sayiKart | kısmen | evet, 7 konu | Gelecek hafta hedefin 1.970 | net | sayı rozeti; 7 konuda aynı çizim | hedefDegisim (yalnız bu konuda) |
| hosgeldin | 1 | merdiven | kısmen | evet, 5 konu | Kiloa’ya hoş geldin | net | genel merdiven; 5 konuda aynı çizim | kocGorev (yalnız bu konuda) |
| hosgeldin | 2 | halka | kısmen | evet, 8 konu | Günlük yakıt bütçen | net | genel halka; 8 konuda aynı çizim | sayiKart (yalnız bu konuda) |
| hosgeldin | 3 | telefon | kısmen | evet, 6 konu | Yaz, gerisini Kiloa hesaplar | net | gri çubuklu telefon; 6 konuda aynı çizim | telefonEkran (yalnız bu konuda) |
| hosgeldin | 4 | trend | kısmen | evet, 7 konu | Tartı ve mezura birlikte | net | şema trend; 7 konuda aynı çizim | tartiMezura (yalnız bu konuda) |
| hosgeldin | 5 | kalkan | evet | hayır | Verilerin yalnızca telefonunda | net | — | korundu |
| erken-iyi | 1 | grafik | kısmen | evet, 6 konu | İlk ayın çok iyi geçti | net | şema eğri; 6 konuda aynı çizim | tartiMini (4 konuda) |
| erken-iyi | 2 | tik | hayır | evet, 14 konu | Aynı alışkanlıklarla devam | net | anlamsız: kocaman tik; 14 konuda aynı çizim | aliskanliklar (yalnız bu konuda) |
| erken-dusuk | 1 | grafik | kısmen | evet, 4 konu | İlk ay beklenenden yavaş | net | şema eğri; 4 konuda aynı çizim | beklenenGercek (yalnız bu konuda) |
| erken-dusuk | 2 | kasik | kısmen | evet, 4 konu | Bu hafta: kayıt doğruluğu haftası | net | tava gibi kaşık; 4 konuda aynı çizim | mutfakTartisi (yalnız bu konuda) |
| erken-dusuk | 3 | liste | kısmen | evet, 6 konu | Sonra hesap kendini düzeltir | net | liste satırları; 6 konuda aynı çizim | kontrolListesi (3 konuda) |
| uyku-kalori | 1 | uyku | kısmen | evet, 3 konu | Az uyku iştahı artırır | kısaltıldı / düzeltildi | ay ve yıldız | uykuCubuklari (yalnız bu konuda) |
| uyku-kalori | 2 | sayiKart | kısmen | evet, 7 konu | Uykuyu uzatanlar daha az yedi | net | sayı rozeti; 7 konuda aynı çizim | okKaro (yalnız bu konuda) |
| uyku-kalori | 3 | saat | kısmen | evet, 15 konu | Yatış saatini sabitle | net | genel saat; 15 konuda aynı çizim | geceYayi (3 konuda) |
| neden-mola | 1 | hafta | kısmen | hayır | Mola, planın bir parçası | net | gün kutuları | donemSeridi (yalnız bu konuda) |
| neden-mola | 2 | halka | evet | evet, 5 konu | Hedef: harcaman kadar | net | 5 konuda aynı çizim | korundu |
| neden-mola | 3 | tik | hayır | evet, 14 konu | Tamamen isteğe bağlı | net | anlamsız: kocaman tik; 14 konuda aynı çizim | anahtarDugme (yalnız bu konuda) |
| zaman-kisitli | 1 | saat | kısmen | evet, 15 konu | Aralıklı oruç zayıflatır mı? | net | genel saat; 15 konuda aynı çizim | orucPenceresi (yalnız bu konuda) |
| zaman-kisitli | 2 | halka | kısmen | hayır | Belirleyici olan toplam kalori | net | genel halka | ayniToplam (yalnız bu konuda) |
| zaman-kisitli | 3 | tik | hayır | evet, 14 konu | Bir tercih, kural değil | net | anlamsız: kocaman tik; 14 konuda aynı çizim | esitlik (yalnız bu konuda) |
| neden-plato | 1 | grafik | kısmen | evet, 4 konu | Kilo verdikçe harcaman düşer | net | şema eğri; 4 konuda aynı çizim | kiloHarcama (yalnız bu konuda) |
| neden-plato | 2 | liste | kısmen | evet, 8 konu | Küçük kaymalar birikir | net | liste satırları; 8 konuda aynı çizim | kontrolListesi (3 konuda) |
| neden-plato | 3 | halka | kısmen | evet, 5 konu | Kiloa harcamanı yeniden hesaplar | net | genel halka; 5 konuda aynı çizim | guvenOlcegi (2 konuda) |
| neden-yagsiz | 1 | kas | evet | evet, 5 konu | Kas da gidebilir | net | 5 konuda aynı çizim | çizim iyileştirildi |
| neden-yagsiz | 2 | halka | kısmen | evet, 8 konu | Protein ve kuvvet kası korur | net | genel halka; 8 konuda aynı çizim | haftaSimge (yalnız bu konuda) |
| neden-yagsiz | 3 | mezura | kısmen | evet, 12 konu | Ölçüm hatası da olabilir | net | genel mezura; 12 konuda aynı çizim | mezuraHata (yalnız bu konuda) |
| neden-bekci | 1 | cubuklar | evet | evet, 2 konu | Hesap formülden çok uzak çıktı | net | konuyu doğrudan göstermiyordu | bantDisi (yalnız bu konuda) |
| neden-bekci | 2 | liste | kısmen | evet, 8 konu | En sık kaçanlar | net | liste satırları; 8 konuda aynı çizim | kontrolListesi (3 konuda) |
| neden-bekci | 3 | kalkan | evet | hayır | Hedefin değişmedi | net | — | korundu |
| yag-orani | 1 | liste | evet | evet, 8 konu | Yağ oranı iki yöntemle | net | 8 konuda aynı çizim | korundu |
| yag-orani | 2 | cubuklar | evet | hayır | Ayrışırlarsa RFM | net | — | korundu |
| yag-orani | 3 | sutunlar | evet | hayır | Neden önemli? | net | — | korundu |
| neden-sicrama | 1 | grafik | evet | hayır | Bir günde 1 kg yağ alınmaz | net | — | korundu |
| neden-sicrama | 2 | tuzluk | evet | evet, 2 konu | Tuz ve karbonhidrat su tutar | net | konuyu doğrudan göstermiyordu | suTutma (yalnız bu konuda) |
| neden-sicrama | 3 | trend | kısmen | evet, 7 konu | Trende bak, güne değil | net | şema trend; 7 konuda aynı çizim | trend (şema; yalnız bu konuda, kişinin tartı grafiği trend, sozluk-trend ve erken-iyi kartlarında) |
| saglik-nabiz | 1 | saat | kısmen | evet, 15 konu | Sabah, yataktan kalkmadan | net | genel saat; 15 konuda aynı çizim | yatakUyanis (yalnız bu konuda) |
| saglik-nabiz | 2 | kalp | kısmen | evet, 2 konu | 30 saniye say, 2 ile çarp | net | genel kalp | bilekNabiz (yalnız bu konuda) |
| saglik-nabiz | 3 | grafik | kısmen | evet, 6 konu | Düşmesi iyiye işaret | net | şema eğri; 6 konuda aynı çizim | degerCizgisi (yalnız bu konuda) |
| saglik-tansiyon | 1 | saat | kısmen | evet, 15 konu | Sabah, kahvaltıdan önce | net | genel saat; 15 konuda aynı çizim | oturDinlen (yalnız bu konuda) |
| saglik-tansiyon | 2 | kalp | kısmen | evet, 8 konu | Kol kalp hizasında | net | genel kalp; 8 konuda aynı çizim | kolBandi (yalnız bu konuda) |
| saglik-tansiyon | 3 | saat | kısmen | evet, 15 konu | İki kez ölç, ortalamayı yaz | net | genel saat; 15 konuda aynı çizim | ikiOlcum (yalnız bu konuda) |
| saglik-uyku | 1 | saat | kısmen | evet, 15 konu | Yatış ve kalkış saatini yaz | net | genel saat; 15 konuda aynı çizim | geceYayi (3 konuda) |
| saglik-uyku | 2 | uyku | kısmen | evet, 3 konu | Saatin varsa kendiliğinden gelir | net | ay ve yıldız | akilliSaat (yalnız bu konuda) |
| saglik-uyku | 3 | sayiKart | kısmen | evet, 3 konu | Kısa uyku iştahı artırabilir | net | sayı rozeti | uykuCubuklari (yalnız bu konuda) |
| saglik-tahlil | 1 | kalp | kısmen | evet, 8 konu | Aile hekiminden iste | net | genel kalp; 8 konuda aynı çizim | tahlilKagidi (yalnız bu konuda) |
| saglik-tahlil | 2 | grafik | kısmen | evet, 6 konu | Başlangıçta ve 3 ayda bir | net | şema eğri; 6 konuda aynı çizim | aylarSeridi (yalnız bu konuda) |
| saglik-tahlil | 3 | telefon | kısmen | evet, 6 konu | Sonuçları yaz | net | gri çubuklu telefon; 6 konuda aynı çizim | telefonEkran (2 konuda) |
| saglik-form | 1 | saat | kısmen | evet, 15 konu | Ayda bir, 5 dakika | net | genel saat; 15 konuda aynı çizim | kronometre (3 konuda) |
| saglik-form | 2 | merdiven | kısmen | evet, 5 konu | Otur-kalk ve merdiven | net | genel merdiven; 5 konuda aynı çizim | ikiHareket (yalnız bu konuda) |
| saglik-form | 3 | adim | kısmen | hayır | Yürüyüş, pantolon ve kemer | net | kaba ayakkabı | kemer (yalnız bu konuda) |
| beden-kaynak | 1 | liste | evet | evet, 6 konu | Orta güven | net | 6 konuda aynı çizim | korundu |
| beden-kaynak | 2 | liste | evet | evet, 8 konu | Tablonun kaynağı | net | 8 konuda aynı çizim | korundu |
| beden-kaynak | 3 | liste | evet | evet, 8 konu | Tablo yanlışsa | net | 8 konuda aynı çizim | korundu |
| beden-giysi-omuzGenisligi | 1 | mezura | kısmen | evet, 6 konu | Nereden nereye | net | genel mezura; 6 konuda aynı çizim | giysiCizim (2 konuda) |
| beden-giysi-omuzGenisligi | 2 | mezura | kısmen | evet, 6 konu | Tek başınaysan | net | genel mezura; 6 konuda aynı çizim | giysiCizim (2 konuda) |
| beden-giysi-kolBoyu | 1 | mezura | kısmen | evet, 6 konu | Nereden nereye | kısaltıldı / düzeltildi | genel mezura; 6 konuda aynı çizim | giysiCizim (2 konuda) |
| beden-giysi-kolBoyu | 2 | mezura | kısmen | evet, 6 konu | Kolun duruşu | kısaltıldı / düzeltildi | genel mezura; 6 konuda aynı çizim | giysiCizim (2 konuda) |
| beden-giysi-disBacak | 1 | mezura | kısmen | evet, 6 konu | Nereden nereye | net | genel mezura; 6 konuda aynı çizim | giysiCizim (yalnız bu konuda) |
| beden-giysi-disBacak | 2 | mezura | kısmen | evet, 6 konu | Kolun duruşu | net | genel mezura; 6 konuda aynı çizim | giysiCizim (yalnız bu konuda) |
