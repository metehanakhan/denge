# UFUK: ekranların ortak dili (22 Aralık 2026)

Kullanıcının isteği: "karşıma farklı ekranlar getir, ufak oynamalar değil, ooo diyeyim, değişmiş hissi ver". Bu belge yeni
çizilen ve elden geçen bütün ekranların uyduğu dildir. Stiller `css/app.css` içinde "UFUK" bölümünde ve sonrasındadır.

## Önce şunlar

1. **İmza öğeleri korunur, çevresi yenilenir.** Bugün'ün kalori sayacı (ince rakam, çentikli 240° yay, arkadaki kızıllık, Gün
   temasında beyaz kart) kullanıcının sevdiği imzadır; ona dokunulmaz, benzeri başka yere konmaz. Rozet çizimleri,
   Mebran'ın topu ve manken de imzadır.
2. **Kutunun kendisi veri olur.** Beğenilen örnekler: su kutusu içinde yükselen su, adım kutusunun tabanından yükselen
   sütunlar, görev kartının soldan büyüyen yeşil durakları, İlerleme'de kilo çizgisinin ekranın ufku olması. Kart içinde küçük
   gri kutucuklara bölünmüş üçlü "etiket + sayı" dizisi yapılmaz.
3. **Bir ekranda tek büyük söz.** Ekranın ya da kartın cevabı büyük yazılır, gerisi sakindir. Aynı büyüklükte üç sayı yan yana gelmez.
4. **Yarı saydam bağlama şeridi, süs çizgisi yok.** Günler ve duraklar birbirine çizgiyle bağlanmaz; yan yana durmaları yeter.
5. **İpucu yok.** Kendiliğinden çıkan balon, "şuraya dokun" cümlesi, öğretici satır yazılmaz. Anlatmak gerekiyorsa kart başlığına
   `anlatDugmesi(konu, ad)` konur, Mebran anlatır. Ekran başına en çok 2–3. Sağlık ve güvenlik uyarıları kalır.

## Renk
Konu rengi `js/simgeler.js` `SIMGELER[ad].r2` ve css değişkenlerinden gelir (`--mercan` öğün/kalori, `--nane` adım/spor,
`--su`, `--protein`, `--mezura` kilo). Dolu yüzey iki tonlu dikey geçiştir (açık üst, koyu alt). Koyu temada konu renkli kutu:
`color-mix(in srgb, <renk> 46%, #141A2C)` → `16%`; Gün'de `26%, #FFF` → `9%`. Yargı kırmızısı yoktur.

## Yazı
Onest her yerde. Unbounded 600 yalnız karşılamada ve sahnenin / haftanın tek büyük sayısında (`tests/kimlik.test.mjs`).
Kartın ana sayısı `--sayi-agirlik` (Gece ince, Gün kalın). Kart adı 1,0625–1,25rem, 650–700. Büyük harfle etiket yok.

## Biçim
Köşe `--r-4` (büyük kutu) ve hap. Grafik çubukları tam yuvarlak uçlu (kapsül) ya da kutunun tabanına oturan sütun.
Kart başlığı: `simgeKutusu(ad, 32)` + ad + (varsa) `anlatDugmesi`. İkincil eylem sakin hap; altı çizili bağlantı yok.
Sahne (`.gok`, `data-gok`): ekranın eninde renkli alan, yalnız sayacı olmayan ana ekranlarda; altı ya kavis ya verinin çizgisi.
Hareket yalnız kullanıcının yaptığına cevaptır (görev bitti, su eklendi); `prefers-reduced-motion`'da yoktur.

## Değişmeyenler
İşlev, veri, metnin anlamı, `data-*` kancaları, ekran okuyucu adları, 44 px dokunma alanı, 360 px genişlik, kelime bütçesi
(`tools/kelime-butcesi.mjs`), iki tema.
