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

## 5. Konuşarak yönetme
Yemek, su, tartı, ölçü, uyku, tansiyon, egzersiz, hatırlatma, favori, alışveriş notu, tema, oruç sayacı ve kayıt sorguları. Her değişiklik önce kart gösterir; "evet, tamam, kaydet" yazmak düğmeye basmakla aynıdır; sonra "geri al" ya da "aslında yarımdı", "o dündü" gibi düzeltme çalışır. Bilerek yapılmayanlar: hedef kilo ve kalori hedefi (profil formunda denetlenir), adım hedefi (kendiliğinden), ileri tarihe kayıt.

## 6. Testler
`tests/asistan-zeka`, `asistan-guvenlik`, `asistan-konusma`. Gerçek ekran denemesi ve onay görüntüleri: `tools/asistan-egitim/ekran.mjs` → `docs/tasarim/onay/asistan-egitim/`.
