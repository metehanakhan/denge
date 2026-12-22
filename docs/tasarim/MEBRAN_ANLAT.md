# Mebran anlatsın

Kullanıcı isteği (22 Aralık): "Hint yerine uygulama Mebran ile anlatsın, buton koyalım, Mebran gelip anlatsın, bilgiyi
Mebran versin gerekirse." **ONAY BEKLİYOR** (görüntüler: `onay/mebran-anlat/`).

## Akış

1. Karttaki küçük yüze (`anlatDugmesi`) dokunulur. Kart ekranda değilse sayfa önce yumuşakça kayar.
2. Top köşesinden (ya da o an bulunduğu yerden) yedi gelişten rastgele biriyle kartın kenarına gelir, en çok 950 ms
   (§Geliş biçimleri). Karta bakar, göz kırpar.
3. Yanında balon açılır: kişinin verisiyle bir ila üç kısa cümle, altında "Devamını sor" ve "Tamam".
4. "Devamını sor" sohbeti konunun sorusuyla açar; top bulunduğu yerden sohbete geçer. "Tamam", dışarı dokunma, geri
   tuşu, Esc, ekran değişimi, kartın 56 px'ten çok kayması ya da üstüne sayfa açılması topu köşesine döndürür.

Top uçmaz, balon Mebran'ın durağan yüzüyle açılır: hareket azaltma açıkken, top o ekranda yokken, sohbet ya da alt sayfa
açıkken. Arka arkaya basışta önceki balon kalkar, top köşeye uğramadan yeni karta gider.

Balonun yeri: kartın altı, sığmazsa üstü; kenar payı 12 px. Balonla birlikte ekrana sığmayan uzun kartta ölçü kartın
sayısıdır (`[data-anlat-sayi]`, yoksa bilinen sayı blokları): balon sayının altına ya da üstüne gelir.

Erişilebilirlik: balon `role="group"`, metin `aria-live="polite"`. Odak balona kendiliğinden gitmez; Tab düğmeden balona
geçer, Esc kapatır, odak düğmeye döner.

## Geliş biçimleri (`js/mebraGelis.js`)

Kullanıcı isteği (22 Aralık): "geliş animasyonunda farklı gelsin birkaç, hep aynı şekilde olmasın, örneğin 7 tane vardır."

| Kimlik | Geliş | Süre (ms) | Elenir |
|---|---|---|---|
| `yay` | Köşeyi dolanan geniş yay | 560–900 (uzaklığa göre) | elenmez |
| `zipla` | İki ya da üç alçalan sekme; basınca hafif ezilir, gölge yerde kalır | 920 | çok yakın ya da yukarıda yer yok |
| `yuvarlan` | Kartın kenar çizgisine iner, bir tam tur yuvarlanır; yüz ve desen döner, ışık ve gölge sabit | 930 | yanda yuvarlanacak yer yok |
| `sekiz` | Yolun ortasında küçük bir sekiz | 950 | çok yakın ya da sekiz ekrana sığmıyor |
| `kenar` | Kartın altından arkasına girer, kenarından başını uzatıp bakar, çıkar | 930 | kart köşenin hizasına iniyor ya da balon kartın kenarında değil |
| `suzul` | Yükselir, yaprak gibi salınarak iner | 950 | yukarıda boşluk yok ya da tepe çok uzak |
| `belir` | Yerinde küçülüp kaybolur, kartın yanında büyüyerek belirir | 760 | elenmez |

- Dönüş üç biçim: yay (420–560 ms), iki alçak sekme (580), süzülüp konma (580). Aynısı art arda gelmez.
- Seçici `gelisSec(uygun, sonlar, rnd)` saftır: son üç geliş çıkar, kalanlardan eşit olasılıkla biri. Geçmiş bellekte
  tutulur, uygulama yeniden açılınca sıfırlanır.
- Ekrandan taşan ya da kartın sayısını 130 ms'den uzun örten geliş elenir. Ezilme: en ile boyun farkı en çok %8.
- Balon gelişin %80'inde açılmaya başlar (sekiz %88, süzülme %86: yolları daha geç biter).
- Yolda kapanırsa ya da yeni düğmeye basılırsa top olduğu yerde kesilir (`kes()`), dönüş ya da yeni geliş oradan başlar.
  Kartın arkasındayken kesilirse yolda yumuşakça görünür.
- Yalnız transform ve opacity canlanır; kartın arkasından gelişte kesim çizgisi durağan bir `clip-path`'tir.
- Hareket azaltmada uçuş yok, sade açılış kalır.

Kare kare denetim: `node tools/mebran-gelis-cekim.mjs denetim <klasör> 412 sol` (yer: sol, sag, ust; en: 360, 412).

## Kullanım

```js
import { anlatDugmesi, anlatVar, mebranAnlat } from './mebraAnlat.js';
`<h2>Su</h2>${anlatDugmesi('su')}`          // tek satır; dinleyici app.js açılışında kurulu (anlatKur)
mebranAnlat('su', kartOgesi);               // elle çağrı, yalnız kullanıcının dokunuşuyla
```

- Düğme yerleşimde 24 px yer tutar, dokunma alanı 44 px'tir (eksi kenar). Yanında 10 px içinde başka düğme olmasın.
- Kart: düğmenin içinde durduğu en yakın `.kutu`, `.kart`, `.g-durum-kart`, `section` ya da `details`.
- Düğme başka bir düğmenin içine konmaz.
- Bugün ve Öğünler'de seçili güne göre konuşur ("O gün ...").

## Konular (`js/mebraAnlatKonu.js`)

| Kimlik | Başlık | Kart | Devamını sor |
|---|---|---|---|
| `kalan-kalori` | Kalan kalori | Bugün, gösterge | Kaç kalorim kaldı? (ilk hafta: Öğrenme haftası ne?, üstündeyse: Bugün çok yedim) |
| `protein` | Protein | Bugün ve İlerleme, protein | Protein nereden alırım? |
| `su` | Su | Bugün, su kutusu | Suyum ne durumda? |
| `adim` | Adım | Bugün, adım kutusu; İlerleme, hareket | Kaç adım atmalıyım? |
| `kilo` | Kilo trendi | Bugün ve İlerleme, kilo | Trend ne demek? |
| `haftalik-ortalama` | Haftalık ortalama | İlerleme, kilo | Haftalık ortalamam ne? |
| `hedef-tarihi` | Tahmini varış | İlerleme, hedefe yolculuk | Hedefime ne zaman ulaşırım? |
| `enerji-dengesi` | Enerji dengesi | İlerleme, dünkü denge | Kalori açığı ne demek? |
| `harcama` | Gerçek harcama | İlerleme, gerçek harcaman | Günlük harcamam ne kadar? |
| `tabak` | Tabağın dengesi | İlerleme, tabak | Tabak dengesi ne? |
| `cesitlilik` | Besin çeşitliliği | İlerleme, çeşitlilik | Haftada kaç kez balık yemeliyim? |
| `bel` | Bel ölçüsü | İlerleme ve Ölçüm, bel | Ne zaman küçülürüm? (tek ölçüde: Nasıl ölçerim?) |
| `seri` | Seri | Bugün, seri çipi | Seri ne demek? |
| `rozet` | Rozetler | İlerleme, rozetler | Küçük zaferlerim |
| `uyku` | Uyku | İlerleme, uyku ve tartı; Sağlık, uyku | Uyku kiloyu nasıl etkiler? |
| `tansiyon` | Tansiyon | Sağlık, tansiyon | Tansiyon nasıl ölçülür? |
| `hafta` | Haftan | İlerleme, bu hafta | Haftam nasıl geçti? |

Kurallar: sayılar kartla aynı işlevden; veri yoksa ne yazınca ne görüneceği söylenir. Kayıt modunda (hamilelik, emzirme)
kilo verme, hedef kilo, kalori hedefi ve açık dili yok. Kalori tabanının altında kalan ya da planın epey üstünde açık
olan gün övülmez. Tansiyonda yalnız ne gösterdiği; değer yorumlanmaz, uyarı varsa karta yönlendirilir.

Testler: `tests/mebran-anlat.test.mjs`; tarayıcı: `node tools/mebran-anlat-cekim.mjs`.
