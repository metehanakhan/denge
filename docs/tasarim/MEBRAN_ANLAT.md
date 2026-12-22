# Mebran anlatsın

Kullanıcı isteği (22 Aralık): "Hint yerine uygulama Mebran ile anlatsın, buton koyalım, Mebran gelip anlatsın, bilgiyi
Mebran versin gerekirse." **ONAY BEKLİYOR** (görüntüler: `onay/mebran-anlat/`).

## Akış

1. Karttaki küçük yüze (`anlatDugmesi`) dokunulur. Kart ekranda değilse sayfa önce yumuşakça kayar.
2. Top köşesinden (ya da o an bulunduğu yerden) tek bir yayla kartın kenarına gelir, 500–700 ms. Karta bakar, göz kırpar.
3. Yanında balon açılır: kişinin verisiyle bir ila üç kısa cümle, altında "Devamını sor" ve "Tamam".
4. "Devamını sor" sohbeti konunun sorusuyla açar; top bulunduğu yerden sohbete geçer. "Tamam", dışarı dokunma, geri
   tuşu, Esc, ekran değişimi, kartın 56 px'ten çok kayması ya da üstüne sayfa açılması topu köşesine döndürür.

Top uçmaz, balon Mebran'ın durağan yüzüyle açılır: hareket azaltma açıkken, top o ekranda yokken, sohbet ya da alt sayfa
açıkken. Arka arkaya basışta önceki balon kalkar, top köşeye uğramadan yeni karta gider.

Balonun yeri: kartın altı, sığmazsa üstü; kenar payı 12 px. Balonla birlikte ekrana sığmayan uzun kartta ölçü kartın
sayısıdır (`[data-anlat-sayi]`, yoksa bilinen sayı blokları): balon sayının altına ya da üstüne gelir.

Erişilebilirlik: balon `role="group"`, metin `aria-live="polite"`. Odak balona kendiliğinden gitmez; Tab düğmeden balona
geçer, Esc kapatır, odak düğmeye döner.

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
