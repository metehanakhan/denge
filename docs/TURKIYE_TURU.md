# Türkiye turu (1.20.3'ten sonraki kurgu)

## Akış
- İlk açılış: tanıtım (`js/turkiyeTanitim.js`, dört ekran, bir kez; kaldığı ekran `s.turTanitim`, 4: görüldü), sonra başlangıç ili (`js/turkiyeSecim.js`).
  Kartlar il hikâyesi gibi gezilir: sağa dokun ileri, soldaki üçte bire dokun geri, parmakla kaydır; üstte çubuklar, kendiliğinden ilerlemez. Düğme yalnız son karttadır; ekran okuyucu ve klavye için gizli önceki/sonraki düğmeleri vardır. Dener: `tests/turkiye-tanitim-kaydirma-tarayici.test.mjs`.
- Kayıt ve hesap: `js/turkiyeTur.js` (`s.turkiye`, sürüm 2). Her günün km'si sayıldığı gün yazılır. 1.20.3'ün tur kaydı taşınmaz, yalnız tur sıfırlanır; öteki veriler aynen kalır.
- Harita ve gezgin: `js/turkiyeHarita.js`, `js/turkiyeGezinti.js`, `js/turkiyeGezgin.js` (kadına kadın, ötekilere erkek).
- Dağlar: `js/turkiyeDag.js`, resimleri `tools/daglar/ciz.py` üretir. Büyükler hep, ötekiler yaklaşınca görünür; düğme değildir, il resimleri ve adları yanına kayar. Sıradağlar (Batı, Orta ve Güneydoğu Toroslar, Kaçkarlar, Munzur, Cilo) gerçek hatlarında, haritayla aynı ölçüde büyür; doruk yerleri `tools/daglar/ciz.py` içindeki `HAT` listesindedir. Göllü ve dağlı illerde resim kendi ilinin içinde kalır, önce eski boyunda yer arar (`acikYer`, `araBoylar`).
- Göller: `js/turkiyeGol.js`. İlin kabartmasında açılmış oyuk gibi durur; büyükler hep, küçükler yakınlaşınca görünür. Düğme değildir; il adı suya yazılmaz, il resmi gölün yanına kayar.
- Günün sözü ve varışa az kala davet: `js/turkiyeSoz.js`, `js/turkiyeDavet.js`. Adım sayılı görev cümlesi yazılmaz.
- 81 il bitince: `js/turkiyeKutlama.js` (kutlama, madalya, poster). Yazıların hepsi `SOZ` içindedir. Madalya `tur-81` rozetidir; bitmeden hiçbir listede adı geçmez.
- Paylaşma: `js/paylas.js`; APK'da `native/android/paylas/PaylasPlugin.java` (WebView'da Web Share ve blob indirme yok). İki poster var (`POSTERLER`: dolu afiş ve sade), boylar `BOYLAR`: hikâye, gönderi, 50 × 70. Zeminler hazır resimdir, yol (`bitisYolu`) ve yazılar cihazda çizilir. "Instagram'da paylaş" APK'da Instagram kuruluysa resmi ona verir, değilse telefonun penceresini açar.

## Birleştirirken bakılacak yer
`js/turkiyeEkran.js` içindeki `adimKaynagi()` ve `adimYolu()` adım izni ve sayımının ekranlarına bağlanır: `saatEkran.saatBaglaAc`, `sayfalar.adimAc`, `saglikbag` (`hcBagli`, `hcDestek`, `hcSenkron`), `telefonAdim` (`telDestek`, `telSenkron`), `s.telAdim.acik`. Bunların adı değişirse yalnız bu iki işlev değişir.

## Denemek
`node tools/turkiye-kurgu-cekim.mjs --sec=<sahne>` ekran görüntüsü, `--kutlama=k --saniye=…` kutlamanın kareleri, `--kutlama-olc=4` akıcılık. Testler: `tests/turkiye*.test.mjs`.
