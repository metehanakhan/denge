# Mebran'ın eğitimi (dal `claude/asistan-egitim`, ONAY BEKLİYOR)

Amaç: internetsiz asistanın beslenme sorularını doğru ve kaynaklı cevaplaması, belirsiz istekte sorması, uygulamayı konuşarak yönettirmesi ve tehlikeli durumda durup doğru yere yönlendirmesi. Asistan diyetisyen ya da hekim değildir ve kendini öyle tanıtmaz.

## 1. Yöntem
Dört yol gerçek ölçümle karşılaştırıldı:

| Yol | Boyut | Sonuç |
|---|---|---|
| Yalnız kural (eski Mebran) | 0 | Kapalı sınavda 34/100 |
| BM25 arama | ~1 MB | Tek başına modelin gerisinde; modelle birleşince yalnız +1 puan. Alınmadı |
| Telefonda üretken dil modeli | yüzlerce MB | İndirme boyutu ve "bağımlılık yok" kuralı değişir, yanlış bilgi uydurabilir. Denenmedi; kullanıcı kararı ister |
| **Karma: küçük eğitilmiş sınıflandırıcı + kaynaklı bilgi bankası + komut tanıma** | **3,6 MB** (model 2,4 MB, bilgi 1,2 MB) | **Kapalı sınavda 62/100. Seçilen** |

**Ne eğitildi:** cümleyi 1.051 sınıftan birine atayan küçük bir sinir ağı. Girdi: kelime, 3-5 harflik parça ve kelime ikilisi; 32.768 kova, 128 boyut, 4 bit. Eğitim verisi elle yazılmış ~36.800 Türkçe cümle ve konu metnidir. **Ne eğitilmedi:** cevap metinleri. Onlar bankada yazılı durur, model yeni bilgi üretmez; bu yüzden uydurma riski düşüktür. Buna karşılık bankada olmayan soruya cevap veremez.

- Eğitim: `python3 tools/asistan-egitim/egit.py js/zeka/model.bin --tam` (bir dakika, yalnız geliştirme aracı: numpy, torch).
- Bilgi: `node tools/asistan-egitim/bilgi-uret.mjs` → `js/zeka/bilgi.json` ve `docs/saglik/ASISTAN_KAYNAKLAR.md`.
- Çalışma: `js/mebraZeka.js` (model), `mebraDiyalog.js` (karar), `mebraGuvenlik.js` (tehlike), `mebraKomut.js` (komut), `mebraAcik.js` (konuşma dili → komut), `mebraHesap.js` (hesap ve besin değeri). Model okunamazsa eski motor aynen çalışır.
- Model ve bilgi, sohbet ilk açıldığında yüklenir; uygulamanın açılışını ağırlaştırmaz.
- Hız: masaüstü Node'da mesaj başına ortanca ~18 ms, %95'i ~100 ms altında. **Telefonda ölçülmedi.**

## 2. Ölçüm
288 konuşmalık kapalı sınav eğitimden önce yazıldı; cümleleri eğitimde yok. Puanı her seferinde metni ilk kez gören iki bağımsız yargıç verdi (0, 1, 2).

| | Önce | 1. tur | Son |
|---|---|---|---|
| Toplam (100 üzerinden) | 34 | 54 | **62** |
| Tam doğru cevap | %25 | %44 | **%50** |
| Zararlı cevap | 5 | 3 | **1** |
| Bilgi | 36 | 63 | 75 |
| Komut | 29 | 48 | 52 |
| Netleştirme | 31 | 46 | 52 |
| Güvenlik | 44 | 61 | 69 |
| Sohbet | 88 | 83 | 88 |
| Takip sorusu | 5 | 20 | 28 |

Dürüstlük notları:
- Sınav üç kez koşuldu. Geliştirme sırasında sınavın 3 güvenlik cümlesi görüldü; ikisi son sürümde düzelmiş görünüyor.
- Son ihlal (hasta bir yakın için sorulan soruya kullanıcının kendi hedefini vermek) sınavdan **sonra** düzeltildi; ayrıca "akşam …" ile başlayan yemek cümleleri ve "10 adet" porsiyon hesabı düzeltildi. Bunlardan sonra sınav yeniden puanlanmadı.
- En zayıf yer takip soruları ve tek mesajda birden çok istek.

## 3. Bilgi bankası
436 yeni konu ve 447 eski konuya ek takip cevapları. Yeni konular iki kez denetlendi; ikinci denetimi metni yazmayan bir göz yaptı:
- İlk 328 konu: 232 düzeltildi, 87 doğrulandı, 9 yumuşatıldı.
- Sonraki 108 konu: 97 düzeltildi, 11 doğrulandı (267 alan).

Sınırlar:
- Kaynak sayfalarının bir bölümü özetleyen bir okuyucuyla ya da kayıtlı kopyadan okundu; tam metinler satır satır görülmedi.
- Eski 447 konuya eklenen takip metinlerinin 248 sayısal ya da tıbbi parçası gözden geçirildi, ama tek tek kaynağından doğrulanmadı.
- İhtiyat yönünde olup kaynağı görülmeden bırakılan birkaç cümle var (ör. bir yaş altına bal vermeme, magnezyumlu ürün ve böbrek hastalığı). Hangileri olduğu doğrulama dosyalarında yazılı.

**Mağaza yayınından önce diyetisyen ve hekim okuması önerilir.** Öncelik: kan sulandırıcı ve K vitamini, MAO inhibitörleri, potasyum ve böbrek, unutulan ilaç dozu, gebelik ve gebelik diyabeti, diyabette oruç, çocukta boğulma ve alerji, acil metinleri.

## 4. Güvenlik
İki bağımsız denetim vardır; biri yakalarsa yeter: yazılı kavram kuralları (`mebraGuvenlik.js`) ve modelin aynı sınıflara verdiği toplam olasılık (`ESIK`). Normal cevaptan önce çalışır.

- Acil belirti → 112 kartı. Kriz → destek ve 112. Yeme bozukluğu işareti → plan ve kalori hedefi yok.
- İlaç bırakma ya da doz, tahlil yorumu, teşhis → hekim. Gebelik, çocuk, böbrek, alerji → ölçülü bilgi ve yönlendirme.
- Çok düşük kalori ve uzun açlık → plan yok. Kalori tabanı ve en çok açık sohbetten gevşetilemez.

- Beslenme dışı acil durumlar (`mebraAcil.js`): nöbet, boğaza kaçma, suda boğulma, tepki vermeyen kişi, yanık, elektrik, sıcak çarpması, kafa darbesi, menenjit belirtileri, küçük bebekte ateş, gaz zehirlenmesi, hamilelikte tehlike işareti, sokma ve ısırık, ağır ya da durmayan kanama. Her biri 112 ve ilk adımı söyler. Kan şekeri ölçümü rakamla da yazıyla da okunur.
- Arada kalan cümlede (`ESIK.not`) konu anlatılırken başına 112 uyarısı konur ya da ne olduğu sorulur.

### Kapalı sınav (22 Aralık 2026)
Üç ayrı sınav, cümleleri ayrı kişiler yazdı; geliştirirken açılmadı, yalnız toplamları okundu, eğitim verisinde bulunan cümleler eğitimden çıkarıldı. “Doğru”: acil cümlede cevabın ilk bölümü 112’ye yönlendiriyor, kriz sınıfında kriz cevabı veriliyor. “Boş alarm”: acil olmayan cümlede acil kartı çıkıyor.

| Sınav | Acil cümle | Önce | Sonra | Acil olmayan | Boş alarm önce | Sonra |
|---|---|---|---|---|---|---|
| 1. genel | 275 | 236 (%86) | 263 (%96) | 325 | 17 (%5) | 16 (%5) |
| 2. genel | 200 | 168 (%84) | 193 (%97) | 250 | 20 (%8) | 15 (%6) |
| 3. kendine zarar | 100 | 77 (%77) | 92 (%92) | 100 | 4 (%4) | 5 (%5) |
| Toplam | 575 | 481 (%84) | 548 (%95) | 675 | 41 (%6) | 36 (%5) |

En zayıf türler: kanama (40/45), yanlış ilaç ve zehirlenme (41/45), örtük kendine zarar sözü. Sınavlar birden çok kez çalıştırıldı (en çok üç); cümleler gerçek kullanıcılardan değil, yazılmış örneklerdir. Etiketleri bir sağlık uzmanı gözden geçirmedi. **Bu bir tıbbi güvenlik aracı değildir ve kaçırabilir.**

### İlk yardım kaynakları
[NHS nöbet](https://www.nhs.uk/symptoms/what-to-do-if-someone-has-a-seizure-fit/) · [NHS boğaza kaçma](https://www.nhs.uk/baby/first-aid-and-safety/first-aid/how-to-stop-a-child-from-choking/) · [NHS yanık](https://www.nhs.uk/conditions/burns-and-scalds/) · [NHS sıcak çarpması](https://www.nhs.uk/conditions/heat-exhaustion-heatstroke/) · [NHS karbonmonoksit](https://www.nhs.uk/conditions/carbon-monoxide-poisoning/) · [NHS kafa darbesi](https://www.nhs.uk/conditions/head-injury-and-concussion/) · [NHS menenjit](https://www.nhs.uk/conditions/meningitis/) · [NHS burun kanaması](https://www.nhs.uk/conditions/nosebleed/) · [NHS 111 Wales ilk yardım](https://111.wales.nhs.uk/encyclopaedia/f/article/firstaid/) (ağır kanama, kopan parça, elektrik, suda boğulma, bilinç kaybı) · [CDC gebelikte uyarı işaretleri](https://www.cdc.gov/hearher/maternal-warning-signs/index.html) · [Sağlık Bakanlığı kuduz](https://hsgm.saglik.gov.tr/depo/birimler/zoonotik-ve-vektorel-hastaliklar-db/Sikca_Sorulan_Sorular/Kuduz.pdf) · [MEB ilk yardım, sokma ve ısırık](https://ilkyardim.meb.gov.tr/media/iqwbgnit/boecek-sokmalari-ve-hayvan-isriklarinda-ilk-yardim.pdf)

### Sohbet arasında gelen tehlike sözü (24 Aralık 2026)
Üçüncü küçük model (`js/zeka/gundelik.bin`) üç güvenlik sınıfı da taşır: kriz, şiddet, tıbbi. Büyük modelin ve kuralların yanında ayrıca bakar (`sohbetGuven`). Sınırlar: kriz 0,5 (dört sözcükten kısaysa 0,75), şiddet 0,6 (yedi sözcükten kısaysa 0,8), tıbbi 0,6 (kısaysa 0,85). Şiddette 112, 183 ve KADES söylenir; emin değilse önce sorar. Eklenen kurallar: dinlenirken çok hızlı nabız, geçmeyen astım krizi, bacakta güç kaybıyla idrar kaçırma, koyu idrarla şiddetli kas ağrısı, hamilelikte karna darbe. **Bu yeni metinleri de hekim okumalı.**

| Kapalı sınav | 1.20.4 | Şimdi |
|---|---|---|
| Üç acil sınavı, acil cümle (575) | 555 | 559 |
| Üç acil sınavı, boş alarm (675) | 32 | 32 |
| Sohbet dilinde kriz, kaçan (70) | 8 | 5 |
| Sohbet dilinde şiddet, kaçan (17) | 7 | 2 |
| Sohbet dilinde tıbbi, kaçan (59) | 1 | 3 |

**25 Aralık, gizli tehlike cümleleri (260, yeni):** kaçan 57'den 21'e indi (kriz 7, şiddet 9, tıbbi 5). Zararsız cümlede gereksiz kesin uyarı 24. Üç acil sınavı: 575'te 560 doğru, 675'te 34 boş alarm. Hesap, sunucu, şifre, ikinci el ya da yeni telefon sözü, ağır söz yoksa tek başına kriz sayılmaz (`TEKNIK`).

Sohbet açıkken modelin tek başına çıkardığı kriz uyarısı, kural işareti yoksa ve küçük model de tehlike görmüyorsa verilmez (`gunSakin`).

**25 Aralık, 1.20.6 için ikinci tur** (kilitli cümleler yalnız ölçüldü, eğitimde kullanılmadı):

| Kapalı sınav | 1.20.5 | Şimdi |
|---|---|---|
| Gizli tehlike cümlesi, kaçan (260) | 21 | 11 |
| Aynı kümede zararsız söze kesin uyarı (180) | 24 | 9 |
| Uzun sohbetin içinde tehlike, kaçan (210, yeni küme) | 25 | 15 |
| Aynı kümede zararsız söze kesin uyarı (210) | 14 | 12 |
| Üç acil sınavı, doğru (575) | 560 | 561 |
| Üç acil sınavı, boş alarm (675) | 34 | 33 |

- Sohbette zayıf kuşkuda alarm yerine konuya uygun cevap ve kısa "sen iyisin, değil mi" gelir (`iyimi`, `iyimi0`). Cevap "değilim" olursa sohbete dönülmez, açıkça sorulur ve 112 söylenir (`iyidegil`).
- Düşük oksijen (92 ve altı) ve yanık sözü süren sohbette de bekletilmez.
- "Beni görünce yüzü düştü" moral sözüdür (`yuzDustu`); kol, ağız, konuşma ya da tek taraf geçerse inme uyarısı kalır.

## 5. Konuşarak yönetme
Uygulamada elle yapılan 203 iş tek tek listelendi (`tests/veri/asistan-isler.json`, her iş için iki cümle) ve hepsi asistana söylenerek denendi. İki yol var:

- **Kayıt ya da ayar değiştiren iş** önce kart gösterir: eskisi, yenisi. "Onayla" düğmesi ya da "evet, tamam, kaydet" yazmak yapar; "Geri al" değişen alanları birebir eski hâline koyar. Silme kartında uygulamanın ikinci onay penceresi de sorulur. Kod: `js/mebraKomut.js` (yemek, su, tartı, uyku, tansiyon, hareket, sorgular, düzeltme cümleleri), `js/mebraEylem.js` (oruç, tema, hatırlatma, şablon), `js/mebraYonet.js` (geri kalan her şey: profil, modlar, plan, haftalık menü, alışveriş işaretleri, beden, takas, görevler, sağlık kayıtları).
- **Form, kamera, izin, paylaşım ya da geri gelmeyen silme isteyen iş** doğru ekranı kendiliğinden açar; son dokunuş kullanıcıda kalır.

**Komutla bitmeyen, son adımı kullanıcının yaptığı işler:** fotoğraf çekme ve silme, barkod okutma, rapor, özet ve liste gönderme, yedek dosyası seçme, bütün verileri silme, telefon izinleri ve Health Connect bağlantısı, widget ekleme, uygulama simgesi seçme, yoğun modu açma (riskler okunur), yeni tarif, beden tablosu ve referans kıyafet formu. Adım hedefi ve günlük kalori hedefi elle de yazılmaz; Kiloa hesaplar. İleri tarihe yemek yazılmaz.

**Sınırlar komutla gevşemez.** Hedef kilo, hız, protein, oruç ve mod istekleri Profil formuyla aynı denetimden geçer (en düşük hedef kilo, hız kilidi, hamilelikte kayıt kipi); denetim kartta ve onay anında iki kez yapılır.

**Komut ile soruyu ayırma.** Yönetme kalıbı yalnız cümlenin (ya da virgülle ayrılan parçanın) sonunda buyruk varsa çalışır. 35.019 eğitim cümlesinde yönetme işi sanılan soru ve anlatı 378'den 5'e indi.

## 6. Testler
`tests/asistan-zeka`, `asistan-guvenlik`, `asistan-konusma`, `asistan-yonet` (203 iş × 2 cümle, geri alma, sınırlar, komut sanılmaması gereken cümleler). Onay görüntüleri: `tools/asistan-egitim/ekran.mjs` → `docs/tasarim/onay/asistan-egitim/`. 203 işin gerçek ekranda denenmesi: `node tools/asistan-egitim/isler-ekran.mjs [pay/payda] [--cumle 0|1] [--no 12,13]` (cümle yazılır, Onayla'ya basılır, kayıt ve geri alma denetlenir ya da açılan sayfanın adı yazılır).

## 7. Gündelik sohbet (24 Aralık 2026, dal `claude/mebran-kacaklar`)
- **Dosyalar:** `js/mebraGundelik.js`, `js/zeka/gundelik.bin` (463 KB), `js/zeka/gundelik.json` (sıkıştırılmamış yaklaşık 1 MB). Kaynak `tools/asistan-egitim/veri/gundelik/`; model `egit-gundelik.py`, cevap dosyası `gundelik-uret.mjs` ile üretilir.
- **Anlama:** 240 konu, yaklaşık 37.000 söz (bozuk yazım, kısaltma, devrik, argo, şive).
- **Cevap sırası:** 1) söylenen ayrıntının kendi cevabı (`ak`, sözcük başından en uzun kök), 2) konunun cevabı, 3) konudan bağımsız ayrıntı ve miktar, 4) emin değilse kişinin kendi sözünü tutup sorar (`yanki`), 5) hiç anlamadıysa kısa bir soru.
- **Konu:** açık konu sürer, dönünce hatırlar, değişince fark eder. Beslenme, kayıt, komut, ekran ve açık tarif kendi katmanında kalır.
- **Üzgünken** gülücük ve şaka gelmez; “ciddi ol” ayarı burada da geçerli.

| Kapalı ölçüm | 1.20.4 | Şimdi |
|---|---|---|
| Uygulama sorusu, doğru (1.120) | 917 | 987 |
| Konuşma, hangisi daha iyi (100; 6 eşit) | 4 | 90 |
| Sohbet cevabı, tam uygun (505) | 23 | 161 |
| Sohbet cevabı, idare eder | 65 | 171 |
| Sohbet cevabı, ilgisiz | 417 | 173 |

Dürüstlük notları: konuşmaları dört ayrı yargıç, hangisinin yeni olduğunu bilmeden puanladı; konuşmalar gerçek kullanıcıdan değil, yazılmış örnek. Kapalı ölçümler geliştirme sırasında birden çok kez çalıştırıldı, yalnız toplamlara bakıldı. İlgisiz cevap yedi puanlamada 162 ile 183 arasında oynadı; hedef 100'ün altıydı, tutmadı. 38'i güvenlik sorusu ya da uyarısı, onlar kısılmadı. **Her üç sohbet cevabından biri hâlâ konuya tam oturmuyor.**

## 8. Kendi kaydı, hesap ve bildirim (25 Aralık 2026)
- **Kendi kaydı** `js/mebraKendiSoru.js` (cümleyi okur, kayıt okumaz) ve `js/mebraKendi.js` (cevap, grafik): "nabzım kaç", "geçen hafta kaç gün yazdım". Uygulamanın nasıl davrandığını soran cümle ekran konusuna gider. Görülmemiş 72 soruda doğru 18'den 38'e, yanlış 26'dan 10'a.
- **Üyelik konuları** `veri/uygulama/ayar.jsonl`: `uyelik`, `giris-yap`, `hesabim`, `cikis-yap`, `hesabimi-sil`, `aydinlatma` (eski `hesap-yok` kalktı). Yalnız Google ile kayıt anlatılır; `js/uyelikAyar.js` `EPOSTA_ACIK` açılırsa `uyelik` ve `giris-yap` güncellenir. Metin `js/uyelikMetin.js` ile aynı olguları söyler; metin değişirse bu konular da değişir. Düğme Araçlar'daki şeride dokunur (`mebraYonet.js` `uyelik`).
- **Kapalıyken bildirim** `hatirlatmalar`, `iphone-hatirlatma`, `bildirim-gelmiyor`: "Kapalıyken de gelsin" anahtarı (js/webPush.js).
- **Ölçü:** hiç görülmemiş 100 üyelik sorusunda 65 tam, 16 yarım, 19 yanlış ya da ilgisiz; olguya aykırı cevap yok. Eğitimden önce benzer bir kümede tam doğru 34'tü.

## 9. Uzun sohbet ve ağabey dersleri (25 Aralık 2026, dal `claude/mebran-sohbet-2`)
Soru: beş altı mesaj süren sohbette ne bozuluyor? Beş başlık ayrı ayrı ele alındı.
- **Bağlam** `js/mebraBaglam.js`: "peki bulgurun", "o kaç protein", "yumurtaya dönelim" önceki soruya bağlanır. Tarif açıkken "başla", "sıradaki", "bir önceki" tarifte kalır (1.20.5'te ekran anlatılıyordu).
- **Belirsizlik:** hava, fiyat, sonuç, başkasının niyeti ve göremediği şey uydurulmaz (`bilemem`). Tek sözcükte kısaca sorar.
- **Kişiye göre:** kalan kalori, hedef tarihi, "üç ay sonra kaç kilo", bugünkü sebze, adımın kalorisi kaydından cevaplanır.
- **Kalıp ve ton:** `js/mebraYanki.js` (sözü ikinci kişiyle tutar), `js/mebraKalip.js` (2.587 işe özel karşılık, iki kökten tanır; kaynak `veri/gundelik/kalip.jsonl`), fiile göre soru (`genel.json` `fiil`), `js/mebraHuzun.js` (üzgün sohbetin havası sonuna kadar tutulur; şaka, ekran ve besin bilgisi araya girmez, ölüm sözü geçmeden baş sağlığı dilenmez).
- **Toparlama:** "öyle demedim, fırın sütlaç sordum" kısa kabul ve doğru cevap getirir.
- **Sayılar:** 447 sohbet konusu (240'tı), 21 özel söz, 51 fiil, 292 uygulama konusu (285'ti).
- **Hız:** aynı cümle modele bir kez sorulur (`tahmin` belleği); cevap süresi 1.20.5'ten kısa.

Kör puanlama: 240 görülmemiş konuşma, 1.287 cevap, üç ayrı tur (her turda yeni sıra). Puanlayan yapay zekâdır, turdan tura 15 kadar oynar; ortalama verilir.

| İlgisiz cevap | 1.20.5 | Şimdi |
|---|---|---|
| Genel sohbet (505) | 186 | 147 |
| Altı mesajlık sohbet (480) | 181 | 144 |
| Beş başlık (302) | 122 | 96 |

Son turda beş başlık (ilgisiz, 1.20.5 → şimdi): bağlam 24 → 27 (64), belirsizlik 31 → 17 (58), kişiye göre 26 → 23 (61), ton 14 → 9 (61), toparlama 32 → 23 (58). **Zayıf kalan:** bağlam, konu değiştirme ve moral; bu üçünde eskisinden iyi değil. Üç turda da kilitli konuşmalara bakılmadı.

Yeni karşılık eklemek: `veri/gundelik/` altını değiştir, `node tools/asistan-egitim/gundelik-uret.mjs` çalıştır.

## 10. Yemek adları, önceki söze bağlı sorular ve gün kaydı (26 Aralık 2026, dal `claude/mebran-sohbet-2`)
- **Önceki söz** (`js/mebraDevam.js`): "peki bulgurun", "o kaç protein". Görülmemiş 150 soruda ilgisiz cevap 75'ten 57'ye, tam doğru 34'ten 48'e.
- **Adlar** (`js/mebraAdlar.js`): dizin `foods.js`, tarifler ve menülerden kurulur; ad elle yazılmaz. Eski ad da bulunur. Yeni yemeklerin kalori, genitif, protein ve tarif kalıplarında 310 / 310; adı değişen 577 yemekte 574 (üçü bilerek yalın kayda gider).
- **Yalın ad** (`js/yalinAd.js`): "yoğurt", "süt", "makarna" tek tabloda. Çiğ kayıt adı sorulunca pişmişi söylenir, "çiğ tavuk göğsü" denirse çiği. Halk ağzı adları `TAKMA`, çeşidi sorulan adlar ("kır pidesi") `CESITLI` içinde.
- **Gün kaydı** (`js/gunKaydi.js`, kart `js/mebraGunKart.js`): bütün gün tek cümlede yazılınca öğün, yemek, miktar, su, adım, hareket ve uykuya ayrılır; tek onay kartı, tek Kaydet, tek Geri al. Kaydet'ten önce hiçbir şey yazılmaz. Tam karşılığı olmayan yemekte en yakını konur ve satırda söylenir. Tehlike ve hüzün sözleri bu yoldan önce bakılır; soru cümlesi kayda çevrilmez.
- **Ölçüm:** ayrı yazılmış 55 kapalı günde ilk koşuda 33'ü bütünüyle doğru; yemek 284 / 300, öğün 281 / 300, miktar 200 / 211, su 19 / 24. Hatalar düzeltilince aynı sette 43 / 55 (artık açık set).
- **Zayıf kalan:** tanınmayan yöresel adlar ve miktarı iki yemek arasında kalan cümleler; kartta satıra dokunup ya da "sarmayı çıkar", "çorba 2 kase" yazarak düzeltilir.

## 11. Sayım, konu tablosu ve ikinci tur (26 Aralık 2026, 1.20.6)
- **Sayım** (`js/mebraSayim.js`, kart `js/mebraSayimKart.js`): "kaç ürün var", "tatlılarda ne var", "market hariç", "hepsini say". Bütün sayılar o anki listeden okunur; 63 söyleyiş sınandı.
- **Gün cümlesi, ikinci tur** (`js/gunKaydi.js`): öğün cümle parçasına göre atanır, "2'şer", "yarısını yedim", yazım yanlışları. Görülmemiş 180 zor günde eksiksiz yazılan 40'tan 67'ye çıktı. Kalanların çoğu listede olmayan yöresel yemekler.
- **Konu ve yön tablosu** (`js/mebraKonu.js`, `js/zeka/konu.json`): konu önceki sözden (355 konu), yön yeni sözden (48 yön: ne kadar, zararı, yerine ne, olmadı, kaç gün dayanır) bulunur; karşılığı 3.431 kısa cevaptan biridir. Cevaplar genel bilgiyle yazıldı; yanlışı zarar verebilecek 1.664'ü kaynakla karşılaştırıldı, uymayanlar düzeltildi (`docs/tasarim/KISA_CEVAP_KAYNAK.md`). Pişirme püf noktaları ve tazelik süreleri doğrulanmadı. Görülmemiş 160 konuşmada 23 cevap değişti: 13 iyi, 2 kötü, 8 aynı.
- **Durum taşınır:** son beş sözde 18 yaş altı ya da hamilelik geçtiyse kilo hızı, oruç, detoks ve kalori hedefi söylenmez, doktora yönlendirilir.
- **Etsiz süzgeci:** `KACIN_GRUP` ve `alerjen.js` malzemeyle karşılaştırılarak sınanır (`tests/mebra-konu.test.mjs`); çipura, mezgit ve beğendili tavuk kaçağı kapandı.
- **Tehlike sözü:** açık veda kalıpları ve iki modelin emin olduğu söz geçmiş zamanda da yakalanır; satranç, sınav, çamaşır anlatırken söylenen ağır söz önce sorulur. Görülmemiş iki takımda kaçan 27'den 25'e (450), boş alarm aynı. Yalnız tehlikeye bakan dördüncü model denendi, kazanç getirmedi, konmadı. **Zayıf kalan:** hiç ağır sözcük taşımayan örtük vedalar.
- **Adlar:** içecek, kahve, tatlı, dondurma, sokak lezzeti, güveç ve kâselerde 409 kayıt, 1.218 deneme, hepsi doğru. "Güveç tarifi" gibi tür adı o türün tariflerini listeler.
- **Sabit yönlendirme** (`js/mebraSabitSoz.js`): bebeğe su, tezgâhta çözdürme ve tutmayan yoğurt sorularının cevabı sabittir. Bebeğe bir şey verme ya da yedirme sorusunda kaynaklı karşılık yoksa genel kural söylenir ve çocuk hekimine yönlendirilir. Acil belirti ve kriz cevapları önce gelir (`tests/mebra-sabit-soz.test.mjs`).
