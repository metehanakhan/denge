# Mezurasız "Bedenimi bul" — Zara incelemesi ve Kiloa planı (7 Aralık, A)

Kullanıcı isteği (7 Aralık): "zaranın web sitesine gir bedenini bul kısmı var onu incele, oradaki sistemi bize entegre et; kişi bilgilerini girsin, biz bedenini söyleyelim: pantolon da üst de ceket de."

## Zara'nın akışı (zara.com/tr, ürün sayfası → EKLE → beden listesinin altında "Beden rehberi / Bedenim")
İnceleme uydurma değerlerle yapıldı (erkek 180 cm / 85 kg, kadın 165 cm / 63 kg); bilgiler işin sonunda Zara'da "Bilgileri sil" ile silindi.

1. **Bölüm ve yaş:** Favori bölüm (Kadın / Erkek), doğum yılı (isteğe bağlı). Altta tek satır gizlilik notu.
2. **Boy ve kilo:** iki açılır liste (cm/in, kg/lbs).
3. **Kalıp tercihi:** "Kıyafetlerinizi nasıl tercih edersiniz?" 5 duraklı kaydırıcı: Dar · · Normal · · Bol.
4. **Vücut şekli (cinsiyete göre değişir, hepsi isteğe bağlı):**
   - Erkek: **Karın** Düz / Orta / Şişkin (yandan siluet çizimi); **Göğüs** Dar / Orta / Geniş (önden gövde çizimi). Seçilen kısım çizimde mavi yayla işaretlenir.
   - Kadın: **Kalça çevresi** ve **Bel çevresi** (cm, açılır liste), **sütyen bedeni** ("Daha doğru bir öneri için ekleyin"), "Ölçü nasıl alınır" bağlantısı.
5. **Sonuç:** ürün görseli + "BEDEN EU 44 (US 34)", "Bedeni ekle", "Düzenle", "Bilgileri sil". Stokta yoksa "bu beden mevcut değil".
6. **Kalıcılık:** Profil bir kez girilir. Sonra **her ürünün beden listesinde** "BEDENİM L" satırı ve önerilen bedenin yanında "Önerilen" yazısı çıkar. Aynı profil (180/85, normal) pantolonda EU 44, montta L verdi. Kadın ürününde de aynı profil kullanılıyor; bölüm düzenlemede değiştirilemiyor, değiştirmek için bilgileri silmek gerekiyor.

**Özü:** mezura istemiyor. Boy, kilo, yaş ve iki şekil sorusundan vücut ölçüsünü kendisi tahmin edip ürünün tablosuna uyguluyor. Dört ekran, ~20 saniye.

## Bizde durum
- Beden motoru (`js/beden.js`, `bedenEslestir.js`) **cm ölçü** istiyor (göğüs, bel, kalça, pantolon beli, iç bacak, boyun); ölçüsü olmayan kullanıcıya "ölçünü gir" diyor.
- Boy, kilo, yaş ve cinsiyet **profilde zaten var**; kullanıcıya yeniden sormaya gerek yok.
- Eksik olan: boy, kilo, yaş ve cinsiyetten vücut çevrelerini tahmin eden, kaynaklı bir model.

## Plan (Kiloa'ya uyarlanmış; Zara'nın kopyası değil)
1. **Tahmin modeli (`js/bedenTahmin.js`, saf işlev, testli):** cinsiyete göre doğrusal regresyon: göğüs, bel, kalça, boyun, iç bacak ≈ a + b·kilo + c·boy + d·yaş. Şekil seçimi tahmini artığın ±1 standart sapmasıyla kaydırır: karın düz/orta/şişkin → bel; göğüs dar/orta/geniş → göğüs; kadında kalça dar/orta/geniş.
   - **Kaynak önerisi:** ANSUR II (ABD Ordusu 2012 antropometri araştırması; 4.082 erkek, 1.986 kadın; kamu malı). Katsayılar `tools/` altında bir betikle bir kez hesaplanır, `calc.js` sonundaki kaynak listesine eklenir; ham veri depoya girmez.
   - Güven: tahmin her zaman "yaklaşık" rozetli. Gerçek mezura ölçüsü varsa o kullanılır; tahmin yalnız eksik ölçüyü doldurur.
2. **Akış (Beden asistanı içinde, 3 kısa ekran; boy/kilo/yaş profilden gelir, sorulmaz):**
   1. Kalıp: Dar · Normal · Bol (mevcut `KALIPLAR` ile aynı üç durak).
   2. Şekil: erkek karın + göğüs, kadın bel + kalça (çizimli üç seçenek, "Bilmiyorum" = orta).
   3. Sonuç: tek ekranda **Üst · Gömlek · Pantolon · Jean · Ceket (dış giyim) · Takım** için seçili markada beden; markalar arası liste mevcut marka kartlarıyla.
3. **Kalıcılık:** seçimler profile yazılır (`beden.sekil`, küçük JSON); "Bu ürüne bak" ve marka kartları ölçü yoksa tahmini kullanır, kartta "Boy ve kilondan tahmin, mezurayla kesinleşir" notu.
4. **Kilo değişince:** tahmin profildeki son tartıdan hesaplanır; beden takvimi (Z6-F5) bunu kendiliğinden günceller.
5. **Tasarım onayı:** üç ekranın iki temada görüntüsü `docs/tasarim/onay/beden-bul/` altına, KOORDINATOR_NOTLARI'na "ONAY BEKLİYOR". Onaysız yayın yok.

## Açık soru (kullanıcıya)
- ANSUR II verisi indirilsin mi? (Penn State Open Design Lab, iki CSV, toplam ~8 MB; yalnız katsayı hesabı için, depoya girmez.)
