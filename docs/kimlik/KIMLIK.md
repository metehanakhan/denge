# Denge görsel kimliği: "Mezura"

Kullanıcı: "Tasarımı, düğmeleri beğenmedim. Yapay zekâdan çıkan her standart proje gibi görünmesin. Gerçek insan elinden çıkmış, profesyonel bir tasarım olsun."
Referans ekran: `docs/kimlik/bugun.html` (koyu ve açık tema yan yana) ve `bugun.png`.

## Neden değişiyor

Şu anki görünüm, hazır kalıpların hepsini taşıyor:

- Her şey aynı köşe yuvarlaklığında, birbirinin aynı kartlar.
- Kalori halkası (her kalori uygulamasında var).
- Hap biçimli mercan düğmeler.
- Sistem yazı tipi.
- Her bölümün başında süs etiketleri.

Uygulamanın kendi dünyası başka: **mezura, tartı, ölçü**. Simgesi de mercan bir şerit. Kimlik buradan çıkıyor: ilerleme halkayla değil, **terzi mezurasıyla** gösterilir.

## İlkeler

1. **Tek imza öğesi: mezura.** Kalori bütçesi, protein, hedef kiloya yol, bel ölçüsünün gidişi: hepsi çentikli sarı şerittir. Şeridin dolu kısmı sarıdır ve üstünde lacivert çentikler vardır; hedef, mercan bir çizgidir. Başka hiçbir yerde süs yok.
2. **Rakam büyük, dar ve ağır.** Tartı ekranı ya da mezura baskısı gibi: Archivo genişlik 66–72, kalınlık 760–820, tablo rakamları. Metin normal genişlikte. Tek aile; kişiliği genişlik ekseni veriyor.
3. **Kart değil, satır.** Bilgi kartlara bölünmez. Ekran, sola hizalı bir akıştır. Yüzey (zemin tonu farkı) yalnızca dokunulabilir bir grubu topladığında kullanılır: öğün listesi, ayar listesi.
4. **Gölge yok, degrade yok.** Derinlik, yüzey tonuyla verilir.
5. **Köşeler hiyerarşiye göre:** alt sayfa 24, grup yüzeyi 18, düğme 14, küçük düğme ve giriş 12, çip tam yuvarlak.
6. **Renk anlam taşır:**
   - mezura sarısı = ölçü ve ilerleme
   - mercan = sayfadaki tek birincil eylem ve hedef çizgisi
   - nane = tamamlandı
   - su mavisi = yalnızca su
   - kırmızı = yalnızca güvenlik uyarısı

## Renk

| Ad | Koyu (varsayılan) | Açık | Görev |
|---|---|---|---|
| zemin | #152238 mürekkep laciverti | #F4F6F9 | sayfa |
| yüzey | #1D2D47 | #FFFFFF | gruplanmış satırlar |
| ince | #34476A | #D5DBE5 | ayırıcı, çerçeve, boş çentik |
| metin | #ECEFF4 | #152238 | ana metin |
| soluk | #9AA6BF | #5B6782 | ikincil metin (AA kontrastı tutmalı) |
| mezura | #F2C230 | #E5B21B | ilerleme şeridi, seçili sekme işareti |
| mercan | #FF6B4A | #FF6B4A | birincil düğme (yazı #152238), hedef çizgisi |
| nane | #57D3A6 | #1E9E74 | tamamlandı |
| su | #5BA8F0 | #3B8EDB | su bardakları |

Mevcut `css/app.css` değişkenleri bu tabloya eşlenir. Eski ad → yeni ad eşlemesini `docs/TEMA.md`'ye yaz.

## Yazı

- **Aile:** Archivo, değişken (genişlik 62–125, kalınlık 100–900). `fonts/` klasöründe iki woff2 dosyası (latin ve latin-ext, toplam ~176 KB), lisans OFL. Service worker önbelleğine girer. `font-display: swap`.
- **Ölçek:**
  - Ekran başlığı: 30/34, 720, genişlik 96
  - Bölüm başlığı: 18/24, 680
  - Gövde: 16/24, 420
  - Küçük: 13,5/18
  - Kahraman rakam: 76/68, 820, genişlik 66
  - Satır rakamı: 22–24, 760, genişlik 70–72
- Büyük harfli etiket yok. Başlık üstü süs etiketi yok. Ara nokta ile birleştirilmiş meta yazı ("A · B · C") yok. Düğme ve bağlantı yazısında ok (→) yok. Emoji yok. Bir başlıkta tek kelimeyi renklendirmek ya da italik yapmak yok.

## Bileşenler

- **`mezura({deger, hedef, adim, etiket, bant})`** (`js/ui.js`):
  - SVG, tam genişlik.
  - Çentikler: yarım adımda kısa, adımda orta, etikette uzun + rakam (Archivo 70 genişlik).
  - Dolu kısım sarı, üstünde lacivert çentikler. Boş kısımda `ince` renkli çentikler.
  - Hedef çizgisi mercan; altında "hedef 2.020" yazısı, sağa hizalı.
  - Şerit hedefin %8 ötesine kadar uzar. Aşım nötr gösterilir: sarı devam eder, kırmızı yok.
  - Erişilebilirlik: `role="img"` ve `aria-label="918 / 2.020 kcal"`.
  - `halka()` kullanılan her yer mezuraya geçer: kalori, makrolar, hedef kilo, haftalık bütçe. Halka kalırsa, yalnızca gerçekten döngüsel olan bir şey için (ör. oruç saati).
- **Düğmeler:**
  - *Birincil:* 54 px yükseklik, köşe 14, mercan zemin, #152238 yazı, 700, genişlik 94. Gölge yok. Basınca 1 px aşağı iner ve %8 koyulaşır. Bir ekranda en fazla bir tane.
  - *İkincil:* şeffaf zemin, 1,5 px `ince` çerçeve, `metin` yazı.
  - *Satır eylemi:* 40×40, köşe 12, 1,5 px çerçeve, 2 px çizgili artı simgesi.
  - *Metin düğmesi:* alt çizgili (kalınlık 1 px, boşluk 3 px), renk `metin`.
- **Satır:** Solda ad (16/600) ve altında açıklama (13,5, soluk). Sağda dar rakam. Grup içinde 1 px ayırıcı.
- **Sekme çubuğu:** 24 px çizgi simgeler (1,75 kalınlık, yuvarlak uçlu). Seçili sekmenin üstünde 28×3 px sarı işaret (mezura dili); arka plan hap yok.
- **Su:** 13 küçük bardak silueti; dolu olan su mavisi. Halka yok.
- **A2 kart penceresi:** aynı tokenlar. Pencere zemini `zemin`, köşe 24, gölge yok, kenarda 1 px `ince` çizgi. İlerleme şeridi çentikli (mezura dili).
- **Boş durumlar:** küçük çizim kalır, çizgi kalınlığı 1,75 ve yeni renklere uyar.

## Hareket

- **Tek sahnelenmiş an:** Günün ilk açılışında mezura soldan açılır (600 ms, ease-out).
- **Eyleme yanıt:** Yemek eklenince şerit yeni değere ilerler ve her 100 kcal çentiğinde hafif titreşim verir (en fazla 5).
- Bunun dışında giriş animasyonu (fade, kayma) yok. `prefers-reduced-motion` açıkken hiç animasyon yok.

## Uygulama sırası

Ekran ekran ilerle, her ekranın önce/sonra görüntüsünü `docs/tasarim/kimlik/` altına koy:

1. Tokenlar ve yazı tipi
2. Düğme, satır, mezura bileşenleri
3. Bugün
4. Öğünler ve yemek seçici
5. Vücut (3D manken sahnesi aynı kalır; çevresi yeni dil)
6. İlerleme (hedef kiloya mezura: 120 → 95, "buradasın" işareti, trend grafiği yeni renklerle)
7. Daha ve alt sayfalar
8. Kurulum
9. A2 penceresi ve hikâye çizimleri (renk eşlemesi)
10. Açık tema geçişi ve tablet

## Kabul

- **Test:** `tests/kimlik.test.mjs` şunları tarar:
  - CSS'te `box-shadow` (odak halkası hariç) ve `linear-gradient` yok.
  - Birincil düğme sınıfı bir ekranda en fazla bir kez.
  - Kullanıcı metinlerinde "→" ve emoji yok.
  - `text-transform: uppercase` yok.
  - Halka bileşeni yalnızca izinli yerlerde.
- **Kontrast:** Bütün metin/zemin çiftleri AA (4,5:1; büyük yazı 3:1). Hesaplayıp `docs/TEMA.md`'ye tablo olarak yaz.
- **Ağırlık ve hız:** İlk yük en fazla +180 KB artar. Duman testindeki açılış süresi 1,5 sn altında kalır.
- **Erişilebilirlik:** Mevcut duman testi, %200 yazı ve açık tema adımları geçer.

## Birim kuralı (1 Aralık, kullanıcı geri bildirimi)

- Ekranda görünen her ölçü sayısı biriminiyle yazılır: kcal, g, kg, cm, mg, ml, bardak, adım, dk, saat, %, porsiyon, dilim, küp …
- Birim sayıyla **aynı satırda**, sayıdan küçük (yüksekliği ~%40–55) ve soluk: `<b>1.112<span class="birim">kcal</span></b>`. Çizimlerde `<tspan class="hk-birim">`. Paylaşılan görsellerde de aynı.
- Birimsiz olanlar yalnızca gerçekten birimsiz sayılar: oranlar (bel/boy 0,63) ve beden harfi (2XL); bunlar `data-birimsiz` ile açıkça işaretlenir. Adım sıra numarası ("2. adım") ölçü değildir.
- Mezura etiketlerine birim gerekmez; hedef yazısı birimli ("hedef 1.950 kcal"). 0–hedef arası hiçbir etiket kaybolmaz: dolu kenarı etiketin üstünden geçerse etiket iki renkli çizilir (lacivert kopya dolu alana `clipPath` ile kırpılır); hedef çizgisine çarpan etiket çentiğin soluna alınır.
- Ara noktayla birleştirilmiş meta yazı ("A · B · C") yok; virgül ya da ayrı satır.
- Denetim: `tools/birim-tarama.mjs` (duman testinde 5 ana ekran), `tests/hikaye.test.mjs` (çizimler), `tests/kimlik.test.mjs` (mezura), `tests/dil.test.mjs` (ara nokta).
